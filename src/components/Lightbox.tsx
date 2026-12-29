"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type TouchEvent } from "react";
import { isPointer, returnFocus } from "@/lib/focus";

export type LightboxItem = { src: string; alt: string; width: number; height: number; album: string };

/**
 * Enlarges gallery photographs in a modal dialog. Every thumbnail is an ordinary
 * link to the large file, so the gallery still works without JavaScript.
 */
export function Lightbox({ items, children }: { items: LightboxItem[]; children: ReactNode }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lastIndex = useRef(0);
  const byPointer = useRef(false);
  const touchStart = useRef<number | null>(null);
  const open = index !== null;
  const item = index === null ? null : items[index];

  const step = useCallback(
    (by: number) => setIndex((current) => (current === null ? current : (current + by + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (!open) return;
    if (!dialog.current?.open) {
      dialog.current?.showModal();
      // The viewer itself, not its first button: nothing is framed until a keyboard moves on.
      dialog.current?.focus();
    }
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (index === null) return;
    lastIndex.current = index;
    for (const by of [1, -1]) new window.Image().src = items[(index + by + items.length) % items.length].src;
  }, [index, items]);

  function onOpen(event: MouseEvent<HTMLDivElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-shot]");
    if (!link) return;
    event.preventDefault();
    byPointer.current = isPointer(event);
    setIndex(Number(link.dataset.shot));
  }

  function onClosed() {
    setIndex(null);
    // Return to the thumbnail of the photograph last viewed.
    const thumbnail = document.querySelector<HTMLAnchorElement>(`a[data-shot="${lastIndex.current}"]`);
    if (thumbnail) returnFocus(thumbnail, { byPointer: byPointer.current, scroll: true });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  }

  function onTouchEnd(event: TouchEvent) {
    if (touchStart.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(distance) > 50) step(distance < 0 ? 1 : -1);
  }

  return (
    <>
      <div onClick={onOpen}>{children}</div>
      <dialog
        ref={dialog}
        tabIndex={-1}
        className="lightbox"
        aria-label="Photograph viewer"
        onClose={onClosed}
        onKeyDown={onKeyDown}
      >
        {item && index !== null && (
          <>
            <div className="wrap flex items-center justify-between gap-4 py-3">
              <p className="small">
                {item.album}, {index + 1} of {items.length}
              </p>
              <button type="button" onClick={() => dialog.current?.close()}>
                Close
              </button>
            </div>
            <div
              className="lightbox-image"
              onTouchStart={(event) => (touchStart.current = event.touches[0].clientX)}
              onTouchEnd={onTouchEnd}
              onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-built file */}
              <img key={item.src} src={item.src} alt={item.alt} width={item.width} height={item.height} />
            </div>
            <div className="wrap grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-4">
              <button type="button" onClick={() => step(-1)} aria-label="Previous photograph">
                Previous
              </button>
              {/* No visible caption: the photograph speaks for itself, and its description is announced below. */}
              <span aria-hidden="true" />
              <button type="button" onClick={() => step(1)} aria-label="Next photograph">
                Next
              </button>
            </div>
            <p className="sr-only" aria-live="polite">
              Photograph {index + 1} of {items.length}: {item.alt}
            </p>
          </>
        )}
      </dialog>
    </>
  );
}
