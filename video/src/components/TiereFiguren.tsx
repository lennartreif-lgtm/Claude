import React from 'react';
import {getLength, getPointAtLength} from '@remotion/paths';
import {Ink} from './Zeichner';
import {ERW, Schraffur, geste} from './Erwachsene';
import {F} from '../theme';

// =====================================================================================================
// Paket 35 "Ich liebe Tiere" (22.12.2026): Figuren des Zeichners. Stil wie Erwachsene.tsx (CI 2.0, Tusche auf Papier).
//   Tier        Hund, Schwein, Kuh: ein Körperbau, gleiche Sitz- und Liegehaltung, nur Kopf und Schwanz tauschen.
//   DuSofa      "du" frontal auf dem Sofa, Bello auf dem Schoß, Handy links, Bratwurst rechts (S2, S8).
//   DuProfil    "du" im Profil mit Papierfenster im Kopf, Biss (S6).
//   Versuchsperson, Forscherin (S4).
// Rot nur am Pullover von "du".
// =====================================================================================================
const {papier: PAP, tusche: TU, grau: GR, rot: ROT} = ERW;

type Pt = [number, number];
const n1 = (v: number) => (Math.round(v * 10) / 10).toString();
const P = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const nrm = (a: Pt): Pt => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const perp = (a: Pt): Pt => [-a[1], a[0]];
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixP = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const deg = (v: Pt) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
const smooth = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const ellD = (cx: number, cy: number, rx: number, ry = rx) =>
  `M ${n1(cx - rx)} ${n1(cy)} A ${n1(rx)} ${n1(ry)} 0 1 0 ${n1(cx + rx)} ${n1(cy)} A ${n1(rx)} ${n1(ry)} 0 1 0 ${n1(cx - rx)} ${n1(cy)} Z`;
const offen = (d: string) => d.replace(/\s*Z\s*$/, '');
// Blinzeln wie in Erwachsene.tsx: alle ~3,4 s, 5 Frames
const blinzeln = (f: number, versatz: number) => { const k = (((f + versatz) % 102) + 102) % 102; return k < 5 ? Math.sin((Math.PI * k) / 5) : 0; };
const atem = (f: number, periode = 3.8, versatz = 0) => Math.sin(((f / 30 + versatz) * 2 * Math.PI) / periode);

// Catmull-Rom durch Punkte
const kurve = (pts: Pt[], zu = false) => {
  const n = pts.length;
  const g = (i: number) => (zu ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${P(pts[0])}`;
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C ${P(add(p1, mul(sub(p2, p0), 1 / 6)))} ${P(sub(p2, mul(sub(p3, p1), 1 / 6)))} ${P(p2)}`;
  }
  return zu ? d + ' Z' : d;
};

// Strich (Umrisse ab w 6 werden wie in Erwachsene.tsx auf 7 bis 9 px angehoben) und Fläche. p < 1: Strich zieht sich zurück.
// Innerhalb einer skalierten Gruppe (Tierkopf) gleicht SK die Strichstärke aus, damit alle Linien gleich dick bleiben.
const SK = React.createContext(1);
const S: React.FC<{d: string; w?: number; c?: string; k: string; p?: number}> = ({d, w = 6.5, c = TU, k, p = 1}) => {
  const sk = React.useContext(SK);
  return p <= 0.02 ? null : <Ink d={d} size={(w >= 5.9 ? w * 1.22 : w) / sk} color={c} seed={k} p={p} />;
};
const Fl: React.FC<{d: string; c?: string}> = ({d, c = PAP}) => <path d={d} fill={c} />;

// Gestrichelte Linie als viele kurze Teilpfade (Ink zeichnet sie der Reihe nach)
const STRICHEL = new Map<string, string>();
const strichel = (d: string, an = 15, aus = 11) => {
  const hit = STRICHEL.get(d);
  if (hit) return hit;
  const L = getLength(d);
  const out: string[] = [];
  for (let s = 0; s < L - 3; s += an + aus) {
    const a = getPointAtLength(d, s), b = getPointAtLength(d, Math.min(L, s + an));
    if (a && b) out.push(`M ${n1(a.x)} ${n1(a.y)} L ${n1(b.x)} ${n1(b.y)}`);
  }
  const r = out.join(' ');
  STRICHEL.set(d, r);
  return r;
};

// Glied als Schlauch von a nach b (wie seg in Erwachsene.tsx)
const seg = (a: Pt, b: Pt, wa: number, wb: number, bauch = 0) => {
  const u = nrm(sub(b, a)), p = perp(u), m = mixP(a, b, 0.5), wm = (wa + wb) / 2;
  const side = (k: number) => {
    const A = add(a, mul(p, (k * wa) / 2)), B = add(b, mul(p, (k * wb) / 2)), M = add(m, mul(p, k * (wm / 2 + bauch)));
    const c = sub(mul(M, 2), mul(add(A, B), 0.5));
    return {A, B, d: `M ${P(A)} Q ${P(c)} ${P(B)}`, c};
  };
  const L = side(1), R = side(-1);
  const fill = `M ${P(L.A)} Q ${P(L.c)} ${P(L.B)} A ${n1(wb / 2)} ${n1(wb / 2)} 0 0 0 ${P(R.B)} Q ${P(R.c)} ${P(R.A)} A ${n1(wa / 2)} ${n1(wa / 2)} 0 0 0 ${P(L.A)} Z`;
  return {L: L.d, R: R.d, kappeA: `M ${P(R.A)} A ${n1(wa / 2)} ${n1(wa / 2)} 0 0 0 ${P(L.A)}`, kappeB: `M ${P(L.B)} A ${n1(wb / 2)} ${n1(wb / 2)} 0 0 0 ${P(R.B)}`, fill};
};
const Glied: React.FC<{a: Pt; b: Pt; c: Pt; w: [number, number, number]; fill: string; k: string; lw?: number}> = ({a, b, c, w, fill, k, lw = 6}) => {
  const o = seg(a, b, w[0], w[1], 3), u = seg(b, c, w[1] * 0.94, w[2], 2);
  return (
    <g>
      <Fl d={o.fill} c={fill} /><S d={o.L} w={lw} k={k + '1'} /><S d={o.R} w={lw} k={k + '2'} /><S d={o.kappeB} w={lw} k={k + '3'} />
      <Fl d={u.fill} c={fill} /><S d={u.L} w={lw} k={k + '4'} /><S d={u.R} w={lw} k={k + '5'} />
    </g>
  );
};
const Buehne: React.FC<{x: number; y: number; s: number; flip?: boolean; o?: number; children: React.ReactNode}> = ({x, y, s, flip, o = 1, children}) => (
  <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o}} width={1} height={1}>
    <g transform={`scale(${flip ? -s : s} ${s})`}>{children}</g>
  </svg>
);

// Faust von der Handrückenseite (Kopie der Form aus Erwachsene.tsx). Lokal: Gegenstand entlang y, Unterarm von links unten.
const FAUST = {
  umriss: 'M -38 6 C -34 -12 -18 -24 0 -26 C 16 -27 28 -20 32 -8 C 37 6 34 20 25 28 C 16 35 2 36 -12 32 C -24 28 -34 20 -38 10',
  daumen: 'M -20 -22 C -10 -36 8 -40 22 -32 C 26 -29 26 -24 22 -21',
  knoechel: 'M -6 -20 C 6 -14 12 -4 12 8 C 12 18 9 26 4 31',
  finger: 'M 24 -8 C 28 -5 30 -1 30 3 M 22 9 C 26 12 27 15 26 19 M 15 24 C 18 27 18 29 17 31',
};
const Faust: React.FC<{at: Pt; rot: number; s?: number; spiegel?: boolean; k: string}> = ({at, rot, s = 1, spiegel, k}) => (
  <g transform={`translate(${P(at)}) rotate(${n1(rot)}) scale(${spiegel ? -s : s} ${s})`}>
    <Fl d={FAUST.umriss + ' Z'} />
    <S d={FAUST.umriss} w={6.5 / s} k={k + 'f1'} />
    <Fl d={FAUST.daumen + ' C 10 -18 -6 -16 -20 -22 Z'} />
    <S d={FAUST.daumen} w={5 / s} k={k + 'f2'} />
    <S d={FAUST.knoechel} w={3.5 / s} k={k + 'f4'} />
    <S d={FAUST.finger} w={3.5 / s} k={k + 'f5'} />
  </g>
);

// =====================================================================================================
// BRATWURST IM BRÖTCHEN (nur als Gegenstand in der Hand; das eigenständige Objekt baut der Illustrator).
//   Lokal: Griff bei (0, 0), Wurst zeigt nach +x, Spitze bei x 168. bissen = Zahl der Bisse an der Spitze.
// =====================================================================================================
export const WURST = {laenge: 186, bissTiefe: 34};
const WurstInHand: React.FC<{bissen?: number; k: string}> = ({bissen = 0, k}) => {
  const id = 'wu' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const T = WURST.laenge - WURST.bissTiefe * Math.max(0, bissen);
  const kante = `M ${n1(T + 8)} -34 Q ${n1(T - 14)} -22 ${n1(T)} -6 Q ${n1(T - 16)} 8 ${n1(T + 6)} 28`;
  const clip = `M -80 -70 L ${n1(T + 8)} -70 L ${n1(T + 8)} -34 Q ${n1(T - 14)} -22 ${n1(T)} -6 Q ${n1(T - 16)} 8 ${n1(T + 6)} 28 L ${n1(T + 6)} 70 L -80 70 Z`;
  // Brötchen (hinten), Wurst ragt an beiden Enden heraus, Senf als Wellenlinie, Brötchen (vorn)
  const BROT_H = 'M -24 -2 C -22 -26 20 -34 76 -34 C 132 -34 156 -26 158 -2 Z';
  const WURST_F = 'M -44 -14 C -58 -14 -58 10 -44 10 L 186 10 C 200 10 200 -14 186 -14 Z';
  const BROT_V = 'M -24 0 C -24 26 20 32 76 32 C 132 32 158 26 158 0 C 120 10 20 10 -24 0 Z';
  return (
    <g>
      {bissen > 0 && <defs><clipPath id={id}><path d={clip} /></clipPath></defs>}
      <g clipPath={bissen > 0 ? `url(#${id})` : undefined}>
        <Fl d={BROT_H} /><S d={offen(BROT_H)} w={5} k={k + 'b1'} />
        <Fl d={WURST_F} c={GR} /><S d={offen(WURST_F)} w={5} k={k + 'w'} />
        <S d="M -30 -6 Q -20 -16 -10 -6 T 10 -6 T 30 -6 T 50 -6 T 70 -6 T 90 -6 T 110 -6 T 130 -6 T 150 -6 T 170 -6" w={3} k={k + 'senf'} />
        <Fl d={BROT_V} /><S d={offen(BROT_V)} w={5} k={k + 'b2'} />
        <S d="M 20 20 C 50 24 90 24 120 20" w={2.4} k={k + 'bk'} />
      </g>
      {bissen > 0 && <S d={kante} w={4} k={k + 'biss'} />}
    </g>
  );
};

// =====================================================================================================
// TIER. Hund, Schwein und Kuh mit genau demselben Körper und derselben Haltung, Blick nach rechts.
//   Anker (x, y): Boden unter der Körpermitte ('sitzt') bzw. Bauchlinie ('liegt'). Sitzend etwa 560 hoch, 500 breit bei s = 1.
//   Empfohlene Größe: s 0,7 bis 1 (Linie 6 bis 8 px), auf dem Schoß von DuSofa 0,82 (wird dort gesetzt).
// =====================================================================================================
export type TierArt = 'hund' | 'schwein' | 'kuh';
export type TierPose = {
  art: TierArt;
  /** 'sitzt' wie ein Hund auf dem Boden, 'liegt' auf dem Schoß (Vorderpfoten hängen) */ haltung?: 'sitzt' | 'liegt';
  /** nur 'liegt': 0 Kopf liegt auf, 1 Kopf gehoben */ kopf?: number;
  /** Pupille: x -1 zurück .. 1 nach vorn, y -1 hoch .. 1 runter */ blick?: [number, number];
  /** Kopfneigung in Grad (+ = Schnauze runter) */ neig?: number;
  /** 0..1 Zusammenzucken: Ohren flach, Körper 4 % kleiner, Augen halb zu */ zucken?: number;
  /** 0..1 Angst: kleine Pupillen, Brauen innen hoch, Zitterstriche */ angst?: number;
  /** 0..1 Striche fallen weg (Fell, Wimpern, Glanz, Ohrspannung, Brauen, Mund, Pupille), 1 = Piktogramm mit leerem Augenkreis */ ausduennen?: number;
  /** Namensschild am Halsband: 'Bello' (Text, wird groß geschrieben), 'leer' = leerer Kreis, weglassen = kein Halsband */ schild?: string;
  /** Pendelwinkel des Schilds in Grad (ohne Angabe leises Pendeln) */ schwing?: number;
  /** 0..1 graue gestrichelte Teilstücklinien zeichnen sich (nur 'sitzt') */ metzger?: number;
  /** 0..1 Schwanz wedelt */ wedeln?: number;
  /** 0..1 Augen zu (überschreibt das Blinzeln, wenn größer) */ zu?: number;
  /** Papierlinien statt Tusche (für das rote Bild) */ papier?: boolean;
};
export type TierProps = TierPose & {x: number; y: number; s?: number; f: number; flip?: boolean; o?: number};

type KopfDef = {umriss: string; ohr: string; ohrDreh: Pt; ohrFill: string; ohrInnen: string; flach: number; haengen: number;
  vorne: (st: TierStift, aus: (a: number) => number, k: string) => React.ReactNode; hinten?: (st: TierStift, k: string) => React.ReactNode; wimpern?: boolean};
type TierStift = {li: string; fl: (c: string) => string};
const SCHAEDEL = 'M -55 30 C -70 -10 -56 -70 0 -76 C 36 -79 ';
const KOEPFE: Record<TierArt, KopfDef> = {
  hund: {
    umriss: SCHAEDEL + '58 -60 66 -38 C 74 -30 102 -28 128 -24 C 148 -21 152 2 140 14 C 120 28 82 32 56 36 C 30 42 -22 50 -55 30 Z',
    ohr: 'M -28 -66 C -6 -78 18 -72 16 -52 C 14 -24 6 6 -10 26 C -20 38 -42 34 -42 16 C -44 -14 -42 -48 -28 -66 Z', ohrDreh: [-8, -66], ohrFill: GR,
    ohrInnen: 'M -12 -50 C -10 -22 -16 4 -24 16', flach: 30, haengen: 10,
    vorne: (st, aus, k) => <>
      <Fl d={ellD(140, -12, 14, 11)} c={st.li} />
      <S d="M 136 16 C 122 22 100 22 84 16" w={3.6} c={st.li} k={k + 'mund'} p={aus(0.7)} />
      <S d="M 84 16 C 79 12 79 6 83 2" w={2.6} c={st.li} k={k + 'lefze'} p={aus(0.55)} />
    </>,
  },
  schwein: {
    umriss: SCHAEDEL + '60 -62 72 -42 C 86 -34 104 -34 122 -36 L 122 24 C 100 26 80 32 56 38 C 30 44 -22 50 -55 30 Z',
    ohr: 'M -26 -62 C -18 -96 6 -114 38 -112 C 34 -90 22 -70 6 -58 Z', ohrDreh: [-10, -62], ohrFill: PAP,
    ohrInnen: 'M -12 -70 C -2 -88 12 -98 28 -102', flach: -62, haengen: 26,
    vorne: (st, aus, k) => <>
      <Fl d={ellD(124, -6, 15, 30)} c={st.fl(PAP)} />
      <S d={ellD(124, -6, 15, 30)} w={5} c={st.li} k={k + 'scheibe'} />
      <g opacity={aus(0.75)}><Fl d={ellD(128, -16, 3.6, 6.5)} c={st.li} /><Fl d={ellD(128, 5, 3.6, 6.5)} c={st.li} /></g>
      <S d="M 112 28 C 100 36 84 36 72 28" w={3.6} c={st.li} k={k + 'mund'} p={aus(0.7)} />
      <S d="M 44 20 C 54 16 62 8 64 -2" w={2.6} c={st.li} k={k + 'backe'} p={aus(0.55)} />
    </>,
  },
  kuh: {
    umriss: SCHAEDEL + '60 -62 72 -42 C 92 -32 112 -26 126 -18 C 150 -6 150 30 132 40 C 112 48 82 46 56 40 C 30 44 -22 50 -55 30 Z',
    ohr: 'M -28 -46 C -60 -70 -100 -64 -110 -46 C -98 -28 -60 -26 -30 -32 Z', ohrDreh: [-28, -38], ohrFill: PAP,
    ohrInnen: 'M -38 -42 C -62 -50 -84 -50 -98 -46', flach: -38, haengen: -24, wimpern: true,
    hinten: (st, k) => <g transform="translate(-26 8)">
      <Fl d="M -8 -72 C -18 -98 -6 -120 18 -126 C 12 -108 12 -90 16 -74 Z" c={st.fl(PAP)} />
      <S d="M -8 -72 C -18 -98 -6 -120 18 -126 C 12 -108 12 -90 16 -74" w={4.5} c={st.li} k={k + 'horn2'} />
    </g>,
    vorne: (st, aus, k) => <>
      <g opacity={0.25 + 0.75 * aus(0.5)}><Fl d="M 108 -24 C 140 -18 152 26 132 40 C 114 48 96 42 92 22 C 88 2 94 -22 108 -24 Z" c={st.fl(GR)} /></g>
      <S d="M 108 -24 C 96 -22 88 2 92 22 C 96 42 114 48 132 40" w={4.5} c={st.li} k={k + 'maul'} />
      <g opacity={aus(0.75)}><Fl d={ellD(133, 2, 4, 7.5)} c={st.li} /></g>
      <S d="M 128 42 C 118 47 106 47 97 43" w={3} c={st.li} k={k + 'mund'} p={aus(0.7)} />
      <Fl d="M -8 -72 C -18 -98 -6 -120 18 -126 C 12 -108 12 -90 16 -74 Z" c={st.fl(PAP)} />
      <S d="M -8 -72 C -18 -98 -6 -120 18 -126 C 12 -108 12 -90 16 -74" w={4.5} c={st.li} k={k + 'horn'} />
    </>,
  },
};
const SCHWAENZE: Record<TierArt, {d: string; w: number; quaste?: boolean}> = {
  hund: {d: 'M -150 -40 C -196 -30 -232 -52 -244 -92 C -248 -108 -240 -118 -230 -114', w: 13},
  schwein: {d: 'M -160 -80 C -206 -80 -238 -104 -226 -128 C -212 -148 -184 -136 -192 -114 C -200 -96 -234 -98 -250 -118', w: 7},
  kuh: {d: 'M -150 -70 C -190 -66 -206 -40 -206 -12', w: 6, quaste: true},
};

// Körper sitzend (Anker Boden) und liegend (Anker Bauchlinie)
const SITZ = {
  torso: 'M 40 -428 C -50 -370 -150 -280 -168 -160 C -182 -70 -140 -8 -70 -6 L 70 -6 C 112 -40 124 -150 116 -240 C 110 -310 104 -370 100 -410',
  keule: 'M -160 -150 C -140 -200 -80 -215 -40 -195 C 10 -170 20 -100 0 -50 C -14 -18 -40 -6 -72 -6',
  keuleZu: ' L -150 -40 C -175 -80 -175 -120 -160 -150 Z',
  pfoteH: 'M -40 -4 L 34 -4 C 56 -4 60 -32 36 -36 L -40 -36 Z',
  bein: 'M 104 -250 C 100 -180 100 -110 104 -34 L 120 -32 C 140 -26 138 -2 118 -2 L 84 -2 C 66 -2 58 -8 58 -26 C 54 -80 50 -160 48 -240 Z',
  fell: 'M 116 -300 C 108 -290 110 -280 116 -272 M 112 -262 C 104 -252 106 -242 112 -236 M -130 -120 C -110 -132 -88 -132 -72 -122 M -70 -334 C -58 -330 -48 -330 -38 -332',
  zehen: {hund: 'M 98 -4 C 102 -12 102 -20 98 -28 M 112 -4 C 116 -12 116 -20 112 -28 M 22 -6 C 26 -14 26 -22 22 -30', huf: 'M 104 -4 C 106 -12 106 -20 104 -28 M 26 -6 C 28 -14 28 -22 26 -30'},
  kopf: [112, -432] as Pt, nacken: [70, -400] as Pt, schwanz: [0, 0] as Pt,
  zitter: 'M -196 -270 C -204 -258 -204 -242 -196 -230 M -214 -262 C -220 -252 -220 -242 -214 -234',
  flecken: 'M -104 -318 C -74 -338 -32 -326 -38 -294 C -44 -264 -88 -262 -108 -284 C -118 -296 -116 -310 -104 -318 Z M -136 -150 C -112 -172 -74 -162 -78 -132 C -82 -108 -118 -108 -132 -124 C -140 -134 -142 -144 -136 -150 Z',
  metzger: ['M 34 -414 C 52 -378 82 -342 118 -334', 'M -62 -352 C -40 -292 10 -244 114 -236', 'M -166 -168 C -132 -208 -74 -220 -38 -198', 'M -96 -330 C -98 -300 -104 -270 -112 -236'],
};
const LIEG = {
  torso: 'M 112 -132 C 60 -146 -60 -150 -140 -130 C -190 -112 -200 -50 -180 -22 C -170 -6 -150 -2 -130 -2 L 90 -2 C 126 -8 140 -50 128 -92',
  keule: 'M -170 -64 C -160 -112 -110 -128 -70 -112 C -36 -98 -28 -52 -48 -24 C -62 -8 -90 -2 -120 -2',
  keuleZu: ' L -176 -20 C -182 -36 -178 -52 -170 -64 Z',
  pfoteH: 'M -80 -2 L -6 -2 C 18 -2 22 -28 0 -30 L -80 -30 Z',
  bein: 'M 100 -60 C 98 -10 100 40 100 74 C 112 82 112 98 96 102 C 82 106 68 100 66 84 C 66 40 62 -10 60 -60 Z',
  fell: 'M -150 -74 C -130 -86 -110 -86 -94 -76 M 0 -128 C 12 -124 24 -122 36 -122 M -90 -130 C -78 -126 -66 -124 -54 -124',
  zehen: {hund: 'M 78 102 C 80 94 80 88 78 82 M 90 102 C 92 94 92 88 90 82 M -14 -4 C -10 -12 -10 -20 -14 -28', huf: 'M 84 104 C 85 96 85 90 84 82 M -12 -4 C -10 -12 -10 -20 -12 -28'},
  nacken: [100, -112] as Pt, schwanz: [-26, 20] as Pt,
  zitter: 'M -90 -168 C -80 -176 -66 -178 -54 -176 M -84 -186 C -74 -192 -64 -194 -54 -192',
  flecken: 'M -60 -138 C -30 -150 10 -140 4 -112 C -2 -86 -46 -86 -64 -106 C -72 -116 -72 -130 -60 -138 Z',
};
// Halsband und Schild im Kopfsystem (folgen dem Hals)
const HALSBAND = 'M -66 32 C -44 54 -14 64 14 60 L 16 76 C -14 82 -48 72 -70 50 Z';
const SCHILD_R = 40;
const KS = 1.3; // Kopf größer als der Körperbau (Kindchenschema), Strich bleibt gleich dick
const RING: Pt = [6, 72];
const kopfLage = (pose: TierPose): {c: Pt; dreh: number; piv: Pt} => {
  if ((pose.haltung ?? 'sitzt') === 'sitzt') return {c: SITZ.kopf, dreh: 0, piv: SITZ.nacken};
  const k = pose.kopf ?? 1;
  return {c: mixP([184, -84], [160, -166], k), dreh: mix(14, 0, k), piv: LIEG.nacken};
};

/** Mittelpunkt des Namensschilds im Tier-System (vor x, y, s), z. B. für den Formschnitt Schild -> Profilbild (T9). */
export const tierSchildPunkt = (pose: TierPose, schwing = 0): {x: number; y: number; r: number} => {
  const {c, dreh, piv} = kopfLage(pose);
  const z = clamp01(pose.zucken ?? 0);
  const rot = (p: Pt, d: number, o: Pt): Pt => { const a = (d * Math.PI) / 180, v = sub(p, o); return add(o, [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]); };
  const ring = rot(add(add(c, [0, z * 8]), mul(RING, KS)), (pose.neig ?? 0) + dreh, piv);
  const mitte = add(ring, rot([0, (10 + SCHILD_R) * KS], schwing, [0, 0]));
  return {x: mitte[0] * (1 - 0.03 * z), y: mitte[1] * (1 - 0.05 * z), r: SCHILD_R * KS};
};

/** Umriss des sitzenden Tiers als ein geschlossener Pfad (für Formwandlungen, z. B. Bratwurst -> Schwein). Grob, ohne Ohr. */
export const tierUmriss = (art: TierArt): string => {
  const k = KOEPFE[art];
  const kopf = k.umriss.replace(/-?\d+(\.\d+)?\s-?\d+(\.\d+)?/g, (m) => { const [a, b] = m.split(/\s/).map(Number); return `${n1(a * KS + SITZ.kopf[0])} ${n1(b * KS + SITZ.kopf[1])}`; });
  return `M 118 -2 L -72 -2 C -150 -6 -182 -70 -168 -160 C -150 -280 -60 -360 30 -410 ` + kopf.replace(/^M/, 'L').replace(/ Z$/, '') + ` C 120 -380 124 -150 120 -32 Z`;
};

export const TierG: React.FC<TierPose & {f: number; k?: string}> = (pose) => {
  const {art, haltung = 'sitzt', blick = [0.4, 0], neig = 0, zucken = 0, angst = 0, ausduennen = 0, schild, schwing, metzger = 0, wedeln = 0, zu = 0, papier = false, f, k = 't'} = pose;
  const st: TierStift = {li: papier ? PAP : TU, fl: (c: string) => (papier ? ROT : c)};
  const K = KOEPFE[art];
  const B = haltung === 'sitzt' ? SITZ : LIEG;
  const z = clamp01(zucken), an = clamp01(angst), du = clamp01(ausduennen);
  // Strich zieht sich zurück, wenn ausduennen die Schwelle a überschreitet
  const aus = (a: number) => 1 - smooth((du - a) / 0.14);
  const {c, dreh, piv} = kopfLage(pose);
  const ohrWinkel = K.flach * z + K.haengen * smooth((du - 0.4) / 0.2);
  const blink = Math.max(blinzeln(f, 0), clamp01(zu), z * 0.55);
  const pr = 7.5 * (1 - 0.55 * an) * (1 - smooth((du - 0.8) / 0.15));
  const zit = an > 0.35 ? ((Math.floor(f / 2) % 2) * 2 - 1) * 1.6 * an : 0;
  const schw = schwing ?? 4 * Math.sin(f / 9);
  const sw = SCHWAENZE[art];
  const wed = wedeln * 9 * Math.sin(f / 2.6);
  const huf = art === 'hund' ? B.zehen.hund : B.zehen.huf;
  const brau = `M 16 ${n1(-54 + 2 * an)} C 24 ${n1(-58 + 4 * an)} 36 ${n1(-58 - 3 * an)} 44 ${n1(-54 - 11 * an)}`;
  const lidY = -46 + blink * 30;
  const augeId = k + 'aug';
  const glanz = 1 - smooth((du - 0.3) / 0.12);
  const schildText = schild && schild !== 'leer' ? schild.toUpperCase() : '';
  const kopfDreh = neig + dreh;
  return (
    <g transform={`translate(${n1(zit)} 0) scale(${n1(1 - 0.03 * z)} ${n1(1 - 0.05 * z)})`}>
      {/* Schwanz hinter dem Körper */}
      <g transform={`translate(${P(B.schwanz)}) rotate(${n1(wed - 6 * z)} -150 -50)`}>
        <S d={sw.d} w={sw.w} c={st.li} k={k + 'sw'} />
        {sw.quaste && <><Fl d="M -206 -18 C -222 -8 -220 14 -206 20 C -192 14 -190 -8 -206 -18 Z" c={st.fl(GR)} />
          <S d="M -206 -18 C -222 -8 -220 14 -206 20 C -192 14 -190 -8 -206 -18" w={4} c={st.li} k={k + 'qu'} /></>}
      </g>
      {/* hinteres Vorderbein */}
      <g transform={haltung === 'sitzt' ? 'translate(-30 -4)' : 'translate(30 -8)'}>
        <Fl d={B.bein} c={st.fl(PAP)} /><S d={offen(B.bein)} c={st.li} k={k + 'b2'} />
      </g>
      {/* Rumpf, Keule, Hinterpfote */}
      <Fl d={B.torso + ' Z'} c={st.fl(PAP)} />
      <S d={B.torso} c={st.li} k={k + 'rumpf'} />
      <Fl d={B.pfoteH} c={st.fl(PAP)} /><S d={offen(B.pfoteH)} c={st.li} k={k + 'pf'} />
      <Fl d={B.keule + B.keuleZu} c={st.fl(PAP)} /><S d={B.keule} c={st.li} k={k + 'keule'} />
      <Fl d={B.bein} c={st.fl(PAP)} /><S d={offen(B.bein)} c={st.li} k={k + 'b1'} />
      {art === 'kuh' && <g opacity={aus(0.45)}><Fl d={B.flecken} c={st.fl(GR)} /><S d={offen(B.flecken)} w={3} c={st.li} k={k + 'fleck'} /></g>}
      <S d={B.fell} w={2.8} c={st.li} k={k + 'fell'} p={aus(0)} />
      <S d={huf} w={2.8} c={st.li} k={k + 'zeh'} p={aus(0.5)} />
      {haltung === 'sitzt' && metzger > 0.01 && <S d={SITZ.metzger.map((d) => strichel(d)).join(' ')} w={4} c={papier ? PAP : GR} k={k + 'metz'} p={metzger} />}
      {an > 0.3 && <S d={B.zitter} w={3} c={st.li} k={k + 'zit'} p={smooth((an - 0.3) / 0.3)} />}
      {/* Kopf mit Halsband */}
      <g transform={`rotate(${n1(kopfDreh)} ${P(piv)}) translate(${P(add(c, [0, z * 8]))}) scale(${KS})`}><SK.Provider value={KS}>
        {K.hinten?.(st, k)}
        <Fl d={K.umriss} c={st.fl(PAP)} />
        <S d={offen(K.umriss)} c={st.li} k={k + 'kopf'} />
        {haltung === 'sitzt' && metzger > 0.01 && <S d={strichel('M -40 -74 C -56 -30 -56 10 -40 46')} w={4} c={papier ? PAP : GR} k={k + 'metzK'} p={clamp01(metzger * 1.3)} />}
        {K.vorne(st, aus, k)}
        {/* Auge */}
        <defs><clipPath id={augeId}><path d={ellD(30, -30, 12, 14)} /></clipPath></defs>
        <Fl d={ellD(30, -30, 12, 14)} c={st.fl(PAP)} />
        <g clipPath={`url(#${augeId})`}>
          {pr > 0.4 && <circle cx={33 + blick[0] * 3.5} cy={-29 + blick[1] * 4} r={pr} fill={st.li} />}
          {pr > 3 && glanz > 0.05 && <circle cx={30.4 + blick[0] * 3.5} cy={-32 + blick[1] * 4} r={2.5 * glanz} fill={st.fl(PAP)} />}
          {blink > 0.02 && <Fl d={`M 10 -50 L 50 -50 L 50 ${n1(lidY)} L 10 ${n1(lidY)} Z`} c={st.fl(PAP)} />}
        </g>
        <S d={ellD(30, -30, 12, 14)} w={3.6} c={st.li} k={k + 'aug'} />
        {blink > 0.02 && <S d={`M 18 ${n1(lidY)} C 24 ${n1(lidY + 3)} 36 ${n1(lidY + 3)} 42 ${n1(lidY)}`} w={3.2} c={st.li} k={k + 'lid'} />}
        {K.wimpern && <S d="M 21 -42 L 16 -48 M 29 -45 L 27 -52 M 37 -43 L 39 -50" w={2.6} c={st.li} k={k + 'wimp'} p={aus(0.15)} />}
        <S d={brau} w={4} c={st.li} k={k + 'brau'} p={aus(0.6)} />
        {an > 0.3 && <S d="M -46 -96 C -36 -104 -24 -106 -12 -104 M -40 -112 C -30 -118 -20 -120 -10 -118" w={3} c={st.li} k={k + 'zitK'} p={smooth((an - 0.3) / 0.3)} />}
        {/* Ohr */}
        <g transform={`rotate(${n1(ohrWinkel)} ${P(K.ohrDreh)})`}>
          <Fl d={K.ohr} c={st.fl(K.ohrFill)} />
          <S d={offen(K.ohr)} w={5} c={st.li} k={k + 'ohr'} />
          <S d={K.ohrInnen} w={2.8} c={st.li} k={k + 'ohrI'} p={aus(0.4)} />
        </g>
        {/* Halsband mit Schild (Schild hängt immer senkrecht) */}
        {schild !== undefined && <>
          <Fl d={HALSBAND} c={st.li} />
          <g transform={`translate(${P(RING)}) rotate(${n1(-kopfDreh + schw)})`}>
            <S d={ellD(0, 4, 7)} w={3.4} c={st.li} k={k + 'ring'} />
            <g transform={`translate(0 ${10 + SCHILD_R})`}>
              <Fl d={ellD(0, 0, SCHILD_R)} c={st.fl(PAP)} />
              <S d={ellD(0, 0, SCHILD_R)} w={5.5} c={st.li} k={k + 'schild'} />
              {schildText && <text x={0} y={7.6} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={schildText.length > 5 ? 18 : 21.5} letterSpacing={-0.6} fill={st.li}>{schildText}</text>}
            </g>
          </g>
        </>}
      </SK.Provider></g>
    </g>
  );
};

export const Tier: React.FC<TierProps> = ({x, y, s = 1, flip, o, ...rest}) => (
  <Buehne x={x} y={y} s={s} flip={flip} o={o}><TierG {...rest} /></Buehne>
);

// =====================================================================================================
// KÖPFE IM PROFIL (Blick nach rechts). Ursprung = Kopfmitte, etwa 135 hoch. lw skaliert alle Strichstärken.
// =====================================================================================================
type KopfHaar = 'wuschel' | 'kurz' | 'dutt';
export type ProfilMimik = 'neutral' | 'muede' | 'wach' | 'zufrieden' | 'freundlich';
const PB: Record<ProfilMimik, {b: string; lid: number; ecke: number}> = {
  neutral: {b: 'M 22 -27 C 28 -30 36 -30 43 -27', lid: 0.25, ecke: 0},
  muede: {b: 'M 22 -24 C 28 -26 36 -26 43 -25', lid: 0.6, ecke: 2.5},
  wach: {b: 'M 21 -35 C 28 -40 36 -39 43 -33', lid: 0, ecke: 1},
  zufrieden: {b: 'M 21 -32 C 28 -36 36 -35 43 -30', lid: 1, ecke: -5},
  freundlich: {b: 'M 21 -31 C 28 -34 36 -34 43 -30', lid: 0.2, ecke: -3},
};
const HAARE: Record<KopfHaar, {fl: string; li: string; str: string}> = {
  wuschel: {
    fl: 'M 24 -50 C 36 -58 34 -74 20 -78 C 10 -92 -14 -92 -28 -84 C -46 -86 -64 -72 -68 -52 C -78 -38 -74 -16 -66 -2 C -62 10 -56 16 -48 20 C -44 10 -36 2 -30 -6 C -22 -18 -16 -32 -4 -40 C 6 -48 14 -50 24 -50 Z',
    li: 'M 24 -50 C 36 -58 34 -74 20 -78 C 10 -92 -14 -92 -28 -84 C -46 -86 -64 -72 -68 -52 C -78 -38 -74 -16 -66 -2 C -62 10 -56 16 -48 20',
    str: 'M 16 -70 C 4 -66 -6 -56 -14 -44 M -10 -84 C -22 -74 -32 -60 -38 -44 M -42 -76 C -52 -64 -58 -48 -60 -32',
  },
  kurz: {
    fl: 'M 22 -54 C 24 -70 6 -80 -16 -80 C -44 -78 -64 -60 -66 -34 C -66 -14 -60 0 -52 8 C -46 -2 -40 -10 -34 -14 C -28 -30 -16 -44 0 -50 C 8 -53 16 -54 22 -54 Z',
    li: 'M 22 -54 C 24 -70 6 -80 -16 -80 C -44 -78 -64 -60 -66 -34 C -66 -14 -60 0 -52 8',
    str: 'M 10 -70 C -6 -68 -24 -60 -36 -46 M -20 -76 C -36 -70 -48 -58 -54 -42',
  },
  dutt: {
    fl: 'M 20 -54 C 22 -72 4 -82 -20 -80 C -48 -78 -66 -58 -68 -30 C -69 -6 -60 12 -48 24 C -42 30 -34 32 -26 30 C -18 14 -14 -2 -10 -18 C -6 -34 6 -48 20 -54 Z',
    li: 'M 20 -54 C 22 -72 4 -82 -20 -80 C -42 -78 -58 -66 -64 -50 M -82 -22 C -76 -2 -62 14 -48 24 C -42 30 -34 32 -26 30',
    str: 'M 14 -64 C -6 -70 -30 -66 -50 -50 M 6 -52 C -12 -54 -30 -48 -46 -34',
  },
};
const GESICHT = (kiefer: number) => {
  const j = kiefer * 7;
  return `M 20 -54 C 33 -48 42 -36 44 -22 C 45 -16 44 -12 45 -8 C 50 0 56 10 59 16 C 60 20 56 23 50 22 `
    + `C 50 26 53 28 52 31 C 50 33 48 34 47 ${n1(35 + j * 0.4)} C 50 ${n1(37 + j)} 51 ${n1(40 + j)} 48 ${n1(42 + j)} `
    + `C 45 ${n1(44 + j)} 45 ${n1(46 + j)} 46 ${n1(50 + j)} C 47 ${n1(56 + j)} 42 ${n1(62 + j)} 32 ${n1(63 + j * 0.8)} C 24 ${n1(64 + j * 0.5)} 18 62 12 60`;
};
const ProfilKopfT: React.FC<{haar: KopfHaar; haarFarbe: string; mimik: ProfilMimik; blink: number; kiefer?: number; kauen?: number; blick?: [number, number];
  brille?: boolean; ohr?: boolean; lw?: number; k: string}> = ({haar, haarFarbe, mimik, blink, kiefer = 0, kauen = 0, blick = [0, 0], brille, ohr = true, lw = 1, k}) => {
  const b = PB[mimik];
  const lid = mimik === 'zufrieden' ? 1 : Math.max(b.lid, blink);
  const ay = -10;
  const face = GESICHT(kiefer);
  const ecke = b.ecke;
  const backe = kauen > 0 ? 3 * Math.abs(Math.sin(kauen * Math.PI * 4)) : 0;
  const mund = `M 47 ${n1(35 + kiefer * 3)} C 44 ${n1(35 + ecke * 0.3 + kiefer * 3)} 41 ${n1(35 + ecke * 0.7 + kiefer * 3)} 38 ${n1(35 + ecke + kiefer * 3)}`;
  const H = HAARE[haar];
  return (
    <g>
      <Fl d={ellD(-4, -2, 58, 64)} />
      <Fl d={face + ' L 0 60 L -4 -60 Z'} />
      {haar === 'dutt' && <><Fl d={ellD(-70, -36, 21)} c={haarFarbe} /><S d="M -62 -54 C -84 -58 -94 -34 -82 -20 C -72 -10 -54 -16 -52 -30" w={5.5 * lw} k={k + 'dutt'} /></>}
      <Fl d={H.fl} c={haarFarbe} />
      <S d={H.li} w={6 * lw} k={k + 'haar'} />
      <S d={H.str} w={2.8 * lw} c={haarFarbe === TU ? PAP : TU} k={k + 'str'} />
      {ohr && <>
        <Fl d="M -6 -16 C -18 -20 -24 -4 -18 8 C -14 14 -8 12 -6 8 Z" />
        <S d="M -6 -16 C -18 -20 -24 -4 -18 8 C -14 14 -8 12 -6 8 M -10 -8 C -14 -6 -14 0 -12 2" w={3.6 * lw} k={k + 'ohr'} />
      </>}
      <S d={face} w={6.5 * lw} k={k + 'prof'} />
      {kiefer > 0.15 && <Fl d={`M 47 ${n1(34)} C 42 ${n1(36)} 42 ${n1(35 + kiefer * 6)} 48 ${n1(35 + kiefer * 7)} Z`} c={TU} />}
      <S d={mund} w={3.4 * lw} k={k + 'mund'} />
      {backe > 0.3 && <S d={`M 34 ${n1(24 - backe)} C ${n1(40 + backe)} 28 ${n1(40 + backe)} 36 34 40`} w={2.4 * lw} k={k + 'backe'} />}
      {mimik === 'zufrieden'
        ? <S d={`M 28 ${ay} C 32 ${ay - 6} 38 ${ay - 6} 42 ${ay - 1}`} w={3.8 * lw} k={k + 'zu'} />
        : <>
          <S d={`M 27 ${n1(ay - 4 + lid * 4)} C 31 ${n1(ay - 8 + lid * 7)} 37 ${n1(ay - 7 + lid * 6)} 41 ${n1(ay - 3 + lid * 2)}`} w={3.8 * lw} k={k + 'ol'} />
          {lid < 0.85 && <circle cx={37 + blick[0] * 2} cy={ay + lid * 3 + blick[1] * 2} r={2.8} fill={TU} />}
          {lid < 0.85 && <S d={`M 31 ${ay + 3} C 34 ${ay + 4} 38 ${ay + 3} 40 ${ay + 1}`} w={2.4 * lw} k={k + 'ul'} />}
        </>}
      <S d={b.b} w={4.4 * lw} k={k + 'br'} />
      {brille && <S d={`${ellD(36, -9, 11, 10)} M 25 -10 L -4 -8`} w={3.2 * lw} k={k + 'brille'} />}
    </g>
  );
};

// =====================================================================================================
// "DU" AUF DEM SOFA. Frontal, roter Pullover, sitzt. Anker (x, y) = Boden unter der Figurmitte. Etwa 980 hoch bei s = 1.
//   Bello liegt quer auf dem Schoß (Kopf rechts zur Wurst). Bildseite links: Hand mit Handy, rechts: Hand mit Bratwurst.
//   kraulen 0..1: Handyhand fährt auf Bellos Rücken und krault. biss 0..1: ein ganzer Biss (ausholen, hoch, abbeißen, kauen, runter).
// =====================================================================================================
export type DuMimik = 'zufrieden' | 'liebevoll' | 'kaut' | 'ertappt' | 'ruhig';
export const DU_SOFA = {sitz: -392, schoss: [-74, -392] as Pt, tierS: 0.92, kopf: [0, -816] as Pt};
const bissPhase = (b: number) => {
  // Hand: 0..0.42 hoch (mit Ausholen und Überschwingen), 0.42..0.62 am Mund, 0.62..1 runter
  const hoch = b < 0.42 ? geste(b / 0.42) : b < 0.62 ? 1 : 1 - smooth((b - 0.62) / 0.38);
  const kiefer = b > 0.3 && b < 0.5 ? Math.sin(((b - 0.3) / 0.2) * Math.PI) : 0;
  const kauen = b >= 0.5 ? (b - 0.5) / 0.5 : 0;
  return {hoch, kiefer, kauen, gebissen: b >= 0.47};
};
const WH = {ws: 1.2, ruhe: [270, -650] as Pt, mund: [166, -684] as Pt, rotRuhe: -126, rotMund: -150, ellRuhe: [240, -470] as Pt, ellMund: [250, -560] as Pt};
/** Lage der Wurst in der Hand (DuSofa-System vor x, y, s): Griffpunkt und Drehung, für T2 (Wurst hebt sich aus der Hand). */
export const duSofaWurst = (biss = 0): {x: number; y: number; rot: number; s: number} => {
  const {hoch} = bissPhase(biss);
  const hand = mixP(WH.ruhe, WH.mund, hoch);
  return {x: hand[0], y: hand[1], rot: mix(WH.rotRuhe, WH.rotMund, hoch), s: WH.ws};
};
export const DuSofa: React.FC<{
  x: number; y: number; s?: number; f: number;
  mimik?: DuMimik; /** Pupillen -1..1 */ blick?: [number, number]; /** Kopfneigung in Grad */ neig?: number;
  kraulen?: number; biss?: number; /** schon abgebissene Stücke vor diesem Biss */ angebissen?: number;
  /** Bello (Tier-Pose ohne art); null = kein Tier auf dem Schoß */ tier?: Partial<TierPose> | null; tierArt?: TierArt;
  wurst?: boolean; handy?: boolean; /** einfaches Probesofa (das echte Sofa baut der Illustrator) */ moebel?: boolean; o?: number;
}> = ({x, y, s = 1, f, mimik = 'zufrieden', blick = [0, 0], neig = -3, kraulen = 0, biss = 0, angebissen = 1, tier = {}, tierArt = 'hund', wurst = true, handy = true, moebel = false, o = 1}) => {
  const br = atem(f, 4.2, 0.3);
  const sch = -700 - br * 2, hip = -420;
  const kopfY = DU_SOFA.kopf[1] - br * 2.4;
  const bp = bissPhase(biss);
  const mim: DuMimik = biss > 0.5 && biss < 0.95 ? 'kaut' : mimik;
  const blink = blinzeln(f, 41);
  const kr = smooth(kraulen);
  // Kopf beugt sich beim Biss leicht vor (Kinn runter) und neigt sich zur Wurst
  const kopfNeig = neig + bp.hoch * 5;
  const kopfVor = bp.hoch * 10;
  // Handyhand (Bildseite links): Ruhe neben dem Schoß, beim Kraulen auf Bellos Rücken
  const kraulX = Math.sin(f / 4.2) * 26, kraulY = -Math.abs(Math.cos(f / 4.2)) * 8;
  const hL: Pt = mixP([-200, -604], [-150 + kraulX, -530 + kraulY], kr);
  const sL: Pt = [-112, sch + 14];
  const eL: Pt = mixP([-216, -452], [-238, -520], kr);
  // Wursthand (Bildseite rechts)
  const hR: Pt = mixP(WH.ruhe, WH.mund, bp.hoch);
  const sR: Pt = [112, sch + 14];
  const eR: Pt = mixP(WH.ellRuhe, WH.ellMund, bp.hoch);
  const wurstRot = mix(WH.rotRuhe, WH.rotMund, bp.hoch);
  const gebissen = angebissen + (bp.gebissen ? 1 : 0);
  const rumpf = `M -34 ${n1(sch - 26)} Q -100 ${n1(sch - 18)} -124 ${n1(sch + 8)} Q -112 ${n1(sch + 120)} -104 ${n1(sch + 200)} Q -118 ${hip - 10} -124 ${hip + 40} L 124 ${hip + 40} Q 118 ${hip - 10} 104 ${n1(sch + 200)} Q 112 ${n1(sch + 120)} 124 ${n1(sch + 8)} Q 100 ${n1(sch - 18)} 34 ${n1(sch - 26)} Z`;
  // Gesicht
  const lidBasis = mim === 'zufrieden' ? 0.42 : mim === 'ruhig' ? 0.3 : mim === 'ertappt' ? 0 : 0.35;
  const lid = Math.max(lidBasis, blink);
  const augenBogen = mim === 'liebevoll' || mim === 'kaut';
  const brauen = mim === 'ertappt' ? 'M -33 -32 C -25 -40 -14 -40 -8 -34 M 8 -34 C 14 -40 25 -40 33 -32'
    : mim === 'zufrieden' || mim === 'liebevoll' ? 'M -32 -24 C -24 -29 -14 -29 -8 -25 M 8 -25 C 14 -29 24 -29 32 -24'
      : 'M -32 -20 C -24 -24 -14 -24 -8 -21 M 8 -22 C 16 -27 26 -27 32 -22';
  const kauBew = mim === 'kaut' ? Math.sin(f / 2.2) : 0;
  const mund = mim === 'ertappt' ? 'M -9 34 C -3 32 4 32 9 34'
    : mim === 'kaut' ? `M -14 ${n1(31 + kauBew * 1.5)} C -6 ${n1(35 - kauBew)} 4 ${n1(36 + kauBew)} 14 ${n1(30 + kauBew * 1.5)}`
      : mim === 'ruhig' ? 'M -12 34 C -4 36 6 35 14 31'
        : 'M -17 28 C -8 38 8 38 17 28';
  const tierPose: TierPose = {art: tierArt, haltung: 'liegt', kopf: 1, blick: [0.6, -0.5], schild: tierArt === 'hund' ? 'Bello' : undefined, ...(tier ?? {})};
  return (
    <Buehne x={x} y={y} s={s} o={o}>
      {moebel && <g>
        <Fl d="M -330 -380 C -336 -600 -330 -800 -300 -880 C -290 -900 290 -900 300 -880 C 330 -800 336 -600 330 -380 Z" c={GR} />
        <S d="M -330 -380 C -336 -600 -330 -800 -300 -880 C -290 -900 290 -900 300 -880 C 330 -800 336 -600 330 -380" k="dsm1" />
        <Fl d="M -400 -300 C -404 -380 -390 -420 -330 -420 L 330 -420 C 390 -420 404 -380 400 -300 L 400 -110 L -400 -110 Z" />
        <S d="M -400 -300 C -404 -380 -390 -420 -330 -420 L 330 -420 C 390 -420 404 -380 400 -300 L 400 -110 L -400 -110 Z" k="dsm2" />
        <S d="M -390 -300 L 390 -300" w={3} k="dsm3" />
        <S d="M -360 -110 L -360 0 M 360 -110 L 360 0" w={9} k="dsm4" />
      </g>}
      {/* Unterschenkel und Schuhe */}
      <Glied a={[-64, -340]} b={[-72, -190]} c={[-80, -40]} w={[74, 66, 56]} fill={GR} k="dsbl" />
      <Glied a={[64, -340]} b={[72, -190]} c={[80, -40]} w={[74, 66, 56]} fill={GR} k="dsbr" />
      {[-1, 1].map((sx) => {
        const d = `M ${-34 * sx + 80 * sx} 0 C ${-38 * sx + 80 * sx} -26 ${-24 * sx + 80 * sx} -40 ${80 * sx} -40 C ${24 * sx + 80 * sx} -40 ${44 * sx + 80 * sx} -26 ${44 * sx + 80 * sx} 0 Z`;
        return <g key={sx}><Fl d={d} /><S d={d} w={5} k={'dsschuh' + sx} /><S d={`M ${-30 * sx + 80 * sx} -9 L ${40 * sx + 80 * sx} -9`} w={2.4} k={'dssohle' + sx} /></g>;
      })}
      {/* Oberschenkel (verkürzt, zu uns), Knie */}
      <Fl d="M -130 -420 C -138 -380 -130 -336 -98 -326 C -66 -316 -26 -320 -4 -334 C 0 -336 4 -336 8 -334 C 30 -320 70 -316 102 -326 C 134 -336 138 -380 130 -420 Z" c={GR} />
      <S d="M -130 -420 C -138 -380 -130 -336 -98 -326 C -66 -316 -26 -320 -4 -334 C 0 -336 4 -336 8 -334 C 30 -320 70 -316 102 -326 C 134 -336 138 -380 130 -420" k="dsknie" />
      {/* Rumpf im roten Pullover */}
      <Fl d={rumpf} c={ROT} />
      <Schraffur d={`M 124 ${n1(sch + 8)} Q 112 ${n1(sch + 120)} 104 ${n1(sch + 200)} Q 118 ${hip - 10} 124 ${hip + 40} L 92 ${hip + 40} L 86 ${n1(sch + 30)} Z`} box={[80, sch, 128, hip + 42]} winkel={62} k="dssch" />
      <S d={offen(rumpf)} k="dsrumpf" />
      <S d={`M -36 ${n1(sch - 24)} C -20 ${n1(sch - 4)} 20 ${n1(sch - 4)} 36 ${n1(sch - 24)}`} w={3.4} k="dskragen" />
      <S d={`M -60 ${n1(sch + 110)} C -40 ${n1(sch + 130)} -20 ${n1(sch + 136)} 0 ${n1(sch + 134)}`} w={2.6} k="dsfalte" />
      {/* Kopf von vorn (wie DuGanz) */}
      <g transform={`translate(0 ${n1(kopfY + kopfVor)}) rotate(${n1(kopfNeig + 1.5 * Math.sin(f / 40))} 0 60)`}>
        <Fl d="M -28 40 L 28 40 L 32 90 L -32 90 Z" />
        <S d="M -26 40 L -30 88 M 26 40 L 30 88" w={5} k="dshals" />
        <Fl d="M -54 -20 C -56 24 -40 56 0 64 C 40 56 56 24 54 -20 C 54 -60 30 -72 0 -72 C -30 -72 -54 -60 -54 -20 Z" />
        <S d="M -54 -20 C -56 24 -40 56 0 64 C 40 56 56 24 54 -20" w={6} k="dsgesicht" />
        <Fl d="M -60 -4 C -70 -50 -46 -84 -6 -84 C 30 -90 66 -60 60 -6 C 54 -30 40 -44 20 -46 C 0 -38 -24 -44 -40 -38 C -52 -30 -56 -18 -60 -4 Z" c={GR} />
        <S d="M -60 -4 C -70 -50 -46 -84 -6 -84 C 30 -90 66 -60 60 -6 M 60 -6 C 54 -30 40 -44 20 -46 C 0 -38 -24 -44 -40 -38 C -52 -30 -56 -18 -60 -4" w={5} k="dshaar" />
        <S d="M -30 -70 C -24 -60 -20 -52 -22 -42 M 0 -80 C 6 -66 6 -56 2 -44 M 26 -74 C 34 -62 38 -54 36 -46" w={2.4} k="dshs" />
        <Fl d="M -54 -10 C -66 -16 -68 8 -56 14 Z M 54 -10 C 66 -16 68 8 56 14 Z" />
        <S d="M -54 -10 C -66 -16 -68 8 -56 14 M 54 -10 C 66 -16 68 8 56 14" w={3.6} k="dsohr" />
        {[-20, 20].map((cx) => (
          <g key={cx}>
            {augenBogen
              ? <S d={`M ${cx - 11} -3 C ${cx - 5} -11 ${cx + 5} -11 ${cx + 11} -3`} w={3.6} k={'dsab' + cx} />
              : <>
                {lid < 0.9 && <circle cx={cx + 1 + blick[0] * 4} cy={-4 + blick[1] * 3 + lid * 2} r={mim === 'ertappt' ? 4.2 : 3.6} fill={TU} />}
                <S d={`M ${cx - 11} ${n1(-6 + lid * 5)} C ${cx - 4} ${n1(-10 + lid * 5)} ${cx + 4} ${n1(-10 + lid * 5)} ${cx + 11} ${n1(-6 + lid * 5)}`} w={3.4} k={'dsau' + cx} />
                {mim === 'ertappt' && <S d={`M ${cx - 9} 5 C ${cx - 3} 8 ${cx + 3} 8 ${cx + 9} 5`} w={2.2} k={'dsul' + cx} />}
              </>}
          </g>
        ))}
        <S d={brauen} w={4} k="dsbrauen" />
        <S d="M -2 -4 C -4 6 -6 14 -2 18 C 2 20 6 19 8 17" w={2.8} k="dsnase" />
        {bp.kiefer > 0.1
          ? <><Fl d={`M -12 30 C -6 ${n1(30 + bp.kiefer * 16)} 6 ${n1(30 + bp.kiefer * 16)} 12 30 C 4 28 -4 28 -12 30 Z`} c={TU} /></>
          : <S d={mund} w={3.4} k="dsmund" />}
        {mim === 'kaut' && <S d={`M 30 ${n1(18 + kauBew * 2)} C 36 24 36 32 30 38`} w={2.4} k="dsbacke" />}
        {(mim === 'zufrieden' || mim === 'liebevoll') && <S d="M -40 18 L -34 14 M 40 18 L 34 14" w={2.2} k="dswange" />}
      </g>
      {/* Wurstarm hinter Bello? Nein: Oberarm am Körper, Bello liegt davor */}
      <Glied a={sR} b={eR} c={hR} w={[66, 54, 44]} fill={ROT} k="dsar" />
      {/* Bello auf dem Schoß */}
      {tier !== null && <g transform={`translate(${P(DU_SOFA.schoss)}) scale(${DU_SOFA.tierS})`}><TierG {...tierPose} f={f} k="bello" /></g>}
      {/* Wurst und Faust (Bildseite rechts) */}
      {wurst && <g transform={`translate(${P(hR)}) rotate(${n1(wurstRot)}) scale(${WH.ws})`}><SK.Provider value={WH.ws}><WurstInHand bissen={gebissen} k="dsw" /></SK.Provider></g>}
      <Faust at={hR} rot={wurstRot + 90} s={1.05} spiegel k="dsfr" />
      {/* Handyarm (Bildseite links), liegt über Bello */}
      <Glied a={sL} b={eL} c={hL} w={[66, 54, 44]} fill={ROT} k="dsal" />
      {handy && <g transform={`translate(${P(hL)}) rotate(${n1(mix(-6, -78, kr))})`}>
        <Fl d="M -20 -104 L 20 -104 C 27 -104 30 -101 30 -94 L 30 6 C 30 13 27 16 20 16 L -20 16 C -27 16 -30 13 -30 6 L -30 -94 C -30 -101 -27 -104 -20 -104 Z" c={TU} />
        <circle cx={-14} cy={-88} r={5.5} fill="none" stroke={GR} strokeWidth={2.6} />
      </g>}
      <Faust at={hL} rot={mix(4, -60, kr)} s={1.0} k="dsfl" />
    </Buehne>
  );
};

// =====================================================================================================
// "DU" IM PROFIL (Blick nach rechts). Halbtotale: Rumpf im Anschnitt, großer Kopf mit Papierfenster.
//   Anker (x, y) = Mitte der Unterkante. Etwa 900 hoch bei s = 1. Fenster: DU_PROFIL.fenster (lokal, vor x, y, s).
//   fenster: Inhalt, Ursprung = Fenstermitte, wird auf das Fenster beschnitten. fensterAuf 0..1 öffnet es von der Mitte.
// =====================================================================================================
const PK = {c: [26, -560] as Pt, k: 2.3};
export const DU_PROFIL = {
  fenster: {x: PK.c[0] - 58 * PK.k, y: PK.c[1] - 64 * PK.k, w: 80 * PK.k, h: 64 * PK.k},
  mund: [PK.c[0] + 46 * PK.k, PK.c[1] + 36 * PK.k] as Pt,
};
export const DuProfil: React.FC<{
  x: number; y: number; s?: number; f: number; mimik?: ProfilMimik; biss?: number; angebissen?: number; wurst?: boolean;
  fenster?: React.ReactNode; fensterAuf?: number; o?: number; flip?: boolean;
}> = ({x, y, s = 1, f, mimik = 'neutral', biss = 0, angebissen = 1, wurst = true, fenster, fensterAuf = 1, o, flip}) => {
  const id = 'dp' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const br = atem(f, 4.2, 0.8);
  const bp = bissPhase(biss);
  const mim: ProfilMimik = biss > 0.45 && biss < 0.98 ? 'zufrieden' : mimik;
  const c: Pt = [PK.c[0] + bp.hoch * 6, PK.c[1] - br * 2 + bp.hoch * 4];
  const fb = DU_PROFIL.fenster;
  const auf = clamp01(fensterAuf);
  // Wursthand kommt von vorn unten an den Mund
  const wl = WURST.laenge - WURST.bissTiefe * (angebissen + 1);
  const wRot = mix(-150, -164, bp.hoch);
  const hand: Pt = mixP([262, -236], add(DU_PROFIL.mund, [-Math.cos((wRot * Math.PI) / 180) * wl + 6, -Math.sin((wRot * Math.PI) / 180) * wl + 4]), bp.hoch);
  const ell: Pt = mixP([170, -70], [236, -230], bp.hoch);
  const sch: Pt = [60, -300];
  const RUECKEN = `M -10 ${n1(-400 - br)} C -70 -380 -120 -340 -136 -260 C -146 -180 -146 -80 -144 0`;
  const BRUST = `M 74 ${n1(-396 - br)} C 100 -360 118 -300 124 -220 C 130 -140 128 -60 126 0`;
  return (
    <Buehne x={x} y={y} s={s} flip={flip} o={o}>
      {/* Rumpf */}
      <Fl d={`M -10 -400 C -70 -380 -120 -340 -136 -260 C -146 -180 -146 -80 -144 0 L 126 0 C 128 -60 130 -140 124 -220 C 118 -300 100 -360 74 -396 Z`} c={ROT} />
      <Schraffur d="M -136 -260 C -146 -180 -146 -80 -144 0 L -104 0 C -106 -90 -104 -180 -96 -250 Z" box={[-150, -270, -90, 2]} winkel={62} k="dpsch" />
      <S d={RUECKEN} k="dpr" /><S d={BRUST} k="dpb" />
      {/* Hals und Kragen */}
      <Fl d={`M -8 ${n1(-470 - br)} L 62 ${n1(-470 - br)} L 76 -392 L -12 -400 Z`} />
      <S d={`M 62 ${n1(-466 - br)} C 64 -440 68 -412 76 -394`} w={5.5} k="dphals" />
      <S d="M -14 -404 C 14 -384 50 -380 78 -396" w={4} k="dpkragen" />
      {/* Kopf */}
      <g transform={`translate(${P(c)}) rotate(${n1(bp.hoch * 6)}) scale(${PK.k})`}>
        <ProfilKopfT haar="wuschel" haarFarbe={GR} mimik={mim} blink={blinzeln(f, 37)} kiefer={bp.kiefer} kauen={bp.kauen} ohr={!fenster} lw={0.52} k="dpk" />
      </g>
      {/* Papierfenster im Kopf */}
      {fenster !== undefined && auf > 0.01 && <g>
        <defs><clipPath id={id}><rect x={fb.x} y={fb.y + (fb.h * (1 - auf)) / 2} width={fb.w} height={fb.h * auf} rx={14} /></clipPath></defs>
        <rect x={fb.x} y={fb.y + (fb.h * (1 - auf)) / 2} width={fb.w} height={fb.h * auf} rx={14} fill={PAP} />
        <g clipPath={`url(#${id})`}><g transform={`translate(${n1(fb.x + fb.w / 2)} ${n1(fb.y + fb.h / 2)})`}>{fenster}</g></g>
        <S d={`M ${fb.x + 14} ${n1(fb.y + (fb.h * (1 - auf)) / 2)} L ${fb.x + fb.w - 14} ${n1(fb.y + (fb.h * (1 - auf)) / 2)} Q ${fb.x + fb.w} ${n1(fb.y + (fb.h * (1 - auf)) / 2)} ${fb.x + fb.w} ${n1(fb.y + (fb.h * (1 - auf)) / 2 + 14)} L ${fb.x + fb.w} ${n1(fb.y + (fb.h * (1 + auf)) / 2 - 14)} Q ${fb.x + fb.w} ${n1(fb.y + (fb.h * (1 + auf)) / 2)} ${fb.x + fb.w - 14} ${n1(fb.y + (fb.h * (1 + auf)) / 2)} L ${fb.x + 14} ${n1(fb.y + (fb.h * (1 + auf)) / 2)} Q ${fb.x} ${n1(fb.y + (fb.h * (1 + auf)) / 2)} ${fb.x} ${n1(fb.y + (fb.h * (1 + auf)) / 2 - 14)} L ${fb.x} ${n1(fb.y + (fb.h * (1 - auf)) / 2 + 14)} Q ${fb.x} ${n1(fb.y + (fb.h * (1 - auf)) / 2)} ${fb.x + 14} ${n1(fb.y + (fb.h * (1 - auf)) / 2)}`} w={5} k="dpfen" />
      </g>}
      {/* Arm mit Wurst */}
      {wurst && <>
        <Glied a={sch} b={ell} c={hand} w={[70, 58, 46]} fill={ROT} k="dparm" />
        <g transform={`translate(${P(hand)}) rotate(${n1(wRot)})`}><WurstInHand bissen={angebissen + (bp.gebissen ? 1 : 0)} k="dpw" /></g>
        <Faust at={hand} rot={wRot + 90} s={1.05} spiegel k="dpf" />
      </>}
    </Buehne>
  );
};

// =====================================================================================================
// VERSUCHSPERSON (grau, neutral). Sitzt im Profil nach rechts auf einem Hocker, Unterarme auf dem Tisch.
//   Anker (x, y) = Boden unter dem Hocker. tischY = Tischhöhe lokal (Standard -480, Hände liegen darauf, Tisch selbst baut der Illustrator).
//   aufsetzen 0..1: von zusammengesunken (müde) zu aufrecht (wach, Blick auf die Glocke), mit Überschwingen.
// =====================================================================================================
export const Versuchsperson: React.FC<{x: number; y: number; s?: number; f: number; aufsetzen?: number; blick?: [number, number]; tischY?: number; hocker?: boolean; flip?: boolean; o?: number}> =
  ({x, y, s = 1, f, aufsetzen = 0, blick = [0.6, 0.8], tischY = -480, hocker = true, flip, o}) => {
    const a = geste(aufsetzen);
    const br = atem(f, 4.6, 0.4);
    const H: Pt = [0, -312];
    const K: Pt = [176, -322], A: Pt = [184, -44];
    const ruecken = [mixP([10, -650], [-22, -694], a), mixP([-62, -590], [-74, -628], a), mixP([-92, -460], [-80, -480], a), mixP([-76, -340], [-70, -340], a), [-50, -296] as Pt];
    const vorne = [[60, -296] as Pt, mixP([66, -420], [72, -450], a), mixP([86, -560], [80, -600], a), mixP([70, -640], [52, -686], a)];
    const sh: Pt = mixP([22, -586], [6, -628], a);
    const el: Pt = [108, tischY - 22], hd: Pt = [236, tischY - 24];
    const kc: Pt = add(mixP([84, -708], [44, -758], a), [0, -br * 1.5]);
    const kRot = mix(22, 0, a);
    const mim: ProfilMimik = aufsetzen > 0.5 ? 'wach' : aufsetzen > 0.15 ? 'neutral' : 'muede';
    const rumpf = kurve([...ruecken, ...vorne]) + ' Z';
    return (
      <Buehne x={x} y={y} s={s} flip={flip} o={o}>
        {hocker && <g>
          <S d="M -50 -280 L -80 0 M 50 -280 L 80 0 M 0 -280 L 0 0 M -64 -130 L 64 -130" w={6} k="vph" />
          <Fl d="M -78 -300 L 78 -300 C 84 -300 84 -280 78 -280 L -78 -280 C -84 -280 -84 -300 -78 -300 Z" />
          <S d="M -78 -300 L 78 -300 C 84 -300 84 -280 78 -280 L -78 -280 C -84 -280 -84 -300 -78 -300 Z" w={5.5} k="vph2" />
        </g>}
        {/* hinteres Bein, dann vorderes */}
        <g transform="translate(-16 -4)"><Glied a={H} b={K} c={A} w={[92, 66, 50]} fill={PAP} k="vpb2" /></g>
        <Glied a={H} b={K} c={A} w={[92, 66, 50]} fill={PAP} k="vpb1" />
        <Fl d="M 158 0 C 154 -26 166 -44 196 -44 C 226 -44 246 -28 248 0 Z" c={TU} />
        {/* hinterer Arm */}
        <g transform="translate(-14 -6)"><Glied a={sh} b={el} c={hd} w={[60, 50, 40]} fill={GR} k="vpa2" /></g>
        {/* Rumpf, grauer Pullover */}
        <Fl d={rumpf} c={GR} />
        <S d={kurve([...ruecken, ...vorne])} k="vpr" />
        <S d={`M ${P(add(vorne[0], [-90, -26]))} C ${P(add(vorne[0], [-60, -20]))} ${P(add(vorne[0], [-20, -22]))} ${P(add(vorne[0], [8, -30]))}`} w={3} k="vpbund" />
        {/* Hals und Kopf */}
        <Fl d={`M ${P(add(kc, [-22, 40]))} L ${P(add(kc, [26, 46]))} L ${P(add(vorne[3], [6, 6]))} L ${P(add(ruecken[0], [6, 6]))} Z`} />
        <S d={`M ${P(add(kc, [28, 50]))} L ${P(add(vorne[3], [4, 4]))}`} w={5} k="vphals" />
        <g transform={`translate(${P(kc)}) rotate(${n1(kRot)}) scale(1.12)`}>
          <ProfilKopfT haar="kurz" haarFarbe={GR} mimik={mim} blink={blinzeln(f, 23)} blick={blick} k="vpk" />
        </g>
        {/* vorderer Arm auf dem Tisch */}
        <Glied a={sh} b={el} c={hd} w={[64, 52, 42]} fill={GR} k="vpa1" />
        <g transform={`translate(${P(hd)})`}>
          <Fl d="M -6 -18 C 14 -24 34 -18 38 -4 C 40 8 30 14 10 14 C -2 14 -10 4 -6 -18 Z" />
          <S d="M -6 -18 C 14 -24 34 -18 38 -4 C 40 8 30 14 10 14 C -2 14 -10 4 -6 -18 M 14 -20 C 20 -12 22 -4 20 4" w={4.5} k="vphand" />
        </g>
      </Buehne>
    );
  };

// =====================================================================================================
// FORSCHERIN. Kittel, Brille, Dutt, Klemmbrett. Steht im Profil, schaut nach links (flip, Standard) zur Versuchsperson.
//   Anker (x, y) = Boden zwischen den Füßen. Etwa 1000 hoch bei s = 1.
//   spricht 0..1 Mund bewegt sich. blattHin 0..1: hintere Hand nimmt das Blatt vom Brett und legt es flach auf den Tisch (tischY).
// =====================================================================================================
const blattLage = (u: number, tischY: number) => {
  const g = geste(u);
  const p0: Pt = [142, -646], p1: Pt = [300, tischY - 6];
  const bogen = Math.sin(Math.PI * clamp01(g)) * -60;
  return {at: add(mixP(p0, p1, g), [0, bogen]), rot: mix(-16, 0, g), flach: smooth((u - 0.45) / 0.4)};
};
/** Mitte des gelegten Blatts in Bildpunkten (für T4, Kamera taucht ins Blatt). */
export const forscherinBlatt = (x: number, y: number, s: number, blattHin: number, tischY = -480, flip = true) => {
  const {at} = blattLage(blattHin, tischY);
  return {x: x + (flip ? -at[0] : at[0]) * s, y: y + at[1] * s};
};
export const Forscherin: React.FC<{x: number; y: number; s?: number; f: number; spricht?: number; blattHin?: number; tischY?: number; flip?: boolean; o?: number}> =
  ({x, y, s = 1, f, spricht = 0, blattHin = 0, tischY = -480, flip = true, o}) => {
    const t = f / 30;
    const br = atem(f, 4.1, 1.3);
    const kiefer = spricht > 0 ? clamp01(spricht) * (0.45 + 0.55 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3))) : 0;
    const bl = blattLage(blattHin, tischY);
    const reicht = blattHin > 0.02 && blattHin < 0.98 ? Math.sin(Math.PI * clamp01(blattHin)) : 0;
    const sh: Pt = [16, -780 - br * 2];
    const kc: Pt = [40, -900 - br * 2];
    // Klemmbrett in der vorderen Hand vor der Brust
    const brett: Pt = [138, -640];
    const hV: Pt = [104, -600], eV: Pt = [36, -560];
    // hintere Hand: hält den Stift am Brett, greift beim Hinlegen das Blatt
    const hH: Pt = blattHin > 0.02 ? mixP(add(bl.at, [-10, 30]), [150, -680], 1 - reicht) : [150, -680];
    const eH: Pt = mixP([60, -580], [130, -640], reicht);
    const KITTEL = 'M -6 -836 C -50 -826 -72 -780 -76 -700 C -80 -600 -78 -480 -84 -290 L 92 -290 C 82 -420 80 -540 84 -650 C 86 -730 72 -800 50 -836';
    const blattD = (w: number, h: number) => `M ${-w / 2} ${-h / 2} L ${w / 2} ${-h / 2} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z`;
    const blattF = mix(1, 0.14, bl.flach);
    return (
      <Buehne x={x} y={y} s={s} flip={flip} o={o}>
        {/* Beine in grauer Hose, Schuhe */}
        <Glied a={[-10, -480]} b={[-16, -250]} c={[-20, -40]} w={[80, 62, 50]} fill={GR} k="fob2" />
        <Glied a={[20, -480]} b={[26, -250]} c={[30, -40]} w={[80, 62, 50]} fill={GR} k="fob1" />
        <Fl d="M -44 0 C -48 -26 -34 -44 -6 -44 C 22 -44 42 -28 44 0 Z" c={TU} />
        <Fl d="M 6 0 C 2 -26 16 -44 44 -44 C 72 -44 92 -28 94 0 Z" c={TU} />
        {/* hinterer Arm (Kittelärmel) */}
        <Glied a={add(sh, [-14, 0])} b={eH} c={hH} w={[60, 50, 40]} fill={PAP} k="foa2" />
        {/* Kittel */}
        <Fl d={KITTEL + ' Z'} />
        <S d={KITTEL} k="fok" />
        <S d="M 40 -820 L 70 -740 L 62 -700 M 70 -740 C 74 -600 76 -450 86 -300" w={3.2} k="forevers" />
        <S d="M -40 -470 L 30 -470 L 28 -410 L -38 -410 Z" w={3} k="fotasche" />
        <S d="M 20 -470 L 20 -500" w={4.5} k="fostift" />
        <Schraffur d="M -76 -700 C -80 -600 -78 -480 -84 -290 L -54 -290 C -52 -440 -52 -580 -48 -700 Z" box={[-86, -710, -46, -288]} winkel={62} k="fosch" />
        {/* Hals und Kopf */}
        <Fl d="M 10 -860 L 52 -856 L 56 -820 L 0 -826 Z" />
        <S d="M 52 -858 C 54 -846 56 -834 58 -822" w={5} k="fohals" />
        <g transform={`translate(${P(kc)}) scale(1.08)`}>
          <ProfilKopfT haar="dutt" haarFarbe={GR} mimik={spricht > 0.05 ? 'freundlich' : 'neutral'} blink={blinzeln(f, 61)} kiefer={kiefer} brille k="fokopf" />
        </g>
        {/* Klemmbrett */}
        <g transform={`translate(${P(brett)}) rotate(-16)`}>
          <Fl d="M -62 -84 L 62 -84 L 62 84 L -62 84 Z" c={GR} />
          <S d="M -62 -84 L 62 -84 L 62 84 L -62 84 Z" w={5} k="fobr" />
          <Fl d="M -50 -70 L 50 -70 L 50 74 L -50 74 Z" />
          <S d="M -50 -70 L 50 -70 L 50 74 L -50 74 Z" w={3} k="fobl0" />
          <S d="M -36 -40 L 36 -40 M -36 -16 L 30 -16 M -36 8 L 36 8 M -36 32 L 20 32" w={2.6} c={GR} k="fozl" />
          <Fl d="M -24 -96 L 24 -96 L 24 -76 L -24 -76 Z" c={TU} />
        </g>
        {/* oberstes Blatt wandert zum Tisch */}
        {blattHin > 0.02 && <g transform={`translate(${P(bl.at)}) rotate(${n1(bl.rot)}) scale(${n1(mix(1, 1.4, bl.flach))} ${n1(blattF)}) skewX(${n1(-30 * bl.flach)})`}>
          <Fl d={blattD(100, 144)} />
          <S d={blattD(100, 144)} w={3 / Math.max(0.3, blattF)} k="foblatt" />
        </g>}
        {/* vorderer Arm hält das Brett */}
        <Glied a={sh} b={eV} c={hV} w={[64, 52, 42]} fill={PAP} k="foa1" />
        <g transform={`translate(${P(add(hV, [14, -14]))}) rotate(-16)`}>
          <Fl d="M -18 -22 C -4 -30 14 -26 18 -12 C 22 2 16 16 0 18 C -14 18 -22 6 -18 -22 Z" />
          <S d="M -18 -22 C -4 -30 14 -26 18 -12 C 22 2 16 16 0 18 C -14 18 -22 6 -18 -22 M 2 -26 C 8 -18 10 -8 8 4" w={4.5} k="fofv" />
        </g>
        {/* hintere Hand mit Stift */}
        <g transform={`translate(${P(hH)})`}>
          {blattHin < 0.02 && <S d="M 4 -8 L -20 -40" w={4.5} k="fopen" />}
          <Fl d="M -14 -16 C 6 -22 24 -16 26 -2 C 28 10 16 16 0 14 C -12 12 -18 0 -14 -16 Z" />
          <S d="M -14 -16 C 6 -22 24 -16 26 -2 C 28 10 16 16 0 14 C -12 12 -18 0 -14 -16" w={4.5} k="fohh" />
        </g>
      </Buehne>
    );
  };
