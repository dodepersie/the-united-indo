import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../lib/fonts";
import { COLORS } from "../lib/theme";
import {
  detectContributionKind,
  FotMobIconStack,
} from "./FotMobContributionBadges";

export type StatRowConfig = {
  readonly value: number;
  readonly decimals?: number;
  readonly suffix?: string;
  readonly label: string;
  readonly sublabel: string;
  readonly revealAtSec: number;
  readonly accent: string;
  readonly highlight?: boolean;
};

type PlayerStatsCardProps = {
  readonly matchLabel: string;
  readonly playerTitle: string;
  readonly roleBadge: string;
  readonly stats: readonly StatRowConfig[];
};

export const PlayerStatsCard: React.FC<PlayerStatsCardProps> = ({
  matchLabel,
  playerTitle,
  roleBadge,
  stats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 200 },
  });

  return (
    <div
      style={{
        width: 900,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* Restyled Clean Editorial Header (zero overlap) */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          padding: "18px 26px",
          background:
            "linear-gradient(135deg, rgba(22, 12, 16, 0.96) 0%, rgba(12, 14, 22, 0.96) 100%)",
          borderRadius: 20,
          border: `3px solid ${COLORS.primary}`,
          boxShadow: "0 18px 44px rgba(0, 0, 0, 0.72)",
          backfaceVisibility: "hidden",
          opacity: interpolate(frame, [0, Math.round(0.14 * fps)], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `translateY(${interpolate(headerEnter, [0, 1], [-22, 0])}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 8,
            backgroundColor: COLORS.primary,
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            paddingLeft: 8,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.14em",
              color: COLORS.highlight,
              textTransform: "uppercase",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {matchLabel}
          </span>
          <div
            style={{
              flexShrink: 0,
              padding: "5px 14px",
              borderRadius: 999,
              backgroundColor: "rgba(218, 41, 28, 0.24)",
              border: "1.5px solid rgba(255, 212, 59, 0.55)",
              fontFamily: FONTS.statistics,
              fontSize: 20,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {roleBadge}
          </div>
        </div>
        <div
          style={{
            paddingLeft: 8,
            fontFamily: FONTS.headline,
            fontSize: 52,
            color: "#FFFFFF",
            letterSpacing: "0.025em",
            lineHeight: 1.0,
            textTransform: "uppercase",
          }}
        >
          {playerTitle}
        </div>
      </div>

      {/* Stat Rows with Smooth 0.95s Ease-Out Count-Up */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {stats.map((stat) => {
          const revealFrame = Math.round(stat.revealAtSec * fps);
          const isRevealed = frame >= revealFrame;
          if (!isRevealed) {
            return (
              <div
                key={stat.label}
                style={{
                  height: 132,
                  borderRadius: 18,
                  border: "2px solid rgba(255,255,255,0.06)",
                  backgroundColor: "rgba(10, 12, 18, 0.28)",
                }}
              />
            );
          }

          const local = frame - revealFrame;
          const pop = spring({
            frame: local,
            fps,
            config: { damping: 16, stiffness: 220, mass: 0.75 },
          });
          const rawT = interpolate(
            local,
            [0, Math.round(0.95 * fps)],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          const easedT = 1 - Math.pow(1 - rawT, 3);
          const decimals =
            stat.decimals ?? (Number.isInteger(stat.value) ? 0 : 2);
          const currentVal = stat.value * easedT;
          const displayNum =
            decimals === 0
              ? String(Math.round(currentVal))
              : currentVal.toFixed(decimals);

          const barWidth = easedT * 100;

          return (
            <div
              key={stat.label}
              style={{
                height: 132,
                borderRadius: 18,
                background: stat.highlight
                  ? "linear-gradient(90deg, rgba(218, 41, 28, 0.24) 0%, rgba(12, 14, 22, 0.94) 65%)"
                  : "linear-gradient(90deg, rgba(16, 19, 28, 0.95) 0%, rgba(10, 12, 18, 0.92) 100%)",
                border: stat.highlight
                  ? `3px solid ${COLORS.highlight}`
                  : "3px solid rgba(255,255,255,0.16)",
                padding: "16px 26px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: stat.highlight
                  ? "0 18px 46px rgba(218, 41, 28, 0.34)"
                  : "0 14px 32px rgba(0, 0, 0, 0.56)",
                transform: `translateX(${interpolate(pop, [0, 1], [-40, 0])}px)`,
                position: "relative",
                overflow: "hidden",
                backfaceVisibility: "hidden",
              }}
            >
              {/* Animated bottom progress bar */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: 0,
                  height: 6,
                  width: `${barWidth}%`,
                  backgroundColor: stat.accent,
                }}
              />

              <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
                <div
                  style={{
                    minWidth: 146,
                    height: 88,
                    padding: "0 16px",
                    borderRadius: 14,
                    background: stat.highlight
                      ? "linear-gradient(135deg, #FFD43B 0%, #F59E0B 100%)"
                      : "linear-gradient(135deg, #DA291C 0%, #991B1B 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 10px 24px rgba(0,0,0,0.48)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.statistics,
                      fontSize: 66,
                      fontWeight: 800,
                      lineHeight: 1,
                      fontVariantNumeric: "tabular-nums",
                      color: stat.highlight ? "#08090C" : "#FFFFFF",
                    }}
                  >
                    {displayNum}
                    {stat.suffix ?? ""}
                  </span>
                </div>

                <div>
                  <div
                    style={{
                      fontFamily: FONTS.headline,
                      fontSize: 48,
                      color: stat.highlight ? COLORS.highlight : "#FFFFFF",
                      letterSpacing: "0.02em",
                      lineHeight: 1.02,
                      textTransform: "uppercase",
                    }}
                  >
                    {stat.label}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.secondary,
                      fontSize: 22,
                      fontWeight: 600,
                      color: COLORS.textMuted,
                      marginTop: 6,
                      letterSpacing: "0.03em",
                    }}
                  >
                    {stat.sublabel}
                  </div>
                </div>
              </div>

              {(() => {
                const kind = detectContributionKind(stat.label);
                const intVal = Math.floor(stat.value);
                if (!kind || intVal < 1) return null;
                return (
                  <FotMobIconStack
                    kind={kind}
                    count={intVal}
                    size={42}
                    revealAtSec={stat.revealAtSec}
                  />
                );
              })()}
            </div>
          );
        })}
      </div>
    </div>
  );
};
