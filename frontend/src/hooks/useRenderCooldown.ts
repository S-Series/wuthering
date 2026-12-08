import { useCallback, useEffect, useRef, useState } from "react";
import {
  getRenderCardStatus,
  requestRenderCard,
  type RenderCardPayload,
} from "@/api/render.api";

export type RenderStatus = "ready" | "lock" | "cooldown";

/** Seconds the button stays locked right after a request, until the server reports the real cooldown. */
const OPTIMISTIC_LOCK_SEC = 60;

export function formatRemain(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Owns the render-card cooldown: server status, the 1s countdown,
 * and cancelling a previous in-flight render when a new one starts.
 */
export function useRenderCooldown() {
  const [status, setStatus] = useState<RenderStatus>("ready");
  const [retryAfterSec, setRetryAfterSec] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const refreshStatus = useCallback(async (signal?: AbortSignal) => {
    try {
      const data = await getRenderCardStatus({ signal });
      if (signal?.aborted) return;
      setStatus(data.status);
      setRetryAfterSec(data.retryAfterSec);
    } catch (e) {
      if (signal?.aborted) return;
      console.error(e);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getRenderCardStatus({ signal: controller.signal })
      .then((data) => {
        setStatus(data.status);
        setRetryAfterSec(data.retryAfterSec);
      })
      .catch((e) => {
        if (!controller.signal.aborted) console.error(e);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    const timer = setInterval(() => {
      setRetryAfterSec((prev) => {
        if (prev > 1) return prev - 1;

        setStatus((current) =>
          current === "lock" || current === "cooldown" ? "ready" : current
        );
        return 0;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  /**
   * Resolves with the rendered image, or null when this request was
   * superseded or aborted. Rejects when the render itself fails.
   */
  const render = useCallback(
    async (payload: RenderCardPayload): Promise<Blob | null> => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const requestId = ++requestIdRef.current;
      setStatus("lock");
      setRetryAfterSec(OPTIMISTIC_LOCK_SEC);

      try {
        const result = await requestRenderCard(payload, { signal: controller.signal });
        if (controller.signal.aborted || requestIdRef.current !== requestId) return null;
        return result.blob;
      } catch (e) {
        if (controller.signal.aborted) return null;
        throw e;
      } finally {
        if (requestIdRef.current === requestId) abortRef.current = null;
        await refreshStatus(controller.signal);
      }
    },
    [refreshStatus]
  );

  return {
    status,
    retryAfterSec,
    canRender: status === "ready" && retryAfterSec <= 0,
    render,
  };
}
