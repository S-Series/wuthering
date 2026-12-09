import { Fragment, type ReactNode } from "react";
import { imageAsset } from "@/utils/imageAsset";
import { getSubStatOptions } from "@/components/features/Card/Echo/echoOptions.helpers";

import { characterGuideData } from "@/datas/characters.guide";
import { getRecommendedParties } from "@/datas/characters.parties";
import { getCharacterMeta } from "@/datas/characters.meta";
import { character } from "@/datas/characters";
import { echoDict, type EchoData } from "@/datas/echos";
import { harmony } from "@/datas/harmonies";
import { FixedStats, type StatId } from "@/datas/stats";
import { weaponDict } from "@/datas/weapon";
import { locale } from "@/locales/locale";
import { buildTargetText } from "@/locales/buildTargets";
import { useAppStore, type LangType } from "@/stores/appStore";
import type { CharacterData } from "@/types/character.type";
import "./Detail.css";
type Props = {
  cData: CharacterData;
};

function getEchoData(echoId: string): Omit<EchoData, "id"> | null {
  for (const echoes of Object.values<Record<string, Omit<EchoData, "id">>>(echoDict)) {
    if (echoId in echoes) return echoes[echoId];
  }

  return null;
}

function getStatLabel(statId: StatId, lang: LangType) {
  const label = FixedStats[statId][lang];
  if (lang !== "en") return label;

  return label
    .replace(/\bDamage\b/gi, "DMG")
    .replace(/\bBonus\b/gi, "%")
    .replace(/\s+%/g, "%");
}

function StatSlot({
  statId,
  lang,
  suffix,
}: {
  statId: StatId;
  lang: LangType;
  suffix?: ReactNode;
}) {
  return (
    <div className="stat-slot" data-info-kind="stat" data-info-id={statId} tabIndex={0}>
      <img src={`/ico/stats/${statId}.webp`} />
      <span className={`${lang}-font`}>
        {getStatLabel(statId, lang)}
        {suffix}
      </span>
    </div>
  );
}

export default function CardDetail({ cData }: Props) {
  const { lang, imgVer } = useAppStore();

  const BASE_URL = import.meta.env.VITE_IMAGE_BASE;
  const localeText = locale(lang).cardDetail;
  const partyNames = locale(lang).parties;

  const characterData = character[cData.characterId];
  const guide = characterGuideData[cData.characterId];
  const recommendedParties = getRecommendedParties(cData.characterId);
  const meta = getCharacterMeta(cData.characterId, cData.constell[0]);
  const mainEcho = getEchoData(guide.guideMainEcho);
  const cost1MainStat = `${meta.statType}Pct` as StatId;
  const subStats = getSubStatOptions(lang, cData.characterId);
  const effectiveSubStats = subStats.filter(option => option.relevanceTier === "valid");
  const secondarySubStats = subStats.filter(option => option.relevanceTier === "partial");
  const characterImageId = cData.characterId.includes("rover")
    ? "rover"
    : cData.characterId;

  return (
    <div className="card-detail-body">
      <div className="title-area">
        <img
          src={imageAsset(`character/${characterImageId}/ico.webp`, `?v=${imgVer}`)}
        />
        <span className={`${lang}-font`}>
          {characterData[lang]} {buildTargetText[lang].guide}
        </span>
      </div>

      <div className="content-area">
        <div className="inner-slot detail-area">
          <span className={`${lang}-font`} data-entry-group="recommended-party">{localeText.sections.party}</span>

          <div className="party-slot" data-entry-group="recommended-party">
            <img
              src={imageAsset(`character/${characterImageId}/stand.png`, `?v=${imgVer}`)}
            />

            <div className={`party-detail-slot ${lang}-font`}>
              {recommendedParties.map((party, index) => (
                <div
                  className={`party-detail-item ${
                    index < recommendedParties.length - 1 ? "has-divider" : ""
                  }`}
                  key={`${cData.characterId}-party-${index}`}
                >
                  <span>{partyNames[party.nameKey]}</span>
                  <div className="character-icon-slot">
                    {party.characters.map((partyCharacterId) => (
                      <div
                        className="party-character-image-slot"
                        data-info-kind="character" data-info-id={partyCharacterId} tabIndex={0}
                        key={partyCharacterId}
                      >
                        <img
                          src={imageAsset(`character/${
                            partyCharacterId.includes("rover")
                              ? "rover"
                              : partyCharacterId
                          }/ico.webp`, `?v=${imgVer}`)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {Array.from({
                length: Math.max(0, 3 - recommendedParties.length),
              }).map((_, index) => (
                <div
                  aria-hidden="true"
                  className="party-detail-spacer"
                  key={`${cData.characterId}-party-spacer-${index}`}
                />
              ))}
            </div>
          </div>

          <span className={`inner-title ${lang}-font`} data-entry-group="skill-priority">
            {localeText.sections.skill}
          </span>

          <div className="skill-slot" data-entry-group="skill-priority">
            {guide.guideSkillOrder.map((skill) => (
              <div className="container" key={skill} data-info-kind="skill" data-info-id={skill} tabIndex={0}>
                <img
                  src={`/ico/stats/${
                    skill === "basic" ||
                    skill === "skill" ||
                    skill === "liberation"
                      ? `${skill}Bns`
                      : skill
                  }.webp`}
                />
                <span>{localeText.skills[skill]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="inner-slot weapon-area">
          <span className={`${lang}-font`}>{localeText.sections.weapon}</span>

          <div className="weapon-image-slot">
            {guide.guideWeapons.map((weaponId, index) => {
              const weaponData = weaponDict[weaponId];

              return (
                <img
                  key={weaponId}
                  data-info-kind="weapon" data-info-id={weaponId} tabIndex={0}
                  className={index === 0 ? "main" : "sub"}
                  src={imageAsset(`weapon/${characterData.weapon}/${weaponData.imgKey}.png`, `?v=${imgVer}`)}
                  title={String(weaponData[lang])}
                />
              );
            })}
          </div>
        </div>

        <div className="inner-slot echo-area">
          <span className={`${lang}-font`}>{localeText.sections.echo}</span>

          <div className="echo-recommend-slot" data-info-kind="echo" data-info-id={guide.guideMainEcho} tabIndex={0}>
            <div className="detail-echo-image-slot">
              <img
                className="echo"
                src={`${BASE_URL}/ico/echos/${guide.guideMainEcho}.webp?v=${imgVer}`}
              />
            </div>
            <div className="echo-data-field">
              <span className={`${lang}-font`}>
                {mainEcho?.[lang] ?? guide.guideMainEcho}
              </span>
              <div className="divider" />
              {meta.harmonySets.map((harmonyId, index) => (
                <Fragment key={harmonyId}>
                  <div
                    className={`harmony-slot ${index === 0 ? "main" : "sub"}`}
                    data-info-kind="harmony" data-info-id={harmonyId} tabIndex={0}
                  >
                    <img src={`/ico/harmony/${harmonyId}.png`} />
                    <span className={`${lang}-font`}>
                      {harmony[harmonyId][lang]}
                    </span>
                  </div>
                  {index === 0 && meta.harmonySets.length > 1 && (
                    <div className="divider" />
                  )}
                </Fragment>
              ))}
            </div>
          </div>
        </div>

        <div className="inner-slot option-area">
          <span className={`${lang}-font`}>{localeText.sections.main}</span>

          <div className="stat-list-slot">
            <span className={`${lang}-font`}>Cost 4</span>
            <div className="divider" />
            {meta.cost4MainStats.map((statId) => (
              <StatSlot key={statId} statId={statId} lang={lang} />
            ))}

            <div className="split" />
            <span className={`${lang}-font`}>Cost 3</span>
            <div className="divider" />
            {meta.cost3MainStats.map((statId) => (
              <StatSlot key={statId} statId={statId} lang={lang} />
            ))}

            <div className="split" />
            <span className={`${lang}-font`}>Cost 1</span>
            <div className="divider" />
            <StatSlot statId={cost1MainStat} lang={lang} />
          </div>
        </div>

        <div className="inner-slot option-area">
          <span className={`${lang}-font`}>{localeText.sections.sub}</span>

          <div className="stat-list-slot">
            <span className={`${lang}-font`}>
              {localeText.subStats.priority}
            </span>
            <div className="divider" />
            {effectiveSubStats.map(({ value }) => (
              <StatSlot key={value} statId={value} lang={lang} />
            ))}

            <div className="split" />
            <span className={`${lang}-font`}>
              {localeText.subStats.secondary}
            </span>
            <div className="divider" />
            {secondarySubStats.map(({ value }) => (
              <StatSlot key={value} statId={value} lang={lang} />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
