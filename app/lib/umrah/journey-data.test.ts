import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UMRAH_STAGES, stageById } from './journey-data.ts';
import { UMRAH_DUAS, duaById, UMRAH_SOURCES } from './dua-data.ts';
import { validateUmrahContent, duaHasVerifiedArabic } from './content-validation.ts';
import { UMRAH_LANDMARKS } from './landmark-data.ts';

test('all 14 required stages exist in chronological order', () => {
  const expected = [
    'preparation', 'miqat', 'ihram', 'talbiyah', 'enter-haram', 'tawaf-intro',
    'tawaf', 'after-tawaf', 'zamzam', 'safa', 'sai', 'marwah', 'halq-taqsir', 'completion',
  ];
  assert.equal(UMRAH_STAGES.length, 14);
  assert.deepEqual(
    [...UMRAH_STAGES].sort((a, b) => a.order - b.order).map((s) => s.id),
    expected,
  );
  for (const stage of UMRAH_STAGES) {
    assert.ok(stage.titleBn.trim(), `${stage.id} needs a Bengali title`);
    assert.ok(stage.summaryBn.trim(), `${stage.id} needs a summary`);
    assert.ok(stage.whatToDoBn.length >= 3, `${stage.id} needs at least 3 steps`);
    assert.ok(stage.whyItMattersBn.trim(), `${stage.id} needs a reason`);
    assert.ok(stage.sourceIds.length >= 1, `${stage.id} needs at least one source`);
  }
});

test('stageById finds stages and returns undefined for unknown ids', () => {
  assert.equal(stageById('tawaf')?.order, 7);
  assert.equal(stageById('nope'), undefined);
});

test('every displayed dua with Arabic has transliteration, pronunciation, meaning and a source', () => {
  for (const dua of UMRAH_DUAS) {
    if (!duaHasVerifiedArabic(dua)) continue;
    assert.ok(dua.transliteration.trim(), `${dua.id}: transliteration missing`);
    assert.ok(dua.bengaliPronunciation.trim(), `${dua.id}: Bengali pronunciation missing`);
    assert.ok(dua.meaningBn.trim(), `${dua.id}: Bengali meaning missing`);
    assert.ok(dua.sources.length >= 1, `${dua.id}: at least one source required`);
    assert.ok(dua.review.contentVersion.length > 0, `${dua.id}: review record required`);
  }
});

test('unapproved content is never shown as verified or approved', () => {
  for (const dua of UMRAH_DUAS) {
    assert.notEqual(dua.review.status, 'approved', `${dua.id} must not be approved without a real reviewer`);
  }
  for (const stage of UMRAH_STAGES) {
    assert.notEqual(stage.review.status, 'approved', `${stage.id} must not be approved without a real reviewer`);
  }
});

test('no dua is mapped to a specific Tawaf circuit or Sa’i leg', () => {
  // Enforced structurally: DuaContent has no circuit/leg field, and stages
  // only list duaIds. This test pins that shape so a future edit cannot
  // silently add per-circuit/per-leg duas.
  for (const dua of UMRAH_DUAS) {
    assert.ok(!('circuit' in dua) && !('leg' in dua), `${dua.id} must not carry a circuit/leg mapping`);
  }
  assert.equal(duaById('talbiyah')?.id, 'talbiyah');
});

test('Rabbana atina is attached to the Tawaf stage with Qur’an 2:201 and Abu Dawud 1892', () => {
  const rabbana = duaById('rabbana-atina');
  assert.ok(rabbana, 'rabbana-atina must exist');
  assert.ok(rabbana!.sources.some((s) => s.reference === "Qur'an 2:201"));
  assert.ok(rabbana!.sources.some((s) => s.reference === 'Sunan Abi Dawud 1892'));
  assert.ok(stageById('tawaf')?.duaIds.includes('rabbana-atina'));
  assert.equal(rabbana!.isSpecificAtThisLocation, true);
});

test('Talbiyah Arabic is present verbatim and audio is honestly absent (no TTS)', () => {
  const t = duaById('talbiyah');
  assert.ok(t?.arabic.includes('لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ'));
  assert.equal(t?.audioUrl, undefined, 'no approved human recording yet — must show "Audio coming after verification"');
});

test('duas without verified Arabic are flagged pending, not shown as text', () => {
  const pending = UMRAH_DUAS.filter((d) => !duaHasVerifiedArabic(d));
  assert.ok(pending.length >= 1, 'the Safa verse/dhikr must be pending, not invented');
  for (const d of pending) {
    assert.equal(d.arabic, '', `${d.id}: Arabic must be empty until verified`);
    assert.ok((d.cautionBn ?? '').length > 0, `${d.id}: must carry a caution note`);
    assert.notEqual(d.review.status, 'approved');
  }
});

test('content validation finds no issues in the shipped draft', () => {
  const issues = validateUmrahContent();
  assert.deepEqual(issues, [], `content issues: ${JSON.stringify(issues)}`);
});

test('every source id referenced by a stage or dua exists in the source register', () => {
  const ids = new Set(UMRAH_SOURCES.map((s) => s.id));
  for (const stage of UMRAH_STAGES) {
    for (const id of stage.sourceIds) assert.ok(ids.has(id), `stage ${stage.id} references unknown source ${id}`);
  }
  for (const dua of UMRAH_DUAS) {
    for (const s of dua.sources) assert.ok(ids.has(s.id), `dua ${dua.id} references unknown source ${s.id}`);
  }
});

test('landmarks referenced by stages exist and sit in a real scene', () => {
  const ids = new Set(UMRAH_LANDMARKS.map((l) => l.id));
  for (const stage of UMRAH_STAGES) {
    if (stage.locationId && !['miqat-area', 'haram-courtyard', 'mataf', 'maqam-ibrahim', 'zamzam-area', 'safa', 'masaa-corridor', 'marwah', 'halq-area'].includes(stage.locationId)) {
      assert.fail(`stage ${stage.id} has unknown locationId ${stage.locationId}`);
    }
  }
  assert.ok(ids.has('kaaba') && ids.has('black-stone') && ids.has('safa') && ids.has('marwah'));
});
