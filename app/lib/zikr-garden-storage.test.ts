import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGardenData, saveGardenData, GARDEN_KEY } from './zikr-garden-storage.ts';
import { migrateGardenData } from './zikr-garden-engine.ts';

// In node there is no `window`, so the storage layer must behave like a
// fresh first run: defaults (six plants) without throwing, and save is
// a silent no-op.
test('storage without a browser returns the default garden and never throws', () => {
  const data = loadGardenData();
  assert.equal(data.version, 1);
  assert.equal(data.plants.length, 6);
  assert.equal(saveGardenData(data), false);
  assert.equal(typeof GARDEN_KEY, 'string');
  assert.equal(GARDEN_KEY, 'furqan_zikr_garden_v1');
});

test('migrate round-trips through JSON: a saved garden loads back intact', () => {
  const data = loadGardenData();
  const reloaded = migrateGardenData(JSON.parse(JSON.stringify(data)));
  assert.equal(reloaded.plants.length, 6);
  assert.deepEqual(
    reloaded.plants.map((p) => p.zikrId).sort(),
    ['bs-5a', 'bs-5b', 'bs-5c', 'me-5', 'me-6', 'op-12b'],
  );
  assert.equal(reloaded.unlockIds.includes('first-plant'), true);
});

test('migrate never throws on malformed stored values', () => {
  for (const bad of [null, undefined, 42, 'x', [], { version: 2 }, { version: 1, plants: 'nope' }]) {
    const out = migrateGardenData(bad);
    assert.equal(out.version, 1);
    assert.ok(Array.isArray(out.plants));
    assert.ok(Array.isArray(out.sessions));
    assert.ok(Array.isArray(out.journeyRuns));
  }
});
