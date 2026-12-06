// ═══════════════════════════════════════════
// FURQAN — Dhikr Garden: plant catalog & journey definitions
//
// Every verified entry here is copied from `app/lib/zikr-data.ts` —
// ids, section ids, titles, phonetics and targetCounts are looked up
// from the repo items at runtime (see `resolveGardenPlantZikr`), never
// re-typed, so the catalog cannot drift from the source. The six
// default plants are the garden's starting set:
//
//   সুবহানাল্লাহ (33, bs-5a) · আলহামদুলিল্লাহ (33, bs-5b) ·
//   আল্লাহু আকবার (34, bs-5c) · সাইয়িদুল ইস্তিগফার (1, me-6, Arabic
//   included verbatim from REFERENCE_RECITATIONS) ·
//   লা-হাওলা ওয়ালা কুওয়াতা ইল্লা বিল্লাহ (100, op-12b) ·
//   তাহলীল (100, me-5)
//
// Arabic appears only for Sayyidul Istighfar (the one hand-typed,
// non-Quranic Arabic the repo itself carries). Every other plant shows
// its phonetic where the repo has one and ARABIC_PENDING otherwise;
// Quranic items load their Arabic live from the canonical dataset via
// their `quranRefs` — see PlantDetailsPanel.
// ═══════════════════════════════════════════

import { getZikrItem, getZikrSection, REFERENCE_RECITATIONS, ZIKR_COLLECTION } from './zikr-data.ts';
import { isRecitation, type RecitationItem } from './zikr-types.ts';
import type {
  GardenPlant,
  JourneyDefinition,
  JourneyId,
  JourneyStep,
  PlantAppearanceShape,
} from './zikr-garden-types';

/** The six default plants: [sectionId, itemId, plotIndex, shape, accent]. */
const DEFAULT_PLANT_SPECS: Array<{
  sectionId: string;
  itemId: string;
  plotIndex: number;
  shape: PlantAppearanceShape;
  accent: string;
}> = [
  { sectionId: 'before-sleep', itemId: 'bs-5a', plotIndex: 0, shape: 'round', accent: '#1F7A4C' },
  { sectionId: 'before-sleep', itemId: 'bs-5b', plotIndex: 1, shape: 'bushy', accent: '#2E8B57' },
  { sectionId: 'before-sleep', itemId: 'bs-5c', plotIndex: 2, shape: 'tall', accent: '#B8831F' },
  { sectionId: 'morning-evening', itemId: 'me-6', plotIndex: 3, shape: 'flower', accent: '#7A5C2E' },
  { sectionId: 'other-practices', itemId: 'op-12b', plotIndex: 4, shape: 'round', accent: '#3B4C8A' },
  { sectionId: 'morning-evening', itemId: 'me-5', plotIndex: 5, shape: 'tall', accent: '#96702A' },
];

/** Look up the repo's RecitationItem behind a garden plant. Returns
 *  undefined for custom (user-written) plants and for ids the repo no
 *  longer has — the UI then shows the plant's stored display name and
 *  treats its target as a personal target. */
export function resolveGardenPlantZikr(plant: GardenPlant): RecitationItem | undefined {
  if (plant.isCustom || !plant.sectionId) return undefined;
  const item = getZikrItem(plant.sectionId, plant.zikrId);
  return item && isRecitation(item) ? item : undefined;
}

/** Build one default plant from its repo item. The Arabic field is set
 *  only for Sayyidul Istighfar — verbatim from REFERENCE_RECITATIONS,
 *  the single hand-typed non-Quranic Arabic the repo carries. */
export function buildDefaultPlant(
  spec: (typeof DEFAULT_PLANT_SPECS)[number],
  nowIso: string,
): GardenPlant | null {
  return buildPlantFromItem(spec.sectionId, spec.itemId, spec.plotIndex, nowIso, {
    shape: spec.shape,
    accent: spec.accent,
  });
}

/** Build a plant from any countable repo item (used by the Add Plant
 *  picker and when a journey step needs a plant the user has not
 *  planted yet). Returns null for unknown ids and non-recitations. */
export function buildPlantFromItem(
  sectionId: string,
  itemId: string,
  plotIndex: number,
  nowIso: string,
  appearance?: { shape: PlantAppearanceShape; accent: string },
): GardenPlant | null {
  const item = getZikrItem(sectionId, itemId);
  if (!item || !isRecitation(item)) return null;
  return {
    id: `plant-${itemId}`,
    zikrId: itemId,
    sectionId,
    displayName: item.title,
    phonetic: item.phonetic,
    arabic:
      itemId === 'me-6' ? REFERENCE_RECITATIONS['ref-sayyidul-istighfar'].arabic : undefined,
    quranRefs: item.quranRefs,
    quranCaveatBn: item.quranCaveatBn,
    sourceRef: item.sourceRef,
    isCustom: false,
    target: item.targetCount,
    targetIsSunnahCount: true,
    plotIndex,
    appearance: appearance ?? { shape: 'round', accent: '#1F7A4C' },
    totalCount: 0,
    appliedSessionIds: [],
    createdAt: nowIso,
  };
}

/** First unused plot index (fills gaps before appending). */
export function nextFreePlotIndex(plants: GardenPlant[]): number {
  const used = new Set(plants.map((p) => p.plotIndex));
  let i = 0;
  while (used.has(i)) i++;
  return i;
}

export function buildDefaultPlants(nowIso: string): GardenPlant[] {
  const plants: GardenPlant[] = [];
  for (const spec of DEFAULT_PLANT_SPECS) {
    const plant = buildDefaultPlant(spec, nowIso);
    if (plant) plants.push(plant);
  }
  return plants;
}

/** All countable (recitation) items in the repo, for the Add Plant
 *  picker — verified dhikr only; habits/actions are not countable and
 *  are never offered as plants. */
export function listPlantableZikr(): Array<{ sectionId: string; item: RecitationItem }> {
  const out: Array<{ sectionId: string; item: RecitationItem }> = [];
  for (const section of ZIKR_COLLECTION.sections) {
    for (const item of section.items) {
      if (isRecitation(item)) out.push({ sectionId: section.id, item });
    }
  }
  return out;
}

// ─── Journeys ───────────────────────────────────────────────────────
// Morning / Evening steps come from the repo's 'morning-evening'
// section (সকাল-সন্ধ্যার আমল — one section covers both), Before Sleep
// from 'before-sleep'. Only recitation items become steps; the
// checklist habits/actions are left out — a journey counts recitations.
// me-2 and op-12a carry their `quranCaveatBn` through the plant, so
// the caveat is shown wherever the step is shown.

function stepsFromSection(sectionId: string, prefix: string): JourneyStep[] {
  const section = getZikrSection(sectionId);
  if (!section) return [];
  return section.items.filter(isRecitation).map((item) => ({
    id: `${prefix}-${item.id}`,
    plantId: `plant-${item.id}`,
    zikrId: item.id,
    sectionId,
    titleBn: item.title,
    target: item.targetCount,
    targetIsSunnahCount: true,
  }));
}

export const JOURNEY_DEFINITIONS: JourneyDefinition[] = [
  {
    id: 'morning',
    titleBn: 'সকালের যাত্রা',
    subtitleBn: 'সকাল-সন্ধ্যার আমল — সকালের অংশ',
    steps: stepsFromSection('morning-evening', 'morning'),
  },
  {
    id: 'evening',
    titleBn: 'সন্ধ্যার যাত্রা',
    subtitleBn: 'সকাল-সন্ধ্যার আমল — সন্ধ্যার অংশ',
    steps: stepsFromSection('morning-evening', 'evening'),
  },
  {
    id: 'before-sleep',
    titleBn: 'ঘুমানোর আগের যাত্রা',
    subtitleBn: 'রাতে ঘুমানোর পূর্বের আমল',
    steps: stepsFromSection('before-sleep', 'sleep'),
  },
  {
    id: 'personal',
    titleBn: 'নিজের যাত্রা',
    subtitleBn: 'নিজের লাগানো গাছগুলো দিয়ে',
    steps: [],
  },
];

export function getJourneyDefinition(journeyId: JourneyId): JourneyDefinition | undefined {
  return JOURNEY_DEFINITIONS.find((j) => j.id === journeyId);
}

/** Personal journey steps are built from the user's own plants at
 *  runtime — one step per plant, in plot order. */
export function personalJourneySteps(plants: GardenPlant[]): JourneyStep[] {
  return [...plants]
    .sort((a, b) => a.plotIndex - b.plotIndex)
    .map((plant) => ({
      id: `personal-${plant.id}`,
      plantId: plant.id,
      zikrId: plant.zikrId,
      sectionId: plant.sectionId,
      titleBn: plant.displayName,
      target: plant.target,
      targetIsSunnahCount: plant.targetIsSunnahCount,
    }));
}

export function journeyStepsFor(journeyId: JourneyId, plants: GardenPlant[]): JourneyStep[] {
  if (journeyId === 'personal') return personalJourneySteps(plants);
  return getJourneyDefinition(journeyId)?.steps ?? [];
}
