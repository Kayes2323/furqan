// Umrah Journey — versioned localStorage persistence (device-local only,
// same pattern as the Quran Journey: progress never leaves this device and
// never implies sync). Safe reads/writes: malformed data yields fresh
// progress, and reset touches ONLY the Umrah key.
'use client';

import { UMRAH_PROGRESS_STORAGE_KEY } from './types.ts';
import type { UmrahLearningProgress } from './types.ts';
import { emptyProgress, parseStoredProgress } from './progress-engine.ts';

export function loadUmrahProgress(): UmrahLearningProgress {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return emptyProgress();
    return parseStoredProgress(window.localStorage.getItem(UMRAH_PROGRESS_STORAGE_KEY));
  } catch {
    return emptyProgress();
  }
}

export function saveUmrahProgress(p: UmrahLearningProgress): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(UMRAH_PROGRESS_STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Storage full / unavailable: learning continues in-memory for the session.
  }
}

/** Removes ONLY the Umrah progress key. Call only after user confirmation. */
export function resetUmrahProgress(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(UMRAH_PROGRESS_STORAGE_KEY);
  } catch {
    // Nothing to do — the key is already effectively gone.
  }
}
