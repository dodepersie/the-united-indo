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
import {
  COLORS,
  getStatusBg,
  getStatusColor,
  SAFE_AREA,
} from "../lib/theme";
import { FotMobContributionBadges } from "./FotMobContributionBadges";

type GridItem = {
  readonly player: PlayerCardData;
  readonly revealAtSec: number;
};

type SquadAvailabilityGridProps = {
  readonly headerBadge: string;
  readonly titleLine1: string;
  readonly titleLine2: string;
  readonly accentColor: string;
  readonly items: readonly GridItem[];
  readonly layout: "three-col" | "two-by-two" | "two-col";
  readonly footerNote?: string;
};

export const SquadAvailabilityGrid: React.FC<SquadAvailabilityGridProps> = ({
  headerBadge,
  titleLine1,
  titleLine2,
  accentColor,
  items,
  layout,
  footerNote,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headT = interpolate(
    frame,
    [0, Math.max(1, Math.round(0.36 * fps))],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  const lastSec = Math.max(...items.map((x) => x.revealAtSec), 0.15);
  const footStart = Math.round((lastSec + 0.18) * fps);
  const footT = interpolate(
    frame,
    [footStart, footStart + Math.max(1, Math.round(0.36 * fps))],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  const cardHeight =
    layout === "two-by-two" ? 335 : layout === "three-col" ? 585 : 630;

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
        <div
          data-grid-head
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            opacity: headT,
            transform: `translate3d(0, ${interpolate(headT, [0, 1], [-22, 0])}px, 0)`,
            backfaceVisibility: "hidden",
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "6px 20px",
              borderRadius: 6,
              backgroundColor: accentColor,
              boxShadow: `0 10px 28px ${accentColor}66`,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#FFFFFF",
                textTransform: "uppercase",
              }}
            >
              {headerBadge}
            </span>
          </div>

          <div
            style={{
              fontFamily: FONTS.headline,
              fontSize: layout === "two-by-two" ? 66 : 74,
              lineHeight: 0.96,
              letterSpacing: "0.025em",
              color: COLORS.text,
              textTransform: "uppercase",
              textAlign: "center",
              textShadow: "0 10px 30px rgba(0,0,0,0.95)",
            }}
          >
            {titleLine1}{" "}
            <span style={{ color: COLORS.highlight }}>{titleLine2}</span>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              layout === "three-col" ? "repeat(3, 1fr)" : "repeat(2, 1fr)",
            gap: layout === "three-col" ? 16 : 20,
            width: 900,
          }}
        >
          {items.map(({ player, revealAtSec }, idx) => {
            const pColor = getStatusColor(player.category);
            const pBg = getStatusBg(player.category);
            const dir = idx % 2 === 0 ? -1 : 1;
            const startFrame = Math.max(0, Math.round(revealAtSec * fps));
            const moveT = interpolate(
              frame,
              [startFrame, startFrame + Math.max(1, Math.round(0.4 * fps))],
              [0, 1],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              },
            );
            const cardOpacity = interpolate(
              frame,
              [startFrame, startFrame + Math.max(1, Math.round(0.28 * fps))],
              [0, 1],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.quad),
              },
            );
            const tx = interpolate(moveT, [0, 1], [dir * 18, 0]);
            const ty = interpolate(moveT, [0, 1], [32, 0]);
            const sc = interpolate(moveT, [0, 1], [0.95, 1]);

            return (
              <div
                key={player.id}
                data-grid-card={player.id}
                style={{
                  height: cardHeight,
                  borderRadius: 24,
                  overflow: "hidden",
                  position: "relative",
                  isolation: "isolate",
                  backgroundColor: "#0B0D14",
                  border: `3px solid ${pColor}`,
                  boxShadow: `0 22px 54px rgba(0, 0, 0, 0.84), 0 0 22px ${pColor}2A`,
                  opacity: cardOpacity,
                  transform: `translate3d(${tx}px, ${ty}px, 0) scale(${sc})`,
                  backfaceVisibility: "hidden",
                  willChange: "transform, opacity",
                }}
              >
                <Img
                  src={resolveAsset(player.photo)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: player.objectPosition ?? "50% 14%",
                    filter: "contrast(1.08) saturate(1.04)",
                  }}
                />

                <AbsoluteFill
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(8,9,12,0.22) 0%, rgba(8,9,12,0.02) 34%, rgba(8,9,12,0.78) 72%, rgba(8,9,12,0.96) 100%)",
                  }}
                />

                <div
                  style={{
                    position: "absolute",
                    top: 14,
                    left: 14,
                    right: 14,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      padding:
                        layout === "three-col" ? "5px 10px" : "6px 14px",
                      borderRadius: 999,
                      background: pBg,
                      fontFamily: FONTS.statistics,
                      fontSize: layout === "three-col" ? 18 : 22,
                      fontWeight: 800,
                      letterSpacing: "0.1em",
                      color: "#FFFFFF",
                      textTransform: "uppercase",
                      lineHeight: 1,
                    }}
                  >
                    {player.statusLabel}
                  </div>
                  <div
                    style={{
                      padding: "4px 10px",
                      borderRadius: 8,
                      backgroundColor: "rgba(8, 9, 12, 0.80)",
                      border: "1px solid rgba(255,255,255,0.22)",
                      fontFamily: FONTS.statistics,
                      fontSize: layout === "three-col" ? 18 : 22,
                      fontWeight: 800,
                      color: COLORS.highlight,
                      lineHeight: 1,
                    }}
                  >
                    {player.position}
                  </div>
                </div>

                <div
                  style={{
                    position: "absolute",
                    bottom: 16,
                    left: 16,
                    right: 16,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  {(player.goals ?? 0) > 0 || (player.assists ?? 0) > 0 ? (
                    <FotMobContributionBadges
                      goals={player.goals}
                      assists={player.assists}
                      goalsAtSec={revealAtSec + 0.12}
                      assistsAtSec={revealAtSec + 0.18}
                      size={layout === "three-col" ? 30 : 36}
                    />
                  ) : null}
                  <div
                    style={{
                      fontFamily: FONTS.headline,
                      fontSize:
                        layout === "three-col"
                          ? 38
                          : layout === "two-by-two"
                            ? 42
                            : 52,
                      lineHeight: 0.98,
                      color: "#FFFFFF",
                      textTransform: "uppercase",
                      textShadow: "0 6px 20px rgba(0,0,0,0.95)",
                    }}
                  >
                    {layout === "three-col"
                      ? (player.shortName ?? player.name)
                      : player.name}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.statistics,
                      fontSize: layout === "three-col" ? 20 : 22,
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      color: pColor,
                      textTransform: "uppercase",
                    }}
                  >
                    {player.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {footerNote ? (
          <div
            data-grid-foot
            style={{
              width: 900,
              padding: "14px 24px",
              borderRadius: 16,
              backgroundColor: "rgba(12, 14, 20, 0.92)",
              border: `1px solid ${accentColor}88`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              opacity: footT,
              transform: `translate3d(0, ${interpolate(footT, [0, 1], [18, 0])}px, 0)`,
              backfaceVisibility: "hidden",
              willChange: "transform, opacity",
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: accentColor,
                boxShadow: `0 0 12px ${accentColor}`,
              }}
            />
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: "0.1em",
                color: COLORS.text,
                textTransform: "uppercase",
              }}
            >
              {footerNote}
            </span>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
