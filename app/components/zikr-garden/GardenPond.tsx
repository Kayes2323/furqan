// GardenPond — a small still pond in the garden's corner, ringed
// with stones and a few lily pads. Procedural only; the water is a
// simple shaded disc, no reflections that would cost the GPU.
'use client';

import { useMemo } from 'react';
import { POND_POSITION } from './GardenPlots';

const RIM_STONES = 18;

export default function GardenPond() {
  const [x, , z] = POND_POSITION;
  const stones = useMemo(
    () =>
      Array.from({ length: RIM_STONES }, (_, i) => {
        const a = (i / RIM_STONES) * Math.PI * 2;
        return {
          x: Math.cos(a) * 3.45,
          z: Math.sin(a) * 3.45,
          s: 0.85 + ((i * 37) % 10) / 25,
        };
      }),
    [],
  );

  return (
    <group position={[x, 0, z]}>
      {/* Water. */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.2, 40]} />
        <meshStandardMaterial
          color="#7fb8d4"
          roughness={0.15}
          metalness={0.1}
          transparent
          opacity={0.96}
        />
      </mesh>
      {/* Lily pads. */}
      <mesh position={[-0.9, 0.07, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.55, 20]} />
        <meshStandardMaterial color="#3f7d3a" roughness={0.9} />
      </mesh>
      <mesh position={[1.1, 0.07, -0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.45, 20]} />
        <meshStandardMaterial color="#4c8a42" roughness={0.9} />
      </mesh>
      <mesh position={[0.3, 0.07, 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.4, 20]} />
        <meshStandardMaterial color="#3f7d3a" roughness={0.9} />
      </mesh>
      {/* Stone rim. */}
      {stones.map((s, i) => (
        <mesh
          key={i}
          position={[s.x, 0.12, s.z]}
          scale={[s.s, 0.6 * s.s, s.s]}
          castShadow
        >
          <sphereGeometry args={[0.32, 10, 8]} />
          <meshStandardMaterial color="#a9a294" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
