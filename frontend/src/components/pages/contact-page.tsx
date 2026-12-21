import type { ReactNode } from "react";
import { ContactEnquiryForm } from "@/components/layout/contact-enquiry-form";
import { PageHero } from "@/components/layout/page-hero";
import { ButtonLink } from "@/components/ui/button-link";
import { Icon, type IconName } from "@/components/ui/icon";
import { pages } from "@/lib/pages";
import { schoolDisplay } from "@/lib/school-display";
import type { PublicContent } from "@/types/content";
import "./contact-page.css";

type SchoolContact = ReturnType<typeof schoolDisplay>;

function ContactHero({ school, media }: { school: SchoolContact; media: PublicContent["media"] }) {
  return <PageHero title="Contact Us" slotId={pages.contact.heroSlot} library={media}
    description={`Get in touch with ${school.name} for admissions, academics or other enquiries.`} />;
}

function ContactInfoItem({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <div className="contact-info-item">
      <span className="contact-icon"><Icon name={icon} /></span>
      <div><h4>{title}</h4>{children}</div>
    </div>
  );
}

function DirectionsLink({ school, button = false }: { school: SchoolContact; button?: boolean }) {
  return (
    <a className={button ? "button button--outline" : undefined} href={school.googleMapsDirectionsUrl} target="_blank" rel="noopener noreferrer">
      {button && <Icon name="compass" />}<span>Get Directions<span className="sr-only"> (new tab)</span></span>
    </a>
  );
}

function ContactInformation({ school }: { school: SchoolContact }) {
  return (
    <section className="contact-info" aria-labelledby="contact-info-title">
      <h3 id="contact-info-title">Contact Information</h3>
      <p>Reach out to our school team through the contact details below.</p>
      <ContactInfoItem icon="location" title="Our Address">
        <address>{school.campusAddress}</address><DirectionsLink school={school} />
      </ContactInfoItem>
      <ContactInfoItem icon="phone" title="School Office">
        <ul>{school.phones.filter((phone, index, phones) => phone.href !== school.principalPhone.href && phones.findIndex(item => item.href === phone.href) === index)
          .map(phone => <li key={phone.href}><a href={phone.href}>{phone.display}</a></li>)}</ul>
      </ContactInfoItem>
      <ContactInfoItem icon="graduation" title="Admissions">
        <a href={school.principalPhone.href}>{school.principalPhone.display}</a>
      </ContactInfoItem>
      <ContactInfoItem icon="mail" title="Email Us">
        <a href={`mailto:${school.email}`}>{school.email}</a>
      </ContactInfoItem>
    </section>
  );
}

function SchoolLocationMap({ school }: { school: SchoolContact }) {
  return (
    <section className="contact-map-panel" aria-labelledby="contact-map-title">
      <div className="contact-map-heading">
        <h3 id="contact-map-title">Campus Location</h3>
        <a className="contact-map-link" href={school.googleMapsUrl} target="_blank" rel="noopener noreferrer">
          <Icon name="external" /><span>Open Google Maps<span className="sr-only"> (new tab)</span></span>
        </a>
      </div>
      <div className="contact-map">
        {school.googleMapsEmbedUrl ? (
          <iframe src={school.googleMapsEmbedUrl} title={`${school.name} campus location`} loading="lazy"
            allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <div className="contact-map-fallback"><Icon name="location" /><p>The embedded map is currently unavailable.</p></div>
        )}
      </div>
      <DirectionsLink school={school} button />
    </section>
  );
}

function CampusVisitPanel({ school }: { school: SchoolContact }) {
  const office = school.phones[0];
  return (
    <section className="contact-campus-visit" aria-labelledby="contact-campus-visit-title">
      <span className="contact-icon"><Icon name="building" /></span>
      <h3 id="contact-campus-visit-title">Plan a Campus Visit</h3>
      <p>Explore our learning spaces and residential facilities. Contact the school to arrange your visit.</p>
      <address>
        <div><Icon name="location" /><span>{school.campusAddress}</span></div>
      </address>
      <div className="contact-campus-actions">
        <ButtonLink native href="/contact?subject=campus-visit#enquiry">Enquire About a Campus Visit</ButtonLink>
        <ButtonLink native href={office.href} variant="outline"><Icon name="phone" />Call School</ButtonLink>
      </div>
    </section>
  );
}

export function ContactPage({ content, ready, campusVisit }: { content: PublicContent; ready: boolean; campusVisit: boolean }) {
  const school = schoolDisplay(content.editorial?.settings?.[0]);
  return (
    <main id="main-content" className="school-contact-page" tabIndex={-1}>
      <ContactHero school={school} media={content.media} />
      <div className="container contact-content">
        <section aria-labelledby="contact-intro-title">
          <header className="sr-only">
            <p className="contact-kicker">Get in touch</p>
            <h2 id="contact-intro-title">Let&apos;s Start a <span>Conversation</span></h2>
            <p>Whether you have questions about admissions, academics or school life, our team is here to help.</p>
          </header>
          <div className="contact-split">
            <ContactInformation school={school} />
            <div id="enquiry" className="contact-form-panel" tabIndex={-1}>
              <ContactEnquiryForm available={ready && school.enquiriesOpen} schoolName={school.name}
                initialSubject={campusVisit ? "Campus Visit Enquiry" : ""} />
            </div>
          </div>
        </section>
        <section aria-labelledby="contact-location-title">
          <header className="sr-only">
            <h2 id="contact-location-title">Find Us &amp; Visit Our Campus</h2>
            <p>Get directions to our campus in Bonangi, Visakhapatnam, or contact the school to plan a visit.</p>
          </header>
          <div className="contact-location-split"><SchoolLocationMap school={school} /><CampusVisitPanel school={school} /></div>
        </section>
      </div>
    </main>
  );
}
