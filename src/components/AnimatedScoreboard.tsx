import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import { formatCountUpNumber, getCountUpProgress } from "../lib/countUp";
import { FONTS } from "../lib/fonts";
import { COLORS } from "../lib/theme";

type TeamBadge = {
  readonly code: string;
  readonly name: string;
  readonly primaryColor: string;
  readonly secondaryColor: string;
  readonly crest?: string;
};

type AnimatedScoreboardProps = {
  readonly home: TeamBadge;
  readonly away: TeamBadge;
  readonly homeScore: number;
  readonly awayScore: number;
  readonly statusLabel: string;
  readonly venueLabel?: string;
  readonly dateLabel?: string;
  readonly delaySec?: number;
  readonly highlightSide?: "home" | "away" | "none";
  readonly pulseAtSec?: number;
};

const ClubCrestPill: React.FC<{ readonly team: TeamBadge }> = ({ team }) => (
  <div
    style={{
      width: 68,
      height: 68,
      borderRadius: 16,
      background: team.crest
        ? "rgba(255,255,255,0.08)"
        : `linear-gradient(145deg, ${team.primaryColor}, ${team.secondaryColor})`,
      border: "2px solid rgba(255,255,255,0.28)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 8px 20px rgba(0,0,0,0.45)",
      flexShrink: 0,
    }}
  >
    {team.crest ? (
      <Img
        src={resolveAsset(team.crest)}
        style={{ width: 52, height: 52, objectFit: "contain" }}
      />
    ) : (
      <span
        style={{
          fontFamily: FONTS.statistics,
          fontSize: 28,
          fontWeight: 800,
          color: team.primaryColor === "#F3F4F6" ? "#0B0D12" : "#FFFFFF",
          letterSpacing: "0.04em",
        }}
      >
        {team.code}
      </span>
    )}
  </div>
);

export const AnimatedScoreboard: React.FC<AnimatedScoreboardProps> = ({
  home,
  away,
  homeScore,
  awayScore,
  statusLabel,
  venueLabel,
  dateLabel,
  delaySec = 0,
  highlightSide = "none",
  pulseAtSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const local = Math.max(0, frame - Math.round(delaySec * fps));
  const enter = spring({
    frame: local,
    fps,
    config: { damping: 18, stiffness: 210, mass: 0.8 },
  });

  const scoreCountT = getCountUpProgress(frame, fps, delaySec + 0.08, 0.55);
  const animatedHomeScore = formatCountUpNumber(homeScore, scoreCountT, {
    decimals: 0,
  });
  const animatedAwayScore = formatCountUpNumber(awayScore, scoreCountT, {
    decimals: 0,
  });

  let scorePop = 1;
  const pulseFrame =
    pulseAtSec !== undefined ? Math.round(pulseAtSec * fps) : undefined;
  if (pulseFrame !== undefined && frame >= pulseFrame) {
    const p = spring({
      frame: frame - pulseFrame,
      fps,
      config: { damping: 12, stiffness: 260 },
    });
    scorePop = 1 + Math.sin(Math.min(1, p) * Math.PI) * 0.16;
  }

  return (
    <div
      style={{
        width: 900,
        backgroundColor: "rgba(10, 12, 18, 0.90)",
        borderRadius: 22,
        border: "1px solid rgba(255, 255, 255, 0.18)",
        overflow: "hidden",
        boxShadow:
          "0 24px 60px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(218, 41, 28, 0.25)",
        opacity: interpolate(local, [0, Math.round(0.16 * fps)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        transform: `translateY(${interpolate(enter, [0, 1], [34, 0])}px) scale(${interpolate(enter, [0, 1], [0.95, 1])})`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 26px",
          background:
            "linear-gradient(90deg, #DA291C 0%, #991B1B 60%, #1F2430 100%)",
        }}
      >
        <span
          style={{
            fontFamily: FONTS.statistics,
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: "#FFFFFF",
            textTransform: "uppercase",
          }}
        >
          {statusLabel}
        </span>
        {dateLabel ? (
          <span
            style={{
              fontFamily: FONTS.secondary,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "rgba(255,255,255,0.92)",
              textTransform: "uppercase",
            }}
          >
            {dateLabel}
          </span>
        ) : null}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "26px 28px",
          gap: 16,
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: 16, flex: 1 }}
        >
          <ClubCrestPill team={home} />
          <div
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 36,
              fontWeight: 800,
              color: highlightSide === "home" ? COLORS.highlight : COLORS.text,
              lineHeight: 1.05,
              textTransform: "uppercase",
            }}
          >
            {home.name}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "10px 26px",
            backgroundColor: "rgba(255,255,255,0.07)",
            borderRadius: 14,
            border: "1px solid rgba(255,255,255,0.14)",
            transform: `scale(${scorePop})`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
              color: highlightSide === "home" ? COLORS.highlight : COLORS.text,
            }}
          >
            {animatedHomeScore}
          </span>
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 54,
              fontWeight: 700,
              color: "rgba(255,255,255,0.45)",
            }}
          >
            -
          </span>
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 78,
              fontWeight: 800,
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
              color: highlightSide === "away" ? COLORS.highlight : COLORS.text,
            }}
          >
            {animatedAwayScore}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 16,
            flex: 1,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 36,
              fontWeight: 800,
              color: highlightSide === "away" ? COLORS.highlight : COLORS.text,
              lineHeight: 1.05,
              textAlign: "right",
              textTransform: "uppercase",
            }}
          >
            {away.name}
          </div>
          <ClubCrestPill team={away} />
        </div>
      </div>

      {venueLabel ? (
        <div
          style={{
            padding: "10px 26px 14px",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontFamily: FONTS.secondary,
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: "0.14em",
              color: COLORS.textMuted,
              textTransform: "uppercase",
            }}
          >
            {venueLabel}
          </span>
        </div>
      ) : null}
    </div>
  );
};
