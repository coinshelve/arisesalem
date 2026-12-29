import Link from "next/link";
import type { CSSProperties } from "react";
import { Photo } from "@/components/Photo";
import type { StageSlug } from "@/content/academics";
import type { Picture } from "@/lib/media";
import { reveal } from "@/lib/motion";

export type StagePanel = {
  slug: StageSlug;
  name: string;
  grades: string;
  entry: string;
  facts: string[];
  image: Picture;
};

/**
 * The four stages with everything about each one on show. On wide screens they stand side by side
 * and the photographs get taller from the first stage to the last, as the children do. On narrow
 * screens they stack.
 */
export function StageRow({ stages }: { stages: StagePanel[] }) {
  return (
    <ol className="stage-row" {...reveal("stagger")}>
      {stages.map((stage, index) => (
        <li key={stage.slug} className="stage-panel" style={{ "--i": index } as CSSProperties}>
          <Photo image={stage.image} sizes="(min-width: 40rem) 50vw, 100vw" alt="" reveal={false} />
          <p className="stage-panel-grades">{stage.grades}</p>
          <h3 className="stage-panel-name">
            <Link href={`/academics/${stage.slug}`}>{stage.name}</Link>
          </h3>
          <ul className="stage-panel-facts">
            {stage.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <p className="stage-panel-entry">{stage.entry}</p>
        </li>
      ))}
    </ol>
  );
}
