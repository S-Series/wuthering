import {
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react"

import {
  CHARACTER_SUMMARY_UPDATED_EVENT,
  loadSummaryStore,
} from "@/summaryData/storage";

import {
  characterList,
  ElementTypes,
  WeaponTypes,
  type ElementType,
  type WeaponType,
} from "@/datas/characters"
import CharacterSlot from "@/components/features/Characters/CharacterSlot";
import { useCharacter } from "@/stores/characterDataStore";

import "@/pages/_Page.css"
import "@/pages/Characters.css"
import { getCharacterRankFor } from "@/runtime/characterRank";
import { locale } from "@/locales/locale";
import { useAppStore } from "@/stores/appStore";

type OrderByOption = "score" | "version";
type SortDirection = "asc" | "desc";
const BASE_URL = import.meta.env.VITE_IMAGE_BASE;
const CHARACTERS_FILTER_STORAGE_KEY = "wuthering.characters.filters";

interface StoredCharactersFilters {
  orderBy: OrderByOption;
  sortDirections: Record<OrderByOption, SortDirection>;
  configuredOnly: boolean;
  favoritesOnly: boolean;
}

function isOrderByOption(value: unknown): value is OrderByOption {
  return value === "score" || value === "version";
}

function isSortDirection(value: unknown): value is SortDirection {
  return value === "asc" || value === "desc";
}

function loadStoredCharactersFilters(): StoredCharactersFilters {
  const fallback: StoredCharactersFilters = {
    orderBy: "version",
    sortDirections: {
      score: "asc",
      version: "desc",
    },
    configuredOnly: false,
    favoritesOnly: false,
  };

  const raw = localStorage.getItem(CHARACTERS_FILTER_STORAGE_KEY);
  if (!raw) return fallback;

  try {
    const parsed = JSON.parse(raw) as Partial<StoredCharactersFilters>;
    const scoreDirection = parsed.sortDirections?.score;
    const versionDirection = parsed.sortDirections?.version;

    return {
      orderBy: isOrderByOption(parsed.orderBy) ? parsed.orderBy : fallback.orderBy,
      sortDirections: {
        score: isSortDirection(scoreDirection)
          ? scoreDirection
          : fallback.sortDirections.score,
        version: isSortDirection(versionDirection)
          ? versionDirection
          : fallback.sortDirections.version,
      },
      configuredOnly:
        typeof parsed.configuredOnly === "boolean"
          ? parsed.configuredOnly
          : fallback.configuredOnly,
      favoritesOnly: parsed.favoritesOnly === true,
    };
  } catch {
    return fallback;
  }
}

export default function Characters() {
  const { lang } = useAppStore();
  const { favoriteCharacterIds: favorites, toggleFavoriteCharacter: toggleFavorite } = useCharacter();
  const localeText = locale(lang).characters;
  const initialFilters = useMemo(() => loadStoredCharactersFilters(), []);

  const [orderBy, setOrderBy] = useState<OrderByOption>(initialFilters.orderBy);
  const [sortDirections, setSortDirections] = useState<
    Record<OrderByOption, SortDirection>
  >(initialFilters.sortDirections);
  const [configuredOnly, setConfiguredOnly] = useState(initialFilters.configuredOnly);
  const [favoritesOnly, setFavoritesOnly] = useState(initialFilters.favoritesOnly);
  const [searchQuery, setSearchQuery] = useState("");
  const [weaponFilters, setWeaponFilters] = useState<WeaponType[]>([]);
  const [elementFilters, setElementFilters] = useState<ElementType[]>([]);

  const [summaryStore, setSummaryStore] = useState(() => loadSummaryStore());

  useEffect(() => {
    const handleSummaryUpdated = () => setSummaryStore(loadSummaryStore());

    window.addEventListener(
      CHARACTER_SUMMARY_UPDATED_EVENT,
      handleSummaryUpdated
    );

    return () => {
      window.removeEventListener(
        CHARACTER_SUMMARY_UPDATED_EVENT,
        handleSummaryUpdated
      );
    };
  }, []);

  useEffect(() => {
    const payload: StoredCharactersFilters = {
      orderBy,
      sortDirections,
      configuredOnly,
      favoritesOnly,
    };

    localStorage.setItem(CHARACTERS_FILTER_STORAGE_KEY, JSON.stringify(payload));
  }, [configuredOnly, favoritesOnly, orderBy, sortDirections]);

  const toggleFilter = <T extends string>(
    value: T,
    setFilters: Dispatch<SetStateAction<T[]>>,
  ) => {
    setFilters((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  };

  const selectSort = (option: OrderByOption) => {
    if (orderBy !== option) {
      setOrderBy(option);
      return;
    }

    setSortDirections((current) => ({
      ...current,
      [option]: current[option] === "asc" ? "desc" : "asc",
    }));
  };

  const toggleSettingFilter = () => {
    setConfiguredOnly((current) => !current);
  };

  const filteredCharacters = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
    const favoriteIds = new Set(favorites);

    return characterList
      .map((item) => {
        const score = summaryStore.data[item.id]?.score ?? 0;

        return {
          ...item,
          score,
          rank: getCharacterRankFor(item.id, score),
        };
      })
      .filter((item) => {
        const matchesSearch =
          !normalizedQuery ||
          [item.id.replaceAll("_", " "), item.kr, item.en, item.jp, item.zh]
            .some((name) => name.toLocaleLowerCase().includes(normalizedQuery));

        return (
          matchesSearch &&
          (!configuredOnly || item.score > 0) &&
          (!favoritesOnly || favoriteIds.has(item.id)) &&
          (weaponFilters.length === 0 || weaponFilters.includes(item.weapon)) &&
          (elementFilters.length === 0 || elementFilters.includes(item.element))
        );
      })
      .sort((a, b) => {
        const favoriteDifference = Number(favoriteIds.has(b.id)) - Number(favoriteIds.has(a.id));
        if (favoriteDifference) return favoriteDifference;

        if (orderBy === "score") {
          const scoreDifference =
            sortDirections.score === "asc"
              ? a.score - b.score
              : b.score - a.score;

          return scoreDifference || b.version - a.version;
        }

        const versionDifference =
          sortDirections.version === "asc"
            ? a.version - b.version
            : b.version - a.version;

        return versionDifference || b.score - a.score;
      });
  }, [
    configuredOnly,
    favorites,
    favoritesOnly,
    elementFilters,
    orderBy,
    searchQuery,
    sortDirections,
    summaryStore,
    weaponFilters,
  ]);

  return (
    <div id="page-slot" className="characters-page">
      <div className="characters-toolbar">
        <div className="characters-sort" role="group">
          <button
            type="button"
            className={orderBy === "score" ? "active" : ""}
            aria-pressed={orderBy === "score"}
            onClick={() => selectSort("score")}
          >
            <span>{localeText.sortScore}</span>
            <span className="characters-sort-arrow" aria-hidden="true">
              {sortDirections.score === "asc" ? "↑" : "↓"}
            </span>
          </button>
          <button
            type="button"
            className={orderBy === "version" ? "active" : ""}
            aria-pressed={orderBy === "version"}
            onClick={() => selectSort("version")}
          >
            <span>{localeText.sortRelease}</span>
            <span className="characters-sort-arrow" aria-hidden="true">
              {sortDirections.version === "asc" ? "↑" : "↓"}
            </span>
          </button>
          <button
            type="button"
            className="characters-setting-toggle"
            aria-pressed={configuredOnly}
            onClick={toggleSettingFilter}
          >
            {localeText.configured}
          </button>
          <button
            type="button"
            className={favoritesOnly ? "active" : ""}
            aria-pressed={favoritesOnly}
            onClick={() => setFavoritesOnly(current => !current)}
          >
            <span aria-hidden="true">★</span> {localeText.favoritesOnly}
          </button>
        </div>

        <div className="characters-filter-group weapon">
          <span>{localeText.filterWeapon}:</span>
          <div className="characters-filter-options">
            {WeaponTypes.map((weaponType) => {
              const isActive = weaponFilters.includes(weaponType);

              return (
                <button
                  key={weaponType}
                  type="button"
                  className={isActive ? "active" : ""}
                  aria-label={`${localeText.filterWeapon}: ${weaponType}`}
                  aria-pressed={isActive}
                  title={weaponType}
                  onClick={() => toggleFilter(weaponType, setWeaponFilters)}
                >
                  <img
                    alt=""
                    src={`${BASE_URL}/ico/weapon_type/${weaponType}.webp`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="characters-filter-group element">
          <span>{localeText.filterElement}:</span>
          <div className="characters-filter-options">
            {ElementTypes.map((elementType) => {
              const isActive = elementFilters.includes(elementType);

              return (
                <button
                  key={elementType}
                  type="button"
                  className={isActive ? "active" : ""}
                  aria-label={`${localeText.filterElement}: ${elementType}`}
                  aria-pressed={isActive}
                  title={elementType}
                  onClick={() => toggleFilter(elementType, setElementFilters)}
                >
                  <img
                    alt=""
                    src={`${BASE_URL}/ico/element/${elementType}.png`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <label className="characters-search">
          <input
            type="search"
            value={searchQuery}
            placeholder={localeText.search}
            aria-label={localeText.search}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </label>
      </div>

      <div className="characters-toolbar secondary">
        <div className="characters-filter-group weapon secondary">
          <span>{localeText.filterWeapon}:</span>
          <div className="characters-filter-options">
            {WeaponTypes.map((weaponType) => {
              const isActive = weaponFilters.includes(weaponType);

              return (
                <button
                  key={weaponType}
                  type="button"
                  className={isActive ? "active" : ""}
                  aria-label={`${localeText.filterWeapon}: ${weaponType}`}
                  aria-pressed={isActive}
                  title={weaponType}
                  onClick={() => toggleFilter(weaponType, setWeaponFilters)}
                >
                  <img
                    alt=""
                    src={`${BASE_URL}/ico/weapon_type/${weaponType}.webp`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="characters-filter-group element secondary">
          <span>{localeText.filterElement}:</span>
          <div className="characters-filter-options">
            {ElementTypes.map((elementType) => {
              const isActive = elementFilters.includes(elementType);

              return (
                <button
                  key={elementType}
                  type="button"
                  className={isActive ? "active" : ""}
                  aria-label={`${localeText.filterElement}: ${elementType}`}
                  aria-pressed={isActive}
                  title={elementType}
                  onClick={() => toggleFilter(elementType, setElementFilters)}
                >
                  <img
                    alt=""
                    src={`${BASE_URL}/ico/element/${elementType}.png`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="characters-list">
        {filteredCharacters.map((item) => (
          <CharacterSlot
            isGrid
            key={item.id}
            prop={item}
            isFavorite={favorites.includes(item.id)}
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        ))}

        {filteredCharacters.length === 0 && (
          <p className="characters-empty">{localeText.noResults}</p>
        )}
      </div>
    </div>
  )
}
