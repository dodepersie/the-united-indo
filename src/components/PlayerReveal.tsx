import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import {
  LIQUID_GLASS_PILL_STYLE,
  LiquidGlassSheen,
} from "../lib/liquidGlass";
import type { PlayerCardData } from "../lib/schema";
import { COLORS, getStatusColor, SAFE_AREA } from "../lib/theme";
import { FotMobContributionBadges } from "./FotMobContributionBadges";
import { InjuryStatusCard } from "./InjuryStatusCard";

type PlayerRevealProps = {
  readonly player: PlayerCardData;
  readonly direction?: "left" | "right" | "up";
  readonly badgeHeader?: string;
  readonly extraCrest?: string;
  readonly extraCrestLabel?: string;
  readonly clubCrest?: string;
  readonly hideNumberBadge?: boolean;
};

export const PlayerReveal: React.FC<PlayerRevealProps> = ({
  player,
  direction = "right",
  badgeHeader,
  extraCrest,
  extraCrestLabel,
  clubCrest = "images/crest-man-utd.png",
  hideNumberBadge = false,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const accent = getStatusColor(player.category);

  const cardT = interpolate(
    frame,
    [0, Math.max(1, Math.round(0.42 * fps))],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );
  const cardOpacity = interpolate(
    frame,
    [0, Math.max(1, Math.round(0.28 * fps))],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    },
  );
  const fromX = direction === "right" ? 48 : direction === "left" ? -48 : 0;
  const fromY = direction === "up" ? 42 : 14;
  const cardX = interpolate(cardT, [0, 1], [fromX, 0]);
  const cardY = interpolate(cardT, [0, 1], [fromY, 0]);
  const cardScale = interpolate(cardT, [0, 1], [0.96, 1]);

  const photoT = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    },
  );
  const photoScale = interpolate(photoT, [0, 1], [1.02, 1.08]);
  const photoY = interpolate(photoT, [0, 1], [4, -6]);

  const headerT = interpolate(
    frame,
    [Math.round(0.06 * fps), Math.round(0.38 * fps)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  const sweepT = interpolate(
    frame,
    [Math.round(0.08 * fps), Math.round(0.92 * fps)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    },
  );
  const sweepX = interpolate(sweepT, [0, 1], [-340, 640]);
  const sweepOpacity = interpolate(sweepT, [0, 0.25, 1], [0, 0.72, 0]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.cardStartY,
          left: SAFE_AREA.columnLeftPx,
          width: SAFE_AREA.columnWidthPx,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {badgeHeader ? (
          <div
            data-pr-header
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 20,
              opacity: headerT,
              transform: `translate3d(0, ${interpolate(headerT, [0, 1], [-16, 0])}px, 0)`,
              backfaceVisibility: "hidden",
              willChange: "transform, opacity",
            }}
          >
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                display: "inline-flex",
                alignItems: "center",
                padding: "9px 24px",
                borderRadius: 999,
                ...LIQUID_GLASS_PILL_STYLE,
              }}
            >
              <LiquidGlassSheen borderRadius="999px" tintColor={`${accent}24`} />
              <span
                style={{
                  position: "relative",
                  fontFamily: FONTS.statistics,
                  fontSize: 25,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: COLORS.text,
                  textTransform: "uppercase",
                  lineHeight: 1,
                }}
              >
                {badgeHeader}
              </span>
            </div>

            {extraCrest && extraCrestLabel ? (
              <div
                style={{
                  position: "relative",
                  overflow: "hidden",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "7px 18px",
                  borderRadius: 999,
                  ...LIQUID_GLASS_PILL_STYLE,
                }}
              >
                <LiquidGlassSheen borderRadius="999px" />
                <Img
                  src={resolveAsset(extraCrest)}
                  style={{
                    position: "relative",
                    width: 30,
                    height: 30,
                    objectFit: "contain",
                  }}
                />
                <span
                  style={{
                    position: "relative",
                    fontFamily: FONTS.statistics,
                    fontSize: 22,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: COLORS.highlight,
                    textTransform: "uppercase",
                    lineHeight: 1,
                  }}
                >
                  {extraCrestLabel}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Unified Intro-Style Card merging Player Photo + Player Info */}
        <div
          data-pr-card
          style={{
            width: 900,
            borderRadius: 28,
            overflow: "hidden",
            position: "relative",
            isolation: "isolate",
            backgroundColor: "#0A0B10",
            border: `3px solid ${accent}`,
            boxShadow: `0 32px 88px rgba(0, 0, 0, 0.90), 0 0 34px ${accent}24`,
            display: "flex",
            flexDirection: "column",
            opacity: cardOpacity,
            transform: `translate3d(${cardX}px, ${cardY}px, 0) scale(${cardScale})`,
            backfaceVisibility: "hidden",
            willChange: "transform, opacity",
          }}
        >
          {/* Top Photo Section fading seamlessly into #0A0B10 */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: badgeHeader ? 560 : 610,
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            <div
              data-pr-photo
              style={{
                position: "absolute",
                inset: 0,
                transform: `translate3d(0, ${photoY}px, 0) scale(${photoScale})`,
                backfaceVisibility: "hidden",
                willChange: "transform",
              }}
            >
              <Img
                src={resolveAsset(player.photo)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: player.photoFit ?? "cover",
                  objectPosition: player.objectPosition ?? "50% 14%",
                  transform: player.photoScale ? `scale(${player.photoScale})` : undefined,
                  transformOrigin: "50% 25%",
                  filter: "contrast(1.08) saturate(1.06)",
                }}
              />
            </div>

            <AbsoluteFill
              style={{
                background:
                  "linear-gradient(180deg, rgba(8,9,12,0.18) 0%, rgba(8,9,12,0) 30%, rgba(10,11,16,0.72) 84%, #0A0B10 100%)",
              }}
            />

            <div
              data-pr-sweep
              style={{
                position: "absolute",
                inset: 0,
                opacity: sweepOpacity,
                transform: `translate3d(${sweepX}px, 0, 0)`,
                background: `linear-gradient(115deg, transparent 36%, ${accent}38 50%, transparent 64%)`,
                pointerEvents: "none",
              }}
            />

            {(player.goals ?? 0) > 0 || (player.assists ?? 0) > 0 ? (
              <div
                style={{
                  position: "absolute",
                  top: 22,
                  right: 22,
                }}
              >
                <FotMobContributionBadges
                  goals={player.goals}
                  assists={player.assists}
                  size={44}
                  showLabel
                />
              </div>
            ) : null}
          </div>

          {/* Seamless Lower Editorial Info Panel (Club Crest beside Player Name) */}
          <InjuryStatusCard
            player={player}
            embedded
            hideNumberBadge={hideNumberBadge}
            clubCrest={clubCrest}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
