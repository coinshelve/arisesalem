# SEO map

Every public page, as served by the production build. Generated from the running site with the
sitemap as the list of pages, so it matches what search engines see. Regenerate it after changing a
title or description (see README, "Search and sharing").

- Canonical address: `https://arisesalem.com` (set `NEXT_PUBLIC_SITE_URL` to change it).
- Every page has one `h1`, a unique title of 70 characters or fewer, a unique description of
  60 to 175 characters, a canonical link and a social preview image. `npm run test:site` checks all of these.
- `*.vercel.app` copies answer with `X-Robots-Tag: noindex`, so only the school domain is indexed.
- No ratings or review markup is used: the parent comments quoted on the site are not marked up as reviews.

## Pages (30)

| Page | Title | Description | h1 | Structured data |
| --- | --- | --- | --- | --- |
| `/` | ARISE International School of Excellence \| CBSE School in Salem | A CBSE school in Salem for Pre KG to Grade 12, built on Studies, Skills and Sports: the classes, the school day, the campus, admissions and visits. | Learning in Three Dimensions. | WebPage, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/about` | About the School and Its History \| ARISE Salem | ARISE International School of Excellence, Salem, grew from A.R. Matriculation School and took its new name in 2023. Its history, aims, leadership and teachers. | About ARISE | AboutPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/about/educational-approach` | The 3S Framework: Studies, Skills and Sports \| ARISE Salem | What the 3S framework at ARISE Salem means: how Studies, Skills and Sports fit together, how teaching changes by stage and how children are assessed. | The 3S framework: Studies, Skills and Sports | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/academics` | Academics: CBSE Pre KG to Grade 12 \| ARISE Salem | Curriculum at ARISE Salem: Montessori methods in kindergarten, the CBSE-based LEAD curriculum in Grades 1 to 5, NCERT from Grade 6, and senior secondary streams. | Academics, Pre KG to Grade 12 | CollectionPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/academics/early-years` | Kindergarten in Salem: Pre KG, LKG and UKG \| ARISE Salem | The Children's Hut at ARISE Salem: Montessori methods, play-based learning and indoor and outdoor spaces for Pre KG, LKG and UKG, with LKG admission at age four. | Early Years at the Children's Hut | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/academics/primary` | Primary School, Grades 1 to 5 \| ARISE Salem | Primary school at ARISE Salem: the CBSE-based LEAD curriculum, enquiry-led lessons, student-led parent meetings, physical education and activities for Grades 1 to 5. | Primary School | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/academics/secondary` | Middle and Secondary School, Grades 6 to 10 \| ARISE Salem | Grades 6 to 10 at ARISE Salem: subject specialists, NCERT textbooks, continuous assessment, Artificial Intelligence, clubs and the CBSE Class 10 results. | Middle and Secondary School | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/academics/senior-secondary` | Senior Secondary Streams, Grades 11 and 12 \| ARISE Salem | Grade 11 and 12 subject groups at ARISE Salem: science, commerce and humanities, with mentorship, NEET and JEE coaching and published Class 12 results. | Senior Secondary | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/academics/curriculum` | Class-wise Subjects and Curriculum \| ARISE Salem | Subjects taught at ARISE Salem in kindergarten, Grades 1 to 5, Grades 6 to 10 and the science and commerce streams of Grades 11 and 12. | Subjects class by class | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/life-at-arise` | Life at ARISE: Sport, Arts, Clubs and Events \| ARISE Salem | Sport, music, dance, clubs, Model United Nations, science expos and school events at ARISE International School of Excellence, Salem. | Life at ARISE | CollectionPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/life-at-arise/sports` | Sport: Martial Arts, Gymnastics, Yoga and Chess \| ARISE Salem | Sport at ARISE Salem: karate, taekwondo, silambam, gymnastics, yoga, chess, archery and horse riding by class, plus the Sports and Skill Expo. | Sport at ARISE | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/life-at-arise/arts-and-culture` | Arts and Culture: Band, Dance, Art and Events \| ARISE Salem | The school band, instruments, dance, art and craft and the cultural events at ARISE International School of Excellence, Salem. | Arts and culture | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/life-at-arise/clubs-and-skills` | Clubs and Skill Programmes \| ARISE Salem | Clubs, coding, artificial intelligence, Model United Nations and science expo work at ARISE International School of Excellence, Salem. | Clubs and skills | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/campus` | Campus: Classrooms, Labs, Sport and Transport \| ARISE Salem | The ARISE campus in Kuranguchavadi, Salem: classrooms, science and computer laboratories, library, sports spaces, school transport and safety certificates. | The campus | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/school-day` | School Day and Calendar \| ARISE Salem | A weekday at ARISE Salem hour by hour, from the first bell at 8.40 am, and the school year month by month: assessments, holidays, meetings and events. | School day and calendar | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/admissions` | Admissions 2027–28: Pre KG to Grade 12, CBSE \| ARISE Salem (the school year follows the admission season: from November, the year that starts next June) | Admissions for 2027–28 at ARISE International School of Excellence, Salem. Send an enquiry or schedule a campus visit in two short steps. | Admissions Open 2027-28 · Pre-KG to Grade 12 · CBSE ("Admissions 2027-28 · Pre-KG to Grade 12 · CBSE" when the school marks them closed) | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/admissions/enquiry` | Admission Enquiry \| ARISE Salem | Ask about admission to ARISE International School of Excellence, Salem, from Pre KG to Grade 12. Send the form, call or message the school. | Admission enquiry | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/admissions/schedule-visit` | Schedule a Campus Visit \| ARISE Salem | Ask for a visit to the ARISE campus in Kuranguchavadi, Salem, on any day from Monday to Saturday. The school calls you to settle the time. | Schedule a visit | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/gallery` | Photo Gallery \| ARISE Salem | Photographs from ARISE International School of Excellence, Salem: sport, the Sports and Skill Expo, laboratories, arts, clubs and the campus. | Gallery | CollectionPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/gallery/sports-and-skill-expo` | Sports and Skill Expo Photographs \| ARISE Salem | March past, torch and oath, displays by every age group and the medal ceremony. Photographs from ARISE International School of Excellence, Salem. | Sports and Skill Expo | CollectionPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/gallery/sports` | Sport Photographs \| ARISE Salem | Karate, silambam, gymnastics, yoga, chess and sports day. Photographs from ARISE International School of Excellence, Salem. | Sport | CollectionPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/gallery/science-and-computing` | Science, maths and computing Photographs \| ARISE Salem | Physics, chemistry and biology practicals, the maths lab with the youngest classes and the computer lab. Photographs from ARISE International School of Excellence, Salem. | Science, maths and computing | CollectionPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/gallery/arts-and-events` | Arts and events Photographs \| ARISE Salem | ACE, the school band and Kindergarten Graduation Day. Photographs from ARISE International School of Excellence, Salem. | Arts and events | CollectionPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/gallery/clubs-and-skills` | Clubs and skills Photographs \| ARISE Salem | The science expo, hands-on activities, student leaders and Model United Nations. Photographs from ARISE International School of Excellence, Salem. | Clubs and skills | CollectionPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/gallery/campus` | Campus Photographs \| ARISE Salem | The building, classrooms and laboratories. Photographs from ARISE International School of Excellence, Salem. | Campus | CollectionPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/resources` | Parent and Student Resources \| ARISE Salem | For ARISE parents and students: login help, fee structure, academic calendar, school hours, attendance, uniform, meeting the Principal and transfer certificates. | For parents and students | CollectionPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/resources/mandatory-public-disclosure` | Mandatory Public Disclosure \| ARISE Salem | CBSE mandatory public disclosure of ARISE International School of Excellence, Salem (affiliation 1931587): documents, results, staff and infrastructure. | Mandatory Public Disclosure | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/contact` | Contact and Directions \| ARISE Salem | Contact ARISE International School of Excellence, Perumal Malai Adivaram Road, Kuranguchavadi, Salem 636004. Phone +91 91500 97980, WhatsApp, email and map. | Contact ARISE | ContactPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/careers` | Careers \| ARISE Salem | Work at ARISE International School of Excellence, Salem: teaching from Pre KG to Grade 12, office, administration and transport roles, and internships. | Work at ARISE | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |
| `/privacy` | Privacy \| ARISE Salem | What the ARISE Salem website does with the details you give it: the enquiry and visit form, WhatsApp links, maps and videos, and photographs. | Privacy | WebPage, BreadcrumbList, ListItem, School, PostalAddress, PropertyValue, ContactPoint, WebSite |

## Addresses kept from the previous site

The old static pages answer with a permanent (308) redirect to their new homes (`next.config.ts`):

| Old address | New address |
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

## Added 30 December 2026

`/blog` and `/blog/<post>` are public and in the sitemap. `/admin` is not listed or indexed.
