"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSchool } from "@/components/SchoolProvider";
import { WhatsAppLink, WhatsAppMark } from "@/components/WhatsAppLink";
import { pageMessage } from "@/lib/messages";
import { officeState } from "@/lib/office";
import { useMinute } from "@/lib/useMinute";

const icon = { viewBox: "0 0 24 24", width: 22, height: 22, "aria-hidden": true, focusable: "false" } as const;

/**
 * WhatsApp at the bottom left of every page. Its message already says what the parent was reading
 * about, and beside it stands whether the office is open now.
 *
 * On a computer it is a block of its own, which draws in to its mark once the page is scrolled and
 * opens again under the pointer or the keyboard. On a phone it is the first and tallest block of
 * the bar at the thumb, with the enquiry form and the phone beside it. It is one element either
 * way, so nothing is said twice.
 */
export function ContactDock() {
  const pathname = usePathname();
  const { reach, closed } = useSchool();
  const minute = useMinute();
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const read = () => setMoved(window.scrollY > 240);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  const office = minute === null ? null : officeState(minute, reach.hours, closed);

  return (
    <nav aria-label="Contact the school" className="dock" data-place="dock" data-moved={moved ? "" : undefined}>
      <ul>
        <li className="dock-whatsapp">
          <WhatsAppLink message={pageMessage(pathname)} place="dock">
            <span className="dock-mark">
              <WhatsAppMark size={30} />
            </span>
            <span className="dock-words">
              <span className="dock-name">WhatsApp</span>
              <span className="dock-state" data-open={office?.open ? "" : undefined}>
                {office ? (
                  <>
                    <span className="dock-long">Office </span>
                    {office.text.replace("Office ", "")}
                  </>
                ) : (
                  `${reach.hours.days}, ${reach.hours.time}`
                )}
              </span>
            </span>
          </WhatsAppLink>
        </li>
        <li className="dock-other">
          <Link href="/admissions/enquiry">
            <svg {...icon}>
              <path d="M5 3h14v18H5zM8.5 8h7M8.5 12h7M8.5 16h4" stroke="currentColor" strokeWidth="2" fill="none" />
            </svg>
            <span>Enquire</span>
          </Link>
        </li>
        <li className="dock-other">
          <a href={reach.phone.href}>
            <svg {...icon}>
              <path
                d="M6.6 3.5h2.7l1.4 4-1.8 1.4a11 11 0 0 0 5.7 5.7l1.4-1.8 4 1.4v2.7a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"
                fill="currentColor"
              />
            </svg>
            <span>Call</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
