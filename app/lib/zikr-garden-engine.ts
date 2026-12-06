// ═══════════════════════════════════════════
// FURQAN — Dhikr Garden: pure engine
//
// All garden math lives here, unit-tested, with no DOM, no storage and
// no React. The rules:
//
//  - progress = min(count / target * 100, 100) — the percentage never
//    exceeds 100, but the count itself is never capped: reciting past
//    the target keeps the excess and shows it as `+N অতিরিক্ত`.
//  - growth stage 0–5 from progress: 0% → 0 (বীজ), 1–19% → 1,
//    20–39% → 2, 40–59% → 3, 60–79% → 4, 80–100% → 5.
//  - A session's count applies to its plant at most once: the plant
//    records every applied session id, and re-applying is a no-op.
//    This is what makes a journey step that links to a plant count
//    exactly once, even if the journey is resumed or re-finished.
//  - Changing a plant's target never rewrites history: sessions keep a
//    `targetSnapshot` from when they started, and the plant's lifetime
//    total is a plain count, not a percentage.
//  - Undo is a plain decrement that never goes below 0.
//  - Unlocks are decorative milestones only — they never gate dhikr.
// ═══════════════════════════════════════════

import { GARDEN_UNLOCKS } from '../components/zikr-garden/GardenUnlocks.ts';
import { buildDefaultPlants } from './zikr-garden-data.ts';
import type {
  GardenData,
  GardenPlant,
  GardenSession,
  GrowthStage,
  JourneyRun,
  JourneyStep,
} from './zikr-garden-types.ts';
import { GARDEN_VERSION } from './zikr-garden-types.ts';

export const GARDEN_STORAGE_KEY = 'furqan_zikr_garden_v1';

/** Capped at 100; target <= 0 means "any count is complete". Mirrors
 *  the tracker's completionPercent convention. */
export function gardenProgress(count: number, target: number): number {
  if (target <= 0) return count > 0 ? 100 : 0;
  return Math.min(100, Math.round((count / target) * 100));
}

export function gardenRemaining(count: number, target: number): number {
  return Math.max(0, target - count);
}

/** Count past the target — kept, never discarded. */
export function gardenExcess(count: number, target: number): number {
  return Math.max(0, count - target);
}

/** Stage thresholds: the lowest progress that earns each stage. */
export const GROWTH_STAGE_THRESHOLDS: Record<GrowthStage, number> = {
  0: 0,
  1: 1,
  2: 20,
  3: 40,
  4: 60,
  5: 80,
};

export function stageForProgress(progress: number): GrowthStage {
  if (progress >= 80) return 5;
  if (progress >= 60) return 4;
  if (progress >= 40) return 3;
  if (progress >= 20) return 2;
  if (progress >= 1) return 1;
  return 0;
}

export function growthStage(count: number, target: number): GrowthStage {
  return stageForProgress(gardenProgress(count, target));
}

export function plantStage(plant: GardenPlant): GrowthStage {
  return growthStage(plant.totalCount, plant.target);
}

// ─── Sessions ───────────────────────────────────────────────────────

export function newSessionId(): string {
  return `gs-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function startGardenSession(
  plant: GardenPlant,
  date: string,
  opts?: { journeyRunId?: string; journeyStepId?: string },
): GardenSession {
  return {
    id: newSessionId(),
    plantId: plant.id,
    journeyRunId: opts?.journeyRunId,
    journeyStepId: opts?.journeyStepId,
    date,
    targetSnapshot: plant.target,
    count: 0,
    status: 'active',
    startedAt: new Date().toISOString(),
  };
}

/** One tap. Pure — returns a new session; the count is never capped. */
export function incrementSession(session: GardenSession): GardenSession {
  return { ...session, count: session.count + 1 };
}

/** Undo (ভুল গণনা ঠিক করুন). Never goes below 0. */
export function decrementSession(session: GardenSession): GardenSession {
  return { ...session, count: Math.max(0, session.count - 1) };
}

export function pauseSession(session: GardenSession): GardenSession {
  return { ...session, status: 'paused' };
}

export function resumeSession(session: GardenSession): GardenSession {
  return { ...session, status: 'active' };
}

/** A session interrupted (app closed, navigation away) is kept as
 *  'interrupted' so it can be resumed instead of silently lost. */
export function interruptSession(session: GardenSession): GardenSession {
  if (session.status === 'finished') return session;
  return { ...session, status: 'interrupted' };
}

export function finishSession(session: GardenSession): GardenSession {
  return { ...session, status: 'finished', endedAt: new Date().toISOString() };
}

// ─── Applying a session to its plant (double-count guard) ───────────

/** Applies a finished session to its plant. If the session id is
 *  already in `appliedSessionIds` the plant is returned unchanged —
 *  re-finishing, resuming, or re-applying after a journey resume can
 *  never double-count. Sessions with count 0 still record their id so
 *  a later retry of the same (empty) session stays a no-op. */
export function applySessionToPlant(plant: GardenPlant, session: GardenSession): GardenPlant {
  if (plant.id !== session.plantId) return plant;
  if (plant.appliedSessionIds.includes(session.id)) return plant;
  return {
    ...plant,
    totalCount: plant.totalCount + session.count,
    appliedSessionIds: [...plant.appliedSessionIds, session.id],
    lastCountedAt: session.count > 0 ? session.endedAt ?? session.startedAt : plant.lastCountedAt,
  };
}

// ─── Journey runs ───────────────────────────────────────────────────

export function startJourneyRun(journeyId: JourneyRun['journeyId']): JourneyRun {
  return {
    id: `gj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    journeyId,
    status: 'active',
    stepCounts: {},
    completedStepIds: [],
    sessionIds: [],
    startedAt: new Date().toISOString(),
  };
}

/** Records a step session's count into the run. Completing a step
 *  (count >= target) marks it complete; counts above target are kept
 *  in the step count, like everywhere else. */
export function recordJourneyStep(
  run: JourneyRun,
  step: JourneyStep,
  session: GardenSession,
): JourneyRun {
  const stepCounts = { ...run.stepCounts, [step.id]: session.count };
  const completedStepIds = session.count >= step.target
    ? Array.from(new Set([...run.completedStepIds, step.id]))
    : run.completedStepIds.filter((id) => id !== step.id);
  const sessionIds = run.sessionIds.includes(session.id)
    ? run.sessionIds
    : [...run.sessionIds, session.id];
  return { ...run, stepCounts, completedStepIds, sessionIds };
}

export function journeyProgress(
  run: JourneyRun,
  steps: JourneyStep[],
): { done: number; total: number; percent: number; complete: boolean } {
  const total = steps.length;
  const done = steps.filter((s) => run.completedStepIds.includes(s.id)).length;
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.min(100, Math.round((done / total) * 100)),
    complete: total > 0 && done === total,
  };
}

export function finishJourneyRun(run: JourneyRun): JourneyRun {
  return { ...run, status: 'finished', endedAt: new Date().toISOString() };
}

// ─── Unlocks (decorative milestones) ─────────────────────────────────

export function checkNewUnlocks(
  plantCount: number,
  finishedSessionCount: number,
  alreadyUnlocked: string[],
): string[] {
  const earned: string[] = [];
  if (plantCount >= 1 && !alreadyUnlocked.includes('first-plant')) earned.push('first-plant');
  if (plantCount >= 3 && !alreadyUnlocked.includes('three-plants')) earned.push('three-plants');
  if (finishedSessionCount >= 5 && !alreadyUnlocked.includes('five-sessions')) earned.push('five-sessions');
  if (finishedSessionCount >= 10 && !alreadyUnlocked.includes('ten-sessions')) earned.push('ten-sessions');
  return earned.filter((id) => GARDEN_UNLOCKS.some((u) => u.id === id));
}

// ─── Data construction & migration ──────────────────────────────────

export function emptyGardenData(nowIso: string): GardenData {
  return {
    version: GARDEN_VERSION,
    plants: [],
    sessions: [],
    journeyRuns: [],
    activeSession: null,
    activeJourneyRun: null,
    unlockIds: [],
    quality: 'high',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function defaultGardenData(nowIso: string): GardenData {
  const data = emptyGardenData(nowIso);
  data.plants = buildDefaultPlants(nowIso);
  data.unlockIds = checkNewUnlocks(data.plants.length, 0, []);
  return data;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function sanitisePlant(raw: unknown): GardenPlant | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.zikrId !== 'string') return null;
  if (typeof raw.displayName !== 'string' || raw.displayName.trim() === '') return null;
  const target = typeof raw.target === 'number' && raw.target > 0 ? Math.floor(raw.target) : 1;
  return {
    id: raw.id,
    zikrId: raw.zikrId,
    sectionId: typeof raw.sectionId === 'string' ? raw.sectionId : undefined,
    displayName: raw.displayName,
    phonetic: typeof raw.phonetic === 'string' ? raw.phonetic : undefined,
    arabic: typeof raw.arabic === 'string' ? raw.arabic : undefined,
    quranRefs: Array.isArray(raw.quranRefs) ? (raw.quranRefs as GardenPlant['quranRefs']) : undefined,
    quranCaveatBn: typeof raw.quranCaveatBn === 'string' ? raw.quranCaveatBn : undefined,
    sourceRef: typeof raw.sourceRef === 'string' ? raw.sourceRef : undefined,
    isCustom: raw.isCustom === true,
    target,
    targetIsSunnahCount: raw.targetIsSunnahCount === true,
    plotIndex: typeof raw.plotIndex === 'number' ? Math.max(0, Math.floor(raw.plotIndex)) : 0,
    appearance: isRecord(raw.appearance)
      ? {
          shape: ['round', 'tall', 'bushy', 'flower'].includes(String(raw.appearance.shape))
            ? (raw.appearance.shape as GardenPlant['appearance']['shape'])
            : 'round',
          accent: typeof raw.appearance.accent === 'string' ? raw.appearance.accent : '#1F7A4C',
        }
      : { shape: 'round', accent: '#1F7A4C' },
    totalCount: typeof raw.totalCount === 'number' && raw.totalCount >= 0 ? Math.floor(raw.totalCount) : 0,
    appliedSessionIds: Array.isArray(raw.appliedSessionIds)
      ? raw.appliedSessionIds.filter((x): x is string => typeof x === 'string')
      : [],
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    lastCountedAt: typeof raw.lastCountedAt === 'string' ? raw.lastCountedAt : undefined,
  };
}

function sanitiseSession(raw: unknown): GardenSession | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.plantId !== 'string') return null;
  if (typeof raw.date !== 'string' || typeof raw.startedAt !== 'string') return null;
  const status = raw.status;
  if (status !== 'active' && status !== 'paused' && status !== 'finished' && status !== 'interrupted') return null;
  return {
    id: raw.id,
    plantId: raw.plantId,
    journeyRunId: typeof raw.journeyRunId === 'string' ? raw.journeyRunId : undefined,
    journeyStepId: typeof raw.journeyStepId === 'string' ? raw.journeyStepId : undefined,
    date: raw.date,
    targetSnapshot: typeof raw.targetSnapshot === 'number' && raw.targetSnapshot > 0 ? Math.floor(raw.targetSnapshot) : 1,
    count: typeof raw.count === 'number' && raw.count >= 0 ? Math.floor(raw.count) : 0,
    status,
    startedAt: raw.startedAt,
    endedAt: typeof raw.endedAt === 'string' ? raw.endedAt : undefined,
  };
}

function sanitiseJourneyRun(raw: unknown): JourneyRun | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || typeof raw.startedAt !== 'string') return null;
  if (raw.journeyId !== 'morning' && raw.journeyId !== 'evening' && raw.journeyId !== 'before-sleep' && raw.journeyId !== 'personal') return null;
  const status = raw.status;
  if (status !== 'active' && status !== 'paused' && status !== 'finished' && status !== 'interrupted') return null;
  const stepCounts: Record<string, number> = {};
  if (isRecord(raw.stepCounts)) {
    for (const [k, v] of Object.entries(raw.stepCounts)) {
      if (typeof v === 'number' && v >= 0) stepCounts[k] = Math.floor(v);
    }
  }
  return {
    id: raw.id,
    journeyId: raw.journeyId,
    status,
    stepCounts,
    completedStepIds: Array.isArray(raw.completedStepIds)
      ? raw.completedStepIds.filter((x): x is string => typeof x === 'string')
      : [],
    sessionIds: Array.isArray(raw.sessionIds)
      ? raw.sessionIds.filter((x): x is string => typeof x === 'string')
      : [],
    startedAt: raw.startedAt,
    endedAt: typeof raw.endedAt === 'string' ? raw.endedAt : undefined,
  };
}

/** Migrates any stored value into a valid GardenData. Unknown or
 *  future versions, malformed JSON values and bad entries fall back to
 *  an empty garden (or the defaults on first run — the caller decides);
 *  nothing here ever throws, and nothing is deleted from storage by
 *  this function. */
export function migrateGardenData(raw: unknown): GardenData {
  const nowIso = new Date().toISOString();
  if (!isRecord(raw)) return emptyGardenData(nowIso);
  if (raw.version !== 1) {
    // No older version exists yet; a future version is not downgraded
    // silently — treat as empty rather than guessing at its shape.
    return emptyGardenData(nowIso);
  }
  const plants = Array.isArray(raw.plants)
    ? raw.plants.map(sanitisePlant).filter((p): p is GardenPlant => p !== null)
    : [];
  const sessions = Array.isArray(raw.sessions)
    ? raw.sessions.map(sanitiseSession).filter((s): s is GardenSession => s !== null)
    : [];
  const journeyRuns = Array.isArray(raw.journeyRuns)
    ? raw.journeyRuns.map(sanitiseJourneyRun).filter((r): r is JourneyRun => r !== null)
    : [];
  const activeSession = isRecord(raw.activeSession) ? sanitiseSession(raw.activeSession) : null;
  const activeJourneyRun = isRecord(raw.activeJourneyRun) ? sanitiseJourneyRun(raw.activeJourneyRun) : null;
  return {
    version: GARDEN_VERSION,
    plants,
    sessions,
    journeyRuns,
    activeSession: activeSession && activeSession.status !== 'finished' ? activeSession : null,
    activeJourneyRun: activeJourneyRun && activeJourneyRun.status !== 'finished' ? activeJourneyRun : null,
    unlockIds: Array.isArray(raw.unlockIds)
      ? raw.unlockIds.filter((x): x is string => typeof x === 'string')
      : [],
    quality: raw.quality === 'low' ? 'low' : 'high',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : nowIso,
    updatedAt: nowIso,
  };
}

// ─── History (factual only — counts and dates, no hasanat, no rank) ──

export interface GardenDaySummary {
  date: string;
  sessions: number;
  totalCount: number;
  plantsTouched: number;
}

export function dailySummaries(sessions: GardenSession[], days: number, endDate: string): GardenDaySummary[] {
  const out: GardenDaySummary[] = [];
  const end = new Date(`${endDate}T12:00:00`);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const daySessions = sessions.filter((s) => s.date === key && s.status === 'finished');
    out.push({
      date: key,
      sessions: daySessions.length,
      totalCount: daySessions.reduce((sum, s) => sum + s.count, 0),
      plantsTouched: new Set(daySessions.map((s) => s.plantId)).size,
    });
  }
  return out;
}

export function perPlantTotals(plants: GardenPlant[]): Array<{ plantId: string; displayName: string; totalCount: number; stage: GrowthStage }> {
  return plants.map((p) => ({
    plantId: p.id,
    displayName: p.displayName,
    totalCount: p.totalCount,
    stage: plantStage(p),
  }));
}
