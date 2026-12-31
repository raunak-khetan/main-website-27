"use client";

import React from "react";
import "./Ribbon.css";

/**
 * Shared exact ribbon path strings matching Figma `Elements / Cards -> Ribbon (vector)`
 * and `Mobile / Elements -> Night sky` (`step_128.png`, `step_148.png`, `step_158.png`).
 */
export const DESKTOP_RIBBON_PATH =
  "M 1490 258 C 1345 316, 1210 404, 1025 364 C 835 322, 650 282, 465 368 C 312 438, 224 504, 168 594";

export const MOBILE_RIBBON_PATH =
  "M 412 216 C 304 242, 178 264, 166 364 C 154 468, 300 508, 270 622 C 242 718, 126 734, 48 764";

/* Dense diagonal red pixel fragments scattering out of the ribbon's square-cut tip (step_128 & step_158) */
const DESKTOP_PIXELS = [
  { x: 158, y: 589, s: 11, o: 1 },
  { x: 170, y: 597, s: 8, o: 0.96 },
  { x: 147, y: 596, s: 9, o: 0.98 },
  { x: 156, y: 604, s: 8, o: 0.95 },
  { x: 141, y: 608, s: 7, o: 0.9 },
  { x: 162, y: 613, s: 6.5, o: 0.85 },
  { x: 135, y: 619, s: 6, o: 0.8 },
  { x: 149, y: 622, s: 6, o: 0.78 },
  { x: 127, y: 627, s: 5, o: 0.65 },
];

const MOBILE_PIXELS = [
  { x: 40, y: 758, s: 9.5, o: 1 },
  { x: 27, y: 763, s: 8.5, o: 0.95 },
  { x: 35, y: 774, s: 7.5, o: 0.9 },
  { x: 18, y: 770, s: 6.5, o: 0.84 },
  { x: 23, y: 782, s: 6, o: 0.74 },
  { x: 12, y: 784, s: 5, o: 0.58 },
];

export function Ribbon() {
  return (
    <>
      {/* Desktop Ribbon (svg.cd-rib) */}
      <svg
        className="cards-ribbon-desktop cd-rib"
        viewBox="0 0 1440 720"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ribGradD" x1="1490" y1="258" x2="168" y2="594" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E62A3E" />
            <stop offset="48%" stopColor="#D82538" />
            <stop offset="100%" stopColor="#C11A2D" />
          </linearGradient>
        </defs>

        <path
          id="cdRibbonPathShadow"
          d={DESKTOP_RIBBON_PATH}
          stroke="#5E131C"
          strokeWidth="26"
          strokeLinecap="butt"
          opacity="0.42"
        />
        <path
          id="cdRibbonPathDesktop"
          d={DESKTOP_RIBBON_PATH}
          stroke="url(#ribGradD)"
          strokeWidth="21"
          strokeLinecap="butt"
        />
        <path
          id="cdRibbonHighlightDesktop"
          d={DESKTOP_RIBBON_PATH}
          stroke="#FE6D5A"
          strokeWidth="2.5"
          strokeLinecap="butt"
          opacity="0.22"
        />

        <g id="cdRibbonPixelsDesktop">
          {DESKTOP_PIXELS.map((p, idx) => (
            <rect
              key={idx}
              className="cd-rib-pixel"
              x={p.x}
              y={p.y}
              width={p.s}
              height={p.s}
              fill={idx % 3 === 0 ? "#E62B40" : "#D82538"}
              opacity={p.o}
            />
          ))}
        </g>
      </svg>

      {/* Mobile Ribbon (vertical S-curve from upper-right to bottom-left) */}
      <svg
        className="cards-ribbon-mobile cd-rib-mobile"
        viewBox="0 0 390 844"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ribGradM" x1="412" y1="216" x2="48" y2="764" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E62A3E" />
            <stop offset="50%" stopColor="#D82538" />
            <stop offset="100%" stopColor="#B8192C" />
          </linearGradient>
        </defs>

        <path
          id="cdRibbonPathMobileShadow"
          d={MOBILE_RIBBON_PATH}
          stroke="#5E131C"
          strokeWidth="20"
          strokeLinecap="butt"
          opacity="0.42"
        />
        <path
          id="cdRibbonPathMobile"
          d={MOBILE_RIBBON_PATH}
          stroke="url(#ribGradM)"
          strokeWidth="16"
          strokeLinecap="butt"
        />
        <path
          id="cdRibbonHighlightMobile"
          d={MOBILE_RIBBON_PATH}
          stroke="#FE6D5A"
          strokeWidth="2"
          strokeLinecap="butt"
          opacity="0.22"
        />

        <g id="cdRibbonPixelsMobile">
          {MOBILE_PIXELS.map((p, idx) => (
            <rect
              key={idx}
              className="cd-rib-pixel"
              x={p.x}
              y={p.y}
              width={p.s}
              height={p.s}
              fill={idx % 2 === 0 ? "#E62B40" : "#D82538"}
              opacity={p.o}
            />
          ))}
        </g>
      </svg>
    </>
  );
}
