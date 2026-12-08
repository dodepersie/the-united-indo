import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONTS } from "../lib/fonts";
import { COLORS } from "../lib/theme";

type NewsHeadlineProps = {
  readonly sourceLabel: string;
  readonly dateLabel: string;
  readonly kicker: string;
  readonly headline: string;
  readonly summary: string;
  readonly delaySec?: number;
};

export const NewsHeadline: React.FC<NewsHeadlineProps> = ({
  sourceLabel,
  dateLabel,
  kicker,
  headline,
  summary,
  delaySec = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const delayFrames = Math.round(delaySec * fps);
  const local = Math.max(0, frame - delayFrames);
  const enter = spring({
    frame: local,
    fps,
    config: { damping: 18, stiffness: 190, mass: 0.85 },
  });
  const maskReveal = interpolate(
    local,
    [Math.round(0.06 * fps), Math.round(0.4 * fps)],
    [100, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  return (
    <div
      style={{
        width: 900,
        backgroundColor: "rgba(10, 12, 18, 0.92)",
        borderRadius: 22,
        border: "1px solid rgba(255, 255, 255, 0.18)",
        borderLeft: `8px solid ${COLORS.primary}`,
        padding: "26px 30px",
        boxShadow: "0 28px 64px rgba(0, 0, 0, 0.78)",
        opacity: interpolate(local, [0, Math.round(0.16 * fps)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        transform: `perspective(1000px) rotateX(${interpolate(enter, [0, 1], [8, 0])}deg) translateY(${interpolate(enter, [0, 1], [32, 0])}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "6px 16px",
            backgroundColor: COLORS.primary,
            borderRadius: 6,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: "0.12em",
              color: "#FFFFFF",
              textTransform: "uppercase",
            }}
          >
            {sourceLabel}
          </span>
        </div>

        <span
          style={{
            fontFamily: FONTS.secondary,
            fontSize: 21,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: COLORS.textMuted,
            textTransform: "uppercase",
          }}
        >
          {dateLabel}
        </span>
      </div>

      <div
        style={{
          fontFamily: FONTS.statistics,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: "0.14em",
          color: COLORS.highlight,
          textTransform: "uppercase",
          marginBottom: 6,
        }}
      >
        {kicker}
      </div>

      <div style={{ clipPath: `inset(0 ${maskReveal}% 0 0)` }}>
        <div
          style={{
            fontFamily: FONTS.headline,
            fontSize: headline.length > 36 ? 56 : 66,
            lineHeight: 1.03,
            color: "#FFFFFF",
            letterSpacing: "0.02em",
            textTransform: "uppercase",
          }}
        >
          {headline}
        </div>
      </div>

      <div
        style={{
          width: "100%",
          height: 1,
          backgroundColor: "rgba(255,255,255,0.14)",
          margin: "18px 0 14px",
        }}
      />

      <div
        style={{
          fontFamily: FONTS.secondary,
          fontSize: 25,
          fontWeight: 600,
          lineHeight: 1.38,
          color: "rgba(255,255,255,0.88)",
        }}
      >
        {summary}
      </div>
    </div>
  );
};
