import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../lib/fonts";
import { COLORS } from "../lib/theme";

export type StatRowConfig = {
  readonly value: number;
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
        gap: 18,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 26px",
          background:
            "linear-gradient(90deg, rgba(218,41,28,0.95) 0%, rgba(120,16,12,0.92) 100%)",
          borderRadius: 16,
          border: "1px solid rgba(255,255,255,0.22)",
          boxShadow: "0 16px 40px rgba(218, 41, 28, 0.35)",
          opacity: interpolate(frame, [0, Math.round(0.14 * fps)], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `translateY(${interpolate(headerEnter, [0, 1], [-24, 0])}px)`,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.secondary,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: COLORS.highlight,
              textTransform: "uppercase",
            }}
          >
            {matchLabel}
          </div>
          <div
            style={{
              fontFamily: FONTS.headline,
              fontSize: 50,
              color: "#FFFFFF",
              letterSpacing: "0.03em",
              lineHeight: 1.05,
              marginTop: 4,
              textTransform: "uppercase",
            }}
          >
            {playerTitle}
          </div>
        </div>
        <div
          style={{
            padding: "8px 18px",
            borderRadius: 10,
            backgroundColor: "rgba(8,9,12,0.45)",
            border: "1px solid rgba(255,212,59,0.5)",
            fontFamily: FONTS.statistics,
            fontSize: 28,
            fontWeight: 800,
            color: COLORS.highlight,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          {roleBadge}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {stats.map((stat) => {
          const revealFrame = Math.round(stat.revealAtSec * fps);
          const isRevealed = frame >= revealFrame;
          if (!isRevealed) {
            return (
              <div
                key={stat.label}
                style={{
                  height: 136,
                  borderRadius: 18,
                  border: "1px dashed rgba(255,255,255,0.08)",
                  backgroundColor: "rgba(10, 12, 18, 0.28)",
                }}
              />
            );
          }

          const local = frame - revealFrame;
          const pop = spring({
            frame: local,
            fps,
            config: { damping: 14, stiffness: 250, mass: 0.7 },
          });
          const countProgress = interpolate(
            local,
            [0, Math.round(0.28 * fps)],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );
          const displayNum = Number.isInteger(stat.value)
            ? Math.max(1, Math.round(stat.value * countProgress))
            : (stat.value * countProgress).toFixed(1);
          const barWidth = interpolate(
            local,
            [0, Math.round(0.34 * fps)],
            [0, 100],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            },
          );

          return (
            <div
              key={stat.label}
              style={{
                height: 136,
                borderRadius: 18,
                backgroundColor: stat.highlight
                  ? "rgba(218, 41, 28, 0.24)"
                  : "rgba(12, 14, 20, 0.88)",
                border: stat.highlight
                  ? `2px solid ${COLORS.highlight}`
                  : "1px solid rgba(255,255,255,0.16)",
                padding: "18px 28px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: stat.highlight
                  ? "0 20px 50px rgba(218, 41, 28, 0.45)"
                  : "0 16px 36px rgba(0, 0, 0, 0.6)",
                transform: `translateX(${interpolate(pop, [0, 1], [-48, 0])}px) scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: 0,
                  height: 5,
                  width: `${barWidth}%`,
                  backgroundColor: stat.accent,
                }}
              />

              <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
                <div
                  style={{
                    minWidth: 112,
                    height: 92,
                    padding: "0 14px",
                    borderRadius: 14,
                    backgroundColor: stat.highlight
                      ? COLORS.highlight
                      : COLORS.primary,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.statistics,
                      fontSize: 72,
                      fontWeight: 800,
                      lineHeight: 1,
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
                      fontSize: 52,
                      color: stat.highlight ? COLORS.highlight : "#FFFFFF",
                      letterSpacing: "0.02em",
                      lineHeight: 1,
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
                      letterSpacing: "0.04em",
                    }}
                  >
                    {stat.sublabel}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
