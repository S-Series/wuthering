import { auth } from "@/firebase/firebase";
import type { UserProfile } from "@/firebase/firebase";
import type { CharacterId } from "@/datas/ids";
import type { CharacterData } from "@/types/character.type";
import type { CharacterDataSnapshot } from "@/stores/characterDataStorage";

/** Failures carry a reason code only; the UI maps it to locale text (card.cloudSync*). */
export type CloudSyncFailure = {
  ok: false;
  reason: "login-required" | "membership-required" | "request-failed";
  status?: number;
};

export type CloudSyncResult =
  | { ok: true; updatedAt: string | null }
  | CloudSyncFailure;

export type CloudDownloadResult =
  | { ok: true; data: CharacterDataSnapshot; updatedAt: string | null }
  | CloudSyncFailure;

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
    };
  }

  const user = auth?.currentUser ?? null;

  if (!user) {
    return {
      ok: false,
      reason: "login-required",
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
    };
  }

  if (response.status === 401) {
    return {
      ok: false,
      reason: "login-required",
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      reason: "request-failed",
      status: response.status,
    };
  }

  const body = (await response.json()) as { updatedAt?: string | null };

  return {
    ok: true,
    updatedAt: body.updatedAt ?? null,
  };
}

async function requestCharacterCloudData(
  characterId?: CharacterId
): Promise<CloudDownloadResult> {
  const gatewayUrl = import.meta.env.VITE_GATEWAY_URL;

  if (!gatewayUrl) {
    return {
      ok: false,
      reason: "request-failed",
    };
  }

  const user = auth?.currentUser ?? null;

  if (!user) {
    return {
      ok: false,
      reason: "login-required",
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
    };
  }

  if (response.status === 401) {
    return {
      ok: false,
      reason: "login-required",
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      reason: "request-failed",
      status: response.status,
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
