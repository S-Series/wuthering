// 슬래시 명령을 Discord에 등록한다. 명령 정의가 바뀔 때만 실행하면 된다.
// 실행: npm run discord:register
//   DISCORD_GUILD_ID를 주면 그 서버에만 등록한다(즉시 반영, 테스트용).
//   없으면 전역 등록이다(모든 서버, 반영에 시간이 걸릴 수 있음).
import { COMMAND_DEFINITIONS } from "../../src/wuwa-bot/commands";
import { discordApi, requireEnv } from "./api";

const applicationId = requireEnv("DISCORD_APPLICATION_ID");
const guildId = (process.env.DISCORD_GUILD_ID ?? "").trim();
const path = guildId
  ? `/applications/${applicationId}/guilds/${guildId}/commands`
  : `/applications/${applicationId}/commands`;

if (process.argv.includes("--dry-run")) {
  console.log(`PUT ${path}`);
  console.log(JSON.stringify(COMMAND_DEFINITIONS, null, 2));
} else {
  const result = (await discordApi("PUT", path, COMMAND_DEFINITIONS)) as { name: string }[];
  console.log(`registered ${result.length} commands (${guildId ? `guild ${guildId}` : "global"}): ${result.map((c) => c.name).join(", ")}`);
}
