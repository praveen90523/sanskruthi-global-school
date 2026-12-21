"use client";

import { useRef, useState } from "react";
import type { VideoAsset } from "@/types/media";
import type { MediaLibrary } from "@/types/content";
import { isPublicMediaUrl, resolveAsset } from "@/lib/media";
import { ContentImage } from "./school-image";
import { Icon } from "@/components/ui/icon";

export function ContentVideo({ asset, poster, library }: {
  asset: VideoAsset;
  poster?: string;
  library?: MediaLibrary;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [duration, setDuration] = useState("");
  return (
    <figure className="collection-video">
      <button className="film-preview" aria-label={`Play ${asset.label}`} aria-haspopup="dialog" onClick={() => {
        setFailed(false);
        setOpen(true);
        dialog.current?.showModal();
      }}>
        {library && resolveAsset(library, poster)?.kind === "image" &&
          <ContentImage assetId={poster} label={asset.label} library={library} sizes="(min-width:1000px) 23vw, 90vw" />}
        <Icon name="play" />
        {duration && <span>{duration}</span>}
      </button>
      <figcaption>{asset.label}</figcaption>
      <dialog className="hero-film-dialog" ref={dialog} aria-label={asset.label} onClose={() => setOpen(false)}>
        <div className="hero-film-header">
          <h2>{asset.label}</h2>
          <button aria-label="Close video" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
        </div>
        {open && (failed ? <p role="status">Video unavailable. Please try again later.</p> :
          <video controls muted playsInline aria-label={asset.label} onError={() => setFailed(true)}
            onLoadedMetadata={event => {
              const seconds = Math.floor(event.currentTarget.duration);
              if (Number.isFinite(seconds)) setDuration(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`);
            }}>
            <source src={asset.url} type={asset.mimeType} />
            {asset.captions?.filter(track => isPublicMediaUrl(track.url)).map(track =>
              <track key={track.url} kind="captions" src={track.url} srcLang={track.language} label={track.label} />)}
          </video>)}
        {asset.transcript && <details><summary>Read transcript</summary><p>{asset.transcript}</p></details>}
      </dialog>
    </figure>
  );
}
