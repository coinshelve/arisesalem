# ARISE International School of Excellence, Salem: website

The public website of ARISE International School of Excellence, a CBSE school in Salem
(affiliation 1931587) for Pre KG to Grade 12. It replaces the static pages at arisesalem.com.

The site is built around what families actually do: find the class a child would join, follow a
school day hour by hour and a school year month by month, check the CBSE affiliation and board
results, and move from a first enquiry to the first day of school.

> **Before the domain moves, read "Moving the domain" below.** Three disclosure documents on the
> current site show private personal details and must be replaced with masked copies first.

- Next.js 16 (App Router, static pages), React 19, TypeScript, Tailwind CSS 4
- No database, no cookies, no analytics and no third-party requests when a page loads. The maps
  on the home and contact pages load from Google once they are on the screen, and a YouTube video
  only once it is started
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
| `npm run screenshots` | Full-page screenshots at 1440, 1024, 768, 390 and 360 px |

## Where things are

| Path | Contents |
| --- | --- |
| `src/app/` | One folder per page, plus `api/enquiry` (the only server code) |
| `src/components/` | Shared parts: header, footer, class finder, school day, school year, forms, gallery viewer, map |
| `src/components/home/` | Sections used only on the home page |
| `src/content/` | **All text and facts.** Pages read from here; edit content here, not in the pages |
| `src/lib/` | Search metadata, structured data, image lookup, the motion script |
| `src/app/globals.css` | The whole design system: colours, type, layout, components, motion |
| `scripts/` | Image pipeline, site test, screenshots |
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
| Address, phone numbers, email, office hours, portal links, social links | `src/content/school.ts` |
| Ages for admission, admission steps, documents, fees summary | `src/content/admissions.ts` |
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
   to the list in `src/content/calendars/index.ts`. The home page switches to it on 1 June by itself,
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
commits still hold the files, so keep this repository private.

## Enquiries

There is no database. The admission enquiry and visit forms work in one of two ways.

Every "Schedule a visit", "Enquire" or class-finder link opens the same guided form as a pop-up on
the page the parent is reading (`components/EnquiryDialog.tsx`), so nobody is sent to another page
mid-read. The pop-up has a close button, closes with Escape, a press on the dimmed page or the
browser Back button, and offers the choice between an enquiry and a visit. The two pages
(`/admissions/enquiry`, `/admissions/schedule-visit`) hold the same form for search engines,
shared links and visitors without JavaScript, and every link still points at them.

**Without a destination (the default).** The forms check what the parent typed, then hand over to
WhatsApp or email with the details filled in for the parent to send. The page says plainly that the
website has not sent anything. Nothing is stored.

**With a destination.** Set `ENQUIRY_WEBHOOK_URL` (and optionally `ENQUIRY_WEBHOOK_SECRET`) in the
hosting environment, then deploy again: the pages are built ahead of time, so they learn at build
time whether their forms can send. The forms then post to `/api/enquiry`, which:

- rejects robots: a hidden field must stay empty, and a form sent less than three seconds after it
  was opened is refused;
- accepts at most five submissions from one address in ten minutes (counted in memory, per server
  instance; add Vercel Firewall rate limiting if the form is ever targeted);
- validates every field again on the server and sends only the fields listed in the form, never a
  child's name or anything else;
- forwards the enquiry as JSON, with `X-Enquiry-Secret`, to the webhook (a CRM, Google Apps Script,
  Zapier or Make endpoint, for example);
- tells the parent the enquiry has reached the school **only** when the webhook answers 2xx.
  Any other answer is reported as a failure with the phone number and WhatsApp as alternatives.

The privacy page changes its wording to match whichever mode is configured. All variables are
described in `.env.example`.

## Deploying (Vercel)

1. In Vercel, **Add New Project** and import this GitHub repository. The defaults are correct
   (framework Next.js, build `npm run build`, output `.next`).
2. Optional environment variables: `NEXT_PUBLIC_SITE_URL` (defaults to `https://arisesalem.com`),
   `ENQUIRY_WEBHOOK_URL`, `ENQUIRY_WEBHOOK_SECRET`.
3. Deploy. With the repository connected, every push to `main` deploys to production and other
   branches get preview addresses. Without the connection, deploy from a checkout with
   `npx vercel deploy --prod --project arisesalem` (name the project: Vercel project names must be
   lowercase, and a checkout folder called `Arisesalem` would otherwise be refused).

**Which address to use.** The site is public at <https://arise-salem.vercel.app> and at
<https://arisesalem-eta.vercel.app>; both are attached to the project and follow every production
deploy. The plain `arisesalem.vercel.app` belongs to another Vercel account (Vercel refuses it as
"already in use"), so it shows a 404 (`NOT_FOUND`) and cannot be claimed. Connecting the school's
own domain (arisesalem.com) removes the question.

**Where it is now.** The Vercel project `arisesalem` serves the site at
<https://arisesalem-eta.vercel.app>. It was deployed from the command line on 9 December 2026,
because the Vercel account does not yet have access to this GitHub repository. To have every push
deploy by itself, give the Vercel GitHub app access to the repository, then connect it in the
project (Settings, Git). Each deployment's own address (with a random part) needs a Vercel sign-in;
the production address is public.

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
```

This visits every page in the sitemap and checks status codes, titles and descriptions, headings,
alternative text, structured data, axe accessibility at desktop and 360 px, sideways scrolling,
broken links and images, external links (nofollow, new tab), redirects, security headers, the
enquiry API, form validation and privacy (no third-party requests on page load, no cookies, the
maps loading only once on screen), keyboard use of the menu, gallery, opening book and parents'
comments, the school year, reduced motion, pages without JavaScript, and seven visitor journeys.

To test online delivery as well, build and start a copy with a test webhook configured (the test
runs the webhook itself on port 3199), then rebuild without it before the main test:

```bash
export ENQUIRY_WEBHOOK_URL=http://127.0.0.1:3199/hook ENQUIRY_WEBHOOK_SECRET=test-secret
npm run build && npm run start -- --port 3101
CONFIGURED_URL=http://localhost:3101 npm run test:site -- --delivery-only
```

Screenshots: `npm run screenshots -- / /admissions` (all five widths), or one section with
`node scripts/section-shots.mjs / .year-section`. Results are in `docs/test-report.md`.

## Waiting on the school

See `docs/content-register.md` for the full list. In short: masked copies of B2, B9 and C3;
written permission for the parent comments; parent and student portal addresses; where online
enquiries should go; the current handbook and calendar, and the 2027–28 fees; confirmation of
photograph consent; the name of the commerce or arts stream; the founding year of A.R.
Matriculation School; and the school code.
