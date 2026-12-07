// PilgrimController — first-person movement for the Umrah 3D scenes.
//
// WASD / arrow keys to walk, mouse or touch drag to look, double-click the
// canvas for pointer lock (Esc leaves it, as the browser provides). No
// jumping: Space does nothing. The camera can never pass through the Kaaba
// walls, the Hijr Ismail wall, the Masaa walls or the scene bounds.
//
// Route tracking runs here every frame through the pure functions in
// lib/umrah/route-tracking.ts: in the Mataf, passing all 12 waypoints in
// order and returning to the Black Stone alignment fires
// onTawafCircuitComplete (partial loops never count); in the Masaa,
// reaching the opposite end fires onSaiLegComplete(from). The counters
// themselves are only ever changed by the UI layer through the progress
// engine. Guided mode walks the route automatically; look still works.
'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { UmrahSceneId } from '../../../lib/umrah/types';
import {
  MATAF_RADIUS_M,
  HIJR_ISMAIL,
  SAI_CORRIDOR,
} from '../../../lib/umrah/umrah-route-data';
import {
  createTawafTracker,
  stepTawafTracker,
  createSaiTracker,
  stepSaiTracker,
  nextSaiTarget,
} from '../../../lib/umrah/route-tracking';
import { KAABA_HALF_EXTENTS } from './KaabaModel';

/** Joystick / touch movement input, written by TouchControls. */
export interface MovementInput {
  /** -1..1, +1 = forward. */
  moveY: number;
  /** -1..1, +1 = strafe right. */
  moveX: number;
}

export function createMovementInput(): MovementInput {
  return { moveX: 0, moveY: 0 };
}

/** How far (px) the pointer moved during the current drag. Landmark
 *  hotspots read this so a drag-look that ends on a marker is not treated
 *  as a tap. */
export const pointerDragState = { movedPx: 0 };

const EYE_HEIGHT_M = 1.7;
const WALK_SPEED_M_S = 1.6;
const REDUCED_WALK_SPEED_M_S = 1.1;
const GUIDE_SPEED_M_S = 1.4;
const REDUCED_GUIDE_SPEED_M_S = 0.9;
const PITCH_LIMIT_RAD = 0.9;

const START_POSITIONS: Record<
  UmrahSceneId,
  { x: number; z: number; yaw: number; pitch: number }
> = {
  // Mataf: outside the Tawaf circle (radius 24), at the Black Stone
  // alignment, facing the Kaaba (west) with the camera pitched up so the
  // whole Kaaba — gold band and door — fits the frame at the start. The
  // guided walk then eases the pilgrim onto the 16 m Tawaf circle.
  mataf: { x: 24, z: 0, yaw: Math.PI / 2, pitch: 0.18 },
  // Masaa: at Safa, facing Marwah (4 m inside the Safa end).
  masaa: { x: 0, z: SAI_CORRIDOR.safa.z + 4, yaw: Math.PI, pitch: 0 },
  // Haram plaza: south of the Kaaba, facing it, pitched up slightly so
  // the whole Kaaba is in frame from 55 m away.
  haram: { x: 0, z: 55, yaw: 0, pitch: 0.06 },
  // Dioramas: facing the platform from the south.
  miqat: { x: 0, z: 7, yaw: 0, pitch: 0 },
  halq: { x: 0, z: 7, yaw: 0, pitch: 0 },
};

interface PilgrimControllerProps {
  scene: UmrahSceneId;
  autoGuide: boolean;
  reducedMotion: boolean;
  movementInput: { current: MovementInput };
  /** Increment to teleport the pilgrim back to the scene start. */
  resetSignal: number;
  saiLegs: number;
  onTawafCircuitComplete: () => void;
  onSaiLegComplete: (from: 'safa' | 'marwah') => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Keep the pilgrim out of the Kaaba, out of the Hijr wall and inside the
 *  scene bounds. Returns the corrected position. */
function clampPosition(
  scene: UmrahSceneId,
  x: number,
  z: number,
): { x: number; z: number } {
  if (scene === 'mataf' || scene === 'haram') {
    const mx = KAABA_HALF_EXTENTS.x + 0.8;
    const mz = KAABA_HALF_EXTENTS.z + 0.8;
    if (Math.abs(x) < mx && Math.abs(z) < mz) {
      const px = mx - Math.abs(x);
      const pz = mz - Math.abs(z);
      if (px < pz) x = (x >= 0 ? 1 : -1) * mx;
      else z = (z >= 0 ? 1 : -1) * mz;
    }
    // Hijr Ismail wall: keep outside the whole arc disc (radius + margin).
    const dx = x - HIJR_ISMAIL.centre.x;
    const dz = z - HIJR_ISMAIL.centre.z;
    const d = Math.hypot(dx, dz);
    const minD = HIJR_ISMAIL.radiusM + 0.7;
    if (d < minD && d > 0.0001) {
      x = HIJR_ISMAIL.centre.x + (dx / d) * minD;
      z = HIJR_ISMAIL.centre.z + (dz / d) * minD;
    }
    const r = Math.hypot(x, z);
    const maxR = scene === 'mataf' ? 46 : 78;
    if (r > maxR) {
      x *= maxR / r;
      z *= maxR / r;
    }
  } else if (scene === 'masaa') {
    x = clamp(x, -SAI_CORRIDOR.widthM / 2 + 0.8, SAI_CORRIDOR.widthM / 2 - 0.8);
    z = clamp(z, SAI_CORRIDOR.safa.z - 1, SAI_CORRIDOR.marwah.z + 1);
  } else {
    const r = Math.hypot(x, z);
    if (r > 11) {
      x *= 11 / r;
      z *= 11 / r;
    }
  }
  return { x, z };
}

export default function PilgrimController({
  scene,
  autoGuide,
  reducedMotion,
  movementInput,
  resetSignal,
  saiLegs,
  onTawafCircuitComplete,
  onSaiLegComplete,
}: PilgrimControllerProps) {
  const gl = useThree((s) => s.gl);

  const posRef = useRef({ x: START_POSITIONS[scene].x, z: START_POSITIONS[scene].z });
  const yawRef = useRef(START_POSITIONS[scene].yaw);
  const pitchRef = useRef(0);
  /** Damped camera angles: the rendered camera eases towards the target
   *  yaw/pitch every frame (inertia), so drags and guided turns feel
   *  smooth instead of snapping. */
  const smoothYawRef = useRef(START_POSITIONS[scene].yaw);
  const smoothPitchRef = useRef(START_POSITIONS[scene].pitch);
  /** Smoothed walk input: the joystick/keys ease in and out instead of
   *  starting and stopping dead. */
  const smoothMoveRef = useRef({ x: 0, y: 0 });
  /** Extra look angle while guided mode steers the base yaw. */
  const lookOffsetRef = useRef(0);
  const keysRef = useRef<Set<string>>(new Set());
  const tawafRef = useRef(createTawafTracker());
  const saiRef = useRef(createSaiTracker());

  // Reset to the scene start when the scene changes or a reset is requested.
  useEffect(() => {
    const start = START_POSITIONS[scene];
    posRef.current = { x: start.x, z: start.z };
    yawRef.current = start.yaw;
    pitchRef.current = start.pitch;
    smoothYawRef.current = start.yaw;
    smoothPitchRef.current = start.pitch;
    smoothMoveRef.current = { x: 0, y: 0 };
    lookOffsetRef.current = 0;
    tawafRef.current = createTawafTracker();
    saiRef.current = createSaiTracker();
  }, [scene, resetSignal]);

  // Leaving guided mode folds the look offset into the base yaw.
  useEffect(() => {
    if (!autoGuide) {
      yawRef.current += lookOffsetRef.current;
      lookOffsetRef.current = 0;
    }
  }, [autoGuide]);

  // Keyboard: WASD + arrows. Space is swallowed — there is no jumping.
  useEffect(() => {
    const isEditable = (t: EventTarget | null) =>
      t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement;
    const down = (e: KeyboardEvent) => {
      if (isEditable(e.target)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        return;
      }
      if (e.code.startsWith('Arrow')) e.preventDefault();
      keysRef.current.add(e.code);
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // Pointer: drag to look; double-click for pointer lock (Esc exits).
  useEffect(() => {
    const el = gl.domElement;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const look = (dx: number, dy: number) => {
      if (autoGuide) {
        lookOffsetRef.current -= dx * 0.0035;
      } else {
        yawRef.current -= dx * 0.0035;
      }
      pitchRef.current = clamp(pitchRef.current - dy * 0.0035, -PITCH_LIMIT_RAD, PITCH_LIMIT_RAD);
    };
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      pointerDragState.movedPx = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      pointerDragState.movedPx += Math.abs(dx) + Math.abs(dy);
      look(dx, dy);
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onMouseMoveLocked = (e: MouseEvent) => {
      if (document.pointerLockElement === el) {
        look(e.movementX, e.movementY);
      }
    };
    const onDoubleClick = () => {
      el.requestPointerLock();
    };
    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    document.addEventListener('mousemove', onMouseMoveLocked);
    el.addEventListener('dblclick', onDoubleClick);
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mousemove', onMouseMoveLocked);
      el.removeEventListener('dblclick', onDoubleClick);
    };
  }, [gl, autoGuide]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    // The camera comes from the frame state (a plain callback value), and
    // uses YXZ order so yaw/pitch behave like a first-person view.
    const camera = state.camera;
    if (camera.rotation.order !== 'YXZ') camera.rotation.order = 'YXZ';
    const pos = posRef.current;
    const speed = reducedMotion ? REDUCED_WALK_SPEED_M_S : WALK_SPEED_M_S;
    const guideSpeed = reducedMotion ? REDUCED_GUIDE_SPEED_M_S : GUIDE_SPEED_M_S;

    if (autoGuide) {
      if (scene === 'mataf') {
        // Walk the 16 m circle counter-clockwise, easing onto it. The camera
        // looks at the midpoint between the next waypoint and the Kaaba
        // centre, so the Kaaba stays in frame while walking (it is on the
        // pilgrim's left) instead of facing only the direction of travel.
        const angle = Math.atan2(pos.z, pos.x);
        const targetAngle = angle - (guideSpeed / MATAF_RADIUS_M) * dt;
        const tx = MATAF_RADIUS_M * Math.cos(targetAngle);
        const tz = MATAF_RADIUS_M * Math.sin(targetAngle);
        stepTowards(pos, tx, tz, guideSpeed * dt);
        // Look at the midpoint between the next waypoint and the Kaaba
        // centre (0, 0), so the Kaaba stays in frame while walking.
        const lookDx = tx / 2 - pos.x;
        const lookDz = tz / 2 - pos.z;
        yawRef.current = Math.atan2(-lookDx, -lookDz);
        // Pitch up towards the Kaaba's mid-height so the gold band and
        // door stay in frame instead of only the black lower wall.
        const dist = Math.hypot(pos.x, pos.z);
        const targetPitch = clamp(Math.atan2(4.5, dist), 0.05, 0.38);
        pitchRef.current += (targetPitch - pitchRef.current) * Math.min(1, dt * 2);
      } else if (scene === 'masaa') {
        const target = nextSaiTarget(saiLegs) === 'marwah' ? SAI_CORRIDOR.marwah : SAI_CORRIDOR.safa;
        // Stop 4 m short of the end mound — exactly at the route tracker's
        // end-capture distance (SAI_END_CAPTURE_M), so the leg still counts
        // while the stepped mound, the gold end ring and the landmark
        // marker stay in frame instead of the camera ending nose-to-wall
        // with the mound.
        stepTowards(pos, 0, target.z + (target.z > 0 ? -4 : 4), guideSpeed * dt);
        yawRef.current = target.z > 0 ? Math.PI : 0;
      } else if (scene === 'haram') {
        // Walk gently towards the Mataf edge, then stand and look.
        const before = Math.hypot(pos.x, pos.z);
        stepTowards(pos, 0, 20, guideSpeed * dt);
        if (Math.hypot(pos.x, pos.z) < before) yawRef.current = 0;
        // Keep the Kaaba centred vertically while approaching it.
        const dist = Math.hypot(pos.x, pos.z);
        const targetPitch = clamp(Math.atan2(4.5, dist), 0.02, 0.3);
        pitchRef.current += (targetPitch - pitchRef.current) * Math.min(1, dt * 2);
      } else if (!reducedMotion) {
        // Dioramas: slow panoramic sweep that swings back and forth around
        // the start view, so the camera keeps showing the diorama instead
        // of rotating away to empty ground behind it.
        const t = state.clock.elapsedTime;
        yawRef.current =
          START_POSITIONS[scene].yaw + 0.45 * Math.sin(t * 0.12);
      }
    } else {
      const keys = keysRef.current;
      const fwd =
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
        (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) +
        movementInput.current.moveY;
      const strafe =
        (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) +
        movementInput.current.moveX;
      const yaw = yawRef.current;
      const smoothMove = smoothMoveRef.current;
      // Ease the walk input towards the target so starting, stopping and
      // joystick moves accelerate smoothly instead of jerking.
      const moveK = 1 - Math.exp(-dt * 8);
      smoothMove.x += (strafe - smoothMove.x) * moveK;
      smoothMove.y += (fwd - smoothMove.y) * moveK;
      let mx = -Math.sin(yaw) * smoothMove.y + Math.cos(yaw) * smoothMove.x;
      let mz = -Math.cos(yaw) * smoothMove.y - Math.sin(yaw) * smoothMove.x;
      const len = Math.hypot(mx, mz);
      if (len > 1) {
        mx /= len;
        mz /= len;
      }
      pos.x += mx * speed * dt;
      pos.z += mz * speed * dt;
    }

    const clamped = clampPosition(scene, pos.x, pos.z);
    pos.x = clamped.x;
    pos.z = clamped.z;

    camera.position.set(pos.x, EYE_HEIGHT_M, pos.z);
    // Damped look: the rendered camera eases towards the target yaw and
    // pitch (rate ~10/s), giving the view inertia without lagging the
    // route logic, which reads the undamped refs.
    const lookK = 1 - Math.exp(-dt * 10);
    const targetYaw = yawRef.current + lookOffsetRef.current;
    let yawDelta = targetYaw - smoothYawRef.current;
    yawDelta = Math.atan2(Math.sin(yawDelta), Math.cos(yawDelta));
    smoothYawRef.current += yawDelta * lookK;
    smoothPitchRef.current += (pitchRef.current - smoothPitchRef.current) * lookK;
    camera.rotation.y = smoothYawRef.current;
    camera.rotation.x = smoothPitchRef.current;
    camera.rotation.z = 0;

    // Route tracking — the only place circuits / legs are detected.
    if (scene === 'mataf') {
      const result = stepTawafTracker(tawafRef.current, pos.x, pos.z);
      tawafRef.current = result.state;
      if (result.circuitComplete) onTawafCircuitComplete();
    } else if (scene === 'masaa') {
      const result = stepSaiTracker(saiRef.current, pos.x, pos.z);
      saiRef.current = result.state;
      if (result.legComplete && result.from) onSaiLegComplete(result.from);
    }
  });

  return null;
}

/** Move `pos` towards (tx, tz) by at most `step` metres. */
function stepTowards(
  pos: { x: number; z: number },
  tx: number,
  tz: number,
  step: number,
) {
  const dx = tx - pos.x;
  const dz = tz - pos.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.0001) return;
  const s = Math.min(step, d);
  pos.x += (dx / d) * s;
  pos.z += (dz / d) * s;
}
