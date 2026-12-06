// ═══════════════════════════════════════════
// FURQAN — Dhikr Garden: data model
//
// A garden is a visual way to keep count of dhikr the user already does
// in the Zikr hub ("আত্মরক্ষার আমল"). Each planted dhikr grows through
// stages as its count approaches its target — nothing here is a reward,
// a rank, or a hasanat claim, and no dhikr is ever locked behind
// anything. A plant never dies and a missed day is never punished.
//
// Content rules (audit decisions, do not relax):
//  - Arabic is shown only from a verified source: the canonical Tanzil
//    dataset via `quranRefs` + loadSurah, or the hand-typed Sayyidul
//    Istighfar Arabic in `app/lib/zikr-data.ts` (REFERENCE_RECITATIONS).
//    Everywhere else the Arabic slot reads ARABIC_PENDING.
//  - There is no Bangla meaning anywhere in the repo, so the meaning
//    slot always reads MEANING_PENDING — never an invented meaning.
//  - A "Sunnah count" is shown only where `zikr-data.ts` gives a
//    `targetCount`. A personal target is a personal target, labelled
//    as such.
//  - Custom (user-written) dhikr is always marked "নিজের যিকির —
//    যাচাইকৃত নয়" and lives only in garden storage; it never touches
//    the tracker's CustomZikr data.
//  - Storage is local-first, this device only. Firebase/Firestore/Auth
//    are effectively unused in this repo (no auth, no rules) — there is
//    no cloud sync.
// ═══════════════════════════════════════════

import type { QuranRef } from './zikr-types.ts';

/** Growth stage, 0 (seed) → 5 (mature). Derived from progress only —
 *  see `growthStage` in zikr-garden-engine.ts for the thresholds. */
export type GrowthStage = 0 | 1 | 2 | 3 | 4 | 5;

export const GROWTH_STAGE_NAMES_BN: Record<GrowthStage, string> = {
  0: 'বীজ',
  1: 'অঙ্কুর',
  2: 'চারা',
  3: 'গাছ',
  4: 'ফুল',
  5: 'পূর্ণ গাছ',
};

/** Shown wherever a Bangla meaning would go — the repo has no verified
 *  meanings, so none is ever invented. */
export const MEANING_PENDING = 'বাংলা অর্থ যাচাইয়ের অপেক্ষায়';

/** Shown wherever Arabic text would go for a dhikr whose Arabic is not
 *  in the verified sources above. */
export const ARABIC_PENDING = 'আরবি পাঠ যাচাইয়ের অপেক্ষায়';

/** Shown wherever a hadith/virtue claim would go — the garden makes no
 *  reward claim of its own. */
export const GARDEN_DISCLAIMER = 'শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ';

export type GardenQuality = 'high' | 'low';

export type PlantAppearanceShape = 'round' | 'tall' | 'bushy' | 'flower';

/** One planted dhikr. `zikrId` is either a `RecitationItem` id from
 *  `zikr-data.ts` (e.g. 'bs-5a') or `custom:<uuid>` for a user-written
 *  dhikr. `sectionId` locates a verified item in ZIKR_COLLECTION. */
export interface GardenPlant {
  id: string;
  /** RecitationItem id, or `custom:<id>` for a user-written dhikr. */
  zikrId: string;
  /** Section of ZIKR_COLLECTION the item comes from; undefined for custom. */
  sectionId?: string;
  /** Display name — copied from the repo item, or user-typed for custom. */
  displayName: string;
  /** Bengali phonetic, only where the repo (or the user) supplies it. */
  phonetic?: string;
  /** Hand-typed Arabic, only for Sayyidul Istighfar (verbatim from
   *  REFERENCE_RECITATIONS). Never set for any other dhikr. */
  arabic?: string;
  /** Quran refs — loaded live from the canonical dataset, never typed. */
  quranRefs?: QuranRef[];
  /** Cautionary note copied verbatim from the repo item, if it has one. */
  quranCaveatBn?: string;
  /** Source reference copied from the repo item (e.g. 'রাতে ঘুমানোর
   *  পূর্বের আমল #৫'); undefined for custom dhikr. */
  sourceRef?: string;
  /** True for a user-written dhikr — always shown as unverified. */
  isCustom: boolean;
  /** Repetition target. For a verified dhikr this is the repo's
   *  `targetCount` ("Sunnah count"); for a custom dhikr, or when the
   *  user changes it, it is a personal target. */
  target: number;
  /** True only when `target` is the repo's `targetCount`, unchanged. */
  targetIsSunnahCount: boolean;
  /** Which plot in the garden this plant occupies (0-based). */
  plotIndex: number;
  /** Visual identity chosen at planting; decorative only. */
  appearance: {
    shape: PlantAppearanceShape;
    /** Accent colour (hex), decorative only. */
    accent: string;
  };
  /** Lifetime counted recitations across all finished sessions. */
  totalCount: number;
  /** Session ids already applied to `totalCount` — the double-count
   *  guard. A session (or journey step) is applied at most once. */
  appliedSessionIds: string[];
  createdAt: string; // ISO timestamp
  lastCountedAt?: string; // ISO timestamp
}

/** One counting sitting, for a single plant or one journey step.
 *  `count` may exceed `target` — the excess is kept and shown as
 *  `+N অতিরিক্ত`, never discarded. */
export interface GardenSession {
  id: string;
  plantId: string;
  /** Journey run this session belongs to, if it is a journey step. */
  journeyRunId?: string;
  /** Journey step id, if this session is a journey step. */
  journeyStepId?: string;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  /** Snapshot of the plant's target when the session started — a later
   *  target change never rewrites history. */
  targetSnapshot: number;
  count: number;
  status: 'active' | 'paused' | 'finished' | 'interrupted';
  startedAt: string; // ISO timestamp
  endedAt?: string; // ISO timestamp
}

export type JourneyId = 'morning' | 'evening' | 'before-sleep' | 'personal';

/** One step of a journey: a single dhikr with its repo target. Steps
 *  come from the repo's sections (morning-evening, before-sleep) or, for
 *  the Personal journey, from the user's own planted dhikr. */
export interface JourneyStep {
  id: string;
  /** Plant id this step counts toward (created on the fly for
   *  section-based journeys if the user has not planted it yet). */
  plantId: string;
  /** RecitationItem id, or `custom:<id>`. */
  zikrId: string;
  sectionId?: string;
  titleBn: string;
  target: number;
  targetIsSunnahCount: boolean;
}

export interface JourneyDefinition {
  id: JourneyId;
  titleBn: string;
  subtitleBn: string;
  /** Fixed steps for section-based journeys; empty for 'personal',
   *  whose steps are built from the user's plants at runtime. */
  steps: JourneyStep[];
}

export type JourneyRunStatus = 'active' | 'paused' | 'finished' | 'interrupted';

/** One walk through a journey. Step counts live here (per step id) so
 *  a run can be resumed; a step is finished by a GardenSession, and
 *  that session — not the run — is what applies to the plant, exactly
 *  once. */
export interface JourneyRun {
  id: string;
  journeyId: JourneyId;
  status: JourneyRunStatus;
  /** Step id → count so far in this run. */
  stepCounts: Record<string, number>;
  /** Step ids completed in this run (count reached target). */
  completedStepIds: string[];
  /** Session ids created for this run's steps. */
  sessionIds: string[];
  startedAt: string; // ISO timestamp
  endedAt?: string; // ISO timestamp
}

/** A decorative unlock. Unlocks never gate any dhikr — they only change
 *  how the garden looks. */
export interface GardenUnlock {
  id: string;
  titleBn: string;
  descriptionBn: string;
}

export const GARDEN_VERSION = 1 as const;

export interface GardenData {
  version: typeof GARDEN_VERSION;
  plants: GardenPlant[];
  sessions: GardenSession[];
  journeyRuns: JourneyRun[];
  /** Session in progress (active/paused) — restored after an
   *  interruption instead of being silently dropped. */
  activeSession?: GardenSession | null;
  /** Journey run in progress, if any. */
  activeJourneyRun?: JourneyRun | null;
  /** Ids of decorative unlocks already earned. */
  unlockIds: string[];
  quality: GardenQuality;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}
