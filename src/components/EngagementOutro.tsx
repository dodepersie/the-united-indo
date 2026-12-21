import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { AbsoluteFill, Img, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import type { OutroConfig } from "../lib/schema";
import { COLORS, DEPTH_LAYERS, SAFE_AREA } from "../lib/theme";
import { ensureGsapRegistered, GSAP_EASES } from "./GSAPMotionProvider";
import { Parallax3DPhoto } from "./Parallax3DPhoto";

ensureGsapRegistered();

type EngagementOutroProps = {
  readonly config: OutroConfig;
  readonly defaultBackdrop?: string;
};

/**
 * Reusable The United Indo Engagement Outro.
 * - Optional club crest pill + 1-to-3 portrait cards + Question Card + speech-synced CTA & Follow pills.
 */
export const EngagementOutro: React.FC<EngagementOutroProps> = ({
  config,
  defaultBackdrop = "shared/backdrops/old-trafford.jpg",
}) => {
  const { durationInFrames, fps } = useVideoConfig();
  const durSec = durationInFrames / fps;

  const ctaDelaySec = config.ctaDelaySec ?? Math.min(1.4, durSec * 0.28);
  const followDelaySec = config.followDelaySec ?? Math.min(2.6, durSec * 0.56);

  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      const pill = selector("[data-outro-pill]");
      if (pill.length > 0) {
        timeline.fromTo(
          pill,
          { opacity: 0, y: -26 },
          { opacity: 1, y: 0, duration: 0.42, ease: GSAP_EASES.editorialSnap },
          0.04,
        );
      }

      timeline.fromTo(
        selector("[data-outro-card]"),
        { opacity: 0, y: 34, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.46,
          stagger: 0.1,
          ease: GSAP_EASES.editorialSnap,
        },
        0.1,
      );

      timeline.fromTo(
        selector("[data-outro-img]"),
        { scale: 1.02 },
        { scale: 1.08, duration: durSec, ease: GSAP_EASES.cinematicDolly },
        0,
      );

      timeline.fromTo(
        selector("[data-outro-q]"),
        { opacity: 0, y: 26, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: GSAP_EASES.editorialSnap,
        },
        0.26,
      );

      timeline.fromTo(
        selector("[data-outro-cta]"),
        { opacity: 0, scale: 0.9, y: 20 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.4,
          ease: GSAP_EASES.editorialSnap,
        },
        ctaDelaySec,
      );

      timeline.fromTo(
        selector("[data-outro-follow]"),
        { opacity: 0, scale: 0.9, y: 20 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.44,
          ease: GSAP_EASES.editorialSnap,
        },
        followDelaySec,
      );
    },
    { dependencies: [ctaDelaySec, followDelaySec, durSec] },
  );

  return (
    <AbsoluteFill
      ref={scope}
      style={{
        backgroundColor: COLORS.background,
        perspective: `${DEPTH_LAYERS.perspectivePx}px`,
      }}
    >
      <Parallax3DPhoto
        src={config.backdropImage ?? defaultBackdrop}
        motion="dolly-out"
        grade="crimson-drama"
        objectPosition="50% 48%"
        vignetteStrength={0.8}
        redRimGlow
      />

      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.cardStartY,
          left: SAFE_AREA.columnLeftPx,
          width: SAFE_AREA.columnWidthPx,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        {config.matchupPill ? (
          <div
            data-outro-pill
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 18,
              padding: "9px 26px",
              borderRadius: 999,
              backgroundColor: "rgba(14, 16, 24, 0.92)",
              border: "1px solid rgba(255, 255, 255, 0.22)",
              boxShadow: "0 14px 36px rgba(0, 0, 0, 0.72)",
              willChange: "transform, opacity",
            }}
          >
            <Img
              src={resolveAsset(config.matchupPill.homeCrest)}
              style={{ width: 40, height: 40, objectFit: "contain" }}
            />
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: "0.08em",
                color: "#FFFFFF",
                textTransform: "uppercase",
              }}
            >
              {config.matchupPill.homeName}{" "}
              <span style={{ color: COLORS.highlight }}>
                {config.matchupPill.separator ?? "VS"}
              </span>{" "}
              {config.matchupPill.awayName}
            </span>
            <Img
              src={resolveAsset(config.matchupPill.awayCrest)}
              style={{
                width: 42,
                height: 42,
                objectFit: "contain",
                filter: "drop-shadow(0 0 4px rgba(255, 255, 255, 0.55))",
              }}
            />
          </div>
        ) : null}

        {/* Symmetrical Portrait Row */}
        <div
          style={{
            width: 900,
            display: "flex",
            gap: 16,
            justifyContent: "center",
          }}
        >
          {config.subjects.map((p) => {
            const accent =
              p.accentColor ??
              (p.isCenter ? COLORS.highlight : COLORS.potentialSolution);
            return (
              <div
                key={p.name}
                data-outro-card
                style={{
                  flex: p.isCenter ? 1.24 : 1,
                  height: config.matchupPill ? 368 : 420,
                  borderRadius: 22,
                  overflow: "hidden",
                  position: "relative",
                  isolation: "isolate",
                  border: `3px solid ${accent}`,
                  boxShadow: "0 20px 48px rgba(0, 0, 0, 0.78)",
                  opacity: 0,
                  backfaceVisibility: "hidden",
                  willChange: "transform, opacity",
                }}
              >
                <Img
                  data-outro-img
                  src={resolveAsset(p.photo)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: p.objectPosition ?? "50% 16%",
                    willChange: "transform",
                  }}
                />
                <AbsoluteFill
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(8,9,12,0.12) 0%, transparent 45%, rgba(8,9,12,0.95) 100%)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: 14,
                    left: 12,
                    right: 12,
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.statistics,
                      fontSize: 18,
                      fontWeight: 800,
                      letterSpacing: "0.14em",
                      color: COLORS.highlight,
                      textTransform: "uppercase",
                    }}
                  >
                    {p.tag}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.headline,
                      fontSize: 34,
                      color: "#FFFFFF",
                      lineHeight: 1.02,
                      textTransform: "uppercase",
                    }}
                  >
                    {p.name}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Question Card */}
        <div
          data-outro-q
          style={{
            width: 900,
            padding: "22px 32px",
            borderRadius: 22,
            backgroundColor: "rgba(12, 14, 20, 0.94)",
            border: `3px solid ${COLORS.primary}`,
            textAlign: "center",
            boxShadow: "0 18px 46px rgba(0, 0, 0, 0.76)",
            backfaceVisibility: "hidden",
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: COLORS.highlight,
              marginBottom: 6,
              textTransform: "uppercase",
            }}
          >
            {config.questionKicker}
          </div>
          <div
            style={{
              fontFamily: FONTS.headline,
              fontSize: config.questionTitle.length > 26 ? 52 : 60,
              color: "#FFFFFF",
              letterSpacing: "0.025em",
              lineHeight: 1.02,
              textTransform: "uppercase",
            }}
          >
            {config.questionTitle}
          </div>
        </div>

        {/* Speech-Synced CTA & Follow Badges */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            minHeight: 158,
          }}
        >
          <div
            data-outro-cta
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "13px 34px",
              borderRadius: 999,
              backgroundColor: COLORS.highlight,
              boxShadow: "0 16px 40px rgba(255, 212, 59, 0.42)",
              opacity: 0,
              willChange: "transform, opacity",
            }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path
                d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
                fill="#08090C"
              />
            </svg>
            <span
              style={{
                fontFamily: FONTS.headline,
                fontSize: 36,
                letterSpacing: "0.03em",
                color: "#08090C",
                textTransform: "uppercase",
              }}
            >
              {config.ctaText}
            </span>
          </div>

          <div
            data-outro-follow
            style={{
              padding: "13px 40px",
              borderRadius: 999,
              background: "linear-gradient(90deg, #DA291C 0%, #991B1B 100%)",
              border: `2px solid ${COLORS.highlight}`,
              boxShadow: "0 18px 46px rgba(218, 41, 28, 0.65)",
              opacity: 0,
              willChange: "transform, opacity",
            }}
          >
            <span
              style={{
                fontFamily: FONTS.headline,
                fontSize: 40,
                letterSpacing: "0.06em",
                color: "#FFFFFF",
                textTransform: "uppercase",
              }}
            >
              {config.followText}
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
