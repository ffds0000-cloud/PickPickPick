const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
function load(file, customRequire = require) {
  const module = { exports: {} };
  const compiled = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(compiled, { module, exports: module.exports, require: customRequire });
  return module.exports;
}
const catalog = load('lib/configurator.ts');
const state = load('components/configurator/config-state.ts', (id) =>
  id === '@/lib/configurator' ? catalog : require(id),
);
const plain = (value) => JSON.parse(JSON.stringify(value));
const normalize = (ids) => plain(state.normalizeIds(ids));

assert.deepEqual(normalize([]), ['paint-graphite', 'wheel-stock']);
assert.deepEqual(normalize(['unknown', '__proto__', 'constructor', 'toString']), ['paint-graphite', 'wheel-stock']);
assert.equal(normalize(['paint-white', 'paint-steel', 'wheel-sport', 'wheel-offroad']).includes('paint-white'), false);
assert.deepEqual(normalize(['paint-graphite', 'wheel-stock', 'winch', 'winch']), ['paint-graphite', 'wheel-stock', 'winch']);
assert.equal(normalize(['cover-3', 'roller-mech']).includes('cover-3'), false);
assert.equal(normalize(['bar-exp', 'canopy-tour']).includes('bar-exp'), false);
assert.equal(normalize(['canopy-exp', 'bar-sport']).includes('canopy-exp'), false);
const city = normalize(['paint-steel', 'wheel-sport', 'roller-electric', 'steps']);
assert.deepEqual(plain(state.parseOpts(city.join(','))), city);
assert.equal(city.reduce((sum, id) => sum + catalog.configuratorOptionMap[id].price, 0), 272000);
assert.equal(state.toggleId(city, catalog.configuratorOptionMap['paint-steel']).includes('paint-steel'), true);
assert.equal(state.toggleId(city, catalog.configuratorOptionMap['wheel-sport']).includes('wheel-sport'), true);
assert.equal(state.toggleId(city, catalog.configuratorOptionMap.steps).includes('steps'), false);
console.log('Passed 12 configurator-state checks.');
