import type { MediaSlotId } from "@/data/media-slots";
import type { MediaAsset } from "./media";

export interface MediaLibrary {
  assets: Record<string, MediaAsset>;
  fallbackSlots?: Partial<Record<MediaSlotId, string>>;
  slots: Partial<Record<MediaSlotId, string>>;
}

interface ContentRecord {
  updatedAt?: string;
  id: string;
  title: string;
}

export interface NewsItem extends ContentRecord {
  body?: string;
  slug: string;
  seoTitle?: string;
  seoDescription?: string;
  summary: string;
  publishedAt: string;
  coverAssetId?: string;
  category?: string;
}

export interface SchoolEvent extends ContentRecord {
  body?: string;
  albumId?: string;
  slug: string;
  summary: string;
  startsAt: string;
  endsOn?: string;
  status?: string;
  coverAssetId?: string;
  publishedAt?: string;
  location?: string;
  category?: string;
}

export interface StudentAchievement extends ContentRecord {
  description: string;
  date?: string;
  assetIds: string[];
  publishedAt?: string;
  category?: string;
  // Sports pages show only explicitly tagged records. Untagged records remain visible on Student Life.
  categories?: ("academics" | "sports" | "cultural" | "activities")[];
}

export interface GalleryAlbum extends ContentRecord {
  category: "campus" | "academics" | "sports" | "events" | "activities";
  coverAssetId?: string;
  assetIds: string[];
}

export interface SchoolDocument extends ContentRecord {
  disclosureKey?: string;
  category: "disclosure" | "calendar" | "circular" | "fee-structure" | "download" | "update-attachment";
  url: string;
  mimeType: string;
  updatedAt: string;
}

export interface PublicContent {
  media: MediaLibrary;
  news: NewsItem[];
  events: SchoolEvent[];
  achievements: StudentAchievement[];
  albums: GalleryAlbum[];
  documents: SchoolDocument[];
  editorial?: Record<string, PublishedRecord[]>;
}

export interface PublishedRecord {
  id: string;
  fields: Record<string, string | boolean | string[]>;
  publishedAt?: string;
  updatedAt?: string;
}
