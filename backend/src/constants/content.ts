// This registry mirrors frontend/src/features/admin/modules.ts for API validation.
export const disclosureCategories = [
  "CBSE affiliation", "Society / trust", "No Objection Certificate (NOC)",
  "Recognition certificate", "Building safety", "Fire safety",
  "Water, health & sanitation", "Fee structure", "Academic calendar",
  "School Management Committee", "Parent Teacher Association", "Last three years’ results",
] as const;

export type Field = { key: string; label: string; kind?: "text" | "long" | "date" | "time" | "email" | "url" | "number" | "image" | "video" | "pdf" | "images" | "select" | "check"; options?: readonly string[]; required?: boolean; when?: readonly [string, readonly string[]] };
export type Module = { title: string; path: string; endpoint?: string; documentType?: string; fields: Field[]; single?: boolean; noCreate?: boolean; noDelete?: boolean; filters?: string[]; view?: "gallery" | "facilities" | "events"; sections?: { title: string; startsAt: string }[] };
const f = (key: string, label: string, kind?: Field["kind"], required?: boolean): Field => ({ key, label, kind, required });
const select = (key: string, label: string, options: readonly string[]): Field => ({ key, label, kind: "select", options });
const title = f("title", "Title", "text", true);
const description = f("description", "Description", "long");
const year = f("year", "Academic year");
const order = f("order", "Display order", "number");
const image = f("image", "Image", "image");
const pdf = f("pdf", "PDF file", "pdf");
const status = (...options: string[]): Field => ({ ...select("status", "Status", options), required: true });
const publication = status("Draft", "Published");
const admissionType = select("type", "Admission type", ["Day Scholar", "Residential"]);
const classes = ["Nursery", "LKG", "UKG", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const streams = ["MPC", "BiPC", "MEC", "Commerce", "Humanities"];
const roles = ["Super Admin", "Content Manager", "Admission Manager"];
const docs = (name: string, type: string, fields: Field[]): Module => ({ title: name, path: "documents/" + type, endpoint: "documents", documentType: type, fields: [title, ...fields, pdf, publication], filters: ["category", "status", "year"] });

export const groups: { title: string; modules: Module[] }[] = [
  { title: "Admission management", modules: [
    { title: "Admission Enquiries", path: "admissions", noCreate: true, noDelete: true, filters: ["class", "year", "status", "type", "stream"], fields: [
      f("reference", "Enquiry reference"), f("parent", "Parent or guardian"), f("title", "Student name"), f("phone", "Phone"), f("email", "Email", "email"), select("class", "Applying class", classes), { ...select("stream", "Academic stream", streams), when: ["class", ["XI", "XII"]] }, admissionType, year, f("date", "Enquiry date", "date"), status("New", "Contacted", "Follow-up Required", "In Progress", "Completed", "Closed", "Archived"), f("notes", "Add internal note", "long"), select("communication", "Communication method", ["other", "phone", "email", "whatsapp", "campus_visit"]), f("followUp", "Follow-up date", "date"), f("updated", "Last updated", "date"),
    ] },
    { title: "Contact Enquiries", path: "contact-enquiries", noCreate: true, filters: ["status"], fields: [f("title", "Name"), f("email", "Email", "email"), f("phone", "Phone"), f("subject", "Subject"), f("message", "Message", "long"), f("date", "Received date", "date"), status("Unread", "Read", "Replied", "Closed")] },
  ] },
  { title: "Website management", modules: [
    { title: "Homepage", path: "website/homepage", endpoint: "content/homepage", single: true, fields: [f("heroHeading", "Hero heading"), f("heroHeadingAccent", "Hero heading second line"), f("heroDescription", "Hero description", "long"), f("heroBackground", "Campus poster", "image"), f("heroBackgroundAlt", "Campus poster alternative text"), f("campusVideo", "Campus video", "video"), f("campusVideoTranscript", "Campus film transcript", "long"), f("announcement", "Admission announcement"), year, f("cta", "Call-to-action labels"), f("highlights", "School highlights", "long"), f("whyChoose", "Sanskruti Advantage introduction", "long"), f("featuredAchievements", "Featured achievement IDs"), f("featuredEvents", "Featured event IDs"), ...["Highlights", "Achievements", "Events", "Gallery", "Parent Resources"].map(label => f("show" + label.replace(" ", ""), "Show " + label, "check")), publication] },
    { title: "About School", path: "website/about", endpoint: "content/about", single: true, fields: [f("name", "Official school name"), f("established", "Established year"), f("intro", "Introduction", "long"), f("history", "History", "long"), f("vision", "Vision", "long"), f("mission", "Mission", "long"), f("values", "Core values", "long"), f("philosophy", "Philosophy", "long"), f("affiliation", "CBSE affiliation number"), f("code", "School code"), f("campus", "Campus information", "long"), f("strengths", "Unique selling points", "long")] },
    { title: "Leadership", path: "website/leadership", endpoint: "content/leadership", fields: [f("title", "Full name", "text", true), select("designation", "Designation", ["Founder Chairman", "Director", "CEO", "Principal"]), f("qualifications", "Qualifications"), image, description, f("message", "Leadership message", "long"), order, publication] },
    { title: "Academics", path: "website/academics", endpoint: "content/academics", fields: [title, select("category", "Programme", ["CBSE / NCERT", "Pre-primary", "Primary", "Middle School", "Secondary", "Senior Secondary", "IIT-JEE Foundation", "NEET Foundation"]), select("stream", "Academic stream", streams), f("subjects", "Subjects"), description, order, publication] },
    { title: "Campus Facilities", path: "website/facilities", endpoint: "content/facilities", view: "facilities", fields: [title, select("category", "Category", ["Digital classrooms", "Science laboratories", "Computer laboratory", "Library", "Playground", "Sports", "GPS-enabled transport", "Medical", "CCTV and security", "Organic farming", "Dairy farm"]), description, image, order, publication] },
    { title: "Sports & Clubs", path: "website/sports-clubs", endpoint: "content/sports-clubs", single: true, fields: [f("intro", "Introduction", "long"), f("clubs", "Clubs introduction", "long"), f("image", "Introduction image", "image"), publication] },
    { title: "Student Life", path: "website/student-life", endpoint: "content/student-life", single: true, fields: [f("intro", "Introduction", "long"), f("celebrations", "Events and celebrations", "long"), f("activities", "Scholastic activities", "long"), f("trips", "Field trips and visits", "long"), image, publication] },
    { title: "Residential Facilities", path: "website/residential", endpoint: "content/residential", fields: [title, select("category", "Category", ["Accommodation", "Supervision", "Dining", "Nutrition", "Study hours", "Yoga and meditation", "Discipline", "Student care"]), description, f("images", "Images", "images"), order, publication] },
  ] },
  { title: "Content management", modules: [
    { title: "News", path: "news", filters: ["status", "category"], fields: [title, f("slug", "Slug"), f("summary", "Short description", "long"), f("body", "Full content", "long"), image, pdf, f("category", "Category"), f("date", "Publication date", "date"), f("author", "Author"), f("seoTitle", "SEO title"), f("seoDescription", "SEO description", "long"), status("Draft", "Published", "Archived")] },
    { title: "Events", path: "events", view: "events", filters: ["status", "category"], fields: [title, description, select("category", "Category", ["Annual Day", "Sports Day", "Science Exhibition", "Kaushal Mela", "Workshops", "Career Counselling", "Cultural Events", "Educational Trips", "Industrial Visits"]), f("date", "Start date", "date", true), f("end", "End date", "date"), f("time", "Event time", "time"), f("location", "Location"), image, f("images", "Gallery images", "images"), pdf, status("Draft", "Upcoming", "Completed", "Cancelled", "Archived")] },
    { title: "Gallery", path: "gallery", view: "gallery", filters: ["category", "status"], fields: [title, select("category", "Category", ["Campus", "Classrooms", "Laboratories", "Sports", "Hostel", "Cultural Activities", "Annual Day", "Science Exhibition", "Educational Trips"]), image, f("video", "Video", "video"), f("alt", "Image alternative text"), f("videoTranscript", "Video transcript", "long"), f("caption", "Caption", "long"), order, f("featured", "Featured image", "check"), publication] },
    { title: "Achievements", path: "achievements", filters: ["category", "status"], fields: [title, select("category", "Category", ["Academic", "Board examination", "Sports", "Student achievement", "School award", "Competitive examination"]), description, f("date", "Achievement date", "date"), year, image, pdf, publication] },
    { title: "Parent Testimonials", path: "website/testimonials", endpoint: "content/testimonials", fields: [f("attribution", "Approved attribution", "text", true), f("quote", "Approved quotation", "long", true), order, publication] },
    { title: "Notices & Circulars", path: "notices", filters: ["category", "status"], fields: [title, description, select("category", "Category", ["General Notice", "Admission", "Examination", "Academic", "Holiday", "Parent Circular", "Event"]), f("date", "Publication date", "date"), f("expiry", "Expiry date", "date"), pdf, select("priority", "Priority", ["Normal", "High"]), f("pinned", "Pin notice", "check"), publication] },
  ] },
  { title: "Document management", modules: [
    docs("CBSE Disclosure", "cbse-disclosure", [select("category", "Document category", disclosureCategories), year, f("date", "Issue date", "date"), f("expiry", "Expiry date", "date"), f("uploadDate", "Upload date", "date")]),
    docs("Fee Structure", "fee-structure", [year, f("class", "Class or class group"), admissionType]),
    docs("Academic Calendar", "academic-calendar", [year]),
    docs("Downloadable Forms", "forms", [select("category", "Category", ["Transfer certificate", "Admission", "Parent forms", "Other"]), description, order]),
  ] },
  { title: "Administration", modules: [
    { title: "Admin Users", path: "users", noDelete: true, filters: ["role", "status"], fields: [f("title", "Full name", "text", true), f("email", "Email address", "email", true), select("role", "Role", roles), status("Active", "Inactive"), f("date", "Created date", "date"), f("lastLogin", "Last login")] },
    { title: "Website Settings", path: "settings", single: true, sections: [{ title: "General", startsAt: "name" }, { title: "Contact", startsAt: "phones" }, { title: "Admissions", startsAt: "year" }, { title: "Social media", startsAt: "facebook" }, { title: "SEO", startsAt: "seoTitle" }], fields: [
      f("name", "School name"), f("logo", "Logo", "image"), f("favicon", "Favicon", "image"), description, f("footerDescription", "Footer introduction", "long"), f("established", "Established year"), f("affiliation", "CBSE affiliation number"), f("code", "School code"), f("phones", "School phone numbers"), f("email", "Email", "email"), f("principalWhatsApp", "Principal WhatsApp"), f("officeWhatsApp", "Office WhatsApp"), f("address", "School address", "long"), f("maps", "Google Maps link", "url"), f("googleMapsEmbedUrl", "Google Maps embed URL", "url"), year, f("admissionsOpen", "Admissions open", "check"), f("admissionEnquiriesOpen", "Admission enquiries enabled", "check"), f("admissionPhone", "Admissions phone"), f("admissionEmail", "Admissions email", "email"), f("admissionClasses", "Available classes (comma-separated codes, e.g. Nursery, LKG, UKG, I, XII)"), f("admissionTypes", "Available types (day_scholar, residential)"), f("admissionStreams", "Available streams (MPC, BiPC, MEC, Commerce, Humanities)"), f("announcement", "Admission announcement"), f("enquiriesOpen", "Enquiry form available", "check"), ...["Facebook", "Instagram", "YouTube", "LinkedIn"].map(label => f(label.toLowerCase(), label, "url")), f("seoTitle", "Website title"), f("seoDescription", "Meta description", "long"), f("sharing", "Social sharing image", "image"), f("metadata", "Default page metadata", "long"),
    ] },
    { title: "My Profile", path: "profile", single: true, fields: [image, f("title", "Full name", "text", true), f("email", "Email address", "email", true), select("role", "Role", roles), f("lastLogin", "Last login")] },
  ] },
];

export const modules = groups.flatMap(group => group.modules);

