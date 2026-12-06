// DesktopControls — keyboard/mouse hints and buttons for the Umrah 3D
// canvas on desktop: guided-camera toggle, reset view, mute. Hidden on
// coarse-pointer (touch) devices, where TouchControls takes over.
'use client';

import type { UmrahSceneId } from '../../../lib/umrah/types';

interface DesktopControlsProps {
  /** Current scene — in the Mataf / Haram the reset button reads as a
   *  "return to the Kaaba" button instead of a generic reset. */
  scene: UmrahSceneId;
  guidedCamera: boolean;
  onToggleGuidedCamera: () => void;
  onResetView: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export default function DesktopControls({
  scene,
  guidedCamera,
  onToggleGuidedCamera,
  onResetView,
  muted,
  onToggleMute,
}: DesktopControlsProps) {
  const resetLabel = scene === 'mataf' || scene === 'haram' ? 'কাবার দিকে ফিরুন' : 'শুরুতে ফিরুন';
  return (
    <div className="pointer-events-none absolute inset-0 hidden [@media(pointer:fine)]:block">
      <div className="pointer-events-auto absolute left-3 top-3 max-w-[240px] rounded-xl bg-black/55 px-3 py-2 text-[12px] leading-5 text-white backdrop-blur-sm">
        <p className="font-semibold">কীভাবে ঘুরবেন</p>
        <p>WASD / তীর চিহ্ন — হাঁটা</p>
        <p>মাউস ড্র্যাগ — তাকানো</p>
        <p>ডাবল-ক্লিক — পয়েন্টার লক (Esc-এ বের হবেন)</p>
        <p>সোনালি চিহ্নে ক্লিক — স্থানের তথ্য</p>
      </div>
      <div className="pointer-events-auto absolute bottom-3 right-3 flex gap-2">
        <button
          type="button"
          onClick={onToggleGuidedCamera}
          className="rounded-full bg-black/55 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-sm"
          aria-pressed={guidedCamera}
        >
          {guidedCamera ? 'গাইডেড ক্যামেরা: চালু' : 'গাইডেড ক্যামেরা: বন্ধ'}
        </button>
        <button
          type="button"
          onClick={onResetView}
          className="rounded-full bg-black/55 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-sm"
        >
          {resetLabel}
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          className="rounded-full bg-black/55 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-sm"
          aria-pressed={muted}
        >
          {muted ? 'শব্দ: বন্ধ' : 'শব্দ: চালু'}
        </button>
      </div>
    </div>
  );
}
