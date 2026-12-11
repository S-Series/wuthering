import assert from "node:assert/strict";
import Fastify from "fastify";
import admin from "firebase-admin";

// All DB/auth/upstream traffic is stubbed; these tests never use local credentials.
delete process.env.REDIS_URL;
process.env.SUPABASE_URL = "https://inactive-test.invalid";
process.env.SUPABASE_SECRET_KEY = "test-key";
process.env.RENDER_UPSTREAM = "http://render.invalid";
process.env.RENDER_INTERNAL_SECRET = "test-render-secret-0123456789012345";
process.env.RENDER_STATE_STORE = "memory";
admin.initializeApp({ projectId: "inactive-test" });
const { adminAuth } = await import("../lib/firebaseAdmin.js");
Object.defineProperty(adminAuth, "verifyIdToken", { value: async () => ({ uid: "firebase-test" }) });
const { registerCharacterDataRoutes } = await import("./characterData.js");
const { registerRenderRoutes } = await import("./render.js");
const { flushEventLogs } = await import("../lib/logEvent.js");

const userId = "22222222-2222-4222-8222-222222222222";
let status = "active";
let failUsers = false;
const calls: Record<string, number> = {};
const loggedEvents: { status_code: number; message: string | null; user_id: string | null }[] = [];
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, options) => {
  const url = new URL(String(input));
  if (url.hostname === "render.invalid") {
    calls.render = (calls.render ?? 0) + 1;
    return new Response("png", { headers: { "content-type": "image/png" } });
  }
  assert.equal(url.hostname, "inactive-test.invalid");
  const table = url.pathname.split("/").at(-1)!;
  calls[table] = (calls[table] ?? 0) + 1;
  let data: unknown;
  if (table === "users") {
    if (failUsers) return Response.json({ message: "DB failed" }, { status: 500 });
    data = [{ id: userId, firebase_uid: "firebase-test", role: "user", status }];
  } else if (table === "memberships") {
    data = [{ user_id: userId, membership_level: 0, expires_at: null, nickname: "Tester" }];
  } else if (table === "character_data") {
    data = [{ data: { rover: { level: 90 } }, updated_at: "2026-01-01T00:00:00Z" }];
  } else if (table === "merge_character_cloud_data") {
    data = "2026-01-02T00:00:00Z";
  } else if (table === "event_logs") {
    loggedEvents.push(...JSON.parse(String(options?.body)));
    data = [];
  } else throw new Error("Unexpected request " + url.pathname);
  return new Response(JSON.stringify(data), { status: 200, headers: {
    "content-type": "application/json", "content-range": "0-0/1",
  } });
};

const app = Fastify();
await registerCharacterDataRoutes(app);
await registerRenderRoutes(app);
const headers = { authorization: "Bearer test" };
const dataUrl = "/api/character-data";
const renderUrl = "/api/render/card";
const save = { data: { level: 90 }, characterId: "rover" };
// A copy keeps assert's type narrowing away from the live counter.
const seen = (): Record<string, number> => ({ ...calls });
const reset = () => { for (const key of Object.keys(calls)) delete calls[key]; };
try {
  // Missing token: 401 before any DB or upstream work.
  assert.equal((await app.inject(dataUrl)).statusCode, 401);
  assert.deepEqual((await app.inject({ method: "PUT", url: dataUrl, payload: save })).json(), { error: "unauthorized" });
  const anonymousRender = await app.inject({ method: "POST", url: renderUrl, payload: { card: 1 } });
  assert.equal(anonymousRender.statusCode, 401);
  assert.deepEqual(anonymousRender.json(), { error: "unauthorized" });
  assert.deepEqual(seen(), {});

  // Active account: cloud sync and rendering work, without a membership check on sync.
  const loaded = await app.inject({ url: dataUrl, headers });
  assert.equal(loaded.statusCode, 200, loaded.body);
  assert.deepEqual(loaded.json().data, { rover: { level: 90 } });
  const saved = await app.inject({ method: "PUT", url: dataUrl, headers, payload: save });
  assert.equal(saved.statusCode, 200, saved.body);
  assert.deepEqual(seen(), { users: 2, character_data: 1, merge_character_cloud_data: 1 });
  reset();
  const rendered = await app.inject({ method: "POST", url: renderUrl, headers, payload: { card: 1 } });
  assert.equal(rendered.statusCode, 200, rendered.body);
  assert.equal(rendered.headers["x-cache"], "MISS");
  assert.equal(calls.render, 1);
  assert.equal(calls.users, 1, "status check, telemetry id and cooldown share one user lookup");
  reset();

  // Suspended account: 403 before any data access, even for an already cached card.
  status = "Suspended";
  for (const method of ["GET", "PUT"] as const) {
    const denied = await app.inject({ method, url: dataUrl, headers, payload: method === "PUT" ? save : undefined });
    assert.equal(denied.statusCode, 403, denied.body);
    assert.deepEqual(denied.json(), { error: "account inactive" });
  }
  for (const card of [1, 2]) {
    const denied = await app.inject({ method: "POST", url: renderUrl, headers, payload: { card } });
    assert.equal(denied.statusCode, 403, denied.body);
    assert.deepEqual(denied.json(), { error: "account inactive" });
    assert.equal(denied.headers["x-cache"], undefined);
  }
  assert.deepEqual(seen(), { users: 4 }, "inactive accounts reach neither storage nor the renderer");
  const renderStatus = await app.inject({ url: renderUrl + "/status", headers });
  assert.equal(renderStatus.statusCode, 200, "status endpoint is unchanged");
  assert.equal(renderStatus.json().status, "cooldown", "rejected renders hold no lock");
  reset();

  // Status is compared case-insensitively and re-read on every request.
  status = "ACTIVE";
  assert.equal((await app.inject({ url: dataUrl, headers })).statusCode, 200);
  assert.equal((await app.inject({ method: "POST", url: renderUrl, headers, payload: { card: 1 } })).headers["x-cache"], "HIT");
  reset();

  // The account check fails closed when the user lookup itself fails.
  failUsers = true;
  assert.equal((await app.inject({ url: dataUrl, headers })).statusCode, 401);
  const unchecked = await app.inject({ method: "POST", url: renderUrl, headers, payload: { card: 1 } });
  assert.equal(unchecked.statusCode, 503);
  assert.deepEqual(unchecked.json(), { error: "account check failed" });
  assert.deepEqual(seen(), { users: 2 });

  await flushEventLogs();
  const inactiveLogs = loggedEvents.filter(event => event.status_code === 403);
  assert.equal(inactiveLogs.length, 2);
  assert.ok(inactiveLogs.every(event => event.message === "account inactive" && event.user_id === userId));
  console.log("PASS: active accounts pass, inactive accounts get 403 on character-data and render, missing tokens get 401");
} finally {
  globalThis.fetch = originalFetch;
  await app.close();
  await admin.app().delete();
}
