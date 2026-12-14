// Synthetic OCR text for en / jp / zh fed through the production resolver with the real game data.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const SRC = path.join(__dirname, "../src");
const stubs = { "@techstark/opencv-js/dist/opencv.js?url": { default: "/opencv.js" } };
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file);
  const exports = {};
  cache.set(file, exports);
  const source = fs.readFileSync(file, "utf8").replaceAll("import.meta.env", "({ BASE_URL: '/' })");
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, {
    exports, console, URL, location: { href: "http://localhost/" },
    require: id => {
      if (id in stubs) return stubs[id];
      if (id.startsWith("@/")) return load(path.join(SRC, id.slice(2) + ".ts"));
      if (id.startsWith("./")) return load(path.join(path.dirname(file), id.slice(2) + ".ts"));
      return require(id);
    },
  }, { filename: file });
  return exports;
}
const api = name => load(path.join(SRC, "api", name + ".ts"));

const { ECHO_CANDIDATES, getEchoCost } = load(path.join(SRC, "datas/echos.ts"));
const { statKind, costValue } = api("ocr.crosscheck");
const { resolveBatchOcr, matchEchoName } = api("ocr.batch.resolve");
const { statTemplates, resolveMatchedStat } = api("ocr.match");
const { ocrNameKey, STAT_LABEL_KEYS } = api("ocr.text");

const region = (id, text) => ({ id, success: true, texts: [text] });
const echoId = (lang, text) => {
  const found = ECHO_CANDIDATES[lang].find(item => item.text === text);
  assert.ok(found, `echo data has no ${lang} name "${text}"`);
  return found.echoId;
};

const STAT_ROWS = {
  en: {
    hp: "HP 580", atk: "ATK 9.4%", def: "DEF 70", critRate: "Crit. Rate 10.5%", critDmg: "Crit. DMG 21%",
    resonanceBns: "Energy Regen 12.4%", basicBns: "Basic Attack DMG Bonus 8.6%", heavyBns: "Heavy Attack DMG Bonus 8.6%",
    skillBns: "Resonance Skill DMG Bonus 8.6%", liberationBns: "Resonance Liberation DMG Bonus 8.6%",
  },
  jp: {
    hp: "HP 580", atk: "攻撃力 9.4%", def: "防御力 70", critRate: "クリティカル 10.5%", critDmg: "クリティカルダメージ 21%",
    resonanceBns: "共鳴効率 12.4%", basicBns: "通常攻撃ダメージアップ 8.6%", heavyBns: "重撃ダメージアップ 8.6%",
    skillBns: "共鳴スキルダメージアップ 8.6%", liberationBns: "共鳴解放ダメージアップ 8.6%",
  },
  zh: {
    hp: "生命 580", atk: "攻击 9.4%", def: "防御 70", critRate: "暴击 10.5%", critDmg: "暴击伤害 21%",
    resonanceBns: "共鸣效率 12.4%", basicBns: "普攻伤害加成 8.6%", heavyBns: "重击伤害加成 8.6%",
    skillBns: "共鸣技能伤害加成 8.6%", liberationBns: "共鸣解放伤害加成 8.6%",
  },
};
const MAIN_ROWS = {
  en: { healBns: "Healing Bonus 26.4%", aeroBns: "Aero DMG Bonus 30%", spectroBns: "Spectro DMG Bonus 30%", havocBns: "Havoc DMG Bonus 30%",
    glacioBns: "Glacio DMG Bonus 30%", fusionBns: "Fusion DMG Bonus 30%", electroBns: "Electro DMG Bonus 30%" },
  jp: { healBns: "HP回復効果アップ 26.4%", aeroBns: "気動ダメージアップ 30%", spectroBns: "回折ダメージアップ 30%", havocBns: "消滅ダメージアップ 30%",
    glacioBns: "凝縮ダメージアップ 30%", fusionBns: "焦熱ダメージアップ 30%", electroBns: "電導ダメージアップ 30%" },
  zh: { healBns: "治疗效果加成 26.4%", aeroBns: "气动伤害加成 30%", spectroBns: "衍射伤害加成 30%", havocBns: "湮灭伤害加成 30%",
    glacioBns: "冷凝伤害加成 30%", fusionBns: "热熔伤害加成 30%", electroBns: "导电伤害加成 30%" },
};

for (const lang of ["en", "jp", "zh"]) {
  test(`${lang}: every sub-option label resolves to its stat`, () => {
    for (const [id, text] of Object.entries(STAT_ROWS[lang])) assert.equal(statKind(text, "sub_1"), id, text);
  });
  test(`${lang}: main-option labels resolve to their stat`, () => {
    for (const [id, text] of Object.entries(MAIN_ROWS[lang])) assert.equal(statKind(text, "main_1"), id, text);
  });
  test(`${lang}: every echo option has a label key in this language`, () => {
    for (const [id, keys] of Object.entries(STAT_LABEL_KEYS[lang])) assert.ok(keys.length > 0, id);
  });
}

test("full-width digits, percent signs and CJK spacing do not change stat or value", () => {
  assert.equal(statKind("クリティカル　１０．５％", "sub_1"), "critRate");
  assert.equal(statKind("暴 击 伤 害 ２１％", "sub_1"), "critDmg");
  assert.equal(statKind("ｸﾘﾃｨｶﾙﾀﾞﾒｰｼﾞ 21%", "sub_1"), "critDmg");
  assert.equal(statKind("・攻撃力：9.4%", "sub_1"), "atk");
  assert.deepEqual({ ...resolveMatchedStat({ id: "critRate", score: 1 }, region("sub_1", "暴击 １０．５％"), 2) },
    { id: "critRate", value: 10.5, corrected: false });
  assert.deepEqual({ ...resolveMatchedStat({ id: "atk", score: 1 }, region("sub_1", "攻撃力　９，４ ％"), 2) },
    { id: "atkPct", value: 9.4, corrected: false });
  assert.equal(costValue("ＣＯＳＴ　４"), "4");
});

test("Traditional-script zh labels still resolve", () => {
  assert.equal(statKind("氣動傷害加成 30%", "main_1"), "aeroBns");
  assert.equal(statKind("湮滅傷害加成 30%", "main_1"), "havocBns");
});

const NIGHTMARE = {
  kr: ["악몽 · 크라운리스", ["악몽·크라운리스", "악몽 크라운리스 +25", "악몽 - 크라운리스"], "크라운리스"],
  en: ["Nightmare: Crownless", ["Nightmare Crownless", "NIGHTMARE： CROWNLESS", "Nightmare:Crownless +25", "Nightmare - Crownless"], "Crownless"],
  jp: ["ナイトメア・無冠者", ["ナイトメア無冠者", "ナイトメア·無冠者", "ﾅｲﾄﾒｱ･無冠者", "ナイトメア ・ 無冠者 ＋２５"], "無冠者"],
  zh: ["梦魇·无冠者", ["梦魇无冠者", "梦魇・无冠者", "梦魇 - 无冠者", "梦魇：无冠者 +25"], "无冠者"],
};
for (const [lang, [official, variants, base]] of Object.entries(NIGHTMARE)) {
  test(`${lang}: Nightmare prefix and separator variants resolve to the Nightmare echo`, () => {
    const id = echoId(lang, official);
    assert.notEqual(id, echoId(lang, base));
    for (const text of [official, ...variants]) assert.equal(matchEchoName(text, lang, null)?.echoId, id, text);
    assert.equal(matchEchoName(base, lang, null)?.echoId, echoId(lang, base));
  });
}

test("Phantom skin prefixes resolve to the base echo in each language", () => {
  const base = echoId("en", "Impermanence Heron"), nightmare = echoId("en", "Nightmare: Impermanence Heron");
  assert.equal(matchEchoName("Phantom: Impermanence Heron", "en", null)?.echoId, base);
  assert.equal(matchEchoName("Phantom: Nightmare: Impermanence Heron", "en", null)?.echoId, nightmare);
  assert.equal(matchEchoName("異相・無情のサギ", "jp", null)?.echoId, base);
  assert.equal(matchEchoName("异相·无常凶鹭", "zh", null)?.echoId, base);
  assert.equal(matchEchoName("이상 · 음험한 백로", "kr", null)?.echoId, base);
});

test("echo names are unique per language after normalization", () => {
  for (const lang of ["kr", "en", "jp", "zh"]) {
    const seen = new Map();
    for (const item of ECHO_CANDIDATES[lang]) {
      const key = ocrNameKey(item.text);
      assert.ok(key, `${lang} ${item.echoId} has no name`);
      assert.equal(seen.get(key), undefined, `${lang} "${item.text}" is shared by ${seen.get(key)} and ${item.echoId}`);
      seen.set(key, item.echoId);
    }
  }
});

test("a game language that differs from the site language still resolves the echo name", () => {
  assert.equal(matchEchoName("Nightmare: Crownless", "kr", null)?.echoId, echoId("en", "Nightmare: Crownless"));
  assert.equal(matchEchoName("梦魇·无冠者", "en", null)?.echoId, echoId("zh", "梦魇·无冠者"));
  assert.equal(matchEchoName("zzzz", "jp", null), null);
});

const PANELS = {
  en: { name: "Nightmare: Crownless", rows: ["Crit. Rate 22%", "ATK 150", "Crit. DMG 21%", "Energy Regen 12.4%", "ATK 9.4%", "HP 580", "Resonance Skill DMG Bonus 8.6%"] },
  jp: { name: "ナイトメア・無冠者", rows: ["クリティカル 22%", "攻撃力 150", "クリティカルダメージ 21%", "共鳴効率 12.4%", "攻撃力 9.4%", "HP 580", "共鳴スキルダメージアップ 8.6%"] },
  zh: { name: "梦魇·无冠者", rows: ["暴击 22%", "攻击 150", "暴击伤害 21%", "共鸣效率 12.4%", "攻击 9.4%", "生命 580", "共鸣技能伤害加成 8.6%"] },
};
for (const [lang, panel] of Object.entries(PANELS)) {
  test(`${lang}: a full synthetic panel resolves to the echo, COST and all seven options`, () => {
    const ids = ["main_1", "main_2", "sub_1", "sub_2", "sub_3", "sub_4", "sub_5"];
    const regions = [region("name", panel.name), region("cost", "COST 4"), ...panel.rows.map((text, index) => region(ids[index], text))];
    const result = resolveBatchOcr(regions, null, lang);
    const id = echoId(lang, panel.name);
    assert.equal(getEchoCost(id), 4);
    assert.equal(result.echoId, id);
    assert.equal(result.echoName, panel.name);
    assert.equal(result.cost, 4);
    // Arrays come from the vm realm; compare their JSON form.
    assert.equal(JSON.stringify(result.echoStats), JSON.stringify([
      ["critRate", 22], ["atk", 150], ["critDmg", 21], ["resonanceBns", 12.4], ["atkPct", 9.4], ["hp", 580], ["skillBns", 8.6],
    ]));
  });
}

test("stat-label image templates are requested only for languages that ship them", () => {
  const base = new URL("http://localhost/");
  const kr = statTemplates("kr", base);
  assert.equal(kr.length, 17);
  for (const item of kr) {
    assert.equal(item.url, `http://localhost/ocr/kr/${item.id}.png`);
    assert.ok(fs.existsSync(path.join(__dirname, "../public/ocr/kr", item.id + ".png")), item.id);
  }
  for (const lang of ["en", "jp", "zh"]) assert.equal(statTemplates(lang, base).length, 0);
});
