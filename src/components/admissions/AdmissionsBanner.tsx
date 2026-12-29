import { Photo } from "@/components/Photo";
import { admissionsPhotos } from "@/content/admissions";
import { school } from "@/content/school";
import { picture } from "@/lib/media";
import type { Figure } from "@/lib/settings";

/** "Admissions Open 2027-28 · Pre-KG to Grade 12 · CBSE". The year moves on by itself each November. */
export function AdmissionsBanner({ start, open, as: Heading = "h1", id }: { start: number; open: boolean; as?: "h1" | "h2"; id: string }) {
  return (
    <div className="adm-banner on-yellow">
      <Heading id={id} className="wrap adm-banner-text">
        <span className="adm-banner-main">
          Admissions {open && "Open "}
          <span className="whitespace-nowrap">
            {start}-{String(start + 1).slice(2)}
          </span>
        </span>
        <span className="adm-banner-dot"> · </span>
        <span className="adm-banner-rest">
          Pre-KG to Grade&nbsp;12 · {school.board}
        </span>
      </Heading>
    </div>
  );
}

/** The school's two figures, set as solid blocks between two of its photographs. */
export function AdmissionStats({ figures, priority = false }: { figures: [Figure, Figure]; priority?: boolean }) {
  const [first, second] = figures;
  const block = (stat: Figure, tone: string) => (
    <div className="stat" data-tone={tone}>
      <p className="stat-figure">{stat.figure}</p>
      <p className="stat-label">{stat.label}</p>
    </div>
  );
  return (
    <div className="stats">
      {block(first, "white")}
      <Photo image={picture(admissionsPhotos.opening)} sizes="(min-width: 64rem) 28vw, 50vw" className="stats-photo" priority={priority} />
      {block(second, "green")}
      <Photo image={picture(admissionsPhotos.sport)} sizes="(min-width: 64rem) 28vw, 50vw" className="stats-photo" priority={priority} />
    </div>
  );
}
