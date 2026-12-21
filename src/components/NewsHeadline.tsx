import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONTS } from "../lib/fonts";
import {
  LIQUID_GLASS_CARD_STYLE,
  LIQUID_GLASS_PILL_STYLE,
  LiquidGlassSheen,
} from "../lib/liquidGlass";
import { COLORS } from "../lib/theme";

type NewsHeadlineProps = {
  readonly sourceLabel?: string;
  readonly dateLabel?: string;
  readonly kicker: string;
  readonly headline: string;
  readonly summary: string;
  readonly delaySec?: number;
  readonly embedded?: boolean;
};

export const NewsHeadline: React.FC<NewsHeadlineProps> = ({
  sourceLabel,
  dateLabel,
  kicker,
  headline,
  summary,
  delaySec = 0,
  embedded = false,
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

  const hasSourceLabel = Boolean(sourceLabel?.trim());
  const hasDateLabel = Boolean(dateLabel?.trim());
  const showMetaRow = hasSourceLabel || hasDateLabel;

  return (
    <div
      style={{
        position: "relative",
        width: embedded ? "100%" : 900,
        ...(embedded
          ? {
              background:
                "linear-gradient(180deg, #0A0B10 0%, rgba(16, 10, 14, 0.99) 100%)",
              padding: "20px 30px 28px",
            }
          : {
              ...LIQUID_GLASS_CARD_STYLE,
              borderRadius: 24,
              padding: "26px 30px",
              overflow: "hidden",
            }),
        backfaceVisibility: "hidden",
        opacity: embedded
          ? 1
          : interpolate(local, [0, Math.round(0.16 * fps)], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
        transform: embedded
          ? undefined
          : `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
      }}
    >
      {!embedded ? <LiquidGlassSheen borderRadius={24} /> : null}

      {showMetaRow ? (
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
            gap: 12,
          }}
        >
          {hasSourceLabel ? (
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "7px 18px",
                borderRadius: 999,
                ...LIQUID_GLASS_PILL_STYLE,
              }}
            >
              <LiquidGlassSheen borderRadius="999px" />
              <span
                style={{
                  position: "relative",
                  fontFamily: FONTS.statistics,
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                  lineHeight: 1,
                }}
              >
                {sourceLabel}
              </span>
            </div>
          ) : (
            <div />
          )}

          {hasDateLabel ? (
            <span
              style={{
                fontFamily: FONTS.secondary,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: COLORS.textMuted,
                textTransform: "uppercase",
              }}
            >
              {dateLabel}
            </span>
          ) : null}
        </div>
      ) : null}

      {kicker?.trim() ? (
        <div
          style={{
            position: "relative",
            fontFamily: FONTS.statistics,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: COLORS.highlight,
            textTransform: "uppercase",
            marginBottom: 8,
            lineHeight: 1.05,
          }}
        >
          {kicker}
        </div>
      ) : null}

      <div style={{ position: "relative", clipPath: `inset(0 ${maskReveal}% 0 0)` }}>
        <div
          style={{
            fontFamily: FONTS.headline,
            fontSize: headline.length > 36 ? 54 : 64,
            lineHeight: 1.04,
            color: "#FFFFFF",
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            textShadow: "0 8px 24px rgba(0, 0, 0, 0.9)",
          }}
        >
          {headline}
        </div>
      </div>

      {summary?.trim() ? (
        <>
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 1.5,
              backgroundColor: "rgba(255,255,255,0.14)",
              margin: "16px 0 14px",
            }}
          />

          <div
            style={{
              position: "relative",
              fontFamily: FONTS.secondary,
              fontSize: 25,
              fontWeight: 600,
              lineHeight: 1.38,
              color: "rgba(255,255,255,0.90)",
            }}
          >
            {summary}
          </div>
        </>
      ) : null}
    </div>
  );
};
