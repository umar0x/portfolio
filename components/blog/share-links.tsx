"use client";

/**
 * ShareLinks — quiet terminal-style share chips for the end of a post:
 * X intent, copy-link (with execCommand fallback), and the RSS feed.
 *
 * The shared URL is the canonical production URL (site config), resolved at
 * build time — deterministic across SSR/CSR and correct even when the site
 * is read from a mirror or preview deployment.
 */

import { useEffect, useState } from "react";

import { capturePostHogEvent } from "@/lib/analytics/client";
import { siteConfig } from "@/lib/site";

const chipClassName =
  "inline-flex items-center gap-1 rounded border border-neutral-200 px-1.5 py-px font-mono text-[10px] text-neutral-500 transition-colors hover:border-neutral-400 hover:text-neutral-900";

interface ShareLinksProps {
  title: string;
  /** Absolute URL to share. */
  url: string;
  tags?: readonly string[];
}

export function ShareLinks({ title, url, tags = [] }: ShareLinksProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  // x.com/intent/post is the current endpoint.
  const shareUrl = `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}${
    tags.length ? `&hashtags=${encodeURIComponent(tags.join(","))}` : ""
  }`;

  const copyLink = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch {
      // Fallback for browsers/contexts without the async clipboard API.
      try {
        const field = document.createElement("textarea");
        field.value = url;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.left = "-9999px";
        document.body.appendChild(field);
        field.select();
        ok = document.execCommand("copy");
        document.body.removeChild(field);
      } catch {
        ok = false;
      }
    }
    if (ok) capturePostHogEvent("blog_link_copied");
    setCopied(ok);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <span className="font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase">
        share
      </span>
      <a
        href={shareUrl}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="Share on X (formerly Twitter)"
        onClick={() => capturePostHogEvent("blog_post_shared")}
        className={chipClassName}
      >
        x
      </a>
      <button
        type="button"
        onClick={copyLink}
        aria-live="polite"
        className={chipClassName}
      >
        {copied ? "copied" : "copy link"}
      </button>
      <a
        href="/rss.xml"
        className={chipClassName}
        aria-label={`${siteConfig.displayName} RSS feed`}
      >
        rss
      </a>
    </div>
  );
}
