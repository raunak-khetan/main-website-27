/*
    1. Media     image names and the YouTube link
    2. Fonts
    3. Text
    4. Colours
    5. Timing and feel
*/

import localFont from "next/font/local";

/* ============================ 1. MEDIA ============================ */


export const MEDIA = {
  // The part after youtu.be/ in the video link
  youtubeId: "xsxBaj4Ebog",

  // Still picture of the aftermovie. This is the photo that folds open. Wide, at least 1600 px
  poster: "/images/About/Aftermovie-poster.jpg",

  // Cut-outs with a transparent background
  flowerSalmon: "/images/About/flower-salmon.png", // top right, behind
  flowerPink: "/images/About/flower-pink.png", // top right, in front
  leaf1: "/images/About/leaf1.png",
  leaf2: "/images/About/leaf2.png",
  leaf3: "/images/About/leaf3.png",

  // Blue buds from the hero. Each has a few possible places: the first one that exists is used.
  // Once they show up, you can delete the other lines
  budLeft: [
    "/images/hero/flowers/budL_lit.svg",
    "/images/hero/budL_lit.svg",
    "/images/hero/flowers/budL_lit.webp",
    "/images/hero/budL_lit.webp",
  ],
  budRight: [
    "/images/hero/flowers/budR_lit.svg",
    "/images/hero/budR_lit.svg",
    "/images/hero/flowers/budR_lit.webp",
    "/images/hero/budR_lit.webp",
  ],
};

/* ============================ 2. FONTS ============================ */


// Title: "ABOUT ALCHERINGA"
const display = localFont({
  src: "../../../public/fonts/Fraunces_72pt-Regular.ttf",
  variable: "--font-display",
});

// Paragraph and blue tag
const body = localFont({
  src: "../../../public/fonts/Inter_28pt-Medium.ttf",
  variable: "--font-body",
});

export const FONTS = `${display.variable} ${body.variable}`;

/* ============================ 3. TEXT ============================ */

export const TITLE = ["ABOUT", "ALCHERINGA"]; // one entry = one line

// One entry = one line on screen. Every line is stretched to the full width, except the last
export const LINES = [
  "Alcheringa is IIT Guwahati’s",
  "annual cultural fest and the biggest in Northeast",
  "India, drawing students, artists and crowds from",
  "everywhere. Over four sleepless days, Pronites",
  "shake the grounds, Competitions get fierce, Events",
  "run back to back and Stalls keep the whole",
  "campus loud and alive.",
];

// These shuffle their letters. Write them exactly as in LINES
export const HIGHLIGHT_WORDS = ["Pronites", "Competitions", "Events", "Stalls"];

// The blue tag that follows the cursor over the video
export const TAG_TEXT = "Watch Alcheringa Aftermovie ’26";

/* ============================ 4. COLOURS ============================ */

export const COLORS = {
  heroYellow: "#f6e562", // the yellow the hero ends on
  yellow: "#fccb4e", // the yellow of this section
  title: "#370556",
  titleOnPurple: "#fdf0cf",
  circle: "#370556",
  ribbon: "#d82538",
};

/* ============================ 5. TIMING AND FEEL ============================ */

// The whole section is one timeline from 0 to 100. Each step is [start, end].
// The paragraph is gone before the photo opens, so the video can never open while the words are still leaving.
export const STEP = {
  copyIn: [0, 24], // step 0: paragraph lands, word by word
  copyOut: [34, 46], // step 1: paragraph leaves, line by line
  circleCover: [48, 57], // step 2: quick change from yellow to purple, just before the video
  photoOpen: [56, 90], // step 3: photo opens into the video
};

export const HOLD_SECONDS = 1; // the page waits this long after the paragraph lands. 0 = no wait. Figma says 2.5
export const FOLLOW = 5; // how quickly the animation follows the scroll. Lower = softer
export const MAX_SPEED = 24; // top speed in timeline units per second. Lower = slower on fast scrolls
export const LEAD = 14; // how far the scroll may run ahead before it has to wait

export const FOLD_STRENGTH = 0.25; // cloth effect. 0 = flat, 0.4 = extreme
export const PHOTO_DEPTH = 1.1; // how far the photo and video follow the cursor, in vw
export const TITLE_BOLDNESS = 0.018; // thickens the title, in em. 0 if you use a bold font file

// How far each other layer follows the cursor is set in AboutSection.js:
//   data-depth = distance in vw,  data-lag = delay (higher = later)
// The scroll length is h-[520vh] on the <section> in AboutSection.js.