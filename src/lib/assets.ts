import { staticFile } from "remotion";

/**
 * Resolves either a local asset inside `public/` (e.g. "images/crest-man-utd.png")
 * or a direct remote URL (e.g. "https://images.fotmob.com/...").
 */
export const resolveAsset = (src: string): string => {
  if (/^https?:\/\//i.test(src) || src.startsWith("data:")) {
    return src;
  }
  return staticFile(src.replace(/^\/+/, ""));
};
