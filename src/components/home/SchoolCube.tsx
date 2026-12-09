"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Photo } from "@/components/Photo";
import type { Picture } from "@/lib/media";
import { useHydrated } from "@/lib/useHydrated";

/**
 * The opening of the home page: a cube in the logo colours that is also a picture book.
 *
 * Shut, it is a cube with Studies on its cover and Sports and Skills on its page edges. At rest it
 * breathes: it rises a little and its top half lifts, as a full book does, so the photographs
 * inside show between the pages for a moment. While the mouse rests on it, it turns to the reader,
 * opens in the middle and turns its pages: spreads of two photographs, two spreads each for
 * Studies, Skills and Sports. Words in the opening line marked data-cube-page open it at their spread.
 *
 * On touch screens it opens once when it first comes into view and riffles to Skills and Sports.
 * A tap opens or shuts it, and a swipe turns the pages when it is open and the cube when it is
 * shut. From the keyboard it is a button: Enter opens or shuts it and the arrow keys turn the pages.
 *
 * Drawn with CSS 3D transforms (globals.css, "The cube is a book"). Three registered custom
 * properties drive it: --book-open (0 to 1), --book-page (how many leaves are turned) and --book-breath
 * (0 to 1), while --tilt and --spin place the camera. Nothing re-renders while it moves.
 */

export type BookPage = { image: Picture; caption: string; tone: "blue" | "green" | "yellow" };
type Wall = "front" | "right" | "back" | "left";
type Pose = { tilt: number; spin: number };

const REST: Pose = { tilt: 58, spin: 45 };
/** Open, the book is seen from above and a little in front, as on a desk. */
const READ: Pose = { tilt: 30, spin: -10 };
/** The direction each wall faces on the ground before turning, in degrees, and where the light comes from. */
const WALLS: Array<[Wall, number]> = [
  ["front", 90],
  ["right", 0],
  ["back", 270],
  ["left", 180],
];
const LIGHT = 150;
/** How far the shadow reaches past the cube, as a share of its side. */
const SHADOW = 0.32;
const SPIN_PER_PIXEL = 0.42;
/** How far the cube leans towards the mouse, in degrees, at the edge of the opening. */
const LEAN_TURN = 12;
const LEAN_TILT = 8;
/**
 * How long the mouse rests on the cube before it opens, and the book takes to open (the
 * --book-open transition and its delay in globals.css). The first spread stays a little less than
 * the others, so the first page turns soon after the book opens.
 */
const HOVER_DELAY = 160;
const OPEN_TIME = 720;
/** Opening at a later spread, the leaves wait this long, until the cover has swung clear of them. */
const COVER_CLEAR = 380;
const FIRST_LOOK = 950;
const PAGE_TIME = 1700;
/** One breath: as long as the cube-breathe animation in globals.css. */
const BREATH = 3200;
const PHOTO_WAIT = 1800;
/** Photographs fill a page, which is as wide as the cube (--s in globals.css). */
const PAGE_SIZES = "(min-width: 80rem) 14rem, (min-width: 48rem) 11rem, 8rem";

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * Walls turned away from the light are darker, as on a real block, and the cube's shadow falls
 * on the side away from the light. The light stays put while the cube turns under it.
 */
function shading(spin: number) {
  const values: Record<string, string> = {};
  for (const [wall, angle] of WALLS) {
    const facing = Math.cos(radians(angle + spin - LIGHT));
    values[`--shade-${wall}`] = (0.26 * (1 - Math.max(0, facing))).toFixed(3);
  }
  const away = radians(LIGHT + 180 - spin);
  values["--shadow-x"] = (SHADOW * Math.cos(away)).toFixed(3);
  values["--shadow-y"] = (SHADOW * Math.sin(away)).toFixed(3);
  return values;
}

/** The same angle as target, moved by whole turns to be as close as possible to from. */
const nearest = (from: number, target: number) => target + 360 * Math.round((from - target) / 360);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
/** The motion script sets data-motion on <html> unless the reader prefers reduced motion. */
const motionAllowed = () => document.documentElement.hasAttribute("data-motion");
/** Breathing animates a registered custom property; without them it would jump, so it is left out. */
const canBreathe = () => motionAllowed() && typeof CSS !== "undefined" && "registerProperty" in CSS;

const restStyle = { "--tilt": `${REST.tilt}deg`, "--spin": `${REST.spin}deg`, ...shading(REST.spin) } as CSSProperties;

type Drag = { id: number; startX: number; startY: number; x: number; time: number; speed: number; travel: number };

export function SchoolCube({ pages, affiliation }: { pages: BookPage[]; affiliation: string }) {
  const hydrated = useHydrated();
  const describedBy = useId();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pose = useRef<Pose>({ ...REST });
  const isOpen = useRef(false);
  const page = useRef(0);
  const timers = useRef<number[]>([]);
  const hoverTimer = useRef(0);
  const breathUntil = useRef(0);
  const inView = useRef(false);
  const drag = useRef<Drag | null>(null);
  const glide = useRef(0);
  const coverClear = useRef(0);
  const [open, setOpen] = useState(false);
  const [showPhotos, setShowPhotos] = useState(false);
  /** Two photographs to a spread: the cover and the last page are halves of the book, the rest leaves. */
  const lastPage = Math.max(0, Math.floor(pages.length / 2) - 1);
  /** The spreads where Skills and Sports begin, for the first read on a touch screen. */
  const strandStarts = Array.from({ length: lastPage + 1 }, (_, spread) => spread).filter(
    (spread) => spread > 0 && pages[spread * 2].tone !== pages[spread * 2 - 2].tone,
  );
  const firstStops = strandStarts.join();

  const walls: Record<Wall, { tone: string; word: ReactNode; note?: ReactNode }> = {
    front: { tone: "yellow", word: "Sports" },
    right: { tone: "green", word: "Skills" },
    back: { tone: "burgundy", word: <>Pre&nbsp;KG</>, note: <>to Grade&nbsp;12</> },
    left: { tone: "leaf", word: "CBSE", note: <>Affiliation {affiliation}</> },
  };

  /** Writes the pose to the page. Smooth moves use the CSS transitions; dragging and gliding do not. */
  const apply = useCallback((smooth: boolean) => {
    const element = root.current;
    if (!element) return;
    element.toggleAttribute("data-dragging", !smooth);
    element.style.setProperty("--tilt", `${pose.current.tilt}deg`);
    element.style.setProperty("--spin", `${pose.current.spin}deg`);
    for (const [name, value] of Object.entries(shading(pose.current.spin))) element.style.setProperty(name, value);
  }, []);

  const stopGlide = useCallback(() => {
    cancelAnimationFrame(glide.current);
    glide.current = 0;
  }, []);

  const turnTo = useCallback(
    (target: Pose) => {
      stopGlide();
      pose.current = { tilt: target.tilt, spin: nearest(pose.current.spin, target.spin) };
      apply(true);
    },
    [apply, stopGlide],
  );

  const clearTimers = useCallback(() => {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
  }, []);

  const later = useCallback((ms: number, run: () => void) => {
    timers.current.push(window.setTimeout(run, ms));
  }, []);

  const setPage = useCallback(
    (next: number) => {
      page.current = clamp(next, 0, lastPage);
      root.current?.style.setProperty("--book-page", String(page.current));
    },
    [lastPage],
  );

  /** Turns to a spread; while the cover is still lifting, the leaves wait for it to clear them. */
  const showSpread = useCallback(
    (at: number) => {
      const wait = coverClear.current - performance.now();
      if (wait > 0 && at !== page.current) later(wait, () => setPage(at));
      else setPage(at);
    },
    [later, setPage],
  );

  /**
   * Opens the book at a spread. Reading on turns the rest of the pages one after another.
   * data-open is set here and not on React's next render, so that the page turns started in the
   * same moment already take the open book's timing (globals.css).
   */
  const openBook = useCallback(
    (at: number, readOn: boolean) => {
      clearTimers();
      setShowPhotos(true);
      const wasOpen = isOpen.current;
      if (!wasOpen) {
        isOpen.current = true;
        setOpen(true);
        root.current?.setAttribute("data-open", "");
        coverClear.current = performance.now() + COVER_CLEAR;
        turnTo(READ);
      }
      showSpread(at);
      if (!readOn) return;
      let delay = wasOpen ? PAGE_TIME : OPEN_TIME + FIRST_LOOK;
      for (let next = page.current + 1; next <= lastPage; next++) {
        later(delay, () => setPage(next));
        delay += PAGE_TIME;
      }
    },
    [clearTimers, lastPage, later, setPage, showSpread, turnTo],
  );

  /** Shuts the book: the leaves go back first and the cover follows once they are home. */
  const closeBook = useCallback(() => {
    clearTimers();
    if (!isOpen.current) return;
    isOpen.current = false;
    setOpen(false);
    root.current?.removeAttribute("data-open");
    setPage(0);
    turnTo(REST);
  }, [clearTimers, setPage, turnTo]);

  /** Breathes for at least this many breaths more; it stops between breaths, never halfway. */
  const breathe = useCallback((breaths: number) => {
    const element = root.current;
    if (!element || !inView.current || !canBreathe()) return;
    breathUntil.current = Math.max(breathUntil.current, performance.now() + breaths * BREATH - 400);
    element.setAttribute("data-breathing", "");
  }, []);

  // Once the cube is in view its photographs load. With a mouse, it breathes twice; on a touch
  // screen, which has no hover, it opens once instead and riffles to where Skills and Sports begin,
  // shutting again within five seconds.
  useEffect(() => {
    const element = root.current;
    const watched = stage.current;
    if (!element || !watched) return;
    let seen = false;
    let cancelled = false;
    const stopBreathing = (event: AnimationEvent) => {
      if (event.animationName === "cube-breathe" && performance.now() >= breathUntil.current) {
        element.removeAttribute("data-breathing");
      }
    };
    const firstRead = async () => {
      // Let the photographs render, then wait for them to decode.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const images = [...element.querySelectorAll<HTMLImageElement>(".book-page img")];
      await Promise.race([Promise.all(images.map((image) => image.decode().catch(() => undefined))), wait(PHOTO_WAIT)]);
      if (cancelled || isOpen.current || !inView.current) return;
      openBook(0, false);
      let delay = OPEN_TIME + 800;
      for (const stop of firstStops.split(",").filter(Boolean).map(Number)) {
        later(delay, () => setPage(stop));
        delay += 1150;
      }
      later(delay, closeBook);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView.current = entry.isIntersecting && entry.intersectionRatio >= 0.4;
        if (!inView.current) {
          element.removeAttribute("data-breathing");
          return;
        }
        if (seen) return;
        seen = true;
        setShowPhotos(true);
        if (!motionAllowed()) return;
        if (window.matchMedia("(hover: hover)").matches) breathe(2);
        else void firstRead();
      },
      { threshold: [0, 0.4, 0.7] },
    );
    observer.observe(watched);
    element.addEventListener("animationiteration", stopBreathing);
    return () => {
      cancelled = true;
      observer.disconnect();
      element.removeEventListener("animationiteration", stopBreathing);
    };
  }, [breathe, closeBook, firstStops, later, openBook, setPage]);

  // Words in the opening line open the book at their spread: on hover with a mouse, on a tap otherwise.
  useEffect(() => {
    const words = root.current?.closest("section")?.querySelector<HTMLElement>("[data-cube-words]");
    if (!words) return;
    const pageOf = (event: Event) => {
      const value = (event.target as Element).closest?.("[data-cube-page]")?.getAttribute("data-cube-page");
      return value == null ? null : clamp(Number(value), 0, lastPage);
    };
    const show = (event: Event) => {
      const at = pageOf(event);
      if (at !== null && !drag.current) openBook(at, false);
    };
    const over = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "mouse") show(event);
    };
    const leave = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "mouse" && !stage.current?.matches(":hover")) closeBook();
    };
    words.addEventListener("pointerover", over);
    words.addEventListener("pointerleave", leave);
    words.addEventListener("click", show);
    return () => {
      words.removeEventListener("pointerover", over);
      words.removeEventListener("pointerleave", leave);
      words.removeEventListener("click", show);
    };
  }, [closeBook, lastPage, openBook]);

  // The cube leans a little towards the mouse anywhere in the opening, and breathes while it moves.
  useEffect(() => {
    const element = root.current;
    const section = element?.closest("section");
    if (!element || !section || !motionAllowed()) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const write = () => {
      frame = 0;
      element.style.setProperty("--look-x", `${(-y * LEAN_TILT).toFixed(2)}deg`);
      element.style.setProperty("--look-y", `${(x * LEAN_TURN).toFixed(2)}deg`);
    };
    const move = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== "mouse" || drag.current || !stage.current) return;
      const box = stage.current.getBoundingClientRect();
      x = clamp((event.clientX - (box.left + box.width / 2)) / (section.clientWidth / 2), -1, 1);
      y = clamp((event.clientY - (box.top + box.height / 2)) / (section.clientHeight / 2), -1, 1);
      if (!frame) frame = requestAnimationFrame(write);
      if (!isOpen.current && breathUntil.current - performance.now() < 1500) breathe(1);
    };
    const leave = () => {
      x = 0;
      y = 0;
      if (!frame) frame = requestAnimationFrame(write);
    };
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
    };
  }, [breathe]);

  useEffect(
    () => () => {
      stopGlide();
      clearTimers();
      window.clearTimeout(hoverTimer.current);
    },
    [clearTimers, stopGlide],
  );

  // A mouse resting on the cube opens the book and reads on; moving away shuts it again.
  const onPointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    setShowPhotos(true);
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => openBook(isOpen.current ? page.current : 0, true), HOVER_DELAY);
  };

  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    closeBook();
  };

  /** Enter and Space click the button (as a screen reader does), which opens or shuts the book. */
  const onToggle = () => {
    if (isOpen.current) closeBook();
    else openBook(0, false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event;
    if (key === "ArrowRight") {
      if (!isOpen.current) openBook(0, false);
      else {
        clearTimers();
        setPage(page.current + 1);
      }
    } else if (key === "ArrowLeft") {
      if (!isOpen.current) return;
      clearTimers();
      if (page.current > 0) setPage(page.current - 1);
      else closeBook();
    } else if (key === "Escape") {
      if (!isOpen.current) return;
      closeBook();
    } else return;
    event.preventDefault();
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    stopGlide();
    drag.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      time: event.timeStamp,
      speed: 0,
      travel: 0,
    };
    if (event.pointerType !== "mouse") event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const elapsed = Math.max(1, event.timeStamp - current.time);
    current.x = event.clientX;
    current.time = event.timeStamp;
    current.travel += Math.abs(dx);
    // A swipe across the shut cube turns it; across the open book it turns a page when it ends.
    if (event.pointerType === "mouse" || isOpen.current || current.travel < 6) return;
    // Speed in degrees per millisecond, smoothed so one uneven event does not fling the cube.
    current.speed = 0.6 * ((-dx * SPIN_PER_PIXEL) / elapsed) + 0.4 * current.speed;
    pose.current.spin -= dx * SPIN_PER_PIXEL;
    apply(false);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    if (cancelled) {
      apply(true);
      return;
    }
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    const tap = Math.abs(dx) < 6 && Math.abs(dy) < 6;
    if (event.pointerType === "mouse") {
      // A click on the open book turns the page, as it would in the hand.
      if (!tap) return;
      if (!isOpen.current) openBook(0, false);
      else if (page.current < lastPage) {
        clearTimers();
        setPage(page.current + 1);
      } else closeBook();
      return;
    }
    if (isOpen.current) {
      if (tap) closeBook();
      else if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy)) {
        clearTimers();
        setPage(page.current + (dx < 0 ? 1 : -1));
      }
      return;
    }
    if (tap) {
      openBook(0, true);
      return;
    }
    let speed = current.speed;
    if (!motionAllowed() || Math.abs(speed) < 0.02) {
      apply(true);
      return;
    }
    // After a flick the cube runs on and slows to a stop.
    let last = performance.now();
    const step = (now: number) => {
      const elapsed = Math.min(48, now - last);
      last = now;
      pose.current.spin += speed * elapsed;
      speed *= Math.pow(0.9935, elapsed);
      apply(false);
      if (Math.abs(speed) > 0.004) glide.current = requestAnimationFrame(step);
      else {
        glide.current = 0;
        apply(true);
      }
    };
    glide.current = requestAnimationFrame(step);
  };

  const wall = (name: Wall, lower: boolean) => (
    <div key={name} className="book-side book-wall" data-wall={name} data-tone={walls[name].tone}>
      {lower && (
        <span className="cube-word">
          {walls[name].word}
          {walls[name].note && <span className="cube-note">{walls[name].note}</span>}
        </span>
      )}
    </div>
  );

  /** One page: index is its place in reading order, side the half of the spread it shows on. */
  const leafPage = (index: number, side: "left" | "right", place: string) => (
    <div className={`book-side book-page ${place}`} data-side={side} data-tone={pages[index].tone}>
      {showPhotos && <Photo image={pages[index].image} sizes={PAGE_SIZES} reveal={false} eager alt="" />}
      <span className="book-caption">{pages[index].caption}</span>
    </div>
  );

  const names = WALLS.map(([name]) => name);

  return (
    <div
      ref={root}
      className="cube"
      style={restStyle}
      data-photos={showPhotos ? "" : undefined}
    >
      {/*
        The control for the keyboard and screen readers, once JavaScript runs. It is hidden from
        view; while it has the focus, the cube shows the focus ring. Its name starts with the words
        drawn on the cube, so that speech input can use them.
      */}
      {hydrated && (
        <button
          type="button"
          className="sr-only cube-toggle"
          aria-pressed={open}
          aria-describedby={describedBy}
          onClick={onToggle}
          onKeyDown={onKeyDown}
          onFocus={() => setShowPhotos(true)}
        >
          Studies, Skills and Sports: photographs from the school
        </button>
      )}
      {/* The cube itself is a picture: the mouse and touch work on it directly */}
      <div
        ref={stage}
        className="cube-stage"
        aria-hidden="true"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => endDrag(event, false)}
        onPointerCancel={(event) => endDrag(event, true)}
      >
        <div className="cube-look">
          <div className="cube-world">
            <div className="cube-shadow" />
            <div className="book" style={{ "--leaves": lastPage } as CSSProperties}>
              <div className="book-half book-lower">
                <div className="book-side book-bottom" data-tone="deep" />
                {names.map((name) => wall(name, true))}
                {leafPage(lastPage * 2 + 1, "right", "book-top")}
              </div>
              {/* Leaf n carries the right page of spread n - 1 and the left page of spread n */}
              {Array.from({ length: lastPage }, (_, index) => (
                <div key={index} className="book-leaf" style={{ "--leaf": index + 1 } as CSSProperties}>
                  {leafPage(index * 2 + 1, "right", "book-front")}
                  {leafPage(index * 2 + 2, "left", "book-back")}
                </div>
              ))}
              <div className="book-half book-upper">
                {leafPage(0, "left", "book-bottom")}
                {names.map((name) => wall(name, false))}
                <div className="book-side book-top" data-tone="blue">
                  <span className="cube-word">Studies</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {hydrated && (
        <p id={describedBy} className="sr-only">
          A cube in the school colours, with Studies on its top and Sports, Skills, Pre KG to Grade 12 and
          CBSE affiliation {affiliation} on its sides. It opens like a book of {(lastPage + 1) * 2} photographs
          from the school: {pages.map((item) => item.caption).join(", ")}.
        </p>
      )}
    </div>
  );
}
