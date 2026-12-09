import { school } from "@/content/school";

export type NavItem = { href: string; label: string };

export const primaryNav: NavItem[] = [
  { href: "/about", label: "About ARISE" },
  { href: "/academics", label: "Academics" },
  { href: "/life-at-arise", label: "Life at ARISE" },
  { href: "/campus", label: "Campus" },
  { href: "/admissions", label: "Admissions" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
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
    links: primaryNav.filter((item) => item.href !== "/admissions"),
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
      { href: "/admissions", label: "How to apply" },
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
