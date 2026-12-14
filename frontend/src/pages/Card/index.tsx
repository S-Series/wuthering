import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { imageAsset } from "@/utils/imageAsset";

import { useAppStore } from "@/stores/appStore";
import { useImgStore } from "@/stores/imgStore";
import { useOverlay } from "@/contexts/PopupContext";
import { useElevatedOverlay } from "@/contexts/useElevatedOverlay";
import { useCharacter } from "@/stores/characterDataStore";

import ImagePicker from "@/components/ImagePicker";
import StatSlot from "@/components/features/Card/Stats/StatSlot";
import CardStatGauges from "@/components/features/Card/Stats/CardStatGauges";
import BuildTargetPanel from "@/components/features/Card/Stats/BuildTargetPanel";
import EchoSlot from "@/components/features/Card/Echo/EchoSlot";
import EchoManager from "@/components/features/Card/Echo/EchoManager";
import EchoDragPerformanceNotice from "@/components/features/Card/Echo/EchoDragPerformanceNotice";
import {
  detectGpuAccelerationWarning,
  dismissEchoDragPerformanceNotice,
  markEchoDragPerformanceNoticeShown,
  shouldShowEchoDragPerformanceNotice,
} from "@/components/features/Card/Echo/echoDragPerformance";
import RenderedImageDialog from "@/components/features/Card/RenderedImageDialog";
import { openCloudSync } from "@/components/features/CloudSync/openCloudSync";
import CardDetail from "./Detail";
import CardGuideOverlay from "@/components/features/Card/Guide/CardGuideOverlay";

import { character } from "@/datas/characters"
import { type Character } from "@/datas/characters"
import type { CharacterId } from "@/datas/ids";
import { weaponDict } from "@/datas/weapon";
import { getWeaponPrimaryStat, weaponStat } from "@/datas/weaponStats";
import { harmony, type HarmonyId } from "@/datas/harmonies";
import {
  CONSTELL_BUTTON_POSITIONS,
  SCOREBOARD_URL,
  WEAPON_REFINE_OPTIONS,
  createWeaponRefineSelectStyles,
  toStatIdMap,
} from "./cardView.helpers";
import {
  getHarmonyHighlightStatIds,
  getLinkedHighlightStatIds,
  getSortedHarmonyEntries,
  supportsTripleHarmony,
} from "./cardHighlight";
import { ATTACK_TYPE_STAT_MAP, ELEMENT_STAT_MAP, FixedStats, type StatId } from "@/datas/stats";

import { getCharacterRankFor } from "@/runtime/characterRank";
import { type WeaponData } from "@/runtime/character.runtime";
import { patchConstell } from "@/runtime/characterData.helpers";

import { locale } from "@/locales/locale";

import { createPayloadData } from "@/api/render.api";
import { formatRemain, useRenderCooldown } from "@/hooks/useRenderCooldown";
import { useAuthStore } from "@/stores/authStore";
import Select from "react-select";
import { useStyleStore } from "@/stores/styleStore";
import { useRenderStore } from "@/stores/renderStore";

import "./index.css"
import "./contents.main.css"
import CardCharacterSection from "./Character";
import { CardIntro } from "@/seo/DiscoveryIntro";

function isCharacterId(value: string): value is CharacterId {
  return Object.prototype.hasOwnProperty.call(character, value);
}

export default function Card() {
  const {
    lang,
    imgVer,
    isAppStorageReady,
    cardGuideDismissed,
    cardGuideAutoOpenHandled,
    setCardGuideAutoOpenHandled,
    saveCardGuideDismissed,
  } = useAppStore();
  const {
    characterId,
    setCharacterId,
    patchCharacterData,
    characterData,
    characterBaseStat,
    characterFinalStat,
    equipmentScore,
    finalScore,
    harmonySet,
    statColors,
  } = useCharacter();
  const { baseSelectStyles } = useStyleStore();
  const { openOverlay, closeOverlay } = useOverlay();
  const { openElevatedOverlay, closeElevatedOverlay } = useElevatedOverlay();
  const { user, gameProfile } = useAuthStore();
  const { setRenderedImage } = useRenderStore();
  const renderCooldown = useRenderCooldown();

  const navigate = useNavigate();
  const localeText = locale(lang).card;

  const openCharacterWeaponManager = () => {
    openOverlay(<CardCharacterSection />, {
      title: `${localeText.cMenu} / ${localeText.wMenu}`,
      width: "min(92vw, 78rem)",
      height: "min(82vh, 52rem)",
      ratio: null,
    });
  };

  const openEchoDataManagerOverlay = () => {
    openOverlay(<EchoManager />, {
      title: localeText.oMenu,
      width: "min(92vw, 88dvh, 70rem)",
      height: "auto",
      ratio: "1 / 1",
    });
  };

  const openEchoDataManager = () => {
    if (!shouldShowEchoDragPerformanceNotice()) {
      openEchoDataManagerOverlay();
      return;
    }

    const warning = detectGpuAccelerationWarning();
    markEchoDragPerformanceNoticeShown();

    openElevatedOverlay(
      <EchoDragPerformanceNotice
        renderer={warning.renderer}
        onConfirm={(dismissed) => {
          if (dismissed) dismissEchoDragPerformanceNotice();
          closeElevatedOverlay();
          openEchoDataManagerOverlay();
        }}
      />,
      {
        title: localeText.dragNotice.title,
        width: "min(92vw, 34rem)",
        ratio: null,
        closeOnEsc: true,
        closeOnBackdrop: true,
      },
    );
  };

  const [searchParams] = useSearchParams();
  const { characterId: paramCharacterId } = useParams<{ characterId?: string }>();
  const queryCharacterId = searchParams.get("character") ?? "empty";


  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const cloudGuideOverlayOpenedRef = useRef(false);
  const [highlightedEchoSubStatIds, setHighlightedEchoSubStatIds] =
    useState<StatId[]>([]);

  const handleHoverStat = useCallback((statId: StatId | null) => {
    setHighlightedEchoSubStatIds(statId ? getLinkedHighlightStatIds(statId) : []);
  }, []);

  const handleHoverHarmony = useCallback(
    (harmonyId: HarmonyId, activeCount: number) => {
      setHighlightedEchoSubStatIds(
        getHarmonyHighlightStatIds(harmonyId, activeCount)
      );
    },
    []
  );

  const clearHighlightedStats = useCallback(() => {
    setHighlightedEchoSubStatIds([]);
  }, []);
  const sortedHarmonyEntries = useMemo(
    () => getSortedHarmonyEntries(characterId, harmonySet),
    [characterId, harmonySet]
  );
  const isTripleHarmonyLayout =
    supportsTripleHarmony(characterId) && sortedHarmonyEntries.length >= 3;

  const openCardGuide = useCallback(() => {
    setCardGuideAutoOpenHandled(true);
    setIsGuideOpen(true);

    if (!window.location.hash.startsWith("#card-guide")) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#card-guide`
      );
    }
  }, [setCardGuideAutoOpenHandled]);

  const closeGuide = () => {
    setIsGuideOpen(false);

    if (cloudGuideOverlayOpenedRef.current) {
      closeOverlay();
      cloudGuideOverlayOpenedRef.current = false;
    }

    if (window.location.hash.startsWith("#card-guide")) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`
      );
    }
  };

  //* == Character ================================================//
  const selectedCharacterData = useMemo<Character>(() => {
    return character[characterId] ?? character["rover_spectro"];
  }, [characterId])
  // All rover variants share one set of art assets.
  const assetCharacterId = characterId.includes("rover") ? "rover" : characterId;

  const STAT_IDS = useMemo(() => {
    return [
      FixedStats.hp.id,
      FixedStats.atk.id,
      FixedStats.def.id,
      FixedStats.resonanceBns.id,
      FixedStats.critRate.id,
      FixedStats.critDmg.id,
      ELEMENT_STAT_MAP[selectedCharacterData.element] || FixedStats.dummy.id,
      ATTACK_TYPE_STAT_MAP[selectedCharacterData.type] || FixedStats.dummy.id,
    ]
  }, [selectedCharacterData.element, selectedCharacterData.type])

  //* == Weapon ================================================//
  const weaponData = useMemo<WeaponData | null>(() => {
    const id = characterData.weaponId;
    if (!id) return null;
    const base = weaponDict[id];
    const stat = weaponStat[id];
    if (!base || !stat) return null;

    return { ...base, ...stat }
  }, [characterData.weaponId])
  const weaponPrimaryStat = weaponData ? getWeaponPrimaryStat(weaponData) : null;

  //* == Image ================================================//
  const namecardImage = useImgStore((s) => s.namecardImage);

  const setImageSrc = useImgStore((s) => s.setImageSrc);
  // const resetImage = useUserStore((s) => s.resetImage);

  //* == Init Datas ================================================//

  useEffect(() => {
    const fromParam =
      paramCharacterId && isCharacterId(paramCharacterId)
        ? paramCharacterId
        : undefined;

    const fromQuery =
      isCharacterId(queryCharacterId) ? queryCharacterId : undefined;

    const fromStorage = localStorage.getItem("selectedCharacterId");

    if (fromParam) {
      setCharacterId(fromParam);
      return;
    }

    if (fromQuery) {
      setCharacterId(fromQuery);
      navigate("/card", { replace: true });
      return;
    }

    if (fromStorage && isCharacterId(fromStorage)) {
      setCharacterId(fromStorage);
      return;
    }

    setCharacterId("rover_spectro");
  }, [navigate, paramCharacterId, queryCharacterId, setCharacterId])

  const BASE_STATS_MAP = useMemo(
    () => toStatIdMap(characterBaseStat, weaponData?.atk || 0),
    [characterBaseStat, weaponData?.atk]
  );
  const FINAL_STATS_MAP = useMemo(
    () => toStatIdMap(characterFinalStat),
    [characterFinalStat]
  );


  const weaponRefineSelectStyles = useMemo(
    () => createWeaponRefineSelectStyles(baseSelectStyles),
    [baseSelectStyles]
  );

  const handlePreview = async () => {
    if (!user) {
      alert("Need to login")
      return;
    }

    if (!renderCooldown.canRender || !gameProfile || !characterFinalStat) return;

    const payload = createPayloadData(
      lang, user, gameProfile, characterData, characterFinalStat, harmonySet, equipmentScore, finalScore, statColors
    );

    try {
      const blob = await renderCooldown.render(payload);
      if (!blob) return;

      setRenderedImage(blob);
      alert("Complete!")
    } catch (e) {
      console.error(e);
      alert(e instanceof Error ? e.message : "Render request failed");
    }
  };

  const openRenderedImageDialog = () => {
    if (!renderedImageUrl) return;

    openOverlay(
      <RenderedImageDialog
        imageUrl={renderedImageUrl}
        characterId={characterId}
        downloadLabel={localeText.download}
      />,
      { title: localeText.download }
    );
  };

  const handleCardGuideStepChange = useCallback(
    (step: { target: string }) => {
      if (step.target === "cloud-sync-panel") {
        if (!cloudGuideOverlayOpenedRef.current) {
          openCloudSync();
          cloudGuideOverlayOpenedRef.current = true;
        }
        return;
      }

      if (cloudGuideOverlayOpenedRef.current) {
        closeOverlay();
        cloudGuideOverlayOpenedRef.current = false;
      }
    },
    [closeOverlay],
  );

  const renderedImageUrl = useRenderStore((state) => state.renderedImageUrl);
  const hydrateRenderedImage = useRenderStore((state) => state.hydrateRenderedImage);

  useEffect(() => {
    hydrateRenderedImage();
  }, [hydrateRenderedImage]);

  useEffect(() => {
    if (
      !isAppStorageReady ||
      cardGuideDismissed ||
      cardGuideAutoOpenHandled
    ) {
      return;
    }

    const openGuideId = window.setTimeout(() => {
      openCardGuide();
    }, 0);

    return () => {
      window.clearTimeout(openGuideId);
    };
  }, [
    cardGuideAutoOpenHandled,
    cardGuideDismissed,
    isAppStorageReady,
    openCardGuide,
  ]);


  const renderHarmonyItem = (
    [harmonyId, activeCount]: [HarmonyId, number],
    className = ""
  ) => (
    <div
      className={`container ${className}`.trim()}
      key={harmonyId}
      data-info-kind="harmony" data-info-id={harmonyId}
      tabIndex={0}
      onMouseEnter={() => handleHoverHarmony(harmonyId, activeCount)}
      onMouseLeave={clearHighlightedStats}
      onFocus={() => handleHoverHarmony(harmonyId, activeCount)}
      onBlur={clearHighlightedStats}
    >
      <img src={`/ico/harmony/${harmonyId}.png`} />
      <span className={`${lang}-font`}>
        <span className="harmony-name">
          {harmony[harmonyId][lang]}
        </span>
        <em className="num-font">[{activeCount}]</em>
      </span>
    </div>
  );

  //* == return data ================================================//
  return (
    <div id="card-page-slot">
      <CardIntro lang={lang} />
      {isGuideOpen && (
        <CardGuideOverlay
          dismissed={cardGuideDismissed}
          onDismissedChange={saveCardGuideDismissed}
          onClose={closeGuide}
          onStepChange={handleCardGuideStepChange}
        />
      )}

      <section className="card-management-bar" data-card-guide="management">
        <button
          type="button"
          data-card-guide="management-character"
          onClick={openCharacterWeaponManager}
        >
          <span>{localeText.characterWeaponData}</span>
        </button>
        <button
          type="button"
          data-card-guide="management-echo"
          onClick={openEchoDataManager}
        >
          <span>{localeText.oMenu}</span>
        </button>
        <button
          type="button"
          data-card-guide="management-cloud"
          onClick={openCloudSync}
        >
          <span>{localeText.cloudSync}</span>
        </button>
      </section>

      <div className="card-section left">
        <div className="card-contents">
          <div className="card-contents-slot header">
            <div className="item-slot" data-card-guide="actions">
              <button
                type="button"
                className="card-page-button content top"
                onClick={openCardGuide}
              >
                <span>{localeText.help}</span>
              </button>
              <button
                className="card-page-button content top"
                disabled={!renderCooldown.canRender}
                onClick={handlePreview}
              >
                <span>
                  {localeText.request} {formatRemain(renderCooldown.retryAfterSec)}
                </span>
              </button>
              <button
                className="card-page-button content top"
                disabled={!renderedImageUrl}
                onClick={openRenderedImageDialog}
              >
                <span>{localeText.download}</span>
              </button>
            </div>

            <div className="item-slot">
              <button className="card-page-button content top">
                <span>{localeText.plate1}</span>
              </button>
              <button className="card-page-button content top">
                <span>{localeText.plate2}</span>
              </button>
            </div>
          </div>

          {/* == //$ Main Content */}
          <div className="card-contents-slot main" data-card-guide="preview">
            <div className="main-item-slot character" data-card-guide="card-character">
              <div className="card-character-slot">
                <div className="character-image-frame">
                  <img className="character-img"
                    src={imageAsset(`character/${assetCharacterId}/stand.png`, `?v=${imgVer}`)}
                    onClick={openCharacterWeaponManager}
                  />

                  <div
                    className="constell-overlay"
                    data-card-guide="card-constellation"
                  >
                    <img
                      className=""
                      src={`/ui/CharacterC${characterData.constell[0]}.png`}
                    />
                    {CONSTELL_BUTTON_POSITIONS.map((item, idx) => {
                      return (
                        <button
                          key={`character-constell-button${idx}`}
                          data-info-kind="chain" data-info-id={idx + 1}
                          aria-label={`C${idx + 1}`}
                          className={`constell-button ${
                            characterData.constell[0] > idx ? "active" : ""
                          }`}
                          style={{ left: `${item.x}%`, top: `${item.y}%` }}
                          onClick={() => {
                            patchCharacterData(
                              patchConstell(
                                characterData,
                                true,
                                characterData.constell[0] === idx + 1
                                  ? 0
                                  : idx + 1
                              )
                            );
                          }}
                        >
                          <img
                            className="constell-image"
                            src={imageAsset(`character/${assetCharacterId}/C${idx + 1}.png`)}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <span className="account-info region en-font">{`${gameProfile?.server ?? "Asia"} Server`}</span>
                <span className="account-info player-name en-font">{`Lv.${gameProfile?.gameLevel ?? "--"} ${user?.membershipNickname ?? user?.nickname ?? "Guest Player"}`}</span>
                <span className="account-info player-uid en-font">{`UID. ${gameProfile?.gameUid ?? "- - -  - - -  - - -"}`}</span>
                <span className={`character-name ${lang}-font`}>
                  {selectedCharacterData[lang]?.charAt(0).toUpperCase() +
                    selectedCharacterData[lang]?.slice(1)}
                </span>

                <img
                  className="character-icon element"
                  alt="element icon"
                  src={`/ico/element/${selectedCharacterData.element}.png`}
                />
                <img
                  className="character-icon stat-type"
                  alt="stat type icon"
                  src={`/ico/stats/atk.webp`}
                />
                <img
                  className="character-icon attack-type"
                  alt="attack type icon"
                  src={`/ico/stats/${selectedCharacterData.type}Bns.webp`}
                />
                <img
                  className="character-icon weapon-type"
                  alt="weapon type icon"
                  src={`/ico/weapon_type/${selectedCharacterData.weapon}.webp`}
                />
              </div>
            </div>

            <div
              className="main-item-slot weapon"
              data-info-kind="weapon" data-info-id={characterData.weaponId ?? undefined}
              data-card-guide="card-weapon"
              role="button"
              tabIndex={0}
              onClick={openCharacterWeaponManager}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;

                event.preventDefault();
                openCharacterWeaponManager();
              }}
            >
              <div className="weapon-info-img">
                <img
                  alt="weapon icon"
                  src={imageAsset(`weapon/${selectedCharacterData.weapon}/${weaponData?.imgKey}.png`, `?v=${imgVer}`)}
                  onError={(e) => {
                    e.currentTarget.dataset.fallback = "true";
                    e.currentTarget.src = "/default.webp";
                  }}
                />
              </div>

              <div
                className="weapon-constell-select en-font"
                data-info-kind="refinement" data-info-id={Math.max(1, characterData.constell[1])}
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => event.stopPropagation()}
              >
                <Select
                  aria-label={localeText.wMenu}
                  isSearchable={false}
                  styles={weaponRefineSelectStyles}
                  options={WEAPON_REFINE_OPTIONS}
                  value={WEAPON_REFINE_OPTIONS.find(
                    (item) =>
                      item.value === characterData.constell[1].toString()
                  )}
                  menuShouldScrollIntoView={false}
                  menuPortalTarget={document.body}
                  onChange={(opt) => {
                    const value = Number(opt?.value);
                    patchCharacterData(
                      patchConstell(characterData, false, value)
                    );
                  }}
                />
              </div>

              <div className="weapon-info-slot">
                <span className="weapon-name">
                  {`${weaponData?.[lang] || "- - - - - - - - - -"}`}
                </span>

                <img
                  className="weapon-stat-icon main"
                  alt="stat icon"
                  src={`/ico/stats/atk.webp`}
                />
                <span className="weapon-stat num-font main">{`${
                  weaponData?.atk || "- - -"
                }`}</span>

                <img
                  className="weapon-stat-icon sub"
                  alt="stat icon"
                  src={`/ico/stats/${weaponPrimaryStat?.statId}.webp`}
                  onError={(e) => {
                    e.currentTarget.dataset.fallback = "true";
                    e.currentTarget.src = "/default.webp";
                  }}
                />
                <span className="weapon-stat num-font sub">
                  {`${weaponPrimaryStat?.value.toFixed(1) || "- - -"}`}
                  <em>%</em>
                </span>
              </div>
            </div>

            <div className="main-item-slot stats" data-card-guide="card-stats">
              {STAT_IDS.map((item: StatId) => {
                return (
                  <StatSlot
                    key={`character-stat-slot-${item}`}
                    statId={item}
                    statValue={FINAL_STATS_MAP?.[item] ?? 0}
                    plusValue={
                      (FINAL_STATS_MAP?.[item] ?? 0) -
                      (BASE_STATS_MAP?.[item] ?? 0)
                    }
                    onHoverStat={handleHoverStat}
                    highlighted={highlightedEchoSubStatIds.includes(item)}
                  />
                );
              })}

              <div className={`harmony-slot ${isTripleHarmonyLayout ? "triple" : ""}`}>
                {isTripleHarmonyLayout ? (
                  <>
                    {renderHarmonyItem(sortedHarmonyEntries[0], "primary")}
                    <div className="harmony-sub-row">
                      {sortedHarmonyEntries
                        .slice(1, 3)
                        .map((entry) => renderHarmonyItem(entry))}
                    </div>
                  </>
                ) : (
                  sortedHarmonyEntries.map((entry) => renderHarmonyItem(entry))
                )}
              </div>

              <div className="score-slot">
                <span
                  className="en-font score-help"
                  tabIndex={0}
                  data-info-kind="score" data-info-id="cv"
                >
                  Cv. <em className="num-font">{finalScore[0].toFixed(1)}</em>pt
                </span>
                <span
                  className="en-font score-help"
                  tabIndex={0}
                  data-info-kind="score" data-info-id="tv" data-score-scope="build"
                >
                  Tv. <em className="num-font">{finalScore[1].toFixed(1)}</em>pt
                </span>
              </div>
            </div>

            <div className="main-item-slot description">
              <span className="en-font kuro">
                Unofficial Fan Project: All assets © Kuro Games{" "}
              </span>
              <span className="en-font powered">Powered by. SSeries </span>
              <span className="en-font link">
                <em>
                  <img className="link-image" src="/link.png" />
                  WuWa.dev
                </em>{" "}
                © 2025
              </span>
            </div>

            <div className="main-item-slot namecard" data-card-guide="card-namecard">
              <div className="namecard-score">
                <img
                  alt="rank icon"
                  src={`/ico/rank/${getCharacterRankFor(characterId, finalScore[1])}.png`}
                />
                <span className="en-font">
                  Tv. <em className="num-font">{finalScore[1].toFixed(1)}</em>pt
                </span>
              </div>

              <div className="namecard-image">
                <ImagePicker
                  src={namecardImage.src}
                  defaultSrc={imageAsset(`character/${assetCharacterId}/art.png`)}
                  onChangeSrc={(src) => setImageSrc("namecardImage", src)}
                />
              </div>
            </div>

            <div
              className="main-item-slot echos"
              data-card-guide="card-echos"
              role="button"
              tabIndex={0}
              aria-label={localeText.oMenu}
              onClick={openEchoDataManager}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;

                event.preventDefault();
                openEchoDataManager();
              }}
            >
              {[0, 1, 2, 3, 4].map((idx) => {
                return (
                  <EchoSlot
                    key={`echos-slot-${idx}`}
                    index={characterData.echoDataIndex[idx]}
                    highlightedStatIds={highlightedEchoSubStatIds}
                  />
                );
              })}
            </div>
          </div>
          {/* == //$ Main Content End */}

          <div className="card-contents-slot footer">
            <div className="item-slot">
              <button className="card-page-button content bottom"
                disabled={true}>
                <span>{localeText.imageManage}</span>
              </button>
            </div>

            <div className="item-slot">
              <button
                className="card-page-button content bottom"
                data-card-guide="scoreboard"
                onClick={() => window.open(SCOREBOARD_URL, "_blank")}
              >
                <span>{localeText.scoreboard}</span>
              </button>
            </div>
          </div>
        </div>

        <CardStatGauges />
        <BuildTargetPanel key={characterData.characterId} data={characterData} />

        <div className="card-detail-guide-target" data-card-guide="detail">
          <CardDetail cData={characterData}/>
        </div>
      </div>
    </div>
  );
}
