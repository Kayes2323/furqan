// Umrah Journey — progress header shown at the top of every Umrah screen.
// Shows lesson progress only (never worship or reward), Tawaf/Sa'i practice
// counters, the current mode, and the two disclaimers that must appear on
// every screen of this feature.
'use client';

import type { UmrahLearningProgress } from '../../lib/umrah/types.ts';
import { UMRAH_STAGES } from '../../lib/umrah/journey-data.ts';
import { learningPercent } from '../../lib/umrah/progress-engine.ts';
import { TAWAF_TOTAL_CIRCUITS, SAI_TOTAL_LEGS } from '../../lib/umrah/umrah-route-data.ts';
import { toBnDigits } from './umrah-format.ts';

interface Props {
  progress: UmrahLearningProgress;
  onBack: () => void;
  onShowHelp: () => void;
  onReset: () => void;
}

export default function UmrahProgressHeader({ progress, onBack, onShowHelp, onReset }: Props) {
  const percent = learningPercent(progress, UMRAH_STAGES.length);
  const done = progress.completedLessons.length;

  return (
    <header style={{ background: 'var(--card)', borderBottom: '1px solid var(--border)', padding: '12px 16px 10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          onClick={onBack}
          aria-label="ফিরে যান"
          style={{
            width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
            background: 'var(--bg)', border: '1px solid var(--border)',
            color: 'var(--text)', fontSize: 16, cursor: 'pointer',
          }}
        >
          ←
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>উমরাহ যাত্রা</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {progress.mode === 'guided' ? 'নির্দেশিত যাত্রা' : 'মুক্তভাবে ঘুরে দেখুন'}
            {' · '}
            শেখার অগ্রগতি {toBnDigits(percent)}%
          </div>
        </div>
        <button
          type="button"
          onClick={onShowHelp}
          aria-label="সাহায্য ও সেটিংস"
          style={{
            minWidth: 34, height: 34, borderRadius: 17, padding: '0 10px',
            background: 'var(--bg)', border: '1px solid var(--border)',
            color: 'var(--text)', fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}
        >
          সাহায্য
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="উমরাহ শেখার অগ্রগতি মুছে ফেলুন"
          style={{
            minWidth: 34, height: 34, borderRadius: 17, padding: '0 10px',
            background: 'transparent', border: '1px solid var(--border)',
            color: 'var(--text-muted)', fontSize: 13, cursor: 'pointer',
          }}
        >
          নতুন করে শুরু
        </button>
      </div>

      <div style={{ marginTop: 10, height: 6, background: 'var(--bg)', borderRadius: 100, overflow: 'hidden' }}>
        <div
          style={{
            height: '100%', borderRadius: 100, width: `${percent}%`,
            background: 'var(--accent)', transition: 'width .5s ease',
          }}
        />
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 6, fontSize: 12, color: 'var(--text-muted)', flexWrap: 'wrap' }}>
        <span>ধাপ {toBnDigits(done)}/{toBnDigits(UMRAH_STAGES.length)} সম্পন্ন</span>
        <span>তাওয়াফ অনুশীলন {toBnDigits(progress.tawafPracticeCircuits)}/{toBnDigits(TAWAF_TOTAL_CIRCUITS)} চক্কর</span>
        <span>সাঈ অনুশীলন {toBnDigits(progress.saiPracticeLegs)}/{toBnDigits(SAI_TOTAL_LEGS)} ধাপ</span>
      </div>

      <p style={{ margin: '8px 0 0', fontSize: 11, lineHeight: 1.5, color: 'var(--text-muted)' }}>
        এটি শেখার অনুশীলন; বাস্তব উমরাহর বিকল্প নয়। শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ।
      </p>
    </header>
  );
}
