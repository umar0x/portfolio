import type { Metadata } from "next";
import Link from "next/link";

import { FooterWaterfront } from "@/app/(marketing)/_components/footer-waterfront";
import { MarketingGoBack } from "@/app/(marketing)/_components/marketing-go-back";
import { MarketingSiteNav } from "@/app/(marketing)/_components/marketing-site-nav";
import { CopyEmail } from "@/components/contact/copy-email";
import { cves, cveStats } from "@/content/cves";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "CVEs",
  description:
    "Every CVE and security advisory credited to Umar Pathan (umar0x): FFmpeg decoder memory-safety fixes, c-ares DNS resolver lifetime bugs, and the decompress symlink chain traversal.",
  path: "/cves",
  keywords: [
    "CVE",
    "CVE list",
    "Umar Pathan CVE",
    "umar0x CVE",
    "FFmpeg CVE",
    "c-ares CVE",
    "decompress CVE",
    "security research",
    "vulnerability research",
    "memory safety",
  ],
});

const rowLinkClassName = "font-mono text-sm text-neutral-900 underline decoration-neutral-300 decoration-1 underline-offset-4 transition-colors hover:decoration-neutral-500";

export default function CvesPage() {
  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden selection:bg-neutral-800 selection:text-white">
      <header className="w-full px-6 pt-4 md:px-4">
        <div className="mx-auto w-full max-w-xl">
          <MarketingSiteNav />
        </div>
      </header>

      <div className="flex w-full min-w-0 flex-1 flex-col items-center px-6 md:px-4">
        <div aria-hidden className="w-full flex-[2]" />

        <main id="main" className="my-auto w-full max-w-xl">
          <MarketingGoBack>
            <h1 className="font-serif text-3xl text-neutral-900">CVEs</h1>
            <p className="mt-2 text-sm text-pretty text-neutral-500">
              Vulnerabilities I reported, and in most cases patched
            </p>
            <p className="mt-4 font-mono text-xs text-neutral-400 tabular-nums">
              {cves.length} advisories · {cveStats.pending} awaiting cve ids
            </p>
          </MarketingGoBack>

          <div className="mt-8 divide-y divide-neutral-100 border-t border-neutral-100">
            {cves.map((cve) => (
              <article key={cve.id} className="py-5">
                <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <a
                    href={cve.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={rowLinkClassName}
                  >
                    {cve.id}
                  </a>
                  {cve.ghsa ? (
                    <span className="font-mono text-[10px] text-neutral-400 tabular-nums">
                      {cve.ghsa}
                    </span>
                  ) : null}
                  <span className="rounded border border-neutral-200 px-1.5 py-px font-mono text-[10px] text-neutral-500 tabular-nums">
                    {cve.severity}
                  </span>
                  {cve.pendingCve ? (
                    <span className="rounded border border-neutral-200 px-1.5 py-px font-mono text-[10px] text-neutral-500 tabular-nums">
                      cve pending
                    </span>
                  ) : null}
                </p>
                <h2 className="mt-1.5 text-base font-medium tracking-tight text-balance text-neutral-900">
                  {cve.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-pretty text-neutral-500">
                  {cve.summary}
                </p>
                <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-neutral-400 tabular-nums">
                  <span>fixed in {cve.fixedIn}</span>
                  {cve.fix ? (
                    <>
                      <span aria-hidden className="text-neutral-300">
                        ·
                      </span>
                      <a
                        href={cve.fix}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-500"
                      >
                        fix commit
                      </a>
                    </>
                  ) : null}
                </p>
                <p className="mt-2.5 flex flex-wrap gap-1.5">
                  {cve.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-neutral-200 px-1.5 py-px font-mono text-[10px] text-neutral-500 tabular-nums"
                    >
                      {tag}
                    </span>
                  ))}
                </p>
              </article>
            ))}
          </div>

          {/* Signature exit row: same sign-off every page gives before the
              waterfront. */}
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/blog"
              className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500"
            >
              Blog
            </Link>
            <a
              href="https://github.com/umar0x"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500"
            >
              GitHub
            </a>
            <CopyEmail className="text-sm font-medium underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500">
              Email
            </CopyEmail>
          </div>
        </main>

        <div aria-hidden className="w-full flex-[1]" />
      </div>

      <FooterWaterfront />
    </div>
  );
}
