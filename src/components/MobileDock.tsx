import Link from "next/link";
import { school, whatsappLink } from "@/content/school";
import { external } from "@/lib/links";

const icon = { viewBox: "0 0 24 24", width: 22, height: 22, "aria-hidden": true, focusable: "false" } as const;

/**
 * The three things a parent on a phone most often wants, always within thumb reach: call the office,
 * message it on WhatsApp, or book a campus visit (which opens the form in place). Shown below the
 * desktop navigation's width only; the top bar then keeps just the logo and the menu.
 */
export function MobileDock() {
  return (
    <nav aria-label="Contact the school" className="dock wide:hidden">
      <ul>
        <li>
          <a href={school.enquiries.phoneHref}>
            <svg {...icon}>
              <path
                d="M6.6 3.5h2.7l1.4 4-1.8 1.4a11 11 0 0 0 5.7 5.7l1.4-1.8 4 1.4v2.7a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"
                fill="currentColor"
              />
            </svg>
            <span>Call</span>
          </a>
        </li>
        <li>
          <a href={whatsappLink()} {...external}>
            <svg {...icon}>
              <path
                d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm0 2a7 7 0 1 1-3.6 13l-.4-.2-2.3.6.6-2.2-.2-.4A7 7 0 0 1 12 5zm-2.6 3.3c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.5 1 2.6c.1.2 1.8 2.8 4.4 3.8 2.2.8 2.6.6 3.1.6s1.5-.6 1.7-1.2.2-1.1.2-1.2c-.1-.1-.3-.2-.6-.4l-1.8-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a5.8 5.8 0 0 1-2.9-2.5c-.2-.3 0-.4.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.5l-.8-2c-.2-.5-.4-.4-.6-.4z"
                fill="currentColor"
              />
            </svg>
            <span>
              WhatsApp<span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>
        </li>
        <li>
          <Link href="/admissions/schedule-visit" data-primary="">
            <svg {...icon}>
              <path
                d="M7 2h2v2h6V2h2v2h2.5A1.5 1.5 0 0 1 21 5.5v14a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-14A1.5 1.5 0 0 1 4.5 4H7V2zM5 9v10h14V9H5zm2 2h4v4H7v-4z"
                fill="currentColor"
              />
            </svg>
            <span>Book a visit</span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}
