import React from "react";
import { AbsoluteFill } from "remotion";
import { FONTS } from "../lib/fonts";
import { COLORS, SAFE_AREA } from "../lib/theme";

type SafeAreaGuidesProps = {
  readonly mode?: "video" | "thumbnail";
};

/**
 * QA Overlay for verifying The United Indo 15% top/bottom branding safe zones
 * and central 900px broadcast column in Remotion Studio.
 * Keep `showSafeGuides: false` for final renders.
 */
export const SafeAreaGuides: React.FC<SafeAreaGuidesProps> = ({
  mode = "video",
}) => {
  const isThumb = mode === "thumbnail";
  const topH = isThumb
    ? SAFE_AREA.thumbTopReservedPx
    : SAFE_AREA.topReservedPx;
  const bottomH = isThumb
    ? SAFE_AREA.thumbBottomReservedPx
    : SAFE_AREA.bottomReservedPx;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 100 }}>
      {/* Top 15% Branding Safe Zone */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: topH,
          borderBottom: `2px dashed ${COLORS.highlight}`,
          backgroundColor: "rgba(255, 212, 59, 0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontFamily: FONTS.statistics,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: COLORS.highlight,
            backgroundColor: "rgba(8, 9, 12, 0.72)",
            padding: "4px 14px",
            borderRadius: 8,
          }}
        >
          SAFE ZONE ATAS 15% ({topH}PX) — LOGO / BRANDING
        </span>
      </div>

      {/* Bottom 15% Branding Safe Zone */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: bottomH,
          borderTop: `2px dashed ${COLORS.highlight}`,
          backgroundColor: "rgba(255, 212, 59, 0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontFamily: FONTS.statistics,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: COLORS.highlight,
            backgroundColor: "rgba(8, 9, 12, 0.72)",
            padding: "4px 14px",
            borderRadius: 8,
          }}
        >
          SAFE ZONE BAWAH 15% ({bottomH}PX) — LOGO / BRANDING
        </span>
      </div>

      {/* Central 900px Broadcast Column Guides (Video Mode) */}
      {!isThumb ? (
        <div
          style={{
            position: "absolute",
            top: topH,
            bottom: bottomH,
            left: SAFE_AREA.columnLeftPx,
            width: SAFE_AREA.columnWidthPx,
            borderLeft: "1px dashed rgba(255, 255, 255, 0.25)",
            borderRight: "1px dashed rgba(255, 255, 255, 0.25)",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
