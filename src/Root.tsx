import React from "react";
import {
  Composition,
  Folder,
  Still,
  type CalculateMetadataFunction,
} from "remotion";
import videoData from "../video-data.json";
import injuryPreset from "../presets/injury-update.json";
import newsPreset from "../presets/news-story.json";
import ratingsPreset from "../presets/player-ratings.json";
import type { MasterVideoConfig } from "./lib/schema";
import { SAFE_AREA } from "./lib/theme";
import {
  MasterComposition,
  type MasterCompositionProps,
} from "./MasterComposition";
import {
  ThumbnailComposition,
} from "./ThumbnailComposition";

const activeConfig = videoData as unknown as MasterVideoConfig;
const injuryConfig = injuryPreset as unknown as MasterVideoConfig;
const newsConfig = newsPreset as unknown as MasterVideoConfig;
const ratingsConfig = ratingsPreset as unknown as MasterVideoConfig;

const calcVideoMetadata: CalculateMetadataFunction<MasterCompositionProps> = ({
  props,
}) => {
  const fps = props.config.fps || 60;
  const durationInFrames = Math.max(
    fps,
    Math.ceil((props.config.durationMs / 1000) * fps),
  );
  return {
    fps,
    durationInFrames,
    width: SAFE_AREA.width,
    height: SAFE_AREA.height,
  };
};

export const RemotionRoot: React.FC = () => {
  const activeFps = activeConfig.fps || 60;
  const activeFrames = Math.max(
    activeFps,
    Math.ceil((activeConfig.durationMs / 1000) * activeFps),
  );

  return (
    <>
      {/* Main Active Production Compositions (driven by video-data.json) */}
      <Composition
        id="TheUnitedIndoMaster"
        component={MasterComposition}
        durationInFrames={activeFrames}
        fps={activeFps}
        width={SAFE_AREA.width}
        height={SAFE_AREA.height}
        calculateMetadata={calcVideoMetadata}
        defaultProps={{
          config: activeConfig,
          showSafeGuides: false,
        }}
      />

      <Still
        id="TheUnitedIndoThumbnail"
        component={ThumbnailComposition}
        width={SAFE_AREA.thumbWidth}
        height={SAFE_AREA.thumbHeight}
        defaultProps={{
          config: activeConfig,
          showSafeGuides: false,
        }}
      />

      {/* Ready-to-Preview Style Presets (Browse all The United Indo video formats in Studio!) */}
      <Folder name="Presets">
        <Composition
          id="Preset-InjuryUpdate"
          component={MasterComposition}
          durationInFrames={Math.ceil(
            (injuryConfig.durationMs / 1000) * (injuryConfig.fps || 60),
          )}
          fps={injuryConfig.fps || 60}
          width={SAFE_AREA.width}
          height={SAFE_AREA.height}
          calculateMetadata={calcVideoMetadata}
          defaultProps={{
            config: injuryConfig,
            showSafeGuides: false,
          }}
        />

        <Composition
          id="Preset-NewsStory"
          component={MasterComposition}
          durationInFrames={Math.ceil(
            (newsConfig.durationMs / 1000) * (newsConfig.fps || 60),
          )}
          fps={newsConfig.fps || 60}
          width={SAFE_AREA.width}
          height={SAFE_AREA.height}
          calculateMetadata={calcVideoMetadata}
          defaultProps={{
            config: newsConfig,
            showSafeGuides: false,
          }}
        />

        <Composition
          id="Preset-PlayerRatings"
          component={MasterComposition}
          durationInFrames={Math.ceil(
            (ratingsConfig.durationMs / 1000) * (ratingsConfig.fps || 60),
          )}
          fps={ratingsConfig.fps || 60}
          width={SAFE_AREA.width}
          height={SAFE_AREA.height}
          calculateMetadata={calcVideoMetadata}
          defaultProps={{
            config: ratingsConfig,
            showSafeGuides: false,
          }}
        />
      </Folder>
    </>
  );
};
