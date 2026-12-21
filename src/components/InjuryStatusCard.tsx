import React from "react";
import { Img } from "remotion";
import { resolveAsset } from "../lib/assets";
import { FONTS } from "../lib/fonts";
import { LIQUID_GLASS_PILL_STYLE, LiquidGlassSheen } from "../lib/liquidGlass";
import type { PlayerCardData } from "../lib/schema";
import { COLORS, getStatusColor } from "../lib/theme";

type InjuryStatusCardProps = {
  readonly player: PlayerCardData;
  readonly compact?: boolean;
  readonly embedded?: boolean;
  readonly hideNumberBadge?: boolean;
  readonly clubCrest?: string;
};

export const InjuryStatusCard: React.FC<InjuryStatusCardProps> = ({
  player,
  compact = false,
  embedded = false,
  hideNumberBadge = false,
  clubCrest,
}) => {
  const accent = getStatusColor(player.category);
  const showNumberBadge = !hideNumberBadge && Boolean(player.number?.trim());

  return (
    <div
      style={{
        width: "100%",
        padding: embedded
          ? "22px 28px 28px"
          : compact
            ? "14px 18px"
            : "20px 26px",
        borderRadius: embedded ? 0 : compact ? 16 : 22,
        background: embedded
          ? "linear-gradient(180deg, #0A0B10 0%, rgba(16, 10, 14, 0.99) 100%)"
          : "rgba(10, 12, 18, 0.94)",
        border: embedded ? "none" : `3px solid ${accent}`,
        boxShadow: embedded
          ? "none"
          : `0 18px 46px rgba(0, 0, 0, 0.78), 0 0 24px ${accent}2E`,
        backfaceVisibility: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: compact ? 6 : 12,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: compact ? 2 : 6,
        }}
      >
        {/* Progressive Fluid Liquid-Glass Status / Rating Pill */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            display: "inline-flex",
            alignItems: "center",
            padding: compact ? "6px 16px" : "9px 24px",
            borderRadius: 999,
            ...LIQUID_GLASS_PILL_STYLE,
          }}
        >
          <LiquidGlassSheen borderRadius="999px" tintColor={`${accent}33`} />
          <span
            style={{
              position: "relative",
              fontFamily: FONTS.statistics,
              fontSize: compact ? 22 : 28,
              fontWeight: 800,
              letterSpacing: "0.14em",
              color: "#FFFFFF",
              textTransform: "uppercase",
              lineHeight: 1,
            }}
          >
            {player.statusLabel}
          </span>
        </div>

        {showNumberBadge ? (
          <div
            style={{
              padding: compact ? "4px 12px" : "6px 16px",
              borderRadius: 10,
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              fontFamily: FONTS.statistics,
              fontSize: compact ? 22 : 28,
              fontWeight: 800,
              color: COLORS.highlight,
              letterSpacing: "0.08em",
              lineHeight: 1,
            }}
          >
            #{player.number} • {player.position}
          </div>
        ) : null}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: compact ? 12 : 16,
        }}
      >
        {clubCrest ? (
          <Img
            src={resolveAsset(clubCrest)}
            style={{
              width: compact ? 40 : 58,
              height: compact ? 40 : 58,
              objectFit: "contain",
              flexShrink: 0,
              filter:
                "drop-shadow(0 0 4px rgba(255, 255, 255, 0.38)) drop-shadow(0 6px 14px rgba(0, 0, 0, 0.72))",
            }}
          />
        ) : null}
        <div
          style={{
            fontFamily: FONTS.headline,
            fontSize: compact ? 42 : 68,
            lineHeight: 0.98,
            letterSpacing: "0.025em",
            color: COLORS.text,
            textTransform: "uppercase",
            textShadow: "0 8px 24px rgba(0, 0, 0, 0.9)",
          }}
        >
          {player.name}
        </div>
      </div>

      {player.detail?.trim() || (player.subTag?.trim() && !compact) ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          {player.detail?.trim() ? (
            <span
              style={{
                fontFamily: FONTS.statistics,
                fontSize: compact ? 24 : 32,
                fontWeight: 800,
                letterSpacing: "0.08em",
                color: accent,
                textTransform: "uppercase",
              }}
            >
              {player.detail}
            </span>
          ) : null}

          {player.subTag?.trim() && !compact ? (
            <span
              style={{
                fontFamily: FONTS.secondary,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: COLORS.textMuted,
                textTransform: "uppercase",
              }}
            >
              {player.subTag}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
