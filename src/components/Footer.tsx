import Link from "next/link";
import { ContactBlocks } from "@/components/ContactBlocks";
import { Logo } from "@/components/Logo";
import { SocialLinks } from "@/components/SocialLinks";
import { footerGroups } from "@/content/navigation";
import { school } from "@/content/school";
import type { Reach } from "@/lib/settings";

/** The four ways to reach the school first, across the full width, then the pages. */
export function Footer({ reach }: { reach: Reach }) {
  return (
    <footer className="footer">
      <ContactBlocks place="footer" className="reach-footer" />
      <div className="wrap footer-body">
        <div className="footer-school">
          <Logo
            alt='ARISE International School of Excellence logo, with the words "Read! In the Name of your Lord, Who has created"'
            className="block max-w-[17rem]"
            sizes="272px"
            lazy
          />
          <SocialLinks />
        </div>
        <nav id="footer-nav" aria-label="Footer" className="footer-groups">
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="footer-base">
        <div className="wrap footer-base-row">
          <p>
            © {new Date().getFullYear()} {school.name}, {school.city}. {school.board} Affiliation No. {school.affiliationNumber}. School office:{" "}
            <a href={reach.office.phones[0].href}>{reach.office.phones[0].display}</a>
          </p>
          <Link href="/privacy">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
