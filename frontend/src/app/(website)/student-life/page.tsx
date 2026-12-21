import { pageMetadata } from "@/lib/pages";
import { getPublicContent } from "@/lib/content";
import { StudentLifePage } from "@/components/pages/student-life-page";

export const metadata = pageMetadata("student-life");

export default async function Page() {
  const content = await getPublicContent();
  return <StudentLifePage content={content} />;
}
