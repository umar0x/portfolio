import type { Metadata } from "next";
import Link from "next/link";

import { FooterWaterfront } from "@/app/(marketing)/_components/footer-waterfront";
import { MarketingGoBack } from "@/app/(marketing)/_components/marketing-go-back";
import { MarketingSiteNav } from "@/app/(marketing)/_components/marketing-site-nav";
import { TagChip, StaticTagChip } from "@/components/blog/tag-chip";
import { CopyEmail } from "@/components/contact/copy-email";
import { blog } from "@/content/blog/config";
import {
  allPosts,
  allTags,
  listedPosts,
  type ResolvedPost,
} from "@/content/blog";
import { createPageMetadata, getBlogJsonLd, JsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: "Blog",
  description:
    "Technical writeups on vulnerability research, reverse engineering, and parser archaeology. CVEs, security deep dives, and code analysis by umar0x.",
  path: "/blog",
  image: "/og/blog.png",
});

/* -------------------------------------------------------------------------- */
/* Listing pieces (server-rendered — the index is plain HTML, crawlable and    */
/* readable without JS; tags link to their tag pages).                         */
/* -------------------------------------------------------------------------- */

function MetaRow({ post }: { post: ResolvedPost }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-neutral-400 tabular-nums">
      <time dateTime={post.date}>{post.displayDate}</time>
      {blog.showReadingTime ? (
        <>
          <span aria-hidden>·</span>
          <span>{post.readingTime} min read</span>
        </>
      ) : null}
      {post.featured ? (
        <>
          <span aria-hidden>·</span>
          <span className="text-neutral-500">featured</span>
        </>
      ) : null}
    </p>
  );
}

function TagList({ post, linked }: { post: ResolvedPost; linked: boolean }) {
  if (!blog.showTags || !post.tags.length) return null;
  return (
    <p className="mt-2.5 flex flex-wrap gap-1.5">
      {post.tags.map((tag) =>
        linked ? (
          <TagChip key={tag} tag={tag} />
        ) : (
          <StaticTagChip key={tag} tag={tag} />
        ),
      )}
    </p>
  );
}

/** Latest post — the lead treatment (serif title, no extra CTA label). */
function LeadPost({ post }: { post: ResolvedPost }) {
  return (
    <article className="mt-10">
      <Link href={post.url} className="group block">
        <MetaRow post={post} />
        <h2 className="mt-4 font-serif text-3xl leading-tight text-balance text-pretty text-neutral-900 underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors group-hover:decoration-neutral-300">
          {post.title}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-neutral-600">
          {post.summary}
        </p>
      </Link>
      <p className="mt-5 flex flex-wrap items-center gap-1.5">
        {blog.showTags
          ? post.tags.map((tag) => <TagChip key={tag} tag={tag} />)
          : null}
      </p>
    </article>
  );
}

/** Every other post — a uniform, comparable row. */
function PostRow({ post }: { post: ResolvedPost }) {
  return (
    <Link href={post.url} className="group block py-5">
      <MetaRow post={post} />
      <h3 className="mt-2 text-base font-medium tracking-tight text-balance text-neutral-900 underline decoration-transparent decoration-1 underline-offset-4 transition-colors group-hover:decoration-neutral-300">
        {post.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-pretty text-neutral-500">
        {post.summary}
      </p>
      <TagList post={post} linked={false} />
    </Link>
  );
}

export default function BlogIndexPage() {
  const [lead, ...rest] = listedPosts;

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden selection:bg-neutral-800 selection:text-white">
      {/* Nav outside the flex-1 wrapper — short pages center their copy. */}
      <header className="w-full px-6 pt-4 md:px-4">
        <div className="mx-auto w-full max-w-xl">
          <MarketingSiteNav />
        </div>
      </header>

      {/*
        2:1 spacer weighting: on short viewports the leftover height is
        split twice-as-much above the copy as below it, so the lead post
        hangs closer to the waterfront junction instead of floating
        mid-screen. On long pages both spacers collapse to zero.
      */}
      <div className="flex w-full min-w-0 flex-1 flex-col items-center px-6 md:px-4">
        <div aria-hidden className="w-full flex-[2]" />

        <main id="main" className="w-full max-w-xl">
          <MarketingGoBack>
            <h1 className="font-serif text-3xl text-neutral-900">Blog</h1>
            <p className="mt-2 text-sm text-pretty text-neutral-500 md:text-base">
              Long-form notes from reverse engineering sessions
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-neutral-400 tabular-nums">
              <span>
                {allPosts.length} {allPosts.length === 1 ? "post" : "posts"}
              </span>
              {blog.showRssLink ? (
                <>
                  <span aria-hidden className="text-neutral-300">
                    ·
                  </span>
                  <a
                    href="/rss.xml"
                    className="underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-500"
                  >
                    rss feed
                  </a>
                </>
              ) : null}
            </p>
          </MarketingGoBack>

          {lead ? (
            <>
              <LeadPost post={lead} />

              {rest.length ? (
                <div className="mt-4 divide-y divide-neutral-100 border-t border-neutral-100">
                  {rest.map((post) => (
                    <PostRow key={post.slug} post={post} />
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <p className="mt-10 border-t border-neutral-100 py-10 text-center font-mono text-sm text-neutral-500">
              nothing published yet, check back.
            </p>
          )}

          {blog.showAllTags && allTags.length ? (
            <section className="mt-12 border-t border-neutral-100 pt-8">
              <h2 className="font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase">
                all tags
              </h2>
              <p className="mt-3 flex flex-wrap gap-1.5">
                {allTags.map(({ tag, count }) => (
                  <Link
                    key={tag}
                    href={`/blog/tag/${encodeURIComponent(tag)}`}
                    aria-label={`Posts tagged ${tag} (${count})`}
                    className="rounded border border-neutral-200 px-1.5 py-px font-mono text-[10px] text-neutral-500 tabular-nums transition-colors hover:border-neutral-400 hover:bg-neutral-50 hover:text-neutral-900"
                  >
                    {tag} <span className="text-neutral-300">{count}</span>
                  </Link>
                ))}
              </p>
            </section>
          ) : null}

          {/* Signature exit row — the same sign-off every page gives
              before the waterfront. */}
          <div className="mt-10 flex flex-wrap gap-4">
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
        </main>

        <div aria-hidden className="w-full flex-[1]" />
      </div>

      <FooterWaterfront />

      <JsonLd data={getBlogJsonLd()} />
    </div>
  );
}
