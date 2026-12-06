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
import { MATAF_RADIUS_M } from '../../../lib/umrah/umrah-route-data';

type CrowdScene = 'mataf' | 'masaa' | 'haram';

interface CrowdSystemProps {
  scene: CrowdScene;
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
}

const CROWD_COUNT = { low: 36, medium: 110, high: 220 } as const;

const CLOTH_COLOURS = ['#f5f2ea', '#efe9dc', '#e3ddd0', '#d8cfc0', '#cfd4d6', '#e8e4da'];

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
    if (scene === 'masaa') {
      return {
        angle: 0,
        radius: (rand() - 0.5) * 16,
        speed: 0.7 + rand() * 0.5,
        z: -58 + rand() * 116,
        dir: rand() > 0.5 ? 1 : -1,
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
    };
  });
}

export default function CrowdSystem({ scene, quality, reducedMotion }: CrowdSystemProps) {
  const count = CROWD_COUNT[quality];
  const bodiesRef = useRef<THREE.InstancedMesh>(null!);
  const headsRef = useRef<THREE.InstancedMesh>(null!);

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
  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      headGeo.dispose();
    };
  }, [bodyGeo, headGeo]);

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
      colour.set(CLOTH_COLOURS[i % CLOTH_COLOURS.length]);
      bodiesRef.current.setColorAt(i, colour);
    }
    bodiesRef.current.instanceMatrix.needsUpdate = true;
    headsRef.current.instanceMatrix.needsUpdate = true;
    if (bodiesRef.current.instanceColor) bodiesRef.current.instanceColor.needsUpdate = true;
    if (headsRef.current.instanceColor) headsRef.current.instanceColor.needsUpdate = true;
  }, [scene, count]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const dummy = new THREE.Object3D();
    const pilgrims = pilgrimsRef.current;
    for (let i = 0; i < count; i++) {
      const p = pilgrims[i];
      if (scene === 'masaa') {
        p.z += p.dir * p.speed * dt;
        if (p.z > 58) {
          p.z = 58;
          p.dir = -1;
        } else if (p.z < -58) {
          p.z = -58;
          p.dir = 1;
        }
      } else {
        // Counter-clockwise: angle decreases, Kaaba on the pilgrim's left.
        p.angle -= p.speed * dt;
      }
      placePilgrim(dummy, scene, p);
      dummy.updateMatrix();
      bodiesRef.current.setMatrixAt(i, dummy.matrix);
      headsRef.current.setMatrixAt(i, dummy.matrix);
    }
    bodiesRef.current.instanceMatrix.needsUpdate = true;
    headsRef.current.instanceMatrix.needsUpdate = true;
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
    </group>
  );
}

/** Position the dummy at the pilgrim's place, facing its direction of
 *  travel. Body geometry is centred at y ~0.85, head at ~1.62, so the
 *  dummy sits at floor level. */
function placePilgrim(dummy: THREE.Object3D, scene: CrowdScene, p: Pilgrim) {
  if (scene === 'masaa') {
    dummy.position.set(p.radius, 0, p.z);
    dummy.rotation.set(0, p.dir > 0 ? Math.PI : 0, 0);
    return;
  }
  const x = p.radius * Math.cos(p.angle);
  const z = p.radius * Math.sin(p.angle);
  dummy.position.set(x, 0, z);
  // Face along the CCW tangent (sin(angle), -cos(angle)). A dummy's forward
  // is -Z, so rotation.y = -angle.
  dummy.rotation.set(0, -p.angle, 0);
}
