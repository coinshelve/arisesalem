import Link from "next/link";
import { disclosureLink, portalNav, primaryNav } from "@/content/navigation";
import { school } from "@/content/school";
import { Logo } from "@/components/Logo";
import { MobileMenu } from "@/components/MobileMenu";
import { NavLinks } from "@/components/NavLinks";
import { SiteLink } from "@/components/SiteLink";

export function Header() {
  return (
    <>
      <nav aria-label="Quick links" className="utility hidden wide:block">
        <div className="wrap flex items-center justify-between gap-6">
          <p>
            {school.board} Affiliation No. {school.affiliationNumber}
          </p>
          <ul className="flex items-center gap-x-6">
            {portalNav.map((item) => (
              <li key={item.label}>
                <SiteLink href={item.href}>{item.label}</SiteLink>
              </li>
            ))}
            <li>
              <Link href={disclosureLink.href}>{disclosureLink.label}</Link>
            </li>
            <li>
              <a href={school.enquiries.phoneHref} className="font-bold">
                {school.enquiries.phoneDisplay}
              </a>
            </li>
          </ul>
        </div>
      </nav>
      <header className="masthead">
        <div className="wrap masthead-row">
          <Link href="/" className="brand shrink-0">
            <Logo alt="ARISE International School of Excellence, home" sizes="(min-width: 74rem) 210px, 168px" />
          </Link>
          <nav aria-label="Main" className="hidden wide:block">
            <NavLinks items={primaryNav} />
          </nav>
          <div className="flex items-center gap-2">
            {/* On phones and tablets the visit action lives in the bar at the foot of the screen (MobileDock) */}
            <Link href="/admissions/schedule-visit" className="btn btn-primary !min-h-11 !px-5 hidden wide:inline-flex">
              Schedule a visit
            </Link>
            <div className="wide:hidden">
              <MobileMenu
                items={primaryNav}
                secondary={[...portalNav, disclosureLink, { href: "/resources", label: "Resources for parents" }]}
                phone={{ display: school.enquiries.phoneDisplay, href: school.enquiries.phoneHref }}
              />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
