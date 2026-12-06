// MatafRoute — the visible Tawaf path on the Mataf floor: a soft ring on
// the 16 m circle from MATAF_WAYPOINTS, a marker disc at each waypoint, a
// green start/finish line at the Black Stone alignment, and small arrows
// pointing counter-clockwise (Kaaba on the pilgrim's left). The route
// passes outside Hijr Ismail — never through it.
'use client';

import { useMemo } from 'react';
import { MATAF_WAYPOINTS, MATAF_RADIUS_M } from '../../../lib/umrah/umrah-route-data';

const ROUTE_GREEN = '#2e7d5b';
const ROUTE_LINE = '#7fb89e';

function RouteArrow({ angle }: { angle: number }) {
  // Arrow at circle angle `angle`, pointing along the CCW tangent
  // (sin(angle), -cos(angle)) in (x, z). The cone points +Z after its own
  // rotation; the group yaw turns it onto the tangent.
  const x = MATAF_RADIUS_M * Math.cos(angle);
  const z = MATAF_RADIUS_M * Math.sin(angle);
  return (
    <group position={[x, 0.18, z]} rotation={[0, Math.PI - angle, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.45, 1.1, 4]} />
        <meshStandardMaterial color={ROUTE_GREEN} roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function MatafRoute() {
  const arrows = useMemo(
    () => Array.from({ length: 12 }, (_, i) => -((i + 0.5) / 12) * Math.PI * 2),
    [],
  );
  return (
    <group>
      {/* Soft ring marking the Tawaf circle. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[MATAF_RADIUS_M - 0.35, MATAF_RADIUS_M + 0.35, 64]} />
        <meshStandardMaterial color={ROUTE_LINE} roughness={0.5} transparent opacity={0.55} />
      </mesh>

      {/* Waypoint discs; the start/finish line (waypoint 0) is green. */}
      {MATAF_WAYPOINTS.map((w, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[w.x, 0.03, w.z]}
        >
          <circleGeometry args={[i === 0 ? 0.7 : 0.45, 24]} />
          <meshStandardMaterial
            color={i === 0 ? ROUTE_GREEN : '#f5f2e8'}
            roughness={0.4}
          />
        </mesh>
      ))}

      {/* Start/finish line at the Black Stone alignment (16, 0), across the
          path, perpendicular to the direction of travel (north). */}
      <mesh position={[16, 0.04, 0]}>
        <boxGeometry args={[3.2, 0.03, 0.6]} />
        <meshStandardMaterial color={ROUTE_GREEN} roughness={0.4} />
      </mesh>

      {arrows.map((a, i) => (
        <RouteArrow key={i} angle={a} />
      ))}
    </group>
  );
}
