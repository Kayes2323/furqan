// MasaaRoute — the visible Sa'i path in the corridor: a centre line, the
// green-marker section (z -20..+20, the middle third), direction arrows
// pointing towards the end of the current leg, and gold markers at Safa
// and Marwah.
'use client';

import { useMemo } from 'react';
import { SAI_CORRIDOR, SAI_TOTAL_LEGS } from '../../../lib/umrah/umrah-route-data';
import { nextSaiTarget } from '../../../lib/umrah/route-tracking';

export type SaiHeading = 'toMarwah' | 'toSafa';

interface MasaaRouteProps {
  heading: SaiHeading;
  /** Completed Sa'i legs (0–7) — shown as filled pips along the corridor. */
  legs: number;
}

const GREEN = '#2e7d5b';
const GOLD = '#c9a227';

function DirectionArrow({ z, heading }: { z: number; heading: SaiHeading }) {
  // Cone points +Z after rotation.x = PI/2; flip it for the Safa heading.
  return (
    <group position={[0, 0.18, z]} rotation={[0, heading === 'toMarwah' ? 0 : Math.PI, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.5, 1.3, 4]} />
        <meshStandardMaterial color={GREEN} roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function MasaaRoute({ heading, legs }: MasaaRouteProps) {
  const arrowZs = useMemo(() => [-45, -30, -10, 10, 30, 45], []);
  const greenLength = SAI_CORRIDOR.greenMarkers.toZ - SAI_CORRIDOR.greenMarkers.fromZ;
  const greenCentre =
    (SAI_CORRIDOR.greenMarkers.fromZ + SAI_CORRIDOR.greenMarkers.toZ) / 2;
  const doneLegs = Math.max(0, Math.min(legs, SAI_TOTAL_LEGS));
  // The end the current leg heads towards — its ring glows brighter.
  const targetEnd = nextSaiTarget(legs);
  return (
    <group>
      {/* Centre line along the corridor. */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.4, 0.03, SAI_CORRIDOR.lengthM]} />
        <meshStandardMaterial color="#b9c4bd" roughness={0.5} />
      </mesh>

      {/* Green-marker section: the men's brisk-walk zone in the middle
          third. A wide glowing green floor band on both sides of the
          corridor, bright green lights on both walls, and a green light
          strip along the ceiling — so the zone reads clearly from any
          point in the corridor. */}
      {[-6.5, 6.5].map((x) => (
        <mesh key={x} position={[x, 0.03, greenCentre]}>
          <boxGeometry args={[2.6, 0.03, greenLength]} />
          <meshStandardMaterial
            color={GREEN}
            roughness={0.4}
            emissive={GREEN}
            emissiveIntensity={0.55}
          />
        </mesh>
      ))}
      {/* Green lights on both walls across the middle section. */}
      {[-20, -10, 0, 10, 20].map((z) =>
        [-9.7, 9.7].map((x) => (
          <mesh key={`${x}:${z}`} position={[x, 2.2, z]}>
            <boxGeometry args={[0.2, 0.9, 2.0]} />
            <meshStandardMaterial
              color={GREEN}
              roughness={0.3}
              emissive={GREEN}
              emissiveIntensity={1.2}
            />
          </mesh>
        )),
      )}
      {/* Green ceiling strip across the middle section. */}
      <mesh position={[0, 8.15, greenCentre]}>
        <boxGeometry args={[18, 0.12, greenLength]} />
        <meshStandardMaterial
          color={GREEN}
          roughness={0.3}
          emissive={GREEN}
          emissiveIntensity={0.9}
        />
      </mesh>
      {/* Soft green glow over the middle section. */}
      <pointLight position={[-4, 6, 0]} intensity={30} distance={34} decay={1.6} color="#2e9d6b" />
      <pointLight position={[4, 6, 0]} intensity={30} distance={34} decay={1.6} color="#2e9d6b" />

      {arrowZs.map((z) => (
        <DirectionArrow key={z} z={z} heading={heading} />
      ))}

      {/* End markers at Safa and Marwah; the end the current leg heads
          towards glows brighter so the pilgrim can see where to go. */}
      {[
        { z: SAI_CORRIDOR.safa.z, label: 'safa' },
        { z: SAI_CORRIDOR.marwah.z, label: 'marwah' },
      ].map(({ z, label }) => {
        const isTarget = targetEnd === label && doneLegs < SAI_TOTAL_LEGS;
        return (
          <mesh
            key={label}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.04, z]}
          >
            <ringGeometry args={[1.6, 2.1, 32]} />
            <meshStandardMaterial
              color={GOLD}
              roughness={0.3}
              metalness={0.7}
              emissive={isTarget ? GOLD : '#000000'}
              emissiveIntensity={isTarget ? 0.6 : 0}
            />
          </mesh>
        );
      })}

      {/* Leg progress: seven pips along the west side of the corridor —
          gold when that leg is done, pale while it is still ahead. */}
      {Array.from({ length: SAI_TOTAL_LEGS }, (_, i) => {
        const z = -45 + i * 15;
        const done = i < doneLegs;
        return (
          <mesh
            key={i}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[-8.5, 0.04, z]}
          >
            <circleGeometry args={[0.55, 24]} />
            <meshStandardMaterial
              color={done ? GOLD : '#f5f2e8'}
              roughness={0.35}
              metalness={done ? 0.5 : 0}
              emissive={done ? GOLD : '#000000'}
              emissiveIntensity={done ? 0.35 : 0}
            />
          </mesh>
        );
      })}
    </group>
  );
}
