'use client';

import { Component, type ReactNode, useEffect, useState } from 'react';
import { Sprout, Play, History, Plus, Leaf, Eye, EyeOff } from 'lucide-react';
import BackButton from '../BackButton';
import GardenCanvasClient from './GardenCanvasClient';
import type { GardenCanvasProps, GardenPlantView } from './garden-view-types';
import PlantDetailsPanel from './PlantDetailsPanel';
import DhikrSessionScreen from './DhikrSessionScreen';
import JourneyScreen from './JourneyScreen';
import GardenHistoryPanel from './GardenHistoryPanel';
import AddPlantPanel from './AddPlantPanel';
import { loadGardenData, saveGardenData } from '../../lib/zikr-garden-storage';
import {
  applySessionToPlant,
  checkNewUnlocks,
  finishSession,
  interruptSession,
  journeyProgress,
  gardenExcess,
  gardenProgress,
  pauseSession,
  plantStage,
  recordJourneyStep,
  resumeSession,
  startGardenSession,
  startJourneyRun,
  finishJourneyRun,
} from '../../lib/zikr-garden-engine';
import {
  buildPlantFromItem,
  journeyStepsFor,
  nextFreePlotIndex,
} from '../../lib/zikr-garden-data';
import { toBnDigits } from '../../lib/bn-digits';
import type {
  GardenData,
  GardenPlant,
  GardenSession,
  GardenQuality,
  JourneyId,
  JourneyRun,
  JourneyStep,
} from '../../lib/zikr-garden-types';
import { GARDEN_DISCLAIMER, GROWTH_STAGE_NAMES_BN, GARDEN_VERSION } from '../../lib/zikr-garden-types';
import { todayKey } from '../../lib/zikr-progress';
import { getGardenUnlock } from './GardenUnlocks';

interface Props {
  onBack: () => void;
  onOpenSurah: (surah: number, ayah?: number) => void;
}

type GardenView =
  | { kind: 'home' }
  | { kind: 'plant'; plantId: string }
  | { kind: 'session'; plantId: string; journeyRunId?: string; journeyStepId?: string }
  | { kind: 'journey'; journeyId: JourneyId }
  | { kind: 'history' }
  | { kind: 'add' };

function Disclaimer() {
  return (
    <div style={{
      margin: '16px 16px 0', padding: '10px 14px', borderRadius: 12,
      background: 'rgba(150,112,42,0.08)', border: '1px solid rgba(150,112,42,0.18)',
      fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.6, textAlign: 'center',
    }}>
      {GARDEN_DISCLAIMER}
    </div>
  );
}

/** If the 3D canvas fails, the garden still works: the plot list below
 *  is the 2D fallback, and this boundary keeps a canvas crash from
 *  taking the whole screen down. */
class CanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export default function DhikrGardenScreen({ onBack, onOpenSurah }: Props) {
  const [data, setData] = useState<GardenData | null>(null);
  const [view, setView] = useState<GardenView>({ kind: 'home' });
  const [session, setSession] = useState<GardenSession | null>(null);
  const [show2D, setShow2D] = useState(false);
  const [canvasFailed, setCanvasFailed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [reducedMotion] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage garden on mount (matches app/lib/theme.tsx and the Sirah screens)
    setData(loadGardenData());
  }, []);

  useEffect(() => {
    if (data) saveGardenData(data);
  }, [data]);

  if (!data) {
    return (
      <div style={{ padding: '52px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
        বাগান লোড হচ্ছে…
      </div>
    );
  }

  const plants = [...data.plants].sort((a, b) => a.plotIndex - b.plotIndex);
  const finishedCount = data.sessions.filter((s) => s.status === 'finished').length;

  function updateData(patch: Partial<GardenData>, note?: string) {
    if (!data) return;
    const next: GardenData = { ...data, ...patch, version: GARDEN_VERSION, updatedAt: new Date().toISOString() };
    const fresh = checkNewUnlocks(next.plants.length, next.sessions.filter((s) => s.status === 'finished').length, next.unlockIds);
    if (fresh.length > 0) {
      next.unlockIds = [...next.unlockIds, ...fresh];
      const titles = fresh.map((id) => getGardenUnlock(id)?.titleBn).filter(Boolean).join(', ');
      setNotice(`নতুন সাজানো হয়েছে: ${titles}`);
    }
    setData(next);
    if (note) setNotice(note);
  }

  function ensurePlantForStep(step: JourneyStep): GardenPlant | null {
    if (!data) return null;
    const existing = data.plants.find((p) => p.id === step.plantId);
    if (existing) return existing;
    if (!step.sectionId) return null;
    const built = buildPlantFromItem(step.sectionId, step.zikrId, nextFreePlotIndex(data.plants), new Date().toISOString());
    if (!built) return null;
    updateData({ plants: [...data.plants, built] });
    return built;
  }

  function openSession(plant: GardenPlant, journey?: { runId: string; stepId: string }) {
    if (!data) return;
    const active = data.activeSession;
    if (
      active && active.plantId === plant.id &&
      active.status !== 'finished' &&
      active.journeyStepId === journey?.stepId
    ) {
      setSession(resumeSession(active));
      setView({ kind: 'session', plantId: plant.id, journeyRunId: journey?.runId, journeyStepId: journey?.stepId });
      return;
    }
    const fresh = startGardenSession(plant, todayKey(), journey ? { journeyRunId: journey.runId, journeyStepId: journey.stepId } : undefined);
    setSession(fresh);
    updateData({ activeSession: fresh });
    setView({ kind: 'session', plantId: plant.id, journeyRunId: journey?.runId, journeyStepId: journey?.stepId });
  }

  function handleSessionChange(next: GardenSession) {
    setSession(next);
    updateData({ activeSession: next });
  }

  function handleSessionPause() {
    if (!session) return;
    handleSessionChange(pauseSession(session));
  }

  function handleSessionResume() {
    if (!session) return;
    handleSessionChange(resumeSession(session));
  }

  function handleSessionFinish(final: GardenSession) {
    if (!data) return;
    const done = finishSession(final);
    const plant = data.plants.find((p) => p.id === done.plantId);
    if (!plant) return;
    const updatedPlant = applySessionToPlant(plant, done);
    const nextPlants = data.plants.map((p) => (p.id === plant.id ? updatedPlant : p));
    let nextRuns = data.journeyRuns;
    let nextActiveRun: JourneyRun | null = data.activeJourneyRun ?? null;
    let backView: GardenView = { kind: 'plant', plantId: plant.id };

    if (done.journeyRunId && done.journeyStepId && nextActiveRun?.id === done.journeyRunId) {
      const steps = journeyStepsFor(nextActiveRun.journeyId, nextPlants);
      const step = steps.find((s) => s.id === done.journeyStepId);
      const runJourneyId = nextActiveRun.journeyId;
      if (step) {
        nextActiveRun = recordJourneyStep(nextActiveRun, step, done);
        if (journeyProgress(nextActiveRun, steps).complete) {
          nextActiveRun = finishJourneyRun(nextActiveRun);
          nextRuns = [...nextRuns, nextActiveRun];
          nextActiveRun = null;
          backView = { kind: 'journey', journeyId: runJourneyId };
          setNotice('যাত্রা শেষ হয়েছে — আলহামদুলিল্লাহ');
        } else {
          backView = { kind: 'journey', journeyId: runJourneyId };
        }
      }
    }

    setSession(null);
    setData((prev) => {
      if (!prev) return prev;
      const next: GardenData = {
        ...prev,
        plants: nextPlants,
        sessions: [...prev.sessions, done],
        journeyRuns: nextRuns,
        activeSession: null,
        activeJourneyRun: nextActiveRun,
        updatedAt: new Date().toISOString(),
      };
      const fresh = checkNewUnlocks(next.plants.length, next.sessions.filter((s) => s.status === 'finished').length, next.unlockIds);
      if (fresh.length > 0) next.unlockIds = [...next.unlockIds, ...fresh];
      return next;
    });
    setView(backView);
  }

  function handleSessionExit() {
    if (!data) return;
    if (session && session.status !== 'finished') {
      const interrupted = session.count > 0 || session.status === 'paused' ? interruptSession(session) : session;
      updateData({ activeSession: interrupted.status === 'interrupted' ? interrupted : session });
      setSession(null);
    }
    setView(view.kind === 'session' && view.journeyRunId ? { kind: 'journey', journeyId: data.activeJourneyRun?.journeyId ?? 'morning' } : { kind: 'home' });
  }

  function handleJourneyStep(step: JourneyStep, run: JourneyRun) {
    const plant = ensurePlantForStep(step);
    if (!plant) return;
    openSession(plant, { runId: run.id, stepId: step.id });
  }

  function handleJourneyStart(journeyId: JourneyId): JourneyRun {
    if (!data) return startJourneyRun(journeyId);
    const existing = data.activeJourneyRun?.journeyId === journeyId ? data.activeJourneyRun : null;
    const run = existing ?? startJourneyRun(journeyId);
    if (!existing) updateData({ activeJourneyRun: run });
    return run;
  }

  function handleQualityChange(quality: GardenQuality) {
    updateData({ quality });
  }

  function handlePlantAdded(plant: GardenPlant) {
    if (!data) return;
    updateData({ plants: [...data.plants, plant] }, 'নতুন গাছ লাগানো হয়েছে');
    setView({ kind: 'plant', plantId: plant.id });
  }

  function handleTargetChange(plantId: string, target: number) {
    if (!data) return;
    const nextPlants = data.plants.map((p) =>
      p.id === plantId ? { ...p, target, targetIsSunnahCount: false } : p,
    );
    updateData({ plants: nextPlants }, 'লক্ষ্য বদলানো হয়েছে — আগের গণনা অপরিবর্তিত আছে');
  }

  // ── sub-views ──────────────────────────────────────────────────
  if (view.kind === 'plant') {
    const plant = data.plants.find((p) => p.id === view.plantId);
    if (!plant) return null;
    return (
      <PlantDetailsPanel
        plant={plant}
        sessions={data.sessions.filter((s) => s.plantId === plant.id)}
        onBack={() => setView({ kind: 'home' })}
        onStartSession={() => openSession(plant)}
        onOpenSurah={onOpenSurah}
        onTargetChange={(target) => handleTargetChange(plant.id, target)}
      />
    );
  }

  if (view.kind === 'session' && session) {
    const plant = data.plants.find((p) => p.id === view.plantId);
    if (!plant) return null;
    return (
      <DhikrSessionScreen
        plant={plant}
        session={session}
        interrupted={session.status === 'interrupted'}
        onSessionChange={handleSessionChange}
        onPause={handleSessionPause}
        onResume={handleSessionResume}
        onFinish={handleSessionFinish}
        onExit={handleSessionExit}
      />
    );
  }

  if (view.kind === 'journey') {
    return (
      <JourneyScreen
        journeyId={view.journeyId}
        plants={data.plants}
        activeRun={data.activeJourneyRun?.journeyId === view.journeyId ? data.activeJourneyRun : null}
        finishedRuns={data.journeyRuns.filter((r) => r.journeyId === view.journeyId)}
        onBack={() => setView({ kind: 'home' })}
        onSelectJourney={(id) => setView({ kind: 'journey', journeyId: id })}
        onStartJourney={handleJourneyStart}
        onStartStep={handleJourneyStep}
      />
    );
  }

  if (view.kind === 'history') {
    return (
      <GardenHistoryPanel
        data={data}
        onBack={() => setView({ kind: 'home' })}
        onOpenPlant={(plantId) => setView({ kind: 'plant', plantId })}
      />
    );
  }

  if (view.kind === 'add') {
    return (
      <AddPlantPanel
        plants={data.plants}
        onBack={() => setView({ kind: 'home' })}
        onPlantAdded={handlePlantAdded}
      />
    );
  }

  // ── home ───────────────────────────────────────────────────────
  const canvasViews: GardenPlantView[] = plants.map((p) => ({
    id: p.id,
    displayName: p.displayName,
    stage: plantStage(p),
    plotIndex: p.plotIndex,
    accent: p.appearance.accent,
  }));
  const canvasProps: GardenCanvasProps = {
    plants: canvasViews,
    selectedPlantId: null,
    quality: data.quality,
    reducedMotion,
    onSelectPlant: (id: string) => setView({ kind: 'plant', plantId: id }),
  };
  const resumedSession = data.activeSession && data.activeSession.status !== 'finished' ? data.activeSession : null;
  const resumedPlant = resumedSession ? data.plants.find((p) => p.id === resumedSession.plantId) : null;

  return (
    <div style={{ paddingBottom: 24 }}>
      <div style={{ padding: '52px 20px 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BackButton onClick={onBack} variant="dark" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sprout size={20} color="var(--accent)" strokeWidth={1.8} />
              <div style={{ fontFamily: 'Noto Serif Bengali, serif', fontSize: 22, fontWeight: 600, color: 'var(--text)' }}>
                যিকির বাগান
              </div>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>Dhikr Garden · {toBnDigits(plants.length)}টি গাছ · {toBnDigits(finishedCount)}টি সেশন শেষ</div>
          </div>
        </div>
      </div>

      <Disclaimer />

      {notice && (
        <div style={{ margin: '12px 16px 0', padding: '10px 14px', borderRadius: 12, background: 'rgba(31,122,76,0.1)', border: '1px solid rgba(31,122,76,0.25)', fontSize: 12, color: 'var(--text)', lineHeight: 1.5 }}>
          {notice}
          <button type="button" onClick={() => setNotice(null)} style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
        </div>
      )}

      {resumedSession && resumedPlant && (
        <div style={{ margin: '12px 16px 0', padding: '12px 14px', borderRadius: 14, background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>বিঘ্নিত সেশন আছে — {resumedPlant.displayName}</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
            {toBnDigits(resumedSession.count)} বার গণনা করা হয়েছিল, লক্ষ্য {toBnDigits(resumedSession.targetSnapshot)}। চাইলে সেখান থেকেই চালিয়ে যেতে পারেন।
          </div>
          <button
            type="button"
            onClick={() => openSession(resumedPlant, resumedSession.journeyRunId && resumedSession.journeyStepId ? { runId: resumedSession.journeyRunId, stepId: resumedSession.journeyStepId } : undefined)}
            style={{ marginTop: 8, padding: '8px 14px', borderRadius: 10, border: 'none', background: 'var(--accent)', color: '#fff', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}
          >
            সেখান থেকে চালিয়ে যান
          </button>
        </div>
      )}

      {/* 3D garden + quality selector + 2D fallback */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>বাগান</div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => handleQualityChange(data.quality === 'high' ? 'low' : 'high')}
              style={{ padding: '6px 10px', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 11.5, fontWeight: 600, cursor: 'pointer' }}
            >
              মান: {data.quality === 'high' ? 'উচ্চ' : 'নিম্ন'}
            </button>
            <button
              type="button"
              onClick={() => setShow2D((v) => !v)}
              aria-pressed={show2D}
              style={{ padding: '6px 10px', borderRadius: 9, border: '1px solid var(--border)', background: show2D ? 'rgba(31,122,76,0.12)' : 'var(--card)', color: 'var(--text)', fontSize: 11.5, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              {show2D ? <EyeOff size={13} /> : <Eye size={13} />} 2D
            </button>
          </div>
        </div>

        {!show2D && !canvasFailed ? (
          <CanvasBoundary onError={() => setCanvasFailed(true)}>
            <div style={{ height: 320, borderRadius: 18, overflow: 'hidden', border: '1px solid var(--border)', background: 'var(--card)' }}>
              <GardenCanvasClient {...canvasProps} />
            </div>
          </CanvasBoundary>
        ) : (
          <div style={{ borderRadius: 18, border: '1px solid var(--border)', background: 'var(--card)', padding: 14 }}>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 10 }}>
              {canvasFailed ? '3D দেখানো যায়নি — 2D তালিকা দেখানো হচ্ছে।' : '2D বাগান — গাছে ট্যাপ করলে বিস্তারিত দেখা যাবে।'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {plants.map((p) => {
                const stage = plantStage(p);
                const size = 26 + stage * 9;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setView({ kind: 'plant', plantId: p.id })}
                    style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 6px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
                  >
                    <span style={{ width: size, height: size, borderRadius: '50%', background: p.appearance.accent, opacity: 0.35 + stage * 0.11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Leaf size={16} color="#fff" />
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text)', textAlign: 'center', lineHeight: 1.3 }}>{p.displayName}</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{GROWTH_STAGE_NAMES_BN[stage]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* journey / history / add shortcuts */}
      <div style={{ padding: '14px 16px 0', display: 'flex', gap: 8 }}>
        {(['morning', 'evening', 'before-sleep', 'personal'] as JourneyId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setView({ kind: 'journey', journeyId: id })}
            style={{ flex: 1, padding: '10px 4px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}
          >
            {id === 'morning' ? 'সকাল' : id === 'evening' ? 'সন্ধ্যা' : id === 'before-sleep' ? 'ঘুমের আগে' : 'নিজের যাত্রা'}
          </button>
        ))}
      </div>

      {/* plot list — the 2D view of the garden */}
      <div style={{ padding: '16px 16px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {plants.map((p) => {
          const progress = gardenProgress(p.totalCount, p.target);
          const stage = plantStage(p);
          const excess = gardenExcess(p.totalCount, p.target);
          return (
            <div
              key={p.id}
              onClick={() => setView({ kind: 'plant', plantId: p.id })}
              style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '14px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}
            >
              <div style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0, background: `${p.appearance.accent}1F`, color: p.appearance.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Leaf size={20} strokeWidth={1.8} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{p.displayName}</span>
                  {p.isCustom && (
                    <span style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--gold)', background: 'rgba(150,112,42,0.12)', borderRadius: 6, padding: '2px 6px' }}>নিজের যিকির — যাচাইকৃত নয়</span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  {GROWTH_STAGE_NAMES_BN[stage]} · {toBnDigits(p.totalCount)}/{toBnDigits(p.target)}{excess > 0 ? ` · +${toBnDigits(excess)} অতিরিক্ত` : ''}
                  {p.targetIsSunnahCount ? '' : ' · ব্যক্তিগত লক্ষ্য'}
                </div>
                <div style={{ height: 5, borderRadius: 3, background: 'var(--border)', overflow: 'hidden', marginTop: 7 }}>
                  <div style={{ width: `${progress}%`, height: '100%', background: p.appearance.accent, borderRadius: 3 }} />
                </div>
              </div>
              <button
                type="button"
                aria-label={`${p.displayName} গণনা শুরু করুন`}
                onClick={(e) => { e.stopPropagation(); openSession(p); }}
                style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'var(--accent)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
              >
                <Play size={16} />
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ padding: '14px 16px 0', display: 'flex', gap: 10 }}>
        <button
          type="button"
          onClick={() => setView({ kind: 'add' })}
          style={{ flex: 1, padding: '12px', borderRadius: 14, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        >
          <Plus size={16} /> গাছ লাগান
        </button>
        <button
          type="button"
          onClick={() => setView({ kind: 'history' })}
          style={{ flex: 1, padding: '12px', borderRadius: 14, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        >
          <History size={16} /> ইতিহাস
        </button>
      </div>

      {data.unlockIds.length > 0 && (
        <div style={{ margin: '16px 16px 0' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>সাজসজ্জা (শুধু দেখার জন্য)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {data.unlockIds.map((id) => {
              const u = getGardenUnlock(id);
              if (!u) return null;
              return (
                <span key={id} style={{ fontSize: 11, fontWeight: 600, color: 'var(--text)', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 999, padding: '5px 10px' }}>
                  {u.titleBn}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
