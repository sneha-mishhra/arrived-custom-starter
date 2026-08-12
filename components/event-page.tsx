import type { PublicEventData } from "@/lib/happily/types";

import { AgendaList } from "./agenda-list";
import { Container } from "./container";
import { EditionsHero } from "./editions-hero";
import {
  ChallengeSection,
  DetailsSection,
  EditionsHeading,
  EditionsMarquee,
} from "./editions-sections";
import { FaqList } from "./faq-list";
import { hasText, text } from "./helpers";
import { RegistrationForm } from "./registration-form";
import { Reveal } from "./scroll-reveal";
import { SectionHeading } from "./section-heading";
import { SpeakersGrid } from "./speakers-grid";
import { SponsorsGrid } from "./sponsors-grid";

type EventPageProps = {
  eventData: PublicEventData;
  eventId: string;
  env: "staging" | "prod";
};

export function EventPage({ eventData, eventId, env }: EventPageProps) {
  const { event, form, sessions, speakers, sponsors, faqs, tracks } = eventData;
  const content = event.content;

  return (
    <main>
      <EditionsHero event={event} formActive={form?.is_active} />

      {/* Practical hooks, not the challenge question: that runs as the big
          serif line in the section immediately below. */}
      <EditionsMarquee
        items={[
          "Limited spots",
          "Hosted by IDEO London",
          "September 11–12, 2026",
        ]}
      />

      {hasText(content.aboutDescription) ? (
        <ChallengeSection description={content.aboutDescription!} />
      ) : null}

      {hasText(content.agendaDescription) ? (
        <DetailsSection description={content.agendaDescription!} />
      ) : null}

      {sessions.length ? (
        <Container id="agenda">
          <SectionHeading title="Agenda" />
          <div className="mt-8">
            <AgendaList
              sessions={sessions}
              speakers={speakers}
              tracks={tracks}
              event={event}
            />
          </div>
        </Container>
      ) : null}

      {speakers.length ? (
        <Container id="speakers">
          <SectionHeading
            title={text(content.speakersTitle, "Speakers")}
            description={content.speakersDescription}
          />
          <div className="mt-8">
            <SpeakersGrid speakers={speakers} />
          </div>
        </Container>
      ) : null}

      {form ? (
        <section
          id="register"
          className="relative z-10 w-full border-b border-white/[0.08] bg-(--ed-black) px-4 text-white sm:px-9"
        >
          <div className="mx-auto max-w-7xl border-x border-white/[0.08] px-4 py-20 sm:py-28 lg:px-12">
            <EditionsHeading index="03" lead="Register" flourish="Now" dark />
            <Reveal
              stagger
              delay={0.1}
              className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-16"
            >
              <div>
                <p className="max-w-md text-base leading-relaxed text-white/75 md:text-lg">
                  Spots are limited and teams are capped at five. Tell us who
                  you are and we&apos;ll take it from there.
                </p>
                <div className="mt-10 [&_input]:h-12 [&_input]:rounded-none [&_input]:border-white/20 [&_input]:bg-white/[0.04] [&_input]:text-white [&_input]:placeholder:text-white/30 [&_label]:text-xs [&_label]:font-bold [&_label]:uppercase [&_label]:tracking-[0.14em] [&_label]:text-white/70">
                  <RegistrationForm
                    eventId={eventId}
                    env={env}
                    form={form}
                    redirectTo="/confirmation"
                    buttonText={form.form_button_text}
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <p className="ed-label text-white/60">Location</p>
                <p className="mt-3 text-2xl font-bold">
                  IDEO London
                  <span className="ml-2 font-normal text-(--ed-neon)">
                    London, UK
                  </span>
                </p>
                <p className="mt-2 text-sm text-white/60">
                  The exact address is shared once your registration is
                  confirmed.
                </p>
                <div className="mt-8 overflow-hidden border border-white/[0.08]">
                  {/* Area-level view only: the exact address is revealed
                      after registration, mirroring the Luma listing. */}
                  <iframe
                    title="Clerkenwell, London"
                    src="https://maps.google.com/maps?q=Clerkenwell,+London&t=&z=13&ie=UTF8&iwloc=&output=embed"
                    width="100%"
                    height="440"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="block w-full border-0 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.9)_contrast(0.95)]"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {sponsors.length ? (
        <Container id="sponsors">
          <SectionHeading
            title={text(content.sponsorsTitle, "Our Sponsors")}
            description={content.sponsorsDescription}
          />
          <div className="mt-8">
            <SponsorsGrid sponsors={sponsors} />
          </div>
        </Container>
      ) : null}

      {faqs.length ? (
        <Container id="faqs">
          <SectionHeading
            title={text(content.faqsTitle, "FAQs")}
            description={content.faqsDescription}
          />
          <div className="mt-8">
            <FaqList faqs={faqs} />
          </div>
        </Container>
      ) : null}
    </main>
  );
}
