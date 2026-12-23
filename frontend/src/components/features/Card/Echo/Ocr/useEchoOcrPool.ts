import { useCallback, useEffect, useRef, useState } from "react";

import { ocrErrorMessage } from "@/api/ocr.errors";
import type { CropMetadata } from "@/api/ocr.preprocess";
import { locale } from "@/locales/locale";
import type { EchoRuntime } from "@/runtime/echo.runtime";
import { patchEchoAt } from "@/runtime/characterData.helpers";
import { useAppStore } from "@/stores/appStore";
import { useCharacter } from "@/stores/characterDataStore";

import { echoOcrResultToRuntime, recognizeEchoImage, recognizePreparedEcho } from "./echoOcr.helpers";

export const MAX_OCR_IMAGES = 10;

/** Drag id of a pool tile inside the echo manager's DndContext. Slot ids there are numbers. */
export const poolDragId = (entryId: string) => `pool:${entryId}`;
export const poolEntryId = (dragId: string | number) =>
  typeof dragId === "string" && dragId.startsWith("pool:") ? dragId.slice(5) : null;

export function echoIconUrl(echoId: string | null) {
  return echoId ? `${import.meta.env.VITE_IMAGE_BASE}/ico/echos/${echoId}.webp` : "/default.webp";
}

/** signature: small grayscale copy of the crop, used to skip an echo that is already waiting. */
export type PreparedEchoImage = { file: File; metadata: CropMetadata; signature?: Uint8Array };
type EchoIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/**
 * One tile of the "new results" row in the echo manager.
 * source: what to send to OCR. null for an echo that was pushed out of a slot (kept so nothing is lost).
 */
export type EchoPoolEntry = {
  id: string;
  /** queued: waiting for OCR; the first queued entry is the one being recognized. */
  status: "queued" | "done" | "failed";
  previewUrl: string | null;
  echo: EchoRuntime | null;
  error: string | null;
  source: { prepared: PreparedEchoImage } | { file: File } | null;
};

/**
 * Holds images waiting for OCR and their results. Images are sent to the OCR server one at a time,
 * in the order they were added; a finished result can then be placed into an echo slot.
 */
export function useEchoOcrPool() {
  const { lang } = useAppStore();
  const { characterData, patchCharacterData } = useCharacter();
  const [entries, setEntries] = useState<EchoPoolEntry[]>([]);
  const entriesRef = useRef<EchoPoolEntry[]>([]);
  const runningRef = useRef<{ id: string; controller: AbortController } | null>(null);

  const commit = useCallback((update: (current: EchoPoolEntry[]) => EchoPoolEntry[]) => {
    entriesRef.current = update(entriesRef.current);
    setEntries(entriesRef.current);
  }, []);

  // Sends the first queued image, one at a time. Finishing it changes `entries`, which starts the next one.
  useEffect(() => {
    if (runningRef.current) return;
    const next = entries.find(entry => entry.status === "queued");
    if (!next?.source) return;

    const controller = new AbortController();
    runningRef.current = { id: next.id, controller };
    const { source, id } = next;
    const patch = (change: Partial<EchoPoolEntry>) =>
      commit(current => current.map(entry => entry.id === id ? { ...entry, ...change } : entry));

    void (async () => {
      let change: Partial<EchoPoolEntry>;
      try {
        const result = "prepared" in source
          ? await recognizePreparedEcho(source.prepared, lang, controller.signal)
          : await recognizeEchoImage(source.file, lang, controller.signal);
        change = { status: "done", echo: echoOcrResultToRuntime(result) };
      } catch (error) {
        const text = locale(lang).ocr;
        change = { status: "failed", error: ocrErrorMessage(error, text.errors, text.errorFallback) };
      }
      if (controller.signal.aborted) return;
      runningRef.current = null;
      patch(change);
    })();
  }, [entries, lang, commit]);

  const add = useCallback((sources: NonNullable<EchoPoolEntry["source"]>[]) => {
    const room = Math.max(0, MAX_OCR_IMAGES - entriesRef.current.length);
    const added = sources.slice(0, room).map((source): EchoPoolEntry => ({
      id: crypto.randomUUID(),
      status: "queued",
      previewUrl: URL.createObjectURL("prepared" in source ? source.prepared.file : source.file),
      echo: null,
      error: null,
      source,
    }));
    if (added.length) commit(current => [...current, ...added]);
  }, [commit]);

  const addFiles = useCallback((files: File[]) => {
    add(files.filter(file => file.type.startsWith("image/")).map(file => ({ file })));
  }, [add]);

  const addPrepared = useCallback((images: PreparedEchoImage[]) => {
    add(images.map(prepared => ({ prepared })));
  }, [add]);

  const remove = useCallback((id: string) => {
    const target = entriesRef.current.find(entry => entry.id === id);
    if (!target) return;
    if (runningRef.current?.id === id) {
      runningRef.current.controller.abort();
      runningRef.current = null;
    }
    if (target.previewUrl) URL.revokeObjectURL(target.previewUrl);
    commit(current => current.filter(entry => entry.id !== id));
  }, [commit]);

  const retry = useCallback((id: string) => {
    commit(current => current.map(entry => entry.id === id && entry.status === "failed" ? { ...entry, status: "queued", error: null } : entry));
  }, [commit]);

  /** Replaces a finished result with an edited one. */
  const update = useCallback((id: string, echo: EchoRuntime) => {
    commit(current => current.map(entry => entry.id === id && entry.status === "done" ? { ...entry, echo } : entry));
  }, [commit]);

  /** Puts a finished result into a slot. The echo that was there moves to the row instead of being lost. */
  const place = (id: string, index: EchoIndex) => {
    const target = entriesRef.current.find(entry => entry.id === id);
    if (!target?.echo) return;
    const displaced = characterData.echoData[index];
    patchCharacterData({ echoData: patchEchoAt(characterData, index, target.echo).echoData });
    if (target.previewUrl) URL.revokeObjectURL(target.previewUrl);
    commit(current => current.flatMap(entry => entry.id !== id
      ? [entry]
      : displaced.echoId
        ? [{ id: crypto.randomUUID(), status: "done", previewUrl: null, echo: structuredClone(displaced), error: null, source: null }]
        : []));
  };

  useEffect(() => () => {
    runningRef.current?.controller.abort();
    entriesRef.current.forEach(entry => {
      if (entry.previewUrl) URL.revokeObjectURL(entry.previewUrl);
    });
  }, []);

  return { entries, addFiles, addPrepared, remove, retry, update, place };
}

export type EchoOcrPool = ReturnType<typeof useEchoOcrPool>;
