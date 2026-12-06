// HalqScene — a calm, quiet courtyard for the Halq / Taqsir lesson: low
// benches around a small domed pavilion, soft warm light, one standing
// information board. A still, instructional scene — no barber play, no
// depiction of shaving.
'use client';

interface HalqSceneProps {
  quality: 'low' | 'medium' | 'high';
}

export default function HalqScene({ quality }: HalqSceneProps) {
  return (
    <group>
      <color attach="background" args={['#e9e2d2']} />
      <fog attach="fog" args={['#e9e2d2', 60, 160]} />
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[-15, 28, 12]}
        intensity={1.2}
        castShadow={quality !== 'low'}
      />

      {/* Courtyard floor. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[26, 48]} />
        <meshStandardMaterial color="#e3dcc9" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[7.5, 8.1, 48]} />
        <meshStandardMaterial color="#c9bfa4" roughness={0.6} />
      </mesh>

      {/* Small domed pavilion at the centre. */}
      <group position={[0, 0, -2]}>
        {[-2.6, 2.6].map((x) =>
          [-2.6, 2.6].map((z) => (
            <mesh key={`${x}:${z}`} position={[x, 1.4, z]} castShadow>
              <cylinderGeometry args={[0.22, 0.26, 2.8, 10]} />
              <meshStandardMaterial color="#f2efe7" roughness={0.45} />
            </mesh>
          )),
        )}
        <mesh position={[0, 3.1, 0]} castShadow>
          <boxGeometry args={[6.4, 0.35, 6.4]} />
          <meshStandardMaterial color="#d8cfb6" roughness={0.55} />
        </mesh>
        <mesh position={[0, 4.1, 0]} castShadow>
          <sphereGeometry args={[2.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#c9a227" roughness={0.3} metalness={0.7} />
        </mesh>
      </group>

      {/* Low benches around the courtyard. */}
      {[
        [-6, 3, 0.5],
        [6, 3, -0.5],
        [-6, -6, 1.2],
        [6, -6, -1.2],
      ].map(([x, z, ry], i) => (
        <mesh key={i} position={[x, 0.45, z]} rotation={[0, ry, 0]} castShadow receiveShadow>
          <boxGeometry args={[3, 0.9, 1]} />
          <meshStandardMaterial color="#b09d78" roughness={0.7} />
        </mesh>
      ))}

      {/* Standing information board. */}
      <group position={[0, 0, 6.5]}>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[0.12, 2.2, 1.8]} />
          <meshStandardMaterial color="#8a7a5a" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.35, -0.09]}>
          <boxGeometry args={[0.04, 1.5, 1.5]} />
          <meshStandardMaterial color="#efe8d6" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}
