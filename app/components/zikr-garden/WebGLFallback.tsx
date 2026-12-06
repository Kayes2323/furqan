// WebGLFallback — the 2D garden shown when WebGL is unavailable, the
// 3D chunk fails to load, or the WebGL context is lost. Same contract
// as the 3D view: six plots, tap a plant to select it. The session
// counters live in the parent UI and keep running — this fallback only
// mirrors selection, it never changes progress itself.
'use client';

import type { GardenPlantView } from './garden-view-types';

interface WebGLFallbackProps {
  plants: GardenPlantView[];
  selectedPlantId: string | null;
  onSelectPlant: (id: string) => void;
}

const STAGE_DOTS = [0, 1, 2, 3, 4, 5];

/** Plot order is fixed: plotIndex 0–5 maps to the six beds. */
export const GARDEN_PLOT_COUNT = 6;

export default function WebGLFallback({
  plants,
  selectedPlantId,
  onSelectPlant,
}: WebGLFallbackProps) {
  const byPlot = new Map(plants.map((p) => [p.plotIndex, p]));

  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        overflow: 'auto',
        background: '#dcead2',
        padding: 16,
        boxSizing: 'border-box',
      }}
    >
      <p style={{ margin: '0 0 12px', fontSize: 13, color: '#4c6440' }}>
        আপনার ডিভাইসে 3D দেখা যাচ্ছে না, তাই 2D বাগান দেখানো হচ্ছে। গাছে
        ট্যাপ করলে সেটি নির্বাচিত হবে।
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 10,
        }}
      >
        {STAGE_DOTS.map((plotIndex) => {
          const plant = byPlot.get(plotIndex);
          const selected = plant !== undefined && plant.id === selectedPlantId;
          return (
            <button
              key={plotIndex}
              type="button"
              disabled={plant === undefined}
              onClick={() => plant !== undefined && onSelectPlant(plant.id)}
              aria-pressed={selected}
              style={{
                minHeight: 96,
                borderRadius: 12,
                border: selected
                  ? `2px solid ${plant?.accent ?? '#4c7a3f'}`
                  : '2px solid #b9cfa9',
                background: selected ? '#f2f7ec' : '#eef4e6',
                padding: 10,
                textAlign: 'left',
                cursor: plant === undefined ? 'default' : 'pointer',
                boxSizing: 'border-box',
              }}
            >
              {plant === undefined ? (
                <span style={{ fontSize: 13, color: '#7a8a70' }}>
                  খালি বেড
                </span>
              ) : (
                <>
                  <span
                    style={{
                      display: 'block',
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#2e4423',
                      marginBottom: 6,
                    }}
                  >
                    {plant.displayName}
                  </span>
                  <span
                    style={{
                      display: 'flex',
                      gap: 4,
                      alignItems: 'center',
                    }}
                    aria-label={`বৃদ্ধির ধাপ ${plant.stage + 1} / 6`}
                  >
                    {STAGE_DOTS.map((dot) => (
                      <span
                        key={dot}
                        aria-hidden="true"
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background:
                            dot <= plant.stage
                              ? plant.accent
                              : '#c8d6bd',
                        }}
                      />
                    ))}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
