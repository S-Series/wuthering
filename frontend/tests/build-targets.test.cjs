const { test } = require('node:test');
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
  const result = {}; cache.set(filename, result);
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(code, { exports: result, console: { log() {} }, require: id => {
    const target = id.startsWith('@/') ? path.join(root, id.slice(2)) : path.resolve(path.dirname(filename), id);
    return id.endsWith('.json') ? { default: JSON.parse(fs.readFileSync(target, 'utf8')) } : load(target + '.ts');
  } });
  return result;
}
const { character } = load(path.join(root, 'datas/characters.ts'));
const { weaponDict } = load(path.join(root, 'datas/weapon.ts'));
const { echoDict } = load(path.join(root, 'datas/echos.ts'));
const { FixedStats } = load(path.join(root, 'datas/stats.ts'));
const { harmony } = load(path.join(root, 'datas/harmonies.ts'));
const { calcFinalStat } = load(path.join(root, 'runtime/characterData.helpers.ts'));
const { createEmptyCharacterData } = load(path.join(root, 'types/character.type.ts'));
const { createEmptyEchoRuntime } = load(path.join(root, 'runtime/echo.runtime.ts'));
const { BUILD_TIERS, FINAL_BUILD_SUBSTAT_TARGETS, resolveBuildTarget, getEnergyRegenTarget, getTierTargets, getSuggestedVariant, getTargetConditions, getBuildComparisonStats, evaluateBuildTargets } = load(path.join(root, 'runtime/buildTargets.ts'));
const { characterMeta, characterMetaOverrides, getCharacterMeta } = load(path.join(root, 'datas/characters.meta.ts'));
const { characterGuideData } = load(path.join(root, 'datas/characters.guide.ts'));
const { isValidEchoMainOption } = load(path.join(root, 'runtime/echoMainOption.helpers.ts'));
// Profiles are the source snapshot with the characterMeta / guide overlay; variant.source is the untouched source variant.
const getBuildTargetProfile = resolveBuildTarget;

const source = JSON.parse(fs.readFileSync(path.join(root, 'datas/buildTargets/arca-snapshot.json'), 'utf8'));
const { ARCA_SOURCE_URL, ARCA_SOURCE_UPDATED_AT, ARCA_UPDATE_POLICY, ARCA_SNAPSHOT_SHA256 } = load(path.join(root, 'datas/buildTargets/arca.ts'));
const { weaponStat } = load(path.join(root, 'datas/weaponStats.ts'));
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-7, a+' != '+b);

/** Reference gear as the source describes it: source weapon and main stats, first accepted set rule. */
function build(id, resolved = getBuildTargetProfile(id).variants[0]) {
  const profile = getBuildTargetProfile(id);
  const variant = resolved.source ?? resolved;
  const data = createEmptyCharacterData(id);
  data.weaponId = variant.weaponId ?? profile.weaponId;
  const sets = (resolved.setRules ?? profile.setRules)[0].flatMap(item => Array(item.count).fill(item.id));
  let position4 = 0, position3 = 0;
  variant.costs.forEach((cost, index) => {
    const echo = createEmptyEchoRuntime(cost);
    echo.setId = sets[index];
    const dict = echoDict['Cost'+cost];
    echo.echoId = Object.keys(dict).find(id => dict[id].type.includes(echo.setId)) ?? Object.keys(dict)[0];
    if (index===0 && resolved.mainEchoId) echo.echoId = resolved.mainEchoId;
    const preferred4 = weaponStat[data.weaponId].subStats[0].statId === 'critRate' ? 'critDmg' : 'critRate';
    const statId = cost===4 ? (variant.main4Exact?.[position4++] ?? (variant.main4.includes(preferred4) ? preferred4 : variant.main4[0]))
      : cost===3 ? (variant.main3 ?? variant.main3Options?.[0])[position3++]
      : variant.main1 ?? (profile.primary+'Pct');
    echo.mainOption = {statId, statValue:FixedStats[statId].ValueMain[{4:0,3:1,1:2}[cost]]};
    data.echoData[index] = echo;
  });
  return data;
}

/** What the Detail page recommends: first guide weapon, guide main Echo, meta sets and the first valid meta mains. */
function metaBuild(id, variant, constell = 0) {
  const meta = getCharacterMeta(id, constell), guide = characterGuideData[id];
  const data = createEmptyCharacterData(id);
  data.constell = [constell, 1];
  data.weaponId = guide.guideWeapons[0];
  const [main, ...rest] = meta.harmonySets;
  const full = Math.max(...harmony[main].option.map(option => option.count));
  const sets = full >= 5 ? Array(5).fill(main) : [...Array(full).fill(main), ...rest.flatMap(id => [id, id])].slice(0, 5);
  const used = { 4: 0, 3: 0, 1: 0 };
  variant.costs.forEach((cost, index) => {
    const echo = createEmptyEchoRuntime(cost);
    echo.setId = sets[index];
    echo.echoId = index === 0 ? guide.guideMainEcho : 'echo-' + index;
    const valid = cost === 4 ? meta.cost4MainStats : cost === 3 ? meta.cost3MainStats : [meta.statType + 'Pct'];
    const statId = valid[used[cost]++] ?? valid[0];
    if (statId) echo.mainOption = { statId, statValue: FixedStats[statId].ValueMain[{4:0,3:1,1:2}[cost]] };
    data.echoData[index] = echo;
  });
  return data;
}

test('arca.generated.json was built from the current arca-snapshot.json (run npm run gen:arca)', () => {
  assert.equal(ARCA_SNAPSHOT_SHA256, source.source.inputSha256);
  assert.equal(ARCA_SOURCE_URL, source.source.url);
});

test('Arca profiles come only from the 45 snapshot entries, with one explicit provisional profile', () => {
  const ids = new Set(source.characters.map(row=>row.characterId));
  assert.equal(ids.size,45);
  assert.equal(ARCA_SOURCE_UPDATED_AT,'2026-10-09');
  assert.equal(ARCA_UPDATE_POLICY,'manual-user-request');
  for (const id of Object.keys(character)) {
    const profile = getBuildTargetProfile(id);
    if (id === 'lily') {
      assert.equal(ids.has(id), false);
      assert.equal(profile.sourceKind, 'provisional');
      assert.equal(profile.sourceUrl, undefined);
      continue;
    }
    if (!ids.has(id)) {
      assert.equal(profile,undefined,id);
      assert.equal(getSuggestedVariant(createEmptyCharacterData(id)),undefined,id);
      continue;
    }
    assert.equal(profile.sourceKind,'arca');
    assert.equal(profile.sourceUrl,ARCA_SOURCE_URL);
    assert.ok(profile.weaponId,id+' weapon mapping');
    assert.ok(profile.variants.length,id+' variants');
    assert.ok(profile.setRules.length,id+' set mapping');
    assert.equal(weaponDict[profile.weaponId].id.replace(/[0-9]+$/,''),character[id].weapon,id);
    const raw=source.characters.find(row=>row.characterId===id);
    assert.equal(profile.sourceWeapon,raw.recommendedWeapons);
    for (const variant of profile.variants) {
      assert.equal(variant.costs.length,5);
      assert.ok(variant.costs.reduce((a,b)=>a+b,0)<=12,id);
      for (const value of Object.values(variant.baseline)) assert.ok(Number.isFinite(value)&&value>=0,id);
      // Source reference gear passes exactly when every source main stat is valid in the character meta.
      const gear=build(id,variant), meta=getCharacterMeta(id,0);
      const valid=gear.echoData.slice(0,5).every(echo=>isValidEchoMainOption(meta,echo.cost,echo.mainOption.statId));
      assert.equal(valid,!(id==='shorekeeper'||(id==='cartethyia'&&variant.costs.includes(3))),id+' '+variant.id);
      assert.equal(getTargetConditions(gear,variant).mainOptions,valid,id+' '+variant.id);
    }
  }
});

test('Lily compares the two user-defined thresholds without gear or higher-tier requirements', () => {
  const data = createEmptyCharacterData('lily');
  const variant = getSuggestedVariant(data);
  const thresholds = { hp: 39000, resonanceBns: 260 };
  const result = evaluateBuildTargets(data, variant, thresholds);
  assert.equal(result.tier, 'wellBuilt');
  assert.deepEqual(Object.entries(result.targets.wellBuilt), Object.entries(thresholds));
  assert.equal(Object.keys(result.targets.nearFinal).length, 0);
  assert.equal(Object.keys(result.targets.final).length, 0);
  assert.equal(evaluateBuildTargets(data, variant, { ...thresholds, hp: 38999 }).tier, null);
  assert.equal(evaluateBuildTargets(data, variant, { ...thresholds, resonanceBns: 259.9 }).tier, null);
});

test('direct Arca values stay in the source variant; only Energy Regen is replaced by the meta value', () => {
  const expectations = [
    ['hsin','속공',{atk:2400,critRate:72.5,critDmg:260,resonanceBns:125}],
    ['lucy','속공',{atk:2500,critRate:70,critDmg:265,resonanceBns:130}],
    ['sigrika','권장',{atk:2600,critRate:70,critDmg:270,resonanceBns:150}],
    ['jingran','권장',{hp:50000,critRate:45.5,critDmg:300,resonanceBns:125}],
    ['augusta','속공',{atk:2750,critRate:73,critDmg:220,resonanceBns:125}],
  ];
  for (const [id,label,stats] of expectations) {
    const variant=getBuildTargetProfile(id).variants.find(v=>v.label===label);
    assert.deepEqual(JSON.parse(JSON.stringify(variant.source.baseline)),stats,id);
    assert.deepEqual(JSON.parse(JSON.stringify(variant.baseline)),{...stats,resonanceBns:characterMeta[id].resReq},id);
  }
});

test('missing, nonnumeric and unsupported condition stats stay absent in every derived tier', () => {
  for (const [id,stat] of [['verina','atk'],['verina','critRate'],['verina','critDmg'],['shorekeeper','critDmg'],['mornye','critDmg']]) {
    const variant=getBuildTargetProfile(id).variants[0];
    assert.equal(variant.baseline[stat],undefined,id+' source');
    const tiers=getTierTargets(id,variant,build(id,variant));
    for (const tier of BUILD_TIERS) assert.equal(tiers[tier][stat],undefined,id+' '+tier);
  }
  const cart=getBuildTargetProfile('cartethyia').variants.find(v=>v.costs.join('')==='43111');
  assert.equal(cart.baseline.hp,undefined);
  assert.equal(cart.baseline.critDmg,undefined);
  // Energy Regen is the exception: the meta requirement fills source gaps and explicit zeroes.
  for (const [id,sourceValue] of [['jinhsi',undefined],['rover_aero',undefined],['lucilla',0],['phrolova',0]]) {
    const v=getBuildTargetProfile(id).variants[0];
    assert.equal(v.source.baseline.resonanceBns,sourceValue,id+' source');
    const tiers=getTierTargets(id,v,build(id,v));
    for (const tier of BUILD_TIERS) assert.equal(tiers[tier].resonanceBns,characterMeta[id].resReq,id+' '+tier);
  }
});

test('Lucy and Rebecca require the original 1+2+2 set rule, not five-piece substitutions', () => {
  for (const id of ['lucy','rebecca']) {
    const v=getBuildTargetProfile(id).variants[0], data=build(id,v);
    assert.equal(getTargetConditions(data,v).set,true);
    assert.equal(data.echoData[0].setId,'Adam');
    const counts=data.echoData.slice(0,5).reduce((out,e)=>({...out,[e.setId]:(out[e.setId]??0)+1}),{});
    assert.deepEqual(counts,{Adam:1,Memories:2,Tunes:2});
    data.echoData.forEach(e=>e.setId='Radiance');
    assert.equal(getTargetConditions(data,v).set,false);
    data.echoData.forEach(e=>e.setId='Adam');
    assert.equal(getTargetConditions(data,v).set,false);
  }
});

test('3+2 conditions are retained and a lone three-piece never passes', () => {
  for (const id of ['chisa','iuno','qiuyuan','galbrena','phrolova','augusta']) {
    const v=getBuildTargetProfile(id).variants[0],data=build(id,v);
    assert.equal(getTargetConditions(data,v).set,true,id);
    data.echoData.slice(3,5).forEach(e=>e.setId=null);
    assert.equal(getTargetConditions(data,v).set,false,id);
  }
});

test('milestones use original well-built values and the midpoint only where both inputs exist', () => {
  for (const row of source.characters) {
    const id=row.characterId, p=getBuildTargetProfile(id);
    for(const v of p.variants) {
      const tiers=getTierTargets(id,v,build(id,v));
      for(const [stat,value] of Object.entries(v.baseline)) {
        assert.equal(tiers.wellBuilt[stat],value,id);
        assert.equal(tiers.nearFinal[stat],tiers.final[stat]===undefined?undefined:Math.round((value+tiers.final[stat])/2*10)/10,id+' midpoint');
      }
    }
  }
  const p=getBuildTargetProfile('aemeath'),v=p.variants.find(v=>v.label==='속공'),data=build('aemeath',v),tiers=getTierTargets('aemeath',v,data);
  assert.equal(tiers.final.atk,2505);
  assert.equal(tiers.final.critDmg,269);
  assert.equal(tiers.nearFinal.critDmg,269.5);
  assert.equal(tiers.nearFinal.critRate,74.2);
});

test('missing source 1-cost options are not invented; projections require concrete equipped main stats', () => {
  const v=getBuildTargetProfile('lucy').variants.find(v=>v.label==='속공');
  assert.equal(v.source.main1,null);
  assert.equal(v.main1,'atkPct');
  assert.equal(getTierTargets('lucy',v).final.atk,undefined);
  assert.equal(getTierTargets('lucy',v).nearFinal.atk,undefined);
  assert.equal(getTierTargets('lucy',v).wellBuilt.atk,2500);
  assert.equal(getTierTargets('lucy',v,build('lucy',v)).final.atk,2828);
});

test('comparison includes equipped set and main Echo effects, but excludes Chain and refinement', () => {
  const v=getBuildTargetProfile('lucy').variants.find(v=>v.label==='속공'),data=build('lucy',v);
  data.echoData[0].echoId='X80';
  [6.9,7.5,7.5,8.7,6.9].forEach((statValue,i)=>data.echoData[i].subOptions[0]={statId:'critRate',statValue});
  const before=getBuildComparisonStats(data);
  close(before.critRate,87.5);
  data.constell=[6,5];
  for(const stat of ['atk','critRate','critDmg','resonanceBns']) close(getBuildComparisonStats(data)[stat],before[stat]);
  data.echoData.forEach(e=>e.setId='Radiance');
  data.echoData[4].setId=null;
  const partial=getBuildComparisonStats(data);
  close(partial.critRate,before.critRate);
  data.echoData[4].setId='Radiance';
  const after=getBuildComparisonStats(data);
  const normalized=calcFinalStat({...data,constell:[0,1]},data.echoDataIndex,{Radiance:5});
  assert.ok(after.critRate>partial.critRate);
  for(const stat of ['atk','critRate','critDmg','resonanceBns']) close(after[stat],normalized[stat]);
});

test('projected final targets include the selected main Echo and fixed substat budgets', () => {
  const v=getBuildTargetProfile('lucy').variants.find(v=>v.label==='속공'),data=build('lucy',v);
  data.echoData[0].echoId='R56';
  assert.equal(getTierTargets('lucy',v,data).final.atk,2950);
  for(const id of ['aemeath','zani','camellya']) {
    const v=getBuildTargetProfile(id).variants[0],data=build(id,v),target=getTierTargets(id,v,data).final;
    data.echoData[0].subOptions[0]={statId:'atkPct',statValue:35};
    data.echoData[0].subOptions[1]={statId:'critDmg',statValue:75};
    const stats=getBuildComparisonStats(data);
    assert.equal(stats.atk,target.atk,id);
    assert.equal(stats.critDmg,target.critDmg,id);
  }
});

test('unregistered targets cannot promote a build, and wrong gear never gets a milestone', () => {
  const data=createEmptyCharacterData('suoming');
  assert.equal(evaluateBuildTargets(data,{}).tier,null);
  assert.deepEqual(JSON.parse(JSON.stringify(getTierTargets('suoming',{}))),{wellBuilt:{},nearFinal:{},final:{}});
  const v=getBuildTargetProfile('aemeath').variants.find(v=>v.label==='속공'),good=build('aemeath',v);
  const final=getTierTargets('aemeath',v,good).final;
  assert.equal(evaluateBuildTargets(good,v,final).tier,'final');
  good.weaponId='sword001';
  assert.equal(evaluateBuildTargets(good,v,final).tier,'final','any guide weapon keeps the tier');
  good.weaponId='sword003';
  assert.equal(evaluateBuildTargets(good,v,final).tier,null);
  good.weaponId='sword009';
  good.echoData[1].mainOption.statId='resonanceBns';
  assert.equal(evaluateBuildTargets(good,v,final).tier,null);
});

test('source-specific exceptions stay registered without inventing alternate crit targets', () => {
  const p=getBuildTargetProfile('shorekeeper'),fallacy=p.variants.find(v=>v.mainEchoId);
  assert.equal(fallacy.source.baseline.resonanceBns,230);
  // Meta-first makes the Fallacy variant's only difference (lower Energy Regen) disappear; it stays selectable.
  assert.equal(fallacy.baseline.resonanceBns,260);
  assert.equal(getSuggestedVariant(metaBuild('shorekeeper',fallacy)).id,fallacy.id);
  const cam=getBuildTargetProfile('camellya');
  assert.equal(cam.variants.length,1);
  assert.equal(cam.variants[0].baseline.critRate,65);
  assert.equal(cam.variants[0].baseline.critDmg,280);
  const sub=getBuildTargetProfile('suisui').variants[0];
  assert.equal(sub.costs.join(''),'33111');
  assert.equal(sub.baseline.critRate,20);
  assert.equal(sub.baseline.critDmg,undefined);
});

test('layout-specific source weapon, set and main Echo conditions are enforced', () => {
  const cart=getBuildTargetProfile('cartethyia').variants.find(v=>v.costs.join('')==='43111');
  const data=build('cartethyia',cart);
  // The source weapon stays the ATK reference, but only guide weapons satisfy the condition.
  assert.equal(cart.weaponId,'sword003');
  assert.equal(getTargetConditions(data,cart).weapon,false);
  data.weaponId=getBuildTargetProfile('cartethyia').weaponId;
  assert.equal(getTargetConditions(data,cart).weapon,true);
  const lucilla=getBuildTargetProfile('lucilla').variants[0], buildLucilla=build('lucilla',lucilla);
  assert.equal(getTargetConditions(buildLucilla,lucilla).set,true);
  buildLucilla.echoData.forEach(e=>e.setId='Cloud');
  assert.equal(getTargetConditions(buildLucilla,lucilla).set,false);
  for (const id of ['cartethyia','qingxiao','galbrena','jingran','lucilla','suisui','verina']) {
    const v=getBuildTargetProfile(id).variants[0], gear=build(id,v);
    assert.equal(v.mainEchoId,characterGuideData[id].guideMainEcho,id);
    assert.equal(getTargetConditions(gear,v).mainOptions,true,id);
    gear.echoData[0].echoId='not-the-source-main-echo';
    assert.equal(getTargetConditions(gear,v).mainOptions,false,id);
  }
});

test('Energy Regen targets come from the character meta for every character and Chain', () => {
  const former = { hsin:120, jingran:120, xuanling:125, rebecca:125, lucy:125, mornye:260, chisa:135, zani:125, brant:270, carlotta:110, shorekeeper:260, rover_spectro:130, verina:220 };
  for (const [id,value] of Object.entries(former)) {
    assert.equal(characterMeta[id].resReq,value,id);
    assert.equal(getEnergyRegenTarget(createEmptyCharacterData(id)),value,id);
    for (const v of getBuildTargetProfile(id).variants) assert.equal(v.baseline.resonanceBns,value,id+' '+v.id);
  }
  for (const id of Object.keys(character)) {
    const constells=[0,...(characterMetaOverrides[id]??[]).map(item=>item.minConstell)];
    for (const constell of constells) {
      const data=createEmptyCharacterData(id);
      data.constell=[constell,1];
      const target=getCharacterMeta(id,constell).resReq;
      assert.equal(getEnergyRegenTarget(data),target,id+' C'+constell);
      for (const v of getBuildTargetProfile(id,constell)?.variants??[]) {
        assert.equal(v.baseline.resonanceBns,target,id+' C'+constell+' '+v.id);
        if (getBuildTargetProfile(id).sourceKind==='arca') assert.equal(getTierTargets(id,v,data).wellBuilt.resonanceBns,target,id+' C'+constell);
      }
    }
  }
  const lynae=createEmptyCharacterData('lynae');
  assert.equal(getEnergyRegenTarget(lynae),130);
  assert.equal(getSuggestedVariant(lynae).baseline.resonanceBns,130);
  lynae.constell=[1,1];
  assert.equal(getEnergyRegenTarget(lynae),110);
  assert.equal(getSuggestedVariant(lynae).baseline.resonanceBns,110);
  // Characters without a source profile still get a gauge target.
  assert.equal(getBuildTargetProfile('sanhua'),undefined);
  assert.equal(getEnergyRegenTarget(createEmptyCharacterData('sanhua')),characterMeta.sanhua.resReq);
});

test('the Detail recommendation satisfies every condition of every source layout', () => {
  for (const id of Object.keys(character)) {
    const constells=[0,...(characterMetaOverrides[id]??[]).map(item=>item.minConstell)];
    for (const constell of constells) {
      const profile=getBuildTargetProfile(id,constell);
      if (!profile||profile.sourceKind!=='arca') continue;
      for (const v of profile.variants) {
        const expected=!(id==='cartethyia'&&constell<3&&v.costs.includes(3));
        const conditions=getTargetConditions(metaBuild(id,v,constell),v);
        assert.deepEqual({...conditions},{weapon:true,mainOptions:expected,set:true},id+' C'+constell+' '+v.id);
      }
    }
  }
});

test('main-stat conditions follow isValidEchoMainOption instead of the source list', () => {
  const shore=getBuildTargetProfile('shorekeeper').variants[0], crit=metaBuild('shorekeeper',shore);
  assert.equal(crit.echoData[0].mainOption.statId,'critRate');
  assert.equal(getTargetConditions(crit,shore).mainOptions,true);
  assert.equal(getTargetConditions(build('shorekeeper',shore),shore).mainOptions,false,'source HP%/Healing 4-cost');
  const layout=v=>v.costs.join('')==='43111';
  const cart0=getBuildTargetProfile('cartethyia',0).variants.find(layout), cart3=getBuildTargetProfile('cartethyia',3).variants.find(layout);
  const gear=constell=>{
    const data=build('cartethyia',cart0);
    data.constell=[constell,1];
    return data;
  };
  assert.equal(gear(0).echoData[1].mainOption.statId,'aeroBns');
  assert.equal(getTargetConditions(gear(0),cart0).mainOptions,false);
  assert.equal(getTargetConditions(gear(2),getBuildTargetProfile('cartethyia',2).variants.find(layout)).mainOptions,false);
  assert.equal(getTargetConditions(gear(3),cart3).mainOptions,true);
  // Below Chain 3 the 3-cost layout is never suggested; from Chain 3 it is.
  assert.equal(getSuggestedVariant(gear(0)).costs.join(''),'44111');
  assert.equal(getSuggestedVariant(gear(3)).id,cart3.id);
  // Variants of one layout share the meta conditions; the source main-stat pattern still picks the stat baseline.
  for (const v of getBuildTargetProfile('lynae').variants) assert.equal(getSuggestedVariant(build('lynae',v)).id,v.id);
});

test('set, weapon and main Echo conditions follow the character meta and guide', () => {
  const equip=(id,sets)=>{
    const v=getBuildTargetProfile(id).variants[0], data=metaBuild(id,v);
    sets.forEach((setId,index)=>data.echoData[index].setId=setId);
    return getTargetConditions(data,v).set;
  };
  assert.equal(equip('rover_spectro',Array(5).fill('Radiance')),true);
  assert.equal(equip('rover_spectro',Array(5).fill('Light')),false,'source-only set');
  assert.equal(equip('rover_aero',Array(5).fill('Welkin')),true);
  assert.equal(equip('rover_aero',Array(5).fill('Pilgrimage')),false,'source-only set');
  assert.equal(equip('zhezhi',Array(5).fill('Frost')),true,'any listed 5-piece set');
  assert.equal(equip('qiuyuan',['Law','Law','Law','Sound','Sound']),true,'core set with any listed partner');
  assert.equal(equip('qiuyuan',Array(5).fill('Clouds')),false,'source-only set');
  assert.equal(equip('qiuyuan',Array(5).fill('Sound')),false,'partner sets alone');
  assert.equal(equip('lucy',['Adam','Light','Light','Leap','Leap']),true);
  const calcharo=getBuildTargetProfile('calcharo'), v=calcharo.variants[0], data=metaBuild('calcharo',v);
  for (const weaponId of characterGuideData.calcharo.guideWeapons) {
    data.weaponId=weaponId;
    assert.equal(getTargetConditions(data,v).weapon,true,weaponId);
  }
  assert.equal(characterGuideData.calcharo.guideWeapons.includes(calcharo.weaponId),false);
  data.weaponId=calcharo.weaponId;
  assert.equal(getTargetConditions(data,v).weapon,false,'source-only weapon');
  // A source main-Echo requirement is replaced by the guide's main Echo; layouts without one stay unrestricted.
  for (const id of ['lucilla','suisui']) {
    const variant=getBuildTargetProfile(id).variants[0], gear=build(id,variant);
    assert.notEqual(variant.source.mainEchoId,characterGuideData[id].guideMainEcho,id);
    assert.equal(getTargetConditions(gear,variant).mainOptions,true,id);
    gear.echoData[0].echoId=variant.source.mainEchoId;
    assert.equal(getTargetConditions(gear,variant).mainOptions,false,id);
  }
  assert.equal(getBuildTargetProfile('lynae').variants[0].mainEchoId,undefined);
});