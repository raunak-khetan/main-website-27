"use client";

/*
  FLOWERS: flowers, leaves, buds and mouse movement.
    1. Artwork         shows your image, or a simple drawing while the image is missing
    2. Follow cursor   everything marked data-a="layer" follows the mouse with its own delay,
                       and flowers spin when you hover them
  In AboutSection.js:  data-depth = distance in vw,  data-lag = delay,  data-float = idle movement.
*/

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { PHOTO_DEPTH } from "./config";

/* ============================ 1. ARTWORK ============================ */

// src can be one path, or a list of paths to try one after the other
export function Artwork({ src, kind, className, name = "bloom" }) {
  const image = useRef(null);
  const places = [src].flat().filter(Boolean);
  const [place, setPlace] = useState(0);
  const missing = place >= places.length;

  // The image may already have failed before React started
  useEffect(() => {
    const el = image.current;
    if (el?.complete && el.naturalWidth === 0) setPlace(place + 1);
  }, [place]);

  return (
    <div data-a={name} aria-hidden className={className}>
      {missing ? (
        DRAWINGS[kind]
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={image} src={places[place]} alt="" onError={() => setPlace(place + 1)} className="block w-full max-w-none" />
      )}
    </div>
  );
}

function Flower({ petal, edge, centre }) {
  return (
    <svg viewBox="0 0 200 200" className="block w-full overflow-visible">
      {[0, 72, 144, 216, 288].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 100 100)`}>
          <ellipse cx="100" cy="50" rx="40" ry="48" fill={edge} />
          <ellipse cx="97" cy="54" rx="36" ry="44" fill={petal} />
        </g>
      ))}
      <circle cx="100" cy="100" r="13" fill={centre} />
    </svg>
  );
}

function Bud({ flip }) {
  return (
    <svg viewBox="0 0 189 212" className="block w-full overflow-visible">
      <g transform={flip ? "translate(189 0) scale(-1 1)" : undefined}>
        <path d="M60 24C20 30 8 80 12 115C16 160 40 188 62 188C40 140 40 70 60 24Z" fill="#44508f" />
        <path d="M94 8C70 14 60 24 58 30C36 80 36 140 54 190C74 194 80 206 96 206C82 140 82 70 94 8Z" fill="#1f2560" />
        <path d="M94 8C82 70 82 140 96 206C112 204 118 194 128 190C142 130 134 60 112 18C106 12 100 8 94 8Z" fill="#4c559c" />
        <path d="M112 18C134 60 142 130 128 190L138 188C156 130 150 70 132 30C126 22 118 18 112 18Z" fill="#8a97e8" />
        <path d="M132 30C150 70 156 130 138 188C164 180 178 150 178 112C178 70 164 36 140 30Z" fill="#3b4488" />
      </g>
    </svg>
  );
}

const DRAWINGS = {
  budLeft: <Bud />,
  budRight: <Bud flip />,
  salmon: <Flower petal="#e9785f" edge="#d8654f" centre="#a8743a" />,
  pink: <Flower petal="#d9125d" edge="#ee3f86" centre="#5a0a30" />,
  // Same sizes as the Figma exports
  leaf1: (
    <svg viewBox="0 0 322 292" className="block w-full overflow-visible blur-[0.6vw]">
      <path d="M59 225C80 140 170 95 261 111C250 190 160 240 59 225Z" fill="#6f8f1d" opacity="0.6" />
    </svg>
  ),
  leaf2: (
    <svg viewBox="0 0 548 397" className="block w-full overflow-visible blur-[0.4vw]">
      <path
        d="M80 346C80 240 160 160 240 172C330 190 335 300 264 301C215 300 215 240 252 236M290 200C320 218 345 214 365 205"
        stroke="#93ad22" strokeWidth="24" strokeLinecap="round" fill="none"
      />
      <path d="M350 200C340 130 390 92 463 92C460 170 420 220 350 200Z" fill="#93ad22" />
    </svg>
  ),
  leaf3: (
    <svg viewBox="0 0 380 352" className="block w-full overflow-visible blur-[0.5vw]">
      <path d="M74 303C80 170 180 80 310 107C320 240 220 320 74 303Z" fill="#6f961b" />
      <path d="M130 240C170 200 200 175 240 155" stroke="#5a7d14" strokeWidth="12" strokeLinecap="round" fill="none" />
    </svg>
  ),
};

/* ============================ 2. FOLLOW CURSOR ============================ */

export function createFollowCursor({ all, listen, pointer, reduced, canHover, state }) {
  const layers = all("layer").map((el) => ({
    el,
    depth: Number(el.dataset.depth),
    lag: Number(el.dataset.lag ?? 1),
    float: Number(el.dataset.float ?? 0),
    x: 0,
    y: 0,
  }));
  const photo = { x: 0, y: 0 };

  if (canHover) {
    listen(
      window,
      "pointermove",
      (e) => {
        pointer.px = e.clientX;
        pointer.py = e.clientY;
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true },
    );
  }

  const flowers = all("spin");
  flowers.forEach((flower) =>
    listen(flower, "pointerenter", () => {
      if (reduced || gsap.isTweening(flower)) return;
      gsap.to(flower, { rotation: "+=360", duration: 1.3, ease: "power2.inOut" });
    }),
  );

  return {
    update(dt, time) {
      if (reduced) return;
      const ease = (lag) => 1 - Math.exp((-dt * 4) / lag);
      const unit = window.innerWidth / 100;
      layers.forEach((l, i) => {
        l.x += (pointer.x - l.x) * ease(l.lag);
        l.y += (pointer.y - l.y) * ease(l.lag);
        const drift = l.float * Math.sin(time * 0.9 + i * 1.7);
        l.el.style.transform = `translate3d(${l.x * l.depth * unit}px, ${(l.y * l.depth * 0.7 + drift) * unit}px, 0)`;
      });
      photo.x += (pointer.x - photo.x) * ease(1.4);
      photo.y += (pointer.y - photo.y) * ease(1.4);
    },
    // Movement of the photo. The video on top of it uses the same numbers, so they stay together
    photo() {
      const unit = (window.innerWidth / 100) * PHOTO_DEPTH;
      const lean = 0.06 - state.grow * 0.03; // the big card leans less than the small photo
      return {
        shift: { x: photo.x * unit, y: photo.y * unit * 0.7 },
        tilt: { x: photo.x * lean, y: photo.y * lean * 0.8 },
      };
    },
    destroy: () => gsap.killTweensOf(flowers),
  };
}