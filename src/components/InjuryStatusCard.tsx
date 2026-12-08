import React from "react";
import { FONTS } from "../lib/fonts";
import type { PlayerCardData } from "../lib/schema";
import { COLORS, getStatusBg, getStatusColor } from "../lib/theme";

type InjuryStatusCardProps = {
  readonly player: PlayerCardData;
  readonly compact?: boolean;
};

export const InjuryStatusCard: React.FC<InjuryStatusCardProps> = ({
  player,
  compact = false,
}) => {
  const accent = getStatusColor(player.category);
  const badgeBg = getStatusBg(player.category);

  return (
    <div
      style={{
        width: "100%",
        padding: compact ? "14px 18px" : "20px 26px",
        borderRadius: compact ? 16 : 22,
        backgroundColor: "rgba(10, 12, 18, 0.94)",
        border: `3px solid ${accent}`,
        boxShadow: `0 18px 46px rgba(0, 0, 0, 0.78), 0 0 24px ${accent}2E`,
        backfaceVisibility: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: compact ? 6 : 10,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: compact ? "5px 14px" : "7px 18px",
            borderRadius: 999,
            background: badgeBg,
            boxShadow: `0 8px 22px ${accent}55`,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: "#FFFFFF",
            }}
          />
          <span
            style={{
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
      </div>

      <div
        style={{
          fontFamily: FONTS.headline,
          fontSize: compact ? 42 : 66,
          lineHeight: 0.98,
          letterSpacing: "0.025em",
          color: COLORS.text,
          textTransform: "uppercase",
          textShadow: "0 8px 24px rgba(0, 0, 0, 0.9)",
        }}
      >
        {player.name}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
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

        {player.subTag && !compact ? (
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
    </div>
  );
};
