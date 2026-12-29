"use client";

import Link from "next/link";
import { useTransition } from "react";
import { removeNoticeAction, saveNoticeAction } from "../_actions/notices";
import { useSay } from "./Say";
import { external } from "@/lib/links";
import type { Notice } from "@/lib/notices";
import { noticeMessage, shareLink } from "@/lib/replies";

/** What can be done with a notice that is up or waiting. */
export function NoticeTools({ notice, ended, site }: { notice: Notice; ended: boolean; site: string }) {
  const say = useSay();
  const [pending, start] = useTransition();

  function takeDown() {
    start(async () => {
      const answer = await removeNoticeAction(notice.id).catch(() => null);
      if (answer?.status !== "saved") return say("It could not be taken down. Reload the page and try again.", { bad: true });
      say(ended ? "Removed from the list." : "Taken down from the website.", {
        undo: ended
          ? undefined
          : () =>
              start(async () => {
                const back = await saveNoticeAction(notice).catch(() => null);
                say(back?.status === "saved" ? "It is up again." : "It could not be put back. Put it up afresh.", { bad: back?.status !== "saved" });
              }),
      });
    });
  }

  return (
    <div className="entry-tools">
      {ended ? (
        <Link href={`/admin/notices?again=${notice.id}`} className="step" scroll>
          Use again<span className="sr-only">: {notice.title}</span>
        </Link>
      ) : (
        <>
          <Link href={`/admin/notices?change=${notice.id}`} className="step" scroll>
            Change<span className="sr-only">: {notice.title}</span>
          </Link>
          <a href={shareLink(noticeMessage(notice, site))} className="step" {...external}>
            Send on WhatsApp<span className="sr-only">: {notice.title} (opens in a new tab)</span>
          </a>
        </>
      )}
      <button type="button" className="step" disabled={pending} onClick={takeDown}>
        {ended ? "Remove" : "Take down"}
        <span className="sr-only">: {notice.title}</span>
      </button>
    </div>
  );
}
