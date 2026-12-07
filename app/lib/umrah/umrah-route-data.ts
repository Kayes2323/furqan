// Umrah Journey — route geometry shared by the 2D map, the 3D scenes and
// the unit tests, so all three can never disagree about direction or counts.
//
// Coordinate convention (top view, Kaaba centre = origin, north up):
//   x = east, z = south, angles measured with atan2(z, x).
//   A Tawaf circuit is COUNTER-CLOCKWISE as seen from above (north up).
//   From the Black Stone (east side) that means heading NORTH first, with
//   the Kaaba on the pilgrim's LEFT. In this convention (z = south) that is
//   a DECREASING angle: 0 -> -2π. The 3D Mataf scene MUST move the pilgrim
//   through MATAF_WAYPOINTS in order.

export interface Waypoint {
  x: number;
  z: number;
  /** Radians, atan2(z, x). Monotonically increasing along the route. */
  angle: number;
  labelBn?: string;
}

/** Tawaf route: 12 waypoints on a circle of radius 16 m around the Kaaba
 *  centre. Kaaba footprint is 12.86 x 11.03 m (half-diagonal ~8.5 m), so a
 *  16 m radius keeps the pilgrim outside the walls with a clear margin, and
 *  keeps the required clearance from the Hijr Ismail wall on the north-west
 *  side (see the Hijr test). */
export const MATAF_RADIUS_M = 16;
export const MATAF_WAYPOINT_COUNT = 12;

function waypoint(angle: number, radius: number): Waypoint {
  return {
    x: Number((radius * Math.cos(angle)).toFixed(3)),
    z: Number((radius * Math.sin(angle)).toFixed(3)),
    angle: Number(angle.toFixed(4)),
  };
}

export const MATAF_WAYPOINTS: Waypoint[] = Array.from(
  { length: MATAF_WAYPOINT_COUNT },
  (_, i) => waypoint(-(i / MATAF_WAYPOINT_COUNT) * Math.PI * 2, MATAF_RADIUS_M),
);

/** Black Stone alignment: the start/finish line of every circuit, at angle 0
 *  (east side). A circuit is counted ONLY when the pilgrim returns here after
 *  passing all waypoints in order. */
export const BLACK_STONE_ALIGNMENT: Waypoint = { ...MATAF_WAYPOINTS[0], labelBn: 'হাজরে আসওয়াদ' };

/** Hijr Ismail: a low semi-circular wall on the north-west side of the Kaaba.
 *  Its centre is offset from the Kaaba centre; the Tawaf route MUST pass
 *  outside it — never through it as a shortcut. */
export const HIJR_ISMAIL = {
  /** Centre of the Hijr arc, metres from Kaaba centre. */
  centre: { x: -5.5, z: -7.5 },
  /** Outer radius of the Hijr wall, metres. */
  radiusM: 4.5,
  /** Minimum clearance the route must keep from the Hijr centre. */
  minRouteClearanceM: 6.5,
};

/** Maqam Ibrahim marker position (east of the Kaaba, inside the Mataf). */
export const MAQAM_IBRAHIM = { x: 8.5, z: 2.5 };

/** Rukn al-Yamani (Yemeni Corner) — south-west corner of the Kaaba
 *  (half-extents 6.43 x 5.515 m). */
export const RUKN_YAMANI = { x: -6.43, z: 5.515 };

/** Sa'i corridor: Safa at z = -90, Marwah at z = +90, straight corridor
 *  along x = 0. One-way legs alternate; leg 1 Safa -> Marwah, leg 7 ends at
 *  Marwah. Green-marker section (men's brisk-walk zone) is the middle third.
 *  The real Masaa is about 395 m; this is a compressed 180 m learning
 *  model (v5: lengthened from 120 m — a 50% longer walk, still practical
 *  for a lesson; the guided camera covers a leg in ~2 minutes). Route
 *  data, counters and tests all read these values, never a hard-coded
 *  length, so the scenes, the 2D map and the trackers stay in agreement. */
export const SAI_CORRIDOR = {
  lengthM: 180,
  widthM: 20,
  safa: { x: 0, z: -90 },
  marwah: { x: 0, z: 90 },
  /** Green-marker section: z from -30 to +30 (middle third of the corridor). */
  greenMarkers: { fromZ: -30, toZ: 30 },
};

export const SAI_TOTAL_LEGS = 7;
export const TAWAF_TOTAL_CIRCUITS = 7;

/** Returns true when the waypoint angles decrease monotonically (counter-
 *  clockwise as seen from above, north up, in the x=east / z=south
 *  convention). A genuine CCW step is a small negative delta. Used by tests
 *  and by the 3D scene to validate the route direction. */
export function isCounterClockwise(angles: number[]): boolean {
  if (angles.length < 3) return false;
  let prev = angles[0];
  for (let i = 1; i < angles.length; i++) {
    let delta = angles[i] - prev;
    // Normalise to (-π, π]; a genuine CCW step is a small negative delta.
    while (delta <= -Math.PI) delta += Math.PI * 2;
    while (delta > Math.PI) delta -= Math.PI * 2;
    if (delta >= 0) return false;
    prev = angles[i];
  }
  return true;
}

/** Shortest distance from a point to the Hijr Ismail centre. */
export function distanceToHijr(x: number, z: number): number {
  const dx = x - HIJR_ISMAIL.centre.x;
  const dz = z - HIJR_ISMAIL.centre.z;
  return Math.sqrt(dx * dx + dz * dz);
}
