export const DISCORD_LANGS = ["kr", "en", "jp", "zh"] as const;
export type DiscordLang = (typeof DISCORD_LANGS)[number];
export type Localized = Record<DiscordLang, string>;

export type CharacterInfo = {
  id: string;
  name: Localized;
  element: string;
  weaponType: string;
  version: number;
  harmonySets: Localized[];
  cost4MainStats: Localized[];
  cost3MainStats: Localized[];
  energyRegenTarget: number;
  weapons: Localized[];
  mainEcho: Localized | null;
  skillOrder: string[];
};

export type PostSection = { title: string; lines: string[] };

export type PostInfo = {
  id: number;
  type: "update" | "notice" | "event";
  date: string;
  title: Localized;
  summary: Localized;
  sections: Record<DiscordLang, PostSection[]>;
};
