import "dotenv/config";

const API_BASE = "https://discord.com/api/v10";

export function requireEnv(name: string): string {
  const value = (process.env[name] ?? "").trim();
  if (!value) throw new Error(`${name} is missing`);
  return value;
}

// 봇 토큰은 이 스크립트들에서만 쓴다. 게이트웨이 서버에는 넣지 않는다.
export async function discordApi(method: string, path: string, body?: unknown): Promise<unknown> {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      authorization: `Bot ${requireEnv("DISCORD_BOT_TOKEN")}`,
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Discord API ${method} ${path} failed: ${response.status} ${text.slice(0, 500)}`);
  }
  return text ? JSON.parse(text) : null;
}
