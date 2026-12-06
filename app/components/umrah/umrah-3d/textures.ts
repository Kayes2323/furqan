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

/** Kiswah cloth: near-black silk with fine vertical seams and soft
 *  vertical fold shading, so the Kaaba reads as draped cloth rather
 *  than a flat black box. */
export function makeKiswahTexture(): THREE.CanvasTexture {
  const w = 512;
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
  // Vertical seams every 64 px: a dark stitch line with a faint highlight.
  for (let x = 0; x <= w; x += 64) {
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

/** Hizam (gold band): gold silk with a repeating pointed-arch medallion
 *  ornament in darker gold. Abstract decoration only — no text. */
export function makeHizamTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 128;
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
  // Top and bottom border lines.
  ctx.fillStyle = 'rgba(90,66,10,0.9)';
  ctx.fillRect(0, 0, w, 5);
  ctx.fillRect(0, h - 5, w, 5);
  ctx.fillStyle = 'rgba(255,236,170,0.55)';
  ctx.fillRect(0, 6, w, 2);
  ctx.fillRect(0, h - 8, w, 2);
  // Repeating pointed-arch medallions with a diamond centre.
  const step = 128;
  for (let x = 0; x < w; x += step) {
    const cx = x + step / 2;
    const cy = h / 2;
    ctx.strokeStyle = 'rgba(90,66,10,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 34, cy + 42);
    ctx.lineTo(cx - 34, cy + 4);
    ctx.quadraticCurveTo(cx - 30, cy - 26, cx, cy - 44);
    ctx.quadraticCurveTo(cx + 30, cy - 26, cx + 34, cy + 4);
    ctx.lineTo(cx + 34, cy + 42);
    ctx.closePath();
    ctx.stroke();
    // Diamond centre + small dots — abstract ornament, not lettering.
    ctx.fillStyle = 'rgba(90,66,10,0.8)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 16);
    ctx.lineTo(cx + 10, cy);
    ctx.lineTo(cx, cy + 16);
    ctx.lineTo(cx - 10, cy);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 48, cy, 3, 0, Math.PI * 2);
    ctx.arc(cx + 48, cy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvasTexture(c, 3, 1);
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
