import { Link } from "react-router-dom";
import { locale } from "@/locales/locale";
import { useAppStore, type LangType } from "@/stores/appStore";
import "./InformationPages.css";

const HTML_LANG: Record<LangType, string> = { kr: "ko", en: "en", jp: "ja", zh: "zh-Hans" };

// The prerender renders this without a store, so the language comes in as a prop.
export default function NotFound({ lang = "kr" }: { lang?: LangType }) {
  const text = locale(lang).common.notFound;
  return <article className={`information-page site-document ${lang}-font`} lang={HTML_LANG[lang]}>
    <h1>{text.title}</h1>
    <p>{text.description}</p>
    <p><Link to="/">{text.home}</Link> · <Link to="/card">{text.card}</Link> · <Link to="/guide">{text.guide}</Link></p>
  </article>;
}

export function LocalizedNotFound() {
  const { lang } = useAppStore();
  return <NotFound lang={lang} />;
}
