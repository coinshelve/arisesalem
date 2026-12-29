"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import type { NavItem } from "@/content/navigation";
import { useSchool } from "@/components/SchoolProvider";
import { useHydrated } from "@/lib/useHydrated";
import { Logo } from "@/components/Logo";
import { isCurrent } from "@/components/NavLinks";
import { SocialLinks } from "@/components/SocialLinks";

/** Three leaves of a book, the middle one shorter: the menu button, drawn rather than written. */
function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path d="M3 6h18M3 12h12M3 18h18" stroke="currentColor" strokeWidth="2.75" fill="none" />
    </svg>
  );
}

type MobileMenuProps = {
  items: NavItem[];
  secondary: NavItem[];
};

export function MobileMenu({ items, secondary }: MobileMenuProps) {
  const hydrated = useHydrated();
  const { reach } = useSchool();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Without JavaScript the button is a link to the navigation in the footer.
  if (!hydrated) {
    return (
      <a href="#footer-nav" className="menu-button">
        <MenuIcon />
        <span className="sr-only">Menu</span>
      </a>
    );
  }

  const show = () => {
    dialog.current?.showModal();
    // The menu itself, not the logo in its corner, which Safari would frame.
    dialog.current?.focus();
    document.documentElement.style.overflow = "hidden";
    setOpen(true);
  };
  const close = () => dialog.current?.close();
  const closed = () => {
    document.documentElement.style.overflow = "";
    setOpen(false);
  };

  return (
    <>
      <button type="button" className="menu-button" aria-haspopup="dialog" aria-expanded={open} onClick={show}>
        <MenuIcon />
        <span className="sr-only">Menu</span>
      </button>
      <dialog ref={dialog} tabIndex={-1} className="menu" aria-label="Site menu" onClose={closed}>
        <div className="wrap masthead-row">
          <Link href="/" className="brand" onClick={close}>
            <Logo alt="ARISE International School of Excellence, home" sizes="(min-width: 74rem) 210px, 168px" lazy />
          </Link>
          <button type="button" className="menu-button" onClick={close}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
              <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.75" fill="none" />
            </svg>
            <span className="sr-only">Close</span>
          </button>
        </div>
        <div className="wrap pb-10">
          <nav aria-label="Main">
            <ul>
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="menu-link"
                    aria-current={isCurrent(pathname, item.href)}
                    onClick={close}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="menu-more">
            {secondary.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={isCurrent(pathname, item.href)} onClick={close}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="menu-end">
            <Link href="/admissions" className="btn btn-primary" onClick={close}>
              Admissions
            </Link>
            <a href={reach.phone.href} className="btn btn-blue">
              Call {reach.phone.display}
            </a>
            <SocialLinks />
          </div>
        </div>
      </dialog>
    </>
  );
}
