import { character } from "@/datas/characters";
import { type CharacterId } from "@/datas/characterStats";
import { harmony, type HarmonyId, type HarmonyOption } from "@/datas/harmonies";
import { FixedStats, type StatId } from "@/datas/stats";

const LINKED_HIGHLIGHT_STATS: Partial<Record<StatId, StatId[]>> = {
  [FixedStats.atk.id]: [FixedStats.atk.id, FixedStats.atkPct.id],
  [FixedStats.atkPct.id]: [FixedStats.atk.id, FixedStats.atkPct.id],
  [FixedStats.hp.id]: [FixedStats.hp.id, FixedStats.hpPct.id],
  [FixedStats.hpPct.id]: [FixedStats.hp.id, FixedStats.hpPct.id],
  [FixedStats.def.id]: [FixedStats.def.id, FixedStats.defPct.id],
  [FixedStats.defPct.id]: [FixedStats.def.id, FixedStats.defPct.id],
};

export function getLinkedHighlightStatIds(statId: StatId) {
  return LINKED_HIGHLIGHT_STATS[statId] ?? [statId];
}

export function getHarmonyHighlightStatIds(harmonyId: HarmonyId, activeCount: number) {
  const harmonyData: HarmonyOption = harmony[harmonyId];
  const statIds = harmonyData.option
    .filter((option) => activeCount >= option.count)
    .flatMap((option) => option.options)
    .map((option) => option.statId)
    .filter((statId) => statId !== FixedStats.dummy.id)
    .flatMap(getLinkedHighlightStatIds);

  return Array.from(new Set(statIds));
}

/** Characters whose kit can activate three harmony sets at once. */
export function supportsTripleHarmony(characterId: CharacterId) {
  return characterId === character.lucy.id || characterId === character.rebecca.id;
}

export function getSortedHarmonyEntries(
  characterId: CharacterId,
  harmonySet: Partial<Record<HarmonyId, number>>
) {
  const entries = Object.entries(harmonySet) as [HarmonyId, number][];
  if (!supportsTripleHarmony(characterId) || entries.length < 3) return entries;

  return [...entries].sort(([leftId], [rightId]) => {
    if (leftId === harmony.Adam.id) return -1;
    if (rightId === harmony.Adam.id) return 1;
    return 0;
  });
}
