import Link from "next/link";
import { primaryNav, returningNav, schoolLifeNav } from "@/content/navigation";
import { school } from "@/content/school";
import { Logo } from "@/components/Logo";
import { MobileMenu } from "@/components/MobileMenu";
import { NavLinks } from "@/components/NavLinks";
import { SocialLinks } from "@/components/SocialLinks";
import type { Reach } from "@/lib/settings";

/**
 * Laid out as on the school's previous website, which parents know: a yellow strip with the CBSE
 * number and the school's profiles, then the logo and the menu. The strip also has the phone
 * number and what families come back for. Admissions is a button.
 */
export function Header({ reach }: { reach: Reach }) {
  return (
    <>
      <nav aria-label="Quick links" className="utility" data-place="top">
        <div className="wrap utility-row">
          <p>
            CBSE <span className="utility-long">Affiliation </span>No: {school.affiliationNumber}
          </p>
          <ul className="utility-links">
            {returningNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
          <a href={reach.phone.href} className="utility-phone">
            Call {reach.phone.display}
          </a>
          <SocialLinks className="utility-social" />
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
          <Link href="/admissions" className="btn btn-blue masthead-action">
            Admissions
          </Link>
          <div className="wide:hidden">
            <MobileMenu items={primaryNav} secondary={schoolLifeNav} />
          </div>
        </div>
      </header>
    </>
  );
}
