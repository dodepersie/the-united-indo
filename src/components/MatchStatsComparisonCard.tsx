import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import { formatCountUpNumber, getCountUpProgress } from "../lib/countUp";
import { FONTS } from "../lib/fonts";
import type { MatchStatsComparisonRow } from "../lib/schema";
import { COLORS } from "../lib/theme";

type MatchStatsComparisonCardProps = {
  readonly competitionLogo?: string;
  readonly headerTitle: string;
  readonly sourceBadge: string;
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
        borderRadius: 24,
        background:
          "linear-gradient(180deg, rgba(14, 17, 26, 0.96) 0%, rgba(9, 10, 16, 0.98) 100%)",
        border: `3px solid ${COLORS.primary}`,
        boxShadow: "0 26px 70px rgba(0, 0, 0, 0.85)",
        overflow: "hidden",
        backfaceVisibility: "hidden",
        transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
        opacity: interpolate(frame, [0, Math.round(0.16 * fps)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      {/* Top Header Strip */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 26px",
          background:
            "linear-gradient(90deg, rgba(218, 41, 28, 0.92) 0%, rgba(125, 18, 14, 0.92) 100%)",
          borderBottom: "2px solid rgba(255, 255, 255, 0.16)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {competitionLogo ? (
            <Img
              src={resolveAsset(competitionLogo)}
              style={{ width: 34, height: 34, objectFit: "contain" }}
            />
          ) : null}
          <span
            style={{
              fontFamily: FONTS.headline,
              fontSize: 38,
              color: "#FFFFFF",
              letterSpacing: "0.03em",
              textTransform: "uppercase",
              lineHeight: 1,
            }}
          >
            {headerTitle}
          </span>
        </div>
        <div
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            backgroundColor: "rgba(8, 9, 12, 0.55)",
            border: "1.5px solid rgba(255, 212, 59, 0.65)",
            fontFamily: FONTS.statistics,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "0.12em",
            color: COLORS.highlight,
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {sourceBadge}
        </div>
      </div>

      {/* Team Scoreboard Header */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "center",
          gap: 16,
          padding: "20px 28px 18px",
          backgroundColor: "rgba(255, 255, 255, 0.03)",
          borderBottom: "2px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Img
            src={resolveAsset(homeCrest)}
            style={{ width: 52, height: 52, objectFit: "contain" }}
          />
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 30,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            {homeName}
          </span>
        </div>

        <div
          style={{
            padding: "6px 22px",
            borderRadius: 14,
            backgroundColor: "rgba(8, 9, 12, 0.85)",
            border: "2px solid rgba(255, 212, 59, 0.5)",
            fontFamily: FONTS.statistics,
            fontSize: 44,
            fontWeight: 800,
            fontVariantNumeric: "tabular-nums",
            color: COLORS.highlight,
            letterSpacing: "0.08em",
            lineHeight: 1,
          }}
        >
          {animatedHomeScore} – {animatedAwayScore}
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
              fontFamily: FONTS.statistics,
              fontSize: 30,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              textAlign: "right",
            }}
          >
            {awayName}
          </span>
          <Img
            src={resolveAsset(awayCrest)}
            style={{ width: 54, height: 54, objectFit: "contain" }}
          />
        </div>
      </div>

      {/* Comparison Rows */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 18,
          padding: "22px 28px 24px",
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
            : 0.16;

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
                    color: homeHighlight ? COLORS.highlight : "#E4E4E7",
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
                    color: "#D4D4D8",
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
                    color: awayHighlight ? COLORS.highlight : "#E4E4E7",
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
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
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

      {footerNote ? (
        <div
          style={{
            padding: "12px 26px 16px",
            borderTop: "2px solid rgba(255, 255, 255, 0.08)",
            backgroundColor: "rgba(218, 41, 28, 0.14)",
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
  );
};
