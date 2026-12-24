# Design system

Everything visual is defined in `src/app/globals.css`. This page explains the decisions so they
can be kept when the site changes.

## Colour: only the logo

Every colour on the site comes from the ARISE logo, sampled from `public/brand/arise-logo.png`.
There is no cream, beige, grey or any hue the logo does not use. Tints and shades of the five logo
colours give text, rules and depth.

| Token | Hex | From the logo | Used for |
| --- | --- | --- | --- |
| `blue` | `#134a8b` | The "ARISE" letters | Links, primary buttons, month names, the cube's Studies cover, assessment tags |
| `burgundy` | `#590000` | "International School of Excellence", the pencil | Small labels, "Now", parent–teacher meetings |
| `green` | `#19a601` | The leaves | "First day", admissions dates, the staircase's final step, the cube's Skills side |
| `leaf` | `#94c002` | The light leaves | Breaks and holidays |
| `yellow` | `#fec200` | The pencil tip | Main actions, the school year ground, the staircase, the cube's Sports side |
| `white` | `#ffffff` | The ground the logo sits on | The page |
| `ink` | `#0e1f38` | Logo blue, darkest shade | Body text |
| `blue-deep` | `#0d3566` | Logo blue, shaded | Dark sections, button hover |
| `muted` | `#3d5679` | Logo blue, shaded | Secondary text (7.5:1 on white) |
| `field` | `#5f84b0` | Logo blue, 68% on white | Form borders (3.9:1), lesson periods in the day bar |
| `dim`, `soft` | `#a1b7d1`, `#d6dfea` | Logo blue tints | Text on dark grounds |
| `rule` | `#d2dde9` | Logo blue, 19% on white | Hairlines |
| `mist` | `#eef2f7` | Logo blue, 7% on white | The quiet alternate ground |
| `blue-tint`, `yellow-tint`, `yellow-shade`, `green-ink`, `yellow-deep` | | Tints and shades | The faces of 3D shapes, hover, green text |

### Grounds

Sections take one of five grounds, set with a class on the section:

- `on-white`: the default.
- `on-mist`: the alternate ground for quieter sections, and the home page map.
- `on-dark`: logo blue, shaded. The school day, the admission staircase, the parents' comments,
  the visit band.
- `on-yellow`: the logo yellow. Used once on the home page, for the school year, so it reads as
  the page's warmest moment.
- Photographs.

## Type

- Headings: **Literata** (a book serif with Tamil-capable fallbacks), weight 500. It is self-hosted
  as two fixed optical sizes (`src/app/fonts/`): the 24pt text cut for serif text and headings
  below about 48px, and the 72pt display cut (`--font-display`) for `display` and `display-xl`
  from 600px wide, `title-1` from 800px wide, the affiliation number and the big numbers in the
  school day. One variable font with an optical-size axis looked the same but cost phones a
  separate font instance for every heading size.
- Text: **Source Sans 3**, 17px base, line height 1.65.
- Sizes are fluid (`clamp`). `display-xl`, `title-1` to `title-3`, `lead`, `small`.
- Numbers in times and results use tabular figures.

## Depth: solid shapes, no soft shadows

The 3D language is **solid blocks in the logo colours**: a flat face, a lighter top face and a
darker side face, drawn with CSS only. No blurred drop shadows, no glass and no gradients.

| Where | What |
| --- | --- |
| Opening (home) | A cube in the logo colours (Studies on the blue cover, Skills and Sports on its sides, Pre KG to Grade 12 and the CBSE affiliation on the others) that is also a picture book: it opens in the middle and its pages turn, showing twelve school photographs in six spreads, two each for Studies, Skills and Sports. Walls turned from the light are darker and its shadow falls away from the light. See "The opening book" below. |
| Studies, Skills and Sports (home) | A leaflet in the colour of each side of the cube, folded in a zigzag, with three photographs. It unfolds as it comes into view and lies flat under the mouse. |
| Admission steps (home) | Six yellow blocks climbing as a staircase to a green final step. On wide screens the ground line draws across and the blocks rise from it in turn when the section comes into view. On phones each step is a small cube. |
| Class finder | The question and a date-of-birth field on the left, the answer as a solid blue block with depth on the right (it turns over about its left edge when it changes), and below them every class as a staircase from Pre KG to Grade 12, coloured by stage (Early Years yellow, Primary School leaf green, Middle and Secondary blue, Senior Secondary burgundy). Each step gives the age on 31 May and the birth dates it takes; the child's step is lifted, ringed and flagged "Your child". The school year is chosen by chips (this year and the next three), so a parent can look ahead. |
| School year (home) | Ten white calendar leaves hung from blue bindings on the yellow ground, June to March, every dated day on its leaf beside a block in the colour of its kind: assessments blue, parent–teacher meetings burgundy, holidays green, celebrations yellow, term dates and admissions in blue outline. A key across the top uses the same blocks, and holidays also say "holiday" in words. Five leaves to a row on wide screens, so June to October sits above November to March. As each leaf comes into view, a deep blue page over it lifts away from the binding like a desk calendar. |
| Parents' comments (home) | Every phrase that speaks to a theme is underlined in yellow from the start. The theme keys are white keycaps with a solid blue edge and a count ("3 of 4"); the chosen key is yellow and pressed in. |
| Map (home and contact) | The Google map sits in a white frame on a solid board, with a blue bottom face and a darker side face. |

## Motion

Motion explains what changed; nothing moves only to decorate. Rules:

- **Reduced motion is respected.** With "reduce motion" set, the motion script never runs, and
  a global rule shortens any remaining animation to nothing. The site test checks that nothing animates.
- **Content never depends on motion.** Hidden starting states apply only after the script in the page
  head has set `data-motion` on `<html>`. If the script fails or JavaScript is off, everything is visible.
- **No scroll-jacking.** Scrolling is never intercepted. Scroll-linked effects use CSS scroll timelines
  where the browser supports them and do nothing elsewhere.
- **Durations:** micro 120–250 ms (key presses, hover), interface 200–450 ms (panels, answers),
  editorial 450–800 ms (section reveals, page turns).

The timing tokens are `--fast` (160 ms), `--ui` (280 ms) and `--slow` (640 ms), with the easings
`--ease`, `--ease-out` and `--ease-in-out`.

| Animation | Duration | Easing |
| --- | --- | --- |
| Hover and key presses (buttons, theme keys, links) | 160 ms | `--ease` |
| Menu opening and gallery fades | 280 ms | `--ease` |
| Class finder answer turns over | 520 ms | `--ease-out` |
| Birth-year map fills in, rows 40 ms apart, each year from January on | 560 ms | `--ease-out` |
| Class finder pin drops onto the day | 360 ms | `--ease-out` |
| A calendar leaf's cover lifts, leaves of a row 110 ms apart | 720 ms | `--ease-in-out` |
| The opening book: cover opens (after 80 ms) | 640 ms | `--ease-in-out` |
| The opening book: a page turns | 680 ms | `--ease-in-out` |
| The opening book: leaves go home, then the cover shuts (after 320 ms) | 380 ms, 640 ms | `--ease-in-out` |
| The opening book: one breath | 3.2 s | `--ease-in-out` |
| A Studies, Skills or Sports leaflet unfolds, panels 110 ms apart | 800 ms | `--ease-out` |
| Sections rise into view; list items 70 ms apart | 650–700 ms | `--ease-out` |
| Staircase ground drawn, then blocks rise 90 ms apart | 700–800 ms | `--ease-out` |
| Headline words rise, 45 ms apart | 800 ms | `--ease-out` |
| Photograph opens (clip) and settles (scale) | 800 ms | `--ease-out` |
| Opening photograph's yellow curtain | 760 ms | `--ease-in-out` |
| Parents' comments: the yellow underlines draw in with the comments, and redraw for a chosen theme | 700 ms | `--ease-out` |

### The opening book

`components/home/SchoolCube.tsx` and the "cube is a book" rules in `globals.css`. It is drawn with
CSS 3D transforms and moved by three registered custom properties (`@property`, numbers that
inherit): `--book-open` (0 shut, 1 open), `--book-page` (how many leaves are turned) and
`--book-breath` (0 to 1). Registering them lets CSS transition them smoothly and multiply them,
so a breath fades out as the book opens. Nothing re-renders while it moves.

- **At rest it breathes.** The book rises a little and its cover lifts, as a thick book does, so
  the photographs show between the pages for a moment. With a mouse it breathes twice when it
  first comes into view, then only while the mouse moves in the opening, and always stops between
  breaths. Nothing moves on its own for more than five seconds (WCAG 2.2.2).
- **The mouse resting on it opens it.** After 160 ms it turns to the reader and opens. The first
  page turns 950 ms after the cover is open; then a page turns every 1.7 s to the last spread.
  The words Studies, Skills and Sports in the opening line open it at their own spread.
- **Shutting**, the leaves go home first and the cover follows. Opening at a later spread, the
  leaves wait 380 ms for the cover to swing clear of them.
- **On touch screens** it opens once when it comes into view, riffles to the first Skills and
  Sports spreads and shuts again, all within five seconds. A tap opens or shuts it; a swipe turns
  a page when it is open and spins it when it is shut.
- **From the keyboard** it is a toggle button: Enter or Space opens and shuts it, the arrow keys
  turn the pages and Escape shuts it. The button is hidden from view and the cube shows its focus
  ring; its name starts with "Studies, Skills and Sports", and a hidden description names every
  side and photograph. To screen readers the cube itself is a picture, so the words drawn on it
  are not read twice.
- **Its photographs load only once it is in view**, after the headline has painted.
- **Leaves** share one spine, a pixel apart in each pile, so the last one turned lies on top.
  Leaf n turns while `--book-page` passes from n - 1 to n; adding a spread to `bookPages` in
  `src/app/page.tsx` adds a leaf.
- With reduced motion it does not breathe, and on touch screens it does not open by itself. With
  a mouse resting on it, it still opens and reads on, but each spread replaces the last without
  a page turning.

### Reveals

How reveals work: elements carry `data-reveal` (`rise`, `words`, `stagger`, `photo`, `draw`, `leaflet`). One
IntersectionObserver in `src/lib/motion.ts` marks them `data-revealed` as they come into view; a
MutationObserver picks up elements added later. `reveal()` adds the attribute in components.

## Components

| Component | File | Notes |
| --- | --- | --- |
| Opening book | `components/home/SchoolCube.tsx` | A toggle button (`aria-pressed`) with a description; mouse, touch, swipe and keyboard as described above |
| Studies, Skills and Sports | `components/home/StrandRows.tsx` | Everything in view from the start; the leaflets are decoration over real photographs and text |
| Class finder | `components/ClassFinder.tsx`, `lib/classes.ts` | The staircase is an ordered list of fifteen classes; each step's birth dates are in a hidden full sentence and shown in short form. The school year is the year the page was built until it runs, then worked out from today's date in India (from November, the year that starts next June), so it moves on by itself; the year chips let a parent choose a later one. A child too young for the chosen year moves the finder to the year they can start. A date of birth is placed on the device and answered in a polite live region; nothing is sent |
| Header on phones | `components/Header.tsx`, `components/MobileMenu.tsx` | Logo and one square icon button (three leaves of a book) named "Menu" for screen readers; the full menu opens as a sheet with a Close icon |
| Action bar on phones | `components/MobileDock.tsx` | Fixed at the foot below the desktop navigation width, in the order a parent is most likely to want: WhatsApp (yellow, the widest; nofollow, new tab), Call back (the short form on the Admissions page) and Call. The page ends clear of it, and on a screen under 320 px tall it is left out and the header moves away with the page |
| Admissions opening | `components/admissions/AdmissionsHero.tsx` | On the dark ground. The school line, one statement ("Admissions for June 2027 are open."), the calendar leaf, a sentence about the school, then one main action (WhatsApp, a yellow key with a darker edge) and one alternative (Request a call back). On a phone the leaf and the two actions come straight after the heading, so the first screen holds what is open, by when and what to do; from 64rem the photograph stands beside the words with the leaf hung on its lower corner |
| Calendar leaf | `components/admissions/TimeLeaf.tsx` | The desk-calendar leaf of the school year, used for the one day that matters next: a last date with the days left, or the month school starts with the weeks to it. Counted again in the browser from today's date in India, and it takes itself off once the day has passed |
| Seats and dates | `components/admissions/CampaignBoard.tsx` | One solid block for each class the office has counted, in the colour of its state (green open, yellow few, blue waiting list, burgundy full) and with the state in words, so colour is never the only signal. Each block is a link that starts a WhatsApp message about that class. An open day (with a small leaf for its date) and a fee offer sit below as cards. A part the school has not set is not drawn; with none set, neither is the section |
| Call-back form | `components/admissions/CallBackForm.tsx` | Three boxes and a time of day, on one step. Each box is checked as it is left, and an error summary takes the focus. It sends through `/api/enquiry` when the site can deliver; otherwise it places the request in a WhatsApp message and says that nothing has been sent |
| WhatsApp links | `components/WhatsAppLink.tsx`, `lib/messages.ts` | An ordinary link with a first message already written, which the parent can change. A visit that came from an advertisement has that advertisement's name added as a last line |
| Admin panel | `app/admin/` | The school's own page (`docs/admin-panel.md`), in the site's form styles, with its Save bar kept at the foot of the screen. Not linked from the public site, and the public action bar is left off it |
| Home opening | `app/page.tsx`, `components/home/SchoolCube.tsx` | A small stack of the three strand colours with the school line, "Learning in" as a plain lead, then "three" in blue underlined in thirds of blue, green and yellow, and "dimensions." The book beside it is sized to its half of the screen (about 300 px on a wide screen, 170 px on a phone) so, open, it stays inside |
| School day | `components/DayStory.tsx`, `components/DayBar.tsx` | The day drawn to scale; the clock follows the scroll |
| School year | `components/YearCalendar.tsx` | Rendered on the server with no script. An ordered list of ten months, each a heading with its days; each day's date is a `time` element, and a span reads "7 to 11". The key is a plain list |
| Documents checklist | `components/DocumentChecklist.tsx` | Ticks stay in the browser only |
| Parents' comments | `components/home/Voices.tsx` | All themed phrases are marked from the start. Theme keys are toggle buttons (`aria-pressed`) that also preview under the mouse; a polite live region names the comments that mention the chosen theme. The marked words come from `src/content/voices.ts`, so the comments themselves are never edited |
| Campus places | `components/home/CampusPlaces.tsx` | On wide screens with a mouse, a list beside one photograph that changes as a place is pointed at; on touch screens and narrow screens every place and photograph is shown |
| Affiliation and results | `components/home/Evidence.tsx` | The affiliation number, the board results as a table, and links to the filed PDFs |
| Map | `components/home/SchoolMap.tsx`, `app/contact/page.tsx` | Address, office hours, admissions number and directions beside the school's Google Maps place (satellite view). The frame (`components/MapFrame.tsx`) has a title and keeps its size; the map loads only once the frame is on the screen, so Google is contacted only then |
| Forms | `components/EnquiryForm.tsx` | One guided form: class (blocks coloured by stage, or a date of birth that picks the class by the handbook rule and goes nowhere), visit day (next open days as blocks), details, then a check-and-send step with a plain-text preview of the message. Each field is checked as it is left; an error summary lists what to fix and moves to the step it is on. Honest hand-over when nothing is sent |
| Enquiry pop-up | `components/EnquiryDialog.tsx` | A native `<dialog>` mounted once in the layout. One capture-phase listener opens it for any link to `/admissions/enquiry` or `/admissions/schedule-visit` (keeping `?grade=`), so no link is changed and without JavaScript each is a normal link to its page. Close button, Escape, the dimmed page and the Back button (one history entry) all close it; focus returns to the link; the page behind is inert and locked. A sheet from the bottom on phones. The form loads when a link is first pointed at or focused. What was typed survives an accidental close |
| Gallery viewer | `components/Lightbox.tsx` | Keyboard and swipe; returns focus |
| Photographs | `components/Photo.tsx` | AVIF and WebP `<picture>`, sized per screen, lazy below the first screen |
| Social profiles | `components/SocialLinks.tsx` | The platforms' own marks in one colour (ink, blue on hover), 44px targets, a hidden name for each |
| Links | `lib/links.ts`, `components/SiteLink.tsx` | `external` (new tab, `nofollow noopener`) for other sites; `newTab` for this site's PDFs |

## Rules kept throughout

- The logo is shown exactly as supplied, on white, never recoloured or redrawn.
- Real ARISE photographs only, used with permission. No captions under photographs.
- No em dashes, slogans, motivational lines, invented statistics, counters or badges.
- Urgency is only ever a fact. The one count on the site is the days left to a date the school
  has set in the admin panel (or the weeks to the first day of school): worked out from the
  calendar, never animated, and gone when the day has passed. Seats left are shown only as the
  office counted them, with the day of the count, and come off after a month without one.
- No carousels that move on their own, no testimonial boxes, no emoji, no icons for decoration.
  The one set of icons is the social platforms' own marks, where a recognisable mark is the link.
- No pictures of documents: certificates and disclosures are linked as PDFs.
- Every link to another site opens in a new tab with `rel="nofollow noopener"`. The site test
  fails any page where one does not.
- Square corners (2px at most); buttons are rectangles, not pills.
- Nothing is hidden behind a click. Every section reads in full with no interaction; hover, focus
  and short automatic runs only add to it.
- Interface text describes and never instructs: no "click", "tap", "scroll", "turn", "fold",
  "explore" or "see the…". Links are named by where they go ("Directions on Google Maps").
  Form error messages, which must say how to put a field right, are the one exception.
- No shapes that read as a religious symbol.
