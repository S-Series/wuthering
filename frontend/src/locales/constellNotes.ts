import type { LangType } from "@/stores/appStore";

// Condition notes in datas/characterConstellStats.ts are written in Korean.
// Each entry is [en, jp, zh]; a note without an entry is shown as written.
// Notes that name a skill only by its Korean name are left out until the
// official names are confirmed.
const NOTES: Record<string, readonly [string, string, string]> = {
  "14초간 적용": ["Lasts 14s", "14秒間適用", "持续14秒"],
  "27초간 적용": ["Lasts 27s", "27秒間適用", "持续27秒"],
  "8초간 적용": ["Lasts 8s", "8秒間適用", "持续8秒"],
  "6돌 효과 수치 미확인": ["S6 value not confirmed", "6凸効果の数値は未確認", "6链效果数值未确认"],
  "공명 스킬 Overshock의 피해 배율 20% 증가; 전체 피해 보너스에는 합산하지 않음": [
    "Resonance Skill Overshock DMG multiplier +20%; not added to the overall DMG bonus",
    "共鳴スキルOvershockのダメージ倍率+20%。全体のダメージアップには加算しません",
    "共鸣技能Overshock的伤害倍率提升20%；不计入整体伤害加成",
  ],
  "공명 해방 발동 후": ["After casting Resonance Liberation", "共鳴解放の発動後", "施放共鸣解放后"],
  "공명 해방 Ultimate Tactics의 피해 배율 20% 증가; 전체 피해 보너스에는 합산하지 않음": [
    "Resonance Liberation Ultimate Tactics DMG multiplier +20%; not added to the overall DMG bonus",
    "共鳴解放Ultimate Tacticsのダメージ倍率+20%。全体のダメージアップには加算しません",
    "共鸣解放Ultimate Tactics的伤害倍率提升20%；不计入整体伤害加成",
  ],
  "공명 해방에 적용": ["Applies to Resonance Liberation", "共鳴解放に適用", "对共鸣解放生效"],
  "보호막 획득 시 파티 전속성 피해 증가": [
    "Party all-attribute DMG up when a shield is gained",
    "シールド獲得時、パーティの全属性ダメージアップ",
    "获得护盾时，队伍全属性伤害提升",
  ],
  "본인 포함 영역 내 파티 치명타 피해 증가": [
    "Crit. DMG up for the party in the field, including self",
    "自身を含む領域内のパーティのクリティカルダメージアップ",
    "包括自身在内，领域内队伍暴击伤害提升",
  ],
  "본인 포함 주변 파티 응결 피해 증가": [
    "Glacio DMG up for nearby party members, including self",
    "自身を含む周囲のパーティの凝縮ダメージアップ",
    "包括自身在内，附近队伍冷凝伤害提升",
  ],
  "본인 포함 파티 공격력 20초간 증가": [
    "Party ATK up for 20s, including self",
    "自身を含むパーティの攻撃力が20秒間アップ",
    "包括自身在内，队伍攻击力提升，持续20秒",
  ],
  "본인 포함 파티 공격력 30초간 증가": [
    "Party ATK up for 30s, including self",
    "自身を含むパーティの攻撃力が30秒間アップ",
    "包括自身在内，队伍攻击力提升，持续30秒",
  ],
  "본인 포함 파티 공격력 증가": ["Party ATK up, including self", "自身を含むパーティの攻撃力アップ", "包括自身在内，队伍攻击力提升"],
  "본인 포함 파티 공격력 최대 2스택": [
    "Party ATK up, including self, up to 2 stacks",
    "自身を含むパーティの攻撃力アップ、最大2スタック",
    "包括自身在内，队伍攻击力提升，最多2层",
  ],
  "본인 포함 파티 기류 피해 증가": ["Party Aero DMG up, including self", "自身を含むパーティの気動ダメージアップ", "包括自身在内，队伍气动伤害提升"],
  "본인 포함 파티 융용 피해 증가": ["Party Fusion DMG up, including self", "自身を含むパーティの焦熱ダメージアップ", "包括自身在内，队伍热熔伤害提升"],
  "본인 포함 파티 융용 피해 최대 2스택": [
    "Party Fusion DMG up, including self, up to 2 stacks",
    "自身を含むパーティの焦熱ダメージアップ、最大2スタック",
    "包括自身在内，队伍热熔伤害提升，最多2层",
  ],
  "본인 포함 파티 응결 피해 증가": ["Party Glacio DMG up, including self", "自身を含むパーティの凝縮ダメージアップ", "包括自身在内，队伍冷凝伤害提升"],
  "본인 포함 파티 인멸 피해 최대 스택": [
    "Party Havoc DMG up, including self, at max stacks",
    "自身を含むパーティの消滅ダメージアップ、最大スタック時",
    "包括自身在内，队伍湮灭伤害提升，按最大层数",
  ],
  "본인 포함 파티 전도 피해 증가": ["Party Electro DMG up, including self", "自身を含むパーティの電導ダメージアップ", "包括自身在内，队伍导电伤害提升"],
  "본인 포함 파티 전속성 피해 증가": [
    "Party all-attribute DMG up, including self",
    "自身を含むパーティの全属性ダメージアップ",
    "包括自身在内，队伍全属性伤害提升",
  ],
  "본인 포함 파티 회절 피해 24초간 증가": [
    "Party Spectro DMG up for 24s, including self",
    "自身を含むパーティの回折ダメージが24秒間アップ",
    "包括自身在内，队伍衍射伤害提升，持续24秒",
  ],
  "본인 포함 Outer Stellarealm 내 파티 공격력 증가": [
    "ATK up for the party inside Outer Stellarealm, including self",
    "自身を含むOuter Stellarealm内のパーティの攻撃力アップ",
    "包括自身在内，Outer Stellarealm内队伍攻击力提升",
  ],
  "본인 포함 Thunder Wedge 범위 내 파티 방어력 증가": [
    "DEF up for the party inside Thunder Wedge's range, including self",
    "自身を含むThunder Wedge範囲内のパーティの防御力アップ",
    "包括自身在内，Thunder Wedge范围内队伍防御力提升",
  ],
  "아군 변주 시 견인 범위 50% 증가": [
    "Pull range +50% when an ally casts an Intro Skill",
    "味方の変奏スキル時、引き寄せ範囲+50%",
    "队友施放变奏技能时，牵引范围提升50%",
  ],
  "일반 공격 및 Thrum of All Sounds 시전 중 0.5초간 경직 저항 증가": [
    "Interruption resistance up for 0.5s while using Basic Attack or Thrum of All Sounds",
    "通常攻撃・Thrum of All Soundsの発動中、0.5秒間中断耐性アップ",
    "施放普攻及Thrum of All Sounds时，抗打断能力提升，持续0.5秒",
  ],
  "재구성된 패시브 효과": ["Reworked passive effect", "再構成されたパッシブ効果", "重构后的被动效果"],
  "조건 충족 시 공격력 증가": ["ATK up when the condition is met", "条件達成時、攻撃力アップ", "满足条件时攻击力提升"],
  "조건 충족 시 파티 전속성 피해 증가": [
    "Party all-attribute DMG up when the condition is met",
    "条件達成時、パーティの全属性ダメージアップ",
    "满足条件时队伍全属性伤害提升",
  ],
  "초과 치명률 변환 상한 확장분, 누적 최대 150": [
    "Raised cap for converting excess Crit. Rate, up to 150 in total",
    "超過クリティカル率の変換上限の拡張分、累計最大150",
    "溢出暴击转化上限的扩展部分，累计最高150",
  ],
  "최대 15스택 기준": ["At max 15 stacks", "最大15スタック時", "按最多15层计算"],
  "최대 2스택 기준": ["At max 2 stacks", "最大2スタック時", "按最多2层计算"],
  "최대 3스택 기준": ["At max 3 stacks", "最大3スタック時", "按最多3层计算"],
  "최대 4스택 기준": ["At max 4 stacks", "最大4スタック時", "按最多4层计算"],
  "최대 6스택 기준": ["At max 6 stacks", "最大6スタック時", "按最多6层计算"],
  "최대 HP 1,000당 공격력 50 증가, 최대 2,500": [
    "ATK +50 per 1,000 Max HP, up to 2,500",
    "最大HP1,000ごとに攻撃力+50、最大2,500",
    "每1,000点生命上限提升50点攻击力，最高2,500",
  ],
  "치명률 100% 초과분 변환 최대치": [
    "Max value converted from Crit. Rate above 100%",
    "クリティカル率100%超過分の変換最大値",
    "暴击超过100%部分的转化最大值",
  ],
  "치명적인 피해를 받을 때 최대 HP 50%의 보호막 획득": [
    "Gain a shield equal to 50% of Max HP when taking fatal damage",
    "致命的なダメージを受けた時、最大HPの50%のシールドを獲得",
    "受到致命伤害时，获得生命上限50%的护盾",
  ],
  "특정 강화 일반 공격 피해 배율 증가": [
    "DMG multiplier up for specific enhanced Basic Attacks",
    "特定の強化通常攻撃のダメージ倍率アップ",
    "特定强化普攻的伤害倍率提升",
  ],
  "특정 공격 인스턴스에 적용": ["Applies to specific attack instances", "特定の攻撃に適用", "对特定攻击生效"],
  "특정 공격의 최대치": ["Max value for a specific attack", "特定の攻撃の最大値", "特定攻击的最大值"],
  "특정 공명 해방 공격에 적용": [
    "Applies to specific Resonance Liberation attacks",
    "特定の共鳴解放攻撃に適用",
    "对特定共鸣解放攻击生效",
  ],
  "특정 피해의 치명 수치를 고정": [
    "Fixes the Crit. values of specific damage",
    "特定のダメージのクリティカル数値を固定",
    "固定特定伤害的暴击数值",
  ],
  "A Girl Gets What She Wants!의 Stat Bonus 종류 미확인, 증가량 60%": [
    "Stat Bonus type of A Girl Gets What She Wants! not confirmed; +60%",
    "A Girl Gets What She Wants!のStat Bonusの種類は未確認、増加量60%",
    "A Girl Gets What She Wants!的Stat Bonus类型未确认，提升60%",
  ],
  "Apex Resonance 상태에서 적용": ["Applies in the Apex Resonance state", "Apex Resonance状態で適用", "Apex Resonance状态下生效"],
  "Budding Mode 중 적용": ["Applies during Budding Mode", "Budding Mode中に適用", "Budding Mode期间生效"],
  "Burning Drive 공격력 보너스 순증분, 총 보너스 90%": [
    "Net increase of the Burning Drive ATK bonus; 90% in total",
    "Burning Driveの攻撃力ボーナスの純増分、合計90%",
    "Burning Drive攻击力加成的净增部分，总加成90%",
  ],
  "Conviction 4단계 기준 최대치": ["Max value at Conviction stage 4", "Conviction4段階時の最大値", "按Conviction第4阶段计算的最大值"],
  "Crown 2스택 기준": ["At 2 Crown stacks", "Crown2スタック時", "按Crown2层计算"],
  "Crown 4스택 확장분, 누적 총 Electro 60 / CR 80 / CD 60": [
    "Extension at 4 Crown stacks; Electro 60 / CR 80 / CD 60 in total",
    "Crown4スタックの拡張分、累計Electro 60 / CR 80 / CD 60",
    "Crown4层的扩展部分，累计Electro 60 / CR 80 / CD 60",
  ],
  "Crown of Wills 2스택 기준": ["At 2 Crown of Wills stacks", "Crown of Wills2スタック時", "按Crown of Wills2层计算"],
  "Dark Surge 상태에서 적용": ["Applies in the Dark Surge state", "Dark Surge状態で適用", "Dark Surge状态下生效"],
  "Entropy Shift 중 적용": ["Applies during Entropy Shift", "Entropy Shift中に適用", "Entropy Shift期间生效"],
  "Foreclaiming: Inward Vision / Blade Liberation에 적용": [
    "Applies to Foreclaiming: Inward Vision / Blade Liberation",
    "Foreclaiming: Inward Vision / Blade Liberationに適用",
    "对Foreclaiming: Inward Vision / Blade Liberation生效",
  ],
  "Forte Circuit: Ice Burst에 적용": ["Applies to Forte Circuit: Ice Burst", "Forte Circuit: Ice Burstに適用", "对Forte Circuit: Ice Burst生效"],
  "Fusion Burst 모드의 해당 파티원에게 적용": [
    "Applies to the party member in Fusion Burst mode",
    "Fusion Burstモードの該当パーティメンバーに適用",
    "对处于Fusion Burst模式的队友生效",
  ],
  "HP 60% 미만 추가분": ["Extra portion below 60% HP", "HP60%未満時の追加分", "生命值低于60%时的额外部分"],
  "Instant Response 중 특정 강공격에 적용": [
    "Applies to specific Heavy Attacks during Instant Response",
    "Instant Response中の特定の重撃に適用",
    "Instant Response期间对特定重击生效",
  ],
  "Interfered Marker 대상 공격 시, 공명 효율 초과분 기준 최대치": [
    "Max value from excess Energy Regen when attacking a target with Interfered Marker",
    "Interfered Marker対象への攻撃時、共鳴効率超過分に基づく最大値",
    "攻击带有Interfered Marker的目标时，按溢出共鸣效率计算的最大值",
  ],
  "Intro 사용 후 14초간 적용": ["Lasts 14s after the Intro Skill", "変奏スキル使用後14秒間適用", "施放变奏技能后持续14秒"],
  "Intro 사용 후 8초간 적용": ["Lasts 8s after the Intro Skill", "変奏スキル使用後8秒間適用", "施放变奏技能后持续8秒"],
  "Intro Skill: Discernment에 적용": ["Applies to Intro Skill: Discernment", "Intro Skill: Discernmentに適用", "对Intro Skill: Discernment生效"],
  "Intro Skill: Tinkling Jade / Resonance Skill: Awakening Spring에 적용": [
    "Applies to Intro Skill: Tinkling Jade / Resonance Skill: Awakening Spring",
    "Intro Skill: Tinkling Jade / Resonance Skill: Awakening Springに適用",
    "对Intro Skill: Tinkling Jade / Resonance Skill: Awakening Spring生效",
  ],
  "Judgment Strike 적중 후 본인 포함 파티 공격력 증가": [
    "Party ATK up, including self, after Judgment Strike hits",
    "Judgment Strike命中後、自身を含むパーティの攻撃力アップ",
    "Judgment Strike命中后，包括自身在内，队伍攻击力提升",
  ],
  "Lunar Cycle 중 적용": ["Applies during Lunar Cycle", "Lunar Cycle中に適用", "Lunar Cycle期间生效"],
  "Maestro 상태에서 본인이 온필드일 때 적용": [
    "Applies in the Maestro state while on field",
    "Maestro状態で自身が出場中の時に適用",
    "Maestro状态下自身在场时生效",
  ],
  "Marcato에 적용": ["Applies to Marcato", "Marcatoに適用", "对Marcato生效"],
  "Mirage 상태에서 적용": ["Applies in the Mirage state", "Mirage状態で適用", "Mirage状态下生效"],
  "Resonance Liberation: Billows Beneath Heaven에 적용": [
    "Applies to Resonance Liberation: Billows Beneath Heaven",
    "Resonance Liberation: Billows Beneath Heavenに適用",
    "对Resonance Liberation: Billows Beneath Heaven生效",
  ],
  "Resonance Skill: Chaos Theory 사용 시 적용": [
    "Applies when using Resonance Skill: Chaos Theory",
    "Resonance Skill: Chaos Theory使用時に適用",
    "施放Resonance Skill: Chaos Theory时生效",
  ],
  "Sky Blue 최대 4스택 기준": ["At max 4 Sky Blue stacks", "Sky Blue最大4スタック時", "按Sky Blue最多4层计算"],
  "Snow Rust 2스택에서 적용": ["Applies at 2 Snow Rust stacks", "Snow Rust2スタック時に適用", "Snow Rust2层时生效"],
  "Straw Cape in Drizzly Rain 사용 후 6초간 적용": [
    "Lasts 6s after using Straw Cape in Drizzly Rain",
    "Straw Cape in Drizzly Rain使用後6秒間適用",
    "施放Straw Cape in Drizzly Rain后持续6秒",
  ],
  "Thrum of All Sounds 및 Thunder Bane의 피해 배율 20% 증가; 전체 피해 보너스에는 합산하지 않음": [
    "Thrum of All Sounds and Thunder Bane DMG multiplier +20%; not added to the overall DMG bonus",
    "Thrum of All Sounds・Thunder Baneのダメージ倍率+20%。全体のダメージアップには加算しません",
    "Thrum of All Sounds及Thunder Bane的伤害倍率提升20%；不计入整体伤害加成",
  ],
  "Tune Strain-Shifting을 건 공명자에게 8초간 적용": [
    "Lasts 8s on the Resonator who applied Tune Strain-Shifting",
    "Tune Strain-Shiftingを付与した共鳴者に8秒間適用",
    "对施加Tune Strain-Shifting的共鸣者生效，持续8秒",
  ],
  "Undulating Mist 보유 공명자의 조건부 공격력 수치 미확인": [
    "Conditional ATK value for the Resonator with Undulating Mist not confirmed",
    "Undulating Mistを持つ共鳴者の条件付き攻撃力の数値は未確認",
    "持有Undulating Mist的共鸣者的条件攻击力数值未确认",
  ],
};

const INDEX: Record<Exclude<LangType, "kr">, 0 | 1 | 2> = { en: 0, jp: 1, zh: 2 };

export function constellNoteText(note: string, lang: LangType): string {
  if (lang === "kr") return note;
  return NOTES[note]?.[INDEX[lang]] ?? note;
}
