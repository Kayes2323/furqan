// Umrah Journey — help panel: how to use the journey, what it is and is
// not, fiqh profile and display settings, and progress reset (Umrah key
// only — nothing else on the device is touched).
'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { FiqhProfile } from '../../lib/umrah/types.ts';
import { FIQH_PROFILES, fiqhProfileInfo } from '../../lib/umrah/fiqh-data.ts';

interface Props {
  fiqhProfile: FiqhProfile;
  onFiqhChange: (profile: FiqhProfile) => void;
  quality: 'low' | 'medium' | 'high';
  onQualityChange: (quality: 'low' | 'medium' | 'high') => void;
  reducedMotion: boolean;
  onResetProgress: () => void;
  onClose: () => void;
}

export default function UmrahHelpPanel({
  fiqhProfile, onFiqhChange, quality, onQualityChange, reducedMotion, onResetProgress, onClose,
}: Props) {
  const [confirmReset, setConfirmReset] = useState(false);
  const fiqhInfo = fiqhProfileInfo(fiqhProfile);

  const selectStyle: CSSProperties = {
    width: '100%', padding: '12px 14px', borderRadius: 12,
    border: '1px solid var(--border)', background: 'var(--card)',
    color: 'var(--text)', fontSize: 14, fontFamily: 'Hind Siliguri, sans-serif',
  };

  return (
    <div style={{ padding: '20px 16px 8px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', margin: 0 }}>সাহায্য ও সেটিংস</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="সাহায্য বন্ধ করুন"
          style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'var(--card)', border: '1px solid var(--border)',
            color: 'var(--text)', fontSize: 15, cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>

      <section
        style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 16px' }}
      >
        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>কীভাবে ব্যবহার করবেন</h3>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13, lineHeight: 1.9, color: 'var(--text)' }}>
          <li>নির্দেশিত যাত্রায় ধাপে ধাপে এগোন, অথবা মুক্তভাবে যেকোনো ধাপ খুলুন।</li>
          <li>প্রতিটি ধাপে পড়ুন: আপনি এখন কোথায়, এখানে কী করবেন, এখানে কী পড়বেন, আর দলিল ও সূত্র।</li>
          <li>শুধু হেঁটে গেলেই ধাপ সম্পন্ন হয় না — বুঝে <strong>“বুঝেছি — পরের ধাপে যান”</strong> বোতাম চাপুন।</li>
          <li>তাওয়াফ ও সাঈর অনুশীলনে কাউন্টার ব্যবহার করুন: ৭ চক্কর, ৭টি একমুখী ধাপ।</li>
          <li>3D দৃশ্য না চললে 2D মানচিত্রেই পুরো শেখা যায় — কোনো তথ্য বাদ যায় না।</li>
        </ol>
      </section>

      <section
        style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 16px' }}
      >
        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>এই যাত্রা যা নয়</h3>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.9, color: 'var(--text)' }}>
          <li>এটি বাস্তব উমরাহর বিকল্প নয় — ভার্চুয়াল যাত্রা সম্পন্ন করা মানে বাস্তব উমরাহ করা নয়।</li>
          <li>এখানে কোনো সওয়াবের দাবি করা হয় না, কোনো পয়েন্ট বা পুরস্কারের ব্যবস্থা নেই।</li>
          <li>এতে কোনো সংগীত নেই। দুআর অডিও শুধু যাচাইকৃত মানুষের রেকর্ডিং হবে — TTS নয়।</li>
          <li>সব কনটেন্ট শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ। বাস্তব উমরাহর আগে যোগ্য আলেম বা অভিজ্ঞ গাইডের সঙ্গে পরিকল্পনা মিলিয়ে নিন।</li>
        </ul>
      </section>

      <section aria-label="ফিকহ প্রোফাইল">
        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>ফিকহ প্রোফাইল</h3>
        <select value={fiqhProfile} onChange={(e) => onFiqhChange(e.target.value as FiqhProfile)} aria-label="ফিকহ প্রোফাইল বাছুন" style={selectStyle}>
          {FIQH_PROFILES.map((p) => (
            <option key={p.id} value={p.id}>{p.labelBn}</option>
          ))}
        </select>
        <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--text-muted)', margin: '8px 0 0' }}>
          {fiqhInfo.noteBn}
        </p>
      </section>

      <section aria-label="3D মান">
        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>3D দৃশ্যের মান</h3>
        <select
          value={quality}
          onChange={(e) => onQualityChange(e.target.value as 'low' | 'medium' | 'high')}
          aria-label="3D দৃশ্যের মান বাছুন"
          style={selectStyle}
        >
          <option value="low">কম — পুরনো ডিভাইসের জন্য</option>
          <option value="medium">মাঝারি</option>
          <option value="high">উচ্চ — শক্তিশালী ডিভাইসের জন্য</option>
        </select>
        <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--text-muted)', margin: '8px 0 0' }}>
          {reducedMotion
            ? 'আপনার ডিভাইসে কম গতির (reduced motion) সেটিং চালু আছে — 3D দৃশ্যে বাড়তি নড়াচড়া বন্ধ থাকবে।'
            : 'ডিভাইসের গতির সেটিং অনুযায়ী 3D দৃশ্য চলবে।'}
        </p>
      </section>

      <section
        style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 16px' }}
      >
        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>অগ্রগতি মুছে ফেলুন</h3>
        <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-muted)', margin: '0 0 10px' }}>
          শুধু উমরাহ শেখার অগ্রগতি মুছে যাবে — ডিভাইসের অন্য কোনো তথ্য ছোঁয়া হবে না।
        </p>
        {confirmReset ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={onResetProgress}
              style={{
                flex: 1, padding: '12px', borderRadius: 12, cursor: 'pointer',
                background: '#8B1E1E', border: 'none', color: '#fff',
                fontSize: 14, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
              }}
            >
              হ্যাঁ, মুছে ফেলুন
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              style={{
                flex: 1, padding: '12px', borderRadius: 12, cursor: 'pointer',
                background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--text)',
                fontSize: 14, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
              }}
            >
              বাতিল
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            style={{
              width: '100%', padding: '12px', borderRadius: 12, cursor: 'pointer',
              background: 'var(--card)', border: '1px solid #8B1E1E', color: '#8B1E1E',
              fontSize: 14, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
            }}
          >
            উমরাহ অগ্রগতি মুছে ফেলুন
          </button>
        )}
      </section>
    </div>
  );
}
