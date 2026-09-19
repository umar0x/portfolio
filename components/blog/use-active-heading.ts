"use client";

/**
 * useActiveHeading — tracks which section the reader is currently in and
 * returns its id. Used by the table of contents to highlight the active
 * section as the reader scrolls.
 *
 * Deterministic tracker rather than an IntersectionObserver: the active
 * heading is always "the last heading whose top has passed the reading band
 * (top 20% of the viewport)". This never goes stale — observer-based
 * versions miss jumps between two empty-band positions (e.g. scrolling
 * straight past the last section) and keep highlighting an old section.
 * Cost is one getBoundingClientRect per heading, rAF-throttled, only while
 * the reader is actually scrolling a post page.
 */

import { useEffect, useState } from "react";

const BAND_FRACTION = 0.2;

export function useActiveHeading(
  headings: readonly { id: string; text: string; level: number }[],
): string | null {
  const [activeId, setActiveId] = useState<string | null>(
    headings[0]?.id ?? null,
  );

  useEffect(() => {
    if (headings.length === 0) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const band = window.innerHeight * BAND_FRACTION;
      let current: string | null = null;
      for (const heading of headings) {
        const el = document.getElementById(heading.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= band) {
          current = heading.id;
        } else {
          break;
        }
      }
      setActiveId(current ?? headings[0]!.id);
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  return activeId;
}
