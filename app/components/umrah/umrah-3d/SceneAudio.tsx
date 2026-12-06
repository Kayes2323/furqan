// SceneAudio — the wiring point for ambient sound in the Umrah 3D scenes.
//
// This prototype plays NO audio: there is no music, no recitation and no
// audio file here, and this component creates no <audio> element. It only
// carries the muted / volume state so the UI layer can wire its own ambient
// controls to it later, and so the canvas never starts sound on its own.
// When ambient audio is added, it must be opt-in (started from a user
// gesture) and must stay ambient-only — never music.
'use client';

export interface SceneAudioProps {
  muted: boolean;
  /** 0..1. */
  volume: number;
  onMutedChange?: (muted: boolean) => void;
  onVolumeChange?: (volume: number) => void;
}

export default function SceneAudio(props: SceneAudioProps) {
  // Intentionally renders nothing and starts no audio. `props` is the
  // wiring contract for the UI layer's future ambient controls.
  void props;
  return null;
}
