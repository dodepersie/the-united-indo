import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { Img, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import {
  formatCountUpNumber,
  formatCountUpText,
  getCountUpProgress,
} from "../lib/countUp";
import { FONTS } from "../lib/fonts";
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
          width: 900,
          borderRadius: 24,
          overflow: "hidden",
          backgroundColor: "rgba(10, 12, 18, 0.95)",
          border: `3px solid ${COLORS.primary}`,
          boxShadow: "0 26px 70px rgba(0, 0, 0, 0.84)",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
      >
        {/* Top editorial header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "22px 28px",
            background: `linear-gradient(135deg, ${COLORS.primaryDark} 0%, ${COLORS.primary} 100%)`,
            borderBottom: "2px solid rgba(255,255,255,0.16)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {competitionLogo ? (
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 14,
                  backgroundColor: "rgba(8, 9, 12, 0.88)",
                  border: "2px solid rgba(255,255,255,0.2)",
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
              {headerSubtitle ? (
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
                }}
              >
                {headerTitle}
              </div>
            </div>
          </div>

          {badgeLabel ? (
            <div
              style={{
                padding: "9px 18px",
                borderRadius: 12,
                backgroundColor: "rgba(8, 9, 12, 0.82)",
                border: "2px solid rgba(255, 212, 59, 0.55)",
                fontFamily: FONTS.statistics,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: "0.12em",
                color: COLORS.highlight,
                textTransform: "uppercase",
              }}
            >
              {badgeLabel}
            </div>
          ) : null}
        </div>

        {/* Column headers */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "82px 1fr 78px 92px 104px",
            alignItems: "center",
            padding: "14px 28px 10px 28px",
            borderBottom: "1px solid rgba(255,255,255,0.12)",
            fontFamily: FONTS.statistics,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: COLORS.textMuted,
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
            padding: "14px 20px 20px 20px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {rows.map((row, idx) => {
            const isHighlighted = Boolean(row.highlight);
            const accent = row.highlightColor ?? COLORS.primary;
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

            return (
              <React.Fragment key={row.team}>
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
                        backgroundColor: "rgba(229, 57, 53, 0.55)",
                      }}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.statistics,
                        fontSize: 16,
                        fontWeight: 800,
                        letterSpacing: "0.16em",
                        color: "#FF6B6B",
                        textTransform: "uppercase",
                      }}
                    >
                      ZONA DEGRADASI (18 – 20)
                    </span>
                    <div
                      style={{
                        flex: 1,
                        height: 2,
                        backgroundColor: "rgba(229, 57, 53, 0.55)",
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
                    padding: isHighlighted ? "18px 18px 18px 22px" : "14px 18px 14px 22px",
                    borderRadius: 16,
                    overflow: "hidden",
                    backgroundColor: isHighlighted
                      ? "rgba(24, 14, 18, 0.96)"
                      : "rgba(18, 22, 30, 0.78)",
                    border: isHighlighted
                      ? `3px solid ${accent}`
                      : "2px solid rgba(255,255,255,0.1)",
                    boxShadow: isHighlighted
                      ? `0 12px 32px rgba(0, 0, 0, 0.65)`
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
                      width: isHighlighted ? 8 : 4,
                      backgroundColor: isHighlighted
                        ? accent
                        : row.position >= relegationCutoffPos
                          ? "rgba(229, 57, 53, 0.5)"
                          : "rgba(161, 161, 170, 0.3)",
                    }}
                  />

                  {/* Animated highlight tint overlay on spoken cue */}
                  {isHighlighted ? (
                    <div
                      data-lt-glow={idx}
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: `linear-gradient(90deg, ${accent}33 0%, ${accent}14 60%, transparent 100%)`,
                        opacity: row.highlightAtSec !== undefined ? 0 : 1,
                        pointerEvents: "none",
                      }}
                    />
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
                        backgroundColor: isHighlighted
                          ? accent
                          : row.position >= relegationCutoffPos
                            ? "rgba(229, 57, 53, 0.22)"
                            : "rgba(255, 255, 255, 0.08)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: FONTS.headline,
                        fontSize: 32,
                        color: "#FFFFFF",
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
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <span
                        style={{
                          fontFamily: FONTS.headline,
                          fontSize: isHighlighted ? 38 : 30,
                          lineHeight: 1,
                          letterSpacing: "0.02em",
                          color: isHighlighted ? "#FFFFFF" : "rgba(255,255,255,0.72)",
                          textTransform: "uppercase",
                        }}
                      >
                        {row.team}
                      </span>
                      {row.statusTag ? (
                        <span
                          style={{
                            fontFamily: FONTS.statistics,
                            fontSize: 17,
                            fontWeight: 800,
                            letterSpacing: "0.1em",
                            color: COLORS.highlight,
                            textTransform: "uppercase",
                          }}
                        >
                          {row.statusTag}
                        </span>
                      ) : null}
                    </div>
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
                      color: isHighlighted ? "#FFFFFF" : "rgba(255,255,255,0.58)",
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
                      color: isHighlighted ? "#FCA5A5" : "rgba(255,255,255,0.55)",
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
                          : "rgba(255,255,255,0.08)",
                        textAlign: "center",
                        fontFamily: FONTS.headline,
                        fontSize: isHighlighted ? 36 : 30,
                        lineHeight: 1,
                        fontVariantNumeric: "tabular-nums",
                        color: isHighlighted ? "#08090C" : "rgba(255,255,255,0.8)",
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

        {footerNote ? (
          <div
            style={{
              padding: "12px 24px 16px 24px",
              borderTop: "1px solid rgba(255,255,255,0.1)",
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
