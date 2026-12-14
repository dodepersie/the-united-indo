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
};

export const PlayerReveal: React.FC<PlayerRevealProps> = ({
  player,
  direction = "right",
  badgeHeader,
  extraCrest,
  extraCrestLabel,
  clubCrest = "images/crest-man-utd.png",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const accent = getStatusColor(player.category);

  const cardT = interpolate(frame, [0, Math.max(1, Math.round(0.42 * fps))], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const cardOpacity = interpolate(frame, [0, Math.max(1, Math.round(0.28 * fps))], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });
  const fromX = direction === "right" ? 48 : direction === "left" ? -48 : 0;
  const fromY = direction === "up" ? 42 : 14;
  const cardX = interpolate(cardT, [0, 1], [fromX, 0]);
  const cardY = interpolate(cardT, [0, 1], [fromY, 0]);
  const cardScale = interpolate(cardT, [0, 1], [0.96, 1]);

  const photoT = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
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

  const statusT = interpolate(
    frame,
    [Math.round(0.12 * fps), Math.round(0.48 * fps)],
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
    <AbsoluteFill
      style={{
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.cardStartY,
          left: SAFE_AREA.columnLeftPx,
          width: SAFE_AREA.columnWidthPx,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {badgeHeader ? (
          <div
            data-pr-header
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: headerT,
              transform: `translate3d(0, ${interpolate(headerT, [0, 1], [-16, 0])}px, 0)`,
              backfaceVisibility: "hidden",
              willChange: "transform, opacity",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 20px",
                borderRadius: 8,
                backgroundColor: "rgba(10, 12, 18, 0.90)",
                borderLeft: `6px solid ${accent}`,
                borderTop: "1px solid rgba(255,255,255,0.16)",
                borderRight: "1px solid rgba(255,255,255,0.16)",
                borderBottom: "1px solid rgba(255,255,255,0.16)",
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 26,
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  color: COLORS.text,
                  textTransform: "uppercase",
                }}
              >
                {badgeHeader}
              </span>
            </div>

            {extraCrest && extraCrestLabel ? (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "6px 16px",
                  borderRadius: 999,
                  backgroundColor: "rgba(10, 12, 18, 0.90)",
                  border: `1px solid ${accent}88`,
                }}
              >
                <Img
                  src={resolveAsset(extraCrest)}
                  style={{ width: 32, height: 32, objectFit: "contain" }}
                />
                <span
                  style={{
                    fontFamily: FONTS.statistics,
                    fontSize: 22,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: COLORS.highlight,
                    textTransform: "uppercase",
                  }}
                >
                  {extraCrestLabel}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        <div
          data-pr-card
          style={{
            width: 900,
            height: 600,
            borderRadius: 28,
            overflow: "hidden",
            position: "relative",
            isolation: "isolate",
            backgroundColor: "#0A0C12",
            border: `3px solid ${accent}`,
            boxShadow: `0 32px 86px rgba(0, 0, 0, 0.88), 0 0 36px ${accent}2A`,
            opacity: cardOpacity,
            transform: `translate3d(${cardX}px, ${cardY}px, 0) scale(${cardScale})`,
            backfaceVisibility: "hidden",
            willChange: "transform, opacity",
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
                objectFit: "cover",
                objectPosition: player.objectPosition ?? "50% 14%",
                filter: "contrast(1.08) saturate(1.06)",
              }}
            />
          </div>

          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(8,9,12,0.18) 0%, rgba(8,9,12,0) 28%, rgba(8,9,12,0) 68%, rgba(8,9,12,0.82) 100%)",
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
            }}
          />

          <div
            style={{
              position: "absolute",
              top: 22,
              left: 22,
              width: 60,
              height: 60,
              borderRadius: 16,
              backgroundColor: "rgba(8, 9, 12, 0.78)",
              border: "1px solid rgba(255, 255, 255, 0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 10px 28px rgba(0, 0, 0, 0.65)",
            }}
          >
            <Img
              src={resolveAsset(clubCrest)}
              style={{ width: 42, height: 42, objectFit: "contain" }}
            />
          </div>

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

        <div
          data-pr-status
          style={{
            opacity: statusT,
            transform: `translate3d(0, ${interpolate(statusT, [0, 1], [34, 0])}px, 0) scale(${interpolate(statusT, [0, 1], [0.97, 1])})`,
            backfaceVisibility: "hidden",
            willChange: "transform, opacity",
          }}
        >
          <InjuryStatusCard player={player} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
