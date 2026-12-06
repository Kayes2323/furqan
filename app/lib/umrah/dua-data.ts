// Umrah Journey — sources and duas.
//
// SOURCES: only the references listed in Master Prompt §16. No new source
// may be added without verifying its URL and wording first.
// DUAS: Arabic text is copied VERBATIM from the Master Prompt only. Where the
// prompt does not supply the exact Arabic, `arabic` is '' and the UI must
// show "আরবি পাঠ যাচাইয়ের অপেক্ষায়" — never a reconstructed wording.
// Audio: no human recording exists yet, so `audioUrl` is absent everywhere
// and the UI must show "Audio coming after verification". TTS is NEVER used
// as recitation.

import type { DuaContent, ReligiousSource } from './types.ts';
import { DRAFT_REVIEW } from './types.ts';

export const UMRAH_SOURCES: ReligiousSource[] = [
  {
    id: 'quran-2-158',
    kind: 'quran',
    title: 'সূরা আল-বাকারা — সাফা ও মারওয়া',
    reference: "Qur'an 2:158",
    url: 'https://quran.com/2/158',
  },
  {
    id: 'quran-2-201',
    kind: 'quran',
    title: 'সূরা আল-বাকারা — রব্বানা আতিনা',
    reference: "Qur'an 2:201",
    url: 'https://quran.com/2/201',
  },
  {
    id: 'muslim-1218a',
    kind: 'hadith',
    title: 'জাবির (রা.)-এর বর্ণনায় নবীজির (ﷺ) হজের বিস্তারিত বিবরণ — তাওয়াফ, সাফা ও মারওয়া',
    reference: 'Sahih Muslim 1218a',
    url: 'https://sunnah.com/muslim:1218a',
  },
  {
    id: 'bukhari-1613',
    kind: 'hadith',
    title: 'হাজরে আসওয়াদের দিকে ইশারা ও তাকবির',
    reference: 'Sahih al-Bukhari 1613',
    url: 'https://sunnah.com/bukhari:1613',
  },
  {
    id: 'muslim-1189',
    kind: 'hadith',
    title: 'ইহরামে প্রবেশের আগে সুগন্ধি ব্যবহার',
    reference: 'Sahih Muslim 1189',
    url: 'https://sunnah.com/muslim:1189',
  },
  {
    id: 'abudawud-1892',
    kind: 'hadith',
    title: 'দুই রুকনের মাঝে রব্বানা আতিনা',
    reference: 'Sunan Abi Dawud 1892',
    url: 'https://sunnah.com/abudawud:1892',
    grading: 'গ্রেডিং যাচাইয়ের অপেক্ষায় — রিভিউয়ার দেখবেন',
  },
  {
    id: 'nusuk-journey',
    kind: 'official_guide',
    title: 'Nusuk — Official Umrah Journey',
    reference: 'Nusuk (Saudi official)',
    url: 'https://umrah.nusuk.sa/Journey',
    notes: 'ক্রম: ইহরাম, তাওয়াফ, সাঈ, চুল কাটা/ছাঁটা। প্রশাসনিক তথ্য পরিবর্তনশীল — ভ্রমণের আগে পুনরায় যাচাই করুন।',
  },
  {
    id: 'hajj-umrah-guide',
    kind: 'official_guide',
    title: 'Saudi Ministry of Hajj and Umrah — Umrah and Visit Guide',
    reference: 'haj.gov.sa',
    url: 'https://haj.gov.sa/en/Awareness-Center/Awareness-Guides/Umrah-and-Visit-Guide',
    notes: 'প্রশাসনিক ও ব্যবহারিক নির্দেশনা পরিবর্তন হতে পারে।',
  },
  {
    id: 'hajj-ihram-guide',
    kind: 'official_guide',
    title: 'Saudi Ministry of Hajj and Umrah — Ihram Guide (PDF)',
    reference: 'haj.gov.sa',
    url: 'https://haj.gov.sa/-/media/Project/HAJJ/Awareness-Guides/Ihram-Guide/English/en-ihram-guide.pdf',
  },
  {
    id: 'hajj-umrah-guide-pdf',
    kind: 'official_guide',
    title: 'Saudi Ministry of Hajj and Umrah — Comprehensive Umrah Guide (PDF)',
    reference: 'haj.gov.sa',
    url: 'https://haj.gov.sa/-/media/Project/HAJJ/PDF-and-FILES/umrah-hero-guide/EN-Umrah-Guide.pdf',
  },
  {
    id: 'islamqa-109174',
    kind: 'scholarly_reference',
    title: 'তাওয়াফের প্রতিটি চক্করের জন্য নির্দিষ্ট দুআ নেই',
    reference: 'IslamQA 109174',
    url: 'https://islamqa.info/en/answers/109174',
    notes: 'তাওয়াফে নির্দিষ্ট দুআ বেঁধে দেওয়া হয়নি — ব্যক্তিগত দুআ, যিকর বা কুরআন তিলাওয়াত করা যায়।',
  },
  {
    id: 'islamqa-109246',
    kind: 'scholarly_reference',
    title: 'তাওয়াফ সংক্রান্ত নির্দেশনা',
    reference: 'IslamQA 109246',
    url: 'https://islamqa.info/en/answers/109246',
  },
  {
    id: 'islamqa-154979',
    kind: 'scholarly_reference',
    title: 'উমরাহর পূর্ণাঙ্গ নির্দেশনা ও সঠিক ক্রম',
    reference: 'IslamQA 154979',
    url: 'https://islamqa.info/en/answers/154979',
  },
];

export function sourceById(id: string): ReligiousSource | undefined {
  return UMRAH_SOURCES.find((s) => s.id === id);
}

export const UMRAH_DUAS: DuaContent[] = [
  {
    id: 'talbiyah',
    titleBn: 'তালবিয়া',
    arabic:
      'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
    transliteration:
      'Labbayka Allāhumma labbayk, labbayka lā sharīka laka labbayk. Inna al-ḥamda wan-niʿmata laka wal-mulk, lā sharīka lak.',
    bengaliPronunciation:
      'লাব্বাইকাল্লাহুম্মা লাব্বাইক, লাব্বাইকা লা শারীকা লাকা লাব্বাইক। ইন্নাল হামদা ওয়ান্-নি‘মাতা লাকা ওয়াল-মুলক, লা শারীকা লাক।',
    meaningBn:
      'হে আল্লাহ! আমি উপস্থিত, আমি উপস্থিত। তোমার কোনো শরিক নেই, আমি উপস্থিত। নিশ্চয়ই সমস্ত প্রশংসা, নিয়ামত ও রাজত্ব তোমারই; তোমার কোনো শরিক নেই।',
    whenWhereBn:
      'ইহরামে প্রবেশের পর থেকে তাওয়াফ শুরুর আগ পর্যন্ত পাঠ করা হয়। পুরুষেরা সাধারণত জোরে এবং নারীরা আস্তে পড়েন — সঠিক উপস্থাপনা নির্ধারিত ফিকহ প্রোফাইল অনুযায়ী রিভিউ সাপেক্ষ।',
    sources: [sourceById('hajj-ihram-guide')!, sourceById('nusuk-journey')!],
    applicability: ['general'],
    review: { ...DRAFT_REVIEW },
    isSpecificAtThisLocation: true,
    cautionBn:
      'বাংলা উচ্চারণ শেখার সহায়ক মাত্র — আরবি মাখরাজ ও তাজউইদ এতে পুরোপুরি ধরা যায় না। অনুমোদিত রেকর্ডিং ও শিক্ষকের কাছে শুনে শিখুন। আরবি পাঠ আরবি-যোগ্য রিভিউয়ারের যাচাইয়ের অপেক্ষায় আছে।',
  },
  {
    id: 'rabbana-atina',
    titleBn: 'রব্বানা আতিনা (দুই রুকনের মাঝে)',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration:
      'Rabbana ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ʿadhāban-nār.',
    bengaliPronunciation:
      'রব্বানা আতিনা ফিদ্দুনিয়া হাসানাতাওঁ ওয়াফিল আখিরাতি হাসানাতাওঁ ওয়াক্বিনা আযাবান্-নার।',
    meaningBn:
      'হে আমাদের রব! আমাদের দুনিয়াতে কল্যাণ দিন, আখিরাতেও কল্যাণ দিন এবং আমাদের আগুনের শাস্তি থেকে রক্ষা করুন।',
    whenWhereBn:
      'তাওয়াফের সময় রুকনুল ইয়ামানি থেকে হাজরে আসওয়াদের দিকে যাওয়ার মাঝপথে পাঠ করা হয়।',
    sources: [sourceById('quran-2-201')!, sourceById('abudawud-1892')!],
    applicability: ['general'],
    review: { ...DRAFT_REVIEW },
    isSpecificAtThisLocation: true,
    cautionBn:
      'এটিই তাওয়াফে নির্দিষ্টভাবে উল্লেখিত দুআ। তাওয়াফের বাকি অংশে কোনো চক্কর-ভিত্তিক নির্দিষ্ট দুআ নেই — ব্যক্তিগত দুআ, যিকর বা কুরআন তিলাওয়াত করা যায়।',
  },
  {
    id: 'safa-verse',
    titleBn: 'সাফা ও মারওয়া — কুরআন ২:১৫৮',
    // Arabic text intentionally left empty: exact wording must be copied from
    // a verified source and checked by an Arabic reader before release.
    arabic: '',
    transliteration: '',
    bengaliPronunciation: '',
    meaningBn:
      'এই আয়াতে বলা হয়েছে, সাফা ও মারওয়া আল্লাহর নিদর্শনগুলোর অন্তর্ভুক্ত। সাঈর সূচনায় এই আয়াত স্মরণ করা সুন্নাহ অনুযায়ী হয়ে থাকে।',
    whenWhereBn: 'সাফায় পৌঁছে সাঈ শুরুর সময়।',
    sources: [sourceById('quran-2-158')!, sourceById('muslim-1218a')!],
    applicability: ['general'],
    review: { ...DRAFT_REVIEW },
    isSpecificAtThisLocation: true,
    cautionBn:
      'এই দুআর আরবি পাঠ এখনো যাচাই হয়নি — যাচাই না হওয়া পর্যন্ত এখান থেকে আরবি শেখা যাবে না। অনুমোদিত মুসহাফ বা শিক্ষকের কাছ থেকে শিখুন।',
  },
  {
    id: 'safa-dhikr',
    titleBn: 'সাফা ও মারওয়ায় যিকর ও দুআ',
    // Exact Arabic wording, repetitions and order must be verified by a
    // scholar / Arabic teacher from Sahih Muslim 1218a before release.
    arabic: '',
    transliteration: '',
    bengaliPronunciation: '',
    meaningBn:
      'সাফা ও মারওয়ায় কিবলার দিকে মুখ করে আল্লাহর প্রশংসা, তাওহিদ ও তাকবিরের শব্দ এবং দুআ করা হয় — জাবির (রা.)-এর বর্ণনা অনুযায়ী।',
    whenWhereBn:
      'সাফায় ও মারওয়ায় পৌঁছে, প্রতিবার কিবলার দিকে মুখ করে। বর্ণনা অনুযায়ী কথাগুলো পুনরাবৃত্তি করা হয়।',
    sources: [sourceById('muslim-1218a')!],
    applicability: ['general'],
    review: { ...DRAFT_REVIEW },
    isSpecificAtThisLocation: true,
    cautionBn:
      'সঠিক আরবি পাঠ, পুনরাবৃত্তির সংখ্যা ও ক্রম এখনো যাচাই হয়নি। এই খসড়া থেকে মুখস্থ করবেন না — যাচাইকৃত উৎস বা শিক্ষকের কাছ থেকে শিখুন।',
  },
];

export function duaById(id: string): DuaContent | undefined {
  return UMRAH_DUAS.find((d) => d.id === id);
}
