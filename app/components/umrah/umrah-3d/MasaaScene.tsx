// MasaaScene — the Sa'i corridor: 180 m long, 20 m wide, Safa at z = -90,
// Marwah at z = +90, with stepped mounds at both ends, arched side walls,
// a roof with skylight strips, the visible route and the crowd walking
// the corridor.
//
// NOTE on scale: the real Masaa is about 395 m long; this corridor is a
// compressed 180 m learning model (v5: lengthened from 120 m — a 50%
// longer walk, still practical in the lesson; the guided camera covers a
// leg in about two minutes). The green-marker zone, lane layout and the
// Safa / Marwah hilltops follow the real corridor's arrangement. Route
// data, counters and tests all read SAI_CORRIDOR, never a hard-coded
// length, so the scenes, the 2D map and the trackers stay in agreement.
'use client';

import { useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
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
const GREEN = '#2e7d5b';

function EndMound({ z, flip }: { z: number; flip: boolean }) {
  // Stepped rocky mound suggesting the Safa / Marwah hilltops: narrower
  // than the corridor so the end walls stay visible around it, rising to
  // about 3 m. The steps are polished marble (as the real hilltops are
  // faced in marble today), with rocky outcrops on the top step and a low
  // brass railing across the front so it reads as a hilltop you climb,
  // not a flat wall, when the pilgrim arrives at the end of a leg.
  // `flip` is true at the Marwah end, where the corridor side is -z.
  const frontZ = flip ? -2.8 : 2.8;
  const railPosts = useMemo(() => [-5.5, -3, -0.5, 2, 4.5], []);
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 0.35, 0]} receiveShadow>
        <boxGeometry args={[13, 0.7, 5.5]} />
        <meshStandardMaterial color="#ddd6c4" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.05, flip ? 0.6 : -0.6]} receiveShadow>
        <boxGeometry args={[10, 0.7, 4]} />
        <meshStandardMaterial color="#d5cdb9" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.75, flip ? 1 : -1]} castShadow>
        <boxGeometry args={[7, 0.7, 2.6]} />
        <meshStandardMaterial color="#c9c0a9" roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.3, flip ? 1.2 : -1.2]} castShadow>
        <boxGeometry args={[4.5, 0.5, 1.8]} />
        <meshStandardMaterial color="#b3ab97" roughness={0.85} />
      </mesh>
      {/* Rocky outcrops on the top step. */}
      {[
        [-2.2, 2.8, 0.4, 0.9],
        [1.8, 2.95, -0.3, 1.1],
        [0.2, 3.1, 0.6, 0.7],
        [-0.9, 2.85, -0.5, 0.8],
      ].map(([x, y, dz, s], i) => (
        <mesh
          key={i}
          position={[x, y, (flip ? 1.2 : -1.2) + dz]}
          rotation={[0.2, i * 0.9, 0.15]}
          scale={[s, s * 0.8, s]}
          castShadow
        >
          <dodecahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color="#a89e86" roughness={0.9} />
        </mesh>
      ))}
      {/* Low brass railing across the front of the mound. */}
      <group position={[0, 0, frontZ]}>
        {railPosts.map((x) => (
          <mesh key={x} position={[x, 0.55, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 1.1, 8]} />
            <meshStandardMaterial color="#c9a227" roughness={0.3} metalness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 1.08, 0]}>
          <boxGeometry args={[11.4, 0.08, 0.08]} />
          <meshStandardMaterial color="#c9a227" roughness={0.3} metalness={0.8} />
        </mesh>
      </group>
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
  const pilasterCount = quality === 'low' ? 8 : 16;
  const floorTexture = useMemo(() => {
    const tex = makeMarbleFloorTexture();
    tex.repeat.set(3, 24);
    return tex;
  }, []);
  const { safa, lengthM, greenMarkers } = SAI_CORRIDOR;
  const pilasterZs = useMemo(
    () =>
      Array.from(
        { length: pilasterCount },
        (_, i) => safa.z + (i / (pilasterCount - 1)) * lengthM,
      ),
    [pilasterCount, safa.z, lengthM],
  );
  // Arched niches between pilasters on both walls, and ceiling cross
  // beams + hanging lights down the corridor.
  const archZs = useMemo(
    () => pilasterZs.slice(0, -1).map((z, i) => (z + pilasterZs[i + 1]) / 2),
    [pilasterZs],
  );
  const beamZs = useMemo(
    () => Array.from({ length: 12 }, (_, i) => safa.z + 7.5 + i * 15),
    [safa.z],
  );
  const lightZs = useMemo(
    () => [-75, -45, -15, 15, 45, 75],
    [],
  );
  return (
    <group>
      {/* Sky is set on the scene itself by SceneBackdrop in
          UmrahCanvasClient. */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[20, 40, 0]} intensity={1.2} castShadow={quality !== 'low'} />

      {/* Floor: polished marble tiles, matching the Mataf. On medium/high
          quality it is a real planar reflector, so the green lights and
          the crowd reflect in it; on low quality a plain standard
          material. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[SAI_CORRIDOR.widthM + 2, SAI_CORRIDOR.lengthM + 8]} />
        {quality === 'low' ? (
          <meshStandardMaterial map={floorTexture} color="#ffffff" roughness={0.4} />
        ) : (
          <MeshReflectorMaterial
            map={floorTexture}
            color="#ffffff"
            roughness={0.42}
            metalness={0.05}
            blur={[280, 60]}
            resolution={512}
            mixBlur={1}
            mixStrength={6}
            depthScale={0.8}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            mirror={0.3}
          />
        )}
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

      {/* Side walls with pilasters, arched niches and a top beam. */}
      {[-10.5, 10.5].map((x) => (
        <group key={x}>
          <mesh position={[x, 4, 0]} receiveShadow>
            <boxGeometry args={[1, 8, SAI_CORRIDOR.lengthM + 8]} />
            <meshStandardMaterial color={WALL} roughness={0.5} />
          </mesh>
          {pilasterZs.map((z, i) => (
            <mesh key={i} position={[x === -10.5 ? -9.8 : 9.8, 3, z]}>
              <boxGeometry args={[0.5, 6, 1.2]} />
              <meshStandardMaterial color="#e0d9c8" roughness={0.5} />
            </mesh>
          ))}
          {/* Arched niches between the pilasters, on the inner wall face. */}
          {archZs.map((z, i) => (
            <mesh
              key={i}
              position={[x === -10.5 ? -9.95 : 9.95, 4.2, z]}
              rotation={[0, Math.PI / 2, 0]}
            >
              <torusGeometry args={[1.5, 0.18, 8, 16, Math.PI]} />
              <meshStandardMaterial color="#e0d9c8" roughness={0.5} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Green boundary pillars: tall glowing green markers at both ends
          of the green-marker zone (z = ±30), as in the real corridor. */}
      {[greenMarkers.fromZ, greenMarkers.toZ].map((z) =>
        [-9.2, 9.2].map((x) => (
          <mesh key={`${x}:${z}`} position={[x, 2.5, z]}>
            <boxGeometry args={[0.3, 5, 0.3]} />
            <meshStandardMaterial
              color={GREEN}
              roughness={0.3}
              emissive={GREEN}
              emissiveIntensity={1.4}
            />
          </mesh>
        )),
      )}

      {/* Roof with skylight strips, cross beams and hanging lights. */}
      <mesh position={[0, 8.4, 0]} receiveShadow>
        <boxGeometry args={[22, 0.4, SAI_CORRIDOR.lengthM + 8]} />
        <meshStandardMaterial color="#ddd5c2" roughness={0.6} />
      </mesh>
      {[-60, 0, 60].map((z) => (
        <mesh key={z} position={[0, 8.15, z]}>
          <boxGeometry args={[6, 0.1, 24]} />
          <meshStandardMaterial color="#fff6d8" emissive="#fff2c0" emissiveIntensity={0.7} />
        </mesh>
      ))}
      {beamZs.map((z) => (
        <mesh key={z} position={[0, 8.1, z]}>
          <boxGeometry args={[21, 0.5, 0.8]} />
          <meshStandardMaterial color="#cfc7b2" roughness={0.6} />
        </mesh>
      ))}
      {lightZs.map((z) => (
        <group key={z} position={[0, 7.6, z]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.5, 6]} />
            <meshStandardMaterial color="#8a8371" roughness={0.6} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.28, 16, 16]} />
            <meshStandardMaterial
              color="#fff6d8"
              emissive="#ffe9a8"
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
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
