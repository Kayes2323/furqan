// umrah-3d textures — fully procedural canvas textures for the Umrah
// Journey 3D scenes. No photo, download or copied artwork: every pixel is
// drawn in code (cloth seams, gold ornament, marble tile + veins). All
// textures are deterministic (seeded) so every load looks the same.
//
// NOTE on the hizam band: the gold band carries an abstract geometric
// ornament pattern only — no Qur'anic verse is written on it. Real
// calligraphy is not reproduced here.
import * as THREE from 'three';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Kiswah cloth — see the v4 implementation below (47 pieces, jacquard
 *  lattice, fold shading, bump map). */

/** Kiswah cloth: near-black silk with the real construction — 47 pieces
 *  of cloth (98 cm wide each), so vertical seams fall every 0.98 m — a
 *  tone-on-tone jacquard lattice of eight-pointed stars woven into the
 *  cloth (geometric ornament only, never lettering), and soft vertical
 *  fold shading so the Kaaba reads as draped cloth, not a flat box.
 *  One texture tile covers ~3.2 m of wall (repeatX 4 on a 12.86 m face). */
export function makeKiswahTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#101010';
  ctx.fillRect(0, 0, w, h);
  // Soft vertical folds: alternating light / dark bands.
  for (let x = 0; x < w; x += 8) {
    const shade = Math.sin((x / w) * Math.PI * 10) * 10;
    const v = Math.round(16 + shade);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 8, h);
  }
  // Jacquard lattice: eight-pointed stars woven tone-on-tone, slightly
  // lighter than the cloth — visible up close, subtle from afar.
  const star = (cx: number, cy: number, r: number) => {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.45;
      const px = cx + Math.cos(ang) * rr;
      const py = cy + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1.5;
  const cell = 64;
  for (let row = 0; row * cell < h + cell; row++) {
    for (let col = 0; col * cell < w + cell; col++) {
      const cx = col * cell + (row % 2 === 0 ? 0 : cell / 2);
      const cy = row * cell;
      star(cx, cy, 15);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Seams every 0.98 m: one tile covers 12.86 / 4 = 3.215 m, so a seam
  // falls every 0.98 / 3.215 of the tile width.
  const seamPx = (0.98 / 3.215) * w;
  for (let x = 0; x <= w; x += seamPx) {
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(x - 1, 0, 2, h);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(x + 1, 0, 1, h);
  }
  // Faint horizontal weave.
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
  return canvasTexture(c, 4, 1);
}

/** Bump map for the kiswah: gentle sinusoidal vertical folds so light
 *  catches the cloth's waves. Same tile size as the colour texture. */
export function makeKiswahBumpTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  for (let x = 0; x < w; x++) {
    const v = Math.round(128 + 90 * Math.sin((x / w) * Math.PI * 2 * 3));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 1, h);
  }
  const tex = canvasTexture(c, 4, 1);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** Roughness map for the kiswah (v5, baked-fold approach): satin silk is
 *  not uniformly rough — the crest of each fold is smoother (shinier)
 *  where the cloth is stretched, the trough is rougher, and the seams are
 *  the roughest of all. Same fold frequency as the bump map, same tile. */
export function makeKiswahRoughnessTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  for (let x = 0; x < w; x++) {
    // Fold crest (sin = +1) -> smoother ~128; trough (sin = -1) -> ~180.
    // Contrast stays modest: black satin must stay black, not glossy.
    const s = Math.sin((x / w) * Math.PI * 2 * 3);
    const v = Math.round(154 - 26 * s);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 1, h);
  }
  // Seams rougher: one tile covers 12.86 / 4 = 3.215 m, seam every 0.98 m.
  const seamPx = (0.98 / 3.215) * w;
  ctx.fillStyle = 'rgb(200,200,200)';
  for (let x = 0; x <= w; x += seamPx) ctx.fillRect(x - 1, 0, 2, h);
  const tex = canvasTexture(c, 4, 1);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** Normal map for the kiswah (v5): the same sinusoidal fold profile as
 *  the bump map, differentiated analytically so the folds catch light
 *  from the side — the baked-fold look without any downloaded asset.
 *  Three full sine periods across the tile, so it wraps seamlessly. */
export function makeKiswahNormalTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  // Height h(x) = sin(2π·3·x/w); its slope is cos(2π·3·x/w) scaled by a
  // peak slope of 0.45 — gentle folds; stronger slopes turned the cloth
  // brown-gold under the floodlights in v5 screenshots.
  const peakSlope = 0.45;
  for (let x = 0; x < w; x++) {
    const slope = Math.cos((x / w) * Math.PI * 2 * 3) * peakSlope;
    const inv = 1 / Math.sqrt(slope * slope + 1);
    const nx = -slope * inv;
    const nz = inv;
    const r = Math.round((nx * 0.5 + 0.5) * 255);
    const g = 128;
    const b = Math.round((nz * 0.5 + 0.5) * 255);
    for (let y = 0; y < h; y++) {
      const i = (y * w + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = canvasTexture(c, 4, 1);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** Hizam (gold band): 16 pieces, 4 per side — one framed panel per
 *  texture tile (repeatX 4). Each frame holds an abstract rosette;
 *  between frames, in the half-moon gap, a crescent motif; thin silver
 *  thread lines run along the top and bottom edges. Abstract decoration
 *  only — no text. */
export function makeHizamTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#d9b64a');
  grad.addColorStop(0.5, '#c9a227');
  grad.addColorStop(1, '#a8842a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Top and bottom border lines + silver thread lines.
  ctx.fillStyle = 'rgba(90,66,10,0.9)';
  ctx.fillRect(0, 0, w, 8);
  ctx.fillRect(0, h - 8, w, 8);
  ctx.fillStyle = 'rgba(232,232,235,0.75)';
  ctx.fillRect(0, 12, w, 3);
  ctx.fillRect(0, h - 15, w, 3);
  ctx.fillStyle = 'rgba(255,236,170,0.55)';
  ctx.fillRect(0, 18, w, 2);
  ctx.fillRect(0, h - 20, w, 2);
  // Crescent motifs at the tile edges — half a crescent each side, so
  // neighbouring tiles complete it in the gap between frames.
  const crescent = (cx: number, cy: number, r: number) => {
    ctx.fillStyle = 'rgba(90,66,10,0.85)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(cx + r * 0.45, cy - r * 0.15, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
  };
  crescent(0, h / 2, 52);
  crescent(w, h / 2, 52);
  // The frame: double border with an inner rosette and corner dots.
  const cx = w / 2;
  const cy = h / 2;
  const fw = 620;
  const fh = 190;
  ctx.strokeStyle = 'rgba(90,66,10,0.9)';
  ctx.lineWidth = 6;
  ctx.strokeRect(cx - fw / 2, cy - fh / 2, fw, fh);
  ctx.lineWidth = 2;
  ctx.strokeRect(cx - fw / 2 + 14, cy - fh / 2 + 14, fw - 28, fh - 28);
  // Rosette: eight petals around a diamond centre.
  ctx.fillStyle = 'rgba(90,66,10,0.8)';
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      cx + Math.cos(ang) * 42,
      cy + Math.sin(ang) * 42,
      16,
      8,
      ang,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(cx, cy - 18);
  ctx.lineTo(cx + 14, cy);
  ctx.lineTo(cx, cy + 18);
  ctx.lineTo(cx - 14, cy);
  ctx.closePath();
  ctx.fill();
  // Corner dots of the frame.
  for (const [dx, dy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cx + dx * (fw / 2 - 30), cy + dy * (fh / 2 - 30), 6, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvasTexture(c, 4, 1);
}

/** Kardashiyyat: a square gold panel worn below the band near a corner —
 *  double square frame, eight-petal rosette centre, silver thread
 *  accents. Abstract ornament only — no text. */
export function makeKardashiyyatTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#d9b64a');
  grad.addColorStop(0.5, '#c9a227');
  grad.addColorStop(1, '#a8842a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(90,66,10,0.9)';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, size - 36, size - 36);
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, size - 88, size - 88);
  ctx.strokeStyle = 'rgba(232,232,235,0.7)';
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, size - 60, size - 60);
  const cx = size / 2;
  const cy = size / 2;
  ctx.fillStyle = 'rgba(90,66,10,0.85)';
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(ang) * 78, cy + Math.sin(ang) * 78, 30, 15, ang, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(cx, cy - 34);
  ctx.lineTo(cx + 26, cy);
  ctx.lineTo(cx, cy + 34);
  ctx.lineTo(cx - 26, cy);
  ctx.closePath();
  ctx.fill();
  return canvasTexture(c, 1, 1);
}

/** Sitara (door curtain): four vertical panels with a pointed-arch top
 *  band, each panel carrying a gold rosette and silver-thread vertical
 *  stripes. Abstract ornament only — no text. */
export function makeSitaraTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  // Deep gold-black cloth: the curtain is gold-embroidered on dark cloth.
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#241c08');
  grad.addColorStop(0.5, '#141005');
  grad.addColorStop(1, '#0d0a02');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Top band with pointed arches.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, 0, w, 150);
  ctx.fillStyle = 'rgba(90,66,10,0.9)';
  ctx.fillRect(0, 146, w, 8);
  ctx.fillStyle = 'rgba(232,232,235,0.7)';
  ctx.fillRect(0, 158, w, 3);
  const archW = w / 4;
  for (let i = 0; i < 4; i++) {
    const cx = i * archW + archW / 2;
    ctx.strokeStyle = 'rgba(90,66,10,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 70, 138);
    ctx.lineTo(cx - 70, 70);
    ctx.quadraticCurveTo(cx - 64, 22, cx, 12);
    ctx.quadraticCurveTo(cx + 64, 22, cx + 70, 70);
    ctx.lineTo(cx + 70, 138);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = 'rgba(90,66,10,0.8)';
    ctx.beginPath();
    ctx.moveTo(cx, 52);
    ctx.lineTo(cx + 12, 78);
    ctx.lineTo(cx, 104);
    ctx.lineTo(cx - 12, 78);
    ctx.closePath();
    ctx.fill();
  }
  // Four panels: gold vertical borders, silver pinstripes, rosette.
  for (let i = 0; i < 4; i++) {
    const x0 = i * archW;
    ctx.fillStyle = 'rgba(201,162,39,0.9)';
    ctx.fillRect(x0, 170, 4, h - 170);
    ctx.fillStyle = 'rgba(232,232,235,0.35)';
    for (let s = 1; s < 4; s++) {
      ctx.fillRect(x0 + (archW / 4) * s, 170, 2, h - 170);
    }
    const cx = x0 + archW / 2;
    const cy = 170 + (h - 170) / 2;
    ctx.strokeStyle = 'rgba(201,162,39,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 84, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(201,162,39,0.9)';
    for (let p = 0; p < 8; p++) {
      const ang = (p / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(ang) * 44, cy + Math.sin(ang) * 44, 18, 9, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx + 15, cy);
    ctx.lineTo(cx, cy + 20);
    ctx.lineTo(cx - 15, cy);
    ctx.closePath();
    ctx.fill();
  }
  // Bottom hem.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, h - 26, w, 26);
  return canvasTexture(c, 1, 1);
}

/** Gold door: two leaves with engraved panel lines, a border frame and
 *  a grid of small rosette studs — abstract ornament, no calligraphy. */
export function makeGoldDoorTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#b8932e');
  grad.addColorStop(0.5, '#d9b64a');
  grad.addColorStop(1, '#b8932e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Border frame.
  ctx.strokeStyle = 'rgba(90,66,10,0.9)';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.lineWidth = 3;
  ctx.strokeRect(30, 30, w - 60, h - 60);
  // Centre seam between the two leaves.
  ctx.fillStyle = 'rgba(90,66,10,0.85)';
  ctx.fillRect(w / 2 - 3, 30, 6, h - 60);
  // Panel lines: three stacked panels per leaf.
  for (let r = 0; r < 3; r++) {
    const y0 = 60 + r * ((h - 120) / 3);
    const y1 = 60 + (r + 1) * ((h - 120) / 3);
    ctx.strokeStyle = 'rgba(90,66,10,0.7)';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, y0 + 12, w / 2 - 66, y1 - y0 - 24);
    ctx.strokeRect(w / 2 + 18, y0 + 12, w / 2 - 66, y1 - y0 - 24);
    // Rosette stud in the middle of each panel.
    for (const cx of [w / 4 + 6, (3 * w) / 4 - 6]) {
      const cy = (y0 + y1) / 2;
      ctx.fillStyle = 'rgba(90,66,10,0.8)';
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,236,170,0.8)';
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return canvasTexture(c, 1, 1);
}

/** Thassos white marble floor: pale base, tile-grid joint lines and
 *  faint grey veins. One texture tile holds 8 x 8 floor tiles. */
export function makeMarbleFloorTexture(): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ece9e0';
  ctx.fillRect(0, 0, size, size);
  // Very faint per-tile tone variation.
  const rand = mulberry32(11);
  const tile = size / 8;
  for (let ty = 0; ty < 8; ty++) {
    for (let tx = 0; tx < 8; tx++) {
      const v = 232 + Math.floor(rand() * 10);
      ctx.fillStyle = `rgb(${v},${v - 2},${v - 8})`;
      ctx.fillRect(tx * tile, ty * tile, tile, tile);
    }
  }
  // Veins: thin wandering grey strokes, low alpha.
  for (let i = 0; i < 46; i++) {
    const x0 = rand() * size;
    const y0 = rand() * size;
    const len = 60 + rand() * 220;
    const ang = rand() * Math.PI * 2;
    ctx.strokeStyle = `rgba(120,120,125,${0.05 + rand() * 0.08})`;
    ctx.lineWidth = 0.8 + rand() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(
      x0 + Math.cos(ang) * len * 0.3 + (rand() - 0.5) * 60,
      y0 + Math.sin(ang) * len * 0.3 + (rand() - 0.5) * 60,
      x0 + Math.cos(ang) * len * 0.7 + (rand() - 0.5) * 60,
      y0 + Math.sin(ang) * len * 0.7 + (rand() - 0.5) * 60,
      x0 + Math.cos(ang) * len,
      y0 + Math.sin(ang) * len,
    );
    ctx.stroke();
  }
  // Tile joint lines.
  ctx.strokeStyle = 'rgba(150,145,130,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(i * tile, 0);
    ctx.lineTo(i * tile, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * tile);
    ctx.lineTo(size, i * tile);
    ctx.stroke();
  }
  return canvasTexture(c, 1, 1);
}
