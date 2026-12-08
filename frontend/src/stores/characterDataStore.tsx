import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { characterIds } from "@/datas/characters";
import { type CharacterId } from "@/datas/characterStats";
import { type CharacterData, type CharacterStat, type ScoreList } from "@/types/character.type";
import { createDefaultCharacterData } from "@/runtime/characterDefaults";
import { resolveCharacterWeaponId } from "@/datas/characterWeapons";
import { calcAllEchoScore, calcBaseStat, calcFinalScore, calcCharacterStatDetails, type StatContribution } from "@/runtime/characterData.helpers";
import { saveCharacterScore } from "@/summaryData/storage";
import { refreshScoresForNotice } from "@/summaryData/noticeScoreRefresh";
import { calcHarmonySet, type HarmonySet } from "@/runtime/harmonySet";
import {
  CHARACTER_DATA_STORAGE_KEY,
  type CharacterDataSnapshot,
  readCharacterDataSnapshot,
} from "@/stores/characterDataStorage";
import {
  CHARACTER_FAVORITES_STORAGE_KEY,
  readFavoriteCharacters,
  writeFavoriteCharacters,
  resolveCharacterFavorite,
} from "@/stores/characterFavoritesStorage";

type ContextType = {
  characterId: CharacterId;
  setCharacterId: React.Dispatch<React.SetStateAction<CharacterId>>;
  characterData: CharacterData;
  favoriteCharacterIds: CharacterId[];
  toggleFavoriteCharacter: (id: CharacterId) => void;
  patchCharacterData: (patch: Partial<CharacterData>) => void;
  replaceCharacterDataSnapshot: (snapshot: CharacterDataSnapshot) => void;
  replaceCharacterData: (id: CharacterId, data: CharacterData) => void;
  characterBaseStat: CharacterStat | null;
  characterFinalStat: CharacterStat | null;
  statContributions: StatContribution[];
  equipmentScore: ScoreList;
  finalScore: [number, number];
  refreshAllScoresForNotice: (noticeId: number) => boolean;
  harmonySet: HarmonySet;
  statColors: string[][];
  setStatColors: React.Dispatch<React.SetStateAction<string[][]>>;
};

const CharacterContext = createContext<ContextType | null>(null);

const normalizeCharacterData = (
  id: CharacterId,
  savedData?: Partial<CharacterData>,
  fallbackFavorite = false,
): CharacterData => {
  const base = createDefaultCharacterData(id);

  if (!savedData) return { ...base, isFavorite: fallbackFavorite };

  const safeEchoData = Array.from({ length: 10 }, (_, index) => {
    const baseEcho = base.echoData[index];
    const savedEcho = savedData.echoData?.[index];

    return {
      ...baseEcho,
      ...savedEcho,
      echoId: savedEcho?.echoId ?? baseEcho.echoId ?? "",
      setId: savedEcho?.setId ?? baseEcho.setId ?? "",
      cost: savedEcho?.cost ?? baseEcho.cost,
      mainOption: {
        ...baseEcho.mainOption,
        ...savedEcho?.mainOption,
        statId: savedEcho?.mainOption?.statId ?? baseEcho.mainOption.statId ?? "dummy",
        statValue: savedEcho?.mainOption?.statValue ?? baseEcho.mainOption.statValue ?? -1,
      },
      subOptions: Array.from({ length: 5 }, (_, subIndex) => {
        const baseSub = baseEcho.subOptions[subIndex];
        const savedSub = savedEcho?.subOptions?.[subIndex];

        return {
          ...baseSub,
          ...savedSub,
          statId: savedSub?.statId ?? baseSub.statId ?? "dummy",
          statValue: savedSub?.statValue ?? baseSub.statValue ?? -1,
        };
      }),
    };
  }) as unknown as CharacterData["echoData"];

  const safeEchoIndex = (() => {
    const used = new Set<number>();

    const result = Array.from({ length: 10 }, (_, index) => {
      const v = savedData.echoDataIndex?.[index] ?? base.echoDataIndex[index];

      if (
        typeof v === "number" &&
        Number.isInteger(v) &&
        v >= 0 &&
        v < 10 &&
        !used.has(v)
      ) {
        used.add(v);
        return v;
      }

      return null;
    });

    const missing = Array.from({ length: 10 }, (_, i) => i).filter(
      (v) => !used.has(v)
    );

    let ptr = 0;

    return result.map((v) => {
      if (v !== null) return v;
      return missing[ptr++];
    }) as CharacterData["echoDataIndex"];
  })();

  const safeConstell = Array.from(
    { length: base.constell.length },
    (_, index) => savedData.constell?.[index] ?? base.constell[index]
  ) as CharacterData["constell"];

  return {
    ...base,
    ...savedData,
    isFavorite: resolveCharacterFavorite(savedData.isFavorite, fallbackFavorite),
    weaponId: resolveCharacterWeaponId(id, savedData.weaponId),
    constell: safeConstell,
    echoData: safeEchoData,
    echoDataIndex: safeEchoIndex,
  };
};

export function CharacterProvider({ children }: { children: React.ReactNode }) {
  const ALL_IDS = useMemo(() => characterIds, []);
  const createCharacterDataMap = (snapshot: CharacterDataSnapshot, fallbackFavorites = new Set(readFavoriteCharacters())) => {
    return Object.fromEntries(
      ALL_IDS.map((id) => [
        id,
        normalizeCharacterData(id, snapshot[id], fallbackFavorites.has(id)),
      ])
    ) as Record<CharacterId, CharacterData>;
  };

  const [ALL_CHARACTERS, setALL_CHARACTERS] = useState<Record<CharacterId, CharacterData>>(() =>
    createCharacterDataMap(readCharacterDataSnapshot())
  );

  const refreshAllScoresForNotice = useCallback((noticeId: number) =>
    refreshScoresForNotice(noticeId, ALL_CHARACTERS), [ALL_CHARACTERS]);

  const favoriteCharacterIds = useMemo(() => ALL_IDS.filter(id => ALL_CHARACTERS[id].isFavorite === true), [ALL_IDS, ALL_CHARACTERS]);
  const toggleFavoriteCharacter = (id: CharacterId) => {
    setALL_CHARACTERS(prev => ({
      ...prev,
      [id]: { ...prev[id], isFavorite: prev[id].isFavorite !== true },
    }));
  };

  const patchCharacterData = (patch: Partial<CharacterData>) => {
    setALL_CHARACTERS((prev) => ({
      ...prev,
      [characterId]: {
        ...(prev[characterId] ?? createDefaultCharacterData(characterId)),
        ...patch,
      },
    }));
  };

  const replaceCharacterDataSnapshot = (snapshot: CharacterDataSnapshot) => {
    setALL_CHARACTERS(prev => createCharacterDataMap(snapshot, new Set(ALL_IDS.filter(id => prev[id].isFavorite === true))));
  };

  const replaceCharacterData = (id: CharacterId, data: CharacterData) => {
    setALL_CHARACTERS((prev) => ({
      ...prev,
      [id]: normalizeCharacterData(id, data, prev[id].isFavorite === true),
    }));
  };

  useEffect(() => {
    localStorage.setItem(CHARACTER_DATA_STORAGE_KEY, JSON.stringify(ALL_CHARACTERS));
    writeFavoriteCharacters(favoriteCharacterIds);
  }, [ALL_CHARACTERS, favoriteCharacterIds]);

  useEffect(() => {
    const syncFavorites = (event: StorageEvent) => {
      if (event.key !== CHARACTER_FAVORITES_STORAGE_KEY && event.key !== null) return;
      const favorites = new Set(readFavoriteCharacters());
      setALL_CHARACTERS(prev => Object.fromEntries(ALL_IDS.map(id => [
        id, prev[id].isFavorite === favorites.has(id) ? prev[id] : { ...prev[id], isFavorite: favorites.has(id) },
      ])) as Record<CharacterId, CharacterData>);
    };
    window.addEventListener("storage", syncFavorites);
    return () => window.removeEventListener("storage", syncFavorites);
  }, [ALL_IDS]);

  const [characterId, setCharacterId] = useState<CharacterId>("rover_spectro");
  const characterData = useMemo<CharacterData>(() => {
    return ALL_CHARACTERS[characterId] ?? createDefaultCharacterData(characterId);
  }, [ALL_CHARACTERS, characterId]);

  const harmonySet = useMemo<HarmonySet>(() => calcHarmonySet(characterData), [characterData]);

  const characterBaseStat = useMemo<CharacterStat | null>(() => {
    return calcBaseStat(characterData);
  }, [characterData]);

  const { stats: characterFinalStat, contributions: statContributions } = useMemo(() => {
    return calcCharacterStatDetails(characterData, characterData.echoDataIndex, harmonySet);
  }, [characterData, harmonySet]);

  const equipmentScore = useMemo(() => {
    return calcAllEchoScore(characterData);
  }, [characterData.characterId, characterData.echoData]);
  
  const finalScore = useMemo(() => {
    const score = calcFinalScore(characterData, characterFinalStat, characterData.weaponId ?? null, equipmentScore);
    saveCharacterScore(characterId, score[1]);
    return score;
  }, [characterData.characterId, characterFinalStat, equipmentScore])

  const [statColors, setStatColors] = useState([[""]]);

  //$ ============================================

  useEffect(() => {
    if (characterId === "rover_spectro") return;
    localStorage.setItem("selectedCharacterId", characterId);
  }, [characterId])


  const values = {
    characterId,
    setCharacterId,
    characterData,
    favoriteCharacterIds,
    toggleFavoriteCharacter,
    patchCharacterData,
    replaceCharacterDataSnapshot,
    replaceCharacterData,
    characterBaseStat,
    characterFinalStat,
    statContributions,
    equipmentScore,
    finalScore,
    refreshAllScoresForNotice,
    harmonySet,
    statColors,
    setStatColors,
  };

  return (
    <CharacterContext.Provider value={values}>
      {children}
    </CharacterContext.Provider>
  );
}

export function useCharacter() {
  const ctx = useContext(CharacterContext);
  if (!ctx) throw new Error("useCharacter must be used inside CharacterProvider");
  return ctx;
}
