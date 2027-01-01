import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import {
  formatCountUpNumber,
  formatCountUpText,
  getCountUpProgress,
} from "../lib/countUp";
import { FONTS } from "../lib/fonts";
import {
  LIQUID_GLASS_CARD_STYLE,
  LIQUID_GLASS_PILL_STYLE,
  LiquidGlassSheen,
} from "../lib/liquidGlass";
import type { LeagueTableRow } from "../lib/schema";
import { COLORS } from "../lib/theme";
import { ensureGsapRegistered, GSAP_EASES } from "./GSAPMotionProvider";

ensureGsapRegistered();

type LeagueTableCardProps = {
  readonly competitionLogo?: string;
  readonly headerTitle: string;
  readonly headerSubtitle?: string;
  readonly badgeLabel?: string;
  readonly relegationCutoffPos?: number;
  readonly rows: readonly LeagueTableRow[];
  readonly footerNote?: string;
};

export const LeagueTableCard: React.FC<LeagueTableCardProps> = ({
  competitionLogo,
  headerTitle,
  headerSubtitle,
  badgeLabel,
  relegationCutoffPos = 18,
  rows,
  footerNote,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      timeline.fromTo(
        selector("[data-lt-shell]"),
        { opacity: 0, y: 34, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          ease: GSAP_EASES.editorialSnap,
        },
        0.04,
      );

      rows.forEach((row, idx) => {
        const el = selector(`[data-lt-row="${idx}"]`);
        if (el.length > 0) {
          timeline.fromTo(
            el,
            { opacity: 0, x: -24 },
            {
              opacity: 1,
              x: 0,
              duration: 0.34,
              ease: GSAP_EASES.editorialSnap,
            },
            0.16 + idx * 0.08,
          );
        }

        if (row.highlight && row.highlightAtSec !== undefined) {
          const glowEl = selector(`[data-lt-glow="${idx}"]`);
          if (glowEl.length > 0) {
            timeline.fromTo(
              glowEl,
              { opacity: 0 },
              {
                opacity: 1,
                duration: 0.35,
                ease: GSAP_EASES.slamImpact,
              },
              row.highlightAtSec,
            );
          }
        }
      });
    },
    { dependencies: [rows.length] },
  );

  return (
    <div ref={scope} style={{ width: 900 }}>
      <div
        data-lt-shell
        style={{
          position: "relative",
          width: 900,
          borderRadius: 28,
          overflow: "hidden",
          ...LIQUID_GLASS_CARD_STYLE,
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        <LiquidGlassSheen borderRadius={28} />

        {/* Top Progressive Liquid-Glass Editorial Header */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "22px 28px",
            background:
              "linear-gradient(125deg, rgba(218, 41, 28, 0.72) 0%, rgba(145, 22, 18, 0.56) 58%, rgba(16, 20, 32, 0.40) 100%)",
            borderBottom: "1.5px solid rgba(255,255,255,0.22)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {competitionLogo ? (
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  backgroundColor: "rgba(10, 12, 22, 0.65)",
                  backdropFilter: "blur(14px)",
                  WebkitBackdropFilter: "blur(14px)",
                  border: "1.5px solid rgba(255,255,255,0.28)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 8,
                }}
              >
                <Img
                  src={resolveAsset(competitionLogo)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              </div>
            ) : null}
            <div>
              {headerSubtitle?.trim() ? (
                <div
                  style={{
                    fontFamily: FONTS.statistics,
                    fontSize: 20,
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    color: COLORS.highlight,
                    textTransform: "uppercase",
                  }}
                >
                  {headerSubtitle}
                </div>
              ) : null}
              <div
                style={{
                  fontFamily: FONTS.headline,
                  fontSize: 44,
                  lineHeight: 1.02,
                  letterSpacing: "0.02em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                  textShadow: "0 4px 16px rgba(0, 0, 0, 0.55)",
                }}
              >
                {headerTitle}
              </div>
            </div>
          </div>

          {badgeLabel?.trim() ? (
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                padding: "10px 22px",
                borderRadius: 999,
                ...LIQUID_GLASS_PILL_STYLE,
                flexShrink: 0,
              }}
            >
              <LiquidGlassSheen
                borderRadius="999px"
                tintColor="rgba(255, 212, 59, 0.16)"
              />
              <span
                style={{
                  position: "relative",
                  fontFamily: FONTS.statistics,
                  fontSize: 25,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  color: COLORS.highlight,
                  textTransform: "uppercase",
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                  textShadow: "0 2px 10px rgba(0, 0, 0, 0.85)",
                }}
              >
                {badgeLabel}
              </span>
            </div>
          ) : null}
        </div>

        {/* Column headers */}
        <div
          style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: "82px 1fr 78px 92px 104px",
            alignItems: "center",
            padding: "14px 28px 10px 28px",
            borderBottom: "1px solid rgba(255,255,255,0.14)",
            backgroundColor: "rgba(8, 10, 18, 0.28)",
            fontFamily: FONTS.statistics,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: "rgba(255,255,255,0.72)",
            textTransform: "uppercase",
          }}
        >
          <span style={{ textAlign: "center" }}>POS</span>
          <span>KLUB</span>
          <span style={{ textAlign: "center" }}>M</span>
          <span style={{ textAlign: "center" }}>GD</span>
          <span style={{ textAlign: "center", color: COLORS.highlight }}>PTS</span>
        </div>

        {/* Standings rows */}
        <div
          style={{
            position: "relative",
            padding: "16px 20px 22px 20px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {rows.map((row, idx) => {
            const isHighlighted = Boolean(row.highlight);
            const accent = row.highlightColor ?? COLORS.primary;
            const hlStartFrame =
              isHighlighted && row.highlightAtSec !== undefined
                ? Math.round(row.highlightAtSec * fps)
                : 0;
            const hlT = isHighlighted
              ? row.highlightAtSec !== undefined
                ? interpolate(
                    frame,
                    [hlStartFrame, hlStartFrame + Math.max(1, Math.round(0.42 * fps))],
                    [0, 1],
                    {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                      easing: Easing.out(Easing.cubic),
                    },
                  )
                : 1
              : 0;
            const hlSweepX = interpolate(hlT, [0, 1], [-260, 920]);
            const hlSweepOp = interpolate(hlT, [0, 0.25, 0.85, 1], [0, 0.85, 0.35, 0]);
            const rowActive = hlT > 0.05;
            const rowCountT = getCountUpProgress(
              frame,
              fps,
              0.16 + idx * 0.08,
              0.72,
            );
            const animatedPlayed = formatCountUpNumber(row.played, rowCountT, {
              decimals: 0,
            });
            const animatedGd = formatCountUpText(row.gd, rowCountT);
            const animatedPoints = formatCountUpNumber(row.points, rowCountT, {
              decimals: 0,
            });
            const showCutoffDivider =
              idx > 0 &&
              row.position === relegationCutoffPos &&
              rows[idx - 1].position < relegationCutoffPos;
            const showGapDivider =
              idx > 0 &&
              !showCutoffDivider &&
              row.position - rows[idx - 1].position > 1;

            return (
              <React.Fragment key={row.team}>
                {showGapDivider ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      padding: "4px 12px",
                    }}
                  >
                    <div
                      style={{
                        flex: 1,
                        height: 1.5,
                        background:
                          "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 100%)",
                      }}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.statistics,
                        fontSize: 18,
                        fontWeight: 800,
                        letterSpacing: "0.32em",
                        color: "rgba(255,255,255,0.52)",
                        lineHeight: 1,
                      }}
                    >
                      • • •
                    </span>
                    <div
                      style={{
                        flex: 1,
                        height: 1.5,
                        background:
                          "linear-gradient(90deg, rgba(255,255,255,0.28) 0%, transparent 100%)",
                      }}
                    />
                  </div>
                ) : null}
                {showCutoffDivider ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "2px 8px",
                    }}
                  >
                    <div
                      style={{
                        flex: 1,
                        height: 2,
                        backgroundColor: "rgba(229, 57, 53, 0.65)",
                      }}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.statistics,
                        fontSize: 17,
                        fontWeight: 800,
                        letterSpacing: "0.16em",
                        color: "#FF8080",
                        textTransform: "uppercase",
                      }}
                    >
                      ZONA DEGRADASI (18 - 20)
                    </span>
                    <div
                      style={{
                        flex: 1,
                        height: 2,
                        backgroundColor: "rgba(229, 57, 53, 0.65)",
                      }}
                    />
                  </div>
                ) : null}

                <div
                  data-lt-row={idx}
                  style={{
                    position: "relative",
                    display: "grid",
                    gridTemplateColumns: "74px 1fr 78px 92px 104px",
                    alignItems: "center",
                    padding: "16px 18px 16px 22px",
                    borderRadius: 16,
                    overflow: "hidden",
                    backgroundColor: rowActive
                      ? "rgba(22, 14, 22, 0.72)"
                      : "rgba(16, 20, 32, 0.44)",
                    border: rowActive
                      ? `2.5px solid ${accent}`
                      : "1.5px solid rgba(255,255,255,0.14)",
                    boxShadow: rowActive
                      ? `0 12px 32px rgba(0, 0, 0, 0.56), 0 0 ${Math.round(24 * hlT)}px ${accent}48`
                      : "none",
                    transform: rowActive
                      ? `scale(${interpolate(hlT, [0, 0.5, 1], [1, 1.022, 1.01])})`
                      : "none",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                >
                  {/* Separate inner left accent bar (anti-glitch: never borderLeft + borderRadius) */}
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: 0,
                      width: rowActive ? 9 : 4,
                      backgroundColor: rowActive
                        ? accent
                        : row.position >= relegationCutoffPos
                          ? "rgba(229, 57, 53, 0.55)"
                          : "rgba(255, 255, 255, 0.22)",
                    }}
                  />

                  {/* Animated highlight tint overlay + light sweep on spoken cue */}
                  {isHighlighted ? (
                    <>
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          background: `linear-gradient(90deg, ${accent}44 0%, ${accent}1A 62%, transparent 100%)`,
                          opacity: hlT,
                          pointerEvents: "none",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          top: 0,
                          bottom: 0,
                          width: 240,
                          transform: `translate3d(${hlSweepX}px, 0, 0)`,
                          background: `linear-gradient(90deg, transparent 0%, ${accent}66 50%, transparent 100%)`,
                          opacity: hlSweepOp,
                          pointerEvents: "none",
                        }}
                      />
                    </>
                  ) : null}

                  {/* Position pill */}
                  <div
                    style={{
                      position: "relative",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 52,
                        height: 46,
                        borderRadius: 11,
                        backgroundColor: rowActive
                          ? accent
                          : row.position >= relegationCutoffPos
                            ? "rgba(229, 57, 53, 0.26)"
                            : "rgba(255, 255, 255, 0.10)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: FONTS.headline,
                        fontSize: 32,
                        color: rowActive && accent === "#FFD43B" ? "#0A0B10" : "#FFFFFF",
                      }}
                    >
                      {row.position}
                    </div>
                  </div>

                  {/* Club crest + name */}
                  <div
                    style={{
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      paddingLeft: 6,
                    }}
                  >
                    <Img
                      src={resolveAsset(row.crest)}
                      style={{
                        width: isHighlighted ? 52 : 42,
                        height: isHighlighted ? 52 : 42,
                        objectFit: "contain",
                      }}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.headline,
                        fontSize: isHighlighted ? 38 : 30,
                        lineHeight: 1,
                        letterSpacing: "0.02em",
                        color: isHighlighted ? "#FFFFFF" : "rgba(255,255,255,0.82)",
                        textTransform: "uppercase",
                      }}
                    >
                      {row.team}
                    </span>
                  </div>

                  {/* Played */}
                  <div
                    style={{
                      position: "relative",
                      textAlign: "center",
                      fontFamily: FONTS.statistics,
                      fontSize: isHighlighted ? 30 : 26,
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                      color: isHighlighted ? "#FFFFFF" : "rgba(255,255,255,0.68)",
                    }}
                  >
                    {animatedPlayed}
                  </div>

                  {/* Goal difference */}
                  <div
                    style={{
                      position: "relative",
                      textAlign: "center",
                      fontFamily: FONTS.statistics,
                      fontSize: isHighlighted ? 30 : 26,
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                      color: isHighlighted ? "#FCA5A5" : "rgba(255,255,255,0.65)",
                    }}
                  >
                    {animatedGd}
                  </div>

                  {/* Points */}
                  <div
                    style={{
                      position: "relative",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        minWidth: 74,
                        padding: "6px 12px",
                        borderRadius: 11,
                        backgroundColor: isHighlighted
                          ? COLORS.highlight
                          : "rgba(255,255,255,0.12)",
                        textAlign: "center",
                        fontFamily: FONTS.headline,
                        fontSize: isHighlighted ? 36 : 30,
                        lineHeight: 1,
                        fontVariantNumeric: "tabular-nums",
                        color: isHighlighted ? "#08090C" : "#FFFFFF",
                      }}
                    >
                      {animatedPoints}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {footerNote?.trim() ? (
          <div
            style={{
              position: "relative",
              padding: "12px 24px 16px 24px",
              borderTop: "1px solid rgba(255,255,255,0.14)",
              textAlign: "center",
              fontFamily: FONTS.statistics,
              fontSize: 19,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: COLORS.textMuted,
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
