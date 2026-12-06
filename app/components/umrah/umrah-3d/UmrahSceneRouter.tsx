// UmrahSceneRouter — switches the 3D scene by UmrahSceneId. The pilgrim
// controller lives outside the router (in UmrahCanvasClient) so first-person
// state survives a scene change; the controller resets itself to the new
// scene's start position.
'use client';

import type { UmrahSceneId } from '../../../lib/umrah/types';
import type { HaramTimeOfDay } from './HaramArchitecture';
import { nextSaiTarget } from '../../../lib/umrah/route-tracking';
import MiqatScene from './MiqatScene';
import HaramArrivalScene from './HaramArrivalScene';
import MatafScene from './MatafScene';
import MasaaScene from './MasaaScene';
import HalqScene from './HalqScene';

interface UmrahSceneRouterProps {
  scene: UmrahSceneId;
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
  tawafCircuits: number;
  saiLegs: number;
  onLandmarkSelect: (landmarkId: string) => void;
  timeOfDay?: HaramTimeOfDay;
}

export default function UmrahSceneRouter({
  scene,
  quality,
  reducedMotion,
  tawafCircuits,
  saiLegs,
  onLandmarkSelect,
  timeOfDay = 'day',
}: UmrahSceneRouterProps) {
  switch (scene) {
    case 'miqat':
      return <MiqatScene quality={quality} />;
    case 'haram':
      return <HaramArrivalScene quality={quality} reducedMotion={reducedMotion} />;
    case 'mataf':
      return (
        <MatafScene
          quality={quality}
          reducedMotion={reducedMotion}
          tawafCircuits={tawafCircuits}
          onLandmarkSelect={onLandmarkSelect}
          timeOfDay={timeOfDay}
        />
      );
    case 'masaa':
      return (
        <MasaaScene
          quality={quality}
          reducedMotion={reducedMotion}
          heading={nextSaiTarget(saiLegs) === 'marwah' ? 'toMarwah' : 'toSafa'}
          saiLegs={saiLegs}
          onLandmarkSelect={onLandmarkSelect}
        />
      );
    case 'halq':
      return <HalqScene quality={quality} />;
  }
}
