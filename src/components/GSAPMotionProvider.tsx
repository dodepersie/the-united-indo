import React from "react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";

let registered = false;

export function ensureGsapRegistered(): void {
  if (registered) return;
  gsap.registerPlugin(CustomEase);
  try {
    CustomEase.create("editorialSnap", "M0,0 C0.16,1 0.3,1 1,1");
    CustomEase.create("cinematicDolly", "M0,0 C0.37,0 0.63,1 1,1");
    CustomEase.create("slamImpact", "M0,0 C0.12,0.92 0.22,1.03 1,1");
  } catch {
    // Fallback if CustomEase curves are already registered
  }
  registered = true;
}

ensureGsapRegistered();

export const GSAP_EASES = {
  editorialSnap: "editorialSnap",
  cinematicDolly: "cinematicDolly",
  slamImpact: "slamImpact",
  power3Out: "power3.out",
  power4InOut: "power4.inOut",
  expoOut: "expo.out",
  sineInOut: "sine.inOut",
} as const;

type GSAPMotionProviderProps = {
  readonly children: React.ReactNode;
};

export const GSAPMotionProvider: React.FC<GSAPMotionProviderProps> = ({
  children,
}) => {
  ensureGsapRegistered();
  return <>{children}</>;
};
