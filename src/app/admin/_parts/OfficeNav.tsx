"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; name: string; more?: boolean };

const items: Item[] = [
  { href: "/admin", name: "Desk" },
  { href: "/admin/enquiries", name: "Enquiries" },
  { href: "/admin/blog", name: "Blog" },
  { href: "/admin/notices", name: "Notices" },
  { href: "/admin/admissions", name: "Admissions", more: true },
  { href: "/admin/calendar", name: "Calendar", more: true },
  { href: "/admin/school", name: "The school", more: true },
];

const within = (path: string, href: string) => (href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`));

/**
 * The panel's own menu: along the foot of a phone, where a thumb reaches it, and down the side of
 * a wide screen. A phone has room for five, so the last three stand together under More.
 */
export function OfficeNav({ waiting }: { waiting: number }) {
  const path = usePathname();
  const inMore = path === "/admin/more" || items.some((item) => item.more && within(path, item.href));
  return (
    <nav className="office-nav" aria-label="Admin panel">
      <ul>
        {items.map((item) => (
          <li key={item.href} data-more={item.more ? "" : undefined}>
            <Link href={item.href} aria-current={within(path, item.href) ? "page" : undefined}>
              {item.name}
              {item.href === "/admin/enquiries" && waiting > 0 && (
                <span className="office-count">
                  <span className="sr-only">, </span>
                  {waiting}
                  <span className="sr-only"> waiting for a call</span>
                </span>
              )}
            </Link>
          </li>
        ))}
        <li data-only-phone="">
          <Link href="/admin/more" aria-current={inMore ? "page" : undefined}>
            More
          </Link>
        </li>
      </ul>
    </nav>
  );
}
