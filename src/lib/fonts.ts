import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadBarlowCondensed } from "@remotion/google-fonts/BarlowCondensed";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

const anton = loadAnton("normal", {
  weights: ["400"],
  subsets: ["latin"],
});

const barlowCondensed = loadBarlowCondensed("normal", {
  weights: ["700", "800"],
  subsets: ["latin"],
});

const montserrat = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
});

const inter = loadInter("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});

export const FONTS = {
  headline: anton.fontFamily,
  statistics: barlowCondensed.fontFamily,
  subtitles: montserrat.fontFamily,
  secondary: inter.fontFamily,
} as const;
