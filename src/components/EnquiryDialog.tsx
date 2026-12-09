"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { EnquiryKind } from "@/lib/enquiry";

/*
 * Every link to the enquiry or the visit page opens this pop-up instead, so a parent who asks
 * about admission never leaves the page they were reading. It is one listener on the document,
 * so no link needs changing, and without JavaScript the links still go to the two pages.
 *
 * The form is loaded the first time it is wanted (or when the pointer or keyboard reaches a
 * link to it), so it adds nothing to the weight of the page until then.
 */

const loadForm = () => import("./EnquiryForm").then((module) => ({ default: module.EnquiryForm }));
const Form = lazy(loadForm);

const paths: Record<string, EnquiryKind> = {
  "/admissions/enquiry": "enquiry",
  "/admissions/schedule-visit": "visit",
};

/** The link's destination if it is one of the two form pages, whether it is written relative or in full. */
function formLink(anchor: HTMLAnchorElement | null) {
  if (!anchor || !anchor.href) return null;
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download")) return null;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  const path = url.pathname.replace(/\/$/, "");
  const kind = paths[path];
  if (!kind) return null;
  // On the form pages themselves the form is already there.
  if (window.location.pathname.replace(/\/$/, "") === path) return null;
  return { kind, grade: url.searchParams.get("grade") ?? undefined };
}

type Request = { kind: EnquiryKind; grade?: string };

const marker = "ariseEnquiry";

export function EnquiryDialog({ canSend }: { canSend: boolean }) {
  // The request stays after the pop-up closes, so a form closed by accident still holds what was typed.
  const [request, setRequest] = useState<Request | null>(null);
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const finished = useRef(false);
  const latest = useRef<Request | null>(null);

  const show = useCallback((next: Request, from: HTMLElement | null) => {
    opener.current = from;
    setOpen(true);
    // A new class from the finder starts the form again with that class chosen.
    if (!latest.current || latest.current.grade !== next.grade) setSession((n) => n + 1);
    latest.current = next;
    setRequest(next);
    // One history entry, so the Back button closes the pop-up instead of leaving the page.
    if (!window.history.state?.[marker]) window.history.pushState({ ...window.history.state, [marker]: true }, "");
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const anchor = (event.target as Element | null)?.closest?.("a") ?? null;
      const link = formLink(anchor);
      if (!link) return;
      // Capture phase: this runs before the framework's own link handling, which would navigate.
      event.preventDefault();
      event.stopPropagation();
      show(link, anchor);
    };
    // Reaching a link is a good moment to fetch the form, ready for when it is used.
    const warm = (event: Event) => {
      if (formLink((event.target as Element | null)?.closest?.("a") ?? null)) void loadForm();
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", warm);
    document.addEventListener("focusin", warm);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", warm);
      document.removeEventListener("focusin", warm);
    };
  }, [show]);

  // The browser's Back button closes the pop-up.
  useEffect(() => {
    const onPop = () => {
      if (!window.history.state?.[marker]) setOpen(false);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Open and close the native dialog, which also makes the page behind it inert.
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!open && element.open) {
      element.close();
    }
    if (!open) {
      document.documentElement.style.overflow = "";
      if (finished.current) {
        finished.current = false;
        setSession((n) => n + 1);
      }
      const back = opener.current;
      if (back && document.contains(back)) back.focus({ preventScroll: true });
      opener.current = null;
    }
  }, [open]);

  useEffect(() => () => void (document.documentElement.style.overflow = ""), []);

  /** Closing from inside the page takes the history entry the pop-up added; the Back button then does the rest. */
  const close = useCallback(() => {
    if (window.history.state?.[marker]) window.history.back();
    else setOpen(false);
  }, []);

  if (!request) return null;

  return (
    <dialog
      ref={dialog}
      className="enquiry-dialog"
      aria-label="Ask about admission or visit the campus"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        // A press on the dimmed page behind the card closes it.
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="enquiry-card">
        <div className="enquiry-bar">
          <p className="enquiry-bar-name">ARISE admissions</p>
          <button type="button" className="enquiry-close" onClick={close}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
              <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="2.5" fill="none" />
            </svg>
            Close
          </button>
        </div>
        <div className="enquiry-scroll">
          <Suspense fallback={<p className="enquiry-loading">Opening the form</p>}>
            <Form
              key={`${session}-${request.grade ?? ""}`}
              kind={request.kind}
              canSend={canSend}
              variant="dialog"
              initialGrade={request.grade}
              onKindChange={(kind) => {
                latest.current = { ...request, kind };
                setRequest(latest.current);
              }}
              onClose={close}
              onDone={() => {
                finished.current = true;
              }}
            />
          </Suspense>
        </div>
      </div>
    </dialog>
  );
}
