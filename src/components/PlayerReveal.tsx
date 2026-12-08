import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { AbsoluteFill, Img, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import type { PlayerCardData } from "../lib/schema";
import { COLORS, DEPTH_LAYERS, getStatusColor, SAFE_AREA } from "../lib/theme";
import { ensureGsapRegistered, GSAP_EASES } from "./GSAPMotionProvider";
import { InjuryStatusCard } from "./InjuryStatusCard";

ensureGsapRegistered();

type PlayerRevealProps = {
  readonly player: PlayerCardData;
  readonly direction?: "left" | "right" | "up";
  readonly badgeHeader?: string;
  readonly extraCrest?: string;
  readonly extraCrestLabel?: string;
  readonly clubCrest?: string;
};

export const PlayerReveal: React.FC<PlayerRevealProps> = ({
  player,
  direction = "right",
  badgeHeader,
  extraCrest,
  extraCrestLabel,
  clubCrest = "images/crest-man-utd.png",
}) => {
  const { durationInFrames, fps } = useVideoConfig();
  const durSec = durationInFrames / fps;
  const accent = getStatusColor(player.category);

  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      const card = selector("[data-pr-card]");
      const photo = selector("[data-pr-photo]");
      const status = selector("[data-pr-status]");
      const header = selector("[data-pr-header]");
      const sweep = selector("[data-pr-sweep]");

      const fromX = direction === "right" ? 72 : direction === "left" ? -72 : 0;
      const fromY = direction === "up" ? 64 : 18;
      const fromRotY =
        direction === "right" ? -10 : direction === "left" ? 10 : 0;

      timeline.fromTo(
        card,
        {
          opacity: 0,
          x: fromX,
          y: fromY,
          rotationY: fromRotY,
          scale: 0.94,
          filter: "blur(5px)",
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          rotationY: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.42,
          ease: GSAP_EASES.editorialSnap,
        },
        0,
      );

      timeline.fromTo(
        photo,
        { scale: 1.02, y: 4 },
        {
          scale: 1.09,
          y: -6,
          duration: durSec,
          ease: GSAP_EASES.cinematicDolly,
        },
        0,
      );

      if (header.length > 0) {
        timeline.fromTo(
          header,
          { opacity: 0, y: -18 },
          { opacity: 1, y: 0, duration: 0.34, ease: GSAP_EASES.editorialSnap },
          0.06,
        );
      }

      timeline.fromTo(
        status,
        { opacity: 0, y: 44, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          ease: GSAP_EASES.editorialSnap,
        },
        0.14,
      );

      timeline.fromTo(
        sweep,
        { x: -340, opacity: 0.9 },
        { x: 640, opacity: 0, duration: 0.85, ease: "power2.out" },
        0.08,
      );
    },
    { dependencies: [player.id, direction, durSec] },
  );

  return (
    <AbsoluteFill
      ref={scope}
      style={{
        perspective: `${DEPTH_LAYERS.perspectivePx}px`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.cardStartY,
          left: SAFE_AREA.columnLeftPx,
          width: SAFE_AREA.columnWidthPx,
          display: "flex",
          flexDirection: "column",
          gap: 16,
          transformStyle: "preserve-3d",
        }}
      >
        {badgeHeader ? (
          <div
            data-pr-header
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              willChange: "transform, opacity",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 20px",
                borderRadius: 8,
                backgroundColor: "rgba(10, 12, 18, 0.90)",
                borderLeft: `6px solid ${accent}`,
                borderTop: "1px solid rgba(255,255,255,0.16)",
                borderRight: "1px solid rgba(255,255,255,0.16)",
                borderBottom: "1px solid rgba(255,255,255,0.16)",
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 26,
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  color: COLORS.text,
                  textTransform: "uppercase",
                }}
              >
                {badgeHeader}
              </span>
            </div>

            {extraCrest && extraCrestLabel ? (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "6px 16px",
                  borderRadius: 999,
                  backgroundColor: "rgba(10, 12, 18, 0.90)",
                  border: `1px solid ${accent}88`,
                }}
              >
                <Img
                  src={resolveAsset(extraCrest)}
                  style={{ width: 32, height: 32, objectFit: "contain" }}
                />
                <span
                  style={{
                    fontFamily: FONTS.statistics,
                    fontSize: 22,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: COLORS.highlight,
                    textTransform: "uppercase",
                  }}
                >
                  {extraCrestLabel}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        <div
          data-pr-card
          style={{
            width: 900,
            height: 600,
            borderRadius: 28,
            overflow: "hidden",
            position: "relative",
            backgroundColor: "#0A0C12",
            border: `3px solid ${accent}`,
            boxShadow: `0 32px 86px rgba(0, 0, 0, 0.88), 0 0 36px ${accent}2A`,
            backfaceVisibility: "hidden",
            willChange: "transform, opacity",
          }}
        >
          <div
            data-pr-photo
            style={{
              position: "absolute",
              inset: 0,
              willChange: "transform",
            }}
          >
            <Img
              src={resolveAsset(player.photo)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: player.objectPosition ?? "50% 14%",
                filter: "contrast(1.08) saturate(1.06)",
              }}
            />
          </div>

          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(8,9,12,0.18) 0%, rgba(8,9,12,0) 28%, rgba(8,9,12,0) 68%, rgba(8,9,12,0.82) 100%)",
            }}
          />

          <div
            data-pr-sweep
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(115deg, transparent 36%, ${accent}38 50%, transparent 64%)`,
            }}
          />

          <div
            style={{
              position: "absolute",
              top: 22,
              left: 22,
              width: 60,
              height: 60,
              borderRadius: 16,
              backgroundColor: "rgba(8, 9, 12, 0.78)",
              border: "1px solid rgba(255, 255, 255, 0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 10px 28px rgba(0, 0, 0, 0.65)",
            }}
          >
            <Img
              src={resolveAsset(clubCrest)}
              style={{ width: 42, height: 42, objectFit: "contain" }}
            />
          </div>
        </div>

        <div data-pr-status style={{ willChange: "transform, opacity" }}>
          <InjuryStatusCard player={player} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
