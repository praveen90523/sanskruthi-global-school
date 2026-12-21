export interface ImageAsset {
  id: string;
  kind: "image";
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface VideoAsset {
  id: string;
  kind: "video";
  url: string;
  label: string;
  mimeType: "video/mp4" | "video/webm";
  captions?: { url: string; language: string; label: string }[];
  transcript?: string;
}

export type MediaAsset = ImageAsset | VideoAsset;

export interface MediaSlotDefinition {
  page: string;
  kind: MediaAsset["kind"];
  label: string;
}
