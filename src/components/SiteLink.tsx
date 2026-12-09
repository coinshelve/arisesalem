import Link from "next/link";
import type { ComponentProps } from "react";
import { external, isExternal } from "@/lib/links";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * A navigation link. Addresses on this site use the router; an address elsewhere (a parent
 * portal, once the school supplies one) opens in a new tab and is marked nofollow.
 */
export function SiteLink({ href, children, ...props }: Props) {
  if (!isExternal(href)) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  const { className, onClick, id } = props;
  return (
    <a href={href} className={className} onClick={onClick} id={id} {...external}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
