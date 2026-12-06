// Umrah Journey — main screen (props: { onBack: () => void }).
// Flow: landing -> stage list -> stage panel -> 3D/2D experience -> completion.
// Progress is device-local (progress-storage) and a stage is completed ONLY
// by the explicit "বুঝেছি" button — walking through a scene never completes
// it. Every view carries the two disclaimers (via the header and the panels).
// This is a learning journey only: no "Umrah performed" claim, no reward
// claim, no music, no points.
'use client';

import { useEffect, useState } from 'react';
import type { FiqhProfile, UmrahLearningProgress, UmrahStageId } from '../../lib/umrah/types.ts';
import { UMRAH_STAGES, stageById } from '../../lib/umrah/journey-data.ts';
import {
  emptyProgress,
  learningPercent,
  markDuaListened,
  markLessonComplete,
  recordPronunciationPractice,
  recordSaiLeg,
  recordTawafCircuit,
} from '../../lib/umrah/progress-engine.ts';
import { loadUmrahProgress, resetUmrahProgress, saveUmrahProgress } from '../../lib/umrah/progress-storage.ts';
import { SAI_TOTAL_LEGS, TAWAF_TOTAL_CIRCUITS } from '../../lib/umrah/umrah-route-data.ts';
import UmrahProgressHeader from './UmrahProgressHeader.tsx';
import UmrahLandingPanel from './UmrahLandingPanel.tsx';
import UmrahStagePanel from './UmrahStagePanel.tsx';
import UmrahExperienceShell from './UmrahExperienceShell.tsx';
import UmrahHelpPanel from './UmrahHelpPanel.tsx';
import { toBnDigits } from './umrah-format.ts';

type View = 'landing' | 'list' | 'stage' | 'experience' | 'help' | 'done';

interface Props {
  onBack: () => void;
}

export default function UmrahJourneyScreen({ onBack }: Props) {
  const [progress, setProgress] = useState<UmrahLearningProgress>(() => emptyProgress());
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<View>('landing');
  const [viewBeforeHelp, setViewBeforeHelp] = useState<View>('landing');
  const [selectedStageId, setSelectedStageId] = useState<UmrahStageId | null>(null);
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>(null);
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('medium');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [resetArmed, setResetArmed] = useState(false);

  // Load saved progress once, on the client only (localStorage).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading saved progress on mount is the intended pattern here (matches ReaderScreen/HomeScreen)
    setProgress(loadUmrahProgress());
    setHydrated(true);
    try {
      setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch {
      setReducedMotion(false);
    }
  }, []);

  // Persist every progress change — but only after the initial load, so the
  // empty initial state can never wipe saved progress.
  useEffect(() => {
    if (hydrated) saveUmrahProgress(progress);
  }, [progress, hydrated]);

  const selectedStage = selectedStageId ? stageById(selectedStageId) : undefined;
  const nextIncomplete = UMRAH_STAGES.find((s) => !progress.completedLessons.includes(s.id));

  const openStage = (stageId: UmrahStageId) => {
    setSelectedStageId(stageId);
    setSelectedLandmarkId(null);
    setNotice(null);
    setView('stage');
  };

  const handleBegin = (mode: 'guided' | 'free', fiqhProfile: FiqhProfile) => {
    setProgress((p) => ({ ...p, mode, selectedFiqhProfile: fiqhProfile, updatedAt: new Date().toISOString() }));
    setView('list');
  };

  const handleResume = () => {
    const target = progress.lastStageId ?? nextIncomplete?.id ?? 'preparation';
    openStage(target);
  };

  const handleCompleteStage = () => {
    if (!selectedStage) return;
    setProgress((p) => markLessonComplete(p, selectedStage.id));
    if (selectedStage.id === 'completion') {
      setView('done');
      return;
    }
    if (progress.mode === 'guided') {
      const next = UMRAH_STAGES.find((s) => s.order === selectedStage.order + 1);
      if (next) {
        setNotice(`“${selectedStage.titleBn}” ধাপটি সম্পন্ন হয়েছে।`);
        openStage(next.id);
        return;
      }
    }
    setNotice(`“${selectedStage.titleBn}” ধাপটি সম্পন্ন হয়েছে।`);
    setView('list');
  };

  const handleTawafCircuit = () => {
    if (progress.tawafPracticeCircuits >= TAWAF_TOTAL_CIRCUITS) {
      setNotice('তাওয়াফ অনুশীলনের ৭টি চক্কর ইতিমধ্যে সম্পন্ন হয়েছে।');
      return;
    }
    setProgress((p) => recordTawafCircuit(p));
    setNotice(null);
  };

  const handleSaiLeg = (from: 'safa' | 'marwah') => {
    const result = recordSaiLeg(progress, from);
    if (!result.ok) {
      setNotice(result.reasonBn ?? 'এই ধাপটি গোনা যায়নি।');
      return;
    }
    setProgress(result.progress);
    setNotice(null);
  };

  const handleBack = () => {
    setNotice(null);
    if (view === 'landing') {
      onBack();
    } else if (view === 'list') {
      setView('landing');
    } else if (view === 'stage') {
      setView('list');
    } else if (view === 'experience') {
      setView('stage');
    } else if (view === 'help') {
      setView(viewBeforeHelp);
    } else if (view === 'done') {
      setView('list');
    }
  };

  const openHelp = () => {
    setViewBeforeHelp(view === 'help' ? 'landing' : view);
    setView('help');
  };

  const handleReset = () => {
    resetUmrahProgress();
    setProgress(emptyProgress());
    setSelectedStageId(null);
    setSelectedLandmarkId(null);
    setNotice(null);
    setResetArmed(false);
    setView('landing');
  };

  return (
    <div style={{ width: '100%', maxWidth: 880, margin: '0 auto', paddingBottom: 30 }}>
      <UmrahProgressHeader
        progress={progress}
        onBack={handleBack}
        onShowHelp={openHelp}
        onReset={() => setResetArmed(true)}
      />

      {resetArmed && (
        <div
          role="alertdialog"
          aria-label="অগ্রগতি মোছার নিশ্চিতকরণ"
          style={{
            margin: '12px 16px 0', background: 'var(--card)', border: '1px solid #8B1E1E',
            borderRadius: 14, padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>
            উমরাহ শেখার অগ্রগতি মুছে ফেলবেন?
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-muted)', margin: '0 0 10px' }}>
            সম্পন্ন ধাপ, তাওয়াফ ও সাঈর অনুশীলনের হিসাব মুছে যাবে। ডিভাইসের অন্য কোনো তথ্য ছোঁয়া হবে না।
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={handleReset}
              style={{
                flex: 1, padding: '11px', borderRadius: 12, cursor: 'pointer',
                background: '#8B1E1E', border: 'none', color: '#fff',
                fontSize: 14, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
              }}
            >
              হ্যাঁ, মুছে ফেলুন
            </button>
            <button
              type="button"
              onClick={() => setResetArmed(false)}
              style={{
                flex: 1, padding: '11px', borderRadius: 12, cursor: 'pointer',
                background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--text)',
                fontSize: 14, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
              }}
            >
              বাতিল
            </button>
          </div>
        </div>
      )}

      {view === 'landing' && (
        <UmrahLandingPanel
          progress={progress}
          onBegin={handleBegin}
          onResume={handleResume}
          onBrowseStages={() => setView('list')}
        />
      )}

      {view === 'list' && (
        <div style={{ padding: '20px 16px 8px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', margin: '0 0 6px' }}>
              উমরাহর ধাপসমূহ
            </h1>
            <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-muted)', margin: 0 }}>
              {toBnDigits(UMRAH_STAGES.length)}টি ধাপ — প্রস্তুতি থেকে তাওয়াফ, সাঈ ও চুল কাটা পর্যন্ত।
              শেখার অগ্রগতি {toBnDigits(learningPercent(progress, UMRAH_STAGES.length))}%।
              এটি শেখার অনুশীলন; বাস্তব উমরাহর বিকল্প নয়। শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ।
            </p>
          </div>

          {notice && (
            <div
              role="status"
              style={{
                background: 'rgba(31,122,76,0.10)', border: '1px solid var(--accent)',
                borderRadius: 12, padding: '12px 14px', fontSize: 13, lineHeight: 1.7, color: 'var(--text)',
              }}
            >
              {notice}
            </div>
          )}

          {UMRAH_STAGES.map((stage) => {
            const done = progress.completedLessons.includes(stage.id);
            const isCurrent = progress.lastStageId === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => openStage(stage.id)}
                aria-label={`ধাপ ${toBnDigits(stage.order)} — ${stage.titleBn}${done ? ' (সম্পন্ন)' : ''}`}
                style={{
                  display: 'flex', gap: 12, alignItems: 'flex-start', textAlign: 'left',
                  background: 'var(--card)', border: done ? '1px solid var(--accent)' : '1px solid var(--border)',
                  borderRadius: 14, padding: '14px 16px', cursor: 'pointer',
                  fontFamily: 'Hind Siliguri, sans-serif',
                }}
              >
                <span
                  style={{
                    width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                    background: done ? 'var(--accent)' : 'var(--bg)',
                    color: done ? 'var(--on-accent)' : 'var(--text)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 700,
                  }}
                >
                  {done ? '✓' : toBnDigits(stage.order)}
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--text)', lineHeight: 1.4 }}>
                    {stage.titleBn}
                    {isCurrent && !done && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', marginLeft: 8 }}>
                        বর্তমান ধাপ
                      </span>
                    )}
                  </span>
                  <span style={{ display: 'block', fontSize: 12, lineHeight: 1.6, color: 'var(--text-muted)', marginTop: 2 }}>
                    {stage.summaryBn}
                  </span>
                  {stage.isPractice && (
                    <span style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--gold)', marginTop: 4 }}>
                      অনুশীলন ধাপ —{' '}
                      {stage.id === 'tawaf'
                        ? `তাওয়াফ ${toBnDigits(progress.tawafPracticeCircuits)}/${toBnDigits(TAWAF_TOTAL_CIRCUITS)} চক্কর`
                        : `সাঈ ${toBnDigits(progress.saiPracticeLegs)}/${toBnDigits(SAI_TOTAL_LEGS)} ধাপ`}
                    </span>
                  )}
                </span>
                <span style={{ fontSize: 18, color: 'var(--accent)', flexShrink: 0 }}>→</span>
              </button>
            );
          })}
        </div>
      )}

      {view === 'stage' && selectedStage && (
        <>
          {notice && (
            <div
              role="status"
              style={{
                margin: '12px 16px 0', background: 'rgba(31,122,76,0.10)', border: '1px solid var(--accent)',
                borderRadius: 12, padding: '12px 14px', fontSize: 13, lineHeight: 1.7, color: 'var(--text)',
              }}
            >
              {notice}
            </div>
          )}
          <UmrahStagePanel
            stage={selectedStage}
            progress={progress}
            fiqhProfile={progress.selectedFiqhProfile}
            isCompleted={progress.completedLessons.includes(selectedStage.id)}
            hasNext={selectedStage.order < UMRAH_STAGES.length}
            onComplete={handleCompleteStage}
            onOpenExperience={() => {
              setSelectedLandmarkId(null);
              setNotice(null);
              setView('experience');
            }}
            onBack={() => setView('list')}
            onDuaListened={(duaId) => setProgress((p) => markDuaListened(p, duaId))}
            onPronunciationPractice={(duaId) => setProgress((p) => recordPronunciationPractice(p, duaId))}
          />
        </>
      )}

      {view === 'experience' && selectedStage && (
        <UmrahExperienceShell
          stage={selectedStage}
          progress={progress}
          mode={progress.mode}
          quality={quality}
          reducedMotion={reducedMotion}
          selectedLandmarkId={selectedLandmarkId}
          notice={notice}
          onTawafCircuitComplete={handleTawafCircuit}
          onSaiLegComplete={handleSaiLeg}
          onLandmarkSelect={(id) => setSelectedLandmarkId(id)}
          onClearLandmark={() => setSelectedLandmarkId(null)}
          onBackToStage={() => setView('stage')}
        />
      )}

      {view === 'help' && (
        <UmrahHelpPanel
          fiqhProfile={progress.selectedFiqhProfile}
          onFiqhChange={(profile) =>
            setProgress((p) => ({ ...p, selectedFiqhProfile: profile, updatedAt: new Date().toISOString() }))
          }
          quality={quality}
          onQualityChange={setQuality}
          reducedMotion={reducedMotion}
          onResetProgress={handleReset}
          onClose={() => setView(viewBeforeHelp)}
        />
      )}

      {view === 'done' && (
        <div style={{ padding: '24px 16px 8px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section style={{ textAlign: 'center', padding: '12px 0 4px' }}>
            <div className="arabic" style={{ fontSize: 30, color: 'var(--gold)' }}>الحمد لله</div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', margin: '12px 0 8px' }}>
              শিক্ষণ-যাত্রা সম্পন্ন
            </h1>
            <p style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>
              আপনি উমরাহর পুরো ক্রমটি শিখেছেন — প্রস্তুতি থেকে তাওয়াফ, সাঈ ও চুল কাটা পর্যন্ত।
            </p>
            <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text-muted)', margin: '10px 0 0' }}>
              এটি শেখার যাত্রার সমাপ্তি, বাস্তব উমরাহ নয়। এই ভার্চুয়াল যাত্রা সম্পন্ন করা
              মানে বাস্তব উমরাহ করা নয়, আর কোনো সওয়াবের দাবি এখানে করা হয় না।
            </p>
            <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--gold)', margin: '8px 0 0' }}>
              শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ।
            </p>
          </section>

          <section
            style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 14, padding: '16px', textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 13, lineHeight: 2, color: 'var(--text)' }}>
              <div>ধাপ সম্পন্ন: {toBnDigits(progress.completedLessons.length)}/{toBnDigits(UMRAH_STAGES.length)}</div>
              <div>তাওয়াফ অনুশীলন: {toBnDigits(progress.tawafPracticeCircuits)}/{toBnDigits(TAWAF_TOTAL_CIRCUITS)} চক্কর</div>
              <div>সাঈ অনুশীলন: {toBnDigits(progress.saiPracticeLegs)}/{toBnDigits(SAI_TOTAL_LEGS)} ধাপ</div>
              <div>শোনা দুআ: {toBnDigits(progress.listenedDuaIds.length)}টি</div>
            </div>
          </section>

          <section
            style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 16px' }}
          >
            <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>বাস্তব উমরাহর আগে</h2>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.9, color: 'var(--text)' }}>
              <li>যোগ্য আলেম বা অভিজ্ঞ গাইডের সঙ্গে আপনার পরিকল্পনা মিলিয়ে নিন।</li>
              <li>যে ধাপগুলো কঠিন লেগেছে, সেগুলো আবার পড়ুন বা অনুশীলন করুন।</li>
              <li>ভ্রমণ ও অনুমতি সংক্রান্ত নিয়ম সরকারি নির্দেশনা থেকে যাচাই করুন।</li>
            </ul>
          </section>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              type="button"
              onClick={() => setView('list')}
              style={{
                background: 'var(--accent)', color: 'var(--on-accent)', border: 'none',
                borderRadius: 14, padding: '15px 16px', cursor: 'pointer',
                fontSize: 15, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
              }}
            >
              ধাপগুলো আবার দেখুন
            </button>
            <button
              type="button"
              onClick={() => setResetArmed(true)}
              style={{
                background: 'var(--card)', color: 'var(--text)', border: '1px solid var(--border)',
                borderRadius: 14, padding: '13px 16px', cursor: 'pointer',
                fontSize: 14, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
              }}
            >
              নতুন করে শুরু করুন
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
