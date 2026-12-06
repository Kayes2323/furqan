// Umrah Journey — a landmark card: name, summary and sources.
// Positions in the scenes are indicative for learning, never survey data.
'use client';

import type { UmrahLandmark } from '../../lib/umrah/types.ts';
import { sourceById } from '../../lib/umrah/dua-data.ts';

interface Props {
  landmark: UmrahLandmark;
  onClose?: () => void;
}

export default function UmrahLocationCard({ landmark, onClose }: Props) {
  return (
    <article
      style={{
        background: 'var(--card)', border: '1px solid var(--gold)',
        borderRadius: 14, padding: '14px 16px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', margin: '0 0 2px' }}>
            {landmark.nameBn}
          </h3>
          {landmark.nameAr && (
            <div className="arabic" style={{ fontSize: 18, color: 'var(--gold)', marginBottom: 2 }}>
              {landmark.nameAr}
            </div>
          )}
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{landmark.nameEn}</div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="স্থানের বিবরণ বন্ধ করুন"
            style={{
              width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
              background: 'var(--bg)', border: '1px solid var(--border)',
              color: 'var(--text)', fontSize: 14, cursor: 'pointer',
            }}
          >
            ✕
          </button>
        )}
      </div>
      <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)', margin: '10px 0 0' }}>
        {landmark.summaryBn}
      </p>
      <p style={{ fontSize: 11, lineHeight: 1.6, color: 'var(--text-muted)', margin: '8px 0 0' }}>
        মানচিত্রে অবস্থান শেখার জন্য আনুমানিক — জরিপের তথ্য নয়।
      </p>
      {landmark.sourceIds.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>সূত্র</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, lineHeight: 1.8, color: 'var(--text-muted)' }}>
            {landmark.sourceIds.map((id) => {
              const s = sourceById(id);
              if (!s) return null;
              return (
                <li key={id}>
                  <a href={s.url} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
                    {s.title} ({s.reference})
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </article>
  );
}
