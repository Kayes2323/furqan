// GardenCamera — the garden's camera: a fixed near-isometric angle
// (no free rotation in this first release), limited smooth panning,
// pinch zoom on mobile and wheel zoom on desktop, all through
// drei's OrbitControls. `resetSignal` restores the starting view.
'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export const GARDEN_CAMERA_HOME: [number, number, number] = [17, 19, 17];
export const GARDEN_CAMERA_TARGET: [number, number, number] = [0, 0.5, 0];

/** On a narrow portrait screen the garden is wider than the view, so
 *  the starting camera pulls back to fit the whole garden. */
export const GARDEN_CAMERA_HOME_PORTRAIT: [number, number, number] = [
  23, 25, 23,
];

/** Pan is clamped so the garden never slides out of view. */
const PAN_LIMIT_X = 9;
const PAN_LIMIT_Z = 7;

interface GardenCameraProps {
  resetSignal: number;
  homePosition?: [number, number, number];
}

export default function GardenCamera({
  resetSignal,
  homePosition = GARDEN_CAMERA_HOME,
}: GardenCameraProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const camera = useThree((s) => s.camera);
  const firstRender = useRef(true);

  // Reset to the starting angle when the parent asks (Reset Camera
  // button). Skipped on mount — the camera already starts there.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const controls = controlsRef.current;
    if (controls === null) return;
    camera.position.set(...homePosition);
    controls.target.set(...GARDEN_CAMERA_TARGET);
    controls.update();
  }, [resetSignal, camera, homePosition]);

  // Keep panning inside the garden bounds.
  useFrame(() => {
    const controls = controlsRef.current;
    if (controls === null) return;
    controls.target.x = Math.max(-PAN_LIMIT_X, Math.min(PAN_LIMIT_X, controls.target.x));
    controls.target.z = Math.max(-PAN_LIMIT_Z, Math.min(PAN_LIMIT_Z, controls.target.z));
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={GARDEN_CAMERA_TARGET}
      enableRotate={false}
      enableDamping
      dampingFactor={0.08}
      enablePan
      enableZoom
      minDistance={13}
      maxDistance={36}
      minPolarAngle={0.85}
      maxPolarAngle={1.08}
      panSpeed={0.7}
      zoomSpeed={0.8}
    />
  );
}
