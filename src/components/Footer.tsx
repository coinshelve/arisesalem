import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SiteLink } from "@/components/SiteLink";
import { SocialLinks } from "@/components/SocialLinks";
import { footerGroups } from "@/content/navigation";
import { addressLines, school } from "@/content/school";
import { external } from "@/lib/links";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap grid gap-12 py-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <div>
          <Logo
            alt='ARISE International School of Excellence logo, with the words "Read! In the Name of your Lord, Who has created"'
            className="block max-w-[18rem]"
            sizes="288px"
            lazy
          />
          <address className="mt-6 not-italic text-muted">
            {addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <p className="mt-4">
            <a href={school.enquiries.phoneHref} className="text-link">
              {school.enquiries.phoneDisplay}
            </a>
            <br />
            <a href={`mailto:${school.enquiries.email}`} className="text-link">
              {school.enquiries.email}
            </a>
          </p>
          <p className="small mt-4 text-muted">
            Office hours: {school.officeHours.days}, {school.officeHours.time}
          </p>
          <p className="mt-4">
            <a href={school.map.directionsHref} className="link-arrow" {...external}>
              Directions on Google Maps
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>

        <nav id="footer-nav" aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((item) => (
                  <li key={item.label}>
                    <SiteLink href={item.href}>{item.label}</SiteLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-full">
            <h2>Follow the school</h2>
            <SocialLinks />
          </div>
        </nav>
      </div>
      <div className="footer-base">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4">
          <p>
            © {new Date().getFullYear()} {school.name}, {school.city}. {school.board} Affiliation No.{" "}
            {school.affiliationNumber}.
          </p>
          <Link href="/privacy" className="inline-block py-1 underline underline-offset-4">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
