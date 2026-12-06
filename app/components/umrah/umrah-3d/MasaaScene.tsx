// MasaaScene — the Sa'i corridor: 120 m long, 20 m wide, Safa at z = -60,
// Marwah at z = +60, with stepped mounds at both ends, arched side walls,
// a roof with skylight strips, the visible route and the crowd walking
// the corridor.
//
// NOTE on scale: the real Masaa is about 395 m long; this corridor is a
// compressed 120 m learning model (route data, counters and tests all use
// 120 m), so the walk stays practical in the lesson. The green-marker
// zone, lane layout and the Safa / Marwah hilltops follow the real
// corridor's arrangement.
'use client';

import { useMemo } from 'react';
import { SAI_CORRIDOR } from '../../../lib/umrah/umrah-route-data';
import MasaaRoute from './MasaaRoute';
import LandmarkHotspots from './LandmarkHotspots';
import CrowdSystem from './CrowdSystem';
import { makeMarbleFloorTexture } from './textures';

interface MasaaSceneProps {
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
  /** Which end the current leg heads towards (from legs already done). */
  heading: 'toMarwah' | 'toSafa';
  saiLegs: number;
  onLandmarkSelect: (landmarkId: string) => void;
}

const WALL = '#efe9dc';

function EndMound({ z, flip }: { z: number; flip: boolean }) {
  // Stepped rocky mound suggesting the Safa / Marwah hilltops: narrower
  // than the corridor so the end walls stay visible around it, rising to
  // about 3 m, with rocky outcrops on the top step so it reads as a
  // hilltop, not a flat wall, when the pilgrim arrives at the end of a leg.
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 0.35, 0]} receiveShadow>
        <boxGeometry args={[13, 0.7, 5.5]} />
        <meshStandardMaterial color="#cfc8b8" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.05, flip ? 0.6 : -0.6]} receiveShadow>
        <boxGeometry args={[10, 0.7, 4]} />
        <meshStandardMaterial color="#c4bca9" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.75, flip ? 1 : -1]} castShadow>
        <boxGeometry args={[7, 0.7, 2.6]} />
        <meshStandardMaterial color="#b3ab97" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.3, flip ? 1.2 : -1.2]} castShadow>
        <boxGeometry args={[4.5, 0.5, 1.8]} />
        <meshStandardMaterial color="#a89e86" roughness={0.9} />
      </mesh>
      {/* Rocky outcrops on the top step. */}
      {[
        [-2.2, 2.8, 0.4],
        [1.8, 2.95, -0.3],
        [0.2, 3.1, 0.6],
        [-0.9, 2.85, -0.5],
      ].map(([x, y, dz], i) => (
        <mesh key={i} position={[x, y, (flip ? 1.2 : -1.2) + dz]} rotation={[0.2, i * 0.9, 0.15]} castShadow>
          <boxGeometry args={[0.9, 0.7, 0.8]} />
          <meshStandardMaterial color="#a89e86" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

export default function MasaaScene({
  quality,
  reducedMotion,
  heading,
  saiLegs,
  onLandmarkSelect,
}: MasaaSceneProps) {
  const pilasterCount = quality === 'low' ? 6 : 12;
  const floorTexture = useMemo(() => {
    const tex = makeMarbleFloorTexture();
    tex.repeat.set(3, 16);
    return tex;
  }, []);
  return (
    <group>
      {/* Sky is set on the scene itself by SceneBackdrop in
          UmrahCanvasClient. */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[20, 40, 0]} intensity={1.2} castShadow={quality !== 'low'} />

      {/* Floor: marble tiles, matching the Mataf. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[SAI_CORRIDOR.widthM + 2, SAI_CORRIDOR.lengthM + 8]} />
        <meshStandardMaterial map={floorTexture} color="#ffffff" roughness={0.4} />
      </mesh>

      {/* Lane dividers: the 20 m width is split into lanes (two divider
          lines plus the centre line drawn by MasaaRoute), so each
          direction has its own walking lanes. */}
      {[-5, 5].map((x) => (
        <mesh key={x} position={[x, 0.02, 0]} receiveShadow>
          <boxGeometry args={[0.18, 0.02, SAI_CORRIDOR.lengthM]} />
          <meshStandardMaterial color="#c9c2b0" roughness={0.5} />
        </mesh>
      ))}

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
      <MasaaRoute heading={heading} legs={saiLegs} />
      <LandmarkHotspots
        scene="masaa"
        reducedMotion={reducedMotion}
        onLandmarkSelect={onLandmarkSelect}
      />
      <CrowdSystem scene="masaa" quality={quality} reducedMotion={reducedMotion} />
    </group>
  );
}
