import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { AudioMixer } from "./components/AudioMixer";
import { CinematicIntro } from "./components/CinematicIntro";
import { EngagementOutro } from "./components/EngagementOutro";
import { GoalImpactOverlay } from "./components/GoalImpactOverlay";
import { GSAPMotionProvider } from "./components/GSAPMotionProvider";
import { SafeAreaGuides } from "./components/SafeAreaGuides";
import { SelectedTextCaptions } from "./components/SelectedTextCaptions";
import { VideoProgressBar } from "./components/VideoProgressBar";
import type { MasterVideoConfig } from "./lib/schema";
import { COLORS } from "./lib/theme";
import { SceneRenderer } from "./scenes/SceneRenderer";

export type MasterCompositionProps = {
  readonly episodeId?: string;
  readonly config: MasterVideoConfig;
  readonly showSafeGuides?: boolean;
  readonly audioDurationSeconds?: number;
  readonly muteAudio?: boolean;
};

/**
 * The United Indo — Master 9:16 Video Composition.
 * - Strict 15% top (288px) & 15% bottom (288px) branding safe area.
 * - 0.25s seamless scene overlap underneath incoming GSAP transitions (ZERO black frames).
 * - Global composition-level red progress bar (0% -> 100%, never resets).
 * - Global CapCut "Selected Text" burned-in subtitles (zero drift).
 * - Multi-track synchronized audio (Narration + auto-ducked BGM + declarative SFX).
 */
export const MasterComposition: React.FC<MasterCompositionProps> = ({
  config,
  showSafeGuides,
  muteAudio = false,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const defaultBackdrop = config.defaultBackdrop ?? "images/old-trafford.jpg";
  const overlapFrames = Math.round(0.25 * fps);

  const msToFrame = (ms: number) => Math.max(0, Math.round((ms / 1000) * fps));

  const introDuration = Math.max(1, msToFrame(config.intro.durationMs));
  const outroStartFrame = Math.min(
    durationInFrames - 1,
    msToFrame(config.outroStartMs),
  );
  const outroDuration = Math.max(1, durationInFrames - outroStartFrame);

  const safeGuidesVisible = showSafeGuides ?? config.showSafeGuides ?? false;

  return (
    <GSAPMotionProvider>
      <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
        {/* Multi-Track Synchronized Audio (skipped when rendering muted visual segments) */}
        {!muteAudio ? (
          <AudioMixer
            audio={config.audio}
            scenes={config.scenes}
            silences={config.silences ?? []}
          />
        ) : null}

        {/* 1. Cinematic Intro */}
        <Sequence
          name="00 - Cinematic Intro"
          from={0}
          durationInFrames={introDuration + overlapFrames}
        >
          <CinematicIntro
            config={config.intro}
            defaultBackdrop={defaultBackdrop}
            mode="video"
          />
        </Sequence>

        {/* 2. Ordered Editorial Scenes (0.25s seamless overlap -> ZERO black frames) */}
        {config.scenes.map((scene, index) => {
          const fromFrame = msToFrame(scene.startMs);
          const endFrame = msToFrame(scene.endMs);
          const durFrames = Math.max(1, endFrame - fromFrame + overlapFrames);
          return (
            <Sequence
              key={scene.id}
              name={`${String(index + 1).padStart(2, "0")} - ${scene.name}`}
              from={fromFrame}
              durationInFrames={durFrames}
            >
              <SceneRenderer scene={scene} defaultBackdrop={defaultBackdrop} />
            </Sequence>
          );
        })}

        {/* 3. Engagement Outro */}
        <Sequence
          name="Outro - The United Indo CTA"
          from={outroStartFrame}
          durationInFrames={outroDuration}
        >
          <EngagementOutro
            config={config.outro}
            defaultBackdrop={defaultBackdrop}
          />
        </Sequence>

        {/* Optional Kinetic GOL! Screen Impact Effects */}
        {config.goalEffects && config.goalEffects.length > 0 ? (
          <GoalImpactOverlay cues={config.goalEffects} />
        ) : null}

        {/* Global Composition Red Progress Bar */}
        <VideoProgressBar visible={config.showProgressBar ?? true} />

        {/* Global Burned-in CapCut Selected Text Subtitles */}
        <SelectedTextCaptions
          groups={config.captions ?? []}
          visible={config.showCaptions ?? true}
        />

        {/* Optional Safe-Area QA Guides */}
        {safeGuidesVisible ? <SafeAreaGuides mode="video" /> : null}
      </AbsoluteFill>
    </GSAPMotionProvider>
  );
};
