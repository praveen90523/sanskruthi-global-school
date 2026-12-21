import type { MetadataRoute } from "next";
import { getPublishedContent } from "@/lib/content";
import { pages } from "@/lib/pages";
import { allowIndexing, canonical } from "@/lib/seo";
import { updateHref, updatesFrom, validDate } from "@/lib/updates";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!allowIndexing) return [];
  const content = await getPublishedContent();
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const path of ["/", ...Object.keys(pages).map(key => "/" + key)]) {
    const url = canonical(path)!;
    entries.set(url, { url });
  }
  for (const item of content ? updatesFrom(content) : []) {
    const url = canonical(updateHref(item))!;
    const lastModified = validDate(item.updatedAt);
    entries.set(url, { url, ...(lastModified ? { lastModified } : {}) });
  }
  return [...entries.values()];
}
