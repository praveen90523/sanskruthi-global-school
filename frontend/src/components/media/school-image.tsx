"use client";

import Image from "next/image";
import { useState } from "react";
import { mediaSlots, type ImageSlotId } from "@/data/media-slots";
import { resolveAsset, resolveMedia } from "@/lib/media";
import type { MediaLibrary } from "@/types/content";
import type { ImageAsset } from "@/types/media";
import { Icon } from "@/components/ui/icon";

function ImageFrame({ asset, label, className = "", sizes, slotId, variant = "photo", preload = false, hideUnavailable = false }: {
  asset: ImageAsset | null;
  label: string;
  className?: string;
  sizes: string;
  slotId?: ImageSlotId;
  variant?: "photo" | "logo" | "portrait";
  preload?: boolean;
  hideUnavailable?: boolean;
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const available = asset && failedSource !== asset.url;
  if (!available && hideUnavailable) return null;

  return (
    <div className={`media-frame media-frame--${variant} ${className}`} data-preview={available && asset.id.startsWith("preview/") || undefined} data-media-slot={slotId}>
      {available ? (
        <Image src={asset.url} alt={asset.alt || label} fill sizes={sizes} preload={preload} className="media-image" onError={() => setFailedSource(asset.url)} />
      ) : (
        <div className="media-placeholder" role="img" aria-label={`${label}: original ${variant === "logo" ? "logo" : variant === "portrait" ? "portrait" : "image"} awaited`}>
          <div className="media-placeholder-content">
            <Icon name={variant === "logo" ? "image" : variant === "portrait" ? "users" : "building"} />
            <span>{variant === "logo" ? "Logo awaited" : variant === "portrait" ? "Portrait awaited" : label}</span>
            {variant !== "logo" && <small>Image placeholder</small>}
          </div>
        </div>
      )}
    </div>
  );
}

export function SchoolImage({ slotId, library, ...props }: {
  slotId: ImageSlotId;
  library: MediaLibrary;
  className?: string;
  sizes?: string;
  variant?: "photo" | "logo" | "portrait";
  preload?: boolean;
  hideUnavailable?: boolean;
}) {
  const asset = resolveMedia(library, slotId);
  return <ImageFrame {...props} slotId={slotId} sizes={props.sizes ?? "(max-width: 767px) 100vw, 40vw"} label={mediaSlots[slotId].label} asset={asset?.kind === "image" ? asset : null} />;
}

// Collection items (news/gallery/achievements) refer to assets, not fixed page slots.
export function ContentImage({ assetId, label, library, sizes, className, hideUnavailable }: {
  assetId?: string;
  label: string;
  library: MediaLibrary;
  sizes: string;
  className?: string;
  hideUnavailable?: boolean;
}) {
  const asset = resolveAsset(library, assetId);
  return <ImageFrame asset={asset?.kind === "image" ? asset : null} label={label} sizes={sizes} className={className} hideUnavailable={hideUnavailable} />;
}
