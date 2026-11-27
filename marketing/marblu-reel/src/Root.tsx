import React from "react";
import { Composition } from "remotion";
import "./fonts";
import { MarbluReel } from "./MarbluReel";
import { TOTAL } from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition id="MarbluReel" component={MarbluReel} durationInFrames={TOTAL}
    fps={30} width={1080} height={1920} />
);
