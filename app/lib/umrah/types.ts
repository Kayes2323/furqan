// Umrah Journey — source-traceable religious content schema.
//
// Governance (Master Prompt §5): no ruling, dua, hadith wording or virtue may
// appear here unless it is copied from a verified source and carries a review
// status. Until a qualified scholar/reviewer signs off, EVERYTHING in this
// feature is status 'pending_review' and the UI must display
// "Educational draft — scholar review pending". Nothing here may be shown as
// approved/verified. A material update to religious copy must reset review
// status to 'needs_recheck'.

export type RulingCategory =
  | 'pillar'
  | 'obligatory'
  | 'wajib'
  | 'sunnah'
  | 'recommended'
  | 'permissible'
  | 'etiquette'
  | 'school_difference'
  | 'not_established';

export type FiqhSchool = 'general' | 'hanafi' | 'maliki' | 'shafii' | 'hanbali';

export type FiqhProfile = FiqhSchool | 'not_selected';

export interface ReligiousSource {
  id: string;
  kind: 'quran' | 'hadith' | 'official_guide' | 'scholarly_reference';
  title: string;
  /** e.g. "Qur'an 2:201", "Sahih Muslim 1218a" */
  reference: string;
  url: string;
  grading?: string;
  notes?: string;
}

export interface ReviewedContent {
  reviewerName?: string;
  reviewerQualification?: string;
  reviewedAt?: string;
  contentVersion: string;
  status: 'draft' | 'pending_review' | 'approved' | 'needs_recheck';
}

/** A dua / dhikr shown in the journey. Arabic is present ONLY when it was
 *  copied verbatim from the Master Prompt's verified text or another verified
 *  source. An empty `arabic` means "text pending Arabic-reader verification"
 *  and the UI must show that state instead of any Arabic text. */
export interface DuaContent {
  id: string;
  titleBn: string;
  /** Verbatim Arabic, or '' when pending verification. Never generated. */
  arabic: string;
  transliteration: string;
  bengaliPronunciation: string;
  meaningBn: string;
  whenWhereBn: string;
  /** Human recording only. Never TTS presented as recitation. Undefined when
   *  no approved recording exists — UI shows "Audio coming after verification". */
  audioUrl?: string;
  audioSpeaker?: string;
  audioLicence?: string;
  sources: ReligiousSource[];
  applicability: FiqhSchool[];
  review: ReviewedContent;
  /** True only when this wording is authentically established for this exact
   *  place/time. False for general dhikr/dua the pilgrim may choose freely. */
  isSpecificAtThisLocation: boolean;
  cautionBn?: string;
}

export type UmrahStageId =
  | 'preparation'
  | 'miqat'
  | 'ihram'
  | 'talbiyah'
  | 'enter-haram'
  | 'tawaf-intro'
  | 'tawaf'
  | 'after-tawaf'
  | 'zamzam'
  | 'safa'
  | 'sai'
  | 'marwah'
  | 'halq-taqsir'
  | 'completion';

export type UmrahSceneId = 'miqat' | 'haram' | 'mataf' | 'masaa' | 'halq';

export interface UmrahStage {
  id: UmrahStageId;
  order: number;
  titleBn: string;
  summaryBn: string;
  locationId?: string;
  /** 3D scene this stage is taught in. */
  scene: UmrahSceneId;
  whatToDoBn: string[];
  whyItMattersBn: string;
  rulingBySchool: Partial<Record<FiqhSchool, RulingCategory>>;
  duaIds: string[];
  sourceIds: string[];
  review: ReviewedContent;
  /** When true, this stage is a hands-on practice (Tawaf / Sa'i counters). */
  isPractice?: boolean;
}

export interface UmrahLandmark {
  id: string;
  nameBn: string;
  nameAr?: string;
  nameEn: string;
  summaryBn: string;
  scene: UmrahSceneId;
  /** Position in scene metres, origin = Kaaba centre (mataf) / corridor centre. */
  position: { x: number; y: number; z: number };
  sourceIds: string[];
  review: ReviewedContent;
}

/** Learning progress ONLY — never a religious validity record. */
export interface UmrahLearningProgress {
  schemaVersion: 1;
  lastStageId: UmrahStageId | null;
  completedLessons: UmrahStageId[];
  /** Tawaf practice circuits completed in this learning session (0–7). */
  tawafPracticeCircuits: number;
  /** Sa'i practice one-way legs completed (0–7). */
  saiPracticeLegs: number;
  /** 'safa' = last leg ended at Safa, 'marwah' = ended at Marwah. Sa'i starts at Safa. */
  saiLastEnd: 'safa' | 'marwah' | null;
  listenedDuaIds: string[];
  pronunciationPracticeCount: Record<string, number>;
  selectedLanguage: 'bn' | 'en';
  selectedFiqhProfile: FiqhProfile;
  /** 'guided' (default) or 'free' exploration. */
  mode: 'guided' | 'free';
  updatedAt: string;
}

export const UMRAH_PROGRESS_STORAGE_KEY = 'furqan_umrah_progress_v1';
export const UMRAH_CONTENT_VERSION = '0.1.0-draft';

/** The single review record used by all draft content until a real reviewer
 *  signs off. Never fabricate a reviewer name or date. */
export const DRAFT_REVIEW: ReviewedContent = {
  contentVersion: UMRAH_CONTENT_VERSION,
  status: 'pending_review',
};
