import cvUrl from "@techstark/opencv-js/dist/opencv.js?url";
import { FixedStats, type StatId } from "@/datas/stats";
import { harmony, type HarmonyId } from "@/datas/harmonies";
import type { CropMetadata } from "./ocr.preprocess";
import type { OcrRegionResult } from "./ocr.batch";
import { OCR_STAT_IDS } from "./ocr.text";
import { OcrError, workerOcrError } from "./ocr.errors";

export type ImageMatch = { id: string; score: number };
export type LocalMatches = { rows: { index: number; match: ImageMatch | null }[]; harmony: ImageMatch | null };
export const harmonyName = (id: string) => Object.hasOwn(harmony, id) ? harmony[id as HarmonyId].kr : id;
export const statName = (id: string) => Object.hasOwn(FixedStats, id) ? FixedStats[id as StatId].kr : id;

/** Languages that ship stat-label templates as public/ocr/<lang>/<statId>.png.
 *  To add one, drop the 17 row crops into that folder and list the language here. */
export const STAT_TEMPLATE_LANGS: readonly string[] = ["kr"];

/** Stat-label templates for the game language. Without a template set the image
 *  step still matches the harmony icon and leaves stat rows to the two OCR engines. */
export function statTemplates(lang: string, base: URL) {
  if (!STAT_TEMPLATE_LANGS.includes(lang)) return [];
  return OCR_STAT_IDS.map(id => ({ id, url: new URL(`ocr/${lang}/${id}.png`, base).href }));
}

export function matchOcrImages(file: File, metadata: CropMetadata, lang: string, signal: AbortSignal): Promise<LocalMatches> {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const base = new URL(import.meta.env.BASE_URL, location.href);
    const worker = new Worker(new URL("ocr/match.worker.js", base));
    const cleanup = () => { worker.terminate(); clearTimeout(timer); signal.removeEventListener("abort", abort); };
    const abort = () => { cleanup(); reject(new DOMException("Aborted", "AbortError")); };
    const timer = window.setTimeout(() => { cleanup(); reject(new OcrError("matchTimeout")); }, 45_000);
    signal.addEventListener("abort", abort, { once: true });
    worker.onerror = () => { cleanup(); reject(new OcrError("matchFailed")); };
    worker.onmessage = (event: MessageEvent<LocalMatches & { error?: string }>) => {
      cleanup();
      if (event.data.error) reject(workerOcrError(event.data.error, "matchFailed"));
      else resolve(event.data);
    };
    worker.postMessage({ file, metadata, cvUrl: new URL(cvUrl, location.href).href,
      stats: statTemplates(lang, base),
      harmonies: Object.keys(harmony).map(id => ({ id, url: new URL(`ico/harmony/${id}.png`, base).href })),
    });
  });
}

export function resolveMatchedStat(match: ImageMatch | null, ocr: OcrRegionResult | undefined, index: number) {
  if (!match || !ocr?.success) return null;
  const numbers = ocr.texts.flatMap(text => [...text.normalize("NFKC").matchAll(/\d+(?:[.,]\d+)?\s*%?/g)].map(item => item[0].replace(/\s/g, "")));
  if (numbers.length !== 1) return null;
  const raw = numbers[0], percent = raw.endsWith("%");
  const id = ["hp", "atk", "def"].includes(match.id) && percent ? `${match.id}Pct` : match.id;
  if (!Object.hasOwn(FixedStats, id)) return null;
  const stat = FixedStats[id as StatId], value = Number(raw.replace("%", "").replace(",", "."));
  const allowed: readonly number[] = index >= 2 ? stat.ValueSub : stat.ValueMain;
  const candidates = [value];
  if (percent && !/[.,]/.test(raw)) candidates.push(value / 10);
  const valid = candidates.filter(candidate => candidate > 0 && allowed.some(n => Math.abs(candidate-n) < 0.001));
  if (index < 2 && ["atk", "hp", "def"].includes(id) && !percent && value > 0) return { id, value, corrected: false };
  if (valid.length !== 1) return null;
  return { id, value: valid[0], corrected: valid[0] !== value };
}
