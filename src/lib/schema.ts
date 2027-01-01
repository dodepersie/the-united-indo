import type { AvailabilityCategory } from "./theme";

export type CameraMovementType =
  | "orbit"
  | "dolly-in"
  | "dolly-out"
  | "track-left"
  | "track-right"
  | "vertical-reveal"
  | "perspective-arc"
  | "push-through";

export type EntryTransitionType =
  | "none"
  | "perspective-swing"
  | "depth-wipe-left"
  | "depth-wipe-right"
  | "mask-reveal-up"
  | "push-in-blur"
  | "editorial-cut";

export type ParallaxMotion =
  | "dolly-in"
  | "dolly-out"
  | "pan-left"
  | "pan-right"
  | "arc-depth"
  | "static";

export type PhotoGrade =
  | "cinema"
  | "dark-tension"
  | "crimson-drama"
  | "triumph-warm"
  | "hopeful-green"
  | "ucl-night";

export type CaptionSpeakerId = "A" | "B";

export type CaptionWord = {
  readonly word: string;
  readonly startMs: number;
  readonly endMs: number;
};

export type CaptionGroup = {
  readonly id: number;
  readonly text: string;
  readonly startMs: number;
  readonly endMs: number;
  readonly speaker?: CaptionSpeakerId;
  readonly words: readonly CaptionWord[];
};

export type DialogueSpeakerStyle = {
  readonly label?: string;
  readonly accentColor?: string;
  readonly highlightColor?: string;
  readonly align?: "left" | "right";
};

export type CaptionDialogueConfig = {
  readonly enabled: boolean;
  readonly showSpeakerLabel?: boolean;
  readonly showPreviousLine?: boolean;
  readonly speakers?: Partial<Record<CaptionSpeakerId, DialogueSpeakerStyle>>;
};

export type SilenceSpan = {
  readonly startMs: number;
  readonly endMs: number;
  readonly durationMs: number;
};

export type SfxCue = {
  readonly id: string;
  readonly src: string; // e.g. "audio/sfx/impact-deep.wav"
  readonly atMs: number;
  readonly volume?: number;
};

export type GoalEffectCue = {
  readonly id: string;
  readonly atMs: number;
  readonly label?: string; // default "GOL!"
  readonly sublabel?: string; // e.g. "CRYSTAL PALACE 1 - 0"
  readonly accentColor?: string;
  readonly durationMs?: number; // default 1350ms
};

export type MatchupPillConfig = {
  readonly homeName: string;
  readonly homeCrest: string;
  readonly awayName: string;
  readonly awayCrest: string;
  readonly separator?: string; // default "VS"
};

export type IntroSupportItem = {
  readonly photo: string;
  readonly tag: string;
  readonly name: string;
  readonly note: string;
  readonly accentColor?: string;
  readonly objectPosition?: string;
};

export type IntroConfig = {
  readonly durationMs: number; // default 1500ms
  readonly backdropImage?: string;
  readonly heroPhoto: string;
  readonly heroObjectPosition?: string;
  /** Separate venue/stadium label rendered with FotMobStadiumIcon. */
  readonly heroStadium?: string;
  /** Separate match date label rendered with FotMobCalendarIcon. */
  readonly heroDate?: string;
  /** Legacy combined caption (e.g. "EMIRATES STADIUM • 20 DESEMBER 2026"); automatically split into stadium + date pills. */
  readonly heroCaption?: string;
  readonly heroCaptionColor?: string;
  /** @deprecated No longer rendered on Intro/Thumbnail (no top-left red badge). */
  readonly alertCounter?: {
    readonly value: string;
    readonly line1: string;
    readonly line2: string;
  };
  readonly competitionBadge?: {
    readonly logo: string;
    readonly label: string;
  };
  /** @deprecated No longer rendered on Intro/Thumbnail (keep Intro/Thumbnail focused on hero photo + scoreboard + headline). */
  readonly supportStrip?: readonly IntroSupportItem[];
  readonly matchupPill?: MatchupPillConfig;
  /** @deprecated No longer rendered as a red kicker strip on Intro/Thumbnail. */
  readonly kicker?: string;
  readonly headlineLine1: string;
  readonly headlineLine2: string;
  readonly subheadline?: string;
  readonly sourceCredit?: string;
};

export type OutroSubject = {
  readonly name: string;
  readonly tag: string;
  readonly photo: string;
  readonly objectPosition?: string;
  readonly accentColor?: string;
  readonly isCenter?: boolean;
};

export type OutroConfig = {
  readonly backdropImage?: string;
  readonly matchupPill?: MatchupPillConfig;
  readonly subjects: readonly OutroSubject[];
  readonly questionKicker: string;
  readonly questionTitle: string;
  readonly ctaText: string; // e.g. "TULIS DI KOLOM KOMENTAR!"
  readonly ctaDelaySec?: number;
  readonly followText: string; // e.g. "FOLLOW THE UNITED INDO"
  readonly followDelaySec?: number;
};

export type PlayerCardData = {
  readonly id: string;
  readonly name: string;
  readonly shortName?: string;
  readonly number?: string;
  readonly position: string;
  readonly category: AvailabilityCategory;
  readonly statusLabel: string;
  readonly detail?: string;
  readonly subTag?: string;
  readonly photo: string;
  readonly objectPosition?: string;
  readonly photoFit?: "cover" | "contain";
  readonly photoScale?: number;
  readonly goals?: number;
  readonly assists?: number;
  readonly yellowCard?: boolean;
  readonly injured?: boolean;
};

export type PlayerRatingData = {
  readonly name: string;
  readonly shirtNumber: string;
  readonly roleLabel: string;
  readonly rating: number | null;
  readonly potm?: boolean;
  readonly standout?: boolean;
  readonly photo: string;
  readonly secondaryPhoto?: string;
  readonly isMatchAction?: boolean;
  readonly objectPosition?: string;
  readonly minuteOn?: number;
  readonly note?: string;
  readonly yellowCard?: boolean;
  readonly yellowCardAtSec?: number;
  readonly goals?: number;
  readonly goalsAtSec?: number;
  readonly assists?: number;
  readonly assistsAtSec?: number;
  readonly highlightTag: string;
  readonly summaryNote: string;
  readonly miniStats?: ReadonlyArray<{
    readonly value: string;
    readonly label: string;
    readonly revealAtSec: number;
    readonly accent?: string;
  }>;
};

export type TacticalMarker = {
  readonly id: string;
  readonly label: string;
  readonly role: string;
  readonly x: number; // 0..100%
  readonly y: number; // 0..100%
  readonly status: "available" | "concern" | "out";
};

export type BaseSceneConfig = {
  readonly id: string;
  readonly name: string;
  readonly startMs: number;
  readonly endMs: number;
  readonly cuePhrase?: string; // optional phrase for scripts/align-audio.mjs
  readonly backdrop?: string;
  readonly backdropMotion?: ParallaxMotion;
  readonly backdropGrade?: PhotoGrade;
  readonly cameraMovement?: CameraMovementType;
  readonly cameraEntry?: EntryTransitionType;
  readonly sfx?: string; // optional auto-triggered SFX on scene start
  readonly sfxVolume?: number;
};

export type HeroStoryScene = BaseSceneConfig & {
  readonly type: "hero-story";
  readonly badge?: string;
  readonly badgeAccent?: string;
  readonly scoreboard?: {
    readonly homeName: string;
    readonly homeCrest: string;
    readonly awayName: string;
    readonly awayCrest: string;
    readonly centerLabel: string;
    readonly subtitle?: string;
    readonly subtitleLogo?: string;
  };
  readonly photo: string;
  readonly photoObjectPosition?: string;
  readonly secondaryPhoto?: string;
  readonly secondaryPhotoObjectPosition?: string;
  readonly secondaryWipeAtSec?: number;
  readonly headlineLines?: ReadonlyArray<{
    readonly text: string;
    readonly color?: string;
    readonly size?: number;
  }>;
  readonly alertBanner?: {
    readonly kicker?: string;
    readonly title: string;
    readonly accentColor?: string;
    readonly revealAtSec?: number;
  };
  readonly sourceCredit?: string;
};

export type BigStatScene = BaseSceneConfig & {
  readonly type: "big-stat";
  readonly badge: string;
  readonly badgeAccent?: string;
  readonly statValue: string;
  readonly statLabel: string;
  readonly statSubLabel?: string;
  readonly photo?: string;
  readonly photoObjectPosition?: string;
  readonly captionPill?: string;
  readonly sourceCredit?: string;
};

export type PlayerSpotlightScene = BaseSceneConfig & {
  readonly type: "player-spotlight";
  readonly direction?: "left" | "right" | "up";
  readonly badgeHeader?: string;
  readonly clubCrest?: string;
  readonly extraCrest?: string;
  readonly extraCrestLabel?: string;
  readonly hideNumberBadge?: boolean;
  readonly sourceCredit?: string;
  readonly player: PlayerCardData;
};

export type PlayerGridScene = BaseSceneConfig & {
  readonly type: "player-grid";
  readonly headerBadge: string;
  readonly titleLine1: string;
  readonly titleLine2: string;
  readonly accentColor: string;
  readonly layout: "three-col" | "two-by-two" | "two-col" | "five-grid" | "six-grid";
  readonly footerNote?: string;
  readonly items: ReadonlyArray<{
    readonly player: PlayerCardData;
    readonly revealAtSec: number;
  }>;
};

export type PlayerRatingScene = BaseSceneConfig & {
  readonly type: "player-rating";
  readonly sectionTitle: string;
  readonly indexInSection: number;
  readonly totalInSection: number;
  readonly heroMode?: boolean;
  readonly transitionDirection?: "left" | "right" | "up";
  readonly clubCrest?: string;
  readonly scoreBadge?: {
    readonly homeCrest: string;
    readonly awayCrest: string;
    readonly homeScore: number;
    readonly awayScore: number;
    readonly highlightSide?: "home" | "away";
  };
  readonly player: PlayerRatingData;
};

export type NewsQuoteScene = BaseSceneConfig & {
  readonly type: "news-quote";
  readonly badge?: string;
  readonly sourceLabel?: string;
  readonly dateLabel?: string;
  readonly kicker: string;
  readonly headline: string;
  readonly summary: string;
  readonly subjectPhoto?: string;
  readonly subjectObjectPosition?: string;
  readonly sourceCredit?: string;
};

export type StatContributorConfig = {
  readonly fullName: string;
  readonly photo: string;
  readonly objectPosition?: string;
  readonly goals?: number;
  readonly assists?: number;
  readonly teamSide?: "home" | "away";
  readonly revealAtSec?: number;
};

export type ContributorTeamsConfig = {
  readonly homeName: string;
  readonly homeCrest: string;
  readonly awayName: string;
  readonly awayCrest: string;
};

export type PlayerStatsScene = BaseSceneConfig & {
  readonly type: "player-stats";
  readonly matchLabel?: string;
  readonly playerTitle: string;
  readonly roleBadge?: string;
  readonly sourceCredit?: string;
  readonly contributorTeams?: ContributorTeamsConfig;
  readonly contributors?: readonly StatContributorConfig[];
  readonly stats: ReadonlyArray<{
    readonly value: number;
    readonly decimals?: number;
    readonly suffix?: string;
    readonly label: string;
    readonly sublabel?: string;
    readonly playerName?: string;
    readonly playerPhoto?: string;
    readonly playerObjectPosition?: string;
    readonly playerPhotoScale?: number;
    readonly revealAtSec: number;
    readonly accent: string;
    readonly highlight?: boolean;
  }>;
};

export type MatchStatsComparisonRow = {
  readonly label: string;
  readonly homeValue: number;
  readonly awayValue: number;
  readonly decimals?: number;
  readonly suffix?: string;
  readonly revealAtSec: number;
  readonly highlightSide?: "home" | "away" | "none";
};

export type MatchStatsComparisonScene = BaseSceneConfig & {
  readonly type: "match-stats-comparison";
  readonly competitionLogo?: string;
  readonly headerTitle: string;
  readonly sourceBadge?: string;
  readonly sourceCredit?: string;
  readonly homeName: string;
  readonly homeCrest: string;
  readonly homeColor?: string;
  readonly homeScore: number;
  readonly awayName: string;
  readonly awayCrest: string;
  readonly awayColor?: string;
  readonly awayScore: number;
  readonly rows: readonly MatchStatsComparisonRow[];
  readonly footerNote?: string;
};

export type TacticalPitchScene = BaseSceneConfig & {
  readonly type: "tactical-pitch";
  readonly headerBadge: string;
  readonly titleLine1: string;
  readonly titleLine2: string;
  readonly subtitleNote?: string;
  readonly markers: readonly TacticalMarker[];
};

export type SecondaryFixtureConfig = {
  readonly homeName: string;
  readonly homeCrest: string;
  readonly awayName: string;
  readonly awayCrest: string;
  readonly dateIndonesia: string;
  readonly kickoffWib: string;
  readonly venue?: string;
};

export type MatchFixtureScene = BaseSceneConfig & {
  readonly type: "match-fixture";
  readonly headerBadge?: string;
  readonly competition: string;
  readonly competitionLogo: string;
  readonly matchday: string;
  readonly homeName: string;
  readonly homeCrest: string;
  readonly awayName: string;
  readonly awayCrest: string;
  readonly dateIndonesia: string;
  readonly kickoffWib: string;
  readonly venue: string;
  readonly secondaryFixture?: SecondaryFixtureConfig;
  readonly bottomLabel?: string;
  readonly bottomPhoto?: string;
  readonly bottomQuestion?: string;
};

export type ScoreboardStoryScene = BaseSceneConfig & {
  readonly type: "scoreboard-story";
  readonly badge?: string;
  readonly badgeLogo?: string;
  readonly statusLabel: string;
  readonly dateLabel?: string;
  readonly venueLabel?: string;
  readonly home: {
    readonly code: string;
    readonly name: string;
    readonly primaryColor: string;
    readonly secondaryColor: string;
    readonly crest?: string;
  };
  readonly away: {
    readonly code: string;
    readonly name: string;
    readonly primaryColor: string;
    readonly secondaryColor: string;
    readonly crest?: string;
  };
  readonly homeScore: number;
  readonly awayScore: number;
  readonly highlightSide?: "home" | "away" | "none";
  readonly pulseAtSec?: number;
  readonly headlineLines?: ReadonlyArray<{
    readonly text: string;
    readonly color?: string;
    readonly size?: number;
  }>;
};

export type LeagueTableRow = {
  readonly position: number;
  readonly team: string;
  readonly crest: string;
  readonly played: number;
  readonly gd: string;
  readonly points: number;
  readonly highlight?: boolean;
  readonly highlightColor?: string;
  readonly highlightAtSec?: number;
  /** @deprecated No longer rendered beneath team names in LeagueTableCard. */
  readonly statusTag?: string;
};

export type LeagueTableScene = BaseSceneConfig & {
  readonly type: "league-table";
  readonly competitionLogo?: string;
  readonly headerTitle: string;
  readonly headerSubtitle?: string;
  readonly badgeLabel?: string;
  readonly relegationCutoffPos?: number;
  readonly rows: readonly LeagueTableRow[];
  readonly footerNote?: string;
};

export type MasterSceneConfig =
  | HeroStoryScene
  | BigStatScene
  | PlayerSpotlightScene
  | PlayerGridScene
  | PlayerRatingScene
  | NewsQuoteScene
  | PlayerStatsScene
  | TacticalPitchScene
  | MatchFixtureScene
  | ScoreboardStoryScene
  | LeagueTableScene
  | MatchStatsComparisonScene;

export type AudioConfig = {
  readonly narrationSrc?: string; // e.g. "audio/narration.mp3" (optional for silent visual preview)
  readonly bgmSrc?: string; // e.g. "audio/bgm/documentary-score.wav"
  readonly bgmSpeakingVolume?: number; // default 0.075 (~-22 dB under narration)
  readonly bgmPauseVolume?: number; // default 0.12 (lifted during pauses)
  readonly bgmSoloVolume?: number; // default 0.24 (when no narration is present)
  readonly sfx?: readonly SfxCue[];
};

export type EpisodeTopicType =
  | "match-preview"
  | "post-match-review"
  | "player-ratings"
  | "tactical-analysis"
  | "transfer-news"
  | "injury-update"
  | "manager-interview"
  | "breaking-news"
  | "historical-fact"
  | "news-story"
  | "poster";

export type EpisodeStatus =
  | "draft"
  | "ready"
  | "rendered"
  | "archived"
  | "migrated-legacy";

export type PosterConfig = Partial<IntroConfig> & {
  readonly sourceCredit?: string;
  readonly blurBackdropImage?: string;
};

export type MasterVideoConfig = {
  readonly schemaVersion?: string;
  readonly episodeId?: string;
  readonly topicType?: EpisodeTopicType;
  readonly status?: EpisodeStatus;
  readonly createdAt?: string;
  readonly updatedAt?: string;
  readonly notes?: string;
  readonly projectTitle: string;
  readonly fps: number; // 120 (native studio flagship) or 60 (fast preview)
  readonly durationMs: number;
  readonly showProgressBar?: boolean;
  readonly showCaptions?: boolean;
  readonly showBrandOverlay?: boolean;
  readonly showThumbnailFrame0?: boolean;
  readonly showSafeGuides?: boolean;
  readonly defaultBackdrop?: string;
  readonly audio: AudioConfig;
  readonly intro: IntroConfig;
  readonly poster?: PosterConfig;
  readonly scenes: readonly MasterSceneConfig[];
  readonly outroStartMs: number;
  readonly outro: OutroConfig;
  readonly goalEffects?: readonly GoalEffectCue[];
  readonly captionDialogue?: CaptionDialogueConfig;
  readonly captions?: readonly CaptionGroup[];
  readonly silences?: readonly SilenceSpan[];
};

export type EpisodeConfig = MasterVideoConfig & {
  readonly schemaVersion: string;
  readonly episodeId: string;
  readonly topicType: EpisodeTopicType;
  readonly status: EpisodeStatus;
};
