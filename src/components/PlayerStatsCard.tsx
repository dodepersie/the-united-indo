import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import {
  LIQUID_GLASS_CARD_STYLE,
  LIQUID_GLASS_PILL_STYLE,
  LiquidGlassSheen,
} from "../lib/liquidGlass";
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

  const isUnifiedBars =
    stats.length > 0 && stats.every((s) => s.suffix === "%");

  if (isUnifiedBars) {
    return (
      <div style={{ width: 900 }}>
        <div
          style={{
            position: "relative",
            width: 900,
            borderRadius: 28,
            overflow: "hidden",
            ...LIQUID_GLASS_CARD_STYLE,
            backfaceVisibility: "hidden",
            opacity: interpolate(frame, [0, Math.round(0.14 * fps)], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            transform: `translateY(${interpolate(headerEnter, [0, 1], [-22, 0])}px)`,
          }}
        >
          <LiquidGlassSheen borderRadius={28} />

          {/* Unified Crimson-to-Obsidian Header */}
          <div
            style={{
              position: "relative",
              padding: "22px 30px",
              background:
                "linear-gradient(125deg, rgba(218, 41, 28, 0.72) 0%, rgba(130, 18, 22, 0.56) 56%, rgba(16, 20, 32, 0.44) 100%)",
              borderBottom: "1.5px solid rgba(255, 255, 255, 0.20)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              {matchLabel?.trim() ? (
                <div
                  style={{
                    fontFamily: FONTS.statistics,
                    fontSize: 21,
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    color: COLORS.highlight,
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  {matchLabel}
                </div>
              ) : null}
              <div
                style={{
                  fontFamily: FONTS.headline,
                  fontSize: 48,
                  color: "#FFFFFF",
                  letterSpacing: "0.025em",
                  lineHeight: 1.0,
                  textTransform: "uppercase",
                }}
              >
                {playerTitle}
              </div>
            </div>
            {roleBadge?.trim() ? (
              <div
                style={{
                  padding: "8px 18px",
                  borderRadius: 999,
                  ...LIQUID_GLASS_PILL_STYLE,
                  fontFamily: FONTS.statistics,
                  fontSize: 20,
                  fontWeight: 800,
                  color: COLORS.highlight,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  lineHeight: 1,
                }}
              >
                {roleBadge}
              </div>
            ) : null}
          </div>

          {/* All percentage bar rows inside ONE unified liquid-glass card */}
          <div style={{ position: "relative", padding: "12px 30px 26px" }}>
            {stats.map((stat, idx) => {
              const revealFrame = Math.round(stat.revealAtSec * fps);
              const isRevealed = frame >= revealFrame;
              const local = Math.max(0, frame - revealFrame);
              const rawT = isRevealed
                ? interpolate(local, [0, Math.round(0.9 * fps)], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                : 0;
              const easedT = 1 - Math.pow(1 - rawT, 3);
              const displayNum = Math.round(stat.value * easedT);

              return (
                <div
                  key={stat.label}
                  style={{
                    padding: "22px 0 20px",
                    borderTop:
                      idx === 0
                        ? "none"
                        : "1px solid rgba(255, 255, 255, 0.14)",
                    opacity: isRevealed
                      ? interpolate(local, [0, Math.round(0.22 * fps)], [0, 1], {
                          extrapolateLeft: "clamp",
                          extrapolateRight: "clamp",
                        })
                      : 0.25,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontFamily: FONTS.headline,
                          fontSize: 44,
                          color: "#FFFFFF",
                          letterSpacing: "0.025em",
                          lineHeight: 1.0,
                          textTransform: "uppercase",
                        }}
                      >
                        {stat.label}
                      </div>
                      {stat.sublabel?.trim() ? (
                        <div
                          style={{
                            fontFamily: FONTS.secondary,
                            fontSize: 20,
                            fontWeight: 600,
                            color: "rgba(255,255,255,0.68)",
                            marginTop: 4,
                            letterSpacing: "0.05em",
                            textTransform: "uppercase",
                          }}
                        >
                          {stat.sublabel}
                        </div>
                      ) : null}
                    </div>
                    <span
                      style={{
                        fontFamily: FONTS.statistics,
                        fontSize: 66,
                        fontWeight: 800,
                        lineHeight: 0.88,
                        fontVariantNumeric: "tabular-nums",
                        color: stat.highlight ? COLORS.highlight : stat.accent,
                        textShadow: `0 6px 20px rgba(0,0,0,0.65), 0 0 18px ${stat.accent}44`,
                      }}
                    >
                      {displayNum}%
                    </span>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: 18,
                      borderRadius: 999,
                      backgroundColor: "rgba(255, 255, 255, 0.14)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${Math.min(100, Math.max(0, stat.value * easedT))}%`,
                        borderRadius: 999,
                        background: `linear-gradient(90deg, ${stat.accent}CC 0%, ${stat.accent} 100%)`,
                        boxShadow: `0 0 18px ${stat.accent}88`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 900,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* Progressive Liquid-Glass Editorial Header */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          padding: "20px 28px",
          borderRadius: 24,
          ...LIQUID_GLASS_CARD_STYLE,
          backfaceVisibility: "hidden",
          opacity: interpolate(frame, [0, Math.round(0.14 * fps)], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          transform: `translateY(${interpolate(headerEnter, [0, 1], [-22, 0])}px)`,
        }}
      >
        <LiquidGlassSheen borderRadius={24} />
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
                position: "relative",
                overflow: "hidden",
                flexShrink: 0,
                padding: "6px 16px",
                borderRadius: 999,
                ...LIQUID_GLASS_PILL_STYLE,
                fontFamily: FONTS.statistics,
                fontSize: 20,
                fontWeight: 800,
                color: COLORS.highlight,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                lineHeight: 1,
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

          return (
            <div
              key={stat.label}
              style={{
                height: rowHeight,
                borderRadius: 22,
                ...LIQUID_GLASS_CARD_STYLE,
                border: stat.highlight
                  ? `1.5px solid ${stat.accent}99`
                  : "1.5px solid rgba(255,255,255,0.18)",
                padding: hasContributors ? "12px 26px" : "16px 30px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transform: `translateX(${interpolate(pop, [0, 1], [-40, 0])}px)`,
                position: "relative",
                overflow: "hidden",
                backfaceVisibility: "hidden",
              }}
            >
              <LiquidGlassSheen borderRadius={22} tintColor={`${stat.accent}1A`} />

              {/* Sleek inner left vertical accent bar (anti-glitch) */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 6,
                  backgroundColor: stat.accent,
                  opacity: rawT,
                }}
              />

              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: 28,
                  paddingLeft: 6,
                }}
              >
                <div
                  style={{
                    minWidth: hasContributors ? 124 : 138,
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "center",
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.statistics,
                      fontSize: hasContributors ? 66 : 78,
                      fontWeight: 800,
                      lineHeight: 0.92,
                      fontVariantNumeric: "tabular-nums",
                      color: stat.highlight ? COLORS.highlight : stat.accent,
                      textShadow: `0 6px 22px rgba(0,0,0,0.68), 0 0 18px ${stat.accent}40`,
                    }}
                  >
                    {displayNum}
                    {stat.suffix ?? ""}
                  </span>
                </div>

                {/* Crisp vertical hairline divider */}
                <div
                  style={{
                    width: 1.5,
                    height: 58,
                    background:
                      "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.28) 50%, transparent 100%)",
                  }}
                />

                <div>
                  <div
                    style={{
                      fontFamily: FONTS.headline,
                      fontSize: hasContributors ? 42 : 46,
                      color: "#FFFFFF",
                      letterSpacing: "0.025em",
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
                        fontSize: 21,
                        fontWeight: 600,
                        color: "rgba(255,255,255,0.68)",
                        marginTop: 5,
                        letterSpacing: "0.04em",
                        textTransform: "uppercase",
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
                position: "relative",
                overflow: "hidden",
                display: "grid",
                gridTemplateColumns: "1fr 2px 1fr",
                alignItems: "stretch",
                gap: 18,
                padding: "20px 20px 22px",
                borderRadius: 24,
                ...LIQUID_GLASS_CARD_STYLE,
                backfaceVisibility: "hidden",
              }}
            >
              <LiquidGlassSheen borderRadius={24} />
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
              position: "relative",
              overflow: "hidden",
              display: "grid",
              gridTemplateColumns: `repeat(${contributors.length}, 1fr)`,
              gap: 16,
              padding: "22px 20px 20px",
              borderRadius: 24,
              ...LIQUID_GLASS_CARD_STYLE,
              backfaceVisibility: "hidden",
            }}
          >
            <LiquidGlassSheen borderRadius={24} />
            {contributors.map((c, idx) => renderContributorItem(c, idx, false))}
          </div>
        );
      })() : null}
    </div>
  );
};
