import { FixedStats, type StatId } from "@/datas/stats";
import type { LangType } from "@/stores/appStore";

export const OCR_LANGS: readonly LangType[] = ["kr", "en", "jp", "zh"];

/** NFKC folds full-width digits and letters, ％, （）, ： and half-width kana into one form. */
export const foldOcrText = (text: string) => text.normalize("NFKC").toLowerCase();

/** Name key: letters only, so separators (· ・ : -), brackets, CJK spacing and level digits never matter. */
export const ocrNameKey = (text: string) => foldOcrText(text).replace(/[^\p{L}\p{M}]/gu, "");

/** Stat label key: letters only, which also drops the value, percent sign and bullets. */
export const ocrLabelKey = ocrNameKey;

// In-game option labels that differ from the display names in datas/stats.ts.
// Only add entries that were seen in the game or in real OCR output.
const IN_GAME_STAT_LABELS: Record<LangType, Partial<Record<StatId, string[]>>> = {
  kr: {},
  en: {
    atk: ["ATK", "Attack"],
    def: ["DEF", "Defense"],
    critRate: ["Crit. Rate"],
    critDmg: ["Crit. DMG"],
    resonanceBns: ["Energy Regen", "Energy Regeneration"],
    skillBns: ["Resonance Skill DMG Bonus"],
    liberationBns: ["Resonance Liberation DMG Bonus"],
    healBns: ["Healing Bonus"],
  },
  jp: {},
  // Traditional-script forms that datas/stats.ts used to hold for these stats.
  zh: {
    healBns: ["治療效果加成"],
    aeroBns: ["氣動傷害加成"],
    spectroBns: ["衍射傷害加成"],
    havocBns: ["湮滅傷害加成"],
  },
};

/** Stats that can appear on an echo row; percent variants share the label of their base stat. */
export const OCR_STAT_IDS: StatId[] = Object.values(FixedStats)
  .filter(stat => stat.id !== "dummy" && stat.id !== "typeBns" && !stat.id.endsWith("Pct"))
  .map(stat => stat.id);

function labelKeys(id: StatId, langs: readonly LangType[]) {
  const labels = langs.flatMap(lang => [FixedStats[id][lang], ...(IN_GAME_STAT_LABELS[lang][id] ?? [])]);
  return [...new Set(labels.map(ocrLabelKey).filter(Boolean))];
}

/** Label keys of one stat per language, built from datas/stats.ts plus the in-game labels above. */
export const STAT_LABEL_KEYS = Object.fromEntries(OCR_LANGS.map(lang =>
  [lang, Object.fromEntries(OCR_STAT_IDS.map(id => [id, labelKeys(id, [lang])]))],
)) as Record<LangType, Record<string, string[]>>;

/** Label keys of one stat in every language: OCR rows are matched regardless of the site language. */
export const ALL_STAT_LABEL_KEYS = Object.fromEntries(
  OCR_STAT_IDS.map(id => [id, labelKeys(id, OCR_LANGS)]),
) as Record<string, string[]>;

// Skin prefix shown before the base echo name, e.g. "Phantom: Hoartoise", "异相·叮咚咚", "異相・盤石の守り手".
// kr follows the same "<prefix> · <name>" pattern; it comes from guides, not from a verified screenshot.
const PHANTOM_PREFIX_KEYS = ["Phantom", "异相", "異相", "이상"].map(ocrNameKey);

/** Removes a leading Phantom skin prefix from a name key; returns the key unchanged otherwise. */
export function stripPhantomPrefix(key: string) {
  const prefix = PHANTOM_PREFIX_KEYS.find(item => key.startsWith(item) && key.length > item.length);
  return prefix ? key.slice(prefix.length) : key;
}
