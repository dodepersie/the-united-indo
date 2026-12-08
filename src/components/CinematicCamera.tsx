import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { AbsoluteFill, useVideoConfig } from "remotion";
import type { CameraMovementType, EntryTransitionType } from "../lib/schema";
import { DEPTH_LAYERS } from "../lib/theme";
import { ensureGsapRegistered, GSAP_EASES } from "./GSAPMotionProvider";

ensureGsapRegistered();

type CinematicCameraProps = {
  readonly movement?: CameraMovementType;
  readonly entry?: EntryTransitionType;
  readonly entryDurationSec?: number;
  readonly intensity?: number;
  readonly durationSec?: number;
  readonly children: React.ReactNode;
};

/**
 * Deterministic GSAP 3D Camera Rig (60/120 FPS scrub-safe).
 * Subtle motion blur ONLY during fast entry bursts; crisp sub-pixel stable borders during hold.
 */
export const CinematicCamera: React.FC<CinematicCameraProps> = ({
  movement = "dolly-in",
  entry = "none",
  entryDurationSec = 0.42,
  intensity = 1,
  durationSec,
  children,
}) => {
  const { durationInFrames, fps } = useVideoConfig();
  const sceneDur = durationSec ?? durationInFrames / fps;

  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      const rig = selector("[data-cam-rig]");
      const veil = selector("[data-cam-entry]");

      switch (entry) {
        case "perspective-swing":
          timeline.fromTo(
            veil,
            {
              opacity: 0,
              rotationY: -9,
              scale: 1.07,
              x: 42,
              filter: "blur(5px)",
            },
            {
              opacity: 1,
              rotationY: 0,
              scale: 1,
              x: 0,
              filter: "blur(0px)",
              duration: entryDurationSec,
              ease: GSAP_EASES.editorialSnap,
            },
            0,
          );
          break;
        case "depth-wipe-left":
          timeline.fromTo(
            veil,
            {
              clipPath: "inset(0% 0% 0% 100%)",
              x: 56,
              filter: "blur(4px)",
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              x: 0,
              filter: "blur(0px)",
              duration: entryDurationSec,
              ease: GSAP_EASES.expoOut,
            },
            0,
          );
          break;
        case "depth-wipe-right":
          timeline.fromTo(
            veil,
            {
              clipPath: "inset(0% 100% 0% 0%)",
              x: -56,
              filter: "blur(4px)",
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              x: 0,
              filter: "blur(0px)",
              duration: entryDurationSec,
              ease: GSAP_EASES.expoOut,
            },
            0,
          );
          break;
        case "mask-reveal-up":
          timeline.fromTo(
            veil,
            {
              clipPath: "inset(14% 0% 0% 0%)",
              opacity: 0,
              y: 34,
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              y: 0,
              duration: entryDurationSec,
              ease: GSAP_EASES.editorialSnap,
            },
            0,
          );
          break;
        case "push-in-blur":
          timeline.fromTo(
            veil,
            {
              opacity: 0,
              scale: 1.12,
              z: -90,
              filter: "blur(6px)",
            },
            {
              opacity: 1,
              scale: 1,
              z: 0,
              filter: "blur(0px)",
              duration: entryDurationSec,
              ease: GSAP_EASES.expoOut,
            },
            0,
          );
          break;
        case "editorial-cut":
          timeline.fromTo(
            veil,
            { opacity: 0.15, scale: 1.03 },
            {
              opacity: 1,
              scale: 1,
              duration: Math.min(0.28, entryDurationSec),
              ease: GSAP_EASES.power3Out,
            },
            0,
          );
          break;
        case "none":
        default:
          break;
      }

      const k = intensity;
      switch (movement) {
        case "orbit":
          timeline.fromTo(
            rig,
            { x: -8 * k, y: 5 * k },
            {
              x: 8 * k,
              y: -5 * k,
              duration: sceneDur,
              ease: GSAP_EASES.sineInOut,
            },
            0,
          );
          break;
        case "dolly-in":
          timeline.fromTo(
            rig,
            { y: 7 * k },
            {
              y: -7 * k,
              duration: sceneDur,
              ease: GSAP_EASES.cinematicDolly,
            },
            0,
          );
          break;
        case "dolly-out":
          timeline.fromTo(
            rig,
            { y: -6 * k },
            {
              y: 6 * k,
              duration: sceneDur,
              ease: GSAP_EASES.cinematicDolly,
            },
            0,
          );
          break;
        case "track-left":
          timeline.fromTo(
            rig,
            { x: 10 * k },
            {
              x: -10 * k,
              duration: sceneDur,
              ease: GSAP_EASES.sineInOut,
            },
            0,
          );
          break;
        case "track-right":
          timeline.fromTo(
            rig,
            { x: -10 * k },
            {
              x: 10 * k,
              duration: sceneDur,
              ease: GSAP_EASES.sineInOut,
            },
            0,
          );
          break;
        case "vertical-reveal":
          timeline.fromTo(
            rig,
            { y: 10 * k },
            {
              y: -8 * k,
              duration: sceneDur,
              ease: GSAP_EASES.cinematicDolly,
            },
            0,
          );
          break;
        case "perspective-arc":
          timeline.fromTo(
            rig,
            { x: -8 * k, y: 4 * k },
            {
              x: 8 * k,
              y: -4 * k,
              duration: sceneDur,
              ease: GSAP_EASES.sineInOut,
            },
            0,
          );
          break;
        case "push-through":
          timeline.fromTo(
            rig,
            { y: 6 * k },
            {
              y: -6 * k,
              duration: sceneDur,
              ease: "power2.inOut",
            },
            0,
          );
          break;
      }
    },
    { dependencies: [movement, entry, entryDurationSec, intensity, sceneDur] },
  );

  return (
    <AbsoluteFill
      ref={scope}
      style={{
        perspective: `${DEPTH_LAYERS.perspectivePx}px`,
        perspectiveOrigin: "50% 48%",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        data-cam-entry
        style={{
          transformStyle: "preserve-3d",
          willChange: "transform, opacity",
        }}
      >
        <AbsoluteFill
          data-cam-rig
          style={{
            transformStyle: "preserve-3d",
            willChange: "transform",
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
