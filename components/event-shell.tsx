import type { ReactNode } from "react";

import type { PublicEventData } from "@/lib/happily/types";

import { CustomCursor } from "./custom-cursor";
import { Footer } from "./footer";
import { Header } from "./header";
import { styleValue, text } from "./helpers";
import type { NavLinkItem } from "./navbar";
import { Preloader } from "./preloader";
import { ScrollProgress } from "./scroll-progress";

type EventShellProps = {
  eventData: PublicEventData;
  children: ReactNode;
};

export function EventShell({ eventData, children }: EventShellProps) {
  const { event } = eventData;
  const styles = event.styles;

  const nav: NavLinkItem[] = [
    { label: "The Challenge", href: "/#challenge" },
    { label: "The Details", href: "/#details" },
    ...(event.photos_toggle ? [{ label: "Gallery", href: "/photos" }] : []),
  ];

  const buttonLinks = event.display_settings.buttonLinks;
  const showCta = eventData.form?.is_active && buttonLinks?.navCTA.display;

  return (
    <div className="ed-grain relative isolate flex min-h-screen flex-col bg-(--ed-black) text-(--event-base-text)">
      <Preloader />
      <CustomCursor />
      <ScrollProgress />
      {/* Frame: two vertical hairlines at the edges of the max-w-7xl content
          column, running full page height. Section dividers are added via
          border-b on Container (see container.tsx). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 px-4 sm:px-9"
      >
        <div className="mx-auto h-full max-w-7xl border-x border-white/[0.08]" />
      </div>
      <Header
        logo={event.logo_url}
        logoAlt={`${event.name} logo`}
        nav={nav}
        hideNavigation={event.display_settings.hideNavigation ?? false}
        ctaText={
          showCta
            ? text(buttonLinks!.navCTA.text, "Register Now")
            : undefined
        }
        ctaHref={showCta ? "/#register" : undefined}
      />
      {children}
      <Footer baseTextColor={styleValue(styles, "baseText", "#F7F7EE")} />
    </div>
  );
}
