import { disclosureCategories, school } from "@/config/site";
import { pages, type PageId } from "@/lib/pages";
import { getPublicContent } from "@/lib/content";
import { PageHero } from "./page-hero";
import { EnquiryUnavailable } from "./enquiry-unavailable";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button-link";

export async function RouteShell({ pageId }: { pageId: PageId }) {
  const page = pages[pageId];
  const content = await getPublicContent();
  return (
    <main id="main-content" tabIndex={-1}>
      <PageHero title={page.title} slotId={page.heroSlot} library={content.media} />
      <div className="container route-body">
        <section className="route-introduction"><span className="eyebrow">{school.name}</span><SectionHeading>More details are on the way</SectionHeading><p>{page.description}</p><p>This page is being prepared. For current information, please contact the school.</p><ButtonLink href="/contact#enquiry" variant="outline">Contact the School</ButtonLink></section>
        {pageId === "cbse-disclosure" && <section aria-labelledby="disclosure-title" className="disclosure-section"><SectionHeading id="disclosure-title">Disclosure documents</SectionHeading><p>Approved files will be available here once supplied by the school.</p><ul className="disclosure-list">{disclosureCategories.map((category) => <li key={category}><span>{category}</span><span className="file-status">File awaited</span></li>)}</ul></section>}
        {pageId === "contact" && <section className="contact-shell"><h2>Visit our campus</h2><address>{school.address}</address><p>Please call the school to arrange a campus visit.</p><ul>{school.phones.map((phone) => <li key={phone.href}><a href={phone.href}>{phone.display}</a></li>)}</ul></section>}
        {(pageId === "admissions" || pageId === "contact") && <EnquiryUnavailable context={pageId} />}
      </div>
    </main>
  );
}
