// Umrah Journey — pure route-tracking logic for the 3D scenes.
//
// The 3D pilgrim controller feeds the pilgrim's (x, z) position into these
// functions every frame; they decide, with no I/O and no React, whether a
// waypoint was passed, a circuit/leg is complete, or the pilgrim is going
// the wrong way. Counters themselves are only ever changed through the
// progress engine (recordTawafCircuit / recordSaiLeg) by the UI layer.
//
// Tawaf: MATAF_WAYPOINTS must be passed in order (counter-clockwise, angles
// decreasing). A circuit counts ONLY when the pilgrim returns to the Black
// Stone alignment (waypoint 0) after passing all 12 waypoints in order.
// Partial loops never count. The route never goes through Hijr Ismail —
// see distanceToHijr in umrah-route-data.ts.
// Sa'i: legs alternate Safa -> Marwah -> Safa ... Leg 1 starts at Safa.

import {
  MATAF_WAYPOINTS,
  MATAF_WAYPOINT_COUNT,
  SAI_CORRIDOR,
} from './umrah-route-data.ts';

/** How close (metres) the pilgrim must come to a waypoint for it to count. */
export const WAYPOINT_CAPTURE_RADIUS_M = 3;

/** How close (metres, along z) the pilgrim must come to a Sa'i end. */
export const SAI_END_CAPTURE_M = 4;

export type SaiEnd = 'safa' | 'marwah';

// ---------------------------------------------------------------- Tawaf ---

export interface TawafTrackerState {
  /** Index of the next waypoint the pilgrim must pass (0..11). Starts at 1:
   *  waypoint 0 is the start/finish line, not a waypoint to "pass" first. */
  nextIndex: number;
  /** Waypoints passed in order in the current circuit (0..12). */
  passedCount: number;
  /** True while the pilgrim is off the correct order (wrong direction or a
   *  skipped waypoint). Clears as soon as they pass the expected waypoint. */
  wrongDirection: boolean;
}

export function createTawafTracker(): TawafTrackerState {
  return { nextIndex: 1, passedCount: 0, wrongDirection: false };
}

export interface TawafStepResult {
  state: TawafTrackerState;
  /** True only on the frame the pilgrim returns to the start line after a
   *  full ordered loop. */
  circuitComplete: boolean;
  wrongDirection: boolean;
}

function nearestWaypoint(x: number, z: number): { index: number; distanceM: number } {
  let bestIndex = -1;
  let bestSq = Infinity;
  for (let i = 0; i < MATAF_WAYPOINT_COUNT; i++) {
    const dx = x - MATAF_WAYPOINTS[i].x;
    const dz = z - MATAF_WAYPOINTS[i].z;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestSq) {
      bestSq = dSq;
      bestIndex = i;
    }
  }
  return { index: bestIndex, distanceM: Math.sqrt(bestSq) };
}

/** Advance the Tawaf tracker by one pilgrim position. Pure — returns the
 *  next state plus whether a circuit completed on this step. */
export function stepTawafTracker(
  state: TawafTrackerState,
  x: number,
  z: number,
): TawafStepResult {
  const { index, distanceM } = nearestWaypoint(x, z);
  if (index < 0 || distanceM > WAYPOINT_CAPTURE_RADIUS_M) {
    return { state, circuitComplete: false, wrongDirection: state.wrongDirection };
  }
  if (index === state.nextIndex) {
    if (state.nextIndex === 0) {
      // Back at the Black Stone alignment after all 12 waypoints: one
      // complete circuit. Fresh tracker for the next circuit.
      return {
        state: createTawafTracker(),
        circuitComplete: true,
        wrongDirection: false,
      };
    }
    return {
      state: {
        nextIndex: (state.nextIndex + 1) % MATAF_WAYPOINT_COUNT,
        passedCount: state.passedCount + 1,
        wrongDirection: false,
      },
      circuitComplete: false,
      wrongDirection: false,
    };
  }
  // Lingering on the waypoint just passed is not an error — ignore it.
  const prevIndex = (state.nextIndex + MATAF_WAYPOINT_COUNT - 1) % MATAF_WAYPOINT_COUNT;
  if (index === prevIndex) {
    return { state, circuitComplete: false, wrongDirection: state.wrongDirection };
  }
  // Any other waypoint reached out of order: wrong direction, or a
  // waypoint was skipped. Flag it; the tracker keeps waiting for the
  // expected waypoint so the pilgrim can get back on track.
  return {
    state: { ...state, wrongDirection: true },
    circuitComplete: false,
    wrongDirection: true,
  };
}

/** Distance (metres) from the ideal 16 m Tawaf circle. 0 = on the route. */
export function distanceToMatafCircle(x: number, z: number): number {
  return Math.abs(Math.hypot(x, z) - MATAF_WAYPOINTS[0].x);
}

// ------------------------------------------------------------------ Sa'i ---

export interface SaiTrackerState {
  /** The end the pilgrim is currently at (where the last leg ended). Sa'i
   *  always starts at Safa. */
  atEnd: SaiEnd;
}

export function createSaiTracker(): SaiTrackerState {
  return { atEnd: 'safa' };
}

export interface SaiStepResult {
  state: SaiTrackerState;
  /** True only on the frame the pilgrim reaches the opposite end. */
  legComplete: boolean;
  /** The end this leg started from, or null when no leg completed. */
  from: SaiEnd | null;
}

/** Advance the Sa'i tracker by one pilgrim position. Pure. */
export function stepSaiTracker(state: SaiTrackerState, x: number, z: number): SaiStepResult {
  const target: SaiEnd = state.atEnd === 'safa' ? 'marwah' : 'safa';
  const targetPoint = target === 'safa' ? SAI_CORRIDOR.safa : SAI_CORRIDOR.marwah;
  const insideCorridor = Math.abs(x) <= SAI_CORRIDOR.widthM / 2;
  const nearEnd = Math.abs(z - targetPoint.z) <= SAI_END_CAPTURE_M;
  if (insideCorridor && nearEnd) {
    return { state: { atEnd: target }, legComplete: true, from: state.atEnd };
  }
  return { state, legComplete: false, from: null };
}

/** The end the next Sa'i leg must head towards, given legs already done. */
export function nextSaiTarget(saiLegs: number): SaiEnd {
  return saiLegs % 2 === 0 ? 'marwah' : 'safa';
}
