import type { FastifyInstance } from "fastify";
import type { LimitFunction } from "p-limit";
import { ALLOWED_MIME, MAX_BYTES, OCR_UPSTREAM, normalizeLang } from "../config/env.js";
import { OcrAdmission } from "../services/ocrAdmission.js";
import { internalHeaders } from "../lib/internalAuth.js";

const IDS = ["name", "cost", "main_1", "main_2", "sub_1", "sub_2", "sub_3", "sub_4", "sub_5"];

export function registerOcrBatchRoute(app: FastifyInstance, limitOcr: LimitFunction, admission = new OcrAdmission(4)) {
  app.post("/api/ocr/batch", admission.wrap(async (req, reply, signal) => {
    const files = new Map<string, { buffer: Buffer; type: string }>();
    let lang = "kr", total = 0, compareRaw = false;
    for await (const part of req.parts({ limits: { files: 9, fields: 2, parts: 11, fileSize: MAX_BYTES } })) {
      if (part.type === "field") {
        if (part.fieldname === "compare_raw") {
          if (!["true", "false"].includes(String(part.value))) return reply.code(400).send({ error: "Invalid raw comparison flag" });
          compareRaw = String(part.value) === "true";
          continue;
        }
        if (part.fieldname !== "lang") return reply.code(400).send({ error: "Unexpected field" });
        lang = String(part.value);
        continue;
      }
      const id = part.filename.replace(/\.png$/, "");
      if (part.fieldname !== "files" || !IDS.includes(id) || files.has(id) || !ALLOWED_MIME.has(part.mimetype)) {
        return reply.code(400).send({ error: "Invalid or duplicate OCR region" });
      }
      const buffer = await part.toBuffer();
      total += buffer.length;
      if (!buffer.length || total > MAX_BYTES) return reply.code(413).send({ error: "Invalid batch size" });
      files.set(id, { buffer, type: part.mimetype });
    }
    if (files.size !== 9) return reply.code(400).send({ error: "Expected nine OCR regions" });
    const safeLang = normalizeLang(lang);
    const form = new FormData();
    form.set("lang", safeLang);
    if (compareRaw) form.set("compare_raw", "true");
    for (const id of IDS) {
      const file = files.get(id)!;
      form.append("files", new File([new Uint8Array(file.buffer)], `${id}.png`, { type: file.type }));
    }
    try {
      return await limitOcr(async () => {
        signal.throwIfAborted();
        const response = await fetch(new URL("/ocr/batch", OCR_UPSTREAM[safeLang] ?? OCR_UPSTREAM.kr), {
          method: "POST", body: form, signal, headers: internalHeaders("ocr"), redirect: "error",
        });
        const body = await response.text();
        if (!response.ok) {
          // Upstream error bodies can carry internal detail; the client only gets the status.
          req.log.warn({ upstreamStatus: response.status, upstreamBody: body.slice(0, 2000) }, "Batch OCR upstream error");
          return reply.code(response.status).send({ error: "OCR upstream error", upstreamStatus: response.status });
        }
        return reply.code(response.status).type("application/json").send(body);
      });
    } catch (error) {
      req.log.error({ err: error }, "Batch OCR upstream failed");
      return reply.code(signal.aborted ? 504 : 502).send({ error: "OCR upstream unavailable" });
    }
  }));
}
