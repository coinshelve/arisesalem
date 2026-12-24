# Content register

Where every piece of content on the site came from, and what still needs the school's
confirmation. Nothing on the site was invented: when a fact could not be found, the site leaves it
out rather than guessing.

## Sources

| File | What it holds | Source |
| --- | --- | --- |
| `src/content/school.ts` | Name, affiliation number, address, enquiry and office contacts, office hours, principal, social links | arisesalem.com, audited 8 December 2026 |
| `src/content/school.ts` (`map.embedSrc`) | The school's place on Google Maps, satellite view, embedded on the home and contact pages and linked for directions elsewhere | Embed code supplied for this site, 8 December 2026 |
| `src/content/academics.ts` | Stages, subjects for each stage and class, senior secondary subject groups | arisesalem.com stage pages (`prekg-kg2`, `grade1-5`, `grade6-10`, `grade11-12`) and class pages |
| `src/content/admissions.ts` | Age rules, admission steps, documents to bring, appointment hours | School handbook 2025–26 (disclosure document C2) |
| `src/content/schoolDay.ts` | Bell schedule | School handbook 2025–26, C2 page 2 |
| `src/content/calendars/` (one file per school year; `year.ts` holds the types and the year-picking rule) | Every dated day of each school year, fee terms, attendance rule. New year: `docs/new-school-year.md` | School handbook 2025–26 (C2): the month-by-month planner on pages 35 to 44 for each day, the summary on pages 28 to 30 for how long each examination lasts. See "The 2025–26 calendar" below |
| `src/content/life.ts` | Clubs, skill programmes, events | School handbook 2025–26 and the previous website |
| `src/content/people.ts` | Chairman, correspondent, principal, advisor | School handbook 2025–26 and the Parents Teachers Association record (C2 and C4) |
| `src/content/voices.ts` | Four parent comments | Previous website, "What Our Parents Say", quoted without change (one repeated sentence dropped) |
| `src/content/disclosure.ts` | CBSE mandatory public disclosure: general information, documents, results, staffing, infrastructure | `public-disclosure.html` on arisesalem.com, transcribed figure for figure |
| `src/content/gallery.ts` | Gallery groups and albums | The previous website's gallery categories |
| `src/content/photos.json` | Every photograph, its description and crop | The school's own photographs from the previous website (see README, "Photographs") |
| `src/app/about/page.tsx` | History: A.R. Educational Trust, A.R. Matriculation School, renamed in 2023, affiliation 2024 to 2029 | arisesalem.com about page and the affiliation letter (B1) |
| The admissions campaign (not a file: kept by the admin panel) | The last date to apply, seats left in each class, a fee offer, an open day and the notice on the Admissions page | Entered by the school at `/admin`. Nothing is shown until the school enters it, and each part comes off when its day has passed (`docs/admin-panel.md`) |
| `src/content/admissions.ts` (`weekAtArise`) | The Studies, Skills and Sports summary on the Admissions page | This site's own stage, clubs and sport pages, shortened; the figures beside it are the disclosure's |
| `src/lib/messages.ts` | The first message each WhatsApp link starts with | Written for this site. The parent can change it before sending |

## Waiting on the school

Listed in order of urgency.

| # | What | Why it matters | Where to change it |
| --- | --- | --- | --- |
| 1 | **Masked copies of B2 (trust deed), B9 (lease deed) and C3 (SMC document)** | The originals on arisesalem.com show Aadhaar numbers, thumbprints, home addresses and personal phone numbers. They are public today and should be masked or replaced now, whatever happens to this site. This site links to them on the old host and does not copy them. | Add masked PDFs under `public/assets/pdf`, then remove `heldOnPreviousSite` in `src/content/disclosure.ts` (README, "Moving the domain") |
| 2 | **Photograph consent** | Children appear in most photographs. The school should confirm it holds parents' consent for each child shown to appear on the website. Remove any photograph it cannot confirm. | `src/content/photos.json` and `public/media` (README, "Photographs") |
| 3 | **Parent comments** | The four comments name parents. Confirm each family still agrees to their name and words appearing. | `src/content/voices.ts` (remove an entry to remove it everywhere) |
| 4 | **Where call-back requests and enquiries should go** | Until a destination is set, the forms do not send anything: they say so and hand the details to WhatsApp or email for the parent to send. The school needs to name the inbox; requests are then emailed to it, and can also go to a CRM or an automation tool. | `RESEND_API_KEY` and `ENQUIRY_EMAIL_TO` (and `ENQUIRY_WEBHOOK_URL`) in Vercel (README, "Enquiries"; `docs/admin-panel.md`) |
| 5 | **Parent and student login addresses** | The previous site showed both buttons with no destination. Until the addresses are known, both links lead to a note on how to get access. | `school.portals` in `src/content/school.ts` |
| 6 | **The current handbook and calendar** | The school year, the bell schedule and the admission rules come from the 2025–26 handbook (C2), and the site says so on each page. Replace them with the 2026–27 handbook now, and with the 2027–28 calendar when it is ready. The calendar page shows the 2025–26 year with a notice until a 2026–27 file is added (see `docs/new-school-year.md`). | `src/content/calendars/`, `schoolDay.ts`, `admissions.ts`; replace C2 in the disclosure |
| 7 | **Fees for 2027–28** | C1 gives tuition for 2026–27. Families applying for the next school year will need its fees. | Replace the C1 file in `public/assets/pdf/newpdf/`; the admissions and resources pages link to it |
| 8 | **Name of the G3 stream** | The previous senior secondary page calls G3 "Arts"; its curriculum page calls the same subjects "Commerce". The site uses "Commerce", matching the subjects. | `seniorGroups` in `src/content/academics.ts` |
| 9 | **Founding year** | The previous site says "more than three and a half decades" without a year. The site repeats that wording and leaves the founding date out of its structured data. | `src/app/about/page.tsx`, `src/app/layout.tsx` (`foundingDate`) |
| 10 | **School code** | The disclosure on the previous site gives none, so the site shows "Not stated". | `generalInformation` in `src/content/disclosure.ts` |
| 11 | **Admission dates and seats for 2027–28** | The Admissions page shows a last date, seats, a fee offer or an open day only once the school enters them. Until then it counts the weeks to June and says nothing more. | The admin panel at `/admin` (`docs/admin-panel.md`) |
| 12 | **Analytics and advertising codes** | The pages announce each WhatsApp press, call and call-back request for tags to read, but no tag is installed, so advertisements cannot yet be measured beyond the "Ref" line on each message. | `src/app/layout.tsx`, then the privacy page and the privacy checks in the site test (README, "Enquiries") |
| 13 | **New photographs** | The school is sending newer photographs for the Admissions page and elsewhere. | `source-media/` and `src/content/photos.json`, then `admissionsPhotos` in `src/content/admissions.ts` (README, "Photographs") |

## The 2025–26 calendar

The handbook gives the year twice: a summary on pages 28 to 30 and a month-by-month planner on
pages 35 to 44. They disagree in a few places. The site follows the planner, where each date
sits beside its weekday, and the school should confirm:

| Day | Summary (pages 28 to 30) | Planner (pages 35 to 44), used on the site |
| --- | --- | --- |
| Skill Expo | 15 August 2025, printed as a Saturday (it was a Friday, and Independence Day) | Saturday 30 August 2025, "Skill Expo (Sports Day)" |
| Cultural Exchange Expo | 30 September 2025, printed as a Saturday (it was a Tuesday) | Tuesday 30 September 2025 |
| Parent–teacher meeting 3 | Saturday 1 November 2025 | Thursday 30 October 2025 |
| ASTRA | Saturday 8 November 2025 | Saturday 1 November 2025 |
| Term I holidays begin | Monday 20 October 2025 | Sunday 19 October 2025 |
| Term II holidays begin | Wednesday 18 March 2026 | Thursday 19 March 2026, the day after "Term 2 exam over" |
| Winter holidays end | "1 January 2025", a misprint for 2026 | 1 January 2026 |

The planner also has days the summary leaves out (orientations, student elections, club days,
kindergarten outings, the Puratasi holiday and the Cultural Expo on 15 November); the summary
has two the planner leaves out (the Christmas celebration on 23 December and Thai Poosam on
1 February). The site shows both. It does not expand SLC, SLM (ADDA), ASTRA or ACE beyond what
the handbook and the gallery say.

## Removed on purpose

- **Pictures of documents.** No page of any certificate or disclosure is shown as an image; the
  documents are linked as PDFs. (B5, for one, shows an engineer's personal mobile number.)
- **Individual staff phone numbers.** Only the school's published office and enquiry numbers appear.
- **Captions under photographs** and the old site's slogans, which were not facts.
- **Statistics with no source.** The only figures on the home page are the affiliation number and
  the board results, both from the public disclosure. Staffing and infrastructure figures stay on
  the disclosure, about and campus pages, where they are listed as filed.
