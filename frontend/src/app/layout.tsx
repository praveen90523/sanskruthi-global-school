import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { allowIndexing, homeDescription, homeTitle, noIndex, siteOrigin, seoMetadata } from "@/lib/seo";
import { schoolBranding } from "@/config/branding";
import { school } from "@/config/site";
import "./globals.css";
import "./visual-refresh.css";
import "./responsive.css";

const inter = localFont({ src: "./fonts/Inter-Latin.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
const poppins = localFont({ src: [
  { path: "./fonts/Poppins-600-Latin.woff2", weight: "600" },
  { path: "./fonts/Poppins-700-Latin.woff2", weight: "700" },
  { path: "./fonts/Poppins-800-Latin.woff2", weight: "800" },
], variable: "--font-poppins", display: "swap" });

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  ...seoMetadata({ path: "/", title: homeTitle, description: homeDescription, absolute: true }),
  alternates: undefined,
  metadataBase: siteOrigin ? new URL(siteOrigin) : undefined,
  title: { default: homeTitle, template: `%s | ${school.name}` },
  applicationName: school.name,
  icons: { icon: { url: schoolBranding.favicon, type: "image/png", sizes: "64x64" } },
  robots: allowIndexing ? { index: true, follow: true } : noIndex,
  verification: googleVerification && /^[a-zA-Z0-9_-]{10,256}$/.test(googleVerification) ? { google: googleVerification } : undefined,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${poppins.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        {children}
      </body>
    </html>
  );
}

