import { createPublicKey, verify, type KeyObject } from "node:crypto";

// Ed25519 공개키(32바이트)를 SPKI DER로 감싸는 고정 접두부.
const SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");
const HEX_64 = /^[0-9a-f]{64}$/i;
const HEX_128 = /^[0-9a-f]{128}$/i;

export function parseDiscordPublicKey(hex: string | undefined): KeyObject | null {
  const value = (hex ?? "").trim();
  if (!HEX_64.test(value)) return null;
  return createPublicKey({
    key: Buffer.concat([SPKI_PREFIX, Buffer.from(value, "hex")]),
    format: "der",
    type: "spki",
  });
}

// Discord는 timestamp + 원본 body에 서명한다. body는 파싱 전 바이트 그대로여야 한다.
export function verifyDiscordSignature(
  publicKey: KeyObject,
  signature: unknown,
  timestamp: unknown,
  rawBody: Buffer,
): boolean {
  if (typeof signature !== "string" || !HEX_128.test(signature)) return false;
  if (typeof timestamp !== "string" || !timestamp || timestamp.length > 32) return false;
  try {
    return verify(
      null,
      Buffer.concat([Buffer.from(timestamp, "utf8"), rawBody]),
      publicKey,
      Buffer.from(signature, "hex"),
    );
  } catch {
    return false;
  }
}
