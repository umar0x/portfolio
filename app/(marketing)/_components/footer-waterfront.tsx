import { cn } from "@/lib/cn";

type FooterWaterfrontProps = {
  className?: string;
  /** Eager-load when the art is likely near the fold (e.g. 404 / error pages). */
  priority?: boolean;
};

/**
 * Full-bleed Mumbai waterfront panorama — Bandra–Worli Sea Link, Gateway of
 * India, the Taj palace, boats, palms and water reflections. The SVG carries
 * three internally art-directed crops (full panorama ≥1100px, tightened crop
 * 700–1100px, landmark-focused ≤700px) selected by its own media queries, so
 * every device class gets the composition the artist intended. The blank sky
 * band is trimmed out of the source art itself, so the container simply adds
 * a constant `.footer-waterfront` padding of air above the first ink — the
 * art never overlaps or covers content, and every crop over-covers the
 * viewBox width by construction (no blank bands, ever). Decorative only.
 */
export function FooterWaterfront({
  className,
  priority = false,
}: FooterWaterfrontProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "footer-waterfront pointer-events-none w-full print:hidden",
        className,
      )}
    >
      {/*
        Plain <img>, not next/image: the asset is an art-directed SVG whose
        internal media queries and transform crops must survive untouched, and
        the static export serves it byte-identical. The explicit width/height
        (matching the viewBox) reserves the exact aspect box (zero CLS) before
        the file arrives.
      */}
      <img
        src="/footer.svg"
        alt=""
        width={2168}
        height={539}
        draggable={false}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className="block h-auto w-full max-w-none select-none [-webkit-user-drag:none]"
      />
    </div>
  );
}
