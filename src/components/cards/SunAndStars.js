"use client";

import React from "react";
import "./SunAndStars.css";

/* Deterministic starfield matching Figma `cards / stars.webp` (1440 x 660) */
const STARS = (() => {
  const palette = ["#FFFFFF", "#FFF5D6", "#F7C6FF", "#D6A8FF", "#FFE596", "#FFFFFF"];
  const list = [];
  let seed = 20270407;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 260; i++) {
    const x = +(rand() * 1440).toFixed(1);
    const y = +(rand() * 720).toFixed(1);
    const big = rand() > 0.91;
    const r = big ? +(1.25 + rand() * 1.4).toFixed(2) : +(0.45 + rand() * 0.95).toFixed(2);
    const o = big ? +(0.6 + rand() * 0.35).toFixed(2) : +(0.24 + rand() * 0.56).toFixed(2);
    const c = palette[Math.floor(rand() * palette.length)];
    list.push({ x, y, r, o, c });
  }
  return list;
})();

export function SunAndStars() {
  const rayCount = 24;
  const rays = Array.from({ length: rayCount }, (_, i) => {
    const a1 = ((i * 360) / rayCount - 3.9) * (Math.PI / 180);
    const a2 = ((i * 360) / rayCount + 3.9) * (Math.PI / 180);
    const cx = 460;
    const cy = 6;
    const len = 500;
    const x1 = +(cx + Math.cos(a1) * len).toFixed(1);
    const y1 = +(cy + Math.sin(a1) * len).toFixed(1);
    const x2 = +(cx + Math.cos(a2) * len).toFixed(1);
    const y2 = +(cy + Math.sin(a2) * len).toFixed(1);
    return `M${cx},${cy} L${x1},${y1} L${x2},${y2} Z`;
  });

  return (
    <>
      <div className="cards-bg-layer" aria-hidden="true" />

      {/* Deterministic purple/gold/white night starfield */}
      <svg
        className="cards-stars"
        viewBox="0 0 1440 720"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="nebulaLeft" cx="18%" cy="42%" r="40%">
            <stop offset="0%" stopColor="#632586" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#1E0026" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nebulaRight" cx="82%" cy="62%" r="42%">
            <stop offset="0%" stopColor="#50157F" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1E0026" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1440" height="720" fill="url(#nebulaLeft)" />
        <rect width="1440" height="720" fill="url(#nebulaRight)" />
        {STARS.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill={s.c} opacity={s.o} />
        ))}
      </svg>

      {/* Sun (vector) — svg#cdSun top-centre, soft feathered concentric glow halo + slowly rotating rays */}
      <div className="cards-sun-wrap" aria-hidden="true">
        <svg
          id="cdSun"
          className="cards-sun-svg"
          viewBox="0 0 920 520"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="sunOuterGlow" cx="460" cy="6" r="440" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFE1B6" stopOpacity="0.72" />
              <stop offset="22%" stopColor="#E9B28B" stopOpacity="0.42" />
              <stop offset="46%" stopColor="#A57774" stopOpacity="0.22" />
              <stop offset="72%" stopColor="#553257" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#1E0026" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="sunMidHalo" cx="460" cy="6" r="225" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFEDD0" stopOpacity="0.62" />
              <stop offset="48%" stopColor="#EBA980" stopOpacity="0.28" />
              <stop offset="82%" stopColor="#8F6068" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#1E0026" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="sunCore" cx="460" cy="24" r="98" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFEAC6" />
              <stop offset="62%" stopColor="#FAC091" />
              <stop offset="88%" stopColor="#EAA47C" />
              <stop offset="100%" stopColor="#DF956F" stopOpacity="0.92" />
            </radialGradient>
            <radialGradient id="sunRayMask" cx="460" cy="6" r="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
              <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
            <mask id="sunRayFade">
              <circle cx="460" cy="6" r="420" fill="url(#sunRayMask)" />
            </mask>
            <filter id="sunSoftBlur" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
            <filter id="sunRayBlur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4.5" />
            </filter>
          </defs>

          {/* Multi-layered soft feathered atmospheric halo (no hard border rings) */}
          <circle cx="460" cy="6" r="440" fill="url(#sunOuterGlow)" />
          <circle cx="460" cy="6" r="225" fill="url(#sunMidHalo)" />

          {/* Soft feathered slowly rotating rays */}
          <g className="cards-sun-rays" mask="url(#sunRayFade)" filter="url(#sunRayBlur)">
            {rays.map((d, i) => (
              <path key={i} d={d} fill="#FFE2BE" />
            ))}
          </g>

          {/* Warm outer feathered bloom around core */}
          <circle cx="460" cy="6" r="108" fill="#FFD1A0" opacity="0.48" filter="url(#sunSoftBlur)" />

          {/* Soft peach-cream sun orb centered on top edge */}
          <circle cx="460" cy="6" r="96" fill="url(#sunCore)" />
        </svg>
      </div>
    </>
  );
}
