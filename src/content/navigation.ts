import { school } from "@/content/school";

export type NavItem = { href: string; label: string };

/** The main menu, item for item as on the school's previous website, so parents find what they know. */
export const primaryNav: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/academics/early-years", label: "Pre KG - KG2" },
  { href: "/academics/primary", label: "Grade 1 - 5" },
  { href: "/academics/secondary", label: "Grade 6 - 10" },
  { href: "/academics/senior-secondary", label: "Grade 11 - 12" },
  { href: "/resources/mandatory-public-disclosure", label: "Public Disclosure" },
  { href: "/contact", label: "Contact" },
];

/** The rest of the school, second in the phone menu and listed in the footer. */
export const schoolLifeNav: NavItem[] = [
  { href: "/life-at-arise", label: "Life at ARISE" },
  { href: "/campus", label: "Campus" },
  { href: "/gallery", label: "Gallery" },
  { href: "/school-day", label: "School day and calendar" },
];

/** Until the school supplies portal addresses, the links explain how to get access. */
export const portalNav: NavItem[] = [
  { href: school.portals.parent ?? "/resources#portals", label: "Parent login" },
  { href: school.portals.student ?? "/resources#portals", label: "Student login" },
];

export const disclosureLink: NavItem = {
  href: "/resources/mandatory-public-disclosure",
  label: "Mandatory Public Disclosure",
};

export const footerGroups: Array<{ title: string; links: NavItem[] }> = [
  {
    title: "The school",
    links: [{ href: "/about", label: "About Us" }, { href: "/academics", label: "Academics" }, ...schoolLifeNav, { href: "/contact", label: "Contact" }],
  },
  {
    title: "Academics",
    links: [
      { href: "/academics/early-years", label: "Early Years" },
      { href: "/academics/primary", label: "Primary School" },
      { href: "/academics/secondary", label: "Middle and Secondary" },
      { href: "/academics/senior-secondary", label: "Senior Secondary" },
      { href: "/academics/curriculum", label: "Class-wise subjects" },
    ],
  },
  {
    title: "Admissions",
    links: [
      { href: "/admissions", label: "Admissions" },
      { href: "/admissions/enquiry", label: "Send an enquiry" },
      { href: "/admissions/schedule-visit", label: "Schedule a visit" },
      { href: "/careers", label: "Careers" },
    ],
  },
  {
    title: "Parents and students",
    links: [{ href: "/resources", label: "Resources" }, ...portalNav, disclosureLink],
  },
];
