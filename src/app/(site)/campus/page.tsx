import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClickToLoad } from "@/components/ClickToLoad";
import { Photo } from "@/components/Photo";
import { SchoolMap } from "@/components/home/SchoolMap";
import { VisitBand } from "@/components/VisitBand";
import { inspectionVideos, staff } from "@/content/disclosure";
import { picture } from "@/lib/media";
import { reveal } from "@/lib/motion";
import { pageMetadata } from "@/lib/seo";
import { loadFrame } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Campus: Classrooms, Labs, Sport and Transport",
  description:
    "The ARISE campus in Kuranguchavadi, Salem: 28 classrooms, six science and computer laboratories, library, sports spaces, school transport and safety certificates.",
  path: "/campus",
  social: "campus",
});

export default async function CampusPage() {
  const { reach } = await loadFrame();
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Campus", path: "/campus" }]} />
      </div>

      {/* The heading stands on a slab laid over the courtyard, with the size of the place in three figures */}
      <header className="spread" data-side="left">
        <Photo image={picture("expo-youngest-performers")} sizes="100vw" className="spread-photo" priority />
        <div className="spread-slab on-dark">
          <h1 className="title-1">The campus</h1>
          <p className="mt-3">A courtyard at the centre, six laboratories, and hills behind the playing ground.</p>
          <dl className="spread-figures">
            <div>
              <dt>Square metres of campus</dt>
              <dd>8,900</dd>
            </div>
            <div>
              <dt>Classrooms</dt>
              <dd>28</dd>
            </div>
            <div>
              <dt>Laboratories</dt>
              <dd>6</dd>
            </div>
          </dl>
        </div>
      </header>

      {/* The rooms as a plan: each photograph a room, its name on the wall */}
      <section className="section wrap" aria-labelledby="rooms-title">
        <h2 id="rooms-title" className="title-2">
          Room by room
        </h2>
        <div className="rooms mt-7" {...reveal("stagger")}>
          <figure id="laboratories" className="room room-wide">
            <Photo image={picture("campus-science-laboratory")} sizes="(min-width: 52rem) 60vw, 100vw" reveal={false} />
            <figcaption data-tone="blue">
              <h3>Laboratories</h3>
              <p>Physics, chemistry, biology and computers, 58 square metres each.</p>
            </figcaption>
          </figure>
          <figure id="classrooms" className="room">
            <Photo image={picture("campus-classroom")} sizes="(min-width: 52rem) 40vw, 100vw" reveal={false} />
            <figcaption data-tone="yellow">
              <h3>Classrooms</h3>
              <p>47 square metres each, with smart boards.</p>
            </figcaption>
          </figure>
          <figure className="room">
            <Photo image={picture("courtyard-morning-stretch")} sizes="(min-width: 52rem) 40vw, 100vw" reveal={false} />
            <figcaption data-tone="green">
              <h3>Courtyard and play area</h3>
              <p>A stage, and play equipment for the youngest classes.</p>
            </figcaption>
          </figure>
          <figure id="sport" className="room room-wide">
            <Photo image={picture("silambam-class-under-trees")} sizes="(min-width: 52rem) 60vw, 100vw" reveal={false} />
            <figcaption data-tone="burgundy">
              <h3>Playing ground</h3>
              <p>
                Open ground for martial arts and athletics.{" "}
                <Link href="/life-at-arise/sports" className="text-link">
                  Sport at ARISE
                </Link>
              </p>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section on-mist" aria-labelledby="looked-after-title">
        <div className="wrap">
          <h2 id="looked-after-title" className="title-2">
            Looked after, all day
          </h2>
          <dl className="keys mt-7">
            <div id="transport">
              <dt>School transport</dt>
              <dd>
                <span className="key-figure">GPS in every vehicle</span>
                Ask whether a route serves your area:{" "}
                <a href={reach.phone.href} className="text-link">
                  {reach.phone.display}
                </a>
                .
              </dd>
            </div>
            <div id="wellbeing">
              <dt>Counselling and learning support</dt>
              <dd>
                <span className="key-figure">
                  {staff.counsellors} counsellor, {staff.specialEducators} special educators
                </span>
                On the staff, for every class.
              </dd>
            </div>
            <div id="library">
              <dt>Library</dt>
              <dd>
                <span className="key-figure">On the timetable</span>
                Books and e-resources, with library periods in the primary and secondary weeks.
              </dd>
            </div>
            <div>
              <dt>Safety certificates</dt>
              <dd>
                <span className="key-figure">Open to read</span>
                Building, fire, sanitary and drinking water certificates are in the{" "}
                <Link href="/resources/mandatory-public-disclosure#documents" className="text-link">
                  public disclosure
                </Link>
                .
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section id="figures" className="section wrap" aria-labelledby="figures-title">
        <div className="line-head">
          <h2 id="figures-title" className="title-2">
            Filmed for the CBSE inspection
          </h2>
          <p>
            <Link href="/resources/mandatory-public-disclosure#infrastructure" className="link-arrow">
              Every measurement, as filed
            </Link>
          </p>
        </div>
        <div className="inspection-films">
          {inspectionVideos.map((video) => (
            <ClickToLoad
              key={video.id}
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
              title={video.title}
              action="Play video"
              fallbackHref={`https://www.youtube.com/watch?v=${video.id}`}
              fallbackLabel="On YouTube"
              poster={<Photo image={picture(video.poster)} sizes="(min-width: 52rem) 50vw, 100vw" reveal={false} />}
            />
          ))}
        </div>
      </section>

      <SchoolMap />

      <VisitBand />
    </>
  );
}
