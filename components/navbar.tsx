"use client";

import { useEffect, useState } from "react";

import { Magnetic } from "./magnetic";
import { ScrollLink } from "./scroll-link";

export type NavLinkItem = {
  label: string;
  href: string;
};

type NavbarProps = {
  nav: NavLinkItem[];
  ctaText?: string;
  ctaHref?: string;
};

// Extract the "#foo" portion from an href like "/#about" or "#about".
function hashOf(href: string): string {
  const idx = href.indexOf("#");
  return idx === -1 ? "" : href.slice(idx);
}

export function Navbar({ nav, ctaText, ctaHref }: NavbarProps) {
  const [activeHash, setActiveHash] = useState<string>("");

  useEffect(() => {
    const sync = () => setActiveHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <nav className="hidden items-center gap-6 text-xs uppercase tracking-[0.12em] text-white md:flex">
      {nav.map((link) => {
        const linkHash = hashOf(link.href);
        const isActive = linkHash === activeHash && activeHash !== "";
        return (
          <ScrollLink
            key={link.href}
            href={link.href}
            onClick={() => setActiveHash(linkHash)}
            className="group flex items-center gap-2 transition-opacity hover:opacity-70"
          >
            {link.label}
            <span
              aria-hidden="true"
              className={`inline-block h-1.5 w-1.5 transition-colors ${
                isActive ? "bg-(--ed-neon)" : "bg-white/40"
              }`}
            />
          </ScrollLink>
        );
      })}

      {ctaHref && ctaText ? (
        <Magnetic className="ml-2 inline-block" pull={0.25}>
          <ScrollLink href={ctaHref} className="ed-cta ed-cta-sm">
            {ctaText}
          </ScrollLink>
        </Magnetic>
      ) : null}
    </nav>
  );
}
