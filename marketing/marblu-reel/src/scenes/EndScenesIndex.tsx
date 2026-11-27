import React from "react";
import { Sequence } from "remotion";
import { T } from "../theme";
import { OutroScene, ServicesScene } from "./EndScenes";

export const EndScenes: React.FC = () => (
  <>
    <Sequence from={T.services.from} durationInFrames={T.services.dur}><ServicesScene /></Sequence>
    <Sequence from={T.outro.from} durationInFrames={T.outro.dur}><OutroScene /></Sequence>
  </>
);
