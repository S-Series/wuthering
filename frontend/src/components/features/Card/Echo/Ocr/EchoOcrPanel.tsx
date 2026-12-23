import { useEffect, useMemo, useRef, useState } from "react";
import { useDraggable } from "@dnd-kit/core";

import {
  checkOcrHealthByLang,
  wakeOcrByLang,
} from "@/api/ocr.api.helper";
import { ECHO_CANDIDATES, type EchoId } from "@/datas/echos";
import { locale } from "@/locales/locale";
import { getRandomGif } from "@/lib/randomImg";
import { useAppStore } from "@/stores/appStore";
import type { StatId } from "@/datas/stats";
import type { HarmonyId } from "@/datas/harmonies";

import "./EchoOcrPanel.css";
import "./EchoOcrPool.css";
import { useElevatedOverlay } from "@/contexts/useElevatedOverlay";
import { isDisplayCaptureSupported } from "@/hooks/useDisplayCapture";
import EchoShareCapture from "./EchoShareCapture";
import { MAX_OCR_IMAGES, echoIconUrl, poolDragId, type EchoOcrPool, type EchoPoolEntry } from "./useEchoOcrPool";

export type EchoOcrResult = {
  echoId: EchoId | null;
  echoName: string | null;
  cost: number;
  echoStats: [StatId, number][];
  setId?: HarmonyId | null;
};

function PoolTile({ entry, name, isRequesting, isSelected, onSelect, onRetry, onRemove }: {
  entry: EchoPoolEntry; name: string; isRequesting: boolean; isSelected: boolean; onSelect: () => void; onRetry: () => void; onRemove: () => void;
}) {
  const isDone = entry.status === "done";
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: poolDragId(entry.id), disabled: !isDone });
  return (
    <li className={`ocr-pool-tile ${entry.status} ${isRequesting ? "requesting" : ""} ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`}>
      <button
        type="button"
        ref={setNodeRef}
        className="ocr-pool-tile__main"
        title={entry.error ?? name}
        aria-label={entry.error ?? name}
        disabled={entry.status === "queued"}
        onClick={isDone ? onSelect : onRetry}
        {...attributes}
        {...listeners}
        aria-pressed={isDone ? isSelected : undefined}
      >
        <img
          src={isDone ? echoIconUrl(entry.echo?.echoId ?? null) : entry.previewUrl ?? "/default.webp"}
          alt=""
          onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = "/default.webp"; }}
        />
        {!isDone && <span className="ocr-pool-tile__state" aria-hidden="true">{entry.status === "failed" ? "!" : "…"}</span>}
      </button>
      <button type="button" className="ocr-pool-tile__remove" aria-label={`Remove ${name}`} onClick={onRemove}>×</button>
    </li>
  );
}

type Props = {
  pool: EchoOcrPool;
  /** The result being edited in the echo editor, if any. */
  selectedId: string | null;
  onSelect: (id: string) => void;
};

/**
 * OCR input of the echo manager. Images (file, paste, drop, shared game window) go to the pool,
 * are recognized one by one, and show up as tiles. Clicking a tile edits it in the echo editor;
 * dragging it onto a slot puts it there.
 * Must be rendered inside the manager's DndContext.
 */
export default function EchoOcrPanel({ pool, selectedId, onSelect }: Props) {
  const { lang } = useAppStore();
  const { openElevatedOverlay } = useElevatedOverlay();
  const slotRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isHealthy, setHealthy] = useState<boolean | null>(null);
  const [isFocused, setFocused] = useState(false);
  const canShare = useMemo(() => isDisplayCaptureSupported(), []);

  const localeText = useMemo(() => locale(lang).ocr, [lang]);
  const { entries, addFiles, addPrepared, remove, retry } = pool;
  const room = MAX_OCR_IMAGES - entries.length;
  const failed = entries.find(entry => entry.status === "failed");
  const requestingId = entries.find(entry => entry.status === "queued")?.id;
  const entryName = (entry: EchoPoolEntry) =>
    ECHO_CANDIDATES[lang].find(item => item.echoId === entry.echo?.echoId)?.text
      ?? (entry.status === "done" ? localeText.batchEmptySlot : localeText.loading);

  const openShare = () => {
    openElevatedOverlay(
      <EchoShareCapture
        capacity={room}
        known={entries.flatMap(entry => entry.source && "prepared" in entry.source && entry.source.prepared.signature ? [entry.source.prepared.signature] : [])}
        onApply={addPrepared}
      />,
      { title: localeText.shareWindow, width: "min(96vw, 68rem)", height: "min(88vh, 42rem)", ratio: null, closeOnBackdrop: false },
    );
  };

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
      if (!isFocused) return;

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

      addFiles(pastedFile);

      event.preventDefault();
    };

    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [isFocused, addFiles]);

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
            onDrop={event => { event.preventDefault(); addFiles(Array.from(event.dataTransfer.files)); }}
          >
            <span className={`ocr-upload-label ${lang}-font`}>{localeText.inputTitle}</span>
            <span className="ocr-pool-count">{entries.length}/{MAX_OCR_IMAGES}</span>
            <input
              className="image-input"
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              disabled={room <= 0}
              onChange={(event) => {
                const selectedFiles = Array.from(event.target.files ?? []);
                event.target.value = "";
                addFiles(selectedFiles);
              }}
            />
            {entries.length === 0 ? (
              <button
                type="button"
                className="ocr-file-slot__empty"
                onClick={() => fileInputRef.current?.click()}
              >
                <span className={`${lang}-font`}>
                  {isFocused ? localeText.description2 : localeText.description1}
                </span>
              </button>
            ) : (
              <div className="ocr-pool">
                <ul className="ocr-pool__list" aria-label={localeText.batchNewResults}>
                  {entries.map(entry => <PoolTile
                    key={entry.id}
                    entry={entry}
                    name={entryName(entry)}
                    isRequesting={entry.id === requestingId}
                    isSelected={entry.id === selectedId}
                    onSelect={() => onSelect(entry.id)}
                    onRetry={() => retry(entry.id)}
                    onRemove={() => remove(entry.id)}
                  />)}
                </ul>
                <p className="ocr-pool__hint" role={failed ? "alert" : undefined}>{failed?.error ?? localeText.poolHint}</p>
              </div>
            )}
            <div className="ocr-file-slot__actions">
              {canShare && (
                <button type="button" className="ocr-file-slot__request" disabled={room <= 0} onClick={openShare}>
                  {localeText.shareWindow}
                </button>
              )}
              <button type="button" className="ocr-file-slot__request" disabled={room <= 0} onClick={() => fileInputRef.current?.click()}>
                {localeText.batchAdd}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
