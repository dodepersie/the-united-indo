import React from "react";
import { AbsoluteFill } from "remotion";
import { CinematicIntro } from "../components/CinematicIntro";
import { SafeAreaGuides } from "../components/SafeAreaGuides";
import { FONTS } from "../lib/fonts";
import type { IntroConfig, MasterVideoConfig } from "../lib/schema";
import { COLORS, SAFE_AREA } from "../lib/theme";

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
 */
export const PosterComposition: React.FC<PosterCompositionProps> = ({
  config,
  showSafeGuides = false,
}) => {
  const posterConfig: IntroConfig = {
    ...config.intro,
    ...(config.poster ?? {}),
  };

  const sourceCredit = config.poster?.sourceCredit;

  return (
    <AbsoluteFill>
      <CinematicIntro
        config={posterConfig}
        defaultBackdrop={
          config.defaultBackdrop ?? "shared/backdrops/old-trafford.jpg"
        }
        mode="thumbnail"
      />

      {sourceCredit ? (
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: SAFE_AREA.thumbHeight - SAFE_AREA.thumbBottomReservedPx - 30,
            textAlign: "right",
            fontFamily: FONTS.secondary,
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: "0.06em",
            color: COLORS.textMuted,
            textShadow: "0 2px 8px rgba(0, 0, 0, 0.9)",
            pointerEvents: "none",
          }}
        >
          {sourceCredit}
        </div>
      ) : null}

      {showSafeGuides ? <SafeAreaGuides mode="thumbnail" /> : null}
    </AbsoluteFill>
  );
};
