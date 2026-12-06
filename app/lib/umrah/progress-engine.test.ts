import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyProgress,
  recordTawafCircuit,
  resetTawafPractice,
  recordSaiLeg,
  resetSaiPractice,
  nextSaiStart,
  nextSaiEnd,
  markLessonComplete,
  learningPercent,
  parseStoredProgress,
  isValidProgressShape,
} from './progress-engine.ts';
import { UMRAH_STAGES } from './journey-data.ts';

test('Tawaf counter increments only after a complete circuit and never exceeds 7', () => {
  let p = emptyProgress();
  for (let i = 1; i <= 7; i++) {
    p = recordTawafCircuit(p);
    assert.equal(p.tawafPracticeCircuits, i, `after circuit ${i}`);
  }
  // An 8th "circuit" must not count.
  p = recordTawafCircuit(p);
  assert.equal(p.tawafPracticeCircuits, 7);
  p = recordTawafCircuit(p);
  assert.equal(p.tawafPracticeCircuits, 7);
});

test('Tawaf practice can be reset', () => {
  let p = recordTawafCircuit(recordTawafCircuit(emptyProgress()));
  assert.equal(p.tawafPracticeCircuits, 2);
  p = resetTawafPractice(p);
  assert.equal(p.tawafPracticeCircuits, 0);
});

test('Sa’i counts one-way legs: Safa→Marwah = 1, Marwah→Safa = 2, leg 7 ends at Marwah', () => {
  let p = emptyProgress();
  assert.equal(nextSaiStart(p), 'safa');
  assert.equal(nextSaiEnd(p), 'marwah');

  let r = recordSaiLeg(p, 'safa');
  assert.equal(r.ok, true);
  p = r.progress;
  assert.equal(p.saiPracticeLegs, 1);
  assert.equal(p.saiLastEnd, 'marwah');

  r = recordSaiLeg(p, 'marwah');
  assert.equal(r.ok, true);
  p = r.progress;
  assert.equal(p.saiPracticeLegs, 2);
  assert.equal(p.saiLastEnd, 'safa');

  // Legs 3..7 alternate correctly.
  const starts: Array<'safa' | 'marwah'> = ['safa', 'marwah', 'safa', 'marwah', 'safa'];
  for (let leg = 3; leg <= 7; leg++) {
    r = recordSaiLeg(p, starts[leg - 3]);
    assert.equal(r.ok, true, `leg ${leg} from ${starts[leg - 3]} must be accepted`);
    p = r.progress;
    assert.equal(p.saiPracticeLegs, leg);
  }
  assert.equal(p.saiLastEnd, 'marwah', 'leg 7 must end at Marwah');
  assert.equal(p.saiPracticeLegs, 7);

  // An 8th leg must not count.
  r = recordSaiLeg(p, 'marwah');
  assert.equal(r.ok, false);
  assert.equal(r.progress.saiPracticeLegs, 7);
});

test('Sa’i rejects a leg started from the wrong end and leaves progress unchanged', () => {
  const p = emptyProgress();
  const r = recordSaiLeg(p, 'marwah');
  assert.equal(r.ok, false, 'first leg must start at Safa');
  assert.ok((r.reasonBn ?? '').includes('সাফা'));
  assert.equal(r.progress.saiPracticeLegs, 0);

  const afterOne = recordSaiLeg(p, 'safa').progress;
  const wrong = recordSaiLeg(afterOne, 'safa');
  assert.equal(wrong.ok, false, 'leg 2 must start at Marwah');
  assert.equal(wrong.progress.saiPracticeLegs, 1);
});

test('Sa’i practice can be reset', () => {
  let p = recordSaiLeg(emptyProgress(), 'safa').progress;
  assert.equal(p.saiPracticeLegs, 1);
  p = resetSaiPractice(p);
  assert.equal(p.saiPracticeLegs, 0);
  assert.equal(p.saiLastEnd, null);
  assert.equal(nextSaiStart(p), 'safa');
});

test('marking lessons complete tracks last stage without duplicates', () => {
  let p = emptyProgress();
  p = markLessonComplete(p, 'tawaf');
  p = markLessonComplete(p, 'tawaf');
  assert.deepEqual(p.completedLessons, ['tawaf']);
  assert.equal(p.lastStageId, 'tawaf');
  p = markLessonComplete(p, 'sai');
  assert.equal(p.completedLessons.length, 2);
});

test('learning percent combines lessons, Tawaf and Sa’i and caps at 100', () => {
  const total = UMRAH_STAGES.length;
  assert.equal(learningPercent(emptyProgress(), total), 0);
  let p = emptyProgress();
  for (const s of UMRAH_STAGES) p = markLessonComplete(p, s.id);
  for (let i = 0; i < 7; i++) p = recordTawafCircuit(p);
  for (let i = 0; i < 7; i++) {
    const from = nextSaiStart(p);
    p = recordSaiLeg(p, from).progress;
  }
  assert.equal(learningPercent(p, total), 100);
});

test('progress persists shape: invalid or future-version data never crashes', () => {
  assert.deepEqual(parseStoredProgress(null), emptyProgress());
  assert.deepEqual(parseStoredProgress(''), emptyProgress());
  assert.deepEqual(parseStoredProgress('not json {'), emptyProgress());
  assert.deepEqual(parseStoredProgress('{"schemaVersion": 99}'), emptyProgress());
  assert.deepEqual(parseStoredProgress('{"schemaVersion": 1}'), emptyProgress());
  assert.deepEqual(parseStoredProgress('[]'), emptyProgress());
  assert.deepEqual(parseStoredProgress('{"schemaVersion":1,"completedLessons":"x"}'), emptyProgress());

  const good = parseStoredProgress(
    JSON.stringify({ ...emptyProgress(), tawafPracticeCircuits: 3, saiPracticeLegs: 2 }),
  );
  assert.equal(good.tawafPracticeCircuits, 3);
  assert.equal(good.saiPracticeLegs, 2);

  // Out-of-range counts are clamped, never trusted blindly.
  const clamped = parseStoredProgress(
    JSON.stringify({ ...emptyProgress(), tawafPracticeCircuits: 42, saiPracticeLegs: -5 }),
  );
  assert.equal(clamped.tawafPracticeCircuits, 7);
  assert.equal(clamped.saiPracticeLegs, 0);
});

test('isValidProgressShape accepts a well-formed record and rejects junk', () => {
  assert.equal(isValidProgressShape(emptyProgress()), true);
  assert.equal(isValidProgressShape(null), false);
  assert.equal(isValidProgressShape({}), false);
  assert.equal(isValidProgressShape({ schemaVersion: 2 }), false);
});
