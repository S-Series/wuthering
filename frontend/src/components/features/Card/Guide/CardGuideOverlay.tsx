import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/stores/appStore";
import { locale } from "@/locales/locale";
import type { CardGuideStepKey } from "@/locales/locale.schema";

type GuideStep = {
  target: string;
  key: CardGuideStepKey;
};

type HighlightRect = {
  height: number;
  left: number;
  top: number;
  width: number;
};

type Props = {
  dismissed: boolean;
  onDismissedChange: (value: boolean) => void;
  onClose: () => void;
  onStepChange?: (step: GuideStep) => void;
};

// Titles and descriptions live in locales/dictionaries/card.ts (guide.steps).
const GUIDE_STEPS: GuideStep[] = [
  { target: "management", key: "management" },
  { target: "cloud-sync-panel", key: "cloudSync" },
  { target: "actions", key: "actions" },
  { target: "card-character", key: "character" },
  { target: "card-constellation", key: "constellation" },
  { target: "card-weapon", key: "weapon" },
  { target: "card-stats", key: "stats" },
  { target: "card-namecard", key: "namecard" },
  { target: "card-echos", key: "echos" },
  { target: "detail", key: "detail" },
  { target: "scoreboard", key: "scoreboard" },
];

function getStepIndexFromHash() {
  const match = window.location.hash.match(/^#card-guide-(\d+)$/);
  if (!match) return 0;

  const parsed = Number(match[1]) - 1;
  if (!Number.isFinite(parsed)) return 0;

  return Math.min(Math.max(0, parsed), GUIDE_STEPS.length - 1);
}

function getStepHash(index: number) {
  return index === 0 ? "#card-guide" : `#card-guide-${index + 1}`;
}

function getTargetRect(target: string): HighlightRect | null {
  const element = document.querySelector<HTMLElement>(
    `[data-card-guide="${target}"]`
  );

  if (!element) return null;

  const rect = element.getBoundingClientRect();
  const padding = Math.min(window.innerWidth * 0.012, 12);

  return {
    height: rect.height + padding * 2,
    left: rect.left - padding,
    top: rect.top - padding,
    width: rect.width + padding * 2,
  };
}

export default function CardGuideOverlay({
  dismissed,
  onDismissedChange,
  onClose,
  onStepChange,
}: Props) {
  const { lang } = useAppStore();
  const text = locale(lang).card.guide;
  const [stepIndex, setStepIndex] = useState(getStepIndexFromHash);
  const [rect, setRect] = useState<HighlightRect | null>(null);

  const currentStep = GUIDE_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === GUIDE_STEPS.length - 1;

  const panelStyle = useMemo(() => {
    const panelWidth = Math.min(window.innerWidth * 0.86, 360);
    const viewportPadding = Math.min(window.innerWidth * 0.04, 24);

    if (!rect) {
      return {
        left: `${Math.max(viewportPadding, (window.innerWidth - panelWidth) / 2)}px`,
        top: `${Math.max(viewportPadding, window.innerHeight * 0.22)}px`,
        width: `${panelWidth}px`,
      };
    }

    const nextToTarget = rect.left + rect.width + viewportPadding;
    const hasRightSpace = nextToTarget + panelWidth < window.innerWidth;
    const hasLeftSpace = rect.left - viewportPadding - panelWidth > viewportPadding;
    const belowTarget = rect.top + rect.height + viewportPadding;
    const hasBottomSpace = belowTarget + 210 < window.innerHeight;

    const left = hasRightSpace
      ? nextToTarget
      : hasLeftSpace
        ? rect.left - viewportPadding - panelWidth
        : Math.min(
            Math.max(viewportPadding, rect.left),
            window.innerWidth - panelWidth - viewportPadding
          );

    const top = hasRightSpace || hasLeftSpace
      ? Math.min(
          Math.max(viewportPadding, rect.top),
          window.innerHeight - 230 - viewportPadding
        )
      : hasBottomSpace
        ? belowTarget
        : Math.max(viewportPadding, rect.top - 230 - viewportPadding);

    return {
      left: `${left}px`,
      top: `${top}px`,
      width: `${panelWidth}px`,
    };
  }, [rect]);

  useEffect(() => {
    const onHashChange = () => setStepIndex(getStepIndexFromHash());

    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  useEffect(() => {
    onStepChange?.(currentStep);
  }, [currentStep, onStepChange]);

  useEffect(() => {
    const updateRect = () => setRect(getTargetRect(currentStep.target));
    const target = document.querySelector<HTMLElement>(
      `[data-card-guide="${currentStep.target}"]`
    );

    target?.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center",
    });

    const measureId = window.setTimeout(updateRect, 220);

    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);

    return () => {
      window.clearTimeout(measureId);
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [currentStep.target]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight" && !isLast) {
        window.location.hash = getStepHash(stepIndex + 1);
      }
      if (event.key === "ArrowLeft" && !isFirst) {
        window.location.hash = getStepHash(stepIndex - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFirst, isLast, onClose, stepIndex]);

  return (
    <div
      aria-modal="true"
      className="card-guide-overlay"
      role="dialog"
    >
      {rect && (
        <div
          aria-hidden="true"
          className="card-guide-spotlight"
          style={{
            height: `${rect.height}px`,
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            width: `${rect.width}px`,
          }}
        />
      )}

      <div className="card-guide-panel" style={panelStyle}>
        <div className="card-guide-progress">
          <span>{`${stepIndex + 1} / ${GUIDE_STEPS.length}`}</span>
          <a
            href="#"
            onClick={(event) => {
              event.preventDefault();
              onClose();
            }}
          >
            {text.close}
          </a>
        </div>

        <h2>{text.steps[currentStep.key].title}</h2>
        <p>{text.steps[currentStep.key].description}</p>

        <label className="card-guide-dismiss-option">
          <input
            type="checkbox"
            checked={dismissed}
            onChange={(event) => {
              onDismissedChange(event.currentTarget.checked);
            }}
          />
          <span>{text.dismiss}</span>
        </label>

        <div className="card-guide-actions">
          <a
            aria-disabled={isFirst}
            className={isFirst ? "disabled" : ""}
            href={isFirst ? getStepHash(stepIndex) : getStepHash(stepIndex - 1)}
          >
            {text.previous}
          </a>
          <a
            href={isLast ? "#" : getStepHash(stepIndex + 1)}
            onClick={
              isLast
                ? (event) => {
                    event.preventDefault();
                    onClose();
                  }
                : undefined
            }
          >
            {isLast ? text.done : text.next}
          </a>
        </div>
      </div>
    </div>
  );
}
