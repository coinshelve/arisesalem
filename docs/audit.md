# Audit of the previous website

arisesalem.com as it stood on 8 December 2026, before this rebuild. Every page, document and
image was fetched and checked. The school's live forms were not submitted.

## What was there

- **16 HTML pages**: home (served at both `/` and `/index.html`), about, management team, class-wise
  subjects, four stage pages, NEET and JEE coaching, campus life, Life @ ARISE, gallery, public
  disclosure, contact and an application form.
- **15 disclosure documents** (B1 to B9, C1 to C5, D6), 46 MB of PDFs.
- **229 images, 722 MB in total.** 60 are larger than 5 MB; the largest PNG is 12.8 MB. Nine images
  the pages ask for no longer exist (404).
- **Three forms** posting to PHP scripts (`admission-submit.php`, `contact-submit.php`,
  `send-form.php`).
- Four parent comments, the leadership list, subjects for every class and the school's contacts.

## Problems found

### Private information in public documents (urgent)

Three of the disclosure PDFs show far more than CBSE asks for. Between them they carry Aadhaar
numbers, thumbprints, home addresses and personal phone numbers:

| Document | Old address |
| --- | --- |
| B2, trust deed | `/assets/pdf/B-2 Trust Deed.pdf` |
| B9, lease deed | `/assets/pdf/B9.pdf` |
| C3, School Management Committee | `/assets/pdf/SMC Document.pdf` |

They are public on the old site today. This site does not copy them: the disclosure page links to the
old addresses until masked copies exist (README, "Moving the domain"). The school should replace
them with masked copies now, whatever happens to this site, because the old files can already be
downloaded and may be cached by search engines.

The other twelve documents are served by this site from their old paths. They were reviewed before
publishing and show names, qualifications and roles as CBSE requires, official stamps, and the
school's own office numbers. B5 (building stability) also shows the certifying engineer's mobile
number. It is listed with the other documents, but no page of any document is shown as a picture.

### Search

- Every page had the same title, "ARISE International School Salem", or that title run together with
  the page name ("ARISE International School SalemCampus Life").
- No page had a meta description, a canonical address or structured data.
- Share previews (`og:url`, `og:image`) pointed at a different domain, not arisesalem.com.
- The sitemap listed only the home page.
- `www.arisesalem.com` and `arisesalem.com` both served the full site, so search engines saw two copies.

### Accessibility

- Only the home page had a main heading (`h1`); the other 14 pages had none.
- 27 images on the Life @ ARISE page had no text alternative.
- "Parents Login" and "Student Login" were links to `#`: they went nowhere.

### Speed

Photographs were published at full size. 77 PNG files alone weigh 575 MB: 60 of them are over 5 MB
and the largest is 12.8 MB. No page offered smaller versions for phones.

## What this site does instead

| Problem | Now |
| --- | --- |
| Private details in B2, B9, C3 | Not copied or deployed; linked on the old host until masked copies arrive |
| One title everywhere, no descriptions | A written title and description for each of the 29 pages (`docs/seo-map.md`) |
| No structured data | `School`, `WebSite`, `WebPage` and `BreadcrumbList` JSON-LD |
| Two copies of the site | One canonical address per page, a full sitemap, and `noindex` on preview copies |
| Missing headings and alt text | One `h1` per page, a written description for every photograph, checked by axe on every page |
| Login links to nowhere | They lead to a note on how to get access until the school supplies the addresses |
| 722 MB of images | 35 MB of AVIF and WebP variants in every size; each screen downloads only the size it needs |
| Forms posting to PHP scripts | A form that sends only when a destination is configured, and says honestly when it is not |

## Old addresses kept working

Each old page redirects permanently (308) to its new home, so bookmarks, search results and
printed links keep working when the domain moves:

| Old | New |
| --- | --- |
| `/index.html` | `/` |
| `/about.html` | `/about` |
| `/mgmt-team.html` | `/about#leadership` |
| `/class-wise.html` | `/academics/curriculum` |
| `/prekg-kg2.html` | `/academics/early-years` |
| `/grade1-5.html` | `/academics/primary` |
| `/grade6-10.html` | `/academics/secondary` |
| `/grade11-12.html` | `/academics/senior-secondary` |
| `/neet-jee.html` | `/academics/senior-secondary#neet-jee` |
| `/campus-life.html` | `/campus` |
| `/life-arise.html` | `/life-at-arise` |
| `/gallery.html` | `/gallery` |
| `/public-disclosure.html` | `/resources/mandatory-public-disclosure` |
| `/contact.html` | `/contact` |
| `/application-form.html` | `/admissions/enquiry` |

The disclosure PDFs keep their old file paths (`/assets/pdf/...`), so links to them keep working too.
