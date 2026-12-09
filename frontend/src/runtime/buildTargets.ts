import { buildTargetBaselines } from '@/datas/buildTargets/baselines';
import type { BuildTargetBaseline, BuildTargetVariant, BuildTier, ResolvedBuildTarget, TargetStatId, TargetStats } from '@/datas/buildTargets/types';
import { characterGuideData } from '@/datas/characters.guide';
import { getCharacterMeta, type CharacterMeta } from '@/datas/characters.meta';
import { characterStat } from '@/datas/characterStats';
import type { CharacterId } from '@/datas/ids';
import { ARCA_SOURCE_UPDATED_AT, ARCA_CHECKED_AT } from '@/datas/buildTargets/arca';
import { harmony, type HarmonyId } from '@/datas/harmonies';
import { FixedStats } from '@/datas/stats';
import { weaponStat } from '@/datas/weaponStats';
import { createEmptyCharacterData, type CharacterData } from '@/types/character.type';
import { createEmptyEchoRuntime } from './echo.runtime';
import { calcCharacterStatDetails } from './characterData.helpers';

export const BUILD_TARGET_CHECKED_AT = ARCA_CHECKED_AT;
export const BUILD_TARGET_SOURCE_UPDATED_AT = ARCA_SOURCE_UPDATED_AT;
export const BUILD_TIERS: BuildTier[] = ['wellBuilt', 'nearFinal', 'final'];
export const FINAL_BUILD_SUBSTAT_TARGETS = { atkPct: 35, critDmg: 75 };
const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const oneDecimal = (value: number) => Math.round(value * 10) / 10;
const sorted = (values: readonly (number | string)[]) => [...values].sort().join(',');
type SetCounts = Partial<Record<HarmonyId, number>>;
type SetRule = { id: HarmonyId; count: number }[];

function countEquippedSets(data: CharacterData): SetCounts {
  const counts: SetCounts = {};
  for (const echo of equippedEchoes(data)) {
    if (echo?.setId && Object.hasOwn(harmony, echo.setId)) counts[echo.setId] = (counts[echo.setId] ?? 0) + 1;
  }
  return counts;
}

function getSetRules(profile: BuildTargetBaseline, variant?: BuildTargetVariant): SetRule[] {
  return variant?.setRules ?? profile.setRules ?? profile.sets.map(id => [{ id, count: profile.setCount }]);
}

function matchesSetRule(counts: SetCounts, rule: SetRule) {
  return rule.every(({ id, count }) => (counts[id] ?? 0) >= count);
}

/** Sets the character meta recommends: any listed 5-piece set, or the leading 3-/1-piece set at full count
 * with the remaining slots filled by 2-piece effects of the other listed sets. */
function getMetaSetRules(meta: CharacterMeta): SetRule[] {
  const [main, ...rest] = meta.harmonySets;
  const pieces = (id: HarmonyId) => harmony[id].option.map(option => option.count as number);
  const full = Math.max(...pieces(main));
  if (full >= 5) return meta.harmonySets.filter(id => pieces(id).includes(5)).map(id => [{ id, count: 5 }]);
  const core = { id: main, count: full };
  const partners = rest.filter(id => pieces(id).includes(2)).map(id => ({ id, count: 2 }));
  return full === 3 ? partners.map(partner => [core, partner])
    : partners.flatMap((first, index) => partners.slice(index + 1).map(second => [core, first, second]));
}

/** Meta rules only, but in source order so the default reference set stays the source's first still-valid one. */
function orderLikeSource(rules: SetRule[], sourceRules: SetRule[]): SetRule[] {
  const key = (rule: SetRule) => sorted(rule.map(item => `${item.id}:${item.count}`));
  const sourceKeys = sourceRules.map(key);
  const rank = (rule: SetRule) => { const index = sourceKeys.indexOf(key(rule)); return index < 0 ? sourceKeys.length : index; };
  return [...rules].sort((a, b) => rank(a) - rank(b));
}

const resolvedTargets = new Map<string, ResolvedBuildTarget | undefined>();

/** The single place where characterMeta / guide data overrides the frozen source snapshot:
 * Energy Regen target, accepted main stats, sets, weapons and main Echo. Layouts and the other stat baselines stay
 * from the source; each variant keeps the untouched original in `source` for reference-gear projections. */
export function resolveBuildTarget(id: CharacterId, constell = 0): ResolvedBuildTarget | undefined {
  const cacheKey = `${id}:${constell}`;
  if (resolvedTargets.has(cacheKey)) return resolvedTargets.get(cacheKey);
  const profile: BuildTargetBaseline | undefined = buildTargetBaselines[id];
  let result: ResolvedBuildTarget | undefined;
  if (profile) {
    const meta = getCharacterMeta(id, constell);
    const guide = characterGuideData[id];
    const gearConditions = profile.sourceKind !== 'provisional';
    const metaRules = getMetaSetRules(meta);
    result = {
      ...profile,
      weapons: guide.guideWeapons,
      setRules: gearConditions ? orderLikeSource(metaRules, getSetRules(profile)) : profile.setRules,
      variants: profile.variants.map(source => ({
        ...source,
        source,
        baseline: { ...source.baseline, resonanceBns: meta.resReq },
        ...(gearConditions && {
          main4: meta.cost4MainStats,
          main4Exact: undefined,
          main3: null,
          main3Options: undefined,
          allowed3: meta.cost3MainStats,
          main1: `${meta.statType}Pct` as const,
          mainEchoId: source.mainEchoId && guide.guideMainEcho,
          setRules: source.setRules && orderLikeSource(metaRules, source.setRules),
        }),
      })),
    };
  }
  resolvedTargets.set(cacheKey, result);
  return result;
}

/** Recommended Energy Regen for the gauge; defined for every character, with or without a source profile. */
export function getEnergyRegenTarget(data: CharacterData): number {
  return getCharacterMeta(data.characterId, data.constell[0]).resReq;
}

/** Fixed substat budgets are site policy; source baselines remain unmodified. */
export function getTierTargets(id: CharacterId, variant: BuildTargetVariant, data?: CharacterData): Record<BuildTier, TargetStats> {
  const profile = resolveBuildTarget(id, data?.constell[0]);
  if (!profile) return { wellBuilt: {}, nearFinal: {}, final: {} };
  if (profile.sourceKind === 'provisional') {
    return { wellBuilt: { ...variant.baseline }, nearFinal: {}, final: {} };
  }
  const base = characterStat[id];
  // The reference weapon and 1-cost main stay the source's: swapping them would move the ATK targets.
  const weaponId = variant.weaponId ?? profile.weaponId;
  const primaryBase = profile.primary === 'atk' ? base.baseAtk + (weaponId ? weaponStat[weaponId].atk : 0) : profile.primary === 'hp' ? base.baseHp : base.baseDef;
  const primaryStep = primaryBase * mean(FixedStats[`${profile.primary}Pct`].ValueSub) / 100;
  const quantum = profile.primary === 'hp' ? 500 : 50;
  const final = { ...variant.baseline };
  const primary = final[profile.primary];
  if (primary !== undefined && profile.primary !== 'atk') final[profile.primary] = primary + Math.ceil(primaryStep * 2 / quantum) * quantum;
  // Keep the previous final rate requirement and utility-only crit floors.
  if (final.critRate !== undefined && final.critDmg !== undefined) {
    final.critRate = oneDecimal(Math.min(100, final.critRate + mean(FixedStats.critRate.ValueSub)));
  }
  const reference = createTargetReference(id, variant, data);
  const rules = getSetRules(profile, variant);
  const equippedSets = data ? countEquippedSets(data) : {};
  const referenceRule = rules.find(rule => matchesSetRule(equippedSets, rule)) ?? rules[0];
  const referenceSets = Object.fromEntries((referenceRule ?? []).map(({ id, count }) => [id, count]));
  const projected = getNormalizedBuildStats(reference, referenceSets, FINAL_BUILD_SUBSTAT_TARGETS);
  const equipped = data && matchesMainOptions(data, variant) ? equippedEchoes(data) : undefined;
  if (profile.primary === 'atk' && variant.baseline.atk !== undefined) {
    if (weaponId && ((variant.source ?? variant).main1 || equipped)) final.atk = projected.atk;
    else delete final.atk;
  }
  if (variant.baseline.critDmg !== undefined) {
    if (weaponId) final.critDmg = projected.critDmg;
    else delete final.critDmg;
  }
  const nearFinal: TargetStats = {};
  for (const stat of Object.keys(variant.baseline) as TargetStatId[]) {
    if (final[stat] !== undefined) nearFinal[stat] = oneDecimal((variant.baseline[stat]! + final[stat]!) / 2);
  }
  return { wellBuilt: { ...variant.baseline }, nearFinal, final };
}

/** Reference gear includes its main-Echo effect, without equipped substats. Valid equipped main-stat choices may select
 * a permitted alternative, but equipment rolls, Chain and refinement cannot move the target. The projection stays on
 * the source variant: its weapon and main Echo, and an equipped main stat only where the source allows that stat, so
 * a meta-valid build outside the source pattern keeps the source's ATK / Crit DMG targets. */
function createTargetReference(id: CharacterId, resolved: BuildTargetVariant, data?: CharacterData): CharacterData {
  const profile = resolveBuildTarget(id, data?.constell[0]);
  const variant = resolved.source ?? resolved;
  const reference = createEmptyCharacterData(id);
  if (!profile) return reference;
  reference.weaponId = variant.weaponId ?? profile.weaponId;
  const equipped = data && matchesMainOptions(data, resolved) ? equippedEchoes(data) : undefined;
  const mains3 = variant.main3 ?? variant.main3Options?.[0];
  const positions = { 1: 0, 3: 0, 4: 0 };
  variant.costs.forEach((cost, index) => {
    const echoCost = cost as 4 | 3 | 1;
    const position = positions[echoCost]++;
    const echo = createEmptyEchoRuntime(echoCost);
    if (index === 0) echo.echoId = variant.mainEchoId ?? equipped?.[0].echoId ?? null;
    const equippedStat = equipped?.filter(item => item.cost === cost)[position].mainOption.statId;
    const sourceStats = cost === 4 ? variant.main4 : cost === 3 ? variant.allowed3 : variant.main1 ? [variant.main1] : null;
    const statId = (equippedStat && (!sourceStats || sourceStats.includes(equippedStat)) ? equippedStat : undefined) ?? (cost === 4
      ? variant.main4Exact?.[position] ?? variant.main4[0]
      : cost === 3 ? mains3?.[position] ?? variant.allowed3[0] : variant.main1 ?? 'dummy');
    echo.mainOption = { statId, statValue: FixedStats[statId].ValueMain[cost === 4 ? 0 : cost === 3 ? 1 : 2] ?? 0 };
    reference.echoData[index] = echo;
  });
  return reference;
}

export function equippedEchoes(data: CharacterData) {
  return data.echoDataIndex.slice(0, 5).map(index => data.echoData[index]);
}

/** On a resolved variant the accepted main stats are the character meta's (isValidEchoMainOption per slot). */
export function matchesMainOptions(data: CharacterData, variant: BuildTargetVariant): boolean {
  const echoes = equippedEchoes(data);
  if (echoes.length !== 5 || echoes.some(echo => !echo?.echoId || echo.mainOption.statValue <= 0)) return false;
  if (sorted(echoes.map(echo => echo.cost)) !== sorted(variant.costs)) return false;
  if (echoes[0].cost !== variant.costs[0] || (variant.mainEchoId && echoes[0].echoId !== variant.mainEchoId)) return false;
  return matchesMainStats(echoes, variant);
}

function matchesMainStats(echoes: ReturnType<typeof equippedEchoes>, variant: BuildTargetVariant): boolean {
  if (echoes.filter(echo => echo.cost === 4).some(echo => !variant.main4.includes(echo.mainOption.statId))) return false;
  if (variant.main4Exact && sorted(echoes.filter(echo => echo.cost === 4).map(echo => echo.mainOption.statId)) !== sorted(variant.main4Exact)) return false;
  if (variant.main1 && echoes.filter(echo => echo.cost === 1).some(echo => echo.mainOption.statId !== variant.main1)) return false;
  const cost3 = echoes.filter(echo => echo.cost === 3).map(echo => echo.mainOption.statId);
  return variant.main3 ? sorted(cost3) === sorted(variant.main3)
    : variant.main3Options ? variant.main3Options.some(pair => sorted(pair) === sorted(cost3))
    : cost3.every(stat => variant.allowed3.includes(stat));
}

export function getSuggestedVariant(data: CharacterData): BuildTargetVariant | undefined {
  const profile = resolveBuildTarget(data.characterId, data.constell[0]);
  const variants = profile?.variants ?? [];
  if (profile?.sourceKind === 'provisional') return variants[0];
  // Meta decides which builds are valid. Among valid variants of one layout, the source's own main-stat pattern
  // picks the matching stat baseline; a specific main-Echo exception wins over the generic build.
  const matching = variants.filter(variant => matchesMainOptions(data, variant));
  const echoes = equippedEchoes(data);
  const exact = matching.filter(variant => variant.source && matchesMainStats(echoes, variant.source));
  const pick = (list: BuildTargetVariant[]) => list.find(variant => variant.mainEchoId) ?? list[0];
  return pick(exact) ?? pick(matching) ?? variants[0];
}

export function getTargetConditions(data: CharacterData, variant: BuildTargetVariant) {
  const profile = resolveBuildTarget(data.characterId, data.constell[0]);
  if (!profile) return { weapon: false, mainOptions: false, set: false };
  const counts = countEquippedSets(data);
  return {
    weapon: !!data.weaponId && profile.weapons.includes(data.weaponId),
    mainOptions: matchesMainOptions(data, variant),
    set: getSetRules(profile, variant).some(rule => matchesSetRule(counts, rule)),
  };
}

/** Same Echoes and weapon, including main-Echo and equipped set effects, normalized to C0/R1. */
export function getBuildComparisonStats(data: CharacterData): TargetStats {
  return getNormalizedBuildStats(data, countEquippedSets(data));
}

function getNormalizedBuildStats(data: CharacterData, sets: SetCounts, extraSubstats?: { atkPct: number; critDmg: number }): TargetStats {
  const normalized: CharacterData = { ...data, constell: [0, 1] };
  const { contributions } = calcCharacterStatDetails(normalized, normalized.echoDataIndex, sets);
  const stats: TargetStats = {};
  for (const source of contributions) {
    if (source.kind === 'rounding') continue;
    stats[source.statId] = (stats[source.statId] ?? 0) + source.value;
  }
  if (extraSubstats) {
    const baseAtk = characterStat[data.characterId].baseAtk + (data.weaponId ? weaponStat[data.weaponId].atk : 0);
    stats.atk = (stats.atk ?? 0) + baseAtk * extraSubstats.atkPct / 100;
    stats.critDmg = (stats.critDmg ?? 0) + extraSubstats.critDmg;
  }
  for (const id of ['atk', 'hp', 'def'] as const) stats[id] = Math.round(stats[id] ?? 0) + (id === 'def' ? 1 : -1);
  for (const id of ['critRate', 'critDmg', 'resonanceBns'] as const) stats[id] = oneDecimal(stats[id] ?? 0);
  return stats;
}

export function evaluateBuildTargets(data: CharacterData, variant: BuildTargetVariant, stats = getBuildComparisonStats(data)) {
  const targets = getTierTargets(data.characterId, variant, data);
  const conditions = getTargetConditions(data, variant);
  const conditionsMatch = resolveBuildTarget(data.characterId, data.constell[0])?.sourceKind === 'provisional'
    || Object.values(conditions).every(Boolean);
  const registered = Object.keys(targets.wellBuilt) as TargetStatId[];
  const passed = Object.fromEntries(BUILD_TIERS.map(tier => [tier, conditionsMatch && registered.length > 0 && registered.every(id => targets[tier][id] !== undefined && (stats[id] ?? 0) + 1e-6 >= targets[tier][id]!)])) as Record<BuildTier, boolean>;
  const tier = [...BUILD_TIERS].reverse().find(tier => passed[tier]) ?? null;
  return { stats, targets, conditions, conditionsMatch, passed, tier };
}
