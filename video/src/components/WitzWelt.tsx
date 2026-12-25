// Orte für Paket 41 "Ich hab keine Vorurteile.": Weihnachtsstube, Auto von vorn, Weihnachtsmarkt, Nachrichtenkarten, Mandelstand.
// Regel des Videos: Echtes ist Tusche. Was sich nur dein Kopf ausmalt, zieht der Rotstift (Kopfkino).
import React from 'react';
import {staticFile} from 'remotion';
import {noise2D} from '@remotion/noise';
import {getLength, getPointAtLength} from '@remotion/paths';
import {F} from '../theme';
import {SW} from './SchonWelt';
import {hexMix} from './Realfiguren';
import {AutoHeckG} from './AutoWelt';
import {Mensch} from './WitzFiguren';
import LAGE from './familieEbenen.json';
const {papier: P, tusche: K, grau: G, rot: R} = SW;
const n2 = (v: number) => +v.toFixed(2);
const cl = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
type Pt = [number, number];
export const TH = 1040, TV = 1252;
const WAND = '#E9E1D3', DUNKEL = '#4A453E', NACHT = '#26221D';
const T: React.FC<{x: number; y: number; g: number; c?: string; w?: number; ls?: number; children: React.ReactNode; anker?: 'middle' | 'start'}> = ({x, y, g, c = K, w = 800, ls = -1, anker = 'middle', children}) => <text x={x} y={y} textAnchor={anker} fontFamily={F.sans} fontWeight={w} fontSize={g} letterSpacing={ls} fill={c} stroke="none">{children}</text>;

// ---------- Rotstift: zeichnet sich selbst, die Linie lebt wie Buntstift ----------
export const Stift: React.FC<{d: string; p: number; w?: number; t?: number; k?: number; c?: string; o?: number}> = ({d, p, w = 9, t = 0, k = 0, c = R, o = 1}) => { if (p <= 0.004) return null; const b = Math.floor(t * 10) + k * 7, j = (a: number) => n2(1.7 * noise2D('st', b, a)); return <g fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round" opacity={o}>
  <path d={d} pathLength={1} strokeDasharray={p >= 1 ? undefined : `${n2(p * 1000) / 1000} 2`} strokeWidth={w} transform={`translate(${j(1)} ${j(2)})`} /><path d={d} pathLength={1} strokeDasharray={p >= 1 ? undefined : `${n2(p * 1000) / 1000} 2`} strokeWidth={w * 0.45} transform={`translate(${n2(j(3) * 1.6 + 2)} ${n2(j(4) * 1.6 - 2)})`} /></g>; };
export const spitzeBei = (d: string, p: number): Pt => { const L = getLength(d), q = getPointAtLength(d, L * cl(p)); return q ? [q.x, q.y] : [0, 0]; };
// der Stift selbst, Spitze im Ursprung
export const Buntstift: React.FC<{x: number; y: number; w?: number; s?: number}> = ({x, y, w = 34, s = 1}) => <g transform={`translate(${n2(x)} ${n2(y)}) rotate(${n2(w)}) scale(${s})`} stroke={K} strokeWidth={6} strokeLinejoin="round"><path d="M 0 0 L -30 -86 H 30 Z" fill={P} /><path d="M 0 0 L -10 -29 H 10 Z" fill={R} /><path d="M -30 -86 Q -20 -100 -10 -86 Q 0 -100 10 -86 Q 20 -100 30 -86 V -470 H -30 Z" fill={R} /><path d="M -10 -92 V -470 M 11 -92 V -470" strokeWidth={3.4} /><path d="M -30 -470 V -500 H 30 V -470 Z" fill={G} /></g>;

// ---------- Stube ----------
type Bn = keyof typeof LAGE;
const Ding: React.FC<{n: Bn; x: number; y: number; s?: number; sx?: number}> = ({n, x, y, s = 1, sx = 1}) => { const [, , w, h] = LAGE[n]; return <image href={staticFile(`ep-familie/flach/${n}.webp`)} x={-w / 2} y={-h} width={w} height={h} transform={`translate(${n2(x)} ${n2(y)}) scale(${n2(s * sx)} ${n2(s)})`} />; };
const Birne: React.FC<{x: number; y: number; an: number; s?: number; r?: number}> = ({x, y, an, s = 1, r = 0}) => <g transform={`translate(${n2(x)} ${n2(y)}) rotate(${n2(r)}) scale(${s})`}><path d="M -6 0 H 6 V 9 H -6 Z" fill={K} /><path d="M -9 9 C -15 24 -8 38 0 41 C 8 38 15 24 9 9 Z" fill={an > 0.5 ? '#FFFBEF' : G} stroke={K} strokeWidth={3.6} />{an > 0.5 && <path d="M -22 20 l -8 -3 M 22 20 l 8 -3 M -16 42 l -6 7 M 16 42 l 6 7" stroke={K} strokeWidth={2.6} strokeLinecap="round" />}</g>;
const Kette: React.FC<{x0: number; x1: number; y: number; h: number; n: number; t: number; k?: number; s?: number; c?: string}> = ({x0, x1, y, h, n, t, k = 0, s = 1, c = K}) => { const q = (u: number): Pt => [mix(x0, x1, u), y + 4 * h * u * (1 - u) + 3 * Math.sin(t * 1.3 + u * 6 + k)]; return <g><path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${n2(y + 2 * h + 6 * Math.sin(t * 1.3 + 3 + k))} ${x1} ${y}`} fill="none" stroke={c} strokeWidth={4 * s} />{Array.from({length: n}, (_, i) => { const u = (i + 0.7) / (n + 0.4), [x, yy] = q(u); return <Birne key={i} x={x} y={yy} s={s} an={(Math.floor(t * 2.2) + i + k) % 3 ? 1 : 0} r={5 * Math.sin(t * 1.7 + i)} />; })}</g>; };
const ETAGEN: [number, number, number][] = [[-560, 96, 150], [-450, 146, 170], [-320, 200, 190], [-170, 254, 190]]; // y oben, halbe Breite, Höhe
const Baum: React.FC<{x: number; y: number; s?: number; t: number; c?: string; dunkel?: boolean}> = ({x, y, s = 1, t, c = '#7A7266', dunkel}) => <g transform={`translate(${x} ${y}) scale(${s}) rotate(${n2(0.4 * Math.sin(t * 0.9))})`} strokeLinejoin="round" strokeLinecap="round">
  <path d="M -26 -10 H 26 V 60 H -26 Z" fill={DUNKEL} stroke={K} strokeWidth={6} />
  {[...ETAGEN].reverse().map(([o, b, h], i) => { const n = 7, u = Array.from({length: n + 1}, (_, j) => { const q = j / n; return [mix(b, -b, q), o + h - 20 * Math.sin(Math.PI * q) * -1] as Pt; }), zack = u.slice(1).map((p, j) => `Q ${n2((p[0] + u[j][0]) / 2 + 4)} ${n2((p[1] + u[j][1]) / 2 - 26)} ${n2(p[0])} ${n2(p[1])}`).join(' '); return <g key={i}><path d={`M 0 ${o - 30} Q ${b * 0.3} ${o + h * 0.62} ${b} ${o + h} ${zack} Q ${-b * 0.3} ${o + h * 0.62} 0 ${o - 30} Z`} fill={c} stroke={K} strokeWidth={6} />
    <path d={Array.from({length: 16}, (_, j) => { const v = 0.3 + 0.62 * ((j * 0.37) % 1), w = (((j * 0.61) % 1) - 0.5) * 1.5 * b * v; return `M ${n2(w)} ${n2(o + h * v)} l ${n2(w * 0.07)} 16`; }).join(' ')} stroke={K} strokeWidth={3} opacity={0.7} /></g>; })}
  {ETAGEN.map(([o, b, h], i) => <path key={i} d={`M ${n2(-b * 0.55)} ${n2(o + h * 0.52)} Q 0 ${n2(o + h * 0.98)} ${n2(b * 0.62)} ${n2(o + h * 0.6)}`} fill="none" stroke={P} strokeWidth={5} />)}
  {([[-40, -470], [36, -420], [-86, -330], [20, -300], [96, -345], [-150, -170], [-40, -200], [70, -170], [150, -205], [-180, -20], [-70, -40], [40, -30], [176, -30]] as Pt[]).map(([a, b], i) => dunkel ? <circle key={i} cx={a} cy={b} r={(Math.floor(t * 2.4) + i) % 3 ? 11 : 6} fill={P} /> : <g key={i} transform={`translate(${a} ${b}) rotate(${n2(5 * Math.sin(t * 1.8 + i))})`}><path d="M 0 -16 V -8" stroke={K} strokeWidth={3} /><circle cy={8} r={17} fill={i % 3 === 0 ? P : i % 3 === 1 ? '#CFC6B5' : DUNKEL} stroke={K} strokeWidth={4} /><path d="M -8 3 q 3 -6 8 -6" stroke={i % 3 === 2 ? P : K} strokeWidth={2.6} fill="none" /></g>)}
  <path transform={`translate(0 -606) scale(${n2(1 + 0.04 * Math.sin(t * 5))})`} d="M 0 -48 L 13 -15 L 48 -13 L 20 9 L 30 43 L 0 23 L -30 43 L -20 9 L -48 -13 L -13 -15 Z" fill={P} stroke={K} strokeWidth={6} />
</g>;
const Fenster: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => <g transform={`translate(${x} ${y})`} stroke={K} strokeLinejoin="round"><rect x={-14} y={-14} width={328} height={428} fill={P} strokeWidth={6} /><rect width={300} height={400} fill={NACHT} strokeWidth={5} /><clipPath id="wfe"><rect width={300} height={400} /></clipPath><g clipPath="url(#wfe)" stroke="none">{Array.from({length: 26}, (_, i) => { const v = 60 + (i % 5) * 16, yy = ((i * 97) % 430 + t * v) % 430 - 15; return <circle key={i} cx={n2(((i * 71) % 300) + 9 * Math.sin(t + i))} cy={n2(yy)} r={3 + (i % 3) * 1.6} fill={P} />; })}<path d="M 0 400 V 366 Q 80 340 160 364 T 300 356 V 400 Z" fill={P} /></g><path d="M 150 0 V 400 M 0 180 H 300" strokeWidth={11} stroke={P} /><path d="M 145 0 V 400 M 155 0 V 400 M 0 175 H 300 M 0 185 H 300" strokeWidth={3} /><path d="M -34 414 H 334 V 442 H -34 Z" fill={P} strokeWidth={5} /></g>;
const Bild: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s}) rotate(-1.5)`} stroke={K} strokeLinejoin="round"><rect width={150} height={186} fill={G} strokeWidth={6} /><rect x={20} y={20} width={110} height={146} fill={P} strokeWidth={4} /><path d="M 32 164 C 32 124 50 116 62 116 C 76 116 88 124 90 164 Z M 78 164 C 78 132 92 124 102 124 C 114 124 122 134 124 164 Z" fill={DUNKEL} strokeWidth={3} /><circle cx={61} cy={92} r={18} fill={P} strokeWidth={4} /><circle cx={102} cy={104} r={14} fill={P} strokeWidth={4} /></g>;
export const Stube: React.FC<{t: number}> = ({t}) => <g>
  <rect x={-1600} y={-1200} width={4400} height={2400} fill={P} /><path d="M -1600 820 H 2800 V 1200 H -1600 Z" fill={WAND} /><path d="M -1600 820 H 2800" stroke={K} strokeWidth={4} /><path d="M -1600 836 H 2800" stroke={K} strokeWidth={2.4} />
  <Bild x={-420} y={360} /><Bild x={640} y={318} s={0.8} /><Fenster x={1120} y={280} t={t} /><Bild x={1640} y={360} s={0.9} />
  <Baum x={176} y={1010} s={1.02} t={t} />
  {([[-300, -340, 1], [250, -350, 1.2], [655, 70, 0.9], [1010, -345, 1.25], [1450, 40, 1]] as [number, number, number][]).map(([x, y, s], i) => <g key={i} transform={`translate(${x} -1200) rotate(${n2(0.7 * Math.sin(t * 0.8 + i))})`}><path d={`M 0 0 V ${1200 + y - 60 * s}`} stroke={K} strokeWidth={3.4} /><g transform={`translate(0 ${1200 + y}) scale(${s})`}><path d="M 0 -84 L 14 -26 L 60 -60 L 30 -14 L 84 0 L 30 14 L 60 60 L 14 26 L 0 84 L -14 26 L -60 60 L -30 14 L -84 0 L -30 -14 L -60 -60 L -14 -26 Z" fill={i % 2 ? '#CFC6B5' : '#FFFBEF'} stroke={K} strokeWidth={5} strokeLinejoin="round" /><path d="M 0 -84 V 84 M -84 0 H 84 M -60 -60 L 60 60 M 60 -60 L -60 60" stroke={K} strokeWidth={2.4} /></g></g>)}
  <Kette x0={-900} x1={560} y={-190} h={90} n={13} t={t} k={3} /><Kette x0={560} x1={2100} y={-190} h={90} n={13} t={t} k={4} />
  <Kette x0={-760} x1={300} y={176} h={78} n={11} t={t} /><Kette x0={300} x1={1080} y={176} h={74} n={9} t={t} k={2} /><Kette x0={1080} x1={1940} y={176} h={70} n={9} t={t} k={1} />
</g>;
const Kerze: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => { const w = Math.sin(t * 7 + x) * 2.4 + Math.sin(t * 13) * 1.2; return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={K} strokeLinejoin="round"><ellipse cy={0} rx={40} ry={11} fill={G} strokeWidth={4.4} /><path d="M -17 -2 V -128 Q -8 -134 0 -130 Q 10 -136 17 -126 V -2 Z" fill={P} strokeWidth={5} /><path d="M -17 -126 q 4 22 8 6 q 3 -8 7 4" fill="none" strokeWidth={3} /><path d="M 0 -130 V -144" strokeWidth={4} /><path d={`M 0 -140 C -15 -156 ${n2(-9 + w)} -176 ${n2(w * 1.6)} -194 C ${n2(12 + w)} -174 14 -156 0 -140 Z`} fill="#FFFBEF" strokeWidth={4.4} /></g>; };
const dampf = (x: number, y: number, t: number, k: number, h = 130, c = P) => <path key={k} d={`M ${x} ${y} C ${n2(x + 20 * Math.sin(t * 1.9 + k))} ${y - h * 0.3} ${n2(x - 22 * Math.sin(t * 1.9 + k))} ${y - h * 0.6} ${n2(x + 12 * Math.sin(t * 1.9 + k + 1))} ${y - h}`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" opacity={0.85} strokeDasharray="46 26" strokeDashoffset={n2(t * 60)} />;
// Tisch: Platte, Decke mit Sternen und das Essen aus Paket 38
export const Tafel: React.FC<{t: number}> = ({t}) => <g>
  <path d={`M -1600 ${TH} H 2800 V ${TV} H -1600 Z`} fill={P} /><path d={`M -1600 ${TH} H 2800`} stroke={K} strokeWidth={5} />
  <path d={`M -1600 ${TV} H 2800 V 2700 H -1600 Z`} fill="#DCD3C3" /><path d={`M -1600 ${TV} H 2800`} stroke={K} strokeWidth={6} />
  {Array.from({length: 24}, (_, i) => { const x = -1520 + i * 180 + 24 * noise2D('fa', i, 1); return <path key={i} d={`M ${n2(x)} ${TV + 14} C ${n2(x - 14)} ${TV + 220} ${n2(x + 22)} ${TV + 520} ${n2(x - 8)} 2300`} stroke={K} strokeWidth={3} fill="none" opacity={0.55} />; })}
  {Array.from({length: 48}, (_, i) => <path key={i} transform={`translate(${-1450 + (i % 24) * 180 + (i > 23 ? 60 : 0)} ${i > 23 ? 1660 : 1420}) scale(0.9)`} d="M 0 -20 L 5 -6 L 20 -6 L 8 3 L 13 18 L 0 9 L -13 18 L -8 3 L -20 -6 L -5 -6 Z" fill={P} />)}
</g>;
export const Essen: React.FC<{t: number; stoss?: [number, number][]; ohne?: string[]}> = ({t, stoss = [], ohne = []}) => { const h = (i: number) => stoss.reduce((m, [a, st]) => { const d = t - a; return d < 0 || d > 1.2 ? m : [m[0] - st * 58 * Math.abs(Math.sin(d * (11 + (i % 3)))) * Math.exp(-6.5 * d), m[1] + st * 11 * Math.sin(d * 19 + i * 2) * Math.exp(-5 * d)] as Pt; }, [0, 0] as Pt);
  const Hu: React.FC<{i: number; x: number; y: number; children: React.ReactNode}> = ({i, x, y, children}) => { const [dy, r] = h(i); return <g transform={`translate(0 ${n2(dy)}) rotate(${n2(r)} ${x} ${y})`}>{children}</g>; };
  return <g>{([['braten', -250, 1196, 0.86, 1], ['rotkohl', 672, 1204, 0.8, 1], ['kloesse', 1240, 1212, 0.82, 1], ['glas', 760, 1150, 0.72, 1], ['glas', 20, 1160, 0.72, 1], ['sosse', 1700, 1200, 1, 1], ['zweig', 1000, 1232, 0.8, 1], ['zweig', -20, 1236, 0.8, -1]] as [Bn, number, number, number, number][]).map(([n, x, y, q, sx], i) => ohne.includes(n + x) ? null : <Hu key={i} i={i} x={x} y={y}><Ding n={n} x={x} y={y} s={q} sx={sx} /></Hu>)}
    <Hu i={2} x={196} y={1130}><Kerze x={196} y={1130} t={t} s={0.95} /></Hu><Hu i={4} x={1428} y={1118}><Kerze x={1428} y={1118} t={t} s={0.95} /></Hu></g>; };

// ---------- Schnee, Sekunden ----------
export const Flocken: React.FC<{t: number; n?: number; v?: number; wind?: number; r?: number; h?: number}> = ({t, n = 60, v = 190, wind = 34, r = 4, h = 1980}) => <g fill={P}>{Array.from({length: n}, (_, i) => { const g = 0.6 + ((i * 37) % 80) / 100, y = (((i * 383) % h) + t * v * g) % h - 30, x = ((((i * 541) % 1240) + wind * t * g + 24 * Math.sin(t * 1.2 + i)) % 1240 + 1240) % 1240 - 80; return <circle key={i} cx={n2(x)} cy={n2(y)} r={n2(r * g * 1.3)} />; })}</g>;

// ---------- Weihnachtsmarkt. Echtes in Tusche ----------
const BUDE_C = '#A79F92';
const Bude: React.FC<{x: number; y: number; s?: number; name: string; t: number; k?: number}> = ({x, y, s = 1, name, t, k = 0}) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={K} strokeLinejoin="round">
  <rect x={-170} y={-300} width={340} height={300} fill={BUDE_C} strokeWidth={6} /><rect x={-146} y={-232} width={292} height={134} fill="#FFF8E8" strokeWidth={5} />
  <g stroke="none" fill={DUNKEL}><path d={`M ${n2(-52 + 5 * Math.sin(t * 1.6 + k))} -98 C -58 -150 -40 -160 -22 -162 C 0 -158 14 -150 10 -98 Z`} /><circle cx={n2(-21 + 5 * Math.sin(t * 1.6 + k))} cy={-182} r={21} /></g>
  {[-104, 66, 112].map((q, i) => <g key={i} transform={`translate(${q} -230) rotate(${n2(7 * Math.sin(t * 1.9 + i + k))})`}><path d="M 0 0 V 18" strokeWidth={3} /><path d="M 0 58 C -30 34 -22 14 -8 16 C -3 17 0 21 0 25 C 0 21 3 17 8 16 C 22 14 30 34 0 58 Z" fill={G} strokeWidth={4} /></g>)}
  <path d="M -186 -98 H 186 V -72 H -186 Z" fill={P} strokeWidth={5} />{[-140, -84, -28, 28, 84, 140].map((q) => <path key={q} d={`M ${q} -70 V -2`} strokeWidth={3} />)}
  <path d="M -214 -296 L -150 -400 H 150 L 214 -296 Z" fill={P} strokeWidth={6} /><path d="M -214 -296 q 18 26 36 0 q 18 20 36 0 q 18 28 36 0 q 18 20 36 0 q 18 26 36 0 q 18 20 36 0 q 18 26 36 0 q 18 20 36 0 q 18 26 36 0 q 18 20 36 0 q 18 22 34 0 q 18 20 34 0" fill={P} strokeWidth={5} />
  <rect x={-146} y={-376} width={292} height={62} rx={8} fill={K} strokeWidth={0} /><T x={0} y={-332} g={name.length > 9 ? 33 : 42} c={P} ls={0}>{name}</T>
</g>;
export const TOR_Y = 1010;
const LEUTE: {x: number; y: number; s: number; art: number; d: 1 | -1; b?: boolean; h?: boolean; g?: number}[] = [
  {x: 330, y: 930, s: 0.5, art: 1, d: 1, h: true}, {x: 420, y: 926, s: 0.5, art: 2, d: -1, b: true}, {x: 500, y: 934, s: 0.52, art: 3, d: 1, h: true}, {x: 590, y: 928, s: 0.5, art: 4, d: -1}, {x: 670, y: 932, s: 0.5, art: 0, d: 1, b: true}, {x: 745, y: 928, s: 0.5, art: 1, d: -1, h: true},
  {x: 262, y: 984, s: 0.66, art: 0, d: 1, b: true}, {x: 352, y: 990, s: 0.66, art: 4, d: -1, b: true}, {x: 442, y: 986, s: 0.64, art: 5, d: 1}, {x: 500, y: 992, s: 0.66, art: 1, d: -1}, {x: 600, y: 990, s: 0.66, art: 2, d: 1, b: true}, {x: 700, y: 988, s: 0.66, art: 3, d: -1}, {x: 800, y: 992, s: 0.66, art: 0, d: -1, b: true},
  {x: 60, y: 1066, s: 0.84, art: 3, d: 1, b: true}, {x: 156, y: 1072, s: 0.84, art: 1, d: -1, b: true}, {x: 926, y: 1070, s: 0.84, art: 2, d: 1, h: true}, {x: 1026, y: 1068, s: 0.84, art: 4, d: -1, b: true}];
export type AutoLage = {x: number; y: number; s: number; blinker?: number; bremse?: number};
export const PARK: Pt = [905, 1196];
export const Markt: React.FC<{t: number; auto?: AutoLage; kino?: number; schnee?: boolean; ohneTor?: boolean; abdunkeln?: number; flucht?: number}> = ({t, auto, kino = 0, schnee = true, abdunkeln = 0, flucht = 0}) => <g>
  <rect x={-900} y={-900} width={2900} height={3400} fill={NACHT} />
  <path d="M -900 760 L -700 690 L -620 740 L -480 640 L -330 730 L -180 660 L -40 720 L 120 650 L 300 720 L 470 660 L 640 730 L 800 650 L 960 720 L 1120 650 L 1300 730 L 1500 660 L 2000 740 V 1000 H -900 Z" fill="#3B352D" />
  <Baum x={540} y={930} s={1.02} t={t} c="#5D564B" dunkel />
  <path d="M -900 900 C -200 880 1200 880 2000 900 V 2500 H -900 Z" fill="#CFC6B5" /><path d="M -900 900 C -200 880 1200 880 2000 900" stroke={K} strokeWidth={4} fill="none" />
  <Bude x={140} y={930} s={0.94} name="GLÜHWEIN" t={t} /><Bude x={944} y={930} s={0.94} name="MANDELN" t={t} k={2} /><Bude x={-320} y={980} s={1.1} name="BRATWURST" t={t} k={1} /><Bude x={1400} y={980} s={1.1} name="CRÊPES" t={t} k={3} />
  <path d={`M 292 ${TOR_Y + 14} H 788 L 1500 2500 H -420 Z`} fill="#8E8475" stroke={K} strokeWidth={5} /><path d={`M 540 ${TOR_Y + 40} V 2500`} stroke={P} strokeWidth={9} strokeDasharray="40 46" strokeDashoffset={0} opacity={0.75} />
  <path d={`M 330 1100 C 200 1360 60 1700 -120 2100 M 760 1110 C 880 1360 1010 1700 1200 2100`} stroke={K} strokeWidth={3} opacity={0.5} fill="none" />
  {LEUTE.map((l, i) => <Mensch key={i} x={l.x} y={l.y} s={l.s} art={l.art} dreh={l.d} becher={l.b} hinten={l.h} t={t} k={i} nacht={l.y < 950 ? 0.3 : 0} />)}
  {([[-160, 1090, 0.62, 1, 1, 105], [-330, 1100, 0.6, 5, 1, 118], [1210, 1096, 0.62, 4, -1, 98]] as number[][]).map(([x, y, s, a, d, v], i) => <Mensch key={'g' + i} x={d > 0 ? ((x + v * t + 400) % 900) - 400 : 1500 - ((1500 - x + v * t) % 700)} y={y} s={s} art={a} dreh={d as 1 | -1} geht={1} t={t} k={i + 20} />)}
  {/* Tor */}
  <g stroke={K} strokeLinejoin="round">{[196, 884].map((x) => <g key={x}><path d={`M ${x - 24} ${TOR_Y + 10} V 520 H ${x + 24} V ${TOR_Y + 10} Z`} fill={DUNKEL} strokeWidth={6} /><path d={`M ${x - 34} ${TOR_Y + 14} H ${x + 34} V ${TOR_Y - 20} H ${x - 34} Z`} fill={P} strokeWidth={5} /></g>)}
    <path d="M 130 560 Q 540 440 950 560 V 676 Q 540 556 130 676 Z" fill={P} strokeWidth={7} /></g>
  <defs><path id="torb" d="M 130 648 Q 540 528 950 648" /></defs><text fontFamily={F.sans} fontWeight={800} fontSize={76} letterSpacing={-1} fill={K} textAnchor="middle"><textPath href="#torb" startOffset="50%">WEIHNACHTSMARKT</textPath></text>
  {Array.from({length: 13}, (_, i) => { const u = i / 12, x = mix(140, 940, u), y = 560 - 240 * u * (1 - u) - 14; return <circle key={i} cx={n2(x)} cy={n2(y - 6)} r={(Math.floor(t * 3) + i) % 2 ? 15 : 10} fill={(Math.floor(t * 3) + i) % 2 ? '#FFFBEF' : G} stroke={K} strokeWidth={4} />; })}
  <Kette x0={-400} x1={196} y={430} h={56} n={7} t={t} c={P} /><Kette x0={884} x1={1480} y={430} h={56} n={7} t={t} c={P} k={1} />
  {/* Parkschild */}
  <g transform={`translate(${PARK[0]} ${PARK[1]})`} stroke={K} strokeLinejoin="round"><path d="M -7 0 V -150 H 7 V 0 Z" fill={G} strokeWidth={4} /><rect x={-50} y={-250} width={100} height={138} rx={12} fill={P} strokeWidth={6} /><T x={0} y={-172} g={76}>P</T><path d="M -26 -140 H 18 M 4 -154 L 22 -140 L 4 -126" fill="none" strokeWidth={8} strokeLinecap="round" /></g>
  {abdunkeln > 0 && <rect x={-900} y={-900} width={2900} height={3400} fill="#14120F" opacity={abdunkeln} />}
  {kino > 0 && <Kopfkino flucht={flucht} t={t} p={kino} auto={auto} />}
  {auto && <AutoHeckG x={auto.x} y={auto.y} s={auto.s} kennzeichen="ER 24" bremse={auto.bremse ?? 0} blinker={auto.blinker ?? 0} wippen={1.6 * Math.sin(t * 21)} />}
  {auto && <g transform={`translate(${n2(auto.x)} ${n2(auto.y)}) scale(${n2(auto.s)})`}><path d="M -98 -296 Q 0 -314 98 -296 Q 104 -284 96 -282 Q 0 -298 -96 -282 Q -104 -284 -98 -296 Z" fill={P} stroke={K} strokeWidth={4} /></g>}
  {schnee && <Flocken t={t} n={70} />}
</g>;
// ---------- Kopfkino: dieselbe Straße, aber mit Rotstift. p 0..1 zeichnet sich auf ----------
const GEIST = 'M -166 -58 C -174 -92 -174 -128 -163 -152 C -158 -164 -150 -170 -144 -176 L -122 -262 C -116 -284 -102 -292 -82 -294 C -30 -299 30 -299 82 -294 C 102 -292 116 -284 122 -262 L 144 -176 C 150 -170 158 -164 163 -152 C 174 -128 174 -92 166 -58 C 164 -48 156 -44 146 -44 L -146 -44 C -156 -44 -164 -48 -166 -58 M -122 -182 L -104 -258 C -60 -276 60 -276 104 -258 L 122 -182 Z M -150 -44 V -4 H -114 V -44 M 114 -44 V -4 H 150 V -44';
// rennende Menschen: Kopf, Mund, Rumpf, Arme hoch, Beine im Lauf
const renn = (ph: number) => { const a = Math.sin(ph), b = Math.cos(ph); return `M 0 -224 C -30 -224 -32 -276 0 -278 C 32 -276 30 -224 0 -224 M -6 -238 a 9 11 0 1 0 14 0 M 0 -224 C 10 -190 4 -150 -4 -112 M 2 -206 C ${n2(38 + 10 * a)} -226 ${n2(54 + 12 * a)} -260 ${n2(48 + 16 * a)} -296 M 2 -204 C -30 -214 ${n2(-52 - 10 * b)} -240 ${n2(-56 - 14 * b)} -282 M -4 -112 C ${n2(24 + 34 * a)} -84 ${n2(14 + 40 * a)} -50 ${n2(40 + 56 * a)} -8 M -4 -112 C ${n2(-24 - 34 * a)} -84 ${n2(-20 - 30 * a)} -46 ${n2(-52 - 48 * a)} -10`; };
const FLIEHT: {x: number; y: number; s: number; v: number}[] = [{x: 452, y: 1010, s: 0.72, v: -1}, {x: 632, y: 1012, s: 0.72, v: 1}, {x: 356, y: 1070, s: 0.92, v: -1}, {x: 726, y: 1072, s: 0.92, v: 1}, {x: 540, y: 960, s: 0.6, v: 0.3}, {x: 250, y: 990, s: 0.62, v: -0.8}, {x: 834, y: 992, s: 0.62, v: 0.8}];
export const PFEIL = 'M 540 1300 C 500 1220 580 1160 540 1050 M 478 1116 L 540 1044 L 604 1112';
export const Kopfkino: React.FC<{t: number; p: number; auto?: AutoLage; flucht?: number}> = ({t, p, auto, flucht = 0}) => { const q = (a: number, b: number) => cl((p - a) / (b - a)), g = (t * 1.5) % 1; return <g>
  {/* Spuren und Tempolinien */}
  <Stift d="M 404 1330 C 420 1230 452 1130 470 1040 M 676 1330 C 660 1230 628 1130 610 1040" p={q(0, 0.3)} w={13} t={t} />
  <Stift d={`M 200 1290 L 330 1120 M 130 1220 L 290 1060 M 880 1290 L 750 1120 M 950 1230 L 790 1060`} p={q(0.15, 0.45)} w={8} t={t} k={1} />
  {/* das Auto, wie dein Kopf es fahren lässt */}
  {auto && p > 0.2 && [0, 1].map((i) => { const u = (g + i * 0.5) % 1, s = mix(auto.s, 0.6, u); return <g key={i} transform={`translate(540 ${n2(mix(auto.y, 1010, u))}) scale(${n2(s)})`}><Stift d={GEIST} p={q(0.2, 0.5)} w={15 / s} t={t} k={i + 3} o={n2(Math.sin(Math.PI * u) * 0.95)} /></g>; })}
  {/* die Leute, wie dein Kopf sie rennen lässt */}
  {FLIEHT.map((l, i) => { const u = q(0.3 + i * 0.05, 0.55 + i * 0.05), lauf = cl((p - 0.42) / 0.58) * (110 + 26 * Math.sin(t * 5 + i) + 190 * flucht); return <g key={i} transform={`translate(${n2(l.x + l.v * lauf)} ${n2(l.y - 9 * Math.abs(Math.sin(t * 9 + i)))}) scale(${n2(l.s * (l.v < 0 ? -1 : 1))} ${l.s})`}><Stift d={renn(t * 11 + i * 1.3)} p={u} w={19} t={t} k={i} /></g>; })}
  <Stift d="M 540 1000 L 500 900 L 440 930 L 452 850 L 370 840 L 440 780 L 410 710 L 492 740 L 540 660 L 588 740 L 670 710 L 640 780 L 710 840 L 628 850 L 640 930 L 580 900 Z" p={q(0.6, 0.95)} w={17} t={t} k={9} />
  <Stift d="M 540 730 C 534 780 538 810 540 846 M 540 888 v 6" p={q(0.85, 1)} w={32} t={t} k={11} />
</g>; };

// kleine Fassung über deinem Kopf: Auto, Fliehende, Knall. Ursprung Mitte, etwa 560 x 330
export const KinoMini: React.FC<{t: number; p: number}> = ({t, p}) => { const q = (a: number, b: number) => cl((p - a) / (b - a)); return <g>
  <Stift d="M -330 96 C -392 30 -350 -60 -270 -66 C -258 -160 -120 -196 -50 -142 C 20 -206 180 -190 206 -104 C 300 -110 372 -30 326 52 C 340 130 230 176 150 146 C 80 196 -70 196 -130 146 C -210 184 -320 160 -330 96 Z" p={q(0, 0.45)} w={13} t={t} /><Stift d="M -40 196 a 15 11 0 1 0 1 0 M -18 228 a 8 6 0 1 0 1 0" p={q(0.2, 0.5)} w={10} t={t} k={2} />
  <g transform={`translate(${n2(-130 + 8 * Math.sin(t * 9))} 112) scale(.62)`}><Stift d={GEIST} p={q(0.3, 0.75)} w={17} t={t} k={3} /></g>
  {[[70, 1], [160, 1.9]].map(([x, a], i) => <g key={i} transform={`translate(${n2(x + 7 * Math.sin(t * 7 + i))} 112) scale(.62)`}><Stift d={renn(t * 9 + i)} p={q(0.45 + i * 0.1, 0.8 + i * 0.1)} w={17} t={t} k={i + 5} /></g>)}<Stift d="M 252 -52 C 250 -10 250 20 250 48 M 250 88 v 4" p={q(0.75, 1)} w={24} t={t} k={9} /></g>; };
// ---------- Auto von vorn, innen (Schlitz) sitzt der Fahrer ----------
export const FRONT = {scheibe: 'M 236 860 L 312 520 C 318 494 340 482 366 480 C 480 470 600 470 714 480 C 740 482 762 494 768 520 L 844 860 C 640 884 440 884 236 860 Z', auge: [470, 668] as Pt};
export const AutoVornG: React.FC<{t: number; innen: React.ReactNode}> = ({t, innen}) => { const w = 52 * Math.sin(t * 3.4), r = 2.2 * Math.sin(t * 23) + 2 * Math.sin(t * 3); return <g>
  <rect x={-300} y={-300} width={1700} height={2500} fill={NACHT} />
  {/* Lichterketten und Häuser gleiten vorbei */}
  {Array.from({length: 7}, (_, i) => { const u = ((i / 7 + t * 0.32) % 1), s = 0.25 + 1.9 * (1 - u) ** 1.6; return [-1, 1].map((sd) => <g key={i + '' + sd} transform={`translate(${n2(540 + sd * (190 + 620 * (1 - u) ** 1.6))} ${n2(760 + 190 * s * 0.5)}) scale(${n2(s)})`} opacity={n2(cl(u * 6) * cl((1 - u) * 8))}><path d={`M -7 0 V -430 Q -7 -470 ${-sd * 60} -470`} fill="none" stroke={G} strokeWidth={12} /><path d={`M ${-sd * 60 - 26} -470 h 52 l 10 28 h -72 Z`} fill="#FFFBEF" /></g>); })}
  <path d="M -300 980 H 1400 V 2200 H -300 Z" fill="#8E8475" /><path d="M -300 980 H 1400" stroke={K} strokeWidth={5} />
  <g transform={`translate(0 ${n2(r)})`} stroke={K} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={540} cy={1420} rx={470} ry={34} fill={K} opacity={0.55} stroke="none" />
    {[-1, 1].map((sd) => <rect key={sd} x={540 + sd * 340 - 62} y={1240} width={124} height={176} rx={34} fill={K} />)}
    <path d="M 226 868 L 302 512 C 310 474 336 462 366 458 C 480 446 600 446 714 458 C 744 462 770 474 778 512 L 854 868 Z" fill="#B9AF9E" strokeWidth={9} />
    <path d="M 330 470 Q 540 418 750 470 Q 764 484 744 486 Q 540 444 336 486 Q 316 484 330 470 Z" fill={P} strokeWidth={6} />
    <clipPath id="wsch"><path d={FRONT.scheibe} /></clipPath><path d={FRONT.scheibe} fill="#4E473D" /><g clipPath="url(#wsch)">{innen}<path d="M 610 440 L 700 440 L 560 900 L 440 900 Z M 730 440 L 756 440 L 640 900 L 606 900 Z" fill={P} opacity={0.12} stroke="none" /></g><path d={FRONT.scheibe} fill="none" strokeWidth={8} />
    {[-1, 1].map((sd) => <path key={sd} d={`M ${540 + sd * 306} 800 L ${540 + sd * 356} 780 C ${540 + sd * 420} 770 ${540 + sd * 430} 790 ${540 + sd * 428} 830 C ${540 + sd * 424} 862 ${540 + sd * 370} 866 ${540 + sd * 350} 846 Z`} fill="#B9AF9E" strokeWidth={7} />)}
    <path d="M 200 868 C 400 838 680 838 880 868 C 930 900 950 960 952 1040 H 128 C 130 960 150 900 200 868 Z" fill="#CFC6B5" strokeWidth={9} /><path d="M 330 868 C 310 920 300 980 298 1036 M 750 868 C 770 920 780 980 782 1036" fill="none" strokeWidth={4} />
    {[[430, w], [690, w]].map(([x, a], i) => <g key={i} transform={`translate(${x} 866) rotate(${n2(a - 6)})`}><path d="M 0 0 V -240" strokeWidth={10} /><path d="M 5 -90 V -300" strokeWidth={6} /></g>)}
    <path d="M 118 1040 H 962 C 976 1120 974 1220 954 1290 H 126 C 106 1220 104 1120 118 1040 Z" fill="#B9AF9E" strokeWidth={9} />
    <path d="M 372 1082 H 708 L 690 1168 H 390 Z" fill={K} strokeWidth={6} /><path d="M 386 1104 H 696 M 392 1126 H 690 M 396 1148 H 686" stroke={G} strokeWidth={5} />
    {[-1, 1].map((sd) => <g key={sd}><path d={`M ${540 + sd * 206} 1076 C ${540 + sd * 300} 1062 ${540 + sd * 380} 1068 ${540 + sd * 408} 1086 C ${540 + sd * 414} 1130 ${540 + sd * 400} 1168 ${540 + sd * 380} 1176 C ${540 + sd * 300} 1182 ${540 + sd * 230} 1172 ${540 + sd * 214} 1156 Z`} fill="#FFFBEF" strokeWidth={7} /><circle cx={540 + sd * 312} cy={1122} r={32} fill={P} strokeWidth={5} /></g>)}
    <rect x={444} y={1200} width={192} height={52} rx={8} fill={P} strokeWidth={6} /><T x={540} y={1240} g={40} ls={1}>ER 24</T>
    <path d="M 150 1290 H 930 C 940 1320 930 1340 900 1346 H 180 C 150 1340 140 1320 150 1290 Z" fill={DUNKEL} strokeWidth={7} />
  </g>
  {/* Schnee kommt auf uns zu */}
  <g stroke={P} strokeLinecap="round">{Array.from({length: 46}, (_, i) => { const u = (i * 0.381 + t * (0.55 + (i % 5) * 0.08)) % 1, a = (i * 2.4) % 6.28, r0 = 90 + 980 * u * u, l = 6 + 44 * u; return <path key={i} d={`M ${n2(540 + r0 * Math.cos(a))} ${n2(640 + r0 * Math.sin(a))} l ${n2(l * Math.cos(a))} ${n2(l * Math.sin(a))}`} strokeWidth={n2(2 + 6 * u)} opacity={n2(cl(u * 3))} />; })}</g>
</g>; };
export const Geschenk: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`} stroke={K} strokeWidth={6} strokeLinejoin="round"><rect x={-70} y={-120} width={140} height={120} fill={P} /><path d="M -12 -120 H 12 V 0 H -12 Z M -70 -72 H 70 V -50 H -70 Z" fill={G} /><path d="M 0 -120 C -50 -170 -70 -120 0 -120 C 50 -170 70 -120 0 -120 Z" fill={G} /></g>;

// ---------- Nachrichten: Karten wie aus der App, ohne echten Ort und ohne echten Sender ----------
const KW = 430, KH = 330;
const blau = (t: number, k: number) => (Math.floor(t * 5 + k) % 2 ? '#FFFDF7' : '#26221D');
const Streifen: React.FC<{y: number; r: number; t: number}> = ({y, r}) => <g transform={`translate(${KW / 2} ${y}) rotate(${r})`}><rect x={-300} y={-17} width={600} height={34} fill={P} stroke={K} strokeWidth={4} />{Array.from({length: 12}, (_, i) => <path key={i} d={`M ${-300 + i * 52} 17 l 24 -34 h 22 l -24 34 Z`} fill={K} />)}</g>;
export const Karte: React.FC<{art: number; t: number; x: number; y: number; s: number; r?: number}> = ({art, t, x, y, s, r = 0}) => <g transform={`translate(${n2(x)} ${n2(y)}) rotate(${n2(r)}) scale(${n2(s)}) translate(${-KW / 2} ${-KH / 2})`}>
  <clipPath id={'ka' + art}><rect width={KW} height={KH} rx={26} /></clipPath><rect width={KW} height={KH} rx={26} fill={P} stroke={K} strokeWidth={7} /><g clipPath={`url(#ka${art})`}>
    <rect width={KW} height={228} fill="#3B352D" />
    {art === 0 && <g><path d="M 0 168 H 430 V 228 H 0 Z" fill="#6B6156" /><g stroke={K} strokeWidth={5} strokeLinejoin="round"><path d="M 60 186 V 142 L 104 134 L 134 96 H 268 L 306 134 L 366 144 V 186 Z" fill={P} /><path d="M 146 132 L 160 106 H 200 V 132 Z M 212 132 V 106 H 258 L 280 132 Z" fill={G} /><path d="M 60 152 H 366 V 166 H 60 Z" fill={G} /><circle cx={122} cy={188} r={24} fill={K} /><circle cx={304} cy={188} r={24} fill={K} /><circle cx={122} cy={188} r={9} fill={P} /><circle cx={304} cy={188} r={9} fill={P} /><rect x={172} y={76} width={34} height={20} rx={5} fill={blau(t, 0)} /><rect x={208} y={76} width={34} height={20} rx={5} fill={blau(t, 1)} /></g>{Math.floor(t * 5) % 2 === 0 && <path d="M 160 66 L 96 24 M 178 58 L 160 8 M 256 66 L 320 24 M 238 58 L 256 8" stroke="#FFFDF7" strokeWidth={7} strokeLinecap="round" />}</g>}
    {art === 1 && <g><g transform="translate(215 214) scale(.6)"><path d="M -170 -200 L -110 -290 H 110 L 170 -200 V 0 H -170 Z" fill="#8E877C" stroke={K} strokeWidth={8} /><rect x={-120} y={-160} width={240} height={96} fill="#26221D" stroke={K} strokeWidth={6} /></g><Streifen y={104} r={-9} t={t} /><Streifen y={170} r={6} t={t} /></g>}
    {art === 2 && <g>{[70, 130, 188, 250, 306, 362].map((q, i) => { const h = 40 + (i * 29) % 46, w = Math.sin(t * 8 + i * 2) * 2; return <g key={i} stroke={K} strokeWidth={4}><rect x={q - 15} y={214 - h} width={30} height={h} fill={i % 2 ? P : G} /><path d={`M ${q} ${206 - h} C ${q - 12} ${194 - h} ${n2(q - 5 + w)} ${180 - h} ${n2(q + w)} ${168 - h} C ${n2(q + 8 + w)} ${182 - h} ${q + 12} ${194 - h} ${q} ${206 - h} Z`} fill="#FFFBEF" /></g>; })}<path d="M 0 212 H 430 V 228 H 0 Z" fill={G} />{[40, 100, 330, 395].map((q, i) => <g key={i} stroke={K} strokeWidth={3.4}><path d={`M ${q} 214 l -10 -44`} /><circle cx={q - 11} cy={164} r={11} fill={P} /></g>)}</g>}
    {art === 3 && <g><g fill="#6B6156" stroke={K} strokeWidth={5}>{[[90, 0.9], [215, 1.12], [340, 0.94]].map(([q, z], i) => <path key={i} transform={`translate(${q} 228) scale(${z})`} d="M -70 0 C -70 -56 -46 -70 -18 -76 C -34 -96 -34 -136 0 -138 C 34 -136 34 -96 18 -76 C 46 -70 70 -56 70 0 Z" />)}</g><path d="M 178 116 H 252 V 134 H 178 Z" fill={P} stroke={K} strokeWidth={4} /></g>}
    {art === 4 && <g><path d="M 0 130 H 430 V 228 H 0 Z" fill="#6B6156" /><path d={`M -40 150 L 470 60 V 98 L -40 188 Z`} fill={P} stroke={K} strokeWidth={5} /><T x={215} y={136} g={34} ls={3}><tspan rotate={0}>POLIZEI</tspan></T><path d="M 120 228 C 120 150 160 146 170 140 C 150 110 170 84 196 86 C 222 88 236 116 216 142 C 236 150 268 156 268 228 Z" fill={K} /></g>}
    <rect y={0} width={150} height={44} fill={K} /><T x={75} y={31} g={25} c={P} ls={1}>{['EIL', 'LIVE', 'EIL', 'NEU', 'LIVE'][art]}</T>
  </g><T x={24} y={270} g={32} anker="start" ls={-1}>{['Auto rast in Menge', 'Markt abgesperrt', 'Stadt trauert', 'Wer ist der Täter?', 'Was wir wissen'][art]}</T><T x={24} y={306} g={23} w={500} c={G} anker="start" ls={0}>{['vor 3 Std.', 'vor 2 Std.', 'vor 5 Min.', 'vor 20 Min.', 'vor 1 Std.'][art]}</T>
</g>;

// ---------- Mandelstand, Blick aus der Bude ----------
export const THEKE = 1150;
export const MandelTuete: React.FC<{x: number; y: number; s?: number; r?: number; t: number}> = ({x, y, s = 1, r = 0, t}) => <g transform={`translate(${n2(x)} ${n2(y)}) rotate(${n2(r)}) scale(${s})`} stroke={K} strokeLinejoin="round" strokeLinecap="round">
  {[-24, 0, 24].map((q, i) => <path key={i} d={`M ${q} -112 C ${n2(q + 18 * Math.sin(t * 2.4 + i))} -146 ${n2(q - 18 * Math.sin(t * 2.4 + i))} -176 ${n2(q + 10 * Math.sin(t * 2.4 + i))} -208`} stroke={P} strokeWidth={7} fill="none" opacity={0.85} strokeDasharray="34 18" strokeDashoffset={n2(t * 70)} />)}
  {([[-42, -84], [-18, -94], [8, -92], [34, -86], [-30, -104], [-4, -112], [22, -106]] as Pt[]).map(([a, b], i) => <g key={i} transform={`translate(${a} ${b}) rotate(${i * 47})`}><path d="M 0 -19 C 14 -12 14 12 0 17 C -14 12 -14 -12 0 -19 Z" fill={i % 2 ? '#6B6156' : '#8E877C'} strokeWidth={4} /><path d="M 0 -10 V 9" strokeWidth={2.4} /></g>)}
  <path d="M -66 -84 L 66 -84 L 10 92 Q 0 100 -10 92 Z" fill={P} strokeWidth={6} /><path d="M -60 -66 H 60 M -34 14 L 28 -84 M -14 72 L 52 -40" strokeWidth={3} fill="none" opacity={0.6} /><path d="M -66 -84 q 11 14 22 0 q 11 14 22 0 q 11 14 22 0 q 11 14 22 0 q 11 14 22 0 q 11 14 22 0" fill={P} strokeWidth={5} />
</g>;
// Daumen, der die Tüte vorn hält (die Finger liegen dahinter). Ursprung wie MandelTuete
export const TuetenDaumen: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${n2(x)} ${n2(y)}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
  <path d="M 62 106 C 58 78 46 58 30 40 C 18 27 4 12 -10 10 C -25 8 -32 22 -24 34 C -12 50 2 62 8 80 C 13 96 12 112 10 126 Z" fill={P} /><path d="M 62 106 C 58 78 46 58 30 40 C 18 27 4 12 -10 10 C -25 8 -32 22 -24 34 C -12 50 2 62 8 80 C 13 96 12 112 10 126" fill="none" stroke={K} strokeWidth={6} />
  <path d="M -25 24 C -22 14 -12 12 -5 18 C -2 24 -8 32 -16 34" fill="none" stroke={K} strokeWidth={3} /><path d="M 20 52 q 8 -2 11 -9 M 25 60 q 8 -1 12 -8" fill="none" stroke={K} strokeWidth={2.6} />
</g>;
export const StandHinten: React.FC<{t: number}> = ({t}) => <g>
  <rect x={-900} y={-900} width={2900} height={3400} fill={NACHT} /><Baum x={860} y={960} s={0.86} t={t} c="#5D564B" dunkel /><path d="M -900 930 H 2000 V 2500 H -900 Z" fill="#CFC6B5" /><path d="M -900 930 H 2000" stroke={K} strokeWidth={4} />
  <Bude x={90} y={950} s={0.8} name="GLÜHWEIN" t={t} />
  {[[40, 1040, 0.86, 1, 1], [150, 1050, 0.86, 4, -1], [900, 1044, 0.84, 5, 1], [980, 1050, 0.86, 2, -1], [1060, 1044, 0.84, 3, 1]].map(([x, y, s, a, d], i) => <Mensch key={i} x={x + (i > 1 ? 14 * Math.sin(t * 0.8 + i) : 0)} y={y} s={s} art={a} dreh={d as 1 | -1} becher={i % 2 === 0} t={t} k={i + 3} />)}
  <Flocken t={t} n={64} />
</g>;
export const StandVorn: React.FC<{t: number}> = ({t}) => <g stroke={K} strokeLinejoin="round">
  <path d="M -200 -300 H 60 V 2300 H -200 Z M 1020 -300 H 1280 V 2300 H 1020 Z" fill="#7A7266" strokeWidth={7} /><path d="M 16 -300 V 2300 M 1062 -300 V 2300" strokeWidth={3} />
  <path d="M -200 -300 H 1280 V 170 H -200 Z" fill="#7A7266" strokeWidth={7} />{Array.from({length: 11}, (_, i) => <path key={i} d={`M ${-60 + i * 112} 60 h 112 v 130 q -56 74 -112 0 Z`} fill={i % 2 ? P : '#A79F92'} strokeWidth={6} />)}
  <Kette x0={-60} x1={1140} y={236} h={46} n={13} t={t} c={K} />
  <path d={`M -200 ${THEKE} H 1280 V ${THEKE + 90} H -200 Z`} fill="#B9AF9E" strokeWidth={7} /><path d={`M -200 ${THEKE + 90} H 1280 V 2400 H -200 Z`} fill="#8E8475" strokeWidth={7} />{Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-40 + i * 150} ${THEKE + 94} V 2400`} strokeWidth={4} />)}
  {/* Lebkuchenherzen und Lichter an der Front, alles schwingt */}
  <Kette x0={-40} x1={540} y={THEKE + 318} h={52} n={8} t={t} c={K} k={2} /><Kette x0={540} x1={1120} y={THEKE + 318} h={52} n={8} t={t} c={K} k={4} />
  {([[150, 372, 1.0, 'FROHES', 'FEST'], [540, 336, 1.28, 'FÜR', 'DICH'], [920, 372, 1.0, 'SCHATZ', '']] as [number, number, number, string, string][]).map(([x, y, s, a, b], i) => <g key={'h' + i} transform={`translate(${x} ${THEKE + y}) rotate(${n2(5 * Math.sin(t * 2.1 + i * 1.4))}) scale(${s})`}><path d="M -40 58 L 0 0 L 40 58" fill="none" strokeWidth={5} /><path d="M 0 232 C -132 138 -122 44 -58 44 C -24 44 -6 64 0 86 C 6 64 24 44 58 44 C 122 44 132 138 0 232 Z" fill="#6B6156" strokeWidth={7} /><path d="M 0 208 C -108 130 -102 62 -56 62 C -26 62 -8 84 0 108 C 8 84 26 62 56 62 C 102 62 108 130 0 208 Z" fill="none" stroke={P} strokeWidth={6} strokeDasharray="1 13" strokeLinecap="round" /><T x={0} y={b ? 144 : 150} g={b ? 28 : 30} c={P}>{a}</T>{b && <T x={0} y={173} g={27} c={P}>{b}</T>}</g>)}
  {/* Kupferkessel mit Mandeln */}
  <g transform={`translate(214 ${THEKE + 46})`}><path d="M -150 -96 C -146 -10 -90 14 0 14 C 90 14 146 -10 150 -96 Z" fill="#6B6156" strokeWidth={7} /><ellipse cy={-96} rx={152} ry={38} fill={DUNKEL} strokeWidth={7} />{Array.from({length: 22}, (_, i) => { const a = i * 2.39, r = 0.2 + 0.72 * ((i * 0.618) % 1), h = 5 * Math.abs(Math.sin(t * 5 + i)); return <ellipse key={i} cx={n2(130 * r * Math.cos(a))} cy={n2(-96 + 26 * r * Math.sin(a) - h)} rx={15} ry={10} transform={`rotate(${i * 40 % 50 - 25} ${n2(130 * r * Math.cos(a))} -96)`} fill={i % 2 ? '#A79F92' : '#CFC6B5'} strokeWidth={3} />; })}
    <g stroke="none">{[-70, 0, 70].map((q, i) => dampf(q, -130, t, i, 190))}</g></g>
  <g transform={`translate(870 ${THEKE + 30})`}><path d="M -96 -92 H 96 L 84 20 H -84 Z" fill={P} strokeWidth={6} /><T x={0} y={-46} g={28}>GEBRANNTE</T><T x={0} y={-8} g={31}>MANDELN</T></g>
</g>;
