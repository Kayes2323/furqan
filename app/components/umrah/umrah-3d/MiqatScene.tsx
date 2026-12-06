// MiqatScene — a small, quiet diorama for the Miqat lesson: the Ihram
// garments shown as folded white cloth on a low table and a hanging cloth
// on a stand, with standing information panels around a circular platform.
// Deliberately no human figure: the garments alone carry the lesson.
'use client';

import * as THREE from 'three';

interface MiqatSceneProps {
  quality: 'low' | 'medium' | 'high';
}

const CLOTH = '#f7f5ef';
const PANEL = '#e6ddc8';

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

export default function MiqatScene({ quality }: MiqatSceneProps) {
  return (
    <group>
      <color attach="background" args={['#dfe9e4']} />
      <fog attach="fog" args={['#dfe9e4', 60, 160]} />
      <ambientLight intensity={0.75} />
      <directionalLight
        position={[15, 30, 10]}
        intensity={1.3}
        castShadow={quality !== 'low'}
      />

      {/* Ground and circular platform. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[30, 48]} />
        <meshStandardMaterial color="#ddd6c2" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <cylinderGeometry args={[6.5, 6.8, 0.4, 48]} />
        <meshStandardMaterial color="#efe9db" roughness={0.4} />
      </mesh>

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

      <InfoPanel position={[-4.6, 0.4, -3]} rotationY={0.7} />
      <InfoPanel position={[4.8, 0.4, 2.6]} rotationY={-2.2} />
      <InfoPanel position={[0, 0.4, -5.4]} rotationY={0} />
    </group>
  );
}
