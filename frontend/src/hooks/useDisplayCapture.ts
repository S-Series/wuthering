import { useCallback, useEffect, useRef, useState } from "react";

export type DisplayCaptureStatus = "idle" | "requesting" | "sharing" | "paused";
export type DisplayCaptureError = "unsupported" | "denied" | "failed" | "empty" | "black";

export function isDisplayCaptureSupported() {
  return typeof navigator !== "undefined" && typeof navigator.mediaDevices?.getDisplayMedia === "function";
}

/** 전용 전체화면 게임은 창 공유 시 검은 화면만 넘어오므로, 작게 줄여 밝기를 확인합니다. */
function isBlackFrame(source: HTMLCanvasElement) {
  const probe = document.createElement("canvas");
  probe.width = 64;
  probe.height = 36;
  const context = probe.getContext("2d", { willReadFrequently: true });
  if (!context) return false;
  context.drawImage(source, 0, 0, probe.width, probe.height);
  const { data } = context.getImageData(0, 0, probe.width, probe.height);
  for (let index = 0; index < data.length; index += 4) {
    if (data[index] > 12 || data[index + 1] > 12 || data[index + 2] > 12) return false;
  }
  return true;
}

/**
 * 게임 창 화면 공유(getDisplayMedia)를 관리합니다.
 * 스트림은 <video>에 연결해 미리보기로 쓰고, captureFrame으로 현재 프레임을 PNG 파일로 뽑습니다.
 */
export function useDisplayCapture() {
  const streamRef = useRef<MediaStream | null>(null);
  const listenersRef = useRef<AbortController | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState<DisplayCaptureStatus>("idle");
  const [error, setError] = useState<DisplayCaptureError | null>(null);

  const stop = useCallback(() => {
    listenersRef.current?.abort();
    listenersRef.current = null;
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setStream(null);
    setStatus("idle");
    setError(null);
  }, []);

  const start = useCallback(async () => {
    if (streamRef.current) return;
    if (!isDisplayCaptureSupported()) {
      setError("unsupported");
      return;
    }

    setError(null);
    setStatus("requesting");
    try {
      const next = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: "window" },
        audio: false,
      });
      const [track] = next.getVideoTracks();
      if (!track || track.readyState === "ended") {
        next.getTracks().forEach(item => item.stop());
        throw new Error("No video track");
      }

      const listeners = new AbortController();
      listenersRef.current = listeners;
      track.addEventListener("ended", stop, { once: true, signal: listeners.signal });
      track.addEventListener("mute", () => setStatus("paused"), { signal: listeners.signal });
      track.addEventListener("unmute", () => setStatus("sharing"), { signal: listeners.signal });

      streamRef.current = next;
      setStream(next);
      setStatus(track.muted ? "paused" : "sharing");
    } catch (reason) {
      setStatus("idle");
      setError(reason instanceof DOMException && reason.name === "NotAllowedError" ? "denied" : "failed");
    }
  }, [stop]);

  /** 미리보기 <video>의 현재 프레임을 원본 해상도 PNG로 저장합니다. */
  const captureFrame = useCallback(async (video: HTMLVideoElement | null): Promise<File | null> => {
    if (!video || !streamRef.current) return null;
    if (video.paused) await video.play().catch(() => {});

    const { videoWidth, videoHeight } = video;
    if (!videoWidth || !videoHeight || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      setError("empty");
      return null;
    }

    const canvas = document.createElement("canvas");
    canvas.width = videoWidth;
    canvas.height = videoHeight;
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) {
      setError("failed");
      return null;
    }
    context.drawImage(video, 0, 0, videoWidth, videoHeight);
    if (isBlackFrame(canvas)) {
      setError("black");
      return null;
    }

    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
    if (!blob) {
      setError("failed");
      return null;
    }
    setError(null);
    return new File([blob], `game-window-${Date.now()}.png`, { type: "image/png" });
  }, []);

  useEffect(() => () => {
    listenersRef.current?.abort();
    streamRef.current?.getTracks().forEach(track => track.stop());
  }, []);

  return { stream, status, error, start, stop, captureFrame };
}
