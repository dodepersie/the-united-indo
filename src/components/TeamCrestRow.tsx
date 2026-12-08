import React from "react";
import { Img } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import { COLORS } from "../lib/theme";

type TeamCrestRowProps = {
  readonly homeName: string;
  readonly homeCrest: string;
  readonly awayName: string;
  readonly awayCrest: string;
  readonly centerLabel?: string;
  readonly centerLogo?: string;
  readonly centerHighlight?: boolean;
  readonly subtitle?: string;
  readonly subtitleLogo?: string;
  readonly compact?: boolean;
};

export const TeamCrestRow: React.FC<TeamCrestRowProps> = ({
  homeName,
  homeCrest,
  awayName,
  awayCrest,
  centerLabel,
  centerLogo,
  centerHighlight = true,
  subtitle,
  subtitleLogo,
  compact = false,
}) => {
  const crestSize = compact ? 48 : 62;
  const nameSize = compact ? 26 : 32;
  const centerSize = compact ? 40 : 54;

  return (
    <div
      style={{
        width: "100%",
        borderRadius: 20,
        backgroundColor: "rgba(10, 12, 18, 0.92)",
        border: "2.5px solid rgba(255, 255, 255, 0.22)",
        boxShadow: "0 18px 46px rgba(0, 0, 0, 0.72)",
        backfaceVisibility: "hidden",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: compact ? 12 : 18,
          padding: compact ? "12px 20px" : "18px 26px",
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: 14, flex: 1 }}
        >
          <div
            style={{
              width: crestSize + 12,
              height: crestSize + 12,
              borderRadius: 14,
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Img
              src={resolveAsset(homeCrest)}
              style={{
                width: crestSize,
                height: crestSize,
                objectFit: "contain",
              }}
            />
          </div>
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: nameSize,
              fontWeight: 800,
              color: COLORS.highlight,
              letterSpacing: "0.04em",
              lineHeight: 1.02,
              textTransform: "uppercase",
            }}
          >
            {homeName}
          </span>
        </div>

        <div
          style={{
            padding: centerLogo
              ? "8px 18px"
              : compact
                ? "6px 18px"
                : "8px 24px",
            borderRadius: 14,
            backgroundColor: centerLogo
              ? "rgba(29, 78, 216, 0.24)"
              : centerHighlight
                ? "rgba(218, 41, 28, 0.22)"
                : "rgba(255, 255, 255, 0.08)",
            border: centerLogo
              ? "1px solid rgba(147, 197, 253, 0.42)"
              : centerHighlight
                ? `1px solid ${COLORS.primary}`
                : "1px solid rgba(255, 255, 255, 0.18)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {centerLogo ? (
            <Img
              src={resolveAsset(centerLogo)}
              style={{
                width: compact ? 44 : 56,
                height: compact ? 44 : 56,
                objectFit: "contain",
                filter: "drop-shadow(0 0 10px rgba(255, 255, 255, 0.35))",
              }}
            />
          ) : (
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: centerSize,
                fontWeight: 800,
                lineHeight: 1,
                letterSpacing: "0.06em",
                color: centerHighlight ? COLORS.highlight : COLORS.text,
              }}
            >
              {centerLabel}
            </span>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 14,
            flex: 1,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.statistics,
              fontSize: nameSize,
              fontWeight: 800,
              color: COLORS.text,
              letterSpacing: "0.04em",
              lineHeight: 1.02,
              textAlign: "right",
              textTransform: "uppercase",
            }}
          >
            {awayName}
          </span>
          <div
            style={{
              width: crestSize + 12,
              height: crestSize + 12,
              borderRadius: 14,
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Img
              src={resolveAsset(awayCrest)}
              style={{
                width: crestSize,
                height: crestSize,
                objectFit: "contain",
                filter: "drop-shadow(0 0 4px rgba(255, 255, 255, 0.5))",
              }}
            />
          </div>
        </div>
      </div>

      {subtitle || subtitleLogo ? (
        <div
          style={{
            padding: "8px 24px 11px",
            borderTop: "1.5px solid rgba(255, 255, 255, 0.10)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 10,
          }}
        >
          {subtitleLogo ? (
            <Img
              src={resolveAsset(subtitleLogo)}
              style={{
                width: 26,
                height: 26,
                objectFit: "contain",
                filter: "drop-shadow(0 0 6px rgba(255, 255, 255, 0.3))",
              }}
            />
          ) : null}
          {subtitle ? (
            <span
              style={{
                fontFamily: FONTS.secondary,
                fontSize: 18,
                fontWeight: 600,
                letterSpacing: "0.14em",
                color: COLORS.textMuted,
                textTransform: "uppercase",
              }}
            >
              {subtitle}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
