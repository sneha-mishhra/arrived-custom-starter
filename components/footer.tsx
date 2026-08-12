import Image from "next/image";
import { SocialIcon } from "react-social-icons";

type FooterProps = {
  baseTextColor: string;
};

const SOCIALS = [
  { url: "https://www.linkedin.com/company/ideo/people/", label: "LinkedIn" },
  { url: "https://www.instagram.com/ideo/?hl=en", label: "Instagram" },
  { url: "https://x.com/ideo", label: "X" },
  { url: "https://www.youtube.com/user/ideo", label: "YouTube" },
];

export function Footer({ baseTextColor: _baseTextColor }: FooterProps) {
  return (
    <footer className="relative z-10 mt-auto bg-black text-white">
      {/* Social row */}
      <div className="flex items-center justify-center gap-3 border-b border-white/[0.08] px-9 py-8">
        {SOCIALS.map((s) => (
          // SocialIcon renders its own <a>, so the styled wrapper must not
          // be a link itself (nested anchors break hydration).
          <span
            key={s.url}
            className="grid h-11 w-11 place-items-center rounded-md border border-white/[0.08] transition-colors hover:border-white/30"
          >
            <SocialIcon
              url={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              style={{ width: 22, height: 22 }}
              bgColor="transparent"
              fgColor="#ffffff"
            />
          </span>
        ))}
      </div>

      {/* Bottom row: powered-by Arrived (Happily attribution) */}
      <div className="border-t border-white/[0.08]">
        <div className="mx-auto flex max-w-7xl items-center justify-center px-9 py-6">
          <a
            href="https://app.happily.events/signup?utm_source=event-page&utm_medium=footer&utm_campaign=signup"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Powered by Happily Arrived"
            className="opacity-90 transition-opacity hover:opacity-100"
          >
            <Image
              src="/powered-by-happily-arrived-alt.svg"
              width={292}
              height={55}
              className="h-16 w-auto object-contain"
              alt="Powered by Happily Arrived"
              draggable={false}
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
