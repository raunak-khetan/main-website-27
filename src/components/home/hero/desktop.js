"use client";

/* eslint-disable @next/next/no-img-element -- layered artwork, already WebP/SVG and sized by the frame */
import { useEffect, useRef } from "react";
import { ART, FLOWERS, ORBS, RIBBONS, WIRES, WOODS } from "./desktop-data";
import { createDesktopMotion } from "./desktop-motion";
import { createDust, createRibbon } from "./effects";
import { createGestures } from "./gestures";
import Logo from "./logo";
import Navbar from "../../layout/navbar";
import SoundButton from "./sound-button";
import { createStrings } from "./strings";

const FILL = "absolute inset-0 h-full w-full max-w-none select-none";

function Img({ name, className = FILL, ...props }) {
  return <img src={`${ART}/${name}`} alt="" draggable={false} className={className} {...props} />;
}

// one picture of the scene, placed in artwork pixels and moved by the motion file
function Layer({ kind, x, y, w, h, depth, side, sway, className = "", children, ...props }) {
  return (
    <div
      data-layer={kind}
      data-depth={depth}
      data-side={side}
      data-sway={sway}
      className={`absolute will-change-transform ${className}`}
      style={{ left: x, top: y, width: w, height: h }}
      {...props}
    >
      {children}
    </div>
  );
}

function Frame({ children, ...props }) {
  return (
    <div data-frame className="pointer-events-none absolute left-0 top-0 h-[913px] w-[1440px] origin-top-left" {...props}>
      {children}
    </div>
  );
}

export default function DesktopHero() {
  const root = useRef(null);
  const nav = useRef(null);
  const strings = useRef(null);
  const dust = useRef(null);
  const ribbons = useRef([]);

  useEffect(() => {
    const hero = root.current;
    const abort = new AbortController();
    const { signal } = abort;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      /[?&]motion=reduced\b/.test(window.location.search);

    const ribbonFx = RIBBONS.map((r, i) =>
      createRibbon(ribbons.current[i], { reduced, signal, src: `${ART}/${r.name}.webp`, W: r.w, H: r.h, top: 0 }));
    const dustFx = reduced ? null : createDust(dust.current, hero, { signal });
    const motion = createDesktopMotion(hero, { reduced, signal, nav: nav.current });
    const stringFx = createStrings(strings.current, motion.view, {
      reduced, signal, onPluck: dustFx?.burst, set: WIRES, curve: motion.curve,
    });
    motion.attach(stringFx);
    stringFx.layout();
    createGestures(hero, { canvas: dust.current, dust: dustFx, motion, signal });

    // watches the section itself, so it also catches changes that fire no window resize
    let size = `${hero.clientWidth}x${hero.clientHeight}`;
    const observer = new ResizeObserver(() => {
      const next = `${hero.clientWidth}x${hero.clientHeight}`;
      if (next === size) return;
      size = next;
      motion.resize();
      stringFx.layout();
    });
    observer.observe(hero);

    return () => {
      abort.abort();
      observer.disconnect();
      motion.destroy();
      stringFx.destroy();
      ribbonFx.forEach((r) => r.destroy());
      dustFx?.destroy();
    };
  }, []);

  return (
    <>
      <Navbar ref={nav} />
      <section ref={root} aria-label="Alcheringa 2027" className="relative h-svh w-full touch-pan-y select-none overflow-hidden bg-[#0b0214]">
        {/* sky, sun and dunes */}
        <Frame>
          <Layer kind="sky" x={-16} y={-28} w={1458} h={1031}><Img name="sky.webp" fetchPriority="high" data-key /></Layer>
          <Layer kind="haze" x={-200} y={246} w={1840} h={663} className="bg-[linear-gradient(#d9d9d900,#fae77b)]" />
          <Layer kind="sun" x={0} y={0} w={0} h={0} depth={2}>
            <Img name="sun.webp" data-key className="absolute left-[-117.2px] top-[-487px] h-[1390.8px] w-[1702.6px] max-w-none select-none" />
          </Layer>
          <Layer kind="glow" x={508} y={63.7} w={383.7} h={257.8} depth={2}><Img name="glow.webp" /></Layer>
          <Layer kind="dune" x={-10} y={490} w={1480} h={452} depth={4}><Img name="dunes.webp" /></Layer>
        </Frame>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_95%_at_50%_40%,transparent_62%,#0b021466)]" />

        {/* ribbons, wood, orbs, flowers, character and wings */}
        <Frame data-fg>
          {RIBBONS.map((r, i) => (
            <Layer key={r.name} kind="side" x={r.x} y={r.y} w={r.w} h={r.h} depth={8} side={r.side}>
              {/* the canvas keeps 16 px of head room above and below for the wave */}
              <canvas
                ref={(el) => { ribbons.current[i] = el; }}
                aria-hidden="true"
                className="absolute -top-4 left-0 h-[calc(100%+32px)] w-full"
              />
            </Layer>
          ))}
          {WOODS.map((w) => (
            <Layer key={w.name} kind="side" x={w.x} y={w.y} w={w.w} h={w.h} depth={8} side={w.side}>
              <Img name={`${w.name}.webp`} />
            </Layer>
          ))}
          {ORBS.map((o) => (
            <Layer key={o.side} kind="orb" x={o.x} y={o.y} w={o.w} h={o.h} side={o.side}>
              <Img name="orb.webp" className={`${FILL} ${o.flip ? "-scale-x-100" : ""}`} />
            </Layer>
          ))}
          {FLOWERS.map((f) => (
            <Layer key={`${f.art}${f.side}`} kind="flower" x={f.x} y={f.y} w={f.w} h={f.h} depth={f.depth} side={f.side} sway={f.sway} data-flower className="origin-bottom">
              <Img
                name={`flowers/${f.art}.webp`}
                className={`${FILL} pointer-events-auto cursor-grab touch-none transition-[filter] duration-300 active:cursor-grabbing ${f.flip ? "-scale-x-100" : ""}`}
              />
            </Layer>
          ))}
          <Layer kind="lady" x={418.8} y={469.7} w={606.2} h={586.8} depth={6} className="origin-bottom" data-breathe>
            <Img name="character.webp" fetchPriority="high" data-key />
          </Layer>
          <Layer kind="wings" x={370} y={605} w={699} h={220} depth={6} data-wings className="pointer-events-auto [perspective:900px]">
            <Img name="wing-left.svg" fetchPriority="high" data-wing="left" className="absolute left-0 top-0 h-full w-1/2 origin-[100%_55%] select-none" />
            <Img name="wing-right.svg" fetchPriority="high" data-wing="right" className="absolute right-0 top-0 h-full w-1/2 origin-[0_55%] select-none" />
          </Layer>
        </Frame>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[21%] bg-[linear-gradient(#0b0214,transparent)] opacity-85" />

        {/* the logo hangs from the strings */}
        <div data-logo className="pointer-events-none absolute will-change-transform">
          <Logo />
        </div>

        <svg ref={strings} data-strings aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none">
          {WIRES.map((_, i) => <path key={i} data-line stroke="#ffe6b0" strokeLinecap="round" />)}
          {WIRES.map((_, i) => <path key={i} data-glow stroke="#fff4c2" strokeLinecap="round" className="blur-[3px]" style={{ opacity: 0 }} />)}
          {WIRES.map((_, i) => <circle key={i} fill="#ffba44" />)}
        </svg>

        <canvas ref={dust} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        <SoundButton className="bottom-6 left-6" />

        {/* light that takes over at the end of the scroll */}
        <div data-light className="pointer-events-none invisible absolute inset-0 opacity-0" />
        <div data-veil className="pointer-events-none fixed inset-0 z-50 bg-[#0b0214]" />
      </section>
    </>
  );
}
