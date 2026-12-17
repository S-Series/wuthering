import { useEffect, useRef, useState } from "react";
import { ocrErrorMessage } from "@/api/ocr.errors";
import { prepareOcrImage } from "@/api/ocr.preprocess";
import { recognizeEchoImage } from "@/components/features/Card/Echo/Ocr/echoOcr.helpers";
import type { EchoOcrResult } from "@/components/features/Card/Echo/Ocr/EchoOcrPanel";
import { FixedStats } from "@/datas/stats";
import { isDisplayCaptureSupported, useDisplayCapture, type DisplayCaptureError } from "@/hooks/useDisplayCapture";
import { locale } from "@/locales/locale";
import { useAppStore, type LangType } from "@/stores/appStore";
import "./LiveOcr.css";
import "./ShareOcrTest.css";

const SHARE_ERRORS: Record<DisplayCaptureError, string> = {
  unsupported: "화면 공유를 지원하는 PC Chrome / Edge에서 HTTPS 또는 localhost로 접속해주세요.",
  denied: "게임 창 공유가 취소되었거나 허용되지 않았습니다.",
  failed: "게임 창을 캡처하지 못했습니다.",
  empty: "아직 게임 창 영상을 받지 못했습니다. 잠시 후 다시 시도해주세요.",
  black: "검은 화면만 캡처되었습니다. 게임을 창 모드나 테두리 없는 창 모드로 바꿔주세요.",
};

type Step<T> = { status: "idle" | "running" } | { status: "done"; elapsedMs: number; value: T } | { status: "error"; elapsedMs: number; error: string };
type Capture = { id: number; file: File; url: string; width: number; height: number; capturedAt: Date };

const idle = { status: "idle" } as const;
const seconds = (ms: number) => `${(ms / 1_000).toFixed(2)}초`;

/** 화면에는 사용자 문구를, 괄호에는 디버깅용 오류 코드를 함께 보여줍니다. */
function errorMessage(error: unknown, lang: LangType) {
  const text = locale(lang).ocr;
  const message = ocrErrorMessage(error, text.errors, text.errorFallback);
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && !message.includes(code) ? `${message} [${code}]` : message;
}

async function timed<T>(task: () => Promise<T>, lang: LangType): Promise<Step<T>> {
  const startedAt = performance.now();
  try {
    const value = await task();
    return { status: "done", elapsedMs: performance.now() - startedAt, value };
  } catch (error) {
    return { status: "error", elapsedMs: performance.now() - startedAt, error: errorMessage(error, lang) };
  }
}

function statLabel(id: string) {
  if (id === "dummy") return "(빈 옵션)";
  const stat = FixedStats[id as keyof typeof FixedStats];
  return stat ? `${stat.kr} (${id})` : id;
}

export default function ShareOcrTest() {
  const { lang } = useAppStore();
  const share = useDisplayCapture();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const runRef = useRef<AbortController | null>(null);
  const [capture, setCapture] = useState<Capture | null>(null);
  const [crop, setCrop] = useState<Step<{ url: string; regions: number }>>(idle);
  const [ocr, setOcr] = useState<Step<EchoOcrResult>>(idle);
  const [videoSize, setVideoSize] = useState("");
  const isSharing = share.status === "sharing" || share.status === "paused";
  const isRunning = crop.status === "running" || ocr.status === "running";

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = share.stream;
    if (share.stream) void video.play().catch(() => {});
  }, [share.stream]);

  useEffect(() => () => runRef.current?.abort(), []);

  useEffect(() => () => {
    if (capture) URL.revokeObjectURL(capture.url);
  }, [capture]);

  useEffect(() => () => {
    if (crop.status === "done") URL.revokeObjectURL(crop.value.url);
  }, [crop]);

  async function runPipeline(file: File) {
    runRef.current?.abort();
    const controller = new AbortController();
    runRef.current = controller;
    const { signal } = controller;

    setCrop({ status: "running" });
    setOcr(idle);
    const cropStep = await timed(async () => {
      const prepared = await prepareOcrImage(file, signal, { splitHeader: true, source: "window" });
      return { url: URL.createObjectURL(prepared.file), regions: prepared.metadata.bands.length };
    }, lang);
    if (signal.aborted) return;
    setCrop(cropStep);
    if (cropStep.status !== "done") return;

    setOcr({ status: "running" });
    const ocrStep = await timed(() => recognizeEchoImage(file, lang, signal), lang);
    if (!signal.aborted) setOcr(ocrStep);
  }

  async function captureAndRun() {
    const video = videoRef.current;
    const file = await share.captureFrame(video);
    if (!file || !video) return;
    const next: Capture = {
      id: Date.now(),
      file,
      url: URL.createObjectURL(file),
      width: video.videoWidth,
      height: video.videoHeight,
      capturedAt: new Date(),
    };
    setCapture(next);
    await runPipeline(file);
  }

  return (
    <section className="live-ocr share-ocr" aria-labelledby="share-ocr-title">
      <header className="live-ocr-header">
        <div>
          <h2 id="share-ocr-title">화면 공유 OCR 테스트</h2>
          <p>게임 창을 공유하고 캡처하면 에코 OCR 패널과 같은 경로(전처리 → 서버·브라우저 OCR → 결과 확정)로 인식합니다.</p>
        </div>
        <div className="share-ocr-actions">
          {isSharing ? <>
            <button type="button" onClick={() => void captureAndRun()} disabled={isRunning || share.status === "paused"}>캡처 후 인식</button>
            <button type="button" onClick={share.stop}>공유 중지</button>
          </> : <button type="button" onClick={() => void share.start()} disabled={share.status === "requesting"}>게임 창 공유</button>}
          {capture && !isSharing && <button type="button" onClick={() => void runPipeline(capture.file)} disabled={isRunning}>마지막 캡처 다시 인식</button>}
        </div>
      </header>

      {!isDisplayCaptureSupported() && <p role="alert" className="live-ocr-error">{SHARE_ERRORS.unsupported}</p>}
      {share.status === "requesting" && <p role="status">공유할 게임 창을 선택해주세요.</p>}
      {share.status === "paused" && <p role="status">게임 창의 영상이 일시 중단되었습니다.</p>}
      {share.error && <p role="alert" className="live-ocr-error">{SHARE_ERRORS[share.error]}</p>}

      <div className="share-ocr-grid">
        <section className="live-ocr-panel" aria-labelledby="share-ocr-live">
          <h3 id="share-ocr-live">실시간 미리보기</h3>
          <video
            ref={videoRef}
            className="share-ocr-video"
            hidden={!isSharing}
            muted
            playsInline
            autoPlay
            onResize={event => setVideoSize(`${event.currentTarget.videoWidth}×${event.currentTarget.videoHeight}`)}
          />
          {isSharing ? <p>공유 해상도 {videoSize || "확인 중…"} · 상태 {share.status}</p> : <p>게임 창을 공유하면 여기에 표시됩니다.</p>}
        </section>

        <section className="live-ocr-panel" aria-labelledby="share-ocr-frame">
          <h3 id="share-ocr-frame">캡처한 프레임</h3>
          {capture ? <figure>
            <img src={capture.url} alt="캡처한 게임 창 프레임" />
            <figcaption>
              {capture.capturedAt.toLocaleTimeString("ko-KR")} · {capture.width}×{capture.height} · {(capture.file.size / 1024).toFixed(0)}KB ·{" "}
              <a href={capture.url} download={capture.file.name}>PNG 저장</a>
            </figcaption>
          </figure> : <p>캡처하면 OCR에 보낸 원본 프레임이 표시됩니다.</p>}
        </section>

        <section className="live-ocr-panel" aria-labelledby="share-ocr-crop">
          <h3 id="share-ocr-crop">1. 에코 영역 전처리</h3>
          {crop.status === "idle" && <p>대기 중</p>}
          {crop.status === "running" && <p className="live-ocr-progress" role="status">에코 영역 찾는 중…</p>}
          {crop.status === "error" && <p className="live-ocr-error">{crop.error} ({seconds(crop.elapsedMs)})</p>}
          {crop.status === "done" && <figure>
            <img src={crop.value.url} alt="OCR용으로 잘라낸 에코 영역" />
            <figcaption>영역 {crop.value.regions}개 · {seconds(crop.elapsedMs)}</figcaption>
          </figure>}
        </section>

        <section className="live-ocr-panel" aria-labelledby="share-ocr-result">
          <h3 id="share-ocr-result">2. OCR 결과 (언어: {lang})</h3>
          {ocr.status === "idle" && <p>전처리가 끝나면 인식을 시작합니다.</p>}
          {ocr.status === "running" && <p className="live-ocr-progress" role="status">OCR 요청 중… (서버가 자고 있으면 20~30초 걸릴 수 있습니다)</p>}
          {ocr.status === "error" && <p className="live-ocr-error">{ocr.error} ({seconds(ocr.elapsedMs)})</p>}
          {ocr.status === "done" && <>
            <dl className="live-ocr-regions">
              <div><dt>에코</dt><dd>{ocr.value.echoName ?? "-"} ({ocr.value.echoId ?? "미확정"})</dd></div>
              <div><dt>COST</dt><dd>{ocr.value.cost}</dd></div>
              <div><dt>하모니</dt><dd>{ocr.value.setId ?? "-"}</dd></div>
              {ocr.value.echoStats.map(([id, value], index) => <div key={`${id}-${index}`}>
                <dt>옵션 {index + 1}</dt>
                <dd>{statLabel(id)} · {value}</dd>
              </div>)}
            </dl>
            <p>처리 시간 {seconds(ocr.elapsedMs)}</p>
            <details>
              <summary>원본 JSON</summary>
              <pre>{JSON.stringify(ocr.value, null, 2)}</pre>
            </details>
          </>}
        </section>
      </div>
    </section>
  );
}
