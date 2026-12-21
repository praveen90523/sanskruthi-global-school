import { canonical, homeDescription, publicMediaUrl } from "@/lib/seo";
import { schoolBranding } from "@/config/branding";
import { schoolDisplay } from "@/lib/school-display";
import { school, schoolSocialLinks } from "@/config/site";
import type { PublicContent } from "@/types/content";

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function schoolId() {
  const url = canonical("/");
  return url ? url + "#school" : undefined;
}

export function SchoolSchema({ content }: { content: PublicContent }) {
  const url = canonical("/");
  if (!url) return null;
  const id = schoolId();
  const identity = schoolDisplay(content.editorial?.settings?.[0]);
  return <JsonLd data={{ "@context": "https://schema.org", "@graph": [
    { "@type": "School", "@id": id, name: identity.name, url, description: homeDescription, sameAs: schoolSocialLinks.map(link => link.href),
      logo: publicMediaUrl(schoolBranding.logo.src),
      telephone: identity.phones[0].href.slice(4), email: identity.email,
      address: { "@type": "PostalAddress", streetAddress: identity.address, addressCountry: "IN",
        ...(identity.address === school.address ? { streetAddress: "P.S. Bonangi, Parawada Mandal", addressLocality: school.locality, addressRegion: "Andhra Pradesh", postalCode: "531021" } : {}) } },
    { "@type": "WebSite", "@id": url + "#website", url, name: identity.name, inLanguage: "en-IN", publisher: { "@id": id } },
  ] }} />;
}

export function PageSchema({ trail, type = "WebPage" }: {
  trail: { path: string; name: string }[];
  type?: "WebPage" | "AboutPage" | "ContactPage";
}) {
  const current = trail.at(-1);
  const url = current && canonical(current.path);
  if (!url) return null;
  const items = [{ path: "/", name: "Home" }, ...trail];
  return <JsonLd data={{ "@context": "https://schema.org", "@graph": [
    { "@type": type, "@id": url + "#page", url, name: current.name, inLanguage: "en-IN",
      isPartOf: { "@id": canonical("/") + "#website" }, breadcrumb: { "@id": url + "#breadcrumb" } },
    { "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: items.map(({ path, name }, index) => ({
      "@type": "ListItem", position: index + 1, name, item: canonical(path),
    })) },
  ] }} />;
}
