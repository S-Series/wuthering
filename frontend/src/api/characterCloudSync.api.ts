import { auth } from "@/firebase/firebase";
import type { UserProfile } from "@/firebase/firebase";
import type { CharacterId } from "@/datas/ids";
import type { CharacterData } from "@/types/character.type";
import type { CharacterDataSnapshot } from "@/stores/characterDataStorage";

export type CloudSyncResult =
  | { ok: true; updatedAt: string | null }
  | { ok: false; reason: "login-required" | "membership-required" | "request-failed"; message: string };

export type CloudDownloadResult =
  | { ok: true; data: CharacterDataSnapshot; updatedAt: string | null }
  | { ok: false; reason: "login-required" | "membership-required" | "request-failed"; message: string };

export function isMembershipUser(user: UserProfile | null) {
  if (!user) return false;

  const status = user.status?.toLowerCase() ?? "active";
  const expiresAt = user.membershipExpiresAt;

  if (status !== "active") return false;
  if (!expiresAt) return true;

  return new Date(expiresAt).getTime() > Date.now();
}

export async function uploadCharacterCloudData(
  data: CharacterDataSnapshot | CharacterData,
  characterId?: CharacterId,
): Promise<CloudSyncResult> {
  const gatewayUrl = import.meta.env.VITE_GATEWAY_URL;

  if (!gatewayUrl) {
    return {
      ok: false,
      reason: "request-failed",
      message: "VITE_GATEWAY_URL is missing",
    };
  }

  const user = auth?.currentUser ?? null;

  if (!user) {
    return {
      ok: false,
      reason: "login-required",
      message: "로그인이 필요합니다.",
    };
  }

  const idToken = await user.getIdToken();
  const response = await fetch(`${gatewayUrl}/api/character-data`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ data, characterId }),
  });

  if (response.status === 403) {
    return {
      ok: false,
      reason: "membership-required",
      message: "멤버십 기능입니다.",
    };
  }

  if (response.status === 401) {
    return {
      ok: false,
      reason: "login-required",
      message: "로그인이 필요합니다.",
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      reason: "request-failed",
      message: `클라우드 동기화에 실패했습니다. (${response.status})`,
    };
  }

  const body = (await response.json()) as { updatedAt?: string | null };

  return {
    ok: true,
    updatedAt: body.updatedAt ?? null,
  };
}

export type CloudSelectedSyncResult =
  | { ok: true; updatedAt: string | null; savedCharacterIds: CharacterId[] }
  | {
      ok: false;
      reason: "login-required" | "membership-required" | "request-failed";
      message: string;
      // Characters the gateway had already merged before the request failed.
      savedCharacterIds: CharacterId[];
      updatedAt: string | null;
    };

/**
 * Uploads only the characters contained in `data`. The gateway merges each one
 * into the cloud snapshot, so characters that are not included stay untouched.
 */
export async function uploadSelectedCharacterCloudData(
  data: CharacterDataSnapshot,
): Promise<CloudSelectedSyncResult> {
  const fail = (
    reason: "login-required" | "membership-required" | "request-failed",
    message: string,
    savedCharacterIds: CharacterId[] = [],
    updatedAt: string | null = null,
  ): CloudSelectedSyncResult => ({ ok: false, reason, message, savedCharacterIds, updatedAt });

  const gatewayUrl = import.meta.env.VITE_GATEWAY_URL;
  if (!gatewayUrl) return fail("request-failed", "VITE_GATEWAY_URL is missing");

  const user = auth?.currentUser ?? null;
  if (!user) return fail("login-required", "로그인이 필요합니다.");

  const idToken = await user.getIdToken();
  const response = await fetch(`${gatewayUrl}/api/character-data/selected`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ data }),
  });

  if (response.status === 403) return fail("membership-required", "멤버십 기능입니다.");
  if (response.status === 401) return fail("login-required", "로그인이 필요합니다.");

  const body = (await response.json().catch(() => ({}))) as {
    updatedAt?: string | null;
    savedCharacterIds?: unknown;
  };
  const savedCharacterIds = Array.isArray(body.savedCharacterIds)
    ? body.savedCharacterIds.filter((id): id is CharacterId => typeof id === "string" && id in data)
    : [];
  const updatedAt = typeof body.updatedAt === "string" ? body.updatedAt : null;

  if (!response.ok) {
    return fail(
      "request-failed",
      `클라우드 동기화에 실패했습니다. (${response.status})`,
      savedCharacterIds,
      updatedAt,
    );
  }

  return { ok: true, updatedAt, savedCharacterIds };
}

async function requestCharacterCloudData(
  characterId?: CharacterId
): Promise<CloudDownloadResult> {
  const gatewayUrl = import.meta.env.VITE_GATEWAY_URL;

  if (!gatewayUrl) {
    return {
      ok: false,
      reason: "request-failed",
      message: "VITE_GATEWAY_URL is missing",
    };
  }

  const user = auth?.currentUser ?? null;

  if (!user) {
    return {
      ok: false,
      reason: "login-required",
      message: "로그인이 필요합니다.",
    };
  }

  const idToken = await user.getIdToken();
  const url = new URL(`${gatewayUrl}/api/character-data`);

  if (characterId) {
    url.searchParams.set("characterId", characterId);
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (response.status === 403) {
    return {
      ok: false,
      reason: "membership-required",
      message: "멤버십 기능입니다.",
    };
  }

  if (response.status === 401) {
    return {
      ok: false,
      reason: "login-required",
      message: "로그인이 필요합니다.",
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      reason: "request-failed",
      message: `클라우드 데이터를 불러오지 못했습니다. (${response.status})`,
    };
  }

  const body = (await response.json()) as {
    data?: unknown;
    updatedAt?: string | null;
  };

  return {
    ok: true,
    data:
      body.data && typeof body.data === "object" && !Array.isArray(body.data)
        ? body.data as CharacterDataSnapshot
        : {},
    updatedAt: body.updatedAt ?? null,
  };
}

// Coalesce only identical in-flight reads, scoped to the authenticated user.
const cloudDownloads = new Map<string, Promise<CloudDownloadResult>>();
export function downloadCharacterCloudData(characterId?: CharacterId): Promise<CloudDownloadResult> {
  const uid = auth?.currentUser?.uid;
  if (!uid) return requestCharacterCloudData(characterId);
  const key = JSON.stringify([uid, characterId ?? null]);
  const existing = cloudDownloads.get(key);
  if (existing) return existing;
  const request = requestCharacterCloudData(characterId).finally(() => {
    if (cloudDownloads.get(key) === request) cloudDownloads.delete(key);
  });
  cloudDownloads.set(key, request);
  return request;
}
