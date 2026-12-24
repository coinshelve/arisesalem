/**
 * The admissions campaign: the dated facts the school sets in the admin panel (/admin) and the
 * Admissions page shows. A last date to apply, the seats left in each class, a fee offer and an
 * open day.
 *
 * Two rules keep the page honest. Nothing here is invented: every value starts empty and an
 * empty value is left off the page. And nothing outlives its date: a last date, an offer or an
 * open day that has passed, and seat numbers nobody has confirmed for a month, drop off the page
 * by themselves (campaignView below), so an old claim is never left standing.
 *
 * Plain functions with no imports, so the pages, the admin panel and the site test all use the
 * same rules.
 */

/** Every class, in order. The same names as enquiryGrades in src/content/academics.ts. */
export const classNames = [
  "Pre KG",
  "LKG",
  "UKG",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
] as const;

export const seatStates = ["open", "few", "waitlist", "full"] as const;
export type SeatState = (typeof seatStates)[number];

/** How each state is said on the page and in the admin panel. */
export const seatStateNames: Record<SeatState, string> = {
  open: "Seats open",
  few: "Few seats left",
  waitlist: "Waiting list",
  full: "Full",
};

export type SeatEntry = {
  /** Empty when the school has said nothing about this class: it is then left off the board. */
  state: SeatState | "";
  /** Seats still free, when the school gives a number. */
  left: number | null;
};

export type Campaign = {
  /** Whether admissions are open. Off, the page keeps its plain opening and shows none of the rest. */
  open: boolean;
  /** One short line the school wants read first, such as the day of an entrance test. */
  notice: string;
  /** The last day to apply (YYYY-MM-DD), or empty. */
  lastDate: string;
  /** What the last date is the last date for. */
  lastDateLabel: string;
  seats: Record<string, SeatEntry>;
  /** The day the seat numbers were last confirmed (YYYY-MM-DD). Set by the admin panel. */
  seatsOn: string;
  offer: { title: string; detail: string; until: string };
  openDay: { title: string; date: string; time: string; detail: string };
  /** When the admin panel last saved, as an ISO time. Empty until the first save. */
  savedAt: string;
};

export const campaignLimits = {
  notice: 140,
  lastDateLabel: 60,
  offerTitle: 70,
  offerDetail: 220,
  openDayTitle: 70,
  openDayTime: 40,
  openDayDetail: 220,
  seatsLeft: 999,
  /** Seat numbers older than this many days are no longer shown. */
  seatsFreshDays: 30,
  /** The admin panel starts warning at this age. */
  seatsWarnDays: 14,
  /** How far ahead a date may be set. */
  daysAhead: 400,
} as const;

export const defaultLastDateLabel = "Last date to apply";

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar day written YYYY-MM-DD. */
export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !dayPattern.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Whole days from one day to another: 0 for the same day, negative when `to` is earlier. */
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export function addDays(day: string, count: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

const dayFormat = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...options });
const at = (day: string) => new Date(`${day}T00:00:00Z`);

/** "Saturday, 31 January 2027" */
export const longDay = (day: string) => dayFormat({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(at(day));
/** "31 January 2027" */
export const plainDay = (day: string) => dayFormat({ day: "numeric", month: "long", year: "numeric" }).format(at(day));
/** "31 January" */
export const shortDay = (day: string) => dayFormat({ day: "numeric", month: "long" }).format(at(day));
/** The parts of a day, for a calendar leaf: weekday, day of the month, month and year. */
export function dayParts(day: string) {
  return {
    weekday: dayFormat({ weekday: "long" }).format(at(day)),
    day: dayFormat({ day: "numeric" }).format(at(day)),
    month: dayFormat({ month: "long" }).format(at(day)),
    year: dayFormat({ year: "numeric" }).format(at(day)),
  };
}

/** "37 days left", "Tomorrow is the last day", "Today is the last day". */
export function daysLeftText(days: number) {
  if (days <= 0) return "Today is the last day";
  if (days === 1) return "Tomorrow is the last day";
  return `${days} days left`;
}

/** "in 12 days", "tomorrow", "today": how far off a day is. */
export function daysAwayText(days: number) {
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}

/** Plain text on one line: no control characters, runs of space closed up, and no em dash (the site uses none). */
function line(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ")
    .replace(/\s*[\u2014\u2015]\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
}

const day = (value: unknown) => (isDay(value) ? value : "");

function seatCount(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const number = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isInteger(number) || number < 0 || number > campaignLimits.seatsLeft) return null;
  return number;
}

const record = (value: unknown) => (value && typeof value === "object" ? (value as Record<string, unknown>) : {});

export function emptyCampaign(): Campaign {
  return {
    open: true,
    notice: "",
    lastDate: "",
    lastDateLabel: defaultLastDateLabel,
    seats: Object.fromEntries(classNames.map((name) => [name, { state: "", left: null }])),
    seatsOn: "",
    offer: { title: "", detail: "", until: "" },
    openDay: { title: "", date: "", time: "", detail: "" },
    savedAt: "",
  };
}

/**
 * Turns anything (a stored file, a submitted form) into a complete, clean campaign. Unknown
 * properties are dropped, text is cut to length, and a value that is not what it should be
 * becomes empty. It never throws.
 */
export function readCampaign(raw: unknown): Campaign {
  const data = record(raw);
  const seatsIn = record(data.seats);
  const offer = record(data.offer);
  const openDay = record(data.openDay);

  const seats: Campaign["seats"] = {};
  for (const name of classNames) {
    const entry = record(seatsIn[name]);
    const left = seatCount(entry.left);
    let state: SeatState | "" = (seatStates as readonly string[]).includes(entry.state as string) ? (entry.state as SeatState) : "";
    // A number on its own says enough: some seats are open, none means the class is full.
    if (!state && left !== null) state = left === 0 ? "full" : "open";
    seats[name] = { state, left };
  }

  return {
    open: data.open !== false,
    notice: line(data.notice, campaignLimits.notice),
    lastDate: day(data.lastDate),
    lastDateLabel: line(data.lastDateLabel, campaignLimits.lastDateLabel) || defaultLastDateLabel,
    seats,
    seatsOn: day(data.seatsOn),
    offer: {
      title: line(offer.title, campaignLimits.offerTitle),
      detail: line(offer.detail, campaignLimits.offerDetail),
      until: day(offer.until),
    },
    openDay: {
      title: line(openDay.title, campaignLimits.openDayTitle),
      date: day(openDay.date),
      time: line(openDay.time, campaignLimits.openDayTime),
      detail: line(openDay.detail, campaignLimits.openDayDetail),
    },
    savedAt: typeof data.savedAt === "string" && !Number.isNaN(Date.parse(data.savedAt)) ? data.savedAt : "",
  };
}

export type CampaignErrors = Record<string, string>;

/** The field a class's seats are reported under. */
export const seatField = (name: string) => `seats-${classNames.indexOf(name as (typeof classNames)[number])}`;

/**
 * What the admin panel refuses to save, by field. The rule throughout: a date must still be to
 * come, and the seat numbers must not contradict themselves.
 */
export function checkCampaign(campaign: Campaign, today: string): CampaignErrors {
  const errors: CampaignErrors = {};
  const horizon = addDays(today, campaignLimits.daysAhead);
  const future = (value: string, field: string, what: string) => {
    if (!value) return;
    if (value < today) errors[field] = `${what} has passed. Choose today or a later day, or clear it.`;
    else if (value > horizon) errors[field] = `${what} is more than a year away. Check the year.`;
  };

  future(campaign.lastDate, "lastDate", "That last date");

  for (const name of classNames) {
    const { state, left } = campaign.seats[name];
    if (left === null) continue;
    if (left > 0 && (state === "full" || state === "waitlist")) {
      errors[seatField(name)] = `${name}: a class that is full or has a waiting list cannot also show seats left. Clear the number or change the status.`;
    } else if (left === 0 && (state === "open" || state === "few")) {
      errors[seatField(name)] = `${name}: with no seats left, choose Waiting list or Full.`;
    }
  }

  const { offer, openDay } = campaign;
  if (!offer.title && (offer.detail || offer.until)) errors.offerTitle = "Give the offer a title, or clear its other boxes.";
  future(offer.until, "offerUntil", "The offer's last day");

  if (!openDay.date && (openDay.title || openDay.time || openDay.detail)) errors.openDayDate = "Choose the day of the open day, or clear its other boxes.";
  future(openDay.date, "openDayDate", "That open day");

  return errors;
}

export type SeatLine = { name: string; state: SeatState; left: number | null };

export type CampaignView = {
  open: boolean;
  notice: string;
  deadline: { date: string; label: string } | null;
  seats: { on: string; classes: SeatLine[] } | null;
  offer: { title: string; detail: string; until: string } | null;
  openDay: { title: string; date: string; time: string; detail: string } | null;
};

const seatLines = (campaign: Campaign): SeatLine[] =>
  classNames.flatMap((name) => {
    const { state, left } = campaign.seats[name];
    return state ? [{ name, state, left }] : [];
  });

/** How many days old the seat numbers are, or null when they have never been confirmed. */
export function seatsAge(campaign: Campaign, today: string) {
  return campaign.seatsOn ? daysBetween(campaign.seatsOn, today) : null;
}

/**
 * What the page shows on a given day. Anything whose day has passed is left out, and so are seat
 * numbers that were last confirmed too long ago.
 */
export function campaignView(campaign: Campaign, today: string): CampaignView {
  if (!campaign.open) return { open: false, notice: "", deadline: null, seats: null, offer: null, openDay: null };

  const lines = seatLines(campaign);
  const age = seatsAge(campaign, today);
  const seatsFresh = age !== null && age >= 0 && age <= campaignLimits.seatsFreshDays;

  return {
    open: true,
    notice: campaign.notice,
    deadline: campaign.lastDate && campaign.lastDate >= today ? { date: campaign.lastDate, label: campaign.lastDateLabel } : null,
    seats: lines.length > 0 && seatsFresh ? { on: campaign.seatsOn, classes: lines } : null,
    offer: campaign.offer.title && (!campaign.offer.until || campaign.offer.until >= today) ? { ...campaign.offer } : null,
    openDay: campaign.openDay.date && campaign.openDay.date >= today ? { ...campaign.openDay } : null,
  };
}

/** "12 seats left", "1 seat left", or the name of the state when no number is given. */
export function seatText({ state, left }: { state: SeatState; left: number | null }) {
  if (left !== null && left > 0) return `${left} ${left === 1 ? "seat" : "seats"} left`;
  return seatStateNames[state];
}

export type ReportLine = { part: string; shown: boolean; text: string };

/** For the admin panel: each part of the campaign, whether parents see it today, and why. */
export function campaignReport(campaign: Campaign, today: string): ReportLine[] {
  const view = campaignView(campaign, today);
  const lines = seatLines(campaign);
  const age = seatsAge(campaign, today);

  const seats: ReportLine = (() => {
    if (lines.length === 0) return { part: "Seats", shown: false, text: "No class has a status yet." };
    if (!view.seats) {
      return {
        part: "Seats",
        shown: false,
        text:
          age === null
            ? "Not shown: the numbers have not been confirmed."
            : `Not shown: last confirmed ${age} days ago. Confirm them again to show them.`,
      };
    }
    const count = `${lines.length} ${lines.length === 1 ? "class" : "classes"}, confirmed ${plainDay(campaign.seatsOn)}.`;
    const due = campaignLimits.seatsFreshDays - (age ?? 0);
    return { part: "Seats", shown: true, text: (age ?? 0) >= campaignLimits.seatsWarnDays ? `${count} They come off the page in ${due} days unless confirmed again.` : count };
  })();

  return [
    { part: "Admissions", shown: campaign.open, text: campaign.open ? "Shown as open." : "Shown without the opening notice, the dates or the seats." },
    {
      part: "Notice",
      shown: Boolean(view.notice),
      text: view.notice ? view.notice : campaign.notice ? "Not shown while admissions are marked closed." : "None.",
    },
    {
      part: "Last date",
      shown: Boolean(view.deadline),
      text: view.deadline
        ? `${longDay(campaign.lastDate)}. ${daysLeftText(daysBetween(today, campaign.lastDate))}.`
        : campaign.lastDate
          ? campaign.open
            ? `Not shown: ${plainDay(campaign.lastDate)} has passed.`
            : "Not shown while admissions are marked closed."
          : "None. The page counts the weeks to the first day of school.",
    },
    campaign.open ? seats : { ...seats, shown: false },
    {
      part: "Fee offer",
      shown: Boolean(view.offer),
      text: view.offer
        ? `${campaign.offer.title}${campaign.offer.until ? `, until ${plainDay(campaign.offer.until)}` : ", with no end date"}.`
        : campaign.offer.title
          ? campaign.open
            ? `Not shown: it ended on ${plainDay(campaign.offer.until)}.`
            : "Not shown while admissions are marked closed."
          : "None.",
    },
    {
      part: "Open day",
      shown: Boolean(view.openDay),
      text: view.openDay
        ? `${longDay(campaign.openDay.date)}${campaign.openDay.time ? `, ${campaign.openDay.time}` : ""}.`
        : campaign.openDay.date
          ? campaign.open
            ? `Not shown: ${plainDay(campaign.openDay.date)} has passed.`
            : "Not shown while admissions are marked closed."
          : "None.",
    },
  ];
}

/**
 * Example values for a preview copy of the site, so a design can be reviewed before the school
 * has entered anything. Used only where the page also says, in words, that they are examples
 * (see src/lib/campaign-store.ts): never on the public site.
 */
export function sampleCampaign(today: string): Campaign {
  const campaign = emptyCampaign();
  /** The first Saturday at least this many days off: the office is open, and families are free. */
  const saturdayFrom = (days: number) => {
    let candidate = addDays(today, days);
    while (at(candidate).getUTCDay() !== 6) candidate = addDays(candidate, 1);
    return candidate;
  };
  const seats: Array<[string, SeatState, number | null]> = [
    ["Pre KG", "open", 18],
    ["LKG", "few", 6],
    ["UKG", "few", 4],
    ["Grade 1", "open", 14],
    ["Grade 3", "open", null],
    ["Grade 6", "few", 3],
    ["Grade 9", "waitlist", null],
    ["Grade 10", "full", null],
    ["Grade 11", "open", 22],
  ];
  for (const [name, state, left] of seats) campaign.seats[name] = { state, left };
  return {
    ...campaign,
    notice: "Entrance assessment for Grades 2 to 9 is held every Saturday at 10 am.",
    lastDate: saturdayFrom(35),
    seatsOn: today,
    offer: { title: "Registration fee waived", detail: "For families who register before the date below.", until: saturdayFrom(14) },
    openDay: { title: "Campus open day", date: saturdayFrom(8), time: "10 am to 1 pm", detail: "Classrooms, laboratories and the ground are open, and teachers from each stage are there to answer questions." },
  };
}
