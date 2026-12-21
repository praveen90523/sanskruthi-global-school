
import { SectionHeading } from "@/components/ui/section-heading";
import { SchoolLogo } from "@/components/media/school-logo";
import { Icon, type IconName } from "@/components/ui/icon";
import { schoolApi } from "@/lib/school-api";
import { EnquirySubmit, type AdmissionOptions } from "./enquiry-submit";
import { getPublicContent } from "@/lib/content";
import { schoolDisplay } from "@/lib/school-display";
import { ContactEnquiryForm } from "./contact-enquiry-form";
import "./admission-enquiry.css";

const admissionHighlights: readonly { icon: IconName; title: string }[] = [
  { icon: "book", title: "CBSE Curriculum" },
  { icon: "bed", title: "Day Boarding & Residential" },
  { icon: "users", title: "Individual Attention" },
];

export async function EnquiryUnavailable({
  context,
}: {
  context: "admissions" | "contact";
}) {
  const [ready, content, options] = await Promise.all([
    schoolApi<{ status: string }>("ready"), getPublicContent(),
    context === "admissions" ? schoolApi<AdmissionOptions>("public/admissions/options") : undefined,
  ]);
  const identity = schoolDisplay(content.editorial?.settings?.[0]);
  if (context === "admissions") {
    const year = options?.academicYear ?? identity.year;
    const available = Boolean(ready && options?.admissionsOpen && options.enabled);
    const unavailableMessage = options?.admissionsOpen === false || (!options && !identity.admissionsOpen)
      ? `Admissions for ${year} are closed. Please contact the admissions team for guidance.`
      : "Online admission enquiries are currently unavailable. Please call or email the admissions team using the contact details in this section.";

    return (
      <section id="enquiry" className="admission-enquiry" tabIndex={-1} aria-labelledby="enquiry-title">
        <div className="admission-enquiry-info">
          <div className="admission-enquiry-identity">
            <SchoolLogo sizes="48px" />
            <p className="admission-enquiry-year"><Icon name="graduation" /> Admissions {year}</p>
          </div>
          <h2 id="enquiry-title">Enquire About Admissions</h2>
          <p id="enquiry-status">Begin your child&apos;s educational journey at {identity.name}. Share your details and our admissions team will guide you through the next steps.</p>
          <ul className="admission-enquiry-highlights" role="list">
            {admissionHighlights.map(item => (
              <li key={item.icon}><span><Icon name={item.icon} /></span>{item.title}</li>
            ))}
          </ul>
          <address className="admission-enquiry-contact">
            <a href={identity.admissionPhone.href}><Icon name="phone" /><span>{identity.admissionPhone.display}</span></a>
            <a href={`mailto:${identity.admissionEmail}`}><Icon name="mail" /><span>{identity.admissionEmail}</span></a>
          </address>
        </div>
        <EnquirySubmit available={available} options={options} schoolName={identity.name}
          whatsappPhone={identity.principalPhone.href} unavailableMessage={unavailableMessage} />
      </section>
    );
  }

  const phone = identity.phones[0];
  const email = identity.email;
  const available = Boolean(ready) && identity.enquiriesOpen;

  return (
    <section
      id="enquiry"
      className="enquiry-section"
      tabIndex={-1}
      aria-labelledby="enquiry-title"
    >
      <div>
        <SectionHeading id="enquiry-title">Get in touch</SectionHeading>
        <p id="enquiry-status">Have a question about admissions, academics, campus facilities or school activities? Fill out the enquiry form below, and our school team will get back to you.</p>

        <div className="contact-actions">
          <a href={phone.href}>
            <Icon name="phone" />
            {phone.display}
          </a>

          <a href={`mailto:${email}`}>
            <Icon name="mail" />
            {email}
          </a>
        </div>
      </div>

      <ContactEnquiryForm available={available} schoolName={identity.name} />
    </section>
  );
}
