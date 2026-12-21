import Link from "next/link";
import type { MediaLibrary } from "@/types/content";
import { dateLabel, updateHref, updateLabels, type Update } from "@/lib/updates";
import { resolveAsset } from "@/lib/media";
import { ContentImage } from "@/components/media/school-image";
import { validDocuments } from "@/components/content/document-list";
import { Icon } from "@/components/ui/icon";

export function NewsEventCard({ item, library }: { item: Update; library: MediaLibrary }) {
  const cover = resolveAsset(library, item.assetId);
  const href = updateHref(item);
  const attachment = item.attachment && validDocuments([item.attachment])[0];
  return (
    <article className="news-card flex min-w-0 flex-col overflow-hidden rounded-2xl border border-(--border) bg-white motion-safe:transition-shadow hover:shadow-(--shadow-card)">
      {cover?.kind === "image" && <ContentImage assetId={item.assetId} label={item.title} library={library} className="news-card-image" sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 90vw" hideUnavailable />}
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-(--text-muted)">
          <span className="news-badge">{item.kind === "circulars" && <Icon name="document" className="size-4" />}{updateLabels[item.kind]}</span>
          {dateLabel(item.date) && <time dateTime={item.date}>{dateLabel(item.date)}</time>}
        </div>
        <h3 className="text-lg font-semibold leading-snug text-(--ink)"><Link className="hover:underline" href={href}>{item.title}</Link></h3>
        {(item.eventDate || item.location) && <p className="text-sm text-(--teal-deep)">{[dateLabel(item.eventDate), item.location].filter(Boolean).join(" · ")}</p>}
        {(item.description || item.body) && <p className="line-clamp-3 text-sm leading-relaxed text-(--text-muted)">{item.description || item.body}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-2">
          <Link className="text-link inline-flex min-h-11 items-center gap-2" href={href}>Read More<span className="sr-only"> about {item.title}</span><Icon name="arrowRight" className="size-4" /></Link>
          {attachment && <a className="text-link inline-flex min-h-11 items-center gap-2" href={attachment.url} download data-analytics={item.kind === "circulars" ? "circular-download" : undefined}><Icon name="document" className="size-4" />Download PDF<span className="sr-only"> for {item.title}</span></a>}
        </div>
      </div>
    </article>
  );
}

