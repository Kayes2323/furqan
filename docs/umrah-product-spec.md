# Umrah Journey — Product Spec (Phase 1: UI)

> **Status:** Phase 1 UI implemented in the isolated copy. All religious content is an
> **educational draft — scholar review pending**. This is a learning journey only;
> it is **not** a substitute for real Umrah, claims no reward, has no music and no points.

## 1. What this is

A guided learning journey through the Umrah sequence — preparation → Miqat →
Ihram → Talbiyah → entering the Haram → Tawaf (7 circuits) → two rak'ahs →
Zamzam → Safa → Sa'i (7 one-way legs) → Marwah → Halq/Taqsir → completion —
taught with a 3D scene, a 2D map, dua cards with sources, and practice counters.

## 2. Phase 0 audit summary (baseline)

| Item | Finding |
|---|---|
| Repo HEAD (audited) | `531a7c89`, 2 Dec 2026 |
| Stack | Next.js 16.2.10, React 19.2.4, TypeScript 5, Tailwind 4, Firebase 12 |
| 3D stack at audit | **None** — no Three.js / React Three Fiber installed; no `postinstall` script |
| Baseline lint | **7 errors / 3 warnings, pre-existing** (do not touch; Phase 1 adds zero new ones) |
| Baseline tests | **457 / 457 passing** at audit (per commit message); **498 / 498 passing** on the Phase 1 re-check (baseline + Phase 0/1 additions, incl. the new `?s=umrah` test) |
| Baseline build | Successful |
| Navigation before Phase 0 | `umrah` was **not** in the `Screen` union — added in Phase 0 (types, navigation, BottomNav, MainSidebar, HomeScreen card, `page.tsx` render) |
| Theme tokens | `--bg #F4F1E1`, `--accent #1F7A4C`, `--card #FFFEF8`, `--gold #96702A`, `--text #16241B` |
| Fonts | Hind Siliguri (UI), Amiri (Arabic), Noto Serif Bengali |

## 3. Phase 1 scope (this work)

**Built — UI components** (`app/components/umrah/`):

| File | Role |
|---|---|
| `UmrahJourneyScreen.tsx` | Main screen: landing → stage list → stage panel → experience → completion; loads/saves progress; explicit "বুঝেছি" completion |
| `UmrahLandingPanel.tsx` | Purpose, Guided/Free mode, fiqh profile, resume |
| `UmrahStagePanel.tsx` | One stage in four questions: where am I / what do I do / what do I recite / sources |
| `UmrahProgressHeader.tsx` | Progress bar + counters + both disclaimers, on every screen |
| `UmrahLocationCard.tsx` | Landmark detail (name, summary, sources) |
| `UmrahDuaCard.tsx` | Arabic (Amiri) / transliteration / Bengali pronunciation / meaning / sources; pending-Arabic and pending-audio states |
| `UmrahAudioControls.tsx` | Play/pause, speed, mute — approved human recordings only; **no TTS** |
| `UmrahMapPanel.tsx` | 2D map: Mataf circle + Safa–Marwah corridor, from the same route data as the 3D scenes |
| `UmrahHelpPanel.tsx` | How to use, what this is not, fiqh/quality settings, progress reset (Umrah key only) |
| `UmrahExperienceShell.tsx` | 3D canvas (client-only `next/dynamic`, `ssr: false`) + 2D fallback + practice counters |
| `umrah-3d/WebGLFallback.tsx` | Shown when WebGL is missing or the canvas fails: 2D map + full text, nothing lost |
| `umrah-format.ts` | Bengali-digit formatting for counters |

**Built — foundation (Phase 0, read-only for Phase 1):** `app/lib/umrah/` — types,
journey-data (14 stages), dua-data (4 duas, 13 sources), landmark-data (9 landmarks),
fiqh-data, progress-engine, progress-storage, umrah-route-data, content-validation.

**Built — 3D canvas (parallel agent):** `app/components/umrah/umrah-3d/UmrahCanvasClient`
against the `UmrahCanvasProps` contract (see `UmrahExperienceShell.tsx`). The shell
calls it with exactly that interface and never assumes it exists: a missing/failed
canvas falls back to the 2D map.

**Tests:** `/?s=umrah` navigation test (`app/lib/navigation.test.ts`); Umrah flow in
`scripts/journey-e2e.mjs` (home card → umrah → one stage completed → reload persists).

**Docs:** this spec, `umrah-shariah-content-register.md`, `umrah-asset-licences.md`,
`umrah-qa-checklist.md`.

## 4. Decisions

1. **Stage completion is explicit.** A stage completes only when the user taps
   "বুঝেছি — পরের ধাপে যান". Walking through a scene never completes anything.
2. **Counters are learning aids.** Tawaf 7 circuits, Sa'i 7 one-way legs (Safa →
   Marwah is leg 1; leg 7 ends at Marwah). Partial circuits never count; a Sa'i
   leg from the wrong end is rejected with a Bengali explanation.
3. **No fixed dua per circuit/leg.** The schema has no such mapping, and the UI
   never invents one. Only "রব্বানা আতিনা" is tied to a place (between the two
   corners), per Qur'an 2:201 / Sunan Abi Dawud 1892.
4. **Arabic only when verified.** Empty `arabic` renders "আরবি পাঠ যাচাইয়ের
   অপেক্ষায়" — never reconstructed Arabic.
5. **Audio only when a human recording exists.** Otherwise "Audio coming after
   verification". TTS is never presented as recitation.
6. **3D is optional.** WebGL missing / load failure / render error → 2D map +
   full text. Reduced-motion preference is respected.
7. **Progress is device-local** (`furqan_umrah_progress_v1`); reset removes only
   the Umrah key. Progress measures *lessons*, never worship or reward.
8. **Language:** all UI in Bengali; mobile-first (360 px), desktop shell max 880 px.
9. **No push / no deploy from the isolated copy** (no `.git` here; the real repo
   is never touched by this work).

## 5. Blockers (must clear before any public release)

| # | Blocker | Owner / next step |
|---|---|---|
| B1 | **Scholar review pending on everything** — all 14 stages, 4 duas, 13 sources are `pending_review`, no reviewer named | Qualified reviewer to sign off; see the content register |
| B2 | **Arabic text pending for 2 duas** — `safa-verse`, `safa-dhikr` (`arabic: ''`) | Copy verbatim from a verified source + Arabic-reader check |
| B3 | **No dua audio recordings exist** — every `audioUrl` is absent | Record / licence human recitation; never TTS |
| B4 | **No licensed Kaaba/3D assets** — all models are procedural | Licence a Kaaba GLB or keep procedural; see asset licences doc |
| B5 | **Fiqh profiles unreviewed** — Hanafi/Maliki/Shafi'i/Hanbali have no reviewed school-specific content | Reviewer to populate or the UI keeps saying so |
| B6 | ~~`UmrahCanvasClient` not yet landed~~ — **landed during this task** (`app/components/umrah/umrah-3d/UmrahCanvasClient.tsx`); `tsc` 0 errors, `npm run build` green | Resolved 2026-12-06 |
| B7 | **Mobile (360/390/430 px) not yet verified live** — layout is mobile-first by construction only | Verify on a real phone / DevTools before shipping mobile changes |

## 6. Verification done in Phase 1

- `npx eslint app/components/umrah/` — **clean, 0 new errors/warnings** (baseline 7 pre-existing errors elsewhere untouched).
- `node --test` (full suite) — **498/498 pass**, including the new
  `?s=umrah` navigation test (8/8 in `navigation.test.ts`) and the 34 Umrah +
  navigation tests run in isolation.
- `npx tsc --noEmit` — **0 errors** after `UmrahCanvasClient` landed (the canvas
  agent finished it during this task; the earlier single missing-module error is gone).
- `npm run build` — **green** (all routes generated; only pre-existing Gemini API
  key warnings, unrelated to Umrah).
- E2E Umrah flow (home card → landing → one stage completed → reload persists)
  **verified live in a real browser** against the dev server (4/4 checks, no page
  errors), and the experience view verified on the production build (3D canvas
  renders, 3D/2D toggle + practice counter present, no page errors). Note: the
  repo's own `npm run test:e2e` needs `npx playwright install chromium` to succeed —
  the 1243 download failed twice in this VM, so verification used the already-cached
  `chromium_headless_shell-1255` binary via a temporary probe script in `/tmp`
  (not committed); re-run the repo script where the download works.

## 7. Non-goals

- No fatwa / ruling engine; no scholar persona; no "Umrah performed" or reward claims.
- No music, no gamification, no points, no leaderboards.
- No server sync, no accounts, no analytics on religious practice.
- No changes to existing features (Quran Journey, Reader, Sirah, Zikr, etc.).
