import "./interior-pages.css";
import { leadership, reasonsToChoose, schoolPurpose, schoolValues } from "@/config/about";
import { school } from "@/config/site";
import { pages } from "@/lib/pages";
import type { PublicContent } from "@/types/content";
import { fieldText } from "@/lib/content";
import { AdmissionsCta } from "@/components/layout/admissions-cta";
import { PageHero } from "@/components/layout/page-hero";
import { SchoolImage } from "@/components/media/school-image";
import { ButtonLink } from "@/components/ui/button-link";
import { FeatureCard } from "@/components/ui/feature-card";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";

export function AboutPage({ content }: { content: PublicContent }) {
  const { media: library } = content;
  const about = content.editorial?.["website/about"]?.[0];
  const profiles = content.editorial?.["website/leadership"] ?? [];
  return (
    <main id="main-content" className="interior-page interior-page--about" tabIndex={-1}>
      <PageHero title={pages.about.title} slotId={pages.about.heroSlot} library={library} />

      <div className="container interior-content">
        <section className="story-grid interior-section" aria-labelledby="story-title">
          <div className="interior-copy">
            <SectionHeading id="story-title">Our Story</SectionHeading>
            <p>
              {fieldText(about, "intro") || `${school.name} is a Day Boarding cum Residential School following the CBSE pattern of education. Our school began its CBSE journey in ${school.established}.`}
            </p>
            <p>
              {fieldText(about, "history") || "The Chaitanya Institutions were started in 1984 by Annapurna Educational Society under the guidance of Shri P. Suryanarayana Reddy, the Founder Chairman, and Mrs. P. Udaya Nageshwari, the Director."}
            </p>
            <p>
              {fieldText(about, "campus") || "Located in Bonangi, our green campus is close to nature, 3.5 km from Vizag Steel Plant on the Vizag Steel Plant to Parawada road."}
            </p>
            <ButtonLink href="/about#leadership" variant="outline" native>Meet Our Leadership</ButtonLink>
          </div>
          <SchoolImage
            slotId="about.introduction"
            library={library}
            className="story-image"
            sizes="(min-width: 900px) 46vw, 92vw"
          />
        </section>

        <section className="purpose-layout interior-section" aria-label="Our vision, mission and values">
          <div className="purpose-cards">
            <article className="purpose-card">
              <Icon name="compass" />
              <h2>Our Vision</h2>
              <p>{fieldText(about, "vision") || schoolPurpose.vision}</p>
            </article>
            <article className="purpose-card">
              <Icon name="graduation" />
              <h2>Our Mission</h2>
              <p>{fieldText(about, "mission") || schoolPurpose.mission}</p>
            </article>
          </div>
          <div className="values-section">
            <SectionHeading id="values-title">Our Core Values</SectionHeading>
            <ul className="values-grid" aria-labelledby="values-title">
              {schoolValues.map((value) => (
                <li key={value.title}>
                  <Icon name={value.icon} />
                  <h3>{value.title}</h3>
                  {value.detail && <p>{value.detail}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="leadership" className="interior-section" aria-labelledby="leadership-title">
          <SectionHeading id="leadership-title">Our Leadership</SectionHeading>
          <div className="leadership-grid">
            {leadership.map((leader) => {
              const profile = profiles.find(item => fieldText(item, "designation") === leader.designation);
              const qualifications = fieldText(profile, "qualifications") || leader.qualifications;
              return (
                <article className="leadership-card" key={leader.portraitSlot}>
                  <SchoolImage
                    slotId={leader.portraitSlot}
                    library={library}
                    variant="portrait"
                    sizes="(min-width: 1200px) 22vw, (min-width: 600px) 44vw, 92vw"
                  />
                  <div className="leadership-copy">
                    <h3>{fieldText(profile, "title") || leader.name}</h3>
                    <p className="leadership-designation">{leader.designation}</p>
                    {qualifications && <p className="leadership-qualifications">{qualifications}</p>}
                    {leader.organisation && <p className="leadership-organisation">{leader.organisation}</p>}
                    {fieldText(profile, "description") && <p>{fieldText(profile, "description")}</p>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="interior-section" aria-labelledby="why-choose-title">
          <SectionHeading id="why-choose-title">Why Choose {school.name}?</SectionHeading>
          <div className="feature-grid feature-grid--five">
            {reasonsToChoose.map((reason) => <FeatureCard key={reason.title} {...reason} />)}
          </div>
        </section>

        <div className="interior-section"><AdmissionsCta /></div>
      </div>
    </main>
  );
}
