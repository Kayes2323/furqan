// Umrah Journey — landmarks shown in the 3D scenes and on the 2D map.
// Positions are in scene metres (Mataf: origin = Kaaba centre, x = east,
// z = south; Masaa: origin = corridor centre, x across, z along, Safa and
// Marwah at the corridor ends — see SAI_CORRIDOR). Positions are
// indicative for learning, not survey data — the UI says so where it
// matters.
import type { UmrahLandmark } from './types.ts';
import { DRAFT_REVIEW } from './types.ts';
import { SAI_CORRIDOR } from './umrah-route-data.ts';

export const UMRAH_LANDMARKS: UmrahLandmark[] = [
  {
    id: 'kaaba',
    nameBn: 'কাবা শরিফ',
    nameAr: 'الكعبة',
    nameEn: 'The Kaaba',
    summaryBn:
      'মুসলমানদের কিবলা। কালো কিসওয়া (গিলাফ), সোনালি দরজা ও সোনালি ব্যান্ডসহ কাবার আকৃতি এই প্রোটোটাইপে কোড দিয়ে বানানো হয়েছে — লাইসেন্স করা মডেল পেলে বদলে দেওয়া হবে।',
    scene: 'mataf',
    position: { x: 0, y: 0, z: 0 },
    sourceIds: ['nusuk-journey'],
    review: { ...DRAFT_REVIEW },
  },
  {
    id: 'black-stone',
    nameBn: 'হাজরে আসওয়াদ (কালো পাথর)',
    nameAr: 'الحجر الأسود',
    nameEn: 'The Black Stone',
    summaryBn:
      'কাবার পূর্ব কোণের পাথর — তাওয়াফের শুরু ও শেষের সারি এখানেই। ভিড়ে পৌঁছাতে না পারলে দূর থেকে ইশারা করে "আল্লাহু আকবার" বলা হয়; ছোঁয়া বা চুমু দেওয়া বাধ্যতামূলক নয়, আর ধাক্কাধাক্কি করে পৌঁছানো যাবে না।',
    scene: 'mataf',
    position: { x: 7, y: 1.5, z: 5.5 },
    sourceIds: ['bukhari-1613', 'muslim-1218a'],
    review: { ...DRAFT_REVIEW },
  },
  {
    id: 'rukn-yamani',
    nameBn: 'রুকনুল ইয়ামানি',
    nameAr: 'الركن اليماني',
    nameEn: 'The Yemeni Corner',
    summaryBn:
      'কাবার দক্ষিণ-পশ্চিম কোণ। এখান থেকে হাজরে আসওয়াদের দিকে যাওয়ার পথে "রব্বানা আতিনা" দুআটি পড়া হয়। চুমু দিতে বলা হয়নি; স্পর্শ/ইশারা নিয়ে মাজহাবভেদে পার্থক্য আছে।',
    scene: 'mataf',
    position: { x: -5.5, y: 1.5, z: 5.5 },
    sourceIds: ['quran-2-201', 'abudawud-1892'],
    review: { ...DRAFT_REVIEW },
  },
  {
    id: 'hijr-ismail',
    nameBn: 'হিজর ইসমাইল',
    nameAr: 'حجر إسماعيل',
    nameEn: 'Hijr Ismail',
    summaryBn:
      'কাবার উত্তর-পশ্চিম পাশের অর্ধবৃত্তাকার দেয়ালঘেরা অংশ। তাওয়াফের পথ এর বাইরে দিয়ে যায় — ভেতর দিয়ে সংক্ষিপ্ত পথ নেওয়া যাবে না।',
    scene: 'mataf',
    position: { x: -5.5, y: 0.5, z: -7.5 },
    sourceIds: ['muslim-1218a'],
    review: { ...DRAFT_REVIEW },
  },
  {
    id: 'maqam-ibrahim',
    nameBn: 'মাকামে ইবরাহিম',
    nameAr: 'مقام إبراهيم',
    nameEn: 'Maqam Ibrahim',
    summaryBn:
      'ইবরাহিম (আ.)-এর দাঁড়ানোর স্থানের চিহ্ন — তাওয়াফের পর দুই রাকাতের জন্য সম্ভব হলে এর পেছনে নামাজ পড়া হয়। ভিড় থাকলে হারামের ভেতরে যেকোনো উপযুক্ত জায়গায় পড়া যায়।',
    scene: 'mataf',
    position: { x: 8.5, y: 0.8, z: 2.5 },
    sourceIds: ['muslim-1218a'],
    review: { ...DRAFT_REVIEW },
  },
  {
    id: 'zamzam',
    nameBn: 'জমজমের পানি',
    nameAr: 'زمزم',
    nameEn: 'Zamzam',
    summaryBn:
      'জমজমের পানির জায়গা। তাওয়াফের পর পান করা মুস্তাহাব — তবে উমরাহ সম্পন্ন হওয়ার শর্ত নয়।',
    scene: 'mataf',
    position: { x: 20, y: 1, z: -12 },
    sourceIds: ['nusuk-journey'],
    review: { ...DRAFT_REVIEW },
  },
  {
    id: 'safa',
    nameBn: 'সাফা',
    nameAr: 'الصفا',
    nameEn: 'Safa',
    summaryBn: 'সাঈর শুরু — সাফা পাহাড়ের স্থান। এখান থেকে প্রথম ধাপ মারওয়ার দিকে যায়।',
    scene: 'masaa',
    position: { x: 0, y: 1, z: SAI_CORRIDOR.safa.z },
    sourceIds: ['quran-2-158', 'muslim-1218a'],
    review: { ...DRAFT_REVIEW },
  },
  {
    id: 'marwah',
    nameBn: 'মারওয়া',
    nameAr: 'المروة',
    nameEn: 'Marwah',
    summaryBn: 'সাঈর শেষ — সপ্তম ধাপ এখানে শেষ হয়।',
    scene: 'masaa',
    position: { x: 0, y: 1, z: SAI_CORRIDOR.marwah.z },
    sourceIds: ['quran-2-158', 'muslim-1218a'],
    review: { ...DRAFT_REVIEW },
  },
  {
    id: 'green-markers',
    nameBn: 'সবুজ চিহ্ন (সাঈ)',
    nameEn: 'Green markers (Sa’i)',
    summaryBn:
      'মাসআর মাঝখানের সবুজ চিহ্নের অংশে পুরুষেরা সুন্নাহ অনুযায়ী দ্রুত হাঁটতে পারেন; নারীদের জন্য এ নিয়ম নেই। কাউকে ধাক্কা দিয়ে দৌড়ানো যাবে না।',
    scene: 'masaa',
    position: { x: 0, y: 0.5, z: 0 },
    sourceIds: ['nusuk-journey', 'muslim-1218a'],
    review: { ...DRAFT_REVIEW },
  },
];

export function landmarkById(id: string): UmrahLandmark | undefined {
  return UMRAH_LANDMARKS.find((l) => l.id === id);
}

export function landmarksForScene(scene: string): UmrahLandmark[] {
  return UMRAH_LANDMARKS.filter((l) => l.scene === scene);
}
