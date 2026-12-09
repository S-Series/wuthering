import { useState } from 'react';
import { character } from '@/datas/characters';
import { FixedStats, type StatId } from '@/datas/stats';
import { harmony } from '@/datas/harmonies';
import { weaponDict } from '@/datas/weapon';
import type { TargetStatId } from '@/datas/buildTargets/types';
import { buildTargetText } from '@/locales/buildTargets';
import { ARCA_SOURCE_URL } from '@/datas/buildTargets/arca';
import { BUILD_TARGET_CHECKED_AT, BUILD_TARGET_SOURCE_UPDATED_AT, BUILD_TIERS, FINAL_BUILD_SUBSTAT_TARGETS, evaluateBuildTargets, getSuggestedVariant, resolveBuildTarget } from '@/runtime/buildTargets';
import { useAppStore } from '@/stores/appStore';
import type { CharacterData } from '@/types/character.type';
import './BuildTargetPanel.css';

export default function BuildTargetPanel({ data }: { data: CharacterData }) {
  const { lang } = useAppStore();
  const [choice, setChoice] = useState('auto');
  const text = buildTargetText[lang];
  const profile = resolveBuildTarget(data.characterId, data.constell[0]);
  if (!profile || profile.variants.length === 0) return (
    <section className={`build-target-panel ${lang}-font`} aria-label={text.title}>
      <div className="build-target-panel__heading">
        <h2>{character[data.characterId][lang]} <span>{text.title}</span></h2>
        <strong className="build-target-panel__result mismatch">{text.unregistered}</strong>
      </div>
      <p>{text.unregisteredHelp}</p>
      <div className="build-target-panel__footnote"><a href={ARCA_SOURCE_URL} target="_blank" rel="noreferrer">{text.source} ↗</a><span>{text.manualUpdate}</span></div>
    </section>
  );
  const suggested = getSuggestedVariant(data);
  const variant = profile.variants.find(item => item.id === choice) ?? suggested;
  if (!variant || !suggested) return null;
  const assessment = evaluateBuildTargets(data, variant);
  const provisional = profile.sourceKind === 'provisional';
  const tiers = provisional ? BUILD_TIERS.filter(tier => tier === 'wellBuilt') : BUILD_TIERS;
  const tierLabel = (tier: typeof BUILD_TIERS[number]) => provisional ? text.provisionalTarget : text[tier];
  // Any guide weapon satisfies the condition: show the equipped one when it qualifies, else the first recommendation.
  const weaponId = data.weaponId && profile.weapons.includes(data.weaponId) ? data.weaponId : profile.weapons[0];
  const rows: TargetStatId[] = provisional
    ? [profile.primary, 'resonanceBns'] : [profile.primary, 'resonanceBns', 'critRate', 'critDmg'];
  const statName = (id: StatId) => FixedStats[id][lang];
  const format = (id: TargetStatId, value: number) => `${Number(value.toFixed(1)).toLocaleString()}${['critRate','critDmg','resonanceBns'].includes(id) ? '%' : ''}`;
  const statList = (ids: StatId[]) => ids.map(statName).join(' / ');
  const variantName = (label: string) => ({ 권장:text.recommended, 오류:text.fallacy, 공효:text.energy }[label] ?? label);
  // Meta set rules: alternative full sets, or one core set (first entry) plus 2-piece partners for the remaining slots.
  const setRules = variant.setRules ?? profile.setRules ?? [];
  const setName = (item: { id: keyof typeof harmony; count: number }) => `${harmony[item.id][lang]} ×${item.count}`;
  const partners = [...new Set(setRules.flatMap(rule => rule.slice(1).map(item => harmony[item.id][lang])))];
  const setLabel = partners.length === 0 ? setRules.map(rule => setName(rule[0])).join(' / ')
    : `${setName(setRules[0][0])} + (${partners.join(' / ')}) ×${setRules[0].slice(1).map(item => item.count).join('+')}`;

  return (
    <section className={`build-target-panel ${lang}-font`} aria-label={text.title}>
      <div className="build-target-panel__heading">
        <h2>{character[data.characterId][lang]} <span>{text.title}</span></h2>
        <strong className={`build-target-panel__result ${assessment.conditionsMatch ? assessment.tier ?? 'below' : 'mismatch'}`}>
          {assessment.conditionsMatch ? assessment.tier ? `${tierLabel(assessment.tier)} · ${text.reached}` : provisional ? `${text.provisionalTarget} · ${text.missing}` : text.below : text.checkConditions}
        </strong>
        {profile.variants.length > 1 && <label className="build-target-panel__variant">
          <span>{text.conditions}</span>
          <select aria-label={text.conditions} value={choice} onChange={event => setChoice(event.target.value)}>
            <option value="auto">{text.auto} · {variantName(suggested.label)}</option>
            {profile.variants.map(item => <option value={item.id} key={item.id}>{item.costs.join('')} · {variantName(item.label)}</option>)}
          </select>
        </label>}
      </div>

      {!provisional && <div className="build-target-panel__conditions">
        <div className={assessment.conditions.weapon ? 'matched' : 'different'}>
          <span>{text.weapon}</span>
          <b data-info-kind="weapon" data-info-id={weaponId ?? undefined} tabIndex={0}>{weaponId ? `${weaponDict[weaponId][lang]} · R1` : `${profile.sourceWeapon.split(',')[0]} · ${text.unregistered}`}</b>
          <em>{assessment.conditions.weapon ? text.match : text.mismatch}</em>
        </div>
        <div className={assessment.conditions.mainOptions ? 'matched' : 'different'}>
          <span>{text.main}</span>
          <b>{variant.costs.join('')} · {variant.costs.includes(4) && <>{text.cost4} {statList(variant.main4)} · </>}{variant.costs.includes(3) && <>{text.exact3} {statList(variant.allowed3) || '—'} · </>}{text.cost1} {variant.main1 ? statName(variant.main1) : text.unregistered}</b>
          <em>{assessment.conditions.mainOptions ? text.match : text.mismatch}</em>
        </div>
        <div className={assessment.conditions.set ? 'matched' : 'different'}>
          <span>{text.set}</span><b>{setLabel || profile.setText}</b><em>{assessment.conditions.set ? text.match : text.mismatch}</em>
        </div>
      </div>}

      <div className="build-target-panel__table-wrap">
        <table aria-label={`${character[data.characterId][lang]} ${text.title}`}>
          <thead><tr>
            <th scope="col">{text.stat}</th>
            <th scope="col" data-tooltip={text.normalizing} data-tooltip-description={text.normalizeHelp} tabIndex={0}>{text.current}<small>{text.normalizing}</small></th>
            {tiers.map(tier => {
              const registered = rows.filter(id => assessment.targets[tier][id] !== undefined);
              return <th scope="col" key={tier} className={assessment.passed[tier] ? 'reached' : ''}>{tierLabel(tier)}<small>{assessment.conditionsMatch ? `${registered.filter(id => (assessment.stats[id] ?? 0) >= assessment.targets[tier][id]!).length}/${registered.length}` : '—'}</small></th>;
            })}
          </tr></thead>
          <tbody>{rows.map(id => <tr key={id}>
            <th scope="row" data-info-kind="stat" data-info-id={id} tabIndex={0}><img src={`/ico/stats/${id}.webp`} alt="" />{statName(id)}</th>
            <td className="current num-font">{format(id, assessment.stats[id] ?? 0)}</td>
            {tiers.map(tier => {
              const target = assessment.targets[tier][id];
              if (target === undefined) return <td key={tier} className="unregistered" aria-label={`${statName(id)} · ${text[tier]} · ${text.unregistered}`}>{text.unregistered}</td>;
              const reached = (assessment.stats[id] ?? 0) + 1e-6 >= target;
              const gain = target - assessment.targets.wellBuilt[id]!;
              const substat = id === 'atk' && profile.primary === 'atk' ? 'atkPct' : id === 'critDmg' ? 'critDmg' : null;
              const basis = tier === 'wellBuilt' ? (provisional ? text.provisionalSource : id === 'resonanceBns' ? text.siteEnergy : text.sourceTarget)
                : tier === 'nearFinal' ? `${text.midpoint}: (${format(id, assessment.targets.wellBuilt[id]!)} + ${format(id, assessment.targets.final[id]!)}) ÷ 2`
                : substat ? `${text.substatTotal}: ${statName(substat)} ${FINAL_BUILD_SUBSTAT_TARGETS[substat]}%. ${text.substatProjection}`
                : `${text.gain} ${gain >= 0 ? '+' : ''}${format(id, gain)}`;
              return <td key={tier} className={`${reached ? 'reached' : 'pending'} num-font`} tabIndex={0}
                data-tooltip={`${statName(id)} · ${tierLabel(tier)}`}
                data-tooltip-description={`${format(id, target)} · ${basis} · ${reached ? text.reached : `${text.missing} ${format(id, target - (assessment.stats[id] ?? 0))}`}`}>
                {format(id, target)}<span aria-hidden="true">{reached ? '✓' : '·'}</span>
              </td>;
            })}
          </tr>)}</tbody>
        </table>
      </div>

      <div className="build-target-panel__footnote">
        <span data-tooltip={text.normalizing} data-tooltip-description={text.normalizeHelp} tabIndex={0}>{text.normalizing} ⓘ</span>
        {provisional ? <span>{text.provisionalSource}</span> : <>
          <a href={profile.sourceUrl} target="_blank" rel="noreferrer">{text.source} ↗</a>
          <span data-tooltip={text.policy} data-tooltip-description={text.policyHelp} tabIndex={0}>{text.policy} ⓘ</span>
        </>}
      </div>
      <details className="build-target-panel__details">
        <summary>{text.details}</summary>
        <p>{text.normalizeHelp}</p>
        {provisional ? <p>{text.provisionalHelp}</p> : <>
        <p>{text.policyHelp}</p><p>{text.referenceHelp}</p>
        <p>{text.unregisteredHelp}</p><p>{text.manualUpdate}</p>
        <p>{text.sourceTarget}: {profile.sourcePrimary || text.unregistered} · {text.sourceEnergy}: {profile.sourceEnergy || text.unregistered}</p>
        <p>{text.weapon}: {profile.sourceWeapon}</p><p>{text.set}: {profile.setText}</p>
        <p>{text.noCrit}</p>
        {profile.notes && <p><b>{text.originalNotes}: </b>{profile.notes}</p>}
        <p>{text.sourceUpdated}: {BUILD_TARGET_SOURCE_UPDATED_AT}</p>
        <p>{text.checked}: {BUILD_TARGET_CHECKED_AT} · <a href="/licenses/arca-yeejalky.txt" target="_blank" rel="noreferrer">{text.license} (CC BY-SA 4.0)</a></p>
        </>}
      </details>
    </section>
  );
}
