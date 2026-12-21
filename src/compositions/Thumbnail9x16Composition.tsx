import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { SafeAreaGuides } from "../components/SafeAreaGuides";
import { resolveAsset } from "../lib/assets";
import type { IntroConfig, MasterVideoConfig } from "../lib/schema";
import { COLORS, SAFE_AREA } from "../lib/theme";
import { ThumbnailComposition } from "../ThumbnailComposition";
import { PosterComposition } from "./PosterComposition";

export type Thumbnail9x16CompositionProps = {
  readonly episodeId?: string;
  readonly config: MasterVideoConfig;
  readonly showSafeGuides?: boolean;
  readonly variant?: "thumbnail" | "poster";
};

/**
 * Dedicated 9:16 (1080x1920) Vertical Cover / Thumbnail Composition.
 * - Centers the exact 4:5 (1080x1350) Thumbnail/Poster (including the 4:5 brand overlay) at y=285..1635.
 * - Fills the top (285px) and bottom (285px) extension zones with a blurred full-bleed backdrop
 *   sourced from the 4:5 thumbnail's hero photo so Reels/TikTok 9:16 covers and 4:5 grid crops align pixel-perfectly.
 */
export const Thumbnail9x16Composition: React.FC<
  Thumbnail9x16CompositionProps
> = ({ episodeId, config, showSafeGuides = false, variant = "poster" }) => {
  const mergedCard: IntroConfig =
    variant === "poster"
      ? {
          ...config.intro,
          ...(config.poster ?? {}),
        }
      : config.intro;

  const blurPhotoSrc =
    (variant === "poster" ? config.poster?.blurBackdropImage : undefined) ||
    mergedCard.heroPhoto ||
    mergedCard.backdropImage ||
    config.defaultBackdrop ||
    "shared/backdrops/old-trafford.jpg";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.background,
        overflow: "hidden",
      }}
    >
      {/* Layer 1: Blurred 9:16 background derived from the 4:5 thumbnail's hero photo */}
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img
          src={resolveAsset(blurPhotoSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: mergedCard.heroObjectPosition ?? "50% 35%",
            transform: "scale(1.16)",
            filter: "blur(24px) brightness(0.72) saturate(1.22) contrast(1.08)",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(8,9,12,0.30) 0%, rgba(8,9,12,0.14) 18%, rgba(8,9,12,0.14) 82%, rgba(8,9,12,0.34) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* Layer 2: Exact centered 4:5 (1080x1350) Thumbnail/Poster with Overlay 2 and seamless top/bottom feather */}
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.thumb9x16OffsetY,
          left: 0,
          width: SAFE_AREA.thumbWidth,
          height: SAFE_AREA.thumbHeight,
          overflow: "hidden",
          WebkitMaskImage:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 4%, rgba(0,0,0,1) 93%, rgba(0,0,0,0) 100%)",
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 4%, rgba(0,0,0,1) 93%, rgba(0,0,0,0) 100%)",
        }}
      >
        {variant === "poster" ? (
          <PosterComposition
            episodeId={episodeId}
            config={config}
            showSafeGuides={false}
          />
        ) : (
          <ThumbnailComposition
            episodeId={episodeId}
            config={config}
            showSafeGuides={false}
          />
        )}
      </div>

      {/* Optional Safe-Area QA Guides */}
      {showSafeGuides ? <SafeAreaGuides mode="video" /> : null}
    </AbsoluteFill>
  );
};
