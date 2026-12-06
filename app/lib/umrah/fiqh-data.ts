// Umrah Journey — fiqh profile support (Master Prompt §5).
// Only differences that have been researched, referenced and reviewed may be
// populated. Today NOTHING is reviewed, so every school except 'general'
// reports "not reviewed" and the UI must say so — never a fabricated ruling.

import type { FiqhProfile, FiqhSchool } from './types.ts';

export interface FiqhProfileInfo {
  id: FiqhProfile;
  labelBn: string;
  /** Shown when the user picks this profile. */
  noteBn: string;
  /** True only when reviewed school-specific content exists for it. */
  hasReviewedContent: boolean;
}

export const FIQH_PROFILES: FiqhProfileInfo[] = [
  {
    id: 'not_selected',
    labelBn: 'এখনো বাছাই করিনি',
    noteBn: 'সাধারণ শেখার বিবরণ দেখানো হচ্ছে। যেখানে মাজহাবভেদে পার্থক্য আছে, সেখানে তা আলাদা করে বলা হবে।',
    hasReviewedContent: false,
  },
  {
    id: 'general',
    labelBn: 'সাধারণ শেখার বিবরণ',
    noteBn: 'সব মাজহাবের সাধারণভাবে প্রযোজ্য বিষয়গুলো দেখানো হচ্ছে। পার্থক্যের জায়গাগুলো আলাদা করে চিহ্নিত করা আছে।',
    hasReviewedContent: true,
  },
  {
    id: 'hanafi',
    labelBn: 'হানাফি',
    noteBn: 'এই মাজহাবের জন্য যাচাইকৃত বিস্তারিত তথ্য এখনো যোগ হয়নি।',
    hasReviewedContent: false,
  },
  {
    id: 'maliki',
    labelBn: 'মালিকি',
    noteBn: 'এই মাজহাবের জন্য যাচাইকৃত বিস্তারিত তথ্য এখনো যোগ হয়নি।',
    hasReviewedContent: false,
  },
  {
    id: 'shafii',
    labelBn: 'শাফেয়ি',
    noteBn: 'এই মাজহাবের জন্য যাচাইকৃত বিস্তারিত তথ্য এখনো যোগ হয়নি।',
    hasReviewedContent: false,
  },
  {
    id: 'hanbali',
    labelBn: 'হাম্বলি',
    noteBn: 'এই মাজহাবের জন্য যাচাইকৃত বিস্তারিত তথ্য এখনো যোগ হয়নি।',
    hasReviewedContent: false,
  },
];

export function fiqhProfileInfo(id: FiqhProfile): FiqhProfileInfo {
  return FIQH_PROFILES.find((p) => p.id === id) ?? FIQH_PROFILES[0];
}

/** Ruling label in Bengali — shown ONLY where the stage's ruling was set
 *  from a reviewed source. `school_difference` always renders with the
 *  "differences exist" wording, never as one universal ruling. */
export function rulingLabelBn(
  category: 'pillar' | 'obligatory' | 'wajib' | 'sunnah' | 'recommended' | 'permissible' | 'etiquette' | 'school_difference' | 'not_established',
): string {
  switch (category) {
    case 'pillar':
      return 'রুকন (স্তম্ভ)';
    case 'obligatory':
      return 'ফরজ';
    case 'wajib':
      return 'ওয়াজিব';
    case 'sunnah':
      return 'সুন্নাহ';
    case 'recommended':
      return 'মুস্তাহাব (পছন্দনীয়)';
    case 'permissible':
      return 'জায়েজ';
    case 'etiquette':
      return 'আদব / প্রস্তুতি';
    case 'school_difference':
      return 'এ বিষয়ে মাজহাবভেদে পার্থক্য আছে';
    case 'not_established':
      return 'প্রমাণিত নয়';
    default:
      return 'যাচাইয়ের অপেক্ষায়';
  }
}

export type { FiqhSchool };
