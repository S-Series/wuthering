const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '../src');
const cache = new Map();
function load(filename) {
  filename = path.resolve(filename);
  if (cache.has(filename)) return cache.get(filename);
  const result = {};
  cache.set(filename, result);
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, { exports: result, console: { log() {} }, require: id => {
    const target = id.startsWith('@/') ? path.join(root, id.slice(2)) : path.resolve(path.dirname(filename), id);
    return load(fs.existsSync(target + '.ts') ? target + '.ts' : path.join(target, 'index.ts'));
  } });
  return result;
}
const {
  PURE_SUPPORTER_IDS, PURE_SUPPORTER_RANK_OFFSET,
  getCharacterRankOffset, getCharacterRankFor, rankFromTotalScore,
} = load(path.join(root, 'runtime/characterRank.ts'));
const { getCharacterRank, getEquipmentRank } = load(path.join(root, 'types/character.type.ts'));
const { character } = load(path.join(root, 'datas/characters.ts'));

const CUTS = [[350, 'TT'], [325, 'T'], [300, 'SSS'], [250, 'SS'], [225, 'S'], [200, 'A']];

test('default thresholds are unchanged for ordinary characters', () => {
  for (const [cut, rank] of CUTS) {
    assert.equal(rankFromTotalScore(cut), rank);
    assert.equal(getCharacterRank(cut), rank);
    assert.equal(getCharacterRankFor('jinhsi', cut), rank);
    assert.notEqual(getCharacterRankFor('jinhsi', cut - 0.1), rank);
  }
  assert.equal(getCharacterRankFor('jinhsi', 199.9), 'B');
  assert.equal(getCharacterRankFor('jinhsi', 0), 'Empty');
  assert.equal(getCharacterRankOffset('jinhsi'), 0);
  assert.equal(getCharacterRankOffset(undefined), 0);
});

test('pure supporters are graded against thresholds lowered by 150 pt', () => {
  assert.equal(PURE_SUPPORTER_RANK_OFFSET, 150);
  assert.equal([...PURE_SUPPORTER_IDS].sort().join(), 'mornye,shorekeeper,verina');
  assert.equal(PURE_SUPPORTER_IDS.map(id => character[id].kr).sort().join(), ['모니에', '벨리나', '파수인'].sort().join());
  for (const id of PURE_SUPPORTER_IDS) {
    assert.equal(getCharacterRankOffset(id), 150);
    for (const [cut, rank] of CUTS) {
      assert.equal(getCharacterRankFor(id, cut - 150), rank, `${id} reaches ${rank} at ${cut - 150}`);
      assert.notEqual(getCharacterRankFor(id, cut - 150.1), rank);
    }
    assert.equal(getCharacterRankFor(id, 49.9), 'B');
    assert.equal(getCharacterRankFor(id, 0), 'Empty', 'an empty build never gets a rank from the offset');
    assert.equal(getCharacterRankFor(id, 500), 'TT');
  }
});

test('the offset only moves the build rank; per-echo ranks keep their thresholds', () => {
  assert.equal(getEquipmentRank(45), 'A');
  assert.equal(getEquipmentRank(44.9), 'B');
  assert.equal(getEquipmentRank(70), 'TT');
});
