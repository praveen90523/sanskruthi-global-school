import localFont from "next/font/local";
import "./uniform-theme.css";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteAnalytics } from "@/components/layout/site-analytics";
import { SiteFooter } from "@/components/layout/site-footer";
import { getPublicContent } from "@/lib/content";
import { schoolDisplay } from "@/lib/school-display";

const jakarta = localFont({ src: "../fonts/Jakarta.woff2", weight: "400 700", variable: "--font-jakarta", display: "swap" });

export default async function WebsiteLayout({ children }: { children: ReactNode }) {
  const { editorial } = await getPublicContent();
  const identity = schoolDisplay(editorial?.settings?.[0]);
  return (
    <div className={`public-site ${jakarta.variable}`}>
      <SiteHeader identity={identity} />
      {children}
      <SiteFooter identity={identity} />
      <SiteAnalytics />
    </div>
  );
}
