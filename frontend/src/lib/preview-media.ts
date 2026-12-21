import { previewImages } from "@/data/preview-images";
import type { PublicContent, GalleryAlbum } from "@/types/content";

const gallery: [GalleryAlbum["category"], string, string[]][] = [
  ["campus", "Campus life", ["gallery/assembly", "about/entrance"]],
  ["academics", "Academics", ["gallery/robotics", "gallery/learning"]],
  ["sports", "Sports", ["gallery/basketball", "gallery/football"]],
  ["activities", "Cultural activities", ["gallery/dance"]],
  ["academics", "Science activities", ["gallery/science"]],
  ["sports", "Swimming", ["gallery/swimming"]],
  ["events", "National celebrations", ["student-life/flags"]],
];

export function withPreviewImages(content: PublicContent): PublicContent {
  const assets = { ...content.media.assets };
  const slots = { ...content.media.slots };
  const fallbackSlots: typeof slots = {};
  for (const { name, width, height, alt, slots: placements } of previewImages) {
    const id = "preview/" + name;
    assets[id] = { id, kind: "image", alt, width, height, url: "/" + id + ".webp" };
    for (const slot of placements) {
      if (slots[slot]) fallbackSlots[slot] = id;
      else slots[slot] = id;
    }
  }
  const filmId = "preview/campus";
  assets[filmId] = {
    id: filmId, kind: "video", url: "/preview/campus.mp4", mimeType: "video/mp4",
    label: "Campus photo tour",
    transcript: "The school entrance, digital classroom, science laboratory, library, swimming pool and campus gardens.",
  };
  slots["home.hero.video"] ??= filmId;
  const albums = content.albums.length ? content.albums : gallery.map(([category, title, names]) => ({
    id: "sample-" + names[0].split("/")[1], category, title,
    assetIds: names.map(name => "preview/" + name),
    coverAssetId: "preview/" + names[0],
  }));
  return { ...content, media: { assets, slots, fallbackSlots }, albums };
}
