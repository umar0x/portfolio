/**
 * Blog index.
 *
 * Posts live in `./posts/*.ts` — import them below and they appear in the
 * index and sitemap. Reading time and word counts are derived at build time;
 * nothing is fetched at runtime. Listing behaviour (featured-first, drafts,
 * words-per-minute, date locale) comes from `./config`.
 */

import { blog } from "./config";
import type { BlogPost } from "./types";
import ffmpegPostModule from "./posts/i-fixed-a-bug-that-lived-in-ffmpeg-for-8-years";
import vvcEntryPointsPostModule from "./posts/two-counts-one-array";
import cAresPostModule from "./posts/the-decoder-that-reads-your-dns";
import decompressPostModule from "./posts/the-124-byte-archive-that-reads-itself";
import decoderMemoryPostModule from "./posts/what-the-decoder-remembered";

const ffmpegPost: BlogPost = ffmpegPostModule;
const vvcEntryPointsPost: BlogPost = vvcEntryPointsPostModule;
const cAresPost: BlogPost = cAresPostModule;
const decompressPost: BlogPost = decompressPostModule;
const decoderMemoryPost: BlogPost = decoderMemoryPostModule;

const BASE_PATH = blog.basePath;

/** A post plus everything derived from it at build time. */
export interface ResolvedPost extends BlogPost {
  readingTime: number;
  wordCount: number;
  /** Localised, human-readable publication date. */
  displayDate: string;
  /** Localised revision date, when the post was updated. */
  displayUpdated?: string;
  url: string;
}

function wordCount(markdown: string): number {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`[\]()-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }).format(d);
}

function resolve(post: BlogPost): ResolvedPost {
  const words = wordCount(post.body);
  return {
    ...post,
    wordCount: words,
    readingTime:
      post.readingTimeMinutes ??
      Math.max(1, Math.round(words / Math.max(1, blog.wordsPerMinute))),
    displayDate: formatDate(post.date),
    displayUpdated: post.updated ? formatDate(post.updated) : undefined,
    url: `${BASE_PATH}/${post.slug}`,
  };
}

/** Every imported post resolved and sorted newest first (drafts included). */
const resolvedAll = [
  ffmpegPost,
  vvcEntryPointsPost,
  cAresPost,
  decompressPost,
  decoderMemoryPost,
]
  .map(resolve)
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

/** Posts eligible for listings, feeds and the sitemap (drafts filtered out). */
export const allPosts: ResolvedPost[] = blog.includeDrafts
  ? resolvedAll
  : resolvedAll.filter((post) => !post.draft);

/**
 * Index order: featured posts pinned first (when `blog.featuredFirst`),
 * then the rest newest first. Feeds and sitemap stay chronological.
 */
export const listedPosts: ResolvedPost[] = blog.featuredFirst
  ? [
      ...allPosts.filter((post) => post.featured),
      ...allPosts.filter((post) => !post.featured),
    ]
  : allPosts;

/**
 * Lookup by slug across every imported post — including drafts, so the
 * route can decide policy (404 vs render) itself.
 */
const bySlug = new Map(resolvedAll.map((post) => [post.slug, post]));

export function getPostBySlug(slug: string): ResolvedPost | undefined {
  return bySlug.get(slug);
}

/**
 * Resolve a post for routing: `undefined` for unknown slugs and for drafts
 * while `blog.includeDrafts` is off (mirrors the TanStack build's loader).
 */
export function getRoutablePost(slug: string): ResolvedPost | undefined {
  const post = bySlug.get(slug);
  if (!post || (post.draft && !blog.includeDrafts)) return undefined;
  return post;
}

/** Chronological neighbours of a post (older / newer), as on a reading rail. */
export function getPostSiblings(slug: string): {
  newer: ResolvedPost | undefined;
  older: ResolvedPost | undefined;
} {
  const index = allPosts.findIndex((post) => post.slug === slug);
  if (index === -1) return { newer: undefined, older: undefined };
  return {
    newer: allPosts[index - 1],
    older: allPosts[index + 1],
  };
}

/** Up to `blog.relatedPostsCount` other posts sharing the most tags. */
export function getRelatedPosts(slug: string): ResolvedPost[] {
  const post = getPostBySlug(slug);
  if (!post) return [];
  return allPosts
    .filter((other) => other.slug !== slug)
    .map((other) => ({
      other,
      shared: other.tags.filter((tag) => post.tags.includes(tag)).length,
    }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, Math.max(0, blog.relatedPostsCount))
    .map(({ other }) => other);
}

/** Every tag in use, alphabetised, with post counts. */
export const allTags: { tag: string; count: number }[] = Array.from(
  new Set(allPosts.flatMap((post) => post.tags)),
)
  .sort((a, b) => a.localeCompare(b))
  .map((tag) => ({
    tag,
    count: allPosts.filter((post) => post.tags.includes(tag)).length,
  }));

/** Posts carrying a given tag, newest first. */
export function getPostsByTag(tag: string): ResolvedPost[] {
  return allPosts.filter((post) => post.tags.includes(tag));
}

export const blogStats = {
  postCount: allPosts.length,
  wordsPerMinute: blog.wordsPerMinute,
  basePath: BASE_PATH,
};
