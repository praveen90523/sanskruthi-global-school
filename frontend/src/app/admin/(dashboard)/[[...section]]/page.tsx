import { notFound, redirect } from "next/navigation";
import { modules } from "@/features/admin/modules";
import { getSession } from "@/features/admin/session";
import { Overview } from "@/features/admin/overview";
import { Records } from "@/features/admin/records";
import { can } from "@/features/admin/api";
import { schoolApi } from "@/lib/school-api";

type PageProps = { params: Promise<{ section?: string[] }> };

export async function generateMetadata({ params }: PageProps) {
  const { section = [] } = await params;
  if (section[0] === "admissions" && section.length === 2) return { title: "Admission Enquiry" };
  return { title: modules.find(item => item.path === section.join("/"))?.title ?? "Admin Overview" };
}

export default async function AdminPage({ params }: PageProps) {
  const { section = [] } = await params;
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!section.length) return <Overview session={session} />;
  const admissionId = section[0] === "admissions" && section.length === 2 ? section[1] : undefined;
  const adminModule = modules.find(item => item.path === (admissionId ? "admissions" : section.join("/")));
  if (!adminModule) notFound();
  if (!can(session, adminModule.path)) return <h1>Access denied</h1>;
  if (adminModule.path === "gallery") {
    const categories = await schoolApi<{ title: string }[]>("public/gallery/categories");
    if (categories) {
      const fields = adminModule.fields.map(field => field.key === "category" ? { ...field, options: categories.map(category => category.title) } : field);
      return <Records key={adminModule.path} module={{ ...adminModule, fields }} session={session} />;
    }
  }
  return <Records key={section.join("/")} module={adminModule} session={session} initialId={admissionId} />;
}

