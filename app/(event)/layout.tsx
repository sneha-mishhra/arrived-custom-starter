import type { CSSProperties } from "react";
import type { Metadata } from "next";
import "../globals.css";

import { EventShell } from "@/components/event-shell";
import { getPublicEvent } from "@/lib/happily/queries";

// Single typeface across the page: Fhoscar with a Verdana fallback, set as
// --app-typeface in globals.css. Fhoscar is not a Google font and no files
// ship with the repo, so it renders as Verdana until a woff2 is added and
// declared with @font-face there.

export async function generateMetadata(): Promise<Metadata> {
  const { event } = await getPublicEvent();
  const { metadata } = event;

  return {
    title: metadata.title || event.name,
    description: metadata.description || "",
    ...(metadata.allow_search_engine_indexing === false && {
      robots: "noindex, nofollow",
    }),
    openGraph: {
      ...(metadata.image_url && { images: [metadata.image_url] }),
    },
  };
}

export default async function EventLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const eventData = await getPublicEvent();

  // Editions palette: black stage for hero + registration, cream content
  // sections, olive-black ink, and the neon from the ladder wireframe as the
  // single accent (drives CTAs via --event-primary-*).
  const eventVars = {
    "--ed-black": "#050505",
    "--ed-cream": "#F7F7EE",
    "--ed-ink": "#292919",
    "--ed-neon": "#DDFF00",
    "--ed-peach": "#F2BFA4",
    "--event-primary-bg": "#DDFF00",
    "--event-primary-text": "#1A1A00",
    "--event-secondary-bg": "#050505",
    "--event-secondary-text": "#F7F7EE",
    "--event-accent-bg": "#DDFF00",
    "--event-accent-text": "#1A1A00",
    "--event-base-bg": "#050505",
    "--event-base-text": "#F7F7EE",
    "--event-border-radius": "0px",
  } as CSSProperties;

  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      {/* selection:* covers the element and its descendants, so the neon
          highlight applies to every text selection on the page. */}
      <body
        style={eventVars}
        className="min-h-full flex flex-col selection:bg-(--ed-neon) selection:text-[#1A1A00]"
      >
        <EventShell eventData={eventData}>{children}</EventShell>
      </body>
    </html>
  );
}
