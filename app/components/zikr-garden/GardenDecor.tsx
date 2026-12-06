// GardenDecor — everything around the beds: stone stepping paths,
// flower beds (instanced blossoms on stems), round bushes, two wooden
// benches and three shade trees at the corners. All procedural.
'use client';

import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { GardenQuality } from './garden-view-types';
import { POND_POSITION } from './GardenPlots';

interface GardenDecorProps {
  quality: GardenQuality;
}

const FLOWER_COUNT: Record<GardenQuality, number> = {
  low: 40,
  medium: 90,
  high: 160,
};

const FLOWER_COLOURS = ['#e58bb1', '#f2c94c', '#f5f2ea', '#a78bda', '#e87a5d'];

/** Flower-bed rectangles [centreX, centreZ, halfWidth, halfDepth]. */
const FLOWER_BEDS: Array<[number, number, number, number]> = [
  [-14, -8.5, 3.5, 1.6],
  [14.5, 8.5, 3, 1.6],
  [-13.5, 9, 3, 1.6],
  [5, -11.5, 4, 1.5],
  [-3, 11.5, 4, 1.5],
  [17.5, -8.5, 2, 1.5],
];

const BUSHES: Array<[number, number, number, string]> = [
  [-19, -4, 1.5, '#3f7d3a'],
  [-19.5, 3, 1.2, '#4c8a42'],
  [19.5, -2, 1.4, '#3f7d3a'],
  [19, 4.5, 1.1, '#548c3e'],
  [-11, -12.5, 1.3, '#4c8a42'],
  [10.5, 12, 1.4, '#3f7d3a'],
  [17.5, 12.5, 1.2, '#548c3e'],
  [-16.5, 12.5, 1.1, '#4c8a42'],
];

const TREES: Array<[number, number, number]> = [
  [-19.5, -12, 1],
  [19.5, 11.5, 1.1],
  [-19, 12, 0.9],
];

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

function Bench({
  position,
  rotationY,
}: {
  position: [number, number, number];
  rotationY: number;
}) {
  const wood = '#8a6b48';
  const woodDark = '#6f5439';
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Seat. */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.1, 0.62]} />
        <meshStandardMaterial color={wood} roughness={0.85} />
      </mesh>
      {/* Backrest. */}
      <mesh position={[0, 0.95, -0.28]} rotation={[0.15, 0, 0]} castShadow>
        <boxGeometry args={[1.9, 0.5, 0.08]} />
        <meshStandardMaterial color={wood} roughness={0.85} />
      </mesh>
      {/* Legs. */}
      <mesh position={[-0.8, 0.27, 0]}>
        <boxGeometry args={[0.1, 0.55, 0.55]} />
        <meshStandardMaterial color={woodDark} roughness={0.9} />
      </mesh>
      <mesh position={[0.8, 0.27, 0]}>
        <boxGeometry args={[0.1, 0.55, 0.55]} />
        <meshStandardMaterial color={woodDark} roughness={0.9} />
      </mesh>
    </group>
  );
}

export default function GardenDecor({ quality }: GardenDecorProps) {
  const flowerCount = FLOWER_COUNT[quality];
  const headsRef = useRef<THREE.InstancedMesh>(null);
  const stemsRef = useRef<THREE.InstancedMesh>(null);

  const stones = useMemo(() => {
    const rand = mulberry32(77);
    const list: Array<{ x: number; z: number; r: number }> = [];
    for (let x = -14; x <= 14; x += 2) {
      list.push({ x: x + (rand() - 0.5) * 0.3, z: (rand() - 0.5) * 0.3, r: (rand() - 0.5) * 0.2 });
    }
    for (const px of [-4, 4]) {
      for (let z = -7.5; z <= 7.5; z += 2) {
        if (Math.abs(z) < 1.6) continue;
        list.push({ x: px + (rand() - 0.5) * 0.3, z: z + (rand() - 0.5) * 0.3, r: (rand() - 0.5) * 0.2 });
      }
    }
    return list;
  }, []);

  const flowers = useMemo(() => {
    const rand = mulberry32(20261207);
    const list: Array<{ x: number; z: number; s: number; c: string }> = [];
    for (let i = 0; i < flowerCount; i++) {
      const bed = FLOWER_BEDS[i % FLOWER_BEDS.length];
      const x = bed[0] + (rand() - 0.5) * 2 * bed[2];
      const z = bed[1] + (rand() - 0.5) * 2 * bed[3];
      // Keep flowers out of the pond rim.
      const dx = x - POND_POSITION[0];
      const dz = z - POND_POSITION[2];
      if (dx * dx + dz * dz < 4.4 * 4.4) continue;
      list.push({
        x,
        z,
        s: 0.8 + rand() * 0.5,
        c: FLOWER_COLOURS[Math.floor(rand() * FLOWER_COLOURS.length)],
      });
    }
    return list;
  }, [flowerCount]);

  useLayoutEffect(() => {
    const heads = headsRef.current;
    const stems = stemsRef.current;
    if (heads === null || stems === null) return;
    const dummy = new THREE.Object3D();
    const colour = new THREE.Color();
    flowers.forEach((f, i) => {
      dummy.position.set(f.x, 0.42 * f.s, f.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(f.s);
      dummy.updateMatrix();
      heads.setMatrixAt(i, dummy.matrix);
      heads.setColorAt(i, colour.set(f.c));
      dummy.position.set(f.x, 0.21 * f.s, f.z);
      dummy.scale.set(1, f.s, 1);
      dummy.updateMatrix();
      stems.setMatrixAt(i, dummy.matrix);
    });
    heads.count = flowers.length;
    stems.count = flowers.length;
    heads.instanceMatrix.needsUpdate = true;
    stems.instanceMatrix.needsUpdate = true;
    if (heads.instanceColor !== null) heads.instanceColor.needsUpdate = true;
  }, [flowers]);

  return (
    <group>
      {/* Stone stepping paths. */}
      {stones.map((s, i) => (
        <mesh
          key={i}
          position={[s.x, 0.045, s.z]}
          rotation={[0, s.r, 0]}
          receiveShadow
        >
          <boxGeometry args={[1.6, 0.09, 1.6]} />
          <meshStandardMaterial color="#c9c2b4" roughness={0.95} />
        </mesh>
      ))}

      {/* Flower beds: instanced stems + blossom heads. */}
      <instancedMesh
        ref={stemsRef}
        args={[undefined, undefined, flowerCount]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.02, 0.03, 0.42, 6]} />
        <meshStandardMaterial color="#4c8a42" roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={headsRef}
        args={[undefined, undefined, flowerCount]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </instancedMesh>

      {/* Round bushes. */}
      {BUSHES.map(([x, z, r, c], i) => (
        <mesh key={i} position={[x, r * 0.55, z]} scale={[1, 0.72, 1]} castShadow>
          <sphereGeometry args={[r, 14, 12]} />
          <meshStandardMaterial color={c} roughness={0.95} />
        </mesh>
      ))}

      {/* Benches: one by the pond, one facing the beds. */}
      <Bench position={[8.6, 0, -8.5]} rotationY={Math.PI / 2 + 0.5} />
      <Bench position={[-11.5, 0, 6.5]} rotationY={-Math.PI / 2 - 0.35} />

      {/* Corner shade trees (decor only — not selectable plants). */}
      {TREES.map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          <mesh position={[0, 1.3, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.24, 2.6, 8]} />
            <meshStandardMaterial color="#6f4e2e" roughness={0.9} />
          </mesh>
          <mesh position={[0, 3.2, 0]} castShadow>
            <sphereGeometry args={[1.7, 14, 12]} />
            <meshStandardMaterial color="#4d8a3f" roughness={0.9} />
          </mesh>
          <mesh position={[-1.1, 2.6, 0.3]} castShadow>
            <sphereGeometry args={[1.1, 12, 10]} />
            <meshStandardMaterial color="#43803a" roughness={0.9} />
          </mesh>
          <mesh position={[1.05, 2.7, -0.25]} castShadow>
            <sphereGeometry args={[1.05, 12, 10]} />
            <meshStandardMaterial color="#5a9a48" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
