import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Glass, GlossyOrb, gradText, Sparkle, useEnter, useExit, WordReveal } from "../components/kit";
import { T, theme } from "../theme";

/* ---------- line icons (SVG, theme colours, no emoji) ---------- */
const Icon: React.FC<{ kind: "cube" | "cap" | "building" | "star" }> = ({ kind }) => {
  const s = { fill: "none", stroke: theme.colors.violet, strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={60} height={60} viewBox="0 0 60 60">
      {kind === "cube" && (<g {...s}><path d="M30 6 L52 18 L52 42 L30 54 L8 42 L8 18 Z" /><path d="M8 18 L30 30 L52 18 M30 30 L30 54" /></g>)}
      {kind === "cap" && (<g {...s}><path d="M4 24 L30 12 L56 24 L30 36 Z" /><path d="M16 30 L16 42 C22 48 38 48 44 42 L44 30" /><path d="M52 26 L52 40" /></g>)}
      {kind === "building" && (<g {...s}><path d="M10 54 L10 18 L30 8 L30 54 M30 22 L50 22 L50 54 M4 54 L56 54" /><path d="M18 26 L22 26 M18 36 L22 36 M38 32 L42 32 M38 42 L42 42" /></g>)}
      {kind === "star" && (<g {...s}><path d="M30 6 C33 22 38 27 54 30 C38 33 33 38 30 54 C27 38 22 33 6 30 C22 27 27 22 30 6 Z" /></g>)}
    </svg>
  );
};

const SERVICES = [
  { icon: "cube", title: "طباعة ثلاثية الأبعاد", sub: "إنتاج محدود بجودة عالية" },
  { icon: "cap", title: "ماكيتات جامعية", sub: "مشاريع تخرج ونماذج علمية" },
  { icon: "building", title: "ماكيتات مكتبية ومعمارية", sub: "للمكاتب والعروض والمعارض" },
  { icon: "star", title: "طلبات خاصة", sub: "صغيرة لو كبيرة.. نسويها" },
] as const;

export const ServicesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = T.services.dur;
  const titleEx = useExit(end - 4, 9);
  return (
    <AbsoluteFill>
      {/* depth: near orb (big, very soft) + far orb (small, slightly soft) */}
      <GlossyOrb size={250} x={1050} y={1730} delay={4} blur={18} />
      <GlossyOrb size={80} x={150} y={250} delay={14} hue="violet" blur={5} alpha={0.75} />
      <div style={{ position: "absolute", top: 300, left: 40, right: 40, opacity: 1 - titleEx, transform: `translateY(${-40 * titleEx}px)` }}>
        <WordReveal text="شنو نطبعلك؟" delay={2} per={4} gap={28}
          style={{ fontFamily: theme.fonts.display, fontSize: 140 }} wordStyle={() => gradText()} />
      </div>
      <div style={{ position: "absolute", top: 600, left: 110, right: 110, display: "flex", flexDirection: "column", gap: 34 }}>
        {SERVICES.map((sv, i) => {
          const p = spring({ frame: frame - 14 - i * 6, fps, config: theme.spring.smooth });
          const ex = interpolate(frame, [end - 14 + i * 2, end - 4 + i * 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.in });
          const float = Math.sin((frame + i * 20) / 28) * 4;
          const isHero = i === 3;
          const heroGlow = isHero ? spring({ frame: frame - 60, fps, config: theme.spring.smooth }) : 0;
          return (
            <div key={i} style={{ opacity: p * (1 - ex),
              transform: `translateX(${interpolate(p, [0, 1], [-140, 0]) + ex * 160}px) translateY(${float}px) scale(${interpolate(p, [0, 1], [0.92, 1])})` }}>
              <Glass style={{ display: "flex", alignItems: "center", gap: 30, padding: "26px 36px", direction: "rtl", borderRadius: 48,
                boxShadow: `0 24px 50px -18px ${theme.colors.shadow}${heroGlow ? `, 0 0 ${50 * heroGlow}px ${theme.colors.glow}` : ""}` }}>
                <div style={{ width: 104, height: 104, borderRadius: 32, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                  background: "linear-gradient(160deg, #FFFFFF, #F3E6FC)", boxShadow: `inset 0 -4px 10px ${theme.colors.lavender}` }}>
                  <Icon kind={sv.icon} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ fontFamily: theme.fonts.body, fontSize: 46, color: theme.colors.ink }}>{sv.title}</div>
                  <div style={{ fontFamily: theme.fonts.body, fontSize: 32, color: isHero ? theme.colors.hero : theme.colors.inkDim }}>{sv.sub}</div>
                </div>
              </Glass>
            </div>
          );
        })}
      </div>
      <Sparkle x={150} y={520} size={64} delay={30} />
    </AbsoluteFill>
  );
};

/* ---------- Outro / CTA ---------- */
export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const badge = useEnter(2, "bouncy");
  const cta = useEnter(44, "bouncy");
  const contact = useEnter(54);
  const pulse = 1 + Math.sin(frame / 8) * 0.025 * cta;
  const sheen = interpolate(frame, [20, 50], [-120, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  return (
    <AbsoluteFill>
      <GlossyOrb size={200} x={1020} y={330} delay={0} blur={10} />
      <GlossyOrb size={150} x={50} y={1590} delay={8} hue="violet" blur={16} />
      <GlossyOrb size={56} x={860} y={1690} delay={14} blur={4} alpha={0.7} />
      <Sparkle x={210} y={640} size={70} delay={12} />
      <Sparkle x={880} y={1130} size={54} delay={20} color={theme.colors.violet} />
      {/* badge */}
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", padding: "40px 90px 20px", borderRadius: "90px 24px 90px 24px", overflow: "hidden",
          background: theme.grad.badge, opacity: badge,
          transform: `scale(${interpolate(badge, [0, 1], [0.5, 1])}) rotate(${interpolate(badge, [0, 1], [-12, 0]) + Math.sin(frame / 30) * 1}deg)`,
          boxShadow: `0 30px 60px -20px ${theme.colors.shadow}, 0 14px 0 -4px rgba(178,102,240,0.25)` }}>
          <div style={{ position: "absolute", top: 0, bottom: 0, width: 80, left: `${sheen}%`, background: "rgba(255,255,255,0.7)",
            transform: "skewX(-20deg)", filter: "blur(10px)" }} />
          <div style={{ position: "relative", fontFamily: theme.fonts.display, fontSize: 190, lineHeight: 1,
            ...gradText("linear-gradient(180deg, #C13BD9, #8E2FC9)") }}>ماربلو</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 890, left: 40, right: 40 }}>
        <WordReveal text="خيالك.. بس مطبوع!" delay={18} per={5} gap={26}
          style={{ fontFamily: theme.fonts.script, fontSize: 120 }}
          wordStyle={() => gradText("linear-gradient(90deg, #9B3FD6, #E04FD3 60%, #F49AE4)")} />
      </div>
      {/* CTA — the single hero glow */}
      <div style={{ position: "absolute", top: 1170, left: 0, right: 0, display: "flex", justifyContent: "center",
        opacity: cta, transform: `scale(${interpolate(cta, [0, 1], [0.6, 1]) * pulse})` }}>
        <div style={{ padding: "26px 80px 18px", borderRadius: 999, background: "linear-gradient(90deg, #E04FD3, #B266F0)",
          fontFamily: theme.fonts.display, fontSize: 76, color: "#fff", direction: "rtl",
          boxShadow: `0 0 50px ${theme.colors.glow}, 0 0 110px rgba(224,79,211,0.22), inset 0 -8px 16px rgba(90,20,120,0.25)` }}>
          اطلب هسّة
        </div>
      </div>
      <div style={{ position: "absolute", top: 1370, left: 0, right: 0, display: "flex", justifyContent: "center",
        opacity: contact, transform: `translateY(${interpolate(contact, [0, 1], [30, 0])}px)` }}>
        <Glass style={{ display: "flex", gap: 40, padding: "18px 44px", fontFamily: theme.fonts.body, fontSize: 36, color: theme.colors.ink, direction: "ltr" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <svg width={34} height={34} viewBox="0 0 34 34"><circle cx={17} cy={17} r={14} fill="none" stroke={theme.colors.hero} strokeWidth={3} />
              <ellipse cx={17} cy={17} rx={6} ry={14} fill="none" stroke={theme.colors.hero} strokeWidth={3} /><path d="M3 17 L31 17" stroke={theme.colors.hero} strokeWidth={3} /></svg>
            marblu.site
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <svg width={30} height={30} viewBox="0 0 30 30"><path d="M8 3 L12 3 L14 10 L10 12 C12 17 13 18 18 20 L20 16 L27 18 L27 22 C27 25 25 27 22 27 C12 26 4 18 3 8 C3 5 5 3 8 3 Z" fill={theme.colors.hero} /></svg>
            +964 775 122 0101
          </span>
        </Glass>
      </div>
    </AbsoluteFill>
  );
};
