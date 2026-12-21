export const COLORS = {
  // Core The United Indo Brand Identity
  primary: "#DA291C",
  primaryDark: "#8B110B",
  primaryGlow: "rgba(218, 41, 28, 0.55)",
  background: "#08090C",
  surface: "rgba(12, 14, 20, 0.90)",
  surfaceSoft: "rgba(14, 16, 22, 0.84)",
  surfaceBorder: "rgba(255, 255, 255, 0.16)",
  text: "#FFFFFF",
  textMuted: "rgba(255, 255, 255, 0.72)",
  highlight: "#FFD43B",

  // Injury / Availability / Editorial Status Palette
  injured: "#E53935",
  doubtful: "#F5B942",
  assessment: "#F5B942",
  suspended: "#EF8C32",
  potentialSolution: "#43A047",
  uclBlue: "#1D4ED8",
  uclGlow: "rgba(29, 78, 216, 0.45)",

  // FotMob Player Rating Palette
  yellowCard: "#FACC15",
  ratingPotm: "#0EA5E9",
  ratingElite: "#16A34A",
  ratingGood: "#22C55E",
  ratingMid: "#F59E0B",
  ratingLow: "#EF4444",
  ratingNA: "#475569",
} as const;

export const SAFE_AREA = {
  // 9:16 Vertical Video (1080 x 1920)
  width: 1080,
  height: 1920,
  topReservedPx: 288, // 15% top strictly reserved for user branding
  bottomReservedPx: 288, // 15% bottom strictly reserved for user branding
  contentStartY: 288,
  contentEndY: 1632,
  contentHeightPx: 1344,
  leftMarginPx: 90,
  rightMarginPx: 170,
  columnLeftPx: 90,
  columnWidthPx: 900,
  cardStartY: 350, // ~51px breathing room below global red progress bar
  progressBarX: 90,
  progressBarY: 294,
  progressBarWidth: 900,
  progressBarHeight: 5,
  subtitleBottomPx: 400, // strictly inside central 70% safe zone (288..1632)
  subtitleMaxWidthPx: 810,

  // 4:5 Thumbnail Still (1080 x 1350)
  thumbWidth: 1080,
  thumbHeight: 1350,
  thumbTopReservedPx: 203, // 15% top strictly reserved for brand overlay
  thumbBottomReservedPx: 203, // 15% bottom strictly reserved for branding
  // 9:16 Extended Thumbnail Still (1080 x 1920 with centered 4:5 card + blurred top/bottom)
  thumb9x16OffsetY: 285, // (1920 - 1350) / 2
} as const;

export const BRAND_OVERLAYS = {
  video9x16: "shared/overlays/video-overlay-9x16.png",
  thumbnail4x5: "shared/overlays/thumbnail-overlay-4x5.png",
} as const;

export const DEPTH_LAYERS = {
  perspectivePx: 1400,
  stadiumBackgroundZ: -300,
  backgroundGraphicsZ: -150,
  playerSubjectZ: 0,
  foregroundGraphicsZ: 100,
  headlineZ: 150,
} as const;

export type AvailabilityCategory =
  | "assessment"
  | "suspended"
  | "doubtful"
  | "injured"
  | "solution"
  | "highlight";

export function getStatusColor(category: AvailabilityCategory): string {
  switch (category) {
    case "injured":
      return COLORS.injured;
    case "suspended":
      return COLORS.suspended;
    case "assessment":
    case "doubtful":
      return COLORS.doubtful;
    case "solution":
      return COLORS.potentialSolution;
    case "highlight":
      return COLORS.primary;
  }
}

export function getStatusBg(category: AvailabilityCategory): string {
  switch (category) {
    case "injured":
      return "linear-gradient(135deg, #E53935 0%, #991B1B 100%)";
    case "suspended":
      return "linear-gradient(135deg, #EF8C32 0%, #B45309 100%)";
    case "assessment":
    case "doubtful":
      return "linear-gradient(135deg, #F5B942 0%, #B45309 100%)";
    case "solution":
      return "linear-gradient(135deg, #43A047 0%, #166534 100%)";
    case "highlight":
      return "linear-gradient(135deg, #DA291C 0%, #8B110B 100%)";
  }
}

export function getRatingColor(rating: number | null, potm?: boolean): string {
  if (rating === null) return COLORS.ratingNA;
  if (potm || rating >= 9.0) return COLORS.ratingPotm;
  if (rating >= 8.0) return COLORS.ratingElite;
  if (rating >= 7.0) return COLORS.ratingGood;
  if (rating >= 6.0) return COLORS.ratingMid;
  return COLORS.ratingLow;
}

export function getRatingTierLabel(
  rating: number | null,
  potm?: boolean,
): string {
  if (rating === null) return "NO RATING";
  if (potm) return "PLAYER OF THE MATCH";
  if (rating >= 8.5) return "TOP PERFORMER";
  if (rating >= 8.0) return "STANDOUT";
  if (rating >= 7.0) return "SOLID";
  return "AVERAGE";
}
