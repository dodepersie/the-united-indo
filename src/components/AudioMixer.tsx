import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveAsset } from "../lib/assets";
import type { AudioConfig, MasterSceneConfig, SilenceSpan } from "../lib/schema";

type DuckedBackgroundMusicProps = {
  readonly src: string;
  readonly hasNarration: boolean;
  readonly silences: readonly SilenceSpan[];
  readonly speakingVolume: number;
  readonly pauseVolume: number;
  readonly soloVolume: number;
};

const DuckedBackgroundMusic: React.FC<DuckedBackgroundMusicProps> = ({
  src,
  hasNarration,
  silences,
  speakingVolume,
  pauseVolume,
  soloVolume,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const inPause =
    hasNarration &&
    silences.some(
      (s) => currentMs >= s.startMs + 40 && currentMs <= s.endMs - 40,
    );

  const baseVol = hasNarration
    ? inPause
      ? pauseVolume
      : speakingVolume
    : soloVolume;

  const introFade = interpolate(frame, [0, Math.round(0.35 * fps)], [0.5, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outroFade = interpolate(
    frame,
    [
      Math.max(1, durationInFrames - Math.round(1.2 * fps)),
      Math.max(2, durationInFrames - 1),
    ],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return (
    <Audio
      src={resolveAsset(src)}
      volume={baseVol * introFade * outroFade}
      loop
    />
  );
};

type AudioMixerProps = {
  readonly audio: AudioConfig;
  readonly scenes: readonly MasterSceneConfig[];
  readonly silences: readonly SilenceSpan[];
};

/**
 * Multi-track synchronized audio mixer:
 * 1. Unaltered narration on frame 0 (when `audio.narrationSrc` is set).
 * 2. Auto-ducked documentary BGM (voice priority ~-22 dB under narration, gentle lift in pauses).
 * 3. Declarative SFX cues from `audio.sfx` PLUS automatic scene-start SFX (`scene.sfx`).
 */
export const AudioMixer: React.FC<AudioMixerProps> = ({
  audio,
  scenes,
  silences,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const msToFrame = (ms: number) =>
    Math.max(0, Math.min(durationInFrames - 1, Math.round((ms / 1000) * fps)));

  const sceneSfx = scenes
    .filter((s) => Boolean(s.sfx))
    .map((s) => ({
      id: `scene-sfx-${s.id}`,
      src: s.sfx as string,
      fromFrame: msToFrame(s.startMs),
      volume: s.sfxVolume ?? 0.18,
    }));

  const customSfx = (audio.sfx ?? []).map((cue) => ({
    id: cue.id,
    src: cue.src,
    fromFrame: msToFrame(cue.atMs),
    volume: cue.volume ?? 0.18,
  }));

  const allSfx = [...sceneSfx, ...customSfx];
  const hasNarration = Boolean(audio.narrationSrc);

  return (
    <>
      {audio.narrationSrc ? (
        <Audio src={resolveAsset(audio.narrationSrc)} volume={1} />
      ) : null}

      {audio.bgmSrc ? (
        <DuckedBackgroundMusic
          src={audio.bgmSrc}
          hasNarration={hasNarration}
          silences={silences}
          speakingVolume={audio.bgmSpeakingVolume ?? 0.075}
          pauseVolume={audio.bgmPauseVolume ?? 0.12}
          soloVolume={audio.bgmSoloVolume ?? 0.24}
        />
      ) : null}

      {allSfx.map((ev) => (
        <Audio
          key={ev.id}
          src={resolveAsset(ev.src)}
          from={ev.fromFrame}
          volume={ev.volume}
        />
      ))}
    </>
  );
};
