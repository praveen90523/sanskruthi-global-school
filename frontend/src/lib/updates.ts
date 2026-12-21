import type { PublicContent, SchoolDocument } from "@/types/content";

export const updateLabels = { news: "News", events: "Events", circulars: "Circulars", achievements: "Achievements" } as const;
export type UpdateKind = keyof typeof updateLabels;
export interface Update {
  id: string;
  kind: UpdateKind;
  title: string;
  description: string;
  body?: string;
  updatedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
  date?: string;
  category?: string;
  eventDate?: string;
  eventEnd?: string;
  location?: string;
  assetId?: string;
  albumId?: string;
  attachment?: SchoolDocument;
}

export function updatesFrom(content: PublicContent): Update[] {
  const documents = new Map(content.documents.map(document => [document.id, document]));
  return [
    ...content.news.map(x => ({ id: x.slug, kind: "news" as const, title: x.title, updatedAt: x.updatedAt, description: x.summary, body: x.body, seoTitle: x.seoTitle, seoDescription: x.seoDescription, date: x.publishedAt, assetId: x.coverAssetId, category: x.category, attachment: documents.get(x.id) })),
    ...content.events.map(x => ({ id: x.slug, kind: "events" as const, title: x.title, updatedAt: x.updatedAt, description: x.summary, body: x.body, date: x.publishedAt, eventDate: x.startsAt, eventEnd: x.endsOn, location: x.location, category: x.category, assetId: x.coverAssetId, albumId: x.albumId, attachment: documents.get(x.id) })),
    ...(content.editorial?.notices
      ? content.editorial.notices.map(x => {
        const { title, description, date, category } = x.fields;
        return {
          id: x.id, kind: "circulars" as const,
          updatedAt: x.updatedAt,
          title: typeof title === "string" ? title : "",
          description: typeof description === "string" ? description : "",
          date: typeof date === "string" && date ? date : x.publishedAt,
          category: typeof category === "string" ? category : undefined,
          attachment: documents.get(x.id),
        };
      })
      : content.documents.filter(x => x.category === "circular").map(x => ({ id: x.id, kind: "circulars" as const, title: x.title, updatedAt: x.updatedAt, description: "", date: x.updatedAt, attachment: x }))),
    ...content.achievements.map(x => ({ id: x.id, kind: "achievements" as const, title: x.title, updatedAt: x.updatedAt, description: x.description, date: x.publishedAt ?? x.date, assetId: x.assetIds[0], category: x.category, attachment: documents.get(x.id) })),
  ].sort((a, b) => (Date.parse(b.date ?? "") || 0) - (Date.parse(a.date ?? "") || 0));
}

export function updateHref(x: Pick<Update, "kind" | "id">) {
  return `/news-events/${x.kind}/${encodeURIComponent(x.id)}`;
}

export function validDate(value?: string) {
  return value && Number.isFinite(Date.parse(value)) ? value : undefined;
}

export function dateLabel(value?: string) {
  return value && !Number.isNaN(Date.parse(value))
    ? new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" }).format(new Date(value))
    : null;
}

