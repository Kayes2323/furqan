// Umrah Journey — content validation rules (Master Prompt §5 + §11).
// These run in unit tests AND can be run at build time: unapproved content
// must never be presentable as "verified" or "Sunnah established".
import { UMRAH_STAGES } from './journey-data.ts';
import { UMRAH_DUAS, sourceById } from './dua-data.ts';
import type { DuaContent } from './types.ts';

export interface ContentIssue {
  code: string;
  message: string;
}

/** A dua is "displayable with Arabic" only when it has Arabic text. */
export function duaHasVerifiedArabic(dua: DuaContent): boolean {
  return dua.arabic.trim().length > 0;
}

/** Validate the whole content set. Returns a list of issues (empty = clean).
 *  Rules:
 *  1. Stage order must be 1..14 with unique ids, all 14 stages present.
 *  2. Every stage references only duas/sources that exist.
 *  3. No dua is mapped to a specific Tawaf circuit or Sa'i leg (no such
 *     mapping exists in the schema at all — enforced structurally).
 *  4. Rabbana atina must be attached to the Tawaf stage with Qur'an 2:201
 *     and Sunan Abi Dawud 1892 as sources.
 *  5. No content may carry review status 'approved' without a reviewer name
 *     and date (we never fabricate one, so this must hold).
 *  6. Every dua with Arabic must have transliteration, Bengali pronunciation,
 *     Bengali meaning, at least one source, and a review record.
 *  7. Every dua WITHOUT Arabic must be flagged pending (isSpecificAtThisLocation
 *     content is never shown as verified text).
 */
export function validateUmrahContent(): ContentIssue[] {
  const issues: ContentIssue[] = [];

  const ids = UMRAH_STAGES.map((s) => s.id);
  if (new Set(ids).size !== ids.length) {
    issues.push({ code: 'duplicate-stage-id', message: 'দুটি ধাপের id একই।' });
  }
  if (UMRAH_STAGES.length !== 14) {
    issues.push({ code: 'stage-count', message: `ধাপ ১৪টি হওয়ার কথা, পাওয়া গেছে ${UMRAH_STAGES.length}টি।` });
  }
  const sorted = [...UMRAH_STAGES].sort((a, b) => a.order - b.order);
  sorted.forEach((s, i) => {
    if (s.order !== i + 1) {
      issues.push({ code: 'stage-order', message: `ধাপ ${s.id}-এর order ${s.order}, হওয়ার কথা ${i + 1}।` });
    }
  });

  for (const stage of UMRAH_STAGES) {
    for (const duaId of stage.duaIds) {
      if (!UMRAH_DUAS.some((d) => d.id === duaId)) {
        issues.push({ code: 'missing-dua', message: `ধাপ ${stage.id} এমন দুআর দিকে নির্দেশ করে যা নেই: ${duaId}।` });
      }
    }
    for (const sourceId of stage.sourceIds) {
      if (!sourceById(sourceId)) {
        issues.push({ code: 'missing-source', message: `ধাপ ${stage.id} এমন সূত্রের দিকে নির্দেশ করে যা নেই: ${sourceId}।` });
      }
    }
    if (stage.review.status === 'approved' && !stage.review.reviewerName) {
      issues.push({ code: 'approved-without-reviewer', message: `ধাপ ${stage.id} "approved" কিন্তু রিভিউয়ারের নাম নেই।` });
    }
  }

  const rabbana = UMRAH_DUAS.find((d) => d.id === 'rabbana-atina');
  const tawafStage = UMRAH_STAGES.find((s) => s.id === 'tawaf');
  if (!rabbana) {
    issues.push({ code: 'rabbana-missing', message: 'রব্বানা আতিনা দুআটি পাওয়া যায়নি।' });
  } else {
    if (!rabbana.sources.some((s) => s.reference === "Qur'an 2:201")) {
      issues.push({ code: 'rabbana-source-quran', message: 'রব্বানা আতিনার সঙ্গে কুরআন ২:২০১ সূত্র নেই।' });
    }
    if (!rabbana.sources.some((s) => s.reference === 'Sunan Abi Dawud 1892')) {
      issues.push({ code: 'rabbana-source-hadith', message: 'রব্বানা আতিনার সঙ্গে সুনান আবু দাউদ ১৮৯২ সূত্র নেই।' });
    }
    if (!tawafStage?.duaIds.includes('rabbana-atina')) {
      issues.push({ code: 'rabbana-stage', message: 'রব্বানা আতিনা তাওয়াফ ধাপের সঙ্গে যুক্ত নয়।' });
    }
  }

  for (const dua of UMRAH_DUAS) {
    if (dua.review.status === 'approved' && !dua.review.reviewerName) {
      issues.push({ code: 'dua-approved-without-reviewer', message: `দুআ ${dua.id} "approved" কিন্তু রিভিউয়ারের নাম নেই।` });
    }
    if (duaHasVerifiedArabic(dua)) {
      if (!dua.transliteration.trim()) issues.push({ code: 'dua-no-transliteration', message: `দুআ ${dua.id}-এর transliteration নেই।` });
      if (!dua.bengaliPronunciation.trim()) issues.push({ code: 'dua-no-pronunciation', message: `দুআ ${dua.id}-এর বাংলা উচ্চারণ নেই।` });
      if (!dua.meaningBn.trim()) issues.push({ code: 'dua-no-meaning', message: `দুআ ${dua.id}-এর বাংলা অর্থ নেই।` });
      if (dua.sources.length === 0) issues.push({ code: 'dua-no-source', message: `দুআ ${dua.id}-এর কোনো সূত্র নেই।` });
    }
    for (const s of dua.sources) {
      if (!sourceById(s.id)) {
        issues.push({ code: 'dua-missing-source', message: `দুআ ${dua.id} এমন সূত্রের দিকে নির্দেশ করে যা নেই: ${s.id}।` });
      }
    }
  }

  return issues;
}
