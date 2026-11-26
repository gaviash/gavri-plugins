import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { BridgeShort as WhaleShort, BRIDGE_FRAMES as WHALE_FRAMES } from "./videos/whale/Bridge";
import { BridgeShort as WhaleShort4, BRIDGE_FRAMES as WHALE4_FRAMES } from "./videos/whale4/Bridge";

import { BridgeShort as IceShort, BRIDGE_FRAMES as ICE_FRAMES } from "./videos/ice/Bridge";
import { BridgeShort as MarathonShort, BRIDGE_FRAMES as MARATHON_FRAMES } from "./videos/marathon/Bridge";
import { BridgeShort as MarathonStyle, BRIDGE_FRAMES as MARATHON_STYLE_FRAMES } from "./videos/marathon_style/Bridge";
import { BridgeShort as FramShort, BRIDGE_FRAMES as FRAM_FRAMES } from "./videos/fram/Bridge";
import { BridgeShort as FramFx, BRIDGE_FRAMES as FRAMFX_FRAMES } from "./videos/fram_fx/Bridge";
import { BridgeShort as LemonShort, BRIDGE_FRAMES as LEMON_FRAMES } from "./videos/lemon/Bridge";
import { BridgeShort as FridgeShort, BRIDGE_FRAMES as FRIDGE_FRAMES } from "./videos/fridge/Bridge";

export const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="WhaleShort" component={WhaleShort} durationInFrames={WHALE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="WhaleShort4" component={WhaleShort4} durationInFrames={WHALE4_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="IceShort" component={IceShort} durationInFrames={ICE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MarathonShort" component={MarathonShort} durationInFrames={MARATHON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FramShort" component={FramShort} durationInFrames={FRAM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FramFx" component={FramFx} durationInFrames={FRAMFX_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LemonShort" component={LemonShort} durationInFrames={LEMON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FridgeShort" component={FridgeShort} durationInFrames={FRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MarathonStyle" component={MarathonStyle} durationInFrames={MARATHON_STYLE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
