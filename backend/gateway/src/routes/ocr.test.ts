import assert from "node:assert/strict";
import Fastify from "fastify";
import multipart from "@fastify/multipart";
import pLimit from "p-limit";
import { generateKeyPairSync } from "node:crypto";

process.env.OCR_URL = "http://ocr.invalid";
process.env.OCR_INTERNAL_SECRET = "test-ocr-secret-01234567890123456789";
process.env.SUPABASE_URL = "https://ocr-test.invalid";
process.env.SUPABASE_SECRET_KEY = "test-supabase-secret";
process.env.FIREBASE_PROJECT_ID = "ocr-test";
process.env.FIREBASE_CLIENT_EMAIL = "ocr-test@example.invalid";
process.env.FIREBASE_PRIVATE_KEY = generateKeyPairSync("rsa", { modulusLength: 2048 })
  .privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const { registerOcrRoute } = await import("./ocr.js");
const { OcrAdmission } = await import("../services/ocrAdmission.js");
const app = Fastify();
await app.register(multipart, { limits: { files: 1 } });
registerOcrRoute(app, pLimit(1), new OcrAdmission(2));

const originalFetch = globalThis.fetch;
let forwarded = 0;
let upstream: () => Response = () => Response.json({ texts: ["ok"] });
globalThis.fetch = async (url, options) => {
  assert.equal(String(url), "http://ocr.invalid/ocr");
  assert.equal(new Headers(options?.headers).get("x-internal-secret"), process.env.OCR_INTERNAL_SECRET);
  assert.equal(options?.redirect, "error");
  forwarded++;
  return upstream();
};

async function send(content: string, filename = "shot.png", type = "image/png") {
  const form = new FormData();
  form.set("lang", "en");
  form.set("file", new Blob([content], { type }), filename);
  const request = new Request("http://test", { method: "POST", body: form });
  return app.inject({
    method: "POST",
    url: "/api/ocr",
    headers: { "content-type": request.headers.get("content-type")! },
    payload: Buffer.from(await request.arrayBuffer()),
  });
}

try {
  const miss = await send("image-a");
  assert.equal(miss.statusCode, 200, miss.body);
  assert.equal(miss.headers["x-cache"], "MISS");
  assert.deepEqual(miss.json(), { texts: ["ok"] });

  const hit = await send("image-a");
  assert.equal(hit.headers["x-cache"], "HIT");
  assert.deepEqual(hit.json(), { texts: ["ok"] });
  assert.equal(forwarded, 1);

  upstream = () => new Response("not json", { headers: { "content-type": "application/json" } });
  const raw = await send("image-b");
  assert.equal(raw.statusCode, 200);
  assert.equal(raw.body, "not json");

  upstream = () => new Response("boom", { status: 500 });
  const failed = await send("image-c");
  assert.equal(failed.statusCode, 502);
  assert.deepEqual(failed.json(), { error: "upstream error", upstreamStatus: 500 }, "upstream bodies stay server-side");

  upstream = () => { throw new Error("connect ECONNREFUSED 10.0.0.5:7860"); };
  const unreachable = await send("image-d");
  assert.equal(unreachable.statusCode, 504);
  assert.deepEqual(unreachable.json(), { error: "upstream fetch failed" }, "raw error text stays server-side");
  upstream = () => Response.json({ texts: ["ok"] });

  assert.equal((await send("x", "shot.txt", "text/plain")).statusCode, 415);
  assert.equal((await send("x", "shot.gif")).statusCode, 415);
  assert.equal((await send("")).statusCode, 400);
  console.log("PASS: single OCR forwarding, cache hit/miss, raw fallback, sanitized upstream errors and upload validation");
} finally {
  globalThis.fetch = originalFetch;
  await app.close();
}
