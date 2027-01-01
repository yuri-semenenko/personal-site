"use client";

import { useEffect, type RefObject } from "react";

export type RevealOptions = {
  /** Extra delay before the reveal animation starts, in seconds. */
  delay?: number;
  /** Per-item offset, in seconds, applied in DOM order to items revealed in the same observer batch. */
  stagger?: number;
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
// One shared observer for every revealable element; targets carry their own timing.
const targets = new WeakMap<Element, Required<RevealOptions>>();
let sharedObserver: IntersectionObserver | undefined;

function byDocumentOrder(a: IntersectionObserverEntry, b: IntersectionObserverEntry) {
  const position = a.target.compareDocumentPosition(b.target);
  if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
  if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
  return 0;
}

function onIntersect(entries: IntersectionObserverEntry[]) {
  let staggerIndex = 0;

  for (const entry of entries.filter((e) => e.isIntersecting).sort(byDocumentOrder)) {
    const el = entry.target as HTMLElement;
    const options = targets.get(el);
    sharedObserver?.unobserve(el);
    targets.delete(el);
    if (!options) continue;

    const offset = options.stagger > 0 ? staggerIndex++ * options.stagger : 0;
    el.style.animationDelay = `${Math.round((options.delay + offset) * 1000)}ms`;
    el.dataset.reveal = "shown";
  }
}

function getObserver() {
  // No negative rootMargin: content at the very end of the page (above the footer) can
  // never scroll further than the bottom of the viewport, so any inset band there would
  // leave it hidden for good.
  sharedObserver ??= new IntersectionObserver(onIntersect);
  return sharedObserver;
}

/**
 * Run `callback` once the page has finished loading and the browser has had two
 * frames to settle. By then anchor jumps (`/#skills`) and scroll restoration have
 * been applied, so "below the viewport" is judged against where the user really
 * is. Anything that happens earlier simply stays visible, which is the safe side.
 */
export function whenSettled(callback: () => void) {
  let frame = 0;
  const schedule = () => {
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(callback);
    });
  };

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });

  return () => {
    window.removeEventListener("load", schedule);
    cancelAnimationFrame(frame);
  };
}

/** The decoded `#hash` id, or "" when there is none or the fragment is malformed (`/#100%`). */
function anchorId() {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return "";
  }
}

/**
 * Distance the page still has to scroll to bring the `#hash` target into view.
 * The browser applies an anchor jump after `load`, and `SmoothScroll` keeps it
 * instant, so the viewport has normally arrived by settle time. This is the
 * safety net for a jump that lands late: counting the distance keeps everything
 * up to the end of the target's viewport visible, because the content the
 * visitor asked for must never be hidden.
 */
function pendingAnchorDistance() {
  const id = anchorId();
  const target = id ? document.getElementById(id) : null;
  return target ? Math.max(0, target.getBoundingClientRect().top) : 0;
}

/**
 * Progressive reveal. The server renders the element fully visible; only after
 * hydration, and only for elements entirely below the viewport, does it get
 * `data-reveal="hidden"` (styled in `globals.css`) and a one-shot IntersectionObserver
 * that flips it to `data-reveal="shown"` (a CSS keyframe animation). Elements at or
 * above the viewport, reduced-motion users and no-JS visitors never see a hidden state.
 */
export function useReveal(ref: RefObject<HTMLElement | null>, { delay = 0, stagger = 0 }: RevealOptions = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    const cancelSettle = whenSettled(() => {
      // Entirely below the viewport, as it will be once any pending anchor jump lands.
      if (el.getBoundingClientRect().top < window.innerHeight + pendingAnchorDistance()) return;

      targets.set(el, { delay, stagger });
      el.dataset.reveal = "hidden";
      getObserver().observe(el);
    });

    return () => {
      cancelSettle();
      sharedObserver?.unobserve(el);
      targets.delete(el);
      // Never leave content hidden behind a detached observer.
      if (el.dataset.reveal === "hidden") delete el.dataset.reveal;
    };
  }, [ref, delay, stagger]);
}
