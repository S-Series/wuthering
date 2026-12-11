import type { FastifyInstance, FastifyReply } from "fastify";
import type { LimitFunction } from "p-limit";
import { ALLOWED_MIME, MAX_BYTES, OCR_UPSTREAM, hasAllowedExt, normalizeLang } from "../config/env.js";
import { getClientIp } from "../lib/getClientIp.js";
import { isAbortError } from "../lib/errors.js";
import { internalHeaders } from "../lib/internalAuth.js";
import { safeLogEvent } from "../lib/logEvent.js";
import { cacheStore, createOcrCacheKey } from "../services/cacheStore.js";
import { OcrAdmission } from "../services/ocrAdmission.js";
import { getOptionalSupabaseUserId } from "../services/supabaseUsers.js";

const MAX_PREPROCESSING_LENGTH = 16_384;

/** Sends an OCR body as parsed JSON when possible, otherwise as raw text. */
function sendOcrBody(
  reply: FastifyReply,
  contentType: string,
  body: string,
  cache: "HIT" | "MISS"
) {
  if (contentType.includes("application/json")) {
    try {
      return reply
        .header("content-type", "application/json; charset=utf-8")
        .header("x-cache", cache)
        .send(JSON.parse(body));
    } catch {
      // Upstream claimed JSON but sent something else: fall through and return it raw.
    }
  }

  return reply.header("content-type", contentType).header("x-cache", cache).send(body);
}

export function registerOcrRoute(app: FastifyInstance, limitOcr: LimitFunction, admission: OcrAdmission) {
  app.post("/api/ocr", admission.wrap(async (req, reply, signal) => {
    const startedAt = Date.now();
    const supabaseUserId = await getOptionalSupabaseUserId(req);

    const logOcr = (
      result: "success" | "fail",
      statusCode: number,
      details: { message?: string; meta?: Record<string, unknown> } = {}
    ) =>
      safeLogEvent({
        service: "gateway",
        feature: "ocr",
        eventName: "ocr_request",
        result,
        statusCode,
        durationMs: Date.now() - startedAt,
        userId: supabaseUserId,
        ip: getClientIp(req),
        ...details,
      });

    const part = await req.file();

    if (!part) {
      logOcr("fail", 400, { message: "file missing" });
      return reply.code(400).send({ error: "file missing" });
    }

    if (!part.mimetype || !ALLOWED_MIME.has(part.mimetype)) {
      logOcr("fail", 415, {
        message: "unsupported file type",
        meta: { mimetype: part.mimetype ?? null },
      });
      return reply
        .code(415)
        .send({ error: "unsupported file type", mimetype: part.mimetype });
    }

    if (!hasAllowedExt(part.filename)) {
      logOcr("fail", 415, {
        message: "unsupported file extension",
        meta: { filename: part.filename ?? null },
      });
      return reply
        .code(415)
        .send({ error: "unsupported file extension", filename: part.filename });
    }

    const buf = await part.toBuffer();

    if (buf.length === 0) {
      logOcr("fail", 400, {
        message: "empty file",
        meta: { mimetype: part.mimetype, size: buf.length },
      });
      return reply.code(400).send({ error: "empty file" });
    }

    if (buf.length > MAX_BYTES) {
      logOcr("fail", 413, {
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
    if (preprocessing && preprocessing.length > MAX_PREPROCESSING_LENGTH) {
      return reply.code(400).send({ error: "preprocessing metadata too large" });
    }

    req.log.info(
      { lang: langValue, filename: part.filename, mimetype: part.mimetype, size: buf.length },
      "ocr request"
    );

    const requestMeta = { lang: langValue, mimetype: part.mimetype, size: buf.length };
    const ocrCacheKey = createOcrCacheKey({
      preprocessing,
      lang: langValue,
      mimetype: part.mimetype,
      buffer: buf,
    });

    const cachedOcr = cacheStore.ocr.get(ocrCacheKey);

    if (cachedOcr !== undefined) {
      logOcr("success", 200, { meta: { cache: "HIT", ...requestMeta } });
      return sendOcrBody(reply, cachedOcr.contentType, cachedOcr.body, "HIT");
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
      const msg = isAbortError(e) ? "upstream timeout" : "upstream fetch failed";
      req.log.warn({ err: e }, msg);
      logOcr("fail", 504, { message: msg, meta: { cache: "MISS", ...requestMeta } });
      return reply.code(504).send({ error: msg });
    }

    if (!upstreamRes.ok) {
      req.log.warn(
        { upstreamStatus: upstreamRes.status, upstreamBody: text.slice(0, 2000) },
        "ocr upstream error"
      );
      logOcr("fail", 502, {
        message: "upstream error",
        meta: { cache: "MISS", ...requestMeta, upstreamStatus: upstreamRes.status },
      });
      return reply.code(502).send({
        error: "upstream error",
        upstreamStatus: upstreamRes.status,
      });
    }

    const contentType = upstreamRes.headers.get("content-type") || "text/plain; charset=utf-8";
    cacheStore.ocr.set(ocrCacheKey, { contentType, body: text });

    logOcr("success", 200, { meta: { cache: "MISS", ...requestMeta } });
    return sendOcrBody(reply, contentType, text, "MISS");
  }));
}
