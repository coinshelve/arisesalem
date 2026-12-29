import type { CSSProperties, ReactNode } from "react";
import { admissionSteps } from "@/content/admissions";
import { reveal } from "@/lib/motion";

/**
 * How admission works, in five headings: a staircase of solid blocks with the words on them. On
 * a phone the same stairs lie on their side, each bar longer than the one above.
 */
export function AdmissionPath({ children }: { children?: ReactNode }) {
  return (
    <section className="path on-dark" aria-labelledby="path-title">
      <div className="wrap">
        <h2 id="path-title" className="title-1" {...reveal("rise")}>
          How admission works
        </h2>
        <ol className="path-steps" {...reveal("stagger")}>
          {admissionSteps.map((title, index) => (
            <li key={title} className="path-step" style={{ "--i": index } as CSSProperties}>
              <span className="path-number" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="path-title">{title}</h3>
            </li>
          ))}
        </ol>
        {children}
      </div>
    </section>
  );
}
