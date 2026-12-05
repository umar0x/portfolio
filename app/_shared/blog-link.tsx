import Link from "next/link";
import { PenLine, ShieldAlert } from "lucide-react";

import { allPosts } from "@/content/blog";
import { cves } from "@/content/cves";

/**
 * Top-right pill buttons — same structure as the original GitHub star
 * button: label segment, hairline divider, mono count segment. Blog first,
 * CVEs beside it. Server components: the counts are baked in at build time.
 */

const pillClassName =
  "group inline-flex h-8 items-center overflow-hidden rounded-lg border border-neutral-100 bg-white transition-colors hover:border-neutral-100 hover:bg-neutral-50";

function BlogLink() {
  const postCount = allPosts.length;

  return (
    <Link
      href="/blog"
      aria-label={
        postCount === 1
          ? "Read the blog, 1 post published"
          : `Read the blog, ${postCount.toLocaleString()} posts published`
      }
      className={pillClassName}
    >
      <span className="flex items-center gap-1.5 px-2.5 font-sans text-xs font-medium text-neutral-700">
        <PenLine
          size={14}
          strokeWidth={2}
          className="text-neutral-800"
          aria-hidden
        />
        Blog
      </span>

      <span aria-hidden className="h-4 w-px bg-neutral-200" />

      <span className="flex min-w-11 items-center justify-center gap-1 px-2.5 font-mono text-xs text-neutral-500 tabular-nums">
        {postCount.toLocaleString()}
      </span>
    </Link>
  );
}

function CvesLink() {
  return (
    <Link
      href="/cves"
      aria-label={`CVEs and security advisories credited to umar0x, ${cves.length} listed`}
      className={pillClassName}
    >
      <span className="flex items-center gap-1.5 px-2.5 font-sans text-xs font-medium text-neutral-700">
        <ShieldAlert
          size={14}
          strokeWidth={2}
          className="text-neutral-800"
          aria-hidden
        />
        CVEs
      </span>

      <span aria-hidden className="h-4 w-px bg-neutral-200" />

      <span className="flex min-w-11 items-center justify-center gap-1 px-2.5 font-mono text-xs text-neutral-500 tabular-nums">
        {cves.length.toLocaleString()}
      </span>
    </Link>
  );
}

/** Both pills: Blog first, CVEs beside it. */
export function NavLinks() {
  return (
    <div className="flex items-center gap-2">
      <BlogLink />
      <CvesLink />
    </div>
  );
}
