import Link from "next/link";
import { portalNav, primaryNav, schoolLifeNav } from "@/content/navigation";
import { school } from "@/content/school";
import { Logo } from "@/components/Logo";
import { MobileMenu } from "@/components/MobileMenu";
import { NavLinks } from "@/components/NavLinks";
import { SiteLink } from "@/components/SiteLink";
import { SocialLinks } from "@/components/SocialLinks";

/**
 * Laid out as on the school's previous website, which parents know: a yellow strip with the CBSE
 * number, the school's profiles and the logins, then the logo and the menu. Admissions is the one
 * addition, as a button.
 */
export function Header() {
  return (
    <>
      <nav aria-label="Quick links" className="utility">
        <div className="wrap utility-row">
          <p>CBSE Affiliation No: {school.affiliationNumber}</p>
          <div className="utility-end">
            <SocialLinks className="utility-social" />
            <ul className="utility-links">
              {portalNav.map((item) => (
                <li key={item.label}>
                  <SiteLink href={item.href}>{item.label}</SiteLink>
                </li>
              ))}
            </ul>
            <Link href="/resources#portals" className="utility-login">
              Login
            </Link>
          </div>
        </div>
      </nav>
      <header className="masthead">
        <div className="wrap masthead-row">
          <Link href="/" className="brand shrink-0">
            <Logo alt="ARISE International School of Excellence, home" sizes="(min-width: 74rem) 210px, 168px" />
          </Link>
          <nav aria-label="Main" className="masthead-nav">
            <NavLinks items={primaryNav} />
          </nav>
          <Link href="/admissions" className="btn btn-primary masthead-action">
            Admissions
          </Link>
          <div className="wide:hidden">
            <MobileMenu
              items={primaryNav}
              secondary={[...schoolLifeNav, { href: "/resources", label: "Resources for parents" }, ...portalNav]}
              phone={{ display: school.enquiries.phoneDisplay, href: school.enquiries.phoneHref }}
            />
          </div>
        </div>
      </header>
    </>
  );
}
