# The admin panel

The school's own page for the part of the Admissions page that changes during an admission
season: the last date to apply, the seats left in each class, a fee offer, an open day and a short
notice. It is at `/admin` on the website. It is not linked from any public page and search
engines are told not to list it.

Nobody needs to touch the website's code to use it. A save shows on the Admissions page straight
away.

## What it controls

| In the panel | What parents see on the Admissions page | When it comes off by itself |
| --- | --- | --- |
| **Admissions are open** (tick box) | Ticked: the banner on the Admissions and home pages reads "Admissions Open 2027-28 · Pre-KG to Grade 12 · CBSE". Unticked: the word "Open" goes, and none of the rows below show | Never: untick it when admissions close |
| **Notice** | One line under the opening, such as the day of an entrance assessment | Never: clear the box to remove it |
| **Last date to apply** | A calendar leaf with the date and the days left, counted down each day ("37 days left", "Tomorrow is the last day", "Today is the last day") | The day after the date |
| **Seats by class** | A board of the classes that have been counted, each in the colour and the words of its state: "18 seats left", "Few seats left", "Waiting list", "Full". Each is a link that starts a WhatsApp message about that class | 30 days after the seats were last counted |
| **Fee offer** | A card with the title, who it is for, its last day and the days left | The day after its last day. With no last day it stays until it is cleared |
| **Open day** | A card with the day, the time and a line about it, and a link to book a place on WhatsApp | The day after the open day |

With nothing entered, the page shows no date, counts nothing and has none of these parts. It never
shows a date, a number or an offer that the school has not entered. The school year in the banner
moves on by itself each November, to the year that starts the next June.

## Using it

1. Open `/admin` on the website and sign in with the admin password.
2. **On the page today** lists each part and whether parents can see it right now, with the
   reason when they cannot (for example "Not shown: 9 January 2027 has passed").
3. Change what needs changing. Every box can be left empty.
4. Press **Save and publish**. The panel answers "Saved", or lists what to put right and moves to
   each box from the list.
5. Sign out when finished, on a shared computer above all. A sign-in lasts 12 hours.

The panel works on a phone as well as on a computer.

### Seats

For each class that has been counted, give a status, a number of seats left, or both:

- a number alone is enough: 14 shows "14 seats left", and 0 shows "Full";
- a status alone shows its words: "Seats open", "Few seats left", "Waiting list", "Full";
- a class left as "Not shown" is left off the board, and the board says that a class not listed
  has not been counted yet.

The board tells parents the day the seats were counted. Changing any number counts as a new
count. To confirm the numbers without changing them, tick **These seats are right as of today**
and save. After 14 days the panel starts to remind you; after 30 days without a count the board
comes off the page until the seats are confirmed again.

### What the panel will not save

- A date that has already passed, or one more than about a year away (a slip of the year).
- A class marked Full or Waiting list that also shows seats left, or a class marked open with
  0 seats left.
- A seats box that is not a whole number from 0 to 999.
- An offer with a last day or a description but no title, or an open day with a time or a
  description but no day.

## The rule behind it

Everything in the panel is read by parents as the school's word, so enter only what is true
today: the real last date, seats as the office has actually counted them, an offer the school
will honour. The website's part is to keep those statements from going stale: it counts the days
itself, takes each one down when its day has passed, and will not keep showing seat numbers that
nobody has confirmed for a month.

## Setting it up (once, in Vercel)

The public website works without any of this. Until it is done, `/admin` says what is missing.

1. **A place to keep the settings.** In Vercel, open the project, then **Storage**. Create a
   **Blob** store, choose **Private**, and connect it to this project for Production and Preview.
   Vercel then gives the project the credentials by itself (`BLOB_READ_WRITE_TOKEN`). The whole
   campaign is one small file in that store.
2. **A password.** In the project's **Settings, Environment Variables**, add `ADMIN_PASSWORD` for
   Production (and Preview, to try the panel on a preview). It must be at least 12 characters;
   a few unrelated words make a good one. Keep it somewhere safe and give it only to the people
   who will use the panel.
3. **Deploy again** (Deployments, the latest one, Redeploy), so the site picks both up.

Then open `/admin`, sign in and save once.

**Previews.** A preview deployment keeps its own file in the same store, so anything saved in a
preview's panel stays on previews and never changes the live Admissions page. A preview with
nothing saved shows example dates and seats under a line saying they are examples, so a design
can be looked at before the school has entered anything; the live site never shows examples.

**Cost.** One file of a few kilobytes, read a few times a day and written when someone saves.
That is far inside what Vercel's free Blob allowance covers.

### Enquiries sent straight to the school

Separate from the panel, but set up in the same place. Without it, the form places the parent's
details in a WhatsApp message (or an email) for the parent to send, and says so. With it, the
school has everything the moment a parent presses Submit. There are two ways:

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

"On the page today" in the panel shows whether enquiries and visits are being delivered.

## Sign-in and safety

- There is one password, kept in Vercel and never in the code. Changing it there (and deploying
  again) signs everyone out.
- Signing in sets one cookie, readable only by the server and sent only to `/admin`. It expires
  after 12 hours. Visitors to the public pages get no cookie.
- Five wrong passwords from one connection lock sign-in for ten minutes.
- The panel can change only the campaign described above. It cannot change any other page, and
  it holds no details of any parent or child.
- Every save is checked again on the server: being shown the form is not what gives permission
  to save.

## When something is wrong

| The panel says | What it means | What to do |
| --- | --- | --- |
| The admin panel is not switched on yet | No `ADMIN_PASSWORD` is set | Step 2 of "Setting it up" |
| The admin password is too short | It is under 12 characters | Set a longer one in Vercel and deploy again |
| There is nowhere to save yet | No Blob store is connected to the project | Step 1 of "Setting it up" |
| The saved campaign could not be read | The store did not answer. Saving is switched off so nothing is overwritten | Reload in a minute. The public page keeps showing what it last had |
| Not saved: your sign-in has ended | The 12 hours ran out while the page was open | Sign in again in another tab, then press Save in the first: what was typed is still there |
| Too many wrong passwords | Five wrong tries from this connection | Wait ten minutes |

## For developers

| File | What it holds |
| --- | --- |
| `src/lib/campaign.ts` | The campaign's shape and every rule: cleaning what is stored (`readCampaign`), what may be saved (`checkCampaign`), what shows on a given day (`campaignView`). Plain functions with no imports, used by the pages, the panel and the site test |
| `src/lib/campaign-store.ts` | Reading and writing the one file: Vercel Blob on Vercel (`campaign/settings.json`, or `campaign/preview.json` on previews), a local file elsewhere (`CAMPAIGN_FILE`, or `.data/campaign.json`) |
| `src/lib/admin-auth.ts` | The password check, the signed session cookie and the limit on wrong tries |
| `src/app/admin/` | The page, the sign-in box, the form and its server actions |
| `src/components/admissions/` | What the Admissions page draws from the campaign: `AdmissionsBanner`, `AdmissionsHero`, `TimeLeaf`, `CampaignBoard` |

The Admissions page is built ahead of time and rebuilt every hour (`revalidate`), and at once
when the panel saves (`updateTag` and `revalidatePath` in `src/app/admin/actions.ts`). The day
counts are worked out again in the visitor's browser from today's date in India, so a page built
before midnight is still right after it.

Locally, `npm run dev` with `ADMIN_PASSWORD` set in `.env.local` gives a working panel that saves
to `.data/campaign.json` (git-ignored). README, "Testing", has the run that signs in, saves and
reads the page back.
