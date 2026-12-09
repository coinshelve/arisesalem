"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import type { NavItem } from "@/content/navigation";
import { useHydrated } from "@/lib/useHydrated";
import { Logo } from "@/components/Logo";
import { isCurrent } from "@/components/NavLinks";
import { SiteLink } from "@/components/SiteLink";

type MobileMenuProps = {
  items: NavItem[];
  secondary: NavItem[];
  phone: { display: string; href: string };
};

export function MobileMenu({ items, secondary, phone }: MobileMenuProps) {
  const hydrated = useHydrated();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Without JavaScript the button is a link to the navigation in the footer.
  if (!hydrated) {
    return (
      <a href="#footer-nav" className="menu-button">
        Menu
      </a>
    );
  }

  const show = () => {
    dialog.current?.showModal();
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
        Menu
      </button>
      <dialog ref={dialog} className="menu" aria-label="Site menu" onClose={closed}>
        <div className="wrap masthead-row">
          <Link href="/" className="brand" onClick={close}>
            <Logo alt="ARISE International School of Excellence, home" sizes="(min-width: 74rem) 210px, 168px" lazy />
          </Link>
          <button type="button" className="menu-button" onClick={close}>
            Close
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
          <div className="actions mt-6">
            <Link href="/admissions/schedule-visit" className="btn btn-primary" onClick={close}>
              Schedule a visit
            </Link>
            <a href={phone.href} className="btn btn-line">
              Call {phone.display}
            </a>
          </div>
          <ul className="mt-6">
            {secondary.map((item) => (
              <li key={item.label}>
                <SiteLink href={item.href} className="inline-block py-2 font-semibold text-blue" onClick={close}>
                  {item.label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
