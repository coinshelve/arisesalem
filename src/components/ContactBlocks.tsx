import type { ReactNode } from "react";
import { OfficeNow } from "@/components/OfficeNow";
import { WhatsAppLink, WhatsAppMark } from "@/components/WhatsAppLink";
import { addressOneLine, school } from "@/content/school";
import { external } from "@/lib/links";
import { generalMessage } from "@/lib/messages";
import { loadFrame } from "@/lib/site";

type Way = "call" | "whatsapp" | "email" | "place";

const mark = { viewBox: "0 0 24 24", width: 30, height: 30, "aria-hidden": true, focusable: "false", className: "shrink-0" } as const;

const icons: Record<Way, ReactNode> = {
  call: (
    <svg {...mark}>
      <path
        d="M6.6 3.5h2.7l1.4 4-1.8 1.4a11 11 0 0 0 5.7 5.7l1.4-1.8 4 1.4v2.7a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"
        fill="currentColor"
      />
    </svg>
  ),
  whatsapp: <WhatsAppMark size={30} />,
  email: (
    <svg {...mark}>
      <path d="M3 5.5h18v13H3zM3.5 6.5L12 13l8.5-6.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  ),
  place: (
    <svg {...mark}>
      <path d="M12 21.5C7.5 16.4 5 12.9 5 9.7a7 7 0 0 1 14 0c0 3.2-2.5 6.7-7 11.8zM12 7.1a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z" fill="currentColor" fillRule="evenodd" />
    </svg>
  ),
};

/**
 * The ways to reach the school, each a solid block in one of the logo's colours with the number
 * or the address itself as the largest words on it. The whole block is the link.
 *
 * `ways` picks and orders them: two under the admission buttons, all four across the footer and
 * on the contact page.
 */
export async function ContactBlocks({
  ways = ["call", "whatsapp", "email", "place"],
  place,
  message = generalMessage,
  className = "",
}: {
  ways?: Way[];
  /** Where on the site they stand, for measuring which are used. */
  place: string;
  message?: string;
  className?: string;
}) {
  const { reach } = await loadFrame();

  const block = (way: Way, label: string, value: ReactNode, note: ReactNode) => (
    <>
      <span className="reach-icon">{icons[way]}</span>
      <span className="reach-words">
        <span className="reach-label">{label}</span>
        <span className="reach-value">{value}</span>
        <span className="reach-note">{note}</span>
      </span>
    </>
  );

  const drawn: Record<Way, ReactNode> = {
    call: <a href={reach.phone.href}>{block("call", "Call the school", reach.phone.display, `${reach.hours.days}, ${reach.hours.time}`)}</a>,
    whatsapp: (
      <WhatsAppLink message={message} place={place}>
        {block("whatsapp", "WhatsApp", reach.whatsapp.display, <OfficeNow />)}
      </WhatsAppLink>
    ),
    email: <a href={`mailto:${reach.email}`}>{block("email", "Email", <Address value={reach.email} />, "For documents and longer questions")}</a>,
    place: (
      <a href={school.map.directionsHref} {...external}>
        {block("place", "Come to the school", school.address.locality, addressOneLine.replace(`${school.address.locality}, `, ""))}
        <span className="sr-only"> (directions on Google Maps, opens in a new tab)</span>
      </a>
    ),
  };

  return (
    <ul className={`reach ${className}`} data-count={ways.length} data-place={place}>
      {ways.map((way) => (
        <li key={way} className="reach-block" data-way={way}>
          {drawn[way]}
        </li>
      ))}
    </ul>
  );
}

/** An email address that may break after the @ on a narrow block, and nowhere else. */
export function Address({ value }: { value: string }) {
  const [name, domain] = value.split("@");
  return (
    <>
      {name}@<wbr />
      {domain}
    </>
  );
}
