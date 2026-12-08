import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../lib/fonts";
import type { CaptionGroup } from "../lib/schema";
import { COLORS, SAFE_AREA } from "../lib/theme";

type SelectedTextCaptionsProps = {
  readonly groups: readonly CaptionGroup[];
  readonly visible?: boolean;
};

/**
 * CapCut "Selected Text" burned-in subtitle renderer.
 * - Driven by global timeline `(frame / fps) * 1000` -> ZERO cumulative drift at 60 or 120 FPS.
 * - Highlights ONLY the currently spoken word in #FFD43B gold with 1.06x emphasis.
 * - Strictly inside central 70% safe area (bottom: 400px, maxWidth: 810px).
 */
export const SelectedTextCaptions: React.FC<SelectedTextCaptionsProps> = ({
  groups,
  visible = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!visible || groups.length === 0) return null;

  const currentTimeMs = (frame / fps) * 1000;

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
