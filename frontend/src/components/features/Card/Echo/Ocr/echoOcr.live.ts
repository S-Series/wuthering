// Helpers for live recognition while the game window is shared.
// A "signature" is a small grayscale copy of the cropped echo panel; comparing two of them
// tells whether the player moved to another echo without calling the OCR server.

export const LIVE_INTERVAL_MS = 1_000;
/** Longest wait between checks, reached by doubling while the same echo keeps coming back. */
export const LIVE_MAX_INTERVAL_MS = 8_000;
/** Two consecutive crops closer than this mean the screen stopped moving. */
export const LIVE_SETTLED_DIFF = 0.02;
/** A settled crop closer than this to the last recognized one is the same echo. */
export const LIVE_SAME_DIFF = 0.0015;

const SIGNATURE_SIZE = 256;
const PIXEL_TOLERANCE = 40;

/** Share of pixels (0..1) whose brightness differs noticeably. Different sizes count as fully different. */
export function signatureDiff(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length || a.length === 0) return 1;
  let changed = 0;
  for (let index = 0; index < a.length; index++) {
    if (Math.abs(a[index] - b[index]) > PIXEL_TOLERANCE) changed++;
  }
  return changed / a.length;
}

export async function imageSignature(image: Blob) {
  const bitmap = await createImageBitmap(image);
  const canvas = new OffscreenCanvas(SIGNATURE_SIZE, SIGNATURE_SIZE);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    bitmap.close();
    return new Uint8Array(0);
  }
  context.drawImage(bitmap, 0, 0, SIGNATURE_SIZE, SIGNATURE_SIZE);
  bitmap.close();
  const { data } = context.getImageData(0, 0, SIGNATURE_SIZE, SIGNATURE_SIZE);
  const gray = new Uint8Array(SIGNATURE_SIZE * SIGNATURE_SIZE);
  for (let index = 0; index < gray.length; index++) {
    gray[index] = (data[index * 4] * 77 + data[index * 4 + 1] * 150 + data[index * 4 + 2] * 29) >> 8;
  }
  return gray;
}

/** Two results with the same key are the same echo, so live recognition adds it only once. */
export function echoResultKey(result: { echoId: string | null; cost: number; setId?: string | null; echoStats: [string, number][] }) {
  return JSON.stringify([result.echoId, result.cost, result.setId ?? null, result.echoStats]);
}

/** Resolves after `ms`, or right away once the signal aborts. */
export function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>(resolve => {
    if (signal.aborted) return resolve();
    const done = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal.addEventListener("abort", done, { once: true });
  });
}
