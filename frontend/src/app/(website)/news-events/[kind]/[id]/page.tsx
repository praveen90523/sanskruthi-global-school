import "@/components/pages/interior-pages.css";
import "@/components/pages/resource-pages.css";
import Link from "next/link";
import type { Metadata } from "next";
import { canonical, publicMediaUrl, seoMetadata } from "@/lib/seo";
import { JsonLd, PageSchema, schoolId } from "@/components/layout/structured-data";
import { notFound } from "next/navigation";
import { getPublicContent } from "@/lib/content";
import { updatesFrom, dateLabel, updateHref, updateLabels, validDate, type Update } from "@/lib/updates";
import { resolveAsset } from "@/lib/media";
import type { MediaLibrary } from "@/types/content";
import { ContentImage } from "@/components/media/school-image";
import { DocumentList, validDocuments } from "@/components/content/document-list";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";

type Props = { params: Promise<{ kind: string; id: string }> };
async function find(params: Props["params"]) {
  const { kind, id } = await params;
  const content = await getPublicContent();
  const item = updatesFrom(content).find(update => update.kind === kind && update.id === id);
  return { content, item };
}

function coverUrl(item: Update, media: MediaLibrary) {
  const asset = resolveAsset(media, item.assetId);
  return asset?.kind === "image" ? publicMediaUrl(asset.url) : undefined;
}

function updateDescription(item: Update) {
  const description = (item.description || item.body || "").replace(/\s+/g, " ").trim();
  return description.length > 160 ? description.slice(0, 157).replace(/\s+\S*$/, "") + "?" : description || item.title;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { content, item } = await find(params);
  if (!item) notFound();
  return seoMetadata({
    path: updateHref(item),
    title: item.seoTitle?.trim() || item.title,
    description: item.seoDescription?.trim() || updateDescription(item),
    image: coverUrl(item, content.media),
    article: item.kind === "news" ? { publishedTime: validDate(item.date), modifiedTime: validDate(item.updatedAt) } : undefined,
  });
}

function UpdateSchema({ item, media }: { item: Update; media: MediaLibrary }) {
  const url = canonical(updateHref(item));
  if (!url) return null;
  const common = {
    "@context": "https://schema.org", url, image: coverUrl(item, media),
    description: item.description || undefined,
  };
  const location = item.location?.trim();
  const startDate = validDate(item.eventDate);
  const endDate = validDate(item.eventEnd);
  if (item.kind === "events" && startDate && location) {
    return <JsonLd data={{ ...common, "@type": "Event", name: item.title, startDate,
      endDate: endDate && endDate.slice(0, 10) >= startDate.slice(0, 10) ? endDate : undefined,
      location: { "@type": "Place", name: location }, organizer: { "@id": schoolId() },
    }} />;
  }
  if (item.kind === "news" || item.kind === "achievements") {
    return <JsonLd data={{ ...common, "@type": item.kind === "news" ? "NewsArticle" : "Article",
      headline: item.title, datePublished: validDate(item.date), dateModified: validDate(item.updatedAt),
      publisher: { "@id": schoolId() }, mainEntityOfPage: { "@id": url + "#page" },
    }} />;
  }
  return null;
}

export default async function Post({ params }: Props) {
  const { content, item } = await find(params);
  if (!item) notFound();
  const album = item.albumId ? content.albums.find(value => value.id === item.albumId) : undefined;
  const photos = [...new Set(album?.assetIds ?? [])].filter(id => id !== item.assetId && resolveAsset(content.media, id)?.kind === "image");
  const attachment = item.attachment && validDocuments([item.attachment]);
  const eventEnd = dateLabel(item.eventEnd);
  const eventStart = dateLabel(item.eventDate);
  return (
    <main id="main-content" className="resource-page" tabIndex={-1}>
      <PageSchema trail={[{ path: "/news-events", name: "News & Events" }, { path: updateHref(item), name: item.title }]} />
      <UpdateSchema item={item} media={content.media} />
      <article className="container interior-content post-body">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap gap-2 text-sm">
            <li><Link className="text-link" href="/">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link className="text-link" href="/news-events">News &amp; Events</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{item.title}</li>
          </ol>
        </nav>
        <header className="mb-5 space-y-3">
          <span className="news-badge">{updateLabels[item.kind]}</span>
          <h1 className="text-3xl leading-tight text-(--ink) sm:text-5xl">{item.title}</h1>
          {dateLabel(item.date) && <p className="text-sm text-(--text-muted)">Published <time dateTime={item.date}>{dateLabel(item.date)}</time></p>}
          {(eventStart || item.location) && <dl className="flex flex-wrap gap-x-8 gap-y-3 rounded-xl bg-(--tint) p-4">
            {eventStart && <div><dt className="font-semibold">Event date</dt><dd><time dateTime={item.eventDate}>{eventStart}</time>{eventEnd && eventEnd !== eventStart && <> – <time dateTime={item.eventEnd}>{eventEnd}</time></>}</dd></div>}
            {item.location && <div><dt className="font-semibold">Location</dt><dd>{item.location}</dd></div>}
          </dl>}
        </header>
        {resolveAsset(content.media, item.assetId)?.kind === "image" && <ContentImage assetId={item.assetId} label={item.title} library={content.media} sizes="(min-width: 900px) 850px, 90vw" hideUnavailable />}
        {item.description && item.description !== item.body && <p className="post-text">{item.description}</p>}
        {item.body && <div className="post-text">{item.body}</div>}
        {!!photos.length && <section className="my-8" aria-labelledby="update-photos">
          <SectionHeading id="update-photos">Event photographs</SectionHeading>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {photos.map(id => <ContentImage key={id} assetId={id} label={item.title} library={content.media} className="news-card-image" sizes="(min-width: 640px) 420px, 90vw" hideUnavailable />)}
          </div>
        </section>}
        {!!attachment?.length && <section className="my-8" aria-labelledby="update-document">
          <SectionHeading id="update-document">Download</SectionHeading>
          <DocumentList items={attachment} />
        </section>}
        <ButtonLink href="/news-events" variant="outline" className="mt-6 cursor-pointer">Back to News &amp; Events</ButtonLink>
      </article>
    </main>
  );
}

