import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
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

const easeOutCubic = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
};

const easeOutQuint = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 5);
};

const VoiceWaveIcon: React.FC<{
  readonly color: string;
  readonly timeSec: number;
  readonly activity: number; // 0..1 smooth energy
}> = ({ color, timeSec, activity }) => {
  const barHeights = [0, 1, 2].map((i) => {
    const wave = Math.sin(timeSec * 13 + i * 2.1) * 0.5 + 0.5;
    return 7 + activity * (4 + wave * 13);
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
            boxShadow:
              activity > 0.15 ? `0 0 ${Math.round(8 * activity)}px ${color}88` : "none",
          }}
        />
      ))}
    </div>
  );
};

/**
 * CapCut "Selected Text" & Fluid 2-Speaker Conversational Dialogue burned-in subtitle renderer.
 * - Driven strictly by global timeline `(frame / fps) * 1000` -> ZERO cumulative drift at 60 or 120 FPS.
 * - Single-speaker mode: preserves classic The United Indo CapCut Selected Text (#FFD43B gold active word).
 * - Dialogue mode (`dialogueConfig.enabled` or `group.speaker` present):
 *   - Bridge-holds across short natural breath pauses so bubbles NEVER blink/flicker between lines.
 *   - Same-speaker line changes keep the liquid-glass bubble anchored while smoothly gliding text upward.
 *   - Speaker switches smoothly promote the outgoing bubble upward into the blurred residual slot on the
 *     opposite side while the incoming speaker bubble glides in seamlessly.
 *   - Per-word highlight uses smooth attack + release envelopes at 120 FPS.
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

  const isDialogueMode = Boolean(
    dialogueConfig?.enabled || groups.some((g) => Boolean(g.speaker)),
  );

  // =========================================================================
  // MODE A: FLUID 2-SPEAKER CONVERSATIONAL DIALOGUE SUBTITLES
  // =========================================================================
  if (isDialogueMode) {
    // Find current or bridge-held group so short inter-line pauses NEVER cause abrupt blinking
    let activeIndex = -1;
    let isBridgingToNext = false;
    let fadeOutOpacity = 1;

    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      const next = i + 1 < groups.length ? groups[i + 1] : null;
      const maxBridgeMs =
        next && (next.speaker ?? "A") === (g.speaker ?? "A") ? 750 : 950;
      const gapToNext = next ? next.startMs - g.endMs : 99999;

      if (currentTimeMs >= g.startMs && currentTimeMs <= g.endMs) {
        activeIndex = i;
        break;
      }

      // Bridge cleanly right up to the next group's startMs when the pause is natural
      if (next && currentTimeMs > g.endMs && currentTimeMs < next.startMs) {
        if (gapToNext <= maxBridgeMs) {
          activeIndex = i;
          isBridgingToNext = true;
          break;
        }
        // Long pause: gently fade out over 240ms after g.endMs
        const sinceEnd = currentTimeMs - g.endMs;
        if (sinceEnd <= 260) {
          activeIndex = i;
          isBridgingToNext = true;
          fadeOutOpacity = 1 - easeOutCubic(sinceEnd / 260);
          break;
        }
      }

      // Final group tail fade-out
      if (!next && currentTimeMs > g.endMs && currentTimeMs <= g.endMs + 320) {
        activeIndex = i;
        isBridgingToNext = true;
        fadeOutOpacity = 1 - easeOutCubic((currentTimeMs - g.endMs) / 320);
        break;
      }
    }

    if (activeIndex === -1 || fadeOutOpacity <= 0.01) return null;

    const activeGroup = groups[activeIndex];
    const prevGroup = activeIndex > 0 ? groups[activeIndex - 1] : null;
    const speakerId: CaptionSpeakerId = activeGroup.speaker ?? "A";
    const prevSpeakerId: CaptionSpeakerId | null = prevGroup
      ? (prevGroup.speaker ?? "A")
      : null;
    const sameSpeakerContinuation =
      prevGroup !== null &&
      prevSpeakerId === speakerId &&
      activeGroup.startMs - prevGroup.endMs <= 900;

    const speakerOverride = dialogueConfig?.speakers?.[speakerId];
    const baseStyle = DEFAULT_SPEAKERS[speakerId];
    const accentColor = speakerOverride?.accentColor ?? baseStyle.accentColor;
    const highlightColor =
      speakerOverride?.highlightColor ?? baseStyle.highlightColor;
    const align = speakerOverride?.align ?? baseStyle.align;
    const label = speakerOverride?.label ?? baseStyle.label;
    const showSpeakerLabel = dialogueConfig?.showSpeakerLabel ?? false;
    const showPreviousLine = dialogueConfig?.showPreviousLine ?? true;

    const elapsedSinceStartMs = Math.max(0, currentTimeMs - activeGroup.startMs);

    // Fluid motion envelopes (100% deterministic cubic/quintic curves, zero spring bounce jitter)
    const switchProgress = easeOutQuint(elapsedSinceStartMs / 320);
    const textGlideProgress = easeOutCubic(elapsedSinceStartMs / 180);

    // Same-speaker line switch: keep outer glass bubble rock-steady; glide only the text smoothly!
    const isLeft = align === "left";
    const bubbleTranslateY = sameSpeakerContinuation
      ? 0
      : interpolate(switchProgress, [0, 1], [22, 0]);
    const bubbleTranslateX = sameSpeakerContinuation
      ? 0
      : interpolate(switchProgress, [0, 1], [isLeft ? -18 : 18, 0]);
    const bubbleScale = sameSpeakerContinuation
      ? 1
      : interpolate(switchProgress, [0, 1], [0.965, 1]);
    const bubbleOpacity =
      (sameSpeakerContinuation
        ? 1
        : interpolate(easeOutCubic(elapsedSinceStartMs / 200), [0, 1], [0, 1])) *
      fadeOutOpacity;

    const innerTextTranslateY = sameSpeakerContinuation
      ? interpolate(textGlideProgress, [0, 1], [10, 0])
      : 0;
    const innerTextOpacity = sameSpeakerContinuation
      ? interpolate(textGlideProgress, [0, 1], [0.25, 1])
      : 1;

    // Smooth voice-wave activity (0..1)
    let waveActivity = 0;
    if (!isBridgingToNext) {
      for (const w of activeGroup.words) {
        if (currentTimeMs >= w.startMs - 40 && currentTimeMs <= w.endMs + 90) {
          waveActivity = 1;
          break;
        }
      }
      if (waveActivity === 0 && currentTimeMs <= activeGroup.endMs) {
        waveActivity = 0.35;
      }
    }

    // Find recent previous group from the OTHER speaker for smooth upward handoff
    let prevOtherGroup: CaptionGroup | null = null;
    if (showPreviousLine && activeIndex > 0) {
      for (let i = activeIndex - 1; i >= Math.max(0, activeIndex - 4); i--) {
        const candidate = groups[i];
        const candidateSpeaker: CaptionSpeakerId = candidate.speaker ?? "A";
        if (
          candidateSpeaker !== speakerId &&
          currentTimeMs - candidate.endMs <= 2800
        ) {
          prevOtherGroup = candidate;
          break;
        }
      }
    }

    const totalChars = activeGroup.text.length;
    const fontSize = totalChars > 34 ? 42 : totalChars > 24 ? 48 : 54;
    const bubbleRadius = isLeft ? "26px 26px 26px 8px" : "26px 26px 8px 26px";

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
      const handoffT = easeOutQuint(sincePrevEndMs / 360);
      const residualY = interpolate(handoffT, [0, 1], [34, 0]);
      const residualScale = interpolate(handoffT, [0, 1], [0.96, 0.89]);
      const residualBlur = interpolate(handoffT, [0, 1], [0, 1.1]);
      const residualOpacity =
        interpolate(sincePrevEndMs, [0, 320, 1400, 2800], [0.78, 0.48, 0.38, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }) * fadeOutOpacity;

      if (residualOpacity <= 0.02) return null;

      return (
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: prevIsLeft ? "flex-start" : "flex-end",
            marginBottom: 10,
            opacity: residualOpacity,
            transform: `translateY(${residualY}px) scale(${residualScale})`,
            transformOrigin: prevIsLeft ? "left bottom" : "right bottom",
            willChange: "transform, opacity",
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
              filter: residualBlur > 0.05 ? `blur(${residualBlur.toFixed(2)}px)` : "none",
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
                color: "rgba(255, 255, 255, 0.86)",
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
              opacity: bubbleOpacity,
              transform: `translate3d(${bubbleTranslateX}px, ${bubbleTranslateY}px, 0) scale(${bubbleScale})`,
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
                  activity={waveActivity}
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

              {/* Word-level time-synced active sweep text (silky attack + release, zero reflow) */}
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
                  opacity: innerTextOpacity,
                  transform: `translateY(${innerTextTranslateY}px)`,
                  willChange: "transform, opacity",
                }}
              >
                {activeGroup.words.map((w, idx) => {
                  const isActive =
                    currentTimeMs >= w.startMs && currentTimeMs < w.endMs;
                  const isSpoken = currentTimeMs >= w.endMs;

                  // Smooth 120 FPS attack + release envelope for fluid scale breathing
                  let emphasis = 0;
                  if (isActive) {
                    const attackMs = Math.min(85, Math.max(40, (w.endMs - w.startMs) * 0.4));
                    emphasis = easeOutCubic((currentTimeMs - w.startMs) / attackMs);
                  } else if (isSpoken) {
                    const releaseMs = 110;
                    const sinceWordEnd = currentTimeMs - w.endMs;
                    if (sinceWordEnd < releaseMs) {
                      emphasis = 1 - easeOutCubic(sinceWordEnd / releaseMs);
                    }
                  }

                  const scale = 1 + 0.048 * emphasis;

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
                        textShadow:
                          emphasis > 0.05
                            ? `0 4px 16px rgba(0, 0, 0, 0.92), 0 0 ${Math.round(18 * emphasis)}px ${highlightColor}55`
                            : "0 3px 12px rgba(0, 0, 0, 0.85)",
                        transform: `scale(${scale.toFixed(4)})`,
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
  const activeGroup = groups.find(
    (g) => currentTimeMs >= g.startMs && currentTimeMs <= g.endMs + 40,
  );
  if (!activeGroup) return null;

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
