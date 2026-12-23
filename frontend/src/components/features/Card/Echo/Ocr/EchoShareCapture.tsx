import { useCallback, useEffect, useRef, useState } from "react";

import { ocrErrorMessage } from "@/api/ocr.errors";
import { prepareOcrImage } from "@/api/ocr.preprocess";
import { useElevatedOverlay } from "@/contexts/useElevatedOverlay";
import { useDisplayCapture, type DisplayCaptureError } from "@/hooks/useDisplayCapture";
import { locale } from "@/locales/locale";
import { useAppStore } from "@/stores/appStore";

import { imageSignature, signatureDiff, sleep, LIVE_INTERVAL_MS, LIVE_SAME_DIFF, LIVE_SETTLED_DIFF } from "./echoOcr.live";
import type { PreparedEchoImage } from "./useEchoOcrPool";
import "./EchoShareCapture.css";

const SHARE_ERROR_KEYS = {
  unsupported: "shareUnsupported",
  denied: "shareDenied",
  failed: "shareFailed",
  empty: "shareEmpty",
  black: "shareBlack",
} as const satisfies Record<DisplayCaptureError, string>;

type Detected = { id: string; prepared: PreparedEchoImage; url: string; signature: Uint8Array };
type Props = {
  /** How many more echoes the manager can take. */
  capacity: number;
  /** Signatures of echoes already waiting in the manager; these are not detected again. */
  known: Uint8Array[];
  onApply: (images: PreparedEchoImage[]) => void;
};

/**
 * Game window sharing, shown in the elevated overlay.
 * Echo panels found in the shared window are cropped in the browser and kept here as images;
 * nothing is sent to the OCR server until the user presses Apply.
 */
export default function EchoShareCapture({ capacity, known, onApply }: Props) {
  const { lang, isBeta } = useAppStore();
  const text = locale(lang).ocr;
  const { closeElevatedOverlay } = useElevatedOverlay();
  const { stream, status, error: shareError, start, stop, captureFrame } = useDisplayCapture();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const startedRef = useRef(false);
  const detectedRef = useRef<Detected[]>([]);
  const [detected, setDetected] = useState<Detected[]>([]);
  const [isAuto, setAuto] = useState(isBeta);
  const [isBusy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const isSharing = status === "sharing" || status === "paused";
  const isFull = detected.length >= capacity;

  // The click that opened the overlay still counts as the user gesture screen sharing needs.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void start();
  }, [start]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = stream;
    if (stream) void video.play().catch(() => {});
  }, [stream]);

  useEffect(() => () => {
    detectedRef.current.forEach(item => URL.revokeObjectURL(item.url));
  }, []);

  /** Crops the echo panel out of the current frame. Throws when the frame has no echo panel. */
  const cropCurrentFrame = useCallback(async (signal: AbortSignal) => {
    const frame = await captureFrame(videoRef.current);
    if (!frame) return null;
    const prepared = await prepareOcrImage(frame, signal, { splitHeader: true, source: "window" });
    return { prepared, signature: await imageSignature(prepared.file) };
  }, [captureFrame]);

  /** Keeps a crop unless the same echo is already in the list. */
  const keep = useCallback((prepared: PreparedEchoImage, signature: Uint8Array) => {
    if (detectedRef.current.length >= capacity) return false;
    const isSame = (other: Uint8Array) => signatureDiff(other, signature) < LIVE_SAME_DIFF;
    if (known.some(isSame) || detectedRef.current.some(item => isSame(item.signature))) return false;
    detectedRef.current = [...detectedRef.current, { id: crypto.randomUUID(), prepared, url: URL.createObjectURL(prepared.file), signature }];
    setDetected(detectedRef.current);
    return true;
  }, [capacity, known]);

  // Auto detection: add each echo once the panel stops changing.
  const isWatching = isAuto && status === "sharing" && !isFull;
  useEffect(() => {
    if (!isWatching) return;
    const controller = new AbortController();
    const { signal } = controller;
    let previous: Uint8Array | null = null;

    void (async () => {
      while (!signal.aborted) {
        await sleep(LIVE_INTERVAL_MS, signal);
        if (signal.aborted) return;
        try {
          const crop = await cropCurrentFrame(signal);
          if (!crop || signal.aborted) continue;
          const isSettled = previous !== null && signatureDiff(previous, crop.signature) < LIVE_SETTLED_DIFF;
          previous = crop.signature;
          if (isSettled && keep(crop.prepared, crop.signature)) setNotice(null);
        } catch {
          // Not an echo screen: keep watching.
          previous = null;
        }
      }
    })();

    return () => controller.abort();
  }, [isWatching, cropCurrentFrame, keep]);

  const captureNow = async () => {
    if (isBusy) return;
    setBusy(true);
    setNotice(null);
    try {
      const crop = await cropCurrentFrame(new AbortController().signal);
      if (crop && !keep(crop.prepared, crop.signature)) setNotice(text.shareDuplicate);
    } catch (error) {
      setNotice(ocrErrorMessage(error, text.errors, text.errorFallback));
    } finally {
      setBusy(false);
    }
  };

  const removeDetected = (id: string) => {
    const target = detectedRef.current.find(item => item.id === id);
    if (target) URL.revokeObjectURL(target.url);
    detectedRef.current = detectedRef.current.filter(item => item.id !== id);
    setDetected(detectedRef.current);
  };

  const apply = () => {
    onApply(detected.map(item => ({ ...item.prepared, signature: item.signature })));
    closeElevatedOverlay();
  };

  const statusText = shareError
    ? text[SHARE_ERROR_KEYS[shareError]]
    : notice
      ?? (status === "requesting"
        ? text.shareRequesting
        : status === "paused"
          ? text.sharePaused
          : !isSharing
            ? ""
            : isAuto ? text.liveHint : text.shareHint);

  return (
    <div className="echo-share-capture">
      <section className="echo-share-capture__preview">
        <video ref={videoRef} hidden={!isSharing} muted playsInline autoPlay />
        {!isSharing && (
          <button type="button" className="ocr-file-slot__request ocr-file-slot__request--accent" disabled={status === "requesting"} onClick={() => void start()}>
            {text.shareWindow}
          </button>
        )}
        {statusText && <p className="echo-share-capture__status" role={shareError || notice ? "alert" : "status"}>{statusText}</p>}
      </section>

      <section className="echo-share-capture__side">
        <h3>{text.shareDetected} <span key={detected.length}>{detected.length} / {capacity}</span></h3>
        <ul className="echo-share-capture__list">
          {detected.map((item, index) => <li key={item.id}>
            <img src={item.url} alt={`${text.shareDetected} ${index + 1}`} />
            <button type="button" aria-label={`Remove ${index + 1}`} onClick={() => removeDetected(item.id)}>×</button>
          </li>)}
        </ul>
        <div className="echo-share-capture__actions">
          {isBeta && (
            <button
              type="button"
              className={`ocr-file-slot__request ${isAuto ? "ocr-file-slot__request--live" : ""}`}
              aria-pressed={isAuto}
              disabled={!isSharing}
              onClick={() => setAuto(current => !current)}
            >
              {text.shareLive}
            </button>
          )}
          <button type="button" className="ocr-file-slot__request" disabled={status !== "sharing" || isBusy || isFull} onClick={() => void captureNow()}>
            {text.shareCapture}
          </button>
          {isSharing && <button type="button" className="ocr-file-slot__request" onClick={stop}>{text.shareStop}</button>}
          <button type="button" className="ocr-file-slot__request ocr-file-slot__request--accent" disabled={detected.length === 0} onClick={apply}>
            {text.batchApply} ({detected.length})
          </button>
        </div>
      </section>
    </div>
  );
}
