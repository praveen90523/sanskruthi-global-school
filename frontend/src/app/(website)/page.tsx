import type { Metadata } from "next";
import { SchoolSchema } from "@/components/layout/structured-data";
import { fieldText, getPublicContent } from "@/lib/content";
import { homeDescription, homeTitle, publicMediaUrl, seoMetadata } from "@/lib/seo";
import { HomePage } from "@/components/home/home-page";

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getPublicContent()).editorial?.settings?.[0];
  return seoMetadata({
    path: "/", absolute: true,
    title: fieldText(settings, "seoTitle").trim() || homeTitle,
    description: fieldText(settings, "seoDescription").trim() || homeDescription,
    image: publicMediaUrl(fieldText(settings, "sharing")),
  });
}

export default async function Home() {
  const content = await getPublicContent();
  return <><SchoolSchema content={content} /><HomePage content={content} /></>;
}
