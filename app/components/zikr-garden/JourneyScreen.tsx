'use client';

import { Check, ChevronRight, Play } from 'lucide-react';
import BackButton from '../BackButton';
import { getZikrItem } from '../../lib/zikr-data';
import { isRecitation } from '../../lib/zikr-types';
import { journeyStepsFor, getJourneyDefinition } from '../../lib/zikr-garden-data';
import { journeyProgress } from '../../lib/zikr-garden-engine';
import { toBnDigits } from '../../lib/bn-digits';
import type { GardenPlant, JourneyId, JourneyRun, JourneyStep } from '../../lib/zikr-garden-types';
import { GARDEN_DISCLAIMER } from '../../lib/zikr-garden-types';

// A journey is an ordered walk through dhikr from the repo's sections:
// Morning / Evening from 'morning-evening' (সকাল-সন্ধ্যার আমল), Before
// Sleep from 'before-sleep', Personal from the user's own plants. Each
// step is counted in its own session; that session applies to its plant
// exactly once (see applySessionToPlant), so a resumed or re-finished
// journey can never double-count. Steps show their repo caveats
// (me-2, op-12a) wherever they appear.
const JOURNEY_TABS: Array<{ id: JourneyId; label: string }> = [
  { id: 'morning', label: 'সকাল' },
  { id: 'evening', label: 'সন্ধ্যা' },
  { id: 'before-sleep', label: 'ঘুমের আগে' },
  { id: 'personal', label: 'নিজের যাত্রা' },
];

interface Props {
  journeyId: JourneyId;
  plants: GardenPlant[];
  activeRun: JourneyRun | null;
  finishedRuns: JourneyRun[];
  onBack: () => void;
  onSelectJourney: (id: JourneyId) => void;
  onStartJourney: (id: JourneyId) => JourneyRun;
  onStartStep: (step: JourneyStep, run: JourneyRun) => void;
}

export default function JourneyScreen({ journeyId, plants, activeRun, finishedRuns, onBack, onSelectJourney, onStartJourney, onStartStep }: Props) {
  const definition = getJourneyDefinition(journeyId);
  const steps = journeyStepsFor(journeyId, plants);
  const run = activeRun;
  const progress = run ? journeyProgress(run, steps) : { done: 0, total: steps.length, percent: 0, complete: false };

  function beginStep(step: JourneyStep) {
    const current = run ?? onStartJourney(journeyId);
    onStartStep(step, current);
  }

  return (
    <div style={{ paddingBottom: 24 }}>
      <div style={{ padding: '52px 20px 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BackButton onClick={onBack} variant="dark" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'Noto Serif Bengali, serif', fontSize: 22, fontWeight: 600, color: 'var(--text)' }}>
              {definition?.titleBn ?? 'যাত্রা'}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>{definition?.subtitleBn}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: '14px 16px 0', display: 'flex', gap: 6 }}>
        {JOURNEY_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelectJourney(t.id)}
            aria-pressed={journeyId === t.id}
            style={{
              flex: 1, padding: '9px 4px', borderRadius: 11, cursor: 'pointer', fontSize: 11.5, fontWeight: 700,
              border: journeyId === t.id ? '1px solid var(--accent)' : '1px solid var(--border)',
              background: journeyId === t.id ? 'rgba(31,122,76,0.1)' : 'var(--card)',
              color: journeyId === t.id ? 'var(--accent)' : 'var(--text)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {steps.length === 0 ? (
        <div style={{ margin: '16px 16px 0', padding: '16px', borderRadius: 16, background: 'var(--card)', border: '1px solid var(--border)', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.7, textAlign: 'center' }}>
          নিজের যাত্রার জন্য প্রথমে বাগানে গাছ লাগান।
        </div>
      ) : (
        <>
          <div style={{ padding: '16px 16px 0' }}>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '14px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>
                <span>{run ? (progress.complete ? 'যাত্রা শেষ হয়েছে' : 'চলমান যাত্রা') : 'এখনো শুরু হয়নি'}</span>
                <span>{toBnDigits(progress.done)}/{toBnDigits(progress.total)} ধাপ</span>
              </div>
              <div style={{ height: 6, borderRadius: 3, background: 'var(--border)', overflow: 'hidden', marginTop: 10 }}>
                <div style={{ width: `${progress.percent}%`, height: '100%', background: 'var(--accent)', borderRadius: 3 }} />
              </div>
              {finishedRuns.length > 0 && (
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 8 }}>
                  আগে {toBnDigits(finishedRuns.length)} বার শেষ করা হয়েছে
                </div>
              )}
            </div>
          </div>

          <div style={{ padding: '14px 16px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {steps.map((step, index) => {
              const count = run?.stepCounts[step.id] ?? 0;
              const done = run?.completedStepIds.includes(step.id) ?? false;
              const plant = plants.find((p) => p.id === step.plantId);
              const repoItem = step.sectionId ? getZikrItem(step.sectionId, step.zikrId) : undefined;
              const caveat = plant?.quranCaveatBn ?? (repoItem && isRecitation(repoItem) ? repoItem.quranCaveatBn : undefined);
              return (
                <div key={step.id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                      background: done ? 'var(--accent)' : 'var(--bg)', color: done ? '#fff' : 'var(--text-muted)',
                      border: done ? 'none' : '1px solid var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13, fontWeight: 700,
                    }}>
                      {done ? <Check size={16} /> : toBnDigits(index + 1)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{step.titleBn}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                        লক্ষ্য {toBnDigits(step.target)} বার
                        {step.targetIsSunnahCount ? '' : ' (ব্যক্তিগত লক্ষ্য)'}
                        {count > 0 ? ` · এখন পর্যন্ত ${toBnDigits(count)} বার` : ''}
                        {plant?.isCustom ? ' · নিজের যিকির — যাচাইকৃত নয়' : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => beginStep(step)}
                      aria-label={`${step.titleBn} গণনা করুন`}
                      style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: done ? 'var(--card)' : 'var(--accent)', color: done ? 'var(--accent)' : '#fff', borderColor: 'var(--border)', borderWidth: 1, borderStyle: done ? 'solid' : 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                    >
                      {done ? <ChevronRight size={17} /> : <Play size={16} />}
                    </button>
                  </div>
                  {caveat && (
                    <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 10, background: 'rgba(184,131,31,0.08)', border: '1px solid rgba(184,131,31,0.25)', fontSize: 11.5, color: 'var(--text)', lineHeight: 1.6 }}>
                      {caveat}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      <div style={{ margin: '16px 16px 0', padding: '10px 14px', borderRadius: 12, background: 'rgba(150,112,42,0.08)', border: '1px solid rgba(150,112,42,0.18)', fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6, textAlign: 'center' }}>
        {GARDEN_DISCLAIMER} · যাত্রার প্রতিটি ধাপ সংশ্লিষ্ট গাছের সাথে একবারই গোনা হয়।
      </div>
    </div>
  );
}
