import { showDisclosure } from "@/config/navigation";
import Link from "next/link";
import { academicProgrammes, campusMaps, schoolSocialLinks } from "@/config/site";
import { Brand } from "./brand";
import { schoolDisplay } from "@/lib/school-display";
import { Icon } from "@/components/ui/icon";
import "./site-footer.css";

const quickLinks = [
  { href: "/", label: "Home" }, { href: "/about", label: "About Us" },
  { href: "/admissions", label: "Admissions" }, { href: "/infrastructure", label: "Our Campus" },
  { href: "/contact", label: "Contact" },
];
const resources = [
  { href: "/news-events", label: "News & Events" }, { href: "/gallery", label: "Gallery" },
  { href: "/parent-resources", label: "Parent Resources" }, ...(showDisclosure ? [{ href: "/cbse-disclosure", label: "CBSE Disclosure" }] : []),
];

const socialPlatforms = [
  { name: "Instagram", key: "instagram", action: "Follow", path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z" },
  { name: "Facebook", key: "facebook", action: "Follow", path: "M14 22v-9h3l.45-3.5H14V7.25c0-1 .28-1.75 1.75-1.75h1.85V2.37A25 25 0 0 0 14.9 2C12.23 2 10.4 3.63 10.4 6.63V9.5h-3V13h3v9H14Z" },
  { name: "YouTube", key: "youtube", action: "Watch", path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.54 3.6 12 3.6 12 3.6s-7.54 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.86.5 9.4.5 9.4.5s7.54 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.24 3.6-6.24 3.6Z" },
] as const;

function SocialMediaLinks({ schoolName, configured }: { schoolName: string; configured: ReturnType<typeof schoolDisplay>["socialLinks"] }) {
  const links = socialPlatforms.map(platform => ({
    ...platform,
    href: configured[platform.key] || schoolSocialLinks.find(link => link.label === platform.name)?.href,
  })).filter(platform => platform.href);

  if (!links.length) return null;

  return (
    <div className="footer-social">
      <h2>Follow Us</h2>
      <ul className="footer-social-links" role="list">
        {links.map(({ name, key, action, path, href }) => {
          if (!href) return null;
          const icon = <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d={path} /></svg>;
          return (
            <li key={key}>
              <a className="footer-social-button" data-platform={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${action} ${schoolName} on ${name}`}>
                {icon}
              </a>

            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function SiteFooter({ identity = schoolDisplay() }: { identity?: ReturnType<typeof schoolDisplay> }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Brand name={identity.name} />
          <p>{identity.footerDescription || <>Scholarly learning.<br />Traditional values.<br />All-round development.</>}</p>
          <SocialMediaLinks schoolName={identity.name} configured={identity.socialLinks} />
        </div>
        <nav aria-label="Footer quick links"><h2>Quick Links</h2><ul>{quickLinks.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul></nav>
        <nav aria-label="Academic programmes"><h2>Academics</h2><ul>{academicProgrammes.map((programme) => <li key={programme.id}><Link href={`/academics#${programme.id}`}>{programme.title}</Link></li>)}</ul></nav>
        <nav aria-label="Footer resources"><h2>Resources</h2><ul>{resources.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul></nav>
        <div className="footer-contact">
          <h2>Contact Us</h2>
          <address>
            <div className="footer-contact-item">
              <Icon name="location" />
              <div>
                <p><a href={campusMaps.placeUrl} target="_blank" rel="noopener noreferrer">{identity.address}<span className="sr-only"> (Google Maps, new tab)</span></a></p>

              </div>
            </div>
            <div className="footer-contact-item"><Icon name="phone" /><ul>{identity.phones.map((phone) => <li key={phone.href}><a href={phone.href}>{phone.display}</a></li>)}</ul></div>
            <div className="footer-contact-item"><Icon name="mail" /><a href={`mailto:${identity.email}`}>{identity.email}</a></div>
          </address>
        </div>
      </div>
      <div className="footer-bottom"><div className="container footer-bottom-inner"><p>© {new Date().getFullYear()} {identity.name}. All rights reserved.</p><span>Nursery to Class XII · Day boarding & residential</span></div></div>
    </footer>
  );
}
