// Restore public disclosure links before the official launch.
export const showDisclosure = false;

export interface NavigationLink {
  label: string;
  href: string;
}

export type NavigationItem = NavigationLink | { label: string; id: string; children: readonly NavigationLink[] };

export const navigation: readonly NavigationItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Academics", href: "/academics" },
  { label: "Admissions", href: "/admissions" },
  { label: "Campus Life", id: "campus", children: [
    { label: "Infrastructure", href: "/infrastructure" },
    { label: "Sports & Clubs", href: "/sports-clubs" },
    { label: "Student Life", href: "/student-life" },
  ] },
  { label: "Resources", id: "resources", children: [
    { label: "News & Events", href: "/news-events" },
    { label: "Gallery", href: "/gallery" },
    { label: "Parent Resources", href: "/parent-resources" },
    ...(showDisclosure ? [{ label: "CBSE Disclosure", href: "/cbse-disclosure" }] : []),
  ] },
  { label: "Contact", href: "/contact" },
];
