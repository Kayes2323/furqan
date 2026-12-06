# Umrah Journey — QA Checklist

> Run this before any release of the feature. Items marked ✅ are verified in
> Phase 1; ⏳ are pending on the canvas agent / reviewer / live device check.

## 1. Content correctness (never ship with a ❌ here)

- [x] All 14 stages present, ordered 1–14, unique ids (`validateUmrahContent`).
- [x] Every stage references only duas/sources that exist.
- [x] No dua is mapped to a specific Tawaf circuit or Sa'i leg.
- [x] Rabbana atina attached to the Tawaf stage with Qur'an 2:201 + Sunan Abi Dawud 1892.
- [x] No content carries `approved` without a reviewer name + date.
- [x] Duas without Arabic show "আরবি পাঠ যাচাইয়ের অপেক্ষায়" — never invented Arabic.
- [x] Duas without audio show "Audio coming after verification" — no TTS anywhere.
- [x] Every screen shows: "এটি শেখার অনুশীলন; বাস্তব উমরাহর বিকল্প নয়।" +
      "শিক্ষামূলক খসড়া — আলেমের রিভিউ অপেক্ষমাণ।"
- [x] Completion says "শিক্ষণ-যাত্রা সম্পন্ন" only — never "Umrah performed", never a reward claim.
- [x] No music, no points, no gamification anywhere in the feature.
- [ ] ⏳ Scholar review sign-off on all stages/duas/sources (blocker B1).

## 2. Counters & progress

- [x] Tawaf: 7 circuits max; partial circuits never count; counter caps at 7.
- [x] Sa'i: 7 one-way legs; leg 1 Safa → Marwah; leg 7 ends at Marwah; a leg from
      the wrong end is rejected with a Bengali explanation.
- [x] Stage completion requires the explicit "বুঝেছি" button; walking never completes a stage.
- [x] Progress persists across reload (localStorage `furqan_umrah_progress_v1`);
      reset removes only the Umrah key.
- [x] Corrupt / foreign stored progress yields fresh progress, never a crash
      (`parseStoredProgress`).
- [x] Unit tests: navigation + Umrah lib — 34/34 pass.
- [x] E2E Umrah flow verified live in a real browser (4/4 checks, dev server) +
      experience view on the production build. The repo's own `npm run test:e2e`
      still needs `npx playwright install chromium` to succeed in this VM (see §6).

## 3. 3D / 2D experience

- [x] Canvas loads client-only via `next/dynamic` (`ssr: false`) with a loading state.
- [x] WebGL absent → 2D map shown immediately, canvas never attempted.
- [x] Canvas load/render failure → error boundary → `WebGLFallback` (2D map + full text).
- [x] 3D/2D toggle present on the experience screen; 2D map carries the same
      landmarks, counters and route data as the 3D scenes.
- [x] Reduced-motion preference is read and passed to the canvas.
- [x] Quality selector (low/medium/high) in Help; default medium.
- [x] `UmrahCanvasClient` landed against the frozen `UmrahCanvasProps` interface (parallel agent, during this task).
- [x] Full `next build` green (production build verified 2026-12-06).
- [ ] ⏳ 3D scenes checked against `umrah-route-data.ts`: counter-clockwise
      Tawaf, route outside Hijr Ismail, Sa'i corridor Safa −60 / Marwah +60.

## 4. Layout & accessibility

- [x] Mobile-first: 360 px layout, no horizontal scroll (checked in e2e on 390 px).
- [x] Desktop: content shell max 880 px, centred.
- [x] All interactive elements are real `<button>`/`<select>`; icon-only buttons
      have `aria-label`; stage list buttons have full accessible names.
- [x] Map landmarks are keyboard-reachable (Enter/Space) as well as tappable.
- [x] `role="alert"` / `role="status"` on notices; `role="tablist"` on the 3D/2D toggle.
- [x] Arabic rendered `dir="rtl" lang="ar"` in Amiri.
- [ ] ⏳ Live check on a real phone at 360 / 390 / 430 px (blocker B7).
- [ ] ⏳ Desktop check at 1280 px with the sidebar visible.

## 5. Regression (existing features untouched)

- [x] `npx eslint app/components/umrah/` — 0 new errors/warnings.
- [x] No existing file modified except `app/lib/navigation.test.ts` (tests only)
      and `scripts/journey-e2e.mjs` (tests only).
- [x] No existing route, screen or component behaviour changed.
- [x] Full `node --test` suite green: **498/498** (baseline 457 + Phase 0/1 additions).
- [ ] Full `npx eslint` currently shows **17 errors / 5 warnings** (baseline was
      7/3). **Zero are in Phase 1 UI files** — the new ones are all in the canvas
      agent's `umrah-3d/` files (TouchControls 9, PilgrimController 5, CrowdSystem 4,
      SceneAudio 1). Needs the canvas agent to clear them; not touched here.

## 6. Release gates (all must be true)

1. Scholar review signed (B1) — or the feature stays clearly labelled draft.
2. `UmrahCanvasClient` landed + `next build` green — **done 2026-12-06** (see product spec §6).
3. E2E suite green, including the Umrah flow.
4. Real-phone layout check done (B7).
5. No new lint errors; full test suite green.
