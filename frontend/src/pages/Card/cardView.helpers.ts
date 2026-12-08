import { FixedStats, type StatId } from "@/datas/stats";
import type { CharacterStat } from "@/types/character.type";
import type { SelectOption, SingleSelectStyles } from "@/stores/styleStore";

export const SCOREBOARD_URL =
  "https://docs.google.com/spreadsheets/d/169EqXJatZIMqL0MPbHF6Eg9DgLFcaxjE6hG03gYZ-_U/edit?gid=1750559029#gid=1750559029";

/** C1..C6 button positions on the constellation overlay, in % of the frame. */
export const CONSTELL_BUTTON_POSITIONS = [
  { x: 85.5, y: 62.8 },
  { x: 73.89, y: 72.1 },
  { x: 60, y: 79.5 },
  { x: 45, y: 85 },
  { x: 29.3, y: 88.3 },
  { x: 13, y: 88.9 },
] as const;

export const WEAPON_REFINE_OPTIONS: SelectOption[] = [1, 2, 3, 4, 5].map((rank) => ({
  value: String(rank),
  label: "✦".repeat(rank),
}));

/** CharacterStat uses short keys (aero, basic, heal); the UI is keyed by StatId (aeroBns, basicBns, healBns). */
const CHARACTER_STAT_KEY_BY_STAT_ID = {
  [FixedStats.hp.id]: "hp",
  [FixedStats.atk.id]: "atk",
  [FixedStats.def.id]: "def",
  [FixedStats.resonanceBns.id]: "resonanceBns",
  [FixedStats.critRate.id]: "critRate",
  [FixedStats.critDmg.id]: "critDmg",

  [FixedStats.aeroBns.id]: "aero",
  [FixedStats.fusionBns.id]: "fusion",
  [FixedStats.glacioBns.id]: "glacio",
  [FixedStats.electroBns.id]: "electro",
  [FixedStats.havocBns.id]: "havoc",
  [FixedStats.spectroBns.id]: "spectro",

  [FixedStats.basicBns.id]: "basic",
  [FixedStats.heavyBns.id]: "heavy",
  [FixedStats.skillBns.id]: "skill",
  [FixedStats.liberationBns.id]: "liberation",
  [FixedStats.healBns.id]: "heal",
} as const satisfies Partial<Record<StatId, keyof CharacterStat>>;

export function toStatIdMap(
  stat: CharacterStat | null | undefined,
  extraAtk = 0
): Partial<Record<StatId, number>> {
  const result: Partial<Record<StatId, number>> = {};

  for (const [statId, key] of Object.entries(CHARACTER_STAT_KEY_BY_STAT_ID)) {
    result[statId as StatId] = stat?.[key] || 0;
  }
  result[FixedStats.atk.id] = (result[FixedStats.atk.id] ?? 0) + extraAtk;

  return result;
}

/** Compact select used for weapon refinement inside the weapon slot. */
export function createWeaponRefineSelectStyles(
  baseSelectStyles: SingleSelectStyles
): SingleSelectStyles {
  return {
    ...baseSelectStyles,
    container: (base) => ({
      ...base,
      width: "100%",
      minWidth: "2.35rem",
      height: "100%",
      minHeight: "1.35rem",
    }),
    control: (base, state) => ({
      ...(baseSelectStyles.control?.(base, state) ?? base),
      width: "100%",
      minWidth: "2.35rem",
      minHeight: "1.35rem",
      height: "100%",
      fontSize: "0.78rem",
    }),
    valueContainer: (base, state) => ({
      ...(baseSelectStyles.valueContainer?.(base, state) ?? base),
      minWidth: 0,
      padding: "0 0.25rem",
    }),
    indicatorsContainer: (base) => ({
      ...base,
      height: "100%",
    }),
    dropdownIndicator: (base) => ({
      ...base,
      padding: "0 0.18rem",
    }),
    menu: (base, state) => ({
      ...(baseSelectStyles.menu?.(base, state) ?? base),
      right: 0,
      minWidth: "100%",
      width: "max-content",
      maxWidth: "200%",
      textAlign: "center",
    }),
  };
}
