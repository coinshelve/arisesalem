"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/navigation";

export function isCurrent(pathname: string, href: string) {
  if (pathname === href) return "page" as const;
  if (href !== "/" && pathname.startsWith(`${href}/`)) return "true" as const;
  return undefined;
}

export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-x-6">
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="nav-link" aria-current={isCurrent(pathname, item.href)}>
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
