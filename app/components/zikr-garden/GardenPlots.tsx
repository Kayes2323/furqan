// GardenPlots — the six garden beds and the plants in them.
// Layout (shared with GardenTerrain and GardenDecor):
//   two rows of three beds, a stone path between the rows (z = 0)
//   and between the columns (x = ±4).
// `plotIndex` 0–2 is the back row (z = -4.6), 3–5 the front row
// (z = 4.6), left to right. A bed without a plant renders as an
// empty soil bed.
'use client';

import PlantModel from './PlantModel';
import type { GardenPlantView } from './garden-view-types';

export const PLOT_POSITIONS: Array<[number, number]> = [
  [-8, -4.6],
  [0, -4.6],
  [8, -4.6],
  [-8, 4.6],
  [0, 4.6],
  [8, 4.6],
];

/** Pond centre (x, y, z) — shared with terrain and decor. */
export const POND_POSITION: [number, number, number] = [12.5, 0, -8.5];

interface GardenPlotsProps {
  plants: GardenPlantView[];
  selectedPlantId: string | null;
  sway: boolean;
  onSelectPlant: (id: string) => void;
}

function PlotBed({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      {/* Raised soil bed. */}
      <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.4, 0.2, 2.6]} />
        <meshStandardMaterial color="#6b4a2f" roughness={1} />
      </mesh>
      {/* Stone edging around the bed. */}
      <mesh position={[0, 0.12, -1.36]}>
        <boxGeometry args={[3.6, 0.14, 0.14]} />
        <meshStandardMaterial color="#b8b0a4" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.12, 1.36]}>
        <boxGeometry args={[3.6, 0.14, 0.14]} />
        <meshStandardMaterial color="#b8b0a4" roughness={0.9} />
      </mesh>
      <mesh position={[-1.76, 0.12, 0]}>
        <boxGeometry args={[0.14, 0.14, 2.6]} />
        <meshStandardMaterial color="#b8b0a4" roughness={0.9} />
      </mesh>
      <mesh position={[1.76, 0.12, 0]}>
        <boxGeometry args={[0.14, 0.14, 2.6]} />
        <meshStandardMaterial color="#b8b0a4" roughness={0.9} />
      </mesh>
    </group>
  );
}

export default function GardenPlots({
  plants,
  selectedPlantId,
  sway,
  onSelectPlant,
}: GardenPlotsProps) {
  const byPlot = new Map(plants.map((p) => [p.plotIndex, p]));

  return (
    <group>
      {PLOT_POSITIONS.map(([x, z], plotIndex) => {
        const plant = byPlot.get(plotIndex);
        return (
          <group key={plotIndex}>
            <PlotBed x={x} z={z} />
            {plant !== undefined && (
              <PlantModel
                plant={plant}
                position={[x, 0.2, z]}
                selected={plant.id === selectedPlantId}
                sway={sway}
                onSelect={onSelectPlant}
              />
            )}
          </group>
        );
      })}
    </group>
  );
}
