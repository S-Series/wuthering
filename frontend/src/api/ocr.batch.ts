import { auth } from "@/firebase/firebase";
import type { CropMetadata } from "./ocr.preprocess";
import { OcrError } from "./ocr.errors";
import { createOcrRegionImages, OCR_REGION_IDS, type OcrRegionResult } from "./ocr.regions";

export { OCR_REGION_IDS, type OcrRegionId, type OcrRegionResult } from "./ocr.regions";

export async function requestOcrBatch(file: File, metadata: CropMetadata, lang: string, signal: AbortSignal, options: { compareRaw?: boolean } = {}): Promise<OcrRegionResult[]> {
  const gateway = import.meta.env.VITE_GATEWAY_URL;
  if (!gateway) throw new OcrError("gatewayMissing");
  if (metadata.bands.length !== 9 || metadata.bands.some((band, i) => band.index !== i - 2)) {
    throw new OcrError("regionsRequired");
  }
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.throwIfAborted();
  signal.addEventListener("abort", abort, { once: true });
  const timer = window.setTimeout(abort, 190_000);
  try {
    const images = await createOcrRegionImages(file, metadata, controller.signal);
    const form = new FormData();
    form.append("lang", lang);
    if (options.compareRaw) form.append("compare_raw", "true");
    for (const image of images) {
      form.append("files", image.blob, `${image.id}.png`);
    }
    const token = await auth?.currentUser?.getIdToken();
    const response = await fetch(`${gateway.replace(/\/$/, "")}/api/ocr/batch`, {
      method: "POST", body: form, signal: controller.signal,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!response.ok) {
      const detail = await response.text();
      console.warn("OCR batch request failed", { status: response.status, detail });
      throw new OcrError("serverError", `${response.status} ${detail.slice(0, 250)}`.trim());
    }
    const data = await response.json() as { success?: boolean; regions?: OcrRegionResult[]; error?: string };
    if (!data.success || !Array.isArray(data.regions) || data.regions.length !== 9) throw new OcrError("invalidResponse", data.error || undefined);
    return OCR_REGION_IDS.map(id => {
      const matches = data.regions!.filter(region => region.id === id);
      if (matches.length !== 1 || typeof matches[0].success !== "boolean" || !Array.isArray(matches[0].texts) || !matches[0].texts.every(text => typeof text === "string")) {
        throw new OcrError("invalidRegions");
      }
      return matches[0];
    });
  } catch (error) {
    if (controller.signal.aborted && !signal.aborted) throw new OcrError("requestTimeout");
    throw error;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
  }
}
