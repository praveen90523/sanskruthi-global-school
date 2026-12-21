import type { Metadata } from "next";
import { schoolDisplay } from "@/lib/school-display";
import { seoMetadata } from "@/lib/seo";
import { pages } from "@/lib/pages";
import { getPublicContent } from "@/lib/content";
import { AdmissionsPage } from "@/components/pages/admissions-page";

export async function generateMetadata(): Promise<Metadata> {
  const { editorial } = await getPublicContent();
  const { year } = schoolDisplay(editorial?.settings?.[0]);
  return seoMetadata({
    path: "/admissions",
    title: `${pages.admissions.seoTitle} ${year}`,
    description: pages.admissions.description,
  });
}

export default async function Page() {
  return <AdmissionsPage content={await getPublicContent()} />;
}
