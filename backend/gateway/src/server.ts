import "dotenv/config";

import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";
import pLimit from "p-limit";
import { OcrAdmission } from "./services/ocrAdmission.js";

import { getClientKey } from "./utils/clientKey.js";
import { registerHealthRoutes } from "./routes/health.js";
import { registerRenderRoutes } from "./routes/render.js";
import { registerOcrBatchRoute } from "./routes/ocrBatch.js";
import { registerOcrRoute } from "./routes/ocr.js";
import { registerClientEventRoutes } from "./routes/clientEvent.js";
import { registerUserRoutes } from "./routes/users.js";
import { registerCharacterDataRoutes } from "./routes/characterData.js";
import { registerBoardRoutes } from "./routes/board.js";
import { registerDevAnalyticsRoutes } from "./routes/devAnalytics.js";
import { registerDiscordRoutes } from "./routes/discord.js";
import { startDevAnalyticsCollector } from "./services/devAnalyticsDaily.js";
import { flushEventLogs } from "./lib/logEvent.js";
import { isAbortError } from "./lib/errors.js";

import {
  CORS_ORIGINS,
  MAX_BYTES,
  OCR_CONCURRENCY,
  OCR_MAX_PENDING,
  PORT,
  YOUTUBE_PLAYLISTS,
  normalizeLang,
  normalizeType,
  validateEnv,
} from "./config/env.js";

import {
  cacheStore,
  createYoutubeLatestCacheKey,
  type YoutubeLatestCacheValue,
} from "./services/cacheStore.js";

type YoutubePlaylistItemsResponse = {
  items?: Array<{
    snippet?: {
      resourceId?: {
        videoId?: string;
      };
      title?: string;
      thumbnails?: {
        high?: { url?: string };
        medium?: { url?: string };
        default?: { url?: string };
      };
      publishedAt?: string;
    };
  }>;
};

async function main() {
  validateEnv();

  const app = Fastify({ logger: true, requestTimeout: 180_000 });
  app.addHook("onClose", async () => { await flushEventLogs(); });
  const limitOcr = pLimit(OCR_CONCURRENCY);
  const ocrAdmission = new OcrAdmission(OCR_CONCURRENCY + OCR_MAX_PENDING);

  app.addHook("onRequest", async (req, reply) => {
    reply.header("x-request-id", req.id);
  });

  await app.register(multipart, {
    limits: {
      files: 1,
      fileSize: MAX_BYTES,
    },
  });

  await app.register(rateLimit, {
    global: true,
    max: 30,
    timeWindow: "1 minute",
    keyGenerator: (req) => getClientKey(req),
  });

  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (CORS_ORIGINS.includes("*")) return cb(null, true);
      cb(null, CORS_ORIGINS.includes(origin));
    },
    credentials: true,
    maxAge: 600,
    exposedHeaders: ["x-request-id", "x-cache", "x-cache-store", "server-timing", "etag", "retry-after"],
  });

  registerHealthRoutes(app);

  registerOcrBatchRoute(app, limitOcr, ocrAdmission);

  registerOcrRoute(app, limitOcr, ocrAdmission);

  await registerRenderRoutes(app);
  await registerClientEventRoutes(app);
  await registerUserRoutes(app);
  await registerCharacterDataRoutes(app);
  await registerBoardRoutes(app);
  registerDevAnalyticsRoutes(app);
  await registerDiscordRoutes(app);

  app.get("/api/youtube/latest", async (req, reply) => {
    const q = req.query as { lang?: string; type?: string };

    const lang = normalizeLang(q.lang);
    const type = normalizeType(q.type);

    const cacheKey = createYoutubeLatestCacheKey({ lang, type });
    const cachedYoutube = cacheStore.youtubeLatest.get(cacheKey);

    if (cachedYoutube !== undefined) {
      return reply.header("x-cache", "HIT").send(cachedYoutube);
    }

    const apiKey = process.env.YOUTUBE_API_KEY;

    if (!apiKey) {
      return reply.code(500).send({ error: "YOUTUBE_API_KEY missing" });
    }

    const playlistId = YOUTUBE_PLAYLISTS[lang][type];

    if (!playlistId) {
      return reply.code(500).send({ error: "playlistId missing", lang, type });
    }

    const url = new URL("https://www.googleapis.com/youtube/v3/playlistItems");

    url.searchParams.set("part", "snippet");
    url.searchParams.set("playlistId", playlistId);
    url.searchParams.set("maxResults", "1");
    url.searchParams.set("key", apiKey);

    let ytRes: Response;
    let text = "";

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10_000);

    try {
      ytRes = await fetch(url.toString(), {
        signal: controller.signal,
      });
      text = await ytRes.text();
    } catch (error: unknown) {
      const isTimeout = isAbortError(error);

      return reply.code(isTimeout ? 504 : 502).send({
        error: isTimeout ? "youtube fetch timeout" : "youtube fetch failed",
        requestId: req.id,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!ytRes.ok) {
      req.log.warn({ upstreamStatus: ytRes.status, upstreamBody: text.slice(0, 400), lang, type }, "youtube api error");
      return reply.code(502).send({
        error: "youtube api error",
        status: ytRes.status,
        lang,
        type,
      });
    }

    let data: YoutubePlaylistItemsResponse;

    try {
      data = JSON.parse(text) as YoutubePlaylistItemsResponse;
    } catch {
      return reply.code(502).send({ error: "youtube invalid json" });
    }

    const item = data?.items?.[0]?.snippet;

    if (!item) {
      cacheStore.youtubeLatest.set(cacheKey, null);

      return reply.header("x-cache", "MISS").send(null);
    }

    const latest: YoutubeLatestCacheValue = {
      videoId: item.resourceId?.videoId ?? "",
      title: item.title ?? "",
      thumbnail:
        item.thumbnails?.high?.url ??
        item.thumbnails?.medium?.url ??
        item.thumbnails?.default?.url ??
        "",
      publishedAt: item.publishedAt ?? "",
    };

    cacheStore.youtubeLatest.set(cacheKey, latest);

    return reply.header("x-cache", "MISS").send(latest);
  });

  await app.listen({ port: PORT, host: "0.0.0.0" });
  startDevAnalyticsCollector(app.log);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

