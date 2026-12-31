import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import Fastify from "fastify";
import rateLimit from "@fastify/rate-limit";

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const publicKeyHex = publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex");
process.env.DISCORD_PUBLIC_KEY = publicKeyHex;

const { registerDiscordRoutes } = await import("./discord.js");
const { UserLimiter } = await import("../wuwa-bot/userLimiter.js");
const { COMMAND_DEFINITIONS, findCharacter, searchCharacters, postEmbed, characterEmbed } =
  await import("../wuwa-bot/commands.js");
const { CHARACTERS, POSTS } = await import("../wuwa-bot/data.generated.js");

const app = Fastify();
// 실제 서버와 같은 전역 제한(IP 기준)을 걸어 이 경로가 면제되는지 확인한다.
await app.register(rateLimit, { global: true, max: 2, timeWindow: "1 minute" });
app.post("/other", async (req) => ({ parsed: typeof req.body }));
await registerDiscordRoutes(app, new UserLimiter(2, 60_000));

function signed(body: string, timestamp = String(Math.floor(Date.now() / 1000))) {
  const signature = sign(null, Buffer.from(timestamp + body), privateKey).toString("hex");
  return {
    "content-type": "application/json",
    "x-signature-ed25519": signature,
    "x-signature-timestamp": timestamp,
  };
}

async function send(payload: unknown, headers?: Record<string, string>) {
  const body = JSON.stringify(payload);
  return app.inject({
    method: "POST",
    url: "/api/discord/interactions",
    headers: headers ?? signed(body),
    payload: body,
  });
}

// PING에는 PONG으로 답한다.
let res = await send({ type: 1 });
assert.equal(res.statusCode, 200);
assert.deepEqual(res.json(), { type: 1 });

// 서명이 없거나 틀리면 401. Discord가 주기적으로 틀린 서명을 보내 점검한다.
const pingBody = JSON.stringify({ type: 1 });
assert.equal((await send({ type: 1 }, { "content-type": "application/json" })).statusCode, 401);
assert.equal((await send({ type: 1 }, { ...signed(pingBody), "x-signature-ed25519": "00".repeat(64) })).statusCode, 401);
assert.equal((await send({ type: 1 }, { ...signed(pingBody), "x-signature-ed25519": "zz" })).statusCode, 401);
assert.equal((await send({ type: 1 }, { ...signed(pingBody), "x-signature-timestamp": "1" })).statusCode, 401);
// 서명한 뒤 body가 바뀌면 401.
assert.equal((await send({ type: 2 }, signed(pingBody))).statusCode, 401);
// 공백 하나까지 원본 그대로 검증한다.
const spaced = '{ "type": 1 }';
res = await app.inject({ method: "POST", url: "/api/discord/interactions", headers: signed(spaced), payload: spaced });
assert.deepEqual(res.json(), { type: 1 });

// 자동완성: 한글 이름으로 찾고, 값은 캐릭터 id.
res = await send({
  type: 4, locale: "ko",
  data: { name: "character", options: [{ name: "name", value: "안", focused: true }] },
});
assert.equal(res.json().type, 8);
const choices = res.json().data.choices as { name: string; value: string }[];
assert.ok(choices.some((choice) => choice.value === "anna" && choice.name === "안나"));
assert.ok(choices.length <= 25);
// 빈 입력이면 최신 캐릭터부터 최대 25개.
res = await send({ type: 4, locale: "en-US", data: { name: "character", options: [{ name: "name", value: "", focused: true }] } });
assert.equal(res.json().data.choices.length, Math.min(25, CHARACTERS.length));

// 캐릭터 명령: 언어별 임베드.
res = await send({
  type: 2, locale: "ko", member: { user: { id: "u1" } },
  data: { name: "character", options: [{ name: "name", value: "anna" }] },
});
assert.equal(res.json().type, 4);
let embed = res.json().data.embeds[0];
assert.equal(embed.title, "안나");
assert.equal(embed.url, "https://wuwa.dev/card/anna");
assert.ok(embed.fields.some((field: { value: string }) => field.value.includes("125%")));

// 목록에서 고르지 않고 이름을 직접 입력해도 찾는다.
res = await send({
  type: 2, locale: "en-US", member: { user: { id: "u1" } },
  data: { name: "character", options: [{ name: "name", value: "Anna" }] },
});
assert.equal(res.json().data.embeds[0].title, "Anna");

// 유저당 제한(테스트에서는 분당 2회)을 넘으면 본인에게만 보이는 안내.
res = await send({
  type: 2, locale: "ko", member: { user: { id: "u1" } },
  data: { name: "character", options: [{ name: "name", value: "anna" }] },
});
assert.equal(res.json().data.flags, 64);
assert.equal(res.json().data.embeds, undefined);
// 다른 유저는 영향 없음. DM에서는 user 필드로 온다.
res = await send({ type: 2, locale: "ko", user: { id: "u2" }, data: { name: "update" } });
assert.equal(res.json().data.embeds[0].title, POSTS[0].title.kr);

// 없는 캐릭터와 모르는 명령은 본인에게만 보이는 안내.
res = await send({ type: 2, user: { id: "u3" }, data: { name: "character", options: [{ name: "name", value: "없는캐릭터" }] } });
assert.equal(res.json().data.flags, 64);
res = await send({ type: 2, user: { id: "u4" }, data: { name: "nope" } });
assert.equal(res.json().data.flags, 64);
assert.equal((await send({ type: 99 })).statusCode, 400);

// 전역 IP 제한(테스트 2회)을 훨씬 넘겼어도 이 경로는 막히지 않았고, 다른 경로는 JSON 파싱이 그대로다.
res = await app.inject({ method: "POST", url: "/other", headers: { "content-type": "application/json" }, payload: "{}" });
assert.deepEqual(res.json(), { parsed: "object" });

// 데이터와 Discord 제한.
assert.ok(CHARACTERS.length > 0 && POSTS.length > 0);
assert.equal(new Set(CHARACTERS.map((entry) => entry.id)).size, CHARACTERS.length);
assert.equal(findCharacter("ANNA")?.id, "anna");
assert.equal(findCharacter(""), undefined);
assert.ok(searchCharacters("a").length <= 25);
for (const lang of ["kr", "en", "jp", "zh"] as const) {
  for (const entry of CHARACTERS) {
    embed = characterEmbed(entry, lang);
    assert.ok(embed.title && embed.title.length <= 256, `${entry.id} ${lang} title`);
    for (const field of embed.fields) {
      assert.ok(field.value.length > 0 && field.value.length <= 1024, `${entry.id} ${lang} ${field.name}`);
    }
    assert.ok(!JSON.stringify(embed).includes("undefined"));
  }
  for (const post of POSTS) {
    const postCard = postEmbed(post, lang);
    const total = postCard.title.length + postCard.description.length + postCard.footer.text.length +
      postCard.fields.reduce((sum, field) => sum + field.name.length + field.value.length, 0);
    assert.ok(total <= 6000, `post ${post.id} ${lang} embed size ${total}`);
    assert.ok(postCard.title.length > 0);
  }
}
for (const command of COMMAND_DEFINITIONS) {
  assert.match(command.name, /^[-_\p{L}\p{N}]{1,32}$/u);
  assert.ok(command.description.length <= 100);
}

// 공개키가 없으면 503이고 서버는 정상 기동한다.
delete process.env.DISCORD_PUBLIC_KEY;
const bare = Fastify();
await registerDiscordRoutes(bare);
res = await bare.inject({ method: "POST", url: "/api/discord/interactions", headers: signed(pingBody), payload: pingBody });
assert.equal(res.statusCode, 503);

await app.close();
await bare.close();
console.log("discord route tests passed");
