import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "./fonts";

/**
 * Shared Progressive Fluid Liquid Glass styling tokens matched to CinematicIntro.tsx (16d42e4).
 * Ensures every scoreboard, badge pill, table, stat panel, and source credit across all scenes
 * shares the exact same studio glassmorphism & refraction language.
 */

export const LIQUID_GLASS_CARD_STYLE: React.CSSProperties = {
  background:
    "linear-gradient(145deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.05) 34%, rgba(10, 14, 24, 0.62) 68%, rgba(255, 255, 255, 0.09) 100%)",
  backdropFilter: "blur(26px) saturate(190%) brightness(1.06)",
  WebkitBackdropFilter: "blur(26px) saturate(190%) brightness(1.06)",
  border: "1.5px solid rgba(255, 255, 255, 0.30)",
  boxShadow:
    "inset 0 1.5px 1px rgba(255, 255, 255, 0.42), inset 0 -1.5px 2px rgba(255, 255, 255, 0.10), inset 0 0 24px rgba(255, 255, 255, 0.05), 0 24px 60px rgba(0, 0, 0, 0.68)",
};

export const LIQUID_GLASS_PILL_STYLE: React.CSSProperties = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.07) 36%, rgba(12, 16, 28, 0.54) 68%, rgba(255, 255, 255, 0.13) 100%)",
  backdropFilter: "blur(26px) saturate(190%) brightness(1.08)",
  WebkitBackdropFilter: "blur(26px) saturate(190%) brightness(1.08)",
  border: "1.5px solid rgba(255, 255, 255, 0.34)",
  boxShadow:
    "inset 0 1.5px 1px rgba(255, 255, 255, 0.48), inset 0 -1.5px 2px rgba(255, 255, 255, 0.12), inset 0 0 20px rgba(255, 255, 255, 0.06), 0 12px 32px rgba(0, 0, 0, 0.54)",
};

export const LIQUID_GLASS_SUBTLE_PANEL_STYLE: React.CSSProperties = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.09) 0%, rgba(12, 16, 26, 0.56) 65%, rgba(255, 255, 255, 0.06) 100%)",
  backdropFilter: "blur(18px) saturate(165%)",
  WebkitBackdropFilter: "blur(18px) saturate(165%)",
  border: "1.5px solid rgba(255, 255, 255, 0.18)",
};

/**
 * Progressive fluid specular glass highlight + subtle refraction sheen overlays.
 * Drop inside any `position: relative; overflow: hidden` liquid-glass container.
 */
export const LiquidGlassSheen: React.FC<{
  readonly borderRadius?: number | string;
  readonly tintColor?: string;
}> = ({ borderRadius = 24, tintColor = "rgba(218, 41, 28, 0.10)" }) => (
  <>
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: "44%",
        borderRadius:
          typeof borderRadius === "number"
            ? `${borderRadius}px ${borderRadius}px 0 0`
            : "999px 999px 48% 48%",
        background:
          "linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.03) 55%, rgba(255, 255, 255, 0) 100%)",
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius,
        background: `linear-gradient(108deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.07) 28%, rgba(255,255,255,0) 52%, ${tintColor} 78%, rgba(255,255,255,0.06) 100%)`,
        pointerEvents: "none",
      }}
    />
  </>
);

/**
 * Standardized left-aligned Source attribution strictly outside & below a card box,
 * used on 4:5 / 9:16 static thumbnails & Frame-0 cover.
 */
export const SourceCreditFooter: React.FC<{
  readonly sourceCredit?: string;
  readonly marginTop?: number;
}> = ({ sourceCredit, marginTop = 14 }) => {
  const trimmed = sourceCredit?.trim();
  if (!trimmed) {
    return null;
  }

  return (
    <div
      style={{
        width: "100%",
        marginTop,
        paddingLeft: 6,
        textAlign: "left",
        fontFamily: FONTS.secondary,
        fontSize: 18,
        fontWeight: 600,
        letterSpacing: "0.04em",
        color: "rgba(255, 255, 255, 0.72)",
        textShadow: "0 2px 8px rgba(0, 0, 0, 0.88)",
      }}
    >
      {trimmed.toLowerCase().startsWith("source:") ? trimmed : `Source: ${trimmed}`}
    </div>
  );
};

/**
 * Fixed bottom-left screen Source attribution for active 9:16 video playback
 * (Intro video mode & all editorial scenes). Stays pinned outside 3D camera transforms.
 */
export const VideoScreenSourceCredit: React.FC<{
  readonly sourceCredit?: string;
}> = ({ sourceCredit }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const trimmed = sourceCredit?.trim();
  if (!trimmed) {
    return null;
  }

  const opacity = interpolate(frame, [0, Math.max(1, Math.round(0.22 * fps))], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        bottom: 72,
        maxWidth: 780,
        zIndex: 40,
        textAlign: "left",
        fontFamily: FONTS.secondary,
        fontSize: 20,
        fontWeight: 600,
        letterSpacing: "0.04em",
        color: "rgba(255, 255, 255, 0.76)",
        textShadow: "0 2px 10px rgba(0, 0, 0, 0.92)",
        opacity,
        pointerEvents: "none",
      }}
    >
      {trimmed.toLowerCase().startsWith("source:") ? trimmed : `Source: ${trimmed}`}
    </div>
  );
};
