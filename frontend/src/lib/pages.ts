import type { Metadata } from "next";
import type { ImageSlotId } from "@/data/media-slots";
import { seoMetadata } from "./seo";

interface PageDefinition {
  title: string;
  description: string;
  seoTitle: string;
  heroSlot: ImageSlotId;
}

export const pages = {
  about: { title: "About Us", seoTitle: "About Our CBSE School", description: "Meet the school leadership and learn about the history, mission and values of Sanskruti Global School in Parawada.", heroSlot: "about.hero" },
  academics: { title: "Academics", seoTitle: "CBSE Academics, Nursery to Class XII", description: "Explore CBSE and NCERT academics, five senior secondary streams, and IIT-JEE and NEET foundation guidance.", heroSlot: "academics.hero" },
  admissions: { title: "Admissions", seoTitle: "CBSE School Admissions", description: "Find day scholar and residential admission procedures, eligibility and required documents from Nursery to Class XII.", heroSlot: "admissions.hero" },
  infrastructure: { title: "Infrastructure", seoTitle: "School Infrastructure & Campus", description: "Explore classrooms, laboratories, playfields, transport and residential facilities at the school campus in P.S. Bonangi.", heroSlot: "infrastructure.hero" },
  "sports-clubs": { title: "Sports & Clubs", seoTitle: "School Sports, Clubs & Activities", description: "Explore school sports, clubs and cultural activities at Sanskruti Global School in Visakhapatnam.", heroSlot: "sports-clubs.hero" },
  "student-life": { title: "Student Life", seoTitle: "Student Life & Residential School", description: "Learn about residential life, celebrations, school visits and student achievements at Sanskruti Global School.", heroSlot: "student-life.hero" },
  "news-events": { title: "News & Events", seoTitle: "School News, Events & Achievements", description: "Read published school news, events, circulars and student achievements from Sanskruti Global School.", heroSlot: "news-events.hero" },
  gallery: { title: "Gallery", seoTitle: "School Photo & Video Gallery", description: "Explore approved campus and school activity photographs and videos from Sanskruti Global School as they become available.", heroSlot: "gallery.hero" },
  "parent-resources": { title: "Parent Resources", seoTitle: "Parent Resources & School Circulars", description: "Find school calendars, circulars and approved downloads for families of Sanskruti Global School.", heroSlot: "parent-resources.hero" },
  contact: { title: "Contact", seoTitle: "Contact Our Visakhapatnam School", description: "Find the school address in P.S. Bonangi, Parawada Mandal, phone numbers, email and directions.", heroSlot: "contact.hero" },
  "cbse-disclosure": { title: "CBSE Disclosure", seoTitle: "Mandatory Public Disclosure", description: "View CBSE affiliation and mandatory public disclosure documents for Sanskruti Global School as they become available.", heroSlot: "cbse-disclosure.hero" },
} as const satisfies Record<string, PageDefinition>;

export type PageId = keyof typeof pages;

export function pageMetadata(id: PageId): Metadata {
  const { seoTitle, description } = pages[id];
  return seoMetadata({ path: "/" + id, title: seoTitle, description });
}
