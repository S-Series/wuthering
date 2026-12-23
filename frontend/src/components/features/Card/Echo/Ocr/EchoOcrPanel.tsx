import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  checkOcrHealthByLang,
  wakeOcrByLang,
} from "@/api/ocr.api.helper";
import type { EchoId } from "@/datas/echos";
import { locale } from "@/locales/locale";
import { getRandomGif } from "@/lib/randomImg";
import { useAppStore } from "@/stores/appStore";
import type { StatId } from "@/datas/stats";
import type { HarmonyId } from "@/datas/harmonies";

import { recognizeEchoImage, recognizePreparedEcho } from "./echoOcr.helpers";
import { prepareOcrImage } from "@/api/ocr.preprocess";
import { echoResultKey, imageSignature, signatureDiff, sleep, LIVE_INTERVAL_MS, LIVE_MAX_INTERVAL_MS, LIVE_SAME_DIFF, LIVE_SETTLED_DIFF } from "./echoOcr.live";
import { ocrErrorMessage } from "@/api/ocr.errors";
import "./EchoOcrPanel.css";
import { useElevatedOverlay } from "@/contexts/useElevatedOverlay";
import { isDisplayCaptureSupported, useDisplayCapture, type DisplayCaptureError } from "@/hooks/useDisplayCapture";
import EchoBatchOcrDialog from "./EchoBatchOcrDialog";

const SHARE_ERROR_KEYS = {
  unsupported: "shareUnsupported",
  denied: "shareDenied",
  failed: "shareFailed",
  empty: "shareEmpty",
  black: "shareBlack",
} as const satisfies Record<DisplayCaptureError, string>;

export type EchoOcrResult = {
  echoId: EchoId | null;
  echoName: string | null;
  cost: number;
  echoStats: [StatId, number][];
  setId?: HarmonyId | null;
};

type EchoIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
const MAX_OCR_IMAGES = 10;

type OcrImageStatus = "Queued" | "Requested" | "Successed" | "Failed";

type OcrImageItem = {
  id: string;
  file: File;
  previewUrl: string;
  status: OcrImageStatus;
  result: EchoOcrResult | null;
  error: string | null;
};

type Props = {
  selectIdx: EchoIndex;
};

export default function EchoOcrPanel({
  selectIdx,
}: Props) {
  const { lang, isBeta } = useAppStore();
  const { openElevatedOverlay } = useElevatedOverlay();
  const slotRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const ocrAbortRef = useRef<AbortController | null>(null);
  const ocrRequestIdRef = useRef(0);
  const previewUrlsRef = useRef<Set<string>>(new Set());
  const activeImageIdRef = useRef<string | null>(null);

  const [images, setImages] = useState<OcrImageItem[]>([]);
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const [isHealthy, setHealthy] = useState<boolean | null>(null);
  const [isFocused, setFocused] = useState(false);
  const share = useDisplayCapture();
  const shareVideoRef = useRef<HTMLVideoElement | null>(null);
  const [isCapturing, setCapturing] = useState(false);
  const [isLiveRequested, setLive] = useState(false);
  const [isLiveBusy, setLiveBusy] = useState(false);
  const liveKeysRef = useRef<Set<string>>(new Set());
  const canShare = useMemo(() => isDisplayCaptureSupported(), []);
  const isSharing = share.status === "sharing" || share.status === "paused";
  // Live recognition is a Beta feature (Navbar toggle).
  const isLive = isBeta && isLiveRequested;

  const localeText = useMemo(() => locale(lang).ocr, [lang]);
  const activeImage = images.find(image => image.id === activeImageId) ?? null;
  const isProcessing = images.some((image) => image.status === "Requested");
  const hasImages = images.length > 0;

  const cancelActiveOcrRequest = useCallback(() => {
    ocrAbortRef.current?.abort();
    ocrAbortRef.current = null;
    ocrRequestIdRef.current += 1;
  }, []);

  const selectImage = useCallback((image: OcrImageItem | null) => {
    const nextId = image?.id ?? null;

    activeImageIdRef.current = nextId;
    setActiveImageId(nextId);
  }, []);

  const updateImage = useCallback(
    (id: string, patch: Partial<OcrImageItem>) => {
      setImages((current) =>
        current.map((image) =>
          image.id === id ? { ...image, ...patch } : image,
        ),
      );
    },
    [],
  );

  const queueFile = useCallback((selectedFiles: File[]) => {
    const files = selectedFiles
      .filter((item) => item.type.startsWith("image/"))
      .slice(0, Math.max(0, MAX_OCR_IMAGES - previewUrlsRef.current.size));
    if (!files.length || ocrAbortRef.current) return;

    const queuedImages = files.map(file => {
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      const queuedImage: OcrImageItem = {
        id: crypto.randomUUID(),
        file,
        previewUrl,
        status: "Queued",
        result: null,
        error: null,
      };
      return queuedImage;
    });

    setImages(current => [...current, ...queuedImages]);
    selectImage(queuedImages[0]);
  }, [selectImage]);

  const runOcr = useCallback(async () => {
    if (images.length === 0 || ocrAbortRef.current) return;

    cancelActiveOcrRequest();
    const controller = new AbortController();
    ocrAbortRef.current = controller;
    const requestId = ocrRequestIdRef.current;

    {
      const firstImage = images[0];
      updateImage(firstImage.id, { status: "Requested", error: null });
      let first: { result: EchoOcrResult | null; error: string | null };
      try {
        first = { result: firstImage.result ?? await recognizeEchoImage(firstImage.file, lang, controller.signal), error: null };
      } catch (error) {
        if (controller.signal.aborted) return;
        first = { result: null, error: ocrErrorMessage(error, localeText.errors, localeText.errorFallback) };
      }
      if (controller.signal.aborted || requestId !== ocrRequestIdRef.current) return;
      ocrAbortRef.current = null;
      setFocused(false);
      openElevatedOverlay(
        <EchoBatchOcrDialog files={images.map(image => image.file)} first={first} startIndex={selectIdx} requestLang={lang}
          known={images.map(image => image.result ? { result: image.result, error: null } : null)} />,
        { title: localeText.batchTitle, width: "min(96vw, 68rem)", height: "min(88vh, 42rem)", ratio: null, closeOnBackdrop: false },
      );
      previewUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
      previewUrlsRef.current.clear();
      liveKeysRef.current.clear();
      setLive(false);
      setImages([]);
      selectImage(null);
      return;
    }

  }, [cancelActiveOcrRequest, images, lang, updateImage, openElevatedOverlay, selectIdx, localeText.batchTitle, selectImage]);

  const captureGameWindow = useCallback(async () => {
    if (isCapturing || images.length >= MAX_OCR_IMAGES) return;
    setCapturing(true);
    try {
      const file = await share.captureFrame(shareVideoRef.current);
      if (file) queueFile([file]);
    } finally {
      setCapturing(false);
    }
  }, [isCapturing, images.length, share, queueFile]);

  /** Adds a live-recognized echo to the queue. Returns false when the same echo is already there. */
  const addRecognized = useCallback((file: File, result: EchoOcrResult) => {
    const key = echoResultKey(result);
    if (liveKeysRef.current.has(key) || previewUrlsRef.current.size >= MAX_OCR_IMAGES) return false;
    liveKeysRef.current.add(key);
    const previewUrl = URL.createObjectURL(file);
    previewUrlsRef.current.add(previewUrl);
    const image: OcrImageItem = { id: crypto.randomUUID(), file, previewUrl, status: "Successed", result, error: null };
    setImages(current => [...current, image]);
    if (!activeImageIdRef.current) selectImage(image);
    return true;
  }, [selectImage]);

  // Live recognition: watch the shared window and recognize each new echo once it stops moving.
  // The crop runs in the browser, so the OCR server is only called when the echo panel changed.
  const { captureFrame, status: shareStatus } = share;
  const isWatching = isLive && shareStatus === "sharing";
  useEffect(() => {
    if (!isWatching) return;
    const controller = new AbortController();
    const { signal } = controller;
    let previous: Uint8Array | null = null;
    let recognized: Uint8Array | null = null;
    let wait = LIVE_INTERVAL_MS;

    void (async () => {
      while (!signal.aborted) {
        await sleep(wait, signal);
        if (signal.aborted) return;
        if (previewUrlsRef.current.size >= MAX_OCR_IMAGES) {
          setLive(false);
          return;
        }
        if (ocrAbortRef.current) continue;
        try {
          const frame = await captureFrame(shareVideoRef.current);
          if (!frame) continue;
          const prepared = await prepareOcrImage(frame, signal, { splitHeader: true, source: "window" });
          const crop = await imageSignature(prepared.file);
          const isSettled = previous !== null && signatureDiff(previous, crop) < LIVE_SETTLED_DIFF;
          previous = crop;
          if (!isSettled || (recognized && signatureDiff(recognized, crop) < LIVE_SAME_DIFF)) continue;

          recognized = crop;
          setLiveBusy(true);
          const result = await recognizePreparedEcho(prepared, lang, signal);
          if (signal.aborted) return;
          wait = addRecognized(frame, result) ? LIVE_INTERVAL_MS : Math.min(wait * 2, LIVE_MAX_INTERVAL_MS);
        } catch {
          // Not an echo screen, or this frame could not be read: keep watching.
          previous = null;
        } finally {
          setLiveBusy(false);
        }
      }
    })();

    return () => controller.abort();
  }, [isWatching, captureFrame, lang, addRecognized]);

  useEffect(() => {
    const video = shareVideoRef.current;
    if (!video) return;
    video.srcObject = share.stream;
    if (share.stream) void video.play().catch(() => {});
  }, [share.stream, isSharing]);

  const removeImage = useCallback((id: string) => {
    const targetIndex = images.findIndex((image) => image.id === id);
    const target = images[targetIndex];
    if (!target || target.status === "Requested") return;

    URL.revokeObjectURL(target.previewUrl);
    previewUrlsRef.current.delete(target.previewUrl);
    if (target.result) liveKeysRef.current.delete(echoResultKey(target.result));

    const nextImages = images.filter((image) => image.id !== id);
    setImages(nextImages);

    if (activeImageIdRef.current === id) {
      selectImage(nextImages[targetIndex] ?? nextImages[targetIndex - 1] ?? null);
    }
  }, [images, selectImage]);

  useEffect(() => {
    const previewUrls = previewUrlsRef.current;

    return () => {
      ocrAbortRef.current?.abort();
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.clear();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocused(false);
    };
    const handleClickOutside = (event: MouseEvent) => {
      const element = slotRef.current;
      if (element && !element.contains(event.target as Node)) {
        setFocused(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const checkHealth = async () => {
      setHealthy(null);

      try {
        await wakeOcrByLang(lang, {
          signal: controller.signal,
          timeoutMs: 180_000,
        });
        if (cancelled) return;

        const health = await checkOcrHealthByLang(lang, {
          signal: controller.signal,
        });
        if (cancelled) return;

        setHealthy(health?.ok || false);
      } catch (error) {
        if (cancelled) return;

        console.error(error);
        setHealthy(false);
      }
    };

    void checkHealth();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [lang]);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      if (!isFocused || isProcessing) return;

      const pastedFile = Array.from(event.clipboardData?.items ?? [])
        .filter((item) => item.type.startsWith("image/"))
        .map((item) => {
          const blob = item.getAsFile();
          if (!blob) return null;

          const extension = blob.type.split("/")[1] || "png";
          return new File(
            [blob],
            `pasted-${Date.now()}.${extension}`,
            { type: blob.type },
          );
        })
        .filter((file): file is File => file !== null);
      if (!pastedFile.length) return;

      queueFile(pastedFile);

      event.preventDefault();
    };

    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [isFocused, isProcessing, queueFile]);

  return (
    <div className="ocr-image-input-panel">
      {isHealthy === null && (
        <div className="container checking">
          <img src={getRandomGif() ?? "/default.webp"} alt="" />
          <span>{localeText.healthCheck}</span>
        </div>
      )}

      <div className="ocr-image-input-content ocr-image-input-content--upload">
            <section className="ocr-image-card ocr-image-card--input">
              <div
                className={`file-slot ocr-file-slot ${isFocused ? "focused" : ""}`}
                ref={slotRef}
                tabIndex={0}
                onFocus={() => setFocused(true)}
                onDragOver={event => event.preventDefault()}
                onDrop={event => { event.preventDefault(); queueFile(Array.from(event.dataTransfer.files)); }}
              >
                <span className={`ocr-upload-label ${lang}-font`}>{localeText.inputTitle}</span>
                <input
                  className="image-input"
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={isProcessing || images.length >= MAX_OCR_IMAGES}
                  onChange={(event) => {
                    const selectedFiles = Array.from(event.target.files ?? []);
                    event.target.value = "";
                    queueFile(selectedFiles);
                  }}
                />
                {isSharing ? (
                  <div className="ocr-share-preview">
                    <video ref={shareVideoRef} muted playsInline autoPlay />
                    <span key={images.length} className="ocr-share-preview__count">{images.length}/{MAX_OCR_IMAGES}</span>
                    {images.length > 0 && (
                      <ul className="ocr-share-queue">
                        {images.map(image => <li key={image.id}>
                          <img
                            src={image.result?.echoId ? `${import.meta.env.VITE_IMAGE_BASE}/ico/echos/${image.result.echoId}.webp` : image.previewUrl}
                            alt={image.result?.echoName ?? image.file.name}
                            title={image.result?.echoName ?? image.file.name}
                            onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = "/default.webp"; }}
                          />
                          <button type="button" disabled={isProcessing} aria-label={`Remove ${image.result?.echoName ?? image.file.name}`} onClick={() => removeImage(image.id)}>×</button>
                        </li>)}
                      </ul>
                    )}
                  </div>
                ) : !activeImage ? (
                  <button
                    type="button"
                    className="ocr-file-slot__empty"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <span className={`${lang}-font`}>
                      {isFocused
                        ? localeText.description2
                        : localeText.description1}
                    </span>
                  </button>
                ) : images.length > 1 ? (
                  <div className="ocr-file-slot__queue">
                    {images.map(image => <article key={image.id}>
                      <img src={image.previewUrl} alt={image.file.name} />
                      <button type="button" disabled={isProcessing} aria-label={`Remove ${image.file.name}`} onClick={() => removeImage(image.id)}>×</button>
                    </article>)}
                    <button type="button" disabled={isProcessing || images.length >= MAX_OCR_IMAGES} onClick={() => fileInputRef.current?.click()}>{localeText.batchAdd}</button>
                  </div>
                ) : (
                  <article
                    className={`ocr-single-image ${
                      activeImageId === activeImage.id ? "selected" : ""
                    } ${activeImage.status.toLowerCase()}`}
                  >
                    <button
                      type="button"
                      className="ocr-single-image__select"
                      onClick={() => fileInputRef.current?.click()}
                      title={activeImage.error ?? activeImage.file.name}
                    >
                      <img
                        src={activeImage.previewUrl}
                        alt={activeImage.file.name}
                      />
                    </button>
                    <span
                      className="ocr-single-image__status"
                      aria-label={activeImage.status}
                    >
                      {activeImage.status === "Requested"
                        ? ""
                        : activeImage.status === "Successed"
                          ? "✓"
                          : activeImage.status === "Failed"
                            ? "!"
                            : "…"}
                    </span>
                    <button
                      type="button"
                      className="ocr-single-image__remove"
                      aria-label={localeText.batchAdd}
                      disabled={activeImage.status === "Requested"}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="ocr-single-image__delete"
                      aria-label={`Remove ${activeImage.file.name}`}
                      disabled={activeImage.status === "Requested"}
                      onClick={() => removeImage(activeImage.id)}
                    >
                      ×
                    </button>
                  </article>
                )}
                {(share.status !== "idle" || share.error) && (
                  <p className="ocr-share-status" role={share.error ? "alert" : "status"}>
                    {share.error
                      ? localeText[SHARE_ERROR_KEYS[share.error]]
                      : share.status === "requesting"
                        ? localeText.shareRequesting
                        : share.status === "paused"
                          ? localeText.sharePaused
                          : isLiveBusy
                            ? localeText.liveRecognizing
                            : isLive
                              ? localeText.liveHint
                              : localeText.shareHint}
                  </p>
                )}
                <div className="ocr-file-slot__actions">
                  {isSharing ? (
                    <>
                      <button
                        type="button"
                        className={`ocr-file-slot__request ${isLive ? "" : "ocr-file-slot__request--accent"}`}
                        disabled={isCapturing || isProcessing || share.status === "paused" || images.length >= MAX_OCR_IMAGES}
                        onClick={() => void captureGameWindow()}
                      >
                        {localeText.shareCapture}
                      </button>
                      {isBeta && <button
                        type="button"
                        className={`ocr-file-slot__request ${isLive ? "ocr-file-slot__request--live" : ""}`}
                        aria-pressed={isLive}
                        disabled={isProcessing || (!isLive && images.length >= MAX_OCR_IMAGES)}
                        onClick={() => setLive(current => !current)}
                      >
                        {localeText.shareLive}
                      </button>}
                      <button type="button" className="ocr-file-slot__request" onClick={share.stop}>
                        {localeText.shareStop}
                      </button>
                    </>
                  ) : canShare && (
                    <button
                      type="button"
                      className="ocr-file-slot__request"
                      disabled={share.status === "requesting" || isProcessing}
                      onClick={() => void share.start()}
                    >
                      {localeText.shareWindow}
                    </button>
                  )}
                  <button
                    type="button"
                    className="ocr-file-slot__request"
                    disabled={!hasImages || isProcessing}
                    onClick={() => void runOcr()}
                  >
                    {localeText.request}
                  </button>
                </div>
                {activeImage?.error && (
                  <p className="ocr-file-slot__error" role="alert">{activeImage.error}</p>
                )}
              </div>
            </section>
      </div>
    </div>
  );
}
