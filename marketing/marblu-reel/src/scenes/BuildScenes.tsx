import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Glass, gradText, Sparkle, useEnter, useExit, WordReveal } from "../components/kit";
import { MODEL, MODEL_TOP, PrintModel, SketchModel, WireModel } from "../components/model";
import { clamp, T, theme } from "../theme";

const BASE_BOTTOM = MODEL.cy + MODEL.s * Math.sin(MODEL.tilt);

const Headline: React.FC<{ text: string; delay?: number; exitAt: number; top?: number; size?: number }> =
({ text, delay = 4, exitAt, top = 330, size = 150 }) => {
  const ex = useExit(exitAt, 9);
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, opacity: 1 - ex,
      transform: `translateY(${-50 * ex}px)`, filter: `blur(${ex * 6}px)` }}>
      <WordReveal text={text} delay={delay} per={4} gap={30}
        style={{ fontFamily: theme.fonts.display, fontSize: size, lineHeight: 1.12 }}
        wordStyle={() => gradText()} />
    </div>
  );
};

const Sub: React.FC<{ text: string; delay: number; exitAt: number; top: number }> = ({ text, delay, exitAt, top }) => {
  const p = useEnter(delay);
  const ex = useExit(exitAt, 8);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", direction: "rtl",
      fontFamily: theme.fonts.body, fontSize: 46, color: theme.colors.inkDim,
      opacity: p * (1 - ex), transform: `translateY(${interpolate(p, [0, 1], [30, 0]) - ex * 30}px)` }}>{text}</div>
  );
};

/* Notebook dot grid, fades in behind the sketch */
const DotGrid: React.FC<{ opacity: number }> = ({ opacity }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity }}>
    <defs>
      <pattern id="dots" width="54" height="54" patternUnits="userSpaceOnUse">
        <circle cx="27" cy="27" r="2.6" fill={theme.colors.line} opacity="0.55" />
      </pattern>
      <radialGradient id="dotMask"><stop offset="0.3" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
      <mask id="dm"><rect width="1080" height="1920" fill="url(#dotMask)" /></mask>
    </defs>
    <rect width="1080" height="1920" fill="url(#dots)" mask="url(#dm)" />
  </svg>
);

/* ============ Scene 1 — the idea (sketch) ============ */
export const SketchScene: React.FC = () => {
  const frame = useCurrentFrame();
  const end = T.sketch.dur;
  const gridIn = interpolate(frame, [0, 20], [0, 1], { ...clamp, easing: theme.ease.out });
  const breathe = 1 + Math.sin(frame / 22) * 0.008;
  const noteP = useEnter(56, "bouncy");
  return (
    <AbsoluteFill>
      <DotGrid opacity={gridIn} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${breathe})`, transformOrigin: `${MODEL.cx}px ${MODEL.cy}px` }}>
        <SketchModel />
      </div>
      {/* handwritten note + arrow */}
      <div style={{ position: "absolute", left: 70, top: 1400, opacity: noteP * (1 - useExit(end, 8)),
        transform: `rotate(-8deg) scale(${interpolate(noteP, [0, 1], [0.7, 1])})`, transformOrigin: "left top" }}>
        <div style={{ fontFamily: theme.fonts.script, fontSize: 76, color: theme.colors.violet, direction: "rtl" }}>فكرتي!</div>
        <svg width={220} height={140} style={{ position: "absolute", left: 120, top: -110 }}>
          <path d="M10,120 C60,110 120,80 170,20" fill="none" stroke={theme.colors.violet} strokeWidth={5} strokeLinecap="round"
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - noteP} />
          <path d="M150,22 L172,18 L168,42" fill="none" stroke={theme.colors.violet} strokeWidth={5} strokeLinecap="round" opacity={noteP} />
        </svg>
      </div>
      <Headline text="عندك فكرة؟" delay={3} exitAt={end} />
      <Sub text="حتى لو بس خربشة على ورقة…" delay={18} exitAt={end} top={540} />
      <Sparkle x={880} y={760} size={70} delay={30} />
    </AbsoluteFill>
  );
};

/* ============ Scene 2 — 3D model (wireframe) ============ */
export const WireScene: React.FC = () => {
  const frame = useCurrentFrame();
  const end = T.wire.dur;
  const sketchFade = interpolate(frame, [0, 22], [1, 0], { ...clamp, easing: theme.ease.out });
  const draw = interpolate(frame, [2, 50], [0, 1], { ...clamp, easing: theme.ease.out });
  const hud = useEnter(40);
  const dia = interpolate(frame, [40, 85], [0, 20], { ...clamp, easing: theme.ease.out });
  const { cx, s: r } = MODEL;
  const dimY = BASE_BOTTOM + 50;
  return (
    <AbsoluteFill>
      <SketchModel fade={sketchFade} />
      <WireModel draw={draw} />
      {/* dimension line */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: hud }}>
        <g stroke={theme.colors.violet} strokeWidth={3} strokeLinecap="round">
          <line x1={cx - r} x2={cx - r + 2 * r * hud} y1={dimY} y2={dimY} />
          <line x1={cx - r} x2={cx - r} y1={dimY - 20} y2={dimY + 20} />
          <line x1={cx + r} x2={cx + r} y1={dimY - 20} y2={dimY + 20} opacity={hud} />
        </g>
      </svg>
      <div style={{ position: "absolute", top: dimY + 30, left: 0, right: 0, display: "flex", justifyContent: "center",
        opacity: hud * (1 - useExit(end, 8)), transform: `translateY(${interpolate(hud, [0, 1], [20, 0])}px)` }}>
        <Glass style={{ padding: "14px 40px", fontFamily: theme.fonts.body, fontSize: 40, color: theme.colors.ink, direction: "ltr" }}>
          Ø <span style={{ fontVariantNumeric: "tabular-nums" }}>{dia.toFixed(1)}</span> cm
        </Glass>
      </div>
      {/* file chip */}
      <div style={{ position: "absolute", top: 690, right: 60, opacity: useEnter(52, "bouncy") * (1 - useExit(end, 8)),
        transform: `scale(${interpolate(useEnter(52, "bouncy"), [0, 1], [0.6, 1])}) rotate(6deg)` }}>
        <Glass style={{ padding: "12px 30px", fontFamily: theme.fonts.body, fontSize: 34, color: theme.colors.violet, direction: "ltr" }}>
          monument.stl
        </Glass>
      </div>
      <Headline text="نحوّلها لموديل ثلاثي الأبعاد" delay={6} exitAt={end} size={118} top={300} />
    </AbsoluteFill>
  );
};

/* ============ Scene 3 — printing, layer by layer ============ */
export const PrintScene: React.FC = () => {
  const frame = useCurrentFrame();
  const end = T.print.dur;
  const progress = interpolate(frame, [8, 172], [0, 1], { ...clamp, easing: theme.ease.soft });
  const layers = Math.round(progress * 725);
  const counterP = useEnter(14);
  const flash = interpolate(frame, [176, 188, end], [0, 1, 1], { ...clamp, easing: theme.ease.out });
  const wireOpacity = interpolate(frame, [0, 30, 160, 175], [1, 0.3, 0.3, 0], clamp);
  const pop = useEnter(172, "bouncy");
  return (
    <AbsoluteFill>
      <WireModel draw={1} opacity={wireOpacity} offset={T.wire.dur} />
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${MODEL.cx}px ${MODEL.cy - 200}px`,
        transform: `scale(${1 + 0.04 * pop - 0.04 * interpolate(frame, [180, end], [0, 1], clamp)})` }}>
        <PrintModel h={progress * MODEL_TOP} offset={T.wire.dur} />
      </div>
      <Headline text="طبقة.. فوق طبقة" delay={4} exitAt={end - 12} size={140} top={300} />
      {/* layer counter */}
      <div style={{ position: "absolute", top: BASE_BOTTOM + 60, left: 0, right: 0, display: "flex", justifyContent: "center",
        opacity: counterP * (1 - useExit(end - 14, 8)), transform: `translateY(${interpolate(counterP, [0, 1], [30, 0])}px)` }}>
        <Glass style={{ padding: "18px 44px", width: 640, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", direction: "rtl",
            fontFamily: theme.fonts.body, color: theme.colors.ink, fontSize: 38 }}>
            <span>طبقة</span>
            <span style={{ fontVariantNumeric: "tabular-nums", direction: "ltr", color: theme.colors.violet }}>
              {layers.toLocaleString("en-US").padStart(5, "0")} / 725
            </span>
          </div>
          <div style={{ height: 14, borderRadius: 99, background: theme.colors.lavender, overflow: "hidden", direction: "rtl" }}>
            <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 99, background: theme.grad.print }} />
          </div>
        </Glass>
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <Sparkle key={i} delay={170 + i * 2} size={50 + (i % 2) * 30}
          x={MODEL.cx + Math.cos(i * 1.3 + 3.6) * 380} y={MODEL.cy - 230 + Math.sin(i * 1.3 + 3.6) * 330} />
      ))}
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.85 }} />
    </AbsoluteFill>
  );
};
