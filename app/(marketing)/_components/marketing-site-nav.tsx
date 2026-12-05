import Image from "next/image";
import Link from "next/link";

import { NavLinks } from "@/app/_shared/blog-link";

export function MarketingSiteNav() {
  return (
    <div className="flex w-full max-w-full items-center justify-between print:hidden">
      <Link
        href="/"
        aria-label="Home"
        className="-m-2 flex items-center rounded-[5px] p-2 transition-colors hover:bg-neutral-100"
      >
        <Image
          src="/avatar.png"
          alt=""
          width={64}
          height={64}
          sizes="32px"
          quality={100}
          priority
          draggable={false}
          className="block h-7 w-7 rounded-[4px] select-none [-webkit-user-drag:none]"
        />
      </Link>

      <NavLinks />
    </div>
  );
}
