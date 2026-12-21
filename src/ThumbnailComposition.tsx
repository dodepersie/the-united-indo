import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { CinematicIntro } from "./components/CinematicIntro";
import { SafeAreaGuides } from "./components/SafeAreaGuides";
import { resolveAsset } from "./lib/assets";
import type { MasterVideoConfig } from "./lib/schema";
import { BRAND_OVERLAYS } from "./lib/theme";

export type ThumbnailCompositionProps = {
  readonly episodeId?: string;
  readonly config: MasterVideoConfig;
  readonly showSafeGuides?: boolean;
};

/**
 * Dedicated 4:5 (1080x1350) Thumbnail Composition.
 * Reuses the active Intro Hero Card with strict 15% top (203px) & 15% bottom (203px) branding safe zones
 * and applies the official 4:5 The United Indo brand overlay.
 */
export const ThumbnailComposition: React.FC<ThumbnailCompositionProps> = ({
  config,
  showSafeGuides = false,
}) => {
  return (
    <AbsoluteFill>
      <CinematicIntro
        config={config.intro}
        defaultBackdrop={
          config.defaultBackdrop ??
          config.intro.backdropImage ??
          config.intro.heroPhoto ??
          "shared/backdrops/old-trafford.jpg"
        }
        mode="thumbnail"
      />
      {(config.showBrandOverlay ?? true) ? (
        <Img
          src={resolveAsset(BRAND_OVERLAYS.thumbnail4x5)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "fill",
            pointerEvents: "none",
          }}
        />
      ) : null}
      {showSafeGuides ? <SafeAreaGuides mode="thumbnail" /> : null}
    </AbsoluteFill>
  );
};
