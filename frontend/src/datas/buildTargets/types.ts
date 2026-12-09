import type { EchoId } from '../echos';
import type { HarmonyId } from '../harmonies';
import type { StatId } from '../stats';
import type { WeaponId } from '../weapon';

export type TargetStatId = 'atk' | 'hp' | 'def' | 'critRate' | 'critDmg' | 'resonanceBns';
export type TargetStats = Partial<Record<TargetStatId, number>>;
export type BuildTier = 'wellBuilt' | 'nearFinal' | 'final';
export type BuildTargetVariant = {
  id: string;
  label: string;
  costs: number[];
  main4: StatId[];
  main4Exact?: StatId[];
  main3: StatId[] | null;
  main3Options?: StatId[][];
  allowed3: StatId[];
  main1: StatId | null;
  baseline: TargetStats;
  mainText: string;
  subText: string;
  mainEchoId?: EchoId;
  weaponId?: WeaponId;
  setRules?: { id: HarmonyId; count: number }[][];
  /** Set only on resolved variants: the untouched source variant, used for reference-gear projections. */
  source?: BuildTargetVariant;
};
/** A source profile with the characterMeta / guide overlay applied (runtime/buildTargets.ts resolveBuildTarget). */
export type ResolvedBuildTarget = BuildTargetBaseline & {
  /** Guide weapons; any of them satisfies the weapon condition. `weaponId` stays the source reference weapon. */
  weapons: WeaponId[];
};
export type BuildTargetBaseline = {
  primary: 'atk' | 'hp' | 'def';
  weaponId: WeaponId | null;
  sourceWeapon: string;
  variants: BuildTargetVariant[];
  sets: HarmonyId[];
  setCount: number;
  setRules?: { id: HarmonyId; count: number }[][];
  setText: string;
  notes: string;
  sourcePrimary: string;
  sourceEnergy: string;
} & ({ sourceKind: 'arca'; sourceUrl: string } | { sourceKind: 'provisional'; sourceUrl?: never });
