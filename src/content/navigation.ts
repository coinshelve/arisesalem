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

/** What families come back for, in the yellow strip at the top. */
export const returningNav: NavItem[] = [
  { href: "/blog", label: "Blog" },
  { href: "/school-day", label: "School calendar" },
  { href: "/gallery", label: "Gallery" },
];

/** The rest of the school, second in the phone menu. */
export const schoolLifeNav: NavItem[] = [
  { href: "/blog", label: "Blog" },
  { href: "/school-day", label: "School calendar" },
  { href: "/life-at-arise", label: "Life at ARISE" },
  { href: "/campus", label: "Campus" },
  { href: "/gallery", label: "Gallery" },
  { href: "/resources", label: "Resources for parents" },
];

export const footerGroups: Array<{ title: string; links: NavItem[] }> = [
  {
    title: "The school",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/life-at-arise", label: "Life at ARISE" },
      { href: "/campus", label: "Campus" },
      { href: "/gallery", label: "Gallery" },
      { href: "/blog", label: "Blog" },
      { href: "/careers", label: "Careers" },
    ],
  },
  {
    title: "Classes",
    links: [
      { href: "/academics/early-years", label: "Pre KG, LKG and UKG" },
      { href: "/academics/primary", label: "Grades 1 to 5" },
      { href: "/academics/secondary", label: "Grades 6 to 10" },
      { href: "/academics/senior-secondary", label: "Grades 11 and 12" },
      { href: "/academics/curriculum", label: "Subjects by class" },
    ],
  },
  {
    title: "Admissions",
    links: [
      { href: "/admissions", label: "Admissions" },
      { href: "/admissions/enquiry", label: "Send an enquiry" },
      { href: "/admissions/schedule-visit", label: "Schedule a visit" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Parents",
    links: [
      { href: "/school-day", label: "School calendar" },
      { href: "/resources", label: "Resources for parents" },
      { href: "/resources/mandatory-public-disclosure", label: "Mandatory Public Disclosure" },
    ],
  },
];
