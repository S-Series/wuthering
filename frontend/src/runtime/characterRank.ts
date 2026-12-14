import type { CharacterId } from "@/datas/ids";
import type { CharacterRank } from "@/types/character.type";

/** Total (Tv.) score needed for each build rank, highest first. */
const CHARACTER_RANK_THRESHOLDS: readonly [CharacterRank, number][] = [
  ["TT", 350],
  ["T", 325],
  ["SSS", 300],
  ["SS", 250],
  ["S", 225],
  ["A", 200],
];

/** Pure supporters are graded against thresholds lowered by this many points. */
export const PURE_SUPPORTER_RANK_OFFSET = 150;

/** Supporters with little personal damage; their build rank uses the lowered thresholds. */
export const PURE_SUPPORTER_IDS: readonly CharacterId[] = ["shorekeeper", "verina", "mornye"];

export function getCharacterRankOffset(characterId: CharacterId | null | undefined): number {
  return characterId && PURE_SUPPORTER_IDS.includes(characterId) ? PURE_SUPPORTER_RANK_OFFSET : 0;
}

/** The score itself is never changed; only the thresholds move down by `thresholdOffset`. */
export function rankFromTotalScore(score: number, thresholdOffset = 0): CharacterRank {
  if (score === 0) return "Empty";

  for (const [rank, threshold] of CHARACTER_RANK_THRESHOLDS) {
    if (score >= threshold - thresholdOffset) return rank;
  }

  return "B";
}

export function getCharacterRankFor(characterId: CharacterId | null | undefined, score: number): CharacterRank {
  return rankFromTotalScore(score, getCharacterRankOffset(characterId));
}
