// GardenScene — the WebGL canvas and everything in it: morning
// daylight, soft shadows, terrain, plots, pond and decor. Loaded
// with ssr:false by GardenCanvasClient, so this module never runs
// during server rendering.
//
// Quality drives the cost: low = no shadows, dpr 1, no sway;
// medium = shadows 1024, dpr up to 1.5, sway on; high = soft
// shadows 2048, dpr up to 1.75, sway on, densest grass/flowers.
'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import type { GardenPlantView, GardenQuality } from './garden-view-types';
import GardenCamera, {
  GARDEN_CAMERA_HOME,
  GARDEN_CAMERA_HOME_PORTRAIT,
} from './GardenCamera';
import GardenTerrain from './GardenTerrain';
import GardenPlots from './GardenPlots';
import GardenPond from './GardenPond';
import GardenDecor from './GardenDecor';

export interface GardenSceneProps {
  plants: GardenPlantView[];
  selectedPlantId: string | null;
  onSelectPlant: (id: string) => void;
  quality: GardenQuality;
  reducedMotion: boolean;
  resetSignal: number;
  onReady?: () => void;
  onWebGLLost: () => void;
}

export default function GardenScene({
  plants,
  selectedPlantId,
  onSelectPlant,
  quality,
  reducedMotion,
  resetSignal,
  onReady,
  onWebGLLost,
}: GardenSceneProps) {
  const dpr: [number, number] =
    quality === 'low' ? [1, 1] : quality === 'medium' ? [1, 1.5] : [1, 1.75];
  const shadows = quality === 'low' ? false : quality === 'high' ? 'soft' : true;
  const sway = quality !== 'low' && !reducedMotion;
  // This module only ever runs on the client (ssr:false), so reading
  // the viewport here is safe. Portrait phones start further back so
  // the whole garden fits; Reset Camera returns to the same spot.
  const isPortrait =
    typeof window !== 'undefined' &&
    window.innerWidth / window.innerHeight < 1;
  const homePosition = isPortrait
    ? GARDEN_CAMERA_HOME_PORTRAIT
    : GARDEN_CAMERA_HOME;

  return (
    <Canvas
      dpr={dpr}
      shadows={shadows}
      camera={{ fov: 38, near: 0.1, far: 220, position: homePosition }}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        onReady?.();
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          // Fires when the canvas is removed from the page too — only
          // treat a loss while still mounted as a failure.
          if (!gl.domElement.isConnected) return;
          onWebGLLost();
        });
      }}
    >
      {/* Morning sky. Direct child of Canvas so it reaches the scene. */}
      <color attach="background" args={['#bfd9e8']} />
      <fog attach="fog" args={['#bfd9e8', 70, 160]} />

      {/* Daylight: soft hemisphere fill + a warm sun with shadows. */}
      <hemisphereLight args={['#cfe8f5', '#5d7a4a', 0.75]} />
      <directionalLight
        position={[18, 26, 10]}
        intensity={1.6}
        color="#fff2d8"
        castShadow={quality !== 'low'}
        shadow-mapSize-width={quality === 'high' ? 2048 : 1024}
        shadow-mapSize-height={quality === 'high' ? 2048 : 1024}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={1}
        shadow-camera-far={80}
        shadow-bias={-0.0004}
      />

      <Suspense fallback={null}>
        <GardenTerrain quality={quality} />
        <GardenPlots
          plants={plants}
          selectedPlantId={selectedPlantId}
          sway={sway}
          onSelectPlant={onSelectPlant}
        />
        <GardenPond />
        <GardenDecor quality={quality} />
        <GardenCamera resetSignal={resetSignal} homePosition={homePosition} />
      </Suspense>
    </Canvas>
  );
}
