"use client";

import { useEffect } from "react";
import { whenSettled } from "@/hooks/use-reveal";

const SMOOTH_SCROLL_ATTR = "data-smooth-scroll";

/**
 * Turns on smooth scrolling for in-page navigation once the page has loaded, web
 * fonts have swapped in and layout has settled. Until then anchor jumps are instant.
 * Without JS they stay instant, which is the safe side.
 */
export function SmoothScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let active = true;

    const cancelSettle = whenSettled(() => {
      void document.fonts.ready.then(() => {
        if (active) root.setAttribute(SMOOTH_SCROLL_ATTR, "");
      });
    });

    return () => {
      active = false;
      cancelSettle();
      root.removeAttribute(SMOOTH_SCROLL_ATTR);
    };
  }, []);

  return null;
}
