// KaabaModel — procedural Kaaba for the Umrah Journey prototype.
//
// Development prototype — procedural model; licensed GLB asset pending, not
// final realism. All geometry is built in code; no model, photo or texture
// is downloaded. Dimensions are the verified real ones (Wikipedia / Haram
// guides, from the Dec 2024 Makkah walking-video reference): footprint
// 12.86 m (length, x) x 11.03 m (width, z), height 13.1 m. The kiswah
// cloth (47 pieces of 98 cm silk, jacquard lattice, 658 sq m), the gold
// hizam band (16 pieces, 47 m, 95 cm wide at two-thirds height), the
// kardashiyyat corner panels and the sitara door curtain are procedural
// canvas textures (see textures.ts and lib/umrah/kiswah-data.ts) — the
// band and panels carry an abstract gold ornament only, never a Qur'anic
// verse. The gold door is 280 kg of gold, 3.1 x 1.9 m, sill 2.13 m.
//
// Coordinate convention (shared with umrah-route-data.ts): x = east,
// z = south, Kaaba centre = origin. The gold door (Bab ar-Rahmah) is on
// the east face, on its northern half, its sill 2.13 m above the ground.
// The Black Stone is at the eastern corner (south-east end of the east
// face), Hijr Ismail on the north-west side, Maqam Ibrahim east of the
// Kaaba. Positions are indicative for learning, not survey data.
'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { HIZAM, KARDASHIYYAT, SITARA, GOLD_DOOR } from '../../../lib/umrah/kiswah-data';
import {
  makeHizamTexture,
  makeKiswahTexture,
  makeKiswahBumpTexture,
  makeKiswahRoughnessTexture,
  makeKiswahNormalTexture,
  makeKardashiyyatTexture,
  makeSitaraTexture,
  makeGoldDoorTexture,
} from './textures';

/** Half-extents of the Kaaba footprint, metres (12.86 x 11.03 m).
 *  Shared with the pilgrim controller so the camera can never pass
 *  through the walls. */
export const KAABA_HALF_EXTENTS = { x: 6.43, z: 5.515 };
export const KAABA_HEIGHT_M = 13.1;
/** Gold door: sill height above ground, metres (verified). */
export const KAABA_DOOR_SILL_M = GOLD_DOOR.sillM;
const DOOR_WIDTH_M = GOLD_DOOR.widthM;
const DOOR_HEIGHT_M = GOLD_DOOR.heightM;
/** Hizam band: 95 cm wide, centred at two-thirds height (verified). */
const HIZAM_HEIGHT_M = HIZAM.widthM;
const HIZAM_CENTRE_Y_M = HIZAM.centreHeightM;
/** Kardashiyyat panels sit just below the band, near each corner. */
const KARDASHIYYAT_Y_M = HIZAM_CENTRE_Y_M - HIZAM_HEIGHT_M / 2 - 0.15 - KARDASHIYYAT.sizeM / 2;
/** Sitara curtain: hangs from just below the band to near the ground. */
const SITARA_BOTTOM_Y_M = 0.45;

const GOLD = '#c9a227';
const GOLD_DARK = '#8a6d1a';
const MARBLE = '#e9e6dd';

function HijrArcEndPosts() {
  // End posts of the Hijr arc, computed from the same centre/radius as the
  // route data so the wall and the route can never disagree. Wall height
  // is the verified 1.31 m.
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
        <mesh key={i} position={[p.x, 0.655, p.z]} castShadow>
          <boxGeometry args={[0.5, 1.31, 0.5]} />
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
  const kiswahTexture = useMemo(() => makeKiswahTexture(), []);
  const kiswahBump = useMemo(() => makeKiswahBumpTexture(), []);
  const kiswahRoughness = useMemo(() => makeKiswahRoughnessTexture(), []);
  const kiswahNormal = useMemo(() => makeKiswahNormalTexture(), []);
  const hizamTexture = useMemo(() => makeHizamTexture(), []);
  const kardashiyyatTexture = useMemo(() => makeKardashiyyatTexture(), []);
  const sitaraTexture = useMemo(() => makeSitaraTexture(), []);
  const doorTexture = useMemo(() => makeGoldDoorTexture(), []);
  const doorCentreY = KAABA_DOOR_SILL_M + DOOR_HEIGHT_M / 2;
  // Kardashiyyat: one square panel below the band near each corner of
  // each face (8 panels). East/west faces carry them at z = ±3.9,
  // north/south faces at x = ±4.83.
  const kardashiyyatPanels = useMemo(
    () => [
      { pos: [6.46, KARDASHIYYAT_Y_M, 3.9] as const, rotY: 0, size: [0.06, 1.3, 1.3] as const },
      { pos: [6.46, KARDASHIYYAT_Y_M, -3.9] as const, rotY: 0, size: [0.06, 1.3, 1.3] as const },
      { pos: [-6.46, KARDASHIYYAT_Y_M, 3.9] as const, rotY: 0, size: [0.06, 1.3, 1.3] as const },
      { pos: [-6.46, KARDASHIYYAT_Y_M, -3.9] as const, rotY: 0, size: [0.06, 1.3, 1.3] as const },
      { pos: [4.83, KARDASHIYYAT_Y_M, 5.545] as const, rotY: 0, size: [1.3, 1.3, 0.06] as const },
      { pos: [-4.83, KARDASHIYYAT_Y_M, 5.545] as const, rotY: 0, size: [1.3, 1.3, 0.06] as const },
      { pos: [4.83, KARDASHIYYAT_Y_M, -5.545] as const, rotY: 0, size: [1.3, 1.3, 0.06] as const },
      { pos: [-4.83, KARDASHIYYAT_Y_M, -5.545] as const, rotY: 0, size: [1.3, 1.3, 0.06] as const },
    ],
    [],
  );
  return (
    <group>
      {/* Low marble platform the Kaaba stands on. */}
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[14.4, 0.3, 12.6]} />
        <meshStandardMaterial color={MARBLE} roughness={0.35} />
      </mesh>

      {/* Kiswah — black silk box, 12.86 (x) x 11.03 (z), 13.1 m high.
          47 cloth pieces (98 cm each) with a woven jacquard lattice and
          fold shading; v5 adds a baked-fold normal map and a roughness
          map (fold crests shinier, troughs and seams rougher) plus silk
          sheen and anisotropy, so the cloth reads as draped satin rather
          than a flat black box. The texture carries the colour, so the
          material colour stays white (a dark colour would multiply the
          map to pure black). */}
      <mesh position={[0, 0.3 + KAABA_HEIGHT_M / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.86, KAABA_HEIGHT_M, 11.03]} />
        <meshPhysicalMaterial
          map={kiswahTexture}
          bumpMap={kiswahBump}
          bumpScale={0.6}
          roughnessMap={kiswahRoughness}
          roughness={1}
          normalMap={kiswahNormal}
          normalScale={[0.25, 0.25]}
          metalness={0.05}
          sheen={0.25}
          sheenRoughness={0.55}
          sheenColor="#1c1c1c"
          anisotropy={0.5}
          envMapIntensity={0.35}
        />
      </mesh>

      {/* Gold band (hizam): 16 pieces, 4 per side, 95 cm wide, centred at
          two-thirds height (y ≈ 8.73 m). Abstract gold frames with a
          crescent motif between frames — no Qur'anic text is written. */}
      <mesh position={[0, HIZAM_CENTRE_Y_M, 0]} castShadow>
        <boxGeometry args={[13.06, HIZAM_HEIGHT_M, 11.23]} />
        <meshStandardMaterial
          map={hizamTexture}
          roughness={0.25}
          metalness={0.85}
        />
      </mesh>

      {/* Kardashiyyat: square gold-ornament panels below the band, one
          near each corner of each face. Abstract ornament — no text. */}
      {kardashiyyatPanels.map((p, i) => (
        <mesh key={i} position={[p.pos[0], p.pos[1], p.pos[2]]} castShadow>
          <boxGeometry args={[p.size[0], p.size[1], p.size[2]]} />
          <meshStandardMaterial
            map={kardashiyyatTexture}
            roughness={0.25}
            metalness={0.85}
          />
        </mesh>
      ))}

      {/* Gold door (Bab ar-Rahmah) on the east face (x = +6.43), northern
          half of the face (z = -2): 280 kg of pure gold, 3.1 m high,
          1.9 m wide, sill 2.13 m above the ground, marble steps below.
          In reality the door is covered by the sitara curtain (modelled
          just in front of it); the door geometry and its engraved-panel
          texture stay beneath the curtain. Metalness is kept moderate
          with a faint gold emissive: bare high-metalness faces render
          almost black without an environment map, and the door must
          read as gold. */}
      <group position={[6.43, 0, -2]}>
        <mesh position={[0.08, doorCentreY, 0]} castShadow>
          <boxGeometry args={[0.16, DOOR_HEIGHT_M, DOOR_WIDTH_M]} />
          <meshStandardMaterial
            map={doorTexture}
            roughness={0.35}
            metalness={0.55}
            emissive="#6a5410"
            emissiveIntensity={0.25}
          />
        </mesh>
        {/* Door frame and centre seam. */}
        <mesh position={[0.17, doorCentreY, 0]}>
          <boxGeometry args={[0.06, DOOR_HEIGHT_M + 0.2, DOOR_WIDTH_M + 0.3]} />
          <meshStandardMaterial
            color={GOLD_DARK}
            roughness={0.4}
            metalness={0.5}
            emissive="#4a3a08"
            emissiveIntensity={0.2}
          />
        </mesh>
        {/* Sitara — the door curtain, ~7.75 m high x 3.5 m wide in 4
            panels with gold/silver ornament, hanging from just below
            the hizam to near the ground. Abstract ornament — no text.
            The door handles sit beneath it, as in reality. */}
        <mesh position={[0.14, SITARA_BOTTOM_Y_M + SITARA.heightM / 2, 0]} castShadow>
          <boxGeometry args={[0.1, SITARA.heightM, SITARA.widthM]} />
          <meshPhysicalMaterial
            map={sitaraTexture}
            roughness={0.5}
            metalness={0.15}
            sheen={0.4}
            sheenRoughness={0.6}
            sheenColor="#4a3a10"
            envMapIntensity={0.7}
          />
        </mesh>
        {/* Low marble steps up to the raised sill. */}
        <mesh position={[0.55, 0.35, 0]} receiveShadow>
          <boxGeometry args={[0.9, 0.7, 2.6]} />
          <meshStandardMaterial color={MARBLE} roughness={0.4} />
        </mesh>
        <mesh position={[0.55, 1.05, 0]} receiveShadow>
          <boxGeometry args={[0.7, 0.7, 2.3]} />
          <meshStandardMaterial color={MARBLE} roughness={0.4} />
        </mesh>
      </group>

      {/* Black Stone marker: small dark stone in a silver frame on the east
          face, near the south-east corner — the start/finish line of Tawaf. */}
      <group position={[6.43, 1.4, 4.6]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0.1, 0, 0]} castShadow>
          <torusGeometry args={[0.45, 0.09, 12, 24]} />
          <meshStandardMaterial color="#c0c0c0" roughness={0.3} metalness={0.9} />
        </mesh>
        <mesh position={[0.12, 0, 0]} scale={[1, 1.3, 0.6]}>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.25} metalness={0.2} />
        </mesh>
      </group>

      {/* Golden rain spout (Mizab ar-Rahmah) on the north-west face, above
          the Hijr: a gold channel jutting out from the wall and tilting
          slightly down, with a small lip at its end. */}
      <group position={[-3, 11.5, -5.515]} rotation={[0.12, 0, 0]}>
        <mesh position={[0, 0, -0.8]} castShadow>
          <boxGeometry args={[0.4, 0.22, 1.7]} />
          <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh position={[0, -0.12, -1.6]} castShadow>
          <boxGeometry args={[0.4, 0.35, 0.12]} />
          <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.85} />
        </mesh>
      </group>

      {/* Hijr Ismail — low semi-circular marble wall, north-west side.
          Verified height 1.31 m; the wall is ~1.5 m thick, shown as an
          outer and an inner shell joined by a flat cap ring. */}
      <mesh position={[-5.5, 0.655, -7.5]} castShadow receiveShadow>
        <cylinderGeometry
          args={[4.5, 4.5, 1.31, 48, 1, true, hijrThetaStart, Math.PI]}
        />
        <meshStandardMaterial color={MARBLE} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-5.5, 0.655, -7.5]} castShadow receiveShadow>
        <cylinderGeometry
          args={[3.0, 3.0, 1.31, 48, 1, true, hijrThetaStart, Math.PI]}
        />
        <meshStandardMaterial color={MARBLE} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh
        position={[-5.5, 1.31, -7.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <ringGeometry args={[3.0, 4.5, 48, 1, hijrThetaStart - Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color={MARBLE} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <HijrArcEndPosts />

      {/* Maqam Ibrahim — small enclosure east of the Kaaba, about 3 m high:
          marble base, glass case, gold dome. */}
      <group position={[8.5, 0, 2.5]}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <boxGeometry args={[1.8, 0.4, 1.4]} />
          <meshStandardMaterial color={MARBLE} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[1.2, 1.6, 0.9]} />
          <meshStandardMaterial color="#dfe8ea" roughness={0.15} metalness={0.1} transparent opacity={0.45} />
        </mesh>
        <mesh position={[0, 2.3, 0]} castShadow>
          <sphereGeometry args={[0.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={GOLD} roughness={0.25} metalness={0.85} />
        </mesh>
      </group>
    </group>
  );
}
