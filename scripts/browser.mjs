import { chromium } from "playwright-core";

/** Uses the Edge or Chrome already installed on the machine, so nothing extra is downloaded. */
export async function launch() {
  for (const channel of ["msedge", "chrome"]) {
    try {
      return await chromium.launch({ channel });
    } catch {
      /* try the next installed browser */
    }
  }
  return chromium.launch();
}
