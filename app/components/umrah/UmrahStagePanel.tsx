// Umrah Journey — one stage, taught in four questions:
// "আপনি এখন কোথায়? এখানে কী করবেন? এখানে কী পড়বেন? দলিল ও সূত্র।"
// A stage is completed ONLY by the explicit "বুঝেছি" button — walking
// through the scene never completes it. No per-circuit / per-leg fixed dua
// is ever shown: the data model has no such mapping.
'use client';

import type { FiqhProfile, UmrahLearningProgress, UmrahStage } from '../../lib/umrah/types.ts';
import { UMRAH_STAGES } from '../../lib/umrah/journey-data.ts';
import { duaById, sourceById } from '../../lib/umrah/dua-data.ts';
import { landmarkById } from '../../lib/umrah/landmark-data.ts';
import { rulingLabelBn } from '../../lib/umrah/fiqh-data.ts';
import { TAWAF_TOTAL_CIRCUITS, SAI_TOTAL_LEGS } from '../../lib/umrah/umrah-route-data.ts';
import { nextSaiStart } from '../../lib/umrah/progress-engine.ts';
import UmrahLocationCard from './UmrahLocationCard.tsx';
import UmrahDuaCard from './UmrahDuaCard.tsx';
import { toBnDigits } from './umrah-format.ts';

/** Stage location -> landmark shown in "আপনি এখন কোথায়?". Some stages
 *  (preparation, miqat, halq) have no single landmark and show a text line. */
const LOCATION_LANDMARK: Record<string, string> = {
  mataf: 'kaaba',
  'maqam-ibrahim': 'maqam-ibrahim',
  'zamzam-area': 'zamzam',
  safa: 'safa',
  'masaa-corridor': 'safa',
  marwah: 'marwah',
  'haram-courtyard': 'kaaba',
};

interface Props {
  stage: UmrahStage;
  progress: UmrahLearningProgress;
  fiqhProfile: FiqhProfile;
  isCompleted: boolean;
  hasNext: boolean;
  onComplete: () => void;
  onOpenExperience: () => void;
  onBack: () => void;
  onDuaListened: (duaId: string) => void;
  onPronunciationPractice: (duaId: string) => void;
}

export default function UmrahStagePanel({
  stage, progress, fiqhProfile, isCompleted, hasNext,
  onComplete, onOpenExperience, onBack, onDuaListened, onPronunciationPractice,
}: Props) {
  const landmarkId = stage.locationId ? LOCATION_LANDMARK[stage.locationId] : undefined;
  const landmark = landmarkId ? landmarkById(landmarkId) : undefined;
  const duas = stage.duaIds.map((id) => duaById(id)).filter((d): d is NonNullable<typeof d> => Boolean(d));
  const sources = stage.sourceIds.map((id) => sourceById(id)).filter((s): s is NonNullable<typeof s> => Boolean(s));
  const ruling =
    fiqhProfile === 'not_selected'
      ? stage.rulingBySchool.general
      : (stage.rulingBySchool[fiqhProfile] ?? stage.rulingBySchool.general);
  const isPractice = stage.isPractice === true;
  const nextStage = UMRAH_STAGES.find((s) => s.order === stage.order + 1);

  return (
    <div style={{ padding: '20px 16px 8px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <button
          type="button"
          onClick={onBack}
          style={{
            background: 'none', border: 'none', padding: 0, cursor: 'pointer',
            color: 'var(--accent)', fontSize: 13, fontWeight: 700,
            fontFamily: 'Hind Siliguri, sans-serif', marginBottom: 10,
          }}
        >
          ← ধাপের তালিকায় ফিরুন
        </button>
        <div style={{ fontSize: 12, color: 'var(--gold)', fontWeight: 700, marginBottom: 4 }}>
          ধাপ {toBnDigits(stage.order)}/{toBnDigits(UMRAH_STAGES.length)}
          {isCompleted && ' · সম্পন্ন হয়েছে'}
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px', lineHeight: 1.35 }}>
          {stage.titleBn}
        </h1>
        <p style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--text)', margin: 0 }}>{stage.summaryBn}</p>
        {ruling && (
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '8px 0 0' }}>
            বিধান: <strong style={{ color: 'var(--text)' }}>{rulingLabelBn(ruling)}</strong>
            {ruling === 'school_difference' && ' — বিস্তারিত বিধান আলেমের কাছ থেকে জেনে নিন।'}
          </p>
        )}
        <p style={{ fontSize: 11, lineHeight: 1.6, color: 'var(--text-muted)', margin: '8px 0 0' }}>
          এটি শেখার অনুশীলন; বাস্তব উমরাহর বিকল্প নয়। শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ।
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenExperience}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
          background: 'var(--card)', border: '1px solid var(--accent)', borderRadius: 14,
          padding: '14px 16px', cursor: 'pointer', fontFamily: 'Hind Siliguri, sans-serif', textAlign: 'left',
        }}
      >
        <span>
          <span style={{ display: 'block', fontSize: 15, fontWeight: 700, color: 'var(--accent)' }}>
            {stage.scene === 'masaa' ? 'সাফা–মারওয়া করিডোর' : stage.scene === 'mataf' ? 'মাতাফ' : stage.scene === 'haram' ? 'হারাম' : stage.scene === 'halq' ? 'চুল কাটার স্থান' : 'মিকাতের পথ'} দেখুন
          </span>
          <span style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            3D দৃশ্য বা 2D মানচিত্রে — 3D না চললে 2D-তেই পুরো শেখা যাবে
          </span>
        </span>
        <span style={{ fontSize: 18, color: 'var(--accent)' }}>→</span>
      </button>

      {isPractice && (
        <div
          style={{
            background: 'rgba(31,122,76,0.08)', border: '1px solid var(--accent)',
            borderRadius: 14, padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>অনুশীলনের হিসাব</div>
          {stage.id === 'tawaf' && (
            <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text)', margin: 0 }}>
              তাওয়াফ অনুশীলন: {toBnDigits(progress.tawafPracticeCircuits)}/{toBnDigits(TAWAF_TOTAL_CIRCUITS)} চক্কর সম্পন্ন।
              কাউন্টার বাড়ে অভিজ্ঞতার ভেতরে — শেখার হিসাব মাত্র, বাস্তব তাওয়াফ নয়।
            </p>
          )}
          {stage.id === 'sai' && (
            <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text)', margin: 0 }}>
              সাঈ অনুশীলন: {toBnDigits(progress.saiPracticeLegs)}/{toBnDigits(SAI_TOTAL_LEGS)} ধাপ সম্পন্ন।
              পরের ধাপ শুরু হবে {nextSaiStart(progress) === 'safa' ? 'সাফা' : 'মারওয়া'} থেকে — ৭টি একমুখী ধাপ, সাতবার যাওয়া-আসা নয়।
            </p>
          )}
        </div>
      )}

      <section aria-label="আপনি এখন কোথায়?">
        <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>আপনি এখন কোথায়?</h2>
        {landmark ? (
          <UmrahLocationCard landmark={landmark} />
        ) : (
          <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 16px', margin: 0 }}>
            {stage.scene === 'miqat'
              ? 'আপনি মক্কার দিকে যাওয়ার পথে — মিকাতের সীমানার আগে। এই ধাপের কোনো একক স্থান-চিহ্ন নেই; পুরো পথটাই প্রস্তুতির অংশ।'
              : 'এই ধাপের কোনো একক স্থান-চিহ্ন নেই — নিচের নির্দেশনা অনুযায়ী এগোন।'}
          </p>
        )}
      </section>

      <section aria-label="এখানে কী করবেন?">
        <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>এখানে কী করবেন?</h2>
        <ol
          style={{
            margin: 0, padding: '6px 16px 6px 34px', background: 'var(--card)',
            border: '1px solid var(--border)', borderRadius: 14,
            fontSize: 13, lineHeight: 1.9, color: 'var(--text)',
          }}
        >
          {stage.whatToDoBn.map((step, i) => (
            <li key={i} style={{ margin: '8px 0' }}>{step}</li>
          ))}
        </ol>
        <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)', margin: '10px 0 0' }}>
          <strong>কেন এটা গুরুত্বপূর্ণ:</strong> {stage.whyItMattersBn}
        </p>
      </section>

      <section aria-label="এখানে কী পড়বেন?">
        <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>এখানে কী পড়বেন?</h2>
        {duas.length === 0 ? (
          <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 16px', margin: 0 }}>
            এই ধাপে কোনো নির্দিষ্ট দুআ দেওয়া হয়নি। ব্যক্তিগত দুআ, যিকর বা কুরআন তিলাওয়াত করুন —
            আর প্রচলিত আমল আর প্রমাণিত সুন্নাহ এক নয়, তা মনে রাখুন।
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {duas.map((dua) => (
              <UmrahDuaCard
                key={dua.id}
                dua={dua}
                listened={progress.listenedDuaIds.includes(dua.id)}
                practiceCount={progress.pronunciationPracticeCount[dua.id] ?? 0}
                onMarkListened={() => onDuaListened(dua.id)}
                onPractice={() => onPronunciationPractice(dua.id)}
              />
            ))}
          </div>
        )}
        {stage.id === 'tawaf' && (
          <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--text-muted)', margin: '10px 0 0' }}>
            মনে রাখবেন: তাওয়াফের প্রতিটি চক্করের জন্য আলাদা নির্দিষ্ট দুআ নেই — শুধু দুই
            রুকনের মাঝে “রব্বানা আতিনা” পড়া হয়। বাকি সময় ব্যক্তিগত দুআ, যিকর বা তিলাওয়াত করুন।
          </p>
        )}
      </section>

      <section aria-label="দলিল ও সূত্র">
        <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>দলিল ও সূত্র</h2>
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 16px' }}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.9, color: 'var(--text)' }}>
            {sources.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
                  {s.title} ({s.reference})
                </a>
                {s.notes && <span style={{ color: 'var(--text-muted)' }}> — {s.notes}</span>}
              </li>
            ))}
          </ul>
          <p style={{ fontSize: 11, lineHeight: 1.6, color: 'var(--text-muted)', margin: '8px 0 0' }}>
            শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ। সূত্রের মূল পাঠ নিজে যাচাই করুন।
          </p>
        </div>
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 8 }}>
        <button
          type="button"
          onClick={onComplete}
          style={{
            background: 'var(--accent)', color: 'var(--on-accent)', border: 'none',
            borderRadius: 14, padding: '15px 16px', cursor: 'pointer',
            fontSize: 16, fontWeight: 700, fontFamily: 'Hind Siliguri, sans-serif',
          }}
        >
          {isCompleted
            ? (hasNext ? 'পরের ধাপে যান' : 'শিক্ষণ-যাত্রা সম্পন্ন করুন')
            : (hasNext ? 'বুঝেছি — পরের ধাপে যান' : 'বুঝেছি — শিক্ষণ-যাত্রা সম্পন্ন করুন')}
        </button>
        <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--text-muted)', margin: 0, textAlign: 'center' }}>
          শুধু হেঁটে গেলেই ধাপ সম্পন্ন হয় না — এই বোতাম চাপলেই ধাপটি সম্পন্ন হিসেবে গণনা হবে।
          {nextStage && hasNext && !isCompleted && ` পরের ধাপ: ${nextStage.titleBn}।`}
        </p>
      </div>
    </div>
  );
}
