// kiswah-data — verified facts about the Kaaba's kiswah (cloth), hizam
// (gold band), kardashiyyat (corner panels), sitara (door curtain) and the
// gold door, used by the procedural 3D model. Sources: Wikipedia ("Kiswah"),
// Arab News / Al Jazeera reporting on the annual kiswah, and the Makkah
// walking-video reference (https://youtu.be/HQzbjtUKjeA). No Qur'anic verse
// is reproduced anywhere: the 3D band and panels carry abstract gold
// ornament only — that is a deliberate religious boundary, not a gap.
//
// Numbers are kept as plain data so they can be unit-tested without
// loading Three.js or a canvas.
export const KAABA_DIMENSIONS_M = {
  /** East–west length. */
  length: 12.86,
  /** North–south width. */
  width: 11.03,
  /** Height. */
  height: 13.1,
} as const;

/** The kiswah: black silk cloth covering the Kaaba. */
export const KISWAH = {
  /** Cloth pieces stitched together. */
  pieces: 47,
  /** Each piece, metres (98 cm x 14 m). */
  pieceWidthM: 0.98,
  pieceLengthM: 14,
  /** Commonly cited total cloth area, sq m. The pieces' nominal area
   *  (47 x 0.98 x 14 = 644.8) is slightly less — the cited 658 includes
   *  overlaps, hems and the band/curtain cloth. */
  totalAreaSqM: 658,
  /** Woven jacquard pattern inside the cloth (rendered as an abstract
   *  geometric lattice in the model — no lettering). */
  pattern: 'jacquard geometric lattice',
} as const;

/** The hizam: the gold-embroidered band around the Kaaba. */
export const HIZAM = {
  /** Pieces of the band — 4 on each of the 4 sides. */
  pieces: 16,
  piecesPerSide: 4,
  /** Total length of the band, metres. */
  totalLengthM: 47,
  /** Width of the band, metres (95 cm). */
  widthM: 0.95,
  /** Height of the band's centre above the ground: about two-thirds of
   *  the Kaaba's 13.1 m height. */
  centreHeightM: 8.73,
  /** Embroidered in gold and silver thread; the model shows abstract
   *  gold frames with a crescent motif between frames — never a verse. */
  motif: 'gold frames with crescent motif between frames',
} as const;

/** Kardashiyyat: square embroidered panels below the band, one near each
 *  corner of the Kaaba. The model shows a gold square ornament — no verse. */
export const KARDASHIYYAT = {
  /** Panels per face (one near each corner). */
  perFace: 2,
  /** Approximate panel size, metres. */
  sizeM: 1.3,
  motif: 'gold square ornament',
} as const;

/** The sitara: the curtain covering the gold door. */
export const SITARA = {
  /** Height x width, metres (approx). */
  heightM: 7.75,
  widthM: 3.5,
  /** Panels in the curtain. */
  panels: 4,
  motif: 'gold and silver ornament',
} as const;

/** The gold door (Bab ar-Rahmah): 280 kg of pure gold. */
export const GOLD_DOOR = {
  /** Mass of gold, kg. */
  goldKg: 280,
  heightM: 3.1,
  widthM: 1.9,
  /** Sill height above the ground, metres. */
  sillM: 2.13,
} as const;
