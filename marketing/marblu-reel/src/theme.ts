// Single source of truth: colors, easings, springs, fonts, timeline.
import { Easing } from "remotion";

export const theme = {
  colors: {
    bg: "#FFFFFF",
    bgAlt: "#FCF6FE",
    lavender: "#E9D8F8",
    blush: "#F9D2EE",
    pink: "#F7A8E4",
    hero: "#E04FD3", // magenta-pink, max one glowing element per frame
    violet: "#B266F0",
    ink: "#5B2378", // readable plum for body text
    inkDim: "#9A78B0",
    line: "#C9A6E2",
    glow: "rgba(224, 79, 211, 0.45)",
    shadow: "rgba(178, 102, 240, 0.22)",
  },
  grad: {
    text: "linear-gradient(90deg, #E04FD3 0%, #F49AE4 55%, #FBC8F0 100%)",
    print: "linear-gradient(180deg, #FBC6EC 0%, #F28BD8 55%, #D94FCB 100%)",
    badge: "linear-gradient(160deg, #FF6BF0 0%, #F7B3EE 45%, #FFFFFF 55%, #F36BE6 100%)",
  },
  fonts: {
    display: "LalezarAr, LalezarLat, sans-serif",
    body: "AlexAr, AlexLat, sans-serif",
    script: "Ruqaa, serif",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
    soft: Easing.bezier(0.45, 0, 0.55, 1),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;

// 120 BPM at 30fps -> 15 frames per beat. All cuts land on beats.
export const BEAT = 15;
export const T = {
  sketch: { from: 0, dur: 7 * BEAT }, // 0   - 105
  wire: { from: 7 * BEAT, dur: 8 * BEAT }, // 105 - 225
  print: { from: 15 * BEAT, dur: 13 * BEAT }, // 225 - 420
  photos: { from: 28 * BEAT, dur: 13 * BEAT }, // 420 - 615
  services: { from: 41 * BEAT, dur: 11 * BEAT }, // 615 - 780
  outro: { from: 52 * BEAT, dur: 8 * BEAT }, // 780 - 900
};
export const TOTAL = 60 * BEAT; // 900 frames = 30s


export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
