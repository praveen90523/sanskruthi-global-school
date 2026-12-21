import { withPreviewImages } from "./preview-media";
import { cache } from "react";
import type { MediaLibrary, PublicContent, PublishedRecord } from "@/types/content";
import type { MediaSlotId } from "@/data/media-slots";
import { disclosureCategories } from "@/config/site";
import { schoolApi } from "./school-api";

const initialContent: PublicContent = {
  media: { assets: {}, slots: {} },
  news: [],
  events: [],
  achievements: [],
  albums: [],
  documents: [],
};

type ApiRecord = PublishedRecord & { resource: string; slug?: string; updatedAt: string; publishedAt?: string };

export const fieldText = (record: PublishedRecord | undefined, key: string) => {
  const value = record?.fields[key];
  return typeof value === "string" ? value : "";
};
export const displayOrder = (a: PublishedRecord, b: PublishedRecord) => Number(fieldText(a, "order")) - Number(fieldText(b, "order"));
const mediaPath = (url: string) => /^\/school-api\/public\/media\/[\da-f-]{36}$/.test(url);
const disclosureKeys = ["affiliation", "society-trust", "noc", "recognition", "building-safety", "fire-safety", "water-sanitation", "fee-structure", "academic-calendar", "smc", "pta", "results"];
const documentCategories = { "cbse-disclosure": "disclosure", "fee-structure": "fee-structure", "academic-calendar": "calendar", forms: "download" } as const;
const galleryCategory = (value: string) => (["Campus", "Hostel"].includes(value) ? "campus" : ["Classrooms", "Laboratories"].includes(value) ? "academics" : value === "Sports" ? "sports" : value === "Cultural Activities" ? "activities" : "events");
const portraitSlots: Record<string, MediaSlotId> = {
  "Founder Chairman": "about.leadership.founder", Director: "about.leadership.director",
  CEO: "about.leadership.ceo", Principal: "about.leadership.principal",
};
const facilitySlots: Record<string, MediaSlotId> = {
  "Digital classrooms": "infrastructure.facility.classrooms", "Science laboratories": "infrastructure.facility.science",
  "Computer laboratory": "infrastructure.facility.computer", Library: "infrastructure.facility.library",
  Playground: "infrastructure.facility.playfields", "Sports facilities": "infrastructure.facility.playfields",
};

export const getPublishedContent = cache(async (): Promise<PublicContent | null> => {
  const rows = await schoolApi<ApiRecord[]>("public/content");
  if (!Array.isArray(rows)) return null;
  const media: MediaLibrary = { assets: {}, slots: {} };
  const output: PublicContent = { media, news: [], events: [], achievements: [], albums: [], documents: [], editorial: {} };
  const editorial = output.editorial!;
  const addImage = (url: string, alt: string, slot?: MediaSlotId) => {
    if (!mediaPath(url)) return undefined;
    const id = url.split("/").at(-1)!;
    media.assets[id] = { id, url, kind: "image", alt, width: 0, height: 0 };
    if (slot) media.slots[slot] = id;
    return id;
  };
  const addVideo = (url: string, label: string, slot?: MediaSlotId, type?: string, transcript?: string) => {
    if (!mediaPath(url)) return;
    const id = url.split("/").at(-1)!;
    media.assets[id] = { id, url, kind: "video", label, mimeType: type === "video/webm" ? type : "video/mp4", transcript };
    if (slot) media.slots[slot] = id;
    return id;
  };
  for (const row of rows) {
    const text = (key: string) => fieldText(row, key);
    const title = text("title");
    const image = text("image");
    const date = text("date");
    const category = text("category");
    if (row.resource.startsWith("website/") || ["settings", "notices"].includes(row.resource)) (editorial[row.resource] ??= []).push(row);
    switch (row.resource) {
      case "website/homepage":
        addImage(text("heroBackground"), text("heroBackgroundAlt") || "School campus", "home.hero.poster");
        addVideo(text("campusVideo"), "School campus film", "home.hero.video", text("campusVideoMime"), text("campusVideoTranscript") || undefined);
        break;
      case "website/leadership":
        addImage(image, title, portraitSlots[text("designation")]);
        break;
      case "website/sports-clubs":
        addImage(image, "Sports and clubs", "sports-clubs.introduction");
        break;
      case "website/student-life":
        addImage(image, "Student life", "student-life.introduction");
        break;
      case "website/facilities":
        addImage(image, title, facilitySlots[category]);
        break;
      case "website/residential": {
        const [first] = Array.isArray(row.fields.images) ? row.fields.images : [];
        const slot = category === "Dining" ? "infrastructure.facility.dining" : category === "Accommodation" ? "infrastructure.facility.residential" : undefined;
        if (first) addImage(first, title, slot);
        break;
      }
      case "settings":
        addImage(text("logo"), "School logo", "global.logo");
        break;
      case "news":
        if (row.slug) output.news.push({ id: row.id, title, updatedAt: row.updatedAt, slug: row.slug, body: text("body"), seoTitle: text("seoTitle"), seoDescription: text("seoDescription"), summary: text("summary"), publishedAt: date || row.publishedAt || row.updatedAt, coverAssetId: addImage(image, title), category });
        break;
      case "events": {
        const images = Array.isArray(row.fields.images) ? row.fields.images : [];
        const coverAssetId = addImage(image, title);
        const assetIds = images.flatMap(url => addImage(url, title) ?? []);
        const albumId = assetIds.length ? row.id : undefined;
        if (albumId) output.albums.push({ id: albumId, title, category: "events", assetIds, coverAssetId: coverAssetId ?? assetIds[0] });
        if (row.slug && date) output.events.push({ id: row.id, title, updatedAt: row.updatedAt, slug: row.slug, summary: text("description"), startsAt: text("time") ? date + "T" + text("time") + ":00+05:30" : date, endsOn: text("end") || undefined, status: text("status") || undefined, coverAssetId, albumId, publishedAt: row.publishedAt, location: text("location"), category });
        break;
      }
      case "gallery": {
        const assetId = addImage(image, text("alt") || title);
        const videoId = addVideo(text("video"), title, undefined, text("videoMime"), text("videoTranscript") || undefined);
        const assetIds = [assetId, videoId].filter((id): id is string => Boolean(id));
        if (assetIds.length) output.albums.push({ id: row.id, title, category: galleryCategory(category), coverAssetId: assetId, assetIds });
        break;
      }
      case "achievements": {
        const assetId = addImage(image, title);
        const tag = category === "Sports" ? "sports" : ["Academic", "Board examination", "Competitive examination"].includes(category) ? "academics" : "activities";
        output.achievements.push({ id: row.id, title, updatedAt: row.updatedAt, description: text("description"), date: date || undefined, assetIds: assetId ? [assetId] : [], categories: [tag], publishedAt: row.publishedAt, category });
        break;
      }
    }
    const type = row.resource.split("/")[1] as keyof typeof documentCategories;
    const documentCategory = row.resource === "notices" ? "circular" : row.resource.startsWith("documents/") ? documentCategories[type] : ["news", "events", "achievements"].includes(row.resource) ? "update-attachment" : undefined;
    const pdf = text("pdf");
    if (documentCategory && mediaPath(pdf)) output.documents.push({
      id: row.id, title, category: documentCategory, url: pdf + "/download", mimeType: "application/pdf", updatedAt: date || row.updatedAt,
      disclosureKey: documentCategory === "disclosure" ? disclosureKeys[disclosureCategories.findIndex(label => label === category)] : undefined,
    });
  }
  return withPreviewImages(output);
});

export const getPublicContent = cache(async (): Promise<PublicContent> => await getPublishedContent() ?? withPreviewImages(initialContent));
