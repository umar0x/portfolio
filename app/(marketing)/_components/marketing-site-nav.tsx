import Image from "next/image";
import Link from "next/link";

import { BlogLink } from "@/app/_shared/blog-link";

export function MarketingSiteNav() {
  return (
    <div className="flex w-full max-w-full items-center justify-between print:hidden">
      <Link
        href="/"
        aria-label="Home"
        className="-m-1.5 flex items-center rounded-[3px] p-1.5 transition-colors hover:bg-neutral-100"
      >
        <Image
          src="/avatar.png"
          alt=""
          width={48}
          height={48}
          sizes="20px"
          quality={100}
          priority
          draggable={false}
          className="block h-5 w-5 rounded-[3px] select-none [-webkit-user-drag:none]"
        />
      </Link>

      <BlogLink />
    </div>
  );
}
