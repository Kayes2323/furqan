// Umrah Journey — landing panel: purpose, mode choice, fiqh profile, resume.
// No religious content is invented here; all copy is plain instructional text
// about the learning journey itself.
'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { FiqhProfile, UmrahLearningProgress } from '../../lib/umrah/types.ts';
import { UMRAH_STAGES } from '../../lib/umrah/journey-data.ts';
import { FIQH_PROFILES, fiqhProfileInfo } from '../../lib/umrah/fiqh-data.ts';
import { stageById } from '../../lib/umrah/journey-data.ts';
import { toBnDigits } from './umrah-format.ts';

interface Props {
  progress: UmrahLearningProgress;
  onBegin: (mode: 'guided' | 'free', fiqhProfile: FiqhProfile) => void;
  onResume: () => void;
  onBrowseStages: () => void;
}

export default function UmrahLandingPanel({ progress, onBegin, onResume, onBrowseStages }: Props) {
  const [mode, setMode] = useState<'guided' | 'free'>(progress.mode);
  const [fiqh, setFiqh] = useState<FiqhProfile>(progress.selectedFiqhProfile);
  const hasProgress = progress.completedLessons.length > 0 || progress.lastStageId !== null;
  const lastStage = progress.lastStageId ? stageById(progress.lastStageId) : undefined;
  const fiqhInfo = fiqhProfileInfo(fiqh);

  const cardStyle = (active: boolean): CSSProperties => ({
    flex: 1, minWidth: 140, textAlign: 'left', padding: '14px 14px',
    background: active ? 'rgba(31,122,76,0.10)' : 'var(--card)',
    border: active ? '2px solid var(--accent)' : '1px solid var(--border)',
    borderRadius: 14, cursor: 'pointer', fontFamily: 'Hind Siliguri, sans-serif',
  });

  return (
    <div style={{ padding: '20px 16px 8px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <section>
        <div style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: 2, fontWeight: 700, marginBottom: 6 }}>
          শিক্ষণ-যাত্রা · {toBnDigits(UMRAH_STAGES.length)}টি ধাপ
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px', lineHeight: 1.3 }}>
          উমরাহ যাত্রা
        </h1>
        <p style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
          মক্কায় পৌঁছানোর আগেই উমরাহর পুরো ক্রমটি শিখে নিন — প্রস্তুতি ও মিকাত থেকে
          তাওয়াফ, সাঈ ও চুল কাটা পর্যন্ত। 3D দৃশ্যে হেঁটে দেখুন, 2D মানচিত্রে দিক বুঝুন,
          আর প্রতিটি ধাপের দুআ ও দলিল পড়ুন।
        </p>
        <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-muted)', margin: '10px 0 0' }}>
          এটি শেখার অনুশীলন; বাস্তব উমরাহর বিকল্প নয়। এই যাত্রা সম্পন্ন করা মানে
          বাস্তব উমরাহ করা নয়, আর এখানে কোনো সওয়াবের দাবি করা হয় না।
        </p>
        <p style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--gold)', margin: '8px 0 0', fontWeight: 600 }}>
          শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ। সব ধাপ, দুআ ও সূত্র যাচাইয়ের অপেক্ষায় আছে।
        </p>
      </section>

      {hasProgress && (
        <button
          type="button"
          onClick={onResume}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
            background: 'var(--accent)', color: 'var(--on-accent)', border: 'none',
            borderRadius: 14, padding: '14px 16px', cursor: 'pointer',
            fontFamily: 'Hind Siliguri, sans-serif', textAlign: 'left',
          }}
        >
          <span>
            <span style={{ display: 'block', fontSize: 11, opacity: 0.85, marginBottom: 2 }}>যেখানে ছিলেন</span>
            <span style={{ display: 'block', fontSize: 15, fontWeight: 700 }}>
              {lastStage ? `ধাপ ${toBnDigits(lastStage.order)} — ${lastStage.titleBn}` : 'যাত্রা চালিয়ে যান'}
            </span>
          </span>
          <span style={{ fontSize: 20 }}>→</span>
        </button>
      )}

      <section aria-label="যাত্রার ধরন বাছুন">
        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>কীভাবে শিখবেন?</h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setMode('guided')} aria-pressed={mode === 'guided'} style={cardStyle(mode === 'guided')}>
            <span style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>নির্দেশিত যাত্রা</span>
            <span style={{ display: 'block', fontSize: 12, lineHeight: 1.6, color: 'var(--text-muted)' }}>
              ধাপে ধাপে, ক্রম অনুযায়ী — প্রথমবার শেখার জন্য ভালো।
            </span>
          </button>
          <button type="button" onClick={() => setMode('free')} aria-pressed={mode === 'free'} style={cardStyle(mode === 'free')}>
            <span style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>মুক্তভাবে ঘুরে দেখুন</span>
            <span style={{ display: 'block', fontSize: 12, lineHeight: 1.6, color: 'var(--text-muted)' }}>
              যেকোনো ধাপ বা দৃশ্য নিজের মতো খুলে দেখুন।
            </span>
          </button>
        </div>
      </section>

      <section aria-label="ফিকহ প্রোফাইল বাছুন">
        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>ফিকহ প্রোফাইল</h2>
        <select
          value={fiqh}
          onChange={(e) => setFiqh(e.target.value as FiqhProfile)}
          aria-label="ফিকহ প্রোফাইল বাছুন"
          style={{
            width: '100%', padding: '12px 14px', borderRadius: 12,
            border: '1px solid var(--border)', background: 'var(--card)',
            color: 'var(--text)', fontSize: 14, fontFamily: 'Hind Siliguri, sans-serif',
          }}
        >
          {FIQH_PROFILES.map((p) => (
            <option key={p.id} value={p.id}>{p.labelBn}</option>
          ))}
        </select>
        <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--text-muted)', margin: '8px 0 0' }}>
          {fiqhInfo.noteBn}
          {!fiqhInfo.hasReviewedContent && fiqh !== 'not_selected' && fiqh !== 'general' && (
            <> এই প্রোফাইলের যাচাইকৃত বিস্তারিত তথ্য এখনো যোগ হয়নি — সাধারণ বিবরণ দেখানো হচ্ছে।</>
          )}
        </p>
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button
          type="button"
          onClick={() => onBegin(mode, fiqh)}
          style={{
            background: 'var(--accent)', color: 'var(--on-accent)', border: 'none',
            borderRadius: 14, padding: '15px 16px', cursor: 'pointer',
            fontSize: 16, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
          }}
        >
          যাত্রা শুরু করো
        </button>
        <button
          type="button"
          onClick={onBrowseStages}
          style={{
            background: 'var(--card)', color: 'var(--accent)', border: '1px solid var(--accent)',
            borderRadius: 14, padding: '13px 16px', cursor: 'pointer',
            fontSize: 14, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
          }}
        >
          {toBnDigits(UMRAH_STAGES.length)}টি ধাপের তালিকা দেখুন
        </button>
      </div>

      <section
        style={{
          background: 'var(--card)', border: '1px solid var(--border)',
          borderRadius: 14, padding: '14px 16px',
        }}
      >
        <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>এই যাত্রায় যা থাকছে</h2>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.9, color: 'var(--text)' }}>
          <li>তাওয়াফের অনুশীলন — ৭ চক্করের কাউন্টার (শেখার জন্য, বাস্তব তাওয়াফ নয়)</li>
          <li>সাঈর অনুশীলন — ৭টি একমুখী ধাপের কাউন্টার, সাফা থেকে শুরু, মারওয়ায় শেষ</li>
          <li>প্রতিটি ধাপের দুআ — আরবি, উচ্চারণ, অর্থ ও সূত্রসহ</li>
          <li>কোনো সংগীত নেই, কোনো পয়েন্ট বা পুরস্কারের ব্যবস্থা নেই</li>
          <li>আপনার অগ্রগতি শুধু এই ডিভাইসেই থাকে</li>
        </ul>
      </section>
    </div>
  );
}
