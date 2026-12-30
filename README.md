# ARISE International School of Excellence, Salem: website

The public website of ARISE International School of Excellence, a CBSE school in Salem
(affiliation 1931587) for Pre KG to Grade 12. It replaces the static pages at arisesalem.com.

The site is built around what families actually do: find the class a child would join, follow a
school day hour by hour and a school year month by month, check the CBSE affiliation and board
results, and move from a first enquiry to the first day of school.

> **Before the domain moves, read "Moving the domain" below.** Three disclosure documents on the
> current site show private personal details and must be replaced with masked copies first.

- Next.js 16 (App Router, static pages), React 19, TypeScript, Tailwind CSS 4
- No database server. What the school keeps in its admin panel (`/admin`: enquiries, blog posts,
  notices, calendars, contact details, seats and dates) is a few files in a private Vercel Blob
  store. See `docs/admin-panel.md`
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
| `npm run test:admin` | The admin panel, on its own copy of the site with a scratch store (see "Testing") |
| `npm run test:responsive` | Every page at 28 screen sizes, from a 280 px phone to a 2560 px desktop (see "Testing") |
| `npm run screenshots` | Full-page screenshots at 1440, 1024, 768, 390 and 360 px |

## Where things are

| Path | Contents |
| --- | --- |
| `src/app/` | `(site)` holds one folder per public page, `admin` the school's panel and its actions, `api/enquiry` receives the form |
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
| **Seats, dates, notices, special days, blog posts, calendar, phone, hours, people, board results** | Not a file: the school changes these in the admin panel at `/admin`. See `docs/admin-panel.md`. The files below hold what the site says until then |
| Address, phone numbers, email, office hours, social links | `src/content/school.ts` |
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

**One short form, one step.** A parent gives the grade, their name and a phone number. Email is
optional. Nothing else is asked: no date of birth, no child's name. "Send an enquiry" and
"Schedule a visit" open this form (`components/EnquiryForm.tsx`) as a pop-up on the page being
read, and the two pages (`/admissions/enquiry`, `/admissions/schedule-visit`) hold the same form
for search engines, shared links and visitors without JavaScript.

**Two buttons.** *Submit* sends the details to the school. *Send on WhatsApp* opens WhatsApp with
the same details written, for the parent to press send. A round WhatsApp button sits at the bottom
left of every page (first in the bar on a phone).

**Submit needs somewhere to send.** Until at least one of the routes below is set up, the form
shows only *Send on WhatsApp*, and says plainly that the school has nothing until the parent
presses send there. The pages are built ahead of time, so deploy again after changing a setting.

| Route | What it needs | Guide |
| --- | --- | --- |
| The enquiry book in the admin panel | A private Blob store and `ADMIN_PASSWORD` | `docs/admin-panel.md` |
| Email to the school | `RESEND_API_KEY`, `ENQUIRY_EMAIL_TO` | `docs/admin-panel.md` |
| Google Sheet or another system | `ENQUIRY_WEBHOOK_URL`, `ENQUIRY_WEBHOOK_SECRET` | `docs/google-sheet.md` |
| WhatsApp message to the school's own phone | A Meta Business account and `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_TO` | `docs/whatsapp.md` |

The parent is thanked ("we'll call you within 1 hour during school hours") only when the book, the
email or the webhook accepted the request. WhatsApp answers before a message is delivered, so it
never counts on its own. The server (`api/enquiry`, `lib/deliver.ts`) rejects robots with a hidden
field and a minimum filling time, allows five submissions from one address in ten minutes, checks
every field again and writes nothing about a request to its logs.

**Which advertisement.** A link from an advertisement can name its campaign
(`/admissions?utm_source=meta&utm_medium=paid&utm_campaign=june-2027`). The name is kept for that
browser tab only (session storage, not a cookie), added to the message the parent sends and shown
with the enquiry (`lib/ads.ts`).

**Analytics.** None is installed. The pages announce `whatsapp_click`, `call_click`,
`enquiry_sent` and `enquiry_handoff` as an `arise:step` event on `window` and, if a tag manager has
created `window.dataLayer`, as an entry there. Adding the school's tags means loading them in the
layout, saying so on the privacy page and changing the site test's privacy checks.

## The admin panel

`/admin` is where the school works: the parents to ring and their one-hour clock, the enquiry
book, the blog, notices and special days (a greeting or "school closed" on every page), the
admissions year, seats and dates, each year's calendar, and the school's phone, hours, people and
results. `docs/admin-panel.md` is the guide. It needs a private Vercel Blob store and
`ADMIN_PASSWORD` (12 characters or more); without them the public site works as before.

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
scrolling, broken links and images, external links, redirects, security headers, the enquiry API,
the Google Sheet script (with stand-ins for Google's services), the form and its pop-up, privacy
(no third-party requests on page load, no cookies), the menu and keyboard use, reduced motion,
pages without JavaScript and the visitor journeys. To finish sooner, run its parts side by side:
`npm run test:site -- --part=pages`, `--part=forms` and `--part=journeys`.

`test:responsive` lays every page out at 28 screen sizes, from a 280 px phone to a 2560 px
desktop, upright and sideways, zoomed and with large text, and looks for sideways scrolling,
cut-off or broken words, small text, small targets and squeezed columns. Name pages to check only
those: `npm run test:responsive -- /admissions /contact`.

`test:admin` needs no running server: it builds and starts its own copies with a test password, a
scratch store and stand-in email, sheet and WhatsApp services, then signs in and uses every part
of the panel on a desktop and a phone.

Both of the first two run in the Chrome or Edge on the machine. `ENGINE=webkit` or
`ENGINE=firefox` run the responsive check in another engine once it is installed with
`npx playwright-core install webkit firefox`. Screenshots: `npm run screenshots -- / /admissions`.
Results are in `docs/test-report.md`.

## Waiting on the school

See `docs/content-register.md` for the full list. In short: masked copies of B2, B9 and C3;
written permission for the parent comments; the inbox that
enquiries and visit requests should reach; approval of the three starter blog posts; portraits of
the leadership (the pictures shown are placeholders); the admission dates and seats for the admin panel;
the analytics and advertising codes; the new photographs; the current handbook and calendar, and
the 2027–28 fees; confirmation of photograph consent; the name of the commerce or arts stream;
the founding year of A.R. Matriculation School; and the school code.
