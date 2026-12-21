import type { IconName } from "@/components/ui/icon";
import type { ImageSlotId } from "@/data/media-slots";

interface CampusFeature { title: string; icon: IconName; description?: string }
interface CampusPhotoCard extends CampusFeature { slotId: ImageSlotId }

// Confirmed activity types only. Dated events and achievements come from the provider.
export const campusFacilities: readonly CampusPhotoCard[] = [
  { title: "Spacious & Digital Classrooms", icon: "monitor", slotId: "infrastructure.facility.classrooms", description: "Spacious classrooms and digital classrooms for everyday learning." },
  { title: "Science Laboratories", icon: "flask", slotId: "infrastructure.facility.science", description: "Science laboratories supporting classroom learning and practical work." },
  { title: "Computer Lab", icon: "monitor", slotId: "infrastructure.facility.computer", description: "A computer lab for students' learning." },
  { title: "Library", icon: "book", slotId: "infrastructure.facility.library", description: "A school library for reading and learning." },
  { title: "Dining Facilities", icon: "dining", slotId: "infrastructure.facility.dining", description: "Dining and mess facilities with nutritious food for residential students." },
  { title: "Swimming", icon: "swimming", slotId: "infrastructure.facility.swimming", description: "Swimming is part of the school's confirmed sports programme." },
  { title: "Playgrounds & Sports", icon: "ball", slotId: "infrastructure.facility.playfields", description: "Playfields and playground space for sports and games." },
  { title: "Residential Facilities", icon: "bed", slotId: "infrastructure.facility.residential", description: "Supervised hostel accommodation with study hours and student care." },
];
export const campusEssentials: readonly CampusFeature[] = [
  { title: "Green Campus", icon: "leaf" }, { title: "Digital Classrooms", icon: "monitor" },
  { title: "Science Laboratories", icon: "flask" }, { title: "Computer Lab", icon: "monitor" },
  { title: "Residential Facility", icon: "bed" }, { title: "GPS Transport", icon: "bus" }, { title: "CCTV & Security", icon: "shield" },
];
export const infrastructureHighlights: readonly CampusFeature[] = [
  { title: "Medical Support", icon: "medical", description: "Medical support for students." },
  { title: "CCTV & Security", icon: "shield", description: "Campus CCTV and security arrangements." },
  { title: "GPS Transport", icon: "bus", description: "School transport with GPS tracking." },
  { title: "Organic Farming", icon: "leaf", description: "Organic farming is part of campus life." },
  { title: "Own Dairy Farm", icon: "dairy", description: "Pure milk from the school's own dairy farm." },
  { title: "Student Care", icon: "users", description: "Residential discipline and care under the Principal's Office." },
];
export const sportsProgrammes: readonly CampusPhotoCard[] = [
  { title: "Swimming", icon: "swimming", slotId: "sports-clubs.swimming" },
  { title: "Archery", icon: "target", slotId: "sports-clubs.archery" },
  { title: "Wushu", icon: "wushu", slotId: "sports-clubs.wushu" },
  { title: "Cricket", icon: "cricket", slotId: "sports-clubs.cricket" },
  { title: "Ball Games", icon: "ball", slotId: "sports-clubs.ball-games" },
  { title: "Pickleball", icon: "pickleball", slotId: "sports-clubs.pickleball" },
  { title: "Chess", icon: "chess", slotId: "sports-clubs.chess" },
  { title: "Badminton", icon: "badminton", slotId: "sports-clubs.badminton" },
];
export const coCurricularActivities: readonly CampusFeature[] = [
  { title: "Music", icon: "music" }, { title: "Dance", icon: "dance" },
  { title: "Public Speaking", icon: "speaking" }, { title: "Yoga", icon: "yoga" },
  { title: "Meditation", icon: "leaf" }, { title: "Science Exhibitions", icon: "flask" },
];
export const residentialFeatures: readonly CampusFeature[] = [
  { title: "Supervised Accommodation", icon: "bed" }, { title: "Nutritious Food", icon: "dining" },
  { title: "Study Hours", icon: "book" }, { title: "Yoga & Meditation", icon: "leaf" },
  { title: "Discipline", icon: "shield" }, { title: "Student Care", icon: "users" },
];
export const studentLifeLinks: readonly { title: string; href: string; icon: IconName }[] = [
  { title: "Events & Celebrations", href: "/student-life#celebrations", icon: "calendar" },
  { title: "Scholastic Activities", href: "/student-life#scholastic", icon: "flask" },
  { title: "Field Trips", href: "/student-life#field-trips", icon: "bus" },
  { title: "Co-curricular Activities", href: "/student-life#activities", icon: "music" },
  { title: "Student Achievements", href: "/student-life#achievements", icon: "award" },
  { title: "Life Skills & Values", href: "/student-life#values", icon: "leaf" },
];
