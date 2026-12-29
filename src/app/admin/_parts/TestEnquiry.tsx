"use client";

import { sendTestAction } from "../_actions/leads";
import { useSave } from "./useSave";
import type { RouteReport } from "@/lib/deliver";

const names = { email: "Email", webhook: "Google Sheet", whatsapp: "WhatsApp" } as const;

/** Sends one marked test by every way that is set up, and says how each answered. */
export function TestEnquiry() {
  const { saving, result, save } = useSave<void, { routes: RouteReport[] }>(() => sendTestAction());
  return (
    <div className="test-send">
      <button type="button" className="btn btn-blue" disabled={saving} onClick={() => save()}>
        {saving ? "Sending" : "Send a test enquiry"}
      </button>
      <div role="status">
        {result?.status === "saved" && (
          <ul>
            {result.routes.map((route) => (
              <li key={route.route} data-ok={route.ok ? "" : undefined}>
                <strong>{names[route.route]}</strong> {route.text}
              </li>
            ))}
          </ul>
        )}
        {result?.status === "failed" && <p className="error">{result.message}</p>}
        {result?.status === "signed-out" && <p className="error">Your sign-in has ended. Sign in again, then send the test.</p>}
      </div>
    </div>
  );
}
