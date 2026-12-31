// 사이트 업데이트 내역을 공지 채널에 올린다.
// 실행: npm run discord:announce -- [--post <id>] [--lang kr|en|jp|zh] [--publish] [--dry-run]
//   --post     올릴 공지 id. 생략하면 가장 최근 공지.
//   --publish  올린 글을 "게시"해서 이 채널을 팔로우한 다른 서버에도 전달한다(공지 채널에서만 가능).
//   --dry-run  Discord에 보내지 않고 보낼 내용만 출력한다.
import { postEmbed } from "../../src/wuwa-bot/commands";
import { POSTS } from "../../src/wuwa-bot/data.generated";
import { DISCORD_LANGS, type DiscordLang } from "../../src/wuwa-bot/types";
import { discordApi, requireEnv } from "./api";

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

const langArg = arg("--lang") ?? "kr";
if (!(DISCORD_LANGS as readonly string[]).includes(langArg)) {
  throw new Error(`--lang must be one of ${DISCORD_LANGS.join(", ")}`);
}
const lang = langArg as DiscordLang;

const postArg = arg("--post");
const post = postArg === undefined ? POSTS[0] : POSTS.find((entry) => entry.id === Number(postArg));
if (!post) {
  throw new Error(`post ${postArg ?? "(latest)"} not found. Available ids: ${POSTS.map((entry) => entry.id).join(", ")}`);
}

const payload = { embeds: [postEmbed(post, lang)], allowed_mentions: { parse: [] } };

if (process.argv.includes("--dry-run")) {
  console.log(JSON.stringify(payload, null, 2));
} else {
  const channelId = requireEnv("DISCORD_ANNOUNCE_CHANNEL_ID");
  const message = (await discordApi("POST", `/channels/${channelId}/messages`, payload)) as { id: string };
  console.log(`posted message ${message.id} (post ${post.id}, ${lang})`);
  if (process.argv.includes("--publish")) {
    await discordApi("POST", `/channels/${channelId}/messages/${message.id}/crosspost`);
    console.log("published to following servers");
  }
}
