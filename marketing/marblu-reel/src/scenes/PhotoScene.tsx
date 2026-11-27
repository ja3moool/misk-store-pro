import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Glass, gradText, Sparkle, useExit, WordReveal } from "../components/kit";
import { BEAT, clamp, T, theme } from "../theme";

const CARD_W = 860;
const CARD_H = 1080;
const CARD_TOP = 560;

type Shot = { src: string; pos: string; caption: string; at: number; zoomIn: boolean };
const SHOTS: Shot[] = [
  { src: "img/printer.jpg", pos: "50% 62%", caption: "نفس المجسّم.. طازج من الطابعة", at: 0, zoomIn: false },
  { src: "img/cell-open.jpg", pos: "50% 62%", caption: "ماكيتات جامعية بتفاصيل حقيقية", at: 4 * BEAT, zoomIn: true },
  { src: "img/cell-side.jpg", pos: "50% 55%", caption: "ألوان وملمس.. وقطع تنفتح", at: 8 * BEAT, zoomIn: false },
];
// where the printed monument sits inside printer.jpg (for the match-cut zoom)
const MONUMENT_ORIGIN = "27% 63%";
// on-screen bounds of the 3D model at the end of the print scene
const FROM = { cx: 540, cy: 1060, w: 760, h: 640 };

const PhotoCard: React.FC<{ shot: Shot; index: number }> = ({ shot, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - shot.at;
  const next = SHOTS[index + 1];
  // push-back once the next card arrives
  const back = next ? spring({ frame: frame - next.at, fps, config: theme.spring.smooth }) : 0;
  const ken = index === 0
    ? interpolate(t, [0, 40, 200], [2.3, 1.12, 1.04], { ...clamp, easing: theme.ease.out })
    : interpolate(t, [0, 200], shot.zoomIn ? [1.02, 1.12] : [1.12, 1.02], { ...clamp, easing: theme.ease.inOut });
  const pan = interpolate(t, [0, 200], [0, -22], clamp);
  const capP = spring({ frame: t - 10, fps, config: theme.spring.snappy });
  if (t < 0) return null;

  let style: React.CSSProperties;
  if (index === 0) {
    // match-cut: the rendered model becomes the real print, then the card opens up
    const g = spring({ frame: t, fps, config: { damping: 22, stiffness: 110, mass: 0.9 } });
    const w = interpolate(g, [0, 1], [FROM.w, CARD_W]);
    const h = interpolate(g, [0, 1], [FROM.h, CARD_H]);
    const cy = interpolate(g, [0, 1], [FROM.cy, CARD_TOP + CARD_H / 2]);
    style = { width: w, height: h, left: 540 - w / 2, top: cy - h / 2, borderRadius: interpolate(g, [0, 1], [120, 56]) };
  } else {
    const e = spring({ frame: t, fps, config: theme.spring.smooth });
    style = { width: CARD_W, height: CARD_H, left: 540 - CARD_W / 2, top: CARD_TOP, borderRadius: 56,
      transform: `translateX(${interpolate(e, [0, 1], [1100, 0])}px) rotate(${interpolate(e, [0, 1], [10, index % 2 ? -1.5 : 1.5])}deg)` };
  }
  const backT = `translateX(${-90 * back}px) scale(${1 - 0.1 * back}) rotate(${-6 * back}deg)`;
  return (
    <div style={{ position: "absolute", inset: 0, transform: backT, transformOrigin: "50% 60%", opacity: 1 - 0.35 * back }}>
      <div style={{ position: "absolute", overflow: "hidden", border: "6px solid #fff",
        boxShadow: `0 50px 90px -30px ${theme.colors.shadow}, 0 0 0 1px ${theme.colors.lavender}`, ...style }}>
        <Img src={staticFile(shot.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: shot.pos,
          transform: `scale(${ken}) translateX(${pan}px)`, transformOrigin: index === 0 ? MONUMENT_ORIGIN : "50% 50%", filter: "saturate(1.05) contrast(1.04)" }} />
        {/* lift shadows toward the brand tint */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(233,216,248,0.0) 55%, rgba(91,35,120,0.35) 100%)" }} />
      </div>
      <div style={{ position: "absolute", top: CARD_TOP + CARD_H - 140, left: 0, right: 0, display: "flex", justifyContent: "center",
        opacity: capP * (1 - back), transform: `translateY(${interpolate(capP, [0, 1], [40, 0])}px) scale(${interpolate(capP, [0, 1], [0.9, 1])})` }}>
        <Glass style={{ padding: "18px 44px", fontFamily: theme.fonts.body, fontSize: 42, color: theme.colors.ink, direction: "rtl" }}>
          {shot.caption}
        </Glass>
      </div>
    </div>
  );
};

export const PhotoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const end = T.photos.dur;
  const ex = useExit(end, 10);
  const flashOut = interpolate(frame, [0, 10], [0.85, 0], { ...clamp, easing: theme.ease.out });
  const titleEx = useExit(end, 9);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - ex, transform: `scale(${1 - 0.08 * ex})` }}>
        {SHOTS.map((s, i) => <PhotoCard key={i} shot={s} index={i} />)}
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 300, left: 40, right: 40, opacity: 1 - titleEx, transform: `translateY(${-40 * titleEx}px)` }}>
        <WordReveal text="من الخيال.. للحقيقة" delay={8} per={4} gap={26}
          style={{ fontFamily: theme.fonts.display, fontSize: 128, lineHeight: 1.1 }} wordStyle={() => gradText()} />
      </div>
      <Sparkle x={940} y={600} size={80} delay={20} />
      <Sparkle x={120} y={1560} size={56} delay={8 * BEAT + 8} color={theme.colors.violet} />
      <AbsoluteFill style={{ background: "#fff", opacity: flashOut }} />
    </AbsoluteFill>
  );
};
