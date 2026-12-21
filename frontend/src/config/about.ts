import type { ImageSlotId } from "@/data/media-slots";
import type { IconName } from "@/components/ui/icon";

interface LeadershipProfile {
  name: string;
  designation: string;
  organisation?: string;
  qualifications?: string;
  portraitSlot: ImageSlotId;
}

export const leadership: readonly LeadershipProfile[] = [
  {
    name: "Shri P. Suryanarayana Reddy",
    designation: "Founder Chairman",
    organisation: "Chaitanya Institutions / Annapurna Educational Society",
    portraitSlot: "about.leadership.founder",
  },
  {
    name: "Mrs. P. Udaya Nageshwari",
    designation: "Director",
    portraitSlot: "about.leadership.director",
  },
  {
    name: "Mr. K. Nishanth",
    designation: "CEO",
    qualifications: "M.Pharm, B.Ed.",
    portraitSlot: "about.leadership.ceo",
  },
  {
    name: "N. Sita Lakshmi",
    designation: "Principal",
    qualifications: "MA, M.Ed, MPhil(Edn).",
    portraitSlot: "about.leadership.principal",
  },
];

// Client-supplied wording; general page copy is not admin-editable.
export const schoolPurpose = {
  vision: "To develop scholarly students with great self-discipline, intense perseverance and zeal to excel which are required to meet the challenges of modern society.",
  mission: "To provide quality education with great emphasis on traditional values, in a caring atmosphere apt for young minds to be nurtured.",
} as const;

export const schoolValues: readonly { title: string; icon: IconName; detail?: string }[] = [
  { title: "Traditional Values", icon: "book" },
  { title: "Self-Discipline", icon: "shield" },
  { title: "Perseverance", icon: "compass" },
  { title: "Scholarly Excellence", icon: "graduation" },
  { title: "Indian Cultural Heritage", icon: "globe", detail: "Spread across the globe" },
];

export const reasonsToChoose: readonly { title: string; icon: IconName }[] = [
  { title: "CBSE Curriculum", icon: "book" },
  { title: "Day Boarding & Residential Learning", icon: "bed" },
  { title: "Individual Attention", icon: "users" },
  { title: "All Round Development", icon: "graduation" },
  { title: "Green Campus", icon: "leaf" },
];
