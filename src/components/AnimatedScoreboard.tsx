import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import { formatCountUpNumber, getCountUpProgress } from "../lib/countUp";
import { FONTS } from "../lib/fonts";
import { LIQUID_GLASS_CARD_STYLE, LiquidGlassSheen } from "../lib/liquidGlass";
import { COLORS } from "../lib/theme";
import { FotMobStadiumIcon } from "./FotMobContributionBadges";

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

const ClubCrestIcon: React.FC<{ readonly team: TeamBadge; readonly isAway?: boolean }> = ({
  team,
  isAway = false,
}) =>
  team.crest ? (
    <Img
      src={resolveAsset(team.crest)}
      style={{
        width: 68,
        height: 68,
        objectFit: "contain",
        flexShrink: 0,
        filter: isAway
          ? "drop-shadow(0 0 4px rgba(255, 255, 255, 0.42)) drop-shadow(0 6px 14px rgba(0, 0, 0, 0.65))"
          : "drop-shadow(0 6px 14px rgba(0, 0, 0, 0.65))",
      }}
    />
  ) : (
    <div
      style={{
        width: 66,
        height: 66,
        borderRadius: 16,
        background: `linear-gradient(145deg, ${team.primaryColor}, ${team.secondaryColor})`,
        border: "1.5px solid rgba(255,255,255,0.28)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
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
    scorePop = 1 + Math.sin(Math.min(1, p) * Math.PI) * 0.14;
  }

  return (
    <div
      style={{
        position: "relative",
        width: 900,
        borderRadius: 28,
        ...LIQUID_GLASS_CARD_STYLE,
        overflow: "hidden",
        backfaceVisibility: "hidden",
        opacity: interpolate(local, [0, Math.round(0.16 * fps)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        transform: `translateY(${interpolate(enter, [0, 1], [34, 0])}px) scale(${interpolate(enter, [0, 1], [0.95, 1])})`,
      }}
    >
      <LiquidGlassSheen borderRadius={28} />

      {/* Top Glass Header Strip */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 28px",
          background:
            "linear-gradient(90deg, rgba(218, 41, 28, 0.72) 0%, rgba(153, 27, 27, 0.44) 56%, rgba(255, 255, 255, 0.06) 100%)",
          borderBottom: "1.5px solid rgba(255, 255, 255, 0.18)",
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
            lineHeight: 1,
          }}
        >
          {statusLabel}
        </span>
        {dateLabel ? (
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.1em",
              color: "rgba(255,255,255,0.92)",
              textTransform: "uppercase",
              lineHeight: 1,
            }}
          >
            {dateLabel}
          </span>
        ) : null}
      </div>

      {/* Center Scoreboard Row */}
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "30px 30px",
          gap: 18,
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: 16, flex: 1 }}
        >
          <ClubCrestIcon team={home} />
          <div
            style={{
              fontFamily: FONTS.headline,
              fontSize: 40,
              color: highlightSide === "home" ? COLORS.highlight : "#FFFFFF",
              letterSpacing: "0.025em",
              lineHeight: 1.02,
              textTransform: "uppercase",
            }}
          >
            {home.name}
          </div>
        </div>

        {/* Crisp Flat Upright Score Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            padding: "12px 30px",
            backgroundColor: COLORS.primary,
            borderRadius: 999,
            border: "1.5px solid rgba(255, 255, 255, 0.30)",
            boxShadow: "none",
            transform: `scale(${scorePop})`,
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 72,
              fontWeight: 800,
              fontStyle: "normal",
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
              color: highlightSide === "home" ? COLORS.highlight : "#FFFFFF",
              textShadow: "none",
            }}
          >
            {animatedHomeScore}
          </span>
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 48,
              fontWeight: 700,
              color: "rgba(255,255,255,0.72)",
              lineHeight: 1,
            }}
          >
            -
          </span>
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 72,
              fontWeight: 800,
              fontStyle: "normal",
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
              color: highlightSide === "away" ? COLORS.highlight : "#FFFFFF",
              textShadow: "none",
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
              fontFamily: FONTS.headline,
              fontSize: 40,
              color: highlightSide === "away" ? COLORS.highlight : "#FFFFFF",
              letterSpacing: "0.025em",
              lineHeight: 1.02,
              textAlign: "right",
              textTransform: "uppercase",
            }}
          >
            {away.name}
          </div>
          <ClubCrestIcon team={away} isAway />
        </div>
      </div>

      {/* Bottom Venue Row with FotMob Stadium Icon */}
      {venueLabel ? (
        <div
          style={{
            position: "relative",
            padding: "13px 28px 16px",
            borderTop: "1.5px solid rgba(255,255,255,0.14)",
            backgroundColor: "rgba(8, 10, 18, 0.34)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <FotMobStadiumIcon size={25} color={COLORS.highlight} />
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "0.12em",
              color: "#FFFFFF",
              textTransform: "uppercase",
              lineHeight: 1,
            }}
          >
            {venueLabel}
          </span>
        </div>
      ) : null}
    </div>
  );
};
