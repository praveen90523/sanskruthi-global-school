import { Suspense } from "react";
import { getPublishedContent, getPublicContent } from "@/lib/content";
import { pageMetadata } from "@/lib/pages";
import { updatesFrom } from "@/lib/updates";
import { ResourceFrame } from "@/components/pages/resource-frame";
import { NewsEventsPage } from "@/components/pages/news-events-page";
import { NewsEventsSkeleton } from "@/components/pages/news-events-skeleton";

export const metadata = pageMetadata("news-events");
export const dynamic = "force-dynamic";

async function PublishedListing() {
  const content = await getPublishedContent();
  const library = (content ?? await getPublicContent()).media;
  const updates = content ? updatesFrom(content) : [];
  return <ResourceFrame pageId="news-events" library={library} hero={{
    cleanBackground: true,
    description: "Discover the latest news, school celebrations, academic achievements and exciting activities at Sanskruti Global School.",
    fallbackAssetId: updates.find(item => item.kind === "events" && item.assetId)?.assetId,
  }}><NewsEventsPage updates={updates} library={library} failed={!content} /></ResourceFrame>;
}

export default function Page() {
  return <Suspense fallback={<NewsEventsSkeleton />}><PublishedListing /></Suspense>;
}

