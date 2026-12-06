# Umrah Journey — Asset Licences

> **Short version: there are no external assets in this feature.** Everything
> visual is procedural (code-drawn) or text. Nothing here is copied from
> anywhere, so there is nothing to licence — yet. The one asset that still
> needs a licence decision is a Kaaba 3D model.

## 1. What exists today (no licence needed)

| Asset | Source | Licence status |
|---|---|---|
| All 3D models (Kaaba, Mataf, Masaa corridor, Miqat, Halq scenes) | Procedural geometry built in code (`app/components/umrah/umrah-3d/`) | Original code — no third-party asset |
| 2D map (Mataf circle, Safa–Marwah corridor) | SVG drawn in code from `app/lib/umrah/umrah-route-data.ts` | Original code |
| Dua audio | **None exists** — every `audioUrl` is absent; UI shows "Audio coming after verification" | N/A until recorded |
| Images / photos | None used in the feature | N/A |
| Fonts | Amiri + Hind Siliguri + Noto Serif Bengali, loaded from Google Fonts in `app/layout.tsx` (already used app-wide) | OFL (Amiri, Noto) / OFL (Hind Siliguri) — already in use by the app |
| Icons | Text/unicode marks only (←, →, ✓, ▶) — no icon font in this feature | N/A |

No stock photos, no downloaded models, no copied audio, no third-party textures.

## 2. The missing asset: a licensed Kaaba GLB

The procedural Kaaba (black cuboid, gold band/door, as coded in the 3D scenes)
is a learning placeholder. If a realistic model is wanted:

- **Do not** download a "Kaaba 3D model" from a random free-model site — most
  uploads there have unclear provenance and no usable licence.
- **Do** either: (a) keep the procedural model (zero licence risk), or
  (b) commission an original model, or (c) buy one with a clear commercial
  licence and record the licence, seller, date and licence text here.
- Until one of those happens, the UI copy must not promise a realistic Kaaba:
  the landmark text already says the shape "is built in code — it will be
  replaced if a licensed model is obtained".

## 3. Future assets — rules before any is added

1. **Dua recordings:** human recitation only, recorded or licensed with a
   written licence; record speaker, licence and date on the `DuaContent`
   (`audioSpeaker`, `audioLicence`). **Never TTS as recitation.**
2. **Any photo/video of the Haram:** needs a clear licence / permission; do not
   hotlink. Record source + licence here.
3. **Any 3D model:** record source, licence, and the exact files. GPL/CC-BY-SA
   assets are not acceptable inside a proprietary app without legal review.
4. **No music, ever** — this is a product rule, not a licence question.

## 4. Asset priority

| Priority | Asset | Why | Status |
|---|---|---|---|
| **P0** | Human dua recordings (Talbiyah, Rabbana atina) | The feature promises audio "after verification"; without it the dua cards are text-only | Not started — needs a reciter + scholar sign-off on wording first |
| **P1** | Licensed / commissioned Kaaba model | Biggest visual upgrade; current procedural model is honest but plain | Not started — decision needed (keep procedural vs commission vs buy) |
| **P2** | Haram ambient reference photos (for scene dressing) | Nice-to-have; scenes work without them | Not started — licence must be cleared first |
| **P2** | Sa'i corridor / Miqat environment dressing | Same as above | Not started |

## 5. Log

| Date | Change |
|---|---|
| 2026-12-06 | Register created (Phase 1). Zero external assets. Kaaba GLB: none licensed. Audio: none recorded. |
