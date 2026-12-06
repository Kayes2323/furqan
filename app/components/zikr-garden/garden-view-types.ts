// garden-view-types — the interface contract for the Dhikr Garden 3D
// view. The session / journey layer (built by a parallel agent) depends
// on these exact shapes — do not rename or reshape them.
//
// The 3D layer only ever receives a plant's display name, its growth
// stage and its plot position. It never carries religious text: a plant
// is only a visual progress marker, never a game object built from a
// verse or a sacred phrase.

/** Growth stage of a garden plant. 0 Seed, 1 Sprout, 2 Young,
 *  3 Growing, 4 Mature, 5 Complete. */
export type GrowthStageIndex = 0 | 1 | 2 | 3 | 4 | 5;

/** One plant as the 3D garden sees it. `accent` is a CSS hex colour
 *  used for the plant's blossoms and its selection ring. */
export interface GardenPlantView {
  id: string;
  displayName: string;
  stage: GrowthStageIndex;
  plotIndex: number;
  accent: string;
}

export type GardenQuality = 'low' | 'medium' | 'high';

/** Props for GardenCanvasClient. `quality` drives shadows, sway and
 *  pixel ratio; `reducedMotion` stills the leaf sway. `onReady` fires
 *  once the WebGL canvas has been created. */
export interface GardenCanvasProps {
  plants: GardenPlantView[];
  selectedPlantId: string | null;
  onSelectPlant: (id: string) => void;
  quality: GardenQuality;
  reducedMotion: boolean;
  onReady?: () => void;
}
