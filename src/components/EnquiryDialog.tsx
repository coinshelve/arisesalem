"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Photo } from "@/components/Photo";
import { useSchool } from "@/components/SchoolProvider";
import type { EnquiryKind } from "@/lib/enquiry";
import { isPointer, returnFocus } from "@/lib/focus";
import type { Picture } from "@/lib/media";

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

export function EnquiryDialog({ canSend, photo }: { canSend: boolean; photo: Picture }) {
  const { reach } = useSchool();
  // The request stays after the pop-up closes, so a form opened again still holds the name and number.
  const [request, setRequest] = useState<Request | null>(null);
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<{ element: HTMLElement; byPointer: boolean } | null>(null);

  const show = useCallback((next: Request, element: HTMLElement, byPointer: boolean) => {
    opener.current = { element, byPointer };
    setOpen(true);
    // Asking for the other kind of request, or another grade, changes that and keeps the rest.
    setAsked((n) => n + 1);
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
      if (!link || !anchor) return;
      // Capture phase: this runs before the framework's own link handling, which would navigate.
      event.preventDefault();
      event.stopPropagation();
      show(link, anchor, isPointer(event));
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
      // Reading starts at the title. The first time, the form focuses it itself once it has loaded.
      element.querySelector<HTMLElement>(".flow-title")?.focus();
      document.documentElement.style.overflow = "hidden";
    }
    if (!open && element.open) {
      element.close();
    }
    if (!open) {
      document.documentElement.style.overflow = "";
      const back = opener.current;
      if (back && document.contains(back.element)) returnFocus(back.element, back);
      opener.current = null;
    }
  }, [open]);

  useEffect(() => () => void (document.documentElement.style.overflow = ""), []);

  // A phone's keyboard covers half the screen, and the browser alone can leave the box being filled
  // in behind it. Once both have settled, that box and its label are brought into view, with the
  // next one below: a parent sees what follows, and the keyboard's own "next" arrow can reach it.
  useEffect(() => {
    const element = dialog.current;
    const viewport = window.visualViewport;
    if (!open || !element || !viewport) return;
    let timer = 0;
    const reveal = () => {
      const box = document.activeElement;
      const scroller = box?.closest(".enquiry-scroll");
      if (!box || !scroller || !box.matches("input, textarea")) return;
      if (window.innerHeight - viewport.height * viewport.scale < 120) return;
      // The visible part of the form, counted from where the boxes are counted from: that differs
      // between Safari and Chrome once the keyboard has pushed the page up.
      const frame = scroller.getBoundingClientRect();
      const start = viewport.pageTop - window.scrollY;
      const top = Math.max(frame.top, start);
      const room = Math.min(frame.bottom, start + viewport.height) - top;
      // A phone on its side has room for the box alone, without its label.
      const field = (box.closest(".field") ?? box).getBoundingClientRect();
      const target = field.height + 24 <= room ? field : box.getBoundingClientRect();
      const above = Math.max(0, Math.min(12, (room - target.height) / 2));
      const below = Math.max(above, Math.min(124, room - target.height - above));
      // How far to go for the box to stand at the top, or for that much to be seen below it
      const toTop = target.top - (top + above);
      const toNext = target.bottom - (top + room - below);
      const move = toTop < 0 ? toTop : Math.min(toTop, toNext);
      if (toTop >= 0 && move < 1) return;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      scroller.scrollBy({ top: move, behavior: calm ? "auto" : "smooth" });
    };
    // Safari reports the smaller screen first and moves the page about a quarter of a second later.
    const settle = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(reveal, 350);
    };
    element.addEventListener("focusin", settle);
    viewport.addEventListener("resize", settle);
    viewport.addEventListener("scroll", settle);
    return () => {
      window.clearTimeout(timer);
      element.removeEventListener("focusin", settle);
      viewport.removeEventListener("resize", settle);
      viewport.removeEventListener("scroll", settle);
    };
  }, [open]);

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
      aria-label={request.kind === "visit" ? "Schedule a visit" : "Send an enquiry"}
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
        {/* Beside the form where there is room for it: the school, and the way to skip the form */}
        <div className="enquiry-side">
          <Photo image={photo} sizes="26rem" reveal={false} alt="" />
          <a href={reach.phone.href} className="enquiry-call">
            <span>Prefer to talk? Call</span>
            <strong>{reach.phone.display}</strong>
            <span>
              {reach.hours.days}, {reach.hours.time}
            </span>
          </a>
        </div>
        <div className="enquiry-scroll">
          <Suspense fallback={<p className="enquiry-loading">Opening the form</p>}>
            <Form
              kind={request.kind}
              canSend={canSend}
              variant="dialog"
              initialGrade={request.grade}
              asked={asked}
              onClose={close}
            />
          </Suspense>
        </div>
        <button type="button" className="enquiry-close" onClick={close}>
          <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="2.5" fill="none" />
          </svg>
          <span className="sr-only">Close</span>
        </button>
      </div>
    </dialog>
  );
}
