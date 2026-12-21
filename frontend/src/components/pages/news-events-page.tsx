"use client";

import { PreviewHighlights } from "@/components/media/preview-highlights";
import Link from "next/link";
import { ContentImage } from "@/components/media/school-image";
import { resolveAsset } from "@/lib/media";
import { updateHref } from "@/lib/updates";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { MediaLibrary } from "@/types/content";
import { updateLabels, type Update, type UpdateKind } from "@/lib/updates";
import { SectionHeading } from "@/components/ui/section-heading";
import { Icon } from "@/components/ui/icon";
import { NewsEventCard } from "./news-event-card";

const categories = ["all", "news", "events", "circulars", "achievements"] as const;
const pageSize = 9;

export function NewsEventsPage({ updates, library, failed }: { updates: Update[]; library: MediaLibrary; failed: boolean }) {
  const router = useRouter();
  const searchInput = useRef<HTMLInputElement>(null);
  const [retrying, startRetry] = useTransition();
  const [filter, setFilter] = useState<UpdateKind | "all">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const term = search.trim().toLocaleLowerCase("en-IN");
  const results = updates.filter(item => (filter === "all" || item.kind === filter) &&
    (!term || [item.title, item.description, item.body, item.category, updateLabels[item.kind]].some(value => value?.toLocaleLowerCase("en-IN").includes(term))));
  const highlights = updates.filter(item => item.kind === "events" && resolveAsset(library, item.assetId)?.kind === "image").slice(0,5);
  const count = Math.ceil(results.length / pageSize);
  const current = Math.min(page, Math.max(count, 1));

  return (
    <section className="interior-section" aria-labelledby="updates-title">
      <SectionHeading id="updates-title">Latest News &amp; Events</SectionHeading>
      <p className="section-introduction">Explore school celebrations, academic milestones, student achievements, educational activities and important school updates.</p>
      <div className="news-toolbar my-6 flex flex-wrap items-center justify-between gap-4">
        <div className="news-controls flex flex-wrap gap-2" role="group" aria-label="Filter updates">
          {categories.map(category => <button key={category} type="button" aria-pressed={filter === category} onClick={() => { setFilter(category); setPage(1); }}>
            {category === "all" ? "All" : updateLabels[category]}
          </button>)}
        </div>
        <div className="news-search flex w-full items-center gap-2 sm:max-w-xs">
          <label className="sr-only" htmlFor="updates-search">Search news and events</label>
          <Icon name="search" className="size-5 shrink-0 text-(--teal-deep)" />
          <input ref={searchInput} id="updates-search" type="search" value={search} placeholder="Search news and events..." onChange={event => { setSearch(event.target.value); setPage(1); }} />
          {search && <button type="button" aria-label="Clear search" className="grid size-11 shrink-0 cursor-pointer place-items-center" onClick={() => { setSearch(""); setPage(1); searchInput.current?.focus(); }}><Icon name="close" className="size-4" /></button>}
        </div>
      </div>
      {failed ? (
        <div className="news-state text-center" role="alert" aria-busy={retrying}>
          <p>We couldn&apos;t load the latest updates. Please try again.</p>
          <button type="button" className="button button--outline mt-4 cursor-pointer" disabled={retrying} onClick={() => startRetry(() => router.refresh())}>{retrying ? "Retrying…" : "Retry"}</button>
        </div>
      ) : !results.length ? (
        <div className="news-state text-center" role="status">
          {!updates.length && filter === "all" && !term ? <><h3 className="text-lg font-semibold">No updates published yet</h3><p>School news, events and achievements will appear here when published.</p></>
            : <p>{term ? "No matching news or events found. Try a different search." : "No updates found in this category."}</p>}
        </div>
      ) : (
        <>
          <p className="sr-only" role="status">{results.length} updates. Page {current} of {count}.</p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {results.slice((current - 1) * pageSize, current * pageSize).map(item => <NewsEventCard key={item.kind + item.id} item={item} library={library} />)}
          </div>
        </>
      )}
      {!failed && count > 1 && <nav aria-label="Update pages" className="news-controls mt-6 flex flex-wrap items-center gap-2">
        <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
        {Array.from({ length: count }, (_, index) => index + 1).filter(number => number === 1 || number === count || Math.abs(number - current) <= 2).map((number, index, pages) => (
          <span className="flex items-center gap-2" key={number}>
            {index > 0 && number > pages[index - 1] + 1 && <span aria-hidden="true">…</span>}
            <button type="button" aria-label={`Page ${number}`} aria-current={current === number ? "page" : undefined} onClick={() => setPage(number)}>{number}</button>
          </span>
        ))}
        <button type="button" disabled={current === count} onClick={() => setPage(current + 1)}>Next</button>
      </nav>}
      <section className="event-highlights">
        <div className="section-topline"><SectionHeading>Event Highlights</SectionHeading><Link className="button button--outline" href="/gallery?category=events">View Gallery &rarr;</Link></div>
        {!highlights.length && (library.assets["preview/news-events/race"] ? <PreviewHighlights library={library} /> : <p>No event photographs are available yet.</p>)}
        <div className="highlight-photos">{highlights.map(item =>
          <Link href={updateHref(item)} key={item.id}>
            <ContentImage library={library} assetId={item.assetId} label={item.title} sizes="(min-width:900px) 18vw, 45vw" />
            {item.title}
          </Link>)}</div>
      </section>
    </section>
  );
}

