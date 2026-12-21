import { pageMetadata } from "@/lib/pages";
import { getPublicContent } from "@/lib/content";
import { SportsClubsPage } from "@/components/pages/sports-clubs-page";

export const metadata = pageMetadata("sports-clubs");

export default async function Page() {
  const content = await getPublicContent();
  return <SportsClubsPage content={content} />;
}
