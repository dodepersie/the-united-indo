import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { Img } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import {
  LIQUID_GLASS_CARD_STYLE,
  LIQUID_GLASS_PILL_STYLE,
  LiquidGlassSheen,
} from "../lib/liquidGlass";
import type { SecondaryFixtureConfig } from "../lib/schema";
import { COLORS, DEPTH_LAYERS } from "../lib/theme";
import {
  FotMobCalendarIcon,
  FotMobClockIcon,
  FotMobStadiumIcon,
} from "./FotMobContributionBadges";
import { ensureGsapRegistered, GSAP_EASES } from "./GSAPMotionProvider";

ensureGsapRegistered();

type MatchFixtureCardProps = {
  readonly competition: string;
  readonly competitionLogo: string;
  readonly matchday: string;
  readonly homeName: string;
  readonly homeCrest: string;
  readonly awayName: string;
  readonly awayCrest: string;
  readonly dateIndonesia: string;
  readonly kickoffWib: string;
  readonly venue: string;
  readonly secondaryFixture?: SecondaryFixtureConfig;
};

type CompactFixtureRowProps = {
  readonly homeName: string;
  readonly homeCrest: string;
  readonly awayName: string;
  readonly awayCrest: string;
  readonly dateIndonesia: string;
  readonly kickoffWib: string;
  readonly rowIndex: number;
};

const CompactFixtureRow: React.FC<CompactFixtureRowProps> = ({
  homeName,
  homeCrest,
  awayName,
  awayCrest,
  dateIndonesia,
  kickoffWib,
  rowIndex,
}) => (
  <div
    data-fx-row={rowIndex}
    style={{
      padding: "24px 30px 22px",
      display: "flex",
      flexDirection: "column",
      gap: 16,
      position: "relative",
      willChange: "transform, opacity",
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      {/* Home team */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 24,
            background:
              "radial-gradient(circle at 50% 45%, rgba(218, 41, 28, 0.24) 0%, rgba(255, 255, 255, 0.04) 75%)",
            border: "2px solid rgba(218, 41, 28, 0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 12px 28px rgba(218, 41, 28, 0.28)",
          }}
        >
          <Img
            src={resolveAsset(homeCrest)}
            style={{
              width: 84,
              height: 84,
              objectFit: "contain",
              filter: "none",
            }}
          />
        </div>
        <div
          style={{
            fontFamily: FONTS.headline,
            fontSize: 34,
            letterSpacing: "0.025em",
            color: COLORS.text,
            textAlign: "center",
            lineHeight: 1.02,
            textTransform: "uppercase",
          }}
        >
          {homeName}
        </div>
      </div>

      {/* Compact upright VS pill */}
      <div
        style={{
          flexShrink: 0,
          padding: "10px 24px",
          borderRadius: 14,
          backgroundColor: COLORS.primary,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontFamily: FONTS.headline,
            fontSize: 38,
            fontStyle: "normal",
            letterSpacing: "0.04em",
            color: "#FFFFFF",
            lineHeight: 1,
            textShadow: "none",
          }}
        >
          VS
        </span>
      </div>

      {/* Away team */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 24,
            background:
              "radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.14) 0%, rgba(29, 78, 216, 0.14) 55%, rgba(255, 255, 255, 0.03) 100%)",
            border: "2px solid rgba(255, 255, 255, 0.28)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 12px 28px rgba(0, 0, 0, 0.52)",
          }}
        >
          <Img
            src={resolveAsset(awayCrest)}
            style={{
              width: 84,
              height: 84,
              objectFit: "contain",
              filter: "none",
            }}
          />
        </div>
        <div
          style={{
            fontFamily: FONTS.headline,
            fontSize: 34,
            letterSpacing: "0.025em",
            color: COLORS.text,
            textAlign: "center",
            lineHeight: 1.02,
            textTransform: "uppercase",
          }}
        >
          {awayName}
        </div>
      </div>
    </div>

    {/* Compact single-line Date + Kick-off strip */}
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        padding: "10px 20px",
        borderRadius: 14,
        backgroundColor: "rgba(8, 10, 16, 0.62)",
        border: "1px solid rgba(255, 255, 255, 0.12)",
      }}
    >
      <div style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
        <FotMobCalendarIcon size={20} color="rgba(255, 255, 255, 0.78)" />
        <span
          style={{
            fontFamily: FONTS.secondary,
            fontSize: 21,
            fontWeight: 600,
            color: "#FFFFFF",
            letterSpacing: "0.02em",
          }}
        >
          {dateIndonesia}
        </span>
      </div>
      <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 18 }}>•</span>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
        <FotMobClockIcon size={20} color={COLORS.highlight} />
        <span
          style={{
            fontFamily: FONTS.secondary,
            fontSize: 21,
            fontWeight: 700,
            color: COLORS.highlight,
            letterSpacing: "0.02em",
          }}
        >
          {kickoffWib}
        </span>
      </div>
    </div>
  </div>
);

export const MatchFixtureCard: React.FC<MatchFixtureCardProps> = ({
  competition,
  competitionLogo,
  matchday,
  homeName,
  homeCrest,
  awayName,
  awayCrest,
  dateIndonesia,
  kickoffWib,
  venue,
  secondaryFixture,
}) => {
  const isDual = Boolean(secondaryFixture);

  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      timeline.fromTo(
        selector("[data-fx-panel]"),
        { opacity: 0, y: 36, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.44,
          ease: GSAP_EASES.editorialSnap,
        },
        0,
      );

      if (isDual) {
        timeline.fromTo(
          selector("[data-fx-row]"),
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.16,
            ease: GSAP_EASES.editorialSnap,
          },
          0.14,
        );
        return;
      }

      timeline
        .fromTo(
          selector("[data-fx-home]"),
          { opacity: 0, x: -90, scale: 0.84 },
          {
            opacity: 1,
            x: 0,
            scale: 1,
            duration: 0.48,
            ease: GSAP_EASES.slamImpact,
          },
          0.16,
        )
        .fromTo(
          selector("[data-fx-away]"),
          { opacity: 0, x: 90, scale: 0.84 },
          {
            opacity: 1,
            x: 0,
            scale: 1,
            duration: 0.48,
            ease: GSAP_EASES.slamImpact,
          },
          0.16,
        )
        .fromTo(
          selector("[data-fx-vs]"),
          { opacity: 0, scale: 0.35, rotation: -18 },
          {
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 0.42,
            ease: GSAP_EASES.slamImpact,
          },
          0.24,
        )
        .fromTo(
          selector("[data-fx-meta]"),
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.34,
            stagger: 0.1,
            ease: GSAP_EASES.editorialSnap,
          },
          0.42,
        );
    },
    { dependencies: [isDual] },
  );

  // =========================================================================
  // COMPACT DUAL-FIXTURE MODE (e.g., 2 upcoming home fixtures at Old Trafford)
  // =========================================================================
  if (secondaryFixture) {
    return (
      <div
        ref={scope}
        style={{
          width: 900,
          perspective: `${DEPTH_LAYERS.perspectivePx}px`,
        }}
      >
        <div
          data-fx-panel
          style={{
            position: "relative",
            width: 900,
            borderRadius: 28,
            overflow: "hidden",
            ...LIQUID_GLASS_CARD_STYLE,
            backfaceVisibility: "hidden",
            willChange: "transform, opacity",
          }}
        >
          <LiquidGlassSheen borderRadius={28} />

          {/* Compact Header: Competition + Shared Venue */}
          <div
            style={{
              position: "relative",
              padding: "16px 28px",
              background:
                "linear-gradient(125deg, rgba(218, 41, 28, 0.72) 0%, rgba(120, 18, 22, 0.56) 54%, rgba(18, 24, 46, 0.52) 100%)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Img
                src={resolveAsset(competitionLogo)}
                style={{
                  width: 38,
                  height: 38,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.45))",
                }}
              />
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 28,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                }}
              >
                {competition}
              </span>
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 18px",
                borderRadius: 999,
                ...LIQUID_GLASS_PILL_STYLE,
              }}
            >
              <FotMobStadiumIcon size={20} color={COLORS.highlight} />
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: "0.10em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                  lineHeight: 1,
                }}
              >
                {venue}
              </span>
            </div>
          </div>

          {/* Fixture 1 */}
          <CompactFixtureRow
            homeName={homeName}
            homeCrest={homeCrest}
            awayName={awayName}
            awayCrest={awayCrest}
            dateIndonesia={dateIndonesia}
            kickoffWib={kickoffWib}
            rowIndex={0}
          />

          {/* Subtle glass divider */}
          <div
            style={{
              height: 1.5,
              margin: "0 28px",
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 20%, rgba(255,255,255,0.22) 80%, transparent 100%)",
            }}
          />

          {/* Fixture 2 */}
          <CompactFixtureRow
            homeName={secondaryFixture.homeName}
            homeCrest={secondaryFixture.homeCrest}
            awayName={secondaryFixture.awayName}
            awayCrest={secondaryFixture.awayCrest}
            dateIndonesia={secondaryFixture.dateIndonesia}
            kickoffWib={secondaryFixture.kickoffWib}
            rowIndex={1}
          />
        </div>
      </div>
    );
  }

  // =========================================================================
  // CLASSIC SINGLE-FIXTURE MODE (RESTYLED PROGRESSIVE LIQUID-GLASS, ZERO CREST SHADOW)
  // =========================================================================
  return (
    <div
      ref={scope}
      style={{
        width: 900,
        perspective: `${DEPTH_LAYERS.perspectivePx}px`,
      }}
    >
      <div
        data-fx-panel
        style={{
          position: "relative",
          width: 900,
          borderRadius: 28,
          overflow: "hidden",
          ...LIQUID_GLASS_CARD_STYLE,
          border: "2px solid rgba(255, 255, 255, 0.24)",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          willChange: "transform, opacity",
        }}
      >
        <LiquidGlassSheen borderRadius={28} />

        {/* Sleek Crimson-to-Obsidian Progressive Liquid-Glass Header */}
        <div
          style={{
            position: "relative",
            padding: "20px 28px",
            background:
              "linear-gradient(125deg, rgba(218, 41, 28, 0.78) 0%, rgba(130, 18, 20, 0.60) 56%, rgba(16, 20, 32, 0.48) 100%)",
            borderBottom: "1.5px solid rgba(255, 255, 255, 0.20)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                backgroundColor: "rgba(10, 12, 22, 0.65)",
                border: "1.5px solid rgba(255, 255, 255, 0.26)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 7,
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
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: "0.15em",
                color: "#FFFFFF",
                textTransform: "uppercase",
              }}
            >
              {competition}
            </span>
          </div>

          <div
            style={{
              position: "relative",
              overflow: "hidden",
              padding: "8px 20px",
              borderRadius: 999,
              ...LIQUID_GLASS_PILL_STYLE,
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
                fontSize: 23,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: COLORS.highlight,
                textTransform: "uppercase",
                lineHeight: 1,
              }}
            >
              {matchday}
            </span>
          </div>
        </div>

        {/* Clean Matchup Showcase (NO drop-shadow on club crests, crisp modern VS pill) */}
        <div
          style={{
            padding: "44px 36px 40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse at 50% 42%, rgba(218, 41, 28, 0.14) 0%, rgba(16, 20, 32, 0.08) 50%, transparent 78%)",
              pointerEvents: "none",
            }}
          />

          <div
            data-fx-home
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
              zIndex: 2,
              willChange: "transform, opacity",
            }}
          >
            <div
              style={{
                width: 176,
                height: 176,
                borderRadius: 30,
                backgroundColor: "rgba(255, 255, 255, 0.06)",
                border: "1.5px solid rgba(255, 255, 255, 0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Img
                src={resolveAsset(homeCrest)}
                style={{
                  width: 136,
                  height: 136,
                  objectFit: "contain",
                  filter: "none",
                }}
              />
            </div>
            <div
              style={{
                fontFamily: FONTS.headline,
                fontSize: 42,
                letterSpacing: "0.03em",
                color: COLORS.text,
                textAlign: "center",
                lineHeight: 1.02,
                textTransform: "uppercase",
              }}
            >
              {homeName}
            </div>
          </div>

          {/* Crisp Upright Editorial VS Pill Badge */}
          <div
            data-fx-vs
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              flexShrink: 0,
              zIndex: 3,
              willChange: "transform, opacity",
            }}
          >
            <div
              style={{
                width: 2,
                height: 38,
                background:
                  "linear-gradient(180deg, transparent 0%, rgba(255, 255, 255, 0.35) 100%)",
              }}
            />
            <div
              style={{
                padding: "12px 28px",
                borderRadius: 999,
                backgroundColor: COLORS.primary,
                border: "1.5px solid rgba(255, 255, 255, 0.28)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 42,
                  fontWeight: 800,
                  fontStyle: "normal",
                  letterSpacing: "0.08em",
                  color: "#FFFFFF",
                  lineHeight: 1,
                  textShadow: "none",
                }}
              >
                VS
              </span>
            </div>
            <div
              style={{
                width: 2,
                height: 38,
                background:
                  "linear-gradient(180deg, rgba(255, 255, 255, 0.35) 0%, transparent 100%)",
              }}
            />
          </div>

          <div
            data-fx-away
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
              zIndex: 2,
              willChange: "transform, opacity",
            }}
          >
            <div
              style={{
                width: 176,
                height: 176,
                borderRadius: 30,
                backgroundColor: "rgba(255, 255, 255, 0.06)",
                border: "1.5px solid rgba(255, 255, 255, 0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Img
                src={resolveAsset(awayCrest)}
                style={{
                  width: 136,
                  height: 136,
                  objectFit: "contain",
                  filter: "none",
                }}
              />
            </div>
            <div
              style={{
                fontFamily: FONTS.headline,
                fontSize: 42,
                letterSpacing: "0.03em",
                color: COLORS.text,
                textAlign: "center",
                lineHeight: 1.02,
                textTransform: "uppercase",
              }}
            >
              {awayName}
            </div>
          </div>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 14,
            padding: "22px 36px 26px",
            borderTop: "1px solid rgba(255, 255, 255, 0.14)",
            backgroundColor: "rgba(8, 10, 18, 0.56)",
          }}
        >
          {[
            {
              key: "date",
              icon: (
                <FotMobCalendarIcon
                  size={24}
                  color="rgba(255, 255, 255, 0.72)"
                />
              ),
              value: dateIndonesia,
              highlight: false,
            },
            {
              key: "kickoff",
              icon: <FotMobClockIcon size={24} color={COLORS.highlight} />,
              value: kickoffWib,
              highlight: true,
            },
            {
              key: "venue",
              icon: (
                <FotMobStadiumIcon
                  size={24}
                  color="rgba(255, 255, 255, 0.72)"
                />
              ),
              value: venue,
              highlight: false,
            },
          ].map((info) => (
            <div
              key={info.key}
              data-fx-meta
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                willChange: "transform, opacity",
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {info.icon}
              </div>
              <span
                style={{
                  fontFamily: FONTS.secondary,
                  fontSize: 24,
                  fontWeight: info.highlight ? 700 : 600,
                  letterSpacing: "0.02em",
                  color: info.highlight ? COLORS.highlight : COLORS.text,
                  lineHeight: 1.25,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {info.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
