import "./interior-pages.css";
import "./campus-pages.css";
import "./student-life-page.css";
import { coCurricularActivities, residentialFeatures, studentLifeLinks } from "@/config/campus-life";
import { school } from "@/config/site";
import { pages } from "@/lib/pages";
import type { PublicContent } from "@/types/content";
import { displayOrder, fieldText } from "@/lib/content";
import { AchievementList, EventList } from "@/components/content/public-collections";
import { AdmissionsCta } from "@/components/layout/admissions-cta";
import { PageHero } from "@/components/layout/page-hero";
import { SchoolImage } from "@/components/media/school-image";
import { FeatureCard } from "@/components/ui/feature-card";
import { Icon, type IconName } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";

const activityTiles = [
  ...coCurricularActivities
    .filter(({ title }) => title !== "Science Exhibitions")
    .map(({ title, icon }) => ({ title, icon: title === "Yoga" ? "lotus" as const : icon })),
  { title: "Workshops", icon: "document" },
] satisfies readonly { title: string; icon: IconName }[];

const studentValues = [
  "Traditional values & Indian cultural heritage",
  "Self-discipline & perseverance",
  "Personality development programmes",
  "Career counselling & workshops",
];

function ActivityTile({ title, icon }: { title: string; icon: IconName }) {
  return <li><span className="student-life-icon"><Icon name={icon} /></span><span>{title}</span></li>;
}

export function StudentLifePage({ content }: { content: PublicContent }) {
  const { media: library } = content;
  const studentLife = content.editorial?.["website/student-life"]?.[0];
  const residential = [...content.editorial?.["website/residential"] ?? []].sort(displayOrder);
  return (
    <main id="main-content" className="interior-page campus-page" tabIndex={-1}>
      <PageHero title={pages["student-life"].title} slotId={pages["student-life"].heroSlot} library={library} />
      <div className="container interior-content">
        <section className="campus-intro interior-section" aria-labelledby="student-intro-title">
          <div className="interior-copy">
            <SectionHeading id="student-intro-title">Beyond the Classroom</SectionHeading>
            <p>{fieldText(studentLife, "intro") || `Student life at ${school.name} brings together academics, sports, cultural activities and value-based education.`}</p>
            <p>From science exhibitions and celebrations to educational visits, students have opportunities to learn and develop beyond their regular lessons.</p>
          </div>
          <SchoolImage slotId="student-life.introduction" library={library} className="campus-intro-image" sizes="(min-width: 900px) 55vw, 92vw" />
        </section>
        <nav className="student-section-nav interior-section" aria-label="Explore student life">
          {studentLifeLinks.map((item) => <a key={item.href} href={item.href}><Icon name={item.icon} /><span>{item.title}</span></a>)}
        </nav>
        <div className="student-life-grid interior-section">
          <section id="celebrations" aria-labelledby="celebrations-title">
            <SectionHeading id="celebrations-title">Events & Celebrations</SectionHeading>
            <p>{fieldText(studentLife, "celebrations") || "Annual Day and Sports Day are part of the school's celebrations, bringing cultural activities and sports into campus life."}</p>
            <SchoolImage slotId="student-life.celebrations" library={library} sizes="(min-width: 1200px) 30vw, (min-width: 768px) 44vw, 92vw" />
          </section>
          <section id="scholastic" aria-labelledby="scholastic-title">
            <SectionHeading id="scholastic-title">Scholastic Activities</SectionHeading>
            <p>{fieldText(studentLife, "activities") || "Science exhibitions and Kaushal Mela extend learning beyond lessons, alongside the school's academic programme."}</p>
            <SchoolImage slotId="student-life.activities" library={library} sizes="(min-width: 1200px) 30vw, (min-width: 768px) 44vw, 92vw" />
          </section>
          <section id="field-trips" aria-labelledby="field-trips-title">
            <SectionHeading id="field-trips-title">Field Trips & Visits</SectionHeading>
            <p>{fieldText(studentLife, "trips") || "Educational field trips and industrial visits connect classroom learning with experiences beyond the school campus."}</p>
            <SchoolImage slotId="student-life.field-trips" library={library} sizes="(min-width: 1200px) 30vw, (min-width: 768px) 44vw, 92vw" />
          </section>
        </div>
        <div className="student-life-cards">
          <section className="student-life-card" id="activities" aria-labelledby="activities-title">
            <SectionHeading id="activities-title">Co-scholastic Activities</SectionHeading>
            <p>Beyond academics, co-scholastic activities encourage creativity, confidence, communication skills and personal well-being.</p>
            <ul className="student-life-tiles" role="list">
              {activityTiles.map(activity => <ActivityTile key={activity.title} {...activity} />)}
            </ul>
            <div className="student-life-note">
              <h3>Learning Beyond the Classroom</h3>
              <p>Encouraging creativity, self-expression and confidence through meaningful learning experiences.</p>
            </div>
          </section>
          <section className="student-life-card" id="values" aria-labelledby="student-values-title">
            <SectionHeading id="student-values-title">Value-Based Education</SectionHeading>
            <p>Traditional values, self-discipline and perseverance form the foundation of a meaningful educational journey.</p>
            <ul className="student-life-values" role="list">
              {studentValues.map(value => <li key={value}><Icon name="check" /><span>{value}</span></li>)}
            </ul>
            <div className="student-life-note">
              <h3>Building Character for Life</h3>
              <p>Encouraging students to become confident, responsible and compassionate individuals.</p>
            </div>
          </section>
          <section className="student-life-card" id="achievements" aria-labelledby="student-achievements-title">
            <SectionHeading id="student-achievements-title">Student Achievements</SectionHeading>
            <p>Celebrating student talent, dedication and excellence across academics and co-curricular activities.</p>
            {content.achievements.length ? (
              <div className="student-life-records"><AchievementList achievements={content.achievements} library={library} compact /></div>
            ) : (
              <div className="student-life-note student-life-note--recognition">
                <h3>Celebrating Our Students</h3>
                <p>School-approved student achievements, awards and success stories will be published here.</p>
              </div>
            )}
          </section>
        </div>
        <section id="event-updates" className="student-life-updates interior-section" aria-labelledby="event-updates-title">
          <SectionHeading id="event-updates-title">Event Updates</SectionHeading>
          {content.events.length ? <EventList events={content.events} library={library} /> : (
            <div className="student-life-updates-empty">
              <span className="student-life-icon"><Icon name="calendar" /></span>
              <div>
                <h3>School Updates</h3>
                <p>Upcoming school activities and event announcements will appear here once published.</p>
              </div>
            </div>
          )}
        </section>
        <section id="residential-life" className="interior-section" aria-labelledby="residential-life-title">
          <div className="residential-intro">
            <div className="interior-copy">
              <SectionHeading id="residential-life-title">Residential Life</SectionHeading>
              <p>Supervised accommodation, study hours, nutritious food and student care are part of residential life, with discipline and care under the Principal&apos;s Office.</p>
              <p>Yoga and meditation accompany the residential routine. Organic farming and pure milk from the school&apos;s own dairy farm are also part of campus life.</p>
              <a className="text-link" href="/admissions#residential-process">Explore Residential Admissions</a>
            </div>
            <SchoolImage slotId="student-life.residential" library={library} sizes="(min-width: 900px) 44vw, 92vw" />
          </div>
          <div className="residential-features">{residential.length
            ? residential.map(feature => <FeatureCard key={feature.id} icon="bed" title={fieldText(feature, "title")} description={fieldText(feature, "description")} />)
            : residentialFeatures.map((feature) => <FeatureCard key={feature.title} {...feature} />)}</div>
        </section>
        <div className="interior-section"><AdmissionsCta /></div>
      </div>
    </main>
  );
}
