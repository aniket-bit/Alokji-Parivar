"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { brandLogo } from "@/lib/brandAssets";

/** Homepage logo icon below the nav — left only, no bar. */
export function HomeBrandBar() {
  const pathname = usePathname();
  if (pathname !== "/") return null;

  return (
    <div className="relative z-40">
      <div className="site-container pt-4 sm:pt-5" data-home-brand-bar>
        <Link href="/#top" className="inline-block">
          <Image
            src={brandLogo.src}
            alt={brandLogo.alt}
            width={220}
            height={74}
            className="h-[60px] w-[180px] object-contain sm:h-[70px] sm:w-[210px]"
            priority
          />
        </Link>
      </div>
    </div>
  );
}
