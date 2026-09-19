"use client";

/**
 * TableOfContents — the "contents" rail that travels with the reader.
 *
 * Desktop (xl+): a sticky rail floating in the right margin of the article,
 * so the article column stays perfectly centered. A hairline track fills as
 * the reader advances, and the active section is highlighted.
 *
 * Below xl: the same list collapses into a sticky bar pinned under the top of
 * the viewport. It always shows the section you are in, and taps open to the
 * full list — keeping the contents "with you" on small screens without
 * stealing a full column of width.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

import { useActiveHeading } from "./use-active-heading";
import type { Heading } from "@/lib/markdown";

/** Fraction (0..1) of the post body scrolled past the viewport middle. */
function useArticleProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = document.getElementById("post-body");
    if (!el) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.35;
      if (total <= 0) {
        setProgress(rect.bottom <= window.innerHeight ? 1 : 0);
        return;
      }
      const passed = -rect.top + window.innerHeight * 0.35;
      setProgress(Math.min(1, Math.max(0, passed / total)));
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
  }, []);

  return progress;
}

const TOC_LABEL = "Contents";

export function TableOfContents({
  headings,
  variant,
}: {
  headings: readonly Heading[];
  /** "rail" is the sticky desktop column; "bar" the compact strip below xl. */
  variant: "rail" | "bar";
}) {
  const activeId = useActiveHeading(headings);
  const progress = useArticleProgress();
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLOListElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  /* Mobile sheet: close on Escape, on outside tap, and whenever the viewport
     grows past `xl` (where the rail takes over). */
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1280px)");
    const onMq = () => setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer, true);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer, true);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  const activeIndex = Math.max(
    0,
    headings.findIndex((heading) => heading.id === activeId),
  );
  const activeHeading = headings[activeIndex];

  /* Keep the active entry scrolled into view inside a long, sticky rail. */
  useEffect(() => {
    const list = listRef.current;
    if (!list || !activeId) return;
    const link = list.querySelector<HTMLAnchorElement>(
      `a[href="#${CSS.escape(activeId)}"]`,
    );
    if (!link) return;
    const linkRect = link.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    if (linkRect.top < listRect.top || linkRect.bottom > listRect.bottom) {
      link.scrollIntoView({ block: "nearest" });
    }
  }, [activeId]);

  /* Smooth-scroll with a header offset (mirrors scroll-margin-top), and
     close the mobile sheet. */
  const jump = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      event.preventDefault();
      setOpen(false);
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const top = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
      history.replaceState(null, "", `#${id}`);
    },
    [],
  );

  const items = (
    <ol
      ref={listRef}
      className="toc-list max-h-[min(60vh,28rem)] space-y-0.5 overflow-y-auto font-mono text-[11px] leading-snug xl:space-y-0"
    >
      {headings.map((heading) => {
        const isActive = heading.id === activeId;
        return (
          <li
            key={heading.id}
            style={{ paddingLeft: heading.level >= 3 ? "0.875rem" : "0" }}
          >
            <a
              href={`#${heading.id}`}
              onClick={(event) => jump(event, heading.id)}
              aria-current={isActive ? "location" : undefined}
              className={`flex min-h-8 items-center gap-1.5 py-1 pr-2 transition-colors xl:min-h-0 ${
                isActive
                  ? "font-medium text-neutral-900"
                  : "text-neutral-400 hover:text-neutral-900"
              }`}
            >
              <span
                aria-hidden="true"
                className={`shrink-0 transition-opacity ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              >
                ▸
              </span>
              <span className="min-w-0">{heading.text}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );

  if (variant === "rail") {
    return (
      <aside
        aria-label={TOC_LABEL}
        className="absolute inset-y-0 left-[calc(100%+3rem)] hidden w-56 xl:block print:hidden"
      >
        <div className="sticky top-8">
          <p className="mb-3 flex items-baseline justify-between font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase">
            {TOC_LABEL}
            <span className="tabular-nums">{Math.round(progress * 100)}%</span>
          </p>

          <nav className="relative border-l border-neutral-100 pl-4">
            {/* Track + travelling thumb: a single hairline that fills as the
                reader advances, so the rail doubles as a progress bar. */}
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 w-px origin-top bg-neutral-900 transition-[height] duration-150 ease-out motion-reduce:transition-none"
              style={{ height: `${progress * 100}%` }}
            />
            {items}
          </nav>
        </div>
      </aside>
    );
  }

  /* ---------------- compact bar (below xl) ---------------- */
  return (
    <div
      ref={barRef}
      className={`sticky top-0 z-30 -mx-6 border-b border-neutral-100 bg-white/90 backdrop-blur-md transition-shadow xl:hidden print:hidden ${
        open ? "shadow-[0_12px_28px_-16px_rgba(0,0,0,0.25)]" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="toc-mobile-panel"
        className="grid min-h-11 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 px-6 py-2 text-left md:px-4"
      >
        {/* Position counter doubles as the label on narrow phones. */}
        <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase tabular-nums">
          {TOC_LABEL} {activeIndex + 1}/{headings.length}
        </span>
        <span className="min-w-0 truncate font-mono text-[11px] font-medium text-neutral-900">
          {activeHeading?.text ?? ""}
        </span>
        <ChevronDown
          size={14}
          strokeWidth={2}
          aria-hidden
          className={`ease-smooth shrink-0 text-neutral-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <span aria-hidden="true" className="block h-px w-full bg-neutral-100">
        <span
          className="block h-px bg-neutral-900 transition-[width] duration-150 ease-out motion-reduce:transition-none"
          style={{ width: `${progress * 100}%` }}
        />
      </span>

      {open ? (
        <nav
          id="toc-mobile-panel"
          aria-label={TOC_LABEL}
          className="max-h-[min(60vh,26rem)] overflow-y-auto overscroll-contain border-t border-neutral-100 px-6 py-2 md:px-4"
        >
          {items}
        </nav>
      ) : null}
    </div>
  );
}
