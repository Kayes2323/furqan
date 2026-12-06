// MiqatScene — a small, quiet diorama for the Miqat lesson: the Ihram
// garments shown as folded white cloth on a low table and a hanging cloth
// on a stand, with standing information panels around a circular platform.
//
// The scene is deliberately richer than a bare table: a stone boundary
// arch and a ring of boundary stones mark the Miqat limit, a direction
// signpost points the way onward, a checklist board shows the preparation
// steps as ticks (the wording itself lives in the UI layer), a basket of
// rolled cloths, sandals and a second folded set show the packing, and
// dunes, palms and a low stone wall give the desert setting. Deliberately
// no human figure: the garments alone carry the lesson. All geometry is
// procedural; no downloaded asset is used.
'use client';

import * as THREE from 'three';

interface MiqatSceneProps {
  quality: 'low' | 'medium' | 'high';
}

const CLOTH = '#f7f5ef';
const PANEL = '#e6ddc8';
const STONE = '#b8ab8c';
const SAND = '#d9c49a';

function InfoPanel({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.12, 2.2, 1.7]} />
        <meshStandardMaterial color="#8a7a5a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.35, 0.09]}>
        <boxGeometry args={[0.04, 1.5, 1.4]} />
        <meshStandardMaterial color={PANEL} roughness={0.5} />
      </mesh>
      {/* Lines suggesting text — the real wording lives in the UI layer. */}
      {[0.4, 0.1, -0.2].map((y, i) => (
        <mesh key={i} position={[0, 1.35 + y, 0.12]}>
          <boxGeometry args={[0.02, 0.08, 1.0 - i * 0.2]} />
          <meshStandardMaterial color="#9a8c6c" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/** Preparation checklist board: four ticked rows (green tick cube + line
 *  bars). The step wording lives in the UI layer; here only the visual
 *  shape of a checklist is shown. */
function ChecklistBoard({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.12, 2.3, 2.2]} />
        <meshStandardMaterial color="#8a7a5a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.4, 0.09]}>
        <boxGeometry args={[0.04, 1.7, 1.9]} />
        <meshStandardMaterial color={PANEL} roughness={0.5} />
      </mesh>
      {[0.55, 0.15, -0.25, -0.65].map((y, i) => (
        <group key={i} position={[0, 1.4 + y, 0.12]}>
          {/* Green tick square. */}
          <mesh position={[-0.65, 0, 0]}>
            <boxGeometry args={[0.02, 0.22, 0.22]} />
            <meshStandardMaterial color="#2e7d5b" roughness={0.4} />
          </mesh>
          {/* Line bars suggesting the step text. */}
          <mesh position={[0.25, 0.04, 0]}>
            <boxGeometry args={[0.02, 0.06, 1.1]} />
            <meshStandardMaterial color="#9a8c6c" roughness={0.6} />
          </mesh>
          <mesh position={[0.25, -0.06, 0]}>
            <boxGeometry args={[0.02, 0.06, 0.8]} />
            <meshStandardMaterial color="#b3a887" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Direction signpost: a post with an arrow board pointing onward (north,
 *  towards the platform and the way to Makkah). */
function DirectionSign({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 2.2, 8]} />
        <meshStandardMaterial color="#6a5f4a" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.9, 0]} castShadow>
        <boxGeometry args={[0.08, 0.5, 1.5]} />
        <meshStandardMaterial color="#efe9db" roughness={0.5} />
      </mesh>
      {/* Arrowhead pointing forward (-z). */}
      <mesh position={[0, 1.9, -0.95]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.3, 0.5, 4]} />
        <meshStandardMaterial color="#2e7d5b" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.9, 0.1]}>
        <boxGeometry args={[0.02, 0.08, 1.0]} />
        <meshStandardMaterial color="#9a8c6c" roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Stone boundary arch marking the Miqat limit. */
function BoundaryArch({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, 1.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 3.2, 0.7]} />
          <meshStandardMaterial color={STONE} roughness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 3.35, 0]} castShadow>
        <boxGeometry args={[5.4, 0.5, 0.8]} />
        <meshStandardMaterial color={STONE} roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.95, 0]} castShadow>
        <sphereGeometry args={[0.35, 16, 12]} />
        <meshStandardMaterial color="#c9a227" roughness={0.3} metalness={0.7} />
      </mesh>
    </group>
  );
}

/** A desert palm: tilted trunk, six drooping fronds, a small date cluster. */
function PalmTree({ position, rotationY, scale = 1 }: { position: [number, number, number]; rotationY: number; scale?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 1.7, 0]} rotation={[0, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.14, 0.2, 3.4, 8]} />
        <meshStandardMaterial color="#8a6f4d" roughness={0.9} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.9, 3.5, Math.sin(a) * 0.9]}
            rotation={[Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]}
            castShadow
          >
            <boxGeometry args={[1.9, 0.05, 0.4]} />
            <meshStandardMaterial color="#5d7a4a" roughness={0.8} />
          </mesh>
        );
      })}
      <mesh position={[0.2, 3.3, 0.1]}>
        <sphereGeometry args={[0.22, 10, 10]} />
        <meshStandardMaterial color="#a8842c" roughness={0.7} />
      </mesh>
    </group>
  );
}

export default function MiqatScene({ quality }: MiqatSceneProps) {
  const boundaryStones = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return { x: 9 * Math.cos(a), z: 9 * Math.sin(a), ry: -a };
  });
  // Low stone wall arc behind (north of) the platform: angles centred on
  // 3π/2, i.e. the -z side, spanning ~162°.
  const wallStones = Array.from({ length: 9 }, (_, i) => {
    const a = (Math.PI * 3) / 2 + ((i / 8) - 0.5) * Math.PI * 0.9;
    return { x: 11.5 * Math.cos(a), z: 11.5 * Math.sin(a), ry: -a };
  });
  const dunes: Array<[number, number, number, number]> = [
    [18, -14, 6, 1.2],
    [-20, -10, 7, 1.5],
    [22, 10, 5, 1],
    [-16, 16, 6.5, 1.3],
    [0, -22, 8, 1.6],
  ];
  return (
    <group>
      {/* Sky and fog are set on the scene itself by SceneBackdrop in
          UmrahCanvasClient. */}
      <ambientLight intensity={0.75} />
      <directionalLight
        position={[15, 30, 10]}
        intensity={1.3}
        castShadow={quality !== 'low'}
      />

      {/* Ground: sandy desert disc with a lighter inner area. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[34, 48]} />
        <meshStandardMaterial color={SAND} roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <circleGeometry args={[13, 48]} />
        <meshStandardMaterial color="#ddd6c2" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <cylinderGeometry args={[6.5, 6.8, 0.4, 48]} />
        <meshStandardMaterial color="#efe9db" roughness={0.4} />
      </mesh>

      {/* Ring of boundary stones marking the Miqat limit. */}
      {boundaryStones.map((s, i) => (
        <mesh key={i} position={[s.x, 0.25, s.z]} rotation={[0, s.ry, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.55, 0.5, 0.35]} />
          <meshStandardMaterial color={STONE} roughness={0.85} />
        </mesh>
      ))}

      {/* Stone boundary arch at the north end of the platform. */}
      <BoundaryArch position={[0, 0.4, -8.5]} />

      {/* Low stone wall arc behind the platform. */}
      {wallStones.map((s, i) => (
        <mesh key={i} position={[s.x, 0.4, s.z]} rotation={[0, s.ry, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.1, 0.8, 0.5]} />
          <meshStandardMaterial color={STONE} roughness={0.85} />
        </mesh>
      ))}

      {/* Desert dunes beyond the walkable area. */}
      {dunes.map(([x, z, r, s], i) => (
        <mesh key={i} position={[x, 0, z]} scale={[s, s * 0.22, s]} receiveShadow>
          <sphereGeometry args={[r, 24, 12]} />
          <meshStandardMaterial color="#dcc79e" roughness={1} />
        </mesh>
      ))}

      {/* Palm trees framing the diorama. */}
      <PalmTree position={[14, 0, -10]} rotationY={0.4} />
      <PalmTree position={[-15, 0, -6]} rotationY={2.1} scale={0.85} />
      <PalmTree position={[13, 0, 12]} rotationY={1.2} scale={0.9} />

      {/* Low table with two folded Ihram cloths (izar and rida). */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.9, 1.6]} />
          <meshStandardMaterial color="#7a6a4e" roughness={0.6} />
        </mesh>
        <mesh position={[-0.7, 1.5, 0]} castShadow>
          <boxGeometry args={[1.2, 0.35, 1.1]} />
          <meshStandardMaterial color={CLOTH} roughness={0.9} />
        </mesh>
        <mesh position={[0.7, 1.5, 0]} castShadow>
          <boxGeometry args={[1.2, 0.35, 1.1]} />
          <meshStandardMaterial color={CLOTH} roughness={0.9} />
        </mesh>
      </group>

      {/* Hanging cloth on a stand, showing the unstitched wrap. */}
      <group position={[3.6, 0, -1.5]}>
        <mesh position={[0, 1.6, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 3.2, 8]} />
          <meshStandardMaterial color="#6a5f4a" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0, 1.4, 0.1]} castShadow>
          <boxGeometry args={[0.06, 0.06, 2.2]} />
          <meshStandardMaterial color="#6a5f4a" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0, 1.7, 0.1]} castShadow>
          <cylinderGeometry args={[0.9, 1.0, 1.8, 24, 1, true]} />
          <meshStandardMaterial color={CLOTH} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Low bench with a second folded cloth set. */}
      <group position={[-3.4, 0, 2.6]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.7, 1]} />
          <meshStandardMaterial color="#7a6a4e" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[1.0, 0.3, 0.7]} />
          <meshStandardMaterial color={CLOTH} roughness={0.9} />
        </mesh>
      </group>

      {/* Woven basket with rolled cloths, and a pair of sandals. */}
      <group position={[2.8, 0, 3.4]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.45, 0.7, 16, 1, true]} />
          <meshStandardMaterial color="#a8842c" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        {[-0.2, 0.15].map((x, i) => (
          <mesh key={i} position={[x, 0.85, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.7, 12]} />
            <meshStandardMaterial color={CLOTH} roughness={0.9} />
          </mesh>
        ))}
      </group>
      <group position={[1.6, 0, 2.3]} rotation={[0, -0.4, 0]}>
        {[-0.25, 0.25].map((x) => (
          <mesh key={x} position={[x, 0.08, 0]} castShadow>
            <boxGeometry args={[0.28, 0.12, 0.7]} />
            <meshStandardMaterial color="#6a5f4a" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Direction signpost pointing onward from the platform. */}
      <DirectionSign position={[5.6, 0, 5.2]} rotationY={0} />

      {/* Preparation checklist board. */}
      <ChecklistBoard position={[-5.6, 0, 4.6]} rotationY={0.7} />

      <InfoPanel position={[-4.6, 0.4, -3]} rotationY={0.7} />
      <InfoPanel position={[4.8, 0.4, 2.6]} rotationY={-2.2} />
      <InfoPanel position={[0, 0.4, -5.4]} rotationY={0} />
    </group>
  );
}
