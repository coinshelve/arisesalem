import Link from "next/link";

/** The two requests at the top of every class page, in the same order and words as on Admissions. */
export function StageActions({ className = "" }: { className?: string }) {
  return (
    <div className={`actions ${className}`.trim()}>
      <Link href="/admissions/enquiry" className="btn btn-primary">
        Send an enquiry
      </Link>
      <Link href="/admissions/schedule-visit" className="btn btn-line">
        Schedule a visit
      </Link>
    </div>
  );
}
