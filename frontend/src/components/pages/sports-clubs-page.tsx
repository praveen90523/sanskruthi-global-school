import "./interior-pages.css";
import "./campus-pages.css";
import { coCurricularActivities, sportsProgrammes } from "@/config/campus-life";
import { school } from "@/config/site";
import { pages } from "@/lib/pages";
import { fieldText } from "@/lib/content";
import type { PublicContent } from "@/types/content";
import { AchievementCarousel } from "@/components/home/achievement-carousel";
import { AchievementList } from "@/components/content/public-collections";
import { AdmissionsCta } from "@/components/layout/admissions-cta";
import { PageHero } from "@/components/layout/page-hero";
import { SchoolImage } from "@/components/media/school-image";
import { ButtonLink } from "@/components/ui/button-link";
import { FeatureCard } from "@/components/ui/feature-card";
import { Icon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";

export function SportsClubsPage({ content }: { content: PublicContent }) {
  const { media: library } = content;
  const sports = content.editorial?.["website/sports-clubs"]?.[0];
  const sportsAchievements = content.achievements.filter((item) => item.categories?.includes("sports"));
  return (
    <main id="main-content" className="interior-page campus-page" tabIndex={-1}>
      <PageHero title={pages["sports-clubs"].title} slotId={pages["sports-clubs"].heroSlot} library={library} />
      <div className="container interior-content">
        <section className="campus-intro interior-section" aria-labelledby="sports-intro-title">
          <div className="interior-copy">
            <SectionHeading id="sports-intro-title">Sport, Activity & All Round Development</SectionHeading>
            <p>{fieldText(sports, "intro") || `Sports and co-curricular activities form part of student life at ${school.name}, alongside academic learning and traditional values.`}</p>
            <p>Explore the school&apos;s sports programme, playfields and opportunities for cultural expression.</p>
            <ButtonLink href="/sports-clubs#sports-programmes" variant="outline" native>Explore Our Sports</ButtonLink>
          </div>
          <SchoolImage slotId="sports-clubs.introduction" library={library} className="campus-intro-image" sizes="(min-width: 900px) 55vw, 92vw" />
        </section>
        <section id="sports-programmes" className="interior-section" aria-labelledby="sports-programmes-title">
          <SectionHeading id="sports-programmes-title">Our Sports Programmes</SectionHeading>
          <div className="campus-photo-grid sports-programme-grid">
            {sportsProgrammes.map((sport) => <article className="campus-photo-card" key={sport.slotId}>
              <SchoolImage slotId={sport.slotId} library={library} sizes="(min-width: 1200px) 23vw, (min-width: 600px) 44vw, 92vw" />
              <div className="campus-photo-copy"><Icon name={sport.icon} /><h3>{sport.title}</h3></div>
            </article>)}
          </div>
        </section>
        <div className="sport-group-grid interior-section">
          <section className="sport-group" aria-labelledby="playfields-title">
            <div><h2 id="playfields-title"><Icon name="ball" /> On the Playfields</h2><ul className="tick-list">{["Cricket", "Ball games", "Pickleball"].map((name) => <li key={name}><Icon name="check" />{name}</li>)}</ul><ButtonLink href="/infrastructure#facilities" variant="outline">Explore Facilities</ButtonLink></div>
            <SchoolImage slotId="sports-clubs.ball-games" library={library} sizes="(min-width: 900px) 24vw, 44vw" />
          </section>
          <section className="sport-group" aria-labelledby="focus-skill-title">
            <div><h2 id="focus-skill-title"><Icon name="target" /> Focus & Skill</h2><ul className="tick-list">{["Chess", "Badminton", "Archery", "Wushu", "Swimming"].map((name) => <li key={name}><Icon name="check" />{name}</li>)}</ul></div>
            <SchoolImage slotId="sports-clubs.chess" library={library} sizes="(min-width: 900px) 24vw, 44vw" />
          </section>
        </div>
        <section className="co-curricular-layout interior-section" aria-labelledby="co-curricular-title">
          <div>
            <SectionHeading id="co-curricular-title">Clubs & Co-curricular Activities</SectionHeading>
            <p className="section-introduction">{fieldText(sports, "clubs") || "Cultural expression, communication and learning beyond academic subjects."}</p>
            <div className="activity-tiles">{coCurricularActivities.map((activity) => <FeatureCard key={activity.title} {...activity} />)}</div>
          </div>
          <aside className="campus-note" aria-labelledby="personal-growth-title">
            <h3 id="personal-growth-title"><Icon name="compass" /> Supporting Personal Growth</h3>
            <ul className="tick-list">{["Career counselling", "Workshops", "Personality development programmes"].map((item) => <li key={item}><Icon name="check" />{item}</li>)}</ul>
            <ButtonLink href="/student-life" variant="outline">Explore Student Life</ButtonLink>
          </aside>
        </section>
        <section id="achievements" className="interior-section" aria-labelledby="sports-achievements-title">
          <SectionHeading id="sports-achievements-title">Achievements & Highlights</SectionHeading>
          {sportsAchievements.length > 3 ? (
            <AchievementCarousel count={Math.ceil(sportsAchievements.length / 3)}>
              {Array.from({ length: Math.ceil(sportsAchievements.length / 3) }, (_, i) =>
                <AchievementList key={i} achievements={sportsAchievements.slice(i * 3, i * 3 + 3)} library={library} />)}
            </AchievementCarousel>
          ) : <AchievementList achievements={sportsAchievements} library={library} />}
        </section>
        <div className="interior-section"><AdmissionsCta /></div>
      </div>
    </main>
  );
}
