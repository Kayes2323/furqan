'use client';

import { useMemo, useState } from 'react';
import BackButton from '../BackButton';
import { dailySummaries, perPlantTotals } from '../../lib/zikr-garden-engine';
import { todayKey } from '../../lib/zikr-progress';
import { toBnDigits } from '../../lib/bn-digits';
import type { GardenData } from '../../lib/zikr-garden-types';
import { GARDEN_DISCLAIMER, GROWTH_STAGE_NAMES_BN } from '../../lib/zikr-garden-types';

// Factual history only: dates, counts, sessions, journeys. No hasanat,
// no rank, no reward claim — and a missed day is simply a day with no
// sessions, never a penalty. Plants never die.
type Tab = 'daily' | 'sessions' | 'plants' | 'journeys';

interface Props {
  data: GardenData;
  onBack: () => void;
  onOpenPlant: (plantId: string) => void;
}

export default function GardenHistoryPanel({ data, onBack, onOpenPlant }: Props) {
  const [tab, setTab] = useState<Tab>('daily');
  const today = todayKey();

  const week = useMemo(() => dailySummaries(data.sessions, 7, today), [data.sessions, today]);
  const totals = useMemo(() => perPlantTotals(data.plants), [data.plants]);
  const finished = useMemo(
    () => [...data.sessions].filter((s) => s.status === 'finished').sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
    [data.sessions],
  );
  const weekTotal = week.reduce((sum, d) => sum + d.totalCount, 0);
  const weekSessions = week.reduce((sum, d) => sum + d.sessions, 0);
  const daysWithSessions = week.filter((d) => d.sessions > 0).length;

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'daily', label: 'দৈনিক' },
    { id: 'sessions', label: 'সেশন' },
    { id: 'plants', label: 'প্রতি গাছ' },
    { id: 'journeys', label: 'যাত্রা' },
  ];

  return (
    <div style={{ paddingBottom: 24 }}>
      <div style={{ padding: '52px 20px 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BackButton onClick={onBack} variant="dark" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'Noto Serif Bengali, serif', fontSize: 22, fontWeight: 600, color: 'var(--text)' }}>
              বাগানের ইতিহাস
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>শুধু গণনা ও তারিখ — কোনো পুরস্কারের দাবি নয়</div>
          </div>
        </div>
      </div>

      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '14px 16px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>গত ৭ দিনের সারাংশ</div>
          <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
            <div><div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>{toBnDigits(weekTotal)}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>মোট গণনা</div></div>
            <div><div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>{toBnDigits(weekSessions)}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>সেশন</div></div>
            <div><div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>{toBnDigits(daysWithSessions)}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>গণনার দিন</div></div>
          </div>
          <div style={{ display: 'flex', gap: 4, marginTop: 12, alignItems: 'flex-end', height: 44 }}>
            {week.map((d) => {
              const max = Math.max(1, ...week.map((x) => x.totalCount));
              return (
                <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                  <div style={{ width: '100%', maxWidth: 26, height: Math.max(3, Math.round((d.totalCount / max) * 32)), borderRadius: 3, background: d.totalCount > 0 ? 'var(--accent)' : 'var(--border)' }} />
                  <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>{d.date.slice(8)}</span>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
            যে দিন গণনা হয়নি, সেদিন শুধু খালি দেখাবে — কোনো শাস্তি নেই, গাছ মরবে না।
          </div>
        </div>
      </div>

      <div style={{ padding: '14px 16px 0', display: 'flex', gap: 6 }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            aria-pressed={tab === t.id}
            style={{
              flex: 1, padding: '9px 4px', borderRadius: 11, cursor: 'pointer', fontSize: 11.5, fontWeight: 700,
              border: tab === t.id ? '1px solid var(--accent)' : '1px solid var(--border)',
              background: tab === t.id ? 'rgba(31,122,76,0.1)' : 'var(--card)',
              color: tab === t.id ? 'var(--accent)' : 'var(--text)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ padding: '14px 16px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {tab === 'daily' && week.map((d) => (
          <div key={d.date} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{d.date === today ? 'আজ' : d.date}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {d.sessions > 0 ? `${toBnDigits(d.sessions)} সেশন · ${toBnDigits(d.totalCount)} বার · ${toBnDigits(d.plantsTouched)} গাছ` : 'কোনো গণনা হয়নি'}
            </span>
          </div>
        ))}

        {tab === 'sessions' && (finished.length === 0 ? (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '16px', fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
            এখনো কোনো সেশন শেষ হয়নি।
          </div>
        ) : finished.slice(0, 30).map((s) => {
          const plant = data.plants.find((p) => p.id === s.plantId);
          return (
            <div key={s.id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {plant?.displayName ?? 'গাছ'} · {s.date}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>
                {toBnDigits(s.count)} বার{Math.max(0, s.count - s.targetSnapshot) > 0 ? ` (+${toBnDigits(s.count - s.targetSnapshot)})` : ''}
              </span>
            </div>
          );
        }))}

        {tab === 'plants' && totals.map((t) => (
          <div key={t.plantId} onClick={() => onOpenPlant(t.plantId)} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '12px 16px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{t.displayName}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>
              {GROWTH_STAGE_NAMES_BN[t.stage]} · মোট {toBnDigits(t.totalCount)} বার
            </span>
          </div>
        ))}

        {tab === 'journeys' && (data.journeyRuns.length === 0 ? (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '16px', fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
            এখনো কোনো যাত্রা শেষ হয়নি।
          </div>
        ) : [...data.journeyRuns].reverse().map((r) => (
          <div key={r.id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
              {r.journeyId === 'morning' ? 'সকালের যাত্রা' : r.journeyId === 'evening' ? 'সন্ধ্যার যাত্রা' : r.journeyId === 'before-sleep' ? 'ঘুমানোর আগের যাত্রা' : 'নিজের যাত্রা'}
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>
              {r.endedAt ? r.endedAt.slice(0, 10) : r.startedAt.slice(0, 10)} · {toBnDigits(r.completedStepIds.length)} ধাপ
            </span>
          </div>
        )))}
      </div>

      <div style={{ margin: '16px 16px 0', padding: '10px 14px', borderRadius: 12, background: 'rgba(150,112,42,0.08)', border: '1px solid rgba(150,112,42,0.18)', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6, textAlign: 'center' }}>
        {GARDEN_DISCLAIMER} · ইতিহাস শুধু এই ডিভাইসে থাকে।
      </div>
    </div>
  );
}
