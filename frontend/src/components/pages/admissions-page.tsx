import "./interior-pages.css";
import {
  admissionEligibility, admissionsFaqs, requiredDocuments,
} from "@/config/admissions";
import { school } from "@/config/site";
import { pages } from "@/lib/pages";
import type { PublicContent } from "@/types/content";
import { schoolDisplay } from "@/lib/school-display";
import { EnquiryUnavailable } from "@/components/layout/enquiry-unavailable";
import { PageHero } from "@/components/layout/page-hero";
import { SchoolImage } from "@/components/media/school-image";
import { ButtonLink } from "@/components/ui/button-link";
import { Faq } from "@/components/ui/faq";
import { FeatureCard } from "@/components/ui/feature-card";
import { Icon } from "@/components/ui/icon";
import { AdmissionProcess } from "./admission-process";
import { SectionHeading } from "@/components/ui/section-heading";

export function AdmissionsPage({ content }: { content: PublicContent }) {
  const { media: library } = content;
  const identity = schoolDisplay(content.editorial?.settings?.[0]);
  const faqs = admissionsFaqs(identity.year, identity.admissionsOpen);
  return (
    <main id="main-content" className="interior-page interior-page--admissions" tabIndex={-1}>
      <PageHero title={pages.admissions.title} slotId={pages.admissions.heroSlot} library={library} />

      <div className="container interior-content">
        <section className="admissions-intro interior-section" aria-labelledby="admissions-intro-title">
          <div className="interior-copy">
            <span className="eyebrow">{identity.admissionsOpen ? `Admissions open · ${identity.year}` : "Admissions information"}</span>
            <SectionHeading id="admissions-intro-title">Join the {identity.name} Learning Journey</SectionHeading>
            <p>{identity.admissionsOpen ? "Admissions are open for all classes, from Nursery to Class XII, for day scholars and residential students." : "Please contact the school for information about the next admission period for day scholars and residential students."}</p>
            <p>A CBSE education with individual attention, traditional values and all round development.</p>
            <div className="interior-actions">
              <ButtonLink href={school.enquiryHref} native>{identity.admissionsOpen ? "Apply for Admission" : "Contact Admissions"}</ButtonLink>
              <ButtonLink href="/admissions#admission-process" variant="outline" native>View Admission Procedures</ButtonLink>
            </div>
          </div>
          <div className="admission-facts">
            <FeatureCard icon="graduation" title="CBSE Affiliated" description={`Affiliation ${identity.affiliation}`} />
            <FeatureCard icon="users" title="Nursery to Class XII" description="All five senior secondary streams" />
            <FeatureCard icon="bed" title="Day Boarding & Residential" description="Separate admission procedures" />
            <FeatureCard icon="leaf" title="All Round Development" description="Learning rooted in values" />
          </div>
        </section>

        <section className="admissions-overview interior-section" aria-label="Admission process and eligibility">
          <div>
            <SectionHeading>Admission Process</SectionHeading>
            <ol className="admission-steps">
              {(["Enquire", "Apply", "Interact", "Enrol"] as const).map((step, i) =>
                <li key={step}><Icon name={(["speaking", "document", "users", "check"] as const)[i]} />{step}</li>)}
            </ol>
            <div className="process-links">
              <a href="/admissions#day-scholar-process">
                <Icon name="users" /><div><h3>Day Scholars</h3><p>View the five-step admission procedure</p></div><Icon name="chevron" />
              </a>
              <a href="/admissions#residential-process">
                <Icon name="bed" /><div><h3>Residential Students</h3><p>View the seven-step admission procedure</p></div><Icon name="chevron" />
              </a>
            </div>
            <p className="admission-equity">Equitable admission practices, without discrimination or donation-based privileges.</p>
          </div>
          <div>
            <SectionHeading id="eligibility-title">Eligibility</SectionHeading>
            <ul className="eligibility-list" aria-labelledby="eligibility-title">
              {admissionEligibility.map((item) => (
                <li key={item.title}><Icon name="check" /><div><h3>{item.title}</h3><p>{item.detail}</p></div></li>
              ))}
            </ul>
            <p className="eligibility-note">Contact the school for class-specific age and eligibility guidance.</p>
          </div>
        </section>

        <AdmissionProcess />

        <section className="admission-documents interior-section" aria-labelledby="documents-title">
          <div>
            <SectionHeading id="documents-title">Documents Required</SectionHeading>
            <ul className="documents-list">
              {requiredDocuments.map((document) => <li key={document}><Icon name="document" /><span>{document}</span></li>)}
            </ul>
            <p className="documents-note">The school office will explain document submission during admission formalities. Do not send Aadhaar copies or other documents with an enquiry.</p>
          </div>
          <div className="admission-invitation">
            <SchoolImage slotId="admissions.invitation" library={library} sizes="(min-width: 900px) 46vw, 92vw" />
            <div className="invitation-copy">
              <Icon name="graduation" />
              <h3>Ready to Begin?</h3>
              <p>A learning journey with traditional values and individual attention.</p>
              <ButtonLink href={school.enquiryHref} variant="gold" native>Enquire About Admission</ButtonLink>
            </div>
          </div>
        </section>

        <section className="interior-section" aria-labelledby="services-title">
          <SectionHeading id="services-title">Additional Services</SectionHeading>
          <div className="feature-grid feature-grid--four">
            <FeatureCard icon="bed" title="Residential Hostel" description="Supervised accommodation and student care" />
            <FeatureCard icon="bus" title="School Transport" description="Transport with GPS tracking" />
            <FeatureCard icon="calendar" title="Academic Resources" description="School calendars and circulars" />
            <FeatureCard icon="phone" title="Admission Support" description="Guidance from the school admission team" />
          </div>
        </section>

        <section className="interior-section admissions-faq" aria-labelledby="admissions-faq-title">
          <SectionHeading id="admissions-faq-title">Frequently Asked Questions</SectionHeading>
          <Faq items={faqs} />
        </section>

        <EnquiryUnavailable context="admissions" />
      </div>
    </main>
  );
}
