// ═══════════════════════════════════════════
// FURQAN — Dhikr Garden: automatic milestone unlocks
//
// Decorative only. An unlock changes how the garden looks (a badge, a
// decoration) and nothing else — no dhikr is ever locked, gated, or
// held back behind a milestone, and no unlock makes any reward claim.
// Milestones are checked against finished sessions and planted dhikr
// only; see `checkNewUnlocks` in zikr-garden-engine.ts.
// ═══════════════════════════════════════════

import type { GardenUnlock } from '../../lib/zikr-garden-types';

export const GARDEN_UNLOCKS: GardenUnlock[] = [
  {
    id: 'first-plant',
    titleBn: 'প্রথম গাছ',
    descriptionBn: 'বাগানে প্রথম গাছ লাগানো হয়েছে',
  },
  {
    id: 'three-plants',
    titleBn: '৩টি গাছ',
    descriptionBn: 'বাগানে ৩টি গাছ হয়েছে',
  },
  {
    id: 'five-sessions',
    titleBn: '৫টি সেশন',
    descriptionBn: '৫টি গণনা সেশন শেষ হয়েছে',
  },
  {
    id: 'ten-sessions',
    titleBn: '১০টি সেশন',
    descriptionBn: '১০টি গণনা সেশন শেষ হয়েছে',
  },
];

export function getGardenUnlock(id: string): GardenUnlock | undefined {
  return GARDEN_UNLOCKS.find((u) => u.id === id);
}
