import React from "react";
import { Img } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import { LIQUID_GLASS_CARD_STYLE, LiquidGlassSheen } from "../lib/liquidGlass";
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
  const crestSize = compact ? 50 : 62;
  const nameSize = compact ? 34 : 40;
  const centerSize = compact ? 42 : 52;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        borderRadius: 24,
        ...LIQUID_GLASS_CARD_STYLE,
        backfaceVisibility: "hidden",
        overflow: "hidden",
      }}
    >
      <LiquidGlassSheen borderRadius={24} />

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: compact ? 14 : 18,
          padding: compact ? "14px 24px" : "18px 28px",
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: 14, flex: 1 }}
        >
          <Img
            src={resolveAsset(homeCrest)}
            style={{
              width: crestSize,
              height: crestSize,
              objectFit: "contain",
              flexShrink: 0,
              filter: "drop-shadow(0 4px 10px rgba(0, 0, 0, 0.65))",
            }}
          />
          <span
            style={{
              fontFamily: FONTS.headline,
              fontSize: nameSize,
              color: "#FFFFFF",
              letterSpacing: "0.03em",
              lineHeight: 1,
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {homeName}
          </span>
        </div>

        {/* Inner Upright Scoreboard Pill matched to CinematicIntro (NO italic, NO shadow) */}
        <div
          style={{
            padding: centerLogo
              ? "8px 18px"
              : compact
                ? "7px 22px"
                : "8px 26px",
            borderRadius: 999,
            backgroundColor: centerLogo
              ? "rgba(29, 78, 216, 0.30)"
              : centerHighlight
                ? COLORS.primary
                : "rgba(255, 255, 255, 0.12)",
            border: centerLogo
              ? "1.5px solid rgba(147, 197, 253, 0.45)"
              : "1.5px solid rgba(255, 255, 255, 0.30)",
            boxShadow: "none",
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
                fontStyle: "normal",
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
                letterSpacing: "0.06em",
                color: "#FFFFFF",
                textShadow: "none",
                whiteSpace: "nowrap",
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
              fontFamily: FONTS.headline,
              fontSize: nameSize,
              color: "#FFFFFF",
              letterSpacing: "0.03em",
              lineHeight: 1,
              textAlign: "right",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {awayName}
          </span>
          <Img
            src={resolveAsset(awayCrest)}
            style={{
              width: crestSize,
              height: crestSize,
              objectFit: "contain",
              flexShrink: 0,
              filter:
                "drop-shadow(0 0 4px rgba(255, 255, 255, 0.42)) drop-shadow(0 4px 10px rgba(0, 0, 0, 0.65))",
            }}
          />
        </div>
      </div>

      {subtitle || subtitleLogo ? (
        <div
          style={{
            position: "relative",
            padding: "10px 24px 12px",
            borderTop: "1.5px solid rgba(255, 255, 255, 0.14)",
            backgroundColor: "rgba(8, 10, 18, 0.34)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 12,
          }}
        >
          {subtitleLogo ? (
            <Img
              src={resolveAsset(subtitleLogo)}
              style={{
                width: 28,
                height: 28,
                objectFit: "contain",
                filter: "drop-shadow(0 0 6px rgba(255, 255, 255, 0.32))",
              }}
            />
          ) : null}
          {subtitle ? (
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 25,
                fontWeight: 800,
                letterSpacing: "0.1em",
                color: "#FFFFFF",
                textTransform: "uppercase",
                lineHeight: 1.05,
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.85)",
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
