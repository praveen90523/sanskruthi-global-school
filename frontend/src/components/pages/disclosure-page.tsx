import type { PublicContent } from "@/types/content";
import { disclosureCategories, school } from "@/config/site";
import { DocumentList } from "@/components/content/document-list";
import { SectionHeading } from "@/components/ui/section-heading";
export const disclosureKeys=["affiliation","society-trust","noc","recognition","building-safety","fire-safety","water-sanitation","fee-structure","academic-calendar","smc","pta","results"] as const;
export function DisclosurePage({content}:{content:PublicContent}) {
  return <><SectionHeading>CBSE Mandatory Disclosure</SectionHeading><p className="section-introduction">School information and approved documents for public access. Files are shown only when supplied by the school.</p><dl className="disclosure-identity"><div><dt>School</dt><dd>{school.name}</dd></div><div><dt>CBSE affiliation</dt><dd>{school.affiliation}</dd></div><div><dt>School code</dt><dd>{school.code}</dd></div></dl><div className="disclosure-grid">{disclosureCategories.map((title,i)=><section className="resource-panel" key={title}><h2>{title}</h2><DocumentList items={content.documents.filter(d=>d.category==="disclosure"&&d.disclosureKey===disclosureKeys[i])}/></section>)}</div><p className="documents-note">The school will supply approved records, including the previous three years&apos; results. No result claims or placeholder documents are published.</p></>;
}
