// HaramArchitecture — the Grand Mosque courtyard around the Mataf:
// marble floor, surrounding arcade with columns, simple minarets, sky and
// sun. All geometry is procedural; no downloaded models or images.
'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

export type HaramQuality = 'low' | 'medium' | 'high';

interface HaramArchitectureProps {
  quality: HaramQuality;
  /** Radius of the marble floor, metres. */
  floorRadius?: number;
  showArcade?: boolean;
  showMinarets?: boolean;
}

const MARBLE = '#e9e6dd';
const MARBLE_DARK = '#d5d1c6';
const COLUMN = '#f2efe7';

export default function HaramArchitecture({
  quality,
  floorRadius = 55,
  showArcade = true,
  showMinarets = true,
}: HaramArchitectureProps) {
  const columnCount = quality === 'low' ? 12 : 24;
  const columns = useMemo(
    () =>
      Array.from({ length: columnCount }, (_, i) => {
        const a = (i / columnCount) * Math.PI * 2;
        return { x: 48 * Math.cos(a), z: 48 * Math.sin(a) };
      }),
    [columnCount],
  );
  const minarets: Array<[number, number]> = [
    [46, 46],
    [-46, 46],
    [46, -46],
    [-46, -46],
  ];

  return (
    <group>
      {/* Sky and fog are set on the scene itself by SceneBackdrop in
          UmrahCanvasClient (a <color attach="background"> nested in a
          group never reaches the scene). */}
      <ambientLight intensity={0.65} />
      <directionalLight
        position={[50, 70, 25]}
        intensity={1.6}
        castShadow={quality !== 'low'}
        shadow-mapSize-width={quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={quality === 'high' ? 2048 : 1024}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
        shadow-camera-far={220}
      />

      {/* Marble floor. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[floorRadius, 64]} />
        <meshStandardMaterial color={MARBLE} roughness={0.35} />
      </mesh>
      {/* Subtle darker ring marking the Mataf area. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <ringGeometry args={[30, 30.6, 64]} />
        <meshStandardMaterial color={MARBLE_DARK} roughness={0.4} />
      </mesh>

      {showArcade && (
        <group>
          {columns.map((c, i) => (
            <mesh key={i} position={[c.x, 4, c.z]} castShadow>
              <cylinderGeometry args={[0.55, 0.65, 8, 12]} />
              <meshStandardMaterial color={COLUMN} roughness={0.4} />
            </mesh>
          ))}
          {/* Arcade roof ring. */}
          <mesh position={[0, 8.6, 0]} castShadow>
            <cylinderGeometry args={[49.5, 49.5, 1.1, 64, 1, true]} />
            <meshStandardMaterial color={MARBLE_DARK} roughness={0.5} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}

      {showMinarets &&
        minarets.map(([x, z], i) => (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 13, 0]} castShadow>
              <cylinderGeometry args={[1.1, 1.4, 26, 12]} />
              <meshStandardMaterial color={COLUMN} roughness={0.45} />
            </mesh>
            <mesh position={[0, 19, 0]} castShadow>
              <cylinderGeometry args={[1.9, 1.9, 0.6, 12]} />
              <meshStandardMaterial color={MARBLE_DARK} roughness={0.45} />
            </mesh>
            <mesh position={[0, 28, 0]} castShadow>
              <coneGeometry args={[1.3, 4.5, 12]} />
              <meshStandardMaterial color="#c9a227" roughness={0.3} metalness={0.7} />
            </mesh>
          </group>
        ))}
    </group>
  );
}
