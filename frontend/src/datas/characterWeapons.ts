import { characterGuideData } from "./characters.guide";
import { character } from "./characters";
import type { CharacterId } from "./ids";
import { weapon, type WeaponId } from "./weapon";
import { weaponStat } from "./weaponStats";

export function isUsableCharacterWeapon(id: CharacterId, weaponId: unknown): weaponId is WeaponId {
  if (typeof weaponId !== "string" || !Object.prototype.hasOwnProperty.call(weaponStat, weaponId)) return false;
  if (!Object.prototype.hasOwnProperty.call(weapon[character[id].weapon], weaponId)) return false;
  const stats = weaponStat[weaponId as WeaponId];
  // subStats dropped the zero-value filler slots, so a single entry is a valid weapon.
  return Number.isFinite(stats.atk) && stats.atk > 0 && stats.subStats.length >= 1 &&
    stats.subStats.every(stat => Number.isFinite(stat.value));
}

/** Every character has an explicit, equipable first recommendation. */
export function getDefaultCharacterWeaponId(id: CharacterId): WeaponId {
  const first = characterGuideData[id].guideWeapons[0];
  if (!isUsableCharacterWeapon(id, first)) throw new Error(`Invalid first recommended weapon for ${id}`);
  return first;
}

export function resolveCharacterWeaponId(id: CharacterId, savedWeapon: unknown): WeaponId {
  return isUsableCharacterWeapon(id, savedWeapon) ? savedWeapon : getDefaultCharacterWeaponId(id);
}
