type Lang = "kr" | "en" | "jp" | "zh";

const DEFAULT_LANG: Lang = "kr";

// Crawlers and link previewers keep the Korean default so that Korean pages
// are not indexed or previewed with another language's UI.
const BOT_PATTERN =
  /bot\b|googlebot|bingbot|yeti|daum|duckduckbot|baiduspider|yandex|facebookexternalhit|twitterbot|slackbot|discordbot|kakaotalk-scrap|headless|crawler|spider|lighthouse/i;

type NavigatorLike = {
  languages?: readonly string[];
  language?: string;
  userAgent?: string;
  webdriver?: boolean;
};

export function isLang(value: unknown): value is Lang {
  return value === "kr" || value === "en" || value === "jp" || value === "zh";
}

export function mapBrowserLanguage(tag: string): Lang {
  const primary = tag.trim().toLowerCase().split(/[-_]/)[0];
  if (primary === "ko") return "kr";
  if (primary === "ja") return "jp";
  if (primary === "zh") return "zh";
  return "en";
}

export function isAutomatedClient(nav: NavigatorLike): boolean {
  return nav.webdriver === true || BOT_PATTERN.test(nav.userAgent ?? "");
}

/** Language for a visit: the saved choice wins, then the browser's first language. */
export function detectInitialLang(saved: string | null, nav?: NavigatorLike): Lang {
  if (isLang(saved)) return saved;
  if (!nav || isAutomatedClient(nav)) return DEFAULT_LANG;
  const preferred = nav.languages?.find(Boolean) ?? nav.language;
  return preferred ? mapBrowserLanguage(preferred) : DEFAULT_LANG;
}
