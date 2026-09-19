import type { ReactNode } from "react";

import { FooterWaterfront } from "@/app/(marketing)/_components/footer-waterfront";

type StatusPageShellProps = Readonly<{
  mark: string;
  title: string;
  description: string;
  actions: ReactNode;
}>;

/** Minimal status page — short copy in the middle, the waterfront below. */
export function StatusPageShell({
  mark,
  title,
  description,
  actions,
}: StatusPageShellProps) {
  return (
    <div className="flex min-h-dvh w-full min-w-0 flex-col overflow-x-hidden bg-white selection:bg-neutral-800 selection:text-white">
      <div className="flex w-full flex-1 flex-col items-center px-6 py-16 md:px-4">
        {/* my-auto = safe vertical centering (no top clip when content grows) */}
        <main id="main" className="my-auto w-full max-w-xl">
          <p className="font-mono text-[10px] tracking-[0.12em] text-neutral-400 uppercase">
            {mark}
          </p>
          <h1 className="mt-3 font-serif text-3xl tracking-tight text-balance text-pretty text-neutral-900">
            {title}
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed tracking-tight text-pretty text-neutral-500">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3">{actions}</div>
        </main>
      </div>

      {/*
        No `priority` here on purpose: Next embeds the not-found route's RSC
        payload in every page, and React hoists an eager <link rel=preload>
        for priority images from it — that would eagerly pull the 378KB art
        on every route and defeat its lazy loading. The art sits within one
        viewport of the fold on these short pages, so lazy loads it promptly.
        No mt-auto either: the junction margin in globals.css owns the
        footer's offset on every page.
      */}
      <FooterWaterfront />
    </div>
  );
}

export const statusLinkClassName =
  "text-sm font-medium tracking-tight text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-500";

export const statusMutedLinkClassName =
  "text-sm tracking-tight text-neutral-500 underline decoration-neutral-200 underline-offset-4 transition-colors hover:text-neutral-700 hover:decoration-neutral-400";
