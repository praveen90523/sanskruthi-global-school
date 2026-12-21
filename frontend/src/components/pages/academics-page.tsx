import "./interior-pages.css";
import { academicHighlights, academicStages, commonSubjects, seniorStreams } from "@/config/academics";
import { school } from "@/config/site";
import { pages } from "@/lib/pages";
import type { PublicContent } from "@/types/content";
import { fieldText } from "@/lib/content";
import { AdmissionsCta } from "@/components/layout/admissions-cta";
import { PageHero } from "@/components/layout/page-hero";
import { SchoolImage } from "@/components/media/school-image";
import { ButtonLink } from "@/components/ui/button-link";
import { FeatureCard } from "@/components/ui/feature-card";
import { Icon, type IconName } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/section-heading";

const frameworkFacts: readonly { icon: IconName; title: string; detail: string }[] = [
  { icon: "book", title: "CBSE / NCERT Curriculum", detail: "A continuous learning journey" },
  { icon: "layers", title: "Nursery to Class XII", detail: "Five academic stages" },
  { icon: "users", title: "Individual Attention", detail: "A caring learning atmosphere" },
  { icon: "monitor", title: "Digital Classrooms", detail: "Part of our learning facilities" },
];

export function AcademicsPage({ content }: { content: PublicContent }) {
  const { media: library } = content;
  const programmes = content.editorial?.["website/academics"] ?? [];
  return (
    <main id="main-content" className="interior-page interior-page--academics" tabIndex={-1}>
      <PageHero title={pages.academics.title} slotId={pages.academics.heroSlot} library={library} />

      <div className="container interior-content">
        <section className="framework-grid interior-section" aria-labelledby="framework-title">
          <div className="interior-copy">
            <SectionHeading id="framework-title">A Strong Academic Framework</SectionHeading>
            <p>
              {school.name} follows the CBSE / NCERT pattern from Nursery to Class XII,
              with individual attention and all round development at the heart of school life.
            </p>
            <p>
              Our curriculum is designed to support board and competitive examinations,
              with foundation guidance for IIT-JEE and NEET alongside traditional values.
            </p>
            <ButtonLink href="/academics#curriculum" variant="outline" native>Explore Academic Stages</ButtonLink>
          </div>
          <SchoolImage
            slotId="academics.framework"
            library={library}
            className="framework-image"
            sizes="(min-width: 1200px) 30vw, (min-width: 900px) 44vw, 92vw"
          />
          <ul className="framework-facts">
            {frameworkFacts.map((fact) => (
              <li key={fact.title}>
                <Icon name={fact.icon} />
                <div><h3>{fact.title}</h3><p>{fact.detail}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section id="curriculum" className="interior-section" aria-labelledby="academic-stages-title">
          <div className="section-topline">
            <SectionHeading id="academic-stages-title">Our Academic Programmes</SectionHeading>
            <ButtonLink href="/academics#streams" variant="outline" native>View Senior Secondary Streams</ButtonLink>
          </div>
          <div className="academic-stage-grid">
            {academicStages.slice(0,4).map((cover,index) => (
              <article className="academic-stage" key={cover.id}>
                <SchoolImage slotId={cover.mediaSlot} library={library} sizes="(min-width: 1000px) 23vw, (min-width: 600px) 44vw, 92vw" />
                {academicStages.slice(index, index === 3 ? 5 : index+1).map(stage => {
              const programme = programmes.find(item => fieldText(item, "category").toLowerCase() === stage.title.toLowerCase() && !fieldText(item, "stream"));
              return (
                <div className="academic-stage-copy" key={stage.id} id={stage.id}>
                  <div className="academic-stage-heading"><Icon name={stage.icon} /><h3>{fieldText(programme, "title") || stage.title}</h3></div>
                  <p className="academic-stage-grades">{stage.grades}</p>
                  <p>{fieldText(programme, "description") || stage.description}</p>
                </div>
                ); })}
              </article>
            ))}
          </div>
        </section>

        <section className="academic-pathways interior-section" aria-label="Senior secondary subjects and foundation guidance">
          <div id="streams">
            <SectionHeading id="streams-title">Senior Secondary Streams</SectionHeading>
            <p className="section-introduction">Subject combinations for Classes XI and XII.</p>
            <div className="streams-grid" aria-labelledby="streams-title">
              {seniorStreams.map((stream) => {
                const programme = programmes.find(item => fieldText(item, "stream") === stream.name);
                return (
                <article className="stream-card" key={stream.name}>
                  <Icon name={stream.icon} />
                  <h3>{stream.name}</h3>
                  <p>{fieldText(programme, "subjects") || stream.subjects.join(", ")}</p>
                </article>
              ); })}
            </div>
            <div className="common-subjects">
              <h3>Common subjects</h3>
              <ul>{commonSubjects.map((subject) => <li key={subject}>{subject}</li>)}</ul>
            </div>
          </div>

          <div className="guidance-column">
            <section className="foundation-panel" aria-labelledby="foundation-title">
              <SectionHeading id="foundation-title">IIT-JEE & NEET Foundation Guidance</SectionHeading>
              <p>
                Independent foundation guidance supports students preparing for board
                and competitive examinations alongside their school curriculum.
              </p>
              <ul className="tick-list">
                <li><Icon name="check" /><span>Foundation guidance for IIT-JEE and NEET</span></li>
                <li><Icon name="check" /><span>Regular career counselling</span></li>
                <li><Icon name="check" /><span>Workshops and personality development programmes</span></li>
                <li><Icon name="check" /><span>Lectures by eminent personalities</span></li>
              </ul>
            </section>
            <section className="registration-panel" aria-labelledby="registration-title">
              <Icon name="graduation" />
              <h3 id="registration-title">Register Your Preferred Stream</h3>
              <p>Choose your desired stream and register your name with the school Principal in person. For registration details, contact the Principal.</p>
              <a className="registration-phone" href={school.principalPhone.href}>
                <Icon name="phone" />{school.principalPhone.display}
              </a>
              <ButtonLink href="/contact#enquiry" variant="outline">Contact the School</ButtonLink>
            </section>
          </div>
        </section>

        <section className="academic-highlights interior-section" aria-labelledby="highlights-title">
          <div>
            <SectionHeading id="highlights-title">Academic Highlights</SectionHeading>
            <div className="feature-grid feature-grid--highlights">
              {academicHighlights.map((highlight) => <FeatureCard key={highlight.title} {...highlight} />)}
            </div>
          </div>
          <SchoolImage
            slotId="academics.highlights"
            library={library}
            className="academic-highlights-image"
            sizes="(min-width: 900px) 32vw, 92vw"
          />
        </section>

        <div className="interior-section"><AdmissionsCta /></div>
      </div>
    </main>
  );
}
