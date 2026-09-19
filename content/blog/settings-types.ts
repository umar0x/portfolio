/**
 * Behaviour contract for the blog, consumed by `config.ts`.
 *
 * Kept separate so post files and pages can `import type { BlogSettings }`
 * without pulling in the values (mirrors how `types.ts` sits beside the
 * posts). A typo in `config.ts` becomes a build error, not a broken page.
 */

export interface BlogSettings {
  /** Route prefix, e.g. `/blog`. No trailing slash. */
  basePath: string;

  /* Listing behaviour */
  /** Pin featured posts above the rest on the index. */
  featuredFirst: boolean;
  /** Show estimated reading time on listing rows and post pages. */
  showReadingTime: boolean;
  /** Show the word count in the post header meta row. */
  showWordCount: boolean;
  /** Words-per-minute used to estimate reading time from the body. */
  wordsPerMinute: number;
  /** Show tag chips on listing rows and post pages. */
  showTags: boolean;
  /** Show the "all tags" section at the end of the index. */
  showAllTags: boolean;
  /** Show the rss feed link in the index stats line. */
  showRssLink: boolean;
  /** Include drafts in listings and feeds (useful while writing locally). */
  includeDrafts: boolean;

  /* Post page behaviour */
  /** Render the series chip ("name · part N") for posts that declare one. */
  showSeries: boolean;
  /** Show the "rev <date>" notice when a post has an `updated` date. */
  showUpdatedNotice: boolean;
  /** Minimum number of headings before the table of contents appears. */
  tocMinHeadings: number;
  /** Previous/next navigation at the end of a post. */
  showPostNavigation: boolean;
  /** Related posts (matched by shared tags) at the end of a post. */
  showRelatedPosts: boolean;
  relatedPostsCount: number;
  /** Share links at the end of a post. */
  showShareLinks: boolean;
  /** Author card at the end of a post. */
  showAuthorCard: boolean;
  /** Reading progress bar on post pages. */
  showReadingProgress: boolean;
  /** Copy-to-clipboard buttons on code blocks. */
  showCopyCode: boolean;

  /* Author */
  author: {
    name: string;
    role: string;
    /** Where the author name links to. */
    url: string;
  };
}
