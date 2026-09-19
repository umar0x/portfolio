export interface BlogPost {
  /** URL segment under /blog/. */
  slug: string;
  title: string;
  /** ISO date (YYYY-MM-DD) — publication date. */
  date: string;
  /** Optional ISO date of a content revision (shown as "rev"). */
  updated?: string;
  /** One- or two-sentence summary used in listings and meta descriptions. */
  summary: string;
  tags: readonly string[];
  /** Social preview image (1200x630). */
  image?: string;
  featured?: boolean;
  /**
   * Hidden from listings, feeds, the sitemap and tag pages while `true`.
   * With `blog.includeDrafts` unset the route 404s too, so a draft can be
   * committed without being reachable.
   */
  draft?: boolean;
  /**
   * Groups the post into an ordered series. Rendered as a small "name ·
   * part N" chip above the title when `blog.showSeries` is on.
   */
  series?: { name: string; order: number };
  /** Optional manual reading-time override (minutes). */
  readingTimeMinutes?: number;
  /** Full markdown body. */
  body: string;
}
