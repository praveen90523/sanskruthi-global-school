import { noIndex } from "@/lib/seo";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Administration", description: "School administration", openGraph: null, twitter: null, robots: noIndex, verification: {} };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
