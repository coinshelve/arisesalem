/**
 * The school's enquiry sheet: adds a row for each enquiry the website sends, then emails it to
 * the school. How to set it up: docs/google-sheet.md.
 *
 * Settings live in Project Settings > Script properties, never in this file:
 *   SECRET    the same words as ENQUIRY_WEBHOOK_SECRET on Vercel
 *   EMAIL_TO  the school's inbox (several are separated by commas); empty for no email
 */
var COLUMNS = ["Received", "Request", "Grade", "Preferred day", "Parent's name", "Phone", "Email", "Notes", "Advertisement", "Called back"];

function doPost(event) {
  var settings = PropertiesService.getScriptProperties();
  var data;
  try {
    data = JSON.parse(event.postData.contents);
  } catch (error) {
    return answer({ saved: false });
  }
  var secret = settings.getProperty("SECRET");
  if (!secret || data.secret !== secret) return answer({ saved: false });

  var received = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm");
  var row = [
    received,
    data.kind === "visit" ? "Campus visit" : "Admission enquiry",
    data.grade,
    data.visitDate,
    data.parentName,
    data.phone,
    data.email,
    data.message,
    data.ref,
    "",
  ].map(plain);

  // One at a time, so two parents who submit together get a row each.
  var lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Enquiries");
    if (!sheet) {
      sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet("Enquiries");
      sheet.appendRow(COLUMNS);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow(row);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  // The row is saved by now, so an email that fails does not lose the enquiry.
  var to = settings.getProperty("EMAIL_TO");
  if (to) {
    try {
      var lines = COLUMNS.slice(0, 9)
        .map(function (name, index) {
          return row[index] ? name + ": " + row[index].replace(/^'/, "") : "";
        })
        .filter(String);
      var mail = { to: to, name: "ARISE website", subject: (row[1] + ": " + row[2] + ", " + row[4]).replace(/'/g, ""), body: lines.join("\n") };
      if (data.email) mail.replyTo = data.email;
      MailApp.sendEmail(mail);
    } catch (error) {
      console.error("The row was saved but the email was not sent.");
    }
  }
  return answer({ saved: true });
}

/** Words only: a leading apostrophe stops a sheet reading "+91..." or "=..." as a sum or a formula. */
function plain(value) {
  var words = String(value === null || value === undefined ? "" : value).slice(0, 1000);
  return /^[=+\-@\t\r]/.test(words) ? "'" + words : words;
}

function answer(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
