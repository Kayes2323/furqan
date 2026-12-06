// Umrah Journey — pure progress logic (no I/O, fully unit-testable).
//
// Tawaf: 7 complete circuits. A circuit counts ONLY when the pilgrim returns
// to the Black Stone alignment after one full counter-clockwise loop.
// Partial loops never count. Never more than 7.
// Sa'i: 7 ONE-WAY legs. Leg 1 Safa -> Marwah, leg 2 Marwah -> Safa, ... leg 7
// ends at Marwah. A leg counts only when it starts at the correct end.

import { SAI_TOTAL_LEGS, TAWAF_TOTAL_CIRCUITS } from './umrah-route-data.ts';
import type { UmrahLearningProgress, UmrahStageId } from './types.ts';
import { UMRAH_CONTENT_VERSION } from './types.ts';

export function emptyProgress(): UmrahLearningProgress {
  return {
    schemaVersion: 1,
    lastStageId: null,
    completedLessons: [],
    tawafPracticeCircuits: 0,
    saiPracticeLegs: 0,
    saiLastEnd: null,
    listenedDuaIds: [],
    pronunciationPracticeCount: {},
    selectedLanguage: 'bn',
    selectedFiqhProfile: 'not_selected',
    mode: 'guided',
    updatedAt: new Date().toISOString(),
  };
}

function touch(p: UmrahLearningProgress): UmrahLearningProgress {
  return { ...p, updatedAt: new Date().toISOString() };
}

/** Record ONE completed Tawaf circuit. Ignores the call when already at 7. */
export function recordTawafCircuit(p: UmrahLearningProgress): UmrahLearningProgress {
  if (p.tawafPracticeCircuits >= TAWAF_TOTAL_CIRCUITS) return p;
  return touch({ ...p, tawafPracticeCircuits: p.tawafPracticeCircuits + 1 });
}

export function resetTawafPractice(p: UmrahLearningProgress): UmrahLearningProgress {
  return touch({ ...p, tawafPracticeCircuits: 0 });
}

/** The end where the NEXT Sa'i leg must start. Sa'i always begins at Safa. */
export function nextSaiStart(p: UmrahLearningProgress): 'safa' | 'marwah' {
  if (p.saiPracticeLegs === 0) return 'safa';
  // Legs alternate: after ending at Marwah the next leg starts at Marwah.
  return p.saiLastEnd === 'marwah' ? 'marwah' : 'safa';
}

/** The end where the NEXT Sa'i leg must finish. */
export function nextSaiEnd(p: UmrahLearningProgress): 'safa' | 'marwah' {
  return nextSaiStart(p) === 'safa' ? 'marwah' : 'safa';
}

export interface SaiLegResult {
  ok: boolean;
  /** Bengali explanation when the leg was rejected (wrong starting end). */
  reasonBn?: string;
  progress: UmrahLearningProgress;
}

/**
 * Record one completed Sa'i leg. `from` must be the correct starting end for
 * this leg number, otherwise the leg is rejected and progress is unchanged.
 * Leg 7 must end at Marwah — enforced by the alternation itself.
 */
export function recordSaiLeg(
  p: UmrahLearningProgress,
  from: 'safa' | 'marwah',
): SaiLegResult {
  if (p.saiPracticeLegs >= SAI_TOTAL_LEGS) {
    return { ok: false, reasonBn: 'সাঈর ৭টি ধাপ ইতিমধ্যে সম্পন্ন হয়েছে।', progress: p };
  }
  const expectedStart = nextSaiStart(p);
  if (from !== expectedStart) {
    const expectedBn = expectedStart === 'safa' ? 'সাফা' : 'মারওয়া';
    return {
      ok: false,
      reasonBn: `এই ধাপটি ${expectedBn} থেকে শুরু করতে হবে। সাঈ সাফা থেকে শুরু হয়, তারপর প্রতিটি ধাপ বিপরীত প্রান্ত থেকে শুরু হয়।`,
      progress: p,
    };
  }
  const end = from === 'safa' ? 'marwah' : 'safa';
  return {
    ok: true,
    progress: touch({ ...p, saiPracticeLegs: p.saiPracticeLegs + 1, saiLastEnd: end }),
  };
}

export function resetSaiPractice(p: UmrahLearningProgress): UmrahLearningProgress {
  return touch({ ...p, saiPracticeLegs: 0, saiLastEnd: null });
}

export function markLessonComplete(
  p: UmrahLearningProgress,
  stageId: UmrahStageId,
): UmrahLearningProgress {
  if (p.completedLessons.includes(stageId)) return touch({ ...p, lastStageId: stageId });
  return touch({
    ...p,
    completedLessons: [...p.completedLessons, stageId],
    lastStageId: stageId,
  });
}

export function markDuaListened(
  p: UmrahLearningProgress,
  duaId: string,
): UmrahLearningProgress {
  if (p.listenedDuaIds.includes(duaId)) return p;
  return touch({ ...p, listenedDuaIds: [...p.listenedDuaIds, duaId] });
}

export function recordPronunciationPractice(
  p: UmrahLearningProgress,
  duaId: string,
): UmrahLearningProgress {
  return touch({
    ...p,
    pronunciationPracticeCount: {
      ...p.pronunciationPracticeCount,
      [duaId]: (p.pronunciationPracticeCount[duaId] ?? 0) + 1,
    },
  });
}

/** Tawaf + Sa'i + lesson progress as a single 0–100 learning percentage.
 *  This measures LESSON completion only — never worship or reward. */
export function learningPercent(p: UmrahLearningProgress, totalStages: number): number {
  if (totalStages <= 0) return 0;
  const lessonPart = (p.completedLessons.length / totalStages) * 70;
  const tawafPart = (p.tawafPracticeCircuits / TAWAF_TOTAL_CIRCUITS) * 15;
  const saiPart = (p.saiPracticeLegs / SAI_TOTAL_LEGS) * 15;
  return Math.min(100, Math.round(lessonPart + tawafPart + saiPart));
}

export function isValidProgressShape(value: unknown): value is UmrahLearningProgress {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    v.schemaVersion === 1 &&
    Array.isArray(v.completedLessons) &&
    typeof v.tawafPracticeCircuits === 'number' &&
    typeof v.saiPracticeLegs === 'number' &&
    Array.isArray(v.listenedDuaIds) &&
    typeof v.pronunciationPracticeCount === 'object' &&
    v.pronunciationPracticeCount !== null
  );
}

/** Parse stored JSON defensively: malformed / future-version / foreign data
 *  never throws and never wipes other data — it yields fresh progress. */
export function parseStoredProgress(raw: string | null): UmrahLearningProgress {
  if (!raw) return emptyProgress();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isValidProgressShape(parsed)) return emptyProgress();
    const p = parsed as UmrahLearningProgress;
    return {
      ...emptyProgress(),
      ...p,
      tawafPracticeCircuits: Math.min(Math.max(0, Math.floor(p.tawafPracticeCircuits)), TAWAF_TOTAL_CIRCUITS),
      saiPracticeLegs: Math.min(Math.max(0, Math.floor(p.saiPracticeLegs)), SAI_TOTAL_LEGS),
      completedLessons: p.completedLessons.filter((s): s is UmrahStageId => typeof s === 'string'),
    };
  } catch {
    return emptyProgress();
  }
}

export { UMRAH_CONTENT_VERSION };
