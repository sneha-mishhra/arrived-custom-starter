"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/";

type ScrambleTextProps = {
  children: string;
  className?: string;
};

/**
 * Decodes the label from random glyphs when it scrolls into view. The real
 * text is always in the DOM (only the visible characters are swapped during
 * the animation), so it stays selectable and readable to assistive tech.
 */
export function ScrambleText({ children, className }: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const final = children;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const state = { p: 0 };
      const tween = gsap.to(state, {
        p: 1,
        duration: Math.min(0.5 + final.length * 0.03, 1.4),
        ease: "power2.out",
        paused: true,
        onUpdate: () => {
          const settled = Math.floor(state.p * final.length);
          let out = final.slice(0, settled);
          for (let i = settled; i < final.length; i++) {
            out +=
              final[i] === " "
                ? " "
                : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          el.textContent = out;
        },
        onComplete: () => {
          el.textContent = final;
        },
      });

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        once: true,
        onEnter: () => tween.restart(),
      });

      return () => {
        tween.kill();
        st.kill();
        el.textContent = final;
      };
    });

    return () => mm.revert();
  }, [children]);

  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}
