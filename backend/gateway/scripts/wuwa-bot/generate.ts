// 프런트 데이터(캐릭터, 패치노트)를 게이트웨이가 읽을 수 있는 파일로 뽑는다.
// 게이트웨이는 backend/gateway만 배포되므로 frontend를 직접 import할 수 없다.
// 실행: npm run discord:generate (backend/gateway에서)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { character } from "../../../../frontend/src/datas/characters";
import { characterMeta } from "../../../../frontend/src/datas/characters.meta";
import { characterGuideData } from "../../../../frontend/src/datas/characters.guide";
import { weaponDict } from "../../../../frontend/src/datas/weapon";
import { echoDict } from "../../../../frontend/src/datas/echos";
import { harmony } from "../../../../frontend/src/datas/harmonies";
import { FixedStats } from "../../../../frontend/src/datas/stats";
import { cardDetail } from "../../../../frontend/src/locales/dictionaries/cardDetail";
import { Fragment, installJsxGlobal, type JsxNode } from "./jsx-runtime";
import {
  DISCORD_LANGS,
  type CharacterInfo,
  type DiscordLang,
  type Localized,
  type PostInfo,
  type PostSection,
} from "../../src/wuwa-bot/types";

installJsxGlobal();
const { HOME_POSTS } = await import("../../../../frontend/src/posts/homePosts");

const POST_LIMIT = 5;

type Named = { en: string; kr: string; jp: string; zh: string };

function names(entry: Named | undefined): Localized | null {
  if (!entry) return null;
  // 원본에 번역이 빈 항목이 있다. 빈 칸은 영어, 그다음 한국어로 채운다.
  const fallback = entry.en || entry.kr || entry.jp || entry.zh;
  return {
    kr: entry.kr || fallback,
    en: entry.en || fallback,
    jp: entry.jp || fallback,
    zh: entry.zh || fallback,
  };
}

function required<T>(value: T | null | undefined, label: string): T {
  if (value === null || value === undefined) throw new Error(`discord data: missing ${label}`);
  return value;
}

const harmonyById = new Map<string, Named>(
  Object.values(harmony).map((entry) => [entry.id, entry]),
);
const statById = new Map<string, Named>(
  Object.values(FixedStats).map((entry) => [entry.id, entry]),
);
const echoById = new Map<string, Named>(
  Object.values(echoDict).flatMap((group) => Object.entries(group)),
);
const weapons = weaponDict as Record<string, Named>;

function buildCharacters(): CharacterInfo[] {
  return Object.values(character)
    .map((entry): CharacterInfo => {
      const meta = required(characterMeta[entry.id], `meta ${entry.id}`);
      const guide = required(characterGuideData[entry.id], `guide ${entry.id}`);
      return {
        id: entry.id,
        name: required(names(entry), `name ${entry.id}`),
        element: entry.element,
        weaponType: entry.weapon,
        version: entry.version,
        harmonySets: meta.harmonySets.map((id) =>
          required(names(harmonyById.get(id)), `harmony ${id}`)),
        cost4MainStats: meta.cost4MainStats.map((id) =>
          required(names(statById.get(id)), `stat ${id}`)),
        cost3MainStats: meta.cost3MainStats.map((id) =>
          required(names(statById.get(id)), `stat ${id}`)),
        energyRegenTarget: meta.resReq,
        weapons: guide.guideWeapons.map((id) =>
          required(names(weapons[id]), `weapon ${id}`)),
        mainEcho: names(echoById.get(guide.guideMainEcho)),
        skillOrder: [...guide.guideSkillOrder],
      };
    })
    .sort((a, b) => b.version - a.version || a.id.localeCompare(b.id));
}

function isNode(value: unknown): value is JsxNode {
  return Boolean(value) && typeof value === "object" && "type" in (value as object) && "props" in (value as object);
}

function resolve(value: unknown): unknown {
  let current = value;
  while (isNode(current) && typeof current.type === "function") {
    current = (current.type as (props: unknown) => unknown)(current.props);
  }
  return current;
}

function text(value: unknown): string {
  const node = resolve(value);
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  if (isNode(node)) return node.type === "br" ? "\n" : text(node.props.children);
  return "";
}

function clean(value: string): string {
  return value.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
}

// 줄 단위 태그(p, li)를 만나면 한 줄로, 그 외에는 안쪽을 계속 탐색한다.
function lines(value: unknown, out: string[]): void {
  const node = resolve(value);
  if (Array.isArray(node)) {
    for (const child of node) lines(child, out);
    return;
  }
  if (!isNode(node)) {
    const line = clean(text(node));
    if (line) out.push(line);
    return;
  }
  if (node.type === "p" || node.type === "li") {
    const line = clean(text(node));
    if (line) out.push(line);
    return;
  }
  lines(node.props.children, out);
}

function findSummary(value: unknown): string {
  if (isNode(value) && typeof value.type === "function" && typeof value.props.summary === "string") {
    return value.props.summary;
  }
  const node = resolve(value);
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findSummary(child);
      if (found) return found;
    }
  } else if (isNode(node)) {
    return findSummary(node.props.children);
  }
  return "";
}

function sections(value: unknown, out: PostSection[]): void {
  const node = resolve(value);
  if (Array.isArray(node)) {
    for (const child of node) sections(child, out);
    return;
  }
  if (!isNode(node)) return;
  if (node.type === "section") {
    const children = ([] as unknown[]).concat(node.props.children ?? []);
    const heading = children.map(resolve).find((child) => isNode(child) && child.type === "h4");
    const body: string[] = [];
    for (const child of children) {
      if (resolve(child) !== heading) lines(child, body);
    }
    out.push({ title: clean(text(heading)), lines: body });
    return;
  }
  if (node.type !== Fragment && typeof node.type !== "string") return;
  sections(node.props.children, out);
}

function perLang<T>(make: (lang: DiscordLang) => T): Record<DiscordLang, T> {
  return Object.fromEntries(DISCORD_LANGS.map((lang) => [lang, make(lang)])) as Record<DiscordLang, T>;
}

function buildPosts(): PostInfo[] {
  return [...HOME_POSTS]
    .sort((a, b) => b.id - a.id)
    .slice(0, POST_LIMIT)
    .map((post) => {
      const title = perLang((lang) => clean(text(post.title[lang])));
      const summary = perLang((lang) => clean(findSummary(post.data[lang])));
      const body = perLang((lang) => {
        const out: PostSection[] = [];
        sections(post.data[lang], out);
        return out;
      });
      // 번역이 없는 언어는 한국어 원문으로 채운다.
      return {
        id: post.id,
        type: post.type,
        date: post.date,
        title: perLang((lang) => title[lang] || title.kr),
        summary: perLang((lang) => summary[lang] || summary.kr),
        sections: perLang((lang) => (body[lang].length ? body[lang] : body.kr)),
      };
    });
}

function buildSkillLabels(): Record<string, Localized> {
  const ids = Object.keys(cardDetail.kr.skills) as (keyof typeof cardDetail.kr.skills)[];
  return Object.fromEntries(ids.map((id) => [id, perLang((lang) => cardDetail[lang].skills[id])]));
}

export function render(): string {
  return [
    "// 자동 생성 파일. 직접 고치지 말고 `npm run discord:generate`를 실행한다.",
    "// 원본: frontend/src/datas, frontend/src/posts/homePosts",
    'import type { CharacterInfo, Localized, PostInfo } from "./types.js";',
    "",
    `export const CHARACTERS: CharacterInfo[] = ${JSON.stringify(buildCharacters(), null, 2)};`,
    "",
    `export const POSTS: PostInfo[] = ${JSON.stringify(buildPosts(), null, 2)};`,
    "",
    `export const SKILL_LABELS: Record<string, Localized> = ${JSON.stringify(buildSkillLabels(), null, 2)};`,
    "",
  ].join("\n");
}

const target = fileURLToPath(new URL("../../src/wuwa-bot/data.generated.ts", import.meta.url));

// Windows(core.autocrlf)에서는 생성 파일이 CRLF로 체크아웃되므로 줄바꿈을 맞춰 비교한다.
if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8").replace(/\r\n/g, "\n") !== render()) {
    console.error("data.generated.ts is out of date. Run: npm run discord:generate");
    process.exit(1);
  }
  console.log("data.generated.ts is up to date");
} else {
  writeFileSync(target, render());
  console.log(`wrote ${target}`);
}
