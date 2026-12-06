'use client';

import { useEffect, useRef, useState } from 'react';
import { Minus, Check, Pause, Play, Eye, EyeOff, Save } from 'lucide-react';
import BackButton from '../BackButton';
import { decrementSession, gardenExcess, gardenProgress, gardenRemaining, incrementSession } from '../../lib/zikr-garden-engine';
import { toBnDigits } from '../../lib/bn-digits';
import type { GardenPlant, GardenSession } from '../../lib/zikr-garden-types';
import { GARDEN_DISCLAIMER } from '../../lib/zikr-garden-types';

// Counting screen for one garden plant, modeled on ZikrCounterScreen:
// the same big circular "zikr-counter" button, the same 12ms vibrate,
// and the same rule — reaching the target never stops the counting;
// the excess is kept and shown as `+N অতিরিক্ত`. Differences: Pause /
// Resume, Focus Mode, Save and Finish, and restore of an interrupted
// session. This screen counts recitations only — never speed-tapping
// (no timer, no score) and never audio playback.
interface Props {
  plant: GardenPlant;
  session: GardenSession;
  interrupted?: boolean;
  onSessionChange: (next: GardenSession) => void;
  onPause: () => void;
  onResume: () => void;
  onFinish: (final: GardenSession) => void;
  onExit: () => void;
}

export default function DhikrSessionScreen({ plant, session, interrupted, onSessionChange, onPause, onResume, onFinish, onExit }: Props) {
  const [focusMode, setFocusMode] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const prevCountRef = useRef(session.count);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const target = session.targetSnapshot;
  const atOrAboveTarget = session.count >= target;
  const percent = gardenProgress(session.count, target);
  const remaining = gardenRemaining(session.count, target);
  const excess = gardenExcess(session.count, target);
  const isPaused = session.status === 'paused';

  useEffect(() => {
    const prev = prevCountRef.current;
    if (prev < target && session.count >= target) {
      setJustCompleted(true);
      if (completeTimerRef.current) clearTimeout(completeTimerRef.current);
      completeTimerRef.current = setTimeout(() => setJustCompleted(false), 900);
    }
    prevCountRef.current = session.count;
  }, [session.count, target]);

  useEffect(() => {
    return () => {
      if (completeTimerRef.current) clearTimeout(completeTimerRef.current);
    };
  }, []);

  function handleTap() {
    if (isPaused) return;
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(12);
    } catch {}
    onSessionChange(incrementSession(session));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg)' }}>
      <div style={{ padding: '44px 16px 10px', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <BackButton onClick={onExit} variant="dark" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {plant.displayName}
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
            {plant.targetIsSunnahCount ? 'উৎস নথির সংখ্যা' : 'ব্যক্তিগত লক্ষ্য'} · লক্ষ্য {toBnDigits(target)} বার
          </div>
        </div>
        <button
          type="button"
          onClick={() => setFocusMode((v) => !v)}
          aria-label={focusMode ? 'ফোকাস মোড বন্ধ করুন' : 'ফোকাস মোড চালু করুন'}
          aria-pressed={focusMode}
          style={{ width: 34, height: 34, borderRadius: '50%', border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
        >
          {focusMode ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      <div style={{ overflowY: 'auto', flex: 1, minHeight: 0, padding: '6px 16px' }}>
        {interrupted && (
          <div style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(184,131,31,0.1)', border: '1px solid rgba(184,131,31,0.3)', fontSize: 12, color: 'var(--text)', lineHeight: 1.6, marginBottom: 10 }}>
            আগের বিঘ্নিত সেশন — {toBnDigits(session.count)} বার থেকে চালিয়ে যাচ্ছেন। কিছু হারায়নি।
          </div>
        )}
        {!focusMode && (
          <>
            <div style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(31,122,76,0.08)', border: '1px solid rgba(31,122,76,0.2)', fontSize: 12.5, fontWeight: 700, color: 'var(--text)', textAlign: 'center', marginBottom: 10 }}>
              আগে পড়ুন, তারপর ট্যাপ করুন
            </div>
            {plant.arabic && (
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 18, marginBottom: 10 }}>
                <div className="arabic" dir="rtl" style={{ fontFamily: 'Amiri, serif', fontSize: 24, lineHeight: 2, textAlign: 'right', color: 'var(--text)' }}>
                  {plant.arabic}
                </div>
              </div>
            )}
            {plant.phonetic && (
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '14px 16px', marginBottom: 10, fontSize: 13.5, lineHeight: 1.8, color: 'var(--text)' }}>
                {plant.phonetic}
              </div>
            )}
            {plant.isCustom && (
              <div style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(150,112,42,0.1)', border: '1px solid rgba(150,112,42,0.25)', fontSize: 12, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>
                নিজের যিকির — যাচাইকৃত নয়
              </div>
            )}
          </>
        )}
      </div>

      <div style={{ padding: '10px 16px 18px', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div style={{ width: '100%', maxWidth: 280, display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'var(--card)', overflow: 'hidden', border: '1px solid var(--border)' }}>
            <div style={{
              width: `${percent}%`, height: '100%',
              background: atOrAboveTarget ? 'var(--accent)' : '#B8831F',
              borderRadius: 3, transition: 'width 0.25s ease',
            }} />
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, flexShrink: 0 }}>{toBnDigits(percent)}%</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <button
            type="button"
            onClick={() => onSessionChange(decrementSession(session))}
            aria-label="এক কমান (ভুল গণনা ঠিক করুন)"
            disabled={session.count === 0 || isPaused}
            style={{
              width: 42, height: 42, borderRadius: '50%', border: '1px solid var(--border)', background: 'var(--card)',
              color: session.count === 0 ? 'var(--text-light)' : 'var(--text)', cursor: session.count === 0 || isPaused ? 'default' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: session.count === 0 || isPaused ? 0.4 : 1, flexShrink: 0,
            }}
          ><Minus size={18} /></button>

          <button
            type="button"
            onClick={handleTap}
            aria-label={`${plant.displayName} গণনা করুন — বর্তমানে ${session.count}, লক্ষ্য ${target}`}
            className="zikr-counter"
            disabled={isPaused}
            style={{
              width: 164, height: 164, borderRadius: '50%',
              border: 'none', cursor: isPaused ? 'default' : 'pointer',
              background: atOrAboveTarget
                ? 'linear-gradient(160deg, var(--accent), var(--accent-light))'
                : 'linear-gradient(160deg, var(--card), var(--card))',
              boxShadow: atOrAboveTarget
                ? '0 8px 26px rgba(31,122,76,0.4)'
                : '0 6px 22px rgba(15,42,25,0.14), inset 0 0 0 2px var(--border)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              WebkitTapHighlightColor: 'transparent', userSelect: 'none', touchAction: 'manipulation', flexShrink: 0,
              opacity: isPaused ? 0.55 : 1,
            }}
          >
            {justCompleted ? (
              <Check size={48} color={atOrAboveTarget ? '#fff' : 'var(--accent)'} strokeWidth={2.4} />
            ) : (
              <>
                <div style={{
                  fontSize: 40, fontWeight: 800, fontVariantNumeric: 'tabular-nums',
                  color: atOrAboveTarget ? '#fff' : 'var(--text)', lineHeight: 1,
                }}>{toBnDigits(session.count)}</div>
                <div style={{ fontSize: 13.5, color: atOrAboveTarget ? 'rgba(255,255,255,0.85)' : 'var(--text-muted)', marginTop: 4 }}>
                  / {toBnDigits(target)}
                </div>
              </>
            )}
          </button>

          <div style={{ width: 42, flexShrink: 0 }} aria-hidden="true" />
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-muted)', minHeight: 16, textAlign: 'center' }}>
          {isPaused
            ? 'বিরতিতে আছে — চালু করলে আবার গণনা করা যাবে'
            : justCompleted
              ? 'মাশাআল্লাহ! লক্ষ্য সম্পন্ন হয়েছে'
              : atOrAboveTarget
                ? `লক্ষ্য সম্পন্ন হয়েছে${excess > 0 ? ` · +${toBnDigits(excess)} অতিরিক্ত` : ''}`
                : `ট্যাপ করে গণনা করুন · বাকি ${toBnDigits(remaining)}`}
        </div>

        <div style={{ display: 'flex', gap: 10, width: '100%', maxWidth: 340 }}>
          <button
            type="button"
            onClick={isPaused ? onResume : onPause}
            style={{ flex: 1, padding: '11px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            {isPaused ? <Play size={15} /> : <Pause size={15} />} {isPaused ? 'চালু করুন' : 'বিরতি'}
          </button>
          <button
            type="button"
            onClick={() => onFinish(session)}
            style={{ flex: 1, padding: '11px', borderRadius: 12, border: 'none', background: 'var(--accent)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <Save size={15} /> সংরক্ষণ করে শেষ করুন
          </button>
        </div>

        <div style={{ fontSize: 10.5, color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.5 }}>
          {GARDEN_DISCLAIMER} · গণনা শুধু এই ডিভাইসে সংরক্ষিত হয়।
        </div>
      </div>
    </div>
  );
}
