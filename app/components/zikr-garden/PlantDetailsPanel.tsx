'use client';

import { useEffect, useState } from 'react';
import { Play, Pencil } from 'lucide-react';
import BackButton from '../BackButton';
import { loadSurah, loadSurahMeta } from '../../lib/reader-data';
import type { SurahMeta } from '../../lib/reader-types';
import { resolveGardenPlantZikr } from '../../lib/zikr-garden-data';
import { gardenExcess, gardenProgress, plantStage } from '../../lib/zikr-garden-engine';
import { toBnDigits } from '../../lib/bn-digits';
import type { GardenPlant, GardenSession } from '../../lib/zikr-garden-types';
import { ARABIC_PENDING, GARDEN_DISCLAIMER, GROWTH_STAGE_NAMES_BN, MEANING_PENDING } from '../../lib/zikr-garden-types';
import type { QuranRef } from '../../lib/zikr-types';

interface Props {
  plant: GardenPlant;
  sessions: GardenSession[];
  onBack: () => void;
  onStartSession: () => void;
  onOpenSurah: (surah: number, ayah?: number) => void;
  onTargetChange: (target: number) => void;
}

interface LoadedQuranRef extends QuranRef {
  text: string;
  surahName: string;
}

export default function PlantDetailsPanel({ plant, sessions, onBack, onStartSession, onOpenSurah, onTargetChange }: Props) {
  const [quranTexts, setQuranTexts] = useState<LoadedQuranRef[]>([]);
  const [quranLoadState, setQuranLoadState] = useState<'idle' | 'loading' | 'error' | 'ready'>('idle');
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState(String(plant.target));

  const refs = plant.quranRefs;
  const stage = plantStage(plant);
  const progress = gardenProgress(plant.totalCount, plant.target);
  const excess = gardenExcess(plant.totalCount, plant.target);
  const item = resolveGardenPlantZikr(plant);
  const finishedSessions = sessions.filter((s) => s.status === 'finished').sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  useEffect(() => {
    if (!refs || refs.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing stale Quran text when the plant has no quranRefs (matches ZikrReadingScreen)
      setQuranTexts([]);
      setQuranLoadState('idle');
      return;
    }
    let cancelled = false;
    setQuranLoadState('loading');
    Promise.all([loadSurahMeta(), Promise.all(refs.map((r) => loadSurah(r.surah)))])
      .then(([metaList, docs]) => {
        if (cancelled) return;
        const loaded: LoadedQuranRef[] = refs.map((ref, i) => {
          const doc = docs[i];
          const meta: SurahMeta | undefined = metaList.find((m) => m.number === ref.surah);
          const text = doc.ayahs
            .filter((a) => a.number >= ref.ayahStart && a.number <= ref.ayahEnd)
            .map((a) => a.text)
            .join(' ');
          return { ...ref, text, surahName: meta?.banglaName ?? `সূরা ${ref.surah}` };
        });
        setQuranTexts(loaded);
        setQuranLoadState('ready');
      })
      .catch(() => {
        if (!cancelled) setQuranLoadState('error');
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plant.id]);

  function saveTarget() {
    const parsed = Math.floor(Number(targetDraft));
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 100000) {
      onTargetChange(parsed);
    }
    setEditingTarget(false);
  }

  return (
    <div style={{ paddingBottom: 24 }}>
      <div style={{ padding: '52px 20px 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BackButton onClick={onBack} variant="dark" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', fontFamily: 'Noto Serif Bengali, serif' }}>
              {plant.displayName}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {GROWTH_STAGE_NAMES_BN[stage]} · মোট {toBnDigits(plant.totalCount)} বার গণনা করা হয়েছে
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '16px 16px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {plant.isCustom && (
          <div style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(150,112,42,0.1)', border: '1px solid rgba(150,112,42,0.25)', fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
            নিজের যিকির — যাচাইকৃত নয়
          </div>
        )}

        {plant.arabic ? (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 18 }}>
            <div className="arabic" dir="rtl" style={{ fontFamily: 'Amiri, serif', fontSize: 24, lineHeight: 2, textAlign: 'right', color: 'var(--text)' }}>
              {plant.arabic}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 8 }}>সাইয়িদুল ইস্তিগফার — উৎস নথি থেকে হুবহু নেওয়া আরবি</div>
          </div>
        ) : refs && refs.length > 0 ? (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: 18 }}>
            {quranLoadState === 'loading' && <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>কুরআনের পাঠ লোড হচ্ছে…</div>}
            {quranLoadState === 'error' && <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>কুরআনের পাঠ লোড করা যায়নি — পরে আবার চেষ্টা করুন।</div>}
            {quranLoadState === 'ready' && quranTexts.map((q, i) => (
              <div key={i} style={{ marginBottom: i < quranTexts.length - 1 ? 14 : 0 }}>
                <div className="arabic" dir="rtl" style={{ fontFamily: 'Amiri, serif', fontSize: 24, lineHeight: 2, textAlign: 'right', color: 'var(--text)' }}>
                  {q.text}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenSurah(q.surah, q.ayahStart)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', fontSize: 11.5, fontWeight: 700, padding: '6px 0 0' }}
                >
                  {q.surahName} {toBnDigits(q.ayahStart)}{q.ayahEnd !== q.ayahStart ? `–${toBnDigits(q.ayahEnd)}` : ''} — রিডারে দেখুন
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '14px 16px', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
            {ARABIC_PENDING}
          </div>
        )}

        {plant.phonetic && (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '14px 16px', fontSize: 13.5, lineHeight: 1.8, color: 'var(--text)' }}>
            {plant.phonetic}
          </div>
        )}

        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '14px 16px', fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          বাংলা অর্থ: {MEANING_PENDING}
        </div>

        {plant.quranCaveatBn && (
          <div style={{ padding: '12px 14px', borderRadius: 14, background: 'rgba(184,131,31,0.08)', border: '1px solid rgba(184,131,31,0.25)', fontSize: 12, color: 'var(--text)', lineHeight: 1.6 }}>
            {plant.quranCaveatBn}
          </div>
        )}

        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>
              লক্ষ্য: {toBnDigits(plant.target)} বার
              <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 11.5 }}>
                {' '}({plant.targetIsSunnahCount ? 'উৎস নথির সংখ্যা' : 'ব্যক্তিগত লক্ষ্য — Sunnah count নয়'})
              </span>
            </div>
            {!editingTarget && (
              <button type="button" onClick={() => { setTargetDraft(String(plant.target)); setEditingTarget(true); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700 }}>
                <Pencil size={13} /> বদলান
              </button>
            )}
          </div>
          {editingTarget && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <input
                type="number"
                min={1}
                max={100000}
                value={targetDraft}
                onChange={(e) => setTargetDraft(e.target.value)}
                aria-label="ব্যক্তিগত লক্ষ্য"
                style={{ flex: 1, padding: '9px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', fontSize: 14 }}
              />
              <button type="button" onClick={saveTarget} style={{ padding: '9px 16px', borderRadius: 10, border: 'none', background: 'var(--accent)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                সংরক্ষণ
              </button>
            </div>
          )}
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.5 }}>
            লক্ষ্য বদলালে আগের গণনা ও ইতিহাস অপরিবর্তিত থাকে; শুধু নতুন সেশনের লক্ষ্য বদলায়।
          </div>
          <div style={{ height: 6, borderRadius: 3, background: 'var(--border)', overflow: 'hidden', marginTop: 12 }}>
            <div style={{ width: `${progress}%`, height: '100%', background: plant.appearance.accent, borderRadius: 3 }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            অগ্রগতি {toBnDigits(progress)}% · {toBnDigits(plant.totalCount)}/{toBnDigits(plant.target)}
            {excess > 0 ? ` · +${toBnDigits(excess)} অতিরিক্ত` : ''}
          </div>
          {plant.sourceRef && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>উৎস: {plant.sourceRef}</div>
          )}
          {item?.needsReview && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>এই যিকিরের পাঠ যাচাইয়ের অপেক্ষায় আছে।</div>}
        </div>

        <button
          type="button"
          onClick={onStartSession}
          style={{ padding: '14px', borderRadius: 14, border: 'none', background: 'var(--accent)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
        >
          <Play size={17} /> গণনা শুরু করুন
        </button>

        {finishedSessions.length > 0 && (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '14px 16px' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>এই গাছের সেশন</div>
            {finishedSessions.slice(0, 10).map((s) => (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', padding: '5px 0', borderTop: '1px solid var(--border)' }}>
                <span>{s.date}</span>
                <span style={{ color: 'var(--text)', fontWeight: 600 }}>
                  {toBnDigits(s.count)} বার{Math.max(0, s.count - s.targetSnapshot) > 0 ? ` (+${toBnDigits(s.count - s.targetSnapshot)} অতিরিক্ত)` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ margin: '16px 16px 0', padding: '10px 14px', borderRadius: 12, background: 'rgba(150,112,42,0.08)', border: '1px solid rgba(150,112,42,0.18)', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6, textAlign: 'center' }}>
        {GARDEN_DISCLAIMER}
      </div>
    </div>
  );
}
