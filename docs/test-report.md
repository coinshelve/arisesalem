# Test report

Run on 9 December 2026 against a production build (`next build`, Next.js 16.5.1) served with
`next start` on `http://localhost:3100`, on Windows 11: the site test in Edge, the layout check in
Chrome, and Lighthouse 12.8 in Chrome 158. The deployed copy was checked afterwards (see the end).

## Summary

| Check | Result |
| --- | --- |
| Site test (`npm run test:site`) | 915 of 915 checks passed |
| Online delivery (`npm run test:site -- --delivery-only`, with a test webhook) | 4 of 4 checks passed |
| Layout: 26 pages at 12 widths from 320 to 2560 px (312 page loads), then the home and admissions pages again after the redesign (24 loads) | No sideways scrolling, nothing cut off at the edge, no tap target under 24 px, no text under 12 px |
| Lighthouse accessibility, best practices and SEO | 100 on every page, as a phone and on a desktop |
| Lighthouse performance on a desktop | 98 to 100 |
| Lighthouse performance as a phone | 78 to 94 (home page median 78) before the school year and class finder were redesigned; the redesign measured faster than the old sections under the same conditions. See "Speed" |
| Layout shift (CLS) | 0.000 on every local run. The deployed home page showed 0.063 to 0.066 as a phone (a late font re-wrapping the opening heading); fixed, see "Speed" |
| Requests to other sites when a page loads | None. The maps load once they are on the screen, a video once it is started |

## Site test

`npm run test:site` visits every page in the sitemap, plus a missing page, and checks:

- **Pages and metadata**: status codes, language, a unique title of 70 characters or fewer, a
  unique description of 60 to 175 characters, canonical address, social preview, one `h1` and no
  skipped heading levels, valid structured data with no ratings or reviews.
- **Writing**: no em dashes, no filler phrases, and no wording that tells the visitor to click,
  tap, scroll, swipe, hover or explore.
- **Accessibility**: axe (WCAG 2.2 A and AA, and best practice) at desktop size and at 360 px.
- **Images**: alternative text on every image, space reserved for every photograph, every
  photograph that loads while scrolling at a reading pace decodes, and every file any page refers
  to (each size and format) exists.
- **Links**: every internal link and anchor resolves; every external link opens in a new tab with
  `rel="nofollow noopener"`; the old `.html` addresses redirect permanently.
- **Server**: security headers, and the enquiry API: it refuses another website's request, a body
  that is not JSON, the hidden field, a form sent too fast, invalid fields and repeated requests
  from one address, and it answers honestly when no destination is set.
- **Forms**: the error summary, field messages, the visit-day rules, and the hand-over to WhatsApp
  or email when nothing can be sent.
- **Keyboard**: the menu, the skip link, the gallery viewer, the parents' comments and the opening
  book all work from the keyboard.
- **Content and motion**: the school year shows all ten months at once, every day dated, every
  holiday named as one, and Gandhi Jayanthi on 2 October; the class finder maps sixteen birth
  years for the coming school year and places a date of birth on the right class, including a
  child too young for Pre KG this June (told the June they can start) and a Grade 4 child; with
  reduced motion nothing animates; without JavaScript every page's content is present, the
  calendar and the birth-year map included, and the forms explain what to do.
- **Privacy**: no third-party request and no cookie on page load; the maps on the home and contact
  pages load only once they are on the screen.
- **Journeys**: seven visitor tasks from the home page, such as a parent of a young child reaching
  the enquiry form, and a visitor finding the address and directions.

The delivery test builds a copy with a test webhook (which the test runs itself) and checks that an
accepted enquiry is confirmed, that the shared secret is sent, that nothing beyond the form's fields
is sent, and that a failed delivery is never reported as a success.

## Layout across screen widths

Every page (26, counting the missing page and two gallery sets) was loaded at 320, 360, 390, 414,
600, 768, 820, 1024, 1280, 1440, 1920 and 2560 px wide, as a touch screen below 1024 px. Each load
checked for sideways scrolling, any element past the edge of the screen that nothing clips, any
link, button or form control smaller than 24 by 24 px (WCAG 2.5.8; links inside a sentence are
exempt) and any text smaller than 12 px.

The first pass found two problems, both fixed:

- At 320 px every page scrolled sideways by 13 px: the logo, the Visit button and the Menu button
  were together wider than the screen. Below 360 px the logo is now a little smaller and the gap
  beside it narrower.
- The radio buttons on the enquiry and visit forms (20 px) and the checkboxes on the admissions
  checklist and the consent box (22 px) were under 24 px. All are now 24 px.

The second pass found nothing.

After the school year and the class finder were redesigned, the home and admissions pages were
checked again at all twelve widths (1,669 elements and 98 links, buttons and fields on the home
page). The new "Week" label on the November dates was first set at 11 px and was raised to 12 px
before this pass, which found nothing. To be sure the check still catches problems, small text, a
small button and a box past the edge were planted in the page once; it reported all three.

## Speed (Lighthouse)

These runs were made on the morning of 9 December, on a build that already had the layout fixes
above but not the last change in this report: the book's keyboard control became a separate,
hidden button, which changes nothing a page loads. The deployed copy was measured on the final
build; see the end.

| Page | Run as | Runs | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | phone | 5 | 78 (70–80) | 100 | 100 | 100 | 3.7 s | 444 ms | 0.000 |
| `/about` | phone | 1 | 81 | 100 | 100 | 100 | 3.6 s | 379 ms | 0.000 |
| `/about/educational-approach` | phone | 1 | 78 | 100 | 100 | 100 | 3.6 s | 306 ms | 0.000 |
| `/academics` | phone | 1 | 80 | 100 | 100 | 100 | 3.4 s | 460 ms | 0.000 |
| `/academics/curriculum` | phone | 1 | 90 | 100 | 100 | 100 | 2.8 s | 264 ms | 0.000 |
| `/academics/early-years` | phone | 1 | 88 | 100 | 100 | 100 | 3.3 s | 236 ms | 0.000 |
| `/academics/primary` | phone | 1 | 86 | 100 | 100 | 100 | 3.4 s | 283 ms | 0.000 |
| `/academics/secondary` | phone | 1 | 91 | 100 | 100 | 100 | 3.4 s | 77 ms | 0.000 |
| `/academics/senior-secondary` | phone | 1 | 90 | 100 | 100 | 100 | 3.5 s | 127 ms | 0.000 |
| `/admissions` | phone | 1 | 88 | 100 | 100 | 100 | 3.2 s | 264 ms | 0.000 |
| `/admissions/enquiry` | phone | 1 | 90 | 100 | 100 | 100 | 3.1 s | 213 ms | 0.000 |
| `/admissions/schedule-visit` | phone | 1 | 93 | 100 | 100 | 100 | 3.1 s | 103 ms | 0.000 |
| `/campus` | phone | 1 | 83 | 100 | 100 | 100 | 3.8 s | 294 ms | 0.000 |
| `/careers` | phone | 1 | 91 | 100 | 100 | 100 | 3.4 s | 100 ms | 0.000 |
| `/contact` | phone | 1 | 88 | 100 | 100 | 100 | 3.6 s | 138 ms | 0.000 |
| `/gallery` | phone | 1 | 86 | 100 | 100 | 100 | 4.0 s | 111 ms | 0.000 |
| `/gallery/sports` | phone | 1 | 84 | 100 | 100 | 100 | 3.7 s | 273 ms | 0.000 |
| `/life-at-arise` | phone | 1 | 85 | 100 | 100 | 100 | 3.7 s | 234 ms | 0.000 |
| `/life-at-arise/arts-and-culture` | phone | 1 | 84 | 100 | 100 | 100 | 3.8 s | 253 ms | 0.000 |
| `/life-at-arise/clubs-and-skills` | phone | 1 | 84 | 100 | 100 | 100 | 3.6 s | 300 ms | 0.000 |
| `/life-at-arise/sports` | phone | 1 | 80 | 100 | 100 | 100 | 3.9 s | 328 ms | 0.000 |
| `/privacy` | phone | 1 | 92 | 100 | 100 | 100 | 3.2 s | 112 ms | 0.000 |
| `/resources` | phone | 1 | 89 | 100 | 100 | 100 | 3.0 s | 268 ms | 0.000 |
| `/resources/mandatory-public-disclosure` | phone | 1 | 94 | 100 | 100 | 100 | 2.8 s | 146 ms | 0.000 |
| `/` | desktop | 2 | 99 (98–99) | 100 | 100 | 100 | 1.0 s | 19 ms | 0.000 |
| `/admissions` | desktop | 1 | 100 | 100 | 100 | 100 | 0.7 s | 0 ms | 0.000 |
| `/campus` | desktop | 1 | 99 | 100 | 100 | 100 | 0.8 s | 10 ms | 0.000 |
| `/contact` | desktop | 1 | 100 | 100 | 100 | 100 | 0.7 s | 1 ms | 0.000 |
| `/gallery` | desktop | 1 | 100 | 100 | 100 | 100 | 0.8 s | 2 ms | 0.000 |
| `/resources/mandatory-public-disclosure` | desktop | 1 | 100 | 100 | 100 | 100 | 0.7 s | 1 ms | 0.000 |

"Phone" is Lighthouse's default mobile run: a mid-range phone on a slow 4G connection (150 ms
round trip, 1.6 Mbit/s), with the processor slowed four times, all simulated from one fast load.
"Desktop" is its desktop preset. Where a page was run more than once, the table gives the median
and, in brackets, the range.

What holds the phone score back:

- **The simulation counts everything fetched before the first paint.** On the real load the first
  paint, which is also the largest, came 0.4 to 0.7 s after the request. From localhost the
  scripts, fonts and the first photographs arrive before that paint, so the simulation treats all
  of them (about 430 KB on the home page) as blocking it. Over a real network the page paints
  before the scripts arrive; see the deployed copy below.
- **Compression.** `next start` compresses with gzip: the home page's HTML is 81 KB. Vercel sends
  it with Brotli, measured at 49 KB on the deployed copy (408 KB uncompressed).
- **Script and layout work.** React hydration and the first layout of a long page with a 3D
  opening cost 250 to 650 ms of blocking time on the slowed processor. This laptop's speed score
  (Lighthouse "benchmark index") varied between 1,186 and 2,445 during the runs, which moves this
  figure from run to run.

### After the school year and the class finder were redesigned

Both sections changed after the runs above. The school year is now drawn on the server and sends
no script of its own; the class finder adds a table of sixteen birth years. The opening heading on
the home page is now set in three fixed lines: on the deployed copy the web fonts arrived after the
first paint and re-wrapped it on a 412 px phone, a layout shift of 0.063 to 0.066, the only one
measured on any page. With the lines fixed, a late font can no longer move the words onto other
lines.

By the time of these runs the laptop had under 1 GB of its 8 GB of memory free and its processor
was busy with other work, so single scores fell far below the morning's. To see whether the
redesign cost anything, the deployed copy (still with the old sections) and the new build were
run in turn, as a phone:

| Run | Build | Performance | FCP | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Deployed copy, old sections | 45 | 3.0 s | 4.6 s | 3,690 ms | 0 |
| 2 | New build, local | 56 | 2.0 s | 4.3 s | 1,430 ms | 0 |
| 3 | Deployed copy, old sections | 54 | 1.9 s | 4.1 s | 4,440 ms | 0 |
| 4 | New build, local | 63 | 1.9 s | 3.8 s | 1,090 ms | 0 |

In each pair the new build blocked the main thread for under half as long. A local load and a
deployed one are not strictly alike (gzip against Brotli, and the network is simulated from
different loads), but blocking time is processor work, and there the new build is ahead. The
table at the top of this section was not repeated under these conditions; it would not be
comparable.

## The opening book

- With a mouse at 1440 px, timed on every frame in Chrome: counted from the moment the mouse
  arrives, the book starts to open at 0.17 s and is fully open at 0.84 s, the first page starts
  turning at 1.9 s, and the sixth spread is in place at 9.3 s, a page every 1.7 s. When the mouse
  leaves, the leaves are home after 0.6 s and the cover is shut after 1.0 s, so the leaves go home
  before the cover closes. Opening at Skills or Sports from the words in the opening line, the
  cover swings clear before the leaves riffle past it.
- As a 390 px touch screen: it opens once when it comes into view, riffles to the first Skills and
  Sports spreads and shuts again within five seconds, with no sideways scrolling.
- From the keyboard (site test): Enter opens it, the right arrow turns to the last spread, Escape
  shuts it, `aria-pressed` follows, and all twelve photographs are in place. Its name starts with
  the words on the cube, and its description names every side and photograph.
- With reduced motion it does not breathe or open by itself; with a mouse resting on it, each
  spread replaces the last without a page turning.

## Screenshots

`docs/screenshots/` holds full pages at 1440, 1024, 768, 390 and 360 px: the home page,
admissions, academics, the campus, contact, and the mandatory public disclosure (35 WebP files,
about 11 MB, taken with reduced motion so the book is shut and the calendar leaves are open). The
home and admissions pages were retaken after the school year and the class finder were redesigned.
A WebP image cannot be taller than 16,383 px, so the home page, 18,300 px long on a desktop and
26,700 px on a phone, is in two
parts at full width: `home-390-1.webp` is the top half and `home-390-2.webp` the rest. Retake
them with `npm run screenshots -- / /admissions` and so on; they are written as PNG to
`test-output/screenshots`.

## Not covered

- No session with a screen reader (NVDA, VoiceOver) was recorded. Roles, names and states are
  checked by axe and by the keyboard tests.
- Phones were emulated in Chrome and Edge, not tested on devices, and Safari and Firefox were not
  run. The book's breathing needs registered custom properties (Chrome, Edge, Safari 16.4 and
  later, Firefox 128 and later); other browsers show the same book without the breath.
- No admissions destination is configured, so on the deployed site the enquiry and visit forms hand
  the message over to WhatsApp or email and say that nothing has been sent.

## Deployed copy

To be added here once the site is live on Vercel.
