"use client";

import Image from "next/image";
import Link from "next/link";

import { MobileMenu } from "./mobile-menu";
import type { NavLinkItem } from "./navbar";
import { Navbar } from "./navbar";

type HeaderProps = {
  logo?: string | null;
  logoAlt?: string;
  nav: NavLinkItem[];
  ctaText?: string;
  ctaHref?: string;
  hideNavigation?: boolean;
};

export function Header({
  logo,
  logoAlt = "Logo",
  nav,
  ctaText,
  ctaHref,
  hideNavigation = false,
}: HeaderProps) {
  if (hideNavigation) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-(--ed-black)/80 text-white backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-9">
        <div className="relative z-60 flex items-center">
          <Link href="/" className="flex items-center gap-2.5">
            {logo ? (
              <Image
                src={logo}
                alt={logoAlt}
                width={180}
                height={40}
                className="relative z-60 h-8 w-auto object-contain object-left"
                draggable={false}
              />
            ) : (
              <>
                <span
                  aria-hidden="true"
                  className="inline-block text-lg leading-none text-(--ed-neon) motion-safe:animate-[ed-spin-slow_14s_linear_infinite]"
                >
                  ✳
                </span>
                <span className="text-sm font-bold uppercase tracking-[0.14em]">
                  Build to Think
                </span>
              </>
            )}
          </Link>
        </div>

        <Navbar nav={nav} ctaText={ctaText} ctaHref={ctaHref} />
        <div className="md:hidden">
          <MobileMenu nav={nav} ctaText={ctaText} ctaHref={ctaHref} />
        </div>
      </div>
    </header>
  );
}
