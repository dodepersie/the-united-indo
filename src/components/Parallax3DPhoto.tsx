import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { AbsoluteFill, Img, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import type { ParallaxMotion, PhotoGrade } from "../lib/schema";
import { ensureGsapRegistered, GSAP_EASES } from "./GSAPMotionProvider";

ensureGsapRegistered();

type Parallax3DPhotoProps = {
  readonly src: string;
  readonly motion?: ParallaxMotion;
  readonly grade?: PhotoGrade;
  readonly objectPosition?: string;
  readonly intensity?: number;
  readonly vignetteStrength?: number;
  readonly redRimGlow?: boolean;
  readonly accentGlowColor?: string;
  readonly baseScale?: number;
  readonly blurPx?: number;
  readonly durationSec?: number;
};

const GRADE_FILTERS: Record<PhotoGrade, string> = {
  cinema: "contrast(1.12) saturate(1.06) brightness(0.76)",
  "dark-tension": "contrast(1.24) saturate(0.48) brightness(0.36)",
  "crimson-drama": "contrast(1.18) saturate(0.72) brightness(0.42)",
  "triumph-warm": "contrast(1.14) saturate(1.12) brightness(0.54)",
  "hopeful-green": "contrast(1.14) saturate(0.95) brightness(0.46)",
  "ucl-night": "contrast(1.20) saturate(0.88) brightness(0.42)",
};

/**
 * Multi-layer GSAP 3D Parallax Photographic Backdrop.
 * Full-bleed atmospheric canvas flowing naturally into 15% top/bottom safe zones (ZERO hard letterbox bars!).
 */
export const Parallax3DPhoto: React.FC<Parallax3DPhotoProps> = ({
  src,
  motion = "dolly-in",
  grade = "crimson-drama",
  objectPosition = "50% 42%",
  intensity = 1,
  vignetteStrength = 0.78,
  redRimGlow = true,
  accentGlowColor,
  baseScale = 1.09,
  blurPx = 2.5,
  durationSec,
}) => {
  const { durationInFrames, fps } = useVideoConfig();
  const dur = durationSec ?? durationInFrames / fps;

  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      const bg = selector("[data-parallax-bg]");
      const glow = selector("[data-parallax-glow]");
      const k = intensity;

      switch (motion) {
        case "dolly-in":
          timeline.fromTo(
            bg,
            { scale: baseScale, y: 12 * k, x: 0 },
            {
              scale: baseScale + 0.08 * k,
              y: -14 * k,
              duration: dur,
              ease: GSAP_EASES.sineInOut,
            },
            0,
          );
          break;
        case "dolly-out":
          timeline.fromTo(
            bg,
            { scale: baseScale + 0.09 * k, y: -12 * k },
            {
              scale: baseScale,
              y: 12 * k,
              duration: dur,
              ease: GSAP_EASES.sineInOut,
            },
            0,
          );
          break;
        case "pan-left":
          timeline.fromTo(
            bg,
            { scale: baseScale + 0.05, x: 34 * k },
            {
              scale: baseScale + 0.07,
              x: -34 * k,
              duration: dur,
              ease: GSAP_EASES.sineInOut,
            },
            0,
          );
          break;
        case "pan-right":
          timeline.fromTo(
            bg,
            { scale: baseScale + 0.05, x: -34 * k },
            {
              scale: baseScale + 0.07,
              x: 34 * k,
              duration: dur,
              ease: GSAP_EASES.sineInOut,
            },
            0,
          );
          break;
        case "arc-depth":
          timeline.fromTo(
            bg,
            { scale: baseScale + 0.04, x: -20 * k, y: 12 * k },
            {
              scale: baseScale + 0.09 * k,
              x: 20 * k,
              y: -10 * k,
              duration: dur,
              ease: GSAP_EASES.sineInOut,
            },
            0,
          );
          break;
        case "static":
          timeline.set(bg, { scale: baseScale });
          break;
      }

      if (glow.length > 0 && motion !== "static") {
        timeline.fromTo(
          glow,
          { x: -45, opacity: 0.72 },
          { x: 45, opacity: 1, duration: dur, ease: GSAP_EASES.sineInOut },
          0,
        );
      }
    },
    { dependencies: [motion, intensity, baseScale, dur] },
  );

  const filterStr =
    blurPx > 0
      ? `${GRADE_FILTERS[grade]} blur(${blurPx}px)`
      : GRADE_FILTERS[grade];

  const glowColor = accentGlowColor ?? "rgba(218, 41, 28, 0.30)";

  return (
    <AbsoluteFill ref={scope} style={{ overflow: "hidden" }}>
      <div
        data-parallax-bg
        style={{
          position: "absolute",
          inset: -20,
          willChange: "transform",
        }}
      >
        <Img
          src={resolveAsset(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition,
            filter: filterStr,
          }}
        />
      </div>

      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg,
            rgba(8, 9, 12, ${Math.min(0.92, vignetteStrength + 0.14)}) 0%,
            rgba(8, 9, 12, ${vignetteStrength * 0.36}) 22%,
            rgba(8, 9, 12, ${vignetteStrength * 0.25}) 54%,
            rgba(8, 9, 12, ${Math.min(0.94, vignetteStrength + 0.16)}) 82%,
            rgba(8, 9, 12, 0.96) 100%)`,
        }}
      />

      {redRimGlow ? (
        <div
          data-parallax-glow
          style={{
            position: "absolute",
            inset: -80,
            background: `radial-gradient(circle at 80% 28%, ${glowColor} 0%, rgba(0, 0, 0, 0) 58%)`,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
