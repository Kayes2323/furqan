// Umrah Journey — 2D map panel: the Mataf circle and the Safa–Marwah
// corridor, drawn from the same route data the 3D scenes and the unit tests
// use (umrah-route-data.ts), so the three can never disagree about
// direction or counts. Also the full fallback when WebGL is unavailable:
// the map plus every landmark is reachable here as buttons, with no 3D
// needed. Positions are indicative for learning, never survey data.
'use client';

import type { UmrahSceneId } from '../../lib/umrah/types.ts';
import { landmarksForScene } from '../../lib/umrah/landmark-data.ts';
import {
  MATAF_RADIUS_M,
  MATAF_WAYPOINTS,
  SAI_CORRIDOR,
  SAI_TOTAL_LEGS,
  TAWAF_TOTAL_CIRCUITS,
} from '../../lib/umrah/umrah-route-data.ts';
import { toBnDigits } from './umrah-format.ts';

interface Props {
  scene: UmrahSceneId;
  selectedLandmarkId?: string | null;
  onLandmarkSelect: (landmarkId: string) => void;
  tawafCircuits?: number;
  saiLegs?: number;
}

const GOLD = 'var(--gold)';

/** Mataf SVG: 1 m = 8 px, Kaaba centre at (200, 180). x = east (right),
 *  z = south (down), matching the route-data convention. */
function MatafSvg({ selectedLandmarkId, onLandmarkSelect, tawafCircuits }: {
  selectedLandmarkId?: string | null;
  onLandmarkSelect: (id: string) => void;
  tawafCircuits: number;
}) {
  const cx = 200;
  const cy = 180;
  const s = 8;
  const px = (x: number) => cx + x * s;
  const py = (z: number) => cy + z * s;
  const r = MATAF_RADIUS_M * s;
  const route = MATAF_WAYPOINTS.map((w) => `${px(w.x)},${py(w.z)}`).join(' ');
  // The Kaaba itself is drawn as the black rectangle; its marker would sit
  // on top of it, so it is reachable from the button list below instead.
  const marks = landmarksForScene('mataf').filter((lm) => lm.id !== 'kaaba');

  return (
    <svg
      viewBox="0 0 400 360"
      role="img"
      aria-label="মাতাফের 2D মানচিত্র — কাবাকে কেন্দ্র করে ঘড়ির কাঁটার বিপরীত দিকে তাওয়াফের বৃত্ত"
      style={{ width: '100%', height: 'auto', display: 'block' }}
    >
      <rect x="10" y="10" width="380" height="340" rx="14" fill="var(--bg)" />
      <text x={cx} y="30" textAnchor="middle" fontSize="11" fill="var(--text-muted)">উত্তর ↑</text>

      {/* Tawaf route: counter-clockwise, Kaaba on the pilgrim's left. */}
      <polygon points={route} fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="7 5" />
      {/* Direction arrow at the top of the circle (heading west, i.e. left). */}
      <polygon points={`${cx - 6},${cy - r - 10} ${cx + 10},${cy - r - 2} ${cx - 10},${cy - r + 6}`} fill="var(--accent)" />
      <text x={cx} y={cy - r - 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--accent)">
        তাওয়াফের পথ — ঘড়ির কাঁটার বিপরীত দিকে
      </text>

      {/* Kaaba footprint (12.86 × 11.03 m), axis-aligned for learning. */}
      <rect x={px(-6.43)} y={py(-5.515)} width={12.86 * s} height={11.03 * s} rx="4" fill="#1F1F1F" />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize="12" fontWeight="700" fill="#E4C878">কাবা</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize="10" fill="#E4C878">শরিফ</text>

      {/* Hijr Ismail arc (north-west). */}
      <path
        d={`M ${px(-9.5)} ${py(-4)} A ${4.5 * s} ${4.5 * s} 0 0 0 ${px(-1.5)} ${py(-11)}`}
        fill="none" stroke={GOLD} strokeWidth="2"
      />
      <text x={px(-5.5)} y={py(-13)} textAnchor="middle" fontSize="10" fill="var(--gold)">হিজর ইসমাইল</text>

      {marks.map((lm) => {
        const selected = lm.id === selectedLandmarkId;
        return (
          <g
            key={lm.id}
            role="button"
            tabIndex={0}
            aria-label={lm.nameBn}
            onClick={() => onLandmarkSelect(lm.id)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onLandmarkSelect(lm.id); } }}
            style={{ cursor: 'pointer' }}
          >
            <circle
              cx={px(lm.position.x)} cy={py(lm.position.z)} r={selected ? 11 : 8}
              fill={selected ? 'var(--gold)' : 'var(--card)'}
              stroke="var(--gold)" strokeWidth="2"
            />
            <text
              x={px(lm.position.x)} y={py(lm.position.z) + 22} textAnchor="middle"
              fontSize="10" fontWeight={selected ? '700' : '400'} fill="var(--text)"
            >
              {lm.nameBn}
            </text>
          </g>
        );
      })}

      <text x={cx} y="348" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
        তাওয়াফ অনুশীলন: {toBnDigits(tawafCircuits)}/{toBnDigits(TAWAF_TOTAL_CIRCUITS)} চক্কর — আংশিক চক্কর গোনা হয় না
      </text>
    </svg>
  );
}

/** Masaa SVG: corridor along z, Safa at the top, Marwah at the bottom.
 *  Green-marker section is the middle third. Scale fits the 180 m
 *  corridor (z ±90) inside the 400 px viewBox. */
function MasaaSvg({ selectedLandmarkId, onLandmarkSelect, saiLegs }: {
  selectedLandmarkId?: string | null;
  onLandmarkSelect: (id: string) => void;
  saiLegs: number;
}) {
  const marks = landmarksForScene('masaa');
  const y = (z: number) => 200 + z * 1.9; // z -90..90 -> y 29..371
  const legDots = Array.from({ length: SAI_TOTAL_LEGS }, (_, i) => i < saiLegs);

  return (
    <svg
      viewBox="0 0 220 400"
      role="img"
      aria-label="সাফা–মারওয়া করিডোরের 2D মানচিত্র — সাফা উপরে, মারওয়া নিচে"
      style={{ width: '100%', height: 'auto', display: 'block', maxWidth: 320, margin: '0 auto' }}
    >
      <rect x="8" y="8" width="204" height="384" rx="14" fill="var(--bg)" />
      {/* Corridor */}
      <rect x="70" y={y(SAI_CORRIDOR.safa.z)} width="80" height={y(SAI_CORRIDOR.marwah.z) - y(SAI_CORRIDOR.safa.z)} fill="var(--card)" stroke="var(--border)" />
      {/* Green-marker section (middle third). */}
      <rect
        x="70" y={y(SAI_CORRIDOR.greenMarkers.fromZ)} width="80"
        height={y(SAI_CORRIDOR.greenMarkers.toZ) - y(SAI_CORRIDOR.greenMarkers.fromZ)}
        fill="rgba(31,122,76,0.18)"
      />
      <text x="110" y={y(0) - 4} textAnchor="middle" fontSize="10" fill="var(--accent)">সবুজ চিহ্ন</text>

      {/* Direction arrows: down on the right half, up on the left half. */}
      <text x="146" y={y(-30)} textAnchor="middle" fontSize="16" fill="var(--accent)">↓</text>
      <text x="74" y={y(30)} textAnchor="middle" fontSize="16" fill="var(--accent)">↑</text>
      <text x="160" y={y(-30)} textAnchor="start" fontSize="10" fill="var(--text-muted)">সাফা → মারওয়া</text>
      <text x="60" y={y(30)} textAnchor="end" fontSize="10" fill="var(--text-muted)">মারওয়া → সাফা</text>

      {marks.map((lm) => {
        const selected = lm.id === selectedLandmarkId;
        const cy = y(lm.position.z);
        return (
          <g
            key={lm.id}
            role="button"
            tabIndex={0}
            aria-label={lm.nameBn}
            onClick={() => onLandmarkSelect(lm.id)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onLandmarkSelect(lm.id); } }}
            style={{ cursor: 'pointer' }}
          >
            <circle cx="110" cy={cy} r={selected ? 11 : 8} fill={selected ? 'var(--gold)' : 'var(--card)'} stroke="var(--gold)" strokeWidth="2" />
            <text x="110" y={cy - 16} textAnchor="middle" fontSize="11" fontWeight={selected ? '700' : '400'} fill="var(--text)">
              {lm.nameBn}
            </text>
          </g>
        );
      })}

      {/* Sa'i leg progress dots. */}
      {legDots.map((done, i) => (
        <circle key={i} cx={24 + i * 26} cy="382" r="7" fill={done ? 'var(--accent)' : 'var(--card)'} stroke="var(--accent)" strokeWidth="1.5" />
      ))}
      <text x="110" y="398" textAnchor="middle" fontSize="10" fill="var(--text-muted)">
        সাঈ: {toBnDigits(saiLegs)}/{toBnDigits(SAI_TOTAL_LEGS)} ধাপ
      </text>
    </svg>
  );
}

export default function UmrahMapPanel({ scene, selectedLandmarkId, onLandmarkSelect, tawafCircuits = 0, saiLegs = 0 }: Props) {
  const isMataf = scene === 'mataf' || scene === 'haram';
  const isMasaa = scene === 'masaa';
  const marks = landmarksForScene(isMataf ? 'mataf' : isMasaa ? 'masaa' : scene);

  return (
    <section
      aria-label="2D মানচিত্র"
      style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '12px' }}
    >
      <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>
        2D মানচিত্র — {isMataf ? 'মাতাফ' : isMasaa ? 'সাফা–মারওয়া করিডোর' : 'দিক-নির্দেশনা'}
      </h3>

      {isMataf && (
        <MatafSvg selectedLandmarkId={selectedLandmarkId} onLandmarkSelect={onLandmarkSelect} tawafCircuits={tawafCircuits} />
      )}
      {isMasaa && (
        <MasaaSvg selectedLandmarkId={selectedLandmarkId} onLandmarkSelect={onLandmarkSelect} saiLegs={saiLegs} />
      )}
      {!isMataf && !isMasaa && (
        <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)', margin: '4px 0' }}>
          এই ধাপের নিজস্ব মানচিত্র নেই — এটি মক্কায় পৌঁছানোর আগের প্রস্তুতি বা
          ইহরাম শেষের ধাপ। দিক-নির্দেশনা জানতে নিচের মাতাফের মানচিত্রটি দেখুন।
        </p>
      )}

      <p style={{ fontSize: 11, lineHeight: 1.6, color: 'var(--text-muted)', margin: '8px 0 0' }}>
        মানচিত্রটি শেখার জন্য আনুমানিক — জরিপের তথ্য নয়। চিহ্নে ট্যাপ করলে স্থানটির বিবরণ দেখা যাবে।
      </p>

      {marks.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {marks.map((lm) => (
            <button
              key={lm.id}
              type="button"
              onClick={() => onLandmarkSelect(lm.id)}
              aria-pressed={lm.id === selectedLandmarkId}
              style={{
                padding: '8px 12px', borderRadius: 100, cursor: 'pointer',
                background: lm.id === selectedLandmarkId ? 'rgba(150,112,42,0.16)' : 'var(--bg)',
                border: lm.id === selectedLandmarkId ? '1px solid var(--gold)' : '1px solid var(--border)',
                color: 'var(--text)', fontSize: 12, fontWeight: 600,
                fontFamily: 'Hind Siliguri, sans-serif',
              }}
            >
              {lm.nameBn}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
