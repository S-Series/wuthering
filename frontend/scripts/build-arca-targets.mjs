// Generate src/datas/buildTargets/arca.generated.json from arca-snapshot.json.
// The parser (src/datas/buildTargets/arca.parse.ts) is loaded through Vite so it uses
// the real weapon/harmony/character tables instead of copies.
//
//   npm run gen:arca            write the generated file
//   npm run gen:arca -- --check exit 1 if the generated file is out of date
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const dir = fileURLToPath(new URL("../src/datas/buildTargets/", import.meta.url));
const snapshotPath = `${dir}arca-snapshot.json`;
const outPath = `${dir}arca.generated.json`;
const check = process.argv.includes("--check");

const server = await createServer({
  root,
  logLevel: "error",
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
});
let output;
try {
  const { parseArcaSnapshot } = await server.ssrLoadModule("/src/datas/buildTargets/arca.parse.ts");
  const snapshot = JSON.parse(readFileSync(snapshotPath, "utf8"));
  output = `${JSON.stringify(parseArcaSnapshot(snapshot), null, 2)}\n`;
} finally {
  await server.close();
}

if (check) {
  let current = "";
  try { current = readFileSync(outPath, "utf8").replace(/\r\n/g, "\n"); } catch { /* missing file */ }
  if (current !== output) {
    console.error("arca.generated.json is out of date. Run `npm run gen:arca`.");
    process.exit(1);
  }
  console.log("arca.generated.json is up to date.");
} else {
  writeFileSync(outPath, output);
  console.log(`wrote ${outPath}`);
}
