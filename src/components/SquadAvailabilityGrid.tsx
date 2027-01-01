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
  LIQUID_GLASS_CARD_STYLE,
  LIQUID_GLASS_PILL_STYLE,
  LiquidGlassSheen,
} from "../lib/liquidGlass";
import type { PlayerCardData } from "../lib/schema";
import {
  COLORS,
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
  readonly layout: "three-col" | "two-by-two" | "two-col" | "five-grid" | "six-grid";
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

  const isCompactMulti = layout === "five-grid" || layout === "six-grid";
  const isThreeWide = layout === "three-col" || isCompactMulti;
  const cardHeight =
    isCompactMulti
      ? 338
      : layout === "two-by-two"
        ? 335
        : layout === "three-col"
          ? 585
          : 630;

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
          gap: 18,
        }}
      >
        <div
          data-grid-head
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            opacity: headT,
            transform: `translate3d(0, ${interpolate(headT, [0, 1], [-22, 0])}px, 0)`,
            backfaceVisibility: "hidden",
            willChange: "transform, opacity",
          }}
        >
          {/* High-Contrast Progressive Liquid-Glass Header Pill */}
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              display: "inline-flex",
              alignItems: "center",
              padding: "10px 28px",
              marginBottom: 14,
              borderRadius: 999,
              ...LIQUID_GLASS_PILL_STYLE,
            }}
          >
            <LiquidGlassSheen
              borderRadius="999px"
              tintColor={`${accentColor}28`}
            />
            <span
              style={{
                position: "relative",
                fontFamily: FONTS.statistics,
                fontSize: 27,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: "#FFFFFF",
                textTransform: "uppercase",
                lineHeight: 1,
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.85)",
              }}
            >
              {headerBadge}
            </span>
          </div>

          <div
            style={{
              fontFamily: FONTS.headline,
              fontSize: isCompactMulti ? 62 : layout === "two-by-two" ? 66 : 74,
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
          style={
            layout === "five-grid"
              ? {
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: 16,
                  width: 900,
                }
              : {
                  display: "grid",
                  gridTemplateColumns: isThreeWide
                    ? "repeat(3, 1fr)"
                    : "repeat(2, 1fr)",
                  gap: isThreeWide ? 16 : 20,
                  width: 900,
                }
          }
        >
          {items.map(({ player, revealAtSec }, idx) => {
            const pColor = getStatusColor(player.category);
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
                  width: layout === "five-grid" ? 286 : undefined,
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
                    objectFit: player.photoFit ?? "cover",
                    objectPosition: player.objectPosition ?? "50% 14%",
                    transform: player.photoScale
                      ? `scale(${player.photoScale})`
                      : undefined,
                    transformOrigin: "50% 28%",
                    filter: "contrast(1.08) saturate(1.04)",
                  }}
                />

                <AbsoluteFill
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(8,9,12,0.16) 0%, rgba(8,9,12,0.02) 34%, rgba(8,9,12,0.78) 72%, rgba(8,9,12,0.96) 100%)",
                  }}
                />

                <div
                  style={{
                    position: "absolute",
                    bottom: 20,
                    left: 18,
                    right: 18,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      gap: layout === "three-col" ? 10 : 14,
                      flexWrap: "nowrap",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: FONTS.headline,
                        fontSize: (() => {
                          const displayName = isThreeWide
                            ? (player.shortName ?? player.name)
                            : player.name;
                          if (isThreeWide) {
                            if (displayName.length >= 17) return 26;
                            if (displayName.length >= 15) return 29;
                            if (displayName.length >= 13) return 32;
                            return 36;
                          }
                          if (layout === "two-by-two") {
                            return displayName.length >= 16 ? 36 : 42;
                          }
                          return displayName.length >= 16 ? 44 : 50;
                        })(),
                        lineHeight: 1.0,
                        color: "#FFFFFF",
                        textTransform: "uppercase",
                        textShadow: "0 6px 20px rgba(0,0,0,0.95)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {isThreeWide
                        ? (player.shortName ?? player.name)
                        : player.name}
                    </div>
                    {(player.goals ?? 0) > 0 ||
                    (player.assists ?? 0) > 0 ||
                    Boolean(player.yellowCard) ||
                    Boolean(player.injured) ? (
                      <div style={{ flexShrink: 0 }}>
                        <FotMobContributionBadges
                          goals={player.goals}
                          assists={player.assists}
                          yellowCard={player.yellowCard}
                          injured={player.injured}
                          goalsAtSec={revealAtSec + 0.12}
                          assistsAtSec={revealAtSec + 0.18}
                          yellowCardAtSec={revealAtSec + 0.16}
                          injuredAtSec={revealAtSec + 0.12}
                          size={isThreeWide ? 30 : 38}
                        />
                      </div>
                    ) : null}
                  </div>
                  {player.detail?.trim() ? (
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
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        {footerNote ? (
          <div
            data-grid-foot
            style={{
              position: "relative",
              overflow: "hidden",
              width: 900,
              padding: "14px 26px",
              borderRadius: 18,
              ...LIQUID_GLASS_CARD_STYLE,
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
            <LiquidGlassSheen borderRadius={18} tintColor={`${accentColor}20`} />
            <span
              style={{
                position: "relative",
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
