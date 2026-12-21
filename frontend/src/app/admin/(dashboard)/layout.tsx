import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Shell } from "@/features/admin/shell";
import { getSession } from "@/features/admin/session";
import { Toaster } from "sonner";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return <Shell session={session}>{children}<Toaster richColors position="bottom-right" /></Shell>;
}
