import { Photo } from "@/components/Photo";
import { picture } from "@/lib/media";

/**
 * Two rows of photographs that drift in opposite directions as the page scrolls.
 * Decorative: the links beside it carry the meaning, so the rows are hidden from
 * assistive technology. Without scroll-linked animation the rows simply sit still.
 */
export function FilmStrip({ rows }: { rows: string[][] }) {
  return (
    <div className="film" aria-hidden="true">
      {rows.map((row, index) => (
        <div key={index} className="film-row" data-direction={index % 2 ? "right" : "left"}>
          {row.map((id) => (
            <Photo
              key={id}
              image={picture(id)}
              sizes="(min-width: 64rem) 26rem, 70vw"
              alt=""
              reveal={false}
              className="film-photo"
            />
          ))}
        </div>
      ))}
    </div>
  );
}
