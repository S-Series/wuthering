import { useState } from "react";

export default function EchoDragPerformanceNotice({
  renderer,
  onConfirm,
}: {
  renderer: string | null;
  onConfirm: (dismissed: boolean) => void;
}) {
  const [dismissed, setDismissed] = useState(false);

  return (
    <div className="echo-drag-performance-notice">
      <p>
        현재 브라우저가 소프트웨어 렌더링으로 동작 중일 수 있습니다. 에코 목록
        드래그가 버벅이면 브라우저 설정에서 하드웨어 가속을 켜는 것을 권장합니다.
      </p>
      {renderer ? (
        <p className="echo-drag-performance-notice__renderer en-font">
          Renderer: {renderer}
        </p>
      ) : null}
      <label className="echo-drag-performance-notice__option">
        <input
          type="checkbox"
          checked={dismissed}
          onChange={(event) => setDismissed(event.target.checked)}
        />
        <span>다시 보지 않기</span>
      </label>
      <div className="echo-drag-performance-notice__actions">
        <button type="button" className="confirm" onClick={() => onConfirm(dismissed)}>
          확인
        </button>
      </div>
    </div>
  );
}
