"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { isPublicMediaUrl, resolveMedia } from "@/lib/media";
import type { MediaLibrary } from "@/types/content";
import { SchoolImage } from "./school-image";
import { Icon } from "@/components/ui/icon";

const photoSlots = [
  "home.hero.poster", "infrastructure.campus", "infrastructure.facility.classrooms",
  "infrastructure.facility.science", "infrastructure.facility.computer",
  "sports-clubs.introduction", "student-life.introduction", "student-life.celebrations",
  "home.about", "infrastructure.tour.poster",
] as const;
type PhotoSlot = (typeof photoSlots)[number];

export function HeroMedia({ library, children, actions }: {
  library: MediaLibrary;
  children: ReactNode;
  actions: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const candidate = resolveMedia(library, "home.hero.video");
  const video = candidate?.kind === "video" ? candidate : null;
  const poster = resolveMedia(library, "home.hero.poster");
  const seen = new Set<string>();
  const [failed, setFailed] = useState<string[]>([]);
  const [replacements, setReplacements] = useState<MediaLibrary["slots"]>({});
  const photos = { ...library, slots: { ...library.slots, ...replacements } };
  const slides = photoSlots.filter(slot => {
    const asset = resolveMedia(photos, slot);
    if (asset?.kind !== "image" || seen.has(asset.url) || failed.includes(slot)) return false;
    seen.add(asset.url);
    return true;
  });
  const [active, setActive] = useState<PhotoSlot>(photoSlots[0]);
  const current = Math.max(0, slides.indexOf(active));
  const count = slides.length;
  // Keep seven touch-sized dots around the active photo on narrow screens.
  const firstMobileDot = Math.max(0, Math.min(current - 3, count - 7));
  const visible = slides[current] ?? photoSlots[0];
  const next = count > 1 ? slides[(current + 1) % count] : undefined;
  const [pending, setPending] = useState<{ slot: PhotoSlot; direction: number } | null>(null);
  const media = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [focus, setFocus] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [filmOpen, setFilmOpen] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const running = !interacting && count > 1 && !paused && !focus && !hidden && !filmOpen;

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function updateMotion() {
      setReduced(motion.matches);
      if (motion.matches) setPaused(true);
    }
    function updateVisibility() { setHidden(document.hidden); }
    updateMotion();
    updateVisibility();
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  const advance = useEffectEvent(() => {
    if (!pending && next) setPending({ slot: next, direction: 1 });
  });

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(advance, 5000);
    return () => window.clearInterval(timer);
  }, [running]);

  // Keep the outgoing frame on screen until the incoming photo has decoded.
  useEffect(() => {
    if (!pending) return;
    const incoming = media.current?.querySelector<HTMLElement>(".incoming");
    const outgoing = media.current?.querySelector<HTMLElement>(".current");
    const image = incoming?.querySelector("img");
    if (!incoming || !outgoing || !image) return;
    let cancelled = false;
    const animations: Animation[] = [];
    image.decode().then(async () => {
      if (cancelled) return;
      if (!reduced) {
        const options = { duration: 520, easing: "ease-in-out", fill: "both" } as const;
        const offset = pending.direction * 100;
        animations.push(
          incoming.animate([{ transform: "translateX(" + offset + "%)" }, { transform: "translateX(0)" }], options),
          outgoing.animate([{ transform: "translateX(0)" }, { transform: "translateX(" + -offset + "%)" }], options),
        );
        await Promise.all(animations.map(animation => animation.finished));
      }
      if (!cancelled) {
        setActive(pending.slot);
        setPending(null);
      }
    }).catch(() => {
      if (!cancelled) {
        setFailed(previous => [...previous, pending.slot]);
        setPending(null);
      }
    });
    return () => {
      cancelled = true;
      animations.forEach(animation => animation.cancel());
    };
  }, [pending, reduced, replacements]);

  function move(direction: number) {
    if (!pending && count > 1) setPending({ slot: slides[(current + count + direction) % count], direction });
  }

  return (
    <section className="home-hero" aria-labelledby="home-title"
      onPointerDown={() => setInteracting(true)}
      onPointerUp={() => setInteracting(false)}
      onPointerCancel={() => setInteracting(false)}
      onPointerLeave={() => setInteracting(false)}
      onFocus={event => setFocus(event.target.matches(":focus-visible"))}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false); }}
      onTouchStart={event => {
        const point = event.touches[0];
        touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
      }}
      onTouchCancel={() => { touch.current = null; }}
      onTouchEnd={event => {
        const start = touch.current;
        touch.current = null;
        if (!start || filmOpen) return;
        const point = event.changedTouches[0];
        const dx = point.clientX - start.x;
        if (Math.abs(dx) > Math.max(45, Math.abs(point.clientY - start.y) * 1.5)) move(dx < 0 ? 1 : -1);
      }}>
      <div className="hero-media" ref={media} data-media-slot="home.hero.video">
        <div className="hero-track">
          {(count ? slides : [visible]).map(slot => {
            const showing = slot === visible;
            const incoming = slot === pending?.slot;
            if (!showing && !incoming && slot !== next) return null;
            return (
              <div key={slot} aria-hidden={!showing}
                className={showing ? "hero-frame current" : incoming ? "hero-frame incoming" : "hero-frame"}
                onErrorCapture={() => {
                  const fallback = library.fallbackSlots?.[slot];
                  if (fallback && !replacements[slot]) {
                    setReplacements(previous => ({ ...previous, [slot]: fallback }));
                    return;
                  }
                  if (count) setFailed(previous => [...previous, slot]);
                  if (incoming || showing) setPending(null);
                }}>
                <SchoolImage slotId={slot} library={photos} className="hero-poster" sizes="100vw" preload={showing} />
              </div>
            );
          })}
        </div>
      </div>
      <div className="container hero-layout">
        <div className="hero-content">
          {children}
          <div className="hero-actions">
            {actions}
            {video && <button ref={playRef} type="button" className="hero-playback" aria-haspopup="dialog" onClick={() => {
              dialogRef.current?.showModal();
              setFilmOpen(true);
            }}>
              <Icon name="play" /> Explore Campus Film
            </button>}
          </div>
        </div>
        {count > 1 && <div className="slide-toolbar">
          <button type="button" className="slide-pause" onClick={() => {
            setFocus(false);
            setPaused(!paused);
          }}>
            <Icon name={paused ? "play" : "pause"} />
            <span>{paused ? "Resume slideshow" : "Pause slideshow"}</span>
          </button>
          <div className="slide-controls" role="group" aria-label="School photos">
            <button aria-label="Previous campus photo" onClick={() => move(-1)}>&lsaquo;</button>
            {slides.map((slot, i) => <button key={slot} className="slide-dot" aria-label={`Campus photo ${i + 1}`}
              data-mobile-hidden={i < firstMobileDot || i >= firstMobileDot + 7 || undefined}
              aria-current={current === i} onClick={() => {
                if (!pending && current !== i) setPending({ slot, direction: i > current ? 1 : -1 });
              }} />)}
            <button aria-label="Next campus photo" onClick={() => move(1)}>&rsaquo;</button>
          </div>
        </div>}
      </div>
      {video && <dialog ref={dialogRef} className="hero-film-dialog" aria-labelledby="hero-film-title" onClose={() => {
        videoRef.current?.pause();
        setFilmOpen(false);
        playRef.current?.focus();
      }}>
        <div className="hero-film-header">
          <h2 id="hero-film-title">Discover Our Campus</h2>
          <button type="button" aria-label="Close campus film" onClick={() => dialogRef.current?.close()}><Icon name="close" /></button>
        </div>
        {failedSource === video.url ? <p role="status">The campus film is currently unavailable.</p> : <>
          <video key={video.url} ref={videoRef} controls muted playsInline preload="none" aria-label={video.label}
            src={video.url} poster={poster?.kind === "image" ? poster.url : undefined} onError={() => setFailedSource(video.url)}>
            {video.captions?.filter((track) => isPublicMediaUrl(track.url)).map((track) => (
              <track key={track.url} kind="captions" src={track.url} srcLang={track.language} label={track.label} />
            ))}
          </video>
          {video.transcript && <details><summary>Read video transcript</summary><p>{video.transcript}</p></details>}
        </>}
      </dialog>}
    </section>
  );
}
