import { pageMetadata } from "@/lib/pages";
import { getPublicContent } from "@/lib/content";
import { InfrastructurePage } from "@/components/pages/infrastructure-page";

export const metadata = pageMetadata("infrastructure");

export default async function Page() {
  const content = await getPublicContent();
  return <InfrastructurePage content={content} />;
}
