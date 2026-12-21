import { academicProgrammes } from "./site";
import type { ImageSlotId } from "@/data/media-slots";
import type { IconName } from "@/components/ui/icon";

type ProgrammeId = (typeof academicProgrammes)[number]["id"];

const stageDetails: Record<ProgrammeId, { mediaSlot: ImageSlotId; icon: IconName; description: string }> = {
  "early-years": { mediaSlot: "academics.programme.pre-primary", icon: "users", description: "The early years of our Nursery to Class XII learning journey." },
  primary: { mediaSlot: "academics.programme.primary", icon: "book", description: "CBSE / NCERT learning through the primary classes." },
  middle: { mediaSlot: "academics.programme.middle", icon: "flask", description: "Continuing the CBSE / NCERT pattern in the middle years." },
  secondary: { mediaSlot: "academics.programme.secondary", icon: "layers", description: "Secondary education through Classes IX and X." },
  "senior-secondary": { mediaSlot: "academics.programme.senior-secondary", icon: "graduation", description: "Five subject streams for Classes XI and XII." },
};

export const academicStages = academicProgrammes.map((programme) => ({
  ...programme,
  ...stageDetails[programme.id],
}));

export const seniorStreams: readonly { name: string; subjects: readonly string[]; icon: IconName }[] = [
  { name: "MPC", subjects: ["Maths", "Physics", "Chemistry"], icon: "flask" },
  { name: "BiPC", subjects: ["Biology", "Physics", "Chemistry"], icon: "leaf" },
  { name: "MEC", subjects: ["Maths", "Accountancy", "Economics"], icon: "chart" },
  { name: "Commerce", subjects: ["Business Studies", "Accountancy", "Economics"], icon: "book" },
  { name: "Humanities", subjects: ["History", "Political Science", "Economics / Geography"], icon: "globe" },
];

export const commonSubjects = ["English", "Physical Education", "Artificial Intelligence"] as const;

export const academicHighlights: readonly { title: string; icon: IconName }[] = [
  { title: "Individual Attention", icon: "users" },
  { title: "Digital Classrooms", icon: "monitor" },
  { title: "Science Laboratories", icon: "flask" },
  { title: "Computer Lab", icon: "monitor" },
  { title: "Career Counselling", icon: "compass" },
  { title: "Workshops", icon: "book" },
];
