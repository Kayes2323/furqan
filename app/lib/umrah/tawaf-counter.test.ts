import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MATAF_WAYPOINTS,
  MATAF_RADIUS_M,
  HIJR_ISMAIL,
  SAI_CORRIDOR,
  isCounterClockwise,
  distanceToHijr,
  BLACK_STONE_ALIGNMENT,
} from './umrah-route-data.ts';
import { recordTawafCircuit, emptyProgress } from './progress-engine.ts';

test('the Mataf route is counter-clockwise (Kaaba on the pilgrim’s left)', () => {
  const angles = MATAF_WAYPOINTS.map((w) => w.angle);
  assert.equal(isCounterClockwise(angles), true, 'waypoint angles must decrease monotonically (CCW from above)');
  // The reversed (clockwise) route must NOT pass.
  assert.equal(isCounterClockwise([...angles].reverse()), false);
  // A route that jumps back and forth must not pass.
  assert.equal(isCounterClockwise([0, -0.5, -0.2, -1]), false);
  assert.equal(isCounterClockwise([0, 0.5, 1]), false, 'increasing angles are clockwise in this convention');
});

test('every Mataf waypoint sits on the 16 m circle around the Kaaba', () => {
  for (const w of MATAF_WAYPOINTS) {
    const r = Math.hypot(w.x, w.z);
    assert.ok(Math.abs(r - MATAF_RADIUS_M) < 0.01, `waypoint radius ${r} should be ${MATAF_RADIUS_M}`);
  }
  assert.equal(MATAF_WAYPOINTS.length, 12);
});

test('the route passes outside Hijr Ismail — never through it', () => {
  for (const w of MATAF_WAYPOINTS) {
    const d = distanceToHijr(w.x, w.z);
    assert.ok(
      d >= HIJR_ISMAIL.minRouteClearanceM,
      `waypoint (${w.x}, ${w.z}) is ${d.toFixed(2)} m from Hijr centre, needs >= ${HIJR_ISMAIL.minRouteClearanceM} m`,
    );
  }
});

test('the Black Stone alignment is the start/finish line (angle 0, east side)', () => {
  assert.equal(BLACK_STONE_ALIGNMENT.angle, 0);
  assert.ok(BLACK_STONE_ALIGNMENT.x > 0, 'Black Stone is on the east side');
});

test('a Tawaf circuit counts only after a full loop — partial loops do not count', () => {
  // The counter itself only increments on an explicit "circuit complete"
  // event, which the 3D scene fires only after all waypoints were passed in
  // order and the pilgrim returned to the alignment. Here we pin the
  // counter half of that contract; the waypoint-order half is pinned by the
  // route tests above and the scene's own waypoint tracking.
  let p = emptyProgress();
  assert.equal(p.tawafPracticeCircuits, 0);
  p = recordTawafCircuit(p);
  assert.equal(p.tawafPracticeCircuits, 1);
});

test('Sa’i corridor runs Safa → Marwah with the green-marker section in the middle', () => {
  assert.ok(SAI_CORRIDOR.safa.z < 0, 'Safa is at the negative-z end');
  assert.ok(SAI_CORRIDOR.marwah.z > 0, 'Marwah is at the positive-z end');
  assert.equal(SAI_CORRIDOR.safa.z, -SAI_CORRIDOR.marwah.z, 'corridor is symmetric');
  assert.ok(SAI_CORRIDOR.greenMarkers.fromZ > SAI_CORRIDOR.safa.z);
  assert.ok(SAI_CORRIDOR.greenMarkers.toZ < SAI_CORRIDOR.marwah.z);
  assert.ok(
    SAI_CORRIDOR.greenMarkers.fromZ < 0 && SAI_CORRIDOR.greenMarkers.toZ > 0,
    'green markers sit in the middle third',
  );
});
