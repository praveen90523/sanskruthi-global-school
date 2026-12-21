import { mediaSlots, type MediaSlotId } from "@/data/media-slots";
import type { MediaLibrary } from "@/types/content";
import type { MediaAsset } from "@/types/media";

export function isPublicMediaUrl(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function resolveAsset(library: MediaLibrary, assetId?: string): MediaAsset | null {
  const asset = assetId ? library.assets[assetId] : undefined;
  return asset && isPublicMediaUrl(asset.url) ? asset : null;
}

export function resolveMedia(library: MediaLibrary, slotId: MediaSlotId): MediaAsset | null {
  const asset = resolveAsset(library, library.slots[slotId]);
  return asset?.kind === mediaSlots[slotId].kind ? asset : null;
}
