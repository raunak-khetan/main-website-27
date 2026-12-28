// Positions come from the Figma frame "Hero / 1 Arrival" (1440 x 720 stage units).
export const IMG = "/images/hero";

export const STAGE = { w: 1440, h: 720, coverH: 784 };
export const SUN = { x: 722, y: 189 };

// wordmark box on the stage
export const TITLE = { x: 345.6, y: 142.6, w: 748.8, h: 234.856 };

// per letter: white base [left%, right%] and face [top%, right%, bottom%, left%] of the title box
const BASE = [
  [0, 85.57], [14.26, 77.1], [22.73, 68.74], [31.09, 58.28], [41.55, 50.15],
  [49.68, 39.66], [60.17, 35.32], [64.51, 22.61], [77.22, 12.46], [87.37, 0],
];
const FACE = [
  [8.8, 85.77, 13.64, 2.28], [8.95, 77.46, 25.99, 14.46], [8.78, 69.14, 32.74, 23.09],
  [8.83, 58.66, 37.48, 31.49], [8.95, 50.52, 40.83, 41.92], [8.99, 39.93, 40.42, 50.04],
  [9.02, 35.71, 39.06, 60.43], [8.95, 23.03, 32.6, 64.91], [8.83, 12.62, 24.95, 77.63],
  [8.77, 1.49, 13.52, 87.53],
];
const W = TITLE.w / 100;
const H = TITLE.h / 100;
export const LETTERS = BASE.map(([l, r], i) => {
  const [ft, fr, fb, fl] = FACE[i];
  return {
    id: i + 1,
    box: { left: l * W, top: 0, width: (100 - l - r) * W, height: TITLE.h },
    face: { left: (fl - l) * W, top: ft * H, width: (100 - fl - fr) * W, height: (100 - ft - fb) * H },
  };
});

export const FLOWERS = [
  { id: "bud-left", side: "left", x: -24, y: 435, w: 133, h: 156 },
  { id: "bud-right", side: "right", x: 1328, y: 431, w: 139, h: 162 },
  { id: "purple-left", side: "left", x: 132, y: 482, w: 235, h: 212 },
  { id: "purple-right", side: "right", x: 1059, y: 480, w: 233, h: 210 },
  { id: "red-left", side: "left", x: -27, y: 518, w: 258, h: 292 },
  { id: "red-right", side: "right", x: 1224, y: 521, w: 246, h: 278 },
  { id: "pink-left", side: "left", x: 215, y: 629, w: 147, h: 147 },
  { id: "pink-right", side: "right", x: 1070, y: 641, w: 149, h: 128 },
];

// Six strings as cubic curves: screen-edge start, two controls, title anchor.
// `edge` says which screen edge the start point is pinned to.
export const STRINGS = [
  { note: 0, edge: "corner", p: [0, 0, 101.5, 225.3, 272, 103.1, 367.7, 163.6] },
  { note: 1, edge: "top", p: [244.8, 0, 363.4, 6.8, 344.7, 245.7, 469.9, 164.7] },
  { note: 2, edge: "left", p: [0, 216, 123.9, 430.6, 247.9, 142.6, 365.6, 247.9] },
  { note: 5, edge: "corner", p: [1440, 0, 1340.3, 189.6, 1166.9, 121.7, 1072.3, 163.6] },
  { note: 4, edge: "top", p: [1195.2, 0, 1073.5, 43, 1096.9, 228, 970.1, 164.7] },
  { note: 3, edge: "right", p: [1440, 216, 1317.9, 388.5, 1190.9, 166.2, 1074.4, 247.9] },
];
