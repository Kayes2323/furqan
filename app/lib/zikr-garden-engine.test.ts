import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  gardenProgress,
  gardenRemaining,
  gardenExcess,
  growthStage,
  stageForProgress,
  startGardenSession,
  incrementSession,
  decrementSession,
  pauseSession,
  resumeSession,
  interruptSession,
  finishSession,
  applySessionToPlant,
  startJourneyRun,
  recordJourneyStep,
  journeyProgress,
  checkNewUnlocks,
  defaultGardenData,
  emptyGardenData,
  migrateGardenData,
  dailySummaries,
  perPlantTotals,
} from './zikr-garden-engine.ts';
import type { GardenPlant, GardenSession, JourneyStep } from './zikr-garden-types.ts';

const NOW = '2026-12-07T03:00:00.000Z';

function plant(over: Partial<GardenPlant> = {}): GardenPlant {
  return {
    id: 'plant-bs-5a',
    zikrId: 'bs-5a',
    sectionId: 'before-sleep',
    displayName: 'সুবহানাল্লাহ',
    phonetic: 'সুবহানাল্লাহ্',
    sourceRef: 'রাতে ঘুমানোর পূর্বের আমল #৫',
    isCustom: false,
    target: 33,
    targetIsSunnahCount: true,
    plotIndex: 0,
    appearance: { shape: 'round', accent: '#1F7A4C' },
    totalCount: 0,
    appliedSessionIds: [],
    createdAt: NOW,
    ...over,
  };
}

test('progress is capped at 100 but the count itself is never capped', () => {
  assert.equal(gardenProgress(0, 33), 0);
  assert.equal(gardenProgress(33, 33), 100);
  assert.equal(gardenProgress(40, 33), 100);
  assert.equal(gardenProgress(100, 100), 100);
  assert.equal(gardenProgress(5, 0), 100);
  assert.equal(gardenProgress(0, 0), 0);
  assert.equal(gardenRemaining(40, 33), 0);
  assert.equal(gardenRemaining(10, 33), 23);
  assert.equal(gardenExcess(40, 33), 7);
  assert.equal(gardenExcess(33, 33), 0);
  assert.equal(gardenExcess(10, 33), 0);
});

test('growth stage boundaries: 0/1/20/40/60/80 percent', () => {
  assert.equal(stageForProgress(0), 0);
  assert.equal(stageForProgress(1), 1);
  assert.equal(stageForProgress(19), 1);
  assert.equal(stageForProgress(20), 2);
  assert.equal(stageForProgress(39), 2);
  assert.equal(stageForProgress(40), 3);
  assert.equal(stageForProgress(59), 3);
  assert.equal(stageForProgress(60), 4);
  assert.equal(stageForProgress(79), 4);
  assert.equal(stageForProgress(80), 5);
  assert.equal(stageForProgress(100), 5);
  // via a real plant target: 33-count target
  assert.equal(growthStage(0, 33), 0);
  assert.equal(growthStage(1, 33), 1);
  assert.equal(growthStage(7, 33), 2); // 21%
  assert.equal(growthStage(14, 33), 3); // 42%
  assert.equal(growthStage(20, 33), 4); // 61%
  assert.equal(growthStage(27, 33), 5); // 82%
  assert.equal(growthStage(50, 33), 5); // past target stays mature
});

test('counting past the target keeps going and shows the excess', () => {
  let s = startGardenSession(plant(), '2026-12-07');
  for (let i = 0; i < 40; i++) s = incrementSession(s);
  assert.equal(s.count, 40);
  assert.equal(gardenProgress(s.count, s.targetSnapshot), 100);
  assert.equal(gardenExcess(s.count, s.targetSnapshot), 7);
});

test('undo never goes below zero', () => {
  let s = startGardenSession(plant(), '2026-12-07');
  s = decrementSession(s);
  assert.equal(s.count, 0);
  s = incrementSession(incrementSession(s));
  s = decrementSession(decrementSession(decrementSession(s)));
  assert.equal(s.count, 0);
});

test('pause / resume / interrupt keep the count; finish stamps the end', () => {
  let s = startGardenSession(plant(), '2026-12-07');
  s = incrementSession(incrementSession(s));
  const paused = pauseSession(s);
  assert.equal(paused.status, 'paused');
  assert.equal(paused.count, 2);
  const resumed = resumeSession(paused);
  assert.equal(resumed.status, 'active');
  assert.equal(resumed.count, 2);
  const interrupted = interruptSession(resumed);
  assert.equal(interrupted.status, 'interrupted');
  assert.equal(interrupted.count, 2);
  const finished = finishSession(interrupted);
  assert.equal(finished.status, 'finished');
  assert.ok(finished.endedAt);
  assert.equal(interruptSession(finished).status, 'finished');
});

test('changing the target does not rewrite history (snapshot + lifetime total)', () => {
  const p = plant({ totalCount: 33, appliedSessionIds: ['gs-old'] });
  let s = startGardenSession(p, '2026-12-07');
  assert.equal(s.targetSnapshot, 33);
  // user changes the personal target afterwards
  const retargeted = { ...p, target: 100, targetIsSunnahCount: false };
  assert.equal(s.targetSnapshot, 33);
  for (let i = 0; i < 33; i++) s = incrementSession(s);
  const done = finishSession(s);
  const applied = applySessionToPlant(retargeted, done);
  assert.equal(applied.totalCount, 66);
  assert.equal(applied.target, 100);
});

test('double-count protection: the same session applies at most once', () => {
  const p = plant();
  let s = startGardenSession(p, '2026-12-07');
  for (let i = 0; i < 33; i++) s = incrementSession(s);
  const done = finishSession(s);
  const once = applySessionToPlant(p, done);
  assert.equal(once.totalCount, 33);
  const twice = applySessionToPlant(once, done);
  assert.equal(twice.totalCount, 33);
  assert.deepEqual(twice, once);
  // a different session for the same plant still counts
  let s2 = startGardenSession(once, '2026-12-07');
  s2 = incrementSession(s2);
  const applied2 = applySessionToPlant(once, finishSession(s2));
  assert.equal(applied2.totalCount, 34);
  // applying to the wrong plant is a no-op
  assert.equal(applySessionToPlant(plant({ id: 'plant-other' }), done).totalCount, 0);
});

test('journey: steps complete at target, resume keeps counts, progress is factual', () => {
  const steps: JourneyStep[] = [
    { id: 'morning-me-1a', plantId: 'plant-me-1a', zikrId: 'me-1a', sectionId: 'morning-evening', titleBn: 'আয়াতুল কুরসি', target: 1, targetIsSunnahCount: true },
    { id: 'morning-me-5', plantId: 'plant-me-5', zikrId: 'me-5', sectionId: 'morning-evening', titleBn: 'তাহলীল', target: 100, targetIsSunnahCount: true },
  ];
  let run = startJourneyRun('morning');
  assert.deepEqual(journeyProgress(run, steps), { done: 0, total: 2, percent: 0, complete: false });
  let s = startGardenSession(plant({ id: 'plant-me-1a' }), '2026-12-07', { journeyRunId: run.id, journeyStepId: 'morning-me-1a' });
  s = incrementSession(s);
  run = recordJourneyStep(run, steps[0], finishSession(s));
  assert.deepEqual(journeyProgress(run, steps), { done: 1, total: 2, percent: 50, complete: false });
  // partial step does not complete
  let s2 = startGardenSession(plant({ id: 'plant-me-5' }), '2026-12-07', { journeyRunId: run.id, journeyStepId: 'morning-me-5' });
  for (let i = 0; i < 40; i++) s2 = incrementSession(s2);
  run = recordJourneyStep(run, steps[1], s2);
  assert.equal(journeyProgress(run, steps).done, 1);
  assert.equal(run.stepCounts['morning-me-5'], 40);
  // resuming the same step and finishing it completes the journey
  for (let i = 0; i < 60; i++) s2 = incrementSession(s2);
  run = recordJourneyStep(run, steps[1], finishSession(s2));
  assert.deepEqual(journeyProgress(run, steps), { done: 2, total: 2, percent: 100, complete: true });
});

test('a journey session linked to a plant counts exactly once', () => {
  const p = plant({ id: 'plant-me-5', target: 100 });
  const run = startJourneyRun('morning');
  let s = startGardenSession(p, '2026-12-07', { journeyRunId: run.id, journeyStepId: 'morning-me-5' });
  for (let i = 0; i < 100; i++) s = incrementSession(s);
  const done = finishSession(s);
  const applied = applySessionToPlant(p, done);
  assert.equal(applied.totalCount, 100);
  // re-applying the same journey session (e.g. after a resume) is a no-op
  assert.equal(applySessionToPlant(applied, done).totalCount, 100);
});

test('unlocks are milestones only: first plant, 3 plants, 5/10 sessions', () => {
  assert.deepEqual(checkNewUnlocks(0, 0, []), []);
  assert.deepEqual(checkNewUnlocks(1, 0, []), ['first-plant']);
  assert.deepEqual(checkNewUnlocks(3, 0, []), ['first-plant', 'three-plants']);
  assert.deepEqual(checkNewUnlocks(6, 5, ['first-plant', 'three-plants']), ['five-sessions']);
  assert.deepEqual(checkNewUnlocks(6, 10, ['first-plant', 'three-plants', 'five-sessions']), ['ten-sessions']);
  assert.deepEqual(checkNewUnlocks(6, 12, ['first-plant', 'three-plants', 'five-sessions', 'ten-sessions']), []);
});

test('defaults: six verified plants, targets from the repo, Sayyidul Istighfar has Arabic', () => {
  const data = defaultGardenData(NOW);
  assert.equal(data.version, 1);
  assert.equal(data.plants.length, 6);
  const byId = new Map(data.plants.map((p) => [p.zikrId, p]));
  assert.equal(byId.get('bs-5a')?.target, 33);
  assert.equal(byId.get('bs-5b')?.target, 33);
  assert.equal(byId.get('bs-5c')?.target, 34);
  assert.equal(byId.get('me-6')?.target, 1);
  assert.equal(byId.get('op-12b')?.target, 100);
  assert.equal(byId.get('me-5')?.target, 100);
  for (const p of data.plants) assert.equal(p.targetIsSunnahCount, true);
  // only Sayyidul Istighfar carries hand-typed Arabic
  assert.ok(byId.get('me-6')?.arabic?.startsWith('اللَّهُمَّ'));
  for (const id of ['bs-5a', 'bs-5b', 'bs-5c', 'op-12b', 'me-5']) {
    assert.equal(byId.get(id)?.arabic, undefined);
  }
  assert.deepEqual(data.unlockIds, ['first-plant', 'three-plants']);
});

test('migrate: unknown version / garbage / bad entries fall back safely, good data survives', () => {
  assert.equal(migrateGardenData(null).plants.length, 0);
  assert.equal(migrateGardenData({ version: 99, plants: [] }).plants.length, 0);
  assert.equal(migrateGardenData('garbage').plants.length, 0);
  const good = migrateGardenData({
    version: 1,
    plants: [plant({ totalCount: 40 }), { id: 1, displayName: '' }, null],
    sessions: [],
    journeyRuns: [],
    unlockIds: ['first-plant'],
    quality: 'low',
    createdAt: NOW,
  });
  assert.equal(good.plants.length, 1);
  assert.equal(good.plants[0].totalCount, 40);
  assert.equal(good.quality, 'low');
  assert.deepEqual(good.unlockIds, ['first-plant']);
  // a finished active session is not restored; an active one is
  const withActive = migrateGardenData({
    version: 1,
    plants: [],
    sessions: [],
    journeyRuns: [],
    activeSession: { ...startGardenSession(plant(), '2026-12-07'), status: 'paused' as const },
    unlockIds: [],
    quality: 'high',
    createdAt: NOW,
  });
  assert.equal(withActive.activeSession?.status, 'paused');
});

test('history is factual: daily summaries count finished sessions only, no penalty days', () => {
  const sessions: GardenSession[] = [
    { ...startGardenSession(plant(), '2026-12-06'), count: 33, status: 'finished' as const },
    { ...startGardenSession(plant(), '2026-12-07'), count: 10, status: 'finished' as const },
    { ...startGardenSession(plant(), '2026-12-07'), count: 5, status: 'active' as const },
  ];
  const days = dailySummaries(sessions, 3, '2026-12-07');
  assert.equal(days.length, 3);
  assert.deepEqual(days[1], { date: '2026-12-06', sessions: 1, totalCount: 33, plantsTouched: 1 });
  assert.deepEqual(days[2], { date: '2026-12-07', sessions: 1, totalCount: 10, plantsTouched: 1 });
  assert.deepEqual(days[0], { date: '2026-12-05', sessions: 0, totalCount: 0, plantsTouched: 0 });
  const totals = perPlantTotals([plant({ totalCount: 40 }), plant({ id: 'p2', totalCount: 0 })]);
  assert.equal(totals[0].stage, 5);
  assert.equal(totals[1].stage, 0);
  assert.equal(emptyGardenData(NOW).plants.length, 0);
});
