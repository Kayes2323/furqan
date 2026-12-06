// MatafScene — the Tawaf scene: Kaaba, Haram courtyard, the visible
// Tawaf route, landmark hotspots and the crowd circling counter-clockwise.
'use client';

import KaabaModel from './KaabaModel';
import HaramArchitecture from './HaramArchitecture';
import MatafRoute from './MatafRoute';
import LandmarkHotspots from './LandmarkHotspots';
import CrowdSystem from './CrowdSystem';

interface MatafSceneProps {
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
  tawafCircuits: number;
  onLandmarkSelect: (landmarkId: string) => void;
}

export default function MatafScene({
  quality,
  reducedMotion,
  tawafCircuits,
  onLandmarkSelect,
}: MatafSceneProps) {
  return (
    <group>
      <HaramArchitecture quality={quality} />
      <KaabaModel />
      <MatafRoute circuits={tawafCircuits} />
      <LandmarkHotspots
        scene="mataf"
        reducedMotion={reducedMotion}
        onLandmarkSelect={onLandmarkSelect}
      />
      <CrowdSystem scene="mataf" quality={quality} reducedMotion={reducedMotion} />
    </group>
  );
}
