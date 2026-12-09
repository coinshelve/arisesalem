import Link from "next/link";
import type { CSSProperties } from "react";
import { Photo } from "@/components/Photo";
import type { Picture } from "@/lib/media";
import { reveal } from "@/lib/motion";

export type Strand = {
  key: "studies" | "skills" | "sports";
  name: string;
  hint: string;
  /** The colour of this part's side of the cube in the opening */
  tone: "blue" | "green" | "yellow";
  photos: Array<{ image: Picture; caption: string }>;
  text: string[];
  href: string;
  link: string;
};

/**
 * Studies, Skills and Sports, each with what it covers and three photographs on a folded leaflet in
 * the colour of its side of the cube in the opening. Everything is in view from the start. The
 * leaflet opens as it scrolls in, and lies flat under the mouse with the photograph pointed at
 * lifted towards the reader.
 */
export function StrandRows({ strands }: { strands: Strand[] }) {
  return (
    <div className="strands">
      {strands.map((strand) => (
        <section key={strand.key} className="strand" data-tone={strand.tone} aria-labelledby={`strand-${strand.key}`}>
          <div className="strand-head">
            <h3 id={`strand-${strand.key}`} className="strand-word" {...reveal("rise")}>
              {strand.name}
            </h3>
            <p className="strand-hint">{strand.hint}</p>
          </div>
          <div className="leaflet" {...reveal("leaflet")}>
            {strand.photos.map(({ image, caption }, index) => (
              <figure key={image.id} className="leaf" style={{ "--i": index } as CSSProperties}>
                <Photo image={image} sizes="(min-width: 64rem) 19vw, 31vw" reveal={false} />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
          <div className="strand-body">
            {strand.text.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <Link href={strand.href} className="link-arrow">
              {strand.link}
            </Link>
          </div>
        </section>
      ))}
    </div>
  );
}
