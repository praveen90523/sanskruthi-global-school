import "./interior-pages.css";
import "./campus-pages.css";
import { campusEssentials, campusFacilities, infrastructureHighlights } from "@/config/campus-life";
import { school } from "@/config/site";
import { pages } from "@/lib/pages";
import type { PublicContent } from "@/types/content";
import { displayOrder, fieldText } from "@/lib/content";
import { PageHero } from "@/components/layout/page-hero";
import { ContentImage, SchoolImage } from "@/components/media/school-image";
import { SchoolVideo } from "@/components/media/school-video";
import { ButtonLink } from "@/components/ui/button-link";
import { FeatureCard } from "@/components/ui/feature-card";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";

export function InfrastructurePage({ content }: { content: PublicContent }) {
  const { media: library } = content;
  const facilities = [...content.editorial?.["website/facilities"] ?? []].sort(displayOrder);
  return (
    <main id="main-content" className="interior-page campus-page" tabIndex={-1}>
      <PageHero title={pages.infrastructure.title} slotId={pages.infrastructure.heroSlot} library={library} />
      <div className="container interior-content">
        <section className="campus-intro interior-section" aria-labelledby="campus-intro-title">
          <div className="interior-copy">
            <SectionHeading id="campus-intro-title">A Campus Close to Nature</SectionHeading>
            <p>Our green campus in Bonangi brings together learning spaces, playfields and residential facilities for students at {school.name}.</p>
            <p>Located 3.5 km from Vizag Steel Plant on the Vizag Steel Plant to Parawada road, the campus is surrounded by natural scenery.</p>
            <ButtonLink href="/infrastructure#campus-tour" variant="outline" native>Explore the Campus Tour</ButtonLink>
          </div>
          <div id="campus-tour"><SchoolVideo slotId="infrastructure.tour.video" posterSlotId="infrastructure.tour.poster" library={library} /></div>
        </section>
        <section className="campus-essentials interior-section" aria-label="Campus facilities overview">
          {campusEssentials.map((feature) => <FeatureCard key={feature.title} {...feature} />)}
        </section>
        <section id="facilities" className="interior-section" aria-labelledby="facilities-title">
          <SectionHeading id="facilities-title">Our Facilities</SectionHeading>
          <div className="campus-photo-grid">
            {facilities.length ? facilities.map(facility => {
              const title = fieldText(facility, "title");
              const imageId = fieldText(facility, "image").split("/").at(-1);
              return <article className="campus-photo-card" key={facility.id}>
                <ContentImage assetId={imageId} library={library} label={title} sizes="(min-width: 1200px) 23vw, (min-width: 600px) 44vw, 92vw" />
                <div className="campus-photo-copy"><Icon name="building" /><div><h3>{title}</h3><p>{fieldText(facility, "description")}</p></div></div>
              </article>;
            }) : campusFacilities.map((facility) => <article className="campus-photo-card" key={facility.slotId}>
              <SchoolImage slotId={facility.slotId} library={library} sizes="(min-width: 1200px) 23vw, (min-width: 600px) 44vw, 92vw" />
              <div className="campus-photo-copy"><Icon name={facility.icon} /><div><h3>{facility.title}</h3><p>{facility.description}</p></div></div>
            </article>)}
          </div>
        </section>
        <div className="campus-highlights interior-section">
          <section aria-labelledby="infrastructure-highlights-title">
            <SectionHeading id="infrastructure-highlights-title">Infrastructure Highlights</SectionHeading>
            <div className="campus-highlight-grid">{infrastructureHighlights.map((feature) => <FeatureCard key={feature.title} {...feature} />)}</div>
          </section>
          <section className="campus-glance" aria-labelledby="campus-glance-title">
            <SectionHeading id="campus-glance-title">Campus at a Glance</SectionHeading>
            <SchoolImage slotId="infrastructure.campus" library={library} sizes="(min-width: 900px) 44vw, 92vw" />
            <p>A green setting for day boarding and residential school life.</p>
            <ButtonLink href="/admissions#enquiry" variant="outline">Enquire About a Campus Visit</ButtonLink>
          </section>
        </div>
      </div>
    </main>
  );
}
