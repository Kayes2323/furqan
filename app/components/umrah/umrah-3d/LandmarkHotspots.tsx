// LandmarkHotspots — tappable markers on the landmarks of the current
// scene. Clicking / tapping one calls onLandmarkSelect(id); the UI layer
// shows the landmark's information. A drag-look that ends on a marker is
// not treated as a tap.
'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { UmrahSceneId } from '../../../lib/umrah/types';
import { landmarksForScene } from '../../../lib/umrah/landmark-data';
import { pointerDragState } from './PilgrimController';

interface LandmarkHotspotsProps {
  scene: UmrahSceneId;
  reducedMotion: boolean;
  onLandmarkSelect: (landmarkId: string) => void;
}

const MARKER_GOLD = '#c9a227';

function Hotspot({
  id,
  position,
  reducedMotion,
  onLandmarkSelect,
}: {
  id: string;
  position: [number, number, number];
  reducedMotion: boolean;
  onLandmarkSelect: (landmarkId: string) => void;
}) {
  const ref = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    if (reducedMotion || !ref.current) return;
    const t = clock.getElapsedTime();
    const s = 1 + Math.sin(t * 2) * 0.12;
    ref.current.scale.set(s, s, s);
    ref.current.position.y = position[1] + Math.sin(t * 1.4) * 0.15;
  });
  const select = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (pointerDragState.movedPx > 8) return;
    onLandmarkSelect(id);
  };
  return (
    <group ref={ref} position={position}>
      <mesh
        onClick={select}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.38, 16, 16]} />
        <meshStandardMaterial
          color={MARKER_GOLD}
          roughness={0.25}
          metalness={0.7}
          emissive={MARKER_GOLD}
          emissiveIntensity={0.55}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.68, 24]} />
        <meshBasicMaterial color={MARKER_GOLD} transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function LandmarkHotspots({
  scene,
  reducedMotion,
  onLandmarkSelect,
}: LandmarkHotspotsProps) {
  const landmarks = landmarksForScene(scene);
  return (
    <group>
      {landmarks.map((l) => {
        // Kaaba marker floats above the roof; others float above their spot.
        const y = l.id === 'kaaba' ? 14.6 : Math.max(l.position.y + 1.4, 1.6);
        return (
          <Hotspot
            key={l.id}
            id={l.id}
            position={[l.position.x, y, l.position.z]}
            reducedMotion={reducedMotion}
            onLandmarkSelect={onLandmarkSelect}
          />
        );
      })}
    </group>
  );
}
