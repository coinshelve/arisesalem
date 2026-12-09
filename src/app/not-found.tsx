import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

const places = [
  { href: "/", label: "Home page" },
  { href: "/academics", label: "Academics" },
  { href: "/admissions", label: "Admissions" },
  { href: "/gallery", label: "Gallery" },
  { href: "/resources/mandatory-public-disclosure", label: "Mandatory Public Disclosure" },
  { href: "/contact", label: "Contact" },
];

export default function NotFound() {
  return (
    <div className="wrap section">
      <h1 className="title-1">This page is not here</h1>
      <p className="lead mt-4">It may have moved when the website was rebuilt. These are the places people usually want.</p>
      <ul className="index-list mt-10 max-w-xl">
        {places.map((place) => (
          <li key={place.href} className="!py-3">
            <Link href={place.href} className="link-arrow">
              {place.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
