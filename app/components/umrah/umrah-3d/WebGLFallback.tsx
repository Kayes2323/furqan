// Umrah Journey — WebGL fallback: when the 3D scene cannot load (no WebGL,
// load failure, low-end device), the journey continues in full with the 2D
// map, landmark details and the complete text/audio-text of the stage.
// Nothing is lost by falling back.
'use client';

import type { UmrahSceneId } from '../../../lib/umrah/types.ts';
import UmrahMapPanel from '../UmrahMapPanel.tsx';

interface Props {
  scene: UmrahSceneId;
  /** Why the 3D view is unavailable (shown to the user, in Bengali). */
  message: string;
  selectedLandmarkId?: string | null;
  onLandmarkSelect: (landmarkId: string) => void;
  onRetry?: () => void;
}

export default function WebGLFallback({ scene, message, selectedLandmarkId, onLandmarkSelect, onRetry }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div
        role="alert"
        style={{
          background: 'rgba(150,112,42,0.10)', border: '1px solid var(--gold)',
          borderRadius: 14, padding: '14px 16px',
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>
          3D দৃশ্য লোড হয়নি — 2D মানচিত্রে পুরো শেখা যাবে
        </div>
        <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text)', margin: '0 0 8px' }}>
          {message}
        </p>
        <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text)', margin: 0 }}>
          নিচে 2D মানচিত্র, স্থানের বিবরণ ও এই ধাপের পূর্ণ পাঠ দেওয়া আছে —
          3D ছাড়া কোনো তথ্য বাদ যায় না।
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            style={{
              marginTop: 10, padding: '10px 16px', borderRadius: 100, cursor: 'pointer',
              background: 'var(--card)', border: '1px solid var(--gold)', color: 'var(--text)',
              fontSize: 13, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
            }}
          >
            3D আবার চেষ্টা করো
          </button>
        )}
      </div>

      <UmrahMapPanel scene={scene} selectedLandmarkId={selectedLandmarkId} onLandmarkSelect={onLandmarkSelect} />
    </div>
  );
}
