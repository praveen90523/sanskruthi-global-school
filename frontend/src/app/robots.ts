import type { MetadataRoute } from "next";
import { allowIndexing, canonical } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: ["/", "/school-api/public/media/"], disallow: ["/admin", "/api", "/school-api/", "/preview/"] },
    sitemap: canonical("/sitemap.xml"),
  };
}

