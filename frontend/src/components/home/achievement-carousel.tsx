"use client";

import { useId, useRef, useState, type ReactNode } from "react";

export function AchievementCarousel({ children, count }: { children: ReactNode; count: number }) {
  const track = useRef<HTMLDivElement>(null);
  const id = useId();
  const [active, setActive] = useState(0);

  function move(change: number) {
    const element = track.current;
    if (!element) return;
    const next = Math.max(0, Math.min(count - 1, active + change));
    element.scrollTo({
      left: element.clientWidth * next,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return <div className="achievement-carousel">
    <div ref={track} id={id} className="home-achievement-list" tabIndex={count > 1 ? 0 : undefined}
      aria-label="Achievement stories" onScroll={event => {
        const { scrollLeft, clientWidth } = event.currentTarget;
        if (clientWidth) setActive(Math.round(scrollLeft / clientWidth));
      }}>{children}</div>
    {count > 1 && <div className="achievement-controls">
      <button type="button" aria-controls={id} disabled={active === 0} onClick={() => move(-1)}>Previous</button>
      <span role="status">{active + 1} of {count}</span>
      <button type="button" aria-controls={id} disabled={active === count - 1} onClick={() => move(1)}>Next</button>
    </div>}
  </div>;
}
