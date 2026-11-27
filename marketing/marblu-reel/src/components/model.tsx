/**
 * The hero object: the real architectural monument Marblu printed
 * (round stepped base + three inverted-U fins), as a tiny 3D engine:
 * pencil sketch -> rotating wireframe -> solid printed layer by layer.
 */
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, theme } from "../theme";

export const MODEL = { cx: 540, cy: 1230, s: 360, tilt: 0.42, rot0: -0.6, speed: 0.003 };
const BASE_H = 0.1, STEP_H = 0.14, BASE_R = 1, STEP_R = 0.62;

type Fin = { x: number; z: number; h: number; w: number; d: number; l: number };
const FINS: Fin[] = [
  { x: -0.42, z: 0.14, h: 1.0, w: 0.3, d: 0.09, l: 0.085 },
  { x: 0, z: -0.06, h: 1.45, w: 0.36, d: 0.09, l: 0.09 },
  { x: 0.38, z: 0.2, h: 0.64, w: 0.28, d: 0.09, l: 0.085 },
];
export const MODEL_TOP = 1.45;

type V3 = [number, number, number];
type Box = { min: V3; max: V3 };
const finBoxes = (f: Fin): Box[] => [
  { min: [f.x - f.w / 2, STEP_H, f.z - f.d / 2], max: [f.x - f.w / 2 + f.l, f.h, f.z + f.d / 2] },
  { min: [f.x + f.w / 2 - f.l, STEP_H, f.z - f.d / 2], max: [f.x + f.w / 2, f.h, f.z + f.d / 2] },
  { min: [f.x - f.w / 2 + f.l, f.h - f.l, f.z - f.d / 2], max: [f.x + f.w / 2 - f.l, f.h, f.z + f.d / 2] },
];
const BOXES = FINS.flatMap(finBoxes);

/* ---------- projection ---------- */
export const makeCam = (rot: number) => {
  const { cx, cy, s, tilt } = MODEL;
  const ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(rot), sr = Math.sin(rot);
  const p = (x: number, y: number, z: number) => {
    const x1 = x * cr + z * sr;
    const z1 = -x * sr + z * cr;
    return { X: cx + x1 * s, Y: cy - y * s * ct + z1 * s * st, D: z1 * ct + y * st };
  };
  const n = (nx: number, ny: number, nz: number): V3 => [nx * cr + nz * sr, ny, -nx * sr + nz * cr];
  const facing = (nr: V3) => nr[1] * st + nr[2] * ct;
  return { p, n, facing };
};
type Cam = ReturnType<typeof makeCam>;

const pts = (arr: { X: number; Y: number }[]) => arr.map((q) => `${q.X.toFixed(1)},${q.Y.toFixed(1)}`).join(" ");

/* ---------- shading ---------- */
const L: V3 = (() => { const v: V3 = [-0.55, 0.8, 0.45]; const m = Math.hypot(...v); return v.map((c) => c / m) as V3; })();
const DARK = [150, 38, 160], LIGHT = [255, 226, 247];
const shade = (nr: V3, boost = 0) => {
  const k = Math.min(1, 0.18 + 0.82 * Math.max(0, nr[0] * L[0] + nr[1] * L[1] + nr[2] * L[2]) + boost);
  const c = DARK.map((d, i) => Math.round(d + (LIGHT[i] - d) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

type Face = { points: string; fill: string; side: boolean; cut: boolean; depth: number };

const boxFaces = (cam: Cam, b: Box, h: number): Face[] => {
  if (b.min[1] >= h) return [];
  const y1 = Math.min(b.max[1], h);
  const cut = b.max[1] > h;
  const [x0, y0, z0] = b.min; const [x1, , z1] = b.max;
  const q = (x: number, y: number, z: number) => cam.p(x, y, z);
  const defs: { n: V3; c: V3[] }[] = [
    { n: [0, 1, 0], c: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]] },
    { n: [0, 0, 1], c: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] },
    { n: [0, 0, -1], c: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]] },
    { n: [1, 0, 0], c: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]] },
    { n: [-1, 0, 0], c: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]] },
  ];
  const out: Face[] = [];
  defs.forEach((f) => {
    const nr = cam.n(...f.n);
    if (cam.facing(nr) <= 0.001) return;
    const pp = f.c.map((c) => q(...c));
    const isTop = f.n[1] === 1;
    out.push({ points: pts(pp), fill: shade(nr, isTop && cut ? 0.25 : 0), side: !isTop, cut: isTop && cut,
      depth: pp.reduce((a, v) => a + v.D, 0) / 4 });
  });
  return out;
};

const cylFaces = (cam: Cam, r: number, y0: number, y1: number, h: number, seg = 56): Face[] => {
  if (y0 >= h) return [];
  const top = Math.min(y1, h);
  const cut = y1 > h;
  const out: Face[] = [];
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2, am = (a0 + a1) / 2;
    const nr = cam.n(Math.cos(am), 0, Math.sin(am));
    if (cam.facing(nr) <= 0) continue;
    const pp = [cam.p(r * Math.cos(a0), y0, r * Math.sin(a0)), cam.p(r * Math.cos(a1), y0, r * Math.sin(a1)),
      cam.p(r * Math.cos(a1), top, r * Math.sin(a1)), cam.p(r * Math.cos(a0), top, r * Math.sin(a0))];
    out.push({ points: pts(pp), fill: shade(nr), side: true, cut: false, depth: 0 });
  }
  const topPts = Array.from({ length: seg }).map((_, i) => {
    const a = (i / seg) * Math.PI * 2; return cam.p(r * Math.cos(a), top, r * Math.sin(a));
  });
  out.push({ points: pts(topPts), fill: shade(cam.n(0, 1, 0), cut ? 0.25 : 0), side: false, cut, depth: 0 });
  return out;
};

/* ---------- wire edges ---------- */
type Edge = { d: string; depth: number };
const boxEdges = (cam: Cam, b: Box): Edge[] => {
  const [x0, y0, z0] = b.min, [x1, y1, z1] = b.max;
  const c: V3[] = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
  const e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  return e.map(([a, b2]) => {
    const A = cam.p(...c[a]), B = cam.p(...c[b2]);
    return { d: `M${A.X.toFixed(1)},${A.Y.toFixed(1)} L${B.X.toFixed(1)},${B.Y.toFixed(1)}`, depth: (A.D + B.D) / 2 };
  });
};
const ring = (cam: Cam, r: number, y: number, seg = 72): Edge => {
  const pp = Array.from({ length: seg + 1 }).map((_, i) => { const a = (i / seg) * Math.PI * 2; return cam.p(r * Math.cos(a), y, r * Math.sin(a)); });
  return { d: "M" + pts(pp).replace(/ /g, " L"), depth: 0 };
};
const allEdges = (cam: Cam): Edge[] => {
  const e: Edge[] = [ring(cam, BASE_R, 0), ring(cam, BASE_R, BASE_H), ring(cam, STEP_R, BASE_H), ring(cam, STEP_R, STEP_H),
    ring(cam, 0.85, BASE_H), ring(cam, 0.4, STEP_H)];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const A = cam.p(Math.cos(a), 0, Math.sin(a)), B = cam.p(Math.cos(a), BASE_H, Math.sin(a));
    e.push({ d: `M${A.X},${A.Y} L${B.X},${B.Y}`, depth: (A.D + B.D) / 2 });
  }
  return [...e, ...BOXES.flatMap((b) => boxEdges(cam, b))];
};

/* =============== components =============== */
const Shadow: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => {
  const { cx, cy, s, tilt } = MODEL;
  return <ellipse cx={cx + 20} cy={cy + 34} rx={s * 1.12} ry={s * Math.sin(tilt) * 1.15} fill="rgba(178,102,240,0.18)"
    style={{ filter: "blur(22px)" }} opacity={opacity} />;
};

/** Pencil sketch, drawn from the model's own outlines at the starting pose. */
const sketchStrokes = (() => {
  const cam = makeCam(MODEL.rot0);
  const jitter = (arr: { X: number; Y: number }[], seed: number, amp = 3) =>
    arr.map((q, i) => ({ X: q.X + Math.sin(i * 1.7 + seed) * amp, Y: q.Y + Math.cos(i * 2.3 + seed * 1.3) * amp }));
  const path = (arr: { X: number; Y: number }[]) => "M" + pts(arr).replace(/ /g, " L");
  const ell = (r: number, y: number, from = 0, to = Math.PI * 2.06, seg = 60) =>
    Array.from({ length: seg + 1 }).map((_, i) => { const a = from + ((to - from) * i) / seg; return cam.p(r * Math.cos(a), y, r * Math.sin(a)); });
  const strokes: { d: string; w: number; at: number; len: number }[] = [];
  strokes.push({ d: path(jitter(ell(BASE_R, BASE_H), 1)), w: 5.5, at: 0, len: 20 });
  strokes.push({ d: path(jitter(ell(BASE_R, 0, MODEL.rot0 - 0.1, MODEL.rot0 + Math.PI + 0.1), 2)), w: 4, at: 12, len: 14 });
  strokes.push({ d: path(jitter(ell(STEP_R, STEP_H), 3, 2)), w: 3.5, at: 18, len: 12 });
  FINS.forEach((f, k) => {
    const zf = f.z + f.d / 2, b = STEP_H;
    const outline: V3[] = [[f.x - f.w / 2, b, zf], [f.x - f.w / 2, f.h, zf], [f.x + f.w / 2, f.h, zf], [f.x + f.w / 2, b, zf],
      [f.x + f.w / 2 - f.l, b, zf], [f.x + f.w / 2 - f.l, f.h - f.l, zf], [f.x - f.w / 2 + f.l, f.h - f.l, zf], [f.x - f.w / 2 + f.l, b, zf], [f.x - f.w / 2, b, zf]];
    // subdivide so jitter reads as hand-drawn
    const dense: { X: number; Y: number }[] = [];
    for (let i = 0; i < outline.length - 1; i++) for (let t = 0; t < 1; t += 0.1) {
      const a = outline[i], c = outline[i + 1];
      dense.push(cam.p(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2]));
    }
    strokes.push({ d: path(jitter(dense, 5 + k, 2.2)), w: 4.5, at: 28 + k * 8, len: 16 });
    const back = cam.p(f.x - f.w / 2, f.h, f.z - f.d / 2), front = cam.p(f.x - f.w / 2, f.h, zf);
    const back2 = cam.p(f.x + f.w / 2, f.h, f.z - f.d / 2), front2 = cam.p(f.x + f.w / 2, f.h, zf);
    strokes.push({ d: `M${front.X},${front.Y} L${back.X},${back.Y} L${back2.X},${back2.Y} L${front2.X},${front2.Y}`, w: 3, at: 40 + k * 6, len: 8 });
  });
  return strokes;
})();

export const SketchModel: React.FC<{ fade?: number }> = ({ fade = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: fade }}>
      <defs>
        <filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3" /></filter>
      </defs>
      <g filter="url(#pencil)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {sketchStrokes.map((p, i) => {
          const prog = interpolate(frame, [p.at, p.at + p.len], [0, 1], { ...clamp, easing: theme.ease.out });
          return <path key={i} d={p.d} pathLength={1} stroke={theme.colors.ink} strokeOpacity={0.82}
            strokeWidth={p.w} strokeDasharray="1 1" strokeDashoffset={1 - prog} />;
        })}
      </g>
    </svg>
  );
};

export const rotAt = (globalFrame: number) => MODEL.rot0 + globalFrame * MODEL.speed;

export const WireModel: React.FC<{ draw?: number; opacity?: number; offset?: number }> = ({ draw = 1, opacity = 1, offset = 0 }) => {
  const frame = useCurrentFrame();
  const cam = makeCam(rotAt(frame + offset));
  const edges = allEdges(cam);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity }}>
      <Shadow opacity={draw} />
      {edges.map((e, i) => {
        const local = interpolate(draw, [(i / edges.length) * 0.6, (i / edges.length) * 0.6 + 0.4], [0, 1], { ...clamp, easing: theme.ease.out });
        const front = e.depth >= -0.05;
        return <path key={i} d={e.d} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - local}
          stroke={front ? theme.colors.violet : theme.colors.line} strokeWidth={front ? 2.8 : 1.8}
          strokeOpacity={front ? 0.9 : 0.55} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </svg>
  );
};

/** Solid model clipped at world height h (0..MODEL_TOP): real layer-by-layer printing. */
export const PrintModel: React.FC<{ h: number; offset?: number; showHead?: boolean }> = ({ h, offset = 0, showHead = true }) => {
  const frame = useCurrentFrame();
  const cam = makeCam(rotAt(frame + offset));
  const fins = [...BOXES].sort((a, b) => {
    const da = cam.p((a.min[0] + a.max[0]) / 2, 0, (a.min[2] + a.max[2]) / 2).D;
    const db = cam.p((b.min[0] + b.max[0]) / 2, 0, (b.min[2] + b.max[2]) / 2).D;
    return da - db;
  });
  const faces: Face[] = [
    ...cylFaces(cam, BASE_R, 0, BASE_H, h),
    ...cylFaces(cam, STEP_R, BASE_H, STEP_H, h, 48),
    ...fins.flatMap((b) => boxFaces(cam, b, h).sort((a, c) => a.depth - c.depth)),
  ];
  // nozzle tip position on the current layer
  let tip: V3;
  if (h <= STEP_H) {
    const rr = h <= BASE_H ? 0.85 : 0.5;
    tip = [rr * Math.sin(frame * 0.45), h, rr * 0.8 * Math.cos(frame * 0.17)];
  } else {
    const active = FINS.filter((f) => f.h > h);
    const f = active[Math.floor(frame / 7) % Math.max(1, active.length)] ?? FINS[1];
    const onBar = h > f.h - f.l;
    tip = [onBar ? f.x + (f.w / 2) * Math.sin(frame * 0.6) : f.x + (f.w / 2 - f.l / 2) * Math.sign(Math.sin(frame * 0.9) || 1), h, f.z];
  }
  const T = cam.p(...tip);
  const printing = showHead && h > 0.001 && h < MODEL_TOP - 0.001;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="layers" width="9" height="6" patternUnits="userSpaceOnUse">
          <rect width="9" height="2.4" fill="#fff" opacity="0.22" />
        </pattern>
      </defs>
      <Shadow />
      {faces.map((f, i) => (
        <g key={i}>
          <polygon points={f.points} fill={f.fill} stroke={f.fill} strokeWidth={0.8} strokeLinejoin="round" />
          {f.side && <polygon points={f.points} fill="url(#layers)" />}
          {f.cut && printing && <polygon points={f.points} fill="none" stroke="#fff" strokeWidth={3}
            style={{ filter: `drop-shadow(0 0 8px ${theme.colors.hero})` }} />}
        </g>
      ))}
      {printing && (
        <g transform={`translate(${T.X}, ${T.Y})`}>
          <rect x={-5} y={-900} width={10} height={760} fill={theme.colors.lavender} opacity={0.55} />
          <rect x={-62} y={-150} width={124} height={96} rx={22} fill="#fff" stroke={theme.colors.line} strokeWidth={3}
            style={{ filter: `drop-shadow(0 14px 18px ${theme.colors.shadow})` }} />
          <rect x={-40} y={-128} width={80} height={10} rx={5} fill={theme.colors.lavender} />
          <circle cx={36} cy={-88} r={7} fill={theme.colors.hero} />
          <path d="M-22,-54 L22,-54 L8,-10 L-8,-10 Z" fill="#E7D2F2" stroke={theme.colors.line} strokeWidth={2.5} />
          <circle cx={0} cy={-5} r={6} fill="#fff" style={{ filter: `drop-shadow(0 0 8px ${theme.colors.hero})` }} />
        </g>
      )}
    </svg>
  );
};
