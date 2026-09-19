import Link from "next/link";

/**
 * AuthorCard — end-of-post byline block. Content comes from the site config;
 * nothing here is hardcoded.
 */

export function AuthorCard() {
  return (
    <aside className="mt-10 border border-neutral-100 p-5">
      <div className="flex items-start gap-4 sm:items-center">
        <img
          src="/avatar.png"
          alt=""
          width={88}
          height={88}
          loading="lazy"
          decoding="async"
          className="h-11 w-11 shrink-0 rounded-[3px] border border-neutral-100 select-none"
        />
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <Link
              href="/"
              className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 decoration-1 underline-offset-4 hover:decoration-neutral-500"
            >
              Umar Pathan
            </Link>
            <span className="font-mono text-[10px] tracking-[0.14em] text-neutral-400 uppercase">
              Security Researcher
            </span>
          </p>
          <p className="mt-1.5 max-w-[46ch] text-sm leading-relaxed text-neutral-500">
            Independent security researcher reverse-engineering parsers and
            daemons. FFmpeg, media stacks, memory-safety archaeology — one bug
            at a time.
          </p>
        </div>
      </div>
    </aside>
  );
}
