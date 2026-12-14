import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONTS } from "../lib/fonts";
import type { GoalEffectCue } from "../lib/schema";
import { COLORS } from "../lib/theme";

const SingleGoalImpact: React.FC<{ readonly cue: GoalEffectCue }> = ({ cue }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const accent = cue.accentColor ?? COLORS.highlight;
  const label = cue.label ?? "GOL!";

  const punch = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 280, mass: 0.65 },
  });

  const fadeOutStart = Math.max(1, durationInFrames - Math.round(0.32 * fps));
  const exitOpacity = interpolate(
    frame,
    [fadeOutStart, durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Brief stadium edge flash
  const flashOpacity = interpolate(
    frame,
    [0, Math.round(0.08 * fps), Math.round(0.42 * fps)],
    [0, 0.42, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Expanding shockwave ring
  const ringProgress = interpolate(
    frame,
    [0, Math.round(0.65 * fps)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const ringScale = interpolate(ringProgress, [0, 1], [0.45, 2.25]);
  const ringOpacity = interpolate(ringProgress, [0, 0.2, 1], [0, 0.85, 0]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Radial stadium impact flash */}
      <AbsoluteFill
        style={{
          opacity: flashOpacity,
          background: `radial-gradient(circle at 50% 34%, ${accent}66 0%, rgba(218, 41, 28, 0.25) 45%, transparent 78%)`,
        }}
      />

      {/* Centered Impact Stamp in Upper-Middle Safe Area (never blocks subtitles) */}
      <div
        style={{
          position: "absolute",
          top: 470,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity: exitOpacity,
        }}
      >
        {/* Expanding Shockwave Ring */}
        <div
          style={{
            position: "absolute",
            width: 300,
            height: 300,
            borderRadius: "50%",
            border: `6px solid ${accent}`,
            opacity: ringOpacity,
            transform: `scale(${ringScale})`,
            boxShadow: `0 0 42px ${accent}99`,
          }}
        />

        {/* Kinetic Broadcast GOL! Banner */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            transform: `scale(${interpolate(punch, [0, 1], [1.75, 1])})`,
          }}
        >
          <div
            style={{
              padding: "12px 54px",
              borderRadius: 20,
              background:
                "linear-gradient(135deg, rgba(218, 41, 28, 0.96) 0%, rgba(120, 14, 12, 0.96) 100%)",
              border: `4px solid ${accent}`,
              boxShadow: `0 24px 68px rgba(0, 0, 0, 0.88), 0 0 44px ${accent}55`,
              backfaceVisibility: "hidden",
            }}
          >
            <span
              style={{
                fontFamily: FONTS.headline,
                fontSize: 112,
                lineHeight: 0.92,
                letterSpacing: "0.06em",
                color: accent,
                textTransform: "uppercase",
                textShadow: "0 8px 24px rgba(0, 0, 0, 0.85)",
              }}
            >
              {label}
            </span>
          </div>

          {cue.sublabel ? (
            <div
              style={{
                padding: "6px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(8, 9, 12, 0.92)",
                border: `2px solid ${accent}`,
                boxShadow: "0 10px 28px rgba(0, 0, 0, 0.78)",
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.statistics,
                  fontSize: 28,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                }}
              >
                {cue.sublabel}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const GoalImpactOverlay: React.FC<{
  readonly cues: readonly GoalEffectCue[];
}> = ({ cues }) => {
  const { fps } = useVideoConfig();
  if (!cues || cues.length === 0) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {cues.map((cue) => {
        const from = Math.max(0, Math.round((cue.atMs / 1000) * fps));
        const dur = Math.max(
          1,
          Math.round(((cue.durationMs ?? 1350) / 1000) * fps),
        );
        return (
          <Sequence
            key={cue.id}
            name={`Goal FX - ${cue.id}`}
            from={from}
            durationInFrames={dur}
          >
            <SingleGoalImpact cue={cue} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
