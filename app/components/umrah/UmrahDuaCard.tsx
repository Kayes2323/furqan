// Umrah Journey — a dua card.
//
// Arabic is shown ONLY when the data carries verbatim verified Arabic text.
// When `arabic` is empty the UI shows "আরবি পাঠ যাচাইয়ের অপেক্ষায়" and
// never a reconstructed wording. Audio is an approved human recording only;
// without one the card shows "Audio coming after verification". TTS is
// never used as recitation.
'use client';

import type { DuaContent } from '../../lib/umrah/types.ts';
import UmrahAudioControls from './UmrahAudioControls.tsx';
import { toBnDigits } from './umrah-format.ts';

interface Props {
  dua: DuaContent;
  listened: boolean;
  practiceCount: number;
  onMarkListened: () => void;
  onPractice: () => void;
}

export default function UmrahDuaCard({ dua, listened, practiceCount, onMarkListened, onPractice }: Props) {
  const hasArabic = dua.arabic.trim().length > 0;

  return (
    <article
      style={{
        background: 'var(--card)', border: '1px solid var(--border)',
        borderRadius: 14, padding: '14px 16px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: 0 }}>{dua.titleBn}</h3>
        {dua.isSpecificAtThisLocation ? (
          <span
            style={{
              flexShrink: 0, fontSize: 11, fontWeight: 700, color: 'var(--accent)',
              background: 'rgba(31,122,76,0.12)', borderRadius: 100, padding: '3px 9px',
            }}
          >
            এই স্থানের জন্য নির্দিষ্ট
          </span>
        ) : (
          <span
            style={{
              flexShrink: 0, fontSize: 11, fontWeight: 700, color: 'var(--text-muted)',
              background: 'var(--bg)', borderRadius: 100, padding: '3px 9px',
            }}
          >
            সাধারণ দুআ
          </span>
        )}
      </div>

      {hasArabic ? (
        <p
          className="arabic"
          dir="rtl"
          lang="ar"
          style={{ fontSize: 22, lineHeight: 2, color: 'var(--text)', margin: '12px 0 4px', textAlign: 'right' }}
        >
          {dua.arabic}
        </p>
      ) : (
        <p
          style={{
            fontSize: 13, lineHeight: 1.7, color: 'var(--gold)', fontWeight: 600,
            background: 'rgba(150,112,42,0.10)', borderRadius: 10, padding: '10px 12px', margin: '12px 0 4px',
          }}
        >
          আরবি পাঠ যাচাইয়ের অপেক্ষায় — যাচাই না হওয়া পর্যন্ত এখান থেকে আরবি শেখা যাবে না।
          অনুমোদিত মুসহাফ বা শিক্ষকের কাছ থেকে শিখুন।
        </p>
      )}

      {hasArabic && dua.transliteration && (
        <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)', fontStyle: 'italic', margin: '6px 0' }}>
          {dua.transliteration}
        </p>
      )}
      {hasArabic && dua.bengaliPronunciation && (
        <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)', margin: '6px 0' }}>
          <strong>বাংলা উচ্চারণ:</strong> {dua.bengaliPronunciation}
        </p>
      )}

      <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)', margin: '8px 0' }}>
        <strong>অর্থ:</strong> {dua.meaningBn}
      </p>
      <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--text-muted)', margin: '6px 0' }}>
        <strong>কখন, কোথায়:</strong> {dua.whenWhereBn}
      </p>

      {dua.cautionBn && (
        <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--gold)', margin: '8px 0' }}>
          ⚠ {dua.cautionBn}
        </p>
      )}

      <div style={{ marginTop: 12 }}>
        <UmrahAudioControls
          audioUrl={dua.audioUrl}
          audioSpeaker={dua.audioSpeaker}
          audioLicence={dua.audioLicence}
          onListened={onMarkListened}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          type="button"
          onClick={onPractice}
          style={{
            padding: '9px 14px', borderRadius: 100, cursor: 'pointer',
            background: 'var(--card)', border: '1px solid var(--accent)', color: 'var(--accent)',
            fontSize: 13, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
          }}
        >
          উচ্চারণ অনুশীলন করেছি
        </button>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          অনুশীলন: {toBnDigits(practiceCount)} বার
          {listened ? ' · শোনা হয়েছে' : ''}
        </span>
      </div>

      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>সূত্র</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, lineHeight: 1.8, color: 'var(--text-muted)' }}>
          {dua.sources.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
                {s.title} ({s.reference})
              </a>
              {s.grading && <span> — {s.grading}</span>}
            </li>
          ))}
        </ul>
        <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '6px 0 0' }}>
          শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ।
        </p>
      </div>
    </article>
  );
}
