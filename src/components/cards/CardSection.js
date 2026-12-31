"use client";

import React, { useEffect, useRef } from "react";
import "./CardSection.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SunAndStars } from "./SunAndStars";
import { Ribbon } from "./Ribbon";
import { Butterfly } from "./Butterfly";
import {
  DesktopCardBack,
  DesktopCardFront,
} from "./CardArtwork";

gsap.registerPlugin(ScrollTrigger);

const CARDS = [
  { word: "Claim", id: "claim", isFinal: false },
  { word: "Your", id: "your", isFinal: false },
  { word: "Event", id: "event", isFinal: false },
  { word: "Card", id: "card", isFinal: true },
];

const HEADING_LINE_1 = "GET YOUR ENTRY";
const HEADING_LINE_2 = "TO ALCHERINGA";

function splitChars(text, keyPrefix) {
  return text.split("").map((ch, idx) => (
    <span
      key={`${keyPrefix}-${idx}`}
      className={`cards-heading-char${ch === " " ? " cards-heading-char--space" : ""}`}
      data-char
    >
      {ch === " " ? "\u00A0" : ch}
    </span>
  ));
}

export function CardSection() {
  const wrapperRef = useRef(null);
  const stageRef = useRef(null);
  const headingRef = useRef(null);
  const subtitleRef = useRef(null);
  const rowTiltRef = useRef(null);
  const cardRefs = useRef([]);
  const flipRefs = useRef([]);
  const butterflyRef = useRef(null);
  const ctaWrapRef = useRef(null);
  const scrollCueRef = useRef(null);

  const revealedRef = useRef(false);
  useEffect(() => {
    const stage = stageRef.current;
    const wrapper = wrapperRef.current;
    if (!stage || !wrapper) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const mm = gsap.matchMedia();

    /* Continuous slow sun rays rotation (outside media queries so it runs everywhere) */
    const sunRaysEl = stage.querySelector(".cards-sun-rays");
    const sunTween =
      !prefersReduced && sunRaysEl
        ? gsap.to(sunRaysEl, {
            rotation: 360,
            svgOrigin: "460 6",
            duration: 110,
            repeat: -1,
            ease: "none",
          })
        : null;

    /* Elastic heading letter hover pop (5px lift, 1.06 scale, 1.5 deg tilt) */
    const chars = stage.querySelectorAll("[data-char]");
    const charCleanups = [];
    chars.forEach((char) => {
      if (char.classList.contains("cards-heading-char--space")) return;
      const onEnter = () => {
        gsap.fromTo(
          char,
          { y: 0, scaleY: 1, scaleX: 1, rotation: 0 },
          {
            y: -5,
            scaleX: 1.06,
            scaleY: 1.12,
            rotation: 1.5,
            duration: 0.42,
            ease: "back.out(3)",
            yoyo: true,
            repeat: 1,
            overwrite: "auto",
          }
        );
      };
      char.addEventListener("mouseenter", onEnter);
      charCleanups.push(() => char.removeEventListener("mouseenter", onEnter));
    });

    /* Helper to map SVG path point at progress [0..1] into .cards-stage local px */
    const placeButterflyOnPath = (
      pathEl,
      t,
      angleOffset = 0
    ) => {
      const bf = butterflyRef.current;
      if (!bf || !pathEl) return;
      const len = pathEl.getTotalLength();
      const clamped = Math.max(0, Math.min(1, t));
      const p = pathEl.getPointAtLength(clamped * len);
      const pNext = pathEl.getPointAtLength(Math.min(len, clamped * len + 6));
      const ctm = pathEl.getScreenCTM();
      if (!ctm) return;
      const stageRect = stage.getBoundingClientRect();

      const sx = p.x * ctm.a + p.y * ctm.c + ctm.e - stageRect.left;
      const sy = p.x * ctm.b + p.y * ctm.d + ctm.f - stageRect.top;

      const nx = pNext.x * ctm.a + pNext.y * ctm.c + ctm.e - stageRect.left;
      const ny = pNext.x * ctm.b + pNext.y * ctm.d + ctm.f - stageRect.top;
      const deg = Math.atan2(ny - sy, nx - sx) * (180 / Math.PI) * 0.16 + angleOffset;

      gsap.set(bf, { x: sx, y: sy, rotation: deg });
    };

    /* Helper to compute desktop unit u = min(w/1440, h/660) and mobile unit */
    const getU = () => Math.min(stage.clientWidth / 1440, stage.clientHeight / 660);
    const getUM = () => Math.min(stage.clientWidth / 390, stage.clientHeight / 844);

    /* =======================================================
       DESKTOP (> 812px) — Figma Cards / Interactions & animations
       ======================================================= */
    mm.add("(min-width: 813px)", () => {
      const ribPaths = [
        stage.querySelector("#cdRibbonPathDesktop"),
        stage.querySelector("#cdRibbonPathShadow"),
        stage.querySelector("#cdRibbonHighlightDesktop"),
      ].filter(Boolean);

      const ribPixels = stage.querySelectorAll("#cdRibbonPixelsDesktop .cd-rib-pixel");
      const mainRib = ribPaths[0] ?? null;

      ribPaths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.set(ribPixels, { scale: 0, opacity: 0 });

      const cards = cardRefs.current.filter(Boolean);
      const flips = flipRefs.current.filter(Boolean);
      const bf = butterflyRef.current;

      /* Initial state (t = 0): Heading visible, deck tucked down below */
      const u0 = getU();
      if (headingRef.current) gsap.set(headingRef.current, { y: 0, opacity: 1 });
      if (subtitleRef.current) gsap.set(subtitleRef.current, { y: 0, opacity: 0.94 });
      if (ctaWrapRef.current) gsap.set(ctaWrapRef.current, { y: 36, opacity: 0, pointerEvents: "none" });
      if (scrollCueRef.current) gsap.set(scrollCueRef.current, { opacity: 1, y: 0 });
      gsap.set(flips, { rotationY: 0 });
      if (bf) gsap.set(bf, { opacity: 0, scale: 0.65 });

      cards.forEach((card, i) => {
        gsap.set(card, {
          x: (i - 1.5) * 3.5 * u0,
          y: 520 * u0 + i * 2 * u0,
          rotation: (i - 1.5) * 1.4,
          scale: 0.92,
          zIndex: 10 + i,
        });
      });

      /* Position butterfly at ribbon entry initially */
      placeButterflyOnPath(mainRib, 0.02);

      const state = { ribbonT: 0, bfFlight: 0 };

        const syncButterflyDesktop = () => {
          if (!bf || !mainRib) return;
          if (state.bfFlight <= 0.001) {
            placeButterflyOnPath(mainRib, Math.max(0.01, state.ribbonT));
          } else {
            // Smoothly lift off ribbon tip and glide up to hover near top-right corner of "Card"
            const len = mainRib.getTotalLength();
            const endPt = mainRib.getPointAtLength(Math.min(len, len * 0.94));
            const ctm = mainRib.getScreenCTM();
            const stageRect = stage.getBoundingClientRect();
            const startX = ctm
              ? endPt.x * ctm.a + endPt.y * ctm.c + ctm.e - stageRect.left
              : stage.clientWidth * 0.12;
            const startY = ctm
              ? endPt.x * ctm.b + endPt.y * ctm.d + ctm.f - stageRect.top
              : stage.clientHeight * 0.78;

            const u = getU();
            const targetX = stage.clientWidth / 2 + 575 * u;
            const targetY = stage.clientHeight / 2 - 208 * u;

            // Graceful arc over the cards while they flip
            const p = state.bfFlight;
            const arcLift = Math.sin(p * Math.PI) * 155 * u;
            const x = startX + (targetX - startX) * p;
            const y = startY + (targetY - startY) * p - arcLift;
            const tilt = (1 - p) * -10 + Math.sin(p * Math.PI) * 12;
            gsap.set(bf, { x, y, rotation: tilt });
          }
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 4.8)}`,
            scrub: 0.55,
            pin: stage,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const isRevealed = self.progress >= 0.85;
              revealedRef.current = isRevealed;
              stage.setAttribute("data-revealed", isRevealed ? "true" : "false");
              if (ctaWrapRef.current) {
                ctaWrapRef.current.style.pointerEvents = self.progress >= 0.88 ? "auto" : "none";
              }
            },
          },
        });

        /* Fade out scroll cue immediately */
        if (scrollCueRef.current) {
          tl.to(scrollCueRef.current, { opacity: 0, y: 12, duration: 0.06, ease: "power1.out" }, 0);
        }

        /* 1. DECK RISES (0.00 -> 0.22): Stacked deck rises from below while heading slides up and away */
        if (headingRef.current) {
          tl.to(
            headingRef.current,
            { y: () => -360 * getU(), opacity: 0, duration: 0.22, ease: "power2.in" },
            0
          );
        }
        if (subtitleRef.current) {
          tl.to(
            subtitleRef.current,
            { y: () => -320 * getU(), opacity: 0, duration: 0.2, ease: "power2.in" },
            0
          );
        }

        cards.forEach((card, i) => {
          tl.to(
            card,
            {
              x: () => (i - 1.5) * 4 * getU(),
              y: () => 28 * getU() + (i % 2 === 0 ? -2 : 2) * getU(),
              rotation: (i - 1.5) * 1.1,
              scale: 0.98,
              duration: 0.22,
              ease: "power2.out",
            },
            0
          );
        });

        /* 2. FAN OUT + RIBBON DRAW + BUTTERFLY FLOW (0.22 -> 0.44) */
        const fanOffsets = [
          { x: -372, y: 34, r: -17 },
          { x: -128, y: -14, r: -5.5 },
          { x: 128, y: -14, r: 5.5 },
          { x: 372, y: 34, r: 17 },
        ];

        cards.forEach((card, i) => {
          const cfg = fanOffsets[i];
          tl.to(
            card,
            {
              x: () => cfg.x * getU(),
              y: () => cfg.y * getU(),
              rotation: cfg.r,
              scale: 1,
              duration: 0.22,
              ease: "power2.inOut",
              immediateRender: false,
            },
            0.22
          );
        });

        /* Ribbon draws across from right to bottom-left */
        ribPaths.forEach((p) => {
          tl.to(
            p,
            { strokeDashoffset: 0, duration: 0.28, ease: "power1.inOut" },
            0.18
          );
        });

        /* Butterfly fades in and rides the ribbon tip across */
        if (bf) {
          tl.to(bf, { opacity: 1, scale: 1, duration: 0.06, ease: "power2.out" }, 0.19);
        }
        tl.to(
          state,
          {
            ribbonT: 0.98,
            duration: 0.28,
            ease: "power1.inOut",
            onUpdate: syncButterflyDesktop,
          },
          0.18
        );

        /* Pixel squares grow out of the loose ribbon end */
        tl.to(
          ribPixels,
          {
            scale: 1,
            opacity: 1,
            duration: 0.08,
            stagger: { amount: 0.07, from: "start" },
            ease: "back.out(2.2)",
          },
          0.42
        );

        /* 3. LINE UP INTO ROW & FLIP ONE BY ONE (0.46 -> 0.88) */
        const rowOffsets = [
          { x: -454, y: -2, r: -3.2 },
          { x: -152, y: 0, r: -1.4 },
          { x: 152, y: 0, r: 0.7 },
          { x: 454, y: -2, r: 2.8 },
        ];

        cards.forEach((card, i) => {
          const cfg = rowOffsets[i];
          tl.to(
            card,
            {
              x: () => cfg.x * getU(),
              y: () => cfg.y * getU(),
              rotation: cfg.r,
              duration: 0.18,
              ease: "power3.out",
              immediateRender: false,
            },
            0.46
          );
        });

        /* Sequential 3D card flips */
        flips.forEach((flipEl, i) => {
          tl.to(
            flipEl,
            {
              rotationY: 180,
              duration: 0.16,
              ease: "power2.inOut",
            },
            0.54 + i * 0.065
          );
        });

        /* Butterfly lifts gracefully off ribbon tip and arcs to perch above top-right of Card */
        tl.to(
          state,
          {
            bfFlight: 1,
            duration: 0.34,
            ease: "power2.inOut",
            onUpdate: syncButterflyDesktop,
            immediateRender: false,
          },
          0.54
        );

        /* 4. REGISTER YOUR CARD CTA fades in at bottom centre (0.86 -> 0.96) */
        if (ctaWrapRef.current) {
          tl.to(
            ctaWrapRef.current,
            { y: 0, opacity: 1, duration: 0.1, ease: "power2.out" },
            0.86
          );
        }

        /* Slight breathing hold at the end */
        tl.to({}, { duration: 0.06 });

        /* Desktop pointer interactions:
           - Before flip: card-back rays drift against the pointer
           - Once revealed: card row leans toward the cursor */
        const rayGroups = stage.querySelectorAll(".card-rays-drift");
        const onPointerMove = (e) => {
          const rect = stage.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

          if (revealedRef.current) {
            if (rowTiltRef.current) {
              gsap.to(rowTiltRef.current, {
                rotationY: nx * 5.2,
                rotationX: -ny * 3.8,
                x: nx * 12,
                y: ny * 8,
                duration: 0.65,
                ease: "power2.out",
                overwrite: "auto",
              });
            }
            gsap.to(rayGroups, { x: 0, y: 0, duration: 0.4, overwrite: "auto" });
          } else {
            if (rowTiltRef.current) {
              gsap.to(rowTiltRef.current, {
                rotationY: 0,
                rotationX: 0,
                x: 0,
                y: 0,
                duration: 0.5,
                overwrite: "auto",
              });
            }
            gsap.to(rayGroups, {
              x: -nx * 14,
              y: -ny * 10,
              rotation: -nx * 4.5,
              duration: 0.45,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
        };

        const onPointerLeave = () => {
          if (rowTiltRef.current) {
            gsap.to(rowTiltRef.current, {
              rotationY: 0,
              rotationX: 0,
              x: 0,
              y: 0,
              duration: 0.8,
              ease: "power3.out",
            });
          }
          gsap.to(rayGroups, { x: 0, y: 0, rotation: 0, duration: 0.6 });
        };

        const onResize = () => syncButterflyDesktop();

        stage.addEventListener("pointermove", onPointerMove);
        stage.addEventListener("pointerleave", onPointerLeave);
        window.addEventListener("resize", onResize);

        return () => {
          stage.removeEventListener("pointermove", onPointerMove);
          stage.removeEventListener("pointerleave", onPointerLeave);
          window.removeEventListener("resize", onResize);
          revealedRef.current = false;
          stage.setAttribute("data-revealed", "false");
          if (rowTiltRef.current) {
            gsap.set(rowTiltRef.current, { clearProps: "transform" });
          }
        };
      }, wrapper);

      /* =======================================================
         MOBILE (<= 812px) — Figma Mobile / Scroll states
         6 Cards push up -> 7 Fan -> 8 Landing -> 9 Stack + GET CARDS + Butterfly
         ======================================================= */
      mm.add("(max-width: 812px)", () => {
        const ribPaths = [
          stage.querySelector("#cdRibbonPathMobile"),
          stage.querySelector("#cdRibbonPathMobileShadow"),
          stage.querySelector("#cdRibbonHighlightMobile"),
        ].filter(Boolean);

        const ribPixels = stage.querySelectorAll("#cdRibbonPixelsMobile .cd-rib-pixel");
        const mainRib = ribPaths[0] ?? null;

        ribPaths.forEach((p) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        gsap.set(ribPixels, { scale: 0, opacity: 0 });

        const cards = cardRefs.current.filter(Boolean);
        const flips = flipRefs.current.filter(Boolean);
        const bf = butterflyRef.current;

        const um0 = getUM();
        gsap.set(headingRef.current, { y: 0, opacity: 1 });
        gsap.set(subtitleRef.current, { y: 0, opacity: 0.94 });
        gsap.set(ctaWrapRef.current, { y: 26, opacity: 0, pointerEvents: "none" });
        gsap.set(scrollCueRef.current, { opacity: 1, y: 0 });
        gsap.set(flips, { rotationY: 0 });
        if (bf) gsap.set(bf, { opacity: 0, scale: 0.65 });

        cards.forEach((card, i) => {
          gsap.set(card, {
            x: (i - 1.5) * 6 * um0,
            y: 520 * um0,
            rotation: (i - 1.5) * 4,
            scale: 0.88,
            zIndex: 10 + i,
          });
        });

        const state = { ribbonT: 0, bfFlight: 0 };

        const syncButterflyMobile = () => {
          if (!bf || !mainRib) return;
          if (state.bfFlight <= 0.001) {
            placeButterflyOnPath(mainRib, Math.max(0.01, state.ribbonT));
          } else {
            const len = mainRib.getTotalLength();
            const endPt = mainRib.getPointAtLength(Math.min(len, len * 0.9));
            const ctm = mainRib.getScreenCTM();
            const stageRect = stage.getBoundingClientRect();
            const startX = ctm
              ? endPt.x * ctm.a + endPt.y * ctm.c + ctm.e - stageRect.left
              : stage.clientWidth * 0.2;
            const startY = ctm
              ? endPt.x * ctm.b + endPt.y * ctm.d + ctm.f - stageRect.top
              : stage.clientHeight * 0.85;

            const um = getUM();
            /* Exact Figma mobile perch: top-right corner of the "Claim" card! */
            const targetX = stage.clientWidth / 2 + 108 * um;
            const targetY = stage.clientHeight / 2 - 284 * um;

            const p = state.bfFlight;
            const x = startX + (targetX - startX) * p + Math.sin(p * Math.PI) * 58 * um;
            const y = startY + (targetY - startY) * p;
            const tilt = (1 - p) * -14 + 10 * p;
            gsap.set(bf, { x, y, rotation: tilt });
          }
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 4.4)}`,
            scrub: 0.5,
            pin: stage,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const isRevealed = self.progress >= 0.82;
              revealedRef.current = isRevealed;
              stage.setAttribute("data-revealed", isRevealed ? "true" : "false");
              if (ctaWrapRef.current) {
                ctaWrapRef.current.style.pointerEvents = self.progress >= 0.86 ? "auto" : "none";
              }
            },
          },
        });

        if (scrollCueRef.current) {
          tl.to(scrollCueRef.current, { opacity: 0, y: 10, duration: 0.06 }, 0);
        }

        /* Heading fades up out as blue line-art cards push up */
        if (headingRef.current) {
          tl.to(headingRef.current, { y: () => -240 * getUM(), opacity: 0, duration: 0.2 }, 0);
        }
        if (subtitleRef.current) {
          tl.to(subtitleRef.current, { y: () => -220 * getUM(), opacity: 0, duration: 0.18 }, 0);
        }

        /* 6. Cards push up + Ribbon starts drawing */
        cards.forEach((card, i) => {
          tl.to(
            card,
            {
              x: () => (i - 1.5) * 14 * getUM(),
              y: () => 260 * getUM(),
              rotation: (i - 1.5) * 6,
              scale: 0.94,
              duration: 0.2,
              ease: "power2.out",
            },
            0
          );
        });

        /* 7. Fan in center while vertical S-curve red ribbon sweeps downward (zero left/right clipping) */
        const mFan = [
          { x: -24, y: -8, r: -13 },
          { x: -8, y: -14, r: -4 },
          { x: 8, y: -14, r: 4 },
          { x: 24, y: -8, r: 13 },
        ];
        cards.forEach((card, i) => {
          tl.to(
            card,
            {
              x: () => mFan[i].x * getUM(),
              y: () => mFan[i].y * getUM(),
              rotation: mFan[i].r,
              scale: 0.84,
              duration: 0.22,
              ease: "power2.inOut",
              immediateRender: false,
            },
            0.22
          );
        });

        ribPaths.forEach((p) => {
          tl.to(p, { strokeDashoffset: 0, duration: 0.34, ease: "power1.inOut" }, 0.12);
        });
        if (bf) {
          tl.to(bf, { opacity: 1, scale: 1, duration: 0.06 }, 0.14);
        }
        tl.to(
          state,
          {
            ribbonT: 0.96,
            duration: 0.34,
            ease: "power1.inOut",
            onUpdate: syncButterflyMobile,
          },
          0.12
        );
        tl.to(
          ribPixels,
          {
            scale: 1,
            opacity: 1,
            duration: 0.08,
            stagger: 0.02,
            ease: "back.out(2.2)",
          },
          0.42
        );

        /* 8. Landing -> 9. Vertical staggered stack (`Claim`, `Your`, `Event`, `Card`)
           with clean vertical margin for every card title word */
        const mStack = [
          { x: -12, y: -186, r: -2.4, s: 0.89 },
          { x: 12, y: -86, r: 2.0, s: 0.92 },
          { x: -10, y: 18, r: -1.5, s: 0.95 },
          { x: 6, y: 132, r: 1.6, s: 0.98 },
        ];
        cards.forEach((card, i) => {
          tl.to(
            card,
            {
              x: () => mStack[i].x * getUM(),
              y: () => mStack[i].y * getUM(),
              rotation: mStack[i].r,
              scale: mStack[i].s,
              duration: 0.24,
              ease: "power3.out",
              immediateRender: false,
            },
            0.46
          );
        });

        /* Flip each card to cream sunburst front sequentially */
        flips.forEach((flipEl, i) => {
          tl.to(
            flipEl,
            {
              rotationY: 180,
              duration: 0.16,
              ease: "power2.inOut",
            },
            0.52 + i * 0.06
          );
        });

        /* Butterfly flies up to perch on the top-right corner of the "Claim" card */
        tl.to(
          state,
          {
            bfFlight: 1,
            duration: 0.34,
            ease: "power2.inOut",
            onUpdate: syncButterflyMobile,
            immediateRender: false,
          },
          0.5
        );

        /* Mobile GET CARDS button fades in at bottom */
        if (ctaWrapRef.current) {
          tl.to(
            ctaWrapRef.current,
            { y: 0, opacity: 1, duration: 0.12, ease: "power2.out" },
            0.84
          );
        }
        tl.to({}, { duration: 0.08 });

        const onResize = () => syncButterflyMobile();
        window.addEventListener("resize", onResize);

        return () => {
          window.removeEventListener("resize", onResize);
          revealedRef.current = false;
          stage.setAttribute("data-revealed", "false");
        };
      }, wrapper);

    /* Ensure ScrollTrigger recalculates once custom web fonts finish loading */
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) ScrollTrigger.refresh();
    });

    return () => {
      active = false;
      sunTween?.kill();
      charCleanups.forEach((fn) => fn());
      mm.revert();
    };
  }, []);

  return (
    <>
      <div ref={wrapperRef} className="cards-scroll-wrapper">
        <section
          ref={stageRef}
          id="cards-section"
          className="cards-stage"
          data-revealed="false"
          aria-label="Claim Your Alcheringa Event Card"
        >
          {/* Solid #1E0026 backdrop, stars texture, and glowing top-center sun with rotating rays */}
          <SunAndStars />

          {/* Red ribbon (#D82538) with pixelated loose end — desktop & mobile curves */}
          <Ribbon />

          {/* Entry heading & subtitle (slides up and away during first 25% of scroll) */}
          <div className="cards-intro-layer">
            <div ref={headingRef} className="cards-heading-group">
              <h1 className="cards-heading">
                <span className="cards-heading-line">
                  {splitChars(HEADING_LINE_1, "l1")}
                </span>
                <span className="cards-heading-line cards-heading-line--indent">
                  {splitChars(HEADING_LINE_2, "l2")}
                </span>
              </h1>
            </div>

            <p ref={subtitleRef} className="cards-subtitle">
              Three days of Pronites, Events, Competitions &amp; Stalls, your Card gets you all
            </p>
          </div>

          {/* 3D Interactive Cards Row / Mobile Vertical Stack */}
          <div className="cards-deck-scene">
            <div ref={rowTiltRef} className="cards-row-tilt">
              {CARDS.map((card, i) => (
                <div
                  key={card.id}
                  data-index={i}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className="card-slot"
                >
                  <div className="card-hover-inner">
                    <div
                      ref={(el) => {
                        flipRefs.current[i] = el;
                      }}
                      className="card-flip-inner"
                    >
                      {/* Back face (Desktop royal-blue puzzle rays / Mobile bright-blue white line art) */}
                      <div className="card-face card-face--back">
                        <div className="art-desktop">
                          <DesktopCardBack uid={card.id} />
                        </div>
                        <div className="art-mobile">
                          <img
                            src="/images/cards/mobile-back.svg"
                            alt=""
                            style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        </div>
                      </div>

                      {/* Front face (Desktop centered word / Mobile top-strip word + 4 DAYS OF MADNESS) */}
                      <div className="card-face card-face--front">
                        <DesktopCardFront word={card.word} uid={card.id} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Exact Stained-Glass Butterfly (flows along ribbon & perches cleanly above cards) */}
          <div ref={butterflyRef} className="cards-butterfly-anchor">
            <Butterfly />
          </div>

          {/* Initial subtle scroll cue */}
          <div ref={scrollCueRef} className="cards-scroll-cue" aria-hidden="true">
            <span>Scroll</span>
            <span className="cards-scroll-cue-line" />
          </div>

          {/* Bottom-center CTA (Desktop: REGISTER YOUR CARD #ECDB5D/#370556; Mobile: GET CARDS #FCCB4E/#18041D) */}
          <div ref={ctaWrapRef} className="cards-cta-wrap">
            <button
              id="register-card-cta"
              type="button"
              className="cards-cta-btn"
            >
              <span className="art-desktop" style={{ width: "auto", height: "auto" }}>
                REGISTER YOUR CARD
              </span>
              <span className="art-mobile" style={{ width: "auto", height: "auto" }}>
                GET CARDS
              </span>
            </button>
          </div>
        </section>
      </div>

    </>
  );
}
