const NOTICE_DISMISSED_KEY = "wuthering.echoDragPerformanceNotice.dismissed";
const NOTICE_SHOWN_KEY = "wuthering.echoDragPerformanceNotice.shown";
const SOFTWARE_RENDERER_KEYWORDS = [
  "swiftshader",
  "software",
  "llvmpipe",
  "warp",
  "microsoft basic render",
  "mesa offscreen",
];

type GpuAccelerationWarning = {
  shouldWarn: boolean;
  renderer: string | null;
};

export function detectGpuAccelerationWarning(): GpuAccelerationWarning {
  if (typeof document === "undefined") {
    return { shouldWarn: false, renderer: null };
  }

  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");

  if (!gl) {
    return { shouldWarn: true, renderer: null };
  }

  const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = debugInfo
    ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? "")
    : "";
  const normalizedRenderer = renderer.toLowerCase();

  return {
    shouldWarn: SOFTWARE_RENDERER_KEYWORDS.some((keyword) =>
      normalizedRenderer.includes(keyword)
    ),
    renderer: renderer || null,
  };
}

export function shouldShowEchoDragPerformanceNotice() {
  if (typeof window === "undefined") return false;
  if (window.localStorage.getItem(NOTICE_DISMISSED_KEY) === "true") return false;
  if (window.sessionStorage.getItem(NOTICE_SHOWN_KEY) === "true") return false;

  return detectGpuAccelerationWarning().shouldWarn;
}

export function markEchoDragPerformanceNoticeShown() {
  window.sessionStorage.setItem(NOTICE_SHOWN_KEY, "true");
}

export function dismissEchoDragPerformanceNotice() {
  window.localStorage.setItem(NOTICE_DISMISSED_KEY, "true");
}
