/**
 * ============================================================================
 * BLOG SETTINGS
 * ============================================================================
 *
 * Borrowed from the TanStack build: a single typed object that decides how
 * the blog behaves, so pages and components only lay things out — they never
 * hard-code policy. Flip a boolean here and every surface (index, post page,
 * tag pages, feeds) follows on the next build.
 *
 * Posts themselves live in `./posts/*.ts`; adding a file there is all that is
 * needed for it to appear in the index, sitemap and RSS feed.
 */

import type { BlogSettings } from "./settings-types";

export const blog: BlogSettings = {
  /* Route + copy ---------------------------------------------------------- */
  basePath: "/blog",

  /* Listing behaviour ----------------------------------------------------- */
  /** Featured posts are pinned above the rest on the index. */
  featuredFirst: true,
  /** Show estimated reading time on listing rows and post pages. */
  showReadingTime: true,
  /** Show the word count in the post header meta row. */
  showWordCount: false,
  /** Words-per-minute used to derive reading time from the body. */
  wordsPerMinute: 210,
  /** Show tag chips on listing rows and post pages. */
  showTags: true,
  /** Show the "all tags" section at the end of the index. */
  showAllTags: true,
  /** Show the rss feed link in the index stats line. */
  showRssLink: true,
  /** Drafts: include in listings/feeds while writing locally. */
  includeDrafts: false,

  /* Post page behaviour --------------------------------------------------- */
  /** Render the "name · part N" chip for posts that declare a series. */
  showSeries: true,
  /** Show the "rev <date>" notice when a post declares an `updated` date. */
  showUpdatedNotice: true,
  /** Minimum number of headings before a table of contents appears. */
  tocMinHeadings: 3,
  /** Previous/next post navigation at the end of a post. */
  showPostNavigation: true,
  /** Related posts (matched by shared tags) at the end of a post. */
  showRelatedPosts: true,
  relatedPostsCount: 2,
  /** Share links (X, Bluesky, copy link) at the end of a post. */
  showShareLinks: true,
  /** Author card at the end of a post. */
  showAuthorCard: true,
  /** Reading progress bar on post pages. */
  showReadingProgress: true,
  /** Copy-to-clipboard buttons on code blocks. */
  showCopyCode: true,

  /* Author (author card + structured data) --------------------------------- */
  author: {
    name: "Umar Pathan",
    role: "security researcher",
    url: "/",
  },
};

export default blog;
