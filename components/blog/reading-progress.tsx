"use client";

import { useEffect, useState } from "react";

/**
 * ReadingProgress — a 1px hairline at the very top of the viewport that fills
 * as the reader advances through the post body. Matches the site's hairline
 * aesthetic; respects prefers-reduced-motion (no width transition).
 */
export function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const body = document.getElementById("post-body");
    if (!body) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = body.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.5;
      if (total <= 0) {
        setProgress(rect.bottom <= window.innerHeight ? 1 : 0);
        return;
      }
      const passed = -rect.top + window.innerHeight * 0.5;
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

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-px print:hidden"
    >
      <div
        className="reading-progress-fill h-full bg-neutral-900 transition-[width] duration-100 ease-out"
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}
