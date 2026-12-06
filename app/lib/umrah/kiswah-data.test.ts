import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  KAABA_DIMENSIONS_M,
  KISWAH,
  HIZAM,
  KARDASHIYYAT,
  SITARA,
  GOLD_DOOR,
} from './kiswah-data.ts';

test('kiswah: 47 cloth pieces of 98 cm x 14 m', () => {
  assert.equal(KISWAH.pieces, 47);
  assert.equal(KISWAH.pieceWidthM, 0.98);
  assert.equal(KISWAH.pieceLengthM, 14);
});

test('kiswah: cited total area 658 sq m is close to the pieces nominal area (difference is overlap/hem)', () => {
  const nominal = KISWAH.pieces * KISWAH.pieceWidthM * KISWAH.pieceLengthM;
  assert.ok(Math.abs(KISWAH.totalAreaSqM - nominal) < 20, `nominal ${nominal}`);
  assert.equal(KISWAH.totalAreaSqM, 658);
});

test('hizam: 16 pieces, 4 per side, 47 m long, 95 cm wide, at two-thirds height', () => {
  assert.equal(HIZAM.pieces, 16);
  assert.equal(HIZAM.piecesPerSide, 4);
  assert.equal(HIZAM.piecesPerSide * 4, HIZAM.pieces);
  assert.equal(HIZAM.totalLengthM, 47);
  assert.equal(HIZAM.widthM, 0.95);
  // Two-thirds of the Kaaba height, within 5 cm.
  assert.ok(
    Math.abs(HIZAM.centreHeightM - (KAABA_DIMENSIONS_M.height * 2) / 3) < 0.05,
  );
});

test('kardashiyyat: two square panels per face below the band', () => {
  assert.equal(KARDASHIYYAT.perFace, 2);
  assert.equal(KARDASHIYYAT.sizeM, 1.3);
});

test('sitara: door curtain about 7.75 x 3.5 m in 4 panels', () => {
  assert.equal(SITARA.heightM, 7.75);
  assert.equal(SITARA.widthM, 3.5);
  assert.equal(SITARA.panels, 4);
});

test('gold door: 280 kg gold, 3.1 m high, 1.9 m wide, sill 2.13 m', () => {
  assert.equal(GOLD_DOOR.goldKg, 280);
  assert.equal(GOLD_DOOR.heightM, 3.1);
  assert.equal(GOLD_DOOR.widthM, 1.9);
  assert.equal(GOLD_DOOR.sillM, 2.13);
  // The door fits on the east face with room to spare.
  assert.ok(GOLD_DOOR.widthM < KAABA_DIMENSIONS_M.width);
  assert.ok(GOLD_DOOR.sillM + GOLD_DOOR.heightM < KAABA_DIMENSIONS_M.height);
});

test('kaaba footprint matches the verified real dimensions', () => {
  assert.equal(KAABA_DIMENSIONS_M.length, 12.86);
  assert.equal(KAABA_DIMENSIONS_M.width, 11.03);
  assert.equal(KAABA_DIMENSIONS_M.height, 13.1);
});
