# Test report

The newest round comes first. The sections after it are the record of earlier rounds, kept as they
were written: the class finder, the document checklist, the fees section and the call-back form they
mention are no longer on the site.

## One-step form and the admin panel (30 December 2026)

What changed: the form is one step (grade, name, phone, optional email) with Submit and WhatsApp
buttons; a WhatsApp button bottom left; no parent or student logins; portraits (placeholders),
contact details, subjects and section spacing reworked; a full admin panel. Run against production
builds on a Mac with Apple silicon.

| Check | Result |
| --- | --- |
| Site test: pages, forms, visitor journeys | 994 of 994, 53 of 53, 28 of 28 |
| Responsive check, 28 screen sizes | 8,295 of 8,295 |
| Admin panel (`npm run test:admin`), desktop and phone, with stand-in services | 554 of 554 |
| Typecheck and lint | Clean |
| Real Safari on an iPhone 17 simulator, upright and sideways, keyboard up | The box being filled in stays visible |

Not done this round: Lighthouse, a real phone, iPad Safari, and sending through real email,
WhatsApp or Blob services (none is set up yet).

## The parent-friendly flow (29 December 2026)

What changed: one two-step form for an enquiry or a visit, the new Admissions page, the header of
the previous site, a Home half as long, and the hour-by-hour day and the calendar on a page of their
own (`/school-day`). Run against production builds (`next build`, Next.js 16.5.1, served with
`next start`) on a Mac with Apple silicon, in Chrome driven by Playwright and by hand in real Safari.

| Check | Result |
| --- | --- |
| Site test (`npm run test:site`): 30 pages, the forms and the visitor journeys | 1,000 of 1,000 (pages 913, forms 58, journeys 29) |
| Delivery and admin panel (`npm run test:site -- --configured`), with a stand-in inbox and sheet | 34 of 34 |
| Responsive check (`npm run test:responsive`): 31 pages at 28 screen sizes, 280 px to 2560 px, upright and sideways, and with large text | 7,347 of 7,347 |
| The same on Home, Admissions and the admin panel with every dated part set | 711 of 711 |
| The opening heading at every fourth width from 280 to 2000 px, with and without motion | No word broken over two lines |
| Safari on iOS 27.3 (simulator): iPhone 18 Pro upright and sideways, dark mode on and off, and iPad mini | Looked at and used by hand; what it found is below, all fixed |

**What real Safari showed that the emulated phones did not, all fixed.**

- The keyboard's "next" arrow could leave the box being filled in completely behind the keyboard.
  The pop-up now brings that box and its label into view with the next one below. The site test
  checks it: without the fix, four of six moves between boxes end out of sight.
- Held sideways, the keyboard leaves about 67 px. The box itself is now whole in that space.
- The button bar at the foot of the pop-up covered the next box, and Safari then greyed its arrow.
  On phones and tablets the button now follows the last box.
- A strip of the page showed between the form and the keyboard. It is now white.
- "Admissions Open 2027-28" wrapped onto two lines: Safari sets those letters slightly wider. The
  site test now asks for room to spare at nine phone widths.
- A focus frame was drawn around the logo when the menu opened, and around the button that had
  opened a pop-up after it closed. It is now drawn only for someone using a keyboard.
- In dark mode the phone may darken a site by itself. The site now says its colours are light only.
- An iPad left half the opening of Home empty. The words and the book now stand side by side from
  744 px, and the admissions banner and both figures are on a tablet's first screen.

**Speed on a slow phone.** Chrome at 412 px with its own slow 4G (150 ms, 1.6 Mbit/s) and the
processor slowed four times; three runs each, the previous build (`911148c`) and this one in turn.
Medians; the runs of a build differed by 0.02 s at most.

| Page | Build | First paint | Largest paint | Loaded | Sent | Length of the page |
| --- | --- | --- | --- | --- | --- | --- |
| Home | previous | 0.46 s | 2.52 s | 2.41 s | 578 KB | 27,570 px |
| Home | this one | 0.44 s | 2.37 s | 2.27 s | 571 KB | 13,447 px |
| Admissions | previous | 0.45 s | 0.45 s | 2.14 s | 430 KB | 14,194 px |
| Admissions | this one | 0.42 s | 1.24 s | 2.74 s | 551 KB | 5,881 px |

Blocking time was 0 to 1 ms and layout shift 0.002 or less on all of them. The largest thing the
Admissions page paints used to be a line of text and is now a photograph (14 KB), so it comes later
and is still well inside the 2.5 s Google calls good. A real phone on mobile data will be slower
than this Mac.

**Not covered in this round.**

- Lighthouse was not run: it is not installed on this machine. The figures above come from Chrome
  itself and cannot be compared with the scores further down.
- Firefox, Android phones in the hand, and a session with a screen reader.
- The Google Sheet script on Google itself. Its logic was run with stand-ins for Google's services
  (`docs/google-sheet.md` has the steps for a first real test).
- The full site test on the deployed copy. See below for what was checked there instead.

**Published for a try-out.** On 29 December 2026 commit `d379ff4` was deployed to
<https://arise-salem.vercel.app>. Its 30 pages and the admin page were each opened once in Chrome as
a 390 px phone: all answered 200 with one heading, no failed request, no script error, no broken
picture and nothing wider than the screen. The enquiry form was filled in up to its last button,
which was not pressed, because it writes to the school's real number. The full test was left out on
purpose: its hundreds of quick requests from one address can set off Vercel's bot filter just when
the school is trying the site. <https://arisesalem.vercel.app> was not touched.

## The first site (9 December 2026)

Run on 9 December 2026 against a production build (`next build`, Next.js 16.5.1) served with
`next start` on `http://localhost:3100`, on Windows 11: the site test in Edge, the layout check in
Chrome, and Lighthouse 12.8 in Chrome 158. The deployed copy was checked afterwards (see the end).

### Summary

| Check | Result |
| --- | --- |
| Site test (`npm run test:site`) | 938 of 938 checks passed (the calendar's year rule and notice included) |
| Online delivery (`npm run test:site -- --delivery-only`, with a test webhook) | 4 of 4 checks passed |
| Layout: 26 pages at 12 widths from 320 to 2560 px (312 page loads), then the home and admissions pages again after the redesign (24 loads) | No sideways scrolling, nothing cut off at the edge, no tap target under 24 px, no text under 12 px |
| Lighthouse accessibility, best practices and SEO | 100 on every page, as a phone and on a desktop |
| Lighthouse performance on a desktop | 98 to 100 |
| Lighthouse performance as a phone | 78 to 94 (home page median 78) before the school year and class finder were redesigned; the redesign measured faster than the old sections under the same conditions. See "Speed" |
| Layout shift (CLS) | 0.000 on every local run. The deployed home page showed 0.063 to 0.066 as a phone (a late font re-wrapping the opening heading); fixed, see "Speed" |
| Requests to other sites when a page loads | None. The maps load once they are on the screen, a video once it is started |
| Deployed copy (<https://arisesalem-eta.vercel.app>) | After the pop-up form went live, site test 936 of 936. Before it, Site test 915 of 916 (one connection reset, not repeated in six reloads); Lighthouse as a phone 69 on the home page (median of five, 43 to 92 with the laptop's speed), 94 on the gallery; 96 on a desktop. See "Deployed copy" |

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
- **Forms**: the guided steps, the error summary, field messages checked as a field is left, the
  visit-day rules, and the hand-over to WhatsApp or email when nothing can be sent.
- **Pop-up**: every link to the enquiry or visit page opens the form in place. Opening and closing
  (the close button, Escape, the dimmed page and the browser Back button), focus going in and
  returning to the link, Tab staying inside, switching between enquiry and visit, a date of birth
  choosing the class, the class finder's link choosing Pre KG, the honest hand-over, and a 360 px
  phone sheet with axe at both sizes.
- **Keyboard**: the menu, the skip link, the gallery viewer, the parents' comments and the opening
  book all work from the keyboard.
- **Content and motion**: the school year shows all ten months at once, every day dated, every
  holiday named as one, and Gandhi Jayanthi on 2 October; the class finder lists fifteen classes with
  the birth dates each takes for the coming school year, can look a year or more ahead, and places a date of birth on the right class, including a
  child too young for Pre KG this June (told the June they can start) and a Grade 4 child; with
  reduced motion nothing animates; without JavaScript every page's content is present, the
  calendar and the class staircase included, and the forms explain what to do.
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

After the phone header (icon menu button and the action bar at the foot), the new opening typography,
the larger book and the class staircase, the layout check was run again at twelve widths from 320 to
2560 px on the home, contact, enquiry and visit pages (36 page loads): nothing scrolled sideways,
nothing ran past the screen edge, no tap target was under 24 px and no text under 12 px.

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
no script of its own; the class finder then added a table of sixteen birth years (later replaced by a staircase of fifteen classes). The opening heading on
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

### Letting the browser skip the sections below the first screen

Tried and not kept. `content-visibility: auto` on the home page's sections and the footer lowered
blocking time (160 and 200 ms against 400 and 250 ms for the same page without it, alternating
runs, benchmark index 2,450 to 2,660) but did not change the score beyond its run-to-run range
(85 and 90 without, 89 and 87 with). It also cost accessibility: axe, and so Lighthouse, cannot work
out colours inside skipped sections, so the contrast audit failed and the accessibility score fell
from 100 to 97, and the 360 px axe check in the site test failed. A phone-sized speed gain that
small is not worth a lower accessibility score. With the laptop quiet, the live home page scored 85
and 90 as a phone in these runs, against 69 earlier under heavy load.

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

`docs/screenshots/` holds full pages at 1440, 768 and 390 px, retaken on 29 December 2026: the home
page, admissions, the school day and calendar, primary school, the campus, contact, and the
mandatory public disclosure (21 WebP files, about 6 MB). They were taken with reduced motion, so the
book is shut. In a full-page picture the bar at the foot of a phone's screen lands where the first
screen ended, and the Google map is an empty frame. Retake them with
`npm run screenshots -- / /admissions` and so on; they are written as PNG to
`test-output/screenshots`.

## Admissions campaign and admin panel (25 December 2026)

Run on 25 December 2026 against production builds (`next build`, Next.js 16.5.1, served with
`next start`) on Linux, in Chrome driven by Playwright. Two builds were tested: the site as it
deploys with nothing configured, and a copy with a test inbox, a test webhook, an admin password
and a scratch campaign file (README, "Testing").

| Check | Result |
| --- | --- |
| Site test (`npm run test:site`), nothing configured | 960 of 963. The three that failed are the three disclosure PDFs still held on arisesalem.com, which the test machine's network could not reach; they are the same three as before this work and nothing in it touches them |
| Delivery and admin panel (`npm run test:site -- --configured`) | 34 of 34: delivery 9, admin panel 25 |
| Responsive check (`npm run test:responsive`), 30 pages at 27 screen sizes | 6,060 of 6,060 |
| Responsive check on the Admissions page with every dated part shown, and on the signed-in admin panel | 404 of 404 |
| Lighthouse 13.9 as a phone, Admissions page with every dated part shown, three runs | Performance 97 to 98, accessibility, best practices and SEO 100. First paint and largest paint 1.1 s, blocking time 170 to 190 ms, layout shift 0. Measured on the build machine (benchmark index 2,000 to 2,590), which is faster than a phone on mobile data |

**What the configured run does.** It sends an enquiry by both routes and checks the email (inbox,
subject, text, key) and the webhook (fields, shared secret, nothing extra); sends one with both
routes down, which must be reported as not sent; and with each route down in turn, which must
still be reported as received. It sends a call-back request from a phone-sized screen, arriving
from an advertisement's link and pressed at once, and checks the request, the "Ref" line and the
announced step. In the admin panel it checks that a wrong password opens nothing; that signing in
sets one cookie, for `/admin` only, HTTP-only and same-site; that a past date, a class marked
full with seats left and a seat count that is not a number are refused and named, with what was
typed kept; that a full campaign is on the Admissions page on the very next visit, each part in
the right words, with the days counted, the class finder naming the child's class, axe at desktop
and 360 px and no sideways scroll at 320 and 360 px; that a save after the sign-in has ended is
refused and keeps what was typed; that closing admissions, and then emptying the campaign, each
leave the page saying only what is then true; and that signing out closes the panel.

**What the responsive check found, all fixed.**

- At 320 px the home page was 7 px wider than the screen: "Dimensions." in the opening did not
  fit its line. The title's smallest size now gives way on screens narrower than about 345 px.
- At 280 px, and on phones set to large text, the opening book's shadow reached past the edge;
  the opening section now keeps what is drawn in it to the screen.
- On phones set to large text, the board results on the home page and the tables of the
  mandatory public disclosure (also at 280 px) widened the page instead of scrolling in their own
  boxes. Their columns now keep to the screen.
- A heading word, or words kept together, too wide for its line widened the page (seen at 360 px
  with text at 130%). Such a word now breaks inside itself; where it fits, nothing changes.
- On a screen 180 px tall (a small laptop zoomed to 400%, the size WCAG asks a page to reflow
  at) the header and the action bar took most of the screen. Under 320 px of height the header
  now moves away with the page and the action bar is left out.

**What the site test found in the new work, all fixed.**

- On the page a parent lands on from an advertisement, the WhatsApp links learned the
  advertisement's name only when pressed, so "open in a new tab" lost it. They now read it from
  the page's own address.
- The stored campaign is remembered between builds. A copy of the site pointed at a different
  store was handed what the previous one held, for up to six hours. Each store's memory is now
  kept under its own name.
- A three-box form can be filled by a phone in under the three seconds the server allows a
  person; the form now waits out the difference rather than being refused.
- One existing check (the parents' comments) read a colour two frames after a key press, which
  failed once on a busy machine. It now waits for the colour, for up to two seconds.

**Not covered in this round.**

- Safari's and Firefox's engines. They could not be installed on the test machine (its network
  blocks the download), so every check above ran in Chrome's engine. The responsive check can be
  run in either with one option once they are installed (README, "Testing").
- Real phones. Screen sizes, touch and large text were emulated.
- The real stores. The campaign was saved to a local file and the email went to a stand-in inbox;
  Vercel Blob and Resend themselves are first used when they are connected.
- The live stores apart, the deployed preview was only looked at, not put through the tests: the
  test machine cannot reach `vercel.app`. On Vercel the preview built from this branch serves the
  Admissions page with the example dates and seats and the line that says they are examples, and
  its admin panel says it is not switched on, as no password is set there.

**Found while deploying.** The first preview built from GitHub answered 404 on every page: the
Vercel project's Framework Preset is "Other", so Vercel ran the build and then served the
`public` folder alone. `vercel.json` now names the framework, which overrides the preset for
every deployment built from the repository.

**Published.** `main` was published on 25 December 2026. It reached <https://arisesalem.vercel.app>,
the address of the Vercel project that is connected to GitHub, where the Admissions page was
looked at after the deployment: the opening, the calendar leaf counting to June, the WhatsApp
action, the call-back form in its hand-over mode, and the action bar. <https://arise-salem.vercel.app>
and <https://arisesalem-eta.vercel.app> belong to an older project in another Vercel account and
still show the site of 9 December (README, "Deploying").

## Not covered

- No session with a screen reader (NVDA, VoiceOver) was recorded. Roles, names and states are
  checked by axe and by the keyboard tests.
- Phones were emulated in Chrome and Edge, not tested on devices, and Safari and Firefox were not
  run. The book's breathing needs registered custom properties (Chrome, Edge, Safari 16.4 and
  later, Firefox 128 and later); other browsers show the same book without the breath.
- No admissions destination is configured, so on the deployed site the enquiry, visit and
  call-back forms hand the message over to WhatsApp or email and say that nothing has been sent.

## Deployed copy

The site is live on Vercel at <https://arisesalem-eta.vercel.app>, deployed from the command line
on 9 December 2026 from commit `e01c0fb`; the school's own domain is not connected yet. That
address answers every request with `X-Robots-Tag: noindex`, so it stays out of search results
until the domain moves, and Lighthouse's SEO check fails there for that reason (it scored 69 for
SEO on this address earlier in the day). On arisesalem.com the header is not sent. The other
security headers are in place, with Vercel's `Strict-Transport-Security` added.

- **Site test against the deployed copy**: 915 of 916 checks passed on the final run, which found
  one more link to check than the other runs (all 217 links passed). Its one failure was a single
  connection reset while the enquiry page loaded a file; loaded six more times, the page made 57
  requests each time with no failure and no console error. The run before it passed 914 of 915:
  closing the gallery viewer did return focus to the photograph last viewed, but the test looked 200
  ms after Escape, before the page, still busy, had run the dialog's close event. Timed on its own
  four times, focus reached that photograph 8 to 15 ms after Escape. The test now waits up to 2 s
  for focus to settle and still fails if it never gets there.
- **The redesigned sections**: the home page carries the ten calendar leaves (Gandhi Jayanthi on
  2 October among them) and the birth-year map, and the admissions page carries the map. The home
  page's HTML is 55 KB with Brotli.

Lighthouse on the deployed copy, the afternoon of 9 December, performance only (accessibility,
best practices and SEO were measured on the local build above):

| Page | Run as | Runs | Performance | FCP | LCP | TBT | CLS | Laptop speed (benchmark index) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | phone | 5 | 69 (43–92) | 2.0 s | 4.0 s | 600 ms | 0 (0 to 0.002) | 951 to 2,149 |
| `/admissions` | phone | 2 | 74 and 89 | 1.5 s | 2.5 to 2.7 s | 350 to 1,050 ms | 0 | 914 and 1,265 |
| `/gallery` | phone | 1 | 94 | 1.6 s | 2.0 s | 220 ms | 0 | 1,163 |
| `/` | desktop | 1 | 96 | 0.7 s | 0.8 s | 10 ms | 0 | 815 |

For the home page the table gives the median of five runs and, in brackets, the range. The phone
score follows the laptop's speed more than anything on the page: the one run with the laptop at
full speed (benchmark index 2,149) scored 92, and the runs near 1,000 scored 58 to 70. The rest is
the work described under "Speed": styling and laying out a long page, then hydrating it, which took
2.1 to 4.7 s of main-thread time per load on the home page against about 1 s on the admissions
page.

Before this deployment the deployed home page scored 73 to 85 as a phone, with the layout shift of
0.063 to 0.066 described under "Speed"; it is now 0 to 0.002, the late font only nudging letters
within the fixed lines. One earlier run of the gallery scored 35 because of a single 10-second task
that Lighthouse could not attribute to any script; run again on this deployment it scored 94.
