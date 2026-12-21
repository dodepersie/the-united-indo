import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import {
  LIQUID_GLASS_CARD_STYLE,
  LIQUID_GLASS_PILL_STYLE,
  LiquidGlassSheen,
} from "../lib/liquidGlass";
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
 * - Progressive liquid-glass club crest pill + 1-to-3 clean portrait cards (name only)
 *   + Question Card + compact side-by-side animated Comment & Follow CTA pills.
 */
export const EngagementOutro: React.FC<EngagementOutroProps> = ({
  config,
  defaultBackdrop = "shared/backdrops/old-trafford.jpg",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const durSec = durationInFrames / fps;

  const ctaDelaySec = config.ctaDelaySec ?? Math.min(1.4, durSec * 0.28);
  const followDelaySec = config.followDelaySec ?? Math.min(2.6, durSec * 0.56);

  // Micro-animation timings for Comment & Follow pills (120 FPS smooth)
  const ctaStartFrame = Math.round(ctaDelaySec * fps);
  const followStartFrame = Math.round(followDelaySec * fps);
  const ctaAgeSec = Math.max(0, (frame - ctaStartFrame) / fps);
  const followAgeSec = Math.max(0, (frame - followStartFrame) / fps);

  // Comment speech-bubble 3 typing dots staggered bounce
  const dotY = (phaseOffset: number) =>
    frame >= ctaStartFrame
      ? Math.sin(ctaAgeSec * 6.5 - phaseOffset) * -2.6
      : 0;
  const commentPulse =
    frame >= ctaStartFrame
      ? 1 + Math.sin(ctaAgeSec * 3.6) * 0.025
      : 1;

  // Follow button animated plus -> check pop & diagonal light sweep
  const followPop =
    frame >= followStartFrame
      ? spring({
          frame: frame - followStartFrame,
          fps,
          config: { damping: 12, stiffness: 220, mass: 0.7 },
        })
      : 0;
  const followCheckProgress = interpolate(
    followAgeSec,
    [0.55, 0.85],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const followSweepCycle = (followAgeSec * 0.75) % 1;
  const followSweepX = interpolate(followSweepCycle, [0, 1], [-180, 360]);
  const followPulse =
    frame >= followStartFrame
      ? 1 + Math.sin(followAgeSec * 3.6) * 0.025
      : 1;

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
        { opacity: 0, scale: 0.84, y: 22 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.42,
          ease: GSAP_EASES.editorialSnap,
        },
        ctaDelaySec,
      );

      timeline.fromTo(
        selector("[data-outro-follow]"),
        { opacity: 0, scale: 0.84, y: 22 },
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
              position: "relative",
              overflow: "hidden",
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "10px 24px",
              marginBottom: 8,
              borderRadius: 999,
              ...LIQUID_GLASS_PILL_STYLE,
              willChange: "transform, opacity",
            }}
          >
            <LiquidGlassSheen borderRadius="999px" />
            <Img
              src={resolveAsset(config.matchupPill.homeCrest)}
              style={{
                position: "relative",
                width: 42,
                height: 42,
                objectFit: "contain",
              }}
            />
            <span
              style={{
                position: "relative",
                fontFamily: FONTS.headline,
                fontSize: 34,
                letterSpacing: "0.03em",
                color: "#FFFFFF",
                textTransform: "uppercase",
                lineHeight: 1,
              }}
            >
              {config.matchupPill.homeName}
            </span>
            <span
              style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "5px 16px",
                borderRadius: 999,
                backgroundColor: COLORS.primary,
                border: "1.5px solid rgba(255, 255, 255, 0.28)",
                boxShadow: "none",
                fontFamily: FONTS.statistics,
                fontSize: 32,
                fontWeight: 800,
                fontStyle: "normal",
                fontVariantNumeric: "tabular-nums",
                color: "#FFFFFF",
                letterSpacing: "0.06em",
                lineHeight: 1,
                textShadow: "none",
              }}
            >
              {config.matchupPill.separator ?? "VS"}
            </span>
            <span
              style={{
                position: "relative",
                fontFamily: FONTS.headline,
                fontSize: 34,
                letterSpacing: "0.03em",
                color: "#FFFFFF",
                textTransform: "uppercase",
                lineHeight: 1,
              }}
            >
              {config.matchupPill.awayName}
            </span>
            <Img
              src={resolveAsset(config.matchupPill.awayCrest)}
              style={{
                position: "relative",
                width: 42,
                height: 42,
                objectFit: "contain",
                filter: "drop-shadow(0 0 4px rgba(255, 255, 255, 0.55))",
              }}
            />
          </div>
        ) : null}

        {/* Symmetrical Portrait Row (Clean Name Only — NO tag text above names) */}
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
                  height: config.matchupPill ? 378 : 420,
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
                      "linear-gradient(180deg, rgba(8,9,12,0.12) 0%, transparent 48%, rgba(8,9,12,0.95) 100%)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: 16,
                    left: 12,
                    right: 12,
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.headline,
                      fontSize: p.name.length > 13 ? 31 : 35,
                      color: "#FFFFFF",
                      lineHeight: 1.02,
                      textTransform: "uppercase",
                      whiteSpace: "nowrap",
                      textShadow: "0 6px 18px rgba(0, 0, 0, 0.95)",
                    }}
                  >
                    {p.name}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Progressive Liquid-Glass Question Card */}
        <div
          data-outro-q
          style={{
            position: "relative",
            overflow: "hidden",
            width: 900,
            padding: "24px 32px",
            borderRadius: 24,
            ...LIQUID_GLASS_CARD_STYLE,
            border: `2px solid ${COLORS.primary}`,
            textAlign: "center",
            backfaceVisibility: "hidden",
            willChange: "transform, opacity",
          }}
        >
          <LiquidGlassSheen borderRadius={24} />
          <div
            style={{
              position: "relative",
              fontFamily: FONTS.statistics,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: COLORS.highlight,
              marginBottom: 8,
              textTransform: "uppercase",
            }}
          >
            {config.questionKicker}
          </div>
          <div
            style={{
              position: "relative",
              fontFamily: FONTS.headline,
              fontSize: config.questionTitle.length > 26 ? 52 : 60,
              color: "#FFFFFF",
              letterSpacing: "0.025em",
              lineHeight: 1.04,
              textTransform: "uppercase",
            }}
          >
            {config.questionTitle}
          </div>
        </div>

        {/* Compact Side-by-Side Animated Comment & Follow Pills */}
        <div
          style={{
            width: 900,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            marginTop: 6,
            minHeight: 84,
          }}
        >
          {/* Animated Comment Pill (bouncing typing dots inside chat bubble) */}
          <div
            data-outro-cta
            style={{
              position: "relative",
              overflow: "hidden",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              padding: "14px 32px",
              borderRadius: 999,
              backgroundColor: COLORS.highlight,
              border: "2px solid rgba(255, 255, 255, 0.45)",
              boxShadow: "0 14px 36px rgba(255, 212, 59, 0.38)",
              opacity: 0,
              willChange: "transform, opacity",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                transform: `scale(${commentPulse})`,
              }}
            >
              <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
                <path
                  d="M24 13.4c0 5.1-4.5 9.2-10 9.2-1.5 0-3-.3-4.3-.9L4 23.6l1.7-4.5C4.6 17.6 4 15.6 4 13.4 4 8.3 8.5 4.2 14 4.2s10 4.1 10 9.2z"
                  fill="#08090C"
                />
                <circle
                  cx="9.5"
                  cy={13.5 + dotY(0)}
                  r="1.6"
                  fill={COLORS.highlight}
                />
                <circle
                  cx="14"
                  cy={13.5 + dotY(1.1)}
                  r="1.6"
                  fill={COLORS.highlight}
                />
                <circle
                  cx="18.5"
                  cy={13.5 + dotY(2.2)}
                  r="1.6"
                  fill={COLORS.highlight}
                />
              </svg>
              <span
                style={{
                  fontFamily: FONTS.headline,
                  fontSize: 34,
                  letterSpacing: "0.04em",
                  color: "#08090C",
                  textTransform: "uppercase",
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                }}
              >
                {config.ctaText}
              </span>
            </div>
          </div>

          {/* Animated Follow Pill (plus -> check badge + diagonal shimmer sweep) */}
          <div
            data-outro-follow
            style={{
              position: "relative",
              overflow: "hidden",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              padding: "14px 34px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #DA291C 0%, #991B1B 100%)",
              border: `2px solid ${COLORS.highlight}`,
              boxShadow: "0 14px 38px rgba(218, 41, 28, 0.56)",
              opacity: 0,
              willChange: "transform, opacity",
            }}
          >
            {/* Animated Shimmer Sweep */}
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                width: 90,
                transform: `translateX(${followSweepX}px) skewX(-20deg)`,
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 50%, transparent 100%)",
                pointerEvents: "none",
              }}
            />

            <div
              style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                transform: `scale(${followPulse})`,
              }}
            >
              {/* Animated Plus -> Checkmark Follow Badge */}
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  backgroundColor:
                    followCheckProgress > 0.5 ? COLORS.highlight : "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${0.85 + followPop * 0.15})`,
                }}
              >
                {followCheckProgress > 0.5 ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 13l4 4L19 7"
                      stroke="#08090C"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 5v14M5 12h14"
                      stroke="#991B1B"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>
              <span
                style={{
                  fontFamily: FONTS.headline,
                  fontSize: 34,
                  letterSpacing: "0.05em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                }}
              >
                {config.followText}
              </span>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
