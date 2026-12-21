import { school } from "@/config/site";
import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import { getPublicContent } from "@/lib/content";
import { schoolDisplay } from "@/lib/school-display";

export function AdmissionProcessLink() {
  return <a className="admission-process-link" href="/admissions#admission-process">Admission process: Enquire &rarr; Apply &rarr; Interact &rarr; Enrol</a>;
}

export async function AdmissionsCta({ showProcess = false }: { showProcess?: boolean }) {
  const { editorial } = await getPublicContent();
  const { admissionsOpen, year } = schoolDisplay(editorial?.settings?.[0]);
  return (
    <section className="admissions-cta" aria-labelledby="admissions-cta-title">
      <Icon name="graduation" className="cta-icon" />
      <div><h2 id="admissions-cta-title">{admissionsOpen ? `Admissions open for ${year}` : "Admission enquiries"}</h2><p>{admissionsOpen ? <>A CBSE learning journey rooted in traditional values.<br className="desktop-break" /> Day scholar and residential admissions for all classes.</> : "Contact the school office for information about the next admission period."}</p>
        {showProcess && <AdmissionProcessLink />}
      </div>
      <ButtonLink href={admissionsOpen ? school.enquiryHref : "/contact#enquiry"} variant="gold">{admissionsOpen ? "Apply for Admission" : "Contact the School"}</ButtonLink>
    </section>
  );
}
