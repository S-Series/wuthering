import type { FastifyInstance } from "fastify";
import {
  InteractionType,
  ResponseType,
  handleAutocomplete,
  handleCommand,
  interactionUserId,
  rateLimitedResponse,
  type Interaction,
} from "../wuwa-bot/commands.js";
import { UserLimiter } from "../wuwa-bot/userLimiter.js";
import { parseDiscordPublicKey, verifyDiscordSignature } from "../wuwa-bot/verify.js";

const MAX_BODY_BYTES = 64 * 1024;

// Discord Interactions Endpoint. 상시 접속 없이 Discord가 보내는 HTTP 요청만 처리한다.
// DISCORD_PUBLIC_KEY가 없으면 503을 돌려주고 나머지 게이트웨이 기능에는 영향을 주지 않는다.
export async function registerDiscordRoutes(
  app: FastifyInstance,
  limiter = new UserLimiter(20, 60_000),
) {
  const publicKey = parseDiscordPublicKey(process.env.DISCORD_PUBLIC_KEY);
  if (process.env.DISCORD_PUBLIC_KEY && !publicKey) {
    app.log.warn("DISCORD_PUBLIC_KEY is not a 64-character hex string; Discord route disabled");
  }

  await app.register(async (scope) => {
    // 서명 검증에는 파싱 전 원본 바이트가 필요해서 이 경로만 JSON을 Buffer로 받는다.
    scope.addContentTypeParser(
      "application/json",
      { parseAs: "buffer", bodyLimit: MAX_BODY_BYTES },
      (_req, body, done) => done(null, body),
    );

    scope.post("/api/discord/interactions", { config: { rateLimit: false } }, async (req, reply) => {
      if (!publicKey) return reply.code(503).send({ error: "discord not configured" });

      const rawBody = Buffer.isBuffer(req.body) ? req.body : null;
      const valid = rawBody !== null && verifyDiscordSignature(
        publicKey,
        req.headers["x-signature-ed25519"],
        req.headers["x-signature-timestamp"],
        rawBody,
      );
      if (!valid) return reply.code(401).send({ error: "invalid request signature" });

      let interaction: Interaction;
      try {
        interaction = JSON.parse(rawBody.toString("utf8")) as Interaction;
      } catch {
        return reply.code(400).send({ error: "invalid json body" });
      }
      if (!interaction || typeof interaction !== "object") {
        return reply.code(400).send({ error: "invalid json body" });
      }

      switch (interaction.type) {
        case InteractionType.Ping:
          return reply.send({ type: ResponseType.Pong });
        case InteractionType.Autocomplete:
          return reply.send(handleAutocomplete(interaction));
        case InteractionType.Command:
          if (!limiter.allow(interactionUserId(interaction))) {
            return reply.send(rateLimitedResponse(interaction));
          }
          return reply.send(handleCommand(interaction));
        default:
          return reply.code(400).send({ error: "unsupported interaction type" });
      }
    });
  });
}
