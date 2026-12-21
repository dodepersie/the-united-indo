import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import { formatCountUpNumber, getCountUpProgress } from "../lib/countUp";
import { FONTS } from "../lib/fonts";
import {
  LIQUID_GLASS_CARD_STYLE,
  LIQUID_GLASS_PILL_STYLE,
  LiquidGlassSheen,
} from "../lib/liquidGlass";
import type { MatchStatsComparisonRow } from "../lib/schema";
import { COLORS } from "../lib/theme";

type MatchStatsComparisonCardProps = {
  readonly competitionLogo?: string;
  readonly headerTitle: string;
  readonly sourceBadge?: string;
  readonly homeName: string;
  readonly homeCrest: string;
  readonly homeColor?: string;
  readonly homeScore: number;
  readonly awayName: string;
  readonly awayCrest: string;
  readonly awayColor?: string;
  readonly awayScore: number;
  readonly rows: readonly MatchStatsComparisonRow[];
  readonly footerNote?: string;
};

export const MatchStatsComparisonCard: React.FC<MatchStatsComparisonCardProps> = ({
  competitionLogo,
  headerTitle,
  sourceBadge,
  homeName,
  homeCrest,
  homeColor = "#3B82F6",
  homeScore,
  awayName,
  awayCrest,
  awayColor = COLORS.primary,
  awayScore,
  rows,
  footerNote,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 200 },
  });

  const scoreCountT = getCountUpProgress(frame, fps, 0.1, 0.55);
  const animatedHomeScore = formatCountUpNumber(homeScore, scoreCountT, {
    decimals: 0,
  });
  const animatedAwayScore = formatCountUpNumber(awayScore, scoreCountT, {
    decimals: 0,
  });

  return (
    <div
      style={{
        width: 900,
        display: "flex",
        flexDirection: "column",
        transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
        opacity: interpolate(frame, [0, Math.round(0.16 * fps)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <div
        style={{
          position: "relative",
          width: 900,
          borderRadius: 28,
          ...LIQUID_GLASS_CARD_STYLE,
          overflow: "hidden",
          backfaceVisibility: "hidden",
        }}
      >
        <LiquidGlassSheen borderRadius={28} />

        {/* Top Progressive Liquid-Glass Header Strip */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 28px",
            background:
              "linear-gradient(125deg, rgba(218, 41, 28, 0.72) 0%, rgba(145, 22, 18, 0.52) 60%, rgba(16, 20, 32, 0.36) 100%)",
            borderBottom: "1.5px solid rgba(255, 255, 255, 0.22)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {competitionLogo ? (
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: "rgba(10, 12, 22, 0.62)",
                  border: "1.5px solid rgba(255, 255, 255, 0.26)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 6,
                }}
              >
                <Img
                  src={resolveAsset(competitionLogo)}
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </div>
            ) : null}
            <span
              style={{
                fontFamily: FONTS.headline,
                fontSize: 40,
                color: "#FFFFFF",
                letterSpacing: "0.03em",
                textTransform: "uppercase",
                lineHeight: 1,
                textShadow: "0 4px 16px rgba(0, 0, 0, 0.55)",
              }}
            >
              {headerTitle}
            </span>
          </div>

          {sourceBadge?.trim() ? (
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                padding: "7px 16px",
                borderRadius: 999,
                ...LIQUID_GLASS_PILL_STYLE,
              }}
            >
              <LiquidGlassSheen borderRadius="999px" />
              <span
                style={{
                  position: "relative",
                  fontFamily: FONTS.statistics,
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  color: COLORS.highlight,
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  lineHeight: 1,
                }}
              >
                {sourceBadge}
              </span>
            </div>
          ) : null}
        </div>

        {/* Team Scoreboard Header */}
        <div
          style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            gap: 16,
            padding: "20px 28px 18px",
            backgroundColor: "rgba(8, 10, 18, 0.28)",
            borderBottom: "1.5px solid rgba(255, 255, 255, 0.14)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Img
              src={resolveAsset(homeCrest)}
              style={{
                width: 54,
                height: 54,
                objectFit: "contain",
                filter: "drop-shadow(0 4px 10px rgba(0, 0, 0, 0.6))",
              }}
            />
            <span
              style={{
                fontFamily: FONTS.headline,
                fontSize: 34,
                color: "#FFFFFF",
                letterSpacing: "0.03em",
                textTransform: "uppercase",
              }}
            >
              {homeName}
            </span>
          </div>

          {/* Flat Upright Score Pill matched to CinematicIntro */}
          <div
            style={{
              padding: "7px 24px",
              borderRadius: 999,
              backgroundColor: COLORS.primary,
              border: "1.5px solid rgba(255, 255, 255, 0.30)",
              boxShadow: "none",
              fontFamily: FONTS.statistics,
              fontSize: 44,
              fontWeight: 800,
              fontStyle: "normal",
              fontVariantNumeric: "tabular-nums",
              color: "#FFFFFF",
              letterSpacing: "0.08em",
              lineHeight: 1,
              textShadow: "none",
            }}
          >
            {animatedHomeScore} - {animatedAwayScore}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 14,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.headline,
                fontSize: 34,
                color: "#FFFFFF",
                letterSpacing: "0.03em",
                textTransform: "uppercase",
                textAlign: "right",
              }}
            >
              {awayName}
            </span>
            <Img
              src={resolveAsset(awayCrest)}
              style={{
                width: 54,
                height: 54,
                objectFit: "contain",
                filter:
                  "drop-shadow(0 0 4px rgba(255, 255, 255, 0.42)) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.6))",
              }}
            />
          </div>
        </div>

        {/* Comparison Rows */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            padding: "24px 28px 28px",
          }}
        >
          {rows.map((row) => {
            const revealFrame = Math.round(row.revealAtSec * fps);
            const local = Math.max(0, frame - revealFrame);
            const isVisible = frame >= revealFrame;

            const rowOpacity = isVisible
              ? interpolate(local, [0, Math.round(0.2 * fps)], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 0.22;

            const rawT = isVisible
              ? interpolate(local, [0, Math.round(0.9 * fps)], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 0;
            const easedT = 1 - Math.pow(1 - rawT, 3);

            const decimals = row.decimals ?? 0;
            const fmt = (val: number) =>
              decimals === 0
                ? String(Math.round(val * easedT))
                : (val * easedT).toFixed(decimals);

            const total = Math.max(0.0001, row.homeValue + row.awayValue);
            const homePct = (row.homeValue / total) * 100 * easedT;
            const awayPct = (row.awayValue / total) * 100 * easedT;

            const homeHighlight = row.highlightSide === "home";
            const awayHighlight = row.highlightSide === "away";

            return (
              <div
                key={row.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  opacity: rowOpacity,
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "150px 1fr 150px",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.statistics,
                      fontSize: 48,
                      fontWeight: 800,
                      lineHeight: 1,
                      fontVariantNumeric: "tabular-nums",
                      color: homeHighlight ? COLORS.highlight : "#F4F4F5",
                      textShadow: "0 2px 10px rgba(0, 0, 0, 0.7)",
                    }}
                  >
                    {fmt(row.homeValue)}
                    {row.suffix ?? ""}
                  </div>

                  <div
                    style={{
                      textAlign: "center",
                      fontFamily: FONTS.statistics,
                      fontSize: 26,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      color: "rgba(255, 255, 255, 0.88)",
                      textTransform: "uppercase",
                    }}
                  >
                    {row.label}
                  </div>

                  <div
                    style={{
                      textAlign: "right",
                      fontFamily: FONTS.statistics,
                      fontSize: 48,
                      fontWeight: 800,
                      lineHeight: 1,
                      fontVariantNumeric: "tabular-nums",
                      color: awayHighlight ? COLORS.highlight : "#F4F4F5",
                      textShadow: "0 2px 10px rgba(0, 0, 0, 0.7)",
                    }}
                  >
                    {fmt(row.awayValue)}
                    {row.suffix ?? ""}
                  </div>
                </div>

                {/* Dual Opposing Proportional Bar */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    height: 14,
                    width: "100%",
                    borderRadius: 999,
                    backgroundColor: "rgba(255, 255, 255, 0.12)",
                    overflow: "hidden",
                    padding: 2,
                  }}
                >
                  <div
                    style={{
                      width: `${homePct}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${homeColor} 0%, #60A5FA 100%)`,
                    }}
                  />
                  <div style={{ flex: 1 }} />
                  <div
                    style={{
                      width: `${awayPct}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: awayHighlight
                        ? `linear-gradient(90deg, ${COLORS.primary} 0%, ${COLORS.highlight} 100%)`
                        : `linear-gradient(90deg, ${awayColor} 0%, #F87171 100%)`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {footerNote?.trim() ? (
          <div
            style={{
              position: "relative",
              padding: "12px 26px 16px",
              borderTop: "1.5px solid rgba(255, 255, 255, 0.12)",
              backgroundColor: "rgba(218, 41, 28, 0.18)",
              textAlign: "center",
              fontFamily: FONTS.statistics,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.1em",
              color: COLORS.highlight,
              textTransform: "uppercase",
            }}
          >
            {footerNote}
          </div>
        ) : null}
      </div>
    </div>
  );
};
