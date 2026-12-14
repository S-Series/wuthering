const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/stores/cloudSyncSelection.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const context = { exports: {} };
vm.runInNewContext(compiled, context);
const {
  normalizeSelectedCharacterIds,
  pickSelectedCharacters,
  mergeSelectedCharacters,
  toggleSelectedCharacterId,
} = context.exports;
const plain = value => JSON.parse(JSON.stringify(value));

const local = { rover_spectro: { level: 90 }, aemeath: { level: 80 }, jinhsi: { level: 70 } };
const cloud = { rover_spectro: { level: 10 }, aemeath: { level: 20 }, galbrena: { level: 30 } };

test('pick sends only the selected characters that exist in the source', () => {
  assert.deepEqual(plain(pickSelectedCharacters(local, ['aemeath', 'jinhsi'])), { aemeath: { level: 80 }, jinhsi: { level: 70 } });
  assert.deepEqual(plain(pickSelectedCharacters(local, ['galbrena'])), {}, 'a character missing in the source is not invented');
  assert.deepEqual(plain(pickSelectedCharacters(local, [])), {});
  assert.deepEqual(plain(pickSelectedCharacters(local, ['aemeath', 'aemeath'])), { aemeath: { level: 80 } });
});

test('download merge replaces only selected characters and keeps the rest of the local data', () => {
  const { merged, appliedIds, missingIds } = mergeSelectedCharacters(local, cloud, ['rover_spectro', 'galbrena']);
  assert.deepEqual(plain(merged), {
    rover_spectro: { level: 10 },
    aemeath: { level: 80 },
    jinhsi: { level: 70 },
    galbrena: { level: 30 },
  });
  assert.deepEqual(plain(appliedIds), ['rover_spectro', 'galbrena']);
  assert.deepEqual(plain(missingIds), []);
});

test('upload merge mirrors the cloud result: unselected cloud characters stay untouched', () => {
  const { merged } = mergeSelectedCharacters(cloud, local, ['aemeath']);
  assert.deepEqual(plain(merged), { rover_spectro: { level: 10 }, aemeath: { level: 80 }, galbrena: { level: 30 } });
});

test('a selected character missing in the source keeps the existing value and is reported', () => {
  const { merged, appliedIds, missingIds } = mergeSelectedCharacters(local, cloud, ['jinhsi', 'aemeath']);
  assert.deepEqual(plain(merged.jinhsi), { level: 70 }, 'missing source must not delete the local character');
  assert.deepEqual(plain(merged.aemeath), { level: 20 });
  assert.deepEqual(plain(appliedIds), ['aemeath']);
  assert.deepEqual(plain(missingIds), ['jinhsi']);
});

test('an empty selection is a no-op and inputs are never mutated', () => {
  const localBefore = plain(local);
  const cloudBefore = plain(cloud);
  const { merged, appliedIds } = mergeSelectedCharacters(local, cloud, []);
  assert.deepEqual(plain(merged), localBefore);
  assert.deepEqual(plain(appliedIds), []);
  assert.notEqual(merged, local);
  mergeSelectedCharacters(local, cloud, ['rover_spectro', 'galbrena']);
  assert.deepEqual(plain(local), localBefore);
  assert.deepEqual(plain(cloud), cloudBefore);
});

test('selection helpers drop unknown ids and duplicates and toggle membership', () => {
  assert.deepEqual(plain(normalizeSelectedCharacterIds(['aemeath', 'ghost', 'aemeath', 'jinhsi'], ['jinhsi', 'aemeath'])), ['aemeath', 'jinhsi']);
  assert.deepEqual(plain(toggleSelectedCharacterId(['aemeath'], 'jinhsi')), ['aemeath', 'jinhsi']);
  assert.deepEqual(plain(toggleSelectedCharacterId(['aemeath', 'jinhsi'], 'aemeath')), ['jinhsi']);
});
