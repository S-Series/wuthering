import { harmony, type HarmonyId } from "@/datas/harmonies";
import type { CharacterData } from "@/types/character.type";

export type HarmonySet = Partial<Record<HarmonyId, number>>;

/** Count set pieces among the 5 equipped echoes and keep only the highest activated tier per set. */
export function calcHarmonySet(data: CharacterData): HarmonySet {
  const values = Object.fromEntries(
    Object.values(harmony).map((item) => [item.id, 0])
  ) as Record<HarmonyId, number>;

  for (const idx of data.echoDataIndex.slice(0, 5)) {
    const item = data.echoData[idx];
    if (!item?.setId) continue;
    if (!Object.prototype.hasOwnProperty.call(values, item.setId)) continue;
    values[item.setId] += 1;
  }

  return Object.fromEntries(
    Object.entries(values)
      .map(([id, count]) => {
        const harmonyId = id as HarmonyId;
        const optionCounts = harmony[harmonyId].option.map((opt) => opt.count);
        const activeCount = optionCounts
          .filter((requiredCount) => count >= requiredCount)
          .sort((a, b) => b - a)[0] ?? 0;

        return [harmonyId, activeCount] as const;
      })
      .filter(([, activeCount]) => activeCount > 0)
  ) as HarmonySet;
}
