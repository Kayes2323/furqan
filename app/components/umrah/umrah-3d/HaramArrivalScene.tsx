// HaramArrivalScene — the wide Haram plaza: the pilgrim arrives from the
// south and sees the Kaaba in the distance. A calm, open first view of the
// Haram before the Tawaf practice begins.
'use client';

import KaabaModel from './KaabaModel';
import HaramArchitecture from './HaramArchitecture';
import CrowdSystem from './CrowdSystem';

interface HaramArrivalSceneProps {
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
}

export default function HaramArrivalScene({
  quality,
  reducedMotion,
}: HaramArrivalSceneProps) {
  return (
    <group>
      <HaramArchitecture quality={quality} floorRadius={85} />
      <KaabaModel />
      {/* Lamp posts lining the approach to the Mataf. */}
      {[
        [-14, 40],
        [14, 40],
        [-14, 20],
        [14, 20],
        [-14, 60],
        [14, 60],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 2.5, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.16, 5, 8]} />
            <meshStandardMaterial color="#3a3a3a" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[0, 5.2, 0]}>
            <sphereGeometry args={[0.4, 12, 12]} />
            <meshStandardMaterial
              color="#fff2c0"
              emissive="#ffe9a0"
              emissiveIntensity={0.9}
            />
          </mesh>
        </group>
      ))}
      <CrowdSystem scene="haram" quality={quality} reducedMotion={reducedMotion} />
    </group>
  );
}
