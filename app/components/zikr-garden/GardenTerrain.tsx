// GardenTerrain — the lawn: a green ground plane with a few darker
// lawn patches and instanced grass tufts. Grass count follows quality.
// Tufts never grow on the plots, the stone paths or the pond edge.
'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { GardenQuality } from './garden-view-types';
import { PLOT_POSITIONS, POND_POSITION } from './GardenPlots';

interface GardenTerrainProps {
  quality: GardenQuality;
}

const GRASS_COUNT: Record<GardenQuality, number> = {
  low: 300,
  medium: 800,
  high: 1500,
};

/** Deterministic pseudo-random generator so the lawn is identical on
 *  every render and every device. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GRASS_GREENS = ['#5d9a48', '#6aa854', '#548c3e', '#77b25e'];

function isPlantable(x: number, z: number): boolean {
  // Keep the plot beds clear.
  for (const [px, pz] of PLOT_POSITIONS) {
    if (Math.abs(x - px) < 2.3 && Math.abs(z - pz) < 1.9) return false;
  }
  // Keep the stone paths clear.
  if (Math.abs(z) < 1.35 && Math.abs(x) < 15.5) return false;
  if ((Math.abs(x - 4) < 1.35 || Math.abs(x + 4) < 1.35) && Math.abs(z) < 8.5) return false;
  // Keep the pond and its stone rim clear.
  const dx = x - POND_POSITION[0];
  const dz = z - POND_POSITION[2];
  if (dx * dx + dz * dz < 4.6 * 4.6) return false;
  return true;
}

const LAWN_PATCHES: Array<[number, number, number]> = [
  [-13, -11, 4.5],
  [13.5, 9.5, 4],
  [-14.5, 10, 3.5],
  [7, 12, 3.8],
  [-6, -11.5, 3.2],
];

export default function GardenTerrain({ quality }: GardenTerrainProps) {
  const count = GRASS_COUNT[quality];
  const grassRef = useRef<THREE.InstancedMesh>(null);

  const grassGeo = useMemo(() => new THREE.ConeGeometry(0.09, 0.55, 5), []);
  const spots = useMemo(() => {
    const rand = mulberry32(20261207);
    const list: Array<{ x: number; z: number; s: number; r: number; c: string }> = [];
    let guard = 0;
    while (list.length < count && guard < count * 12) {
      guard += 1;
      const x = (rand() - 0.5) * 44;
      const z = (rand() - 0.5) * 30;
      if (!isPlantable(x, z)) continue;
      list.push({
        x,
        z,
        s: 0.7 + rand() * 0.9,
        r: rand() * Math.PI,
        c: GRASS_GREENS[Math.floor(rand() * GRASS_GREENS.length)],
      });
    }
    return list;
  }, [count]);

  useLayoutEffect(() => {
    const mesh = grassRef.current;
    if (mesh === null) return;
    const dummy = new THREE.Object3D();
    const colour = new THREE.Color();
    spots.forEach((s, i) => {
      dummy.position.set(s.x, 0.26 * s.s, s.z);
      dummy.rotation.set(0, s.r, 0);
      dummy.scale.setScalar(s.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, colour.set(s.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor !== null) mesh.instanceColor.needsUpdate = true;
  }, [spots]);

  return (
    <group>
      {/* Lawn. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[46, 32]} />
        <meshStandardMaterial color="#6da054" roughness={1} />
      </mesh>
      {/* Slightly darker lawn patches for depth. */}
      {LAWN_PATCHES.map(([x, z, r], i) => (
        <mesh
          key={i}
          position={[x, 0.01, z]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <circleGeometry args={[r, 24]} />
          <meshStandardMaterial color="#63954d" roughness={1} />
        </mesh>
      ))}
      {/* Instanced grass tufts. */}
      <instancedMesh
        ref={grassRef}
        args={[undefined, undefined, count]}
        geometry={grassGeo}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={1} />
      </instancedMesh>
    </group>
  );
}
