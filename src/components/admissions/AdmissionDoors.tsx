import Link from "next/link";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { school } from "@/content/school";

/**
 * The two things a parent can do, one under the other and the full width of the page. Each opens
 * the two-step form in place (components/EnquiryDialog.tsx). Under them, the two ways to reach
 * the office without a form.
 */
export function AdmissionDoors({ message, place }: { message: string; place: string }) {
  return (
    <div className="doors" data-place={place}>
      <Link href="/admissions/enquiry" className="door door-main">
        Send an enquiry
      </Link>
      <Link href="/admissions/schedule-visit" className="door">
        Schedule a visit
      </Link>
      <p className="doors-direct">
        <WhatsAppLink className="text-link" message={message} place={place}>
          WhatsApp
        </WhatsAppLink>{" "}
        or call{" "}
        <a href={school.enquiries.phoneHref} className="text-link">
          {school.enquiries.phoneDisplay}
        </a>
      </p>
    </div>
  );
}
