// Ort und Dinge für Paket 43 "Ich nehm keine Drogen.": Wohnzimmer an Silvester, Bierkrug, Wasserglas, Aufkleber, das Bier von innen, Blick aus dem Krug.
// Leitbild ist der Krug. Bier bleibt ein warmes Grau, Rot gehört nur dem Du und dem Rotstift.
import React from 'react';
import {F} from '../theme';
import {textBreite} from './AppEcht';
type Pt = [number, number];
const P = '#F3EEE4', K = '#1B1916', G = '#8E877C', R = '#C8372D', HW = '#FFFDF4', LI = '#A79F92', WAND = '#E3DACA', HIMMEL = '#6B6256', STADT = '#4F493F';
export const BIER = '#DFA63A', BIER_T = '#B98426';
export const TH = 1040, TV = 1252;
const n2 = (v: number) => +v.toFixed(2), cl = (v: number) => Math.max(0, Math.min(1, v)), mix = (a: number, b: number, u: number) => a + (b - a) * u;
const zuf = (i: number, k = 1) => { const s = Math.sin(i * 127.1 * k + k * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- Feuerwerk ----------
export type Rakete = {t: number; x: number; y: number; r: number; n?: number; c?: string};
export const Burst: React.FC<{q: Rakete; t: number; k: number}> = ({q, t, k}) => { const u = (t - q.t) / 1.5; if (u < -0.35 || u >= 1) return null; const c = q.c ?? '#DDD3C2', n = q.n ?? 14;
  if (u < 0) { const v = 1 + u / 0.35; return <path d={`M ${n2(q.x + 14 * Math.sin(v * 9))} ${n2(q.y + 520 * (1 - v) ** 1.6 + 60)} L ${q.x} ${n2(q.y + 520 * (1 - v) ** 1.6)}`} stroke={c} strokeWidth={6} strokeLinecap="round" />; }
  const a = 1 - (1 - u) ** 3, r1 = q.r * a, r0 = q.r * Math.max(0, a - 0.46 * (1 - u)) * 0.92, f = 80 * u * u; return <g stroke={c} strokeLinecap="round" fill={c} opacity={n2(Math.min(1, (1 - u) * 2.4))}>{Array.from({length: n}, (_, i) => { const w = ((i + 0.5 * (k % 2)) / n) * Math.PI * 2, l = i % 2 ? 0.72 : 1, cx = Math.cos(w), sy = Math.sin(w); return <React.Fragment key={i}><path d={`M ${n2(q.x + cx * r0 * l)} ${n2(q.y + sy * r0 * l + f * 0.6)} L ${n2(q.x + cx * r1 * l)} ${n2(q.y + sy * r1 * l + f)}`} strokeWidth={i % 2 ? 5 : 7} />{i % 2 === 0 && <circle cx={n2(q.x + cx * (r1 + 22) * l)} cy={n2(q.y + sy * (r1 + 22) * l + f * 1.1)} r={5} stroke="none" />}</React.Fragment>; })}</g>; };
// ---------- Raum ----------
const Ballon: React.FC<{x: number; y: number; z: string; t: number; k: number}> = ({x, y, z, t, k}) => <g transform={`translate(${n2(x + 7 * Math.sin(t * 0.9 + k))} ${n2(y + 10 * Math.sin(t * 1.3 + k * 1.4))}) rotate(${n2(4 * Math.sin(t * 0.8 + k))})`}><path d={`M 0 86 C ${n2(12 * Math.sin(t + k))} 240 ${n2(-14 * Math.sin(t * 0.8 + k))} 420 0 760`} fill="none" stroke={LI} strokeWidth={4} /><text textAnchor="middle" y={76} fontFamily={F.sans} fontWeight={800} fontSize={220} fill={P} stroke={K} strokeWidth={13} strokeLinejoin="round" paintOrder="stroke">{z}</text><path d="M -26 -40 q 6 -22 22 -28" stroke={LI} strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
const Schlange: React.FC<{x: number; l: number; t: number; k: number; c: string}> = ({x, l, t, k, c}) => { const n = Math.round(l / 34), p = Array.from({length: n}, (_, i) => `Q ${n2(x + (i % 2 ? -34 : 34) + 9 * Math.sin(t * 1.1 + k + i * 0.4))} ${-560 + i * 34 + 17} ${n2(x + 7 * Math.sin(t * 1.1 + k + i * 0.4))} ${-560 + (i + 1) * 34}`).join(' '); return <g fill="none" strokeLinecap="round"><path d={`M ${x} -560 ${p}`} stroke={K} strokeWidth={19} /><path d={`M ${x} -560 ${p}`} stroke={c} strokeWidth={10} /></g>; };
const HAEUSER: [number, number, number][] = [[-900, 190, 250], [-710, 150, 170], [-560, 210, 300], [-350, 130, 210], [-220, 180, 340], [-40, 150, 230], [110, 210, 180], [320, 140, 280], [460, 190, 210], [650, 150, 320], [800, 220, 200], [1020, 130, 270], [1150, 200, 350], [1350, 160, 220], [1510, 210, 290], [1720, 180, 200], [1900, 220, 310]];
/** Wohnzimmer mit breitem Fenster. ruhig: 0 volle Deko, 1 fast leer (Bild 0 soll klar bleiben) */
export const SilvesterRaum: React.FC<{t: number; w: number; raketen: Rakete[]}> = ({t, w, raketen}) => <g>
  <rect x={-1700} y={-1500} width={4800} height={2700} fill={WAND} />
  <rect x={-1000} y={-620} width={3200} height={1380} fill={HIMMEL} />
  {Array.from({length: 26}, (_, i) => <circle key={i} cx={-960 + ((i * 397) % 3100)} cy={-560 + ((i * 211) % 800)} r={n2(3 + 1.6 * Math.sin(w * 1.7 + i))} fill="#DDD3C2" />)}
  {raketen.map((q, i) => <Burst key={i} q={q} t={t} k={i} />)}
  {HAEUSER.map(([x, b, h], i) => <g key={i}><path d={i % 3 === 1 ? `M ${x} 760 V ${760 - h} L ${x + b / 2} ${700 - h} L ${x + b} ${760 - h} V 760 Z` : `M ${x} 760 V ${760 - h} H ${x + b} V 760 Z`} fill={STADT} />{Array.from({length: 7}, (_, j) => { const an = (Math.floor(w * 0.6 + j * 0.37 + i) + j) % 4 > 0; return an && <rect key={j} x={x + 20 + (j % 3) * (b - 50) / 2.4} y={784 - h + Math.floor(j / 3) * 52} width={15} height={21} fill="#D6C9B2" />; })}</g>)}
  <g stroke={LI} fill={P} strokeWidth={5} strokeLinejoin="round">{[-1024, -212, 612, 1430, 2170].map((x) => <rect key={x} x={x} y={-640} width={30} height={1410} />)}<path d="M -1040 748 H 2240 V 796 H -1040 Z" /></g>
  <path d="M -1700 886 H 3100" stroke="#CFC5B4" strokeWidth={5} />
  <Schlange x={-560} l={700} t={w} k={1} c="#CFC5B4" /><Schlange x={-120} l={520} t={w} k={3} c={P} /><Schlange x={820} l={640} t={w} k={4} c={P} /><Schlange x={1330} l={760} t={w} k={2} c="#CFC5B4" />
  {['2', '0', '2', '7'].map((z, i) => <Ballon key={i} x={1010 + i * 168} y={150 + (i % 2) * 34} z={z} t={w} k={i * 1.3} />)}
</g>;

// ---------- Krug: Ursprung Mitte des Glases, Griff rechts bei x 131 (sp -1: links) ----------
export const KRUG = {b: 88, h: 122, griff: 131};
const KRUGF = `M ${-88} -122 L -82 100 Q -80 122 -58 122 H 58 Q 80 122 82 100 L 88 -122 Z`;
const wolk = (y: number, br: number, h: number, t: number, k = 0) => { const n = 4, d = (2 * br) / n; let s = `M ${-br} ${n2(y + 16)} `; for (let i = 0; i < n; i++) { const hh = h * (0.72 + 0.4 * zuf(i + k, 3)) + 3 * Math.sin(t * 1.6 + i * 1.9); s += `C ${n2(-br + i * d - 15)} ${n2(y - hh)} ${n2(-br + (i + 1) * d + 15)} ${n2(y - hh)} ${n2(-br + (i + 1) * d)} ${n2(y - (i < n - 1 ? h * 0.12 : -16))} `; } return s; };
export type KrugProps = {t: number; voll?: number; schaum?: number; kipp?: number; s?: number; sp?: 1 | -1; druck?: React.ReactNode; ueber?: number; schwapp?: number; k?: number};
export const Krug: React.FC<KrugProps> = ({t, voll = 1, schaum = 1, kipp = 0, s = 1, sp = 1, druck, ueber = 0, schwapp = 0, k = 0}) => { const id = 'kr' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), top = mix(96, -104, voll), nei = -kipp + schwapp, dicke = 46 * schaum, frei = voll > 0.93;
  return <g transform={`scale(${s}) rotate(${n2(kipp)})`} strokeLinejoin="round" strokeLinecap="round"><defs><clipPath id={id}><path d={KRUGF} /></clipPath></defs>
    <g transform={`scale(${sp} 1)`} fill="none"><path d="M 84 -70 C 150 -84 160 -40 156 6 C 152 58 128 72 80 66" stroke={K} strokeWidth={39} /><path d="M 84 -70 C 150 -84 160 -40 156 6 C 152 58 128 72 80 66" stroke={P} strokeWidth={27} /></g>
    <path d={KRUGF} fill={P} />
    <g clipPath={`url(#${id})`}>
      {voll > 0.02 && <g transform={`rotate(${n2(nei)} 0 ${n2(top)})`}><path d={`M -200 ${n2(top)} H 200 V 400 H -200 Z`} fill={BIER} /></g>}
      {voll > 0.12 && Array.from({length: 11}, (_, i) => { const u = (t * (0.24 + 0.16 * zuf(i, 2)) + zuf(i + k, 5)) % 1, y = mix(98, top + 10, u); return <circle key={i} cx={n2(-66 + 132 * zuf(i, 7) + 5 * Math.sin(t * 3 + i))} cy={n2(y)} r={n2(3.5 + 3 * zuf(i, 9))} fill={HW} opacity={0.9} />; })}
      {voll < 0.9 && <g fill={HW} opacity={0.95}>{Array.from({length: 7}, (_, i) => <path key={i} d={`M ${-86 + i * 25} ${n2(-92 + 22 * zuf(i + k, 4))} q 12 ${n2(10 + 20 * zuf(i + k, 6))} 24 0 q -12 -10 -24 0 Z`} />)}</g>}
      {!frei && schaum > 0.02 && voll > 0.02 && <g transform={`rotate(${n2(nei)} 0 ${n2(top)})`}><path d={`${wolk(top, 96, dicke * 0.5, t, k)} V ${n2(top + 22)} H -96 Z`} fill={HW} stroke={K} strokeWidth={4.5} /></g>}
      <path d="M -120 104 H 120 V 130 H -120 Z" fill={P} stroke={K} strokeWidth={4.5} /></g>
    <path d="M -58 -78 L -55 84 M 58 -78 L 55 84" stroke={K} strokeWidth={4} opacity={0.35} fill="none" /><path d="M -70 -60 L -67 20" stroke={HW} strokeWidth={9} fill="none" />{druck}
    <path d={KRUGF} fill="none" stroke={K} strokeWidth={6.5} />
    {frei && schaum > 0.02 ? <g transform={`rotate(${n2(nei * 0.5)} 0 -112)`}><path d={`${wolk(-116, 99, 52 * schaum, t, k)} C 98 -80 70 -88 48 -92 C 20 -84 -20 -84 -46 -92 C -70 -86 -96 -82 -99 -100 Z`} fill={HW} stroke={K} strokeWidth={6} /></g> : <ellipse cy={-122} rx={88} ry={9} fill="none" stroke={K} strokeWidth={5} />}
    {ueber > 0 && frei && [[-70, 0, 104], [60, 0.5, 58]].map(([x, p, l], i) => { const u = cl(ueber * 1.5 - p * 0.6), y = l * u; return u > 0 && <path key={i} d={`M ${x - 17} -96 C ${x - 15} ${n2(-90 + y * 0.4)} ${x - 13} ${n2(-98 + y * 0.6)} ${x - 13} ${n2(-98 + y)} a 13 14 0 0 0 26 0 C ${x + 13} ${n2(-98 + y * 0.6)} ${x + 15} ${n2(-90 + y * 0.4)} ${x + 17} -96`} fill={HW} stroke={K} strokeWidth={5} />; })}
  </g>; };
/** Tropfen, die beim Knall aus dem Krug fliegen */
export const Spritzer: React.FC<{t: number; a: number; x: number; y: number; s?: number}> = ({t, a, x, y, s = 1}) => { const u = t - a; if (u < 0 || u > 0.75) return null; return <g transform={`translate(${x} ${y}) scale(${s})`} fill={HW} stroke={K} strokeWidth={5}>{([[-96, -330, 17], [-46, -430, 22], [18, -470, 15], [66, -390, 20], [118, -300, 14], [-140, -250, 12]] as number[][]).map(([vx, vy, r], i) => { const px = vx * u * 1.7, py = vy * u * 1.15 + 1150 * u * u, w = Math.atan2(vy * 1.15 + 2300 * u, vx * 1.7) * 180 / Math.PI; return <path key={i} transform={`translate(${n2(px)} ${n2(py)}) rotate(${n2(w - 90)}) scale(${n2(1 - 0.6 * cl((u - 0.45) / 0.3))})`} d={`M 0 ${-r * 1.7} C ${r * 0.5} ${-r * 0.6} ${r} 0 ${r} ${r * 0.4} A ${r} ${r} 0 1 1 ${-r} ${r * 0.4} C ${-r} 0 ${-r * 0.5} ${-r * 0.6} 0 ${-r * 1.7} Z`} />; })}</g>; };
/** Bierschaum auf der Oberlippe. Ursprung: Mitte der Oberlippe */
export const Schaumbart: React.FC<{t: number; p?: number; tropf?: number}> = ({t, p = 1, tropf = 0}) => p <= 0.02 ? null : <g transform={`scale(${n2(p)})`} fill={HW} stroke={K} strokeWidth={5} strokeLinejoin="round"><path d={`M 0 -13 C 8 -25 25 -24 30 -12 C 44 -18 58 -5 49 6 C 47 ${n2(15 + Math.sin(t * 2))} 32 14 25 5 C 16 10 -16 10 -25 5 C -32 14 -47 ${n2(15 - Math.sin(t * 2))} -49 6 C -58 -5 -44 -18 -30 -12 C -25 -24 -8 -25 0 -13 Z`} /><g fill="none" stroke="#CFC5B4" strokeWidth={3.5}><circle cx={-32} cy={-3} r={4.5} /><circle cx={-13} cy={-8} r={3.5} /><circle cx={16} cy={-6} r={4.5} /><circle cx={37} cy={-2} r={3.5} /></g>{tropf > 0 && <path transform={`translate(-43 ${n2(14 + 150 * tropf * tropf)}) scale(${n2(Math.min(1, tropf * 4))})`} d="M 0 -14 C 4 -4 9 0 9 6 A 9 9 0 1 1 -9 6 C -9 0 -4 -4 0 -14 Z" />}</g>;
export const Wasserglas: React.FC<{t: number; s?: number; kipp?: number; voll?: number}> = ({t, s = 1, kipp = 0, voll = 0.8}) => { const y = mix(80, -84, voll); return <g transform={`scale(${s}) rotate(${n2(kipp)})`} stroke={K} strokeLinejoin="round" strokeLinecap="round"><path d="M -54 -96 L -44 82 Q -43 94 -30 94 H 30 Q 43 94 44 82 L 54 -96 Z" fill={HW} strokeWidth={6} /><path d={`M ${n2(-54 + (y + 96) * 0.056)} ${n2(y)} Q -22 ${n2(y - 8 + 3 * Math.sin(t * 2))} 0 ${n2(y)} T ${n2(54 - (y + 96) * 0.056)} ${n2(y)} L 43 80 Q 42 92 30 92 H -30 Q -42 92 -43 80 Z`} fill="#DDD9CF" strokeWidth={4} /><path d={`M -30 ${n2(y + 26)} L -26 52`} stroke={HW} strokeWidth={8} fill="none" /><ellipse cy={-96} rx={54} ry={8} fill="none" strokeWidth={5} /></g>; };

// ---------- Tisch ----------
export const Tisch: React.FC<{t: number}> = ({t}) => <g>
  <path d={`M -1700 ${TH} H 3100 V ${TV} H -1700 Z`} fill={P} /><path d={`M -1700 ${TH} H 3100`} stroke={K} strokeWidth={5} />
  {Array.from({length: 54}, (_, i) => { const x = n2(-900 + 2900 * zuf(i, 7)), y = n2(TH + 24 + 190 * zuf(i, 12)); return <g key={i} transform={`translate(${x} ${y}) rotate(${(i * 71) % 180})`}>{i % 3 ? <path d="M -9 -5 H 9 V 5 H -9 Z" fill={i % 2 ? '#CFC5B4' : LI} /> : <path d="M -15 0 q 7 -12 15 0 t 15 0" fill="none" stroke={LI} strokeWidth={6} strokeLinecap="round" />}</g>; })}
  <path d={`M -1700 ${TV} H 3100 V 2900 H -1700 Z`} fill="#CDC2AF" /><path d={`M -1700 ${TV} H 3100 V ${TV + 34} H -1700 Z`} fill="#DDD3C2" stroke={K} strokeWidth={5} />
  {Array.from({length: 18}, (_, i) => <path key={i} d={`M ${-1500 + i * 270} ${TV + 36} C ${n2(-1520 + i * 270 + 6 * Math.sin(t + i))} ${TV + 300} ${-1480 + i * 270} ${TV + 700} ${-1500 + i * 270} 2900`} fill="none" stroke={K} strokeWidth={3.4} opacity={0.4} />)}</g>;

// ---------- Aufkleber "HALLO, ICH BIN ..." ----------
export const AUFK = {b: 268, h: 158};
export const Aufkleber: React.FC<{wort: string; s?: number; r?: number; kopf?: string; wortS?: number}> = ({wort, s = 1, r = 0, kopf = 'HALLO, ICH BIN', wortS = 1}) => { const {b, h} = AUFK, fs = Math.min(76, 236 / Math.max(0.1, textBreite(wort, 1, 800))), kf = Math.min(30, 236 / textBreite(kopf, 1, 700)); return <g transform={`rotate(${r}) scale(${s})`} fontFamily={F.sans} textAnchor="middle"><rect x={-b / 2} y={-h / 2} width={b} height={h} rx={20} fill={HW} stroke={K} strokeWidth={6} /><path d={`M ${-b / 2} ${-h / 2 + 50} V ${-h / 2 + 20} Q ${-b / 2} ${-h / 2} ${-b / 2 + 20} ${-h / 2} H ${b / 2 - 20} Q ${b / 2} ${-h / 2} ${b / 2} ${-h / 2 + 20} V ${-h / 2 + 50} Z`} fill={K} /><text y={-h / 2 + 37} fontSize={n2(kf)} fontWeight={700} letterSpacing={kf < 30 ? 0.6 : 2} fill={HW}>{kopf}</text><text transform={`translate(0 ${n2(h / 2 - 54)}) scale(${n2(wortS)})`} y={n2(fs * 0.36)} fontSize={n2(fs)} fontWeight={800} letterSpacing={-1.5} fill={K}>{wort}</text></g>; };
// Aufkleber abziehen: die Fläche wird an einer wandernden Knicklinie geteilt, der gelöste Teil gespiegelt darübergelegt
type Poly = Pt[];
const schneide = (a: Poly, n: Pt, c: number, seite: 1 | -1): Poly => a.flatMap((p, i) => { const q = a[(i + 1) % a.length], d = (p[0] * n[0] + p[1] * n[1] - c) * seite, e = (q[0] * n[0] + q[1] * n[1] - c) * seite, o: Poly = []; if (d >= 0) o.push(p); if ((d >= 0) !== (e >= 0)) { const u = d / (d - e); o.push([mix(p[0], q[0], u), mix(p[1], q[1], u)]); } return o; });
const pfad = (a: Poly) => (a.length < 3 ? '' : 'M ' + a.map(([x, y]) => `${n2(x)} ${n2(y)}`).join(' L ') + ' Z');
export const Abzieh: React.FC<{p: number; wort: string; s?: number; kopf?: string; wortS?: number}> = ({p, wort, s = 1, kopf, wortS}) => { const {b, h} = AUFK, id = 'az' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), w = 0.5, n: Pt = [Math.cos(w), -Math.sin(w)], max = (b / 2) * n[0] + (h / 2) * -n[1], c = mix(max + 2, -max - 2, p), re: Poly = [[-b / 2, -h / 2], [b / 2, -h / 2], [b / 2, h / 2], [-b / 2, h / 2]], bleibt = schneide(re, n, c, -1), los = schneide(re, n, c, 1).map(([x, y]): Pt => { const d = x * n[0] + y * n[1] - c; return [x - 1.72 * d * n[0], y - 1.72 * d * n[1]]; });
  return <g transform={`scale(${s})`}><defs><clipPath id={id}><path d={pfad(bleibt) || 'M 0 0'} transform="scale(1.03)" /></clipPath></defs><g clipPath={`url(#${id})`}><Aufkleber wort={wort} kopf={kopf} wortS={wortS} /></g>{los.length > 2 && <path d={pfad(los)} fill="#DDD3C2" stroke={K} strokeWidth={6} strokeLinejoin="round" />}</g>; };

// ---------- Das Bier von innen: 120 Menschen stehen darin ----------
export const RASTER = {n: 15, m: 8, x: 98, y: 698, dx: 57.5, dy: 70};
const MENSCH = 'M 0 -31 a 11 11 0 1 1 0.1 0 Z M -17 -6 C -17 -20 -9 -25 0 -25 C 9 -25 17 -20 17 -6 V 12 H 10 V 34 H -10 V 12 H -17 Z';
/** aus: 0 alle stehen, 1 alle sind erloschen. da: 0..1 die Reihen füllen sich */
/** solo: 1 = nur ein großer Mensch, 0 = alle 120 */
export const BierInnen: React.FC<{t: number; aus: number; da: number; schaum?: number; solo?: number}> = ({t, aus, da, schaum = 1, solo = 0}) => <g>
  <rect x={-60} y={-60} width={1200} height={2040} fill={BIER} />
  {Array.from({length: 34}, (_, i) => { const u = (t * (0.1 + 0.09 * zuf(i, 2)) + zuf(i, 5)) % 1, r = 6 + 15 * zuf(i, 9); return <circle key={i} cx={n2(1080 * zuf(i, 7) + 16 * Math.sin(t * 1.8 + i))} cy={n2(mix(1990, 80, u))} r={n2(r)} fill="none" stroke={HW} strokeWidth={5} opacity={0.75} />; })}
  <path d={`M -60 -60 H 1140 V 110 ${Array.from({length: 8}, (_, i) => `q -75 ${n2(64 + 18 * zuf(i, 3) + 7 * Math.sin(t * 1.5 + i * 1.4))} -150 0`).join(' ')} Z`} fill={HW} stroke={K} strokeWidth={8} transform={`translate(0 ${n2(-260 * (1 - schaum))})`} />
  <g transform={solo > 0 ? `translate(${n2(mix(500, 490, solo))} ${n2(mix(908, 1020, solo))}) scale(${n2(Math.exp(Math.log(8.2) * solo))}) translate(-500 -908)` : undefined}>{Array.from({length: RASTER.n * RASTER.m}, (_, i) => { const sp = i % RASTER.n, z = Math.floor(i / RASTER.n), a = cl(da * 1.35 - (z / RASTER.m) * 0.3 - zuf(i, 11) * 0.05), o = (z + zuf(i, 13) * 0.9) / RASTER.m, tot = cl((aus * 1.16 - o) / 0.16), x = RASTER.x + sp * RASTER.dx + 3.5 * Math.sin(t * 1.4 + z * 0.8 + sp * 0.35), y = RASTER.y + z * RASTER.dy + 26 * (1 - a) + 2.5 * Math.sin(t * 1.7 + sp * 0.6); return a <= 0 || (solo >= 1 && i !== 52) ? null : <path key={i} opacity={i === 52 ? 1 : n2(1 - solo)} transform={`translate(${n2(x)} ${n2(y)}) scale(${n2((0.7 + 0.3 * a) * 0.82)})`} d={MENSCH} fill={K} fillOpacity={n2(a * (1 - tot))} stroke={tot > 0.5 ? '#8A7D63' : K} strokeOpacity={a} strokeWidth={4} strokeLinejoin="round" />; })}</g>
</g>;

// ---------- Großer Krug vor der Kamera ----------
export const KrugWand: React.FC<{t: number; sticker?: React.ReactNode; druck?: React.ReactNode}> = ({t, sticker, druck}) => <g>
  <rect x={-60} y={-60} width={1200} height={2040} fill={BIER} />
  {Array.from({length: 30}, (_, i) => { const u = (t * (0.16 + 0.12 * zuf(i, 2)) + zuf(i, 5)) % 1; return <circle key={i} cx={n2(1080 * zuf(i, 7) + 12 * Math.sin(t * 2 + i))} cy={n2(mix(1990, 210, u))} r={n2(7 + 13 * zuf(i, 9))} fill={HW} opacity={0.85} />; })}
  <path d="M 178 330 L 196 1990 M 902 330 L 884 1990" stroke={K} strokeWidth={9} opacity={0.3} /><path d="M 112 420 L 124 860" stroke={HW} strokeWidth={26} strokeLinecap="round" />
  <path d={`M -60 -60 H 1140 V 190 ${Array.from({length: 6}, (_, i) => `q -100 ${n2(92 + 34 * zuf(i, 3) + 9 * Math.sin(t * 1.5 + i * 1.4))} -200 0`).join(' ')} Z`} fill={HW} stroke={K} strokeWidth={10} />
  {druck}{sticker}</g>;

// ---------- Blick vom Boden des Krugs nach oben: rundes Loch, außen dunkel ----------
export const Krugloch: React.FC<{t: number; c: Pt; r: number}> = ({t, c, r}) => <g fill="none">{r < 1400 && <><path fillRule="evenodd" d={`M -60 -60 H 1140 V 1980 H -60 Z M ${n2(c[0] - r)} ${c[1]} a ${n2(r)} ${n2(r)} 0 1 0 ${n2(2 * r)} 0 a ${n2(r)} ${n2(r)} 0 1 0 ${n2(-2 * r)} 0 Z`} fill="#17140F" />
  <circle cx={c[0]} cy={c[1]} r={n2(r + 9)} stroke={P} strokeWidth={17} />{[1.24, 1.56, 2.0].map((q, i) => <circle key={i} cx={c[0]} cy={n2(c[1] + (q - 1) * 90)} r={n2(r * q)} stroke="#4F473B" strokeWidth={6} strokeDasharray={`${220 + i * 90} ${46 + i * 30}`} strokeDashoffset={n2(t * (i % 2 ? 26 : -20))} strokeLinecap="round" />)}
  {Array.from({length: 9}, (_, i) => { const w = i * 0.7 + 0.3 * zuf(i, 3), u = (t * 0.2 + zuf(i, 4)) % 1, q = r * mix(1.9, 1.06, u); return <circle key={i} cx={n2(c[0] + q * Math.cos(w))} cy={n2(c[1] + q * Math.sin(w))} r={n2(5 + 8 * (1 - u))} stroke="#7A6F5C" strokeWidth={4} />; })}</>}</g>;
export const FARBE = {P, K, G, R, HW};
