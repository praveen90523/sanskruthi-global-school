import { getPublicContent } from "@/lib/content";
import { pageMetadata } from "@/lib/pages";
import { schoolApi } from "@/lib/school-api";
import { ContactPage } from "@/components/pages/contact-page";

export const metadata = pageMetadata("contact");

export default async function Page({ searchParams }: { searchParams: Promise<{ subject?: string | string[] }> }) {
  const [content, ready, params] = await Promise.all([getPublicContent(), schoolApi<{ status: string }>("ready"), searchParams]);
  return <ContactPage content={content} ready={Boolean(ready)} campusVisit={params.subject === "campus-visit"} />;
}
