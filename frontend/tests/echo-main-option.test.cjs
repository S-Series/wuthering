const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.join(__dirname, '../src');
const cache = new Map();
function load(relative) {
  if (cache.has(relative)) return cache.get(relative);
  const filename = path.join(root, relative);
  const result = {};
  cache.set(relative, result);
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, { exports: result, require: id => {
    if (id === '@/datas/echos') return { echoDict: {}, getEcho: () => null, getEchoCost: () => null, isEchoOfCost: () => false };
    if (id === 'react/jsx-runtime') return {};
    const target = id.startsWith('@/') ? id.slice(2) : path.join(path.dirname(relative), id);
    for (const ext of ['.ts', '.tsx']) if (fs.existsSync(path.join(root, target + ext))) return load(target + ext);
    throw Error('Unexpected import: ' + id);
  } });
  return result;
}
const { characterMeta, getCharacterMeta } = load('datas/characters.meta.ts');
const { FixedStats } = load('datas/stats.ts');
const { isValidEchoMainOption, countInvalidEquippedMainOptions } = load('runtime/echoMainOption.helpers.ts');
const { getStatOptionBase, getSubStatOptions } = load('components/features/Card/Echo/echoOptions.helpers.tsx');
const echo = (cost, statId) => ({ cost, mainOption: { statId, statValue: 0 }, subOptions: [] });

test('main dropdown recognizes accepted elemental bonuses without substat weights', () => {
  for (const id of ['hsin', 'suoming']) {
    const options = getStatOptionBase('kr', id, 3);
    assert.equal(options.find(o => o.value === 'electroBns').relevanceTier, 'valid');
    assert.equal(options.find(o => o.value === 'electroBns').scoreWeight, 0);
    assert.equal(options.find(o => o.value === 'fusionBns').relevanceTier, 'invalid');
  }
  assert.equal(getStatOptionBase('kr', 'hsin').find(o => o.value === 'skillBns').relevanceTier, 'valid');
});
test('Lily guide classifications match rollable substats and keep Healing Bonus as a main option', () => {
  const substats = getSubStatOptions('kr', 'lily');
  const values = tier => Array.from(substats.filter(option => option.relevanceTier === tier), option => option.value).sort();
  assert.deepEqual(values('valid'), ['hpPct', 'resonanceBns']);
  assert.deepEqual(values('partial'), ['hp']);
  assert.equal(substats.some(option => option.value === 'healBns'), false);
  assert.equal(getStatOptionBase('kr', 'lily', 4).find(option => option.value === 'healBns').relevanceTier, 'valid');
});
test('shared substat options preserve scoring relevance for every character and exclude main-only stats', () => {
  const { characterScoreSheet } = load('datas/characterScoreSheet.ts');
  const rollable = Object.values(FixedStats).filter(stat => stat.id !== 'dummy' && stat.ValueSub.length > 0);
  for (const [id, meta] of Object.entries(characterMeta)) {
    const options = getSubStatOptions('en', id);
    assert.deepEqual(Array.from(options, option => option.value).sort(), rollable.map(stat => stat.id).sort(), id);
    for (const { value, relevanceTier } of options) {
      const score = characterScoreSheet[id][value] ?? 0;
      const flat = value === 'atk' ? (characterScoreSheet[id].atkPct ?? 0) >= 1 : value === meta.statType;
      assert.equal(relevanceTier, score >= 1 ? 'valid' : score > 0 || flat ? 'partial' : 'invalid', id + '/' + value);
    }
  }
});
test('all characters use the same accepted main stats in dropdowns and scoring', () => {
  for (const [id, meta] of Object.entries(characterMeta)) {
    for (const cost of [1, 3, 4]) {
      for (const option of getStatOptionBase('en', id, cost)) {
        assert.equal(option.relevanceTier === 'valid', isValidEchoMainOption(meta, cost, option.value), id + '/' + cost + '/' + option.value);
      }
    }
  }
});
test('Cartethyia accepts cost-3 HP% and Aero mains only from Chain 3', () => {
  const { calcAllEchoScore } = load('runtime/characterData.helpers.ts');
  const tier = (constell, statId) => getStatOptionBase('kr', 'cartethyia', 3, constell).find(o => o.value === statId).relevanceTier;
  const scoreOf = (constell, statId) => calcAllEchoScore({ characterId: 'cartethyia', weaponId: null, constell: [constell, 1],
    echoData: Array.from({ length: 10 }, () => echo(3, statId)), echoDataIndex: [0, 1, 2, 3, 4] })[0][1];
  for (const constell of [0, 2]) {
    const meta = getCharacterMeta('cartethyia', constell);
    for (const statId of ['hpPct', 'aeroBns', 'atkPct']) {
      assert.equal(isValidEchoMainOption(meta, 3, statId), false, constell + '/' + statId);
      assert.equal(tier(constell, statId), 'invalid', constell + '/' + statId);
    }
  }
  for (const constell of [3, 6]) {
    const validMeta = getCharacterMeta('cartethyia', constell);
    for (const statId of ['hpPct', 'aeroBns']) {
      assert.equal(isValidEchoMainOption(validMeta, 3, statId), true, constell + '/' + statId);
      assert.equal(tier(constell, statId), 'valid', constell + '/' + statId);
      assert.equal(scoreOf(constell, statId) - scoreOf(2, statId), 10, constell + '/' + statId);
    }
    assert.equal(isValidEchoMainOption(validMeta, 3, 'atkPct'), false, constell + '/atkPct');
    assert.equal(tier(constell, 'atkPct'), 'invalid', constell + '/atkPct');
    assert.equal(scoreOf(constell, 'atkPct'), scoreOf(0, 'atkPct'), constell + '/atkPct');
  }
  for (const statId of ['hpPct', 'aeroBns']) assert.equal(scoreOf(2, statId), scoreOf(0, statId), statId);
  const meta = getCharacterMeta('cartethyia', 6);
  assert.deepEqual(Array.from(characterMeta.cartethyia.cost3MainStats), []);
  assert.equal(isValidEchoMainOption(meta, 4, 'critRate'), true);
  assert.equal(isValidEchoMainOption(meta, 1, 'hpPct'), true);
});
test('invalid count follows equipped order and ignores spare echoes', () => {
  const echoes = [echo(4, 'critRate'), echo(3, 'electroBns'), echo(3, 'fusionBns'), echo(1, 'atkPct'), echo(1, 'hpPct'), echo(3, 'atkPct')];
  assert.equal(countInvalidEquippedMainOptions(echoes, [0, 1, 5, 3, 4, 2], characterMeta.hsin), 1);
  assert.equal(countInvalidEquippedMainOptions(echoes, [0, 1, 2, 3, 4, 5], characterMeta.hsin), 2);
});
test('resonance shortage and penalty remain separate from actual invalid main count', () => {
  const { calcFinalScore } = load('runtime/characterData.helpers.ts');
  const { getCharacterScore } = load('datas/characterScoreSheet.ts');
  const cData = { characterId: 'hsin', weaponId: null, constell: [0, 1], echoData: [echo(4, 'critRate'), echo(3, 'electroBns'), echo(3, 'atkPct'), echo(1, 'atkPct'), echo(1, 'hpPct')], echoDataIndex: [0, 1, 2, 3, 4] };
  const scores = Array.from({ length: 5 }, () => [0, 80]);
  const enough = calcFinalScore(cData, { critRate: 13, resonanceBns: 120 }, null, scores)[1];
  const invalidBefore = countInvalidEquippedMainOptions(cData.echoData, cData.echoDataIndex, characterMeta.hsin);
  const low = calcFinalScore(cData, { critRate: 13, resonanceBns: 100 }, null, scores)[1];
  const weight = getCharacterScore('hsin', null, 0, cData.echoData).resonanceBns;
  assert.equal(enough - low, Math.round((40 + 5 * weight) * 10) / 10);
  assert.equal(invalidBefore, 1);
  assert.equal(countInvalidEquippedMainOptions(cData.echoData, cData.echoDataIndex, characterMeta.hsin), invalidBefore);
});
