// Deterministic synth of the music bed + SFX kit (16-bit WAV). No downloads.
import { writeFileSync, mkdirSync } from "node:fs";
const SR = 44100;
mkdirSync("public/sfx", { recursive: true });
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const wav = (name, L, R = L) => {
  const n = L.length, buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = peak > 0.98 ? 0.98 / peak : 1;
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); }
  writeFileSync(`public/sfx/${name}.wav`, buf);
};
const arr = (s) => new Float32Array(Math.round(s * SR));
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);

/* ---------------- music: 120 BPM, 30s ---------------- */
const BPM = 120, beat = 60 / BPM, dur = 30.5;
const L = arr(dur), R = arr(dur);
const add = (i, l, r = l) => { if (i >= 0 && i < L.length) { L[i] += l; R[i] += r; } };
// Fmaj7 - Dm9 - Bbmaj7 - C6/9, 2 bars each (8 beats = 4s)
const chords = [[53, 57, 60, 64, 69], [50, 57, 60, 64, 65], [46, 53, 57, 62, 65], [48, 55, 57, 62, 64]];
// pad
for (let c = 0; c < 8; c++) {
  const ch = chords[c % 4], t0 = c * 8 * beat, len = 8 * beat + 0.6;
  ch.forEach((m, k) => {
    const f = mtof(m + 12 * (k > 2 ? 0 : 0));
    for (let i = 0; i < len * SR; i++) {
      const t = i / SR, env = Math.min(1, t / 0.9) * Math.min(1, (len - t) / 0.6);
      const s = (Math.sin(2 * Math.PI * f * t) + 0.6 * Math.sin(2 * Math.PI * f * 1.004 * t + 1) + 0.25 * Math.sin(4 * Math.PI * f * t)) * env * 0.022;
      const pan = 0.5 + 0.35 * Math.sin(k * 1.7);
      add(Math.round((t0 + t) * SR), s * (1 - pan) * 1.4, s * pan * 1.4);
    }
  });
}
// pluck arpeggio (8ths), starts with the idea; thickens later
for (let b = 0; b < 59 * 2; b++) {
  const t0 = b * beat / 2, ch = chords[Math.floor(t0 / (8 * beat)) % 4];
  const pattern = [0, 2, 4, 3, 1, 3, 4, 2];
  const m = ch[pattern[b % 8]] + 12;
  const f = mtof(m), len = 0.5, vel = (b % 2 ? 0.55 : 0.8) * (t0 < 3.5 ? 0.7 : 1);
  for (let i = 0; i < len * SR; i++) {
    const t = i / SR, env = Math.exp(-t * 9) * Math.min(1, t / 0.003);
    const s = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * 2 * f * t) * Math.exp(-t * 20)) * env * 0.09 * vel;
    const p = b % 2 ? 0.35 : 0.65;
    add(Math.round((t0 + t) * SR), s * (1 - p) * 1.5, s * p * 1.5);
    // simple echo
    add(Math.round((t0 + t + beat * 0.75) * SR), s * p * 0.5, s * (1 - p) * 0.5);
  }
}
// soft kick from 3.5s (wireframe), hats from 7.5s (printing), break before outro
for (let b = 0; b < 60; b++) {
  const t0 = b * beat;
  const inBreak = t0 >= 25.5 && t0 < 26;
  if (t0 >= 3.5 && !inBreak) {
    for (let i = 0; i < 0.35 * SR; i++) { const t = i / SR; const f = 50 + 90 * Math.exp(-t * 28);
      add(Math.round((t0 + t) * SR), Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9) * 0.32); }
  }
  if (t0 >= 7.5 && t0 < 29 && !inBreak) {
    const th = t0 + beat / 2;
    for (let i = 0; i < 0.06 * SR; i++) { const t = i / SR; const s = rnd() * Math.exp(-t * 70) * 0.05;
      add(Math.round((th + t) * SR), s * 0.6, s); }
  }
}
// final shimmer tail
for (let i = 0; i < 4 * SR; i++) { const t = i / SR; const s = [77, 81, 84, 88].reduce((a, m, k) => a + Math.sin(2 * Math.PI * mtof(m) * t + k) * Math.exp(-t * (1 + k * 0.3)), 0) * 0.02;
  add(Math.round((26 + t) * SR), s, s); }
// fade out
for (let i = 0; i < L.length; i++) { const t = i / SR; const g = Math.min(1, (dur - t) / 1.5); L[i] *= g; R[i] *= g; }
wav("music", L, R);

/* ---------------- sfx kit ---------------- */
const lp = (x, a) => { let y = 0; return x.map((v) => (y += a * (v - y))); };
// whoosh: band-swept noise
{ const n = arr(0.55); let y1 = 0, y2 = 0;
  for (let i = 0; i < n.length; i++) { const t = i / SR, a = 0.02 + 0.25 * Math.sin(Math.PI * t / 0.55);
    y1 += a * (rnd() - y1); y2 += a * (y1 - y2); n[i] = (y1 - y2) * Math.sin(Math.PI * t / 0.55) ** 2 * 2.2; }
  wav("whoosh", n); }
// pop
{ const n = arr(0.18); for (let i = 0; i < n.length; i++) { const t = i / SR; n[i] = Math.sin(2 * Math.PI * (300 + 900 * Math.exp(-t * 40)) * t) * Math.exp(-t * 26) * 0.7; } wav("pop", n); }
// tick
{ const n = arr(0.04); for (let i = 0; i < n.length; i++) { const t = i / SR; n[i] = (Math.sin(2 * Math.PI * 3200 * t) * 0.5 + rnd() * 0.3) * Math.exp(-t * 180); } wav("tick", n); }
// shimmer
{ const n = arr(1.4); [88, 91, 95, 100, 103].forEach((m, k) => { const t0 = k * 0.05;
    for (let i = 0; i < n.length; i++) { const t = i / SR - t0; if (t < 0) continue; n[i] += Math.sin(2 * Math.PI * mtof(m) * t) * Math.exp(-t * 3) * 0.12; } }); wav("shimmer", n); }
// riser
{ const n = arr(1.2); let y = 0; for (let i = 0; i < n.length; i++) { const t = i / SR, p = t / 1.2; y += (0.02 + 0.3 * p) * (rnd() - y);
    n[i] = (y * 0.6 + Math.sin(2 * Math.PI * (200 + 900 * p * p) * t) * 0.15) * p * p; } wav("riser", n); }
// bass hit
{ const n = arr(0.9); for (let i = 0; i < n.length; i++) { const t = i / SR; n[i] = Math.sin(2 * Math.PI * (42 + 80 * Math.exp(-t * 18)) * t) * Math.exp(-t * 4) * 0.9 + rnd() * Math.exp(-t * 60) * 0.2; } wav("bass", n); }
// pencil scribble
{ const n = arr(1.9); const base = lp(Array.from(n, () => rnd()), 0.45);
  for (let i = 0; i < n.length; i++) { const t = i / SR; const strokeEnv = Math.max(0, Math.sin(2 * Math.PI * 2.3 * t)) ** 0.6;
    n[i] = (base[i] - lp([base[i]], 0.05)[0]) * strokeEnv * 0.5 * Math.min(1, (1.9 - t) * 3); } wav("pencil", n); }
// printer motor hum (loopable 6.5s), stepper whine
{ const n = arr(6.5); for (let i = 0; i < n.length; i++) { const t = i / SR; const wob = 1 + 0.08 * Math.sin(2 * Math.PI * 1.75 * t);
    n[i] = (Math.sin(2 * Math.PI * 420 * wob * t) * 0.05 + Math.sin(2 * Math.PI * 840 * wob * t) * 0.025 + rnd() * 0.01) * Math.min(1, t * 4, (6.5 - t) * 4); } wav("motor", n); }
console.log("audio ok");
