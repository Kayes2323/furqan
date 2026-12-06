// MasaaRoute — the visible Sa'i path in the corridor: a centre line, the
// green-marker section (z -20..+20, the middle third), direction arrows
// pointing towards the end of the current leg, and gold markers at Safa
// and Marwah.
'use client';

import { useMemo } from 'react';
import { SAI_CORRIDOR } from '../../../lib/umrah/umrah-route-data';

export type SaiHeading = 'toMarwah' | 'toSafa';

interface MasaaRouteProps {
  heading: SaiHeading;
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

export default function MasaaRoute({ heading }: MasaaRouteProps) {
  const arrowZs = useMemo(() => [-45, -30, -10, 10, 30, 45], []);
  const greenLength = SAI_CORRIDOR.greenMarkers.toZ - SAI_CORRIDOR.greenMarkers.fromZ;
  const greenCentre =
    (SAI_CORRIDOR.greenMarkers.fromZ + SAI_CORRIDOR.greenMarkers.toZ) / 2;
  return (
    <group>
      {/* Centre line along the corridor. */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.4, 0.03, SAI_CORRIDOR.lengthM]} />
        <meshStandardMaterial color="#b9c4bd" roughness={0.5} />
      </mesh>

      {/* Green-marker section: floor strips on both sides of the corridor. */}
      {[-8, 8].map((x) => (
        <mesh key={x} position={[x, 0.03, greenCentre]}>
          <boxGeometry args={[1.4, 0.03, greenLength]} />
          <meshStandardMaterial color={GREEN} roughness={0.4} />
        </mesh>
      ))}
      {/* Green lights on both walls across the middle section. */}
      {[-20, -10, 0, 10, 20].map((z) =>
        [-9.7, 9.7].map((x) => (
          <mesh key={`${x}:${z}`} position={[x, 2.2, z]}>
            <boxGeometry args={[0.15, 0.5, 1.2]} />
            <meshStandardMaterial
              color={GREEN}
              roughness={0.3}
              emissive={GREEN}
              emissiveIntensity={0.5}
            />
          </mesh>
        )),
      )}

      {arrowZs.map((z) => (
        <DirectionArrow key={z} z={z} heading={heading} />
      ))}

      {/* End markers at Safa and Marwah. */}
      {[
        { z: SAI_CORRIDOR.safa.z, label: 'safa' },
        { z: SAI_CORRIDOR.marwah.z, label: 'marwah' },
      ].map(({ z, label }) => (
        <mesh
          key={label}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.04, z]}
        >
          <ringGeometry args={[1.6, 2.1, 32]} />
          <meshStandardMaterial color={GOLD} roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
    </group>
  );
}
