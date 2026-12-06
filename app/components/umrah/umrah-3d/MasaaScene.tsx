// MasaaScene — the Sa'i corridor: 120 m long, 20 m wide, Safa at z = -60,
// Marwah at z = +60, with stepped mounds at both ends, arched side walls,
// a roof with skylight strips, the visible route and the crowd walking
// the corridor.
'use client';

import { SAI_CORRIDOR } from '../../../lib/umrah/umrah-route-data';
import MasaaRoute from './MasaaRoute';
import LandmarkHotspots from './LandmarkHotspots';
import CrowdSystem from './CrowdSystem';

interface MasaaSceneProps {
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
  /** Which end the current leg heads towards (from legs already done). */
  heading: 'toMarwah' | 'toSafa';
  onLandmarkSelect: (landmarkId: string) => void;
}

const WALL = '#efe9dc';
const FLOOR = '#e6e1d4';

function EndMound({ z, flip }: { z: number; flip: boolean }) {
  // Stepped rocky mound suggesting the Safa / Marwah hilltops.
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <boxGeometry args={[16, 0.5, 5]} />
        <meshStandardMaterial color="#cfc8b8" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.75, flip ? 0.6 : -0.6]} receiveShadow>
        <boxGeometry args={[12, 0.5, 3.6]} />
        <meshStandardMaterial color="#c4bca9" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.2, flip ? 1 : -1]} castShadow>
        <boxGeometry args={[8, 0.4, 2.4]} />
        <meshStandardMaterial color="#b3ab97" roughness={0.85} />
      </mesh>
    </group>
  );
}

export default function MasaaScene({
  quality,
  reducedMotion,
  heading,
  onLandmarkSelect,
}: MasaaSceneProps) {
  const pilasterCount = quality === 'low' ? 6 : 12;
  return (
    <group>
      <color attach="background" args={['#e8e2d4']} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[20, 40, 0]} intensity={1.2} castShadow={quality !== 'low'} />

      {/* Floor. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[SAI_CORRIDOR.widthM + 2, SAI_CORRIDOR.lengthM + 8]} />
        <meshStandardMaterial color={FLOOR} roughness={0.4} />
      </mesh>

      {/* Side walls with pilasters and a top beam. */}
      {[-10.5, 10.5].map((x) => (
        <group key={x}>
          <mesh position={[x, 4, 0]} receiveShadow>
            <boxGeometry args={[1, 8, SAI_CORRIDOR.lengthM + 8]} />
            <meshStandardMaterial color={WALL} roughness={0.5} />
          </mesh>
          {Array.from({ length: pilasterCount }, (_, i) => {
            const z = -60 + (i / (pilasterCount - 1)) * 120;
            return (
              <mesh key={i} position={[x === -10.5 ? -9.8 : 9.8, 3, z]}>
                <boxGeometry args={[0.5, 6, 1.2]} />
                <meshStandardMaterial color="#e0d9c8" roughness={0.5} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Roof with skylight strips. */}
      <mesh position={[0, 8.4, 0]} receiveShadow>
        <boxGeometry args={[22, 0.4, SAI_CORRIDOR.lengthM + 8]} />
        <meshStandardMaterial color="#ddd5c2" roughness={0.6} />
      </mesh>
      {[-40, 0, 40].map((z) => (
        <mesh key={z} position={[0, 8.15, z]}>
          <boxGeometry args={[6, 0.1, 24]} />
          <meshStandardMaterial color="#fff6d8" emissive="#fff2c0" emissiveIntensity={0.7} />
        </mesh>
      ))}

      <EndMound z={SAI_CORRIDOR.safa.z - 1} flip={false} />
      <EndMound z={SAI_CORRIDOR.marwah.z + 1} flip />
      <MasaaRoute heading={heading} />
      <LandmarkHotspots
        scene="masaa"
        reducedMotion={reducedMotion}
        onLandmarkSelect={onLandmarkSelect}
      />
      <CrowdSystem scene="masaa" quality={quality} reducedMotion={reducedMotion} />
    </group>
  );
}
