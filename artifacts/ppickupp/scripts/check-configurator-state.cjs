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
  id === '../../lib/configurator.ts' ? catalog : require(id),
);
const plain = (value) => JSON.parse(JSON.stringify(value));
const normalize = (ids) => plain(state.normalizeIds(ids));

assert.deepEqual(normalize([]), ['paint-graphite', 'wheel-stock']);
assert.deepEqual(normalize(['unknown', '__proto__', 'constructor', 'toString']), ['paint-graphite', 'wheel-stock']);
assert.equal(normalize(['paint-white', 'paint-steel', 'wheel-sport', 'wheel-offroad']).includes('paint-white'), false);
assert.deepEqual(normalize(['paint-graphite', 'wheel-stock', 'winch', 'winch']), ['paint-graphite', 'wheel-stock', 'winch']);
assert.equal(normalize(['cover-3', 'roller-mech']).includes('cover-3'), false);
assert.equal(normalize(['bar-exp', 'canopy-tour']).includes('bar-exp'), false);
assert.equal(normalize(['canopy-exp', 'bar-sport']).includes('canopy-exp'), true);
assert.equal(normalize(['canopy-exp', 'bar-sport']).includes('bar-sport'), false);
assert.equal(normalize(['bar-sport']).includes('bar-sport'), false);
assert.equal(normalize(['bar-exp']).includes('bar-exp'), false);
for (const roller of ['roller-mech', 'roller-electric']) {
  assert.equal(normalize([roller, 'bar-sport']).includes('bar-sport'), true);
  assert.equal(normalize(['bar-exp', roller]).includes('bar-exp'), true);
  const ids = normalize([roller, 'bar-sport']);
  const removed = state.toggleId(ids, catalog.configuratorOptionMap[roller]);
  assert.equal(removed.includes('bar-sport'), false, 'removing roller must remove bar and its price');
  for (const bed of ['cover-3', 'cover-4', 'cover-5', 'canopy-exp', 'canopy-tour']) {
    const changed = state.toggleId(ids, catalog.configuratorOptionMap[bed]);
    assert.equal(changed.includes('bar-sport'), false);
    assert.equal(changed.includes(bed), true);
  }
}
for (const side of ['left', 'right']) {
  const id = 'pickupbox-' + side;
  assert.equal(normalize([id]).includes(id), true);
  assert.equal(state.toggleId(normalize([id]), catalog.configuratorOptionMap[id]).includes(id), false);
}
assert.equal(normalize(['pickupbox-left', 'pickupbox-right']).includes('pickupbox-left'), false);
assert.equal(normalize(['pickupbox-right', 'pickupbox-left']).includes('pickupbox-right'), false);
const boxIds = ['pickupbox-left', 'pickupbox-right', 'pickupbox-both'];
for (const previous of boxIds) {
  for (const next of boxIds) {
    const ids = normalize([previous, next]);
    assert.equal(ids.filter(id => boxIds.includes(id)).length, 1);
    assert.equal(ids.includes(next), true);
  }
}
const bothBoxes = normalize(['pickupbox-both']);
assert.deepEqual(plain(state.parseOpts(bothBoxes.join(','))), bothBoxes);
assert.equal(state.toggleId(bothBoxes, catalog.configuratorOptionMap['pickupbox-both']).includes('pickupbox-both'), false);
assert.equal(catalog.configuratorOptionMap['pickupbox-both'].price,
  catalog.configuratorOptionMap['pickupbox-left'].price + catalog.configuratorOptionMap['pickupbox-right'].price);
assert.deepEqual(plain(catalog.configuratorOptions.filter(o => o.category === 'yashchiki').map(o => o.id)), boxIds);
assert.deepEqual(plain(catalog.configuratorOptions.filter(o => o.category === 'oborudovanie').map(o => o.id)), ['winch', 'lightbar', 'steps', 'skid', 'towbar']);
for (const legacy of ['bar-exp', 'cover-4', 'cover-5']) {
  const ids = normalize(['roller-mech', legacy]);
  assert.equal(ids.includes(legacy), true, 'old shared IDs must still resolve');
  assert.deepEqual(plain(state.parseOpts(ids.join(','))), ids);
}
assert.equal(catalog.configuratorOptions.filter(o => o.group === 'dugi' && !o.legacy).length, 1);
const originalPrices = {
  'wheel-stock': 0, 'wheel-offroad': 104000, 'wheel-sport': 132000,
  'roller-electric': 94000, 'roller-mech': 62000,
  'canopy-exp': 268000, 'canopy-tour': 174000,
  'bar-sport': 92000, 'bar-exp': 118000,
  'cover-3': 58000, 'cover-4': 78000, 'cover-5': 96000,
  winch: 74000, lightbar: 32000, steps: 18000, skid: 42000, towbar: 32000,
};
for (const [id, expected] of Object.entries(originalPrices)) assert.equal(catalog.configuratorOptionMap[id].price, expected);
const city = normalize(['paint-steel', 'wheel-sport', 'roller-electric', 'steps']);
assert.deepEqual(plain(state.parseOpts(city.join(','))), city);
assert.equal(city.reduce((sum, id) => sum + catalog.configuratorOptionMap[id].price, 0), 272000);
assert.equal(state.toggleId(city, catalog.configuratorOptionMap['paint-steel']).includes('paint-steel'), true);
assert.equal(state.toggleId(city, catalog.configuratorOptionMap['wheel-sport']).includes('wheel-sport'), true);
assert.equal(state.toggleId(city, catalog.configuratorOptionMap.steps).includes('steps'), false);
console.log('Passed configurator state, compatibility, legacy links, side selection and price checks.');
