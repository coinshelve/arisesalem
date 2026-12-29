# Enquiries in a Google Sheet, with an email to the school

Every enquiry and visit request can go straight into a Google Sheet the school owns, and be emailed
to the school at the same moment. It needs a Google account and no other service.

The parent sees "Thanks, we'll call you within 1 hour during school hours." only once the sheet has
confirmed that the row is saved.

## Setting it up (about ten minutes, done by the school)

1. Signed in to the school's Google account, make a new Google Sheet, for example "ARISE enquiries".
2. In the sheet: **Extensions > Apps Script**. Delete what is there and paste in the whole of
   [`google-sheet.gs`](google-sheet.gs). Save.
3. **Project Settings > Script properties**, add two:
   - `SECRET`: a long password made up for this only.
   - `EMAIL_TO`: the inbox that should get the emails, for example `enquiry@arisesalem.com`.
4. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy, and
   allow the access it asks for (this sheet, and sending email as you).
5. Copy the web app address. It starts with `https://script.google.com/macros/s/` and ends in `/exec`.
6. On Vercel, in the project's **Settings > Environment Variables**, for Production:
   - `ENQUIRY_WEBHOOK_URL`: the address from step 5.
   - `ENQUIRY_WEBHOOK_SECRET`: the same words as `SECRET`.
7. Redeploy, then send one test enquiry from the website. A row and an email should both arrive.

"Anyone" in step 4 lets the website reach the script. It does not share the sheet, and a request
without the secret is turned away.

## Good to know

- The sheet holds parents' names and phone numbers. Share it only with the staff who make the calls.
- The last column, "Called back", is for the office to fill in.
- After changing the script, use **Deploy > Manage deployments > Edit > New version**, which keeps the
  same address. A new deployment has a new address, and Vercel then needs it.
- Google limits how many emails an account can send in a day. If an email fails, the row is still there.
- Email through Resend (README, "Enquiries") can be used as well as the sheet, or in place of it. With
  both set to the same inbox the school gets two emails, so leave `EMAIL_TO` empty in that case.
