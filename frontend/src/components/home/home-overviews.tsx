import { showDisclosure } from "@/config/navigation";
import { schoolDisplay } from "@/lib/school-display";
import Link from "next/link";
import type { PublicContent } from "@/types/content";
import type { ImageSlotId } from "@/data/media-slots";
import { displayOrder, fieldText } from "@/lib/content";
import { AchievementCarousel } from "./achievement-carousel";
import { resolveAsset } from "@/lib/media";
import { dateLabel, updateHref } from "@/lib/updates";
import { ContentImage, SchoolImage } from "@/components/media/school-image";
import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";
import "./home-overviews.css";

const campusPreviews: readonly {
  title: string; description: string; href: string; cta: string;
  slot: ImageSlotId; id: string;
}[] = [
  { id: "infrastructure-preview", title: "Infrastructure", description: "Explore our digital classrooms, laboratories and library on a green campus.", href: "/infrastructure", cta: "Explore Infrastructure", slot: "infrastructure.campus" },
  { id: "sports-preview", title: "Sports & Clubs", description: "From swimming and archery to Wushu, cricket and chess, discover sport and co-curricular learning.", href: "/sports-clubs", cta: "Discover Sports & Clubs", slot: "sports-clubs.introduction" },
  { id: "student-life-preview", title: "Student Life", description: "Science exhibitions, Kaushal Mela, celebrations and educational visits bring learning beyond the classroom.", href: "/student-life", cta: "Explore Student Life", slot: "student-life.introduction" },
  { id: "residential-preview", title: "Residential Life", description: "Supervised accommodation, study hours, nutritious food and student care are part of residential life.", href: "/student-life#residential-life", cta: "Explore Residential Life", slot: "student-life.residential" },
];

export function CampusPreviews({ content }: { content: PublicContent }) {
  return (
    <section className="home-campus-previews section-space" aria-labelledby="home-campus-title">
      <div className="home-campus-intro">
        <SectionHeading id="home-campus-title">Campus Life</SectionHeading>
      </div>
      <div className="home-campus-grid">
        {campusPreviews.map(item => (
          <article className="home-campus-card" key={item.id} aria-labelledby={item.id}>
            <SchoolImage slotId={item.slot} library={content.media} sizes="(min-width: 1024px) 24vw, (min-width: 600px) 46vw, 92vw" />
            <div className="home-campus-copy">
              <h3 id={item.id}>{item.title}</h3>
              <p>{item.description}</p>
              <Link href={item.href} className="home-campus-action">{item.cta}<Icon name="arrowRight" /></Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function CommunityPreviews({ content, showAchievements = true, showGallery = true }: { content: PublicContent; showAchievements?: boolean; showGallery?: boolean }) {
  const achievements = content.achievements.slice(0, 6);
  const albums = content.albums.slice(0, 3);
  if (!showAchievements && !showGallery) return null;
  return <div className="home-community-previews section-space">
    {showAchievements && <section className="home-community-section" aria-labelledby="home-achievements-title">
      <span className="eyebrow">Our students</span><SectionHeading id="home-achievements-title">Student Achievements</SectionHeading>
      {achievements.length ? <AchievementCarousel count={achievements.length}>{achievements.map(item => {
        const cover = item.assetIds.find(id => resolveAsset(content.media, id)?.kind === "image");
        return <article className="home-achievement-card" key={item.id}>
          <ContentImage assetId={cover} library={content.media} label={item.title} sizes="(min-width: 600px) 140px, 92vw" />
          <div><h3><Link href={updateHref({ kind: "achievements", id: item.id })}>{item.title}</Link></h3><p>{item.description}</p>
            {dateLabel(item.date) && <time dateTime={item.date}>{dateLabel(item.date)}</time>}
          </div>
        </article>;
      })}</AchievementCarousel> : <div className="home-preview-empty">
        <SchoolImage slotId="home.achievements" library={content.media} sizes="(min-width: 900px) 40vw, 92vw" />
        <div><h3>Student stories to come</h3><p>School-approved achievements will appear here when published.</p></div>
      </div>}
      <ButtonLink href="/student-life#achievements" variant="outline">View Student Achievements</ButtonLink>
    </section>}
    {showGallery && <section className="home-community-section" aria-labelledby="home-gallery-title">
      <span className="eyebrow">A glimpse of school life</span><SectionHeading id="home-gallery-title">Gallery</SectionHeading>
      {albums.length ? <div className="home-gallery-preview">{albums.map(album => {
        const photos = [...new Set(album.assetIds)].filter(id => resolveAsset(content.media, id)?.kind === "image");
        const cover = resolveAsset(content.media, album.coverAssetId)?.kind === "image" ? album.coverAssetId : photos[0];
        return <Link className="home-album-card" key={album.id} href={`/gallery?album=${encodeURIComponent(album.id)}`}>
          <ContentImage assetId={cover} library={content.media} label={album.title} sizes="(min-width: 900px) 25vw, 92vw" />
          <div><h3>{album.title}</h3><p>{photos.length} {photos.length === 1 ? "photo" : "photos"}</p></div>
        </Link>;
      })}</div> : <div className="home-preview-empty">
        <SchoolImage slotId="gallery.hero" library={content.media} sizes="(min-width: 900px) 45vw, 92vw" />
        <div><h3>A window into our campus</h3><p>Approved school photographs and videos will be shared here once supplied.</p></div>
      </div>}
      <ButtonLink href="/gallery" variant="outline">Explore the Gallery</ButtonLink>
    </section>}
  </div>;
}

export function ParentResourcesPreview() {
  const resources = [
    { title: "News & Events", icon: "calendar", href: "/news-events" },
    { title: "Academic calendar", icon: "calendar", href: "/parent-resources#calendar" },
    { title: "Circulars and documents", icon: "document", href: "/parent-resources#circular" },
    { title: "Fee information", icon: "book", href: "/parent-resources#fee-structure" },
    ...(showDisclosure ? [{ title: "CBSE Disclosure", icon: "shield", href: "/cbse-disclosure" } as const] : []),
  ] as const;
  return <section className="home-parent-preview section-space" aria-labelledby="home-parent-title">
    <div className="home-parent-copy">
      <SectionHeading id="home-parent-title">Resources</SectionHeading>
      <p>Find approved academic calendars, circulars, fee information and school documents.</p>
      <ButtonLink href="/parent-resources" variant="outline">Explore Parent Resources</ButtonLink>
    </div>
    <ul className="home-resource-links">
      {resources.map(resource => <li key={resource.title}><Link href={resource.href}><Icon name={resource.icon} />{resource.title}</Link></li>)}
    </ul>
  </section>;
}

export function ContactPreview({ content }: { content: PublicContent }) {
  const identity = schoolDisplay(content.editorial?.settings?.[0]);
  const phone = identity.phones[0];
  return (
    <section className="home-contact section-space" aria-labelledby="home-contact-title">
      <div>
        <SectionHeading id="home-contact-title">Contact Us</SectionHeading>
        <address>
          <a href={identity.googleMapsUrl}><Icon name="location" />{identity.campusAddress}</a>
          <a href={phone.href}><Icon name="phone" />{phone.display}</a>
          <a href={`mailto:${identity.email}`}><Icon name="mail" />{identity.email}</a>
        </address>
        <ButtonLink href="/contact#enquiry" variant="outline">Send Us an Enquiry</ButtonLink>
      </div>
      {identity.googleMapsEmbedUrl && (
        <iframe src={identity.googleMapsEmbedUrl} title={`${identity.name} campus location`}
          loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      )}
    </section>
  );
}

export function PrincipalMessage({ content }: { content: PublicContent }) {
  const principal = content.editorial?.["website/leadership"]?.find(record => fieldText(record, "designation") === "Principal" && fieldText(record, "message").trim());
  if (!principal) return null;

  return <section className="home-principal section-space" aria-labelledby="principal-message-title">
    <SchoolImage slotId="about.leadership.principal" library={content.media} variant="portrait" sizes="240px" hideUnavailable />
    <div>
      <SectionHeading id="principal-message-title">A Message from the Principal</SectionHeading>
      <blockquote>{fieldText(principal, "message")}</blockquote>
      <p>{fieldText(principal, "title")}</p>
    </div>
  </section>;
}

export function ParentTestimonials({ content }: { content: PublicContent }) {
  const parentTestimonials = [...content.editorial?.["website/testimonials"] ?? []].sort(displayOrder);
  if (!parentTestimonials.length) return null;
  return <section className="home-testimonials section-space" aria-labelledby="parent-testimonials-title">
    <SectionHeading id="parent-testimonials-title">What Parents Say</SectionHeading>
    {parentTestimonials.map(item => <figure key={item.id}>
      <blockquote>{fieldText(item, "quote")}</blockquote>
      <figcaption>{fieldText(item, "attribution")}</figcaption>
    </figure>)}
  </section>;
}
