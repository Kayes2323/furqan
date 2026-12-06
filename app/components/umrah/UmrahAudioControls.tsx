// Umrah Journey — audio controls for approved human recordings only.
// No TTS is ever used as recitation: when there is no approved recording
// (`audioUrl` absent) the controls are disabled and the UI says so.
'use client';

import { useRef, useState } from 'react';

interface Props {
  audioUrl?: string;
  audioSpeaker?: string;
  audioLicence?: string;
  /** Called when the recording finishes playing. */
  onListened?: () => void;
}

const RATES = [0.75, 1, 1.25, 1.5];

export default function UmrahAudioControls({ audioUrl, audioSpeaker, audioLicence, onListened }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [muted, setMuted] = useState(false);

  if (!audioUrl) {
    return (
      <div
        style={{
          background: 'var(--bg)', border: '1px dashed var(--border)',
          borderRadius: 12, padding: '12px 14px',
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            type="button"
            disabled
            aria-label="অডিও এখনো আসেনি"
            style={{
              width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
              background: 'var(--card)', border: '1px solid var(--border)',
              color: 'var(--text-light)', fontSize: 15, cursor: 'not-allowed',
            }}
          >
            ▶
          </button>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>Audio coming after verification</div>
            <div style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--text-muted)' }}>
              মানুষের রেকর্ডিং যাচাইয়ের পর যোগ করা হবে। TTS দিয়ে তিলাওয়াত শোনানো হয় না।
            </div>
          </div>
        </div>
      </div>
    );
  }

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      void el.play();
      setPlaying(true);
    }
  };

  const changeRate = (next: number) => {
    setRate(next);
    const el = audioRef.current;
    if (el) el.playbackRate = next;
  };

  const toggleMute = () => {
    setMuted((m) => {
      const el = audioRef.current;
      if (el) el.muted = !m;
      return !m;
    });
  };

  return (
    <div
      style={{
        background: 'var(--bg)', border: '1px solid var(--border)',
        borderRadius: 12, padding: '12px 14px',
      }}
    >
      {/* Hidden audio element: the visible buttons below drive it. */}
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="none"
        onEnded={() => {
          setPlaying(false);
          onListened?.();
        }}
        onPause={() => setPlaying(false)}
      />
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'অডিও থামান' : 'অডিও চালান'}
          style={{
            width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
            background: 'var(--accent)', border: 'none',
            color: 'var(--on-accent)', fontSize: 15, cursor: 'pointer',
          }}
        >
          {playing ? '❚❚' : '▶'}
        </button>
        <div style={{ flex: 1, minWidth: 120 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>মানুষের রেকর্ডিং</div>
          {audioSpeaker && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>কণ্ঠ: {audioSpeaker}</div>}
          {audioLicence && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>লাইসেন্স: {audioLicence}</div>}
        </div>
        <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
          গতি
          <select
            value={rate}
            onChange={(e) => changeRate(Number(e.target.value))}
            aria-label="অডিওর গতি"
            style={{
              padding: '6px 8px', borderRadius: 8, border: '1px solid var(--border)',
              background: 'var(--card)', color: 'var(--text)', fontSize: 13,
              fontFamily: 'Hind Siliguri, sans-serif',
            }}
          >
            {RATES.map((r) => (
              <option key={r} value={r}>{r}×</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={muted}
          aria-label={muted ? 'শব্দ চালু করুন' : 'নীরব করুন'}
          style={{
            minHeight: 34, padding: '0 12px', borderRadius: 17,
            background: muted ? 'var(--card)' : 'rgba(31,122,76,0.12)',
            border: '1px solid var(--border)', color: 'var(--text)',
            fontSize: 13, cursor: 'pointer', fontFamily: 'Hind Siliguri, sans-serif',
          }}
        >
          {muted ? 'নীরব' : 'শব্দ চালু'}
        </button>
      </div>
      <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '8px 0 0', lineHeight: 1.6 }}>
        এটি যাচাইকৃত মানুষের রেকর্ডিং — TTS নয়।
      </p>
    </div>
  );
}
