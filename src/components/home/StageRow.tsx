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
 * The four stages side by side. On wide screens the panel under the pointer or the
 * keyboard opens out; everything works without JavaScript because it is all CSS.
 * On narrow screens the panels stack with every detail showing.
 */
export function StageRow({ stages }: { stages: StagePanel[] }) {
  return (
    <ol className="stage-row" {...reveal("stagger")}>
      {stages.map((stage, index) => (
        <li key={stage.slug} className="stage-panel" style={{ "--i": index } as CSSProperties}>
          <Photo image={stage.image} sizes="(min-width: 64rem) 50vw, (min-width: 40rem) 50vw, 100vw" alt="" reveal={false} />
          <div className="stage-panel-body">
            <p className="stage-panel-grades">{stage.grades}</p>
            <h3 className="stage-panel-name">
              <Link href={`/academics/${stage.slug}`}>{stage.name}</Link>
            </h3>
            <div className="stage-panel-more">
              <div>
                <ul>
                  {stage.facts.map((fact) => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
                <p className="stage-panel-entry">{stage.entry}</p>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
