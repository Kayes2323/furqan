// TouchControls — touch controls for the Umrah 3D canvas: a virtual
// joystick (bottom-left) for walking, big buttons (bottom-right) for the
// guided camera, reset view and mute. Look is by dragging anywhere on the
// canvas itself (handled by PilgrimController). Only shown on
// coarse-pointer (touch) devices.
//
// Movement is reported through onMove/onRelease callbacks; the parent owns
// the mutable movement input (a ref) that the pilgrim controller reads.
'use client';

import { useRef, useState } from 'react';
import type { UmrahSceneId } from '../../../lib/umrah/types';

interface TouchControlsProps {
  scene: UmrahSceneId;
  /** -1..1, x = strafe right, y = forward. */
  onMove: (x: number, y: number) => void;
  onRelease: () => void;
  guidedCamera: boolean;
  onToggleGuidedCamera: () => void;
  onResetView: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

const STICK_RADIUS_PX = 48;
/** Stick travel below this fraction of the radius is ignored, so a
 *  resting thumb does not drift the pilgrim. */
const STICK_DEAD_ZONE = 0.12;

export default function TouchControls({
  scene,
  onMove,
  onRelease,
  guidedCamera,
  onToggleGuidedCamera,
  onResetView,
  muted,
  onToggleMute,
}: TouchControlsProps) {
  const resetLabel = scene === 'mataf' || scene === 'haram' ? 'কাবার দিকে ফিরুন' : 'শুরুতে ফিরুন';
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const updateStick = (clientX: number, clientY: number) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > STICK_RADIUS_PX) {
      dx = (dx / len) * STICK_RADIUS_PX;
      dy = (dy / len) * STICK_RADIUS_PX;
    }
    setKnob({ x: dx, y: dy });
    // Up on the stick is forward. Inside the dead zone, report no movement.
    const mag = Math.hypot(dx, dy) / STICK_RADIUS_PX;
    if (mag < STICK_DEAD_ZONE) {
      onMove(0, 0);
      return;
    }
    onMove(dx / STICK_RADIUS_PX, -dy / STICK_RADIUS_PX);
  };

  const releaseStick = () => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    setActive(false);
    onRelease();
  };

  return (
    <div className="pointer-events-none absolute inset-0 hidden [@media(pointer:coarse)]:block">
      {/* Virtual joystick, bottom-left. */}
      <div
        ref={baseRef}
        className="pointer-events-auto absolute bottom-6 left-5 h-28 w-28 touch-none rounded-full bg-black/40 backdrop-blur-sm"
        style={{ touchAction: 'none' }}
        onPointerDown={(e) => {
          pointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          setActive(true);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (pointerIdRef.current !== e.pointerId) return;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={releaseStick}
        onPointerCancel={releaseStick}
        role="application"
        aria-label="হাঁটার জয়স্টিক"
      >
        <div
          className={`absolute left-1/2 top-1/2 h-12 w-12 rounded-full ${
            active ? 'bg-white/80' : 'bg-white/50'
          }`}
          style={{
            transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))`,
          }}
        />
      </div>

      {/* Big buttons, bottom-right. */}
      <div className="pointer-events-auto absolute bottom-6 right-4 flex flex-col gap-3">
        <button
          type="button"
          onClick={onToggleGuidedCamera}
          className="min-h-12 rounded-full bg-black/55 px-5 py-3 text-[14px] font-semibold text-white backdrop-blur-sm"
          aria-pressed={guidedCamera}
        >
          {guidedCamera ? 'গাইডেড: চালু' : 'গাইডেড: বন্ধ'}
        </button>
        <button
          type="button"
          onClick={onResetView}
          className="min-h-12 rounded-full bg-black/55 px-5 py-3 text-[14px] font-semibold text-white backdrop-blur-sm"
        >
          {resetLabel}
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          className="min-h-12 rounded-full bg-black/55 px-5 py-3 text-[14px] font-semibold text-white backdrop-blur-sm"
          aria-pressed={muted}
        >
          {muted ? 'শব্দ: বন্ধ' : 'শব্দ: চালু'}
        </button>
      </div>
    </div>
  );
}
