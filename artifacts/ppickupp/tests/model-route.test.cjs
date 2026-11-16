const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { Readable } = require('node:stream');
const vm = require('node:vm');
const ts = require('typescript');

// Exercise the actual Next.js handler without booting a server or using storage.
function loadRoute(findPoerModel) {
  const source = readFileSync(`${__dirname}/../app/configurator/model/route.ts`, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, Request, Response, Headers,
    require: (name) => {
      if (name === '@/lib/poer-storage') return { findPoerModel };
      if (name === 'node:stream') return { Readable };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return exports;
}

function fixture() {
  let reads = 0;
  const route = loadRoute(async () => ({
    metadata: { size: 12, generation: '123', etag: 'asset-version' },
    file: {
      name: 'public/models/poer.glb',
      bucket: { file(name, options) {
        assert.equal(name, 'public/models/poer.glb');
        assert.equal(options.generation, '123');
        return { createReadStream() { reads++; return Readable.from([Buffer.from('glTF12345678')]); } };
      } },
    },
  }));
  return { route, reads: () => reads };
}

test('GET streams GLB with public cache headers and no ZIP dependency', async () => {
  const { route, reads } = fixture();
  const response = await route.GET(new Request('http://app/configurator/model'));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'model/gltf-binary');
  assert.equal(response.headers.get('content-length'), '12');
  assert.equal(response.headers.get('cache-control'), 'public, max-age=86400');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(await response.text(), 'glTF12345678');
  assert.equal(reads(), 1);
});

test('HEAD and conditional GET do not download the model', async () => {
  const { route, reads } = fixture();
  const response = await route.HEAD(new Request('http://app/configurator/model', { method: 'HEAD' }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-length'), '12');
  assert.equal(await response.text(), '');
  for (const etag of ['"asset-version"', 'W/"asset-version"', '"other", "asset-version"', '*']) {
    const cached = await route.GET(new Request('http://app/configurator/model', { headers: { 'If-None-Match': etag } }));
    assert.equal(cached.status, 304);
    assert.equal(cached.headers.get('content-length'), null);
    assert.equal(await cached.text(), '');
  }
  assert.equal(reads(), 0);
});

test('missing configuration, missing object and storage errors return uncached 503', async () => {
  for (const code of [undefined, 404, 403, 500]) {
    const route = loadRoute(async () => { throw Object.assign(new Error('internal details'), { code }); });
    const response = await route.GET(new Request('http://app/configurator/model'));
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const body = await response.json();
    assert.match(body.error, /Модель автомобиля временно недоступна/);
    assert.ok(!JSON.stringify(body).includes('internal details'));
  }
});

test('interrupted storage stream rejects rather than reporting a successful download', async () => {
  const route = loadRoute(async () => ({
    metadata: { size: 12, generation: '123' },
    file: { name: 'model', bucket: { file: () => ({
      createReadStream: () => Readable.from((async function* () { throw new Error('stream failed'); })()),
    }) } },
  }));
  const response = await route.GET(new Request('http://app/configurator/model'));
  await assert.rejects(response.arrayBuffer(), /stream failed/);
});
