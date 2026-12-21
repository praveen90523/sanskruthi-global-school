"use client";

import { useState } from "react";
import { mediaSlots, type ImageSlotId, type VideoSlotId } from "@/data/media-slots";
import { isPublicMediaUrl, resolveMedia } from "@/lib/media";
import type { MediaLibrary } from "@/types/content";
import { SchoolImage } from "./school-image";
import { Icon } from "@/components/ui/icon";

// Manual playback respects reduced motion. Missing media has no fake play control.
export function SchoolVideo({ slotId, posterSlotId, library }: {
  slotId: VideoSlotId; posterSlotId: ImageSlotId; library: MediaLibrary;
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const candidate = resolveMedia(library, slotId);
  const video = candidate?.kind === "video" && candidate.url !== failedSource ? candidate : null;
  const poster = resolveMedia(library, posterSlotId);
  return (
    <figure className="school-video" data-media-slot={slotId}>
      {video ? <>
        <video key={video.url} controls muted playsInline preload="none" aria-label={video.label}
          poster={poster?.kind === "image" ? poster.url : undefined} onError={() => setFailedSource(video.url)}>
          <source src={video.url} type={video.mimeType} />
          {video.captions?.filter((track) => isPublicMediaUrl(track.url)).map((track) => (
            <track key={`${track.language}-${track.url}`} kind="captions" src={track.url} srcLang={track.language} label={track.label} />
          ))}
        </video>
        <figcaption>{video.label} · Select play to watch. Sound starts off.</figcaption>
        {video.transcript && <details className="video-transcript"><summary>Read video transcript</summary><p>{video.transcript}</p></details>}
      </> : <>
        <SchoolImage slotId={posterSlotId} library={library} sizes="(min-width: 900px) 55vw, 92vw" />
        <figcaption className="video-placeholder-caption"><Icon name="film" /><div><strong>{mediaSlots[slotId].label}</strong><span>Video placeholder · Original school video awaited</span></div></figcaption>
      </>}
    </figure>
  );
}
