import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClickToLoad } from "@/components/ClickToLoad";
import { Photo } from "@/components/Photo";
import { VisitBand } from "@/components/VisitBand";
import { infrastructure, inspectionVideos, staff } from "@/content/disclosure";
import { addressLines, school } from "@/content/school";
import { external } from "@/lib/links";
import { picture } from "@/lib/media";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Campus: Classrooms, Labs, Sport and Transport",
  description:
    "The ARISE campus in Kuranguchavadi, Salem: classrooms, science and computer laboratories, library, sports spaces, school transport and safety certificates.",
  path: "/campus",
  social: "campus",
});

const places = [
  ["classrooms", "Classrooms"],
  ["laboratories", "Laboratories"],
  ["library", "Library"],
  ["sport", "Sport"],
  ["transport", "Transport"],
  ["wellbeing", "Wellbeing and safety"],
  ["figures", "Facts and videos"],
];

export default function CampusPage() {
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs trail={[{ name: "Campus", path: "/campus" }]} />
      </div>

      {/* Grounded: the heading sits on the page, the building fills the width below it. */}
      <header>
        <div className="wrap section-tight">
          <div className="open-split-head">
            <h1 className="title-1">The campus</h1>
            <p className="lead mt-5 lg:mt-0">
              On Perumal Malai Adivaram Road in Kuranguchavadi, with a courtyard at the centre and hills behind the
              playing ground.
            </p>
          </div>
          <nav aria-label="On this page" className="mt-8">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {places.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-link inline-block py-1">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <Photo
          image={picture("expo-youngest-performers")}
          sizes="100vw"
          className="aspect-[4/3] md:aspect-[21/9]"
          priority
        />
      </header>

      <section id="classrooms" className="section wrap row" aria-labelledby="classrooms-title">
        <figure>
          <Photo image={picture("campus-classroom")} sizes="(min-width: 52rem) 55vw, 100vw" className="ratio-3x2" />
        </figure>
        <div>
          <h2 id="classrooms-title" className="title-2">
            Classrooms
          </h2>
          <p className="mt-4">
            The school has 28 classrooms of 47 square metres each. Lessons use smart boards and digital tools.
          </p>
          <figure className="mt-8 max-w-[24rem]">
            <Photo image={picture("campus-classroom-corridor")} sizes="(min-width: 52rem) 24rem, 100vw" className="ratio-4x3" />
          </figure>
        </div>
      </section>

      <section id="laboratories" className="section on-white" aria-labelledby="labs-title">
        <div className="wrap">
          <div className="columns">
            <h2 id="labs-title" className="title-2">
              Science and computer laboratories
            </h2>
            <div className="prose">
              <p>
                The school has 6 laboratories, including computer labs, of 58 square metres each. Physics, chemistry,
                biology and mathematics are practised as well as read.
              </p>
              <p>
                <Link href="/gallery/science-and-computing" className="link-arrow">
                  Photographs from the laboratories
                </Link>
              </p>
            </div>
          </div>
          <div className="mt-10 grid gap-x-5 gap-y-8 md:grid-cols-12">
            <figure className="md:col-span-7">
              <Photo image={picture("campus-science-laboratory")} sizes="(min-width: 52rem) 58vw, 100vw" className="ratio-3x2" />
            </figure>
            <figure className="md:col-span-5 md:self-end">
              <Photo image={picture("physics-lab-group-practical")} sizes="(min-width: 52rem) 42vw, 100vw" className="ratio-4x3" />
            </figure>
          </div>
        </div>
      </section>

      <div className="section wrap grid gap-14 md:grid-cols-2 md:gap-20">
        <section id="library" aria-labelledby="library-title">
          <h2 id="library-title" className="title-2">
            Library
          </h2>
          <p className="mt-4">
            Books and e-resources for reading, research and independent study. Library periods are part of the primary and
            secondary timetables.
          </p>
        </section>
        <section id="transport" aria-labelledby="transport-title">
          <h2 id="transport-title" className="title-2">
            School transport
          </h2>
          <p className="mt-4">
            School vehicles are GPS enabled. Before you apply, ask the office whether a route serves your area and where
            it stops.
          </p>
          <p className="mt-5">
            <a href={school.enquiries.phoneHref} className="link-arrow">
              Call {school.enquiries.phoneDisplay}
            </a>
          </p>
        </section>
      </div>

      <section id="sport" className="section on-mist" aria-labelledby="sport-title">
        <div className="wrap">
          <div className="columns">
            <h2 id="sport-title" className="title-2">
              Space to move
            </h2>
            <div className="prose">
              <p>
                An open playing ground for martial arts and athletics, a courtyard with a stage and play equipment for
                the youngest classes, and a hall for yoga and chess.
              </p>
              <p>
                <Link href="/life-at-arise/sports" className="link-arrow">
                  Sport at ARISE
                </Link>
              </p>
            </div>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
            <figure className="col-span-2 md:col-span-1">
              <Photo image={picture("silambam-class-under-trees")} sizes="(min-width: 52rem) 33vw, 100vw" className="ratio-3x2" />
            </figure>
            <figure className="md:mt-10">
              <Photo image={picture("courtyard-morning-stretch")} sizes="(min-width: 52rem) 33vw, 50vw" className="ratio-3x2" />
            </figure>
            <figure className="md:mt-20">
              <Photo image={picture("yoga-hall-instructor")} sizes="(min-width: 52rem) 33vw, 50vw" className="ratio-3x2" />
            </figure>
          </div>
        </div>
      </section>

      <section id="wellbeing" className="section wrap columns" aria-labelledby="wellbeing-title">
        <h2 id="wellbeing-title" className="title-2">
          Wellbeing and safety
        </h2>
        <dl className="index-list">
          <div>
            <dt className="title-3 font-serif">Counselling and learning support</dt>
            <dd className="mt-1">
              The staff includes {staff.counsellors} counsellor and wellness teacher and {staff.specialEducators} special
              educators.
            </dd>
          </div>
          <div>
            <dt className="title-3 font-serif">Certificates you can read</dt>
            <dd className="mt-1">
              Building stability, fire safety, sanitary and drinking water test certificates are published in the{" "}
              <Link href="/resources/mandatory-public-disclosure#documents" className="text-link">
                mandatory public disclosure
              </Link>
              .
            </dd>
          </div>
          <div>
            <dt className="title-3 font-serif">On campus</dt>
            <dd className="mt-1">Students wear full uniform with an identity card. Mobile phones and electronic devices are not allowed.</dd>
          </div>
        </dl>
      </section>

      <section id="figures" className="section on-white" aria-labelledby="figures-title">
        <div className="wrap columns">
          <div>
            <h2 id="figures-title" className="title-2">
              Facts and inspection videos
            </h2>
            <p className="lead mt-4">As published for CBSE.</p>
          </div>
          <div>
            <div className="table-scroll">
              <table className="table">
                <caption className="sr-only">School infrastructure</caption>
                <tbody>
                  {infrastructure.map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row" className="font-normal text-muted">
                        {label}
                      </th>
                      <td className="font-semibold">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {inspectionVideos.map((video) => (
                <ClickToLoad
                  key={video.id}
                  src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
                  title={video.title}
                  action="Play video"
                  fallbackHref={`https://www.youtube.com/watch?v=${video.id}`}
                  fallbackLabel="This video on YouTube"
                  note="Nothing loads from YouTube until the video starts."
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section wrap row row-flip" aria-labelledby="find-title">
        <Photo image={picture("campus-building-and-play-area")} sizes="(min-width: 52rem) 35rem, 100vw" className="ratio-4x3 max-w-[35rem]" />
        <div>
          <h2 id="find-title" className="title-2">
            Where the school is
          </h2>
          <address className="lead mt-4 not-italic">
            {addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <div className="actions mt-7">
            <a href={school.map.directionsHref} className="btn btn-blue" {...external}>
              Directions on Google Maps
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link href="/contact" className="btn btn-line">
              Contact details
            </Link>
          </div>
        </div>
      </section>

      <VisitBand />
    </>
  );
}
