import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { BgMesh, Grade, Grain, Vignette } from "./components/kit";
import { PrintScene, SketchScene, WireScene } from "./scenes/BuildScenes";
import { EndScenes } from "./scenes/EndScenesIndex";
import { PhotoScene } from "./scenes/PhotoScene";
import { T } from "./theme";

// SFX: [file, frame, volume] — placed 2-3 frames before the visual lands
const SFX: [string, number, number][] = [
  ["pop", 1, 0.5], ["pencil", 4, 0.55], ["tick", 58, 0.5],
  ["whoosh", T.wire.from - 3, 0.55], ["shimmer", T.wire.from + 40, 0.35], ["pop", T.wire.from + 50, 0.4],
  ["whoosh", T.print.from - 3, 0.5], ["riser", T.print.from + 140, 0.45], ["bass", T.photos.from - 2, 0.8],
  ["shimmer", T.photos.from + 2, 0.4], ["whoosh", T.photos.from + 58, 0.5], ["whoosh", T.photos.from + 118, 0.5],
  ["whoosh", T.services.from - 3, 0.5],
  ...[0, 1, 2, 3].map((i) => ["pop", T.services.from + 12 + i * 6, 0.35] as [string, number, number]),
  ["bass", T.outro.from, 0.7], ["pop", T.outro.from + 2, 0.55], ["shimmer", T.outro.from + 16, 0.45], ["pop", T.outro.from + 42, 0.5],
];

export const MarbluReel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#fff" }}>
    {/* L1 background */}
    <BgMesh />
    {/* L2-3 assets + graphics */}
    <Sequence from={T.sketch.from} durationInFrames={T.sketch.dur}><SketchScene /></Sequence>
    <Sequence from={T.wire.from} durationInFrames={T.wire.dur}><WireScene /></Sequence>
    <Sequence from={T.print.from} durationInFrames={T.print.dur}><PrintScene /></Sequence>
    <Sequence from={T.photos.from} durationInFrames={T.photos.dur}><PhotoScene /></Sequence>
    <EndScenes />
    {/* L4-5 grade, grain, vignette */}
    <Grade />
    <Grain />
    <Vignette />
    {/* audio */}
    <Audio src={staticFile("sfx/music.wav")} volume={0.55} />
    <Sequence from={T.print.from + 6} durationInFrames={170}><Audio src={staticFile("sfx/motor.wav")} volume={0.35} /></Sequence>
    {SFX.map(([f, at, v], i) => (
      <Sequence key={i} from={Math.max(0, at)}><Audio src={staticFile(`sfx/${f}.wav`)} volume={v} /></Sequence>
    ))}
  </AbsoluteFill>
);
