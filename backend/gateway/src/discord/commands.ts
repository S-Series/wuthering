import { CHARACTERS, POSTS, SKILL_LABELS } from "./data.generated.js";
import type { CharacterInfo, DiscordLang, Localized, PostInfo } from "./types.js";

export const SITE_URL = "https://wuwa.dev";
const EMBED_COLOR = 0x4f8cff;
const EPHEMERAL = 1 << 6;
const MAX_CHOICES = 25;
const MAX_FIELD_VALUE = 1024;
const MAX_UPDATE_FIELDS = 6;

export const InteractionType = { Ping: 1, Command: 2, Autocomplete: 4 } as const;
export const ResponseType = { Pong: 1, Message: 4, Autocomplete: 8 } as const;

type Option = { name: string; value?: unknown; focused?: boolean };

export type Interaction = {
  type: number;
  locale?: string;
  data?: { name?: string; options?: Option[] };
  member?: { user?: { id?: string } };
  user?: { id?: string };
};

export type InteractionResponse = { type: number; data?: Record<string, unknown> };

// 속성과 무기 타입 이름은 사이트 사전에 없어 여기에 직접 적었다.

// Discord에 등록하는 명령 정의. `npm run discord:register`가 이 값을 그대로 보낸다.
export const COMMAND_DEFINITIONS = [
  {
    name: "character",
    name_localizations: { ko: "캐릭터", ja: "キャラクター", "zh-CN": "角色", "zh-TW": "角色" },
    description: "Show the recommended build for a character",
    description_localizations: {
      ko: "캐릭터의 추천 세팅을 보여줍니다",
      ja: "キャラクターのおすすめビルドを表示します",
      "zh-CN": "显示角色的推荐配置",
      "zh-TW": "顯示角色的推薦配置",
    },
    options: [
      {
        type: 3,
        name: "name",
        name_localizations: { ko: "이름", ja: "名前", "zh-CN": "名称", "zh-TW": "名稱" },
        description: "Character name",
        description_localizations: {
          ko: "캐릭터 이름",
          ja: "キャラクター名",
          "zh-CN": "角色名称",
          "zh-TW": "角色名稱",
        },
        required: true,
        autocomplete: true,
      },
    ],
  },
  {
    name: "update",
    name_localizations: { ko: "업데이트", ja: "アップデート", "zh-CN": "更新", "zh-TW": "更新" },
    description: "Show the latest wuwa.dev update note",
    description_localizations: {
      ko: "wuwa.dev 최신 업데이트 내역을 보여줍니다",
      ja: "wuwa.dev の最新アップデート内容を表示します",
      "zh-CN": "显示 wuwa.dev 的最新更新内容",
      "zh-TW": "顯示 wuwa.dev 的最新更新內容",
    },
  },
] as const;

const TEXT = {
  kr: {
    element: "속성", weapon: "무기 타입", sets: "추천 화음", cost4: "4코 주옵션", cost3: "3코 주옵션",
    energy: "공명 효율 목표", weapons: "추천 무기", echo: "메인 에코", skills: "스킬 우선순위",
    open: "wuwa.dev에서 스펙 카드 만들기", notFound: "캐릭터를 찾지 못했어요. 목록에서 골라 주세요.",
    limited: "요청이 너무 많아요. 잠시 뒤에 다시 시도해 주세요.", unknown: "알 수 없는 명령이에요.",
    noUpdate: "아직 등록된 업데이트 내역이 없어요.", more: "전체 내용은 wuwa.dev에서 확인해 주세요.",
  },
  en: {
    element: "Element", weapon: "Weapon type", sets: "Recommended sets", cost4: "Cost 4 main stat", cost3: "Cost 3 main stat",
    energy: "Energy Regen target", weapons: "Recommended weapons", echo: "Main echo", skills: "Skill priority",
    open: "Build a spec card on wuwa.dev", notFound: "Character not found. Please pick one from the list.",
    limited: "Too many requests. Please try again shortly.", unknown: "Unknown command.",
    noUpdate: "No update notes yet.", more: "See wuwa.dev for the full note.",
  },
  jp: {
    element: "属性", weapon: "武器タイプ", sets: "おすすめハーモニー", cost4: "コスト4 メイン", cost3: "コスト3 メイン",
    energy: "共鳴効率の目安", weapons: "おすすめ武器", echo: "メイン音骸", skills: "スキル優先度",
    open: "wuwa.dev でスペックカードを作る", notFound: "キャラクターが見つかりません。一覧から選んでください。",
    limited: "リクエストが多すぎます。少し待ってからお試しください。", unknown: "不明なコマンドです。",
    noUpdate: "アップデート内容はまだありません。", more: "全文は wuwa.dev でご確認ください。",
  },
  zh: {
    element: "属性", weapon: "武器类型", sets: "推荐合鸣", cost4: "4费主词条", cost3: "3费主词条",
    energy: "共鸣效率目标", weapons: "推荐武器", echo: "主声骸", skills: "技能优先级",
    open: "在 wuwa.dev 制作面板卡片", notFound: "未找到角色，请从列表中选择。",
    limited: "请求过多，请稍后再试。", unknown: "未知指令。",
    noUpdate: "暂无更新内容。", more: "完整内容请前往 wuwa.dev 查看。",
  },
} as const satisfies Record<DiscordLang, Record<string, string>>;

const ELEMENTS: Record<string, Localized> = {
  aero: { kr: "기류", en: "Aero", jp: "気動", zh: "气动" },
  glacio: { kr: "응결", en: "Glacio", jp: "凝縮", zh: "冷凝" },
  fusion: { kr: "용융", en: "Fusion", jp: "焦熱", zh: "热熔" },
  electro: { kr: "전도", en: "Electro", jp: "電導", zh: "导电" },
  havoc: { kr: "인멸", en: "Havoc", jp: "消滅", zh: "湮灭" },
  spectro: { kr: "회절", en: "Spectro", jp: "回折", zh: "衍射" },
};

const WEAPON_TYPES: Record<string, Localized> = {
  sword: { kr: "직검", en: "Sword", jp: "迅刀", zh: "迅刀" },
  broadblade: { kr: "대검", en: "Broadblade", jp: "長刃", zh: "长刃" },
  gauntlet: { kr: "권갑", en: "Gauntlets", jp: "手甲", zh: "臂铠" },
  pistol: { kr: "권총", en: "Pistols", jp: "拳銃", zh: "佩枪" },
  rectifier: { kr: "증폭기", en: "Rectifier", jp: "増幅器", zh: "音感仪" },
};

export function langFromLocale(locale: string | undefined): DiscordLang {
  const value = (locale ?? "").toLowerCase();
  if (value.startsWith("ko")) return "kr";
  if (value.startsWith("ja")) return "jp";
  if (value.startsWith("zh")) return "zh";
  return "en";
}

function normalize(value: string): string {
  return value.normalize("NFKC").toLowerCase().replace(/[\s·\-_'.]/g, "");
}

const SEARCH_INDEX = CHARACTERS.map((entry) => ({
  entry,
  keys: [entry.id, ...Object.values(entry.name)].map(normalize),
}));

export function searchCharacters(query: string, limit = MAX_CHOICES): CharacterInfo[] {
  const needle = normalize(query);
  if (!needle) return CHARACTERS.slice(0, limit);
  const starts: CharacterInfo[] = [];
  const contains: CharacterInfo[] = [];
  for (const { entry, keys } of SEARCH_INDEX) {
    if (keys.some((key) => key.startsWith(needle))) starts.push(entry);
    else if (keys.some((key) => key.includes(needle))) contains.push(entry);
  }
  return [...starts, ...contains].slice(0, limit);
}

export function findCharacter(value: string): CharacterInfo | undefined {
  const needle = normalize(value);
  if (!needle) return undefined;
  return (
    SEARCH_INDEX.find(({ keys }) => keys.includes(needle))?.entry ??
    (() => {
      const matches = searchCharacters(value, 2);
      return matches.length === 1 ? matches[0] : undefined;
    })()
  );
}

function clip(value: string, max: number): string {
  return value.length <= max ? value : `${value.slice(0, max - 1)}…`;
}

function list(items: Localized[], lang: DiscordLang, numbered = false): string {
  if (!items.length) return "-";
  return items.map((item, index) => (numbered ? `${index + 1}. ${item[lang]}` : item[lang])).join(numbered ? "\n" : " / ");
}

function message(content: string): InteractionResponse {
  return { type: ResponseType.Message, data: { content, flags: EPHEMERAL } };
}

export function characterEmbed(entry: CharacterInfo, lang: DiscordLang) {
  const t = TEXT[lang];
  const url = `${SITE_URL}/card/${entry.id}`;
  return {
    title: entry.name[lang],
    url,
    color: EMBED_COLOR,
    description: `${ELEMENTS[entry.element]?.[lang] ?? entry.element} · ${WEAPON_TYPES[entry.weaponType]?.[lang] ?? entry.weaponType}`,
    fields: [
      { name: t.sets, value: list(entry.harmonySets, lang), inline: false },
      { name: t.cost4, value: list(entry.cost4MainStats, lang), inline: true },
      { name: t.cost3, value: list(entry.cost3MainStats, lang), inline: true },
      { name: t.energy, value: `${entry.energyRegenTarget}%`, inline: true },
      { name: t.weapons, value: list(entry.weapons, lang, true), inline: false },
      { name: t.echo, value: entry.mainEcho?.[lang] ?? "-", inline: false },
      {
        name: t.skills,
        value: entry.skillOrder.map((id) => SKILL_LABELS[id]?.[lang] ?? id).join(" > "),
        inline: false,
      },
    ].map((field) => ({ ...field, value: clip(field.value, MAX_FIELD_VALUE) })),
    footer: { text: t.open },
  };
}

export function postEmbed(post: PostInfo, lang: DiscordLang) {
  const sections = post.sections[lang];
  const fields = sections.slice(0, MAX_UPDATE_FIELDS).map((section) => ({
    name: clip(section.title || "-", 256),
    value: clip(section.lines.join("\n") || "-", MAX_FIELD_VALUE),
    inline: false,
  }));
  const embed = {
    title: clip(post.title[lang], 256),
    url: SITE_URL,
    color: EMBED_COLOR,
    description: clip(post.summary[lang], 2000),
    fields,
    footer: { text: `${post.date.slice(0, 10)} · ${TEXT[lang].more}` },
  };
  // 임베드 전체 글자 수 상한(6000)을 넘지 않도록 뒤쪽 항목부터 뺀다.
  const size = () =>
    embed.title.length + embed.description.length + embed.footer.text.length +
    embed.fields.reduce((sum, field) => sum + field.name.length + field.value.length, 0);
  while (embed.fields.length && size() > 5500) embed.fields.pop();
  return embed;
}

export function latestPost(): PostInfo | undefined {
  return POSTS[0];
}

function optionValue(interaction: Interaction, name: string): string {
  const value = interaction.data?.options?.find((option) => option.name === name)?.value;
  return typeof value === "string" ? value.slice(0, 100) : "";
}

export function handleAutocomplete(interaction: Interaction): InteractionResponse {
  const lang = langFromLocale(interaction.locale);
  const focused = interaction.data?.options?.find((option) => option.focused);
  const query = typeof focused?.value === "string" ? focused.value.slice(0, 100) : "";
  const choices =
    interaction.data?.name === "character" && focused?.name === "name"
      ? searchCharacters(query).map((entry) => ({ name: entry.name[lang], value: entry.id }))
      : [];
  return { type: ResponseType.Autocomplete, data: { choices } };
}

export function handleCommand(interaction: Interaction): InteractionResponse {
  const lang = langFromLocale(interaction.locale);
  const t = TEXT[lang];
  switch (interaction.data?.name) {
    case "character": {
      const entry = findCharacter(optionValue(interaction, "name"));
      if (!entry) return message(t.notFound);
      return { type: ResponseType.Message, data: { embeds: [characterEmbed(entry, lang)] } };
    }
    case "update": {
      const post = latestPost();
      if (!post) return message(t.noUpdate);
      return { type: ResponseType.Message, data: { embeds: [postEmbed(post, lang)] } };
    }
    default:
      return message(t.unknown);
  }
}

export function rateLimitedResponse(interaction: Interaction): InteractionResponse {
  return message(TEXT[langFromLocale(interaction.locale)].limited);
}

export function interactionUserId(interaction: Interaction): string {
  return interaction.member?.user?.id ?? interaction.user?.id ?? "unknown";
}
