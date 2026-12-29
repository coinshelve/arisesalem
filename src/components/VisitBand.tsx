import Link from "next/link";
import { Photo } from "@/components/Photo";
import { picture } from "@/lib/media";

type VisitBandProps = {
  photo?: string;
  title?: string;
  text?: string;
  /** The second action. Change it on pages that are the default destination. */
  secondary?: { href: string; label: string };
};

/** The closing invitation used on most pages. */
export function VisitBand({
  photo = "march-past-drum-major",
  title = "Come and see the school",
  text = "Walk through the classrooms, laboratories and ground, and ask what matters for your child.",
  secondary = { href: "/admissions/enquiry", label: "Send an enquiry" },
}: VisitBandProps) {
  return (
    <section className="visit on-dark" aria-labelledby="visit-title">
      <Photo image={picture(photo)} sizes="(min-width: 64rem) 58vw, 100vw" />
      <div className="visit-panel on-dark">
        <h2 id="visit-title" className="title-2">
          {title}
        </h2>
        <p className="lead mt-4">{text}</p>
        <div className="actions mt-7">
          <Link href="/admissions/schedule-visit" className="btn btn-primary">
            Schedule a visit
          </Link>
          <Link href={secondary.href} className="btn btn-line">
            {secondary.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
