/**
 * The photo gallery. Albums follow the categories on the previous website's gallery,
 * gathered into six groups. To add a photograph: see README, "Photographs".
 */

export type Album = { title: string; photos: string[] };

export type GalleryGroup = {
  slug: string;
  title: string;
  intro: string;
  cover: string;
  albums: Album[];
};

const list = (prefix: string, names: string) => names.split(" ").map((name) => `${prefix}-${name}`);

export const gallery: GalleryGroup[] = [
  {
    slug: "sports-and-skill-expo",
    title: "Sports and Skill Expo",
    intro: "March past, torch and oath, displays by every age group and the medal ceremony.",
    cover: "sports-torch-handover",
    albums: [
      {
        title: "March past and opening",
        photos: [
          "march-past-drum-major",
          ...list("expo", "march-past band-on-the-path marching-drummers emerald-house ruby-house scouts-salute band-in-courtyard flag-unfurled"),
          "sports-torch-handover",
          ...list("expo", "flame-lighting house-oath"),
        ],
      },
      {
        title: "Displays",
        photos: list(
          "expo",
          "green-ball-drill blue-ball-drill youngest-performers pom-pom-routine hoop-dance hoop-formation flower-formation courtyard-display yoga-circle floor-splits karate-display martial-arts-stances martial-arts-demonstration high-kick pad-kick",
        ),
      },
      {
        title: "Medals and people",
        photos: [
          ...list("medals", "podium young-winners presentation group"),
          ...list("expo", "students-and-mascots staff-team"),
        ],
      },
    ],
  },
  {
    slug: "sports",
    title: "Sport",
    intro: "Karate, silambam, gymnastics, yoga, chess and sports day.",
    cover: "karate-front-kick",
    albums: [
      {
        title: "Karate",
        photos: list("karate", "front-kick class-open-ground wide-stance guard-position blocking-drill self-defence-drill pair-punch pair-kick"),
      },
      {
        title: "Silambam",
        photos: list("silambam", "practice-ground class-under-trees class-drill class-practice shaded-practice"),
      },
      {
        title: "Gymnastics",
        photos: list("gymnastics", "human-pyramid bridge handstand pyramid-with-coach team-splits"),
      },
      {
        title: "Yoga",
        photos: [
          ...list("yoga", "kneeling-breathing hall-instructor seated-meditation two-students"),
          ...list("courtyard", "morning-stretch exercise-class yoga-mats"),
        ],
      },
      {
        title: "Chess",
        photos: list("chess", "considering-a-move class-pairs class-concentration row-of-players in-the-hall hall-pairs"),
      },
      {
        title: "Sports day",
        photos: ["sports-day-house-march", "sports-day-red-carpet", "sports-torch-run", "kick-practice-on-court"],
      },
    ],
  },
  {
    slug: "science-and-computing",
    title: "Science, maths and computing",
    intro: "Physics, chemistry and biology practicals, the maths lab with the youngest classes and the computer lab.",
    cover: "chemistry-lab-two-students",
    albums: [
      { title: "Physics laboratory", photos: list("physics-lab", "circuit group-practical four-students") },
      {
        title: "Chemistry laboratory",
        photos: list("chemistry-lab", "two-students pair-measuring burette pouring-flask transfer titration-group test-tube dropper"),
      },
      { title: "Biology laboratory", photos: list("biology-lab", "microscopes microscope-pair specimen-jar chalk-lungs") },
      {
        title: "Maths with the youngest classes",
        photos: list("early-years", "teacher-and-children building-together linking-cubes number-wall classroom-table"),
      },
      { title: "Computer laboratory", photos: list("computer-lab", "headphones teacher-guiding row shared-screen senior-row") },
    ],
  },
  {
    slug: "arts-and-events",
    title: "Arts and events",
    intro: "ACE, the school band and Kindergarten Graduation Day.",
    cover: "ace-dance-ensemble",
    albums: [
      {
        title: "ACE 25",
        photos: [
          ...list("ace", "dance-ensemble band-in-uniform fairy-chorus folk-costumes jacket-dance wings-solo staff-on-stage"),
          "stage-folk-dance",
        ],
      },
      { title: "School band", photos: ["band-on-the-ground", "band-with-bass-drum"] },
      {
        title: "Graduation day",
        photos: list("graduation", "courtyard-stage line-in-gowns young-speaker performers class-photo"),
      },
    ],
  },
  {
    slug: "clubs-and-skills",
    title: "Clubs and skills",
    intro: "The science expo, hands-on activities, student leaders and Model United Nations.",
    cover: "science-expo-models",
    albums: [
      { title: "Science expo", photos: list("science-expo", "models stall transport-room space-costumes") },
      {
        title: "Skill development",
        photos: [
          "primary-students-with-books",
          "maths-charts-display",
          "maths-charts-class",
          ...list("sandwich-activity", "young-chef team preparing"),
        ],
      },
      {
        title: "Clubs and student leaders",
        photos: ["model-united-nations-delegation", "student-leaders-house-flags", "students-with-rosettes"],
      },
    ],
  },
  {
    slug: "campus",
    title: "Campus",
    intro: "The building, classrooms and laboratories.",
    cover: "campus-building-and-play-area",
    albums: [
      {
        title: "Around the school",
        photos: list("campus", "building-and-play-area classroom-corridor classroom science-laboratory evening-sign"),
      },
    ],
  },
];

export const groupBySlug = (slug: string) => gallery.find((group) => group.slug === slug);

export const photoCount = (group: GalleryGroup) => group.albums.reduce((sum, album) => sum + album.photos.length, 0);
