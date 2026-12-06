// GardenCanvasClient — the public entry point for the Dhikr Garden
// 3D view. The session / journey layer renders this component with
// GardenCanvasProps; the interface in garden-view-types.ts is the
// contract and must not change.
//
// - The WebGL scene (GardenScene) loads lazily with ssr:false, so the
//   page server-renders without WebGL and the canvas chunk only
//   downloads when the garden is shown.
// - Any load / render failure, or a lost WebGL context, falls back to
//   the 2D garden (WebGLFallback) — selection keeps working there.
// - Reset Camera restores the starting isometric angle.
// - This component never changes progress: it only reports the tapped
//   plant through onSelectPlant.
'use client';

import { Component, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import type { GardenCanvasProps } from './garden-view-types';
import GardenLoading from './GardenLoading';
import WebGLFallback from './WebGLFallback';
import type { GardenSceneProps } from './GardenScene';

const GardenScene = dynamic<GardenSceneProps>(
  () => import('./GardenScene'),
  { ssr: false, loading: () => <GardenLoading /> },
);

class GardenErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function GardenCanvasClient({
  plants,
  selectedPlantId,
  onSelectPlant,
  quality,
  reducedMotion,
  onReady,
}: GardenCanvasProps) {
  const [failed, setFailed] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  if (failed) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <WebGLFallback
          plants={plants}
          selectedPlantId={selectedPlantId}
          onSelectPlant={onSelectPlant}
        />
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#dcead2]"
      style={{ touchAction: 'none' }}
    >
      <GardenErrorBoundary onError={() => setFailed(true)}>
        <GardenScene
          plants={plants}
          selectedPlantId={selectedPlantId}
          onSelectPlant={onSelectPlant}
          quality={quality}
          reducedMotion={reducedMotion}
          resetSignal={resetSignal}
          onReady={onReady}
          onWebGLLost={() => setFailed(true)}
        />
      </GardenErrorBoundary>

      <button
        type="button"
        onClick={() => setResetSignal((s) => s + 1)}
        className="absolute bottom-3 right-3 z-10 rounded-full bg-black/55 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-sm"
      >
        ক্যামেরা রিসেট
      </button>
    </div>
  );
}
