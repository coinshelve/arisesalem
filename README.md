# ARISE International School of Excellence, Salem: website

The public website of ARISE International School of Excellence, a CBSE school in Salem
(affiliation 1931587) for Pre KG to Grade 12. It replaces the static pages at arisesalem.com.

The site is built around what families actually do: find the class a child would join, follow a
school day hour by hour and a school year month by month, check the CBSE affiliation and board
results, and move from a first enquiry to the first day of school.

> **Before the domain moves, read "Moving the domain" below.** Three disclosure documents on the
> current site show private personal details and must be replaced with masked copies first.

- Next.js 16 (App Router, static pages), React 19, TypeScript, Tailwind CSS 4
- No database. The one thing stored is a small file holding the admission dates and seats the
  school sets in its admin panel (`/admin`, see `docs/admin-panel.md`)
- No cookies for visitors, no analytics and no third-party requests when a page loads. The maps
  on the home and contact pages load from Google once they are on the screen, and a YouTube video
  only once it is started. The one cookie is for school staff signed in to the admin panel
- Works without JavaScript: every page, form explanation and calendar month is in the HTML

## Quick start

Requirements: Node.js 24 and npm.

```bash
npm ci
npm run dev            # http://localhost:3000
```

Production build, as Vercel runs it:

```bash
npm run build
npm run start -- --port 3100
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build (all pages are generated as static HTML) |
| `npm run start` | Serves the production build |
| `npm run typecheck` | TypeScript, including generated route types |
| `npm run lint` | ESLint |
| `npm run images` | Builds the photograph variants (see "Photographs") |
| `npm run test:site` | The full site check against a running build (see "Testing") |
| `npm run test:responsive` | Every page at 28 screen sizes, from a 280 px phone to a 2560 px desktop (see "Testing") |
| `npm run screenshots` | Full-page screenshots at 1440, 1024, 768, 390 and 360 px |

## Where things are

| Path | Contents |
| --- | --- |
| `src/app/` | One folder per page. The server code is `api/enquiry` (forms) and `admin` (the school's panel and its actions) |
| `src/components/` | Shared parts: header, menu, footer, the enquiry form and its pop-up, school day, school year, gallery viewer, map |
| `src/components/home/` | Sections used only on the home page |
| `src/components/admissions/` | The admissions banner and figures, the two full-width buttons, the five steps, the last-date leaf, seats and dates |
| `src/content/` | **All text and facts.** Pages read from here; edit content here, not in the pages |
| `src/lib/` | Search metadata, structured data, image lookup, the motion script, the admissions campaign (`campaign.ts`, `campaign-store.ts`), sign-in for the panel, delivery of enquiries, advertisement references |
| `src/app/globals.css` | The whole design system: colours, type, layout, components, motion |
| `scripts/` | Image pipeline, site test, responsive check, screenshots |
| `public/brand/` | The logo, exactly as supplied |
| `public/media/` | Generated photograph variants (committed, built by `npm run images`) |
| `public/assets/pdf/` | Mandatory public disclosure documents, at the same paths as the old site |
| `docs/` | Audit, content register, design system, SEO map, test report, screenshots |

## Updating content

Every fact the site states lives in one file under `src/content/`, with a note at the top saying
where it came from. The register of sources and the items still awaiting the school's
confirmation is `docs/content-register.md`.

| To change | Edit |
| --- | --- |
| **Admission dates, seats in each class, a fee offer, an open day, the notice under the opening** | Not a file: the school sets these in the admin panel at `/admin` and they show at once. See `docs/admin-panel.md` |
| Address, phone numbers, email, office hours, portal links, social links | `src/content/school.ts` |
| The five admission steps, the two figures under the banner, the short list of school times | `src/content/admissions.ts` |
| The menu, the footer links | `src/content/navigation.ts` |
| Bell times and the school day story | `src/content/schoolDay.ts` |
| The school year (every dated day, one file per year; the page picks the year by today's date) | `src/content/calendars/`, see `docs/new-school-year.md` |
| Stages, subjects and streams | `src/content/academics.ts` |
| Sport, clubs, arts and events | `src/content/life.ts` |
| Disclosure documents, board results, staffing | `src/content/disclosure.ts` |
| Leadership | `src/content/people.ts` |
| Parent comments | `src/content/voices.ts` |
| Photographs, their descriptions and crops | `src/content/photos.json` |
| Gallery albums | `src/content/gallery.ts` |

Each year, when the school publishes the new handbook and calendar:

1. Add the new year's calendar: `npm run new-year -- 2027` (for 2027–28), fill in the file, add it
   to the list in `src/content/calendars/index.ts`. `/school-day` switches to it on 1 June by itself,
   and until a new calendar is added it says so. Step by step in `docs/new-school-year.md`.
2. Replace the fee structure `C1` in `public/assets/pdf/newpdf/` with the new file, keeping the name.
3. Update `src/content/schoolDay.ts` and `src/content/admissions.ts`.
4. Update the board results in `src/content/disclosure.ts` when the CBSE results are out.
5. Run `npm run build` and `npm run test:site`.

Writing rules used across the site: plain, specific sentences; no em dashes; no slogans or
motivational lines; no captions under photographs; no figures the school has not published.

## Photographs

Only photographs of ARISE are used, and only those the school has the right to publish.
**Children are pictured: add a photograph only if the school holds the family's consent for
publication.** Never add a photograph that shows a child's full name, an address, a phone number
or an ID number.

The originals are kept outside the repository in `source-media/` (git-ignored). The pipeline
builds sized AVIF and WebP copies with a content hash in the file name:

1. Put the original in `source-media/`.
2. Add an entry to `src/content/photos.json`: an `id`, the original's file name as `origin`, a size
   `set` (`hero`, `page` or `gallery`), a plain `alt` text that describes what is in the picture,
   and optionally a `focus` point (`"52% 38%"`) and a `trim` fraction for masters with borders.
3. Run `npm run images`. Variants go to `public/media/` and the manifest is updated.
4. Use it with `picture("the-id")` in a page, or add it to an album in `src/content/gallery.ts`.

The disclosure documents are linked as PDFs, never shown as pictures.

To take a photograph down (a family withdraws consent, say), remove it from the pages, albums and
`photos.json`, then run `npm run images`: it deletes the files nothing refers to any more. Earlier
commits still hold the files, and this repository is public on GitHub, so anyone can still open them
there. Make the repository private, or have its history cleaned, before relying on a removal.

## Enquiries

There is no database, and the website keeps no copy of anything a parent sends.

**One form, two steps.** "Send an enquiry" and "Schedule a visit" open the same form
(`components/EnquiryForm.tsx`). The first step has two lists (enquiry or visit, and the grade; a
visit adds the preferred day) and boxes for the parent's name and phone number, with email and notes
marked optional. The second step shows everything on a slip to read over before sending. Nothing
else is asked: no date of birth, no child's name.

**In place.** Every link to either form opens it as a pop-up on the page the parent is reading
(`components/EnquiryDialog.tsx`), so nobody is sent to another page. It closes with its button,
Escape, a press on the dimmed page or the browser Back button. The name and number stay for a
second request. The two pages (`/admissions/enquiry`, `/admissions/schedule-visit`) hold the same
form for search engines, shared links and visitors without JavaScript, and every link still points
at them.

**WhatsApp.** The first button of the bar at the foot of every page on a phone, and a link under the
two buttons on the Admissions page, open WhatsApp with a first message already written
(`components/WhatsAppLink.tsx`, `lib/messages.ts`).

What happens at the end of the form depends on whether the site has somewhere to send it.

**Without a destination (the default).** The form places the details in a WhatsApp message, or an
email as the second choice, for the parent to send. It says plainly that one thing is left to do.
Nothing is stored.

**With a destination.** The button reads "Submit", the school has everything at once, and the parent
sees "Thanks, we'll call you within 1 hour during school hours." with a button to send the same
message on WhatsApp too. Set either of these (or both) in the hosting environment, then deploy again:
the pages are built ahead of time, so they learn at build time whether the form can send.

- **Google Sheet.** Each request becomes a row in a sheet the school owns, and the sheet emails the
  school with everything the parent filled in. It needs only a Google account. Ten minutes to set
  up: `docs/google-sheet.md`.
- **Email.** `RESEND_API_KEY` and `ENQUIRY_EMAIL_TO` (one inbox, or up to five separated by
  commas). Each request arrives as a plain email with a subject such as "Admission enquiry: LKG,"
  and the parent's name, sent through Resend (resend.com; its free plan covers 100 emails a day).
  When the parent gave an email address, replying to the message writes to them.
  Until the school's own domain is verified with Resend, mail can only come from Resend's test
  address and only reach the address the Resend account was opened with. Verify the domain and
  set `ENQUIRY_EMAIL_FROM` to lift that.
- **Another service.** `ENQUIRY_WEBHOOK_URL` (and optionally `ENQUIRY_WEBHOOK_SECRET`): a CRM,
  Zapier or Make endpoint that accepts a JSON POST, sent with `X-Enquiry-Secret`. The Google Sheet
  uses the same two settings, so choose one or the other.

The form then posts to `/api/enquiry`, which:

- rejects robots: a hidden field must stay empty, and a form sent less than three seconds after it
  was opened is refused (the form waits out the difference itself, so a parent whose phone fills
  it in at once is not turned away);
- accepts at most five submissions from one address in ten minutes (counted in memory, per server
  instance; add Vercel Firewall rate limiting if the form is ever targeted);
- validates every field again on the server and sends only the fields listed in the form, never a
  child's name or anything else;
- passes the request on by every route that is set (`lib/deliver.ts`);
- thanks the parent **only** when at least one route accepted the request. If
  every route fails, that is reported as a failure with the phone number and WhatsApp as
  alternatives. The server log names the route and the status, never the request.

The privacy page changes its wording to match whichever mode is configured. All variables are
described in `.env.example`.

**Which advertisement.** A link from an advertisement can name its campaign in the usual way
(`/admissions?utm_source=meta&utm_medium=paid&utm_campaign=june-2027`). The name is kept for that
browser tab only (session storage, not a cookie) and added as a last line, "Ref: meta / paid /
june-2027", to the WhatsApp message or form the parent then chooses to send, where they can see
it. Otherwise it goes nowhere (`lib/ads.ts`).

**Analytics.** None is installed. The pages announce the steps that matter (`whatsapp_click`,
`call_click`, `enquiry_sent`, `enquiry_handoff`), each with the part of the page or the kind of
request, as an `arise:step` event on `window` and, if a tag manager has created `window.dataLayer`, as
an entry there. Adding the school's tags means loading them in `app/layout.tsx`, saying so on the
privacy page, and changing the site test's privacy checks, which today fail on any third-party
request or visitor cookie.

## Admissions campaign and the admin panel

The dated part of the Admissions page is set by the school at `/admin`, not in the code: a last
date to apply with the days left counted, the seats left in each class, a fee offer, an open day
and a one-line notice. `docs/admin-panel.md` is the guide, for the office and for whoever looks
after the hosting. In short:

- Nothing is shown that the school has not entered, and nothing outlives its day. A date that has
  passed comes off the page by itself, and seat numbers come off after 30 days without a new count
  (`lib/campaign.ts`). With nothing entered, the page shows no date and counts nothing.
- The panel needs two things in Vercel: a Blob store connected to the project, where the one
  small file is kept, and `ADMIN_PASSWORD` (12 characters or more). Without them the public site
  works as before and the panel says what is missing.
- A save shows on the Admissions page at once. The page is otherwise rebuilt every hour, and the
  counts are corrected again in the visitor's browser, so "37 days left" is never a day out.
- A preview deployment keeps a file of its own, so trying the panel there never changes the live
  page. A preview with nothing saved shows example dates and seats under a line saying that they
  are examples; the live site never does.

## Deploying (Vercel)

1. In Vercel, **Add New Project** and import this GitHub repository. The defaults are correct
   (framework Next.js, build `npm run build`, output `.next`). `vercel.json` names the framework
   as well, so a project whose Framework Preset is set to something else still builds the site
   as Next.js: without that, the build succeeds but every page answers 404.
2. Optional environment variables, all described in `.env.example`: `NEXT_PUBLIC_SITE_URL`
   (defaults to `https://arisesalem.com`); for the forms, `RESEND_API_KEY`, `ENQUIRY_EMAIL_TO`,
   `ENQUIRY_EMAIL_FROM`, `ENQUIRY_WEBHOOK_URL` and `ENQUIRY_WEBHOOK_SECRET`; for the admin panel,
   `ADMIN_PASSWORD` and a Blob store connected to the project (Storage, Create, Blob, private),
   which supplies its own credentials. `docs/admin-panel.md` has the steps.
3. Deploy. With the repository connected, every push to `main` deploys to production and other
   branches get preview addresses. Without the connection, deploy from a checkout with
   `npx vercel deploy --prod --project arisesalem` (name the project: Vercel project names must be
   lowercase, and a checkout folder called `Arisesalem` would otherwise be refused).

**Which address to use.** There are two Vercel projects named `arisesalem`, in two Vercel
accounts, and they do not follow each other.

- **The coinshelve team's project** is the one connected to this GitHub repository. A push to `main`
  deploys to <https://arisesalem.vercel.app>, and a push to any other branch builds a preview at
  `arisesalem-git-<branch>-coinshelve.vercel.app`. Its Framework Preset in Vercel reads "Other",
  which is why `vercel.json` names Next.js. Previews, and each deployment's own address (with a
  random part), need a Vercel sign-in, because Deployment Protection is on; a share link made
  from the deployment's page in Vercel lets someone without an account open one. The production
  address is public, and has carried the current site since 25 December 2026.
- **A second project in another Vercel account** serves <https://arise-salem.vercel.app> and
  <https://arisesalem-eta.vercel.app>. It is not connected to GitHub, so a push does not update
  it. It was last deployed from the command line on 29 December 2026, from commit `d379ff4` of the
  branch `parent-friendly-flow`, for the school to try the new flow; until that branch is merged it
  is ahead of the address above. No inbox or sheet is set there, so the form hands over to WhatsApp
  or email. The version before it was `911148c`, and Vercel can roll back to it.
  To bring it up to date, sign in to that account and either connect its project to this
  repository, or deploy to it again from a checkout (step 3).

Connecting the school's own domain (arisesalem.com) to the project that is kept removes the
question.

Copies served from `*.vercel.app` send `X-Robots-Tag: noindex`, so search engines index only the
school's own domain.

## Moving the domain

The new site keeps the old addresses working: the old `.html` pages redirect permanently to their
new homes (`next.config.ts`), and the disclosure PDFs keep their old paths.

**Three disclosure documents are not in this repository, on purpose.** On the current site they
show private details: Aadhaar numbers, thumbprints, home addresses and personal phone numbers.

| Ref | Document | Old address |
| --- | --- | --- |
| B2 | Trust deed | `/assets/pdf/B-2 Trust Deed.pdf` |
| B9 | Lease document | `/assets/pdf/B9.pdf` |
| C3 | School Management Committee | `/assets/pdf/SMC Document.pdf` |

Until the domain moves, the disclosure page links to them on the current host. Before pointing
arisesalem.com at Vercel:

1. Ask the school to prepare **masked copies** (personal numbers, addresses, signatures and
   thumbprints blacked out, not just covered) and check them.
2. Put the masked files in `public/assets/pdf/` under the same names, and remove
   `heldOnPreviousSite` and the old-host prefix for those three entries in `src/content/disclosure.ts`.
3. Add the domain in Vercel (Project, Settings, Domains) and change the DNS records the school's
   registrar holds, as Vercel instructs.
4. Submit `https://arisesalem.com/sitemap.xml` in Google Search Console and check the old addresses
   in `docs/seo-map.md` redirect.

Masking these documents is urgent whatever happens to the website: the unmasked files are public
on the current site today.

## Accessibility, motion and performance

- Built to WCAG 2.2 AA: keyboard access everywhere, visible focus, labelled forms with an error
  summary, alternative text for every photograph, contrast checked by axe on every page.
- Motion is decoration only. With "reduce motion" set, nothing animates; if the motion script
  fails, everything is already visible. Nothing hijacks scrolling.
- Photographs are AVIF or WebP at the size each screen needs, lazy below the first screen. The
  stylesheet is inlined to avoid a blocking request.
- Fonts are self-hosted: Source Sans 3, and Literata as two fixed optical sizes (see
  `src/app/fonts/README.md`). Only the fonts the first screen needs are preloaded.

## Testing

With a production build running on port 3100:

```bash
npm run test:site
npm run test:responsive
```

`test:site` visits every page in the sitemap and checks status codes, titles and descriptions,
headings, alternative text, structured data, axe accessibility at desktop and 360 px, sideways
scrolling, broken links and images, external links (nofollow, new tab), redirects, security
headers, the enquiry API, the Google Sheet script (with stand-ins for Google's services), the
two-step form and its pop-up, privacy (no third-party requests on page load, no cookies, the maps
loading only once on screen), the menu, keyboard use of the menu, gallery and opening book, the
school year, reduced motion, pages without JavaScript, and seven visitor journeys. For admissions
it checks the rules behind the campaign (what is refused, and when each dated part comes off the
page); the banner, the two figures, the two full-width buttons and the five headings; that they
fit the first screen of a phone; that an advertisement's name travels with a parent's message
and only then; the action bar on phones; and that the admin panel is closed and kept out of
search.

It takes about two minutes. To finish sooner, run its three parts side by side, each with its own
report: `npm run test:site -- --part=pages`, `--part=forms` and `--part=journeys`.

`test:responsive` lays every page out at 28 screen sizes: phones from 280 to 430 px wide, upright
and on their side, opened phones and tablets, laptops and desktops up to 2560 px, a laptop zoomed
to 200% and to 400%, and two phones set to large text. At each size it looks for sideways
scrolling, anything hanging off or cut off at the edge, words broken over two lines, text under 12 px, anything pressable
under 24 by 24 px, form boxes under 16 px (which make an iPhone zoom in), fixed bars that take
more than two fifths of the screen, and columns of words squeezed too thin to read. Name pages to
check only those: `npm run test:responsive -- /admissions /contact`. With `ADMIN_PASSWORD` set it
signs in and measures the admin panel itself.

**Browsers.** Both tests run in the Chrome or Edge on the machine. A layout responds to the size
of the screen, not to the make or model of the phone, so one engine at 28 sizes covers that. What
it cannot show is how another engine draws the page: `ENGINE=webkit npm run test:responsive`
(Safari's engine, which every browser on an iPhone uses) and `ENGINE=firefox` run the same checks
once those engines are installed with `npx playwright-core install webkit firefox`. The
stylesheet is built with Tailwind CSS 4, which needs Safari 16.4, Chrome 111 or Firefox 128, or
later: phones updated since early 2023.

To test delivery and the admin panel as well, build and start a copy with test destinations and a
password set (the test runs the inbox and the webhook itself, on port 3199), then rebuild without
them before the main test:

```bash
export ENQUIRY_WEBHOOK_URL=http://127.0.0.1:3199/hook ENQUIRY_WEBHOOK_SECRET=test-secret
export RESEND_API_KEY=test-key ENQUIRY_EMAIL_TO=office@example.test ENQUIRY_EMAIL_API=http://127.0.0.1:3199/email
export ADMIN_PASSWORD=any-twelve-or-more CAMPAIGN_FILE=/tmp/arise-test-campaign.json
npm run build && npm run start -- --port 3101
CONFIGURED_URL=http://localhost:3101 npm run test:site -- --configured
```

That run sends enquiries and a visit request through both routes, and with each route down in
turn. It then signs in to the admin panel, tries saves that must be refused, saves a full
campaign and reads every part of it back on the Admissions page (with axe, and at 320 and 360
px), closes admissions, empties the campaign, and puts back what it found. `CAMPAIGN_FILE` keeps
that copy's campaign in a scratch file. Run `BASE_URL=http://localhost:3101 npm run
test:responsive -- /admissions /admin` against the same copy, with a campaign saved, to measure
the dated parts and the panel at every size.

Screenshots: `npm run screenshots -- / /admissions` (all five widths), or one section with
`node scripts/section-shots.mjs / .year-section`. Results are in `docs/test-report.md`.

## Waiting on the school

See `docs/content-register.md` for the full list. In short: masked copies of B2, B9 and C3;
written permission for the parent comments; parent and student portal addresses; the inbox that
enquiries and visit requests should reach; the admission dates and seats for the admin panel;
the analytics and advertising codes; the new photographs; the current handbook and calendar, and
the 2027–28 fees; confirmation of photograph consent; the name of the commerce or arts stream;
the founding year of A.R. Matriculation School; and the school code.
