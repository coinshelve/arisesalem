/**
 * Single source of truth for facts about the school.
 * Every value here was taken from arisesalem.com (audited 8 December 2026).
 * Items that still need the school's confirmation are listed in docs/content-register.md.
 */

export const school = {
  name: "ARISE International School of Excellence",
  shortName: "ARISE",
  city: "Salem",
  region: "Tamil Nadu",
  country: "India",
  board: "CBSE",
  affiliationNumber: "1931587",
  grades: "Pre KG to Grade 12",
  address: {
    street: "Perumal Malai Adivaram Road",
    locality: "Kuranguchavadi",
    city: "Salem",
    postalCode: "636004",
    region: "Tamil Nadu",
    countryCode: "IN",
  },
  /** Public enquiry contacts, as shown in the website footer and contact page. */
  enquiries: {
    phoneDisplay: "+91 91500 97980",
    phoneHref: "tel:+919150097980",
    email: "enquiry@arisesalem.com",
    whatsappNumber: "919150097980",
  },
  /** Regulatory contacts, as listed in the CBSE mandatory public disclosure. */
  office: {
    email: "office@arisesalem.com",
    phones: [
      { display: "91500 97985", href: "tel:+919150097985" },
      { display: "91500 97989", href: "tel:+919150097989" },
      { display: "91500 97990", href: "tel:+919150097990" },
    ],
  },
  careersEmail: "careers@arisesalem.com",
  officeHours: {
    days: "Monday to Saturday",
    time: "8.45 am to 5.30 pm",
    opens: "08:45",
    closes: "17:30",
  },
  principal: {
    name: "Mrs. Subhadra. K",
    qualifications: "M.Sc., B.Ed., M.A., IDGC, DSE, PGDSE, DLD",
  },
  social: [
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=100085591148892" },
    { label: "Instagram", href: "https://www.instagram.com/ariseschoolsalem/" },
    { label: "YouTube", href: "https://www.youtube.com/channel/UCgs9kfGoEm5cwBYKJT5-qLg" },
    { label: "X", href: "https://x.com/ariseschool1" },
  ],
  map: {
    /** The school's own place on Google Maps, satellite view, from the embed code supplied for this site. */
    embedSrc:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3713.7493019619433!2d78.12967139999999!3d11.6896104!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3babf1c4cb2084dd%3A0xcf1fd81c2898fbc6!2sARISE%20-%20International%20School%20of%20Excellence!5e1!3m2!1sen!2sin!4v1796748506266!5m2!1sen!2sin",
    directionsHref:
      "https://www.google.com/maps/dir/?api=1&destination=ARISE+International+School%2C+Perumal+Malai+Adivaram+Road%2C+Kuranguchavadi%2C+Salem+636004",
  },
  /**
   * The previous website showed "Parents Login" and "Student Login" with no destination.
   * Set the real addresses here and the links appear across the site.
   */
  portals: {
    parent: null as string | null,
    student: null as string | null,
  },
} as const;

export const addressLines = [
  school.address.street,
  `${school.address.locality}, ${school.address.city} ${school.address.postalCode}`,
  `${school.address.region}, ${school.country}`,
];

export const addressOneLine = `${school.address.street}, ${school.address.locality}, ${school.address.city} ${school.address.postalCode}, ${school.address.region}`;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${school.enquiries.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
