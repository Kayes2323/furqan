// ═══════════════════════════════════════════
// FURQAN — Dhikr Garden: localStorage persistence
//
// Thin I/O layer only — all real logic lives in zikr-garden-engine.ts
// (pure, unit-tested). Mirrors the tracker / journey convention:
// try/catch around localStorage, a typed-and-sanitized load via
// migrateGardenData, a plain JSON.stringify save.
//
// NOTE ON SYNC: this storage is localStorage-only — it lives on this
// device/browser only and does not sync across devices. Firebase /
// Firestore / Auth are effectively unused in this repo (no auth, no
// rules), so no cloud sync is attempted or claimed.
// ═══════════════════════════════════════════

import { defaultGardenData, migrateGardenData } from './zikr-garden-engine.ts';
import type { GardenData } from './zikr-garden-types.ts';

export const GARDEN_KEY = 'furqan_zikr_garden_v1';

/** First run seeds the six default plants; later loads return the
 *  stored garden (migrated). Corrupt or unreadable data falls back to
 *  the defaults rather than crashing — the untouched raw string stays
 *  in localStorage, since we only ever call setItem with a value this
 *  module itself produced. */
export function loadGardenData(): GardenData {
  if (typeof window === 'undefined') return defaultGardenData(new Date().toISOString());
  try {
    const raw = localStorage.getItem(GARDEN_KEY);
    if (!raw) {
      const fresh = defaultGardenData(new Date().toISOString());
      saveGardenData(fresh);
      return fresh;
    }
    return migrateGardenData(JSON.parse(raw));
  } catch {
    return defaultGardenData(new Date().toISOString());
  }
}

export function saveGardenData(data: GardenData): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(GARDEN_KEY, JSON.stringify({ ...data, updatedAt: new Date().toISOString() }));
    return true;
  } catch {
    return false;
  }
}

export function clearGardenData(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(GARDEN_KEY);
  } catch {}
}
