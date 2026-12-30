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
| `src/content/admissions.ts` | The five admission steps and the two figures under the banner; the short list of school times | The steps and figures: the school's own wording, sent in December 2026. "100% Class 10 results" is 36 of 36 in March 2026 and 32 of 32 in March 2025, as filed in the disclosure. "15+ sports with trainers" is the school's figure (see item 14). The times: school handbook 2025–26 (C2) |
| `src/app/admissions/page.tsx` (questions) | Age for LKG and Grade 1, the board, transport, the address | School handbook 2025–26 (C2) and the disclosure |
| `src/lib/enquiry.ts` (`thanks`) | "Thanks, we'll call you within 1 hour during school hours." | The school's own wording, December 2026 (see item 15) |
| `src/content/navigation.ts` | The menu, in the order and words of the previous website | arisesalem.com |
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
| 4 | **Where enquiries and visit requests should go** | Until a destination is set, the form does not send anything: it places the details in WhatsApp or email for the parent to send, and says so. The school needs to name the inbox, or make the Google Sheet. | `docs/google-sheet.md`, or `RESEND_API_KEY` and `ENQUIRY_EMAIL_TO` in Vercel (README, "Enquiries") |
| 5 | **Parent and student logins** | Removed from the site at the school's request (30 December 2026). | none |
| 6 | **The current handbook and calendar** | The school year, the bell schedule and the admission rules come from the 2025–26 handbook (C2), and the site says so on each page. Replace them with the 2026–27 handbook now, and with the 2027–28 calendar when it is ready. The calendar page shows the 2025–26 year with a notice until a 2026–27 file is added (see `docs/new-school-year.md`). | `src/content/calendars/`, `schoolDay.ts`, `admissions.ts`; replace C2 in the disclosure |
| 7 | **Fees for 2027–28** | C1 gives tuition for 2026–27. The Admissions page no longer mentions fees, at the school's request; the filed fee structure stays in the mandatory public disclosure, where CBSE asks for it, and on the resources page. | Replace the C1 file in `public/assets/pdf/newpdf/` |
| 8 | **Name of the G3 stream** | The previous senior secondary page calls G3 "Arts"; its curriculum page calls the same subjects "Commerce". The site uses "Commerce", matching the subjects. | `seniorGroups` in `src/content/academics.ts` |
| 9 | **Founding year** | The previous site says "more than three and a half decades" without a year. The site repeats that wording and leaves the founding date out of its structured data. | `src/app/about/page.tsx`, `src/app/layout.tsx` (`foundingDate`) |
| 10 | **School code** | The disclosure on the previous site gives none, so the site shows "Not stated". | `generalInformation` in `src/content/disclosure.ts` |
| 11 | **Admission dates and seats for 2027–28** | The Admissions page shows a last date, seats, a fee offer or an open day only once the school enters them. | The admin panel at `/admin` (`docs/admin-panel.md`) |
| 12 | **Analytics and advertising codes** | The pages announce each WhatsApp press, call and enquiry for tags to read, but no tag is installed, so advertisements cannot yet be measured beyond the "Ref" line on each message. | `src/app/layout.tsx`, then the privacy page and the privacy checks in the site test (README, "Enquiries") |
| 13 | **New photographs** | The school is sending newer photographs for the Admissions page and elsewhere. | `source-media/` and `src/content/photos.json`, then `admissionsPhotos` in `src/content/admissions.ts` (README, "Photographs") |
| 14 | **"15+ sports with trainers"** | The school's figure. The pages name 14 sports and activities and say nothing of trainers, so a parent who counts will not reach 15. A full list, with who trains each, would settle it. | `admissionStats` in `src/content/admissions.ts`; the lists in `src/content/life.ts` and `src/content/academics.ts` |
| 15 | **A call within 1 hour** | Every enquiry now promises it, during school hours (Monday to Saturday, 8.45 am to 5.30 pm). Someone in the office has to be watching the inbox or the sheet. | `thanks` in `src/lib/enquiry.ts` |
| 16 | **Visits on Mondays and Fridays** | The form offers Monday to Saturday. The handbook says the Principal sees no visitors on Mondays and Fridays. If a campus visit includes the Principal, those two days should come off the list. | `visitDays` in `src/lib/enquiry.ts` |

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
- **Statistics with no source.** The figures on the home page are the board results, the size of the
  campus and the numbers of classrooms and laboratories, all from the public disclosure, and the
  school's own count of its sports (item 14). Staffing and infrastructure figures stay on
  the disclosure, about and campus pages, where they are listed as filed.

## Added 30 December 2026

- Leadership portraits are placeholder drawings until the school sends photographs.
- Three starter blog posts (`src/content/posts.ts`) are written from facts already on the site.
  The school has not approved them yet.
- Special days in the panel greet parents only once the school switches them on.
