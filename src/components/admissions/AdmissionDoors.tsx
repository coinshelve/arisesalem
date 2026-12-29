import Link from "next/link";
import { ContactBlocks } from "@/components/ContactBlocks";

/**
 * The two things a parent can do, one under the other and the full width of the page. Each opens
 * the form in place (components/EnquiryDialog.tsx). Under them, for a parent who would rather
 * talk, the phone and WhatsApp as two blocks that line up with the doors above; `direct` is off
 * where the foot of the page, which has the same two, follows straight after.
 */
export function AdmissionDoors({ message, place, direct = true }: { message: string; place: string; direct?: boolean }) {
  return (
    <div className="doors" data-place={place}>
      <Link href="/admissions/enquiry" className="door door-main">
        Send an enquiry
      </Link>
      <Link href="/admissions/schedule-visit" className="door">
        Schedule a visit
      </Link>
      {direct && <ContactBlocks ways={["call", "whatsapp"]} place={place} message={message} className="reach-doors" />}
    </div>
  );
}
