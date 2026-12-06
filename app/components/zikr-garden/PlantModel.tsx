// PlantModel — one garden plant as a procedural Three.js model.
// Growth stage 0–5 has a distinct shape (seed → sprout → young →
// growing → mature → complete); the transition between stages is a
// shape change only, no text, no numbers, no religious content — the
// plant is a visual progress marker.
//
// A gentle breeze sways the foliage (useFrame). Sway is off when
// `reducedMotion` is set or quality is low. Tapping / clicking the
// plant selects it through onSelect.
'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { GardenPlantView, GrowthStageIndex } from './garden-view-types';

interface PlantModelProps {
  plant: GardenPlantView;
  position: [number, number, number];
  selected: boolean;
  sway: boolean;
  onSelect: (id: string) => void;
}

const LEAF_GREENS = ['#4d8a3f', '#5a9a48', '#43803a'];
const TRUNK = '#7a5230';
const SOIL = '#5d4128';
const SEED = '#3d2b1a';

/** Stable small variation per plant so the six plants do not look
 *  like clones of each other. */
function hashSeed(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

function Leaf({
  position,
  rotation,
  scale = 1,
  color,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  color: string;
}) {
  return (
    <mesh position={position} rotation={rotation} scale={[0.34 * scale, 0.07 * scale, 0.18 * scale]} castShadow>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  );
}

function Blossom({
  position,
  color,
  size = 0.11,
}: {
  position: [number, number, number];
  color: string;
  size?: number;
}) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[size, 10, 8]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  );
}

function CanopyBall({
  position,
  radius,
  color,
}: {
  position: [number, number, number];
  radius: number;
  color: string;
}) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[radius, 14, 12]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}

export default function PlantModel({
  plant,
  position,
  selected,
  sway,
  onSelect,
}: PlantModelProps) {
  const foliageRef = useRef<THREE.Group>(null);
  const { leaf, leafDark, phase } = useMemo(() => {
    const h = hashSeed(plant.id);
    return {
      leaf: LEAF_GREENS[h % LEAF_GREENS.length],
      leafDark: LEAF_GREENS[(h + 1) % LEAF_GREENS.length],
      phase: (h % 100) / 100 * Math.PI * 2,
    };
  }, [plant.id]);

  const stage: GrowthStageIndex = plant.stage;

  useFrame(({ clock }) => {
    const g = foliageRef.current;
    if (g === null || !sway) return;
    const t = clock.getElapsedTime();
    g.rotation.z = Math.sin(t * 0.8 + phase) * 0.025;
    g.rotation.x = Math.cos(t * 0.6 + phase) * 0.015;
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(plant.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Soil mound — present at every stage. */}
      <mesh position={[0, 0.06, 0]} scale={[1, 0.35, 1]} receiveShadow>
        <sphereGeometry args={[0.62, 16, 12]} />
        <meshStandardMaterial color={SOIL} roughness={1} />
      </mesh>

      {/* Selection ring at the base. */}
      {selected && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.85, 1.05, 40]} />
          <meshBasicMaterial color={plant.accent} transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
      )}

      <group ref={foliageRef}>
        {stage === 0 && (
          <>
            {/* Seed, half-buried. */}
            <mesh position={[0, 0.16, 0]} scale={[1, 0.7, 1]} castShadow>
              <sphereGeometry args={[0.16, 12, 10]} />
              <meshStandardMaterial color={SEED} roughness={0.9} />
            </mesh>
            <mesh position={[0.3, 0.1, 0.18]} scale={[1, 0.6, 1]}>
              <sphereGeometry args={[0.09, 8, 8]} />
              <meshStandardMaterial color="#8a8378" roughness={1} />
            </mesh>
            <mesh position={[-0.28, 0.1, -0.15]} scale={[1, 0.6, 1]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial color="#8a8378" roughness={1} />
            </mesh>
          </>
        )}

        {stage === 1 && (
          <>
            {/* Sprout: short stem, two first leaves. */}
            <mesh position={[0, 0.28, 0]} castShadow>
              <cylinderGeometry args={[0.03, 0.045, 0.42, 8]} />
              <meshStandardMaterial color={leaf} roughness={0.8} />
            </mesh>
            <Leaf position={[-0.2, 0.48, 0]} rotation={[0, 0, 0.7]} color={leaf} />
            <Leaf position={[0.2, 0.48, 0]} rotation={[0, 0, -0.7]} color={leaf} />
          </>
        )}

        {stage === 2 && (
          <>
            {/* Young plant: taller stem, leaves all round, top bud. */}
            <mesh position={[0, 0.5, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.06, 0.9, 8]} />
              <meshStandardMaterial color={leafDark} roughness={0.8} />
            </mesh>
            <Leaf position={[-0.3, 0.62, 0]} rotation={[0, 0, 0.7]} color={leaf} />
            <Leaf position={[0.3, 0.62, 0]} rotation={[0, 0, -0.7]} color={leaf} />
            <Leaf position={[0, 0.78, -0.3]} rotation={[0.7, 0, 0]} color={leafDark} />
            <Leaf position={[0, 0.78, 0.3]} rotation={[-0.7, 0, 0]} color={leafDark} />
            <Blossom position={[0, 1.0, 0]} color={leaf} size={0.09} />
          </>
        )}

        {stage === 3 && (
          <>
            {/* Growing: a real trunk and a small canopy with first buds. */}
            <mesh position={[0, 0.75, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.1, 1.4, 8]} />
              <meshStandardMaterial color={TRUNK} roughness={0.9} />
            </mesh>
            <CanopyBall position={[0, 1.7, 0]} radius={0.55} color={leaf} />
            <CanopyBall position={[-0.42, 1.45, 0.15]} radius={0.42} color={leafDark} />
            <CanopyBall position={[0.42, 1.5, -0.12]} radius={0.4} color={leafDark} />
            <Blossom position={[0.3, 2.05, 0.3]} color={plant.accent} size={0.09} />
            <Blossom position={[-0.35, 1.9, -0.25]} color={plant.accent} size={0.09} />
            <Blossom position={[0, 2.25, 0]} color={plant.accent} size={0.09} />
          </>
        )}

        {(stage === 4 || stage === 5) && (
          <>
            {/* Mature / Complete: full trunk and a broad canopy. */}
            <mesh position={[0, stage === 5 ? 1.0 : 0.9, 0]} castShadow>
              <cylinderGeometry
                args={[0.08, 0.13, stage === 5 ? 1.9 : 1.7, 8]}
              />
              <meshStandardMaterial color={TRUNK} roughness={0.9} />
            </mesh>
            <CanopyBall position={[0, 2.15, 0]} radius={stage === 5 ? 0.85 : 0.75} color={leaf} />
            <CanopyBall position={[-0.6, 1.85, 0.2]} radius={stage === 5 ? 0.6 : 0.55} color={leafDark} />
            <CanopyBall position={[0.6, 1.9, -0.15]} radius={stage === 5 ? 0.6 : 0.55} color={leafDark} />
            <CanopyBall position={[0.15, 2.5, -0.3]} radius={stage === 5 ? 0.55 : 0.48} color={leaf} />
            <CanopyBall position={[-0.1, 1.95, 0.55]} radius={stage === 5 ? 0.5 : 0.45} color={leafDark} />
            <Blossom position={[0.5, 2.5, 0.45]} color={plant.accent} />
            <Blossom position={[-0.55, 2.3, 0.35]} color={plant.accent} />
            <Blossom position={[0.1, 2.9, 0.1]} color={plant.accent} />
            <Blossom position={[0.75, 2.0, -0.35]} color={plant.accent} />
            <Blossom position={[-0.7, 1.9, -0.4]} color={plant.accent} />
            <Blossom position={[0.3, 2.2, 0.7]} color={plant.accent} />
            {stage === 5 && (
              <>
                {/* Complete: extra blossoms and a soft golden ring. */}
                <Blossom position={[-0.2, 2.7, 0.5]} color={plant.accent} size={0.13} />
                <Blossom position={[0.65, 2.55, 0.1]} color={plant.accent} size={0.13} />
                <Blossom position={[-0.5, 2.5, -0.5]} color={plant.accent} size={0.13} />
                <Blossom position={[0, 2.35, -0.75]} color={plant.accent} size={0.13} />
                <Blossom position={[0.85, 2.25, 0.3]} color={plant.accent} size={0.13} />
                <Blossom position={[-0.85, 2.1, 0.15]} color={plant.accent} size={0.13} />
                <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[1.15, 1.28, 48]} />
                  <meshBasicMaterial color="#d9a441" transparent opacity={0.75} side={THREE.DoubleSide} />
                </mesh>
              </>
            )}
          </>
        )}
      </group>
    </group>
  );
}
