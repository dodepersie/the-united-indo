import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, SAFE_AREA } from "../lib/theme";

type VideoProgressBarProps = {
  readonly visible?: boolean;
};

/**
 * Global composition-level red progress bar.
 * Starts at 0% on frame 0 and reaches 100% on the final frame; never resets between scenes.
 */
export const VideoProgressBar: React.FC<VideoProgressBarProps> = ({
  visible = true,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  if (!visible) return null;

  const progress = Math.min(
    1,
    Math.max(0, frame / Math.max(1, durationInFrames - 1)),
  );
  const filledWidth = progress * SAFE_AREA.progressBarWidth;

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE_AREA.progressBarX,
        top: SAFE_AREA.progressBarY,
        width: SAFE_AREA.progressBarWidth,
        height: SAFE_AREA.progressBarHeight,
        backgroundColor: "rgba(255, 255, 255, 0.15)",
        borderRadius: 999,
        overflow: "visible",
        zIndex: 90,
      }}
    >
      <div
        style={{
          width: filledWidth,
          height: "100%",
          backgroundColor: COLORS.primary,
          borderRadius: 999,
          boxShadow: "0 0 14px rgba(218, 41, 28, 0.78)",
          position: "relative",
        }}
      >
        {progress > 0.002 ? (
          <div
            style={{
              position: "absolute",
              right: -2,
              top: -2,
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
              boxShadow: "0 0 10px #DA291C",
            }}
          />
        ) : null}
      </div>
    </div>
  );
};
