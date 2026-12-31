import localFont from "next/font/local";

export const repra = localFont({ src: "./fonts/Repra.otf", weight: "400", variable: "--fq-font-display", display: "block" });
export const bricolage = localFont({ src: "./fonts/Bricolage.ttf", weight: "200 800", variable: "--fq-font-body", display: "block", declarations: [{ prop: "font-stretch", value: "75% 100%" }] });
export const inter = localFont({ src: "./fonts/Inter-400.woff2", weight: "400", variable: "--fq-font-answer", display: "block" });
