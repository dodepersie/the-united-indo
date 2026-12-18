import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { Img } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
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
};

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
}) => {
  const scope = useGsapTimeline<HTMLDivElement>(({ timeline, selector }) => {
    timeline
      .fromTo(
        selector("[data-fx-panel]"),
        { opacity: 0, y: 44, rotationX: -12, scale: 0.94 },
        {
          opacity: 1,
          y: 0,
          rotationX: 0,
          scale: 1,
          duration: 0.5,
          ease: GSAP_EASES.editorialSnap,
        },
        0,
      )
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
  });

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
