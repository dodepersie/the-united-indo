import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import type {
  ContributorTeamsConfig,
  StatContributorConfig,
} from "../lib/schema";
import { COLORS } from "../lib/theme";
import {
  detectContributionKind,
  FotMobContributionBadges,
  FotMobIconStack,
} from "./FotMobContributionBadges";

export type StatRowConfig = {
  readonly value: number;
  readonly decimals?: number;
  readonly suffix?: string;
  readonly label: string;
  readonly sublabel?: string;
  readonly playerName?: string;
  readonly playerPhoto?: string;
  readonly playerObjectPosition?: string;
  readonly playerPhotoScale?: number;
  readonly revealAtSec: number;
  readonly accent: string;
  readonly highlight?: boolean;
};

type PlayerStatsCardProps = {
  readonly matchLabel?: string;
  readonly playerTitle: string;
  readonly roleBadge?: string;
  readonly sourceCredit?: string;
  readonly contributorTeams?: ContributorTeamsConfig;
  readonly contributors?: readonly StatContributorConfig[];
  readonly stats: readonly StatRowConfig[];
};

export const PlayerStatsCard: React.FC<PlayerStatsCardProps> = ({
  matchLabel,
  playerTitle,
  roleBadge,
  sourceCredit,
  contributorTeams,
  contributors,
  stats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hasContributors = Boolean(contributors && contributors.length > 0);
  const rowHeight = hasContributors ? 104 : 132;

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
          {matchLabel?.trim() ? (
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
          ) : (
            <div
              style={{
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
          )}
          {roleBadge?.trim() ? (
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
          ) : null}
        </div>
        {matchLabel?.trim() ? (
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
        ) : null}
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
                  height: rowHeight,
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
                height: rowHeight,
                borderRadius: 18,
                background: stat.highlight
                  ? "linear-gradient(90deg, rgba(218, 41, 28, 0.24) 0%, rgba(12, 14, 22, 0.94) 65%)"
                  : "linear-gradient(90deg, rgba(16, 19, 28, 0.95) 0%, rgba(10, 12, 18, 0.92) 100%)",
                border: stat.highlight
                  ? `3px solid ${COLORS.highlight}`
                  : "3px solid rgba(255,255,255,0.16)",
                padding: hasContributors ? "12px 24px" : "16px 26px",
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
                    minWidth: hasContributors ? 132 : 146,
                    height: hasContributors ? 72 : 88,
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
                      fontSize: hasContributors ? 56 : 66,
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
                      fontSize: hasContributors ? 44 : 48,
                      color: stat.highlight ? COLORS.highlight : "#FFFFFF",
                      letterSpacing: "0.02em",
                      lineHeight: 1.02,
                      textTransform: "uppercase",
                    }}
                  >
                    {stat.label}
                  </div>
                  {stat.sublabel?.trim() ? (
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
                  ) : null}
                </div>
              </div>

              {!hasContributors && (() => {
                const kind = detectContributionKind(stat.label);
                const hasStack =
                  Boolean(kind) &&
                  Number.isInteger(stat.value) &&
                  stat.value >= 1;
                if (!hasStack && !stat.playerPhoto) {
                  return null;
                }
                if (stat.playerPhoto) {
                  const photoScale = stat.playerPhotoScale ?? 1;
                  return (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 18,
                        flexShrink: 0,
                      }}
                    >
                      {stat.playerName?.trim() ? (
                        <span
                          style={{
                            fontFamily: FONTS.statistics,
                            fontSize: 32,
                            fontWeight: 800,
                            letterSpacing: "0.06em",
                            color: "rgba(255, 255, 255, 0.92)",
                            textTransform: "uppercase",
                            textAlign: "right",
                            lineHeight: 1,
                          }}
                        >
                          {stat.playerName}
                        </span>
                      ) : null}
                      <div
                        style={{
                          position: "relative",
                          width: 86,
                          height: 86,
                          marginRight: hasStack && stat.value > 1 ? 14 : 6,
                          flexShrink: 0,
                        }}
                      >
                        <div
                          style={{
                            width: 86,
                            height: 86,
                            borderRadius: "50%",
                            overflow: "hidden",
                            backgroundColor: "#3A3D46",
                            border: "2px solid rgba(255, 255, 255, 0.16)",
                          }}
                        >
                          <Img
                            src={resolveAsset(stat.playerPhoto)}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              objectPosition:
                                stat.playerObjectPosition ?? "50% 14%",
                              transform:
                                photoScale !== 1
                                  ? `scale(${photoScale})`
                                  : undefined,
                              transformOrigin: "50% 18%",
                            }}
                          />
                        </div>
                        {hasStack && kind ? (
                          <div
                            style={{
                              position: "absolute",
                              bottom: -4,
                              right: -12,
                            }}
                          >
                            <FotMobIconStack
                              kind={kind}
                              count={stat.value}
                              size={34}
                              revealAtSec={stat.revealAtSec}
                            />
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                }
                return (
                  <FotMobIconStack
                    kind={kind!}
                    count={stat.value}
                    size={42}
                    revealAtSec={stat.revealAtSec}
                  />
                );
              })()}
            </div>
          );
        })}
      </div>
      {/* Optional Dedicated Bottom Contributors Panel (separated by team when teamSide is set) */}
      {hasContributors && contributors ? (() => {
        const renderContributorItem = (
          c: StatContributorConfig,
          idx: number,
          compactSize = false,
        ) => {
          const cRevealSec = c.revealAtSec ?? 0.25 + idx * 0.08;
          const cStart = Math.max(0, Math.round(cRevealSec * fps));
          const cEnter = interpolate(
            frame,
            [cStart, cStart + Math.max(1, Math.round(0.32 * fps))],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          const hasMulti = (c.goals ?? 0) > 1 || (c.assists ?? 0) > 1;
          const avatarPx = compactSize ? 88 : 100;

          return (
            <div
              key={c.fullName}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                opacity: cEnter,
                transform: `translate3d(0, ${interpolate(cEnter, [0, 1], [16, 0])}px, 0)`,
                backfaceVisibility: "hidden",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: avatarPx,
                  height: avatarPx,
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: avatarPx,
                    height: avatarPx,
                    borderRadius: "50%",
                    overflow: "hidden",
                    backgroundColor: "#3A3D46",
                    border: "2.5px solid rgba(255, 255, 255, 0.18)",
                  }}
                >
                  <Img
                    src={resolveAsset(c.photo)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: c.objectPosition ?? "50% 20%",
                    }}
                  />
                </div>
                {(c.goals ?? 0) > 0 || (c.assists ?? 0) > 0 ? (
                  <div
                    style={{
                      position: "absolute",
                      bottom: -4,
                      right: hasMulti ? -14 : -6,
                    }}
                  >
                    <FotMobContributionBadges
                      goals={c.goals}
                      assists={c.assists}
                      goalsAtSec={cRevealSec + 0.05}
                      assistsAtSec={cRevealSec + 0.08}
                      size={compactSize ? 32 : 36}
                    />
                  </div>
                ) : null}
              </div>

              <div
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: compactSize ? 21 : 24,
                  fontWeight: 800,
                  letterSpacing: "0.04em",
                  lineHeight: 1.12,
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                  textAlign: "center",
                }}
              >
                {c.fullName}
              </div>
            </div>
          );
        };

        const hasTeamSplit =
          Boolean(contributorTeams) ||
          contributors.some((c) => c.teamSide !== undefined);

        if (hasTeamSplit) {
          const homePlayers = contributors.filter(
            (c) => c.teamSide !== "away",
          );
          const awayPlayers = contributors.filter(
            (c) => c.teamSide === "away",
          );

          return (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 2px 1fr",
                alignItems: "stretch",
                gap: 18,
                padding: "18px 20px 20px",
                borderRadius: 20,
                background:
                  "linear-gradient(180deg, rgba(16, 19, 28, 0.96) 0%, rgba(10, 12, 18, 0.96) 100%)",
                border: "2.5px solid rgba(255, 255, 255, 0.16)",
                boxShadow: "0 14px 32px rgba(0, 0, 0, 0.56)",
                backfaceVisibility: "hidden",
              }}
            >
              {/* Home Team Column */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                {contributorTeams ? (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "5px 14px",
                      borderRadius: 999,
                      backgroundColor: "rgba(255, 255, 255, 0.06)",
                      border: "1px solid rgba(255, 255, 255, 0.14)",
                    }}
                  >
                    <Img
                      src={resolveAsset(contributorTeams.homeCrest)}
                      style={{ width: 24, height: 24, objectFit: "contain" }}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.statistics,
                        fontSize: 19,
                        fontWeight: 800,
                        letterSpacing: "0.1em",
                        color: "rgba(255, 255, 255, 0.9)",
                        textTransform: "uppercase",
                      }}
                    >
                      {contributorTeams.homeName}
                    </span>
                  </div>
                ) : null}
                <div
                  style={{
                    width: "100%",
                    display: "grid",
                    gridTemplateColumns: `repeat(${Math.max(1, homePlayers.length)}, 1fr)`,
                    gap: 12,
                  }}
                >
                  {homePlayers.map((c, idx) =>
                    renderContributorItem(c, idx, true),
                  )}
                </div>
              </div>

              {/* Clean Vertical Divider */}
              <div
                style={{
                  width: 2,
                  backgroundColor: "rgba(255, 255, 255, 0.14)",
                  borderRadius: 999,
                }}
              />

              {/* Away Team Column */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                {contributorTeams ? (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "5px 14px",
                      borderRadius: 999,
                      backgroundColor: "rgba(255, 255, 255, 0.06)",
                      border: "1px solid rgba(255, 255, 255, 0.14)",
                    }}
                  >
                    <Img
                      src={resolveAsset(contributorTeams.awayCrest)}
                      style={{ width: 24, height: 24, objectFit: "contain" }}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.statistics,
                        fontSize: 19,
                        fontWeight: 800,
                        letterSpacing: "0.1em",
                        color: "rgba(255, 255, 255, 0.9)",
                        textTransform: "uppercase",
                      }}
                    >
                      {contributorTeams.awayName}
                    </span>
                  </div>
                ) : null}
                <div
                  style={{
                    width: "100%",
                    display: "grid",
                    gridTemplateColumns: `repeat(${Math.max(1, awayPlayers.length)}, 1fr)`,
                    gap: 12,
                  }}
                >
                  {awayPlayers.map((c, idx) =>
                    renderContributorItem(c, homePlayers.length + idx, true),
                  )}
                </div>
              </div>
            </div>
          );
        }

        return (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${contributors.length}, 1fr)`,
              gap: 16,
              padding: "22px 20px 20px",
              borderRadius: 20,
              background:
                "linear-gradient(180deg, rgba(16, 19, 28, 0.96) 0%, rgba(10, 12, 18, 0.96) 100%)",
              border: "2.5px solid rgba(255, 255, 255, 0.16)",
              boxShadow: "0 14px 32px rgba(0, 0, 0, 0.56)",
              backfaceVisibility: "hidden",
            }}
          >
            {contributors.map((c, idx) => renderContributorItem(c, idx, false))}
          </div>
        );
      })() : null}

      {sourceCredit?.trim() ? (
        <div
          style={{
            paddingLeft: 6,
            marginTop: -2,
            textAlign: "left",
            fontFamily: FONTS.secondary,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: "0.04em",
            color: "rgba(255, 255, 255, 0.68)",
            textShadow: "0 2px 8px rgba(0, 0, 0, 0.85)",
          }}
        >
          {sourceCredit.trim().toLowerCase().startsWith("source:")
            ? sourceCredit.trim()
            : `Source: ${sourceCredit.trim()}`}
        </div>
      ) : null}
    </div>
  );
};
