import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { AbsoluteFill, Img, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import { VideoScreenSourceCredit } from "../lib/liquidGlass";
import type { IntroConfig } from "../lib/schema";
import { COLORS, DEPTH_LAYERS, SAFE_AREA } from "../lib/theme";
import {
  FotMobCalendarIcon,
  FotMobStadiumIcon,
} from "./FotMobContributionBadges";
import { ensureGsapRegistered, GSAP_EASES } from "./GSAPMotionProvider";

ensureGsapRegistered();

const parseHeroVenueAndDate = (cfg: IntroConfig) => {
  let stadium = cfg.heroStadium?.trim() || "";
  let date = cfg.heroDate?.trim() || "";
  let fallbackLabel = "";

  if (!stadium && !date && cfg.heroCaption?.trim()) {
    const parts = cfg.heroCaption
      .split(/\s*(?:•|\||·|—|–)\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length >= 2) {
      stadium = parts[0];
      date = parts.slice(1).join(" • ");
    } else if (parts.length === 1) {
      const single = parts[0];
      if (
        /\d{4}|\b(jan|feb|mar|apr|mei|may|jun|jul|agu|aug|sep|okt|oct|nov|des|dec)\b/i.test(
          single,
        )
      ) {
        date = single;
      } else if (
        /stadium|trafford|park|arena|bridge|anfield|etihad|emirates|ground|field|lane|villa/i.test(
          single,
        )
      ) {
        stadium = single;
      } else {
        fallbackLabel = single;
      }
    }
  }

  return { stadium, date, fallbackLabel };
};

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
  defaultBackdrop,
  mode = "video",
}) => {
  const resolvedBackdrop =
    config.backdropImage ??
    defaultBackdrop ??
    config.heroPhoto ??
    "shared/backdrops/old-trafford.jpg";
  const isThumb = mode === "thumbnail";
  const { durationInFrames, fps } = useVideoConfig();
  const durSec = Math.max(1.2, durationInFrames / fps);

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

  const { stadium: heroStadium, date: heroDate, fallbackLabel: heroFallback } =
    parseHeroVenueAndDate(config);
  const hasSourceCredit = Boolean(config.sourceCredit?.trim());
  const cardTop = isThumb ? 204 : SAFE_AREA.cardStartY;
  const cardLeft = isThumb ? 60 : SAFE_AREA.columnLeftPx;
  const cardWidth = isThumb ? 960 : SAFE_AREA.columnWidthPx;
  const cardHeight = isThumb
    ? hasSourceCredit
      ? 898
      : 942
    : 960;
  const heroPhotoHeight = isThumb
    ? hasSourceCredit
      ? 484
      : 516
    : 526;

  return (
    <AbsoluteFill
      ref={scope}
      style={{
        backgroundColor: COLORS.background,
        overflow: "hidden",
        perspective: `${DEPTH_LAYERS.perspectivePx}px`,
      }}
    >
      {/* Layer 1: Full-bleed dynamic match/news atmospheric backdrop */}
      <AbsoluteFill data-intro-bg style={{ willChange: "transform" }}>
        <Img
          src={resolveAsset(resolvedBackdrop)}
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

          {/* Aligned Top Header Grid: Left (Date stacked above Stadium) & Right (Competition Badge) */}
          {(heroStadium || heroDate || heroFallback || config.competitionBadge) ? (
            <div
              style={{
                position: "absolute",
                top: 20,
                left: 20,
                right: 20,
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 14,
                pointerEvents: "none",
              }}
            >
              {/* Left Grid: Date Pill on top, Stadium Pill below */}
              <div
                data-intro-support
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: 10,
                }}
              >
                {heroDate ? (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      height: 50,
                      padding: "0 18px",
                      borderRadius: 14,
                      backgroundColor: "rgba(10, 12, 22, 0.80)",
                      backdropFilter: "blur(14px)",
                      WebkitBackdropFilter: "blur(14px)",
                      border: "1.5px solid rgba(255, 255, 255, 0.24)",
                      boxShadow: "0 10px 26px rgba(0, 0, 0, 0.65)",
                      boxSizing: "border-box",
                    }}
                  >
                    <FotMobCalendarIcon
                      size={23}
                      color={config.heroCaptionColor ?? COLORS.highlight}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.statistics,
                        fontSize: 23,
                        fontWeight: 800,
                        letterSpacing: "0.09em",
                        color: COLORS.text,
                        textTransform: "uppercase",
                        lineHeight: 1,
                      }}
                    >
                      {heroDate}
                    </span>
                  </div>
                ) : null}

                {heroStadium ? (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      height: 50,
                      padding: "0 18px",
                      borderRadius: 14,
                      backgroundColor: "rgba(10, 12, 22, 0.80)",
                      backdropFilter: "blur(14px)",
                      WebkitBackdropFilter: "blur(14px)",
                      border: "1.5px solid rgba(255, 255, 255, 0.24)",
                      boxShadow: "0 10px 26px rgba(0, 0, 0, 0.65)",
                      boxSizing: "border-box",
                    }}
                  >
                    <FotMobStadiumIcon
                      size={24}
                      color={config.heroCaptionColor ?? COLORS.highlight}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.statistics,
                        fontSize: 23,
                        fontWeight: 800,
                        letterSpacing: "0.09em",
                        color: COLORS.text,
                        textTransform: "uppercase",
                        lineHeight: 1,
                      }}
                    >
                      {heroStadium}
                    </span>
                  </div>
                ) : null}

                {!heroStadium && !heroDate && heroFallback ? (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      height: 50,
                      padding: "0 18px",
                      borderRadius: 14,
                      backgroundColor: "rgba(10, 12, 22, 0.80)",
                      backdropFilter: "blur(14px)",
                      WebkitBackdropFilter: "blur(14px)",
                      border: "1.5px solid rgba(255, 255, 255, 0.24)",
                      boxShadow: "0 10px 26px rgba(0, 0, 0, 0.65)",
                      boxSizing: "border-box",
                    }}
                  >
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: "50%",
                        backgroundColor:
                          config.heroCaptionColor ?? COLORS.doubtful,
                      }}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.statistics,
                        fontSize: 23,
                        fontWeight: 800,
                        letterSpacing: "0.09em",
                        color: COLORS.text,
                        textTransform: "uppercase",
                        lineHeight: 1,
                      }}
                    >
                      {heroFallback}
                    </span>
                  </div>
                ) : null}
              </div>

              {/* Right Grid: Competition Badge aligned flush with Top-Left Date Pill */}
              {config.competitionBadge ? (
                <div
                  data-intro-support
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 10,
                    height: 50,
                    padding: "0 18px",
                    borderRadius: 14,
                    backgroundColor: "rgba(10, 12, 22, 0.80)",
                    backdropFilter: "blur(14px)",
                    WebkitBackdropFilter: "blur(14px)",
                    border: "1.5px solid rgba(255, 255, 255, 0.24)",
                    boxShadow: "0 10px 26px rgba(0, 0, 0, 0.65)",
                    boxSizing: "border-box",
                    flexShrink: 0,
                  }}
                >
                  <Img
                    src={resolveAsset(config.competitionBadge.logo)}
                    style={{ width: 32, height: 32, objectFit: "contain" }}
                  />
                  <span
                    style={{
                      fontFamily: FONTS.statistics,
                      fontSize: 23,
                      fontWeight: 800,
                      letterSpacing: "0.1em",
                      color: "#FFFFFF",
                      textTransform: "uppercase",
                      lineHeight: 1,
                    }}
                  >
                    {config.competitionBadge.label}
                  </span>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Lower Editorial Headline Stack (supportStrip intentionally omitted) */}
        <div
          style={{
            flex: 1,
            padding: isThumb ? "14px 24px 22px" : "16px 24px 24px",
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
          {/* Progressive Fluid Liquid Glass Scoreboard Pill + Flat Non-Italic Score Pill */}
          {config.matchupPill ? (() => {
            const sep = config.matchupPill.separator ?? "VS";
            const totalChars =
              config.matchupPill.homeName.length +
              sep.length +
              config.matchupPill.awayName.length;
            const matchupFontSize =
              totalChars > 26
                ? isThumb
                  ? 34
                  : 32
                : totalChars > 20
                  ? isThumb
                    ? 40
                    : 38
                  : isThumb
                    ? 44
                    : 42;
            const crestSize = totalChars > 24 ? 42 : 48;

            return (
              <div
                data-intro-headline
                style={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 18,
                  maxWidth: "100%",
                }}
              >
                {/* Soft progressive ambient light behind pill so liquid glass refracts fluidly */}
                <div
                  style={{
                    position: "absolute",
                    inset: "-10px 18px",
                    borderRadius: 999,
                    background:
                      "radial-gradient(ellipse at 25% 50%, rgba(218, 41, 28, 0.26) 0%, rgba(255, 255, 255, 0.08) 50%, rgba(218, 41, 28, 0.22) 100%)",
                    filter: "blur(18px)",
                    pointerEvents: "none",
                  }}
                />

                {/* Outer Progressive Fluid Liquid Glass Pill */}
                <div
                  style={{
                    position: "relative",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 14,
                    padding: isThumb ? "11px 24px" : "11px 22px",
                    borderRadius: 999,
                    overflow: "hidden",
                    background:
                      "linear-gradient(135deg, rgba(255, 255, 255, 0.17) 0%, rgba(255, 255, 255, 0.07) 36%, rgba(16, 20, 32, 0.42) 66%, rgba(255, 255, 255, 0.14) 100%)",
                    backdropFilter: "blur(26px) saturate(190%) brightness(1.08)",
                    WebkitBackdropFilter:
                      "blur(26px) saturate(190%) brightness(1.08)",
                    border: "1.5px solid rgba(255, 255, 255, 0.34)",
                    boxShadow:
                      "inset 0 1.5px 1px rgba(255, 255, 255, 0.50), inset 0 -1.5px 2px rgba(255, 255, 255, 0.14), inset 0 0 24px rgba(255, 255, 255, 0.07), 0 14px 36px rgba(0, 0, 0, 0.55)",
                    maxWidth: "100%",
                  }}
                >
                  {/* Progressive fluid specular glass highlight across top arc */}
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: "4%",
                      right: "4%",
                      height: "52%",
                      borderRadius: "999px 999px 48% 48%",
                      background:
                        "linear-gradient(180deg, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.05) 55%, rgba(255, 255, 255, 0) 100%)",
                      pointerEvents: "none",
                    }}
                  />

                  {/* Subtle progressive fluid refraction sheen sweep */}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 999,
                      background:
                        "linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.09) 28%, rgba(255,255,255,0) 52%, rgba(218,41,28,0.10) 78%, rgba(255,255,255,0.08) 100%)",
                      pointerEvents: "none",
                    }}
                  />

                  <Img
                    src={resolveAsset(config.matchupPill.homeCrest)}
                    style={{
                      position: "relative",
                      width: crestSize,
                      height: crestSize,
                      objectFit: "contain",
                      flexShrink: 0,
                      filter: "drop-shadow(0 4px 10px rgba(0, 0, 0, 0.65))",
                    }}
                  />
                  <span
                    style={{
                      position: "relative",
                      fontFamily: FONTS.headline,
                      fontSize: matchupFontSize,
                      lineHeight: 1,
                      letterSpacing: "0.03em",
                      color: "#FFFFFF",
                      textTransform: "uppercase",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {config.matchupPill.homeName}
                  </span>

                  {/* Inner Upright Scoreboard Score / VS Pill Badge (NO italic, NO shadow) */}
                  <span
                    style={{
                      position: "relative",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "6px 18px",
                      borderRadius: 999,
                      backgroundColor: COLORS.primary,
                      border: "1.5px solid rgba(255, 255, 255, 0.28)",
                      boxShadow: "none",
                      fontFamily: FONTS.statistics,
                      fontSize: Math.round(matchupFontSize * 0.94),
                      fontWeight: 800,
                      fontStyle: "normal",
                      fontVariantNumeric: "tabular-nums",
                      lineHeight: 1,
                      letterSpacing: "0.06em",
                      color: "#FFFFFF",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textShadow: "none",
                    }}
                  >
                    {sep}
                  </span>

                  <span
                    style={{
                      position: "relative",
                      fontFamily: FONTS.headline,
                      fontSize: matchupFontSize,
                      lineHeight: 1,
                      letterSpacing: "0.03em",
                      color: "#FFFFFF",
                      textTransform: "uppercase",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {config.matchupPill.awayName}
                  </span>
                  <Img
                    src={resolveAsset(config.matchupPill.awayCrest)}
                    style={{
                      position: "relative",
                      width: crestSize,
                      height: crestSize,
                      objectFit: "contain",
                      flexShrink: 0,
                      filter:
                        "drop-shadow(0 0 4px rgba(255, 255, 255, 0.42)) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.65))",
                    }}
                  />
                </div>
              </div>
            );
          })() : null}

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

      {/* Source Attribution: below Card Box on static 4:5 & 9:16 thumbnails; bottom-left of video screen once video starts */}
      {hasSourceCredit ? (
        isThumb ? (
          <div
            style={{
              position: "absolute",
              top: cardTop + cardHeight + 22,
              left: cardLeft,
              width: cardWidth,
              textAlign: "left",
              paddingLeft: 4,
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
        ) : (
          <VideoScreenSourceCredit sourceCredit={config.sourceCredit} />
        )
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
