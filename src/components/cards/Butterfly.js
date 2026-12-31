"use client";

import React from "react";
import "./Butterfly.css";

/**
 * Exact Alcheringa '27 stained-glass butterfly recreated from Figma `Mobile / Elements -> Butterfly`
 * (350% close-up `step_78.png`):
 * - Symmetrical upright V-cupped flapping wings
 * - Smooth rounded outer teardrop wingtips glowing pale cream-yellow (#FFF7C4)
 * - Stained-glass curved mosaic cells transitioning gold -> amber -> burnt orange -> terracotta
 * - Thick dark black outer borders, veins, slender central body, and solid black lower wing tips
 */
function WingCells({ idSuffix }) {
  return (
    <>
      {/* Thick rounded organic black wing silhouette */}
      <path
        d="M49 54
           C48.2 44 45.6 32.5 41.2 22
           C39.2 17 36.2 14.5 34 17.5
           C31.8 20.5 29.8 25.5 26 24.5
           C21.2 23.2 15.8 14.5 11.2 8.8
           C8.2 5.2 6.8 8.6 7.4 16.5
           C8.4 28.5 11.2 42.5 14 55.5
           C16.4 66.5 19.6 76.5 24 81.8
           C27.5 86 33.2 85.4 37.2 79.8
           C42.2 72.8 46.5 63.2 49 54 Z"
        fill="#080304"
      />

      {/* Rounded pale cream-yellow glowing outer wingtip crescent */}
      <path
        d="M11.6 12.2
           C14.8 16.8 19.4 24.2 24.6 26.8
           C23.4 31.2 20 34.4 15.2 34.6
           C11.4 28 10.2 19 11.6 12.2 Z"
        fill={`url(#bfTip-${idSuffix})`}
      />

      {/* Secondary rounded warm yellow-gold inner lobe tip */}
      <path
        d="M35.8 19.6
           C33.8 23.6 31.2 27.2 28 28.4
           C29.4 33.8 32.2 37.6 36.8 37
           C39.2 30.8 37.8 24 35.8 19.6 Z"
        fill={`url(#bfInnerTip-${idSuffix})`}
      />

      {/* Outer column of curved stained-glass mosaic cells (yellow -> amber -> burnt orange -> terracotta) */}
      <path
        d="M12.6 37.2 C16 37.8 19.8 36.6 23.4 34.2 C25.2 36.6 26.6 39.2 27.8 41.8 C23.2 45 17.8 46.2 14 45 C13.2 42.4 12.8 39.8 12.6 37.2 Z"
        fill="#FFCC49"
      />
      <path
        d="M14.8 47.6 C18.8 48.6 23.8 47.2 28.6 43.8 C30.2 46.2 31.5 48.8 32.6 51.4 C27.6 54.6 21.8 56 16.6 54.2 C15.8 52 15.2 49.8 14.8 47.6 Z"
        fill="#F68E17"
      />
      <path
        d="M17.4 56.8 C22.4 58.2 27.8 56.6 33 53.2 C34.4 55.6 35.4 58 36.2 60.4 C31 63.8 24.8 65 19.6 62.6 C18.6 60.8 17.9 58.8 17.4 56.8 Z"
        fill="#E5620A"
      />
      <path
        d="M20.6 65 C25 66.6 30.6 65.2 35.8 62.2 C36.6 64.4 37.2 66.6 37.4 69 C32.6 72.8 26.8 74 22.8 71.2 C21.8 69.2 21.1 67.2 20.6 65 Z"
        fill="#CA4305"
      />
      <path
        d="M24.2 73.4 C28 75 32.2 73.8 35.8 71 C35.2 73 34.4 74.8 33.4 76.4 C29.8 78.8 26.4 78 24.2 73.4 Z"
        fill="#8E2604"
      />

      {/* Inner column of rounded stained-glass cells toward central spine */}
      <path
        d="M25.6 30 C28.6 30.6 31.4 29.4 33.6 27.6 C35 30.6 36.2 33.6 37 36.8 C33.8 38.6 30 39 27 37.4 C26.4 35 25.9 32.6 25.6 30 Z"
        fill="#FFCB4C"
      />
      <path
        d="M29.6 40 C33 41 36.2 39.8 39.2 38 C40.4 41 41.4 44 42.2 47 C38.8 48.8 35 49.2 32 47.4 C31.1 45 30.3 42.5 29.6 40 Z"
        fill="#F28512"
      />
      <path
        d="M33.8 50 C37.2 50.8 40.4 49.8 43.2 48 C44 50.8 44.6 53.6 45 56.4 C41.8 58.6 38.4 59 35.8 57.2 C35 54.8 34.4 52.4 33.8 50 Z"
        fill="#DC5608"
      />
      <path
        d="M37.4 59.8 C40.4 60.4 43 59.6 45 58 C44.6 60.8 44 63.6 43.4 66.2 C41 68.6 38.8 68.8 37.6 66.6 C37.4 64.4 37.4 62 37.4 59.8 Z"
        fill="#B63705"
      />

      {/* Inner scalloped ridge cells */}
      <path
        d="M40.4 33.2 C42.6 34.8 44.6 39 46.2 45 C44.4 46 42.4 45.4 41 43.4 C39.8 39.8 39.6 35.8 40.4 33.2 Z"
        fill="#F8A92B"
      />
      <path
        d="M42.8 47.6 C44.6 48 46.2 49.4 47.2 52.4 C45.8 54.2 44.2 54.6 42.8 53.6 C41.8 51.8 41.8 49.4 42.8 47.6 Z"
        fill="#E05C0A"
      />

      {/* Thick rounded dark black radial veins & tip cap */}
      <path
        d="M11.6 12.2 C16.6 25 22.4 45 26 78"
        stroke="#080304"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M25.6 26.8 C29.2 39 33 55 36.2 72.5"
        stroke="#080304"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M36 21.8 C39.6 34.5 42.6 49.2 44.4 64"
        stroke="#080304"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M22.5 79.4 C26 84.4 31.8 84.8 35.8 79 C32.8 77.2 27.6 77 22.5 79.4 Z"
        fill="#080304"
      />
    </>
  );
}

export function Butterfly({ className = "" }) {
  return (
    <div className={`butterfly-wrap ${className}`} aria-hidden="true">
      <div className="butterfly-float">
        <svg
          className="butterfly-body-svg"
          viewBox="0 0 100 92"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="bfGlow" cx="50%" cy="32%" r="50%">
              <stop offset="0%" stopColor="#FFF8CC" stopOpacity="0.95" />
              <stop offset="46%" stopColor="#FFD27A" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FF9D2E" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="bfTip-L" x1="11" y1="12" x2="24" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFCE0" />
              <stop offset="55%" stopColor="#FFF0A6" />
              <stop offset="100%" stopColor="#FFD25A" />
            </linearGradient>
            <linearGradient id="bfInnerTip-L" x1="28" y1="20" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF5BA" />
              <stop offset="100%" stopColor="#F8BD3B" />
            </linearGradient>
            <linearGradient id="bfTip-R" x1="11" y1="12" x2="24" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFCE0" />
              <stop offset="55%" stopColor="#FFF0A6" />
              <stop offset="100%" stopColor="#FFD25A" />
            </linearGradient>
            <linearGradient id="bfInnerTip-R" x1="28" y1="20" x2="38" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF5BA" />
              <stop offset="100%" stopColor="#F8BD3B" />
            </linearGradient>

            <filter id="bfTipBlur" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4.2" />
            </filter>
          </defs>

          {/* Soft golden tip halo behind the flapping wings */}
          <ellipse cx="22" cy="24" rx="19" ry="20" fill="url(#bfGlow)" filter="url(#bfTipBlur)" />
          <ellipse cx="78" cy="24" rx="19" ry="20" fill="url(#bfGlow)" filter="url(#bfTipBlur)" />

          {/* LEFT WING */}
          <g className="butterfly-wing butterfly-wing--left">
            <WingCells idSuffix="L" />
          </g>

          {/* RIGHT WING (exact horizontal mirror) */}
          <g transform="translate(100 0) scale(-1 1)">
            <g className="butterfly-wing butterfly-wing--right">
              <WingCells idSuffix="R" />
            </g>
          </g>

          {/* Slender central black body */}
          <ellipse cx="50" cy="54" rx="2.8" ry="13" fill="#090304" />
          <circle cx="50" cy="40" r="2.6" fill="#090304" />
          <path
            d="M48.8 38.2 C46.6 31.2 44.5 26.5 43.2 24"
            stroke="#090304"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M51.2 38.2 C53.4 31.2 55.5 26.5 56.8 24"
            stroke="#090304"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
