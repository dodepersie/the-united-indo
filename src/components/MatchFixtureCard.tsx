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
              filter: "drop-shadow(0 6px 14px rgba(0, 0, 0, 0.72))",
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
              filter:
                "drop-shadow(0 0 6px rgba(255, 255, 255, 0.55)) drop-shadow(0 6px 14px rgba(0, 0, 0, 0.72))",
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
  // CLASSIC SINGLE-FIXTURE MODE (100% PRESERVED)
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
          width: 900,
          borderRadius: 30,
          background:
            "linear-gradient(155deg, rgba(11, 18, 38, 0.95) 0%, rgba(10, 12, 20, 0.97) 54%, rgba(36, 10, 14, 0.95) 100%)",
          border: "3px solid rgba(255, 255, 255, 0.24)",
          boxShadow:
            "0 34px 92px rgba(0, 0, 0, 0.90), 0 0 48px rgba(29, 78, 216, 0.32)",
          backfaceVisibility: "hidden",
          overflow: "hidden",
          willChange: "transform, opacity",
        }}
      >
        <div
          style={{
            padding: "18px 28px",
            background:
              "linear-gradient(90deg, #1E3A8A 0%, #312E81 48%, #DA291C 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Img
              src={resolveAsset(competitionLogo)}
              style={{
                width: 44,
                height: 44,
                objectFit: "contain",
                filter: "drop-shadow(0 0 10px rgba(255, 255, 255, 0.45))",
              }}
            />
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: "#FFFFFF",
                textTransform: "uppercase",
              }}
            >
              {competition}
            </span>
          </div>
          <span
            style={{
              padding: "5px 16px",
              borderRadius: 999,
              backgroundColor: "rgba(8, 9, 12, 0.72)",
              border: "1px solid rgba(255, 212, 59, 0.45)",
              fontFamily: FONTS.statistics,
              fontSize: 23,
              fontWeight: 800,
              letterSpacing: "0.14em",
              color: COLORS.highlight,
              textTransform: "uppercase",
            }}
          >
            {matchday}
          </span>
        </div>

        <div
          style={{
            padding: "48px 34px 44px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 18,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at 50% 45%, rgba(218, 41, 28, 0.22) 0%, rgba(29, 78, 216, 0.14) 36%, transparent 72%)",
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
                width: 188,
                height: 188,
                borderRadius: 32,
                background:
                  "radial-gradient(circle at 50% 45%, rgba(218, 41, 28, 0.24) 0%, rgba(255, 255, 255, 0.04) 75%)",
                border: "2px solid rgba(218, 41, 28, 0.75)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow:
                  "0 20px 50px rgba(218, 41, 28, 0.35), inset 0 0 24px rgba(218, 41, 28, 0.18)",
              }}
            >
              <Img
                src={resolveAsset(homeCrest)}
                style={{
                  width: 146,
                  height: 146,
                  objectFit: "contain",
                  filter: "drop-shadow(0 10px 22px rgba(0, 0, 0, 0.72))",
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

          <div
            data-fx-vs
            style={{
              position: "relative",
              width: 132,
              height: 184,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              zIndex: 3,
              willChange: "transform, opacity",
            }}
          >
            <svg
              width="132"
              height="184"
              viewBox="0 0 132 184"
              style={{ position: "absolute", inset: 0, overflow: "visible" }}
            >
              <defs>
                <linearGradient
                  id="vsSlashGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#FFD43B" stopOpacity="0" />
                  <stop offset="30%" stopColor="#FFD43B" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="70%" stopColor="#DA291C" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#DA291C" stopOpacity="0" />
                </linearGradient>
                <linearGradient
                  id="vsShieldGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#DA291C" />
                  <stop offset="52%" stopColor="#7F1D1D" />
                  <stop offset="100%" stopColor="#1E3A8A" />
                </linearGradient>
              </defs>
              <line
                x1="98"
                y1="6"
                x2="34"
                y2="178"
                stroke="url(#vsSlashGrad)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <polygon
                points="66,28 122,92 66,156 10,92"
                fill="url(#vsShieldGrad)"
                stroke="#FFD43B"
                strokeWidth="3"
              />
              <polygon
                points="66,40 110,92 66,144 22,92"
                fill="rgba(8, 9, 14, 0.72)"
                stroke="rgba(255, 255, 255, 0.25)"
                strokeWidth="1.5"
              />
            </svg>
            <span
              style={{
                position: "relative",
                fontFamily: FONTS.headline,
                fontSize: 56,
                fontStyle: "italic",
                letterSpacing: "0.02em",
                paddingRight: 4,
                background:
                  "linear-gradient(180deg, #FFFFFF 0%, #FFD43B 55%, #F59E0B 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: "drop-shadow(0 6px 14px rgba(0, 0, 0, 0.95))",
              }}
            >
              VS
            </span>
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
                width: 188,
                height: 188,
                borderRadius: 32,
                background:
                  "radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.14) 0%, rgba(29, 78, 216, 0.14) 55%, rgba(255, 255, 255, 0.03) 100%)",
                border: "2px solid rgba(147, 197, 253, 0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow:
                  "0 20px 50px rgba(0, 0, 0, 0.65), inset 0 0 26px rgba(255, 255, 255, 0.08)",
              }}
            >
              <Img
                src={resolveAsset(awayCrest)}
                style={{
                  width: 150,
                  height: 150,
                  objectFit: "contain",
                  filter:
                    "drop-shadow(0 0 8px rgba(255, 255, 255, 0.65)) drop-shadow(0 10px 22px rgba(0, 0, 0, 0.72))",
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
            display: "flex",
            flexDirection: "column",
            gap: 14,
            padding: "22px 36px 24px",
            borderTop: "1px solid rgba(255, 255, 255, 0.14)",
            backgroundColor: "rgba(8, 9, 14, 0.78)",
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
