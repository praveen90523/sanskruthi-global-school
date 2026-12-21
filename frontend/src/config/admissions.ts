import type { IconName } from "@/components/ui/icon";
import { school } from "./site";

export interface AdmissionStep {
  icon: IconName;
  title: string;
  description: string;
}

export const dayScholarSteps: readonly AdmissionStep[] = [
  { title: "Initial Inquiry", icon: "users", description: "Parents and guardians are welcomed at the front office and introduced to the school’s facilities and strategies." },
  { title: "School Overview", icon: "building", description: "The team explains school policies, facilities and curriculum, and addresses parents’ questions and concerns." },
  { title: "Written Admission Test", icon: "document", description: "For classes beyond pre-school: a fair and unbiased test in English, second language and Mathematics, corrected by the concerned teachers." },
  { title: "Interview with Principal", icon: "person", description: "The student and parents or guardians meet the Principal, who assesses the student’s suitability." },
  { title: "Final Approval", icon: "checkCircle", description: "The Principal makes the admission decision. Parents are notified of the decision and the next steps." },
];

export const residentialSteps: readonly AdmissionStep[] = [
  { title: "Initial Inquiry", icon: "users", description: "The admission team welcomes parents and guardians at the front office and introduces the school, facilities and strategies." },
  { title: "School Overview", icon: "building", description: "School policies, facilities and curriculum are explained, with time to address parents’ queries." },
  { title: "Schedule Interview with Director", icon: "calendar", description: "The Director is informed of the inquiry and an appointment is scheduled." },
  { title: "Written Admission Test", icon: "document", description: "For classes beyond pre-school: English, second language and Mathematics are tested fairly, without assistance. The concerned teachers correct the test." },
  { title: "Preliminary Interview by Director", icon: "person", description: "The student and parents or guardians meet the Director with the test results. The Director assesses suitability and prepares a report." },
  { title: "Final Interview", icon: "speaking", description: "The Director’s report is collected and an interview with the Principal is scheduled for the student and parents or guardians." },
  { title: "Final Approval by Principal", icon: "checkCircle", description: "The Principal approves admission and the decision is communicated. The office admission team explains fee payment and document submission." },
];

export const admissionEligibility = [
  { title: "Nursery / pre-school", detail: "As per CBSE / Government norms. Admission without a test." },
  { title: "Primary to middle", detail: "Previous class pass and merit through testing for classes beyond pre-school." },
  { title: "Class XI", detail: "Class X pass. Stream eligibility is based on marks and counselling." },
] as const;

export const requiredDocuments = [
  "Birth certificate",
  "Transfer Certificate (TC)",
  "Previous class report card / marks memo",
  "Aadhaar card copies of the student and parents",
  "Passport-size photos",
] as const;

export const admissionsFaqs = (year: string, open: boolean) => [
  { question: "Which academic year are admissions open for?", answer: open ? `Admissions are open for all classes for ${year}, from Nursery through Class XII.` : "Contact the school office for information about the next admission period." },
  { question: "Is there an admission test for Nursery or pre-school?", answer: "No. Nursery / pre-school admission is without a test and follows CBSE / Government norms. Written-test steps apply only to classes beyond pre-school." },
  { question: "What is the age eligibility for pre-school?", answer: "Nursery / pre-school age eligibility follows CBSE / Government norms. Please contact the school for class-specific age and eligibility guidance." },
  { question: "Which streams are offered in Classes XI and XII?", answer: "MPC, BiPC, MEC, Commerce and Humanities. Class XI admission requires a Class X pass; stream eligibility is based on marks and counselling." },
  { question: "Are day scholar and residential admissions available?", answer: "Yes. The school offers day boarding and residential learning, with separate admission procedures for day scholars and residential students." },
  { question: "How do the two admission procedures differ?", answer: "Day scholars follow five steps, including an interview with the Principal. Residential students follow seven steps, including a preliminary interview and report from the Director before the final interview with the Principal." },
  { question: "Can I upload admission documents with an online enquiry?", answer: "No. The enquiry form does not collect Aadhaar copies or other admission documents. The school office will explain document submission during admission formalities." },
  { question: "Can I submit an admission enquiry online?", answer: `Use the form when online submissions are available. You can also call ${school.principalPhone.display} or email ${school.email} to contact the school directly.` },
] as const;
