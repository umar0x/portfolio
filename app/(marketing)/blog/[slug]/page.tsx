import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FooterWaterfront } from "@/app/(marketing)/_components/footer-waterfront";
import { MarketingGoBack } from "@/app/(marketing)/_components/marketing-go-back";
import { MarketingSiteNav } from "@/app/(marketing)/_components/marketing-site-nav";
import { AuthorCard } from "@/components/blog/author-card";
import { CopyCodeButtons } from "@/components/blog/copy-code-buttons";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { ShareLinks } from "@/components/blog/share-links";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { TagChip } from "@/components/blog/tag-chip";
import { CopyEmail } from "@/components/contact/copy-email";
import { blog } from "@/content/blog/config";
import {
  allPosts,
  getPostSiblings,
  getRelatedPosts,
  getRoutablePost,
} from "@/content/blog";
import { extractHeadings, renderMarkdown } from "@/lib/markdown";
import {
  createPageMetadata,
  getBlogPostJsonLd,
  getBreadcrumbJsonLd,
  JsonLd,
} from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export function generateStaticParams() {
  return allPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getRoutablePost(slug);

  if (!post) {
    return createPageMetadata({
      title: "Post not found",
      description: "This post does not exist.",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  return createPageMetadata({
    title: post.title,
    description: post.summary,
    path: post.url,
    keywords: post.tags,
    image: post.image,
    ogType: "article",
    publishedTime: `${post.date}T00:00:00.000Z`,
    modifiedTime: `${post.updated ?? post.date}T00:00:00.000Z`,
    articleTags: post.tags,
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getRoutablePost(slug);

  if (!post) notFound();

  const html = renderMarkdown(post.body);
  const headings = extractHeadings(post.body);
  const showToc = headings.length >= blog.tocMinHeadings;
  const { older, newer } = blog.showPostNavigation
    ? getPostSiblings(post.slug)
    : { older: undefined, newer: undefined };
  const related = blog.showRelatedPosts ? getRelatedPosts(post.slug) : [];

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden selection:bg-neutral-800 selection:text-white">
      {/* Nav outside the flex-1 wrapper — short pages center their copy. */}
      <header className="w-full px-6 pt-4 md:px-4">
        <div className="mx-auto w-full max-w-2xl">
          <MarketingSiteNav />
        </div>
      </header>

      <div className="flex w-full min-w-0 flex-1 flex-col items-center px-6 md:px-4">
        <main id="main" className="my-auto w-full max-w-2xl">
          <article>
            <MarketingGoBack>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-neutral-400 tabular-nums">
                <time dateTime={post.date}>{post.displayDate}</time>
                {blog.showReadingTime ? (
                  <>
                    <span aria-hidden className="text-neutral-300">
                      ·
                    </span>
                    <span>{post.readingTime} min read</span>
                  </>
                ) : null}
                {blog.showWordCount ? (
                  <>
                    <span aria-hidden className="text-neutral-300">
                      ·
                    </span>
                    <span>{post.wordCount.toLocaleString("en-US")} words</span>
                  </>
                ) : null}
                {blog.showUpdatedNotice && post.displayUpdated ? (
                  <>
                    <span aria-hidden className="text-neutral-300">
                      ·
                    </span>
                    <span>rev {post.displayUpdated}</span>
                  </>
                ) : null}
              </p>

              {blog.showSeries && post.series ? (
                <p className="mt-3 inline-flex items-center gap-2 rounded border border-neutral-200 px-2 py-1 font-mono text-[11px] text-neutral-500 tabular-nums">
                  <span aria-hidden className="text-neutral-400">
                    ⋮
                  </span>
                  <span className="text-neutral-700">{post.series.name}</span>
                  <span className="text-neutral-400">
                    part {post.series.order}
                  </span>
                </p>
              ) : null}

              <h1 className="mt-3 font-serif text-3xl text-balance text-pretty text-neutral-900">
                {post.title}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-pretty text-neutral-500">
                {post.summary}
              </p>

              {blog.showTags && post.tags.length ? (
                <p className="mt-4 flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <TagChip key={tag} tag={tag} />
                  ))}
                </p>
              ) : null}
            </MarketingGoBack>

            <div className="relative">
              {showToc ? (
                <TableOfContents variant="bar" headings={headings} />
              ) : null}

              {/*
                Markdown is rendered at build time from local content files —
                no user input ever reaches this HTML.
              */}
              <div
                id="post-body"
                className="post-body mt-8"
                dangerouslySetInnerHTML={{ __html: html }}
              />

              {showToc ? (
                <TableOfContents variant="rail" headings={headings} />
              ) : null}

              <hr className="mt-12 border-neutral-200" />

              {blog.showShareLinks ? (
                <div className="mt-6">
                  <ShareLinks
                    title={post.title}
                    url={`${siteConfig.url}${post.url}`}
                    tags={post.tags}
                  />
                </div>
              ) : null}

              {blog.showAuthorCard ? <AuthorCard /> : null}

              {older || newer ? (
                <nav
                  aria-label="Post navigation"
                  className="mt-8 grid gap-3 sm:grid-cols-2"
                >
                  {older ? (
                    <Link
                      href={`/blog/${older.slug}`}
                      className="group border border-neutral-100 p-4 transition-colors hover:border-neutral-300"
                    >
                      <span className="font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase">
                        ← older
                      </span>
                      <span className="mt-1.5 block text-sm font-medium text-neutral-900 underline decoration-transparent decoration-1 underline-offset-4 transition-colors group-hover:decoration-neutral-300">
                        {older.title}
                      </span>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {newer ? (
                    <Link
                      href={`/blog/${newer.slug}`}
                      className="group border border-neutral-100 p-4 text-right transition-colors hover:border-neutral-300"
                    >
                      <span className="font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase">
                        newer →
                      </span>
                      <span className="mt-1.5 block text-sm font-medium text-neutral-900 underline decoration-transparent decoration-1 underline-offset-4 transition-colors group-hover:decoration-neutral-300">
                        {newer.title}
                      </span>
                    </Link>
                  ) : null}
                </nav>
              ) : null}

              {related.length ? (
                <section className="mt-10">
                  <h2 className="font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase">
                    related
                  </h2>
                  <ul className="mt-3 divide-y divide-neutral-100 border border-neutral-100">
                    {related.map((rel) => (
                      <li key={rel.slug}>
                        <Link
                          href={`/blog/${rel.slug}`}
                          className="group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 transition-colors hover:bg-neutral-50"
                        >
                          <span className="min-w-0 text-sm font-medium text-neutral-900 underline decoration-transparent decoration-1 underline-offset-4 transition-colors group-hover:decoration-neutral-300">
                            {rel.title}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-neutral-400 tabular-nums">
                            {rel.displayDate}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {/* Signature exit row — the same sign-off every page gives
                  before the waterfront. */}
              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/blog"
                  className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500"
                >
                  All posts
                </Link>
                <a
                  href={siteConfig.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500"
                >
                  GitHub
                </a>
                <a
                  href={siteConfig.socials.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500"
                >
                  X
                </a>
                <a
                  href={siteConfig.socials.bluesky}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500"
                >
                  Bluesky
                </a>
                <CopyEmail className="text-sm font-medium underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500">
                  Email
                </CopyEmail>
                <Link
                  href="/cves"
                  className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500"
                >
                  CVEs
                </Link>
              </div>
            </div>
          </article>
        </main>
      </div>

      <FooterWaterfront />

      {blog.showCopyCode ? <CopyCodeButtons /> : null}
      {blog.showReadingProgress ? <ReadingProgress /> : null}

      <JsonLd
        data={getBlogPostJsonLd({
          title: post.title,
          summary: post.summary,
          date: post.date,
          updated: post.updated,
          url: `${siteConfig.url}${post.url}`,
          image: post.image,
          wordCount: post.wordCount,
          readingTimeMinutes: post.readingTime,
          keywords: post.tags,
        })}
      />
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: post.url },
        ])}
      />
    </div>
  );
}
