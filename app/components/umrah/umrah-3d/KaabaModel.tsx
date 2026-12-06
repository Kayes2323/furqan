// KaabaModel — procedural Kaaba for the Umrah Journey prototype.
//
// Development prototype — procedural model; licensed GLB asset pending, not
// final realism. All geometry is built in code; no model, photo or texture
// is downloaded. Dimensions are the approximate real ones from the route
// data: footprint ~13.1 x 11.0 m, height ~13.1 m.
//
// Coordinate convention (shared with umrah-route-data.ts): x = east,
// z = south, Kaaba centre = origin. The gold door is on the east face, the
// Black Stone at the eastern corner near the south-east, Hijr Ismail on the
// north-west side, Maqam Ibrahim east of the Kaaba. Positions are indicative
// for learning, not survey data.
'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

/** Half-extents of the Kaaba footprint, metres. Shared with the pilgrim
 *  controller so the camera can never pass through the walls. */
export const KAABA_HALF_EXTENTS = { x: 6.55, z: 5.5 };
export const KAABA_HEIGHT_M = 13.1;

const GOLD = '#c9a227';
const GOLD_DARK = '#8a6d1a';
const KISWAH = '#101010';
const MARBLE = '#e9e6dd';

function HijrArcEndPosts() {
  // End posts of the Hijr arc, computed from the same centre/radius as the
  // route data so the wall and the route can never disagree.
  const posts = useMemo(() => {
    const cx = -5.5;
    const cz = -7.5;
    const r = 4.5;
    // Cylinder theta: x = r*sin(theta), z = r*cos(theta). The arc faces away
    // from the Kaaba; its midpoint is in direction (-5.5, -7.5) from centre.
    const mid = Math.atan2(-5.5, -7.5);
    return [mid - Math.PI / 2, mid + Math.PI / 2].map((theta) => ({
      x: cx + r * Math.sin(theta),
      z: cz + r * Math.cos(theta),
    }));
  }, []);
  return (
    <>
      {posts.map((p, i) => (
        <mesh key={i} position={[p.x, 0.7, p.z]} castShadow>
          <boxGeometry args={[0.5, 1.4, 0.5]} />
          <meshStandardMaterial color={MARBLE} roughness={0.4} />
        </mesh>
      ))}
    </>
  );
}

export default function KaabaModel() {
  // Hijr arc: open-ended cylinder segment, centre (-5.5, -7.5), radius 4.5,
  // opening towards the Kaaba (south-east). See HijrArcEndPosts for theta.
  const hijrThetaStart = Math.atan2(-5.5, -7.5) - Math.PI / 2;
  return (
    <group>
      {/* Low marble platform the Kaaba stands on. */}
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[14.4, 0.3, 12.4]} />
        <meshStandardMaterial color={MARBLE} roughness={0.35} />
      </mesh>

      {/* Kiswah — black cloth box, 13.1 (x) x 11.0 (z), ~13.1 m high. */}
      <mesh position={[0, 0.3 + KAABA_HEIGHT_M / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[13.1, KAABA_HEIGHT_M, 11.0]} />
        <meshStandardMaterial color={KISWAH} roughness={0.55} metalness={0.05} />
      </mesh>

      {/* Gold band (hizam) near the top of the kiswah. */}
      <mesh position={[0, 12.35, 0]} castShadow>
        <boxGeometry args={[13.3, 0.7, 11.2]} />
        <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.85} />
      </mesh>

      {/* Gold door on the east face (x = +6.55), raised ~2.2 m, north of the
          Black Stone along the same face. Metalness is kept moderate with
          a faint gold emissive: bare high-metalness faces render almost
          black without an environment map, and the door must read as gold. */}
      <group position={[6.55, 0, 0.5]}>
        <mesh position={[0.08, 3.8, 0]} castShadow>
          <boxGeometry args={[0.16, 3.2, 2.4]} />
          <meshStandardMaterial
            color={GOLD}
            roughness={0.35}
            metalness={0.55}
            emissive="#6a5410"
            emissiveIntensity={0.25}
          />
        </mesh>
        {/* Door frame and centre seam. */}
        <mesh position={[0.17, 3.8, 0]}>
          <boxGeometry args={[0.06, 3.4, 2.7]} />
          <meshStandardMaterial
            color={GOLD_DARK}
            roughness={0.4}
            metalness={0.5}
            emissive="#4a3a08"
            emissiveIntensity={0.2}
          />
        </mesh>
        <mesh position={[0.19, 3.8, 0]}>
          <boxGeometry args={[0.04, 3.0, 0.08]} />
          <meshStandardMaterial color={GOLD_DARK} roughness={0.3} metalness={0.8} />
        </mesh>
      </group>

      {/* Black Stone marker: small dark stone in a silver frame on the east
          face, near the south-east corner — the start/finish line of Tawaf. */}
      <group position={[6.55, 1.4, 4.6]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0.1, 0, 0]} castShadow>
          <torusGeometry args={[0.45, 0.09, 12, 24]} />
          <meshStandardMaterial color="#c0c0c0" roughness={0.3} metalness={0.9} />
        </mesh>
        <mesh position={[0.12, 0, 0]} scale={[1, 1.3, 0.6]}>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.25} metalness={0.2} />
        </mesh>
      </group>

      {/* Golden rain spout (Mizab) on the north-west face, above the Hijr. */}
      <mesh position={[-3, 11.6, -5.5 - 0.55]} castShadow>
        <boxGeometry args={[0.35, 0.25, 1.3]} />
        <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.85} />
      </mesh>

      {/* Hijr Ismail — low semi-circular marble wall, north-west side. */}
      <mesh position={[-5.5, 0.7, -7.5]} castShadow receiveShadow>
        <cylinderGeometry
          args={[4.5, 4.5, 1.4, 48, 1, true, hijrThetaStart, Math.PI]}
        />
        <meshStandardMaterial color={MARBLE} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <HijrArcEndPosts />

      {/* Maqam Ibrahim — small enclosure east of the Kaaba. */}
      <group position={[8.5, 0, 2.5]}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <boxGeometry args={[1.8, 0.4, 1.4]} />
          <meshStandardMaterial color={MARBLE} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[1.2, 1.4, 0.9]} />
          <meshStandardMaterial color="#dfe8ea" roughness={0.15} metalness={0.1} transparent opacity={0.45} />
        </mesh>
        <mesh position={[0, 2.1, 0]} castShadow>
          <sphereGeometry args={[0.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.85} />
        </mesh>
      </group>
    </group>
  );
}
