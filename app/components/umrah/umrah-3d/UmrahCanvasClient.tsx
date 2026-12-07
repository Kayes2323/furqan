// UmrahCanvasClient — the entry point for the Umrah 3D journey. Another
// agent's UI calls this component with UmrahCanvasProps; the interface below
// is the contract and must not change.
//
// - Renders the <Canvas> (WebGL). If WebGL is unavailable or the context is
//   lost, onLoadError is called and the UI layer shows its fallback.
// - dpr and shadows follow `quality`; reducedMotion slows movement and
//   stills the crowd and hotspot pulses.
// - `tawafCircuits` is part of the contract for the UI's progress display;
//   the 3D layer itself never changes counters — it only reports completed
//   circuits / legs through the callbacks, and the UI updates progress
//   through the progress engine.
'use client';

import { Component, Suspense, useRef, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import type { UmrahSceneId } from '../../../lib/umrah/types';
import UmrahSceneRouter from './UmrahSceneRouter';
import PilgrimController, { createMovementInput } from './PilgrimController';
import DesktopControls from './DesktopControls';
import TouchControls from './TouchControls';
import SceneAudio from './SceneAudio';

export interface UmrahCanvasProps {
  scene: UmrahSceneId; mode: 'guided' | 'free';
  tawafCircuits: number; saiLegs: number;
  onTawafCircuitComplete: () => void;
  onSaiLegComplete: (from: 'safa' | 'marwah') => void;
  onLandmarkSelect: (landmarkId: string) => void;
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
  onLoadError: (message: string) => void;
}

/** Sky colour and fog per scene. Rendered as direct children of the
 *  <Canvas> below (never nested inside a scene component's <group>): a
 *  `<color attach="background">` inside a group only sets an unused
 *  property on that group and never reaches the scene — which is why every
 *  scene used to render against a dark void instead of its sky colour. */
const SCENE_BACKDROP: Record<
  UmrahSceneId,
  { bg: string; fog?: [string, number, number] }
> = {
  mataf: { bg: '#cfe0ea', fog: ['#cfe0ea', 130, 320] },
  haram: { bg: '#cfe0ea', fog: ['#cfe0ea', 130, 320] },
  masaa: { bg: '#e8e2d4' },
  miqat: { bg: '#dfe9e4', fog: ['#dfe9e4', 60, 160] },
  halq: { bg: '#e9e2d2', fog: ['#e9e2d2', 60, 160] },
};

/** Night sky for the Mataf / Haram scenes: deep blue night, warm gold
 *  floodlights on the Kaaba and minarets (see HaramArchitecture), and a
 *  pale moon — the night mood of the reference video. */
const NIGHT_BACKDROP: { bg: string; fog: [string, number, number] } = {
  bg: '#0a1526',
  fog: ['#0a1526', 120, 300],
};

class CanvasErrorBoundary extends Component<
  { onLoadError: (message: string) => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    this.props.onLoadError(`3D দৃশ্য লোড করা যায়নি: ${error.message}`);
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function UmrahCanvasClient({
  scene,
  mode,
  tawafCircuits,
  saiLegs,
  onTawafCircuitComplete,
  onSaiLegComplete,
  onLandmarkSelect,
  quality,
  reducedMotion,
  onLoadError,
}: UmrahCanvasProps) {
  const movementInputRef = useRef(createMovementInput());
  const [resetSignal, setResetSignal] = useState(0);
  // Guided camera defaults to the mode prop; the in-canvas toggle overrides
  // it locally until the mode prop changes the default again.
  const [guidedOverride, setGuidedOverride] = useState<boolean | null>(null);
  const guidedCamera = guidedOverride ?? mode === 'guided';
  // Ambient-audio state only — SceneAudio plays nothing in this prototype.
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.6);
  // Day / night for the Mataf and Haram scenes (night = warm gold
  // floodlights, as in the night footage of the reference video).
  const [night, setNight] = useState(false);
  const showNightToggle = scene === 'mataf' || scene === 'haram';
  const backdrop = night && showNightToggle ? NIGHT_BACKDROP : SCENE_BACKDROP[scene];

  // Device pixel ratio is capped (high: 1.75) so high-density phones do
  // not render at 2x-3x and burn the GPU on a full-screen reflector.
  const dpr: [number, number] =
    quality === 'low' ? [1, 1] : quality === 'medium' ? [1, 1.5] : [1, 1.75];

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#0e1a24]"
      style={{ touchAction: 'none' }}
    >
      <CanvasErrorBoundary onLoadError={onLoadError}>
        <Canvas
          dpr={dpr}
          shadows={quality === 'high' ? 'soft' : quality === 'medium'}
          camera={{ fov: 55, near: 0.1, far: 600, position: [24, 1.7, 0] }}
          gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              // The canvas fires this when it is removed from the page
              // (e.g. the user switches to the 2D map tab) — that is not a
              // failure, so only report a loss while still mounted.
              if (!gl.domElement.isConnected) return;
              onLoadError('WebGL context হারিয়ে গেছে — পৃষ্ঠাটি রিফ্রেশ করুন।');
            });
          }}
        >
          <color attach="background" args={[backdrop.bg]} />
          {backdrop.fog && (
            <fog attach="fog" args={backdrop.fog} />
          )}
          <Suspense fallback={null}>
            {/* Procedural environment map (v5): a small PMREM scene built
                from Lightformers — warm sun, cool sky, pale marble bounce
                — so gold and silk get real reflections instead of the flat
                emissive hacks they needed before. No HDR file is
                downloaded; the env renders once (frames={1}). */}
            <Environment resolution={256} frames={1} environmentIntensity={0.45}>
              <Lightformer
                form="rect"
                intensity={1.6}
                position={[0, 5, -9]}
                scale={[10, 10, 1]}
                color="#fff2d8"
              />
              <Lightformer
                form="rect"
                intensity={1}
                position={[-5, 1, -1]}
                scale={[8, 2, 1]}
                color="#cfe0ea"
              />
              <Lightformer
                form="rect"
                intensity={0.8}
                position={[5, 1, 1]}
                scale={[8, 2, 1]}
                color="#e8e2d4"
              />
              <Lightformer
                form="circle"
                intensity={1.2}
                position={[0, -5, 0]}
                scale={[6, 6, 1]}
                color="#d8d2c2"
              />
            </Environment>
            <UmrahSceneRouter
              scene={scene}
              quality={quality}
              reducedMotion={reducedMotion}
              tawafCircuits={tawafCircuits}
              saiLegs={saiLegs}
              onLandmarkSelect={onLandmarkSelect}
              timeOfDay={night && showNightToggle ? 'night' : 'day'}
            />
            <PilgrimController
              scene={scene}
              autoGuide={guidedCamera}
              reducedMotion={reducedMotion}
              movementInput={movementInputRef}
              resetSignal={resetSignal}
              saiLegs={saiLegs}
              onTawafCircuitComplete={onTawafCircuitComplete}
              onSaiLegComplete={onSaiLegComplete}
            />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>

      <DesktopControls
        scene={scene}
        guidedCamera={guidedCamera}
        onToggleGuidedCamera={() => setGuidedOverride(!guidedCamera)}
        onResetView={() => setResetSignal((s) => s + 1)}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
      />
      {/* Day / night toggle for the Mataf and Haram scenes (all devices). */}
      {showNightToggle && (
        <button
          type="button"
          onClick={() => setNight((n) => !n)}
          className="absolute right-3 top-3 z-10 rounded-full bg-black/55 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-sm"
          aria-pressed={night}
        >
          {night ? 'দিনের দৃশ্য' : 'রাতের দৃশ্য'}
        </button>
      )}
      <TouchControls
        scene={scene}
        onMove={(x, y) => {
          movementInputRef.current.moveX = x;
          movementInputRef.current.moveY = y;
        }}
        onRelease={() => {
          movementInputRef.current.moveX = 0;
          movementInputRef.current.moveY = 0;
        }}
        guidedCamera={guidedCamera}
        onToggleGuidedCamera={() => setGuidedOverride(!guidedCamera)}
        onResetView={() => setResetSignal((s) => s + 1)}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
      />
      <SceneAudio
        muted={muted}
        volume={volume}
        onMutedChange={setMuted}
        onVolumeChange={setVolume}
      />
    </div>
  );
}
