import { campusMaps, school } from "@/config/site";
import type { PublishedRecord } from "@/types/content";

function googleMapsEmbedUrl(value: string) {
  const url = URL.parse(value);
  if (
    url?.origin === "https://www.google.com" &&
    url.pathname === "/maps/embed" &&
    !url.username && !url.password &&
    url.searchParams.get("pb")?.startsWith("!1m")
  ) {
    return url.href;
  }
}

export function schoolDisplay(settings?: PublishedRecord) {
  const text = (key: string) => typeof settings?.fields[key] === "string" ? String(settings.fields[key]) : "";
  const configured = text("phones").split(/[,;\n]+/).map(phone => phone.trim()).filter(phone => /^\+?[\d ()-]+$/.test(phone) && phone.replace(/\D/g, "").length >= 7);
  const phones = configured.length ? configured.map(display => ({ display, href: "tel:" + display.replace(/[^+\d]/g, "") })) : school.phones;
  const principal = text("principalWhatsApp").replace(/[^+\d]/g, "");
  const principalPhone = /^\+?[\d]{7,15}$/.test(principal) ? { display: text("principalWhatsApp"), href: "tel:" + principal } : school.principalPhone;
  const admissionNumber = text("admissionPhone").replace(/[^+\d]/g, "");
  const admissionPhone = /^\+?[\d]{7,15}$/.test(admissionNumber) ? { display: text("admissionPhone"), href: "tel:" + admissionNumber } : principalPhone;
  const name = text("name") || school.name;
  const address = text("address") || school.address;
  const mapsLink = URL.parse(text("maps"));
  const isMapsLink = mapsLink && !mapsLink.username && !mapsLink.password && (
    mapsLink.origin === "https://maps.app.goo.gl" ||
    (mapsLink.origin === "https://www.google.com" && /^\/maps(?:\/|$)/.test(mapsLink.pathname))
  );
  const socialUrl = (key: string, domains: string[]) => {
    const url = URL.parse(text(key));
    return url?.protocol === "https:" && !url.username && !url.password && !url.port &&
      domains.some(domain => url.hostname === domain || url.hostname.endsWith("." + domain)) ? url.href : undefined;
  };
  return {
    name, address, phones, principalPhone, admissionPhone,
    admissionEmail: text("admissionEmail") || text("email") || school.email,
    email: text("email") || school.email,
    year: text("year") || school.admissionsYear,
    affiliation: text("affiliation") || school.affiliation,
    code: text("code") || school.code,
    admissionsOpen: settings?.fields.admissionsOpen !== false,
    enquiriesOpen: settings?.fields.enquiriesOpen !== false,
    footerDescription: text("footerDescription"),
    socialLinks: {
      facebook: socialUrl("facebook", ["facebook.com"]),
      instagram: socialUrl("instagram", ["instagram.com"]),
      youtube: socialUrl("youtube", ["youtube.com", "youtu.be"]),
    },
    campusAddress: /\bIndia\.?$/i.test(address.trim()) ? address : `${address}, ${school.country}`,
    googleMapsEmbedUrl: googleMapsEmbedUrl(text("googleMapsEmbedUrl").trim() || school.googleMapsEmbedUrl),
    googleMapsUrl: isMapsLink ? mapsLink.href : campusMaps.placeUrl,
    googleMapsDirectionsUrl: campusMaps.directionsUrl,
  };
}
