import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import Fastify from "fastify";

// All upstream/DB traffic is stubbed; these tests never use local credentials.
process.env.OCR_URL = "http://ocr.invalid";
process.env.RENDER_UPSTREAM = "http://render.invalid";
process.env.OCR_INTERNAL_SECRET = "test-ocr-secret-01234567890123456789";
process.env.RENDER_INTERNAL_SECRET = "test-render-secret-0123456789012345";
process.env.SUPABASE_URL = "https://health-test.invalid";
process.env.SUPABASE_SECRET_KEY = "test-key";
delete process.env.CLIENT_IP_SOURCE;
delete process.env.LOG_SECRET;
delete process.env.SUPABASE_LOG_SECRET;
const { validateEnv } = await import("../config/env.js");
const { registerHealthRoutes } = await import("./health.js");
const { safeLogEvent, flushEventLogs } = await import("../lib/logEvent.js");

const secretError = "connect ECONNREFUSED 10.0.0.5:7860";
const secretBody = "Traceback: /srv/app/main.py";
let down = false;
const loggedIpHashes: (string | null)[] = [];
const seenSignals: boolean[] = [];
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, options) => {
  const url = new URL(String(input));
  if (url.hostname === "health-test.invalid") {
    assert.ok(url.pathname.endsWith("/event_logs"));
    loggedIpHashes.push(...JSON.parse(String(options?.body)).map((row: { ip_hash: string | null }) => row.ip_hash));
    return new Response("[]", { status: 201, headers: { "content-type": "application/json" } });
  }
  const service = url.hostname === "ocr.invalid" ? "OCR" : "RENDER";
  assert.equal(new Headers(options?.headers).get("x-internal-secret"), process.env[service + "_INTERNAL_SECRET"]);
  assert.equal(options?.redirect, "error");
  seenSignals.push(options?.signal instanceof AbortSignal);
  if (down) throw new Error(secretError);
  if (url.pathname === "/wake") return new Response(secretBody, { status: 500 });
  return Response.json({ ok: true });
};

const logLines: string[] = [];
const app = Fastify({ logger: { level: "warn", stream: { write: (line: string) => { logLines.push(line); } } } });
registerHealthRoutes(app);
const leaks = (body: string) => /invalid|ECONNREFUSED|Traceback|upstream"\s*:\s*"http|detail/.test(body);
try {
  // Healthy upstreams: status only, no upstream URL.
  const ocr = await app.inject("/health/ocr");
  assert.equal(ocr.statusCode, 200);
  assert.deepEqual(ocr.json().results[0], { lang: "kr", ok: true, status: 200 });
  assert.equal(ocr.json().ok, true);
  assert.equal(ocr.json().results.length, 4);
  const render = await app.inject("/health/render");
  assert.deepEqual(render.json(), { ok: true, status: 200 });
  assert.ok(seenSignals.every(Boolean), "every health fetch, including render, carries a timeout signal");

  // Upstream error body is logged, never returned.
  const wake = await app.inject({ method: "POST", url: "/api/ocr/wake?lang=en" });
  assert.equal(wake.statusCode, 502);
  assert.deepEqual(wake.json(), { ok: false, lang: "en", status: 500 });
  assert.ok(logLines.some(line => line.includes(secretBody) && line.includes("ocr.invalid")));

  // Unreachable upstreams: stable error strings, raw error text only in the server log.
  down = true;
  logLines.length = 0;
  const ocrDown = await app.inject("/health/ocr");
  assert.equal(ocrDown.statusCode, 200);
  assert.deepEqual(ocrDown.json().results[0], { lang: "kr", ok: false, error: "upstream fetch failed" });
  const wakeDown = await app.inject({ method: "POST", url: "/api/ocr/wake" });
  assert.equal(wakeDown.statusCode, 504);
  assert.deepEqual(wakeDown.json(), { ok: false, lang: "kr", error: "upstream wake failed" });
  const renderDown = await app.inject("/health/render");
  assert.equal(renderDown.statusCode, 502);
  assert.deepEqual(renderDown.json(), { ok: false, error: "upstream fetch failed" });
  for (const response of [ocr, render, wake, ocrDown, wakeDown, renderDown]) {
    assert.equal(leaks(response.body), false, response.body);
  }
  assert.equal(logLines.filter(line => line.includes(secretError)).length, 6, "4 OCR langs, wake and render are logged");

  // The IP hash salt has no built-in fallback: startup fails without it and nothing is hashed.
  assert.throws(() => validateEnv(), /LOG_SECRET/);
  safeLogEvent({ service: "gateway", feature: "test", eventName: "test", result: "success", ip: "203.0.113.7" });
  await flushEventLogs();
  assert.deepEqual(loggedIpHashes, [null]);
  process.env.SUPABASE_LOG_SECRET = "test-log-secret";
  validateEnv();
  safeLogEvent({ service: "gateway", feature: "test", eventName: "test", result: "success", ip: "203.0.113.7" });
  await flushEventLogs();
  assert.equal(loggedIpHashes[1], createHash("sha256").update("203.0.113.7:test-log-secret").digest("hex"));
  process.env.LOG_SECRET = "preferred-log-secret";
  safeLogEvent({ service: "gateway", feature: "test", eventName: "test", result: "success", ip: "203.0.113.7" });
  await flushEventLogs();
  assert.equal(loggedIpHashes[2], createHash("sha256").update("203.0.113.7:preferred-log-secret").digest("hex"));
  console.log("PASS: health/wake responses hide upstream URLs and raw errors, health timeouts, required log secret");
} finally {
  globalThis.fetch = originalFetch;
  await app.close();
}
