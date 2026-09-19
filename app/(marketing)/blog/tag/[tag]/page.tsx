import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FooterWaterfront } from "@/app/(marketing)/_components/footer-waterfront";
import { MarketingGoBack } from "@/app/(marketing)/_components/marketing-go-back";
import { MarketingSiteNav } from "@/app/(marketing)/_components/marketing-site-nav";
import { CopyEmail } from "@/components/contact/copy-email";
import { allTags, getPostsByTag } from "@/content/blog";
import { blog } from "@/content/blog/config";
import { createPageMetadata, getBreadcrumbJsonLd, JsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

/** Only known tags are prerendered; everything else is a static 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return allTags.map(({ tag }) => ({ tag: encodeURIComponent(tag) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag: raw } = await params;
  const tag = decodeURIComponent(raw);
  const matching = getPostsByTag(tag);
  if (matching.length === 0) {
    return createPageMetadata({
      title: "Tag not found",
      description: "This tag does not exist.",
      path: `/blog/tag/${raw}`,
      noIndex: true,
    });
  }

  return createPageMetadata({
    title: `${tag.charAt(0).toUpperCase() + tag.slice(1)} Posts`,
    description: `${matching.length} post${
      matching.length === 1 ? "" : "s"
    } on ${tag}: vulnerability research, reverse engineering, and security writeups by ${siteConfig.author.alternateName}.`,
    path: `/blog/tag/${encodeURIComponent(tag)}`,
    keywords: [tag, ...siteConfig.keywords].slice(0, 12),
  });
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag: raw } = await params;
  const tag = decodeURIComponent(raw);
  const matching = getPostsByTag(tag);
  if (matching.length === 0) notFound();

  const activeTagStyle =
    "rounded border border-neutral-300 bg-neutral-50 px-1.5 py-px font-mono text-[10px] text-neutral-900 tabular-nums";
  const tagCloudStyle =
    "rounded border border-neutral-200 px-1.5 py-px font-mono text-[10px] text-neutral-500 transition-colors hover:border-neutral-400 hover:bg-neutral-50 hover:text-neutral-900 tabular-nums";

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden selection:bg-neutral-800 selection:text-white">
      {/* Nav outside the flex-1 wrapper — short pages center their copy. */}
      <header className="w-full px-6 pt-4 md:px-4">
        <div className="mx-auto w-full max-w-xl">
          <MarketingSiteNav />
        </div>
      </header>

      <div className="flex w-full min-w-0 flex-1 flex-col items-center px-6 md:px-4">
        <main id="main" className="my-auto w-full max-w-xl">
          <MarketingGoBack>
            <h1 className="font-serif text-3xl text-balance text-neutral-900">
              <span className="font-mono text-2xl text-neutral-400">#</span>
              {tag}
            </h1>
            <p className="mt-2 font-mono text-xs text-neutral-400 tabular-nums">
              {matching.length} {matching.length === 1 ? "post" : "posts"}{" "}
              tagged
            </p>
          </MarketingGoBack>

          <div className="mt-8 divide-y divide-neutral-100">
            {matching.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group block py-5 first:pt-0 last:pb-0"
              >
                <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-neutral-400 tabular-nums">
                  <time dateTime={post.date}>{post.displayDate}</time>
                  {blog.showReadingTime ? (
                    <>
                      <span aria-hidden>·</span>
                      <span>{post.readingTime} min read</span>
                    </>
                  ) : null}
                </p>

                <h2 className="mt-2 text-base font-medium tracking-tight text-balance text-neutral-900 underline decoration-transparent decoration-1 underline-offset-4 transition-colors group-hover:decoration-neutral-300">
                  {post.title}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-pretty text-neutral-500">
                  {post.summary}
                </p>
              </Link>
            ))}
          </div>

          {allTags.length > 1 ? (
            <section className="mt-10">
              <h2 className="font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase">
                all tags
              </h2>
              <p className="mt-3 flex flex-wrap gap-1.5">
                {allTags.map(({ tag: t, count }) => (
                  <Link
                    key={t}
                    href={`/blog/tag/${encodeURIComponent(t)}`}
                    aria-label={`Posts tagged ${t} (${count})`}
                    className={t === tag ? activeTagStyle : tagCloudStyle}
                  >
                    {t} <span className="text-neutral-300">{count}</span>
                  </Link>
                ))}
              </p>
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
          </div>
        </main>
      </div>

      <FooterWaterfront />

      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: `#${tag}`, path: `/blog/tag/${encodeURIComponent(tag)}` },
        ])}
      />
    </div>
  );
}
