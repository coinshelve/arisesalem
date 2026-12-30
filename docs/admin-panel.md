# The admin panel

The school's own page, at `/admin`. It is not linked from any public page and search engines are
told not to list it. It works on a phone and on a computer, and nobody needs to touch the code.

| In the menu | What it is for |
| --- | --- |
| **Desk** | Parents to ring, in the order their one hour runs out; visits and call-backs due today; what is coming up; what the website is showing now; enquiries by day |
| **Enquiries** | Every parent who sent the form: call, mark where it has got to, add a note and a day to ring again, search, **Download for Excel** |
| **Blog** | Write a post with photos, save it as a draft or publish it |
| **Notices** | "School closed" or a line at the top of every page, with the days it runs. **Special days** greet parents on a festival or national day once switched on |
| **Admissions** | The year in the banner, open or closed, last date, seats by class, fee offer, open day |
| **Calendar** | Holidays, exams and events for each school year, including next year's |
| **The school** | Phone numbers, office hours, people, board results, and where enquiries are sent (with a test button) |

On a phone the last three are under **More**.

## Daily use

1. Open `/admin` and sign in.
2. On the **Desk**, ring the parents at the top, then tap what happened.
3. If there is something to tell every parent, use **School closed** or **Put up a notice**.
4. Sign out on a shared computer. A sign-in lasts 12 hours.

A save shows on the website at once.

## The rule behind it

Parents read everything here as the school's word, so enter only what is true today. The website
takes dated things down when their day has passed: a last date the day after it, an offer after
its last day, and seat numbers after 30 days without a new count (the panel reminds you after 14).

## Parents' details

The enquiry book holds names, phone numbers and any email a parent gave. Give the password only to
people who call parents. Keep details only while they are of use: finished enquiries more than a
year old can be deleted from the Enquiries page. A downloaded Excel file is a copy outside the
website, so look after it in the same way.

## Setting it up (once, in Vercel)

The public website works without any of this. Until it is done, `/admin` says what is missing.

1. **A place to keep the settings.** In Vercel, open the project, then **Storage**. Create a
   **Blob** store, choose **Private**, and connect it to this project for Production and Preview.
   Vercel then gives the project the credentials by itself (`BLOB_READ_WRITE_TOKEN`). Enquiries, posts,
   notices, settings and uploaded photos are kept there.
2. **A password.** In the project's **Settings, Environment Variables**, add `ADMIN_PASSWORD` for
   Production (and Preview, to try the panel on a preview). It must be at least 12 characters;
   a few unrelated words make a good one. Keep it somewhere safe and give it only to the people
   who will use the panel.
3. **Deploy again** (Deployments, the latest one, Redeploy), so the site picks both up.

Then open `/admin`, sign in and save once.

**Previews.** A preview deployment keeps its own files in the same store, so anything saved in a
preview's panel stays on previews and never changes the live Admissions page. A preview with
nothing saved shows example dates and seats under a line saying they are examples, so a design
can be looked at before the school has entered anything; the live site never shows examples.

**Cost.** A few small files and the photos the school uploads. Check the store's usage in Vercel
now and then; the Hobby plan is for non-commercial use only.

### Enquiries sent straight to the school

Once the panel is set up, every enquiry lands in the enquiry book. These also send it on, so
nobody has to look for it (WhatsApp to the school's phone: `docs/whatsapp.md`):

- **A Google Sheet** that keeps every enquiry as a row and emails the school each time. It needs
  only a Google account: `docs/google-sheet.md`.
- **Email alone**, through Resend:
  1. Open an account at resend.com with the email address that should receive the enquiries, and
     create an API key there.
  2. In Vercel's Environment Variables add `RESEND_API_KEY` (the key) and `ENQUIRY_EMAIL_TO` (the
     inbox, or up to five separated by commas), then deploy again.
  3. To send to other inboxes, or from the school's own address: verify the school's domain in
     Resend (it gives a few DNS records to add at the domain's registrar), then add
     `ENQUIRY_EMAIL_FROM`, for example `ARISE website <website@arisesalem.com>`.

**The school** in the panel shows where enquiries are being sent, and can send a test one.

## Sign-in and safety

- There is one password, kept in Vercel and never in the code. Changing it there (and deploying
  again) signs everyone out.
- Signing in sets one cookie, readable only by the server and sent only to `/admin`. It expires
  after 12 hours. Visitors to the public pages get no cookie.
- Five wrong passwords from one connection lock sign-in for ten minutes.
- Every save is checked again on the server: being shown the form is not what gives permission
  to save.

## When something is wrong

| What you see | What to do |
| --- | --- |
| The admin panel is not switched on yet | Set `ADMIN_PASSWORD` (step 2) and deploy again |
| There is nowhere to save yet | Connect a private Blob store (step 1) and deploy again |
| Your sign-in has ended | Sign in again in another tab, then press Save in the first: what was typed is still there |
| Too many wrong passwords | Wait ten minutes |

## For developers

Pages are under `src/app/admin/(office)/`, server actions in `src/app/admin/_actions/`. Storage is
`src/lib/store.ts` (Vercel Blob on Vercel, `.data/` or `SITE_DATA_DIR` elsewhere); a change is
written only if the file is still the one it was based on. Each kind of record has its rules in
`src/lib/` (`leads.ts`, `blog.ts`, `notices.ts`, `campaign.ts`, `calendar.ts`, `settings.ts`).
`npm run test:admin` checks all of it.
