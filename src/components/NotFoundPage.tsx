import Link from "next/link";

const places = [
  { href: "/admissions", label: "Admissions" },
  { href: "/academics", label: "Academics" },
  { href: "/school-day", label: "School calendar" },
  { href: "/gallery", label: "Gallery" },
  { href: "/resources/mandatory-public-disclosure", label: "Public Disclosure" },
  { href: "/contact", label: "Contact" },
];

export function NotFoundPage() {
  return (
    <div className="wrap section">
      <h1 className="title-1">This page is not here</h1>
      <p className="lead mt-4">It may have moved when the website was rebuilt. These are the places people usually want.</p>
      <ul className="place-blocks mt-8">
        {places.map((place) => (
          <li key={place.href}>
            <Link href={place.href}>{place.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
