'use client';

import { useMemo, useState } from 'react';
import { Sprout } from 'lucide-react';
import BackButton from '../BackButton';
import { buildPlantFromItem, listPlantableZikr, nextFreePlotIndex } from '../../lib/zikr-garden-data';
import { toBnDigits } from '../../lib/bn-digits';
import type { GardenPlant, PlantAppearanceShape } from '../../lib/zikr-garden-types';
import { GARDEN_DISCLAIMER } from '../../lib/zikr-garden-types';

// Manual unlock: the user plants a verified dhikr from the repo, or
// writes their own. A custom dhikr is always marked "নিজের যিকির —
// যাচাইকৃত নয়" and lives only in garden storage — the tracker's
// CustomZikr data is never touched or overwritten. A goal the user
// changes stops being the repo's count and becomes a personal target.
const SHAPES: Array<{ id: PlantAppearanceShape; label: string }> = [
  { id: 'round', label: 'গোল' },
  { id: 'tall', label: 'লম্বা' },
  { id: 'bushy', label: 'ঝোপালো' },
  { id: 'flower', label: 'ফুল' },
];

const ACCENTS = ['#1F7A4C', '#2E8B57', '#B8831F', '#3B4C8A', '#96702A'];

interface Props {
  plants: GardenPlant[];
  onBack: () => void;
  onPlantAdded: (plant: GardenPlant) => void;
}

export default function AddPlantPanel({ plants, onBack, onPlantAdded }: Props) {
  const [mode, setMode] = useState<'verified' | 'custom'>('verified');
  const [selectedKey, setSelectedKey] = useState<string>('');
  const [customName, setCustomName] = useState('');
  const [customPhonetic, setCustomPhonetic] = useState('');
  const [targetDraft, setTargetDraft] = useState('33');
  const [shape, setShape] = useState<PlantAppearanceShape>('round');
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [error, setError] = useState<string | null>(null);

  const plantedZikrIds = useMemo(() => new Set(plants.map((p) => p.zikrId)), [plants]);
  const plantable = useMemo(
    () => listPlantableZikr().filter(({ item }) => !plantedZikrIds.has(item.id)),
    [plantedZikrIds],
  );
  const freePlot = nextFreePlotIndex(plants);

  const selected = plantable.find(({ item }) => `${item.id}` === selectedKey);

  function parsedTarget(): number | null {
    const n = Math.floor(Number(targetDraft));
    return Number.isFinite(n) && n >= 1 && n <= 100000 ? n : null;
  }

  function plantVerified() {
    if (!selected) {
      setError('প্রথমে একটি যিকির বাছুন।');
      return;
    }
    const target = parsedTarget();
    if (target === null) {
      setError('লক্ষ্য ১ থেকে ১০০০০০-এর মধ্যে একটি সংখ্যা হতে হবে।');
      return;
    }
    const built = buildPlantFromItem(selected.sectionId, selected.item.id, freePlot, new Date().toISOString(), { shape, accent });
    if (!built) {
      setError('এই যিকিরটি লাগানো যায়নি — আবার চেষ্টা করুন।');
      return;
    }
    if (target !== selected.item.targetCount) {
      built.target = target;
      built.targetIsSunnahCount = false;
    }
    onPlantAdded(built);
  }

  function plantCustom() {
    const name = customName.trim();
    if (!name) {
      setError('নিজের যিকিরের নাম লিখুন।');
      return;
    }
    const target = parsedTarget();
    if (target === null) {
      setError('লক্ষ্য ১ থেকে ১০০০০০-এর মধ্যে একটি সংখ্যা হতে হবে।');
      return;
    }
    const nowIso = new Date().toISOString();
    const plant: GardenPlant = {
      id: `plant-custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      zikrId: `custom-${Date.now().toString(36)}`,
      displayName: name,
      phonetic: customPhonetic.trim() || undefined,
      isCustom: true,
      target,
      targetIsSunnahCount: false,
      plotIndex: freePlot,
      appearance: { shape, accent },
      totalCount: 0,
      appliedSessionIds: [],
      createdAt: nowIso,
    };
    onPlantAdded(plant);
  }

  return (
    <div style={{ paddingBottom: 24 }}>
      <div style={{ padding: '52px 20px 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BackButton onClick={onBack} variant="dark" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'Noto Serif Bengali, serif', fontSize: 22, fontWeight: 600, color: 'var(--text)' }}>
              গাছ লাগান
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
              খালি প্লট {toBnDigits(freePlot + 1)} নম্বর · যিকির কখনো লক থাকে না
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '16px 16px 0', display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={() => setMode('verified')}
          aria-pressed={mode === 'verified'}
          style={{ flex: 1, padding: '11px', borderRadius: 12, cursor: 'pointer', fontSize: 13, fontWeight: 700, border: mode === 'verified' ? '1px solid var(--accent)' : '1px solid var(--border)', background: mode === 'verified' ? 'rgba(31,122,76,0.1)' : 'var(--card)', color: mode === 'verified' ? 'var(--accent)' : 'var(--text)' }}
        >
          যাচাইকৃত যিকির
        </button>
        <button
          type="button"
          onClick={() => setMode('custom')}
          aria-pressed={mode === 'custom'}
          style={{ flex: 1, padding: '11px', borderRadius: 12, cursor: 'pointer', fontSize: 13, fontWeight: 700, border: mode === 'custom' ? '1px solid var(--accent)' : '1px solid var(--border)', background: mode === 'custom' ? 'rgba(31,122,76,0.1)' : 'var(--card)', color: mode === 'custom' ? 'var(--accent)' : 'var(--text)' }}
        >
          নিজের যিকির
        </button>
      </div>

      <div style={{ padding: '16px 16px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {mode === 'verified' ? (
          plantable.length === 0 ? (
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '16px', fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.7 }}>
              সব যাচাইকৃত যিকিরই ইতিমধ্যে বাগানে লাগানো হয়েছে।
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 320, overflowY: 'auto' }}>
              {plantable.map(({ item }) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setSelectedKey(item.id); setTargetDraft(String(item.targetCount)); setError(null); }}
                  aria-pressed={selectedKey === item.id}
                  style={{
                    textAlign: 'left', padding: '12px 14px', borderRadius: 14, cursor: 'pointer',
                    border: selectedKey === item.id ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                    background: selectedKey === item.id ? 'rgba(31,122,76,0.08)' : 'var(--card)',
                  }}
                >
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text)' }}>{item.title}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    উৎস নথির সংখ্যা {toBnDigits(item.targetCount)} বার{item.quranCaveatBn ? ' · সতর্কবার্তা আছে — বিস্তারিত দেখুন' : ''}
                  </div>
                </button>
              ))}
            </div>
          )
        ) : (
          <>
            <div style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(150,112,42,0.1)', border: '1px solid rgba(150,112,42,0.25)', fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>
              নিজের যিকির — যাচাইকৃত নয়। নাম ও উচ্চারণ আপনি নিজে লিখছেন; আরবি ও অর্থ যাচাই ছাড়া যোগ করা হয় না।
            </div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
              যিকিরের নাম
              <input
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="যেমন: দরুদ শরীফ"
                style={{ padding: '11px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 14, fontWeight: 400 }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
              উচ্চারণ (ঐচ্ছিক)
              <input
                value={customPhonetic}
                onChange={(e) => setCustomPhonetic(e.target.value)}
                placeholder="বাংলা উচ্চারণ"
                style={{ padding: '11px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 14, fontWeight: 400 }}
              />
            </label>
          </>
        )}

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, fontWeight: 700, color: 'var(--text)' }}>
          লক্ষ্য (বার)
          <input
            type="number"
            min={1}
            max={100000}
            value={targetDraft}
            onChange={(e) => setTargetDraft(e.target.value)}
            aria-label="লক্ষ্য"
            style={{ padding: '11px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 14 }}
          />
          <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 11.5, lineHeight: 1.5 }}>
            {mode === 'verified' && selected
              ? 'উৎস নথির সংখ্যা না বদলালে এটি Sunnah count হিসেবে দেখাবে; বদলালে ব্যক্তিগত লক্ষ্য হবে।'
              : 'নিজের লক্ষ্য — Sunnah count নয়।'}
          </span>
        </label>

        <div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>গাছের চেহারা (শুধু সাজসজ্জা)</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {SHAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setShape(s.id)}
                aria-pressed={shape === s.id}
                style={{ padding: '8px 12px', borderRadius: 10, cursor: 'pointer', fontSize: 12, fontWeight: 700, border: shape === s.id ? '1.5px solid var(--accent)' : '1px solid var(--border)', background: shape === s.id ? 'rgba(31,122,76,0.08)' : 'var(--card)', color: 'var(--text)' }}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            {ACCENTS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setAccent(c)}
                aria-label={`রং ${c}`}
                aria-pressed={accent === c}
                style={{ width: 30, height: 30, borderRadius: '50%', background: c, border: accent === c ? '2.5px solid var(--text)' : '1px solid var(--border)', cursor: 'pointer' }}
              />
            ))}
          </div>
        </div>

        {error && (
          <div role="alert" style={{ padding: '10px 14px', borderRadius: 12, background: 'rgba(180,40,40,0.08)', border: '1px solid rgba(180,40,40,0.3)', fontSize: 12.5, color: 'var(--text)' }}>
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={mode === 'verified' ? plantVerified : plantCustom}
          style={{ padding: '14px', borderRadius: 14, border: 'none', background: 'var(--accent)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
        >
          <Sprout size={17} /> গাছ লাগান
        </button>
      </div>

      <div style={{ margin: '16px 16px 0', padding: '10px 14px', borderRadius: 12, background: 'rgba(150,112,42,0.08)', border: '1px solid rgba(150,112,42,0.18)', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6, textAlign: 'center' }}>
        {GARDEN_DISCLAIMER}
      </div>
    </div>
  );
}
