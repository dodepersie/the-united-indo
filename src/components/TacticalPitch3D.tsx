import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { FONTS } from "../lib/fonts";
import type { TacticalMarker } from "../lib/schema";
import { COLORS, DEPTH_LAYERS } from "../lib/theme";
import { ensureGsapRegistered, GSAP_EASES } from "./GSAPMotionProvider";

ensureGsapRegistered();

type TacticalPitch3DProps = {
  readonly markers: readonly TacticalMarker[];
};

export const TacticalPitch3D: React.FC<TacticalPitch3DProps> = ({
  markers,
}) => {
  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      const board = selector("[data-pitch-board]");
      const markerEls = selector("[data-pitch-marker]");
      const scanline = selector("[data-pitch-scan]");

      timeline.fromTo(
        board,
        { opacity: 0, rotationX: 48, rotationZ: -8, scale: 0.88, y: 40 },
        {
          opacity: 1,
          rotationX: 30,
          rotationZ: 0,
          scale: 1,
          y: 0,
          duration: 0.65,
          ease: GSAP_EASES.editorialSnap,
        },
        0,
      );

      timeline.to(
        board,
        {
          rotationX: 24,
          rotationY: 4,
          rotationZ: 1.5,
          duration: 4.5,
          ease: GSAP_EASES.sineInOut,
        },
        0.65,
      );

      timeline.fromTo(
        markerEls,
        { opacity: 0, scale: 0.4, y: -22 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.055,
          ease: GSAP_EASES.slamImpact,
        },
        0.24,
      );

      timeline.fromTo(
        scanline,
        { yPercent: -100, opacity: 0.7 },
        { yPercent: 220, opacity: 0.15, duration: 2.6, repeat: 1, ease: "none" },
        0.3,
      );
    },
    { dependencies: [markers.length] },
  );

  return (
    <div
      ref={scope}
      style={{
        width: 900,
        height: 540,
        perspective: `${DEPTH_LAYERS.perspectivePx}px`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      <div
        data-pitch-board
        style={{
          width: 820,
          height: 520,
          borderRadius: 24,
          position: "relative",
          background:
            "linear-gradient(180deg, rgba(16, 42, 28, 0.94) 0%, rgba(10, 28, 19, 0.96) 50%, rgba(12, 34, 22, 0.96) 100%)",
          border: "2px solid rgba(255, 255, 255, 0.28)",
          boxShadow:
            "0 36px 80px rgba(0, 0, 0, 0.85), inset 0 0 60px rgba(67, 160, 71, 0.18)",
          overflow: "hidden",
          transformStyle: "preserve-3d",
          willChange: "transform, opacity",
        }}
      >
        <svg
          width="820"
          height="520"
          viewBox="0 0 820 520"
          style={{ position: "absolute", inset: 0 }}
        >
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect
              key={i}
              x={0}
              y={i * 65}
              width={820}
              height={32.5}
              fill="rgba(255,255,255,0.03)"
            />
          ))}
          <rect
            x="28"
            y="22"
            width="764"
            height="476"
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="2.5"
          />
          <line
            x1="28"
            y1="260"
            x2="792"
            y2="260"
            stroke="rgba(255,255,255,0.38)"
            strokeWidth="2"
          />
          <circle
            cx="410"
            cy="260"
            r="64"
            fill="none"
            stroke="rgba(255,255,255,0.38)"
            strokeWidth="2"
          />
          <circle cx="410" cy="260" r="4.5" fill="rgba(255,255,255,0.6)" />
          <rect
            x="240"
            y="22"
            width="340"
            height="92"
            fill="none"
            stroke="rgba(255,255,255,0.38)"
            strokeWidth="2"
          />
          <rect
            x="240"
            y="406"
            width="340"
            height="92"
            fill="none"
            stroke="rgba(255,255,255,0.38)"
            strokeWidth="2"
          />
        </svg>

        <div
          data-pitch-scan
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            height: 120,
            background:
              "linear-gradient(180deg, transparent 0%, rgba(255, 212, 59, 0.14) 50%, transparent 100%)",
          }}
        />

        {markers.map((m) => {
          const bg =
            m.status === "out"
              ? COLORS.injured
              : m.status === "concern"
                ? COLORS.doubtful
                : COLORS.potentialSolution;

          return (
            <div
              key={m.id}
              data-pitch-marker
              style={{
                position: "absolute",
                left: `${m.x}%`,
                top: `${m.y}%`,
                transform: "translate(-50%, -50%)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                willChange: "transform, opacity",
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  backgroundColor: bg,
                  border: "3px solid #FFFFFF",
                  boxShadow: `0 10px 26px rgba(0,0,0,0.8), 0 0 18px ${bg}99`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: FONTS.statistics,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: "0.04em",
                  color: m.status === "concern" ? "#0A0B10" : "#FFFFFF",
                }}
              >
                {m.role}
              </div>
              <div
                style={{
                  padding: "3px 12px",
                  borderRadius: 8,
                  backgroundColor: "rgba(8, 9, 12, 0.92)",
                  border: `1.5px solid ${bg}`,
                  fontFamily: FONTS.statistics,
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  color: "#FFFFFF",
                  whiteSpace: "nowrap",
                  textTransform: "uppercase",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.7)",
                }}
              >
                {m.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
