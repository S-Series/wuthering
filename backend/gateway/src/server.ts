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
import { registerClientEventRoutes } from "./routes/clientEvent.js";
import { registerUserRoutes } from "./routes/users.js";
import { registerCharacterDataRoutes } from "./routes/characterData.js";
import { registerBoardRoutes } from "./routes/board.js";
import { registerDevAnalyticsRoutes } from "./routes/devAnalytics.js";
import { registerDiscordRoutes } from "./routes/discord.js";
import { startDevAnalyticsCollector } from "./services/devAnalyticsDaily.js";
import { getClientIp } from "./lib/getClientIp.js";
import { safeLogEvent, flushEventLogs } from "./lib/logEvent.js";
import { getErrorMessage, isAbortError } from "./lib/errors.js";
import { getOptionalSupabaseUserId } from "./services/supabaseUsers.js";

import {
  ALLOWED_MIME,
  CORS_ORIGINS,
  MAX_BYTES,
  OCR_CONCURRENCY,
  OCR_MAX_PENDING,
  OCR_UPSTREAM,
  PORT,
  RENDER_UPSTREAM,
  YOUTUBE_PLAYLISTS,
  hasAllowedExt,
  normalizeLang,
  normalizeType,
  validateEnv,
} from "./config/env.js";

import {
  cacheStore,
  createOcrCacheKey,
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

  app.post("/api/ocr", ocrAdmission.wrap(async (req, reply, signal) => {
    const startedAt = Date.now();
    const supabaseUserId = await getOptionalSupabaseUserId(req);
    const part = await req.file();

    if (!part) {
      safeLogEvent({
        service: "gateway",
        feature: "ocr",
        eventName: "ocr_request",
        result: "fail",
        statusCode: 400,
        durationMs: Date.now() - startedAt,
        userId: supabaseUserId,
        ip: getClientIp(req),
        message: "file missing",
      });
      return reply.code(400).send({ error: "file missing" });
    }

    if (!part.mimetype || !ALLOWED_MIME.has(part.mimetype)) {
      safeLogEvent({
        service: "gateway",
        feature: "ocr",
        eventName: "ocr_request",
        result: "fail",
        statusCode: 415,
        durationMs: Date.now() - startedAt,
        userId: supabaseUserId,
        ip: getClientIp(req),
        message: "unsupported file type",
        meta: { mimetype: part.mimetype ?? null },
      });
      return reply
        .code(415)
        .send({ error: "unsupported file type", mimetype: part.mimetype });
    }

    if (!hasAllowedExt(part.filename)) {
      safeLogEvent({
        service: "gateway",
        feature: "ocr",
        eventName: "ocr_request",
        result: "fail",
        statusCode: 415,
        durationMs: Date.now() - startedAt,
        userId: supabaseUserId,
        ip: getClientIp(req),
        message: "unsupported file extension",
        meta: { filename: part.filename ?? null },
      });
      return reply
        .code(415)
        .send({ error: "unsupported file extension", filename: part.filename });
    }

    const buf = await part.toBuffer();

    if (buf.length === 0) {
      safeLogEvent({
        service: "gateway",
        feature: "ocr",
        eventName: "ocr_request",
        result: "fail",
        statusCode: 400,
        durationMs: Date.now() - startedAt,
        userId: supabaseUserId,
        ip: getClientIp(req),
        message: "empty file",
        meta: { mimetype: part.mimetype, size: buf.length },
      });
      return reply.code(400).send({ error: "empty file" });
    }

    if (buf.length > MAX_BYTES) {
      safeLogEvent({
        service: "gateway",
        feature: "ocr",
        eventName: "ocr_request",
        result: "fail",
        statusCode: 413,
        durationMs: Date.now() - startedAt,
        userId: supabaseUserId,
        ip: getClientIp(req),
        message: "file too large",
        meta: { mimetype: part.mimetype, size: buf.length },
      });
      return reply.code(413).send({ error: "file too large", size: buf.length });
    }

    const langRaw =
      (part.fields?.lang && "value" in part.fields.lang
        ? String(part.fields.lang.value)
        : undefined) ?? "unknown";

    const langValue = normalizeLang(langRaw);

    const preprocessingField = part.fields?.preprocessing;
    const preprocessing = preprocessingField && "value" in preprocessingField
      ? String(preprocessingField.value) : undefined;
    if (preprocessing && preprocessing.length > 16_384) {
      return reply.code(400).send({ error: "preprocessing metadata too large" });
    }

    req.log.info(
      { lang: langValue, filename: part.filename, mimetype: part.mimetype, size: buf.length },
      "ocr request"
    );

    const ocrCacheKey = createOcrCacheKey({
      preprocessing,
      lang: langValue,
      mimetype: part.mimetype,
      buffer: buf,
    });

    const cachedOcr = cacheStore.ocr.get(ocrCacheKey);

    if (cachedOcr !== undefined) {
      safeLogEvent({
        service: "gateway",
        feature: "ocr",
        eventName: "ocr_request",
        result: "success",
        statusCode: 200,
        durationMs: Date.now() - startedAt,
        userId: supabaseUserId,
        ip: getClientIp(req),
        meta: {
          cache: "HIT",
          lang: langValue,
          mimetype: part.mimetype,
          size: buf.length,
        },
      });

      if (cachedOcr.contentType.includes("application/json")) {
        try {
          return reply
            .header("content-type", "application/json; charset=utf-8")
            .header("x-cache", "HIT")
            .send(JSON.parse(cachedOcr.body));
        } catch {
          return reply
            .header("content-type", cachedOcr.contentType)
            .header("x-cache", "HIT")
            .send(cachedOcr.body);
        }
      }

      return reply
        .header("content-type", cachedOcr.contentType)
        .header("x-cache", "HIT")
        .send(cachedOcr.body);
    }

    const form = new FormData();

    form.set(
      "file",
      new File([new Uint8Array(buf)], part.filename ?? "upload.png", {
        type: part.mimetype ?? "application/octet-stream",
      })
    );

    form.set("lang", langValue);
    if (preprocessing) form.set("preprocessing", preprocessing);

    const upstreamUrl = new URL(
      "/ocr",
      OCR_UPSTREAM[langValue] ?? OCR_UPSTREAM.kr
    ).toString();

    let upstreamRes: Response;
    let text: string;

    try {
      const result = await limitOcr(async () => {
        signal.throwIfAborted();
        const response = await fetch(upstreamUrl, { method: "POST", body: form, signal, headers: internalHeaders("ocr"), redirect: "error" });
        // Hold both the concurrency slot and timeout through body consumption.
        return { response, text: await response.text() };
      });
      upstreamRes = result.response;
      text = result.text;
    } catch (e: unknown) {
      const msg = isAbortError(e)
        ? "upstream timeout"
        : "upstream fetch failed";

      safeLogEvent({
        service: "gateway",
        feature: "ocr",
        eventName: "ocr_request",
        result: "fail",
        statusCode: 504,
        durationMs: Date.now() - startedAt,
        userId: supabaseUserId,
        ip: getClientIp(req),
        message: msg,
        meta: {
          cache: "MISS",
          lang: langValue,
          mimetype: part.mimetype,
          size: buf.length,
        },
      });

      return reply
        .code(504)
        .send({ error: msg, detail: getErrorMessage(e) });
    }

    const contentType = upstreamRes.headers.get("content-type") ?? "";

    if (!upstreamRes.ok) {
      safeLogEvent({
        service: "gateway",
        feature: "ocr",
        eventName: "ocr_request",
        result: "fail",
        statusCode: 502,
        durationMs: Date.now() - startedAt,
        userId: supabaseUserId,
        ip: getClientIp(req),
        message: "upstream error",
        meta: {
          cache: "MISS",
          lang: langValue,
          mimetype: part.mimetype,
          size: buf.length,
          upstreamStatus: upstreamRes.status,
        },
      });

      return reply.code(502).send({
        error: "upstream error",
        upstreamStatus: upstreamRes.status,
        upstreamBody: text.slice(0, 2000),
      });
    }

    const safeContentType = contentType || "text/plain; charset=utf-8";

    cacheStore.ocr.set(ocrCacheKey, {
      contentType: safeContentType,
      body: text,
    });

    safeLogEvent({
      service: "gateway",
      feature: "ocr",
      eventName: "ocr_request",
      result: "success",
      statusCode: 200,
      durationMs: Date.now() - startedAt,
      userId: supabaseUserId,
      ip: getClientIp(req),
      meta: {
        cache: "MISS",
        lang: langValue,
        mimetype: part.mimetype,
        size: buf.length,
      },
    });

    if (contentType.includes("application/json")) {
      try {
        return reply
          .header("content-type", "application/json; charset=utf-8")
          .header("x-cache", "MISS")
          .send(JSON.parse(text));
      } catch {
        // JSON ?뚯떛 ?ㅽ뙣 ??raw 諛섑솚
      }
    }

    return reply
      .header("content-type", safeContentType)
      .header("x-cache", "MISS")
      .send(text);
  }));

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

