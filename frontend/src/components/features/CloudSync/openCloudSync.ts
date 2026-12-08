/** CloudSyncManager (mounted once in Layout) listens for this and opens the sync overlay. */
export const OPEN_CLOUD_SYNC_EVENT = "wuthering:open-cloud-sync";

export function openCloudSync() {
  window.dispatchEvent(new CustomEvent(OPEN_CLOUD_SYNC_EVENT));
}
