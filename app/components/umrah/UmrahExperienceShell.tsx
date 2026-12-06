// Umrah Journey — experience shell: the 3D canvas (client-only, loaded with
// next/dynamic) with a 2D-map fallback. The canvas module
// (`./umrah-3d/UmrahCanvasClient`) is built by a parallel agent against the
// UmrahCanvasProps contract below; until it lands, this shell renders the
// fallback. WebGL absence, load failure and render errors all land on the
// same fallback — the journey never blocks on 3D.
'use client';

import { Component, useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import dynamic from 'next/dynamic';
import type { UmrahLearningProgress, UmrahSceneId, UmrahStage } from '../../lib/umrah/types.ts';
import { landmarkById } from '../../lib/umrah/landmark-data.ts';
import { nextSaiEnd, nextSaiStart } from '../../lib/umrah/progress-engine.ts';
import { SAI_TOTAL_LEGS, TAWAF_TOTAL_CIRCUITS } from '../../lib/umrah/umrah-route-data.ts';
import UmrahLocationCard from './UmrahLocationCard.tsx';
import WebGLFallback from './umrah-3d/WebGLFallback.tsx';
import { toBnDigits } from './umrah-format.ts';

/** Contract for the 3D canvas (built by a parallel agent — do not change
 *  this shape here; change it in the canvas module if it must move). */
export interface UmrahCanvasProps {
  scene: UmrahSceneId;
  mode: 'guided' | 'free';
  tawafCircuits: number;
  saiLegs: number;
  onTawafCircuitComplete: () => void;
  onSaiLegComplete: (from: 'safa' | 'marwah') => void;
  onLandmarkSelect: (landmarkId: string) => void;
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
  onLoadError: (message: string) => void;
}

const UmrahCanvasClient = dynamic<UmrahCanvasProps>(
  () => import('./umrah-3d/UmrahCanvasClient'),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--text-muted)', fontSize: 14, background: 'var(--bg)',
        }}
      >
        3D দৃশ্য লোড হচ্ছে…
      </div>
    ),
  },
);

/** Catches render errors from the canvas (including a failed dynamic
 *  import) and reports them to the shell instead of crashing the screen. */
class CanvasErrorBoundary extends Component<
  { onError: (message: string) => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    this.props.onError(error.message || '3D দৃশ্য লোড করা যায়নি।');
  }

  render(): ReactNode {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface Props {
  stage: UmrahStage;
  progress: UmrahLearningProgress;
  mode: 'guided' | 'free';
  quality: 'low' | 'medium' | 'high';
  reducedMotion: boolean;
  selectedLandmarkId: string | null;
  notice: string | null;
  onTawafCircuitComplete: () => void;
  onSaiLegComplete: (from: 'safa' | 'marwah') => void;
  onLandmarkSelect: (landmarkId: string) => void;
  onClearLandmark: () => void;
  onBackToStage: () => void;
}

export default function UmrahExperienceShell({
  stage, progress, mode, quality, reducedMotion,
  selectedLandmarkId, notice,
  onTawafCircuitComplete, onSaiLegComplete,
  onLandmarkSelect, onClearLandmark, onBackToStage,
}: Props) {
  const [view, setView] = useState<'3d' | '2d'>('3d');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [canvasKey, setCanvasKey] = useState(0);

  // WebGL availability: checked once on mount. Without it the 3D view is
  // never attempted — the 2D map is shown straight away.
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
      if (!gl) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL capability can only be probed on the client after mount; the fallback must switch before the canvas is attempted
        setLoadError('এই ডিভাইসে WebGL পাওয়া যায়নি, তাই 3D দৃশ্য চালানো যাচ্ছে না।');
        setView('2d');
      }
    } catch {
      setLoadError('এই ডিভাইসে WebGL চালু করা যায়নি।');
      setView('2d');
    }
  }, []);

  const selectedLandmark = selectedLandmarkId ? landmarkById(selectedLandmarkId) : undefined;
  const isTawafPractice = stage.id === 'tawaf';
  const isSaiPractice = stage.id === 'sai';
  const showFallback = loadError !== null || view === '2d';

  const retryCanvas = () => {
    setLoadError(null);
    setCanvasKey((k) => k + 1);
    setView('3d');
  };

  const toggleStyle = (active: boolean): CSSProperties => ({
    flex: 1, padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
    background: active ? 'var(--accent)' : 'transparent',
    color: active ? 'var(--on-accent)' : 'var(--text)',
    border: 'none', fontSize: 13, fontWeight: 700,
    fontFamily: 'Hind Siliguri, sans-serif',
  });

  return (
    <div style={{ padding: '20px 16px 8px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <button
          type="button"
          onClick={onBackToStage}
          style={{
            background: 'none', border: 'none', padding: 0, cursor: 'pointer',
            color: 'var(--accent)', fontSize: 13, fontWeight: 700,
            fontFamily: 'Hind Siliguri, sans-serif', marginBottom: 10,
          }}
        >
          ← ধাপের পাঠে ফিরুন
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', margin: '0 0 4px', lineHeight: 1.35 }}>
          {stage.titleBn}
        </h1>
        <p style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--text-muted)', margin: 0 }}>
          এটি শেখার অনুশীলন; বাস্তব উমরাহর বিকল্প নয়। শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ।
        </p>
      </div>

      <div
        role="tablist"
        aria-label="দৃশ্যের ধরন"
        style={{
          display: 'flex', gap: 4, background: 'var(--card)',
          border: '1px solid var(--border)', borderRadius: 12, padding: 4,
        }}
      >
        <button type="button" role="tab" aria-selected={view === '3d'} onClick={() => setView('3d')} style={toggleStyle(view === '3d')}>
          3D দৃশ্য
        </button>
        <button type="button" role="tab" aria-selected={view === '2d'} onClick={() => setView('2d')} style={toggleStyle(view === '2d')}>
          2D মানচিত্র
        </button>
      </div>

      {notice && (
        <div
          role="alert"
          style={{
            background: 'rgba(150,112,42,0.10)', border: '1px solid var(--gold)',
            borderRadius: 12, padding: '12px 14px', fontSize: 13, lineHeight: 1.7, color: 'var(--text)',
          }}
        >
          {notice}
        </div>
      )}

      {showFallback ? (
        <WebGLFallback
          scene={stage.scene}
          message={
            loadError ??
            'আপনি 2D মানচিত্র বেছে নিয়েছেন — এখানেও পুরো শেখা যায়, কোনো তথ্য বাদ যায় না।'
          }
          selectedLandmarkId={selectedLandmarkId}
          onLandmarkSelect={onLandmarkSelect}
          onRetry={loadError ? retryCanvas : undefined}
        />
      ) : (
        <div
          style={{
            height: 'min(58vh, 460px)', minHeight: 300, borderRadius: 16,
            overflow: 'hidden', border: '1px solid var(--border)', background: '#0E2A19',
          }}
        >
          <CanvasErrorBoundary key={canvasKey} onError={(msg) => setLoadError(msg)}>
            <UmrahCanvasClient
              scene={stage.scene}
              mode={mode}
              tawafCircuits={progress.tawafPracticeCircuits}
              saiLegs={progress.saiPracticeLegs}
              onTawafCircuitComplete={onTawafCircuitComplete}
              onSaiLegComplete={onSaiLegComplete}
              onLandmarkSelect={onLandmarkSelect}
              quality={quality}
              reducedMotion={reducedMotion}
              onLoadError={(msg) => setLoadError(msg)}
            />
          </CanvasErrorBoundary>
        </div>
      )}

      {(isTawafPractice || isSaiPractice) && (
        <section
          aria-label="অনুশীলনের কাউন্টার"
          style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 16px' }}
        >
          {isTawafPractice && (
            <>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
                তাওয়াফ অনুশীলন: {toBnDigits(progress.tawafPracticeCircuits)}/{toBnDigits(TAWAF_TOTAL_CIRCUITS)} চক্কর
              </div>
              <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--text-muted)', margin: '6px 0 10px' }}>
                একটি পূর্ণ চক্কর শেষ হলেই গুনুন — আংশিক চক্কর গোনা হয় না। 3D দৃশ্যে হেঁটে
                শেষ করলে কাউন্টার নিজে বাড়বে; এখানে চাপলেও একইভাবে গোনা হবে।
              </p>
              <button
                type="button"
                onClick={onTawafCircuitComplete}
                disabled={progress.tawafPracticeCircuits >= TAWAF_TOTAL_CIRCUITS}
                style={{
                  width: '100%', padding: '13px', borderRadius: 12, cursor: 'pointer',
                  background: progress.tawafPracticeCircuits >= TAWAF_TOTAL_CIRCUITS ? 'var(--bg)' : 'var(--accent)',
                  color: progress.tawafPracticeCircuits >= TAWAF_TOTAL_CIRCUITS ? 'var(--text-muted)' : 'var(--on-accent)',
                  border: 'none', fontSize: 14, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
                }}
              >
                {progress.tawafPracticeCircuits >= TAWAF_TOTAL_CIRCUITS
                  ? '৭ চক্কর সম্পন্ন হয়েছে'
                  : 'এক চক্কর সম্পন্ন করেছি'}
              </button>
            </>
          )}
          {isSaiPractice && (
            <>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
                সাঈ অনুশীলন: {toBnDigits(progress.saiPracticeLegs)}/{toBnDigits(SAI_TOTAL_LEGS)} ধাপ
              </div>
              <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--text-muted)', margin: '6px 0 10px' }}>
                পরের ধাপ: {nextSaiStart(progress) === 'safa' ? 'সাফা' : 'মারওয়া'} থেকে{' '}
                {nextSaiEnd(progress) === 'safa' ? 'সাফা' : 'মারওয়া'} পর্যন্ত। প্রতিটি ধাপ
                একমুখী যাত্রা — সাতটি ধাপ মানে সাতবার যাওয়া-আসা নয়।
              </p>
              <button
                type="button"
                onClick={() => onSaiLegComplete(nextSaiStart(progress))}
                disabled={progress.saiPracticeLegs >= SAI_TOTAL_LEGS}
                style={{
                  width: '100%', padding: '13px', borderRadius: 12, cursor: 'pointer',
                  background: progress.saiPracticeLegs >= SAI_TOTAL_LEGS ? 'var(--bg)' : 'var(--accent)',
                  color: progress.saiPracticeLegs >= SAI_TOTAL_LEGS ? 'var(--text-muted)' : 'var(--on-accent)',
                  border: 'none', fontSize: 14, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
                }}
              >
                {progress.saiPracticeLegs >= SAI_TOTAL_LEGS
                  ? '৭টি ধাপ সম্পন্ন হয়েছে — সাঈ মারওয়ায় শেষ হয়েছে'
                  : `এক ধাপ সম্পন্ন করেছি (${nextSaiStart(progress) === 'safa' ? 'সাফা → মারওয়া' : 'মারওয়া → সাফা'})`}
              </button>
            </>
          )}
          <p style={{ fontSize: 11, lineHeight: 1.6, color: 'var(--text-muted)', margin: '10px 0 0' }}>
            এই কাউন্টার শেখার হিসাব মাত্র — বাস্তব তাওয়াফ বা সাঈ নয়।
          </p>
        </section>
      )}

      {selectedLandmark && (
        <UmrahLocationCard landmark={selectedLandmark} onClose={onClearLandmark} />
      )}
    </div>
  );
}
