import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MATAF_WAYPOINTS,
  SAI_CORRIDOR,
} from './umrah-route-data.ts';
import {
  createTawafTracker,
  stepTawafTracker,
  distanceToMatafCircle,
  createSaiTracker,
  stepSaiTracker,
  nextSaiTarget,
  WAYPOINT_CAPTURE_RADIUS_M,
} from './route-tracking.ts';

/** Walk the pilgrim through positions in order, feeding each to the tracker. */
function walkTawaf(positions: Array<{ x: number; z: number }>) {
  let state = createTawafTracker();
  let circuits = 0;
  let wrong = false;
  for (const p of positions) {
    const r = stepTawafTracker(state, p.x, p.z);
    state = r.state;
    if (r.circuitComplete) circuits += 1;
    if (r.wrongDirection) wrong = true;
  }
  return { state, circuits, wrong };
}

test('a full counter-clockwise loop through all 12 waypoints completes exactly one circuit', () => {
  const loop = [...MATAF_WAYPOINTS, MATAF_WAYPOINTS[0]];
  const { circuits, wrong, state } = walkTawaf(loop);
  assert.equal(circuits, 1, 'one full ordered loop must complete one circuit');
  assert.equal(wrong, false);
  assert.equal(state.passedCount, 0, 'tracker resets for the next circuit');
  assert.equal(state.nextIndex, 1);
});

test('a partial loop — stopping before the start line — never counts', () => {
  const partial = MATAF_WAYPOINTS.slice(0, 8); // waypoints 0..7 only
  const { circuits } = walkTawaf(partial);
  assert.equal(circuits, 0);
  // Even 11 of 12 waypoints without returning to the start line is not a circuit.
  const almost = MATAF_WAYPOINTS.slice(0, 12);
  assert.equal(walkTawaf(almost).circuits, 0);
});

test('lingering at the start line without a loop does not complete a circuit', () => {
  const { circuits } = walkTawaf([
    MATAF_WAYPOINTS[0],
    MATAF_WAYPOINTS[0],
    { x: 15, z: 1 },
    MATAF_WAYPOINTS[0],
  ]);
  assert.equal(circuits, 0);
});

test('walking clockwise (wrong direction) is flagged and never completes', () => {
  // From the start line, clockwise means waypoint 11 first.
  const clockwise = [MATAF_WAYPOINTS[11], MATAF_WAYPOINTS[10], MATAF_WAYPOINTS[9]];
  const { circuits, wrong } = walkTawaf(clockwise);
  assert.equal(wrong, true, 'going clockwise must be flagged as wrong direction');
  assert.equal(circuits, 0);
  // A full clockwise loop must still never count as a circuit.
  const fullClockwise = [...MATAF_WAYPOINTS].reverse();
  assert.equal(walkTawaf(fullClockwise).circuits, 0);
  assert.equal(walkTawaf(fullClockwise).wrong, true);
});

test('skipping a waypoint is flagged as wrong direction', () => {
  const skipped = [MATAF_WAYPOINTS[1], MATAF_WAYPOINTS[3]];
  const { wrong, circuits } = walkTawaf(skipped);
  assert.equal(wrong, true, 'jumping from waypoint 1 to waypoint 3 must be flagged');
  assert.equal(circuits, 0);
});

test('getting back on track after a wrong-direction flag clears the flag', () => {
  let state = createTawafTracker();
  let r = stepTawafTracker(state, MATAF_WAYPOINTS[11].x, MATAF_WAYPOINTS[11].z);
  assert.equal(r.wrongDirection, true);
  state = r.state;
  r = stepTawafTracker(state, MATAF_WAYPOINTS[1].x, MATAF_WAYPOINTS[1].z);
  assert.equal(r.wrongDirection, false, 'passing the expected waypoint clears the flag');
  assert.equal(r.state.nextIndex, 2);
});

test('positions far from the route do not advance the tracker', () => {
  const { circuits, state } = walkTawaf([
    { x: 40, z: 40 },
    { x: 0, z: 0 },
    { x: -30, z: 10 },
  ]);
  assert.equal(circuits, 0);
  assert.equal(state.passedCount, 0);
  assert.equal(state.nextIndex, 1);
});

test('two full loops complete two circuits', () => {
  const twoLoops = [...MATAF_WAYPOINTS, MATAF_WAYPOINTS[0], ...MATAF_WAYPOINTS.slice(1), MATAF_WAYPOINTS[0]];
  assert.equal(walkTawaf(twoLoops).circuits, 2);
});

test('distanceToMatafCircle is 0 on the route and grows off it', () => {
  const w = MATAF_WAYPOINTS[4];
  assert.ok(distanceToMatafCircle(w.x, w.z) < 0.01);
  assert.ok(Math.abs(distanceToMatafCircle(0, 0) - 16) < 0.01);
  assert.ok(distanceToMatafCircle(20, 0) - 4 < 0.01);
});

test('waypoint capture radius is smaller than half the waypoint spacing', () => {
  // Neighbouring waypoints are ~8.4 m apart; a 3 m radius cannot catch two.
  const spacing = Math.hypot(
    MATAF_WAYPOINTS[1].x - MATAF_WAYPOINTS[0].x,
    MATAF_WAYPOINTS[1].z - MATAF_WAYPOINTS[0].z,
  );
  assert.ok(WAYPOINT_CAPTURE_RADIUS_M * 2 < spacing);
});

test('Sa’i: Safa -> Marwah completes leg 1 from Safa, then Marwah -> Safa from Marwah', () => {
  let state = createSaiTracker();
  // Mid-corridor: no leg completes.
  let r = stepSaiTracker(state, 0, 0);
  assert.equal(r.legComplete, false);
  assert.equal(r.from, null);
  // Arriving at Marwah completes leg 1 from Safa.
  r = stepSaiTracker(state, 0, SAI_CORRIDOR.marwah.z);
  assert.equal(r.legComplete, true);
  assert.equal(r.from, 'safa');
  state = r.state;
  // Walking back to Safa completes leg 2 from Marwah.
  r = stepSaiTracker(state, 0, SAI_CORRIDOR.safa.z);
  assert.equal(r.legComplete, true);
  assert.equal(r.from, 'marwah');
});

test('Sa’i: standing at the starting end never completes a leg', () => {
  const state = createSaiTracker();
  const r = stepSaiTracker(state, 0, SAI_CORRIDOR.safa.z);
  assert.equal(r.legComplete, false, 'starting at Safa is not a completed leg');
});

test('Sa’i: reaching the far end while outside the corridor does not count', () => {
  const state = createSaiTracker();
  const r = stepSaiTracker(state, 30, SAI_CORRIDOR.marwah.z);
  assert.equal(r.legComplete, false, 'x = 30 is outside the 20 m corridor');
});

test('nextSaiTarget alternates Marwah / Safa by legs completed', () => {
  assert.equal(nextSaiTarget(0), 'marwah');
  assert.equal(nextSaiTarget(1), 'safa');
  assert.equal(nextSaiTarget(6), 'marwah');
});

test('Sa’i corridor geometry (v5): 180 m long, ends symmetric, green markers the middle third', () => {
  // Compressed learning model: real Masaa ~395 m, model 180 m (v5: up
  // from 120 m). The scenes, the 2D map, the trackers and the crowd all
  // read these values, so a change here must stay self-consistent.
  assert.equal(SAI_CORRIDOR.lengthM, 180);
  assert.equal(SAI_CORRIDOR.widthM, 20);
  assert.equal(SAI_CORRIDOR.safa.z, -90);
  assert.equal(SAI_CORRIDOR.marwah.z, 90);
  assert.equal(
    SAI_CORRIDOR.marwah.z - SAI_CORRIDOR.safa.z,
    SAI_CORRIDOR.lengthM,
    'ends must be exactly one corridor length apart',
  );
  assert.equal(
    SAI_CORRIDOR.safa.z + SAI_CORRIDOR.marwah.z,
    0,
    'corridor must be centred on the origin',
  );
  const { fromZ, toZ } = SAI_CORRIDOR.greenMarkers;
  assert.equal(fromZ, -30);
  assert.equal(toZ, 30);
  assert.equal(
    toZ - fromZ,
    SAI_CORRIDOR.lengthM / 3,
    'green-marker zone is the middle third',
  );
  assert.equal(fromZ + toZ, 0, 'green-marker zone must be centred');
});
