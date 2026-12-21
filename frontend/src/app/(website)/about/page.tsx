import { pageMetadata } from "@/lib/pages";
import { getPublicContent } from "@/lib/content";
import { AboutPage } from "@/components/pages/about-page";

export const metadata = pageMetadata("about");

export default async function Page() {
  return <AboutPage content={await getPublicContent()} />;
}
