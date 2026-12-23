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

type CropReply = { id: number; blob?: Blob; metadata?: CropMetadata; error?: string };
type CropJob = { finish: (reply: CropReply | OcrError) => void };

// One worker is shared by every crop: loading OpenCV into a new worker for each image took seconds.
// It is closed after a quiet minute so the WASM memory is not held while OCR is not in use.
const IDLE_CLOSE_MS = 60_000;
let worker: Worker | null = null;
let idleTimer: number | undefined;
let nextJobId = 0;
const jobs = new Map<number, CropJob>();

function closeWorker(error?: OcrError) {
  worker?.terminate();
  worker = null;
  clearTimeout(idleTimer);
  if (!error) return;
  // The worker is gone, so no job still waiting can get its reply.
  const waiting = [...jobs.values()];
  jobs.clear();
  waiting.forEach(job => job.finish(error));
}

function cropWorker() {
  clearTimeout(idleTimer);
  if (worker) return worker;
  worker = new Worker(`${import.meta.env.BASE_URL}ocr/preprocess.worker.js`);
  worker.onerror = () => closeWorker(new OcrError("preprocessLoadFailed"));
  worker.onmessage = (event: MessageEvent<CropReply>) => jobs.get(event.data.id)?.finish(event.data);
  return worker;
}

export async function prepareOcrImage(file: File, signal: AbortSignal, options: { splitHeader?: boolean; source?: "window" | "upload" } = {}): Promise<{ file: File; metadata: CropMetadata }> {
  signal.throwIfAborted();
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") {
    throw new OcrError("preprocessUnsupported");
  }
  return new Promise((resolve, reject) => {
    const id = nextJobId++;
    const cleanup = () => {
      jobs.delete(id);
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
      if (jobs.size === 0 && worker) idleTimer = window.setTimeout(closeWorker, IDLE_CLOSE_MS);
    };
    // The worker cannot stop a crop it has started; its late reply finds no job and is dropped.
    const abort = () => { cleanup(); reject(new DOMException("Aborted", "AbortError")); };
    // A crop that takes this long means the worker is stuck, so it is replaced.
    const timer = window.setTimeout(() => closeWorker(new OcrError("preprocessTimeout")), 45_000);
    signal.addEventListener("abort", abort, { once: true });
    jobs.set(id, { finish: reply => {
      cleanup();
      if (reply instanceof OcrError) return reject(reply);
      if (!reply.blob || !reply.metadata) return reject(workerOcrError(reply.error, "preprocessFailed"));
      resolve({ file: new File([reply.blob], "echo-regions.png", { type: "image/png" }), metadata: reply.metadata });
    } });
    cropWorker().postMessage({ id, file, splitHeader: options.splitHeader === true, source: options.source, cvUrl: new URL(cvUrl, location.href).href,
      assetBase: new URL(`${import.meta.env.BASE_URL}ocr/`, location.href).href });
  });
}
