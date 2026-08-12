"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

import { markIntroDone } from "@/lib/intro";

/**
 * Intro curtain: a mono counter races 0→100 while the ladder mark wipes in,
 * then the panel lifts away and hands off to the hero (see lib/intro).
 *
 * Runs on every page load, reloads included. Skipped only under reduced
 * motion, where the hero is handed control immediately instead.
 */
export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Plays on every load, including reloads. Only reduced motion skips it.
    const skip = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Gates the CSS animations that should wait for the curtain (.ed-wipe-gated)
    const finish = () => {
      document.documentElement.setAttribute("data-intro-done", "true");
      markIntroDone();
    };

    if (skip) {
      root.remove();
      finish();
      return;
    }

    document.body.style.overflow = "hidden";

    const counter = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        document.body.style.overflow = "";
        finish();
        root.remove();
      },
    });

    tl.to(counter, {
      value: 100,
      duration: 1.6,
      ease: "power2.inOut",
      onUpdate: () => {
        const v = Math.round(counter.value);
        if (countRef.current) {
          countRef.current.textContent = String(v).padStart(3, "0");
        }
        if (barRef.current) barRef.current.style.transform = `scaleX(${v / 100})`;
      },
    })
      .to(
        root.querySelectorAll("[data-fade]"),
        { opacity: 0, duration: 0.4, ease: "power2.in" },
        "+=0.15",
      )
      // Lift the curtain from the bottom edge so the hero is uncovered
      // upward, then the hero plays its own entrance.
      .to(root, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.9,
        ease: "power4.inOut",
      });

    return () => {
      tl.kill();
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-(--ed-black)"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        data-fade
        src="/build-to-think-ladder-clean.png"
        alt=""
        className="ed-wipe h-[34vmin] w-[34vmin] object-contain [filter:drop-shadow(0_0_22px_rgba(221,255,0,0.4))]"
        draggable={false}
      />

      <div data-fade className="mt-10 w-[min(78vw,340px)]">
        <div className="flex items-baseline justify-between">
          <span className="ed-label text-white/60">Build to Think</span>
          <span
            ref={countRef}
            className="text-sm tabular-nums text-(--ed-neon)"
          >
            000
          </span>
        </div>
        <div className="mt-3 h-px w-full bg-white/15">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-(--ed-neon)"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </div>
  );
}
