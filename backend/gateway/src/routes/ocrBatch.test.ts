import assert from "node:assert/strict";
import Fastify from "fastify";
import multipart from "@fastify/multipart";
import pLimit from "p-limit";

process.env.OCR_URL = "http://ocr.invalid";
process.env.OCR_INTERNAL_SECRET = "test-ocr-secret-01234567890123456789";
const { registerOcrBatchRoute } = await import("./ocrBatch.js");
const app = Fastify();
await app.register(multipart, { limits: { files: 1 } });
registerOcrBatchRoute(app, pLimit(1));
const ids = ["name", "cost", "main_1", "main_2", "sub_1", "sub_2", "sub_3", "sub_4", "sub_5"];
const originalFetch = globalThis.fetch;
let forwarded = 0;
let expectedCompareRaw: string | null = null;
let upstreamFailure: Response | undefined;
globalThis.fetch = async (url, options) => {
  assert.equal(String(url), "http://ocr.invalid/ocr/batch");
  assert.equal(new Headers(options?.headers).get("x-internal-secret"), process.env.OCR_INTERNAL_SECRET);
  assert.equal(options?.redirect, "error");
  const form = options!.body as FormData;
  assert.equal(form.get("lang"), "en");
  assert.equal(form.get("compare_raw"), expectedCompareRaw);
  assert.deepEqual(form.getAll("files").map(file => (file as File).name), ids.map(id => `${id}.png`));
  forwarded++;
  if (upstreamFailure) return upstreamFailure;
  return Response.json({ success: true, regions: ids.map(id => ({ id, success: true, texts: [] })) });
};
async function send(names: string[], compareRaw?: string) {
  const form = new FormData();
  for (const id of names) form.append("files", new Blob(["image"], { type: "image/png" }), `${id}.png`);
  form.set("lang", "en");
  if (compareRaw !== undefined) form.set("compare_raw", compareRaw);
  const request = new Request("http://test", { method: "POST", body: form });
  return app.inject({ method: "POST", url: "/api/ocr/batch", headers: { "content-type": request.headers.get("content-type")! }, payload: Buffer.from(await request.arrayBuffer()) });
}
try {
  const ok = await send([...ids].reverse());
  assert.equal(ok.statusCode, 200, ok.body);
  assert.equal(ok.json().regions.length, 9);
  assert.equal((await send(ids.slice(1))).statusCode, 400);
  assert.equal((await send([...ids.slice(1), "cost"])).statusCode, 400);
  assert.equal((await send([...ids, "extra"])).statusCode, 413);
  assert.equal(forwarded, 1);
  expectedCompareRaw = "true";
  assert.equal((await send(ids, "true")).statusCode, 200);
  assert.equal((await send(ids, "invalid")).statusCode, 400);
  assert.equal(forwarded, 2);
  upstreamFailure = Response.json({ detail: "Internal authentication is not configured" }, { status: 503 });
  const failed = await send(ids, "true");
  assert.equal(failed.statusCode, 503);
  assert.deepEqual(failed.json(), { error: "OCR upstream error", upstreamStatus: 503 });
  console.log("PASS: nine-file multipart forwarding, canonical order, missing/duplicate/extra rejection, sanitized upstream errors");
} finally {
  globalThis.fetch = originalFetch;
  await app.close();
}
