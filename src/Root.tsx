import React from "react";
import {
  Composition,
  Folder,
  Still,
  type CalculateMetadataFunction,
} from "remotion";
import defaultEpisodeTemplate from "../templates/episode.template.json";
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
import {
  PosterComposition,
} from "./compositions/PosterComposition";
import {
  Thumbnail9x16Composition,
} from "./compositions/Thumbnail9x16Composition";

const defaultStudioConfig =
  defaultEpisodeTemplate as unknown as MasterVideoConfig;
const injuryConfig = injuryPreset as unknown as MasterVideoConfig;
const newsConfig = newsPreset as unknown as MasterVideoConfig;
const ratingsConfig = ratingsPreset as unknown as MasterVideoConfig;

const calcVideoMetadata: CalculateMetadataFunction<MasterCompositionProps> = ({
  props,
}) => {
  const fps = props.config.fps || 120;
  const durationSeconds =
    typeof props.audioDurationSeconds === "number" &&
    props.audioDurationSeconds > 0
      ? props.audioDurationSeconds
      : props.config.durationMs / 1000;
  const durationInFrames = Math.max(fps, Math.ceil(durationSeconds * fps));
  return {
    fps,
    durationInFrames,
    width: SAFE_AREA.width,
    height: SAFE_AREA.height,
  };
};

export const RemotionRoot: React.FC = () => {
  const flagshipFps = defaultStudioConfig.fps || 120;
  const flagshipFrames = Math.max(
    flagshipFps,
    Math.ceil((defaultStudioConfig.durationMs / 1000) * flagshipFps),
  );

  return (
    <>
      {/* Multi-Episode Studio Canonical Compositions (dynamically loaded via --props from episodes/<id>/episode.json) */}
      <Composition
        id="FootballShort"
        component={MasterComposition}
        durationInFrames={flagshipFrames}
        fps={flagshipFps}
        width={SAFE_AREA.width}
        height={SAFE_AREA.height}
        calculateMetadata={calcVideoMetadata}
        defaultProps={{
          config: defaultStudioConfig,
          showSafeGuides: false,
        }}
      />

      <Still
        id="Thumbnail"
        component={ThumbnailComposition}
        width={SAFE_AREA.thumbWidth}
        height={SAFE_AREA.thumbHeight}
        defaultProps={{
          config: defaultStudioConfig,
          showSafeGuides: false,
        }}
      />

      <Still
        id="Thumbnail9x16"
        component={Thumbnail9x16Composition}
        width={SAFE_AREA.width}
        height={SAFE_AREA.height}
        defaultProps={{
          config: defaultStudioConfig,
          showSafeGuides: false,
          variant: "thumbnail",
        }}
      />

      <Still
        id="InstagramPoster"
        component={PosterComposition}
        width={SAFE_AREA.thumbWidth}
        height={SAFE_AREA.thumbHeight}
        defaultProps={{
          config: defaultStudioConfig,
          showSafeGuides: false,
        }}
      />

      <Still
        id="InstagramPoster9x16"
        component={Thumbnail9x16Composition}
        width={SAFE_AREA.width}
        height={SAFE_AREA.height}
        defaultProps={{
          config: defaultStudioConfig,
          showSafeGuides: false,
          variant: "poster",
        }}
      />

      {/* Legacy-Compatible Composition IDs (accept episode props dynamically) */}
      <Composition
        id="TheUnitedIndoMaster"
        component={MasterComposition}
        durationInFrames={flagshipFrames}
        fps={flagshipFps}
        width={SAFE_AREA.width}
        height={SAFE_AREA.height}
        calculateMetadata={calcVideoMetadata}
        defaultProps={{
          config: defaultStudioConfig,
          showSafeGuides: false,
        }}
      />

      <Still
        id="TheUnitedIndoThumbnail"
        component={ThumbnailComposition}
        width={SAFE_AREA.thumbWidth}
        height={SAFE_AREA.thumbHeight}
        defaultProps={{
          config: defaultStudioConfig,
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
