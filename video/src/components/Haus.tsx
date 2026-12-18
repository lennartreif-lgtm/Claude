import React from 'react';
import {getLength, getPointAtLength} from '@remotion/paths';
import {noise2D} from '@remotion/noise';
import {Easing} from 'remotion';
import {Ink} from './Zeichner';
import {GriffHaende, federEase, wischKurve} from './KinderFiguren';

// Hausfiguren und Rotstift für die CI ab Paket 32 (video/ci/CI.md, Abschnitte Farben, Signaturen, Hausstil). Zeichner, 17.12.2026.
// Strich nur Ink, Boil auf Zweierschritten (f durchreichen), wobble 0,7. Flächen flach. Gesicht innen immer Tusche auf Haut.

export const HAUS = {
  nacht: '#0E0E11', kreide: '#F5F2EA', papier: '#F3EAD9', tusche: '#211B16',
  rot: '#D0453A', rotTag: '#B0352B', haut: '#F2DFC8', grauNacht: '#3A3A42', grauTag: '#B9AE9C',
  licht: '#9EC2FF', weiss: '#FFFDF6', mund: '#5A2620', traene: '#CFE3FA', geraet: '#2A2A31',
  haarDu: '#5A4636', haarGrau: '#BDB7AD', pulliMutter: '#8C9A7A', pulliVater: '#66738A',
  holz: '#E9CFA6', sofaTag: '#D9CBB0', sofaNacht: '#26262D',
};
const WOB = 0.7;

type Pt = [number, number];
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixP = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const mixA = (a: number[], b: number[], t: number) => a.map((v, i) => mix(v, b[i], t));
const n1 = (v: number) => v.toFixed(1);
const P = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
const ellD = (cx: number, cy: number, rx: number, ry = rx) => {
  const k = 0.5523;
  return `M ${n1(cx - rx)} ${n1(cy)} C ${n1(cx - rx)} ${n1(cy - ry * k)} ${n1(cx - rx * k)} ${n1(cy - ry)} ${n1(cx)} ${n1(cy - ry)} C ${n1(cx + rx * k)} ${n1(cy - ry)} ${n1(cx + rx)} ${n1(cy - ry * k)} ${n1(cx + rx)} ${n1(cy)} `
    + `C ${n1(cx + rx)} ${n1(cy + ry * k)} ${n1(cx + rx * k)} ${n1(cy + ry)} ${n1(cx)} ${n1(cy + ry)} C ${n1(cx - rx * k)} ${n1(cy + ry)} ${n1(cx - rx)} ${n1(cy + ry * k)} ${n1(cx - rx)} ${n1(cy)}`;
};
const rotP = ([x, y]: Pt, deg: number, [cx, cy]: Pt): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx, dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
// Glied durch drei Punkte: Kurve läuft genau durch das Gelenk
const glied = (a: Pt, b: Pt, c: Pt) => `M ${P(a)} Q ${P([2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2])} ${P(c)}`;
const useUid = (p: string) => p + React.useId().replace(/[^a-zA-Z0-9]/g, '');

// =====================================================================================================
// MIENEN. Brauen tragen das Gefühl. Übergang: mimikVon -> mimik mit mt 0..1 (Brauen/Mund federn, Augen blinzeln beim Wechsel).
// =====================================================================================================
export type Mimik = 'neutral' | 'ertappt' | 'traurig' | 'laecheln' | 'genervt' | 'innig';
type AugenTyp = 'punkt' | 'gross' | 'bogen' | 'zu' | 'rollen';
// bl/br: Braue [x1 y1 cx cy x2 y2]; mo: Oberlippe [x1 y1 c1 c2 x2 y2]; mu: Unterlippe zurück [c3 c4]; ay: Augen tiefer
type Gesicht = {bl: number[]; br: number[]; mo: number[]; mu: number[]; auge: AugenTyp; offen: 'zaehne' | 'dunkel'; schweiss: number; ay: number};
const GESICHT: Record<Mimik, Gesicht> = {
  neutral: {bl: [78, 47, 85.5, 45.5, 93, 47], br: [107, 47, 114.5, 45.5, 122, 47], mo: [91, 81, 96, 81.5, 104, 81.5, 109, 81], mu: [104, 81.5, 96, 81.5], auge: 'punkt', offen: 'dunkel', schweiss: 0, ay: 0},
  ertappt: {bl: [75, 43, 83, 32, 93, 40], br: [107, 40, 117, 32, 125, 43], mo: [84, 83, 92, 78, 108, 78, 116, 83], mu: [114, 93, 86, 93], auge: 'gross', offen: 'zaehne', schweiss: 1, ay: -1},
  traurig: {bl: [77, 47, 85, 45, 93, 37], br: [107, 37, 115, 45, 123, 47], mo: [88, 87, 94, 78, 106, 78, 112, 87], mu: [106, 78, 94, 78], auge: 'punkt', offen: 'dunkel', schweiss: 0, ay: 2},
  laecheln: {bl: [77, 45, 85, 38, 93, 43], br: [107, 43, 115, 38, 123, 45], mo: [86, 76, 94, 78.5, 106, 78.5, 114, 76], mu: [109, 94, 91, 94], auge: 'bogen', offen: 'dunkel', schweiss: 0, ay: 0},
  genervt: {bl: [77, 50, 85, 49, 93, 52], br: [107, 45, 115, 39, 123, 44], mo: [90, 82, 97, 82.5, 104, 81.5, 111, 77], mu: [104, 81.5, 97, 82.5], auge: 'rollen', offen: 'dunkel', schweiss: 0, ay: 0},
  innig: {bl: [78, 45, 85, 42, 93, 40], br: [107, 40, 115, 42, 122, 45], mo: [90, 80, 96, 85, 104, 85, 110, 80], mu: [104, 85, 96, 85], auge: 'zu', offen: 'dunkel', schweiss: 0, ay: 1},
};
const mischGesicht = (von: Mimik, zu: Mimik, t: number) => {
  const a = GESICHT[von], b = GESICHT[zu];
  const e = federEase(t, 0.1);
  const u = clamp01(t);
  return {
    bl: mixA(a.bl, b.bl, e), br: mixA(a.br, b.br, e), mo: mixA(a.mo, b.mo, e), mu: mixA(a.mu, b.mu, e),
    auge: u < 0.5 ? a.auge : b.auge, offen: u < 0.5 ? a.offen : b.offen, schweiss: mix(a.schweiss, b.schweiss, u), ay: mix(a.ay, b.ay, e),
    // Blinzeln versteckt den Wechsel des Augentyps
    blink: von === zu ? 0 : Math.sin(Math.PI * clamp01((u - 0.3) / 0.4)),
  };
};

// =====================================================================================================
// VARIANTEN
// =====================================================================================================
export type Variante = 'neutral' | 'zuschauer' | 'mutter' | 'vater';
type Haar = 'keins' | 'kurz' | 'bob' | 'licht';
const VAR: Record<Variante, {haar: Haar; brille: boolean; alt: boolean; detail: 'keins' | 'strickjacke' | 'kragen'}> = {
  neutral: {haar: 'keins', brille: false, alt: false, detail: 'keins'},
  zuschauer: {haar: 'kurz', brille: false, alt: false, detail: 'keins'},
  mutter: {haar: 'bob', brille: false, alt: true, detail: 'strickjacke'},
  vater: {haar: 'licht', brille: true, alt: true, detail: 'kragen'},
};
export const pulliFarbe = (v: Variante, nacht: boolean) =>
  v === 'zuschauer' ? (nacht ? HAUS.rot : HAUS.rotTag) : v === 'mutter' ? HAUS.pulliMutter : v === 'vater' ? HAUS.pulliVater : nacht ? HAUS.grauNacht : HAUS.grauTag;
// Haarfarbe jung (dunkel) -> alt (grau). Ohne alter: Eltern grau, alle anderen jung.
const JUNG: Record<Variante, string> = {neutral: '#3B2F27', zuschauer: HAUS.haarDu, mutter: '#3B2F27', vater: '#2F2721'};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mischFarbe = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b), u = clamp01(t);
  return '#' + A.map((v, i) => Math.round(mix(v, B[i], u)).toString(16).padStart(2, '0')).join('');
};
export const standardAlter = (v: Variante) => (v === 'mutter' || v === 'vater' ? 1 : 0);
const haarFarbe = (v: Variante, alter: number) => mischFarbe(JUNG[v], HAUS.haarGrau, alter);
// Vater jung mit vollem Haar, ab der Hälfte licht
const haarForm = (v: Variante, alter: number): Haar => (v === 'vater' && alter < 0.5 ? 'kurz' : VAR[v].haar);

const KOPF = 'M100 22 C123 22 140 40 140 62 C140 84 123 102 100 102 C77 102 60 84 60 62 C60 40 77 22 100 22';
const TORSO = 'M60 120 Q100 104 140 120 L148 252 Q100 264 52 252 Z';
// Haare: hinten (hinter dem Kopf), vorn (auf dem Kopf), Kante (Tuschelinie innen), Rücken (Ansicht von hinten)
const HAAR: Record<Exclude<Haar, 'keins'>, {hinten?: string; vorn?: string; kante?: string; ruecken: string}> = {
  kurz: {
    vorn: 'M61 54 C60 32 78 19 100 19 C122 19 140 32 139 54 C134 43 124 35 112 36 C104 30 92 31 84 35 C74 36 66 43 61 54 Z',
    kante: 'M61 54 C66 43 74 36 84 35 C92 31 104 30 112 36 C124 35 134 43 139 54',
    ruecken: 'M60 72 C57 40 78 19 100 19 C122 19 143 40 140 72 C130 82 116 86 100 86 C84 86 70 82 60 72 Z',
  },
  bob: {
    hinten: 'M56 99 C43 80 45 38 64 25 C80 12 120 12 136 25 C155 38 157 80 144 99 C139 104 133 102 131 97 L69 97 C67 102 61 104 56 99 Z',
    vorn: 'M60 62 C59 36 78 20 100 20 C123 20 141 36 140 60 C130 52 118 42 106 36 C98 47 80 54 60 62 Z',
    kante: 'M60 62 C80 54 98 47 106 36 C118 42 130 52 140 60',
    ruecken: 'M54 99 C42 76 46 34 66 23 C82 13 118 13 134 23 C154 34 158 76 146 99 C130 106 70 106 54 99 Z',
  },
  licht: {
    vorn: 'M60 82 C55 66 56 48 64 37 C68 46 69 60 70 74 Z M140 82 C145 66 144 48 136 37 C132 46 131 60 130 74 Z',
    kante: 'M64 37 C68 46 69 60 70 74 M136 37 C132 46 131 60 130 74 M90 25 Q97 19 104 25 M98 23 Q106 17 113 24',
    ruecken: 'M60 78 C57 68 59 57 62 50 C80 61 120 61 138 50 C141 57 143 68 140 78 C126 90 74 90 60 78 Z',
  },
};

// ---------- Kopf in Figur-Koordinaten (Mitte 100/62, r 40). Wird auch von Umarmung genutzt. ----------
type KopfProps = {
  v: Variante; nacht: boolean; f: number; seed: string; uid: string; mimik: Mimik; mimikVon?: Mimik; mt?: number;
  fy?: number; blick?: Pt; rollen?: number; traene?: number; licht?: number; ruecken?: boolean; blinzeln?: number; alter?: number;
};
const KopfZeichnung: React.FC<KopfProps> = ({v, nacht, f, seed, uid, mimik, mimikVon, mt = 1, fy = 0, blick = [0, 0], rollen = 0, traene = 0, licht = 0, ruecken, blinzeln = 0, alter}) => {
  const kontur = nacht ? HAUS.kreide : HAUS.tusche;
  const T = HAUS.tusche;
  const st = VAR[v];
  const al = alter ?? standardAlter(v);
  const hform = haarForm(v, al);
  const haar = hform === 'keins' ? undefined : HAAR[hform];
  const hf = haarFarbe(v, al);
  if (ruecken) {
    return (
      <g>
        {/* Ohren seitlich, dann Hinterkopf */}
        {[58, 142].map((ox, i) => (
          <g key={i}><path d={ellD(ox, 66, 7, 10)} fill={HAUS.haut} /><Ink d={ellD(ox, 66, 7, 10)} size={6} color={kontur} f={f} wobble={WOB} seed={seed + 'o' + i} /></g>
        ))}
        {haar?.hinten && <path d={haar.hinten} fill={hf} />}
        <path d={KOPF} fill={HAUS.haut} />
        {haar && <path d={haar.ruecken} fill={hf} />}
        {haar?.hinten && <Ink d={haar.hinten} size={7} color={kontur} f={f} wobble={WOB} seed={seed + 'hh'} />}
        <Ink d={KOPF} size={9} color={kontur} f={f} wobble={WOB} seed={seed + 'k'} />
        {haar && <Ink d={haar.ruecken.replace(/ Z$/, '')} size={4} color={T} f={f} wobble={WOB} seed={seed + 'hr'} />}
      </g>
    );
  }
  const g = mischGesicht(mimikVon ?? mimik, mimik, mimikVon ? mt : 1);
  const blink = Math.max(g.blink, blinzeln);
  const ey = 60 + g.ay + fy;
  const augen = [86, 114].map((cx, i) => {
    const k = seed + 'a' + i;
    if (g.auge === 'bogen') return <Ink key={i} d={`M ${cx - 7.5} ${ey + 3} Q ${cx} ${ey - 8} ${cx + 7.5} ${ey + 3}`} size={5.5} color={T} f={f} wobble={WOB * 0.5} seed={k} />;
    if (g.auge === 'zu') return <Ink key={i} d={`M ${cx - 7.5} ${ey} Q ${cx} ${ey + 6} ${cx + 7.5} ${ey}`} size={5.5} color={T} f={f} wobble={WOB * 0.5} seed={k} />;
    if (g.auge === 'punkt') return <ellipse key={i} cx={cx + blick[0]} cy={ey + blick[1]} rx={4.8} ry={Math.max(0.8, 4.8 * (1 - blink * 0.85))} fill={T} />;
    // Augen mit Weiß: gross (ertappt) und rollen (genervt)
    const rx = g.auge === 'gross' ? 8.5 : 8.5, ry = (g.auge === 'gross' ? 9.5 : 8) * (1 - blink * 0.88);
    let px = blick[0] * 0.8, py = blick[1] * 0.8, lid = -99;
    if (g.auge === 'rollen') {
      const e = clamp01(rollen);
      const th = ((100 + 170 * (1 - Math.pow(1 - e, 3))) * Math.PI) / 180;
      const amp = 2 + 2.6 * Math.min(1, e * 3);
      px = Math.cos(th) * amp; py = Math.sin(th) * amp;
      lid = mix(-9, -2.6, clamp01(e * 1.6));
    }
    const cid = `${uid}e${i}`;
    return (
      <g key={i}>
        <clipPath id={cid}><ellipse cx={cx} cy={ey} rx={rx} ry={Math.max(0.5, ry)} /></clipPath>
        <ellipse cx={cx} cy={ey} rx={rx} ry={Math.max(0.5, ry)} fill={HAUS.weiss} />
        <g clipPath={`url(#${cid})`}>
          <circle cx={cx + px} cy={ey + py} r={g.auge === 'gross' ? 3.4 : 4} fill={T} />
          {lid > -99 && <rect x={cx - 10} y={ey - 12} width={20} height={12 + lid} fill={HAUS.haut} />}
        </g>
        {lid > -99 && <Ink d={`M ${cx - 9} ${ey + lid} L ${cx + 9} ${ey + lid}`} size={3.6} color={T} f={f} wobble={WOB * 0.4} seed={k + 'l'} />}
        <Ink d={ellD(cx, ey, rx, Math.max(0.5, ry))} size={2.8} color={T} f={f} wobble={WOB * 0.4} seed={k + 'r'} />
      </g>
    );
  });
  const m = g.mo.map((q, i) => (i % 2 ? q + fy : q));
  const mu = g.mu.map((q, i) => (i % 2 ? q + fy : q));
  const offen = Math.abs(mu[1] - m[5]) + Math.abs(mu[3] - m[3]) > 3;
  const ober = `M ${n1(m[0])} ${n1(m[1])} C ${n1(m[2])} ${n1(m[3])} ${n1(m[4])} ${n1(m[5])} ${n1(m[6])} ${n1(m[7])}`;
  const mund = `${ober} C ${n1(mu[0])} ${n1(mu[1])} ${n1(mu[2])} ${n1(mu[3])} ${n1(m[0])} ${n1(m[1])}`;
  const braue = (b: number[]) => `M ${n1(b[0])} ${n1(b[1] + fy)} Q ${n1(b[2])} ${n1(b[3] + fy)} ${n1(b[4])} ${n1(b[5] + fy)}`;
  const ty = 68 + fy + 22 * clamp01(traene);
  return (
    <g>
      {haar?.hinten && <><path d={haar.hinten} fill={hf} /><Ink d={haar.hinten} size={7} color={kontur} f={f} wobble={WOB} seed={seed + 'hh'} /></>}
      <path d={KOPF} fill={HAUS.haut} />
      {haar?.vorn && <path d={haar.vorn} fill={hf} />}
      {haar?.kante && <Ink d={haar.kante} size={4} color={T} f={f} wobble={WOB} seed={seed + 'hk'} />}
      {/* Bildschirmlicht von unten auf dem Gesicht */}
      {licht > 0 && (
        <g>
          <defs>
            <linearGradient id={`${uid}lg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1C2440" stopOpacity={0.28} /><stop offset="55%" stopColor="#1C2440" stopOpacity={0.08} /><stop offset="100%" stopColor="#D6E6FF" stopOpacity={0.85} /></linearGradient>
            <clipPath id={`${uid}hc`}><path d={KOPF} /></clipPath>
          </defs>
          <rect x={56} y={30} width={88} height={76} fill={`url(#${uid}lg)`} opacity={0.7 * licht} clipPath={`url(#${uid}hc)`} />
        </g>
      )}
      <Ink d={KOPF} size={9} color={kontur} f={f} wobble={WOB} seed={seed + 'k'} />
      {augen}
      {al > 0.6 && <Ink d={`M71 ${55 + fy} L65 ${52 + fy} M71 ${62 + fy} L65 ${64 + fy} M129 ${55 + fy} L135 ${52 + fy} M129 ${62 + fy} L135 ${64 + fy}`} size={2.4} color={T} f={f} wobble={WOB * 0.4} seed={seed + 'fa'} />}
      {st.brille && <Ink d={`${ellD(86, 60 + fy, 11.5)} ${ellD(114, 60 + fy, 11.5)} M97.5 ${59 + fy} Q100 ${56 + fy} 102.5 ${59 + fy} M74.5 ${58 + fy} L61 ${55 + fy} M125.5 ${58 + fy} L139 ${55 + fy}`} size={3.6} color={T} f={f} wobble={WOB * 0.4} seed={seed + 'br'} />}
      <Ink d={`${braue(g.bl)} ${braue(g.br)}`} size={6} color={T} f={f} wobble={WOB * 0.5} seed={seed + 'b'} />
      {offen ? (
        <g>
          <path d={mund} fill={g.offen === 'zaehne' ? HAUS.weiss : HAUS.mund} />
          {g.offen === 'zaehne' && <Ink d={`M ${n1(m[0] + 3)} ${n1((m[1] + mu[1]) / 2 - 1)} L ${n1(m[6] - 3)} ${n1((m[7] + mu[1]) / 2 - 1)} M ${n1(mix(m[0], m[6], 0.36))} ${n1(m[3] + 2)} L ${n1(mix(m[0], m[6], 0.36))} ${n1(mu[1] - 2)} M ${n1(mix(m[0], m[6], 0.64))} ${n1(m[3] + 2)} L ${n1(mix(m[0], m[6], 0.64))} ${n1(mu[1] - 2)}`} size={2.2} color={T} f={f} seed={seed + 'z'} />}
          <Ink d={mund} size={3.6} color={T} f={f} wobble={WOB * 0.4} seed={seed + 'm'} />
        </g>
      ) : (
        <Ink d={ober} size={5} color={T} f={f} wobble={WOB * 0.4} seed={seed + 'm'} />
      )}
      {g.schweiss > 0.05 && (
        <g opacity={g.schweiss}>
          <path d="M141 30 C137 39 136 44 139 47 C142 50 147 47 145 42 C144 38 142 35 141 30 Z" fill={HAUS.traene} />
          <Ink d="M141 30 C137 39 136 44 139 47 C142 50 147 47 145 42 C144 38 142 35 141 30" size={3} color={kontur} f={f} seed={seed + 's'} />
        </g>
      )}
      {traene > 0.02 && (
        <g>
          <Ink d={`M84 ${66 + fy} L83.5 ${n1(ty - 4)}`} size={2.6} color={HAUS.traene} seed={seed + 'ts'} />
          <path d={`M84 ${n1(ty - 6)} C81 ${n1(ty - 1)} 80 ${n1(ty + 2)} 82 ${n1(ty + 4)} C84 ${n1(ty + 6)} 87.5 ${n1(ty + 4)} 86.5 ${n1(ty)} C86 ${n1(ty - 2)} 85 ${n1(ty - 4)} 84 ${n1(ty - 6)} Z`} fill={HAUS.traene} stroke={T} strokeWidth={1.4} />
        </g>
      )}
    </g>
  );
};

// ---------- Torso mit Pulli. Details je Variante. ----------
const Torso: React.FC<{v: Variante; nacht: boolean; f: number; seed: string; pulli?: string; ruecken?: boolean; licht?: number}> = ({v, nacht, f, seed, pulli, ruecken, licht = 0}) => {
  const kontur = nacht ? HAUS.kreide : HAUS.tusche;
  const fill = pulli ?? pulliFarbe(v, nacht);
  const d = VAR[v].detail;
  return (
    <g>
      <path d={TORSO} fill={fill} />
      {!ruecken && d === 'strickjacke' && <Ink d="M100 112 L101 256 M93 150 L93 151 M93 190 L93 191 M93 230 L93 231" size={5} color={HAUS.tusche} f={f} wobble={WOB} seed={seed + 'sj'} />}
      {!ruecken && d === 'kragen' && (
        <g>
          <path d="M84 113 L100 132 L116 113 L108 109 L100 118 L92 109 Z" fill={HAUS.weiss} />
          <Ink d="M84 113 L100 132 L116 113 M92 109 L100 118 L108 109" size={4} color={HAUS.tusche} f={f} wobble={WOB} seed={seed + 'kr'} />
        </g>
      )}
      {ruecken && <Ink d="M100 140 Q99 190 100 240" size={3} color={HAUS.tusche} f={f} wobble={WOB} seed={seed + 'rn'} />}
      <Ink d={TORSO} size={9} color={kontur} f={f} wobble={WOB} seed={seed + 't'} />
    </g>
  );
};

// Hand: Handfläche plus Finger als umrandete Würstchen. ang = Richtung der Finger (Grad), spreiz = Winkel zwischen den Fingern.
export const Hand: React.FC<{h: Pt; ang: number; spreiz?: number; len?: number; r?: number; daumen?: boolean; kontur: string; f: number; seed: string}> =
  ({h, ang, spreiz = 17, len = 17, r = 9, daumen = true, kontur, f, seed}) => {
    const tick = Math.floor(f / 2);
    const fin = [-1.5, -0.5, 0.5, 1.5].map((k, i) => {
      const a = ((ang + k * spreiz) * Math.PI) / 180;
      const l = r + len * (i === 0 || i === 3 ? 0.82 : 1) + noise2D(seed + i, tick, 0) * 0.8;
      return `M ${n1(h[0] + Math.cos(a) * r * 0.4)} ${n1(h[1] + Math.sin(a) * r * 0.4)} L ${n1(h[0] + Math.cos(a) * l)} ${n1(h[1] + Math.sin(a) * l)}`;
    });
    if (daumen) {
      const a = ((ang + 2 * spreiz + 34) * Math.PI) / 180;
      fin.push(`M ${n1(h[0])} ${n1(h[1])} L ${n1(h[0] + Math.cos(a) * (r + len * 0.42))} ${n1(h[1] + Math.sin(a) * (r + len * 0.42))}`);
    }
    const d = fin.join(' ');
    return (
      <g>
        <path d={d} stroke={kontur} strokeWidth={r * 1.25} strokeLinecap="round" fill="none" />
        <circle cx={h[0]} cy={h[1]} r={r} fill={HAUS.haut} />
        <Ink d={ellD(h[0], h[1], r)} size={5} color={kontur} f={f} wobble={WOB} seed={seed + 'ha'} />
        <path d={d} stroke={HAUS.haut} strokeWidth={r * 0.6} strokeLinecap="round" fill="none" />
      </g>
    );
  };

// =====================================================================================================
// POSEN. Arme und Kopfhaltung als Gelenksätze, Übergang armeVon -> arme mit armeT (Feder mit Überschwingen).
// =====================================================================================================
export type Arme = 'locker' | 'handy' | 'ohr' | 'winken';
type ArmSatz = {l: [Pt, Pt, Pt]; r: [Pt, Pt, Pt]; kopf: Pt; neig: number; blick: Pt; fy: number};
const LOCKER_L: [Pt, Pt, Pt] = [[61, 125], [41, 186], [42, 240]];
const LOCKER_R: [Pt, Pt, Pt] = [[139, 125], [159, 186], [158, 240]];
const armSatz = (a: Arme, wink: number): ArmSatz => {
  if (a === 'handy') return {l: [[63, 127], [50, 200], [84, 182]], r: [[137, 127], [150, 200], [116, 182]], kopf: [0, 12], neig: 0, blick: [0, 3.5], fy: 7};
  if (a === 'ohr') return {l: LOCKER_L, r: [[138, 124], [172, 158], [150, 86]], kopf: [2, 0], neig: 9, blick: [-2, 1], fy: 0};
  if (a === 'winken') {
    const el: Pt = [176, 108];
    const ang = ((-78 + 24 * Math.sin(wink * Math.PI * 2)) * Math.PI) / 180;
    return {l: LOCKER_L, r: [[138, 121], el, [el[0] + Math.cos(ang) * 64, el[1] + Math.sin(ang) * 64]], kopf: [0, -2], neig: -5, blick: [0, 0], fy: 0};
  }
  return {l: LOCKER_L, r: LOCKER_R, kopf: [0, 0], neig: 0, blick: [0, 0], fy: 0};
};
const mischArme = (a: ArmSatz, b: ArmSatz, t: number): ArmSatz => ({
  l: [mixP(a.l[0], b.l[0], t), mixP(a.l[1], b.l[1], t), mixP(a.l[2], b.l[2], t)],
  r: [mixP(a.r[0], b.r[0], t), mixP(a.r[1], b.r[1], t), mixP(a.r[2], b.r[2], t)],
  kopf: mixP(a.kopf, b.kopf, t), neig: mix(a.neig, b.neig, t), blick: mixP(a.blick, b.blick, t), fy: mix(a.fy, b.fy, t),
});

// ---------- Sitzmöbel in Figur-Koordinaten (Sitzfläche bei y 296) ----------
export type Sitz = 'sofa' | 'stuhl' | 'keiner';
const Moebel: React.FC<{art: Sitz; nacht: boolean; f: number; seed: string}> = ({art, nacht, f, seed}) => {
  if (art === 'keiner') return null;
  const kontur = nacht ? HAUS.kreide : HAUS.tusche;
  const fill = nacht ? HAUS.sofaNacht : HAUS.sofaTag;
  if (art === 'sofa') {
    const lehne = 'M-30 300 L-30 196 Q-30 170 -4 170 L204 170 Q230 170 230 196 L230 300 Z';
    const kissen = 'M-34 296 Q-34 288 -26 288 L226 288 Q234 288 234 296 L234 334 Q234 342 226 342 L-26 342 Q-34 342 -34 334 Z';
    const armL = 'M-66 350 L-66 236 Q-66 214 -48 214 Q-30 214 -30 236 L-30 350 Z';
    const armR = 'M266 350 L266 236 Q266 214 248 214 Q230 214 230 236 L230 350 Z';
    return (
      <g>
        {[lehne, kissen, armL, armR].map((d, i) => <path key={i} d={d} fill={fill} />)}
        <Ink d={`${lehne} ${armL} ${armR}`} size={8} color={kontur} f={f} wobble={WOB} seed={seed + 'sl'} />
        <Ink d={kissen} size={8} color={kontur} f={f} wobble={WOB} seed={seed + 'sk'} />
        <Ink d="M100 290 L100 340 M100 176 L100 286 M-56 350 L-58 366 M256 350 L258 366" size={5} color={kontur} f={f} wobble={WOB} seed={seed + 'sn'} />
      </g>
    );
  }
  const sitz = 'M44 296 L156 296 L160 314 L40 314 Z';
  return (
    <g>
      <path d="M52 168 L148 168 L148 196 L52 196 Z" fill={HOLZ_STUHL} />
      <path d={sitz} fill={HOLZ_STUHL} />
      <Ink d="M56 300 L56 168 M144 300 L144 168 M52 170 L148 170 M52 194 L148 194" size={8} color={kontur} f={f} wobble={WOB} seed={seed + 'sb'} />
      <Ink d={`${sitz} M48 314 L46 386 M152 314 L154 386`} size={8} color={kontur} f={f} wobble={WOB} seed={seed + 'ss'} />
    </g>
  );
};
const HOLZ_STUHL = '#B98A58';

// =====================================================================================================
// HAUSFIGUR. Füße bei (x, y), bei s = 1 ca. 200 x 400 px.
//   variante: zuschauer (roter Pulli) | mutter | vater | neutral. pulli überschreibt die Farbe (Rot nur für den Zuschauer).
//   arme: locker | handy | ohr | winken; armeVon + armeT (0..1, roh, Feder intern) für den Übergang. wink = Phase des Winkens (1 = einmal hin und her).
//   sitzt: 0 stehen .. 1 sitzen (roh, gern mit federEase vom Aufrufer), sitz: sofa | stuhl | keiner. Sitzfläche liegt 104 * s über den Füßen.
//   mimik, mimikVon + mt (0..1), rollen (0..1, Augenrollen bei genervt), traene (0..1), blinzeln (0..1), neigung (Kopf, Grad, zusätzlich).
//   licht: Bildschirmlicht (Standard: bei handy 1 nachts, 0,35 tags). ruecken: Ansicht von hinten. nacht: Kreide statt Tusche.
//   alter 0..1: Haare dunkel -> grau, Oberkörper neigt sich bis 12° in Gehrichtung, Schritt kürzer, ab 0,7 Stock (stock überschreibt).
//   geht: Gehphase (1 = ein Doppelschritt), Gehrichtung rechts (flip = links). Beinschwung aus zwei Posen, Körper wippt.
//   grau 0..1: entsättigt nur diese Figur.
// =====================================================================================================
export type HausFigurProps = {
  x: number; y: number; s?: number; variante?: Variante; pulli?: string; nacht?: boolean; mimik?: Mimik; mimikVon?: Mimik; mt?: number;
  arme?: Arme; armeVon?: Arme; armeT?: number; wink?: number; sitzt?: number; sitz?: Sitz; rollen?: number; traene?: number; blinzeln?: number;
  neigung?: number; licht?: number; ruecken?: boolean; flip?: boolean; o?: number; f?: number; seed?: string;
  alter?: number; geht?: number; stock?: boolean; vorbeugen?: number; grau?: number;
};
type FigurIntern = Omit<HausFigurProps, 'x' | 'y' | 's' | 'flip' | 'o' | 'grau'> & {
  ohneArmL?: boolean; ohneArmR?: boolean; uid: string;
};
// Körperhaltung aus Alter, Gang und Sitzen: Oberkörper dreht um die Hüftmitte (100/258), wippt und sinkt beim Sitzen
const haltung = (alter: number, geht: number | undefined, sitzt: number, vorbeugen?: number) => {
  const amp = 1 - 0.45 * clamp01(alter);
  const ph = (geht ?? 0) * Math.PI * 2;
  const sn = geht === undefined ? 0 : Math.sin(ph), cs = geht === undefined ? 0 : Math.cos(ph);
  const bob = geht === undefined ? 0 : (Math.abs(sn) - 0.5) * 6 * amp * (1 - sitzt);
  const lean = (vorbeugen ?? 10 * clamp01(alter)) * (1 - 0.6 * sitzt);
  const dy = 44 * sitzt + bob;
  const map = (p: Pt): Pt => {
    const r = rotP(p, lean, [100, 258]);
    return [r[0], r[1] + dy];
  };
  return {amp, sn, cs, bob, lean, dy, map, gehen: geht !== undefined};
};
const FigurG: React.FC<FigurIntern> = ({
  variante = 'neutral', pulli, nacht = true, mimik = 'neutral', mimikVon, mt = 1, arme = 'locker', armeVon, armeT = 1, wink = 0,
  sitzt = 0, sitz = 'keiner', rollen = 0, traene = 0, blinzeln = 0, neigung = 0, licht, ruecken, f = 0, seed = 'hf',
  alter, geht, stock, vorbeugen, ohneArmL, ohneArmR, uid,
}) => {
  const kontur = nacht ? HAUS.kreide : HAUS.tusche;
  const al = alter ?? standardAlter(variante);
  const H = haltung(al, geht, sitzt, vorbeugen);
  const mitStock = (stock ?? al >= 0.7) && sitzt < 0.5 && !ruecken;
  const zu = armSatz(arme, wink);
  let A = armeVon ? mischArme(armSatz(armeVon, wink), zu, federEase(armeT, 0.1)) : zu;
  const aktiv = armeVon && armeT < 0.5 ? armeVon : arme;
  // Arme pendeln beim Gehen gegen die Beine; mit Stock hält die rechte Hand den Griff
  if (H.gehen && aktiv === 'locker') {
    const sw = H.sn * H.amp * (1 - sitzt);
    A = {...A, l: [A.l[0], [A.l[1][0] - sw * 8, A.l[1][1]], [A.l[2][0] - sw * 18, A.l[2][1] - Math.abs(sw) * 4]],
      r: [A.r[0], [A.r[1][0] + sw * 8, A.r[1][1]], [A.r[2][0] + sw * 18, A.r[2][1] - Math.abs(sw) * 4]]};
  }
  if (mitStock && aktiv === 'locker') A = {...A, r: [[139, 125], [162, 184], [176, 222]]};
  const li = licht ?? (aktiv === 'handy' ? (nacht ? 1 : 0.35) : 0);
  // Beine: stehend gerade, gehend im Schwung (vorderes Bein hebt den Fuß), sitzend Knie nach außen
  const hx = H.gehen ? mix(14, 0, sitzt) : 0;
  const hip: [Pt, Pt] = [[80 + hx, 258 + H.dy], [120 - hx, 258 + H.dy]];
  const beinStand = (i: number): [Pt, Pt] => {
    if (!H.gehen) return i ? [[123, 322], [126, 386]] : [[77, 322], [74, 386]];
    const dir = i ? -1 : 1;
    const off = H.sn * dir * 30 * H.amp;
    const lift = Math.max(0, H.cs * dir) * 13 * H.amp;
    const fx = 100 + off + (i ? 3 : -3);
    const foot: Pt = [fx, 386 - lift];
    const knee: Pt = [(100 + fx) / 2 + 5 + lift * 0.7, 322 - lift * 0.4];
    return [knee, foot];
  };
  const beine = [0, 1].map((i) => {
    const [kS, fS] = beinStand(i);
    const knie = mixP(kS, i ? [150, 320] : [50, 320], sitzt);
    const fuss = mixP(fS, i ? [142, 388] : [58, 388], sitzt);
    const zeh: Pt = H.gehen && sitzt < 0.5 ? [fuss[0] + 14, fuss[1] + 1] : [fuss[0] + (i ? 13 : -13), fuss[1] + 2];
    return `${glied(hip[i], knie, fuss)} L ${P(zeh)}`;
  }).join(' ');
  const neck: Pt = [100, 102];
  // Alter: Kopf sinkt nach vorn und unten, der Rücken wirkt krumm
  const kr = Math.max(0, (al - 0.3) / 0.7) * (1 - sitzt) * (H.lean > 0 ? 1 : 0);
  const kopfT = `translate(${n1(A.kopf[0] + 7 * kr)} ${n1(A.kopf[1] + 9 * kr)}) rotate(${n1(A.neig + neigung + 8 * kr)} ${neck[0]} ${neck[1]})`;
  const zeigHandy = aktiv === 'handy' && !ruecken;
  const zeigOhr = aktiv === 'ohr' && !ruecken;
  const wAng = (Math.atan2(A.r[2][1] - A.r[1][1], A.r[2][0] - A.r[1][0]) * 180) / Math.PI;
  // Handy vor der Brust: Rückseite zu uns, Oberkante leuchtet
  const hm = mixP(A.l[2], A.r[2], 0.5);
  const handy = zeigHandy && (
    <g>
      <rect x={hm[0] - 21} y={hm[1] - 36} width={42} height={50} rx={7} fill={HAUS.geraet} />
      {li > 0 && <Ink d={`M ${n1(hm[0] - 16)} ${n1(hm[1] - 38)} L ${n1(hm[0] + 16)} ${n1(hm[1] - 38)}`} size={5} color={HAUS.licht} seed={seed + 'hl'} />}
      <Ink d={`M ${n1(hm[0] - 14)} ${n1(hm[1] - 36)} L ${n1(hm[0] + 14)} ${n1(hm[1] - 36)} Q ${n1(hm[0] + 21)} ${n1(hm[1] - 36)} ${n1(hm[0] + 21)} ${n1(hm[1] - 29)} L ${n1(hm[0] + 21)} ${n1(hm[1] + 7)} Q ${n1(hm[0] + 21)} ${n1(hm[1] + 14)} ${n1(hm[0] + 14)} ${n1(hm[1] + 14)} L ${n1(hm[0] - 14)} ${n1(hm[1] + 14)} Q ${n1(hm[0] - 21)} ${n1(hm[1] + 14)} ${n1(hm[0] - 21)} ${n1(hm[1] + 7)} L ${n1(hm[0] - 21)} ${n1(hm[1] - 29)} Q ${n1(hm[0] - 21)} ${n1(hm[1] - 36)} ${n1(hm[0] - 14)} ${n1(hm[1] - 36)}`}
        size={6} color={kontur} f={f} wobble={WOB} seed={seed + 'hd'} />
      <circle cx={hm[0] - 11} cy={hm[1] - 26} r={3.2} fill={HAUS.kreide} opacity={0.5} />
      {[A.l[2], A.r[2]].map((h, i) => (
        <g key={i}>
          <ellipse cx={h[0]} cy={h[1]} rx={9} ry={11} fill={HAUS.haut} />
          <Ink d={ellD(h[0], h[1], 9, 11)} size={5} color={kontur} f={f} wobble={WOB} seed={seed + 'hh' + i} />
          <Ink d={`M ${n1(h[0] + (i ? -6 : 6))} ${n1(h[1] - 9)} L ${n1(h[0] + (i ? -13 : 13))} ${n1(h[1] - 14)}`} size={4.5} color={kontur} f={f} wobble={WOB} seed={seed + 'hf' + i} />
        </g>
      ))}
    </g>
  );
  // Handy am Ohr: Gerät senkrecht an der Kopfseite, Hand darüber
  const h = A.r[2];
  const ohr = zeigOhr && (
    <g>
      <g transform={`rotate(${n1(A.neig + neigung)} ${h[0]} ${h[1]})`}>
        <rect x={h[0] - 9} y={h[1] - 50} width={18} height={50} rx={5} fill={HAUS.geraet} />
        <Ink d={`M ${h[0] - 9} ${h[1] - 45} L ${h[0] - 9} ${h[1] - 5} M ${h[0] + 9} ${h[1] - 45} L ${h[0] + 9} ${h[1] - 5} M ${h[0] - 5} ${h[1] - 50} L ${h[0] + 5} ${h[1] - 50}`} size={5} color={kontur} f={f} wobble={WOB} seed={seed + 'od'} />
      </g>
      <ellipse cx={h[0] + 2} cy={h[1] - 8} rx={10} ry={13} fill={HAUS.haut} />
      <Ink d={ellD(h[0] + 2, h[1] - 8, 10, 13)} size={5} color={kontur} f={f} wobble={WOB} seed={seed + 'oh'} />
    </g>
  );
  // Stock: vom Griff in der Hand schräg nach vorn auf den Boden, setzt im Takt der Schritte auf
  const griff = H.map(A.r[2]);
  const stockD = mitStock && aktiv === 'locker'
    ? `M ${n1(griff[0] - 12)} ${n1(griff[1] + 2)} Q ${n1(griff[0] - 7)} ${n1(griff[1] - 9)} ${n1(griff[0] + 1)} ${n1(griff[1] - 2)} L ${n1(griff[0] + 14 + H.sn * 10 * H.amp)} 389`
    : '';
  const zeigL = !ohneArmL, zeigR = !ohneArmR;
  const armVorKopf = zeigOhr || aktiv === 'winken';
  return (
    <g>
      <Moebel art={sitz} nacht={nacht} f={f} seed={seed + 'mb'} />
      <Ink d={beine} size={9} color={kontur} f={f} wobble={WOB} seed={seed + 'bn'} />
      <g transform={`translate(0 ${n1(H.dy)}) rotate(${n1(H.lean)} 100 258)`}>
        <Torso v={variante} nacht={nacht} f={f} seed={seed} pulli={pulli} ruecken={ruecken} licht={zeigHandy ? li : 0} />
        {zeigL && <Ink d={glied(...A.l)} size={9} color={kontur} f={f} wobble={WOB} seed={seed + 'al'} />}
        {zeigR && !armVorKopf && <Ink d={glied(...A.r)} size={9} color={kontur} f={f} wobble={WOB} seed={seed + 'arr'} />}
        <g transform={kopfT}>
          <KopfZeichnung v={variante} nacht={nacht} f={f} seed={seed} uid={uid} mimik={mimik} mimikVon={mimikVon} mt={mt} fy={A.fy} blick={A.blick}
            rollen={rollen} traene={traene} licht={zeigHandy ? li : 0} ruecken={ruecken} blinzeln={blinzeln} alter={al} />
        </g>
        {handy}
        {zeigR && armVorKopf && <Ink d={glied(...A.r)} size={9} color={kontur} f={f} wobble={WOB} seed={seed + 'arr'} />}
        {ohr}
        {zeigR && aktiv === 'winken' && (
          <g>
            <Hand h={A.r[2]} ang={wAng} spreiz={19} len={15} r={9.5} kontur={kontur} f={f} seed={seed + 'wh'} />
            <Ink d={`M ${n1(A.r[2][0] + 30)} ${n1(A.r[2][1] - 18)} Q ${n1(A.r[2][0] + 40)} ${n1(A.r[2][1])} ${n1(A.r[2][0] + 30)} ${n1(A.r[2][1] + 18)} M ${n1(A.r[2][0] - 30)} ${n1(A.r[2][1] - 18)} Q ${n1(A.r[2][0] - 40)} ${n1(A.r[2][1])} ${n1(A.r[2][0] - 30)} ${n1(A.r[2][1] + 18)}`}
              size={5} color={kontur} f={f} wobble={WOB} seed={seed + 'wl'} />
          </g>
        )}
        {zeigL && !zeigHandy && <Hand h={A.l[2]} ang={90} spreiz={10} len={7} r={7.5} daumen={false} kontur={kontur} f={f} seed={seed + 'lh'} />}
        {zeigR && !zeigHandy && !zeigOhr && aktiv !== 'winken' && !stockD && <Hand h={A.r[2]} ang={90} spreiz={10} len={7} r={7.5} daumen={false} kontur={kontur} f={f} seed={seed + 'rh'} />}
      </g>
      {stockD && (
        <g>
          <Ink d={stockD} size={7} color={kontur} f={f} wobble={WOB} seed={seed + 'st'} />
          <circle cx={griff[0]} cy={griff[1]} r={8} fill={HAUS.haut} />
          <Ink d={ellD(griff[0], griff[1], 8)} size={5} color={kontur} f={f} wobble={WOB} seed={seed + 'sh'} />
        </g>
      )}
    </g>
  );
};
export const HausFigur: React.FC<HausFigurProps> = ({x, y, s = 1, flip, o = 1, grau = 0, ...rest}) => {
  const uid = useUid('hf');
  return (
    <svg style={{position: 'absolute', left: x - 100 * s, top: y - 400 * s, overflow: 'visible', opacity: o, transform: flip ? 'scaleX(-1)' : undefined,
      filter: grau > 0 ? `grayscale(${n1(clamp01(grau))}) brightness(${n1(1 - 0.08 * clamp01(grau))})` : undefined}}
      width={200 * s} height={400 * s} viewBox="0 0 200 400">
      <FigurG {...rest} uid={uid} />
    </svg>
  );
};

// Arm mit Ärmel (nur bei zwei Figuren, damit man sieht, wessen Arm es ist): Tuschekontur plus Pulli-Farbe innen
const Aermel: React.FC<{d: string; fill: string; kontur: string; f: number; seed: string; w?: number}> = ({d, fill, kontur, f, seed, w = 15}) => (
  <g>
    <Ink d={d} size={w} color={kontur} f={f} wobble={WOB} seed={seed} />
    <Ink d={d} size={w * 0.48} color={fill} f={f} wobble={WOB} seed={seed} />
  </g>
);
// Flache Hand ohne Daumen: ruhig auch in Daumennagelgröße
const FlachHand: React.FC<{h: Pt; ang: number; kontur: string; f: number; seed: string; r?: number}> = ({h, ang, kontur, f, seed, r = 10}) => (
  <Hand h={h} ang={ang} spreiz={6} len={11} r={r} daumen={false} kontur={kontur} f={f} seed={seed} />
);

// =====================================================================================================
// EINGEHAKT. Zwei Figuren gehen Arm in Arm nach rechts, gleiche Gehphase und gleiches Alter. Füße-Mitte bei (x, y), Fläche ca. 330 x 400 bei s = 1.
//   links/rechts: Varianten, alter 0..1, geht: Gehphase, p: 0 eingehakt .. 1 umarmen sich (stehen dabei aufrecht, Feder intern).
//   mimik beider Figuren (beim Umarmen automatisch innig), grau 0..1 für beide.
// =====================================================================================================
export const Eingehakt: React.FC<{
  x: number; y: number; s?: number; links?: Variante; rechts?: Variante; nacht?: boolean; alter?: number; geht?: number; p?: number; mimik?: Mimik;
  grau?: number; o?: number; f?: number; seed?: string;
}> = ({x, y, s = 1, links = 'vater', rechts = 'mutter', nacht = false, alter = 0, geht, p = 0, mimik = 'laecheln', grau = 0, o = 1, f = 0, seed = 'eh'}) => {
  const uid = useUid('eh');
  const kontur = nacht ? HAUS.kreide : HAUS.tusche;
  const e = federEase(p, 0.1);
  const u = clamp01(p);
  const off = mix(118, 92, e);
  const vor = 10 * clamp01(alter) * (1 - e);
  const gang = u > 0.02 ? undefined : geht;
  const HA = haltung(alter, gang, 0, vor);
  const HB = haltung(alter, gang, 0, vor);
  const mA = (q: Pt): Pt => HA.map(q);
  const mB = (q: Pt): Pt => {
    const r = HB.map(q);
    return [r[0] + off, r[1]];
  };
  const fA = pulliFarbe(links, nacht), fB = pulliFarbe(rechts, nacht);
  // eingehakt: A winkelt den Arm an, B schiebt den Arm durch die Beuge und legt die Hand auf A's Unterarm
  const aLink: [Pt, Pt, Pt] = [mA([139, 125]), mA([168, 194]), mA([132, 210])];
  const bLink: [Pt, Pt, Pt] = [mB([61, 125]), mB([40, 182]), [mA([158, 198])[0], mA([158, 198])[1] - 4]];
  // umarmen: innere Arme hinter dem Rücken, Hände auf der fernen Schulter; äußere Arme vorn herum zur Taille
  const aHug: [Pt, Pt, Pt] = [mA([139, 125]), mB([96, 150]), mB([142, 132])];
  const bHug: [Pt, Pt, Pt] = [mB([61, 125]), mA([104, 150]), mA([58, 132])];
  const aAus: [Pt, Pt, Pt] = [mA([61, 125]), mA([60, 196]), mB([52, 214])];
  const bAus: [Pt, Pt, Pt] = [mB([139, 125]), mB([140, 196]), mA([148, 214])];
  const aLoc: [Pt, Pt, Pt] = [mA([61, 125]), mA([41 - HA.sn * 8 * HA.amp, 186]), mA([42 - HA.sn * 18 * HA.amp, 240])];
  const bLoc: [Pt, Pt, Pt] = [mB([139, 125]), mB([159 + HB.sn * 8 * HB.amp, 186]), mB([158 + HB.sn * 18 * HB.amp, 240])];
  const mixArm = (a: [Pt, Pt, Pt], b: [Pt, Pt, Pt], t: number): [Pt, Pt, Pt] => [mixP(a[0], b[0], t), mixP(a[1], b[1], t), mixP(a[2], b[2], t)];
  const aIn = mixArm(aLink, aHug, e), bIn = mixArm(bLink, bHug, e);
  const aOut = mixArm(aLoc, aAus, e), bOut = mixArm(bLoc, bAus, e);
  const hinten = u > 0.45;
  const mim: Mimik = u > 0.5 ? 'innig' : mimik;
  const figA = (
    <g transform={`rotate(${n1(9 * e)} 100 102)`}>
      <FigurG variante={links} nacht={nacht} alter={alter} geht={gang} vorbeugen={vor} stock={false} mimik={mim} mimikVon={u > 0.02 ? mimik : undefined} mt={(u - 0.3) / 0.4}
        neigung={9 * e} ohneArmL ohneArmR f={f} seed={seed + 'A'} uid={uid + 'A'} />
    </g>
  );
  const figB = (
    <g transform={`translate(${n1(off)} 0)`}>
      <FigurG variante={rechts} nacht={nacht} alter={alter} geht={gang} vorbeugen={vor} stock={false} mimik={mim} mimikVon={u > 0.02 ? mimik : undefined} mt={(u - 0.3) / 0.4}
        neigung={-9 * e} ohneArmL ohneArmR f={f} seed={seed + 'B'} uid={uid + 'B'} />
    </g>
  );
  const ang = (a: [Pt, Pt, Pt]) => (Math.atan2(a[2][1] - a[1][1], a[2][0] - a[1][0]) * 180) / Math.PI;
  return (
    <svg style={{position: 'absolute', left: x - 158 * s, top: y - 400 * s, overflow: 'visible', opacity: o,
      filter: grau > 0 ? `grayscale(${n1(clamp01(grau))})` : undefined}} width={330 * s} height={400 * s} viewBox="0 0 330 400">
      {hinten && <Aermel d={glied(...aIn)} fill={fA} kontur={kontur} f={f} seed={seed + 'ai'} />}
      {hinten && <Aermel d={glied(...bIn)} fill={fB} kontur={kontur} f={f} seed={seed + 'bi'} />}
      {figA}
      {figB}
      {!hinten && <Aermel d={glied(...aIn)} fill={fA} kontur={kontur} f={f} seed={seed + 'ai'} />}
      {!hinten && <Aermel d={glied(...bIn)} fill={fB} kontur={kontur} f={f} seed={seed + 'bi'} />}
      <Aermel d={glied(...aOut)} fill={fA} kontur={kontur} f={f} seed={seed + 'ao'} />
      <Aermel d={glied(...bOut)} fill={fB} kontur={kontur} f={f} seed={seed + 'bo'} />
      <FlachHand h={aIn[2]} ang={hinten ? 100 : ang(aIn)} kontur={kontur} f={f} seed={seed + 'ha'} r={8} />
      <FlachHand h={bIn[2]} ang={hinten ? 80 : ang(bIn)} kontur={kontur} f={f} seed={seed + 'hb'} r={8} />
      <FlachHand h={aOut[2]} ang={ang(aOut)} kontur={kontur} f={f} seed={seed + 'hc'} r={8} />
      <FlachHand h={bOut[2]} ang={ang(bOut)} kontur={kontur} f={f} seed={seed + 'hd'} r={8} />
    </svg>
  );
};

// =====================================================================================================
// UMARMUNG. Vorn eine Figur von hinten (meist der Zuschauer, roter Rücken), dahinter eine Figur, deren Gesicht über die Schulter schaut.
// Beide Arme der vorderen Figur liegen sichtbar um die hintere (Ärmel in Pulli-Farbe), die Hände der hinteren liegen auf dem Rücken.
// Füße-Mitte bei (x, y), Fläche ca. 320 x 420 bei s = 1.
//   p: 0 auseinander .. 1 fest (roh, Feder intern), druck: 0..1 kurzes Festdrücken, mimik der hinteren Figur (Standard innig).
// =====================================================================================================
export const Umarmung: React.FC<{
  x: number; y: number; s?: number; vorne?: Variante; hinten?: Variante; nacht?: boolean; p?: number; druck?: number; mimik?: Mimik; mimikVon?: Mimik; mt?: number;
  traene?: number; o?: number; f?: number; seed?: string;
}> = ({x, y, s = 1, vorne = 'zuschauer', hinten = 'mutter', nacht = false, p = 1, druck = 0, mimik = 'innig', mimikVon, mt = 1, traene = 0, o = 1, f = 0, seed = 'um'}) => {
  const uid = useUid('um');
  const kontur = nacht ? HAUS.kreide : HAUS.tusche;
  const e = federEase(p, 0.1);
  const d = Math.sin(Math.PI * clamp01(druck));
  const fA = pulliFarbe(vorne, nacht), fB = pulliFarbe(hinten, nacht);
  // Körper liegen fast hintereinander, die Köpfe weichen zur Seite aus: vorne nach links, hinten nach rechts über die Schulter
  const bx = 64 + 14 * (1 - e) + 2 * d;
  const bT = `translate(${n1(bx)} 22) scale(0.94)`;
  const bKopf = `translate(${n1(26 + 14 * e)} ${n1(-2 * e)}) rotate(${n1(-3 - 5 * e - 3 * d)} 100 102)`;
  const aKopf = `translate(${n1(-4 - 12 * e)} ${n1(3 * e)}) rotate(${n1(-8 * e - 2 * d)} 100 102)`;
  // Hände der hinteren Figur auf dem roten Rücken
  const hL: Pt = mixP([78, 214], [124 + 3 * d, 196], e);
  const hR: Pt = mixP([226, 214], [164 - 3 * d, 174], e);
  const armL = `M 98 240 Q ${n1(mix(84, 98, e))} ${n1(mix(230, 212, e))} ${P(hL)}`;
  const armR = `M ${n1(bx + 134)} 160 Q ${n1(mix(244, 226, e))} ${n1(mix(206, 206, e))} ${P(hR)}`;
  // Arme der vorderen Figur: rechter über die Schulter der hinteren (Hand hängt hinter der Schulter), linker um die Taille (Hand an der Seite)
  const aR: [Pt, Pt, Pt] = [[178, 128], mixP([196, 170], [206, 112], e), mixP([194, 214], [232, 132], e)];
  const aL: [Pt, Pt, Pt] = [[102, 128], mixP([86, 182], [84, 168], e), mixP([94, 236], [104, 214], e)];
  const aLHand: Pt = mixP([90, 246], [bx + 136, 214], e);
  return (
    <svg style={{position: 'absolute', left: x - 160 * s, top: y - 420 * s, overflow: 'visible', opacity: o}} width={320 * s} height={420 * s} viewBox="0 0 320 420">
      {/* hintere Figur mit Beinen rechts neben denen der vorderen */}
      <g transform={bT}>
        <Ink d="M118 258 L120 386 L133 388 M144 258 L150 386 L163 388" size={9} color={kontur} f={f} wobble={WOB} seed={seed + 'bb'} />
        <Torso v={hinten} nacht={nacht} f={f} seed={seed + 'b'} />
        <g transform={bKopf}>
          <KopfZeichnung v={hinten} nacht={nacht} f={f} seed={seed + 'b'} uid={uid + 'b'} mimik={mimik} mimikVon={mimikVon} mt={mt} traene={traene} />
        </g>
      </g>
      {/* linke Hand der vorderen Figur an der Taille der hinteren (Arm läuft hinter ihr) */}
      {e > 0.3 && <FlachHand h={aLHand} ang={200} kontur={kontur} f={f} seed={seed + 'al'} r={9} />}
      {/* vordere Figur von hinten */}
      <g transform="translate(40 0)">
        <Ink d="M80 258 L77 386 L64 388 M120 258 L123 386 L136 388" size={9} color={kontur} f={f} wobble={WOB} seed={seed + 'ab'} />
        <g transform={`translate(100 186) scale(${n1(1 - 0.025 * d)} 1) translate(-100 -186)`}>
          <Torso v={vorne} nacht={nacht} f={f} seed={seed + 'a'} ruecken />
        </g>
        <g transform={aKopf}>
          <KopfZeichnung v={vorne} nacht={nacht} f={f} seed={seed + 'a'} uid={uid + 'a'} mimik="neutral" ruecken />
        </g>
      </g>
      <Aermel d={glied(...aL)} fill={fA} kontur={kontur} f={f} seed={seed + 'aa'} />
      <Aermel d={glied(...aR)} fill={fA} kontur={kontur} f={f} seed={seed + 'ar'} />
      <FlachHand h={aR[2]} ang={mix(90, 100, e)} kontur={kontur} f={f} seed={seed + 'arh'} r={9} />
      {/* Arme und Hände der hinteren Figur auf dem roten Rücken */}
      <Aermel d={armL} fill={fB} kontur={kontur} f={f} seed={seed + 'bl'} />
      <Aermel d={armR} fill={fB} kontur={kontur} f={f} seed={seed + 'br'} />
      <FlachHand h={hL} ang={-70} kontur={kontur} f={f} seed={seed + 'l'} />
      <FlachHand h={hR} ang={-115} kontur={kontur} f={f} seed={seed + 'r'} />
    </svg>
  );
};

// =====================================================================================================
// POV-HÄNDE mit roten Ärmeln (Ich-Sicht des Zuschauers). Baut auf GriffHaende aus KinderFiguren.tsx auf,
// das Handy bekommt eine Tuschekontur statt des grauen Kit-Rahmens. Boil wie die Hausfiguren auf Zweierschritten.
//   Anker (x, y) = Mitte des Handys, Handy 400 x 820 bei s = 1. children = Bildschirminhalt.
//   wisch: Phase 0..1 je Wisch (Daumen flickt hoch, Handy kippt mit). tipp: 0..1 ein Tipp (Daumen drückt, Handy sinkt, Kreis am Daumen).
// =====================================================================================================
const AERMEL = 'M -132 182 C -96 196 40 204 112 192 C 108 260 100 330 92 430 C 84 560 74 900 58 1760 L -260 1760 C -220 1000 -196 640 -176 440 C -160 320 -144 250 -132 182 Z';
const BUENDCHEN = 'M -136 214 C -96 228 40 236 108 224';
const FALTEN = 'M -60 300 Q -40 340 -52 400 M 40 330 Q 56 380 44 440 M -120 520 Q -100 560 -110 620';
const thumbTip = (wk: number, W: number, Hh: number): Pt => {
  // Daumennagel der rechten Hand (vgl. linkeHand in KinderFiguren: D(185, -216) um (10, -50) gedreht), dann gespiegelt an die rechte Ecke
  const p = rotP([185, -214], 6 - wk * 22, [10, -50]);
  return [W / 2 - p[0], Hh / 2 + p[1]];
};
const rundRechteck = (x0: number, y0: number, w: number, h: number, r: number) =>
  `M ${x0 + r} ${y0} L ${x0 + w - r} ${y0} Q ${x0 + w} ${y0} ${x0 + w} ${y0 + r} L ${x0 + w} ${y0 + h - r} Q ${x0 + w} ${y0 + h} ${x0 + w - r} ${y0 + h} `
  + `L ${x0 + r} ${y0 + h} Q ${x0} ${y0 + h} ${x0} ${y0 + h - r} L ${x0} ${y0 + r} Q ${x0} ${y0} ${x0 + r} ${y0 + 0.01}`;
export const PovHandy: React.FC<{
  x?: number; y?: number; s?: number; nacht?: boolean; f?: number; wisch?: number; tipp?: number; rot?: number; glow?: number; aermel?: string; o?: number; children?: React.ReactNode;
  /** Versatz der rechten Hand samt Ärmel in Bildpunkten (Daumen greift über das Gerät hinaus, z. B. Tipp auf einen Knopf außerhalb). Ohne: wie bisher. */
  daumen?: Pt;
  /** nur die versetzte rechte Hand samt Ärmel zeichnen (Ebene über Dingen, die vor dem Gerät schweben) */
  nurRechts?: boolean;
}> = ({x = 540, y = 1180, s = 1, nacht = true, f = 0, wisch = 0, tipp = 0, rot = 0, glow = 1, aermel, o = 1, children, daumen, nurRechts}) => {
  const cls = useUid('pov');
  const ink = nacht ? HAUS.kreide : HAUS.tusche;
  const rotA = aermel ?? (nacht ? HAUS.rot : HAUS.rotTag);
  const tk = Math.sin(Math.PI * clamp01(tipp));
  // Tipp: Daumen fährt per Wischkurve ein Stück, ohne den Flick-Rückweg
  const phase = tipp > 0 && tipp < 1 ? (Math.asin(Math.min(0.99, 0.42 * tk)) / (Math.PI / 2)) * 0.28 : wisch;
  const wk = wischKurve(phase);
  const kipp = rot + wk * 1.4;
  const dip = 10 * tk;
  const W = 400, Hh = 820, B = W * 0.025, R = W * 0.12;
  const tip = thumbTip(wk, W, Hh);
  const ring = clamp01((tipp - 0.45) / 0.55);
  // GriffHaende boilt alle 3 Frames; mit diesem Frame-Wert springt es wie die Hausfiguren alle 2 Frames
  const fG = Math.floor(f / 2) * 3;
  const wob = 2.2 / s;
  const box = 1400;
  const svgProps = {style: {position: 'absolute' as const, left: -box / 2, top: -box / 2, overflow: 'visible' as const}, width: box, height: box, viewBox: `${-box / 2} ${-box / 2} ${box} ${box}`};
  const aermelG = (sx: number, k: string) => (
    <g transform={`translate(${n1((sx * -W) / 2)} ${n1(Hh / 2)}) scale(${sx} 1)`}>
      <path d={AERMEL} fill={rotA} />
      <Ink d={AERMEL.replace(/ L -260 1760 .*$/, '')} size={12 / s} color={ink} f={f} wobble={wob} seed={'pa' + k} />
      <Ink d={`M -176 440 C -196 640 -220 1000 -260 1760`} size={12 / s} color={ink} f={f} wobble={wob} seed={'pb' + k} />
      <Ink d={BUENDCHEN} size={6 / s} color={ink} f={f} wobble={wob} seed={'pc' + k} />
      <Ink d={FALTEN} size={5 / s} color={HAUS.tusche} f={f} wobble={wob} seed={'pd' + k} />
    </g>
  );
  // Gerät: Kit-Rahmen per CSS ausblenden, eigener Körper und Tuschekontur im Gerät (zwischen hinteren Fingern und vorderen Händen)
  const geraet = (
    <>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={Hh}>
        <path d={rundRechteck(2, 2, W - 4, Hh - 4, R)} fill={HAUS.geraet} />
      </svg>
      <div style={{position: 'absolute', left: B, top: B, right: B, bottom: B, borderRadius: R - B, overflow: 'hidden', background: '#0A0A0D'}}>{children}</div>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 4}} width={W} height={Hh}>
        <Ink d={rundRechteck(3, 3, W - 6, Hh - 6, R)} size={13 / s} color={ink} f={f} wobble={wob} seed="povG" />
      </svg>
    </>
  );
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: o, transform: `translateY(${n1(dip * s)}px)`}}>
      <style>{`.${cls} > div > div { border-width: 0 !important; box-sizing: border-box !important; box-shadow: none !important; overflow: visible !important; background: transparent !important; }`}</style>
      {/* Bildschirmlicht als Glow hinter dem Gerät */}
      <div style={{position: 'absolute', left: x - 380 * s, top: y - 560 * s, width: 760 * s, height: 1120 * s, borderRadius: '50%',
        background: `radial-gradient(ellipse, ${HAUS.licht} 0%, transparent 62%)`, opacity: 0.22 * glow}} />
      {!daumen ? (
        <div className={cls} style={{position: 'absolute', inset: 0}}>
          <GriffHaende x={x} y={y} s={s} objekt="handy" groesse="erwachsen" spreiz={40} armLaenge={1200} seed="povH" ink={ink} haut={HAUS.haut} f={fG} wisch={phase} rot={rot} glow={0}>
            {geraet}
          </GriffHaende>
        </div>
      ) : (() => {
        // Schichten: rechte hintere Finger (versetzt), Gerät, linke Hand, rechte Hand (versetzt). Teilung an der Gerätemitte.
        const teil = (zeig: 'hinten' | 'geraet' | 'vorn', seite: 'L' | 'R' | 'LR', k: string) => {
          const cut = x - 10;
          const clip = seite === 'L' ? `polygon(-400px -400px, ${cut}px -400px, ${cut}px 2400px, -400px 2400px)`
            : seite === 'R' ? `polygon(${cut}px -400px, 1500px -400px, 1500px 2400px, ${cut}px 2400px)` : undefined;
          const versatz = seite === 'R' ? `translate(${n1(daumen[0])}px, ${n1(daumen[1])}px)` : undefined;
          const css = zeig === 'hinten' ? `.${cls}${k} > div > div, .${cls}${k} > div > svg:last-of-type { display: none !important; }`
            : zeig === 'geraet' ? `.${cls}${k} > div > svg { display: none !important; }`
            : `.${cls}${k} > div > div, .${cls}${k} > div > svg:first-of-type { display: none !important; }`;
          return (
            <div key={k} style={{position: 'absolute', inset: 0, transform: versatz}}>
              <style>{css}</style>
              <div className={`${cls} ${cls}${k}`} style={{position: 'absolute', inset: 0, clipPath: clip}}>
                <GriffHaende x={x} y={y} s={s} objekt="handy" groesse="erwachsen" spreiz={40} armLaenge={1200} seed="povH" ink={ink} haut={HAUS.haut} f={fG} wisch={phase} rot={rot} glow={0}>
                  {zeig === 'geraet' ? geraet : null}
                </GriffHaende>
              </div>
            </div>
          );
        };
        if (nurRechts) return teil('vorn', 'R', 'vr');
        return <>{teil('hinten', 'L', 'hl')}{teil('hinten', 'R', 'hr')}{teil('geraet', 'LR', 'g')}{teil('vorn', 'L', 'vl')}{!nurRechts && teil('vorn', 'R', 'vr')}</>;
      })()}
      {!(daumen && nurRechts) && <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `scale(${s}) rotate(${n1(kipp)}deg)`}}>
        <svg {...svgProps}>
          {aermelG(1, 'L')}
          {!daumen && aermelG(-1, 'R')}
          {ring > 0 && ring < 1 && <circle cx={tip[0]} cy={tip[1] - 26} r={20 + 70 * ring} fill="none" stroke={HAUS.kreide} strokeWidth={6 * (1 - ring)} opacity={0.9 * (1 - ring)} />}
        </svg>
      </div>}
      {daumen && (
        <div style={{position: 'absolute', left: x + daumen[0], top: y + daumen[1], width: 0, height: 0, transform: `scale(${s}) rotate(${n1(kipp)}deg)`}}>
          <svg {...svgProps}>{aermelG(-1, 'R')}</svg>
        </div>
      )}
    </div>
  );
};

// =====================================================================================================
// ROTSTIFT. Koordinaten in Bildpunkten des ganzen Bilds (1080 x 1920).
//   rotStrichPfad / rotKreisPfad liefern den Pfad, stiftSpitze(d, p) die Position der Spitze, damit Rotstift dem Strich folgt.
// =====================================================================================================
export type Box = {x: number; y: number; w: number; h: number};
const ZUG = Easing.bezier(0.55, 0, 0.15, 1);
const rotFarbe = (nacht: boolean) => (nacht ? HAUS.rot : HAUS.rotTag);
// Zeitverlauf eines Handstrichs: kurz anziehen, schnell, am Ende abbremsen
export const zugP = (t: number, start: number, dauer: number) => {
  const u = clamp01((t - start) / Math.max(0.001, dauer));
  return ZUG(u);
};
// Strich durch eine Textbox: beginnt links vor der Box, endet rechts darüber hinaus, steigt leicht, kleiner Haken am Anfang
export const rotStrichPfad = (b: Box, seed = 'rs', ueber = 0.06) => {
  const j = (k: number) => noise2D(seed, k, 0.3);
  const x0 = b.x - b.w * ueber, x1 = b.x + b.w * (1 + ueber);
  const y0 = b.y + b.h * (0.56 + 0.05 * j(1)), y1 = b.y + b.h * (0.44 + 0.05 * j(2));
  const w = x1 - x0;
  return `M ${n1(x0 - 8)} ${n1(y0 - 10)} Q ${n1(x0 - 4)} ${n1(y0 + 2)} ${n1(x0 + 10)} ${n1(y0 + 1)} `
    + `C ${n1(x0 + w * 0.35)} ${n1(y0 - 4 + 6 * j(3))} ${n1(x0 + w * 0.65)} ${n1(y1 + 6 + 6 * j(4))} ${n1(x1)} ${n1(y1)}`;
};
// Kreis um eine Box: Ellipse mit Handzittern, etwas mehr als eine Runde, Anfang und Ende überlappen versetzt
export const rotKreisPfad = (b: Box, seed = 'rk', pad = 26) => {
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const rx = b.w / 2 + pad, ry = b.h / 2 + pad;
  const a0 = (-200 * Math.PI) / 180;
  const n = 64, run = Math.PI * 2 * 1.12;
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = a0 - run * u;
    const r = 1.05 - 0.09 * u + 0.025 * noise2D(seed, u * 4, 0);
    const p: Pt = [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
    pts.push(rotP(p, -4, [cx, cy]));
  }
  // Catmull-Rom zu kubischen Bézierkurven
  let d = `M ${P(pts[0])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${P(c1)} ${P(c2)} ${P(p2)}`;
  }
  return d;
};
const LEN = new Map<string, number>();
export const stiftSpitze = (d: string, p: number): {x: number; y: number} => {
  let L = LEN.get(d);
  if (L === undefined) { L = getLength(d); LEN.set(d, L); }
  const q = getPointAtLength(d, L * clamp01(p));
  return q ? {x: q.x, y: q.y} : {x: 0, y: 0};
};
const Vollbild: React.FC<{o?: number; children: React.ReactNode}> = ({o = 1, children}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o, pointerEvents: 'none'}} width={1080} height={1920}>{children}</svg>
);
export const RotStrich: React.FC<{box: Box; p: number; nacht?: boolean; dicke?: number; ueber?: number; f?: number; seed?: string; o?: number}> =
  ({box, p, nacht = false, dicke, ueber = 0.06, f = 0, seed = 'rs', o = 1}) => {
    if (p <= 0) return null;
    const d = rotStrichPfad(box, seed, ueber);
    return <Vollbild o={o}><Ink d={d} p={p} size={dicke ?? Math.max(14, Math.min(28, box.h * 0.2))} color={rotFarbe(nacht)} f={f} wobble={1.2} seed={seed} /></Vollbild>;
  };
export const RotKreis: React.FC<{box: Box; p: number; nacht?: boolean; dicke?: number; pad?: number; f?: number; seed?: string; o?: number}> =
  ({box, p, nacht = false, dicke = 14, pad = 26, f = 0, seed = 'rk', o = 1}) => {
    if (p <= 0) return null;
    return <Vollbild o={o}><Ink d={rotKreisPfad(box, seed, pad)} p={p} size={dicke} color={rotFarbe(nacht)} f={f} wobble={1.2} seed={seed} /></Vollbild>;
  };
// Gezeichneter Rotstift, Spitze bei (x, y). rot = Neigung (Grad, Schaft nach rechts oben). lt = Sekunden fürs Schweben (0 = still).
// schwebt: 0 Spitze liegt auf (beim Zeichnen) .. 1 schwebt mit Abstand und Schatten.
export const Rotstift: React.FC<{x: number; y: number; s?: number; rot?: number; nacht?: boolean; lt?: number; schwebt?: number; f?: number; o?: number; seed?: string}> =
  ({x, y, s = 1, rot = 32, nacht = false, lt = 0, schwebt = 1, f = 0, o = 1, seed = 'stift'}) => {
    const kontur = nacht ? HAUS.kreide : HAUS.tusche;
    const rotK = rotFarbe(nacht);
    const bob = schwebt * (Math.sin(lt * 2.1) * 7 - 10);
    const r = rot + schwebt * Math.sin(lt * 1.3) * 2.5;
    const sh = 6 + 16 * schwebt;
    const schaft = 'M -17 -44 L -17 -300 L 17 -300 L 17 -44 Z';
    const kegel = 'M -17 -44 L -3 -6 L 3 -6 L 17 -44 Z';
    return (
      <svg style={{position: 'absolute', left: x - 360 * s, top: y + bob * s - 360 * s, overflow: 'visible', opacity: o,
        filter: `drop-shadow(${n1(sh * s)}px ${n1(sh * 1.4 * s)}px 0 rgba(0,0,0,${nacht ? 0.55 : 0.16}))`}} width={720 * s} height={720 * s} viewBox="-360 -360 720 720">
        <g transform={`rotate(${n1(r)})`}>
          <path d={kegel} fill={HAUS.holz} />
          <path d="M -5 -12 L 0 0 L 5 -12 Z" fill={rotK} />
          <path d={schaft} fill={rotK} />
          <path d="M 4 -44 L 4 -300 L 17 -300 L 17 -44 Z" fill="#000" opacity={0.14} />
          <path d="M -17 -282 L 17 -282 L 17 -300 L -17 -300 Z" fill="#000" opacity={0.28} />
          <Ink d={`${schaft} ${kegel}`} size={7} color={kontur} f={f} wobble={WOB} seed={seed} />
          <Ink d="M -2 -52 L -2 -292" size={3} color={HAUS.tusche} f={f} wobble={WOB} seed={seed + 'k'} />
          <Ink d="M -14 -44 Q -9 -40 -5 -45 Q 0 -40 5 -45 Q 9 -40 14 -44" size={3.5} color={HAUS.tusche} f={f} wobble={WOB} seed={seed + 'z'} />
        </g>
      </svg>
    );
  };
