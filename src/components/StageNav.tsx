import Link from "next/link";
import type { CSSProperties } from "react";
import { stages, type StageSlug } from "@/content/academics";

/**
 * The four stages as the stairs a child climbs, at the foot of each stage page: the one being
 * read is marked, the others are links.
 */
export function StageNav({ current }: { current: StageSlug }) {
  return (
    <nav aria-label="All learning stages" className="stairs on-dark">
      <div className="wrap">
        <ol>
          {stages.map((stage, index) => {
            const words = (
              <>
                <span className="stair-name">{stage.name}</span>
                <span className="stair-grades">{stage.grades}</span>
              </>
            );
            return (
              <li key={stage.slug} className="stair" style={{ "--i": index } as CSSProperties} data-current={stage.slug === current ? "" : undefined}>
                {stage.slug === current ? (
                  <span aria-current="page">{words}</span>
                ) : (
                  <Link href={`/academics/${stage.slug}`}>{words}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
