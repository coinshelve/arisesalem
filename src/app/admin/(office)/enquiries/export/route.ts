/** The enquiry book as a file for Excel or Google Sheets. */
import { isSignedIn } from "@/lib/admin-auth";
import { todayInIndia } from "@/lib/enquiry";
import { loadBook } from "@/lib/lead-store";
import { bookAsCsv } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isSignedIn())) return Response.redirect(new URL("/admin/sign-in?to=%2Fadmin%2Fenquiries", request.url), 303);
  return new Response(bookAsCsv(await loadBook()), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="arise-enquiries-${todayInIndia()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
