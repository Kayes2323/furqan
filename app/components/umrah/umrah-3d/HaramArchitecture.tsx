// HaramArchitecture — the Grand Mosque courtyard around the Mataf:
// Thassos marble floor (procedural tile + vein texture), surrounding
// arcade with arched colonnade, nine 89 m minarets with balconies, sky
// and sun. Day / night lighting: at night the Kaaba and minarets are lit
// by warm gold floodlights and the marble reflects them, as in the
// night footage of the Makkah walking-video reference. All geometry is
// procedural; no downloaded models or images.
'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { MeshReflectorMaterial } from '@react-three/drei';
import { makeMarbleFloorTexture } from './textures';

export type HaramQuality = 'low' | 'medium' | 'high';
export type HaramTimeOfDay = 'day' | 'night';

interface HaramArchitectureProps {
  quality: HaramQuality;
  /** Radius of the marble floor, metres. */
  floorRadius?: number;
  showArcade?: boolean;
  showMinarets?: boolean;
  timeOfDay?: HaramTimeOfDay;
}

const MARBLE_DARK = '#d5d1c6';
const COLUMN = '#f2efe7';
const GOLD = '#c9a227';
/** The Grand Mosque has nine minarets, each about 89 m high. */
export const MINARET_HEIGHT_M = 89;
const MINARET_COUNT = 9;

function Minaret({ x, z, night }: { x: number; z: number; night: boolean }) {
  return (
    <group position={[x, 0, z]}>
      {/* Shaft: 0–62 m, slightly tapering. */}
      <mesh position={[0, 31, 0]} castShadow>
        <cylinderGeometry args={[1.6, 2.1, 62, 12]} />
        <meshStandardMaterial color={COLUMN} roughness={0.45} />
      </mesh>
      {/* Balconies at 26 m, 46 m and 62 m. */}
      {[26, 46, 62].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[3.1, 2.6, 1.0, 12]} />
            <meshStandardMaterial color={MARBLE_DARK} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[2.9, 2.9, 0.7, 12]} />
            <meshStandardMaterial
              color={COLUMN}
              roughness={0.45}
              emissive={night ? '#c9a227' : '#000000'}
              emissiveIntensity={night ? 0.35 : 0}
            />
          </mesh>
        </group>
      ))}
      {/* Upper shaft: 62–80 m, slimmer. */}
      <mesh position={[0, 71, 0]} castShadow>
        <cylinderGeometry args={[1.1, 1.5, 18, 12]} />
        <meshStandardMaterial color={COLUMN} roughness={0.45} />
      </mesh>
      {/* Gold spire cone: 80–89 m, with a lit finial at night. */}
      <mesh position={[0, 84.5, 0]} castShadow>
        <coneGeometry args={[1.7, 9, 12]} />
        <meshStandardMaterial color={GOLD} roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0, 89.4, 0]}>
        <sphereGeometry args={[0.35, 12, 12]} />
        <meshStandardMaterial
          color={GOLD}
          roughness={0.3}
          metalness={0.7}
          emissive={night ? '#ffd766' : '#000000'}
          emissiveIntensity={night ? 1.2 : 0}
        />
      </mesh>
    </group>
  );
}

export default function HaramArchitecture({
  quality,
  floorRadius = 55,
  showArcade = true,
  showMinarets = true,
  timeOfDay = 'day',
}: HaramArchitectureProps) {
  const night = timeOfDay === 'night';
  const floorTexture = useMemo(() => {
    const tex = makeMarbleFloorTexture();
    // One texture tile holds 8 floor tiles; repeat so a tile is ~0.8 m.
    const repeats = Math.max(4, Math.round(floorRadius / 7));
    tex.repeat.set(repeats, repeats);
    return tex;
  }, [floorRadius]);
  const columnCount = quality === 'low' ? 12 : 24;
  const columns = useMemo(
    () =>
      Array.from({ length: columnCount }, (_, i) => {
        const a = (i / columnCount) * Math.PI * 2;
        return { x: 48 * Math.cos(a), z: 48 * Math.sin(a), angle: a };
      }),
    [columnCount],
  );
  // Nine minarets spread around the courtyard, outside the arcade.
  const minarets = useMemo(
    () =>
      Array.from({ length: MINARET_COUNT }, (_, i) => {
        const a = (i / MINARET_COUNT) * Math.PI * 2 + Math.PI / MINARET_COUNT;
        return { x: 64 * Math.cos(a), z: 64 * Math.sin(a) };
      }),
    [],
  );
  // Half-torus arches spanning between neighbouring columns.
  const arches = useMemo(() => {
    const chord = 2 * 48 * Math.sin(Math.PI / columnCount);
    return columns.map((c, i) => {
      const next = columns[(i + 1) % columns.length];
      return {
        x: (c.x + next.x) / 2,
        z: (c.z + next.z) / 2,
        angle: Math.atan2((c.z + next.z) / 2, (c.x + next.x) / 2),
        radius: chord / 2,
      };
    });
  }, [columns, columnCount]);

  return (
    <group>
      {/* Sky and fog are set on the scene itself by SceneBackdrop in
          UmrahCanvasClient (a <color attach="background"> nested in a
          group never reaches the scene). */}
      <ambientLight intensity={night ? 0.28 : 0.65} color={night ? '#8fa3c0' : '#ffffff'} />
      <directionalLight
        position={night ? [-40, 60, -30] : [50, 70, 25]}
        intensity={night ? 0.25 : 1.6}
        color={night ? '#b9c8e8' : '#fff2d8'}
        castShadow={quality !== 'low' && !night}
        shadow-mapSize-width={quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={quality === 'high' ? 2048 : 1024}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
        shadow-camera-far={220}
        shadow-bias={-0.0002}
      />
      {/* Night floodlights: warm gold light washing the Kaaba and Mataf,
          as in the night footage — the white marble reflects it. */}
      {night && (
        <>
          <pointLight position={[16, 26, 12]} intensity={1100} distance={120} decay={1.6} color="#ffc978" />
          <pointLight position={[-18, 18, -14]} intensity={500} distance={80} decay={1.6} color="#ffc978" />
          <pointLight position={[24, 14, 18]} intensity={350} distance={70} decay={1.6} color="#ffc978" />
          <pointLight position={[-24, 14, -18]} intensity={350} distance={70} decay={1.6} color="#ffc978" />
          <pointLight position={[0, 30, -28]} intensity={250} distance={80} decay={1.6} color="#ffd9a0" />
        </>
      )}

      {/* Night moon: a pale disc high in the north-west, so the night sky
          is not an empty void. */}
      {night && (
        <mesh position={[-58, 66, -78]} rotation={[0.5, 0.6, 0]}>
          <circleGeometry args={[3.2, 32]} />
          <meshBasicMaterial color="#e8eefc" fog={false} />
        </mesh>
      )}

      {/* Marble floor: Thassos white marble, tile grid + faint veins.
          On medium/high quality the floor is a real planar reflector, so
          the Kaaba, the gold band and the floodlights reflect in the
          polished marble as in the night footage; on low quality it is a
          plain (cheaper) standard material. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[floorRadius, 64]} />
        {quality === 'low' ? (
          <meshStandardMaterial
            map={floorTexture}
            color={night ? '#cfd4de' : '#ffffff'}
            roughness={night ? 0.22 : 0.35}
          />
        ) : (
          <MeshReflectorMaterial
            map={floorTexture}
            color={night ? '#cfd4de' : '#ffffff'}
            roughness={night ? 0.3 : 0.42}
            metalness={0.05}
            blur={[280, 60]}
            resolution={512}
            mixBlur={1}
            mixStrength={night ? 10 : 6}
            depthScale={0.8}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            mirror={night ? 0.5 : 0.3}
          />
        )}
      </mesh>
      {/* Subtle darker ring marking the Mataf area. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <ringGeometry args={[30, 30.6, 64]} />
        <meshStandardMaterial color={MARBLE_DARK} roughness={0.4} />
      </mesh>

      {showArcade && (
        <group>
          {columns.map((c, i) => (
            <mesh key={i} position={[c.x, 4, c.z]} castShadow>
              <cylinderGeometry args={[0.55, 0.65, 8, 12]} />
              <meshStandardMaterial color={COLUMN} roughness={0.4} />
            </mesh>
          ))}
          {/* Pointed arches between the columns. The torus lies in the
              XY plane; rotating it about Y by the midpoint angle turns
              its plane radial, so each arch spans its two columns. */}
          {arches.map((a, i) => (
            <mesh
              key={i}
              position={[a.x, 8, a.z]}
              rotation={[0, -a.angle - Math.PI / 2, 0]}
              castShadow
            >
              <torusGeometry args={[a.radius, 0.35, 8, 24, Math.PI]} />
              <meshStandardMaterial color={COLUMN} roughness={0.4} />
            </mesh>
          ))}
          {/* Arcade roof ring above the arches. */}
          <mesh position={[0, 15.2, 0]} castShadow>
            <cylinderGeometry args={[49.5, 49.5, 1.1, 64, 1, true]} />
            <meshStandardMaterial color={MARBLE_DARK} roughness={0.5} side={THREE.DoubleSide} />
          </mesh>
          {/* Warm strip lighting under the arcade roof at night. */}
          {night && (
            <mesh position={[0, 14.5, 0]}>
              <torusGeometry args={[48.5, 0.18, 8, 64]} />
              <meshStandardMaterial
                color="#ffca7a"
                emissive="#ffbe5e"
                emissiveIntensity={1.4}
              />
            </mesh>
          )}
        </group>
      )}

      {showMinarets &&
        minarets.map((m, i) => (
          <Minaret key={i} x={m.x} z={m.z} night={night} />
        ))}
    </group>
  );
}
