const campusEmbedUrl = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3802.447278746305!2d83.11275571490758!3d17.628962487934317!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a396dce57898c31:0x7337c958160e7bef!2sSanskruthi+Global+School!5e0!3m2!1sen!2sin!4v1570792309966!5m2!1sen!2sin";

// Listing and embed published together on the school's Reach Us page.
export const campusMaps = {
  embedUrl: campusEmbedUrl,
  placeUrl: "https://www.google.com/maps?cid=8302325818245151727",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent("Sanskruthi Global School, P.S. Bonangi, Parawada Mandal, Visakhapatnam, Andhra Pradesh 531021, India"),
} as const;

// Links published on the school's Reach Us page.
export const schoolSocialLinks = [
  { label: "Facebook", href: "https://www.facebook.com/Sanskruthi-Global-school-103291461177442/" },
  { label: "Instagram", href: "https://www.instagram.com/sanskruthiglobal_school/" },
  { label: "YouTube", href: "https://www.youtube.com/channel/UC27fkRW96eU5mPVVcKEj4bw" },
] as const;

export const school = {
  name: "Sanskruti Global School",
  shortName: "SGS",
  established: "2009–10",
  affiliation: "130302",
  code: "57107",
  admissionsYear: "2027–28",
  address: "P.S. Bonangi, Parawada Mandal, Visakhapatnam, Andhra Pradesh – 531021",
  locality: "Visakhapatnam",
  country: "India",
  googleMapsEmbedUrl: process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL ?? campusEmbedUrl,
  email: "sgscbse@gmail.com",
  phones: [
    { display: "+91 91330 96954", href: "tel:+919133096954" },
    { display: "+91 99638 08636", href: "tel:+919963808636" },
    { display: "+91 98499 82067", href: "tel:+919849982067" },
  ],
  principalPhone: { display: "+91 93474 92464", href: "tel:+919347492464" },
  enquiryHref: "/admissions#enquiry",
} as const;

export const academicProgrammes = [
  { id: "early-years", title: "Pre-primary", grades: "Nursery & early years", mediaSlot: "home.programme.pre-primary" },
  { id: "primary", title: "Primary", grades: "Classes I–V", mediaSlot: "home.programme.primary" },
  { id: "middle", title: "Middle School", grades: "Classes VI–VIII", mediaSlot: "home.programme.middle" },
  { id: "secondary", title: "Secondary", grades: "Classes IX–X", mediaSlot: "home.programme.secondary" },
  { id: "senior-secondary", title: "Senior Secondary", grades: "Classes XI–XII", mediaSlot: "home.programme.senior-secondary" },
] as const;

export const disclosureCategories = [
  "CBSE affiliation", "Society / trust", "No Objection Certificate (NOC)",
  "Recognition certificate", "Building safety", "Fire safety",
  "Water, health & sanitation", "Fee structure", "Academic calendar",
  "School Management Committee", "Parent Teacher Association", "Last three years’ results",
] as const;
