const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../src/utils/detectLang.ts"), "utf8");
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const api = {};
vm.runInNewContext(code, { exports: api });
const { detectInitialLang, mapBrowserLanguage, isAutomatedClient } = api;

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const browser = (languages, extra = {}) => ({ languages, language: languages[0], userAgent: CHROME, ...extra });

test("browser language tags map to site languages", () => {
  assert.equal(mapBrowserLanguage("ko-KR"), "kr");
  assert.equal(mapBrowserLanguage("ko"), "kr");
  assert.equal(mapBrowserLanguage("ja-JP"), "jp");
  assert.equal(mapBrowserLanguage("zh-CN"), "zh");
  assert.equal(mapBrowserLanguage("zh-Hant-TW"), "zh");
  assert.equal(mapBrowserLanguage("zh_TW"), "zh");
  assert.equal(mapBrowserLanguage("en-US"), "en");
  assert.equal(mapBrowserLanguage("fr-FR"), "en");
  assert.equal(mapBrowserLanguage(" JA "), "jp");
});

test("first visit uses the browser's first language", () => {
  assert.equal(detectInitialLang(null, browser(["ja-JP", "en-US"])), "jp");
  assert.equal(detectInitialLang(null, browser(["en-US", "ko-KR"])), "en");
  assert.equal(detectInitialLang(null, browser(["zh-TW"])), "zh");
  assert.equal(detectInitialLang(null, browser(["ko-KR"])), "kr");
  assert.equal(detectInitialLang(null, { language: "de-DE", userAgent: CHROME }), "en");
});

test("a saved language always wins", () => {
  assert.equal(detectInitialLang("kr", browser(["en-US"])), "kr");
  assert.equal(detectInitialLang("zh", browser(["ko-KR"])), "zh");
  assert.equal(detectInitialLang("jp", undefined), "jp");
});

test("an invalid saved value falls back to detection", () => {
  assert.equal(detectInitialLang("fr", browser(["ja-JP"])), "jp");
  assert.equal(detectInitialLang("", browser(["en-GB"])), "en");
});

test("prerender, crawlers and automated browsers keep Korean", () => {
  assert.equal(detectInitialLang(null, undefined), "kr");
  assert.equal(detectInitialLang(null, {}), "kr");
  assert.equal(detectInitialLang(null, browser(["en-US"], { webdriver: true })), "kr");
  const bots = [
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)",
    "Mozilla/5.0 (compatible; Daum/4.1; +http://cs.daum.net/faq/15/4118.html?faqId=28966)",
    "DuckDuckBot/1.1; (+http://duckduckgo.com/duckduckbot.html)",
    "Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)",
    "Mozilla/5.0 (compatible; YandexBot/3.0; +http://yandex.com/bots)",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "Twitterbot/1.0",
    "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
    "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
    "facebookexternalhit/1.1; kakaotalk-scrap/1.0; +https://devtalk.kakao.com/t/scrap/33984",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
  ];
  for (const userAgent of bots) {
    assert.equal(isAutomatedClient({ userAgent }), true, userAgent);
    assert.equal(detectInitialLang(null, { languages: ["en-US"], language: "en-US", userAgent }), "kr", userAgent);
  }
  assert.equal(isAutomatedClient({ userAgent: CHROME }), false);
});
