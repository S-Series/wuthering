import "dotenv/config";

import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";
import pLimit from "p-limit";
import { OcrAdmission } from "./services/ocrAdmission.js";

import { getClientKey } from "./utils/clientKey.js";
import { internalHeaders } from "./lib/internalAuth.js";
import { registerRenderRoutes } from "./routes/render.js";
import { registerOcrBatchRoute } from "./routes/ocrBatch.js";
import { registerOcrRoute } from "./routes/ocr.js";
import { registerClientEventRoutes } from "./routes/clientEvent.js";
import { registerUserRoutes } from "./routes/users.js";
import { registerCharacterDataRoutes } from "./routes/characterData.js";
import { registerBoardRoutes } from "./routes/board.js";
import { registerDevAnalyticsRoutes } from "./routes/devAnalytics.js";
import { startDevAnalyticsCollector } from "./services/devAnalyticsDaily.js";
import { flushEventLogs } from "./lib/logEvent.js";
import { getErrorMessage, isAbortError } from "./lib/errors.js";

import {
  CORS_ORIGINS,
  MAX_BYTES,
  OCR_CONCURRENCY,
  OCR_MAX_PENDING,
  OCR_UPSTREAM,
  PORT,
  RENDER_UPSTREAM,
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

  app.get("/health", async () => ({
    ok: true,
    upstream: "gateway server is ready",
  }));

  app.get("/health/ocr", async (_req, reply) => {
    const results = await Promise.all(
      Object.entries(OCR_UPSTREAM).map(async ([lang, baseUrl]) => {
        if (!baseUrl) {
          return {
            lang,
            ok: false,
            upstream: baseUrl,
            error: "upstream url is missing",
          };
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        try {
          const upstream = new URL("/health", baseUrl);
          upstream.searchParams.set("lang", lang);
          const upstreamUrl = upstream.toString();

          const res = await fetch(upstreamUrl, {
            method: "GET",
            headers: internalHeaders("ocr"), redirect: "error",
            signal: controller.signal,
          });

          return {
            lang,
            ok: res.ok,
            status: res.status,
            upstream: upstreamUrl,
          };
        } catch (e) {
          return {
            lang,
            ok: false,
            upstream: baseUrl,
            error: "upstream fetch failed",
            detail: e instanceof Error ? e.message : String(e),
          };
        } finally {
          clearTimeout(timeoutId);
        }
      })
    );

    const allOk = results.every((item) => item.ok);

    return reply.code(200).send({
      ok: allOk,
      results,
    });
  });

  app.post("/api/ocr/wake", async (req, reply) => {
    const q = req.query as { lang?: string };
    const lang = normalizeLang(q.lang);
    const baseUrl = OCR_UPSTREAM[lang] ?? OCR_UPSTREAM.kr;

    if (!baseUrl) {
      return reply.code(500).send({
        ok: false,
        lang,
        error: "upstream url is missing",
      });
    }

    const controller = new AbortController();
    const timeoutMs = 180_000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    const upstream = new URL("/wake", baseUrl);
    upstream.searchParams.set("lang", lang);
    const upstreamUrl = upstream.toString();

    try {
      const res = await fetch(upstreamUrl, {
        method: "GET",
        headers: internalHeaders("ocr"), redirect: "error",
        signal: controller.signal,
      });
      const contentType = res.headers.get("content-type") ?? "";
      const text = await res.text().catch(() => "");
      const body = (() => {
        if (!contentType.includes("application/json")) {
          return { body: text.slice(0, 500) };
        }

        try {
          return JSON.parse(text);
        } catch {
          return { body: text.slice(0, 500) };
        }
      })();

      return reply.code(res.ok ? 200 : 502).send({
        ok: res.ok,
        lang,
        status: res.status,
        upstream: upstreamUrl,
        result: body,
      });
    } catch (e: unknown) {
      const msg = isAbortError(e)
        ? "upstream wake timeout"
        : "upstream wake failed";

      return reply.code(504).send({
        ok: false,
        lang,
        upstream: upstreamUrl,
        error: msg,
        detail: getErrorMessage(e),
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  app.get("/health/render", async (_req, reply) => {
    try {
      const res = await fetch(
        new URL("/render/test", RENDER_UPSTREAM).toString(),
        { method: "GET", headers: internalHeaders("render"), redirect: "error" }
      );

      return {
        ok: res.ok,
        status: res.status,
        upstream: RENDER_UPSTREAM,
      };
    } catch (e) {
      return reply.code(502).send({
        ok: false,
        upstream: RENDER_UPSTREAM,
        error: "upstream fetch failed",
        detail: e instanceof Error ? e.message : String(e),
      });
    }
  });

  registerOcrBatchRoute(app, limitOcr, ocrAdmission);

  registerOcrRoute(app, limitOcr, ocrAdmission);

  await registerRenderRoutes(app);
  await registerClientEventRoutes(app);
  await registerUserRoutes(app);
  await registerCharacterDataRoutes(app);
  await registerBoardRoutes(app);
  registerDevAnalyticsRoutes(app);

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
      return reply.code(502).send({
        error: "youtube api error",
        status: ytRes.status,
        body: text.slice(0, 400),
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

