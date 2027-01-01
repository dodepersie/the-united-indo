import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../lib/fonts";
import { COLORS } from "../lib/theme";

type IconProps = {
  readonly size: number;
};

/**
 * Official FotMob Goal icon SVG inside dark circular FotMob badge.
 */
export const FotMobGoalIcon: React.FC<IconProps> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <circle cx="20" cy="20" r="18.5" fill="#1C1E26" stroke="rgba(255, 255, 255, 0.34)" strokeWidth="2.4" />
    <g transform="translate(5.5, 5.5) scale(2.07)">
      <circle cx="7" cy="7" r="5.25" fill="#FFFFFF" />
      <path
        d="M8.88284 9.49699C8.72009 9.49699 8.55734 9.48591 8.39459 9.46958C8.34242 9.4595 8.29347 9.43694 8.25192 9.40382C8.21037 9.3707 8.17746 9.32802 8.156 9.27941C7.988 8.65524 7.82525 8.06374 7.66775 7.48858C7.6388 7.41343 7.63706 7.33052 7.66285 7.25423C7.68863 7.17794 7.74031 7.11308 7.80892 7.07091L9.17625 5.84591C9.2334 5.7961 9.30665 5.76865 9.38246 5.76865C9.45827 5.76865 9.53152 5.7961 9.58867 5.84591C10.0474 6.09633 10.4588 6.42503 10.8043 6.81716C10.8827 6.91412 10.9266 7.03436 10.9292 7.15899C10.932 7.84171 10.7287 8.50937 10.3458 9.07466C10.342 9.09048 10.3346 9.10523 10.3243 9.11782C10.253 9.2147 10.1577 9.29131 10.0478 9.34008C9.67045 9.44934 9.27911 9.50241 8.88634 9.49758L8.88284 9.49699Z"
        fill="#1C1E26"
      />
      <path
        d="M4.46584 8.17283C4.40038 8.17345 4.33693 8.15023 4.28734 8.10749C3.85925 7.84832 3.48656 7.50715 3.19067 7.10358C3.14231 7.03529 3.11586 6.95391 3.11484 6.87024C3.11458 6.23357 3.28305 5.60821 3.60309 5.05783C3.60723 5.03788 3.61894 5.02032 3.63575 5.00883C3.68407 4.96581 3.74151 4.93429 3.80375 4.91666C4.17914 4.77018 4.57855 4.69501 4.9815 4.69499C5.1061 4.68414 5.23141 4.68414 5.356 4.69499C5.42674 4.70258 5.49274 4.73415 5.54304 4.78445C5.59335 4.83475 5.62492 4.90076 5.6325 4.97149C5.72992 5.39499 5.83842 5.82899 5.94167 6.26299L6.02334 6.61299C6.03691 6.666 6.036 6.72167 6.02071 6.77421C6.00542 6.82674 5.97631 6.87421 5.93642 6.91166L4.67234 8.09699C4.64603 8.1233 4.61472 8.14409 4.58026 8.15811C4.5458 8.17214 4.50888 8.17912 4.47167 8.17866H4.46584V8.17283Z"
        fill="#1C1E26"
      />
      <path
        d="M6.99984 1.16699C5.84612 1.16699 4.7183 1.50911 3.75901 2.15009C2.79973 2.79106 2.05205 3.7021 1.61054 4.76801C1.16903 5.83391 1.05351 7.0068 1.27859 8.13835C1.50367 9.26991 2.05924 10.3093 2.87505 11.1251C3.69086 11.9409 4.73026 12.4965 5.86181 12.7216C6.99337 12.9467 8.16626 12.8311 9.23216 12.3896C10.2981 11.9481 11.2091 11.2004 11.8501 10.2412C12.4911 9.28186 12.8332 8.15405 12.8332 7.00033C12.8332 5.45323 12.2186 3.9695 11.1246 2.87554C10.0307 1.78157 8.54694 1.16699 6.99984 1.16699ZM7.07042 11.3304L7.03776 11.2137C7.02663 11.134 6.98701 11.0609 6.92622 11.008C6.86543 10.9552 6.78757 10.9261 6.70701 10.9262C6.03797 10.915 5.38769 10.7032 4.84034 10.3183C4.78464 10.2907 4.72343 10.2759 4.66126 10.2752C4.62301 10.2718 4.58447 10.2763 4.54804 10.2884C4.51162 10.3006 4.47808 10.3201 4.44951 10.3457L4.05342 10.7202C3.29755 10.1246 2.74097 9.31297 2.45775 8.39325C2.17453 7.47354 2.1781 6.48938 2.46798 5.57174C2.75785 4.6541 3.3203 3.84649 4.08047 3.25638C4.84063 2.66626 5.76248 2.32163 6.72334 2.26833L6.78167 2.47424C6.82056 2.58819 6.85303 2.70213 6.87909 2.81608C6.89714 2.869 6.92709 2.91708 6.96663 2.95662C7.00617 2.99616 7.05425 3.02611 7.10717 3.04416H7.15617C7.80616 3.14238 8.43738 3.33908 9.02809 3.62749C9.06957 3.65019 9.11697 3.65975 9.16401 3.65491C9.22873 3.65539 9.2924 3.63847 9.34834 3.60591L9.88034 3.23141C10.6579 3.82155 11.2341 4.63761 11.53 5.56787C11.826 6.49813 11.8271 7.49711 11.5333 8.42804C11.2396 9.35898 10.6652 10.1764 9.88898 10.7683C9.11273 11.3602 8.17249 11.6977 7.19701 11.7347L7.07042 11.3304Z"
        fill="#1C1E26"
      />
    </g>
  </svg>
);

/**
 * Official FotMob Assist icon (`ic_assist` SVG path) inside dark circular FotMob badge.
 */
export const FotMobAssistIcon: React.FC<IconProps> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <circle cx="20" cy="20" r="18.5" fill="#1C1E26" stroke="rgba(255, 255, 255, 0.34)" strokeWidth="2.4" />
    <g transform="translate(8.4, 8.4) scale(1.66)">
      <path
        fill="#FFFFFF"
        fillRule="evenodd"
        d="M12.608 5.7c-.175.1-.377.209-.6.337-.156.09-.322.188-.493.3-.806.524-6.651 4.113-7.836 4.793s-3.035.929-3.565.016 1.029-1.952 1.948-3.055C3.11 6.833 4.48 5.461 4.48 5.461c-.088-.426.332-.712.494-.805a.607.607 0 0 1 .06-.03c-.117-.5.631-.929.631-.929l1.147-2.518a.231.231 0 0 1 .094-.105.236.236 0 0 1 .208-.013l1.024.424c.673.283-.769 1.89-.465 1.962a1.67 1.67 0 0 0 1.043-.273 2.826 2.826 0 0 0 .735-.614c.48-.56-.03-1.38.249-1.543.1-.054.287-.034.642.095 1.393.535 2.192 2.211 2.776 3.254.402.709.121.973-.51 1.334zm-8.018.693a.085.085 0 0 0-.075.022l-.631.62a.079.079 0 0 0 .04.135l3.227.669a.09.09 0 0 0 .058-.009l.981-.563a.081.081 0 0 0-.02-.15zm5.558-.418l-4.407-.844a.089.089 0 0 0-.075.023l-.628.618a.081.081 0 0 0 .041.137l3.99.807a.089.089 0 0 0 .058-.009l1.041-.581a.082.082 0 0 0-.02-.151zM3.807 12.1a.083.083 0 0 1-.039.1l-.734.422a.082.082 0 0 1-.1-.016l-.546-.579a.083.083 0 0 1-.016-.063 5.312 5.312 0 0 0 1.3-.462zm1.668-.92a.083.083 0 0 1-.039.1l-.736.42a.082.082 0 0 1-.1-.016l-.41-.484c.3-.177.693-.415 1.15-.691zm5.687-3.4a.084.084 0 0 1-.039.1l-.735.422a.082.082 0 0 1-.1-.016l-.488-.5c.441-.27.839-.516 1.158-.716zM12.5 6.132c.1-.052.184-.1.268-.154L12.9 5.9l.222.754a.084.084 0 0 1-.039.1l-.734.422a.082.082 0 0 1-.1-.016L11.7 6.6c.144-.093.294-.182.466-.281.118-.068.224-.129.334-.187z"
      />
    </g>
  </svg>
);

/**
 * Official FotMob Yellow Card icon inside dark circular FotMob badge.
 */
export const FotMobYellowCardIcon: React.FC<IconProps> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <circle
      cx="20"
      cy="20"
      r="18.5"
      fill="#1C1E26"
      stroke="rgba(255, 212, 59, 0.55)"
      strokeWidth="2.4"
    />
    <rect
      x="13.5"
      y="9.5"
      width="13"
      height="20"
      rx="2.6"
      fill="#FFD43B"
      stroke="#FFF3BF"
      strokeWidth="1"
      transform="rotate(-8 20 19.5)"
    />
  </svg>
);

/**
 * Official FotMob-style Injury icon (crisp white medical cross inside red circular badge).
 */
export const FotMobInjuryIcon: React.FC<IconProps> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <circle
      cx="20"
      cy="20"
      r="18.5"
      fill="#E53935"
      stroke="rgba(255, 255, 255, 0.72)"
      strokeWidth="2.2"
    />
    <rect x="17" y="10.5" width="6" height="19" rx="1.6" fill="#FFFFFF" />
    <rect x="10.5" y="17" width="19" height="6" rx="1.6" fill="#FFFFFF" />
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
        padding: showLabel ? "6px 14px 6px 10px" : 0,
        borderRadius: 999,
        backgroundColor: showLabel ? "rgba(8, 9, 12, 0.84)" : "transparent",
        border: "none",
        boxShadow: showLabel ? "0 6px 16px rgba(0, 0, 0, 0.45)" : "none",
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
  readonly yellowCard?: boolean;
  readonly injured?: boolean;
  readonly goalsAtSec?: number;
  readonly assistsAtSec?: number;
  readonly yellowCardAtSec?: number;
  readonly injuredAtSec?: number;
  readonly size?: number;
  readonly showLabel?: boolean;
};

/**
 * Renders FotMob Goal, Assist, Yellow Card, and/or Injury badges together for a player.
 */
export const FotMobContributionBadges: React.FC<
  FotMobContributionBadgesProps
> = ({
  goals = 0,
  assists = 0,
  yellowCard = false,
  injured = false,
  goalsAtSec = 0.16,
  assistsAtSec = 0.22,
  yellowCardAtSec = 0.2,
  injuredAtSec = 0.16,
  size = 42,
  showLabel = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (goals <= 0 && assists <= 0 && !yellowCard && !injured) return null;

  const ycStart = Math.max(0, Math.round(yellowCardAtSec * fps));
  const ycT = interpolate(
    frame,
    [ycStart, ycStart + Math.max(1, Math.round(0.32 * fps))],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  const injStart = Math.max(0, Math.round(injuredAtSec * fps));
  const injT = interpolate(
    frame,
    [injStart, injStart + Math.max(1, Math.round(0.3 * fps))],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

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
      {yellowCard && ycT > 0.001 ? (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            opacity: ycT,
            transform: `translate3d(0, ${interpolate(ycT, [0, 1], [10, 0])}px, 0) scale(${interpolate(ycT, [0, 1], [0.82, 1])})`,
            filter: "drop-shadow(0 4px 10px rgba(255, 212, 59, 0.45))",
            backfaceVisibility: "hidden",
          }}
        >
          <FotMobYellowCardIcon size={size} />
        </div>
      ) : null}
      {injured && injT > 0.001 ? (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            opacity: injT,
            transform: `translate3d(0, ${interpolate(injT, [0, 1], [10, 0])}px, 0) scale(${interpolate(injT, [0, 1], [0.82, 1])})`,
            filter: "drop-shadow(0 4px 10px rgba(229, 57, 53, 0.55))",
            backfaceVisibility: "hidden",
          }}
        >
          <FotMobInjuryIcon size={size} />
        </div>
      ) : null}
    </div>
  );
};

const GOAL_LABEL_RE = /\b(gol|goal|goals)\b/i;
const GOAL_EXCLUDE_RE = /\b(expected|xg|conceded|kebobolan|against|allowed|per\s*90|ratio|diff|selisih)\b/i;
const ASSIST_LABEL_RE = /\b(assist|assists|asis)\b/i;
const ASSIST_EXCLUDE_RE = /\b(expected|xa|per\s*90)\b/i;

export const detectContributionKind = (
  label: string,
): "goal" | "assist" | null => {
  if (GOAL_LABEL_RE.test(label) && !GOAL_EXCLUDE_RE.test(label)) return "goal";
  if (ASSIST_LABEL_RE.test(label) && !ASSIST_EXCLUDE_RE.test(label)) return "assist";
  return null;
};

export const parseLeadingInt = (raw: string): number => {
  const m = raw.trim().match(/^(\d+)/);
  return m ? Number(m[1]) : 0;
};

type MatchInfoIconProps = {
  readonly size?: number;
  readonly color?: string;
};

/**
 * Minimal FotMob-style Calendar icon for match date.
 */
export const FotMobCalendarIcon: React.FC<MatchInfoIconProps> = ({
  size = 24,
  color = "rgba(255, 255, 255, 0.78)",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <rect
      x="3"
      y="4.5"
      width="18"
      height="16.5"
      rx="3"
      stroke={color}
      strokeWidth="2"
    />
    <path
      d="M8 2.5V6M16 2.5V6M3 9.5H21"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="8.5" cy="14" r="1.25" fill={color} />
    <circle cx="12" cy="14" r="1.25" fill={color} />
    <circle cx="15.5" cy="14" r="1.25" fill={color} />
  </svg>
);

/**
 * Minimal FotMob-style Clock icon for kick-off time.
 */
export const FotMobClockIcon: React.FC<MatchInfoIconProps> = ({
  size = 24,
  color = COLORS.highlight,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" />
    <path
      d="M12 7.2V12L15.4 14"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Minimal FotMob-style Stadium icon for match venue.
 */
export const FotMobStadiumIcon: React.FC<MatchInfoIconProps> = ({
  size = 24,
  color = "rgba(255, 255, 255, 0.78)",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <ellipse cx="12" cy="9.5" rx="9" ry="4" stroke={color} strokeWidth="2" />
    <path
      d="M3 9.5V16.5C3 18.7 7.03 20.5 12 20.5C16.97 20.5 21 18.7 21 16.5V9.5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M9.5 20.2V16.8C9.5 15.7 10.62 14.8 12 14.8C13.38 14.8 14.5 15.7 14.5 16.8V20.2"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M7 5.8V3.5M17 5.8V3.5"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);
