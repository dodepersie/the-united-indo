import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { Img } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import { LIQUID_GLASS_PILL_STYLE, LiquidGlassSheen } from "../lib/liquidGlass";
import { COLORS } from "../lib/theme";
import { ensureGsapRegistered, GSAP_EASES } from "./GSAPMotionProvider";

ensureGsapRegistered();

type KineticHeadlineProps = {
  readonly lines: ReadonlyArray<{
    readonly text: string;
    readonly color?: string;
    readonly size?: number;
  }>;
  readonly delaySec?: number;
  readonly staggerSec?: number;
  readonly align?: "left" | "center" | "right";
  readonly style?: React.CSSProperties;
};

export const KineticTypography: React.FC<KineticHeadlineProps> = ({
  lines,
  delaySec = 0.06,
  staggerSec = 0.09,
  align = "center",
  style,
}) => {
  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      timeline.fromTo(
        selector("[data-k-line]"),
        {
          yPercent: 105,
          opacity: 0,
          rotationX: -14,
          scale: 0.95,
        },
        {
          yPercent: 0,
          opacity: 1,
          rotationX: 0,
          scale: 1,
          duration: 0.44,
          stagger: staggerSec,
          ease: GSAP_EASES.editorialSnap,
        },
        delaySec,
      );
    },
    { dependencies: [delaySec, staggerSec, lines.length] },
  );

  return (
    <div
      ref={scope}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems:
          align === "left"
            ? "flex-start"
            : align === "right"
              ? "flex-end"
              : "center",
        gap: 6,
        perspective: "900px",
        ...style,
      }}
    >
      {lines.map((line, index) => (
        <div
          key={`${line.text}-${index}`}
          style={{
            overflow: "hidden",
            padding: "2px 10px",
          }}
        >
          <div
            data-k-line
            style={{
              fontFamily: FONTS.headline,
              fontSize: line.size ?? 86,
              lineHeight: 0.96,
              letterSpacing: "0.025em",
              color: line.color ?? COLORS.text,
              textTransform: "uppercase",
              textAlign: align,
              transformOrigin: "center bottom",
              textShadow:
                "0 10px 30px rgba(0, 0, 0, 0.92), 0 2px 6px rgba(0, 0, 0, 0.96)",
              willChange: "transform, opacity",
            }}
          >
            {line.text}
          </div>
        </div>
      ))}
    </div>
  );
};

type EditorialBadgeProps = {
  readonly label: string;
  readonly logo?: string;
  readonly accent?: string;
  readonly delaySec?: number;
};

export const EditorialBadge: React.FC<EditorialBadgeProps> = ({
  label,
  logo,
  accent = COLORS.primary,
  delaySec = 0,
}) => {
  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      timeline.fromTo(
        selector("[data-ebadge]"),
        { x: -38, opacity: 0, scale: 0.96 },
        {
          x: 0,
          opacity: 1,
          scale: 1,
          duration: 0.36,
          ease: GSAP_EASES.editorialSnap,
        },
        delaySec,
      );
    },
    { dependencies: [delaySec] },
  );

  return (
    <div ref={scope} style={{ marginBottom: 10 }}>
      <div
        data-ebadge
        style={{
          position: "relative",
          overflow: "hidden",
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 26px",
          borderRadius: 999,
          ...LIQUID_GLASS_PILL_STYLE,
          backfaceVisibility: "hidden",
          willChange: "transform, opacity",
        }}
      >
        <LiquidGlassSheen borderRadius="999px" tintColor={`${accent}22`} />
        {logo ? (
          <Img
            src={resolveAsset(logo)}
            style={{
              position: "relative",
              height: 28,
              width: "auto",
              objectFit: "contain",
            }}
          />
        ) : null}
        <span
          style={{
            position: "relative",
            fontFamily: FONTS.statistics,
            fontSize: 27,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: COLORS.text,
            textTransform: "uppercase",
            lineHeight: 1,
          }}
        >
          {label}
        </span>
      </div>
    </div>
  );
};
