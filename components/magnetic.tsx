"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";

type MagneticProps = {
  children: ReactNode;
  className?: string;
  /** How far the element leans toward the pointer, as a fraction of offset. */
  pull?: number;
};

/**
 * Pulls its child toward the pointer while hovered, then springs back. Mouse
 * only: touch devices and reduced-motion users get a plain wrapper.
 */
export function Magnetic({ children, className, pull = 0.35 }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const target = el.firstElementChild as HTMLElement | null;
    if (!target) return;

    const xTo = gsap.quickTo(target, "x", { duration: 0.5, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(target, "y", { duration: 0.5, ease: "elastic.out(1, 0.4)" });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * pull);
      yTo((e.clientY - (r.top + r.height / 2)) * pull);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(target);
    };
  }, [pull]);

  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  );
}
