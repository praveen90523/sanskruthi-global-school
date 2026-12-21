import type { Metadata } from "next";
import { school } from "@/config/site";

const configured = URL.parse(process.env.NEXT_PUBLIC_SITE_URL ?? "");
export const siteOrigin = configured?.protocol === "https:" &&
  !configured.port && !configured.username && !configured.password &&
  configured.pathname === "/" && !configured.search && !configured.hash &&
  /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(configured.hostname) &&
  !/\.(localhost|local|test|invalid|example)$/i.test(configured.hostname)
  ? configured.origin : undefined;

export const allowIndexing = Boolean(siteOrigin && process.env.NODE_ENV === "production" && process.env.SITE_INDEXING_ENABLED === "true");
export const noIndex = { index: false, follow: false } as const;
export const homeTitle = `${school.name} | CBSE School in Visakhapatnam`;
export const homeDescription = `${school.name} is a day boarding cum residential CBSE school in Visakhapatnam, offering Nursery to Class XII education and all-round development.`;

export function canonical(path: string) {
  if (!siteOrigin || !path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return undefined;
  const url = new URL(path, siteOrigin);
  url.search = "";
  url.hash = "";
  url.pathname = url.pathname.replace(/\/+$/, "") || "/";
  return url.href;
}

export function publicMediaUrl(path?: string) {
  return path && /^\/school-api\/public\/media\/[\da-f-]{36}$/.test(path) ? canonical(path) : undefined;
}

export function seoMetadata({ path, title, description, absolute, image, article }: {
  path: string; title: string; description: string; absolute?: boolean; image?: string;
  article?: { publishedTime?: string; modifiedTime?: string };
}): Metadata {
  const url = canonical(path);
  const headline = absolute ? title : `${title} | ${school.name}`;
  const images = image ? [{ url: image, alt: title }] : siteOrigin
    ? [{ url: canonical("/school-social-image")!, width: 1200, height: 630, alt: school.name }]
    : undefined;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      ...(article ? { type: "article", ...article } as const : { type: "website" } as const),
      locale: "en_IN", siteName: school.name, title: headline, description, url, images,
    },
    twitter: { card: images ? "summary_large_image" : "summary", title: headline, description, images: images?.map(item => item.url) },
  };
}
