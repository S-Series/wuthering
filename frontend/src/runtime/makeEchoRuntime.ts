import { getEcho, type EchoId } from "@/datas/echos";
import { createEmptyEchoRuntime, type EchoRuntime } from "@/runtime/echo.runtime";

export const makeEchoRuntime = (echoId: EchoId): EchoRuntime => {
  const leaf = getEcho(echoId);

  if (leaf) {
    const rt = createEmptyEchoRuntime(leaf.cost);

    rt.echoId = echoId;
    rt.setId = Array.isArray(leaf.type) ? (leaf.type[0] ?? "") : "";

    return rt;
  }

  const fallback = createEmptyEchoRuntime(1);
  fallback.echoId = echoId;
  fallback.setId = null;
  return fallback;
};
