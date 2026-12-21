import Link from "next/link";
import { school } from "@/config/site";

import { SchoolLogo } from "@/components/media/school-logo";

export function Brand({ name = school.name, className = "", header = false, onNavigate }: {
  name?: string;
  className?: string;
  header?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link href="/" className={`brand ${header ? "header-brand" : ""} ${className}`} aria-label={`${name} — Home`} onClick={onNavigate}>
      <SchoolLogo sizes={header ? "(min-width: 1440px) 76px, (min-width: 1200px) 65px, (min-width: 768px) 57px, 48px" : "50px"} />
      <span className="brand-copy"><span className="brand-name">{name}</span><span className="brand-caption">Affiliated to CBSE, New Delhi</span><em>Education for Life</em></span>
    </Link>
  );
}
