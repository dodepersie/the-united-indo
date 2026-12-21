import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { CinematicIntro } from "../components/CinematicIntro";
import { SafeAreaGuides } from "../components/SafeAreaGuides";
import { resolveAsset } from "../lib/assets";
import type { IntroConfig, MasterVideoConfig } from "../lib/schema";
import { BRAND_OVERLAYS } from "../lib/theme";

export type PosterCompositionProps = {
  readonly episodeId?: string;
  readonly config: MasterVideoConfig;
  readonly showSafeGuides?: boolean;
};

/**
 * Dedicated 4:5 (1080x1350) Static Instagram News Poster Composition.
 * - Requires no narration audio.
 * - Strictly preserves 15% top (203px) & 15% bottom (203px) branding safe zones.
 * - Uses `config.poster` overrides merged on top of `config.intro` when provided.
 * - `sourceCredit` is rendered left-aligned below the Card Box by `CinematicIntro`.
 */
export const PosterComposition: React.FC<PosterCompositionProps> = ({
  config,
  showSafeGuides = false,
}) => {
  const posterConfig: IntroConfig = {
    ...config.intro,
    ...(config.poster ?? {}),
  };

  return (
    <AbsoluteFill>
      <CinematicIntro
        config={posterConfig}
        defaultBackdrop={
          config.defaultBackdrop ??
          posterConfig.backdropImage ??
          posterConfig.heroPhoto ??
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
