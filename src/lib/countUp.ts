import { interpolate } from "remotion";

export type CountUpNumberOptions = {
  readonly decimals?: number;
  readonly signed?: boolean;
  readonly useGrouping?: boolean;
  readonly from?: number;
};

/**
 * Deterministic cubic ease-out progress (0..1) for frame-accurate Remotion count-ups.
 */
export const getCountUpProgress = (
  frame: number,
  fps: number,
  startSec = 0,
  durationSec = 0.85,
): number => {
  const startFrame = Math.round(startSec * fps);
  const durationFrames = Math.max(1, Math.round(durationSec * fps));
  const rawT = interpolate(
    frame,
    [startFrame, startFrame + durationFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  return 1 - Math.pow(1 - rawT, 3);
};

const addThousandsGrouping = (intStr: string): string =>
  intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/**
 * Formats a single numeric value interpolated from `from` (default 0) to `value`.
 */
export const formatCountUpNumber = (
  value: number,
  progress: number,
  options: CountUpNumberOptions = {},
): string => {
  const { decimals, signed = false, useGrouping = false, from = 0 } = options;
  const clamped = Math.min(1, Math.max(0, progress));
  const resolvedDecimals = decimals ?? (Number.isInteger(value) ? 0 : 2);
  const current = clamped >= 1 ? value : from + (value - from) * clamped;

  const rounded =
    resolvedDecimals === 0
      ? Math.round(current)
      : Number(current.toFixed(resolvedDecimals));

  const isZero = Object.is(rounded, -0) || rounded === 0;
  const absFormatted =
    resolvedDecimals === 0
      ? String(Math.abs(rounded))
      : Math.abs(rounded).toFixed(resolvedDecimals);

  const [intPart, decPart] = absFormatted.split(".");
  const groupedInt = useGrouping ? addThousandsGrouping(intPart) : intPart;
  const body = decPart !== undefined ? `${groupedInt}.${decPart}` : groupedInt;

  if (isZero) {
    return signed && value > 0 ? `+${body}` : body;
  }
  if (rounded < 0) {
    return `-${body}`;
  }
  return signed ? `+${body}` : body;
};

const NUMERIC_TOKEN_RE = /([+-]?)(\d+(?:,\d{3})*(?:\.\d+)?)/g;

/**
 * Animates every numeric token inside a stat string (e.g. "64%", "+18", "1.85", "£50M", "1,250")
 * while preserving prefixes, suffixes, signs, decimals, and comma grouping.
 * Always returns the exact original string once `progress >= 1`.
 */
export const formatCountUpText = (raw: string, progress: number): string => {
  if (progress >= 1) {
    return raw;
  }
  const clamped = Math.max(0, progress);
  return raw.replace(
    NUMERIC_TOKEN_RE,
    (_match, sign: string, numStr: string) => {
      const hasComma = numStr.includes(",");
      const normalized = numStr.replace(/,/g, "");
      const dotIdx = normalized.indexOf(".");
      const decimals = dotIdx >= 0 ? normalized.length - dotIdx - 1 : 0;
      const numericMagnitude = Number(normalized);
      if (!Number.isFinite(numericMagnitude)) {
        return `${sign}${numStr}`;
      }
      const target = sign === "-" ? -numericMagnitude : numericMagnitude;
      return formatCountUpNumber(target, clamped, {
        decimals,
        signed: sign === "+",
        useGrouping: hasComma,
      });
    },
  );
};
