import type { Metadata } from "next";
import Link from "next/link";

import { FooterWaterfront } from "@/app/(marketing)/_components/footer-waterfront";
import { MarketingGoBack } from "@/app/(marketing)/_components/marketing-go-back";
import { MarketingSiteNav } from "@/app/(marketing)/_components/marketing-site-nav";
import { CopyEmail } from "@/components/contact/copy-email";
import { home } from "@/content/home";
import type { HomeSegment } from "@/content/home/types";
import { PRIESTACY_ENABLED } from "@/lib/display-font";
import { createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: siteConfig.title,
  description: siteConfig.description,
  path: "/",
  keywords: [...siteConfig.keywords],
  absoluteTitle: true,
});

const bodyLinkClassName =
  "font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2";

const bottomLinkClassName =
  "text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500";

/**
 * Renders one inline segment. Plain strings pass through; objects become
 * links (internal ones via next/link) or the click-to-copy email button.
 */
function Segment({ segment }: { segment: HomeSegment }) {
  if (typeof segment === "string") return <>{segment}</>;

  if (segment.email) {
    return <CopyEmail className={bodyLinkClassName}>{segment.text}</CopyEmail>;
  }

  if (!segment.href) return <>{segment.text}</>;

  if (segment.href.startsWith("/")) {
    return (
      <Link href={segment.href} className={bodyLinkClassName}>
        {segment.text}
      </Link>
    );
  }

  return (
    <a
      href={segment.href}
      target="_blank"
      rel="noopener noreferrer"
      className={bodyLinkClassName}
    >
      {segment.text}
    </a>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden selection:bg-neutral-800 selection:text-white">
      {/* Nav lives outside the flex-1 wrapper: on short viewports the copy
          centers between nav and artwork instead of dragging the nav down. */}
      <header className="w-full px-6 pt-4 md:px-4">
        <div className="mx-auto w-full max-w-xl">
          <MarketingSiteNav />
        </div>
      </header>

      <div className="flex w-full min-w-0 flex-1 flex-col items-center px-6 md:px-4">
        <main id="main" className="my-auto w-full max-w-xl">
          <MarketingGoBack>
            {/*
              The name is the one element allowed to wear the optional
              display font (NEXT_PUBLIC_DISPLAY_FONT=priestacy). Every other
              title on the site keeps the default serif.
            */}
            <h1
              className={`${
                PRIESTACY_ENABLED ? "font-display-name" : "font-serif"
              } text-3xl text-balance text-pretty text-neutral-900`}
            >
              {home.name}
            </h1>
            <p className="mt-2 text-sm text-neutral-500 md:text-base">{home.role}</p>
          </MarketingGoBack>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-700 md:text-base">
            {home.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-semibold text-neutral-900">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, index) => (
                  <p
                    key={`${section.heading}-${index}`}
                    className="mt-2 text-pretty"
                  >
                    {paragraph.map((segment, index) => (
                      <Segment key={index} segment={segment} />
                    ))}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {/* No bottom padding: the footer junction owns the closing air. */}
          <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2.5 md:gap-4">
            {home.links.map((link) =>
              link.email ? (
                <CopyEmail
                  key={link.label}
                  className="text-sm font-medium underline underline-offset-4 hover:decoration-neutral-500"
                >
                  {link.label}
                </CopyEmail>
              ) : link.href?.startsWith("/") ? (
                <Link
                  key={link.label}
                  href={link.href}
                  className={bottomLinkClassName}
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={bottomLinkClassName}
                >
                  {link.label}
                </a>
              ),
            )}
          </div>
        </main>
      </div>

      <FooterWaterfront />
    </div>
  );
}
