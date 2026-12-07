// CrowdSystem — a calm, respectful crowd of fellow pilgrims, rendered with
// instanced meshes (one draw call for bodies, one for heads). Modest,
// plain clothing in whites and neutrals. In the Mataf the crowd circles
// counter-clockwise; in the Masaa it walks the corridor; on the Haram plaza
// it drifts slowly. No pushing, rushing or panic — and with reducedMotion
// the crowd stands still. Count follows quality.
'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MATAF_RADIUS_M, SAI_CORRIDOR } from '../../../lib/umrah/umrah-route-data';

type CrowdScene = 'mataf' | 'masaa' | 'haram';

interface CrowdSystemProps {
  scene: CrowdScene;
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
}

const CROWD_COUNT = { low: 36, medium: 110, high: 220 } as const;

/** Men's ihram is white; women's abayas are mostly black, with some
 *  dark navy, maroon, dark green or grey. About 3 in 10 pilgrims in the
 *  crowd are women, each with a head covering in her abaya colour. */
const MENS_IHRAM = ['#f5f2ea', '#efe9dc', '#e8e4da', '#f8f6f0'];
const WOMENS_ABAYA = ['#191919', '#191919', '#1f2a44', '#5b2333', '#1f3d2b', '#4a4a4a'];

interface Pilgrim {
  /** Orbit angle (mataf / haram) or unused. */
  angle: number;
  /** Orbit radius (mataf / haram) or x position (masaa). */
  radius: number;
  /** Angular speed (mataf / haram) or z speed (masaa). */
  speed: number;
  /** Corridor z (masaa) and walk direction. */
  z: number;
  dir: number;
  /** Woman (abaya + head covering) or man (white ihram). */
  female: boolean;
  /** Cloth colour for the body instance. */
  cloth: string;
  /** Walk-cycle phase (seconds) — staggers the step bob. */
  phase: number;
  /** Base orbit radius, for the slow lane drift. */
  baseRadius: number;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic starting layout for the crowd (seeded, so every load
 *  looks the same). The returned objects are owned by the crowd ref and
 *  mutated every frame as the pilgrims walk. */
function buildPilgrims(scene: CrowdScene, count: number): Pilgrim[] {
  const rand = mulberry32(scene === 'mataf' ? 7 : scene === 'masaa' ? 21 : 42);
  return Array.from({ length: count }, () => {
    const female = rand() < 0.3;
    const cloth = female
      ? WOMENS_ABAYA[Math.floor(rand() * WOMENS_ABAYA.length)]
      : MENS_IHRAM[Math.floor(rand() * MENS_IHRAM.length)];
    if (scene === 'masaa') {
      return {
        angle: 0,
        radius: (rand() - 0.5) * 16,
        speed: 0.7 + rand() * 0.5,
        z: SAI_CORRIDOR.safa.z + 2 + rand() * (SAI_CORRIDOR.lengthM - 4),
        dir: rand() > 0.5 ? 1 : -1,
        female,
        cloth,
        phase: rand() * Math.PI * 2,
        baseRadius: 0,
      };
    }
    const radius =
      scene === 'mataf' ? MATAF_RADIUS_M + 2 + rand() * 13 : 34 + rand() * 16;
    const walkSpeed = (scene === 'mataf' ? 0.7 : 0.4) + rand() * 0.4;
    return {
      angle: rand() * Math.PI * 2,
      radius,
      speed: walkSpeed / radius,
      z: 0,
      dir: 1,
      female,
      cloth,
      phase: rand() * Math.PI * 2,
      baseRadius: radius,
    };
  });
}

export default function CrowdSystem({ scene, quality, reducedMotion }: CrowdSystemProps) {
  const count = CROWD_COUNT[quality];
  const bodiesRef = useRef<THREE.InstancedMesh>(null!);
  const headsRef = useRef<THREE.InstancedMesh>(null!);
  const hijabsRef = useRef<THREE.InstancedMesh>(null!);

  // Per-pilgrim walk state lives in a ref: the crowd mutates it every frame,
  // which is what refs are for (never state, never a useMemo value).
  const pilgrimsRef = useRef<Pilgrim[]>([]);

  // Geometries are offset so the instance origin sits at floor level:
  // body spans y 0.18..1.52, head sits at y ~1.62.
  const bodyGeo = useMemo(() => {
    const g = new THREE.CapsuleGeometry(0.24, 0.85, 4, 10);
    g.translate(0, 0.85, 0);
    return g;
  }, []);
  const headGeo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.17, 12, 12);
    g.translate(0, 1.62, 0);
    return g;
  }, []);
  // Head covering for women: a slightly larger sphere over the head,
  // in her abaya colour. Men get a zero-scale instance (hidden).
  const hijabGeo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.21, 12, 12);
    g.scale(1, 1.15, 1.05);
    g.translate(0, 1.62, 0);
    return g;
  }, []);
  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      headGeo.dispose();
      hijabGeo.dispose();
    };
  }, [bodyGeo, headGeo, hijabGeo]);

  // (Re)build the crowd and place every instance when the scene changes.
  useLayoutEffect(() => {
    pilgrimsRef.current = buildPilgrims(scene, count);
    const pilgrims = pilgrimsRef.current;
    const dummy = new THREE.Object3D();
    const colour = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const p = pilgrims[i];
      placePilgrim(dummy, scene, p);
      dummy.updateMatrix();
      bodiesRef.current.setMatrixAt(i, dummy.matrix);
      headsRef.current.setMatrixAt(i, dummy.matrix);
      // Head covering: full size for women, zero scale (hidden) for men.
      dummy.scale.setScalar(p.female ? 1 : 0);
      dummy.updateMatrix();
      hijabsRef.current.setMatrixAt(i, dummy.matrix);
      dummy.scale.setScalar(1);
      colour.set(p.cloth);
      bodiesRef.current.setColorAt(i, colour);
      hijabsRef.current.setColorAt(i, colour);
    }
    bodiesRef.current.instanceMatrix.needsUpdate = true;
    headsRef.current.instanceMatrix.needsUpdate = true;
    hijabsRef.current.instanceMatrix.needsUpdate = true;
    if (bodiesRef.current.instanceColor) bodiesRef.current.instanceColor.needsUpdate = true;
    if (hijabsRef.current.instanceColor) hijabsRef.current.instanceColor.needsUpdate = true;
  }, [scene, count]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const dummy = new THREE.Object3D();
    const pilgrims = pilgrimsRef.current;
    for (let i = 0; i < count; i++) {
      const p = pilgrims[i];
      if (scene === 'masaa') {
        // Walk speed breathes a little — nobody walks like a metronome.
        p.z += p.dir * p.speed * (1 + 0.15 * Math.sin(t * 0.11 + p.phase)) * dt;
        if (p.z > SAI_CORRIDOR.marwah.z - 2) {
          p.z = SAI_CORRIDOR.marwah.z - 2;
          p.dir = -1;
        } else if (p.z < SAI_CORRIDOR.safa.z + 2) {
          p.z = SAI_CORRIDOR.safa.z + 2;
          p.dir = 1;
        }
      } else {
        // Counter-clockwise: angle decreases, Kaaba on the pilgrim's left.
        // Speed breathes slightly, and the orbit radius drifts slowly so
        // the crowd does not walk in perfect concentric ruts.
        p.angle -= p.speed * (1 + 0.15 * Math.sin(t * 0.11 + p.phase)) * dt;
        p.radius = p.baseRadius + 0.4 * Math.sin(t * 0.07 + p.phase);
      }
      placePilgrim(dummy, scene, p, t);
      dummy.updateMatrix();
      bodiesRef.current.setMatrixAt(i, dummy.matrix);
      headsRef.current.setMatrixAt(i, dummy.matrix);
      dummy.scale.setScalar(p.female ? 1 : 0);
      dummy.updateMatrix();
      hijabsRef.current.setMatrixAt(i, dummy.matrix);
      dummy.scale.setScalar(1);
    }
    bodiesRef.current.instanceMatrix.needsUpdate = true;
    headsRef.current.instanceMatrix.needsUpdate = true;
    hijabsRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Body: capsule, base at y ~0.35, head at y ~1.62. One instance matrix
          is shared by body and head; the geometries carry their own offset. */}
      <instancedMesh
        ref={bodiesRef}
        args={[undefined, undefined, count]}
        geometry={bodyGeo}
        castShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.85} />
      </instancedMesh>
      <instancedMesh
        ref={headsRef}
        args={[undefined, undefined, count]}
        geometry={headGeo}
        castShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#d9b596" roughness={0.8} />
      </instancedMesh>
      {/* Women's head coverings, in each woman's abaya colour. */}
      <instancedMesh
        ref={hijabsRef}
        args={[undefined, undefined, count]}
        geometry={hijabGeo}
        castShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.85} />
      </instancedMesh>
    </group>
  );
}

/** Position the dummy at the pilgrim's place, facing its direction of
 *  travel. Body geometry is centred at y ~0.85, head at ~1.62, so the
 *  dummy sits at floor level. A small step bob (two steps per cycle)
 *  keeps the walk from looking like gliding. */
function placePilgrim(dummy: THREE.Object3D, scene: CrowdScene, p: Pilgrim, t = 0) {
  const bob = Math.abs(Math.sin(t * 3.2 + p.phase)) * 0.035;
  if (scene === 'masaa') {
    dummy.position.set(p.radius, bob, p.z);
    dummy.rotation.set(0, p.dir > 0 ? Math.PI : 0, 0);
    return;
  }
  const x = p.radius * Math.cos(p.angle);
  const z = p.radius * Math.sin(p.angle);
  dummy.position.set(x, bob, z);
  // Face along the CCW tangent (sin(angle), -cos(angle)). A dummy's forward
  // is -Z, so rotation.y = -angle.
  dummy.rotation.set(0, -p.angle, 0);
}
