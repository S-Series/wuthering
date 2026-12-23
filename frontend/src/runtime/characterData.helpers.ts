import { character } from "@/datas/characters";
import type { CharacterData, CharacterStat, ScoreList } from "@/types/character.type";
import type { EchoRuntime, EchoStatOption } from "@/runtime/echo.runtime";
import { characterStat } from "@/datas/characterStats";
import type { CharacterId } from "@/datas/ids";
import { getCharacterConstellStatBonuses } from "@/datas/characterConstellStats";
import { getWeaponEffectStat, getWeaponPrimaryStat, weaponStat } from "@/datas/weaponStats";
import { weaponDict, type WeaponId } from "@/datas/weapon";
import { FixedStats, type StatId } from "@/datas/stats";
import { getEcho, isEchoOfCost, type EchoData, type EchoId } from "@/datas/echos";
import { harmony, type HarmonyId } from "@/datas/harmonies";
import { characterScoreSheet, getCharacterScore, type CharacterScore } from "@/datas/characterScoreSheet";
import { characterMeta, getCharacterMeta, type CharacterMeta } from "@/datas/characters.meta";
import { isValidEchoMainOption } from "./echoMainOption.helpers";
import { getCritRateBudget } from "./critRateScore.helpers";
import { getCharacterScoringStats } from "./scoreSetEffects";

type EchoIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
type SubIndex = 0 | 1 | 2 | 3 | 4;

export const setWeaponId = (
  data: CharacterData,
  weaponId: WeaponId | null
): CharacterData => {
  return { ...data, weaponId };
};

export const setEchoDataIndexes = (
  data: CharacterData,
  echoDataIndexes: [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number
  ]
): CharacterData => {
  return { ...data, echoDataIndex: echoDataIndexes };
};

export const patchConstell = (
  data: CharacterData,
  isMain: boolean,
  value: number
): Partial<CharacterData> => {
  const next: CharacterData["constell"] = [data.constell[0], data.constell[1]];

  next[isMain ? 0 : 1] = isMain ? value : Math.max(1, value);

  return { constell: next };
};

const updateEchoAtPatch = (
  data: CharacterData,
  echoIndex: EchoIndex,
  fn: (echo: EchoRuntime) => EchoRuntime
): Partial<CharacterData> => {
  const prev = data.echoData[echoIndex];
  if (!prev) return {};

  const nextEchoData: CharacterData["echoData"] = [...data.echoData];
  nextEchoData[echoIndex] = fn(prev);

  return { echoData: nextEchoData };
};

export const setEchoId = (
  data: CharacterData,
  echoIndex: EchoIndex,
  echoId: EchoId
): Partial<CharacterData> => {
  return updateEchoAtPatch(data, echoIndex, (e) => ({ ...e, echoId }));
};

export const setEchoSetId = (
  data: CharacterData,
  echoIndex: EchoIndex,
  setId: HarmonyId
): Partial<CharacterData> => {
  return updateEchoAtPatch(data, echoIndex, (e) => ({ ...e, setId }));
};

export const setEchoCost = (
  data: CharacterData,
  echoIndex: EchoIndex,
  cost: EchoRuntime["cost"]
): Partial<CharacterData> => {
  return updateEchoAtPatch(data, echoIndex, (e) => ({ ...e, cost }));
};

export const patchEchoMainOption = (
  data: CharacterData,
  echoIndex: EchoIndex,
  patch: Partial<EchoStatOption>
): Partial<CharacterData> => {
  return updateEchoAtPatch(data, echoIndex, (e) => ({
    ...e,
    mainOption: { ...e.mainOption, ...patch },
  }));
};

export const patchEchoSubOption = (
  data: CharacterData,
  echoIndex: EchoIndex,
  subIndex: SubIndex,
  patch: Partial<EchoStatOption>
): Partial<CharacterData> => {
  return updateEchoAtPatch(data, echoIndex, (e) => {
    const nextSubs = [...e.subOptions] as EchoRuntime["subOptions"];
    nextSubs[subIndex] = { ...nextSubs[subIndex], ...patch };
    return { ...e, subOptions: nextSubs };
  });
};

export const patchEchoAt = (
  data: CharacterData,
  echoIndex: EchoIndex,
  patch: Partial<EchoRuntime>
): Partial<CharacterData> => {
  return updateEchoAtPatch(data, echoIndex, (e) => ({
    ...e,
    ...patch,
  }));
};

const createEmptyCharacterStat = (): CharacterStat => ({
  hp: 0,
  atk: 0,
  def: 0,
  resonanceBns: 0,
  critRate: 0,
  critDmg: 0,

  aero: 0,
  fusion: 0,
  glacio: 0,
  electro: 0,
  havoc: 0,
  spectro: 0,

  basic: 0,
  heavy: 0,
  skill: 0,
  liberation: 0,
  heal: 0,

  dummy: 0,
});

const createEmptyStatTotals = () =>
  Object.fromEntries(
    Object.values(FixedStats).map((stat) => [stat.id, 0])
  ) as Record<StatId, number>;

/** Flat main stat every echo gets from its cost. */
const ECHO_COST_FIXED_STAT: Partial<Record<number, { statId: "atk" | "hp"; value: number }>> = {
  4: { statId: "atk", value: 150 },
  3: { statId: "atk", value: 100 },
  1: { statId: "hp", value: 2280 },
};

/**
 * Empirical offsets that make the rounded totals match the in-game stat panel.
 * The reason for the exact values is undocumented; keep them until verified against the game.
 */
const DISPLAY_ROUNDING_OFFSET = { hp: -1, atk: -1, def: +1 } as const;

const INNATE_CRIT_RATE = 5;
const INNATE_CRIT_DMG = 150;
const EQUIPPED_ECHO_COUNT = 5;
const SUB_OPTION_COUNT = 5;

/** -1 marks an empty option slot. */
const optionValue = (value: number) => (value !== -1 ? value : 0);

export const calcBaseStat = (data: CharacterData) => {
  const id = data.characterId;
  const characterData = character[id];
  const C_baseStat = characterStat[id];
  const W_baseStat = weaponStat[data?.weaponId || "dummy"];
  const stats = createEmptyCharacterStat();

  stats.hp = C_baseStat.baseHp;
  stats.atk = C_baseStat.baseAtk + W_baseStat.atk;
  stats.def = C_baseStat.baseDef;

  stats.resonanceBns = C_baseStat.resonanceBns;
  stats.critRate = C_baseStat.critRate;
  stats.critDmg = C_baseStat.critDmg;

  stats[characterData.element] = C_baseStat.elementBns;
  stats[characterData.type] = C_baseStat.attackTypeBns;
  stats.heal += C_baseStat.healBns;

  return stats;
};

export type GaugeStatId = "hp" | "atk" | "def" | "resonanceBns" | "critRate" | "critDmg";
export type StatContribution = {
  kind: "base" | "nodes" | "chain" | "weaponBase" | "weaponPrimary" | "weaponEffect" | "echoFixed" | "echoMain" | "echoSub" | "mainEcho" | "harmony" | "rounding";
  statId: GaugeStatId;
  value: number;
  percent?: number;
  multiplierBase?: number;
  name?: { kr: string; en: string; jp: string; zh: string };
  slot?: number;
  level?: number;
};

type ContributionSource = Omit<StatContribution, "statId" | "value">;

/**
 * Final character stats plus a per-source breakdown (for the stat gauges).
 * Every bonus goes through add(), which both sums it and records where it came from.
 */
export const calcCharacterStatDetails = (
  data: CharacterData,
  echoIdx: number[],
  harmonySet: Partial<Record<HarmonyId, number>>
) => {
  const id : CharacterId = data.characterId;
  const characterData = character[id];
  const characterEchoData = data.echoData;
  const C_baseStat = characterStat[id];
  const W_baseStat = weaponStat[data?.weaponId || "dummy"];
  const baseAtk = C_baseStat.baseAtk + W_baseStat.atk;
  const percentBase = { hp: C_baseStat.baseHp, atk: baseAtk, def: C_baseStat.baseDef };
  const contributions: StatContribution[] = [];

  /** Gauges only show hp/atk/def/resonance/crit; % stats are converted to flat values of their base. */
  const record = (statId: StatId, value: number, source: ContributionSource) => {
    if (value === 0) return;
    const percentStat = statId === "hpPct" ? "hp" : statId === "atkPct" ? "atk" : statId === "defPct" ? "def" : null;
    if (percentStat) {
      const multiplierBase = percentBase[percentStat];
      contributions.push({ ...source, statId: percentStat, value: multiplierBase * value / 100, percent: value, multiplierBase });
    } else if (statId === "resonanceBns" || statId === "critRate" || statId === "critDmg" || statId === "hp" || statId === "atk" || statId === "def") {
      contributions.push({ ...source, statId, value });
    }
  };

  const bonus = createEmptyStatTotals();
  const add = (statId: StatId, value: number, source: ContributionSource) => {
    bonus[statId] += value;
    record(statId, value, source);
  };

  //* Character base (already part of the base values below, so record only)
  record("hp", C_baseStat.baseHp, { kind: "base" });
  record("atk", C_baseStat.baseAtk, { kind: "base" });
  record("def", C_baseStat.baseDef, { kind: "base" });
  record("atk", W_baseStat.atk, { kind: "weaponBase", name: data.weaponId ? weaponDict[data.weaponId] : undefined });
  record("resonanceBns", C_baseStat.resonanceBns, { kind: "base" });
  // The table stores innate crit together with unlocked skill nodes.
  record("critRate", INNATE_CRIT_RATE, { kind: "base" });
  record("critRate", C_baseStat.critRate - INNATE_CRIT_RATE, { kind: "nodes" });
  record("critDmg", INNATE_CRIT_DMG, { kind: "base" });
  record("critDmg", C_baseStat.critDmg - INNATE_CRIT_DMG, { kind: "nodes" });

  //* Skill nodes
  add("hpPct", C_baseStat.hpPct, { kind: "nodes" });
  add("atkPct", C_baseStat.atkPct, { kind: "nodes" });
  add("defPct", C_baseStat.defPct, { kind: "nodes" });
  add("healBns", C_baseStat.healBns, { kind: "nodes" });
  bonus[`${characterData.element}Bns`] += C_baseStat.elementBns;
  bonus[`${characterData.type}Bns`] += C_baseStat.attackTypeBns;

  //* Resonance chain
  for (const chainBonus of getCharacterConstellStatBonuses(id, data.constell[0])) {
    add(chainBonus.statId, chainBonus.value, { kind: "chain", level: data.constell[0] });
  }

  //* Weapon
  const weaponName = data.weaponId ? weaponDict[data.weaponId] : undefined;
  const weaponRank = Math.max(1, data.constell[1]);
  const weaponPrimary = getWeaponPrimaryStat(W_baseStat);
  add(weaponPrimary.statId, weaponPrimary.value, { kind: "weaponPrimary", name: weaponName });
  const weaponEffect = getWeaponEffectStat(W_baseStat);
  if (weaponEffect) {
    // Each refinement above R1 adds 25% of the base passive value.
    const weaponEffectValue = weaponEffect.value * (1 + (weaponRank - 1) * 0.25);
    add(weaponEffect.statId, weaponEffectValue, { kind: "weaponEffect", name: weaponName, level: weaponRank });
  }

  //* Equipped echoes
  for (let i = 0; i < EQUIPPED_ECHO_COUNT; i++) {
    const echo = characterEchoData[echoIdx[i]];
    const slot = i + 1;

    const fixed = ECHO_COST_FIXED_STAT[echo.cost];
    if (fixed) add(fixed.statId, fixed.value, { kind: "echoFixed", slot });

    add(echo.mainOption.statId, optionValue(echo.mainOption.statValue), { kind: "echoMain", slot });

    for (let j = 0; j < SUB_OPTION_COUNT; j++) {
      const sub = echo.subOptions[j];
      add(sub.statId, optionValue(sub.statValue), { kind: "echoSub", slot });
    }
  }

  //* Main echo skill bonus
  const mainSlot = characterEchoData[echoIdx[0]];
  const mainEcho: Omit<EchoData, "id"> | null =
    isEchoOfCost(mainSlot.echoId, mainSlot.cost) ? getEcho(mainSlot.echoId) : null;

  if (mainEcho) {
    for (const stat of mainEcho.getStats(id)) {
      add(stat.statId, stat.value, { kind: "mainEcho", name: mainEcho });
    }
  }

  //* Harmony sets
  const resonanceBeforeHarmony = bonus.resonanceBns;
  for (const [harmonyId, activeCount] of Object.entries(harmonySet) as [HarmonyId, number | undefined][]) {
    if (!activeCount) continue;

    const harmonyData = harmony[harmonyId];
    if (!harmonyData) continue;

    for (const option of harmonyData.option) {
      if (activeCount < option.count) continue;
      for (const stat of option.options) {
        // Tomorrow 5-set scales with energy regen from everything except harmony sets.
        const value = harmonyId === "Tomorrow" && option.count === 5
          ? Math.min(stat.value, (C_baseStat.resonanceBns + resonanceBeforeHarmony) / 10)
          : stat.value;
        add(stat.statId, value, { kind: "harmony", name: harmonyData, level: option.count });
      }
    }
  }

  //* Totals
  const stats = createEmptyCharacterStat();
  const withPercent = (base: number, flat: number, pct: number) =>
    Math.round(base + flat + (base * pct) / 100);

  stats.hp = DISPLAY_ROUNDING_OFFSET.hp + withPercent(percentBase.hp, bonus.hp, bonus.hpPct);
  stats.atk = DISPLAY_ROUNDING_OFFSET.atk + withPercent(percentBase.atk, bonus.atk, bonus.atkPct);
  stats.def = DISPLAY_ROUNDING_OFFSET.def + withPercent(percentBase.def, bonus.def, bonus.defPct);

  stats.resonanceBns = C_baseStat.resonanceBns + bonus.resonanceBns;
  stats.critRate = C_baseStat.critRate + bonus.critRate;
  stats.critDmg = C_baseStat.critDmg + bonus.critDmg;

  // NOTE: C_baseStat.elementBns/attackTypeBns are already in `bonus` (skill nodes above) and are added again here.
  // This looks like double counting but is kept so displayed numbers don't change; verify in-game.
  // typeBns (all-element damage) only applies to the element bonus.
  stats[characterData.element] =
    C_baseStat.elementBns + bonus[`${characterData.element}Bns`] + bonus.typeBns;
  stats[characterData.type] = C_baseStat.attackTypeBns + bonus[`${characterData.type}Bns`];
  if (characterData.type !== "heal") {
    stats.heal = bonus.healBns;
  }

  for (const statId of ["hp", "atk", "def"] as const) {
    const rawTotal = contributions.filter((source) => source.statId === statId).reduce((sum, source) => sum + source.value, 0);
    const adjustment = stats[statId] - rawTotal;
    if (Math.abs(adjustment) > 1e-9) record(statId, adjustment, { kind: "rounding" });
  }
  return { stats, contributions };
};

export const calcFinalStat = (
  data: CharacterData,
  echoIdx: number[],
  harmonySet: Partial<Record<HarmonyId, number>>,
) => calcCharacterStatDetails(data, echoIdx, harmonySet).stats;

export const calcEchoScore = (
  cId: CharacterId,
  sheet: CharacterScore,
  echo: EchoRuntime,
  magicNumber: number,
  metaData: CharacterMeta,
): [number, number] => {
  const options = echo.subOptions;

  let cv = 0;
  let av = 0;

  for (const item of options){
    const statId: StatId = item.statId;
    const value: number = item.statValue;

    if (statId === FixedStats.critRate.id) {cv += value * 2}
    if (statId === FixedStats.critDmg.id) {cv += value * 1}
    if (statId !== FixedStats.resonanceBns.id) {
      const weight = sheet[statId] ?? 0;
      av += value * weight;
    }
    if (statId === FixedStats[metaData.statType].id) {
      const statType = metaData.statType;
      let baseValue = 0
      if (statType === "hp") baseValue = characterStat[cId].baseHp;
      if (statType === "atk")
        baseValue = characterStat[cId].baseAtk + 500 /*weapon standard*/;
      if (statType === "def") baseValue = characterStat[cId].baseDef;

      const standard = baseValue / 100;
      const retValue = value / standard;
      av += retValue;
    }
  }

  av *= magicNumber;

  if (metaData.isNeedCrit) {
    if (
      options.some((item) => item.statId === FixedStats.critRate.id) &&
      options.some((item) => item.statId === FixedStats.critDmg.id)
    )
      av += 10;
  } else {
    av += 10;
  }

  // 주옵 무효 2랭크 다운
  if (!isValidEchoMainOption(metaData, echo.cost, echo.mainOption.statId)) av -= 10;

  return[cv, av];
};

/** Keep the original whole-score multiplier independent of the equipped crit budget. */
function getEchoScoreMultiplier(cId: CharacterId): number {
  const sheet = characterScoreSheet[cId];
  const cMeta = characterMeta[cId];
  const resCount = Math.ceil(cMeta.subResReq / 12.4);
  const scoreList = [
    // higest value * score value = maxScore
    11.6 * (sheet.hpPct ?? 0),
    11.6 * (sheet.atkPct ?? 0),
    14.7 * (sheet.defPct ?? 0),
    10.5 * (sheet.critRate ?? 0),
    21.0 * (sheet.critDmg ?? 0),
    11.6 * (sheet.basicBns ?? 0),
    11.6 * (sheet.heavyBns ?? 0),
    11.6 * (sheet.skillBns ?? 0),
    11.6 * (sheet.liberationBns ?? 0),
  ];
  const sorted = [...scoreList].sort((a, b) => b - a)

  const scoreLarge = sorted.slice(0, 5).reduce((sum, value) => sum + value, 0);
  const scoreSmall = sorted.slice(0, 4).reduce((sum, value) => sum + value, 0);

  return 90 / ((scoreLarge * (5 - resCount) + scoreSmall * resCount) / 5);
}

export const calcAllEchoScore = (
  character: CharacterData
): ScoreList => {
  const fallback: ScoreList = [[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]];
  const cId = character.characterId;
  if (!cId) return fallback;
  const sheet = characterScoreSheet[cId];
  if (!sheet || !characterMeta[cId]) return fallback;
  // 주옵 유효 판정이 돌파에 따라 달라지므로 실제 돌파 단계의 meta를 사용
  const cMeta = getCharacterMeta(cId, character.constell[0]);
  const magicNumber = getEchoScoreMultiplier(cId);

  const ret: ScoreList = [...fallback];
  for (let i = 0; i < 10; i++) {
    const echoData = character.echoData[i];
    ret[i] = calcEchoScore(cId, sheet, echoData, magicNumber, cMeta);
  }
  return ret;
};

export function getCritRateScoreAdjustment(cData: CharacterData, cStat: CharacterStat) {
  const equipped = cData.echoDataIndex.slice(0,5).map(index => cData.echoData[index]);
  const { stats: scoringStats, assumption: conditionalSet } = getCharacterScoringStats(cData, cStat);
  const budget = getCritRateBudget(scoringStats.critRate,equipped);
  const weight = characterScoreSheet[cData.characterId].critRate ?? 0;
  const active = (budget.available < budget.maximum || budget.wasted > 0) && weight > 0;
  // Score the converted CR value with the original weights; replace only the raw CR contribution.
  const scoreDelta = active
    ? (budget.scoringValue - budget.substats) * weight * getEchoScoreMultiplier(cData.characterId)
    : 0;
  return { ...budget, conditionalSet, scoringStats, active, scoreDelta };
}

export const calcFinalScore = (
  cData: CharacterData,
  cStat: CharacterStat,
  wId: WeaponId | null,
  sData: ScoreList,
): [number, number] => {  
  const fallback: [number, number] = [0, 0];

  const cId = cData.characterId;
  if (!cId) return fallback;
  const cMeta = getCharacterMeta(cId, cData.constell[0]);
  if (!cMeta) return fallback;

  let cv = 0;
  let av = 0;

  // 선정된 5개의 에코 데이터 인덱스
  const indexed = cData.echoDataIndex.slice(0, 5);

  // 점수 테이블의 모든 점수 합산값
  for (const idx of indexed) {
    const target = sData[idx];
    cv += target[0];
    av += target[1];
  }

  const critAdjustment = getCritRateScoreAdjustment(cData,cStat);
  av += critAdjustment.scoreDelta;

  const eData: [
    EchoRuntime,
    EchoRuntime,
    EchoRuntime,
    EchoRuntime,
    EchoRuntime
  ] = [
    cData.echoData[indexed[0]],
    cData.echoData[indexed[1]],
    cData.echoData[indexed[2]],
    cData.echoData[indexed[3]],
    cData.echoData[indexed[4]],
  ];
  const cSheet = getCharacterScore(cId, wId, cData.constell[0], eData);
  if (!cSheet) return fallback;

  // 공효가 요구치 보다 부족
  const cRes = critAdjustment.scoringStats.resonanceBns;
  const mRes = cMeta.resReq;

  if (cRes < mRes) {
    const requirement = mRes - cRes;

    // 부옵이 저옵이라 모자람 => 경우에 따라 사이클 지장 X
    if (requirement <= 5) {
      av = av - 10;
      av = av - (requirement - 0) * (cSheet.resonanceBns ?? 0);
    }

    // 부옵이 1개 이상 모자람
    else if (requirement <= 15) {
      av = av - 20;
      av = av - (requirement - 5) * (cSheet.resonanceBns ?? 0);
    }

    // 공효 신경 아예 안썼음
    else {
      av = av - 40;
      av = av - (requirement - 15) * (cSheet.resonanceBns ?? 0);
    }
  }

  av += cSheet.scoreComp ?? 0;

  av = Math.min(500, Math.max(av , 0));

  cv = Math.round(cv * 10) / 10;
  av = Math.round(av * 10) / 10;
  
  return [cv, av];
}
