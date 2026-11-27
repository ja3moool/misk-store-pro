# Marblu — Instagram Reel (30s, 1080×1920)

Remotion project. Story: sketch → 3D wireframe → layer-by-layer print → match-cut to the real print → services → CTA.

```bash
npm install
node scripts/synth-audio.mjs          # regenerates music + SFX (public/sfx)
npx remotion studio src/index.ts      # live preview
npx remotion render src/index.ts MarbluReel out/marblu-reel.mp4 --codec h264 --crf 17
```
Edit colors/timing in `src/theme.ts`, the 3D model in `src/components/model.tsx`, photos in `public/img`.
