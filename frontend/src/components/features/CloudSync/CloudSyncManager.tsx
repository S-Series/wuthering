import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import {
  downloadCharacterCloudData,
  uploadCharacterCloudData,
  uploadSelectedCharacterCloudData,
} from "@/api/characterCloudSync.api";
import {
  mergeSelectedCharacters,
  normalizeSelectedCharacterIds,
  pickSelectedCharacters,
  toggleSelectedCharacterId,
  type CloudSyncScope,
} from "@/stores/cloudSyncSelection";
import { useElevatedOverlay } from "@/contexts/useElevatedOverlay";
import { useOverlay } from "@/contexts/PopupContext";
import { character, characterIds } from "@/datas/characters";
import type { CharacterId } from "@/datas/ids";
import { weaponDict } from "@/datas/weapon";
import { locale } from "@/locales/locale";
import { calcAllEchoScore, calcFinalScore, calcFinalStat } from "@/runtime/characterData.helpers";
import { createDefaultCharacterData, withDefaultCharacterWeapon } from "@/runtime/characterDefaults";
import {
  CHARACTER_SUMMARY_UPDATED_EVENT,
  saveCharacterScore,
  saveCharacterScores,
} from "@/summaryData/storage";
import { useAppStore, type LangType } from "@/stores/appStore";
import { useAuthStore } from "@/stores/authStore";
import { readCharacterDataSnapshot } from "@/stores/characterDataStorage";
import { useCharacter } from "@/stores/characterDataStore";
import type { CharacterData } from "@/types/character.type";

import "./CloudSyncManager.css";
import { OPEN_CLOUD_SYNC_EVENT } from "./openCloudSync";
import { calcHarmonySet } from "@/runtime/harmonySet";

type CardLocaleText = ReturnType<typeof locale>["card"];

function cloudSyncFailureText(
  failure: { reason: "login-required" | "membership-required" | "request-failed" },
  text: CardLocaleText,
) {
  if (failure.reason === "login-required") return text.cloudSyncLoginRequired;
  if (failure.reason === "membership-required") return text.cloudSyncMembershipRequired;
  return text.cloudSyncRequestFailed;
}

type CloudSyncDataSummary = {
  characterName: string;
  weapon: string;
  echo: string;
  score: string;
  updatedAt?: string;
};

type CloudSyncAction = "upload" | "download";
type CloudSyncConfirmOptions = {
  scope: CloudSyncScope;
  selectedCharacterIds: CharacterId[];
};

const CLOUD_SYNC_DATE_LOCALE: Record<LangType, string> = {
  kr: "ko-KR",
  en: "en-US",
  jp: "ja-JP",
  zh: "zh-CN",
};

const ALL_CHARACTERS_LABEL: Record<LangType, string> = {
  kr: "전체 캐릭터",
  en: "All Characters",
  jp: "全キャラクター",
  zh: "全部角色",
};

function formatCloudSyncDate(updatedAt: string, lang: LangType) {
  const date = new Date(updatedAt);

  if (Number.isNaN(date.getTime())) return updatedAt;

  return new Intl.DateTimeFormat(CLOUD_SYNC_DATE_LOCALE[lang], {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function countConfiguredEcho(data: CharacterData) {
  return data.echoData.filter((echo) => {
    if (echo.echoId || echo.setId) return true;
    if (echo.mainOption.statId !== "dummy" || echo.mainOption.statValue > 0) {
      return true;
    }

    return echo.subOptions.some(
      (option) => option.statId !== "dummy" || option.statValue > 0
    );
  }).length;
}

function getCharacterDataScore(data: CharacterData) {
  const prepared = withDefaultCharacterWeapon(data);
  const dataHarmonySet = calcHarmonySet(prepared);
  const finalStat = calcFinalStat(prepared, prepared.echoDataIndex, dataHarmonySet);
  const scoreList = calcAllEchoScore(prepared);
  return calcFinalScore(prepared, finalStat, prepared.weaponId ?? null, scoreList)[1];
}

function notifyCharacterSummaryUpdated() {
  window.dispatchEvent(new Event(CHARACTER_SUMMARY_UPDATED_EVENT));
}

function refreshSummaryScoresFromSnapshot(data: Partial<Record<CharacterId, CharacterData>>) {
  saveCharacterScores(
    Object.fromEntries(
      characterIds.map((id) => {
        const item = data[id] ?? createDefaultCharacterData(id);

        try {
          return [id, getCharacterDataScore(item)];
        } catch {
          return [id, 0];
        }
      })
    )
  );
  notifyCharacterSummaryUpdated();
}

function refreshSummaryScoreFromCharacter(id: CharacterId, data: CharacterData) {
  try {
    saveCharacterScore(id, getCharacterDataScore(data));
  } catch {
    saveCharacterScore(id, 0);
  }

  notifyCharacterSummaryUpdated();
}

function refreshSummaryScoresFromCharacters(data: Partial<Record<CharacterId, CharacterData>>) {
  for (const id of characterIds) {
    const item = data[id];
    if (!item) continue;

    try {
      saveCharacterScore(id, getCharacterDataScore(item));
    } catch {
      saveCharacterScore(id, 0);
    }
  }

  notifyCharacterSummaryUpdated();
}

function createDataNoneSummary(
  characterName: string,
  localeText: CardLocaleText,
  updatedAt?: string
): CloudSyncDataSummary {
  return {
    characterName,
    weapon: localeText.cloudSyncDataNone,
    echo: localeText.cloudSyncDataNone,
    score: localeText.cloudSyncDataNone,
    updatedAt,
  };
}

function createFailedSummary(localeText: CardLocaleText): CloudSyncDataSummary {
  return {
    characterName: localeText.cloudSyncDateLoadFailed,
    weapon: localeText.cloudSyncDateLoadFailed,
    echo: localeText.cloudSyncDateLoadFailed,
    score: localeText.cloudSyncDateLoadFailed,
    updatedAt: localeText.cloudSyncDateLoadFailed,
  };
}

function createLoadingSummary(localeText: CardLocaleText): CloudSyncDataSummary {
  return {
    characterName: localeText.cloudSyncDateLoading,
    weapon: localeText.cloudSyncDateLoading,
    echo: localeText.cloudSyncDateLoading,
    score: localeText.cloudSyncDateLoading,
    updatedAt: localeText.cloudSyncDateLoading,
  };
}

function createSummaryFromCharacterData({
  data,
  characterName,
  lang,
  localeText,
  updatedAt,
}: {
  data: CharacterData;
  characterName: string;
  lang: LangType;
  localeText: CardLocaleText;
  updatedAt?: string;
}): CloudSyncDataSummary {
  const prepared = withDefaultCharacterWeapon(data);
  const weaponName = prepared.weaponId
    ? weaponDict[prepared.weaponId]?.[lang] ?? localeText.cloudSyncNoWeapon
    : localeText.cloudSyncNoWeapon;

  const score = (() => {
    try {
      return `${getCharacterDataScore(data).toFixed(1)}pt`;
    } catch {
      return localeText.cloudSyncDataNone;
    }
  })();

  return {
    characterName,
    weapon: weaponName,
    echo: `${countConfiguredEcho(data)}/10`,
    score,
    updatedAt,
  };
}

function createSummaryFromSnapshot({
  data,
  lang,
  localeText,
  updatedAt,
}: {
  data: Partial<Record<CharacterId, CharacterData>>;
  lang: LangType;
  localeText: CardLocaleText;
  updatedAt?: string;
}): CloudSyncDataSummary {
  const configuredCharacters = characterIds.filter((id) => {
    const item = data[id];
    if (!item) return false;
    if (item.weaponId) return true;
    return countConfiguredEcho(item) > 0;
  });

  return {
    characterName: ALL_CHARACTERS_LABEL[lang],
    weapon: `${configuredCharacters.length}/${characterIds.length}`,
    echo: `${configuredCharacters.reduce((sum, id) => sum + countConfiguredEcho(data[id]!), 0)}`,
    score: localeText.cloudSyncDataNone,
    updatedAt,
  };
}

function CloudSyncDataCard({
  title,
  summary,
  localeText,
}: {
  title: string;
  summary: CloudSyncDataSummary;
  localeText: CardLocaleText;
}) {
  return (
    <section className="cloud-sync-data-card">
      <span>{title}</span>
      <b>{summary.characterName}</b>
      <div className="cloud-sync-data-rows">
        <p>
          <span>{localeText.cloudSyncWeapon}</span>
          <strong>{summary.weapon}</strong>
        </p>
        <p>
          <span>{localeText.cloudSyncEchoCount}</span>
          <strong>{summary.echo}</strong>
        </p>
        <p>
          <span>{localeText.cloudSyncScore}</span>
          <strong>{summary.score}</strong>
        </p>
        {summary.updatedAt ? (
          <p>
            <span>{localeText.cloudSyncUpdatedAt}</span>
            <strong>{summary.updatedAt}</strong>
          </p>
        ) : null}
      </div>
    </section>
  );
}

function CloudSyncConfirmDialog({
  message,
  lang,
  localeText,
  action,
  currentCharacterId,
  refreshCloudCharacterData,
  onConfirm,
  onCancel,
  onComplete,
  onRunningChange,
}: {
  message: string;
  lang: LangType;
  localeText: CardLocaleText;
  action: CloudSyncAction;
  currentCharacterId?: CharacterId;
  refreshCloudCharacterData: (options?: {
    force?: boolean;
    characterId?: CharacterId;
  }) => Promise<void>;
  onConfirm: (options?: CloudSyncConfirmOptions) => Promise<void>;
  onCancel: () => void;
  onComplete: () => void;
  onRunningChange: (isRunning: boolean) => void;
}) {
  const cloudCache = useAuthStore((state) => state.cloudCharacterData);
  const isUpload = action === "upload";
  const [isRunning, setIsRunning] = useState(false);
  const [scope, setScope] = useState<CloudSyncScope>(
    currentCharacterId ? "current" : "all"
  );
  const [pickedIds, setPickedIds] = useState<CharacterId[]>(
    currentCharacterId ? [currentCharacterId] : []
  );
  // Upload candidates come from this device; they do not change while the dialog is open.
  const [localSnapshot] = useState(() => readCharacterDataSnapshot());
  const fullCloudRequestedRef = useRef(false);

  const needsFullCloudData = !isUpload && scope === "selected";
  const isCloudListReady = cloudCache.status === "success" && cloudCache.loadedAll;
  const isCloudListFailed = cloudCache.status === "error";

  useEffect(() => {
    if (!needsFullCloudData || isCloudListReady) return;
    if (cloudCache.status === "loading" || fullCloudRequestedRef.current) return;

    // The picker lists every cloud character, so a per-character cache is not enough.
    fullCloudRequestedRef.current = true;
    void refreshCloudCharacterData();
  }, [cloudCache.status, isCloudListReady, needsFullCloudData, refreshCloudCharacterData]);

  const candidates = useMemo(() => {
    const source = isUpload ? localSnapshot : isCloudListReady ? cloudCache.data : {};
    const items = characterIds.flatMap((id) => {
      const data = source[id];
      if (!data && !isUpload) return [];

      const echoCount = data ? countConfiguredEcho(data) : 0;

      return [{
        id,
        name: character[id]?.[lang] ?? character[id]?.kr ?? id,
        echoCount,
        isConfigured: echoCount > 0,
      }];
    });

    // Characters that actually hold a build are listed first.
    return [
      ...items.filter((item) => item.isConfigured),
      ...items.filter((item) => !item.isConfigured),
    ];
  }, [cloudCache.data, isCloudListReady, isUpload, lang, localSnapshot]);

  const candidateIds = candidates.map((item) => item.id);
  const selectedIds = normalizeSelectedCharacterIds(pickedIds, candidateIds);
  const isSelectedScope = scope === "selected";
  const isListLoading = needsFullCloudData && !isCloudListReady && !isCloudListFailed;
  const canExecute = !isSelectedScope || selectedIds.length > 0;

  const scopeOptions: { value: CloudSyncScope; label: string }[] = [
    ...(currentCharacterId
      ? [{ value: "current" as const, label: localeText.cloudSyncScopeCurrent }]
      : []),
    { value: "selected", label: localeText.cloudSyncScopeSelected },
    {
      value: "all",
      label: isUpload
        ? localeText.cloudSyncUploadAllCharacters
        : localeText.cloudSyncDownloadAllCharacters,
    },
  ];

  const execute = async () => {
    setIsRunning(true);
    onRunningChange(true);

    try {
      await onConfirm({
        scope,
        selectedCharacterIds: isSelectedScope ? selectedIds : [],
      });
    } finally {
      onRunningChange(false);
      setIsRunning(false);
    }

    onCancel();
    onComplete();
  };

  return (
    <div className="cloud-sync-confirm">
      <p>{message}</p>
      <div className="cloud-sync-confirm__scopes" role="radiogroup">
        {scopeOptions.map((option) => (
          <label key={option.value} className="cloud-sync-confirm__option">
            <input
              type="radio"
              name={`cloud-sync-scope-${action}`}
              checked={scope === option.value}
              disabled={isRunning}
              onChange={() => setScope(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {isSelectedScope ? (
        <div className="cloud-sync-confirm__picker">
          <div className="cloud-sync-confirm__picker-head">
            <span>
              {localeText.cloudSyncSelectedCount} {selectedIds.length}/{candidates.length}
            </span>
            <button
              type="button"
              disabled={isRunning || candidates.length === 0}
              onClick={() => setPickedIds(candidateIds)}
            >
              {localeText.cloudSyncSelectAll}
            </button>
            <button
              type="button"
              disabled={isRunning || selectedIds.length === 0}
              onClick={() => setPickedIds([])}
            >
              {localeText.cloudSyncClearSelection}
            </button>
          </div>
          {candidates.length > 0 ? (
            <ul className="cloud-sync-confirm__picker-list">
              {candidates.map((item) => (
                <li key={item.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      disabled={isRunning}
                      onChange={() =>
                        setPickedIds(toggleSelectedCharacterId(selectedIds, item.id))
                      }
                    />
                    <span>{item.name}</span>
                    <small>
                      {localeText.cloudSyncEchoCount} {item.echoCount}/10
                    </small>
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cloud-sync-confirm__picker-empty">
              {isListLoading
                ? localeText.cloudSyncDateLoading
                : isCloudListFailed && needsFullCloudData
                  ? localeText.cloudSyncDateLoadFailed
                  : localeText.cloudSyncNoSelectableCharacters}
            </p>
          )}
        </div>
      ) : null}
      <strong>{localeText.cloudSyncIrreversibleWarning}</strong>
      <div className="cloud-sync-confirm__actions">
        <button
          type="button"
          className="cancel"
          disabled={isRunning}
          onClick={onCancel}
        >
          {localeText.cloudSyncCancel}
        </button>
        <button
          type="button"
          className="confirm"
          disabled={isRunning || !canExecute}
          onClick={execute}
        >
          {isRunning
            ? localeText.cloudSyncExecuting
            : localeText.cloudSyncExecute}
        </button>
      </div>
    </div>
  );
}

function CloudSyncPanel({
  lang,
  localeText,
  selectedCharacterId,
  characterName,
  currentData,
  refreshCloudCharacterData,
  onUpload,
  onDownload,
}: {
  lang: LangType;
  localeText: CardLocaleText;
  selectedCharacterId?: CharacterId;
  characterName: string;
  currentData: CloudSyncDataSummary;
  refreshCloudCharacterData: (options?: {
    force?: boolean;
    characterId?: CharacterId;
  }) => Promise<void>;
  onUpload: (options?: CloudSyncConfirmOptions) => Promise<void>;
  onDownload: (options?: CloudSyncConfirmOptions) => Promise<void>;
}) {
  // Overlay content retains its original props; subscribe to completed reads here.
  const cloudCache = useAuthStore((state) => state.cloudCharacterData);
  const { openElevatedOverlay, closeElevatedOverlay } = useElevatedOverlay();
  const { closeOverlay } = useOverlay();
  const [runningAction, setRunningAction] = useState<CloudSyncAction | null>(null);
  const cloudRetryAttemptedRef = useRef(false);
  const isAllCharactersMode = !selectedCharacterId;

  const cloudData = useMemo(() => {
    if (cloudCache.status === "loading" || cloudCache.status === "idle") {
      return createLoadingSummary(localeText);
    }

    if (cloudCache.status === "error") {
      return createFailedSummary(localeText);
    }

    const formattedDate = cloudCache.updatedAt
      ? formatCloudSyncDate(cloudCache.updatedAt, lang)
      : localeText.cloudSyncDataNone;

    if (isAllCharactersMode) {
      return createSummaryFromSnapshot({
        data: cloudCache.data,
        lang,
        localeText,
        updatedAt: formattedDate,
      });
    }

    const targetData = cloudCache.data[selectedCharacterId];

    if (!targetData) {
      return createDataNoneSummary(characterName, localeText, formattedDate);
    }

    return createSummaryFromCharacterData({
      data: targetData,
      characterName,
      lang,
      localeText,
      updatedAt: formattedDate,
    });
  }, [
    characterName,
    cloudCache,
    isAllCharactersMode,
    lang,
    localeText,
    selectedCharacterId,
  ]);

  const openCloudSyncConfirm = (action: CloudSyncAction) => {
    const isUpload = action === "upload";

    openElevatedOverlay(
      <CloudSyncConfirmDialog
        message={
          isUpload
            ? localeText.cloudSyncUploadConfirmMessage
            : localeText.cloudSyncDownloadConfirmMessage
        }
        lang={lang}
        localeText={localeText}
        action={action}
        currentCharacterId={selectedCharacterId}
        refreshCloudCharacterData={refreshCloudCharacterData}
        onConfirm={isUpload ? onUpload : onDownload}
        onCancel={closeElevatedOverlay}
        onComplete={closeOverlay}
        onRunningChange={(isRunning) =>
          setRunningAction(isRunning ? action : null)
        }
      />,
      {
        title: isUpload
          ? localeText.cloudSyncUploadConfirmTitle
          : localeText.cloudSyncDownloadConfirmTitle,
        width: "min(92vw, 28rem)",
        ratio: null,
        closeOnEsc: false,
        closeOnBackdrop: false,
        showCloseButton: false,
      }
    );
  };

  useEffect(() => {
    if (cloudCache.status === "loading") return;
    if (cloudRetryAttemptedRef.current) return;

    const hasCloudData =
      cloudCache.status === "success" &&
      (cloudCache.loadedAll || Boolean(
        selectedCharacterId && cloudCache.loadedCharacterIds.includes(selectedCharacterId)
      ));

    if (hasCloudData) return;

    cloudRetryAttemptedRef.current = true;
    void refreshCloudCharacterData({
      characterId: selectedCharacterId,
    });
  }, [
    cloudCache.data,
    cloudCache.loadedAll,
    cloudCache.loadedCharacterIds,
    cloudCache.status,
    cloudCache.updatedAt,
    isAllCharactersMode,
    refreshCloudCharacterData,
    selectedCharacterId,
  ]);

  return (
    <div className="cloud-sync-panel" data-card-guide="cloud-sync-panel">
      <p className="cloud-sync-caption">{localeText.cloudSyncDescription}</p>
      <p className="cloud-sync-membership-notice">
        {localeText.cloudSyncMembershipNotice}
      </p>
      <div className="cloud-sync-data-grid">
        <CloudSyncDataCard
          title={localeText.cloudSyncCurrentData}
          summary={currentData}
          localeText={localeText}
        />
        <CloudSyncDataCard
          title={localeText.cloudSyncCloudData}
          summary={cloudData}
          localeText={localeText}
        />
      </div>
      <div className="cloud-sync-actions">
        <button
          type="button"
          className="cloud-sync-action"
          disabled={runningAction !== null}
          onClick={() => openCloudSyncConfirm("upload")}
        >
          <strong>{localeText.cloudSyncUpload}</strong>
          <span>{localeText.cloudSyncUploadDescription}</span>
        </button>
        <button
          type="button"
          className="cloud-sync-action"
          disabled={runningAction !== null}
          onClick={() => openCloudSyncConfirm("download")}
        >
          <strong>{localeText.cloudSyncDownload}</strong>
          <span>{localeText.cloudSyncDownloadDescription}</span>
        </button>
      </div>
    </div>
  );
}

export default function CloudSyncManager() {
  const location = useLocation();
  const { lang } = useAppStore();
  const localeText = locale(lang).card;
  const { openOverlay } = useOverlay();
  const {
    characterId,
    characterData,
    replaceCharacterData,
    replaceCharacterDataSnapshot,
  } = useCharacter();
  const {
    user,
    cloudCharacterData,
    refreshCloudCharacterData,
    setCloudCharacterDataSnapshot,
  } = useAuthStore();

  const selectedCharacterId = location.pathname.startsWith("/card")
    ? characterId
    : undefined;
  const selectedCharacter = selectedCharacterId
    ? character[selectedCharacterId] ?? character.rover_spectro
    : null;

  const currentData = useMemo(() => {
    if (!selectedCharacterId || !selectedCharacter) {
      return createSummaryFromSnapshot({
        data: readCharacterDataSnapshot(),
        lang,
        localeText,
      });
    }

    return createSummaryFromCharacterData({
      data: characterData,
      characterName: selectedCharacter[lang] ?? selectedCharacter.kr,
      lang,
      localeText,
    });
  }, [
    characterData,
    lang,
    localeText,
    selectedCharacter,
    selectedCharacterId,
  ]);

  const handleCloudUpload = useCallback(async (options?: CloudSyncConfirmOptions) => {
    if (!user) {
      alert(localeText.cloudSyncLoginRequired);
      return;
    }

    if (options?.scope === "selected") {
      const picked = pickSelectedCharacters(
        readCharacterDataSnapshot(),
        options.selectedCharacterIds
      );

      if (Object.keys(picked).length === 0) {
        alert(localeText.cloudSyncNoSelectableCharacters);
        return;
      }

      let selectedResult;

      try {
        selectedResult = await uploadSelectedCharacterCloudData(picked);
      } catch {
        alert(localeText.cloudSyncRequestFailed);
        return;
      }

      // Mirror only what the gateway confirmed; other cached cloud characters stay as they are.
      for (const id of selectedResult.savedCharacterIds) {
        setCloudCharacterDataSnapshot({ [id]: picked[id] }, selectedResult.updatedAt, id);
      }

      if (!selectedResult.ok) {
        alert(
          selectedResult.savedCharacterIds.length > 0
            ? `${localeText.cloudSyncPartialUpload} (${selectedResult.savedCharacterIds.length}/${Object.keys(picked).length})`
            : cloudSyncFailureText(selectedResult, localeText)
        );
        return;
      }

      alert(localeText.cloudSyncSuccess);
      return;
    }

    const uploadAllCharacters =
      !selectedCharacterId || options?.scope === "all";
    const snapshot = uploadAllCharacters ? readCharacterDataSnapshot() : null;

    let result;

    try {
      result = await uploadCharacterCloudData(
        snapshot ?? characterData,
        uploadAllCharacters ? undefined : selectedCharacterId
      );
    } catch {
      alert(localeText.cloudSyncRequestFailed);
      return;
    }

    if (!result.ok) {
      alert(cloudSyncFailureText(result, localeText));
      return;
    }

    alert(localeText.cloudSyncSuccess);

    // snapshot is always set when no character is selected; the second check narrows the type.
    if (snapshot || !selectedCharacterId) {
      if (snapshot) setCloudCharacterDataSnapshot(snapshot, result.updatedAt);
      return;
    }

    setCloudCharacterDataSnapshot(
      {
        ...cloudCharacterData.data,
        [selectedCharacterId]: characterData,
      },
      result.updatedAt,
      selectedCharacterId,
    );
  }, [
    characterData,
    cloudCharacterData.data,
    localeText,
    selectedCharacterId,
    setCloudCharacterDataSnapshot,
    user,
  ]);

  const handleCloudDownload = useCallback(async (options?: CloudSyncConfirmOptions) => {
    if (!user) {
      alert(localeText.cloudSyncLoginRequired);
      return;
    }

    if (options?.scope === "selected") {
      let fullResult;

      try {
        fullResult = await downloadCharacterCloudData();
      } catch {
        alert(localeText.cloudSyncRequestFailed);
        return;
      }

      if (!fullResult.ok) {
        alert(cloudSyncFailureText(fullResult, localeText));
        return;
      }

      // Characters missing in the cloud are skipped instead of clearing the local build.
      const { merged, appliedIds } = mergeSelectedCharacters(
        readCharacterDataSnapshot(),
        fullResult.data,
        options.selectedCharacterIds
      );

      if (!fullResult.updatedAt || appliedIds.length === 0) {
        alert(localeText.cloudSyncNoCloudData);
        return;
      }

      // Only the applied characters are replaced; every other local character is kept.
      for (const id of appliedIds) {
        replaceCharacterData(id, merged[id]!);
      }

      refreshSummaryScoresFromCharacters(pickSelectedCharacters(merged, appliedIds));
      setCloudCharacterDataSnapshot(fullResult.data, fullResult.updatedAt);
      alert(localeText.cloudSyncDownloadSuccess);
      return;
    }

    const downloadAllCharacters =
      !selectedCharacterId || options?.scope === "all";
    let result;

    try {
      result = await downloadCharacterCloudData(
        downloadAllCharacters ? undefined : selectedCharacterId
      );
    } catch {
      alert(localeText.cloudSyncRequestFailed);
      return;
    }

    if (!result.ok) {
      alert(cloudSyncFailureText(result, localeText));
      return;
    }

    if (downloadAllCharacters) {
      if (!result.updatedAt || Object.keys(result.data).length === 0) {
        alert(localeText.cloudSyncNoCloudData);
        return;
      }

      replaceCharacterDataSnapshot(result.data);
      setCloudCharacterDataSnapshot(result.data, result.updatedAt);
      refreshSummaryScoresFromSnapshot(result.data);
      alert(localeText.cloudSyncDownloadSuccess);
      return;
    }

    const targetData = result.data[selectedCharacterId];

    if (!result.updatedAt || !targetData) {
      alert(localeText.cloudSyncNoCloudData);
      return;
    }

    replaceCharacterData(selectedCharacterId, targetData);
    refreshSummaryScoreFromCharacter(selectedCharacterId, targetData);
    setCloudCharacterDataSnapshot(
      {
        ...cloudCharacterData.data,
        [selectedCharacterId]: targetData,
      },
      result.updatedAt,
      selectedCharacterId,
    );
    alert(localeText.cloudSyncDownloadSuccess);
  }, [
    cloudCharacterData.data,
    localeText,
    replaceCharacterData,
    replaceCharacterDataSnapshot,
    selectedCharacterId,
    setCloudCharacterDataSnapshot,
    user,
  ]);

  const openCloudSyncManager = useCallback(() => {
    openOverlay(
      <CloudSyncPanel
        lang={lang}
        localeText={localeText}
        selectedCharacterId={selectedCharacterId}
        characterName={currentData.characterName}
        currentData={currentData}
        refreshCloudCharacterData={refreshCloudCharacterData}
        onUpload={handleCloudUpload}
        onDownload={handleCloudDownload}
      />,
      {
        title: localeText.cloudSync,
        width: "min(88vw, 34rem)",
        height: null,
        ratio: null,
      }
    );
  }, [
    currentData,
    handleCloudDownload,
    handleCloudUpload,
    lang,
    localeText,
    openOverlay,
    refreshCloudCharacterData,
    selectedCharacterId,
  ]);

  useEffect(() => {
    const handleOpenCloudSync = () => openCloudSyncManager();

    window.addEventListener(OPEN_CLOUD_SYNC_EVENT, handleOpenCloudSync);

    return () => {
      window.removeEventListener(OPEN_CLOUD_SYNC_EVENT, handleOpenCloudSync);
    };
  }, [openCloudSyncManager]);

  return null;
}
