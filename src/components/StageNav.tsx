import Link from "next/link";
import { stages, type StageSlug } from "@/content/academics";

/** Moves a parent between the four stages from the foot of each stage page. */
export function StageNav({ current }: { current: StageSlug }) {
  return (
    <nav aria-label="Other learning stages" className="wrap section-tight">
      <h2 className="title-3">Other stages</h2>
      <ul className="index-list mt-5 grid sm:grid-cols-3 sm:gap-x-6">
        {stages
          .filter((stage) => stage.slug !== current)
          .map((stage) => (
            <li key={stage.slug}>
              <Link href={`/academics/${stage.slug}`} className="link-arrow">
                {stage.name}
              </Link>
              <span className="small block text-muted">{stage.grades}</span>
            </li>
          ))}
      </ul>
    </nav>
  );
}
