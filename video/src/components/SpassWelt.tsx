// Orte und Dinge für Paket 39: Pausentisch vor den Spinden, Zimmer bei Nacht, Lachsmiley in Tusche
import React from 'react';
import {noise2D} from '@remotion/noise';
import {SW} from './SchonWelt';
import {hexMix} from './Realfiguren';
const {papier: P, tusche: K, grau: G, rot: R} = SW;
const n2 = (v: number) => +v.toFixed(2);
export const TH = 1040, TV = 2110; // Tisch hinten, vorn (vorn außerhalb des Bilds)
const SPIND = '#DDD5C6', SPIND2 = '#CFC6B5', BODEN = '#DED5C5';

// Spinde: b breit, zwei Türen übereinander, einzelne stehen offen oder tragen Aufkleber
const B = 152, OB = 318;
const Spind: React.FC<{i: number}> = ({i}) => { const x = i * B, z = noise2D('sp', i, 0), tuer = (y: number, h: number, j: number) => <g key={j}>
  <rect x={x + 7} y={y} width={B - 14} height={h} rx={5} fill={(i + j) % 3 === 0 ? SPIND2 : SPIND} stroke={K} strokeWidth={3} />
  {[0, 1, 2].map((q) => <path key={q} d={`M ${x + 46} ${y + 28 + q * 15} H ${x + B - 46}`} stroke={K} strokeWidth={3.2} strokeLinecap="round" />)}
  <rect x={x + B - 36} y={y + h * 0.5} width={11} height={34} rx={5} fill={G} stroke={K} strokeWidth={2.4} />
  <path d={`M ${x + 14} ${y + h - 10} H ${x + B - 30}`} stroke={G} strokeWidth={2} />
</g>; return <g>{tuer(OB + 12, 372, 0)}{tuer(OB + 392, 372, 1)}
  {z > 0.35 && <g transform={`translate(${x + 52} ${OB + 226}) rotate(${n2(z * 14)})`}><rect x={-20} y={-20} width={44} height={44} rx={4} fill={P} stroke={K} strokeWidth={2.6} /><path d="M -10 0 l 9 10 l 16 -20" fill="none" stroke={K} strokeWidth={3} /></g>}
  {z < -0.4 && <g transform={`translate(${x + 60} ${OB + 610}) rotate(${n2(z * 20)})`}><circle r={22} fill={P} stroke={K} strokeWidth={2.6} /><path d="M 0 -14 l 4 10 l 11 0 l -9 7 l 4 11 l -10 -7 l -10 7 l 4 -11 l -9 -7 l 11 0 Z" fill={G} /></g>}
</g>; };
// Leute gehen hinter dem Tisch vorbei: graue Flächen, eine Schicht
const Leute: React.FC<{u: number}> = ({u}) => <g>{[[0, 1, 1, 0], [0.42, 1, 0.94, 1], [0.72, -1, 1.04, 2]].map(([ph, ri, s, k], j) => {
  const q = (((u * 3 + ph) % 1) + 1) % 1, x = ri > 0 ? -340 + q * 1760 : 1420 - q * 1760, hb = Math.abs(Math.sin(q * Math.PI * 9)) * 13;
  return <g key={j} transform={`translate(${n2(x)} ${n2(1040 - hb)}) scale(${ri * s} ${s})`} fill={['#BDB4A4', '#C6BDAE', '#B6AD9D'][k]}>
    <path d="M -118 30 C -128 -150 -112 -214 -44 -234 L 44 -234 C 108 -214 118 -140 116 30 Z" /><path d="M -34 -250 H 36 V -210 H -34 Z" />
    {k === 0 && <path d="M -62 -330 C -66 -400 -30 -424 6 -422 C 46 -420 66 -388 62 -336 C 70 -326 70 -312 62 -308 C 56 -266 34 -240 4 -238 C -30 -240 -58 -272 -62 -330 Z" />}
    {k === 1 && <path d="M -66 -330 C -76 -412 -24 -436 14 -428 C 58 -420 70 -380 62 -334 C 58 -276 34 -240 4 -238 C -20 -240 -30 -250 -40 -262 C -52 -210 -70 -190 -96 -184 C -84 -230 -62 -270 -66 -330 Z" />}
    {k === 2 && <path d="M -68 -340 C -76 -404 -34 -430 4 -428 C 46 -426 66 -396 64 -352 L 96 -344 L 62 -334 C 60 -270 36 -240 4 -238 C -34 -240 -64 -276 -68 -340 Z" />}
    <path d="M -116 -150 C -150 -140 -160 -40 -140 30 H -112 Z" opacity={0.85} />
  </g>; })}</g>;
// Wanduhr mit laufendem Sekundenzeiger
const Uhr: React.FC<{u: number}> = ({u}) => <g transform="translate(955 212)"><circle r={62} fill={P} stroke={K} strokeWidth={6} />{Array.from({length: 12}, (_, i) => <path key={i} d="M 0 -52 V -43" stroke={K} strokeWidth={3.4} transform={`rotate(${i * 30})`} />)}
  <path d="M 0 0 L 17 -24" stroke={K} strokeWidth={6} strokeLinecap="round" /><path d="M 0 0 L 6 -42" stroke={K} strokeWidth={4.4} strokeLinecap="round" /><path d="M 0 9 V -46" stroke={G} strokeWidth={2.6} transform={`rotate(${n2(u * 360)})`} /><circle r={5} fill={K} /></g>;
// u 0..1 = Lauf des Videos (Anfang gleich Ende)
export const Flur: React.FC<{u: number}> = ({u}) => <g>
  <rect x={-1200} y={-900} width={3500} height={2100} fill={P} />
  <path d={`M -1200 ${OB} H 2300`} stroke={K} strokeWidth={5} /><rect x={-1200} y={OB - 16} width={3500} height={16} fill={SPIND2} stroke={K} strokeWidth={3} />
  {Array.from({length: 23}, (_, i) => <Spind key={i} i={i - 8} />)}
  <Uhr u={u} /><Leute u={u} />
</g>;
// Tischplatte bis zum unteren Bildrand, Fugen laufen auf die Spinde zu
const fuge = (x: number) => { const h = (y: number) => 540 + ((x - 540) * (y - 100)) / (TH - 100); return `M ${n2(h(TH))} ${TH} L ${n2(h(TV))} ${TV}`; };
export const Platte: React.FC = () => <g>
  <path d={`M -1200 ${TH} H 2300 V ${TV} H -1200 Z`} fill={BODEN} />
  {[-420, -120, 180, 480, 780, 1080, 1380].map((x) => <path key={x} d={fuge(x)} stroke={SPIND2} strokeWidth={5} />)}
  <path d={`M -1200 ${TH} H 2300`} stroke={K} strokeWidth={4} />
  <path d="M -300 1080 H -60 M 520 1226 H 640 M 900 1352 H 1090 M 20 1310 H 170 M 420 1800 H 690" stroke={G} strokeWidth={2} strokeLinecap="round" />
</g>;
// Vordergrund auf dem Tisch: Tablett, Collegeblock, ein Handy, das ständig neue Nachrichten zeigt
export const Vorn: React.FC<{u: number; bild: React.ReactNode}> = ({u, bild}) => { const q = ((u * 12) % 1 + 1) % 1, an = q < 0.62 ? 1 : 0.12, sum = q < 0.16 ? Math.sin(q * 400) * 3 : 0; return <g stroke={K} strokeLinejoin="round" strokeLinecap="round">
  <g transform="translate(168 1580)">
    <path d="M -236 -96 C -238 -112 -226 -120 -210 -120 H 176 C 194 -120 206 -112 212 -96 L 262 118 C 266 142 254 152 232 152 H -262 C -284 152 -296 142 -292 118 Z" fill="#B9AF9E" strokeWidth={6} /><path d="M -204 -88 H 176 L 218 112 H -250 Z" fill="#CFC6B5" strokeWidth={3} />
    <ellipse cx={-66} cy={16} rx={138} ry={74} fill={P} strokeWidth={5} /><ellipse cx={-66} cy={12} rx={98} ry={48} fill="none" strokeWidth={2.4} />
    <path d="M -128 8 C -130 -50 -92 -72 -60 -72 C -22 -72 0 -48 2 -18 C -14 -26 -26 -10 -20 6 Z" fill="#CDBFA6" strokeWidth={4.6} /><path d="M -132 10 C -108 20 -96 2 -74 14 C -56 22 -44 4 -20 12" fill="none" strokeWidth={7} /><path d="M -128 20 C -92 36 -44 36 -18 18 L -20 32 C -54 48 -104 48 -126 32 Z" fill="#CDBFA6" strokeWidth={4.4} />
    {[[-92, -48], [-70, -56], [-48, -50], [-60, -38]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} l 6 3`} strokeWidth={3} />)}
    <path d="M 118 -60 L 142 92" strokeWidth={9} /><path d="M 104 -64 L 110 -28 C 112 -16 132 -18 130 -32 L 126 -68 M 115 -66 L 118 -34" fill="none" strokeWidth={4} />
    {[[40, 78], [58, 70], [30, 92]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill={K} stroke="none" />)}
  </g>
  <g transform="translate(900 1590) rotate(7)">
    <path d="M -168 -150 H 190 L 236 190 H -186 Z" fill={P} strokeWidth={5} />{Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-150 - i * 1.6} ${-116 + i * 34} H ${190 + i * 4.4}`} stroke={G} strokeWidth={1.8} />)}
    {Array.from({length: 11}, (_, i) => <path key={i} d={`M ${-162 + i * 34} -140 v -22 c 0 -10 13 -10 13 0 v 14`} fill="none" strokeWidth={3} />)}
    <path d="M -110 -84 c 20 -14 34 12 52 -4 c 16 -12 30 10 52 -2 M -112 -48 c 26 -14 40 10 64 -4 M -104 -14 c 20 -12 44 10 70 -2" fill="none" strokeWidth={3.4} />
    <path d="M 70 40 c -34 -40 20 -62 30 -28 c 14 -32 62 -8 28 30 l -30 32 Z" fill="none" strokeWidth={4} /><path d="M -110 96 L 96 122" stroke={K} strokeWidth={15} /><path d="M -110 96 L 96 122" stroke={G} strokeWidth={8} /><path d="M 96 122 l 20 2" strokeWidth={5} />
  </g>
  <g transform={`translate(${n2(532 + sum)} 1606) rotate(${n2(-9 + sum * 0.25)})`}>
    <path d="M -84 -150 C -84 -166 -76 -172 -62 -172 H 62 C 76 -172 84 -166 84 -150 L 96 150 C 97 168 88 176 72 176 H -72 C -88 176 -97 168 -96 150 Z" fill={K} strokeWidth={5} /><path d="M -74 -158 H 74 L 85 162 H -85 Z" fill="#F3EEE4" opacity={an} stroke="none" />
    <g opacity={an}><rect x={-62} y={-112} width={124} height={26} rx={8} fill="#CFC6B5" stroke="none" /><g transform={`translate(0 24) scale(${n2(1 + 0.12 * Math.exp(-q * 14) * Math.cos(q * 60))})`}>{bild}</g></g>
  </g>
</g>; };
export const Becher: React.FC<{x: number; y: number; s?: number; wackel?: number}> = ({x, y, s = 1, wackel = 0}) => <g transform={`translate(${x} ${y}) rotate(${n2(wackel)}) scale(${s})`} stroke={K} strokeLinejoin="round">
  <path d="M 8 -118 L 22 -186 L 50 -194" fill="none" strokeWidth={13} strokeLinecap="round" /><path d="M 8 -118 L 22 -186 L 50 -194" fill="none" stroke={P} strokeWidth={6} strokeLinecap="round" />
  <path d="M -42 -112 H 42 L 32 0 C 20 7 -20 7 -32 0 Z" fill={P} strokeWidth={4.6} /><path d="M -39 -78 H 39 L 35 -34 H -35 Z" fill={G} strokeWidth={3} /><path d="M -48 -126 H 48 V -111 H -48 Z" fill={P} strokeWidth={4.4} />
</g>;
export const Pommes: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={K} strokeLinejoin="round">
  {[[-44, -18, -66], [-28, -8, -84], [-12, 4, -74], [4, -5, -90], [20, 9, -78], [35, 16, -68], [-20, 12, -62], [12, -14, -64]].map(([a, r, h], i) => <rect key={i} x={a} y={h} width={13} height={70} rx={2} fill={P} strokeWidth={3} transform={`rotate(${r} ${a + 6} -10)`} />)}
  <path d="M -66 -34 C -40 -22 40 -22 66 -34 L 52 12 C 30 20 -30 20 -52 12 Z" fill={G} strokeWidth={4.6} /><path d="M -50 -8 C -30 0 30 0 50 -8" fill="none" strokeWidth={2.4} />
</g>;
// Lachsmiley in Tusche. weg 0..1: das Lachen fällt aus
export const Lacher: React.FC<{x?: number; y?: number; r?: number; dreh?: number; farbe?: string; f?: number}> = ({x = 0, y = 0, r = 100, dreh = 0, farbe = P, f = 0}) => { const w = Math.sin(f * 0.75) * 4; return <g transform={`translate(${n2(x)} ${n2(y)}) rotate(${n2(dreh + w)}) scale(${n2(r) / 100})`} strokeLinecap="round" strokeLinejoin="round">
  <circle r={100} fill={farbe} stroke={K} strokeWidth={8} /><path d="M -62 -22 C -52 -48 -28 -48 -18 -22 M 62 -22 C 52 -48 28 -48 18 -22" fill="none" stroke={K} strokeWidth={10} />
  <path d="M -56 10 C -20 20 20 20 56 10 C 54 62 26 78 0 78 C -26 78 -54 62 -56 10 Z" fill={K} /><path d="M -48 15 C -18 23 18 23 48 15 L 45 31 C 18 38 -18 38 -45 31 Z" fill={farbe} /><path d="M -28 66 C -14 52 14 52 28 66 C 14 76 -14 76 -28 66 Z" fill={G} />
  {[-1, 1].map((s) => <path key={s} transform={`scale(${s} 1)`} d="M 66 -14 C 104 -6 118 22 104 40 C 88 52 68 36 66 -14 Z" fill={farbe} stroke={K} strokeWidth={6} />)}
</g>; };

// Zimmer bei Nacht. warm 0/1 nur Möbelunterschied (links "du", rechts "er"), licht 0..1 Handylicht im Raum
export const NACHT = '#3B352D', NACHT2 = '#1D1A16';
export const Zimmer: React.FC<{t: number; art?: 'er' | 'du'; licht?: number; cx?: number}> = ({t, art = 'er', licht = 1, cx = 540}) => { const auto = ((t * 0.34 + (art === 'er' ? 0.15 : 0.6)) % 1 + 1) % 1, ax = -500 + auto * 2200, hell = hexMix(NACHT, G, 0.22), id = 'zi' + art; return <g>
  <rect x={-900} y={-600} width={2900} height={3200} fill={NACHT} />
  <defs><radialGradient id={id} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#F3EEE4" stopOpacity={0.42} /><stop offset="55%" stopColor="#F3EEE4" stopOpacity={0.12} /><stop offset="100%" stopColor="#F3EEE4" stopOpacity={0} /></radialGradient></defs>
  <path d={`M ${n2(ax)} -100 L ${n2(ax + 210)} -100 L ${n2(ax + 60)} 1100 L ${n2(ax - 250)} 1100 Z`} fill={P} opacity={0.07} />
  {/* Fenster mit Mond */}
  <g transform={`translate(${art === 'er' ? cx + 170 : cx - 420} 250)`}><rect width={250} height={330} fill="#4E473D" stroke={hell} strokeWidth={8} /><circle cx={art === 'er' ? 172 : 84} cy={92} r={34} fill="#EDE6D9" /><path d={`M 125 0 V 330 M 0 165 H 250`} stroke={hell} strokeWidth={7} />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={24 + (i * 67) % 214} cy={26 + (i * 97) % 280} r={2.6} fill={P} opacity={0.35 + 0.45 * Math.abs(Math.sin(t * 1.7 + i * 1.9))} />)}</g>
  {/* Regal und Poster */}
  {art === 'er' ? <g transform={`translate(${cx - 420} 330)`} stroke={hell} strokeWidth={6}><path d="M 0 150 H 270" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={14 + i * 34} y={150 - [96, 110, 84, 104, 92][i]} width={28} height={[96, 110, 84, 104, 92][i]} fill="#554D42" />)}<circle cx={226} cy={118} r={30} fill="#554D42" /></g>
    : <g transform={`translate(${cx + 90} 260) rotate(2)`} stroke={hell} strokeWidth={6}><rect width={210} height={290} fill="#554D42" /><path d="M 40 210 L 90 110 L 125 170 L 150 130 L 178 210 Z" fill={hell} /></g>}
  {/* Kopfteil und Kissen */}
  <path d={`M ${cx - 460} 1300 V 800 C ${cx - 460} 720 ${cx - 400} 700 ${cx - 330} 700 H ${cx + 330} C ${cx + 400} 700 ${cx + 460} 720 ${cx + 460} 800 V 1300 Z`} fill="#4A4339" stroke={hell} strokeWidth={6} />
  <path d={`M ${cx - 330} 1080 C ${cx - 380} 900 ${cx - 330} 800 ${cx - 220} 810 C ${cx - 60} 786 ${cx + 80} 790 ${cx + 220} 810 C ${cx + 330} 800 ${cx + 380} 900 ${cx + 330} 1080 Z`} fill="#7D7364" stroke={hell} strokeWidth={5} />
  <ellipse cx={cx + 90} cy={900} rx={560} ry={620} fill={`url(#${id})`} opacity={licht} />
</g>; };
export const Decke: React.FC<{cx?: number; f?: number; art?: string; licht?: number}> = ({cx = 540, f = 0, art = 'er', licht = 1}) => { const a = 6 * Math.sin(f / 20), er = art === 'er', grund = er ? '#6F6557' : '#5F564A', karo = er ? '#8D816F' : '#776C5D', id = 'dk' + art, w = (y: number) => 9 * Math.sin(f / 26 + y / 170);
  const pf = `M ${cx - 720} ${1068 + a} C ${cx - 380} ${1006 + a} ${cx - 200} ${1046 + a} ${cx} ${1036 + a} C ${cx + 220} ${1030 + a} ${cx + 420} ${1004 + a} ${cx + 720} ${1070 + a} V 2400 H ${cx - 720} Z`;
  return <g><defs><clipPath id={id}><path d={pf} /></clipPath><radialGradient id={id + 'l'}><stop offset="0%" stopColor="#F3EEE4" stopOpacity={0.5} /><stop offset="100%" stopColor="#F3EEE4" stopOpacity={0} /></radialGradient></defs>
    <path d={pf} fill={grund} />
    <g clipPath={`url(#${id})`}>
      {Array.from({length: 11}, (_, i) => { const x = (i - 5) * 128, br = (y: number) => cx + x * (1 + (y - 1000) / 1500) + w(y + i * 90); return <path key={i} d={`M ${n2(br(980))} 980 C ${n2(br(1250))} 1250 ${n2(br(1550))} 1550 ${n2(br(2100))} 2100`} fill="none" stroke={karo} strokeWidth={i % 2 ? 26 : 8} opacity={0.75} />; })}
      {[1130, 1270, 1430, 1620, 1850].map((y, i) => <path key={y} d={`M ${cx - 760} ${n2(y + 20 + w(y))} C ${cx - 300} ${n2(y - 34 + w(y + 80))} ${cx + 260} ${n2(y + 36 - w(y))} ${cx + 760} ${n2(y - 10 + w(y))}`} fill="none" stroke={karo} strokeWidth={i % 2 ? 26 : 8} opacity={0.75} />)}
      <path d={`M ${cx - 330} 1110 C ${cx - 250} 1230 ${cx - 250} 1420 ${cx - 330} 1700 M ${cx + 330} 1100 C ${cx + 230} 1240 ${cx + 250} 1480 ${cx + 350} 1690 M ${cx - 40} 1260 C ${cx + 10} 1420 ${cx - 30} 1580 ${cx + 30} 1780`} fill="none" stroke={K} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      <ellipse cx={cx + 110} cy={1070} rx={420} ry={330} fill={`url(#${id}l)`} opacity={licht} />
    </g>
    <path d={pf} fill="none" stroke={K} strokeWidth={6} /></g>; };
void R;
