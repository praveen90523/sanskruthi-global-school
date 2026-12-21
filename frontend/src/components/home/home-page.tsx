import { CampusPreviews, ContactPreview, PrincipalMessage, ParentTestimonials, CommunityPreviews, ParentResourcesPreview } from "./home-overviews";
import { academicStages } from "@/config/academics";
import Link from "next/link";
import { school } from "@/config/site";
import type { PublicContent } from "@/types/content";
import { HeroMedia } from "@/components/media/hero-media";
import { ContentImage, SchoolImage } from "@/components/media/school-image";
import { ButtonLink } from "@/components/ui/button-link";
import { Icon, type IconName } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";
import { AdmissionProcessLink, AdmissionsCta } from "@/components/layout/admissions-cta";
import { updateHref } from "@/lib/updates";
import { resolveMedia } from "@/lib/media";
import { fieldText } from "@/lib/content";
import "./home-refresh.css";

const strengths: { icon: IconName; title: string }[] = [
  { icon: "book", title: "CBSE Curriculum" },
  { icon: "users", title: "Individual Attention" },
  { icon: "graduation", title: "All-Round Development" },
  { icon: "flask", title: "IIT-JEE & NEET" },
  { icon: "bed", title: "Residential Learning" },
  { icon: "leaf", title: "Green Campus" },
];

function NewsPreview({ content }: { content: PublicContent }) {
  const updates = [
    ...content.news.map((item) => ({ ...item, label: "News", kind: "news" as const, date: item.publishedAt })),
    ...content.events.map((item) => ({ ...item, label: "Event", kind: "events" as const, date: item.startsAt })),
  ].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)).slice(0, 3);

  if (!updates.length) return null;

  return (
    <section className="home-news section-space" aria-labelledby="news-title">
      <div className="section-topline"><SectionHeading id="news-title">News & Events</SectionHeading><ButtonLink href="/news-events" variant="outline">View All Updates</ButtonLink></div>
      <div className="news-grid">{updates.map((item) => (
        <article className="news-card" key={`${item.label}-${item.id}`}>
          <ContentImage assetId={item.coverAssetId} label={item.title} library={content.media} sizes="(min-width: 768px) 30vw, 90vw" />
          <div><span className="eyebrow">{item.label}</span><h3><Link href={updateHref({ kind: item.kind, id: item.slug })}>{item.title} &rarr;</Link></h3><p>{item.summary}</p>{!Number.isNaN(Date.parse(item.date)) && <time dateTime={item.date}>{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(item.date))}</time>}</div>
        </article>
      ))}</div>
    </section>
  );
}

export function HomePage({ content }: { content: PublicContent }) {
  const homepage = content.editorial?.["website/homepage"]?.[0];
  const about = content.editorial?.["website/about"]?.[0];
  const settings = content.editorial?.settings?.[0];
  const admissionsOpen = settings?.fields.admissionsOpen !== false;
  const heading = fieldText(homepage, "heroHeading");
  const headingAccent = fieldText(homepage, "heroHeadingAccent");

  const featuredAchievements = new Set(fieldText(homepage, "featuredAchievements").split(/[\s,]+/).filter(Boolean));
  const featuredEvents = new Set(fieldText(homepage, "featuredEvents").split(/[\s,]+/).filter(Boolean));
  const previewContent = {
    ...content,
    achievements: featuredAchievements.size ? content.achievements.filter(item => featuredAchievements.has(item.id)) : content.achievements,
    events: featuredEvents.size ? content.events.filter(item => featuredEvents.has(item.id) || featuredEvents.has(item.slug)) : content.events,
  };
  return (
    <main id="main-content" className="school-home" tabIndex={-1}>
      <HeroMedia
        library={content.media}
        actions={<>
          <ButtonLink variant="primary" href={admissionsOpen ? school.enquiryHref : "/contact#enquiry"}>{admissionsOpen ? fieldText(homepage, "cta") || "Apply for Admission" : "Contact the School"}</ButtonLink>
          {resolveMedia(content.media, "home.hero.video")?.kind !== "video" && <ButtonLink href="/infrastructure" variant="outline">Explore Campus</ButtonLink>}
        </>}
      >
        <h1 id="home-title">
          {heading || <>Nurturing<br />Future-Ready</>}
          {(headingAccent || !heading) && <><br /><span>{headingAccent || "Global Citizens"}</span></>}
        </h1>
        <p>{fieldText(homepage, "heroDescription") || "A CBSE-affiliated school in Visakhapatnam committed to academic excellence, character and holistic development."}</p>
        {(fieldText(homepage, "announcement") || fieldText(settings, "announcement")) && <p>{fieldText(homepage, "announcement") || fieldText(settings, "announcement")}</p>}
      </HeroMedia>

      <div className="container home-body">
        {homepage?.fields.showHighlights !== false && <ul className="highlights">{strengths.map(item => <li key={item.title}><Icon name={item.icon} />{item.title}</li>)}</ul>}
        <section className="about-preview section-space" aria-labelledby="about-title">
          <div className="about-copy">
            <SectionHeading id="about-title">About {school.name}</SectionHeading>
            <p>{fieldText(about, "intro") || `Established in ${school.established}, ${school.name} is a Day Boarding cum Residential School following the CBSE pattern of education.`}</p>
            <ButtonLink href="/about" variant="outline">Know More About Us</ButtonLink>
          </div>
          <SchoolImage slotId={resolveMedia(content.media, "home.about") ? "home.about" : resolveMedia(content.media, "home.hero.poster") ? "home.hero.poster" : "home.about"} library={content.media} className="about-image" sizes="(min-width: 1200px) 30vw, (min-width: 768px) 42vw, 90vw" />

          <dl className="school-facts">
            {([
              { icon: "calendar", label: "Established", value: school.established },
              { icon: "award", label: "CBSE affiliation", value: school.affiliation },
              { icon: "graduation", label: "School code", value: school.code },
              { icon: "location", label: "Location", value: school.locality },
            ] as const).map((fact) => <div className="fact-card" key={fact.label}><Icon name={fact.icon} /><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
          </dl>
        </section>

        <section className="programmes-section section-space" aria-labelledby="programmes-title">
          <div className="section-topline"><SectionHeading id="programmes-title">Our Academic Programmes</SectionHeading><ButtonLink href="/academics" variant="outline">View All Programmes</ButtonLink></div>
          <div className="programme-cards">
            {academicStages.slice(0, 4).map((stage, index) => (
              <article key={stage.id}>
                <SchoolImage library={content.media} slotId={stage.mediaSlot} sizes="(min-width: 900px) 24vw, 48vw" />
                {academicStages.slice(index, index === 3 ? 5 : index + 1).map(item => (
                  <Link key={item.id} href={`/academics#${item.id}`}>
                    <strong>{item.title} &rarr;</strong>
                    {index < 3 && <span className="programme-grades">{item.grades}</span>}
                    <span>{item.description}</span>
                  </Link>
                ))}
              </article>
            ))}
          </div>
        </section>
        <section className="home-admissions-overview" aria-label="Admissions">
          <AdmissionProcessLink />
        </section>
        <CampusPreviews content={content} />
        <PrincipalMessage content={content} />
        <ParentTestimonials content={content} />
        {homepage?.fields.showParentResources !== false && <ParentResourcesPreview />}
        {homepage?.fields.showEvents !== false && <NewsPreview content={previewContent} />}
        <CommunityPreviews content={previewContent}
          showAchievements={homepage?.fields.showAchievements === true && previewContent.achievements.length > 0}
          showGallery={homepage?.fields.showGallery !== false && content.albums.length > 0}
        />
        <ContactPreview content={content} />
        <AdmissionsCta showProcess />
      </div>
    </main>
  );
}
