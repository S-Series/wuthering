import type { CharacterId } from "@/datas/ids";
import type { CharacterDataSnapshot } from "@/stores/characterDataStorage";

export type CloudSyncScope = "current" | "selected" | "all";

/** Removes duplicates and ids that are not selectable, keeping the first-seen order. */
export function normalizeSelectedCharacterIds(
  selectedIds: readonly CharacterId[],
  selectableIds: readonly CharacterId[],
): CharacterId[] {
  const selectable = new Set(selectableIds);
  return [...new Set(selectedIds)].filter((id) => selectable.has(id));
}

/** Returns only the selected characters that actually exist in the source snapshot. */
export function pickSelectedCharacters(
  source: CharacterDataSnapshot,
  selectedIds: readonly CharacterId[],
): CharacterDataSnapshot {
  const picked: CharacterDataSnapshot = {};

  for (const id of new Set(selectedIds)) {
    const item = source[id];
    if (item) picked[id] = item;
  }

  return picked;
}

/**
 * Overwrites only the selected characters of `base` with the ones from `source`.
 * Characters that are not selected, or that are selected but missing in `source`,
 * keep their `base` value. Neither input is mutated.
 */
export function mergeSelectedCharacters(
  base: CharacterDataSnapshot,
  source: CharacterDataSnapshot,
  selectedIds: readonly CharacterId[],
): { merged: CharacterDataSnapshot; appliedIds: CharacterId[]; missingIds: CharacterId[] } {
  const merged: CharacterDataSnapshot = { ...base };
  const appliedIds: CharacterId[] = [];
  const missingIds: CharacterId[] = [];

  for (const id of new Set(selectedIds)) {
    const item = source[id];

    if (!item) {
      missingIds.push(id);
      continue;
    }

    merged[id] = item;
    appliedIds.push(id);
  }

  return { merged, appliedIds, missingIds };
}

export function toggleSelectedCharacterId(
  selectedIds: readonly CharacterId[],
  id: CharacterId,
): CharacterId[] {
  return selectedIds.includes(id)
    ? selectedIds.filter((item) => item !== id)
    : [...selectedIds, id];
}
