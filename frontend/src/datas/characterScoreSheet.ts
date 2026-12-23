import type { EchoRuntime } from "@/runtime/echo.runtime";
import type { CharacterId } from "./ids";
import { FixedStats, type StatId } from "./stats";
import type { WeaponId } from "./weapon";

type StatWeightMap = Partial<Record<StatId, number>>;
export interface CharacterScore extends StatWeightMap {
  scoreComp?: number;
}

const BaseSheet: Partial<CharacterScore> = {
  [FixedStats.hpPct.id]: 0,
  [FixedStats.atkPct.id]: 0,
  [FixedStats.defPct.id]: 0,

  [FixedStats.critRate.id]: 3.0,
  [FixedStats.critDmg.id]: 1.5,

  [FixedStats.basicBns.id]: 0,
  [FixedStats.heavyBns.id]: 0,
  [FixedStats.skillBns.id]: 0,
  [FixedStats.liberationBns.id]: 0,

  [FixedStats.resonanceBns.id]: 1,
};

export const characterScoreSheet: Record<CharacterId, CharacterScore> = {
  lucielle: {
    ...BaseSheet,
    [FixedStats.hpPct.id]: 3,
    [FixedStats.critRate.id]: 0,
    [FixedStats.critDmg.id]: 0,
    [FixedStats.resonanceBns.id]: 3,
    maxResCount: 2,
  },
  // Provisional weights for Anna's basic attacks and skill.
  anna: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,
    [FixedStats.basicBns.id]: 1.4,
    [FixedStats.skillBns.id]: 0.1,
    [FixedStats.resonanceBns.id]: 0.1,
    maxResCount: 3,
  },
  lily: {
    ...BaseSheet,
    [FixedStats.hpPct.id]: 3,
    [FixedStats.critRate.id]: 0,
    [FixedStats.critDmg.id]: 0,
    [FixedStats.resonanceBns.id]: 3,
  },
  suoming: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 1.2,
    [FixedStats.liberationBns.id]: 0.5,
    [FixedStats.resonanceBns.id]: 1,
  },
  hsin: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.skillBns.id]: 1.5,
    [FixedStats.resonanceBns.id]: 1,
  },
  jingran: {
    ...BaseSheet,
    [FixedStats.hpPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1.5,
    [FixedStats.resonanceBns.id]: 1,
  },
  qingxiao: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 1.0,
    [FixedStats.heavyBns.id]: 1.0,
    [FixedStats.liberationBns.id]: 1.0,
    [FixedStats.resonanceBns.id]: 1,
  },
  suisui: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 0.5,
    [FixedStats.hpPct.id]: 3,
    [FixedStats.critRate.id]: 0,
    [FixedStats.critDmg.id]: 0,
    [FixedStats.basicBns.id]: 0.3,
    [FixedStats.skillBns.id]: 0.1,

    [FixedStats.resonanceBns.id]: 1,
  },
  xuanling: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,
    [FixedStats.heavyBns.id]: 1.5,
    [FixedStats.resonanceBns.id]: 1,
  },
  lucilla: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,
    [FixedStats.basicBns.id]: 1.4,
    [FixedStats.skillBns.id]: 0.1,
    [FixedStats.resonanceBns.id]: 0,
  },
  lucy: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,
    [FixedStats.heavyBns.id]: 1.5,
    [FixedStats.resonanceBns.id]: 1,
  },
  rebecca: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,
    [FixedStats.basicBns.id]: 1.3,
    [FixedStats.skillBns.id]: 0.2,
    [FixedStats.resonanceBns.id]: 1,
  },
  denia: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,
    [FixedStats.skillBns.id]: 0,
    [FixedStats.liberationBns.id]: 1.5,
    [FixedStats.resonanceBns.id]: 1.2,
  },
  hiyuki: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,
    [FixedStats.skillBns.id]: 0.2,
    [FixedStats.liberationBns.id]: 1.3,
  },
  sigrika: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,
    [FixedStats.resonanceBns.id]: 1.2,
  },
  luuk_herssen: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,
    [FixedStats.basicBns.id]: 1.5,
    [FixedStats.resonanceBns.id]: 1.1,
  },
  aemeath: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0.25,
    [FixedStats.liberationBns.id]: 1.25,

    [FixedStats.resonanceBns.id]: 1.2,
  },
  mornye: {
    ...BaseSheet,
    [FixedStats.defPct.id]: 3.0,

    [FixedStats.critRate.id]: 1,
    [FixedStats.critDmg.id]: 1,

    [FixedStats.liberationBns.id]: 1.0,

    [FixedStats.resonanceBns.id]: 2,
  },
  lynae: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 1.1,
    [FixedStats.skillBns.id]: 0.2,
    [FixedStats.liberationBns.id]: 0.2,

    [FixedStats.resonanceBns.id]: 1.1,
  },
  chisa: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.liberationBns.id]: 1.2,

    [FixedStats.resonanceBns.id]: 1.2,
  },
  buling: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.critRate.id]: 1.0,
    [FixedStats.critDmg.id]: 0.5,

    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.2,
  },
  //* ===========================================================
  aalto: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0.25,
    [FixedStats.skillBns.id]: 1.0,
    [FixedStats.liberationBns.id]: 0.25,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  baizhi: {
    ...BaseSheet,
    [FixedStats.hpPct.id]: 2.0,

    [FixedStats.liberationBns.id]: 0.1,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  brant: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.2,

    [FixedStats.basicBns.id]: 1.5,
    [FixedStats.liberationBns.id]: 0.1,

    [FixedStats.resonanceBns.id]: 1.5,
  },
  calcharo: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0.3,
    [FixedStats.skillBns.id]: 0.1,
    [FixedStats.liberationBns.id]: 1.1,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  camellya: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 1.15,
    [FixedStats.liberationBns.id]: 0.35,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  cantarella: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 1.0,
    [FixedStats.skillBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  carlotta: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.skillBns.id]: 1.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  changli: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.skillBns.id]: 1.1,
    [FixedStats.liberationBns.id]: 0.4,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  chiaccona: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.skillBns.id]: 0.5,
    [FixedStats.liberationBns.id]: 1.0,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  chixia: {
    //치샤
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.skillBns.id]: 1.0,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 0.1,
  },
  danjin: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0.3,
    [FixedStats.heavyBns.id]: 1.0,
    [FixedStats.skillBns.id]: 0.75,
    [FixedStats.liberationBns.id]: 0.45,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  encore: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 1.0,
    [FixedStats.skillBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  jianxin: {
    //감심
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1.0,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  jinhsi: {
    //그뫼엥
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0,
    [FixedStats.heavyBns.id]: 0,
    [FixedStats.skillBns.id]: 1.2,
    [FixedStats.liberationBns.id]: 0.6,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  jiyan: {
    //기염
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1.0,
    [FixedStats.skillBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  lingyang: {
    //능ㅋㅋ
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0.75,
    [FixedStats.heavyBns.id]: 0.05,
    [FixedStats.skillBns.id]: 0.6,
    [FixedStats.liberationBns.id]: 0.1,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  lumi: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 1.0,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  mortefi: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.skillBns.id]: 0.5,
    [FixedStats.liberationBns.id]: 1.0,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  phoebe: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1.0,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  roccia: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1.0,
    [FixedStats.skillBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  rover_spectro: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1.0,
    [FixedStats.skillBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  rover_havoc: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0.55,
    [FixedStats.heavyBns.id]: 0.05,
    [FixedStats.skillBns.id]: 0.4,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  rover_electro: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,
    [FixedStats.skillBns.id]: 1.0,
    [FixedStats.basicBns.id]: 0.2,
    [FixedStats.liberationBns.id]: 0.3,
    [FixedStats.resonanceBns.id]: 1.0,
  },
  rover_aero: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1.0,
    [FixedStats.skillBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  sanhua: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 0.4,
    [FixedStats.skillBns.id]: 0.6,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 0.5,
  },
  shorekeeper: {
    ...BaseSheet,
    [FixedStats.hpPct.id]: 3.0,

    [FixedStats.critRate.id]: 0,
    [FixedStats.critDmg.id]: 1.0,

    [FixedStats.liberationBns.id]: 1.0,

    [FixedStats.resonanceBns.id]: 2.0,
  },
  taoqi: {
    ...BaseSheet,
    [FixedStats.defPct.id]: 2.0,

    [FixedStats.critRate.id]: 1.5,
    [FixedStats.critDmg.id]: 0.75,

    [FixedStats.basicBns.id]: 0,
    [FixedStats.heavyBns.id]: 0,
    [FixedStats.skillBns.id]: 0,
    [FixedStats.liberationBns.id]: 1.0,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  verina: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 3,

    [FixedStats.critRate.id]: 1.0,
    [FixedStats.critDmg.id]: 0.5,

    [FixedStats.basicBns.id]: 0.3,
    [FixedStats.skillBns.id]: 0.3,
    [FixedStats.liberationBns.id]: 0.3,

    [FixedStats.resonanceBns.id]: 2.0,
  },
  xiangliyao: {
    //큐브남
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0.1,
    [FixedStats.skillBns.id]: 0.3,
    [FixedStats.liberationBns.id]: 1.1,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  yangyang: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0.5,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  yinlin: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.skillBns.id]: 1.0,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  youhu: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.critRate.id]: 1.0,
    [FixedStats.critDmg.id]: 0.5,

    [FixedStats.skillBns.id]: 1.0,

    [FixedStats.resonanceBns.id]: 1.5,
  },
  yuanwu: {
    ...BaseSheet,
    [FixedStats.defPct.id]: 1.0,

    [FixedStats.skillBns.id]: 0.5,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  zani: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1.2,
    [FixedStats.skillBns.id]: 0.1,
    [FixedStats.liberationBns.id]: 0.2,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  zhezhi: {
    ...BaseSheet, //ㅈㅈ
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 1.4,
    [FixedStats.skillBns.id]: 0.1,
    [FixedStats.liberationBns.id]: 0,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  cartethyia: {
    ...BaseSheet,
    [FixedStats.hpPct.id]: 2.0,
    [FixedStats.atkPct.id]: 0,
    [FixedStats.defPct.id]: 0,

    [FixedStats.basicBns.id]: 1.0,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  lupa: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0.1,
    [FixedStats.heavyBns.id]: 0.1,
    [FixedStats.skillBns.id]: 0.2,
    [FixedStats.liberationBns.id]: 1.1,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  phrolova: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.basicBns.id]: 0.1,
    [FixedStats.skillBns.id]: 1.4,
    [FixedStats.liberationBns.id]: 0.5,

    [FixedStats.resonanceBns.id]: 0,
  },
  augusta: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1.5,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  iuno: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.skillBns.id]: 0.3,
    [FixedStats.liberationBns.id]: 1.2,

    [FixedStats.resonanceBns.id]: 1.2,
  },
  galbrena: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1.0,

    [FixedStats.resonanceBns.id]: 1.0,
  },
  qiuyuan: {
    ...BaseSheet,
    [FixedStats.atkPct.id]: 1.5,

    [FixedStats.heavyBns.id]: 1,

    [FixedStats.resonanceBns.id]: 1,
  },
} as const;

export type ScoreRuleContext = {
  weaponId: WeaponId | null;
  constell: number;
  echoData: readonly EchoRuntime[];
};

// minConstell과 when을 모두 만족하면 patch를 덮어씀. 규칙은 적힌 순서대로 적용.
export type ScoreRule = {
  minConstell?: number;
  when?: (ctx: ScoreRuleContext) => boolean;
  patch: Partial<CharacterScore>;
};

const cost3ResMainCount = ({ echoData }: ScoreRuleContext) =>
  echoData?.filter(
    (item) =>
      item.cost === 3 &&
      item.mainOption.statId === FixedStats.resonanceBns.id
  ).length ?? 0;

export const characterScoreRules: Partial<Record<CharacterId, ScoreRule[]>> = {
  //$ Cost3 Res Option
  sigrika: [
    {
      when: (ctx) => cost3ResMainCount(ctx) >= 1,
      patch: { [FixedStats.resonanceBns.id]: 1, scoreComp: -30 },
    },
  ],
  brant: [
    {
      // 브랜트 전무
      when: (ctx) => cost3ResMainCount(ctx) >= 2 && ctx.weaponId === "sword004",
      patch: { [FixedStats.resonanceBns.id]: 1 },
    },
    {
      when: (ctx) => cost3ResMainCount(ctx) >= 2,
      patch: { scoreComp: -24 },
    },
  ],

  //$ Constell
  //유노 1돌+
  iuno: [{ minConstell: 1, patch: { [FixedStats.resonanceBns.id]: 1 } }],
};

export function getCharacterScore(
  characterId: CharacterId,
  weaponId: WeaponId | null,
  constell: number,
  echoData: [EchoRuntime, EchoRuntime, EchoRuntime, EchoRuntime, EchoRuntime]
): CharacterScore {
  const base = characterScoreSheet[characterId];

  if (!base) throw new Error(`Unknown characterId: ${characterId}`);

  const result: CharacterScore = { ...base };
  const ctx: ScoreRuleContext = { weaponId, constell, echoData };

  for (const rule of characterScoreRules[characterId] ?? []) {
    if (rule.minConstell !== undefined && constell < rule.minConstell) continue;
    if (rule.when && !rule.when(ctx)) continue;
    Object.assign(result, rule.patch);
  }

  return result;
}
