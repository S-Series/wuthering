import { useCallback, useEffect, useRef, useState } from "react";
import { recognizeBrowserOcr, type BrowserOcrRegion } from "@/api/ocr.browser";
import { prepareOcrImage } from "@/api/ocr.preprocess";
import type { OcrRegionId } from "@/api/ocr.regions";
import { useAppStore } from "@/stores/appStore";
import "./LiveOcr.css";

const FRAME_INTERVAL_MS = 1_000;
const REGION_LABELS: Record<OcrRegionId, string> = {
  name: "에코 이름 / 하모니",
  cost: "COST",
  main_1: "주옵션",
  main_2: "고정옵션",
  sub_1: "부옵션 1",
  sub_2: "부옵션 2",
  sub_3: "부옵션 3",
  sub_4: "부옵션 4",
  sub_5: "부옵션 5",
};

type Frame = { file: File; capturedAt: Date };
type OcrReport = { frame: Frame; elapsedMs: number } & (
  { regions: BrowserOcrRegion[]; error?: never } | { error: string; regions?: never }
);
type ShareStatus = "idle" | "requesting" | "sharing" | "paused";

function FrameImage({ frame, alt }: { frame: Frame; alt: string }) {
  const { file } = frame;
  const setImage = useCallback((image: HTMLImageElement | null) => {
    if (!image) return;
    const url = URL.createObjectURL(file);
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return <img ref={setImage} alt={alt} />;
}

function captureErrorMessage(error: unknown) {
  if (error instanceof DOMException && error.name === "NotAllowedError") {
    return "게임 창 공유가 취소되었거나 허용되지 않았습니다.";
  }
  return error instanceof Error ? error.message : "게임 창을 캡처하지 못했습니다.";
}

export default function LiveOcr() {
  const { lang } = useAppStore();
  const session = useRef<AbortController | null>(null);
  const [shareStatus, setShareStatus] = useState<ShareStatus>("idle");
  const [captureError, setCaptureError] = useState("");
  const [preview, setPreview] = useState<Frame | null>(null);
  const [progress, setProgress] = useState("");
  const [report, setReport] = useState<OcrReport | null>(null);

  useEffect(() => () => session.current?.abort(), []);

  function stopSharing() {
    session.current?.abort();
    session.current = null;
    setShareStatus("idle");
    setProgress("");
  }

  async function startSharing() {
    if (session.current) return;
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setCaptureError("화면 공유를 지원하는 데스크톱 브라우저에서 HTTPS 또는 localhost로 접속해주세요.");
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    session.current = controller;
    setShareStatus("requesting");
    setCaptureError("");

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: "window" }, audio: false });
      if (signal.aborted) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }

      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      signal.addEventListener("abort", () => {
        stream.getTracks().forEach(track => track.stop());
        video.pause();
        video.srcObject = null;
      }, { once: true });

      const [track] = stream.getVideoTracks();
      if (!track || track.readyState === "ended") throw new Error("공유된 게임 창의 영상을 받지 못했습니다.");
      track.addEventListener("ended", stopSharing, { once: true, signal });

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error("캡처한 화면을 이미지로 변환할 수 없습니다.");

      await video.play();
      if (signal.aborted) return;
      let pendingFrame: Frame | null = null;
      let processing = false;
      let encoding = false;

      setPreview(null);
      setReport(null);
      setShareStatus(track.muted ? "paused" : "sharing");
      track.addEventListener("mute", () => {
        pendingFrame = null;
        setShareStatus("paused");
      }, { signal });
      track.addEventListener("unmute", () => setShareStatus("sharing"), { signal });

      async function readPendingFrames() {
        if (processing) return;
        processing = true;
        try {
          while (pendingFrame && !signal.aborted) {
            const frame = pendingFrame;
            pendingFrame = null;
            const startedAt = performance.now();
            setProgress("에코 영역 찾는 중…");

            try {
              const image = await prepareOcrImage(frame.file, signal, { splitHeader: true, source: "window" });
              const regions = await recognizeBrowserOcr(image.file, image.metadata, lang, signal, {
                onProgress: ({ stage, completed, total }) => {
                  if (!signal.aborted) setProgress(`${stage} · ${completed}/${total} 영역`);
                },
              });
              if (!signal.aborted) setReport({ frame, elapsedMs: performance.now() - startedAt, regions });
            } catch (error) {
              if (!signal.aborted) setReport({
                frame,
                elapsedMs: performance.now() - startedAt,
                error: error instanceof Error ? error.message : "브라우저 OCR에 실패했습니다.",
              });
            }
          }
        } finally {
          processing = false;
          if (!signal.aborted) setProgress("");
        }
      }

      const captureFrame = () => {
        if (signal.aborted || encoding || track.muted || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
        const { videoWidth, videoHeight } = video;
        if (!videoWidth || !videoHeight) return;
        if (canvas.width !== videoWidth) canvas.width = videoWidth;
        if (canvas.height !== videoHeight) canvas.height = videoHeight;

        context.drawImage(video, 0, 0);
        const capturedAt = new Date();
        encoding = true;
        canvas.toBlob(blob => {
          encoding = false;
          if (signal.aborted || track.muted) return;
          if (!blob) {
            setCaptureError("캡처한 화면을 이미지로 변환하지 못했습니다.");
            return;
          }
          const frame = { file: new File([blob], "game-frame.png", { type: blob.type }), capturedAt };
          setCaptureError("");
          setPreview(frame);
          pendingFrame = frame;
          void readPendingFrames();
        });
      };

      const timer = window.setInterval(captureFrame, FRAME_INTERVAL_MS);
      signal.addEventListener("abort", () => window.clearInterval(timer), { once: true });
      captureFrame();
    } catch (error) {
      if (signal.aborted) return;
      stopSharing();
      setCaptureError(captureErrorMessage(error));
    }
  }

  const isSharing = shareStatus === "sharing" || shareStatus === "paused";

  return (
    <section className="live-ocr" aria-labelledby="live-ocr-title">
      <header className="live-ocr-header">
        <div>
          <h2 id="live-ocr-title">실시간 OCR</h2>
          <p>게임 창을 공유하고 에코 상세 화면을 열면 브라우저에서 스탯을 읽습니다.</p>
        </div>
        {isSharing ? <button type="button" onClick={stopSharing}>공유 중지</button> :
          <button type="button" onClick={() => void startSharing()} disabled={shareStatus === "requesting"}>
            게임 창 공유
          </button>}
      </header>
      {shareStatus === "requesting" && <p role="status">공유할 게임 창을 선택해주세요.</p>}
      {shareStatus === "paused" && <p role="status">게임 창의 영상이 일시 중단되었습니다.</p>}
      {captureError && <p role="alert" className="live-ocr-error">{captureError}</p>}

      <section className="live-ocr-panel" aria-labelledby="live-ocr-preview">
        <h3 id="live-ocr-preview">게임 창 미리보기</h3>
        {preview ? <figure>
          <FrameImage frame={preview} alt="가장 최근에 캡처한 게임 창" />
          <figcaption>{preview.capturedAt.toLocaleTimeString("ko-KR")} 캡처</figcaption>
        </figure> : <p>{isSharing ? "첫 프레임을 기다리는 중…" : "게임 창을 공유하면 약 1초마다 갱신됩니다."}</p>}
      </section>

      <section className="live-ocr-panel" aria-labelledby="live-ocr-result">
        <h3 id="live-ocr-result">OCR 결과</h3>
        {progress && <p className="live-ocr-progress" role="status">{progress}</p>}
        {report ? <div className="live-ocr-result-grid">
          <figure>
            <FrameImage frame={report.frame} alt="이 OCR 결과에 사용된 게임 창 프레임" />
            <figcaption>{report.frame.capturedAt.toLocaleTimeString("ko-KR")} 캡처 · 처리 시간 {(report.elapsedMs / 1_000).toFixed(2)}초</figcaption>
          </figure>
          {report.regions ? <dl className="live-ocr-regions">
            {report.regions.map(region => <div key={region.id}>
              <dt>{REGION_LABELS[region.id]}</dt>
              <dd>{region.success ? region.texts.join(" · ") || "인식한 텍스트 없음" : region.error || "인식 실패"}</dd>
            </div>)}
          </dl> : <p className="live-ocr-error">{report.error}</p>}
        </div> : <p>인식이 끝나면 사용한 프레임과 처리 시간이 표시됩니다.</p>}
      </section>
    </section>
  );
}
