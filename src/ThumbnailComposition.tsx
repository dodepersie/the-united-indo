import React from "react";
import { AbsoluteFill } from "remotion";
import { CinematicIntro } from "./components/CinematicIntro";
import { SafeAreaGuides } from "./components/SafeAreaGuides";
import type { MasterVideoConfig } from "./lib/schema";

export type ThumbnailCompositionProps = {
  readonly episodeId?: string;
  readonly config: MasterVideoConfig;
  readonly showSafeGuides?: boolean;
};

/**
 * Dedicated 4:5 (1080x1350) Thumbnail Composition.
 * Reuses the active Intro Hero Card with strict 15% top (203px) & 15% bottom (203px) branding safe zones.
 */
export const ThumbnailComposition: React.FC<ThumbnailCompositionProps> = ({
  config,
  showSafeGuides = false,
}) => {
  return (
    <AbsoluteFill>
      <CinematicIntro
        config={config.intro}
        defaultBackdrop={config.defaultBackdrop ?? "images/old-trafford.jpg"}
        mode="thumbnail"
      />
      {showSafeGuides ? <SafeAreaGuides mode="thumbnail" /> : null}
    </AbsoluteFill>
  );
};
