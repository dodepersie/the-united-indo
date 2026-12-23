import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../lib/fonts";
import { LiquidGlassSheen } from "../lib/liquidGlass";
import type {
  CaptionDialogueConfig,
  CaptionGroup,
  CaptionSpeakerId,
} from "../lib/schema";
import { COLORS, SAFE_AREA } from "../lib/theme";

type SelectedTextCaptionsProps = {
  readonly groups: readonly CaptionGroup[];
  readonly visible?: boolean;
  readonly dialogueConfig?: CaptionDialogueConfig;
};

const DEFAULT_SPEAKERS: Record<
  CaptionSpeakerId,
  {
    readonly label: string;
    readonly accentColor: string;
    readonly highlightColor: string;
    readonly align: "left" | "right";
    readonly glassTint: string;
    readonly borderColor: string;
  }
> = {
  A: {
    label: "HOST 1",
    accentColor: "#38BDF8",
    highlightColor: "#7DD3FC",
    align: "left",
    glassTint: "rgba(56, 189, 248, 0.14)",
    borderColor: "rgba(56, 189, 248, 0.58)",
  },
  B: {
    label: "HOST 2",
    accentColor: COLORS.primary,
    highlightColor: COLORS.highlight,
    align: "right",
    glassTint: "rgba(218, 41, 28, 0.16)",
    borderColor: "rgba(218, 41, 28, 0.64)",
  },
};

const VoiceWaveIcon: React.FC<{
  readonly color: string;
  readonly timeSec: number;
  readonly active: boolean;
}> = ({ color, timeSec, active }) => {
  const barHeights = [0, 1, 2].map((i) => {
    if (!active) return 8;
    const wave = Math.sin(timeSec * 14 + i * 2.1);
    return Math.round(10 + (wave * 0.5 + 0.5) * 14);
  });

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3.5,
        height: 24,
        flexShrink: 0,
      }}
    >
      {barHeights.map((h, idx) => (
        <span
          key={idx}
          style={{
            display: "inline-block",
            width: 4,
            height: h,
            borderRadius: 99,
            backgroundColor: color,
            boxShadow: active ? `0 0 8px ${color}88` : "none",
          }}
        />
      ))}
    </div>
  );
};

/**
 * CapCut "Selected Text" & 2-Speaker Conversational Dialogue burned-in subtitle renderer.
 * - Driven strictly by global timeline `(frame / fps) * 1000` -> ZERO cumulative drift at 60 or 120 FPS.
 * - Single-speaker mode: preserves classic The United Indo CapCut Selected Text (#FFD43B gold active word).
 * - Dialogue mode (`dialogueConfig.enabled` or `group.speaker` present):
 *   Alternating left/right progressive liquid-glass conversation bubbles with speaker-coded accents,
 *   Apple-Music-style word-level sweep highlight, animated voice-wave bars, and a blurred residual
 *   previous-speaker bubble floating above on speaker handoffs.
 * - Strictly inside central 70% safe area (above y=1632 bottom 15% safe zone, column x=90..990).
 */
export const SelectedTextCaptions: React.FC<SelectedTextCaptionsProps> = ({
  groups,
  visible = true,
  dialogueConfig,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!visible || groups.length === 0) return null;

  const currentTimeMs = (frame / fps) * 1000;
  const timeSec = frame / fps;

  const activeIndex = groups.findIndex(
    (g) => currentTimeMs >= g.startMs && currentTimeMs <= g.endMs + 40,
  );
  if (activeIndex === -1) return null;

  const activeGroup = groups[activeIndex];
  const isDialogueMode = Boolean(
    dialogueConfig?.enabled || activeGroup.speaker,
  );

  // =========================================================================
  // MODE A: 2-SPEAKER CONVERSATIONAL DIALOGUE SUBTITLES
  // =========================================================================
  if (isDialogueMode) {
    const speakerId: CaptionSpeakerId = activeGroup.speaker ?? "A";
    const speakerOverride = dialogueConfig?.speakers?.[speakerId];
    const baseStyle = DEFAULT_SPEAKERS[speakerId];
    const accentColor = speakerOverride?.accentColor ?? baseStyle.accentColor;
    const highlightColor =
      speakerOverride?.highlightColor ?? baseStyle.highlightColor;
    const align = speakerOverride?.align ?? baseStyle.align;
    const label = speakerOverride?.label ?? baseStyle.label;
    const showSpeakerLabel = dialogueConfig?.showSpeakerLabel ?? false;
    const showPreviousLine = dialogueConfig?.showPreviousLine ?? true;

    const groupStartFrame = Math.round((activeGroup.startMs / 1000) * fps);
    const localAgeFrames = Math.max(0, frame - groupStartFrame);
    const enterSpring = spring({
      frame: localAgeFrames,
      fps,
      config: { damping: 18, stiffness: 260, mass: 0.65 },
    });
    const enterTranslateY = interpolate(enterSpring, [0, 1], [16, 0]);
    const enterScale = interpolate(enterSpring, [0, 1], [0.95, 1]);
    const enterOpacity = interpolate(localAgeFrames, [0, Math.max(1, Math.round(0.08 * fps))], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    // Optional residual just-spoken line from the OTHER speaker floating softly above
    let prevOtherGroup: CaptionGroup | null = null;
    if (showPreviousLine && activeIndex > 0) {
      for (let i = activeIndex - 1; i >= Math.max(0, activeIndex - 3); i--) {
        const candidate = groups[i];
        const candidateSpeaker: CaptionSpeakerId = candidate.speaker ?? "A";
        if (
          candidateSpeaker !== speakerId &&
          currentTimeMs - candidate.endMs <= 2600
        ) {
          prevOtherGroup = candidate;
          break;
        }
      }
    }

    const totalChars = activeGroup.text.length;
    const fontSize = totalChars > 34 ? 42 : totalChars > 24 ? 48 : 54;
    const isLeft = align === "left";
    const bubbleRadius = isLeft ? "26px 26px 26px 8px" : "26px 26px 8px 26px";

    const hasActiveWord = activeGroup.words.some(
      (w) => currentTimeMs >= w.startMs && currentTimeMs < w.endMs,
    );

    const renderResidualBubble = () => {
      if (!prevOtherGroup) return null;
      const prevSpeaker: CaptionSpeakerId = prevOtherGroup.speaker ?? "A";
      const prevOverride = dialogueConfig?.speakers?.[prevSpeaker];
      const prevBase = DEFAULT_SPEAKERS[prevSpeaker];
      const prevAlign = prevOverride?.align ?? prevBase.align;
      const prevBorder = prevOverride?.accentColor
        ? `${prevOverride.accentColor}66`
        : prevBase.borderColor;
      const prevIsLeft = prevAlign === "left";
      const sincePrevEndMs = Math.max(0, currentTimeMs - prevOtherGroup.endMs);
      const residualOpacity = interpolate(
        sincePrevEndMs,
        [0, 1200, 2600],
        [0.52, 0.36, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );

      if (residualOpacity <= 0.02) return null;

      return (
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: prevIsLeft ? "flex-start" : "flex-end",
            marginBottom: 10,
            opacity: residualOpacity,
            transform: `translateY(${interpolate(enterSpring, [0, 1], [10, 0])}px)`,
          }}
        >
          <div
            style={{
              maxWidth: 680,
              padding: "10px 22px",
              borderRadius: prevIsLeft
                ? "20px 20px 20px 6px"
                : "20px 20px 6px 20px",
              background: "rgba(10, 14, 24, 0.62)",
              backdropFilter: "blur(16px) saturate(140%)",
              WebkitBackdropFilter: "blur(16px) saturate(140%)",
              border: `1.5px solid ${prevBorder}`,
              filter: "blur(1.2px)",
              backfaceVisibility: "hidden",
            }}
          >
            <div
              style={{
                fontFamily: FONTS.subtitles,
                fontSize: 30,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.01em",
                color: "rgba(255, 255, 255, 0.82)",
                lineHeight: 1.15,
                textAlign: prevIsLeft ? "left" : "right",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: 630,
              }}
            >
              {prevOtherGroup.text}
            </div>
          </div>
        </div>
      );
    };

    return (
      <div
        style={{
          position: "absolute",
          left: SAFE_AREA.columnLeftPx,
          right: SAFE_AREA.columnLeftPx,
          bottom: 332,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          pointerEvents: "none",
          zIndex: 85,
        }}
      >
        {renderResidualBubble()}

        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: isLeft ? "flex-start" : "flex-end",
          }}
        >
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              maxWidth: 810,
              padding: "18px 26px 20px",
              borderRadius: bubbleRadius,
              background: isLeft
                ? "linear-gradient(135deg, rgba(16, 30, 52, 0.84) 0%, rgba(10, 14, 24, 0.82) 60%, rgba(56, 189, 248, 0.14) 100%)"
                : "linear-gradient(135deg, rgba(46, 14, 18, 0.84) 0%, rgba(12, 12, 20, 0.84) 60%, rgba(218, 41, 28, 0.16) 100%)",
              backdropFilter: "blur(26px) saturate(185%) brightness(1.06)",
              WebkitBackdropFilter:
                "blur(26px) saturate(185%) brightness(1.06)",
              border: `2.5px solid ${
                speakerOverride?.accentColor
                  ? `${speakerOverride.accentColor}99`
                  : baseStyle.borderColor
              }`,
              boxShadow:
                "inset 0 1.5px 1px rgba(255, 255, 255, 0.36), 0 18px 46px rgba(0, 0, 0, 0.72)",
              opacity: enterOpacity,
              transform: `translateY(${enterTranslateY}px) scale(${enterScale})`,
              transformOrigin: isLeft ? "left bottom" : "right bottom",
              backfaceVisibility: "hidden",
              willChange: "transform, opacity",
            }}
          >
            <LiquidGlassSheen
              borderRadius={26}
              tintColor={baseStyle.glassTint}
            />

            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: isLeft ? "flex-start" : "flex-end",
                gap: 8,
              }}
            >
              {/* Compact speaker accent header: animated voice wave + optional speaker label */}
              <div
                style={{
                  display: "inline-flex",
                  flexDirection: isLeft ? "row" : "row-reverse",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <VoiceWaveIcon
                  color={accentColor}
                  timeSec={timeSec}
                  active={hasActiveWord}
                />
                {showSpeakerLabel ? (
                  <span
                    style={{
                      fontFamily: FONTS.statistics,
                      fontSize: 20,
                      fontWeight: 800,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: highlightColor,
                      lineHeight: 1,
                    }}
                  >
                    {label}
                  </span>
                ) : null}
              </div>

              {/* Word-level time-synced active sweep text (zero text reflow) */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: isLeft ? "flex-start" : "flex-end",
                  alignItems: "baseline",
                  columnGap: 14,
                  rowGap: 4,
                  textAlign: isLeft ? "left" : "right",
                  lineHeight: 1.16,
                }}
              >
                {activeGroup.words.map((w, idx) => {
                  const isActive =
                    currentTimeMs >= w.startMs && currentTimeMs < w.endMs;
                  const isSpoken = currentTimeMs >= w.endMs;

                  let scale = 1;
                  if (isActive) {
                    const wordDuration = Math.max(80, w.endMs - w.startMs);
                    const elapsed = currentTimeMs - w.startMs;
                    const attack = Math.min(
                      1,
                      elapsed / Math.min(60, wordDuration * 0.35),
                    );
                    scale = 1 + 0.055 * attack;
                  }

                  return (
                    <span
                      key={`${activeGroup.id}-${idx}-${w.word}`}
                      style={{
                        display: "inline-block",
                        fontFamily: FONTS.subtitles,
                        fontSize,
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "0.01em",
                        color: isActive
                          ? highlightColor
                          : isSpoken
                            ? "#FFFFFF"
                            : "rgba(255, 255, 255, 0.70)",
                        textShadow: isActive
                          ? `0 4px 16px rgba(0, 0, 0, 0.92), 0 0 18px ${highlightColor}55`
                          : "0 3px 12px rgba(0, 0, 0, 0.85)",
                        transform: `scale(${scale})`,
                        transformOrigin: "center bottom",
                        willChange: "transform",
                      }}
                    >
                      {w.word}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODE B: CLASSIC SINGLE-SPEAKER CAPCUT SELECTED TEXT (100% PRESERVED)
  // =========================================================================
  const totalChars = activeGroup.text.length;
  const fontSize = totalChars > 26 ? 54 : totalChars > 18 ? 64 : 76;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: SAFE_AREA.subtitleBottomPx,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        pointerEvents: "none",
        zIndex: 85,
      }}
    >
      <div
        style={{
          maxWidth: SAFE_AREA.subtitleMaxWidthPx,
          width: "100%",
          padding: "0 16px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          columnGap: 18,
          rowGap: 4,
          textAlign: "center",
          lineHeight: 1.14,
        }}
      >
        {activeGroup.words.map((w, idx) => {
          const isActive =
            currentTimeMs >= w.startMs && currentTimeMs < w.endMs;

          let scale = 1;
          if (isActive) {
            const wordDuration = Math.max(80, w.endMs - w.startMs);
            const elapsed = currentTimeMs - w.startMs;
            const attack = Math.min(
              1,
              elapsed / Math.min(65, wordDuration * 0.35),
            );
            scale = 1 + 0.06 * attack;
          }

          return (
            <span
              key={`${activeGroup.id}-${idx}-${w.word}`}
              style={{
                display: "inline-block",
                fontFamily: FONTS.subtitles,
                fontSize,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.01em",
                color: isActive ? COLORS.highlight : COLORS.text,
                WebkitTextStroke: "5px #000000",
                paintOrder: "stroke fill",
                textShadow: isActive
                  ? "0 6px 22px rgba(0, 0, 0, 0.95), 0 0 18px rgba(255, 212, 59, 0.35)"
                  : "0 6px 20px rgba(0, 0, 0, 0.95)",
                transform: `scale(${scale})`,
                transformOrigin: "center bottom",
                willChange: "transform",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
