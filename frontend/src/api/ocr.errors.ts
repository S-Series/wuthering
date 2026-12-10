// OCR failures carry a language-free code. The UI maps the code to locale text
// (locales/dictionaries/ocr.ts → errors) when it shows the error.
export const OCR_ERROR_CODES = [
  "gatewayMissing",
  "regionsRequired",
  "serverError",
  "invalidResponse",
  "invalidRegions",
  "requestTimeout",
  "browserTimeout",
  "matchTimeout",
  "matchFailed",
  "preprocessUnsupported",
  "preprocessTimeout",
  "preprocessLoadFailed",
  "preprocessFailed",
  "imageSize",
  "imageTooLarge",
  "profileLoadFailed",
  "panelNotFoundWindow",
  "panelNotFoundUpload",
  "panelCropped",
  "cropFailed",
  "unresolved",
] as const;
export type OcrErrorCode = typeof OCR_ERROR_CODES[number];

export class OcrError extends Error {
  readonly code: OcrErrorCode;
  readonly detail?: string;

  constructor(code: OcrErrorCode, detail?: string) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = "OcrError";
    this.code = code;
    this.detail = detail;
  }
}

const isOcrErrorCode = (value: unknown): value is OcrErrorCode =>
  typeof value === "string" && (OCR_ERROR_CODES as readonly string[]).includes(value);

/** The OCR workers in public/ocr post an error code; anything else becomes the fallback code. */
export function workerOcrError(message: string | undefined, fallback: OcrErrorCode) {
  return isOcrErrorCode(message) ? new OcrError(message) : new OcrError(fallback, message || undefined);
}

/** Locale text for a caught OCR failure. `{detail}` in the text is replaced by the error detail. */
export function ocrErrorMessage(error: unknown, text: Record<OcrErrorCode, string>, fallback: string) {
  // Duck-typed so errors that crossed a module boundary are still recognized.
  const code = (error as { code?: unknown } | null)?.code;
  if (!isOcrErrorCode(code)) return error instanceof Error && error.message ? error.message : fallback;
  const detail = (error as { detail?: unknown }).detail;
  const message = text[code].replace("{detail}", typeof detail === "string" ? detail : "").trim();
  return typeof detail === "string" && detail && !text[code].includes("{detail}") ? `${message} (${detail})` : message;
}
