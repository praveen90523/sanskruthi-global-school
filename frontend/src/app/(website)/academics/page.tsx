import { pageMetadata } from "@/lib/pages";
import { getPublicContent } from "@/lib/content";
import { AcademicsPage } from "@/components/pages/academics-page";

export const metadata = pageMetadata("academics");

export default async function Page() {
  return <AcademicsPage content={await getPublicContent()} />;
}
