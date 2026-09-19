import Link from "next/link";

const chipStyle =
  "rounded border border-neutral-200 px-1.5 py-px font-mono text-[10px] text-neutral-500 transition-colors hover:border-neutral-400 hover:bg-neutral-50 hover:text-neutral-900";

/**
 * TagChip — a clickable tag. Links to the tag's post list page; styling
 * matches the static tag chips used in listings, with a hover affordance.
 */
export function TagChip({ tag }: { tag: string }) {
  return (
    <Link
      href={`/blog/tag/${encodeURIComponent(tag)}`}
      aria-label={`Posts tagged ${tag}`}
      className={chipStyle}
    >
      {tag}
    </Link>
  );
}

/**
 * StaticTagChip — same look, no link. For tags rendered *inside* another
 * clickable row (nesting anchors is invalid HTML and breaks hydration);
 * the surrounding row owns the click target.
 */
export function StaticTagChip({ tag }: { tag: string }) {
  return <span className={chipStyle}>{tag}</span>;
}
