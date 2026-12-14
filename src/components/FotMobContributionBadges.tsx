import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../lib/fonts";
import { COLORS } from "../lib/theme";

type IconProps = {
  readonly size: number;
};

/**
 * Authentic FotMob-style Goal badge: crisp white circle with classic football pentagon pattern.
 */
export const FotMobGoalIcon: React.FC<IconProps> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <circle cx="20" cy="20" r="18.5" fill="#FFFFFF" stroke="#0B0D14" strokeWidth="3" />
    {/* Outer ball ring */}
    <circle cx="20" cy="20" r="13.2" fill="#FFFFFF" stroke="#111827" strokeWidth="1.9" />
    {/* Center pentagon */}
    <polygon
      points="20,13.6 25.4,17.5 23.3,23.8 16.7,23.8 14.6,17.5"
      fill="#111827"
    />
    {/* Seam lines to edge patches */}
    <line x1="20" y1="13.6" x2="20" y2="7.2" stroke="#111827" strokeWidth="1.6" />
    <line x1="25.4" y1="17.5" x2="31.8" y2="15.4" stroke="#111827" strokeWidth="1.6" />
    <line x1="23.3" y1="23.8" x2="27.4" y2="29.6" stroke="#111827" strokeWidth="1.6" />
    <line x1="16.7" y1="23.8" x2="12.6" y2="29.6" stroke="#111827" strokeWidth="1.6" />
    <line x1="14.6" y1="17.5" x2="8.2" y2="15.4" stroke="#111827" strokeWidth="1.6" />
    {/* Edge pentagon accents */}
    <path d="M16.5 7.4 Q20 6.2 23.5 7.4 L21.8 10.2 L18.2 10.2 Z" fill="#111827" />
    <path d="M31.6 13.6 Q33.4 16.5 32.8 19.6 L29.7 18.6 L29.4 15.2 Z" fill="#111827" />
    <path d="M8.4 13.6 Q6.6 16.5 7.2 19.6 L10.3 18.6 L10.6 15.2 Z" fill="#111827" />
    <path d="M24.2 32.2 Q27.5 31.1 29.6 28.4 L26.5 27.1 L24.1 29.3 Z" fill="#111827" />
    <path d="M15.8 32.2 Q12.5 31.1 10.4 28.4 L13.5 27.1 L15.9 29.3 Z" fill="#111827" />
  </svg>
);

/**
 * Authentic FotMob-style Assist badge: crisp white circle with football boot (cleat) icon.
 */
export const FotMobAssistIcon: React.FC<IconProps> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <circle cx="20" cy="20" r="18.5" fill="#FFFFFF" stroke="#0B0D14" strokeWidth="3" />
    {/* Football boot / cleat silhouette */}
    <path
      d="M11.2 13.2 C11.2 12.2 12 11.6 13 11.8 L16.2 12.5 C16.9 12.7 17.4 13.2 17.6 13.9 L18.6 17.2 C20.6 18.4 23.4 19.2 26.8 19.6 C29.1 19.9 30.8 21.3 30.8 23.4 C30.8 24.7 29.8 25.5 28.4 25.5 L12.4 25.5 C11.4 25.5 10.7 24.8 10.7 23.8 L11.2 13.2 Z"
      fill="#111827"
    />
    {/* Subtle boot lace accent */}
    <line x1="17.8" y1="16.4" x2="20.6" y2="17.6" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="19.6" y1="18.2" x2="22.4" y2="19.2" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    {/* Studs / cleats */}
    <rect x="11.6" y="25.9" width="2.4" height="3.1" rx="0.9" fill="#111827" />
    <rect x="16.0" y="25.9" width="2.4" height="3.1" rx="0.9" fill="#111827" />
    <rect x="22.2" y="25.9" width="2.4" height="3.1" rx="0.9" fill="#111827" />
    <rect x="26.6" y="25.9" width="2.4" height="3.1" rx="0.9" fill="#111827" />
  </svg>
);

type StackedIconGroupProps = {
  readonly kind: "goal" | "assist";
  readonly count: number;
  readonly size: number;
  readonly revealAtSec?: number;
  readonly showLabel?: boolean;
  readonly maxVisible?: number;
};

/**
 * Renders 1..N overlapping/stacked FotMob Goal or Assist icons for a single player.
 * When count > 1, icons overlap cleanly with negative marginLeft and crisp dark separation rings.
 */
export const FotMobIconStack: React.FC<StackedIconGroupProps> = ({
  kind,
  count,
  size,
  revealAtSec = 0.14,
  showLabel = false,
  maxVisible = 5,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (count <= 0) return null;

  const visibleCount = Math.min(Math.floor(count), maxVisible);
  const overlapPx = Math.round(size * 0.34);
  const startFrame = Math.max(0, Math.round(revealAtSec * fps));
  const enterT = interpolate(
    frame,
    [startFrame, startFrame + Math.max(1, Math.round(0.3 * fps))],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  if (enterT <= 0.001) return null;

  const Icon = kind === "goal" ? FotMobGoalIcon : FotMobAssistIcon;
  const labelText = kind === "goal" ? "GOL" : "ASSIST";

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: showLabel ? 10 : 0,
        padding: showLabel ? "6px 14px 6px 10px" : "4px 8px",
        borderRadius: 999,
        backgroundColor: "rgba(8, 9, 12, 0.88)",
        border:
          kind === "goal"
            ? `2px solid ${COLORS.highlight}`
            : "2px solid rgba(255, 255, 255, 0.36)",
        boxShadow: "0 10px 26px rgba(0, 0, 0, 0.72)",
        opacity: enterT,
        transform: `translate3d(0, ${interpolate(enterT, [0, 1], [10, 0])}px, 0) scale(${interpolate(enterT, [0, 1], [0.88, 1])})`,
        backfaceVisibility: "hidden",
      }}
    >
      <div style={{ display: "inline-flex", alignItems: "center" }}>
        {Array.from({ length: visibleCount }).map((_, idx) => (
          <div
            key={idx}
            style={{
              marginLeft: idx === 0 ? 0 : -overlapPx,
              zIndex: idx + 1,
              filter: "drop-shadow(0 3px 6px rgba(0, 0, 0, 0.65))",
            }}
          >
            <Icon size={size} />
          </div>
        ))}
      </div>

      {count > maxVisible ? (
        <span
          style={{
            marginLeft: 6,
            fontFamily: FONTS.statistics,
            fontSize: Math.round(size * 0.54),
            fontWeight: 800,
            color: COLORS.highlight,
            lineHeight: 1,
          }}
        >
          ×{Math.floor(count)}
        </span>
      ) : null}

      {showLabel ? (
        <span
          style={{
            fontFamily: FONTS.statistics,
            fontSize: Math.round(size * 0.56),
            fontWeight: 800,
            letterSpacing: "0.1em",
            color: kind === "goal" ? COLORS.highlight : "#FFFFFF",
            textTransform: "uppercase",
            lineHeight: 1,
          }}
        >
          {count > 1 ? `${Math.floor(count)} ${labelText}` : labelText}
        </span>
      ) : null}
    </div>
  );
};

type FotMobContributionBadgesProps = {
  readonly goals?: number;
  readonly assists?: number;
  readonly goalsAtSec?: number;
  readonly assistsAtSec?: number;
  readonly size?: number;
  readonly showLabel?: boolean;
};

/**
 * Renders FotMob Goal and/or Assist badge stacks together for a player.
 */
export const FotMobContributionBadges: React.FC<
  FotMobContributionBadgesProps
> = ({
  goals = 0,
  assists = 0,
  goalsAtSec = 0.16,
  assistsAtSec = 0.22,
  size = 42,
  showLabel = false,
}) => {
  if (goals <= 0 && assists <= 0) return null;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        flexWrap: "wrap",
      }}
    >
      {goals > 0 ? (
        <FotMobIconStack
          kind="goal"
          count={goals}
          size={size}
          revealAtSec={goalsAtSec}
          showLabel={showLabel}
        />
      ) : null}
      {assists > 0 ? (
        <FotMobIconStack
          kind="assist"
          count={assists}
          size={size}
          revealAtSec={assistsAtSec}
          showLabel={showLabel}
        />
      ) : null}
    </div>
  );
};

const GOAL_LABEL_RE = /\b(gol|goal|goals)\b/i;
const ASSIST_LABEL_RE = /\b(assist|assists|asis)\b/i;

export const detectContributionKind = (
  label: string,
): "goal" | "assist" | null => {
  if (GOAL_LABEL_RE.test(label)) return "goal";
  if (ASSIST_LABEL_RE.test(label)) return "assist";
  return null;
};

export const parseLeadingInt = (raw: string): number => {
  const m = raw.trim().match(/^(\d+)/);
  return m ? Number(m[1]) : 0;
};
