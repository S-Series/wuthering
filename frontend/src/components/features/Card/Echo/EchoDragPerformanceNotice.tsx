import { useState } from "react";
import { locale } from "@/locales/locale";
import { useAppStore } from "@/stores/appStore";

export default function EchoDragPerformanceNotice({
  renderer,
  onConfirm,
}: {
  renderer: string | null;
  onConfirm: (dismissed: boolean) => void;
}) {
  const { lang } = useAppStore();
  const text = locale(lang).card;
  const [dismissed, setDismissed] = useState(false);

  return (
    <div className="echo-drag-performance-notice">
      <p>{text.dragNotice.body}</p>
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
        <span>{text.guide.dismiss}</span>
      </label>
      <div className="echo-drag-performance-notice__actions">
        <button type="button" className="confirm" onClick={() => onConfirm(dismissed)}>
          {text.dragNotice.confirm}
        </button>
      </div>
    </div>
  );
}
