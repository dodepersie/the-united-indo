import React from "react";
import { useGsapTimeline } from "@remotion/gsap";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedScoreboard } from "../components/AnimatedScoreboard";
import { CinematicCamera } from "../components/CinematicCamera";
import {
  ensureGsapRegistered,
  GSAP_EASES,
} from "../components/GSAPMotionProvider";
import {
  EditorialBadge,
  KineticTypography,
} from "../components/KineticTypography";
import { LeagueTableCard } from "../components/LeagueTableCard";
import { MatchFixtureCard } from "../components/MatchFixtureCard";
import { MatchStatsComparisonCard } from "../components/MatchStatsComparisonCard";
import { NewsHeadline } from "../components/NewsHeadline";
import { Parallax3DPhoto } from "../components/Parallax3DPhoto";
import { PlayerRatingCard } from "../components/PlayerRatingCard";
import { PlayerReveal } from "../components/PlayerReveal";
import { PlayerStatsCard } from "../components/PlayerStatsCard";
import { SquadAvailabilityGrid } from "../components/SquadAvailabilityGrid";
import { TacticalPitch3D } from "../components/TacticalPitch3D";
import { TeamCrestRow } from "../components/TeamCrestRow";
import { resolveAsset } from "../lib/assets";
import { formatCountUpText, getCountUpProgress } from "../lib/countUp";
import { FONTS } from "../lib/fonts";
import type {
  BigStatScene,
  HeroStoryScene,
  MasterSceneConfig,
  MatchFixtureScene,
  NewsQuoteScene,
  PlayerStatsScene,
  ScoreboardStoryScene,
  TacticalPitchScene,
} from "../lib/schema";
import { COLORS, DEPTH_LAYERS, SAFE_AREA } from "../lib/theme";

ensureGsapRegistered();

const HeroStoryView: React.FC<{ readonly scene: HeroStoryScene }> = ({
  scene,
}) => {
  const { durationInFrames, fps } = useVideoConfig();
  const durSec = durationInFrames / fps;
  const wipeAt = scene.secondaryWipeAtSec ?? Math.max(1.2, durSec * 0.45);
  const alertAt = scene.alertBanner?.revealAtSec ?? 0.28;

  const scope = useGsapTimeline<HTMLDivElement>(
    ({ timeline, selector }) => {
      const score = selector("[data-hs-score]");
      if (score.length > 0) {
        timeline.fromTo(
          score,
          { opacity: 0, y: -30, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
            ease: GSAP_EASES.editorialSnap,
          },
          0.04,
        );
      }

      timeline.fromTo(
        selector("[data-hs-card]"),
        { opacity: 0, y: 30, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.46,
          ease: GSAP_EASES.editorialSnap,
        },
        0.08,
      );

      timeline.fromTo(
        selector("[data-hs-photo]"),
        { scale: 1.03 },
        { scale: 1.11, duration: durSec, ease: GSAP_EASES.cinematicDolly },
        0,
      );

      const overlay = selector("[data-hs-secondary]");
      if (overlay.length > 0) {
        timeline.fromTo(
          overlay,
          { clipPath: "inset(0% 0% 0% 100%)", opacity: 0.4 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 0.54,
            ease: GSAP_EASES.expoOut,
          },
          wipeAt,
        );
      }

      const alert = selector("[data-hs-alert]");
      if (alert.length > 0) {
        timeline.fromTo(
          alert,
          { opacity: 0, y: 22, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.38,
            ease: GSAP_EASES.editorialSnap,
          },
          alertAt,
        );
      }
    },
    { dependencies: [durSec, wipeAt, alertAt] },
  );

  const photoHeight = scene.scoreboard
    ? scene.alertBanner
      ? 570
      : 680
    : scene.headlineLines
      ? 540
      : 670;

  return (
    <AbsoluteFill
      ref={scope}
      style={{ perspective: `${DEPTH_LAYERS.perspectivePx}px` }}
    >
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.cardStartY,
          left: SAFE_AREA.columnLeftPx,
          width: SAFE_AREA.columnWidthPx,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        {scene.badge ? (
          <div style={{ alignSelf: "flex-start" }}>
            <EditorialBadge
              label={scene.badge}
              accent={scene.badgeAccent ?? COLORS.primary}
            />
          </div>
        ) : null}

        {scene.scoreboard ? (
          <div
            data-hs-score
            style={{ width: 900, willChange: "transform, opacity" }}
          >
            <TeamCrestRow
              homeName={scene.scoreboard.homeName}
              homeCrest={scene.scoreboard.homeCrest}
              awayName={scene.scoreboard.awayName}
              awayCrest={scene.scoreboard.awayCrest}
              centerLabel={scene.scoreboard.centerLabel}
              subtitle={scene.scoreboard.subtitle}
              subtitleLogo={scene.scoreboard.subtitleLogo}
              compact
            />
          </div>
        ) : null}

        <div
          data-hs-card
          style={{
            width: 900,
            height: photoHeight,
            borderRadius: 26,
            overflow: "hidden",
            position: "relative",
            isolation: "isolate",
            border: "3px solid rgba(255, 255, 255, 0.24)",
            boxShadow: "0 28px 76px rgba(0, 0, 0, 0.86)",
            opacity: 0,
            backfaceVisibility: "hidden",
            willChange: "transform, opacity",
          }}
        >
          <Img
            data-hs-photo
            src={resolveAsset(scene.photo)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: scene.photoObjectPosition ?? "50% 24%",
              willChange: "transform",
            }}
          />

          {scene.secondaryPhoto ? (
            <div
              data-hs-secondary
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: COLORS.background,
                willChange: "clip-path, opacity",
              }}
            >
              <Img
                src={resolveAsset(scene.secondaryPhoto)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition:
                    scene.secondaryPhotoObjectPosition ?? "50% 22%",
                }}
              />
            </div>
          ) : null}

          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(8,9,12,0.16) 0%, transparent 40%, rgba(8,9,12,0.88) 100%)",
            }}
          />
        </div>

        {scene.headlineLines && scene.headlineLines.length > 0 ? (
          <KineticTypography lines={scene.headlineLines} delaySec={0.14} />
        ) : null}

        {scene.alertBanner ? (
          <div
            data-hs-alert
            style={{
              width: 900,
              padding: "16px 26px",
              borderRadius: 18,
              backgroundColor: "rgba(10, 12, 18, 0.94)",
              border: `2.5px solid ${scene.alertBanner.accentColor ?? COLORS.primary}`,
              borderLeft: `8px solid ${scene.alertBanner.accentColor ?? COLORS.primary}`,
              boxShadow: "0 18px 46px rgba(0, 0, 0, 0.80)",
              textAlign: "left",
              opacity: 0,
              backfaceVisibility: "hidden",
              willChange: "transform, opacity",
            }}
          >
            <div
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: COLORS.highlight,
                textTransform: "uppercase",
              }}
            >
              {scene.alertBanner.kicker}
            </div>
            <div
              style={{
                fontFamily: FONTS.headline,
                fontSize: 48,
                lineHeight: 1.04,
                color: "#FFFFFF",
                letterSpacing: "0.02em",
                textTransform: "uppercase",
              }}
            >
              {scene.alertBanner.title}
            </div>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const BigStatView: React.FC<{ readonly scene: BigStatScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const statCountT = getCountUpProgress(frame, fps, 0.12, 0.85);
  const animatedStatValue = formatCountUpText(scene.statValue, statCountT);

  const scope = useGsapTimeline<HTMLDivElement>(({ timeline, selector }) => {
    timeline.fromTo(
      selector("[data-bs-num]"),
      { opacity: 0, scale: 0.65, y: 40 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.48,
        ease: GSAP_EASES.slamImpact,
      },
      0.1,
    );
    timeline.fromTo(
      selector("[data-bs-card]"),
      { opacity: 0, y: 36 },
      {
        opacity: 1,
        y: 0,
        duration: 0.44,
        ease: GSAP_EASES.editorialSnap,
      },
      0.2,
    );
  });

  const accent = scene.badgeAccent ?? COLORS.primary;

  return (
    <AbsoluteFill ref={scope}>
      <div
        style={{
          position: "absolute",
          top: SAFE_AREA.cardStartY,
          left: SAFE_AREA.columnLeftPx,
          width: SAFE_AREA.columnWidthPx,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
        }}
      >
        <EditorialBadge label={scene.badge} accent={accent} />

        <div
          data-bs-num
          style={{
            width: 900,
            padding: "30px 32px",
            borderRadius: 26,
            background:
              "linear-gradient(145deg, rgba(218,41,28,0.22) 0%, rgba(10,12,18,0.95) 60%)",
            border: `3px solid ${accent}`,
            boxShadow: `0 28px 72px rgba(0,0,0,0.85), 0 0 42px ${accent}38`,
            textAlign: "center",
            willChange: "transform, opacity",
          }}
        >
          <div
            style={{
              fontFamily: FONTS.statistics,
              fontSize: 184,
              fontWeight: 800,
              lineHeight: 0.88,
              fontVariantNumeric: "tabular-nums",
              color: COLORS.highlight,
              textShadow:
                "0 12px 36px rgba(0,0,0,0.95), 0 0 34px rgba(255, 212, 59, 0.35)",
            }}
          >
            {animatedStatValue}
          </div>
          <div
            style={{
              fontFamily: FONTS.headline,
              fontSize: 66,
              lineHeight: 1.0,
              color: "#FFFFFF",
              letterSpacing: "0.025em",
              textTransform: "uppercase",
              marginTop: 8,
            }}
          >
            {scene.statLabel}
          </div>
          {scene.statSubLabel ? (
            <div
              style={{
                fontFamily: FONTS.statistics,
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: COLORS.textMuted,
                textTransform: "uppercase",
                marginTop: 8,
              }}
            >
              {scene.statSubLabel}
            </div>
          ) : null}
        </div>

        {scene.photo ? (
          <div
            data-bs-card
            style={{
              width: 900,
              height: 410,
              borderRadius: 24,
              overflow: "hidden",
              position: "relative",
              border: "2.5px solid rgba(255,255,255,0.22)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.84)",
              willChange: "transform, opacity",
            }}
          >
            <Img
              src={resolveAsset(scene.photo)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: scene.photoObjectPosition ?? "50% 20%",
              }}
            />
            <AbsoluteFill
              style={{
                background:
                  "linear-gradient(180deg, transparent 40%, rgba(8,9,12,0.88) 100%)",
              }}
            />
            {scene.captionPill ? (
              <div
                style={{
                  position: "absolute",
                  bottom: 18,
                  left: 22,
                  padding: "7px 18px",
                  borderRadius: 999,
                  backgroundColor: "rgba(8,9,12,0.86)",
                  border: `1px solid ${COLORS.highlight}88`,
                  fontFamily: FONTS.statistics,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: "0.12em",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                }}
              >
                {scene.captionPill}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const NewsQuoteView: React.FC<{ readonly scene: NewsQuoteScene }> = ({
  scene,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_AREA.cardStartY,
        left: SAFE_AREA.columnLeftPx,
        width: SAFE_AREA.columnWidthPx,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
      }}
    >
      {scene.badge ? (
        <div style={{ alignSelf: "flex-start" }}>
          <EditorialBadge label={scene.badge} />
        </div>
      ) : null}

      {scene.subjectPhoto ? (
        <div
          style={{
            width: 900,
            height: 410,
            borderRadius: 24,
            overflow: "hidden",
            border: "2.5px solid rgba(255,255,255,0.22)",
            boxShadow: "0 24px 64px rgba(0,0,0,0.84)",
          }}
        >
          <Img
            src={resolveAsset(scene.subjectPhoto)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: scene.subjectObjectPosition ?? "50% 18%",
            }}
          />
        </div>
      ) : null}

      <NewsHeadline
        sourceLabel={scene.sourceLabel}
        dateLabel={scene.dateLabel}
        kicker={scene.kicker}
        headline={scene.headline}
        summary={scene.summary}
        delaySec={0.08}
      />
    </div>
  );
};

const PlayerStatsView: React.FC<{ readonly scene: PlayerStatsScene }> = ({
  scene,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_AREA.cardStartY,
        left: SAFE_AREA.columnLeftPx,
        width: SAFE_AREA.columnWidthPx,
      }}
    >
      <PlayerStatsCard
        matchLabel={scene.matchLabel}
        playerTitle={scene.playerTitle}
        roleBadge={scene.roleBadge}
        sourceCredit={scene.sourceCredit}
        contributorTeams={scene.contributorTeams}
        contributors={scene.contributors}
        stats={scene.stats}
      />
    </div>
  );
};

const TacticalPitchView: React.FC<{ readonly scene: TacticalPitchScene }> = ({
  scene,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_AREA.cardStartY,
        left: SAFE_AREA.columnLeftPx,
        width: SAFE_AREA.columnWidthPx,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
      }}
    >
      <EditorialBadge label={scene.headerBadge} accent={COLORS.primary} />
      <KineticTypography
        lines={[
          { text: scene.titleLine1, size: 70, color: "#FFFFFF" },
          { text: scene.titleLine2, size: 64, color: COLORS.highlight },
        ]}
        delaySec={0.05}
      />
      <TacticalPitch3D markers={scene.markers} />
      {scene.subtitleNote ? (
        <div
          style={{
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: "rgba(10, 12, 18, 0.90)",
            border: "1px solid rgba(255,255,255,0.22)",
            fontFamily: FONTS.statistics,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.12em",
            color: COLORS.textMuted,
            textTransform: "uppercase",
          }}
        >
          {scene.subtitleNote}
        </div>
      ) : null}
    </div>
  );
};

const MatchFixtureView: React.FC<{ readonly scene: MatchFixtureScene }> = ({
  scene,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_AREA.cardStartY,
        left: SAFE_AREA.columnLeftPx,
        width: SAFE_AREA.columnWidthPx,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 22,
      }}
    >
      {scene.headerBadge ? (
        <EditorialBadge label={scene.headerBadge} accent={COLORS.uclBlue} />
      ) : null}

      <MatchFixtureCard
        competition={scene.competition}
        competitionLogo={scene.competitionLogo}
        matchday={scene.matchday}
        homeName={scene.homeName}
        homeCrest={scene.homeCrest}
        awayName={scene.awayName}
        awayCrest={scene.awayCrest}
        dateIndonesia={scene.dateIndonesia}
        kickoffWib={scene.kickoffWib}
        venue={scene.venue}
      />

      {scene.bottomQuestion ? (
        <div
          style={{
            width: 900,
            padding: "20px 28px",
            borderRadius: 20,
            backgroundColor: "rgba(10, 12, 18, 0.92)",
            border: `2px solid ${COLORS.highlight}`,
            textAlign: "center",
            boxShadow: "0 18px 46px rgba(0, 0, 0, 0.78)",
          }}
        >
          <div
            style={{
              fontFamily: FONTS.headline,
              fontSize: 48,
              color: COLORS.highlight,
              letterSpacing: "0.025em",
              lineHeight: 1.05,
              textTransform: "uppercase",
            }}
          >
            {scene.bottomQuestion}
          </div>
        </div>
      ) : null}
    </div>
  );
};

const ScoreboardStoryView: React.FC<{
  readonly scene: ScoreboardStoryScene;
}> = ({ scene }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE_AREA.cardStartY + 40,
        left: SAFE_AREA.columnLeftPx,
        width: SAFE_AREA.columnWidthPx,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
      }}
    >
      {scene.badge ? (
        <EditorialBadge label={scene.badge} logo={scene.badgeLogo} />
      ) : null}

      <AnimatedScoreboard
        home={scene.home}
        away={scene.away}
        homeScore={scene.homeScore}
        awayScore={scene.awayScore}
        statusLabel={scene.statusLabel}
        dateLabel={scene.dateLabel}
        venueLabel={scene.venueLabel}
        highlightSide={scene.highlightSide}
        pulseAtSec={scene.pulseAtSec}
      />

      {scene.headlineLines && scene.headlineLines.length > 0 ? (
        <KineticTypography lines={scene.headlineLines} delaySec={0.2} />
      ) : null}
    </div>
  );
};

type SceneRendererProps = {
  readonly scene: MasterSceneConfig;
  readonly defaultBackdrop: string;
};

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  defaultBackdrop,
}) => {
  const backdropSrc = scene.backdrop ?? defaultBackdrop;
  const backdropMotion = scene.backdropMotion ?? "dolly-in";
  const backdropGrade = scene.backdropGrade ?? "crimson-drama";
  const cameraMovement = scene.cameraMovement ?? "perspective-arc";
  const cameraEntry = scene.cameraEntry ?? "perspective-swing";

  const renderContent = () => {
    switch (scene.type) {
      case "hero-story":
        return <HeroStoryView scene={scene} />;
      case "big-stat":
        return <BigStatView scene={scene} />;
      case "player-spotlight":
        return (
          <PlayerReveal
            player={scene.player}
            direction={scene.direction}
            badgeHeader={scene.badgeHeader}
            extraCrest={scene.extraCrest}
            extraCrestLabel={scene.extraCrestLabel}
          />
        );
      case "player-grid":
        return (
          <SquadAvailabilityGrid
            headerBadge={scene.headerBadge}
            titleLine1={scene.titleLine1}
            titleLine2={scene.titleLine2}
            accentColor={scene.accentColor}
            items={scene.items}
            layout={scene.layout}
            footerNote={scene.footerNote}
          />
        );
      case "player-rating":
        return (
          <PlayerRatingCard
            player={scene.player}
            sectionTitle={scene.sectionTitle}
            indexInSection={scene.indexInSection}
            totalInSection={scene.totalInSection}
            heroMode={scene.heroMode}
            transitionDirection={scene.transitionDirection}
            clubCrest={scene.clubCrest}
            scoreBadge={scene.scoreBadge}
          />
        );
      case "news-quote":
        return <NewsQuoteView scene={scene} />;
      case "player-stats":
        return <PlayerStatsView scene={scene} />;
      case "tactical-pitch":
        return <TacticalPitchView scene={scene} />;
      case "match-fixture":
        return <MatchFixtureView scene={scene} />;
      case "scoreboard-story":
        return <ScoreboardStoryView scene={scene} />;
      case "league-table":
        return (
          <div
            style={{
              position: "absolute",
              top: SAFE_AREA.cardStartY + 18,
              left: SAFE_AREA.columnLeftPx,
              width: SAFE_AREA.columnWidthPx,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <LeagueTableCard
              competitionLogo={scene.competitionLogo}
              headerTitle={scene.headerTitle}
              headerSubtitle={scene.headerSubtitle}
              badgeLabel={scene.badgeLabel}
              relegationCutoffPos={scene.relegationCutoffPos}
              rows={scene.rows}
              footerNote={scene.footerNote}
            />
          </div>
        );
      case "match-stats-comparison":
        return (
          <div
            style={{
              position: "absolute",
              top: SAFE_AREA.cardStartY + 26,
              left: SAFE_AREA.columnLeftPx,
              width: SAFE_AREA.columnWidthPx,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <MatchStatsComparisonCard
              competitionLogo={scene.competitionLogo}
              headerTitle={scene.headerTitle}
              sourceBadge={scene.sourceBadge}
              homeName={scene.homeName}
              homeCrest={scene.homeCrest}
              homeColor={scene.homeColor}
              homeScore={scene.homeScore}
              awayName={scene.awayName}
              awayCrest={scene.awayCrest}
              awayColor={scene.awayColor}
              awayScore={scene.awayScore}
              rows={scene.rows}
              footerNote={scene.footerNote}
            />
          </div>
        );
    }
  };

  return (
    <CinematicCamera
      movement={cameraMovement}
      entry={cameraEntry}
      entryDurationSec={0.44}
    >
      <Parallax3DPhoto
        src={backdropSrc}
        motion={backdropMotion}
        grade={backdropGrade}
        vignetteStrength={0.8}
        redRimGlow
      />
      {renderContent()}
    </CinematicCamera>
  );
};
