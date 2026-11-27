import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, theme } from "../theme";

/* ---------- Layer 1: background ---------- */
export const BgMesh: React.FC = () => {
  const frame = useCurrentFrame();
  const d1 = Math.sin(frame / 55) * 60;
  const d2 = Math.cos(frame / 70) * 50;
  const d3 = Math.sin(frame / 90 + 1) * 40;
  const blob = (size: number, color: string, blur: number, pos: React.CSSProperties) => (
    <div style={{ position: "absolute", width: size, height: size, borderRadius: "50%",
      filter: `blur(${blur}px)`, background: `radial-gradient(circle, ${color}, transparent 64%)`, ...pos }} />
  );
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      {blob(1300, `${theme.colors.lavender}cc`, 60, { top: -620 + d2, right: -520 + d1 })}
      {blob(1100, `${theme.colors.blush}b0`, 70, { bottom: -560, left: -480 - d2 })}
      {blob(900, `${theme.colors.lavender}70`, 80, { bottom: 380 + d3, right: -560 })}
      {/* soft white core so the centre always reads "white" */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 42% at 50% 50%, rgba(255,255,255,0.95), transparent 75%)" }} />
    </AbsoluteFill>
  );
};

/* ---------- Layers 4-5: grade, grain, vignette ---------- */
export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundColor: theme.colors.pink, mixBlendMode: "soft-light", opacity: 0.1 }} />
  </AbsoluteFill>
);

const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: NOISE, backgroundSize: "220px",
    backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`, opacity: 0.045, mixBlendMode: "multiply" }} />;
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none",
    background: "radial-gradient(ellipse at center, transparent 58%, rgba(178,102,240,0.16) 100%)" }} />
);

/* ---------- Motion helpers ---------- */
export const useEnter = (delay = 0, cfg: keyof typeof theme.spring = "smooth") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: theme.spring[cfg] });
};

/** Exit progress 0->1 over the last `len` frames before `end`. */
export const useExit = (end: number, len = 10) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [end - len, end], [0, 1], { ...clamp, easing: theme.ease.in });
};

export const Enter: React.FC<{ delay?: number; y?: number; children: React.ReactNode; style?: React.CSSProperties }> =
({ delay = 0, y = 40, children, style }) => {
  const p = useEnter(delay);
  return (
    <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [y, 0])}px) scale(${interpolate(p, [0, 1], [0.94, 1])})`, ...style }}>
      {children}
    </div>
  );
};

/** Arabic-safe word reveal (never splits letters). */
export const WordReveal: React.FC<{ text: string; delay?: number; per?: number; style?: React.CSSProperties; gap?: number; wordStyle?: (i: number) => React.CSSProperties }> =
({ text, delay = 0, per = 3, style, gap = 22, wordStyle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", direction: "rtl", gap, ...style }}>
      {text.split(" ").map((w, i) => {
        const p = spring({ frame: frame - delay - i * per, fps, config: theme.spring.snappy });
        return (
          <span key={i} style={{ display: "inline-block", opacity: p,
            transform: `translateY(${interpolate(p, [0, 1], [46, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1])})`,
            ...(wordStyle ? wordStyle(i) : {}) }}>{w}</span>
        );
      })}
    </div>
  );
};

export const gradText = (bg: string = theme.grad.text): React.CSSProperties => ({
  backgroundImage: bg, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  paddingTop: "0.18em", paddingBottom: "0.1em",
});

/* ---------- Decorative 3D-ish elements ---------- */
/** Depth-of-field orb: always blurred; bigger = closer to camera = more blur. */
export const GlossyOrb: React.FC<{ size: number; x: number; y: number; delay?: number; blur?: number; hue?: "pink" | "violet"; alpha?: number }> =
({ size, x, y, delay = 0, blur = 8, hue = "pink", alpha = 0.9 }) => {
  const frame = useCurrentFrame();
  const p = useEnter(delay, "bouncy");
  const float = Math.sin((frame + delay * 3) / 26) * 14;
  const base = hue === "pink"
    ? "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #FCD3F4 18%, #F07BE3 52%, #C22EC0 85%, #9C1C9F 100%)"
    : "radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E6D3FF 18%, #B98AF8 52%, #8A47E6 85%, #6A2BC4 100%)";
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + float, width: size, height: size,
      borderRadius: "50%", background: base, opacity: p * alpha, filter: `blur(${blur}px)`,
      transform: `scale(${p}) rotate(${frame * 0.4}deg)`,
      boxShadow: `0 ${size * 0.18}px ${size * 0.4}px -${size * 0.1}px ${theme.colors.shadow}, inset -${size * 0.08}px -${size * 0.1}px ${size * 0.2}px rgba(120,20,140,0.25)` }}>
      <div style={{ position: "absolute", left: "18%", top: "12%", width: "34%", height: "20%", borderRadius: "50%",
        background: "rgba(255,255,255,0.85)", filter: `blur(${size * 0.03}px)`, transform: "rotate(-25deg)" }} />
    </div>
  );
};

export const Sparkle: React.FC<{ x: number; y: number; size?: number; delay?: number; color?: string }> =
({ x, y, size = 60, delay = 0, color = theme.colors.pink }) => {
  const frame = useCurrentFrame();
  const t = frame - delay;
  const p = useEnter(delay, "bouncy");
  if (t < 0) return null;
  const tw = 0.75 + 0.25 * Math.sin(t / 7);
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2,
      transform: `scale(${p * tw}) rotate(${t * 1.5}deg)`, opacity: p, filter: `drop-shadow(0 0 ${size * 0.15}px ${color})` }}>
      <path d="M0,-50 C6,-10 10,-6 50,0 C10,6 6,10 0,50 C-6,10 -10,6 -50,0 C-10,-6 -6,-10 0,-50Z" fill={color} />
      <circle r="8" fill="#fff" />
    </svg>
  );
};

/** Glass pill used for captions & service chips. */
export const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.85), rgba(252,240,253,0.7))",
    border: "2px solid rgba(255,255,255,0.95)", borderRadius: 999,
    boxShadow: `0 24px 50px -18px ${theme.colors.shadow}, inset 0 -6px 14px rgba(233,216,248,0.7)`,
    backdropFilter: "blur(12px)", ...style }}>{children}</div>
);
