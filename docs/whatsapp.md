# A WhatsApp message to the school for each enquiry (optional)

The website can send each submitted enquiry to the school's own WhatsApp through Meta's WhatsApp
Cloud API. It is extra to the enquiry book and email, never instead of them. Meta charges for
business messages and its rules and screens change, so check Meta's current documentation and
prices when setting this up.

1. Open a Meta Business account for the school and add WhatsApp to an app at
   developers.facebook.com. Register a sending number that is not already in use on the WhatsApp app.
2. Create a message template named `website_enquiry`, language English (`en`), category Utility,
   with six blanks in this order, for example:

   ```text
   New {{1}} from the website.
   Grade: {{2}}
   Parent: {{3}}
   Phone: {{4}}
   Email: {{5}}
   Sent: {{6}}
   ```

3. Wait for Meta to approve it.
4. In Vercel's Environment Variables add `WHATSAPP_TOKEN` (a permanent access token),
   `WHATSAPP_PHONE_ID` (the sending number's id) and `WHATSAPP_TO` (up to three school numbers with
   country code, separated by commas). Then deploy again.
5. In the panel, **The school**, send a test enquiry.

Never put the token in the repository. A parent who presses **Send on WhatsApp** is already
writing to the school, so no second message is sent for them.
