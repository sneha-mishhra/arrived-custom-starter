import type { ReactNode } from "react";

import { Markdown } from "./markdown";
import { ScrambleText } from "./scramble-text";
import { Reveal, ScrollDrift } from "./scroll-reveal";

// Strip the zero-width characters Luma-style copy carries around.
function clean(md: string) {
  return md.replace(/&#x200B;|​/g, "").trim();
}

type EditionsHeadingProps = {
  index: string;
  lead: string;
  flourish: string; // rendered in serif italic, Ren-ai-ssance style
  dark?: boolean;
};

export function EditionsHeading({
  index,
  lead,
  flourish,
  dark,
}: EditionsHeadingProps) {
  return (
    <Reveal stagger>
      <p
        className={`ed-label flex items-center gap-2 ${dark ? "text-white/60" : "text-(--ed-ink)/60"}`}
      >
        <span
          className="text-(--ed-neon) motion-safe:animate-[ed-spin-slow_14s_linear_infinite]"
          aria-hidden="true"
        >
          ✳
        </span>
        <ScrambleText>{index}</ScrambleText>
      </p>
      <h2
        className={`ed-display mt-5 text-[15vw] sm:text-7xl lg:text-[7.5rem] ${dark ? "text-white" : "text-(--ed-ink)"}`}
      >
        {lead} {flourish}
      </h2>
    </Reveal>
  );
}

export function EditionsMarquee({ items }: { items: string[] }) {
  // One run of every item, asterisk-separated. Repeated to fill the strip.
  const cell = (
    <span className="flex items-center gap-6 pr-6 text-sm font-bold uppercase tracking-[0.14em] whitespace-nowrap">
      {items.map((item) => (
        <span key={item} className="flex items-center gap-6">
          {item}
          <span aria-hidden="true">✳</span>
        </span>
      ))}
    </span>
  );
  return (
    <ScrollDrift
      aria-hidden="true"
      className="relative z-10 overflow-hidden border-y border-black/20 bg-(--ed-neon) py-3 text-[#1A1A00]"
    >
      {/* Wrapper carries the scroll drift; the inner track carries the CSS
          loop, so the two transforms never fight over the same element. */}
      <div>
        <div className="ed-marquee-track">
          {/* two identical halves so translateX(-50%) loops seamlessly */}
          <div className="flex">
            {Array.from({ length: 3 }, (_, i) => (
              <span key={i}>{cell}</span>
            ))}
          </div>
          <div className="flex">
            {Array.from({ length: 3 }, (_, i) => (
              <span key={i}>{cell}</span>
            ))}
          </div>
        </div>
      </div>
    </ScrollDrift>
  );
}

// Cream full-width section wrapper with the hairline content frame.
export function CreamSection({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="relative z-10 w-full border-b border-(--ed-ink)/15 bg-(--ed-cream) px-4 text-(--ed-ink) sm:px-9"
    >
      <div className="mx-auto max-w-7xl border-x border-(--ed-ink)/12 px-4 py-20 sm:py-28 lg:px-12">
        {children}
      </div>
    </section>
  );
}

type ChallengeSectionProps = {
  description: string; // aboutDescription markdown: "## ***HMW...***" + prose
};

export function ChallengeSection({ description }: ChallengeSectionProps) {
  const md = clean(description);
  // Pull the "How might we…" heading out so it can go full Editions-serif;
  // everything after it renders as prose.
  const headingMatch = md.match(/^##\s*(.+)$/m);
  const question = headingMatch
    ? headingMatch[1].replace(/\*/g, "").trim()
    : null;
  const body = headingMatch ? md.slice(headingMatch.index! + headingMatch[0].length).trim() : md;

  return (
    <CreamSection id="challenge">
      <EditionsHeading index="01" lead="The" flourish="Challenge" />
      <Reveal
        stagger
        delay={0.1}
        className="mt-14 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16"
      >
        {question ? (
          <p className="text-xl font-medium leading-snug text-(--ed-ink) sm:text-2xl">
            {question}
          </p>
        ) : null}
        <div className="text-base leading-relaxed opacity-85 md:text-lg">
          <Markdown>{body}</Markdown>
        </div>
      </Reveal>
    </CreamSection>
  );
}

type DetailsSectionProps = {
  description: string; // agendaDescription markdown: "**LABEL**\nbody" blocks
};

export function DetailsSection({ description }: DetailsSectionProps) {
  // Two trailing spaces turn the CMS copy's single newlines into markdown
  // hard breaks, so "Friday… / Hosted @ …" stays on separate lines.
  const md = clean(description).replace(/\n(?!\n)/g, "  \n");
  // Split "**WHEN & WHERE**\n…" style blocks into label/body cards.
  const blocks = [...md.matchAll(/\*\*(.+?)\*\*\s*\n([\s\S]*?)(?=\n\s*\*\*|$)/g)]
    .map((m) => ({ label: m[1].trim(), body: m[2].trim() }))
    .filter((b) => b.body);

  return (
    <CreamSection id="details">
      <EditionsHeading index="02" lead="The" flourish="Details" />
      {blocks.length ? (
        <Reveal
          stagger
          delay={0.1}
          className="mt-14 grid gap-px overflow-hidden border border-(--ed-ink)/15 bg-(--ed-ink)/15 sm:grid-cols-2"
        >
          {blocks.map((block, i) => (
            <div
              key={block.label}
              className="ed-card bg-(--ed-cream) p-7 hover:bg-(--ed-ink)/[0.03] sm:p-9"
            >
              <p className="ed-label flex items-baseline justify-between text-(--ed-ink)/60">
                <ScrambleText>{block.label}</ScrambleText>
                <span className="text-(--ed-ink)/35">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </p>
              <div className="mt-4 text-lg leading-relaxed [&_a]:underline [&_a]:decoration-(--ed-ink)/40 [&_a]:underline-offset-4">
                <Markdown>{block.body}</Markdown>
              </div>
            </div>
          ))}
        </Reveal>
      ) : (
        <Reveal className="mt-14 text-lg leading-relaxed opacity-85">
          <Markdown>{md}</Markdown>
        </Reveal>
      )}
    </CreamSection>
  );
}
