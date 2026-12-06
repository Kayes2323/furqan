# Umrah Journey — Shariah Content Register

> **Review status of every item below: `pending_review`.** No reviewer name, no
> review date, no approval. Nothing in this register may be shown to users as
> approved or verified. A material change to any religious wording resets that
> item to `needs_recheck`. Content version: `0.1.0-draft`.
>
> Sources: only the references in Master Prompt §16. No new source may be added
> without verifying its URL and wording first.

## 1. The 14 stages

| # | Stage id | Title (Bn) | Ruling shown | Duas | Sources | Still to verify |
|---|---|---|---|---|---|---|
| 1 | `preparation` | মিকাতের আগের প্রস্তুতি | আদব / প্রস্তুতি | — | hajj-umrah-guide-pdf, nusuk-journey | Packing/preparation wording; travel rules are administrative and change |
| 2 | `miqat` | মিকাত | ফরজ | — | hajj-ihram-guide, nusuk-journey | Which Miqat applies per route; flight-crossing guidance |
| 3 | `ihram` | ইহরামে প্রবেশ | রুকন (স্তম্ভ) | — | hajj-ihram-guide, muslim-1189 | Women's special circumstances — explicitly **no ruling given** in the draft; needs a scholar's answer |
| 4 | `talbiyah` | তালবিয়া | সুন্নাহ | talbiyah | hajj-ihram-guide, nusuk-journey | When Talbiyah stops (differs by school — draft takes no single position) |
| 5 | `enter-haram` | মসজিদুল হারামে প্রবেশ ও কাবা দর্শন | আদব / প্রস্তুতি | — | nusuk-journey, hajj-umrah-guide | **No specific dua given** for first sight of the Kaaba — whether one is established is unverified |
| 6 | `tawaf-intro` | তাওয়াফের পরিচয় | রুকন (স্তম্ভ) | — | nusuk-journey, muslim-1218a, bukhari-1613 | Ramal / Idtiba conditions (men only, first 3 circuits, only if safe) |
| 7 | `tawaf` | তাওয়াফের অনুশীলন — ৭ চক্কর | রুকন (স্তম্ভ) | rabbana-atina | quran-2-201, abudawud-1892, bukhari-1613, islamqa-109174 | Rukn al-Yamani touch/gesture — **school difference, unresolved** |
| 8 | `after-tawaf` | তাওয়াফের পর দুই রাকাত | সুন্নাহ | — | muslim-1218a, nusuk-journey | **No surah named** for the two rak'ahs — deliberately left unspecified |
| 9 | `zamzam` | জমজমের পানি | মুস্তাহাব | — | nusuk-journey | Dua/etiquette for drinking Zamzam — **not specified**, to be added only from a verified source |
| 10 | `safa` | সাফা — সাঈর শুরু | মাজহাবভেদে পার্থক্য আছে | safa-verse, safa-dhikr | quran-2-158, muslim-1218a | **Arabic text missing** for both duas (see §2) |
| 11 | `sai` | সাঈর অনুশীলন — ৭টি একমুখী ধাপ | মাজহাবভেদে পার্থক্য আছে | — | nusuk-journey, muslim-1218a | Green-marker brisk walk: men only, ability-dependent |
| 12 | `marwah` | মারওয়া — সাঈর শেষ | মাজহাবভেদে পার্থক্য আছে | safa-dhikr | muslim-1218a, nusuk-journey | **Arabic text missing** (see §2) |
| 13 | `halq-taqsir` | হালক / তাকসির — চুল কাটা | ফরজ | — | nusuk-journey, hajj-umrah-guide | Women's trimming instructions — needs verified wording; school detail pending |
| 14 | `completion` | শিক্ষণ-যাত্রা সম্পন্ন | আদব / প্রস্তুতি | — | nusuk-journey | Wording must keep "learning journey complete" ≠ real Umrah — verified in UI copy |

## 2. Duas (4)

| Dua id | Title | Arabic | Audio | `isSpecificAtThisLocation` | Still to verify |
|---|---|---|---|---|---|
| `talbiyah` | তালবিয়া | ✅ verbatim from Master Prompt | ❌ none | true | Arabic-reader check; when it stops (school-dependent) |
| `rabbana-atina` | রব্বানা আতিনা (দুই রুকনের মাঝে) | ✅ verbatim | ❌ none | true | Grading of Sunan Abi Dawud 1892 — flagged "গ্রেডিং যাচাইয়ের অপেক্ষায়" |
| `safa-verse` | সাফা ও মারওয়া — কুরআন ২:১৫৮ | ❌ **empty — pending** | ❌ none | true | Exact Arabic must be copied from a verified source + Arabic-reader check. UI shows "আরবি পাঠ যাচাইয়ের অপেক্ষায়" |
| `safa-dhikr` | সাফা ও মারওয়ায় যিকর ও দুআ | ❌ **empty — pending** | ❌ none | true | Exact Arabic wording, repetition count and order from Sahih Muslim 1218a — must be verified by a scholar/Arabic teacher. **Do not memorise from this draft** |

**Rule enforced by `content-validation.ts`:** no dua is mapped to a specific
Tawaf circuit or Sa'i leg (the schema has no such mapping); Rabbana atina must
stay attached to the Tawaf stage with Qur'an 2:201 + Sunan Abi Dawud 1892.

## 3. Sources (13)

| Source id | Reference | Kind | Used by |
|---|---|---|---|
| `quran-2-158` | Qur'an 2:158 | quran | safa stage, safa-verse |
| `quran-2-201` | Qur'an 2:201 | quran | tawaf stage, rabbana-atina |
| `muslim-1218a` | Sahih Muslim 1218a | hadith | tawaf-intro, after-tawaf, safa, sai, marwah, safa-verse, safa-dhikr |
| `bukhari-1613` | Sahih al-Bukhari 1613 | hadith | tawaf-intro, tawaf |
| `muslim-1189` | Sahih Muslim 1189 | hadith | ihram |
| `abudawud-1892` | Sunan Abi Dawud 1892 | hadith | tawaf, rabbana-atina (grading pending) |
| `nusuk-journey` | Nusuk (Saudi official) | official_guide | most stages |
| `hajj-umrah-guide` | haj.gov.sa Umrah and Visit Guide | official_guide | preparation, enter-haram, halq-taqsir |
| `hajj-ihram-guide` | haj.gov.sa Ihram Guide (PDF) | official_guide | miqat, ihram, talbiyah |
| `hajj-umrah-guide-pdf` | haj.gov.sa Comprehensive Umrah Guide (PDF) | official_guide | preparation |
| `islamqa-109174` | IslamQA 109174 | scholarly_reference | tawaf ("no fixed dua per circuit") |
| `islamqa-109246` | IslamQA 109246 | scholarly_reference | Defined, **not yet attached to any stage/dua** |
| `islamqa-154979` | IslamQA 154979 | scholarly_reference | Defined, **not yet attached to any stage/dua** |

Administrative guidance (Nusuk / haj.gov.sa) is changeable — re-verify travel
and permit rules from the official source before any real journey.

## 4. Landmarks (9)

kaaba, black-stone (হাজরে আসওয়াদ), rukn-yamani, hijr-ismail, maqam-ibrahim,
zamzam, safa, marwah, green-markers — all `pending_review`. Scene positions are
indicative for learning, not survey data (stated in the UI).

## 5. Fiqh profiles

`general` (reviewed general wording only) and `not_selected` are the only profiles
with content. **Hanafi, Maliki, Shafi'i, Hanbali have no reviewed school-specific
content** — the UI must keep saying so and never present a fabricated ruling.
Stages marked `school_difference` (safa, sai, marwah) render only the
"মাজহাবভেদে পার্থক্য আছে" wording.

## 6. What verification remains (checklist for the reviewer)

- [ ] Read every stage's `whatToDoBn` / `whyItMattersBn` against the cited sources.
- [ ] Supply + Arabic-reader-check the Arabic for `safa-verse` and `safa-dhikr`.
- [ ] Confirm the Talbiyah stopping point per school (or confirm "differs" wording).
- [ ] Rule on Rukn al-Yamani touch/gesture differences; rule on women's trimming wording.
- [ ] Grade Sunan Abi Dawud 1892 (currently flagged pending).
- [ ] Decide on the two-rak'ah surahs (currently deliberately unnamed) and the Zamzam dua.
- [ ] Review the fiqh profiles; populate or explicitly defer each school.
- [ ] Approve human dua recordings before any `audioUrl` is set (never TTS).
- [ ] Sign and date the review; only then may any item move from `pending_review`.
