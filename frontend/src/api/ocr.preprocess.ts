import cvUrl from "@techstark/opencv-js/dist/opencv.js?url";
import { OcrError, workerOcrError } from "./ocr.errors";

export type CropMetadata = {
  version: 1;
  width: number;
  height: number;
  bands: { index: number; top: number; bottom: number; left?: number; right?: number;
    source?: [number, number, number, number]; method?: "detected" | "profile" }[];
  icon: number[];
  sourceWidth?: number;
  sourceHeight?: number;
};

export async function prepareOcrImage(file: File, signal: AbortSignal, options: { splitHeader?: boolean; source?: "window" | "upload" } = {}): Promise<{ file: File; metadata: CropMetadata }> {
  signal.throwIfAborted();
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") {
    throw new OcrError("preprocessUnsupported");
  }
  return new Promise((resolve, reject) => {
    const worker = new Worker(`${import.meta.env.BASE_URL}ocr/preprocess.worker.js`);
    const cleanup = () => {
      worker.terminate();
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
    };
    const abort = () => { cleanup(); reject(new DOMException("Aborted", "AbortError")); };
    const timer = window.setTimeout(() => {
      cleanup(); reject(new OcrError("preprocessTimeout"));
    }, 45_000);
    signal.addEventListener("abort", abort, { once: true });
    worker.onerror = () => { cleanup(); reject(new OcrError("preprocessLoadFailed")); };
    worker.onmessage = (event: MessageEvent<{ blob?: Blob; metadata?: CropMetadata; error?: string }>) => {
      cleanup();
      if (!event.data.blob || !event.data.metadata) {
        reject(workerOcrError(event.data.error, "preprocessFailed"));
        return;
      }
      resolve({ file: new File([event.data.blob], "echo-regions.png", { type: "image/png" }), metadata: event.data.metadata });
    };
    worker.postMessage({ file, splitHeader: options.splitHeader === true, source: options.source, cvUrl: new URL(cvUrl, location.href).href,
      assetBase: new URL(`${import.meta.env.BASE_URL}ocr/`, location.href).href });
  });
}
