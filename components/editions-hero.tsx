"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import type { PublicEventData } from "@/lib/happily/types";
import {
  getIntroServerSnapshot,
  getIntroSnapshot,
  subscribeIntro,
} from "@/lib/intro";

import { Magnetic } from "./magnetic";
import { ScrambleText } from "./scramble-text";
import { ScrollLink } from "./scroll-link";

type EditionsHeroProps = {
  event: PublicEventData["event"];
  formActive?: boolean;
};

const HERO_WIDE = "/build-to-think-hero-wide.png";
const HERO_SQUARE = "/build-to-think-hero-square.png";

// Initial clip-path insets for the framed intro state (percent of viewport).
const CLIP_X = 27;
const CLIP_Y = 15;

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Cover-fit image with mouse depth-parallax, a cursor ripple that distorts the
// cloth of the image with slight chromatic aberration, a slow breathing zoom,
// and a vignette. uReveal (scroll progress) relaxes the zoom as the frame
// expands to full bleed.
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexture;
  uniform float uTime;
  uniform vec2 uMouse;      // smoothed, -0.5..0.5
  uniform float uRippleStrength;
  uniform float uReveal;    // 0 framed .. 1 full-bleed
  uniform vec2 uPlaneRes;
  uniform vec2 uImageRes;
  uniform float uMotion;    // 0 disables all movement (reduced motion)

  varying vec2 vUv;

  vec2 coverUv(vec2 uv) {
    float planeAspect = uPlaneRes.x / uPlaneRes.y;
    float imageAspect = uImageRes.x / uImageRes.y;
    vec2 scale = planeAspect > imageAspect
      ? vec2(1.0, imageAspect / planeAspect)
      : vec2(planeAspect / imageAspect, 1.0);
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 uv = vUv;

    // Zoom: starts pushed-in inside the frame, settles as it goes full-bleed,
    // with a slow breathing drift on top.
    float zoom = mix(1.18, 1.02, uReveal) + sin(uTime * 0.18) * 0.006 * uMotion;
    uv = (uv - 0.5) / zoom + 0.5;

    // Depth parallax: whole image shifts subtly against the cursor.
    uv += uMouse * vec2(-0.014, 0.012) * uMotion;

    // Cursor ripple: soft rings radiating from the pointer, fading with
    // distance. Displacement only — no color fringing.
    vec2 aspect = vec2(uPlaneRes.x / uPlaneRes.y, 1.0);
    vec2 toMouse = (vUv - (uMouse + 0.5)) * aspect;
    float dist = length(toMouse);
    float falloff = smoothstep(0.32, 0.0, dist);
    float ring = sin(dist * 30.0 - uTime * 2.6);
    vec2 rippleOffset = normalize(toMouse + 0.0001) * ring * falloff
      * 0.0022 * uRippleStrength * uMotion;
    uv += rippleOffset;

    vec3 color = texture2D(uTexture, coverUv(uv)).rgb;

    // Vignette, stronger while framed.
    float vig = smoothstep(0.92, 0.32, distance(vUv, vec2(0.5)));
    color *= mix(0.82, 1.0, vig) + uReveal * 0.05;

    gl_FragColor = vec4(color, 1.0);
  }
`;

// Construction guides behind the frame: four hairlines to the corners, no
// more. Enough to read as a drafting grid without competing with the image.
function GuideLines() {
  return (
    <svg
      className="h-full w-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {[
        [0, 0],
        [100, 0],
        [100, 100],
        [0, 100],
      ].map(([x, y]) => (
        <line
          key={`${x}-${y}`}
          x1="50"
          y1="50"
          x2={x}
          y2={y}
          stroke="white"
          strokeOpacity="0.09"
          strokeWidth="0.07"
        />
      ))}
    </svg>
  );
}

// Deterministic scatter so SSR and client render the same field.
function asteriskField(count: number) {
  const items = [];
  for (let i = 0; i < count; i++) {
    const seed = Math.sin(i * 127.1) * 43758.5453;
    const frac = (n: number) => n - Math.floor(n);
    // Rounded so the SSR and client style strings serialize identically.
    const round = (n: number) => Math.round(n * 100) / 100;
    items.push({
      left: round(4 + frac(seed) * 92),
      top: round(6 + frac(seed * 1.7) * 88),
      size: round(9 + frac(seed * 2.3) * 6),
      opacity: round(0.2 + frac(seed * 3.1) * 0.25),
      delay: round(frac(seed * 4.7) * 6),
    });
  }
  return items;
}

export function EditionsHero({ event, formActive }: EditionsHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const guidesRef = useRef<HTMLDivElement>(null);
  const asterisksRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const ladderRef = useRef<HTMLDivElement>(null);

  const introDone = useSyncExternalStore(
    subscribeIntro,
    getIntroSnapshot,
    getIntroServerSnapshot,
  );

  const asterisks = useMemo(() => asteriskField(9), []);

  // Hold the title block hidden until the intro curtain lifts. Done in an
  // effect (not CSS) so a JS failure leaves the copy visible.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = titleRef.current?.querySelectorAll("[data-row]");
    if (rows?.length) gsap.set(rows, { yPercent: 115, opacity: 0 });
  }, []);

  // Title entrance, once the curtain is out of the way.
  useEffect(() => {
    if (!introDone) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = titleRef.current?.querySelectorAll("[data-row]");
    if (!rows?.length) return;

    const tween = gsap.to(rows, {
      yPercent: 0,
      opacity: 1,
      duration: 1.1,
      ease: "power4.out",
      stagger: 0.09,
    });
    return () => {
      tween.kill();
    };
  }, [introDone]);

  // Asterisks drift away from the pointer, so the field feels alive.
  useEffect(() => {
    const container = asterisksRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const stars = Array.from(container.children) as HTMLElement[];
    const setters = stars.map((s) => ({
      x: gsap.quickTo(s, "x", { duration: 0.9, ease: "power3" }),
      y: gsap.quickTo(s, "y", { duration: 0.9, ease: "power3" }),
    }));

    const RADIUS = 190;
    const onMove = (e: PointerEvent) => {
      stars.forEach((star, i) => {
        const r = star.getBoundingClientRect();
        const dx = r.left + r.width / 2 - e.clientX;
        const dy = r.top + r.height / 2 - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist < RADIUS && dist > 0) {
          const push = (1 - dist / RADIUS) * 46;
          setters[i].x((dx / dist) * push);
          setters[i].y((dy / dist) * push);
        } else {
          setters[i].x(0);
          setters[i].y(0);
        }
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      stars.forEach((s) => gsap.killTweensOf(s));
    };
  }, []);

  // Three.js scene
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
    } catch {
      // WebGL unavailable: the CSS background-image fallback on the clip div
      // keeps the hero usable.
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const isMobile = window.innerWidth < 768;
    const texture = new THREE.TextureLoader().load(
      isMobile ? HERO_SQUARE : HERO_WIDE,
      (t) => {
        uniforms.uImageRes.value.set(t.image.width, t.image.height);
      },
    );
    texture.minFilter = THREE.LinearFilter;
    texture.colorSpace = THREE.SRGBColorSpace;

    const motionOn = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;

    const uniforms = {
      uTexture: { value: texture },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uRippleStrength: { value: 0 },
      uReveal: { value: motionOn ? 0 : 1 },
      uPlaneRes: {
        value: new THREE.Vector2(window.innerWidth, window.innerHeight),
      },
      uImageRes: { value: new THREE.Vector2(2752, 1536) },
      uMotion: { value: motionOn ? 1 : 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let rippleTarget = 0;

    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth - 0.5;
      mouse.ty = 0.5 - e.clientY / window.innerHeight;
      rippleTarget = 1;
    };
    window.addEventListener("pointermove", onMove);

    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      uniforms.uPlaneRes.value.set(window.innerWidth, window.innerHeight);
    };
    onResize();
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      uniforms.uTime.value = clock.getElapsedTime();
      // Ease the cursor and let the ripple die down when the pointer rests.
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      uniforms.uMouse.value.set(mouse.x, mouse.y);
      rippleTarget *= 0.97;
      uniforms.uRippleStrength.value +=
        (rippleTarget - uniforms.uRippleStrength.value) * 0.08;
      renderer.render(scene, camera);
    };
    tick();

    // Scroll choreography: expand the framed image to full bleed.
    // Narrower starting insets on small screens so the frame isn't a sliver.
    const cx = isMobile ? 14 : CLIP_X;
    const cy = isMobile ? 20 : CLIP_Y;
    clipRef.current?.style.setProperty("clip-path", `inset(${cy}% ${cx}%)`);
    if (frameRef.current) frameRef.current.style.inset = `${cy}% ${cx}%`;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (!motionOn) {
        // Reduced motion: open the frame, hide the guides, no scrub.
        clipRef.current?.style.setProperty("clip-path", "inset(0% 0%)");
        if (frameRef.current) frameRef.current.style.opacity = "0";
        if (guidesRef.current) guidesRef.current.style.opacity = "0";
        return;
      }

      const state = { p: 0 };
      gsap.to(state, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
        },
        onUpdate: () => {
          const p = state.p;
          const x = cx * (1 - p);
          const y = cy * (1 - p);
          clipRef.current?.style.setProperty(
            "clip-path",
            `inset(${y}% ${x}%)`,
          );
          if (frameRef.current) {
            frameRef.current.style.inset = `${y}% ${x}%`;
            frameRef.current.style.opacity = String(
              p > 0.75 ? Math.max(0, 1 - (p - 0.75) * 4) : 1,
            );
          }
          if (guidesRef.current) {
            guidesRef.current.style.opacity = String(
              Math.max(0, 1 - p * 1.6),
            );
          }
          if (asterisksRef.current) {
            asterisksRef.current.style.opacity = String(1 - p * 0.6);
          }
          // Ladder clears out as the image opens up, leaving image + type.
          if (ladderRef.current) {
            ladderRef.current.style.opacity = String(
              Math.max(0, 1 - p * 1.8),
            );
          }
          uniforms.uReveal.value = p;
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      texture.dispose();
      material.dispose();
      mesh.geometry.dispose();
      renderer.dispose();
    };
  }, []);

  const heroCta = event.display_settings.buttonLinks?.heroCTA;

  return (
    // Tall section drives the scroll scrub; with reduced motion there is
    // nothing to scrub, so it collapses to a single viewport.
    // The negative top margin pulls the hero up under the sticky header
    // (h-16 plus its 1px border) so it fills the viewport exactly instead of
    // starting below the header and overflowing by that much.
    <section
      ref={sectionRef}
      className="relative -mt-[65px] h-[280vh] motion-reduce:h-screen"
    >
      <div className="sticky top-0 h-screen overflow-hidden bg-(--ed-black)">
        {/* Construction guides behind everything, Editions-intro style */}
        <div ref={guidesRef} className="absolute inset-0" aria-hidden="true">
          <GuideLines />
        </div>

        {/* WebGL image, clipped to the intro frame; CSS background doubles
            as the no-WebGL fallback */}
        <div
          ref={clipRef}
          className="absolute inset-0 bg-cover bg-center will-change-[clip-path]"
          style={{
            clipPath: `inset(${CLIP_Y}% ${CLIP_X}%)`,
            backgroundImage: `url(${HERO_WIDE})`,
          }}
        >
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        </div>

        {/* Hairline frame tracking the clip rect */}
        <div
          ref={frameRef}
          aria-hidden="true"
          className="pointer-events-none absolute border border-white/60"
          style={{ inset: `${CLIP_Y}% ${CLIP_X}%` }}
        />

        {/* Drifting asterisk field */}
        <div
          ref={asterisksRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 motion-safe:animate-[ed-drift_9s_ease-in-out_infinite]"
        >
          {asterisks.map((a, i) => (
            <span
              key={i}
              className="absolute select-none text-white"
              style={{
                left: `${a.left}%`,
                top: `${a.top}%`,
                fontSize: `${a.size}px`,
                opacity: a.opacity,
              }}
            >
              ✳
            </span>
          ))}
        </div>

        {/* The neon ladder mark (transparent PNG), revealed with a diagonal
            wipe and a slow float */}
        <div
          ref={ladderRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[42vmin] w-[42vmin] -translate-x-1/2 -translate-y-1/2 motion-safe:animate-[ed-drift_11s_ease-in-out_infinite]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/build-to-think-ladder-clean.png"
            alt=""
            className="ed-wipe ed-wipe-gated h-full w-full object-contain [filter:drop-shadow(0_0_18px_rgba(221,255,0,0.35))]"
            draggable={false}
          />
        </div>

        {/* Title block */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          <div
            ref={titleRef}
            className="mx-auto max-w-7xl px-8 pb-20 sm:px-16 sm:pb-14 lg:px-21"
          >
            {/* Each row sits in its own overflow-hidden strip so the entrance
                reads as type rising out of a mask. */}
            <div className="overflow-hidden py-1">
              {/* The API has no end date or venue; dates match the Luma
                  listing. Update here if the event moves. */}
              <p
                data-row
                className="ed-label flex flex-wrap items-center gap-x-2 gap-y-1 text-white/80"
              >
                <ScrambleText>Hosted by IDEO London</ScrambleText>
                <span className="text-(--ed-neon)" aria-hidden="true">
                  ✳
                </span>
                <span>September 11–12, 2026</span>
              </p>
            </div>

            <div className="overflow-hidden py-1">
              <h1
                data-row
                className="ed-display text-[13vw] text-white sm:text-[11vw] lg:text-[8.5rem]"
              >
                Build to Think
              </h1>
            </div>

            <div className="overflow-hidden py-1">
              <p
                data-row
                className="mt-2 max-w-xl text-lg leading-snug text-white/85 sm:text-2xl"
              >
                {/* "hosted by IDEO" is already in the label above, so it is
                    dropped here rather than said twice in one block. */}
                A human-centred{" "}
                <span className="text-(--ed-neon)">AI</span>{" "}
                hackathon series
              </p>
            </div>

            {formActive && heroCta?.display ? (
              <div className="overflow-hidden py-1">
                <div data-row className="mt-6">
                  <Magnetic className="inline-block">
                    <ScrollLink href="#register" className="ed-cta">
                      {heroCta.text?.trim() || "Register now"}
                    </ScrollLink>
                  </Magnetic>
                </div>
              </div>
            ) : null}
          </div>
        </div>

      </div>
    </section>
  );
}
