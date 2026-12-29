import type { ReactNode } from "react";
import { Photo } from "@/components/Photo";
import { picture } from "@/lib/media";

/**
 * A photograph that runs off one side of the page, with a solid slab laid over its other side for
 * the words. `side` is where the slab stands on a wide screen; on a phone it overlaps the foot of
 * the photograph.
 */
export function Spread({
  photo,
  side = "right",
  tone = "blue",
  as: Tag = "section",
  priority = false,
  id,
  labelledBy,
  children,
}: {
  photo: string;
  side?: "left" | "right";
  tone?: "blue" | "burgundy" | "green" | "yellow" | "white";
  as?: "section" | "header" | "article";
  priority?: boolean;
  id?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  const dark = tone === "blue" || tone === "burgundy" || tone === "green";
  return (
    <Tag id={id} className="spread" data-side={side} aria-labelledby={labelledBy}>
      <Photo image={picture(photo)} sizes="(min-width: 64rem) 66vw, 100vw" className="spread-photo" priority={priority} />
      <div className={dark ? "spread-slab on-dark" : "spread-slab"} data-tone={tone}>
        {children}
      </div>
    </Tag>
  );
}
