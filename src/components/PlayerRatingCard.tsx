import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { resolveAsset } from "../lib/assets";
import {
  formatCountUpNumber,
  formatCountUpText,
  getCountUpProgress,
} from "../lib/countUp";
import { FONTS } from "../lib/fonts";
import type { PlayerRatingData } from "../lib/schema";
import {
  COLORS,
  getRatingColor,
  getRatingTierLabel,
  SAFE_AREA,
} from "../lib/theme";
import {
  detectContributionKind,
  FotMobContributionBadges,
  parseLeadingInt,
} from "./FotMobContributionBadges";

type PlayerRatingCardProps = {
  readonly player: PlayerRatingData;
  readonly sectionTitle: string;
  readonly indexInSection: number;
  readonly totalInSection: number;
  readonly heroMode?: boolean;
  readonly transitionDirection?: "left" | "right" | "up";
  readonly clubCrest?: string;
  readonly scoreBadge?: {
    readonly homeCrest: string;
    readonly awayCrest: string;
    readonly homeScore: number;
    readonly awayScore: number;
    readonly highlightSide?: "home" | "away";
  };
};

export const PlayerRatingCard: React.FC<PlayerRatingCardProps> = ({
  player,
  sectionTitle,
  indexInSection,
  totalInSection,
  heroMode = false,
  transitionDirection = "left",
  clubCrest = "images/crest-man-utd.png",
  scoreBadge,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enterSpring = spring({
    frame,
    fps,
    config: heroMode
      ? { damping: 14, stiffness: 220, mass: 0.7 }
      : { damping: 18, stiffness: 240, mass: 0.72 },
  });

  const ratingSpring = spring({
    frame: Math.max(0, frame - Math.round(0.1 * fps)),
    fps,
    config: { damping: 13, stiffness: 260, mass: 0.65 },
  });

  const photoProgress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    },
  );

  const secondaryStartFrame = Math.floor(durationInFrames * 0.56);
  const secondaryOpacity =
    heroMode && player.secondaryPhoto
      ? interpolate(
          frame,
          [secondaryStartFrame, secondaryStartFrame + Math.max(1, Math.round(0.32 * fps))],
          [0, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          },
        )
      : 0;

  const ratingColor = getRatingColor(player.rating, player.potm);
  const tierLabel = getRatingTierLabel(player.rating, player.potm);

  const countT = getCountUpProgress(frame, fps, 0.08, 0.55);
  const animatedRating =
    player.rating === null
      ? "N/A"
      : formatCountUpNumber(player.rating, countT, { decimals: 1 });

  const slideX =
    transitionDirection === "left"
      ? interpolate(enterSpring, [0, 1], [80, 0])
      : transitionDirection === "right"
        ? interpolate(enterSpring, [0, 1], [-80, 0])
        : 0;
  const slideY =
    transitionDirection === "up"
      ? interpolate(enterSpring, [0, 1], [60, 0])
      : 0;
  const cardOpacity = interpolate(frame, [0, Math.max(1, Math.round(0.26 * fps))], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.quad),
  });

  const isHighlighted = Boolean(player.potm || player.standout || heroMode);
  const borderGlow = player.potm
    ? `2px solid ${COLORS.highlight}`
    : player.standout
      ? `2px solid ${ratingColor}`
      : "2px solid rgba(255, 255, 255, 0.22)";

  const yellowCardFrame =
    player.yellowCardAtSec !== undefined
      ? Math.round(player.yellowCardAtSec * fps)
      : Math.round(0.18 * fps);
  const showYellowCard = Boolean(player.yellowCard) && frame >= yellowCardFrame;
  const yellowPop = showYellowCard
    ? spring({
        frame: Math.max(0, frame - yellowCardFrame),
        fps,
        config: { damping: 12, stiffness: 280 },
      })
    : 0;

  const miniStats = player.miniStats;
  const portraitHeight = miniStats && miniStats.length > 0 ? 575 : 655;

  const inferredGoalStat = miniStats?.find(
    (st) => detectContributionKind(st.label) === "goal",
  );
  const inferredAssistStat = miniStats?.find(
    (st) => detectContributionKind(st.label) === "assist",
  );
  const resolvedGoals =
    player.goals ??
    (inferredGoalStat ? parseLeadingInt(inferredGoalStat.value) : 0);
  const resolvedAssists =
    player.assists ??
    (inferredAssistStat ? parseLeadingInt(inferredAssistStat.value) : 0);
  const resolvedGoalsAtSec =
    player.goalsAtSec ?? inferredGoalStat?.revealAtSec ?? 0.16;
  const resolvedAssistsAtSec =
    player.assistsAtSec ?? inferredAssistStat?.revealAtSec ?? 0.22;

  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_AREA.cardStartY,
        left: SAFE_AREA.columnLeftPx,
        width: SAFE_AREA.columnWidthPx,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        opacity: cardOpacity,
        transform: `translate3d(${slideX}px, ${slideY}px, 0)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "10px 20px",
            borderRadius: 14,
            backgroundColor: "rgba(10, 12, 18, 0.88)",
            border: "1px solid rgba(255, 255, 255, 0.16)",
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: COLORS.primary,
              boxShadow: "0 0 10px #DA291C",
            }}
          />
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "0.14em",
              color: "#FFFFFF",
              textTransform: "uppercase",
            }}
          >
            {sectionTitle}
          </span>
          <div style={{ display: "flex", gap: 6, marginLeft: 4 }}>
            {Array.from({ length: totalInSection }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: idx === indexInSection ? 22 : 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor:
                    idx === indexInSection
                      ? COLORS.highlight
                      : idx < indexInSection
                        ? COLORS.primary
                        : "rgba(255, 255, 255, 0.24)",
                }}
              />
            ))}
          </div>
        </div>

        {scoreBadge ? (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 16px",
              borderRadius: 14,
              backgroundColor: "rgba(10, 12, 18, 0.88)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
            }}
          >
            <Img
              src={resolveAsset(scoreBadge.homeCrest)}
              style={{ width: 32, height: 32, objectFit: "contain" }}
            />
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: "0.06em",
                color: "#FFFFFF",
              }}
            >
              <span
                style={{
                  color:
                    scoreBadge.highlightSide === "home"
                      ? COLORS.highlight
                      : "#FFFFFF",
                }}
              >
                {scoreBadge.homeScore}
              </span>{" "}
              -{" "}
              <span
                style={{
                  color:
                    scoreBadge.highlightSide === "away"
                      ? COLORS.highlight
                      : "#FFFFFF",
                }}
              >
                {scoreBadge.awayScore}
              </span>
            </span>
            <Img
              src={resolveAsset(scoreBadge.awayCrest)}
              style={{ width: 32, height: 32, objectFit: "contain" }}
            />
          </div>
        ) : null}
      </div>

      <div
        style={{
          position: "relative",
          width: 900,
          height: portraitHeight,
          borderRadius: 26,
          overflow: "hidden",
          isolation: "isolate",
          backfaceVisibility: "hidden",
          background: player.isMatchAction
            ? "#0C0E14"
            : "radial-gradient(circle at 50% 38%, #1A1B20 0%, #0E0F12 58%, #090A0D 100%)",
          border: borderGlow,
          boxShadow: player.potm
            ? "0 28px 80px rgba(0, 0, 0, 0.85), 0 0 46px rgba(14, 165, 233, 0.36)"
            : isHighlighted
              ? "0 26px 74px rgba(0, 0, 0, 0.85), 0 0 38px rgba(218, 41, 28, 0.35)"
              : "0 26px 70px rgba(0, 0, 0, 0.82)",
        }}
      >
        <Img
          src={resolveAsset(player.photo)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: player.isMatchAction ? "cover" : "contain",
            objectPosition: player.isMatchAction
              ? (player.objectPosition ?? "50% 18%")
              : "50% 100%",
            filter: "contrast(1.06) saturate(1.06)",
            transform: `scale(${interpolate(photoProgress, [0, 1], [1.01, 1.07])})`,
            transformOrigin: "50% 35%",
          }}
        />

        {!player.isMatchAction ? (
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(90deg, rgba(9,10,13,0.95) 0%, rgba(9,10,13,0.45) 18%, transparent 32%, transparent 68%, rgba(9,10,13,0.45) 82%, rgba(9,10,13,0.95) 100%)",
            }}
          />
        ) : null}

        {heroMode && player.secondaryPhoto ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: secondaryOpacity,
              background: "#0C0E14",
              pointerEvents: "none",
              backfaceVisibility: "hidden",
            }}
          >
            <Img
              src={resolveAsset(player.secondaryPhoto)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 18%",
                transform: `scale(${interpolate(photoProgress, [0.55, 1], [1.02, 1.08], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
                transformOrigin: "50% 35%",
              }}
            />
          </div>
        ) : null}

        <AbsoluteFill
          style={{
            background: player.potm
              ? "radial-gradient(circle at 86% 14%, rgba(14, 165, 233, 0.28) 0%, transparent 52%)"
              : "radial-gradient(circle at 86% 14%, rgba(218, 41, 28, 0.24) 0%, transparent 52%)",
            mixBlendMode: "screen",
          }}
        />

        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(8,9,12,0.34) 0%, rgba(8,9,12,0.02) 32%, rgba(8,9,12,0.16) 58%, rgba(8,9,12,0.92) 86%, rgba(8,9,12,0.98) 100%)",
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 22,
            left: 22,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            alignItems: "flex-start",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 18px",
              borderRadius: 14,
              backgroundColor: "rgba(8, 9, 12, 0.84)",
              border: "1px solid rgba(255, 255, 255, 0.22)",
              boxShadow: "0 10px 26px rgba(0, 0, 0, 0.65)",
            }}
          >
            <Img
              src={resolveAsset(clubCrest)}
              style={{ width: 32, height: 32, objectFit: "contain" }}
            />
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 38,
                fontWeight: 800,
                color: "#FFFFFF",
                lineHeight: 1,
              }}
            >
              #{player.shirtNumber}
            </span>
          </div>

          {resolvedGoals > 0 || resolvedAssists > 0 ? (
            <FotMobContributionBadges
              goals={resolvedGoals}
              assists={resolvedAssists}
              goalsAtSec={resolvedGoalsAtSec}
              assistsAtSec={resolvedAssistsAtSec}
              size={44}
              showLabel
            />
          ) : null}

          {player.minuteOn !== undefined ? (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 16px",
                borderRadius: 10,
                backgroundColor: "rgba(22, 163, 74, 0.92)",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                boxShadow: "0 8px 22px rgba(22, 163, 74, 0.45)",
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  color: "#FFFFFF",
                }}
              >
                ▲ SUB ON {player.minuteOn}&apos;
              </span>
            </div>
          ) : null}

          {player.note ? (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 16px",
                borderRadius: 10,
                backgroundColor:
                  player.rating === null
                    ? "rgba(218, 41, 28, 0.92)"
                    : "rgba(15, 23, 42, 0.86)",
                border: "1px solid rgba(255, 255, 255, 0.24)",
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                }}
              >
                ▼ {player.note}
              </span>
            </div>
          ) : null}

          {showYellowCard ? (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 16px",
                borderRadius: 12,
                backgroundColor: "rgba(8, 9, 12, 0.90)",
                border: `2px solid ${COLORS.yellowCard}`,
                boxShadow: "0 10px 28px rgba(250, 204, 21, 0.45)",
                transform: `scale(${interpolate(yellowPop, [0, 1], [0.5, 1])})`,
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 30,
                  borderRadius: 4,
                  backgroundColor: COLORS.yellowCard,
                  boxShadow: "0 0 12px rgba(250, 204, 21, 0.7)",
                }}
              />
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  color: COLORS.yellowCard,
                }}
              >
                KARTU KUNING
              </span>
            </div>
          ) : null}
        </div>

        <div
          style={{
            position: "absolute",
            top: 22,
            right: 22,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 8,
            transform: `scale(${interpolate(ratingSpring, [0, 1], [0.72, 1])})`,
            transformOrigin: "top right",
          }}
        >
          <div
            style={{
              minWidth: 168,
              padding: "14px 26px",
              borderRadius: 20,
              backgroundColor: ratingColor,
              border: player.potm
                ? `3px solid ${COLORS.highlight}`
                : "2px solid rgba(255, 255, 255, 0.34)",
              boxShadow: `0 16px 40px ${ratingColor}88, 0 10px 24px rgba(0, 0, 0, 0.65)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontFamily: FONTS.secondary,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: "rgba(255, 255, 255, 0.92)",
                textTransform: "uppercase",
              }}
            >
              {player.potm ? "★ FOTMOB POTM" : "FOTMOB"}
            </span>
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: player.rating === null ? 72 : 88,
                fontWeight: 800,
                lineHeight: 0.94,
                fontVariantNumeric: "tabular-nums",
                color: "#FFFFFF",
                textShadow: "0 4px 16px rgba(0, 0, 0, 0.35)",
                marginTop: 2,
              }}
            >
              {animatedRating}
            </span>
          </div>

          <div
            style={{
              padding: "5px 14px",
              borderRadius: 8,
              backgroundColor: "rgba(8, 9, 12, 0.86)",
              border: `1px solid ${player.potm ? COLORS.highlight : ratingColor}`,
              fontFamily: FONTS.statistics,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: "0.14em",
              color: player.potm ? COLORS.highlight : "#FFFFFF",
            }}
          >
            {tierLabel}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: 28,
            right: 28,
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 8,
                height: 24,
                borderRadius: 3,
                backgroundColor: player.potm
                  ? COLORS.highlight
                  : COLORS.primary,
              }}
            />
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: "0.16em",
                color: player.potm
                  ? COLORS.highlight
                  : "rgba(255, 255, 255, 0.88)",
                textTransform: "uppercase",
              }}
            >
              {player.roleLabel}
            </span>
          </div>
          <div
            style={{
              fontFamily: FONTS.headline,
              fontSize: player.name.length > 14 ? 76 : 88,
              lineHeight: 0.96,
              letterSpacing: "0.02em",
              color: "#FFFFFF",
              textTransform: "uppercase",
              textShadow: "0 10px 30px rgba(0, 0, 0, 0.96)",
            }}
          >
            {player.name}
          </div>
        </div>
      </div>

      {miniStats && miniStats.length > 0 ? (
        <div style={{ display: "flex", gap: 14, width: 900 }}>
          {miniStats.map((st) => {
            const revealFrame = Math.round(st.revealAtSec * fps);
            const revealed = frame >= revealFrame;
            const stSpring = revealed
              ? spring({
                  frame: frame - revealFrame,
                  fps,
                  config: { damping: 14, stiffness: 260 },
                })
              : 0;
            const miniCountT = revealed
              ? getCountUpProgress(frame, fps, st.revealAtSec, 0.65)
              : 0;
            const displayMiniValue = revealed
              ? formatCountUpText(st.value, miniCountT)
              : formatCountUpText(st.value, 0);

            return (
              <div
                key={st.label}
                style={{
                  flex: 1,
                  padding: "14px 18px",
                  borderRadius: 16,
                  backgroundColor: revealed
                    ? "rgba(12, 14, 20, 0.92)"
                    : "rgba(12, 14, 20, 0.42)",
                  border: revealed
                    ? `2px solid ${st.accent ?? COLORS.highlight}`
                    : "1px dashed rgba(255, 255, 255, 0.14)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 14,
                  opacity: revealed ? 1 : 0.35,
                  transform: `scale(${revealed ? interpolate(stSpring, [0, 1], [0.88, 1]) : 0.96})`,
                  boxShadow: revealed
                    ? "0 14px 32px rgba(0, 0, 0, 0.65)"
                    : "none",
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.statistics,
                    fontSize: 52,
                    fontWeight: 800,
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                    color: st.accent ?? COLORS.highlight,
                  }}
                >
                  {displayMiniValue}
                </span>
                <span
                  style={{
                    fontFamily: FONTS.statistics,
                    fontSize: 24,
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    color: "#FFFFFF",
                    textTransform: "uppercase",
                    lineHeight: 1.05,
                  }}
                >
                  {st.label}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}

      <div
        style={{
          width: 900,
          padding: "18px 24px",
          borderRadius: 18,
          backgroundColor: COLORS.surface,
          border: isHighlighted
            ? `1px solid ${player.potm ? COLORS.highlight : ratingColor}`
            : `1px solid ${COLORS.surfaceBorder}`,
          borderLeft: `6px solid ${player.potm ? COLORS.highlight : ratingColor}`,
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.7)",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.statistics,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.12em",
            color:
              player.potm || player.standout ? COLORS.highlight : "#FFFFFF",
            textTransform: "uppercase",
          }}
        >
          {player.highlightTag}
        </div>
        <div
          style={{
            fontFamily: FONTS.secondary,
            fontSize: 22,
            fontWeight: 600,
            color: COLORS.textMuted,
          }}
        >
          {player.summaryNote}
        </div>
      </div>
    </div>
  );
};
