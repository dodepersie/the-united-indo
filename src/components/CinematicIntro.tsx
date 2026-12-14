import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import { formatCountUpText, getCountUpProgress } from "../lib/countUp";
import { FONTS } from "../lib/fonts";
import type { IntroConfig } from "../lib/schema";
import { COLORS, DEPTH_LAYERS, SAFE_AREA } from "../lib/theme";
import { ensureGsapRegistered, GSAP_EASES } from "./GSAPMotionProvider";

ensureGsapRegistered();

type CinematicIntroProps = {
  readonly config: IntroConfig;
  readonly defaultBackdrop?: string;
  readonly mode?: "video" | "thumbnail";
};

/**
 * Reusable Master Cinematic Intro (9:16 Video) & 4:5 Thumbnail Composition (1080x1350).
 * - Video mode (1080x1920): starts at y=350 (51px gap below global red progress bar).
 * - Thumbnail mode (1080x1350): strictly reserves 15% top (203px) & 15% bottom (203px) for branding.
 */
export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  config,
  defaultBackdrop = "images/old-trafford.jpg",
  mode = "video",
}) => {
  const isThumb = mode === "thumbnail";
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const durSec = Math.max(1.2, durationInFrames / fps);
  const alertCountT = isThumb ? 1 : getCountUpProgress(frame, fps, 0.08, 0.65);

  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      if (isThumb) {
        timeline.set(selector("[data-intro-bg]"), { scale: 1.07 });
        timeline.set(selector("[data-intro-card]"), {
          scale: 1,
          rotationY: 0,
        });
        return;
      }

      timeline.fromTo(
        selector("[data-intro-bg]"),
        { scale: 1.15, y: 12 },
        {
          scale: 1.06,
          y: -12,
          duration: durSec,
          ease: GSAP_EASES.cinematicDolly,
        },
        0,
      );

      timeline.fromTo(
        selector("[data-intro-card]"),
        { scale: 0.985, y: 10 },
        {
          scale: 1,
          y: 0,
          duration: 0.55,
          ease: GSAP_EASES.editorialSnap,
        },
        0,
      );

      timeline.fromTo(
        selector("[data-intro-hero-img]"),
        { scale: 1.02 },
        { scale: 1.1, duration: durSec, ease: GSAP_EASES.sineInOut },
        0,
      );

      timeline.fromTo(
        selector("[data-intro-support]"),
        { y: 20, opacity: 0.85, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.44,
          stagger: 0.08,
          ease: GSAP_EASES.editorialSnap,
        },
        0,
      );

      timeline.fromTo(
        selector("[data-intro-headline]"),
        { y: 20, scale: 0.96, opacity: 0.92 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.42,
          stagger: 0.05,
          ease: GSAP_EASES.slamImpact,
        },
        0,
      );

      timeline.fromTo(
        selector("[data-intro-sweep]"),
        { x: -340 },
        { x: 680, duration: durSec, ease: "power2.inOut" },
        0,
      );
    },
    { dependencies: [isThumb, durSec] },
  );

  const hasSupportStrip = Boolean(
    config.supportStrip && config.supportStrip.length > 0,
  );
  const hasSourceCredit = Boolean(config.sourceCredit?.trim());
  const cardTop = isThumb ? 204 : SAFE_AREA.cardStartY;
  const cardLeft = isThumb ? 60 : SAFE_AREA.columnLeftPx;
  const cardWidth = isThumb ? 960 : SAFE_AREA.columnWidthPx;
  const cardHeight = isThumb
    ? hasSourceCredit
      ? 908
      : 942
    : 970;
  const heroPhotoHeight = hasSupportStrip
    ? isThumb
      ? 400
      : 426
    : isThumb
      ? hasSourceCredit
        ? 486
        : 510
      : 530;
  const supportStripHeight = isThumb ? 112 : 116;

  return (
    <AbsoluteFill
      ref={scope}
      style={{
        backgroundColor: COLORS.background,
        overflow: "hidden",
        perspective: `${DEPTH_LAYERS.perspectivePx}px`,
      }}
    >
      {/* Layer 1: Full-bleed dark Old Trafford / atmospheric stadium backdrop */}
      <AbsoluteFill data-intro-bg style={{ willChange: "transform" }}>
        <Img
          src={resolveAsset(config.backdropImage ?? defaultBackdrop)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 45%",
            filter: "contrast(1.24) saturate(0.72) brightness(0.30) blur(3px)",
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 38%, rgba(218, 41, 28, 0.34) 0%, rgba(8, 9, 12, 0.12) 52%, rgba(8, 9, 12, 0.94) 100%)",
        }}
      />

      {/* Layer 2: Dominant Broadcast Hero Card strictly inside central 70% safe area */}
      <div
        data-intro-card
        style={{
          position: "absolute",
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
          height: cardHeight,
          borderRadius: 28,
          overflow: "hidden",
          backgroundColor: "#0A0B10",
          border: `3px solid ${COLORS.primary}`,
          boxShadow: "0 34px 96px rgba(0, 0, 0, 0.92)",
          display: "flex",
          flexDirection: "column",
          backfaceVisibility: "hidden",
          willChange: "transform",
        }}
      >
        {/* Top Dominant Full-Width Hero Photo */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: heroPhotoHeight,
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          <Img
            data-intro-hero-img
            src={resolveAsset(config.heroPhoto)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: config.heroObjectPosition ?? "50% 20%",
              filter: "contrast(1.12) saturate(1.06) brightness(0.94)",
              willChange: "transform",
            }}
          />

          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(8,9,12,0.22) 0%, rgba(8,9,12,0) 32%, rgba(8,9,12,0.75) 86%, rgba(10,11,16,0.98) 100%)",
            }}
          />

          {/* Optional Top-Left Alert Counter Badge */}
          {config.alertCounter ? (
            <div
              data-intro-support
              style={{
                position: "absolute",
                top: 18,
                left: 18,
                padding: "9px 18px",
                borderRadius: 14,
                background: "linear-gradient(135deg, #DA291C 0%, #8B110B 100%)",
                border: `2px solid ${COLORS.highlight}`,
                boxShadow: "0 14px 36px rgba(218, 41, 28, 0.68)",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: isThumb ? 54 : 56,
                  fontWeight: 800,
                  lineHeight: 0.9,
                  fontVariantNumeric: "tabular-nums",
                  color: COLORS.highlight,
                }}
              >
                {formatCountUpText(config.alertCounter.value, alertCountT)}
              </span>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span
                  style={{
                    fontFamily: FONTS.statistics,
                    fontSize: 20,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: "#FFFFFF",
                    lineHeight: 1.05,
                    textTransform: "uppercase",
                  }}
                >
                  {config.alertCounter.line1}
                </span>
                <span
                  style={{
                    fontFamily: FONTS.statistics,
                    fontSize: 17,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: COLORS.highlight,
                    lineHeight: 1.05,
                    textTransform: "uppercase",
                  }}
                >
                  {config.alertCounter.line2}
                </span>
              </div>
            </div>
          ) : null}

          {/* Optional Top-Right Competition Badge */}
          {config.competitionBadge ? (
            <div
              data-intro-support
              style={{
                position: "absolute",
                top: 18,
                right: 18,
                padding: "8px 14px",
                borderRadius: 14,
                backgroundColor: "rgba(10, 12, 22, 0.84)",
                border: "1px solid rgba(255, 255, 255, 0.24)",
                display: "flex",
                alignItems: "center",
                gap: 10,
                boxShadow: "0 12px 28px rgba(0, 0, 0, 0.72)",
              }}
            >
              <Img
                src={resolveAsset(config.competitionBadge.logo)}
                style={{ width: 34, height: 34, objectFit: "contain" }}
              />
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                }}
              >
                {config.competitionBadge.label}
              </span>
            </div>
          ) : null}

          {/* Optional Top-Left Photo Caption Pill (stadium & match date) */}
          {config.heroCaption ? (
            <div
              style={{
                position: "absolute",
                top: config.alertCounter ? undefined : 18,
                bottom: config.alertCounter ? 12 : undefined,
                left: 18,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 14px",
                borderRadius: 14,
                backgroundColor: "rgba(10, 12, 22, 0.84)",
                border: "1px solid rgba(255, 255, 255, 0.24)",
                boxShadow: "0 12px 28px rgba(0, 0, 0, 0.72)",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: config.heroCaptionColor ?? COLORS.doubtful,
                }}
              />
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 19,
                  fontWeight: 800,
                  letterSpacing: "0.1em",
                  color: COLORS.text,
                  textTransform: "uppercase",
                }}
              >
                {config.heroCaption}
              </span>
            </div>
          ) : null}
        </div>

        {/* Optional Twin Horizontal Supporting Strip */}
        {hasSupportStrip && config.supportStrip ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${config.supportStrip.length}, 1fr)`,
              gap: 12,
              padding: "10px 18px 8px",
              height: supportStripHeight,
              boxSizing: "border-box",
              backgroundColor: "#0A0B10",
              flexShrink: 0,
            }}
          >
            {config.supportStrip.map((p) => {
              const accent = p.accentColor ?? COLORS.doubtful;
              return (
                <div
                  key={p.name}
                  data-intro-support
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "8px 14px 8px 18px",
                    borderRadius: 16,
                    backgroundColor: "rgba(255, 255, 255, 0.05)",
                    border: `2.5px solid ${accent}99`,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: 6,
                      backgroundColor: accent,
                    }}
                  />
                  <div
                    style={{
                      width: 72,
                      height: 78,
                      borderRadius: 12,
                      overflow: "hidden",
                      border: `1.5px solid ${accent}`,
                      flexShrink: 0,
                    }}
                  >
                    <Img
                      src={resolveAsset(p.photo)}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: p.objectPosition ?? "50% 14%",
                      }}
                    />
                  </div>
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 2 }}
                  >
                    <span
                      style={{
                        fontFamily: FONTS.statistics,
                        fontSize: 16,
                        fontWeight: 800,
                        letterSpacing: "0.14em",
                        color: accent,
                        textTransform: "uppercase",
                      }}
                    >
                      {p.tag}
                    </span>
                    <span
                      style={{
                        fontFamily: FONTS.headline,
                        fontSize: 30,
                        color: "#FFFFFF",
                        lineHeight: 1.0,
                        letterSpacing: "0.02em",
                        textTransform: "uppercase",
                      }}
                    >
                      {p.name}
                    </span>
                    <span
                      style={{
                        fontFamily: FONTS.secondary,
                        fontSize: 14,
                        fontWeight: 600,
                        color: COLORS.textMuted,
                        letterSpacing: "0.04em",
                        textTransform: "uppercase",
                      }}
                    >
                      {p.note}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        {/* Lower Editorial Headline Stack */}
        <div
          style={{
            flex: 1,
            padding: isThumb ? "10px 24px 20px" : "12px 24px 22px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            position: "relative",
            background:
              "linear-gradient(180deg, #0A0B10 0%, rgba(16, 10, 14, 0.99) 100%)",
          }}
        >
          {/* Optional Official Club Crests Pill */}
          {config.matchupPill ? (
            <div
              data-intro-headline
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 18,
                padding: "9px 28px",
                borderRadius: 999,
                backgroundColor: "rgba(18, 20, 28, 0.94)",
                border: "2px solid rgba(255, 255, 255, 0.26)",
                boxShadow: "0 12px 32px rgba(0, 0, 0, 0.82)",
                marginBottom: 12,
              }}
            >
              <Img
                src={resolveAsset(config.matchupPill.homeCrest)}
                style={{ width: 46, height: 46, objectFit: "contain" }}
              />
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                  fontFamily: FONTS.statistics,
                  fontSize: 33,
                  fontWeight: 800,
                  letterSpacing: "0.07em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                }}
              >
                <span>{config.matchupPill.homeName}</span>
                <span
                  style={{
                    color: COLORS.highlight,
                    fontSize: 38,
                    lineHeight: 1,
                    padding: "4px 14px",
                    borderRadius: 10,
                    backgroundColor: "rgba(218, 41, 28, 0.28)",
                    border: "1.5px solid rgba(255, 212, 59, 0.65)",
                    letterSpacing: "0.06em",
                  }}
                >
                  {config.matchupPill.separator ?? "VS"}
                </span>
                <span>{config.matchupPill.awayName}</span>
              </span>
              <Img
                src={resolveAsset(config.matchupPill.awayCrest)}
                style={{
                  width: 48,
                  height: 48,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 4px rgba(255, 255, 255, 0.55))",
                }}
              />
            </div>
          ) : null}

          {/* Crimson Editorial Strip (hidden when kicker is empty) */}
          {config.kicker.trim() ? (
            <div
              data-intro-headline
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "5px 20px",
                backgroundColor: COLORS.primary,
                borderRadius: 6,
                marginBottom: 8,
                boxShadow: "0 8px 24px rgba(218, 41, 28, 0.58)",
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 23,
                  fontWeight: 800,
                  letterSpacing: "0.18em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                }}
              >
                {config.kicker}
              </span>
            </div>
          ) : null}

          {/* Bold Anton 2-Line Headline */}
          <div
            data-intro-headline
            style={{
              fontFamily: FONTS.headline,
              fontSize:
                config.headlineLine1.length > 18
                  ? isThumb
                    ? 80
                    : 78
                  : isThumb
                    ? 96
                    : 94,
              lineHeight: 1.02,
              letterSpacing: "0.025em",
              color: "#FFFFFF",
              textTransform: "uppercase",
              textShadow: "0 12px 34px rgba(0, 0, 0, 0.96)",
            }}
          >
            {config.headlineLine1}
          </div>
          <div
            data-intro-headline
            style={{
              marginTop: 10,
              fontFamily: FONTS.headline,
              fontSize:
                config.headlineLine2.length > 20
                  ? isThumb
                    ? 66
                    : 64
                  : isThumb
                    ? 76
                    : 74,
              lineHeight: 1.04,
              letterSpacing: "0.025em",
              color: COLORS.highlight,
              textTransform: "uppercase",
              textShadow:
                "0 12px 36px rgba(0, 0, 0, 0.98), 0 0 28px rgba(255, 212, 59, 0.28)",
            }}
          >
            {config.headlineLine2}
          </div>

          {/* Optional Subheadline Pill */}
          {config.subheadline ? (
            <div
              data-intro-headline
              style={{
                marginTop: 10,
                padding: "6px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(255, 255, 255, 0.08)",
                border: `1px solid ${COLORS.highlight}66`,
                fontFamily: FONTS.statistics,
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: "#FFFFFF",
                textTransform: "uppercase",
              }}
            >
              {config.subheadline}
            </div>
          ) : null}
        </div>

        {/* Animated crimson light sweep across card */}
        <div
          data-intro-sweep
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(115deg, transparent 36%, rgba(218, 41, 28, 0.24) 50%, transparent 64%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Optional Source Attribution strictly outside & below Card Box */}
      {hasSourceCredit ? (
        <div
          style={{
            position: "absolute",
            top: cardTop + cardHeight + 12,
            left: cardLeft,
            width: cardWidth,
            textAlign: "center",
            fontFamily: FONTS.secondary,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: "0.04em",
            color: "rgba(255, 255, 255, 0.68)",
            textShadow: "0 2px 8px rgba(0, 0, 0, 0.85)",
          }}
        >
          {config.sourceCredit!.trim().toLowerCase().startsWith("source:")
            ? config.sourceCredit!.trim()
            : `Source: ${config.sourceCredit!.trim()}`}
        </div>
      ) : null}

      {/* Smooth atmospheric gradient into top & bottom 15% reserved branding areas */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(8,9,12,0.82) 0%, rgba(8,9,12,0.12) 15%, rgba(8,9,12,0) 26%, rgba(8,9,12,0) 76%, rgba(8,9,12,0.82) 90%, rgba(8,9,12,0.95) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
