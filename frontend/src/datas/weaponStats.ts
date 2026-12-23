import { FixedStats, type StatId } from "./stats";

export interface WeaponSubStat {
  statId: StatId;
  value: number;
}

/**
 * subStats[0]: 주옵션(최대 레벨 값), subStats[1]: 무기 효과(R1 값, 재련마다 25%씩 증가).
 * 값이 0인 칸은 두지 않음. dummy 무기는 빈 배열.
 */
export interface WeaponStat {
  atk: number;
  subStats: readonly WeaponSubStat[];
}

const EMPTY_WEAPON_SUB_STAT: WeaponSubStat = { statId: "dummy", value: 0 };

/** 주옵션. 없으면 { statId: "dummy", value: 0 } (기존 배열 형식의 dummy 칸과 같음). */
export const getWeaponPrimaryStat = (stat: WeaponStat): WeaponSubStat =>
  stat.subStats[0] ?? EMPTY_WEAPON_SUB_STAT;

/** 무기 효과(재련 보정 전 R1 값). 없으면 undefined. */
export const getWeaponEffectStat = (stat: WeaponStat): WeaponSubStat | undefined =>
  stat.subStats[1];

export const weaponStat = {
  //#region StraightSword
  sword013: { //* 침명: 쇄명 전무
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  sword012: {
    atk: 500,
    subStats: [
      { statId: "critRate", value: 36.0 },
      { statId: "atkPct", value: 12.0 },
    ],
  },
  sword011: {
    atk: 587,
    subStats: [
      { statId: "critRate", value: 24.3 },
      { statId: "typeBns", value: 12.0 },
    ],
  },
  sword001: {
    atk: 587,
    subStats: [
      { statId: "critRate", value: 24.3 },
      { statId: "resonanceBns", value: 12.8 },
    ],
  },
  sword002: {
    atk: 587,
    subStats: [
      { statId: "critDmg", value: 48.6 },
      { statId: "atkPct", value: 12 },
    ],
  },
  sword003: {
    atk: 587,
    subStats: [
      { statId: "critRate", value: 24.3 },
      { statId: "atkPct", value: 12 },
    ],
  },
  sword004: {
    atk: 412,
    subStats: [
      { statId: "resonanceBns", value: 77 },
      { statId: "critRate", value: 8 },
    ],
  },
  sword005: {
    atk: 587,
    subStats: [
      { statId: "resonanceBns", value: 38.8 },
    ],
  },
  sword006: {
    atk: 412,
    subStats: [
      { statId: FixedStats.hpPct.id, value: 72.2 },
      { statId: FixedStats.hpPct.id, value: 12 },
    ],
  },
  sword007: {
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  sword008: { //* 레이저 변형: 신상시
    atk: 587,
    subStats: [
      { statId: FixedStats.resonanceBns.id, value: 38.8 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  sword009: { //* 영원한 샛별: 에이메스 전무
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.typeBns.id, value: 12 },
    ],
  },
  sword010: { //* 서린 불꽃: 히유키 전무
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  //$ --------------------------------------
  sword101: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  sword102: {
    atk: 337,
    subStats: [
      { statId: "resonanceBns", value: 51.8 },
    ],
  },
  sword103: {
    atk: 387,
    subStats: [
      { statId: "atkPct", value: 36.4 },
    ],
  },
  sword104: {
    atk: 412,
    subStats: [
      { statId: "atkPct", value: 30.3 },
    ],
  },
  sword105: {
    atk: 412,
    subStats: [
      { statId: "atkPct", value: 30.3 },
    ],
  },
  sword106: {
    atk: 387,
    subStats: [
      { statId: "atkPct", value: 36.4 },
    ],
  },
  sword107: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  sword108: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  sword109: { //* 예리한 날개깃
    atk: 412,
    subStats: [
      { statId: FixedStats.critRate.id, value: 20.2 },
    ],
  },
  //#endregion

  //#region GreatSword
  broadblade001: {
    atk: 587,
    subStats: [
      { statId: "atkPct", value: 36.4 },
      { statId: "resonanceBns", value: 12.8 },
    ],
  },
  broadblade002: {
    atk: 587,
    subStats: [
      { statId: "critDmg", value: 48.6 },
      { statId: "typeBns", value: 12 },
    ],
  },
  broadblade003: {
    atk: 587,
    subStats: [
      { statId: "critRate", value: 24.3 },
      { statId: "typeBns", value: 12 },
    ],
  },
  broadblade004: {
    atk: 587,
    subStats: [
      { statId: FixedStats.critDmg.id, value: 48.6 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  broadblade005: {
    atk: 675,
    subStats: [
      { statId: FixedStats.critRate.id, value: 12.1 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  broadblade006: { //* 에너지 절단: 신상시
    atk: 587,
    subStats: [
      { statId: FixedStats.critDmg.id, value: 48.6 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  broadblade007: { //* 쿠모키리: 치사전무
    atk: 500,
    subStats: [
      { statId: FixedStats.critRate.id, value: 36.0 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  broadblade008: { //* 별하늘 연산 측정기 : 모니에 전무
    atk: 412,
    subStats: [
      { statId: FixedStats.resonanceBns.id, value: 77.0 },
      { statId: FixedStats.defPct.id, value: 16 },
    ],
  },
  broadblade009: { //* 수많은 인도: 경연 전무
    atk: 412,
    subStats: [
      { statId: FixedStats.hpPct.id, value: 72.2 },
      { statId: FixedStats.typeBns.id, value: 12 },
    ],
  },
  //$ --------------------------------------------------
  broadblade101: {
    atk: 337,
    subStats: [
      { statId: "resonanceBns", value: 51.8 },
    ],
  },
  broadblade102: {
    atk: 412,
    subStats: [
      { statId: "resonanceBns", value: 32.4 },
    ],
  },
  broadblade103: {
    atk: 337,
    subStats: [
      { statId: "defPct", value: 61.5 },
    ],
  },
  broadblade104: {
    atk: 412,
    subStats: [
      { statId: "atkPct", value: 30.3 },
    ],
  },
  broadblade105: {
    atk: 412,
    subStats: [
      { statId: "critRate", value: 20.2 },
    ],
  },
  broadblade106: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  broadblade107: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  broadblade108: { //* 금빛 하늘: 신패스
    atk: 412,
    subStats: [
      { statId: FixedStats.critDmg.id, value: 40.5 },
    ],
  },
  //#endregion

  //#region Gauntlet
  gauntlet001: {
    atk: 587,
    subStats: [
      { statId: "atkPct", value: 36.4 },
      { statId: "resonanceBns", value: 12.8 },
    ],
  },
  gauntlet002: {
    atk: 587,
    subStats: [
      { statId: "critRate", value: 24.3 },
      { statId: "typeBns", value: 12 },
    ],
  },
  gauntlet003: {
    atk: 587,
    subStats: [
      { statId: "critRate", value: 24.3 },
      { statId: "atkPct", value: 12 },
    ],
  },
  gauntlet004: {
    atk: 587,
    subStats: [
      { statId: "critDmg", value: 48.6 },
      { statId: "atkPct", value: 12 },
    ],
  },
  gauntlet005: {
    atk: 500,
    subStats: [
      { statId: FixedStats.critRate.id, value: 36.0 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  gauntlet006: { //* 격동의 조력: 신상시
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  gauntlet007: { //* 한낮의 의지: 루크 헤르센 전무
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  gauntlet008: { //* 솔스원의 해석: 시그리카 전무
    atk: 587,
    subStats: [
      { statId: FixedStats.critDmg.id, value: 48.6 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  //$ ---------------------------------------
  gauntlet101: {
    atk: 337,
    subStats: [
      { statId: "resonanceBns", value: 51.8 },
    ],
  },
  gauntlet102: {
    atk: 387,
    subStats: [
      { statId: "resonanceBns", value: 38.8 },
    ],
  },
  gauntlet103: {
    atk: 337,
    subStats: [
      { statId: "defPct", value: 61.5 },
    ],
  },
  gauntlet104: {
    atk: 412,
    subStats: [
      { statId: "atkPct", value: 30.3 },
    ],
  },
  gauntlet105: {
    atk: 412,
    subStats: [
      { statId: "critRate", value: 20.2 },
    ],
  },
  gauntlet106: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  gauntlet107: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  gauntlet108: { //* 거침없는 비상: 신패스
    atk: 412,
    subStats: [
      { statId: FixedStats.critDmg.id, value: 40.5 },
    ],
  },
  //#endregion

  //#region Firearm
  pistol001: {
    atk: 587,
    subStats: [
      { statId: "critRate", value: 24.3 },
      { statId: "resonanceBns", value: 12.8 },
    ],
  },
  pistol002: {
    atk: 500,
    subStats: [
      { statId: "critDmg", value: 72 },
      { statId: "atkPct", value: 12 },
    ],
  },
  pistol003: {
    atk: 500,
    subStats: [
      { statId: "critRate", value: 36 },
      { statId: "atkPct", value: 12 },
    ],
  },
  pistol004: {
    atk: 587,
    subStats: [
      { statId: FixedStats.critDmg.id, value: 48.6 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  pistol005: { //* 위산의 파동: 신상시
    atk: 587,
    subStats: [
      { statId: FixedStats.critDmg.id, value: 48.6 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  pistol006: { //* 스펙트럼 블래스터: 린네전무
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  pistol007: { //* 스펙트럴 트리거: 루시전무
    atk: 587,
    subStats: [
      { statId: FixedStats.critDmg.id, value: 48.6 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  pistol008: { //* 스컬 크러셔: 레베카전무
    atk: 500,
    subStats: [
      { statId: FixedStats.critDmg.id, value: 72.0 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  // https://www.encore.moe/weapon/21030086?lang=ko
  pistol010: { //* 미야오 (루시엘)
    atk: 412,
    subStats: [
      { statId: FixedStats.resonanceBns.id, value: 77.04 },
      { statId: FixedStats.hpPct.id, value: 12 },
    ],
  },
  pistol009: {
    atk: 412,
    subStats: [
      { statId: FixedStats.resonanceBns.id, value: 77.04 },
      { statId: FixedStats.hpPct.id, value: 12 },
    ],
  },
  //$ -------------------------------------------
  pistol101: {
    atk: 337,
    subStats: [
      { statId: "resonanceBns", value: 51.8 },
    ],
  },
  pistol102: {
    atk: 387,
    subStats: [
      { statId: "atkPct", value: 36.4 },
    ],
  },
  pistol103: {
    atk: 412,
    subStats: [
      { statId: "atkPct", value: 30.3 },
    ],
  },
  pistol104: {
    atk: 412,
    subStats: [
      { statId: "atkPct", value: 30.3 },
    ],
  },
  pistol105: {
    atk: 387,
    subStats: [
      { statId: "atkPct", value: 36.4 },
    ],
  },
  pistol106: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  pistol107: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  pistol108: { //* 태양 불꽃
    atk: 412,
    subStats: [
      { statId: FixedStats.critRate.id, value: 20.2 },
    ],
  },
  //#endregion

  //#region Amplifter
  // https://www.encore.moe/weapon/21050126?lang=ko
  // Only the unconditional ATK passive is included in the card.
  rectifier013: { //* 악몽의 욕망 (안나)
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  rectifier012: { //* 옥궐에 피는 꽃 (여우의 별자리)
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.typeBns.id, value: 12 },
    ],
  },
  rectifier011: { //* 노을에 깃든 이슬 (수수)
    atk: 412,
    subStats: [
      { statId: FixedStats.resonanceBns.id, value: 77.0 },
      { statId: FixedStats.hpPct.id, value: 12 },
    ],
  },
  rectifier010: { //* 프리즈 프레임 (루실라)
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  rectifier001: {
    atk: 500,
    subStats: [
      { statId: "atkPct", value: 53.9 },
      { statId: "resonanceBns", value: 12.8 },
    ],
  },
  rectifier002: {
    atk: 500,
    subStats: [
      { statId: "critRate", value: 36 },
      { statId: "typeBns", value: 12 },
    ],
  },
  rectifier003: {
    atk: 500,
    subStats: [
      { statId: "critDmg", value: 72 },
      { statId: "atkPct", value: 12 },
    ],
  },
  rectifier004: {
    atk: 412,
    subStats: [
      { statId: "resonanceBns", value: 77 },
      { statId: "hpPct", value: 12 },
    ],
  },
  rectifier005: {
    atk: 500,
    subStats: [
      { statId: "critRate", value: 36 },
      { statId: "atkPct", value: 12 },
    ],
  },
  rectifier006: {
    atk: 500,
    subStats: [
      { statId: "critDmg", value: 72 },
      { statId: "atkPct", value: 12 },
    ],
  },
  rectifier007: {
    atk: 587,
    subStats: [
      { statId: FixedStats.critRate.id, value: 24.3 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  rectifier008: { //* 보손 관측기: 신상시
    atk: 525,
    subStats: [
      { statId: FixedStats.resonanceBns.id, value: 38.8 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  rectifier009: { //* 위조된 작은별 (데니아)
    atk: 500,
    subStats: [
      { statId: FixedStats.critRate.id, value: 36.0 },
      { statId: FixedStats.atkPct.id, value: 12 },
    ],
  },
  //$ -----------------------------------------------
  rectifier101: {
    atk: 337,
    subStats: [
      { statId: "resonanceBns", value: 51.8 },
    ],
  },
  rectifier102: {
    atk: 337,
    subStats: [
      { statId: "resonanceBns", value: 51.8 },
    ],
  },
  rectifier103: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  rectifier104: {
    atk: 337,
    subStats: [
      { statId: "resonanceBns", value: 51.8 },
    ],
  },
  rectifier105: {
    atk: 387,
    subStats: [
      { statId: "atkPct", value: 36.4 },
    ],
  },
  rectifier106: {
    atk: 412,
    subStats: [
      { statId: "hpPct", value: 30.3 },
    ],
  },
  rectifier107: {
    atk: 412,
    subStats: [
      { statId: "critRate", value: 20.2 },
    ],
  },
  rectifier108: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  rectifier109: {
    atk: 462,
    subStats: [
      { statId: "atkPct", value: 18.2 },
    ],
  },
  rectifier110: {
    atk: 412,
    subStats: [
      { statId: FixedStats.critDmg.id, value: 40.5 },
    ],
  },
  //#endregion

  dummy: {
    atk: 0,
    subStats: [],
  }
} as const satisfies Record<string, WeaponStat>;
