"use client";

import React from "react";
import "./CardArtwork.css";

/* Helper to build radial ray wedge paths around center (cx, cy) */
function makeSunburstWedges(
  cx,
  cy,
  radius,
  count,
  halfWidthDeg
) {
  return Array.from({ length: count }, (_, i) => {
    const centerDeg = (i * 360) / count;
    const a1 = ((centerDeg - halfWidthDeg) * Math.PI) / 180;
    const a2 = ((centerDeg + halfWidthDeg) * Math.PI) / 180;
    const x1 = +(cx + Math.cos(a1) * radius).toFixed(2);
    const y1 = +(cy + Math.sin(a1) * radius).toFixed(2);
    const x2 = +(cx + Math.cos(a2) * radius).toFixed(2);
    const y2 = +(cy + Math.sin(a2) * radius).toFixed(2);
    return `M${cx},${cy} L${x1},${y1} L${x2},${y2} Z`;
  });
}

/* Quarter-circle corner sunburst arc lines matching Figma Desktop Card back close-up (step_126.png) */
function CornerFan({ transform }) {
  const spokes = [12, 26, 40, 54, 68, 80];
  return (
    <g transform={transform}>
      <path d="M 13 55 A 42 42 0 0 0 55 13" fill="#0B1848" opacity="0.55" />
      <path d="M 13 55 A 42 42 0 0 0 55 13" stroke="#E0BD67" strokeWidth="1.45" fill="none" />
      <path d="M 13 49 A 36 36 0 0 0 49 13" stroke="#C9A047" strokeWidth="0.95" fill="none" />
      <path d="M 13 27 A 14 14 0 0 0 27 13 L 13 13 Z" fill="#E3C069" />
      {spokes.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = +(13 + Math.cos(rad) * 14).toFixed(2);
        const y1 = +(13 + Math.sin(rad) * 14).toFixed(2);
        const x2 = +(13 + Math.cos(rad) * 36).toFixed(2);
        const y2 = +(13 + Math.sin(rad) * 36).toFixed(2);
        return (
          <line
            key={deg}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#E7C97A"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

/* Gold corner bullseye used on both Desktop & Mobile cream card fronts */
function CornerBullseye({ cx, cy }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="5.5" fill="none" stroke="#C89E44" strokeWidth="0.95" />
      <circle cx={cx} cy={cy} r="3.4" fill="none" stroke="#C89E44" strokeWidth="0.7" />
      <circle cx={cx} cy={cy} r="1.9" fill="#BA8E36" />
    </g>
  );
}

/* Top & Bottom ornament (— · ◆ · —) matching Figma card fronts */
function EdgeDiamondOrnament({ cx, y, span = 44 }) {
  return (
    <g>
      <line x1={cx - span} y1={y} x2={cx - 14} y2={y} stroke="#C89E44" strokeWidth="0.8" opacity="0.82" />
      <circle cx={cx - 9} cy={y} r="1.5" fill="#BA8E36" />
      <path d={`M${cx},${y - 7.5} L${cx + 4.4},${y} L${cx},${y + 7.5} L${cx - 4.4},${y} Z`} fill="#BA8E36" />
      <circle cx={cx + 9} cy={y} r="1.5" fill="#BA8E36" />
      <line x1={cx + 14} y1={y} x2={cx + span} y2={y} stroke="#C89E44" strokeWidth="0.8" opacity="0.82" />
    </g>
  );
}

/**
 * Desktop Card Back (273.68 x 400) — exact recreation of Figma `Elements / Cards -> Card back` (step_126.png):
 * - 28 alternating royal-blue rays (7 per 90° quadrant) that drift against pointer
 * - 4 faint concentric ring hairlines
 * - 4 corner quarter-circle gold art-deco sunburst fans
 * - Double gold outer border + elongated N/S cardinal needle diamonds + E/W border diamonds
 * - Nested double gold diamond rotated 45° housing 4 interlocking gold puzzle quadrants
 *   with 4-way rotational symmetry clipped cleanly inside the inner diamond!
 */
export function DesktopCardBack({ uid }) {
  const w = 273.68;
  const h = 400;
  const cx = w / 2;
  const cy = h / 2;
  const wedges = makeSunburstWedges(cx, cy, 340, 28, 3.25);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id={`db-clip-${uid}`}>
          <rect x="13" y="13" width={w - 26} height={h - 26} rx="5" />
        </clipPath>
        <clipPath id={`db-diamond-clip-${uid}`}>
          <path d={`M${cx},152 L184.84,${cy} L${cx},248 L88.84,${cy} Z`} />
        </clipPath>
        <linearGradient id={`db-bg-${uid}`} x1="0" y1="0" x2={w} y2={h} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B3E9E" />
          <stop offset="50%" stopColor="#143083" />
          <stop offset="100%" stopColor="#0E2161" />
        </linearGradient>
        <radialGradient id={`db-vig-${uid}`} cx="50%" cy="50%" r="65%">
          <stop offset="0%" stopColor="#3B6BE0" stopOpacity="0.26" />
          <stop offset="70%" stopColor="#0E2261" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#071238" stopOpacity="0.62" />
        </radialGradient>
        <linearGradient id={`db-gold-${uid}`} x1="80" y1="140" x2="195" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2D785" />
          <stop offset="48%" stopColor="#D1A647" />
          <stop offset="100%" stopColor="#9C7122" />
        </linearGradient>
        <linearGradient id={`db-puzzle-${uid}`} x1="92" y1="158" x2="180" y2="242" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EAC972" />
          <stop offset="52%" stopColor="#C89B3F" />
          <stop offset="100%" stopColor="#996E1F" />
        </linearGradient>
      </defs>

      {/* Outer royal-blue rounded card shell */}
      <rect x="0" y="0" width={w} height={h} rx="15" fill={`url(#db-bg-${uid})`} />

      {/* 28 alternating blue rays + 4 concentric arched hairlines (drifts against pointer) */}
      <g clipPath={`url(#db-clip-${uid})`}>
        <g className="card-rays-drift">
          {wedges.map((d, i) => (
            <path
              key={i}
              d={d}
              fill={i % 2 === 0 ? "#2452CC" : "#0A1A4E"}
              opacity={i % 2 === 0 ? 0.56 : 0.44}
            />
          ))}
          <circle cx={cx} cy={cy} r="78" fill="none" stroke="#85A7F5" strokeWidth="0.65" opacity="0.2" />
          <circle cx={cx} cy={cy} r="108" fill="none" stroke="#85A7F5" strokeWidth="0.65" opacity="0.16" />
          <circle cx={cx} cy={cy} r="142" fill="none" stroke="#85A7F5" strokeWidth="0.65" opacity="0.12" />
          <circle cx={cx} cy={cy} r="176" fill="none" stroke="#85A7F5" strokeWidth="0.6" opacity="0.09" />
        </g>
        <rect x="13" y="13" width={w - 26} height={h - 26} fill={`url(#db-vig-${uid})`} />

        {/* Corner art-deco sunburst fans */}
        <CornerFan />
        <CornerFan transform={`translate(${w}, 0) scale(-1, 1)`} />
        <CornerFan transform={`translate(0, ${h}) scale(1, -1)`} />
        <CornerFan transform={`translate(${w}, ${h}) scale(-1, -1)`} />
      </g>

      {/* Double thin gold outer borders */}
      <rect x="6.5" y="6.5" width={w - 13} height={h - 13} rx="10" stroke={`url(#db-gold-${uid})`} strokeWidth="1.6" />
      <rect x="11" y="11" width={w - 22} height={h - 22} rx="7" stroke="#E0BD67" strokeWidth="1.15" />
      <rect x="15" y="15" width={w - 30} height={h - 30} rx="4.5" stroke="#B78D35" strokeWidth="0.65" opacity="0.8" />

      {/* Center vertical & horizontal fine gold hairlines */}
      <line x1={cx} y1="15" x2={cx} y2={h - 15} stroke="#E4C16B" strokeWidth="1.35" opacity="0.92" />
      <line x1="15" y1={cy} x2={w - 15} y2={cy} stroke="#E4C16B" strokeWidth="0.65" opacity="0.38" />

      {/* Nested double gold center diamond */}
      <path
        d={`M${cx},112 L222,${cy} L${cx},288 L51.68,${cy} Z`}
        fill="#0E2059"
        fillOpacity="0.88"
        stroke={`url(#db-gold-${uid})`}
        strokeWidth="2.9"
      />
      <path
        d={`M${cx},122 L212,${cy} L${cx},278 L61.68,${cy} Z`}
        fill="none"
        stroke="#E4C470"
        strokeWidth="1.3"
      />
      <path
        d={`M${cx},132 L202,${cy} L${cx},268 L71.68,${cy} Z`}
        fill="#12286E"
        stroke="#C5983C"
        strokeWidth="1.3"
      />

      {/* Four faceted gold cardinal diamonds at 12, 3, 6, 9 o'clock */}
      <g>
        <path d={`M${cx},82 L${cx + 5.8},112 L${cx},136 L${cx - 5.8},112 Z`} fill={`url(#db-gold-${uid})`} />
        <path d={`M${cx},82 L${cx + 5.8},112 L${cx},112 Z`} fill="#F7E098" opacity="0.55" />
        <path d={`M${cx},264 L${cx + 5.8},288 L${cx},318 L${cx - 5.8},288 Z`} fill={`url(#db-gold-${uid})`} />
        <path d={`M${cx},318 L${cx - 5.8},288 L${cx},288 Z`} fill="#7A5618" opacity="0.45" />
        <path d={`M32,${cy} L49,${cy - 8.5} L62,${cy} L49,${cy + 8.5} Z`} fill={`url(#db-gold-${uid})`} />
        <path d={`M${w - 32},${cy} L${w - 49},${cy - 8.5} L${w - 62},${cy} L${w - 49},${cy + 8.5} Z`} fill={`url(#db-gold-${uid})`} />
      </g>

      {/* 4 Interlocking Gold Puzzle Pieces clipped into the inner rotated diamond (4-way rotational symmetry matching step_126.png) */}
      <g clipPath={`url(#db-diamond-clip-${uid})`} stroke="#2D1D08" strokeWidth="1.2" strokeLinejoin="round">
        {/* Top-Left quadrant: indented top-right vertical, indented bottom-left horizontal */}
        <path
          d={`M${cx - 60},${cy - 60} L${cx},${cy - 60}
              L${cx},${cy - 28} C${cx - 10},${cy - 28} ${cx - 10},${cy - 14} ${cx},${cy - 14}
              L${cx},${cy} L${cx - 14},${cy}
              C${cx - 14},${cy - 10} ${cx - 28},${cy - 10} ${cx - 28},${cy}
              L${cx - 60},${cy} Z`}
          fill={`url(#db-puzzle-${uid})`}
        />
        {/* Top-Right quadrant: tab going LEFT into TL, tab going DOWN into BR */}
        <path
          d={`M${cx},${cy - 60} L${cx + 60},${cy - 60} L${cx + 60},${cy}
              L${cx + 28},${cy} C${cx + 28},${cy + 10} ${cx + 14},${cy + 10} ${cx + 14},${cy}
              L${cx},${cy} L${cx},${cy - 14}
              C${cx - 10},${cy - 14} ${cx - 10},${cy - 28} ${cx},${cy - 28} Z`}
          fill={`url(#db-puzzle-${uid})`}
        />
        {/* Bottom-Right quadrant: indented top-right horizontal, indented bottom-right vertical */}
        <path
          d={`M${cx},${cy} L${cx + 14},${cy}
              C${cx + 14},${cy + 10} ${cx + 28},${cy + 10} ${cx + 28},${cy}
              L${cx + 60},${cy} L${cx + 60},${cy + 60} L${cx},${cy + 60}
              L${cx},${cy + 28} C${cx + 10},${cy + 28} ${cx + 10},${cy + 14} ${cx},${cy + 14} Z`}
          fill={`url(#db-puzzle-${uid})`}
        />
        {/* Bottom-Left quadrant: tab going UP into TL, tab going RIGHT into BR */}
        <path
          d={`M${cx - 60},${cy} L${cx - 28},${cy}
              C${cx - 28},${cy - 10} ${cx - 14},${cy - 10} ${cx - 14},${cy}
              L${cx},${cy} L${cx},${cy + 14}
              C${cx + 10},${cy + 14} ${cx + 10},${cy + 28} ${cx},${cy + 28}
              L${cx},${cy + 60} L${cx - 60},${cy + 60} Z`}
          fill={`url(#db-puzzle-${uid})`}
        />
      </g>
      {/* Crisp bevel rim around the clipped diamond puzzle */}
      <path
        d={`M${cx},152 L184.84,${cy} L${cx},248 L88.84,${cy} Z`}
        fill="none"
        stroke="#F5DE96"
        strokeWidth="1.1"
        opacity="0.85"
      />
    </svg>
  );
}

/**
 * Desktop Card Front (273.68 x 400) — exact recreation of Figma `Card front / Claim|Your|Event|Card` (step_126.png)
 */
export function DesktopCardFront({ word, uid }) {
  const w = 273.68;
  const h = 400;
  const cx = w / 2;
  const cy = h / 2;
  const wedges = makeSunburstWedges(cx, cy, 320, 18, 5.2);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id={`df-clip-${uid}`}>
          <rect x="11" y="11" width={w - 22} height={h - 22} rx="9" />
        </clipPath>
        <radialGradient id={`df-cream-${uid}`} cx="50%" cy="48%" r="72%">
          <stop offset="0%" stopColor="#FFF8E2" />
          <stop offset="68%" stopColor="#F4E7C1" />
          <stop offset="100%" stopColor="#E6D5A4" />
        </radialGradient>
      </defs>

      {/* Outer deep royal-blue frame */}
      <rect x="0" y="0" width={w} height={h} rx="15" fill="#18368E" />
      <rect x="3" y="3" width={w - 6} height={h - 6} rx="13" fill="none" stroke="#2D52BC" strokeWidth="0.7" opacity="0.45" />

      {/* Cream parchment sunburst face */}
      <g clipPath={`url(#df-clip-${uid})`}>
        <rect x="11" y="11" width={w - 22} height={h - 22} fill={`url(#df-cream-${uid})`} />
        {wedges.map((d, i) => (
          <path key={i} d={d} fill="#E4D2A0" opacity="0.33" />
        ))}

        {/* Faint concentric diamond hairlines */}
        <path
          d={`M${cx},44 L${w - 24},${cy} L${cx},${h - 44} L24,${cy} Z`}
          fill="none"
          stroke="#CBB887"
          strokeWidth="0.8"
          opacity="0.55"
        />
        <path
          d={`M${cx},72 L${w - 44},${cy} L${cx},${h - 72} L44,${cy} Z`}
          fill="none"
          stroke="#CBB887"
          strokeWidth="0.65"
          opacity="0.4"
        />
      </g>

      {/* Clean single thin inner royal-blue border matching step_126.png */}
      <rect x="11" y="11" width={w - 22} height={h - 22} rx="9" stroke="#18368E" strokeWidth="1.25" />

      {/* Semicircular royal-blue notches on left & right midpoints */}
      <circle cx="9.5" cy={cy} r="10.5" fill="#18368E" />
      <circle cx={w - 9.5} cy={cy} r="10.5" fill="#18368E" />

      {/* Corner gold bullseye circles */}
      <CornerBullseye cx={27} cy={27} />
      <CornerBullseye cx={w - 27} cy={27} />
      <CornerBullseye cx={27} cy={h - 27} />
      <CornerBullseye cx={w - 27} cy={h - 27} />

      {/* Top and Bottom diamond ornaments */}
      <EdgeDiamondOrnament cx={cx} y={29} />
      <EdgeDiamondOrnament cx={cx} y={h - 29} />

      {/* Centered Fraunces 700 deep navy word */}
      <text
        className={word === "Card" ? undefined : "card-front-word--stacked"}
        x={cx}
        y={cy + 16}
        textAnchor="middle"
        fill="#102460"
        style={{
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontWeight: 700,
          fontSize: word === "Claim" || word === "Event" ? "49px" : "50px",
          letterSpacing: "-0.02em",
        }}
      >
        {word}
      </text>
    </svg>
  );
}

/**
 * Mobile Card Back (258 x 376) — EXACT recreation of Figma `Mobile / Elements -> Card / Back` (step_144.png):
 * - Bright royal blue (#1C4BE0) with crisp white line art
 * - Rounded double outer border with 4 corner circles on the inner frame
 * - Top & bottom square boxes centered on inner border, each holding a white circle
 * - 3 small white circles down each upper & lower side margin (12 total)
 * - Diagonal corner X-lines converging cleanly through the inner corners
 * - Nested central double diamond + top/bottom overlapping small diamonds
 * - Central double concentric circle containing a clean Archimedean spiral!
 */
export function MobileCardBack() {
  const w = 258;
  const h = 376;
  const cx = w / 2;
  const cy = h / 2;

  /* Smooth Archimedean spiral centered at (cx, cy) */
  const spiralD = (() => {
    const pts = [];
    const turns = 3.25;
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * turns * Math.PI * 2;
      const r = 1.5 + t * 38;
      const x = +(cx + Math.cos(angle) * r).toFixed(2);
      const y = +(cy + Math.sin(angle) * r).toFixed(2);
      pts.push(i === 0 ? `M${x},${y}` : `L${x},${y}`);
    }
    return pts.join(" ");
  })();

  const sideYs = [72, 102, 132, 244, 274, 304];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Bright royal-blue background */}
      <rect x="0" y="0" width={w} height={h} rx="14" fill="#1B4BE2" />
      {/* Double crisp white outer borders */}
      <rect x="6" y="6" width={w - 12} height={h - 12} rx="10" stroke="#FFFFFF" strokeWidth="1.9" />
      <rect x="13" y="13" width={w - 26} height={h - 26} rx="6" stroke="#FFFFFF" strokeWidth="1.25" />

      {/* Diagonal X-lines corner to corner */}
      <line x1="16" y1="16" x2={w - 16} y2={h - 16} stroke="#FFFFFF" strokeWidth="1.1" />
      <line x1={w - 16} y1="16" x2="16" y2={h - 16} stroke="#FFFFFF" strokeWidth="1.1" />

      {/* Nested central double diamond */}
      <path d={`M${cx},58 L${w - 26},${cy} L${cx},${h - 58} L26,${cy} Z`} stroke="#FFFFFF" strokeWidth="1.35" />
      <path d={`M${cx},78 L${w - 42},${cy} L${cx},${h - 78} L42,${cy} Z`} stroke="#FFFFFF" strokeWidth="1.15" />

      {/* Horizontal tie line across diamond waist */}
      <line x1="26" y1={cy} x2={w - 26} y2={cy} stroke="#FFFFFF" strokeWidth="1" opacity="0.85" />

      {/* Small top & bottom overlapping diamonds */}
      <path d={`M${cx},78 L${cx + 8},88 L${cx},98 L${cx - 8},88 Z`} fill="#1B4BE2" stroke="#FFFFFF" strokeWidth="1.15" />
      <path
        d={`M${cx},${h - 98} L${cx + 8},${h - 88} L${cx},${h - 78} L${cx - 8},${h - 88} Z`}
        fill="#1B4BE2"
        stroke="#FFFFFF"
        strokeWidth="1.15"
      />

      {/* Top & bottom centered square boxes containing a circle */}
      <rect x={cx - 19} y="13" width="38" height="36" fill="#1B4BE2" stroke="#FFFFFF" strokeWidth="1.25" />
      <circle cx={cx} cy="31" r="8.5" stroke="#FFFFFF" strokeWidth="1.3" />
      <rect x={cx - 19} y={h - 49} width="38" height="36" fill="#1B4BE2" stroke="#FFFFFF" strokeWidth="1.25" />
      <circle cx={cx} cy={h - 31} r="8.5" stroke="#FFFFFF" strokeWidth="1.3" />

      {/* 4 corner circles nestled on inner border corners */}
      {[
        [18, 18],
        [w - 18, 18],
        [18, h - 18],
        [w - 18, h - 18],
      ].map(([x, y], idx) => (
        <circle key={idx} cx={x} cy={y} r="5.5" fill="#1B4BE2" stroke="#FFFFFF" strokeWidth="1.1" />
      ))}

      {/* 3 small white circles down upper and lower margins (6 per side, 12 total) */}
      {sideYs.map((y, idx) => (
        <g key={idx}>
          <circle cx="33" cy={y} r="3.4" stroke="#FFFFFF" strokeWidth="1.15" />
          <circle cx={w - 33} cy={y} r="3.4" stroke="#FFFFFF" strokeWidth="1.15" />
        </g>
      ))}

      {/* Central double concentric circle + clean continuous spiral */}
      <circle cx={cx} cy={cy} r="52" fill="#1B4BE2" stroke="#FFFFFF" strokeWidth="1.3" />
      <circle cx={cx} cy={cy} r="46" stroke="#FFFFFF" strokeWidth="1.1" />
      <path d={spiralD} stroke="#FFFFFF" strokeWidth="1.35" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * Mobile Card Front (258 x 376) — exact recreation of Figma `Mobile / Elements -> Card / Claim|Your|Event|Card`
 */
export function MobileCardFront({
  word,
  isFinal = false,
  uid,
}



) {
  const w = 258;
  const h = 376;
  const cx = w / 2;
  const cy = h / 2;
  const wedges = makeSunburstWedges(cx, cy, 300, 18, 5.2);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id={`mf-clip-${uid}`}>
          <rect x="11" y="11" width={w - 22} height={h - 22} rx="9" />
        </clipPath>
        <radialGradient id={`mf-cream-${uid}`} cx="50%" cy="46%" r="74%">
          <stop offset="0%" stopColor="#FFF8E2" />
          <stop offset="68%" stopColor="#F4E7C1" />
          <stop offset="100%" stopColor="#E6D5A4" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width={w} height={h} rx="14" fill="#18368E" />
      <g clipPath={`url(#mf-clip-${uid})`}>
        <rect x="11" y="11" width={w - 22} height={h - 22} fill={`url(#mf-cream-${uid})`} />
        {wedges.map((d, i) => (
          <path key={i} d={d} fill="#E4D2A0" opacity="0.34" />
        ))}
        <path
          d={`M${cx},44 L${w - 22},${cy} L${cx},${h - 44} L22,${cy} Z`}
          fill="none"
          stroke="#CBB887"
          strokeWidth="0.75"
          opacity="0.52"
        />
      </g>

      <rect x="11" y="11" width={w - 22} height={h - 22} rx="9" stroke="#18368E" strokeWidth="1.25" />

      {/* Side semicircular royal-blue notches */}
      <circle cx="9.5" cy={cy} r="10" fill="#18368E" />
      <circle cx={w - 9.5} cy={cy} r="10" fill="#18368E" />

      {/* Corner bullseyes */}
      <CornerBullseye cx={26} cy={26} />
      <CornerBullseye cx={w - 26} cy={26} />
      <CornerBullseye cx={26} cy={h - 26} />
      <CornerBullseye cx={w - 26} cy={h - 26} />

      {/* Top & bottom ornaments */}
      <EdgeDiamondOrnament cx={cx} y={28} span={40} />
      <EdgeDiamondOrnament cx={cx} y={h - 28} span={40} />

      {/* Word shifted slightly higher in top strip for generous clearance in vertical mobile stack */}
      <text
        x={cx}
        y={isFinal ? 114 : 88}
        textAnchor="middle"
        fill="#102460"
        style={{
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontWeight: 700,
          fontSize: "48px",
          letterSpacing: "-0.02em",
        }}
      >
        {word}
      </text>

      {isFinal && (
        <g>
          <text
            x={cx}
            y="174"
            textAnchor="middle"
            fill="#102460"
            style={{
              fontFamily: "var(--font-bricolage), var(--font-dm-sans), sans-serif",
              fontWeight: 800,
              fontSize: "20px",
              letterSpacing: "0.02em",
            }}
          >
            4 DAYS OF
          </text>
          <text
            x={cx}
            y="198"
            textAnchor="middle"
            fill="#102460"
            style={{
              fontFamily: "var(--font-bricolage), var(--font-dm-sans), sans-serif",
              fontWeight: 800,
              fontSize: "20px",
              letterSpacing: "0.02em",
            }}
          >
            MADNESS
          </text>

          <text
            x={cx}
            y="228"
            textAnchor="middle"
            fill="#102460"
            style={{
              fontFamily: "var(--font-bricolage), var(--font-dm-sans), sans-serif",
              fontWeight: 500,
              fontSize: "13.2px",
            }}
          >
            Get to witness pronites,
          </text>
          <text
            x={cx}
            y="247"
            textAnchor="middle"
            fill="#102460"
            style={{
              fontFamily: "var(--font-bricolage), var(--font-dm-sans), sans-serif",
              fontWeight: 500,
              fontSize: "13.2px",
            }}
          >
            competitions, events and
          </text>
          <text
            x={cx}
            y="266"
            textAnchor="middle"
            fill="#102460"
            style={{
              fontFamily: "var(--font-bricolage), var(--font-dm-sans), sans-serif",
              fontWeight: 500,
              fontSize: "13.2px",
            }}
          >
            stalls, all on one card.
          </text>

          <text
            x={cx}
            y="302"
            textAnchor="middle"
            fill="#102460"
            style={{
              fontFamily: "var(--font-bricolage), var(--font-dm-sans), sans-serif",
              fontWeight: 600,
              fontSize: "10.6px",
              letterSpacing: "0.14em",
            }}
          >
            04–07 FEB · IIT GUWAHATI
          </text>
        </g>
      )}
    </svg>
  );
}
