const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const path = require("node:path");
const exportsObject = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname, "../src/components/features/Card/Echo/Ocr/echoOcr.live.ts"), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, { exports: exportsObject, setTimeout, clearTimeout });
const { signatureDiff, echoResultKey, sleep, LIVE_SETTLED_DIFF, LIVE_SAME_DIFF } = exportsObject;

const SIZE = 256 * 256;
const panel = () => new Uint8Array(SIZE).fill(30);

test("an unchanged panel with slight capture noise counts as settled and as the same echo", () => {
  const a = panel(), b = panel();
  for (let i = 0; i < SIZE; i += 7) b[i] += 12;
  assert.equal(signatureDiff(a, b), 0);
  assert.ok(signatureDiff(a, b) < LIVE_SAME_DIFF);
});

test("a few changed text rows are a new echo but still a settled screen", () => {
  const a = panel(), b = panel();
  // Five substat values: about 20x8 pixels each at signature size.
  for (let row = 0; row < 5; row++) for (let y = 0; y < 8; y++) for (let x = 0; x < 20; x++) b[(120 + row * 20 + y) * 256 + 200 + x] = 220;
  const diff = signatureDiff(a, b);
  assert.ok(diff > LIVE_SAME_DIFF, String(diff));
  assert.ok(diff < LIVE_SETTLED_DIFF, String(diff));
});

test("a screen transition is not settled, and mismatched sizes never match", () => {
  const a = panel(), b = panel().fill(120, 0, SIZE / 2);
  assert.ok(signatureDiff(a, b) > LIVE_SETTLED_DIFF);
  assert.equal(signatureDiff(a, new Uint8Array(4)), 1);
  assert.equal(signatureDiff(new Uint8Array(0), new Uint8Array(0)), 1);
});

test("the result key separates echoes by id, cost, set and options", () => {
  const base = { echoId: "A25", echoName: "Polemos", cost: 4, setId: "Thorns", echoStats: [["critRate", 22], ["atk", 150]] };
  assert.equal(echoResultKey(base), echoResultKey({ ...base, echoName: "폴레모스" }));
  assert.notEqual(echoResultKey(base), echoResultKey({ ...base, echoStats: [["critRate", 22], ["atk", 140]] }));
  assert.notEqual(echoResultKey(base), echoResultKey({ ...base, setId: "Tomorrow" }));
  assert.equal(echoResultKey({ ...base, setId: undefined }), echoResultKey({ ...base, setId: null }));
});

test("sleep ends early when aborted", async () => {
  const controller = new AbortController();
  const startedAt = Date.now();
  const pending = sleep(5_000, controller.signal);
  controller.abort();
  await pending;
  await sleep(5_000, controller.signal);
  assert.ok(Date.now() - startedAt < 1_000);
});
