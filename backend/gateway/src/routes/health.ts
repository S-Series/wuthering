import type { FastifyInstance } from "fastify";
import { OCR_UPSTREAM, RENDER_UPSTREAM, normalizeLang } from "../config/env.js";
import { isAbortError } from "../lib/errors.js";
import { internalHeaders } from "../lib/internalAuth.js";

const HEALTH_TIMEOUT_MS = 5000;

// Responses here are public: upstream URLs, upstream bodies and raw error text stay in the server log.
export function registerHealthRoutes(app: FastifyInstance) {
  app.get("/health", async () => ({
    ok: true,
    upstream: "gateway server is ready",
  }));

  app.get("/health/ocr", async (req, reply) => {
    const results = await Promise.all(
      Object.entries(OCR_UPSTREAM).map(async ([lang, baseUrl]) => {
        if (!baseUrl) {
          return {
            lang,
            ok: false,
            error: "upstream url is missing",
          };
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);

        try {
          const upstream = new URL("/health", baseUrl);
          upstream.searchParams.set("lang", lang);

          const res = await fetch(upstream.toString(), {
            method: "GET",
            headers: internalHeaders("ocr"), redirect: "error",
            signal: controller.signal,
          });

          return {
            lang,
            ok: res.ok,
            status: res.status,
          };
        } catch (e) {
          req.log.warn({ err: e, lang, upstream: baseUrl }, "OCR health check failed");
          return {
            lang,
            ok: false,
            error: "upstream fetch failed",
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
      const text = await res.text().catch(() => "");

      if (!res.ok) {
        req.log.warn(
          { lang, upstream: upstreamUrl, upstreamStatus: res.status, upstreamBody: text.slice(0, 500) },
          "OCR wake upstream error"
        );
      }

      return reply.code(res.ok ? 200 : 502).send({
        ok: res.ok,
        lang,
        status: res.status,
      });
    } catch (e: unknown) {
      const msg = isAbortError(e)
        ? "upstream wake timeout"
        : "upstream wake failed";

      req.log.warn({ err: e, lang, upstream: upstreamUrl }, msg);
      return reply.code(504).send({
        ok: false,
        lang,
        error: msg,
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  app.get("/health/render", async (req, reply) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);

    try {
      const res = await fetch(
        new URL("/render/test", RENDER_UPSTREAM).toString(),
        { method: "GET", headers: internalHeaders("render"), redirect: "error", signal: controller.signal }
      );

      return {
        ok: res.ok,
        status: res.status,
      };
    } catch (e) {
      req.log.warn({ err: e, upstream: RENDER_UPSTREAM }, "render health check failed");
      return reply.code(502).send({
        ok: false,
        error: isAbortError(e) ? "upstream timeout" : "upstream fetch failed",
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });
}
