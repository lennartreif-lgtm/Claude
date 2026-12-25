import React from 'react';
import {C} from '../theme';
import {Phone} from './Kit';
import {Ink, morphPath} from './Zeichner';

// Figuren für Paket 31 "Kinder machen nur nach" (Zeichner, 17.12.2026).
// Alle Figuren: ink = Strichfarbe (C.white auf Dunkel, TUSCHE auf Hell), f = aktueller Frame (Linien-Boil alle 3 Frames, 2 px),
// Linienstärke in Bildpunkten (lw), unabhängig von der Skalierung s.

export const TUSCHE = '#221E1B';
export const HAUT_HELL = '#F7E6D4';
export const HOLZ = '#D4A365';
export const BLAULICHT = '#9EC2FF';
const MUND = '#4B1D1C';
const ZUNGE = '#D9776B';
const AUGE = '#1B1716';
const GLANZ = '#FFFDF6';
const TRAENE = '#CFE3FA';

type Pt = [number, number];
const isLight = (hex: string) => {
  const h = hex.replace('#', '');
  if (h.length < 6) return true;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5;
};
// Füllung hinter den Linien: auf Dunkel der Grund, auf Hell warme Haut
export const autoHaut = (ink: string) => (isLight(ink) ? C.bg : HAUT_HELL);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const smooth = (t: number) => {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixP = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const n1 = (v: number) => v.toFixed(1);
const poly = (pts: Pt[]) => 'M ' + pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join(' L ');
const rotP = ([x, y]: Pt, deg: number, [cx, cy]: Pt = [0, 0]): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx, dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
// Kreis/Ellipse als vier Kubiken (flubber-tauglich)
const ell = (cx: number, cy: number, rx: number, ry = rx) => {
  const k = 0.5523;
  return `M ${cx - rx} ${cy} C ${cx - rx} ${cy - ry * k}, ${cx - rx * k} ${cy - ry}, ${cx} ${cy - ry} C ${cx + rx * k} ${cy - ry}, ${cx + rx} ${cy - ry * k}, ${cx + rx} ${cy} `
    + `C ${cx + rx} ${cy + ry * k}, ${cx + rx * k} ${cy + ry}, ${cx} ${cy + ry} C ${cx - rx * k} ${cy + ry}, ${cx - rx} ${cy + ry * k}, ${cx - rx} ${cy} Z`;
};
// Ausholen, Überschwingen: gedämpfte Feder 0..1 -> 0..1 mit kleinem Überschwinger
export const federEase = (t: number, over = 0.08) => {
  const u = clamp01(t);
  if (u <= 0) return 0;
  return 1 - Math.exp(-6 * u) * Math.cos(Math.PI * 2.2 * u) * (1 - over * 2) - over * 2 * Math.exp(-9 * u) * (1 - u);
};
// Daumen-Wischkurve: schnell hoch (Flick), langsam zurück. phase 0..1 je Wisch.
export const wischKurve = (phase: number) => {
  const u = ((phase % 1) + 1) % 1;
  if (u < 0.28) return Math.sin((u / 0.28) * Math.PI / 2);
  return 0.5 + 0.5 * Math.cos(((u - 0.28) / 0.72) * Math.PI);
};
const boilF = (f: number) => Math.floor(f / 3) * 2; // Ink zittert auf floor(f/2) -> neuer Zustand alle 3 Frames

// Tuschestrich in Bildpunkten: lw = Breite auf dem Bildschirm, s = Skalierung der umgebenden Zeichnung
const Ln: React.FC<{d: string; c: string; f: number; s?: number; lw?: number; seed: string; p?: number; o?: number}> =
  ({d, c, f, s = 1, lw = 12, seed, p = 1, o = 1}) =>
    d ? <g opacity={o}><Ink d={d} size={lw / s} color={c} f={boilF(f)} wobble={2.2 / s} seed={seed} p={p} /></g> : null;

// Geschlossene Form: Füllung plus Tuscheumriss
const Form: React.FC<{d: string; fill: string; c: string; f: number; s?: number; lw?: number; seed: string; o?: number}> =
  ({d, fill, c, f, s = 1, lw = 12, seed, o = 1}) => (
    <g opacity={o}>
      <path d={d} fill={fill} />
      <Ln d={d} c={c} f={f} s={s} lw={lw} seed={seed} />
    </g>
  );

// Gliedmaße als Umriss (zwei Seitenlinien + Füllung) entlang einer Kurve durch a, b, c
const limb = (a: Pt, b: Pt, c: Pt, w0: number, w1: number, bulge = 0.1, n = 14) => {
  const q: Pt = [2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2];
  const L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p: Pt = [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * q[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * q[1] + t * t * c[1]];
    const d: Pt = [2 * (1 - t) * (q[0] - a[0]) + 2 * t * (c[0] - q[0]), 2 * (1 - t) * (q[1] - a[1]) + 2 * t * (c[1] - q[1])];
    const len = Math.hypot(d[0], d[1]) || 1;
    const w = (mix(w0, w1, t) / 2) * (1 + bulge * Math.sin(Math.PI * t));
    L.push([p[0] - (d[1] / len) * w, p[1] + (d[0] / len) * w]);
    R.push([p[0] + (d[1] / len) * w, p[1] - (d[0] / len) * w]);
  }
  return {l: poly(L), r: poly(R), fill: poly([...L, ...R.slice().reverse()]) + ' Z'};
};
const useUid = (seed: string) => seed + React.useId().replace(/[^a-zA-Z0-9]/g, '');

// =====================================================================================================
// 1. GEBEUGT: sitzend, runder Rücken, Kopf über dem Bildschirm. Erwachsener und Kind mit denselben Gelenkpunkten.
//    Anker (x, y) = Hüfte auf der Sitzfläche. Blickrichtung rechts (flip = links).
// =====================================================================================================
export type Groesse = 'erwachsen' | 'kind';
type Gelenke = {huefte: Pt; ruecken: Pt; schulter: Pt; nacken: Pt; kopf: Pt; ellbogen: Pt; hand: Pt; geraet: Pt; knie: Pt; fuss: Pt; zeh: Pt; r: number};
const GELENKE: Record<Groesse, Gelenke> = {
  erwachsen: {huefte: [0, 0], ruecken: [-34, -78], schulter: [34, -138], nacken: [64, -134], kopf: [98, -128], ellbogen: [50, -50],
    hand: [118, -68], geraet: [138, -84], knie: [122, -6], fuss: [128, 112], zeh: [164, 114], r: 34},
  // Kind: gleiche Haltung (Rücken, Schulter, Ellbogen, Hand), Kopf größer, Beine kürzer und baumelnd
  kind: {huefte: [0, 0], ruecken: [-34, -78], schulter: [34, -138], nacken: [64, -134], kopf: [106, -134], ellbogen: [50, -50],
    hand: [118, -68], geraet: [138, -84], knie: [92, -4], fuss: [102, 70], zeh: [128, 76], r: 44},
};
// Gelenkpunkte in Bildschirmkoordinaten, z. B. für goldene Punktlinien (gleiche Namen bei Erwachsenem und Kind)
export const gebeugtGelenke = (groesse: Groesse, x: number, y: number, s = 1, flip = false, kopfHoch = 0) => {
  const g = GELENKE[groesse];
  const kopf = rotP(g.kopf, -38 * smooth(kopfHoch), g.nacken);
  const map = ([px, py]: Pt): Pt => [x + (flip ? -px : px) * s, y + py * s];
  return {kopf: map(kopf), nacken: map(g.nacken), schulter: map(g.schulter), ruecken: map(g.ruecken), ellbogen: map(g.ellbogen),
    hand: map(g.hand), daumen: map(g.geraet), huefte: map(g.huefte), knie: map(g.knie), fuss: map(g.fuss), kopfRadius: g.r * s};
};

export const Gebeugt: React.FC<{
  x: number; y: number; s?: number; groesse?: Groesse; geraet?: 'handy' | 'tablet' | 'klotz' | 'keins'; ink?: string; haut?: string;
  f?: number; wisch?: number; kopfHoch?: number; licht?: number; flip?: boolean; haar?: 'zopf' | 'kind' | 'kurz' | 'keins'; o?: number; seed?: string;
}> = ({x, y, s = 1, groesse = 'erwachsen', geraet = 'handy', ink = C.white, haut, f = 0, wisch = 0, kopfHoch = 0, licht = 1, flip, haar, o = 1, seed = 'gb'}) => {
  const g = GELENKE[groesse];
  const fill = haut ?? autoHaut(ink);
  const hoch = smooth(kopfHoch);
  const w = wischKurve(wisch);
  const uid = useUid('gb');
  const hair = haar ?? (groesse === 'kind' ? 'kind' : 'zopf');
  // Kopf dreht um den Nacken nach oben, Gesicht mit
  const kopfWinkel = -38 * hoch;
  const kc = rotP(g.kopf, kopfWinkel, g.nacken);
  const r = g.r;
  const H = (px: number, py: number): Pt => rotP([kc[0] + px * r, kc[1] + py * r], kopfWinkel, kc);
  const P = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
  // Rücken als C-Bogen, Nacken nach vorn
  const spine = `M ${P(g.huefte)} C -30 -40, -32 -116, ${P(g.schulter)} Q 54 -146, ${P(g.nacken)}`;
  const legs = `M ${P(g.huefte)} L ${P(g.knie)} L ${P(g.fuss)} L ${P(g.zeh)}`;
  // Gerät: Handy klein, Tablet lang, Klotz dick. Bildschirmseite zeigt zum Gesicht.
  const dim = geraet === 'tablet' ? [20, 104] : geraet === 'klotz' ? [30, 56] : [12, 54];
  const devAng = -58 + 6 * hoch;
  // Hand mit Gewicht: Gerät kippt beim Wischen leicht mit
  const tilt = devAng + w * 3;
  const thumbTip = rotP([g.geraet[0] - 8 + w * 4, g.geraet[1] - 18 + w * 22], 0);
  const arm = `M ${P(g.schulter)} L ${P(g.ellbogen)} L ${P(g.hand)}`;
  const daumen = `M ${P(g.hand)} Q ${n1(g.hand[0] + 4)} ${n1(g.hand[1] - 20)} ${P(thumbTip)}`;
  // Gesicht: gesenkt = Lid halb zu, Blick nach unten; hoch = offenes Auge
  const eye = H(0.42, 0.12);
  const lidDown = `M ${P(H(0.24, 0.02))} Q ${P(H(0.42, 0.26))} ${P(H(0.6, 0.06))}`;
  const brow = `M ${P(H(0.2, -0.3 - 0.1 * hoch))} Q ${P(H(0.42, -0.42 - 0.12 * hoch))} ${P(H(0.64, -0.28 - 0.06 * hoch))}`;
  const mouth = `M ${P(H(0.5, 0.58))} L ${P(H(0.74, 0.54))}`;
  const nose = `M ${P(H(0.94, -0.06))} Q ${P(H(1.2, 0.18))} ${P(H(0.95, 0.3))}`;
  const head = `M ${P(H(-0.7, 0.72))} C ${P(H(-1.1, 0.2))} ${P(H(-0.8, -1.02))} ${P(H(0.05, -1.0))} C ${P(H(0.8, -1.0))} ${P(H(1.05, -0.4))} ${P(H(0.98, 0))} `
    + `L ${P(H(0.95, 0.3))} C ${P(H(0.95, 0.75))} ${P(H(0.5, 1.02))} ${P(H(0.02, 1.0))} C ${P(H(-0.3, 0.98))} ${P(H(-0.55, 0.88))} ${P(H(-0.7, 0.72))}`;
  const hairD = hair === 'zopf'
    ? `M ${P(H(-0.2, -0.98))} C ${P(H(-0.9, -1.2))} ${P(H(-1.5, -0.6))} ${P(H(-1.25, 0.05))} M ${P(H(-1.25, 0.05))} C ${P(H(-1.6, 0.1))} ${P(H(-1.7, 0.7))} ${P(H(-1.35, 0.95))} `
      + `M ${P(H(-0.95, -0.6))} C ${P(H(-0.4, -0.55))} ${P(H(0.3, -0.75))} ${P(H(0.85, -0.55))}`
    : hair === 'kind'
      ? `M ${P(H(-0.3, -0.96))} Q ${P(H(-0.2, -1.4))} ${P(H(0.1, -1.3))} M ${P(H(0.1, -1.0))} Q ${P(H(0.25, -1.38))} ${P(H(0.5, -1.22))} M ${P(H(-0.75, -0.7))} Q ${P(H(-0.2, -0.62))} ${P(H(0.75, -0.62))}`
      : hair === 'kurz' ? `M ${P(H(-0.85, -0.55))} C ${P(H(-0.5, -1.05))} ${P(H(0.4, -1.1))} ${P(H(0.88, -0.5))}` : '';
  const dc = g.geraet;
  const screenGlow = geraet === 'handy' || geraet === 'tablet';
  return (
    <svg style={{position: 'absolute', left: x - 240 * s, top: y - 260 * s, overflow: 'visible', opacity: o, transform: flip ? 'scaleX(-1)' : undefined}}
      width={480 * s} height={420 * s} viewBox="-240 -260 480 420">
      <defs>
        <radialGradient id={uid + 'gl'}><stop offset="0%" stopColor={BLAULICHT} stopOpacity={0.55} /><stop offset="100%" stopColor={BLAULICHT} stopOpacity={0} /></radialGradient>
      </defs>
      {screenGlow && licht > 0 && <ellipse cx={(dc[0] + kc[0]) / 2} cy={(dc[1] + kc[1]) / 2 + 6} rx={70} ry={58} fill={`url(#${uid}gl)`} opacity={licht} />}
      <Ln d={legs} c={ink} f={f} s={s} lw={12} seed={seed + 'l'} />
      <Ln d={spine} c={ink} f={f} s={s} lw={13} seed={seed + 'sp'} />
      <Form d={head} fill={fill} c={ink} f={f} s={s} lw={12} seed={seed + 'h'} />
      <Ln d={hairD} c={ink} f={f} s={s} lw={10} seed={seed + 'hr'} />
      {hoch < 0.5 ? <Ln d={lidDown} c={ink} f={f} s={s} lw={8} seed={seed + 'e'} /> : <circle cx={eye[0]} cy={eye[1]} r={r * 0.13} fill={ink} />}
      <Ln d={brow} c={ink} f={f} s={s} lw={7} seed={seed + 'b'} />
      <Ln d={nose} c={ink} f={f} s={s} lw={7} seed={seed + 'n'} />
      <Ln d={mouth} c={ink} f={f} s={s} lw={7} seed={seed + 'm'} />
      {geraet !== 'keins' && (
        <g transform={`rotate(${n1(tilt)} ${dc[0]} ${dc[1]})`}>
          <rect x={dc[0] - dim[0] / 2} y={dc[1] - dim[1] / 2} width={dim[0]} height={dim[1]} rx={4} fill={geraet === 'klotz' ? HOLZ : '#141418'} stroke={ink} strokeWidth={6 / Math.max(0.5, s) * 0.6} />
          {screenGlow && <rect x={dc[0] - dim[0] / 2 - 3} y={dc[1] - dim[1] / 2 + 4} width={4} height={dim[1] - 8} rx={2} fill={BLAULICHT} opacity={0.5 + 0.5 * licht} />}
        </g>
      )}
      <Ln d={arm} c={ink} f={f} s={s} lw={12} seed={seed + 'a'} />
      <ellipse cx={g.hand[0] + 4} cy={g.hand[1] - 2} rx={11} ry={9} transform={`rotate(${n1(tilt + 60)} ${g.hand[0]} ${g.hand[1]})`} fill={ink} />
      <Ln d={daumen} c={ink} f={f} s={s} lw={8} seed={seed + 'd'} />
    </svg>
  );
};

// =====================================================================================================
// Kind (ca. 8 J.) von vorn, oben auf der Rutsche winkend. sinkt 0..1 senkt den Arm (mit Nachschwingen), Gesicht froh -> flach.
// Anker (x, y) = Füße.
// =====================================================================================================
const KMUND_FROH = 'M -22 0 C -10 -2, 10 -2, 22 0 C 18 18, 8 24, 0 24 C -8 24, -18 18, -22 0 Z';
const KMUND_FLACH = 'M -16 10 C -6 8, 6 8, 16 10 C 16 13, 6 13, 0 13 C -6 13, -16 13, -16 10 Z';
export const KindWinkt: React.FC<{x: number; y: number; s?: number; ink?: string; haut?: string; f?: number; sinkt?: number; o?: number; seed?: string}> =
  ({x, y, s = 1, ink = C.white, haut, f = 0, sinkt = 0, o = 1, seed = 'kw'}) => {
    const fill = haut ?? autoHaut(ink);
    const t = f / 30;
    const drop = federEase(sinkt, 0.1);
    const flat = smooth(sinkt * 1.4);
    // Winken: Unterarm pendelt um den Ellbogen, Amplitude fällt mit sinkt
    const wave = Math.sin(t * 9) * 22 * (1 - drop);
    const sh: Pt = [28, -196 + 6 * drop];
    const upEl: Pt = [78, -262], upHa: Pt = rotP([92, -330], wave, upEl);
    const dnEl: Pt = [52, -130], dnHa: Pt = [58, -70];
    const el = mixP(upEl, dnEl, drop), ha = mixP(upHa, dnHa, drop);
    const head: Pt = [0, -262 + 8 * drop];
    const r = 50;
    const mund = morphPath(KMUND_FROH, KMUND_FLACH, flat);
    const browY = -16 + 6 * flat;
    return (
      <svg style={{position: 'absolute', left: x - 200 * s, top: y - 400 * s, overflow: 'visible', opacity: o}} width={400 * s} height={400 * s} viewBox="-200 -400 400 400">
        <Ln d={`M 0 ${-212 + 6 * drop} L 0 -100 M 0 -100 L -34 0 M 0 -100 L 34 0`} c={ink} f={f} s={s} seed={seed + 'k'} />
        {/* freier Arm hält das Geländer */}
        <Ln d={`M -28 ${-196 + 6 * drop} L -74 -140 L -92 -150`} c={ink} f={f} s={s} seed={seed + 'g'} />
        <Ln d={`M ${n1(sh[0])} ${n1(sh[1])} L ${n1(el[0])} ${n1(el[1])} L ${n1(ha[0])} ${n1(ha[1])}`} c={ink} f={f} s={s} seed={seed + 'w'} />
        <circle cx={ha[0]} cy={ha[1]} r={9} fill={fill} stroke={ink} strokeWidth={5} />
        <g transform={`translate(${head[0]} ${head[1]})`}>
          <Form d={ell(0, 0, r, r * 1.02)} fill={fill} c={ink} f={f} s={s} lw={12} seed={seed + 'h'} />
          <Ln d={`M -26 -46 Q -20 -70, 2 -66 M 0 -50 Q 12 -72, 30 -60 M -46 -16 Q -36 -40 -22 -24 Q -10 -44 4 -26 Q 18 -44 30 -24 Q 42 -36 47 -14`} c={ink} f={f} s={s} lw={10} seed={seed + 'hr'} />
          <circle cx={-17} cy={2} r={6} fill={ink} /><circle cx={17} cy={2} r={6} fill={ink} />
          <Ln d={`M -28 ${browY - 4 * (1 - flat)} Q -18 ${browY - 12 * (1 - flat)} -8 ${browY - 2} M 8 ${browY - 2} Q 18 ${browY - 12 * (1 - flat)} 28 ${browY - 4 * (1 - flat)}`} c={ink} f={f} s={s} lw={7} seed={seed + 'b'} />
          <g transform="translate(0 18)">
            <path d={mund} fill={MUND} />
            <Ln d={mund} c={ink} f={f} s={s} lw={6} seed={seed + 'm'} />
          </g>
        </g>
      </svg>
    );
  };

// =====================================================================================================
// 2. BABY frontal, Brustbild. Bei s = 1 ca. 1000 px breit und 1250 px hoch, Anker (x, y) = Mitte der Unterkante.
//    von -> nach bei t (0..1) über morphPath. Träne separat steuerbar (traene 0..1: entsteht, rollt bis zum Kiefer).
// =====================================================================================================
export type BabyAusdruck = 'lachen' | 'zeigen' | 'rufen' | 'weinen';
type HandForm = 'faust' | 'offen' | 'zeig';
const HAND: Record<HandForm, string> = {
  faust: 'M -14 -36 C 20 -50, 72 -52, 94 -22 C 110 2, 102 36, 70 44 C 40 52, 2 46, -14 36 Z',
  offen: 'M -14 -36 C 6 -44, 24 -50, 34 -64 C 42 -78, 62 -76, 58 -58 C 56 -48, 54 -42, 60 -38 C 80 -46, 108 -42, 110 -30 C 112 -18, 96 -16, 86 -16 '
    + 'C 102 -14, 120 -8, 118 4 C 116 16, 100 14, 88 10 C 102 16, 114 24, 108 34 C 102 42, 88 36, 78 30 C 86 38, 86 48, 74 50 C 56 54, 18 50, -14 36 Z',
  zeig: 'M -14 -36 C 14 -46, 50 -48, 68 -36 L 132 -32 C 148 -31, 148 -11, 132 -10 L 88 -8 C 100 10, 94 38, 66 44 C 38 52, 2 46, -14 36 Z',
};
type BabyPose = {
  eye: string; brow: [Pt, Pt, Pt]; mouth: string; zunge: Pt; zungeS: number;
  arm: [[Pt, Pt, Pt], [Pt, Pt, Pt]]; hand: [HandForm, HandForm]; kopfDy: number; kopfRot: number; schulterDy: number; lehne: number; offen: number;
};
const AUGE_OFFEN = ell(0, 0, 46, 48);
const BABY: Record<BabyAusdruck, BabyPose> = {
  lachen: {
    eye: 'M -54 16 C -46 -30, 46 -30, 54 16 C 52 26, 40 26, 36 16 C 28 -8, -28 -8, -36 16 C -40 26, -52 26, -54 16 Z',
    brow: [[44, -100], [0, -132], [-50, -104]],
    mouth: 'M -88 -14 C -40 0, 40 0, 88 -14 C 82 46, 44 84, 0 84 C -44 84, -82 46, -88 -14 Z', zunge: [0, 70], zungeS: 1,
    arm: [[[236, 960], [250, 1130], [452, 1010]], [[844, 960], [830, 1130], [628, 1010]]], hand: ['offen', 'offen'],
    kopfDy: -6, kopfRot: -4, schulterDy: -4, lehne: 0, offen: 0,
  },
  zeigen: {
    eye: AUGE_OFFEN, brow: [[44, -96], [0, -122], [-48, -98]],
    mouth: 'M -32 4 C -32 -18, 32 -18, 32 4 C 32 30, -32 30, -32 4 Z', zunge: [0, 26], zungeS: 0.55,
    arm: [[[236, 960], [292, 1066], [404, 1150]], [[844, 960], [872, 1130], [770, 1186]]], hand: ['zeig', 'faust'],
    kopfDy: 0, kopfRot: 3, schulterDy: 0, lehne: 0.01, offen: 1,
  },
  rufen: {
    eye: ell(0, 0, 44, 46), brow: [[44, -100], [0, -124], [-50, -108]],
    mouth: 'M -72 4 C -62 -50, 62 -50, 72 4 C 68 66, 36 88, 0 88 C -36 88, -68 66, -72 4 Z', zunge: [0, 74], zungeS: 0.95,
    arm: [[[236, 950], [160, 1050], [126, 940]], [[844, 950], [920, 1050], [954, 940]]], hand: ['offen', 'offen'],
    kopfDy: 22, kopfRot: 0, schulterDy: -8, lehne: 0.06, offen: 1,
  },
  weinen: {
    eye: 'M -56 2 C -32 30, 30 26, 52 -12 C 56 -18, 46 -24, 40 -16 C 24 8, -24 12, -46 -8 C -52 -14, -60 -6, -56 2 Z',
    brow: [[38, -124], [-4, -110], [-54, -80]],
    mouth: 'M -100 56 C -76 -28, 76 -28, 100 56 C 70 70, 42 86, 0 88 C -42 86, -70 70, -100 56 Z', zunge: [0, 84], zungeS: 1.05,
    arm: [[[240, 940], [252, 1128], [398, 1118]], [[840, 940], [828, 1128], [682, 1118]]], hand: ['faust', 'faust'],
    kopfDy: 14, kopfRot: 0, schulterDy: -22, lehne: 0, offen: 0,
  },
};
const BABY_TRAENE: Pt[] = [[372, 586], [364, 640], [354, 700], [350, 760], [356, 812]];
const traenePunkt = (t: number) => {
  // 0..0.35: entsteht im Augenwinkel, danach rollt sie beschleunigt (Schwerkraft) bis zum Kiefer
  const u = t < 0.35 ? 0 : Math.pow((t - 0.35) / 0.65, 1.7);
  const seg = Math.min(BABY_TRAENE.length - 2, Math.floor(u * (BABY_TRAENE.length - 1)));
  const lt = u * (BABY_TRAENE.length - 1) - seg;
  const p = mixP(BABY_TRAENE[seg], BABY_TRAENE[seg + 1], lt);
  return {p, groesse: t < 0.35 ? 0.25 + 0.75 * smooth(t / 0.35) : 1, weg: u};
};
// Lage der Träne auf dem Bildschirm (für den Cutter, der sie danach selbst fallen lässt)
export const babyTraene = (x: number, y: number, s: number, traene: number) => {
  const {p, groesse} = traenePunkt(traene);
  return {x: x + (p[0] - 540) * s, y: y + (p[1] - 1250) * s, s: s * groesse * 1.35};
};

// Einzelne Träne, Spitze oben, Mittelpunkt (x, y). s = 1 ca. 36 x 62 px.
export const Traene: React.FC<{x: number; y: number; s?: number; ink?: string; f?: number; o?: number; dehnung?: number}> =
  ({x, y, s = 1, ink = C.white, f = 0, o = 1, dehnung = 0}) => {
    const d = `M 0 ${-34 - dehnung * 20} C 6 -16, 18 -2, 18 12 C 18 24, 9 32, 0 32 C -9 32, -18 24, -18 12 C -18 -2, -6 -16, 0 ${-34 - dehnung * 20} Z`;
    return (
      <svg style={{position: 'absolute', left: x - 30 * s, top: y - 50 * s, overflow: 'visible', opacity: o}} width={60 * s} height={100 * s} viewBox="-30 -50 60 100">
        <path d={d} fill={TRAENE} />
        <Ln d={d} c={ink} f={f} s={s} lw={5} seed="tr" />
        <ellipse cx={-6} cy={10} rx={4} ry={7} fill={GLANZ} opacity={0.95} />
      </svg>
    );
  };

export const Baby: React.FC<{
  x: number; y: number; s?: number; von: BabyAusdruck; nach?: BabyAusdruck; t?: number; ink?: string; haut?: string; f?: number;
  klatsch?: number; traene?: number; traeneZeigen?: boolean; o?: number; seed?: string;
}> = ({x, y, s = 1, von, nach, t = 0, ink = C.white, haut, f = 0, klatsch = 0, traene = 0, traeneZeigen = true, o = 1, seed = 'baby'}) => {
  const A = BABY[von], B = BABY[nach ?? von];
  const te = nach ? smooth(t) : 0;
  const w = (k: BabyAusdruck) => (von === k ? 1 - te : 0) + ((nach ?? von) === k ? te : 0);
  const fill = haut ?? autoHaut(ink);
  const uid = useUid('baby');
  const sec = f / 30;
  const atem = Math.sin(sec * Math.PI * 0.9) * 4;
  const wW = w('weinen'), wL = w('lachen'), wR = w('rufen');
  // Kinn zittert beim Weinen (eigene Bewegung, schneller als der Boil)
  const zitter = wW * (Math.sin(f * 2.3) * 2.2 + Math.sin(f * 3.7) * 1.4);
  const kopfDy = mix(A.kopfDy, B.kopfDy, te) + atem * 0.5 + wL * Math.abs(Math.sin(sec * 7)) * -6;
  const kopfRot = mix(A.kopfRot, B.kopfRot, te);
  const sDy = mix(A.schulterDy, B.schulterDy, te) + atem;
  const lehne = mix(A.lehne, B.lehne, te);
  const offen = mix(A.offen, B.offen, te);
  const eye = morphPath(A.eye, B.eye, te);
  const mouth = morphPath(A.mouth, B.mouth, te);
  const brow = A.brow.map((p, i) => mixP(p, B.brow[i], te)) as [Pt, Pt, Pt];
  const zunge = mixP(A.zunge, B.zunge, te);
  const zungeS = mix(A.zungeS, B.zungeS, te);
  const browD = (cx: number, sx: number) => `M ${n1(cx + brow[0][0] * sx)} ${n1(550 + brow[0][1])} Q ${n1(cx + brow[1][0] * sx)} ${n1(550 + brow[1][1])} ${n1(cx + brow[2][0] * sx)} ${n1(550 + brow[2][1])}`;
  // Klatschen: Hände gehen zusammen und auseinander (nur beim Lachen)
  const gap = wL * (1 - Math.abs(Math.sin(klatsch * Math.PI))) * 46;
  const torso = `M 400 ${818 + sDy * 0.3} C 330 ${852 + sDy}, 214 ${878 + sDy}, 168 ${1000 + sDy * 0.5} L 128 1260 M 680 ${818 + sDy * 0.3} C 750 ${852 + sDy}, 866 ${878 + sDy}, 912 ${1000 + sDy * 0.5} L 952 1260`;
  const torsoFill = `M 400 ${818 + sDy * 0.3} C 330 ${852 + sDy}, 214 ${878 + sDy}, 168 ${1000 + sDy * 0.5} L 128 1260 L 952 1260 L 912 ${1000 + sDy * 0.5} C 866 ${878 + sDy}, 750 ${852 + sDy}, 680 ${818 + sDy * 0.3} Z`;
  const HEAD = 'M 540 190 C 724 190, 846 320, 848 500 C 850 646, 790 762, 682 816 C 612 852, 468 852, 398 816 C 290 762, 230 646, 232 500 C 234 320, 356 190, 540 190 Z';
  const arme = [0, 1].map((i) => {
    const pts = A.arm[i].map((p, k) => mixP(p, B.arm[i][k], te)) as [Pt, Pt, Pt];
    pts[0] = [pts[0][0], pts[0][1] + sDy];
    if (i === 0) pts[2] = [pts[2][0] - gap, pts[2][1]]; else pts[2] = [pts[2][0] + gap, pts[2][1]];
    const ang = (Math.atan2(pts[2][1] - pts[1][1], pts[2][0] - pts[1][0]) * 180) / Math.PI;
    const hand = morphPath(HAND[A.hand[i]], HAND[B.hand[i]], te);
    return {pts, ang, hand, l: limb(pts[0], pts[1], pts[2], 96, 64, 0.12)};
  });
  const tr = traenePunkt(traene);
  const trailEnd = tr.p;
  return (
    <svg style={{position: 'absolute', left: x - 540 * s, top: y - 1250 * s, overflow: 'visible', opacity: o}} width={1080 * s} height={1250 * s} viewBox="0 0 1080 1250">
      <defs>
        <clipPath id={uid + 'm'}><path d={mouth} /></clipPath>
      </defs>
      <g transform={`translate(540 1250) scale(${1 + lehne}) translate(-540 -1250)`}>
        {/* Oberkörper mit Strampler-Kragen */}
        <path d={torsoFill} fill={fill} />
        <Ln d={torso} c={ink} f={f} lw={13} seed={seed + 't'} />
        <Ln d={`M 446 ${846 + sDy * 0.6} C 492 ${892 + sDy * 0.6}, 588 ${892 + sDy * 0.6}, 634 ${846 + sDy * 0.6}`} c={ink} f={f} lw={9} seed={seed + 'kr'} o={0.8} />
        <g transform={`translate(0 ${n1(kopfDy)}) rotate(${n1(kopfRot)} 540 820)`}>
          {/* Ohren hinter dem Kopf */}
          <Form d="M 250 468 C 186 450, 172 566, 248 590 Z" fill={fill} c={ink} f={f} lw={11} seed={seed + 'o1'} />
          <Form d="M 830 468 C 894 450, 908 566, 832 590 Z" fill={fill} c={ink} f={f} lw={11} seed={seed + 'o2'} />
          <Form d={HEAD} fill={fill} c={ink} f={f} lw={14} seed={seed + 'k'} />
          <Ln d="M 224 506 C 208 516, 212 544, 230 550 M 856 506 C 872 516, 868 544, 850 550" c={ink} f={f} lw={7} seed={seed + 'oi'} o={0.7} />
          {/* Haarlocke */}
          <Ln d="M 522 196 C 500 138, 562 106, 588 138 C 606 162, 572 190, 552 170 M 468 206 C 462 176, 478 160, 494 150 M 612 210 C 628 186, 642 178, 658 176" c={ink} f={f} lw={10} seed={seed + 'hr'} />
          {/* Wangen */}
          <ellipse cx={356} cy={676} rx={64} ry={40} fill="#E9937F" opacity={(0.16 + 0.14 * (wW + wR)) * (isLight(ink) ? 0.45 : 1)} />
          <ellipse cx={724} cy={676} rx={64} ry={40} fill="#E9937F" opacity={(0.16 + 0.14 * (wW + wR)) * (isLight(ink) ? 0.45 : 1)} />
          {/* Augen: Form wandert per morphPath, Glanz nur bei offenem Auge */}
          {[[420, 1], [660, -1]].map(([cx, sx]) => (
            <g key={cx} transform={`translate(${cx} 552) scale(${sx} 1)`}>
              <path d={eye} fill={AUGE} />
              <Ln d={eye} c={ink} f={f} lw={6} seed={seed + 'a' + cx} />
              {/* nasser Lidrand beim Weinen */}
              <path d="M -50 16 C -26 36, 26 32, 46 2" stroke={TRAENE} strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.85 * wW} />
              <g opacity={smooth((offen - 0.55) / 0.45)}>
                <circle cx={-14 * sx} cy={-16} r={14} fill={GLANZ} />
                <circle cx={14 * sx} cy={14} r={6} fill={GLANZ} />
              </g>
            </g>
          ))}
          {/* Lachfalten unter den Augen, Sorgenfalten über der Nase */}
          <Ln d="M 376 618 Q 420 636 466 618 M 614 618 Q 660 636 704 618" c={ink} f={f} lw={7} seed={seed + 'lf'} o={wL} />
          <Ln d="M 522 470 Q 530 452 524 432 M 558 470 Q 550 452 556 432" c={ink} f={f} lw={7} seed={seed + 'sf'} o={wW} />
          <Ln d={browD(420, 1)} c={ink} f={f} lw={16} seed={seed + 'b1'} />
          <Ln d={browD(660, -1)} c={ink} f={f} lw={16} seed={seed + 'b2'} />
          <Ln d="M 524 628 Q 540 642 558 628" c={ink} f={f} lw={8} seed={seed + 'n'} />
          {/* Mund mit Zunge, Kinn zittert beim Weinen */}
          <g transform={`translate(540 ${n1(712 + zitter * 0.4)})`}>
            <path d={mouth} fill={MUND} />
            <g clipPath={`url(#${uid}m)`}><ellipse cx={zunge[0]} cy={zunge[1] + zitter * 0.6} rx={44 * zungeS} ry={26 * zungeS} fill={ZUNGE} /></g>
            <Ln d={mouth} c={ink} f={f} lw={10} seed={seed + 'mu'} />
          </g>
          <Ln d={`M 496 ${n1(818 + zitter)} Q 540 ${n1(800 + zitter * 1.6)} 584 ${n1(818 + zitter)}`} c={ink} f={f} lw={8} seed={seed + 'ki'} o={wW} />
          {/* Ruflinien */}
          <Ln d="M 206 626 L 150 598 M 200 676 L 136 676 M 874 626 L 930 598 M 880 676 L 944 676" c={ink} f={f} lw={10} seed={seed + 'rl'} o={smooth((wR - 0.4) / 0.6)} p={smooth((wR - 0.4) / 0.6)} />
          {/* Träne: nasse Spur und Tropfen */}
          {traeneZeigen && traene > 0 && (
            <g>
              {tr.weg > 0 && <path d={`M 372 586 L ${n1(trailEnd[0])} ${n1(trailEnd[1])}`} stroke={TRAENE} strokeWidth={6} strokeLinecap="round" opacity={0.4} fill="none" />}
              <g transform={`translate(${n1(tr.p[0])} ${n1(tr.p[1])}) scale(${n1(tr.groesse * 1.35)})`}>
                <path d="M 0 -34 C 6 -16, 18 -2, 18 12 C 18 24, 9 32, 0 32 C -9 32, -18 24, -18 12 C -18 -2, -6 -16, 0 -34 Z" fill={TRAENE} />
                <Ln d="M 0 -34 C 6 -16, 18 -2, 18 12 C 18 24, 9 32, 0 32 C -9 32, -18 24, -18 12 C -18 -2, -6 -16, 0 -34 Z" c={ink} f={f} lw={5} seed={seed + 'tr'} />
                <ellipse cx={-6} cy={10} rx={4} ry={7} fill={GLANZ} />
              </g>
            </g>
          )}
        </g>
        {/* Arme vor dem Körper: erst Hand, dann Arm darüber (Handgelenk verschwindet im Ärmel) */}
        {arme.map((a, i) => (
          <g key={i}>
            <g transform={`translate(${n1(a.pts[2][0])} ${n1(a.pts[2][1])}) rotate(${n1(a.ang)}) scale(1.15 ${i === 0 ? 1.15 : -1.15})`}>
              <Form d={a.hand} fill={fill} c={ink} f={f} lw={10} s={1.15} seed={seed + 'h' + i} />
            </g>
            <path d={a.l.fill} fill={fill} />
            <Ln d={a.l.l} c={ink} f={f} lw={12} seed={seed + 'al' + i} />
            <Ln d={a.l.r} c={ink} f={f} lw={12} seed={seed + 'ar' + i} />
          </g>
        ))}
      </g>
    </svg>
  );
};

// =====================================================================================================
// 3. POV-HÄNDE: Zuschauer hält ein Handy von unten ins Bild. Anker (x, y) = Mitte des Handys.
//    wisch = Phase 0..1 des rechten Daumens (wischKurve), children = Bildschirminhalt.
// =====================================================================================================
type HandGeo = {finger: string; fingerLinie: string; hand: string; falte: string; nagel: string};
// Linke Hand relativ zur linken unteren Ecke des Geräts (y nach unten), Maßstab hs.
// Eine Umrisslinie für Unterarm, Ballen und Daumen; Finger nur als Kuppen hinter dem Gerät an der Außenkante.
const linkeHand = (hs: number, spreiz: number, laenge: number, daumenWinkel: number): HandGeo => {
  const T = (x: number, y: number) => `${n1(x * hs)} ${n1(y * hs)}`;
  const D = (x: number, y: number) => {
    const p = rotP([x, y], daumenWinkel, [10, -50]);
    return T(p[0], p[1]);
  };
  const L = laenge / hs;
  const sp = spreiz;
  return {
    finger: `M ${T(-44, -70)} C ${T(-70, -92)} ${T(-72, -136)} ${T(-40, -146)} C ${T(-68, -166)} ${T(-66, -210)} ${T(-34, -218)} C ${T(-60, -238)} ${T(-56, -280)} ${T(-24, -284)} `
      + `C ${T(-6, -286)} ${T(6, -276)} ${T(8, -262)} L ${T(8, -60)} Z`,
    fingerLinie: `M ${T(-44, -70)} C ${T(-70, -92)} ${T(-72, -136)} ${T(-40, -146)} C ${T(-68, -166)} ${T(-66, -210)} ${T(-34, -218)} C ${T(-60, -238)} ${T(-56, -280)} ${T(-24, -284)} `
      + `C ${T(-8, -286)} ${T(4, -278)} ${T(6, -266)}`,
    hand: `M ${T(-180 - sp, 500 + L)} C ${T(-160 - sp * 0.6, 340)} ${T(-118, 200)} ${T(-86, 120)} C ${T(-66, 60)} ${T(-56, 0)} ${T(-50, -56)} `
      + `C ${T(-46, -92)} ${T(-28, -112)} ${D(-6, -112)} C ${D(40, -130)} ${D(112, -192)} ${D(166, -234)} C ${D(192, -254)} ${D(226, -234)} ${D(208, -200)} `
      + `C ${D(166, -150)} ${D(108, -92)} ${D(76, -40)} C ${T(102, 0)} ${T(116, 60)} ${T(104, 124)} C ${T(98, 176)} ${T(88, 222)} ${T(84, 262)} `
      + `C ${T(80, 330)} ${T(76 - sp * 0.6, 420)} ${T(76 - sp, 500 + L)} Z`,
    falte: `M ${D(70, -46)} C ${T(40, -10)} ${T(10, 20)} ${T(-14, 60)}`,
    nagel: `M ${D(170, -214)} C ${D(182, -226)} ${D(200, -222)} ${D(200, -206)}`,
  };
};
export const GriffHaende: React.FC<{
  x: number; y: number; s?: number; w?: number; h?: number; objekt?: 'handy' | 'klotz'; groesse?: Groesse; ink?: string; haut?: string; f?: number;
  wisch?: number; rot?: number; spreiz?: number; armLaenge?: number; glow?: number; o?: number; seed?: string; children?: React.ReactNode;
}> = ({x, y, s = 1, w, h, objekt = 'handy', groesse = 'erwachsen', ink = C.white, haut, f = 0, wisch = 0, rot = 0, spreiz = 0, armLaenge = 900, glow = 1, o = 1, seed = 'gh', children}) => {
  const kind = groesse === 'kind';
  const W = w ?? (objekt === 'klotz' ? 250 : 400);
  const Hh = h ?? (objekt === 'klotz' ? 320 : 820);
  const hs = kind ? 0.56 : 1;
  const fill = haut ?? autoHaut(ink);
  const wk = wischKurve(wisch);
  // Daumen der rechten Hand flickt nach oben, das Gerät kippt mit
  const kipp = rot + wk * 1.4;
  const links = linkeHand(hs, spreiz, armLaenge, -30);
  const rechts = linkeHand(hs, spreiz, armLaenge, 6 - wk * 22);
  const ecke = (sx: number) => `translate(${n1((sx * -W) / 2)} ${n1(Hh / 2)}) scale(${sx} 1)`;
  const hand = (g: HandGeo, sx: number, k: string, teil: 'hinten' | 'vorn') => (
    <g transform={ecke(sx)}>
      {teil === 'hinten' ? (
        <>
          <path d={g.finger} fill={fill} />
          <Ln d={g.fingerLinie} c={ink} f={f} s={s} lw={11} seed={seed + k + 'f'} />
        </>
      ) : (
        <>
          <Form d={g.hand} fill={fill} c={ink} f={f} s={s} lw={12} seed={seed + k + 'h'} />
          <Ln d={g.falte} c={ink} f={f} s={s} lw={7} seed={seed + k + 'fa'} o={0.6} />
          <Ln d={g.nagel} c={ink} f={f} s={s} lw={6} seed={seed + k + 'n'} o={0.8} />
        </>
      )}
    </g>
  );
  const box = 1400;
  const svgProps = {style: {position: 'absolute' as const, left: -box / 2, top: -box / 2, overflow: 'visible' as const}, width: box, height: box, viewBox: `${-box / 2} ${-box / 2} ${box} ${box}`};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: o, transform: `scale(${s}) rotate(${n1(kipp)}deg)`}}>
      <svg {...svgProps}>{hand(links, 1, 'L', 'hinten')}{hand(rechts, -1, 'R', 'hinten')}</svg>
      {objekt === 'handy' ? (
        <Phone x={0} y={0} w={W} h={Hh} glow={glow}>{children}</Phone>
      ) : (
        <svg {...svgProps}>
          <Form d={`M ${-W / 2 + 14} ${-Hh / 2} L ${W / 2 - 14} ${-Hh / 2} Q ${W / 2} ${-Hh / 2} ${W / 2} ${-Hh / 2 + 14} L ${W / 2} ${Hh / 2 - 14} Q ${W / 2} ${Hh / 2} ${W / 2 - 14} ${Hh / 2} L ${-W / 2 + 14} ${Hh / 2} Q ${-W / 2} ${Hh / 2} ${-W / 2} ${Hh / 2 - 14} L ${-W / 2} ${-Hh / 2 + 14} Q ${-W / 2} ${-Hh / 2} ${-W / 2 + 14} ${-Hh / 2} Z`}
            fill={HOLZ} c={ink} f={f} s={s} lw={11} seed={seed + 'k'} />
          <Ln d={`M ${-W / 2 + 28} ${-Hh / 2 + 40} C ${-W / 6} ${-Hh / 2 + 70}, ${W / 6} ${-Hh / 2 + 20}, ${W / 2 - 30} ${-Hh / 2 + 56} M ${-W / 2 + 30} ${-Hh / 8} C ${-W / 6} ${-Hh / 8 + 26}, ${W / 6} ${-Hh / 8 - 20}, ${W / 2 - 34} ${-Hh / 8 + 12}`}
            c={ink} f={f} s={s} lw={6} seed={seed + 'kg'} o={0.45} />
          {children}
        </svg>
      )}
      <svg {...svgProps}>{hand(links, 1, 'L', 'vorn')}{hand(rechts, -1, 'R', 'vorn')}</svg>
    </div>
  );
};
// POV: Zuschauer hält das Handy, Arme laufen unten aus dem Bild
export const PovHaende: React.FC<{x?: number; y?: number; s?: number; ink?: string; haut?: string; f?: number; wisch?: number; rot?: number; glow?: number; o?: number; children?: React.ReactNode}> =
  ({x = 540, y = 1300, s = 1, ...rest}) => <GriffHaende x={x} y={y} s={s} objekt="handy" groesse="erwachsen" spreiz={40} armLaenge={1200} seed="pov" {...rest} />;

// =====================================================================================================
// 5. HÄNDE IM GLEICHTAKT: oben Erwachsenenhände mit Handy, unten Kinderhände mit Holzklotz, gleiche Wischphase.
//    Anker (x, y) = Bildmitte der Gruppe, Fläche ca. 1080 x 1500 bei s = 1.
// =====================================================================================================
export const HaendeGleichtakt: React.FC<{x?: number; y?: number; s?: number; ink?: string; haut?: string; f?: number; wisch?: number; glow?: number; handy?: React.ReactNode; o?: number}> =
  ({x = 540, y = 960, s = 1, ink = C.white, haut, f = 0, wisch = 0, glow = 1, handy, o = 1}) => (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <GriffHaende x={x} y={y - 330 * s} s={s * 0.78} objekt="handy" ink={ink} haut={haut} f={f} wisch={wisch} glow={glow} spreiz={420} armLaenge={500} seed="gtE" rot={-2}>{handy}</GriffHaende>
      <GriffHaende x={x} y={y + 420 * s} s={s * 1.05} objekt="klotz" groesse="kind" ink={ink} haut={haut} f={f} wisch={wisch} spreiz={10} armLaenge={600} seed="gtK" rot={-2} />
    </div>
  );

// =====================================================================================================
// 4. KINDERAUGE bildfüllend. Bei s = 1 ca. 1080 x 760, Anker (x, y) = Mitte der Iris.
//    lid 0 offen .. 1 zu, blick = Irisversatz, wasser 0..1 füllt das Unterlid, children = Spiegelbild im Clip-Kreis (Radius spiegelR).
// =====================================================================================================
const LID_OBEN_AUF: [Pt, Pt, Pt, Pt] = [[-430, 30], [-250, -250], [220, -262], [440, -10]];
const LID_OBEN_ZU: [Pt, Pt, Pt, Pt] = [[-430, 30], [-220, 186], [220, 184], [440, -10]];
const LID_UNTEN: [Pt, Pt, Pt, Pt] = [[-430, 30], [-210, 222], [230, 226], [440, -10]];
const bez = (b: [Pt, Pt, Pt, Pt], t: number): Pt => {
  const m = 1 - t;
  return [m ** 3 * b[0][0] + 3 * m * m * t * b[1][0] + 3 * m * t * t * b[2][0] + t ** 3 * b[3][0], m ** 3 * b[0][1] + 3 * m * m * t * b[1][1] + 3 * m * t * t * b[2][1] + t ** 3 * b[3][1]];
};
const bezD = (b: [Pt, Pt, Pt, Pt]) => `M ${b[0][0]} ${b[0][1]} C ${b[1][0]} ${b[1][1]}, ${b[2][0]} ${b[2][1]}, ${b[3][0]} ${b[3][1]}`;
const bezRev = (b: [Pt, Pt, Pt, Pt]) => `C ${b[2][0]} ${b[2][1]}, ${b[1][0]} ${b[1][1]}, ${b[0][0]} ${b[0][1]}`;
export const KinderAuge: React.FC<{
  x?: number; y?: number; s?: number; ink?: string; haut?: string; iris?: string; f?: number; lid?: number; blick?: Pt; wasser?: number;
  spiegelR?: number; spiegelO?: number; o?: number; children?: React.ReactNode;
}> = ({x = 540, y = 960, s = 1, ink = TUSCHE, haut, iris = '#6B4A2E', f = 0, lid = 0, blick = [0, 0], wasser = 0, spiegelR = 104, spiegelO = 0.9, o = 1, children}) => {
  const uid = useUid('auge');
  const fill = haut ?? autoHaut(ink);
  const hell = !isLight(ink);
  const sclera = hell ? '#FBF6EC' : '#C9C3B8';
  const l = clamp01(lid);
  const lu = Math.max(0, l - 0.85) / 0.15; // Unterlid hebt sich minimal am Ende
  const oben = LID_OBEN_AUF.map((p, i) => mixP(p, LID_OBEN_ZU[i], l)) as [Pt, Pt, Pt, Pt];
  const unten = LID_UNTEN.map((p, i) => (i === 0 || i === 3 ? p : mixP(p, [p[0], p[1] - 16], lu))) as [Pt, Pt, Pt, Pt];
  const opening = `M ${oben[0][0]} ${oben[0][1]} C ${oben[1][0]} ${oben[1][1]}, ${oben[2][0]} ${oben[2][1]}, ${oben[3][0]} ${oben[3][1]} ${bezRev(unten)} Z`;
  const [bx, by] = blick;
  const R = 232, rp = 104;
  // Iris-Struktur: Tuschestriche von der Pupille nach außen
  const fasern = Array.from({length: 54}, (_, i) => {
    const a = (i / 54) * Math.PI * 2 + Math.sin(i * 7.3) * 0.04;
    const r0 = rp + 10 + (Math.sin(i * 3.1) + 1) * 8, r1 = R - 26 - (Math.sin(i * 5.7) + 1) * 22;
    return `M ${n1(bx + Math.cos(a) * r0)} ${n1(by + Math.sin(a) * r0)} L ${n1(bx + Math.cos(a) * r1)} ${n1(by + Math.sin(a) * r1)}`;
  }).join(' ');
  // Wimpern folgen der Lidkante; offen nach oben, zu nach unten
  const wimpern = Array.from({length: 10}, (_, i) => {
    const u = 0.16 + (i / 9) * 0.76;
    const p = bez(oben, u);
    const len = (48 + Math.sin(u * Math.PI) * 34) * (0.85 + 0.15 * Math.sin(i * 2.7));
    const dy = mix(-1, 1, l), dx = 0.15 + (u - 0.3) * 1.1;
    const nrm = Math.hypot(dx, dy);
    const c: Pt = [p[0] + (dx / nrm) * len * 0.55, p[1] + (dy / nrm) * len * 0.6];
    const e: Pt = [p[0] + (dx / nrm) * len + len * 0.3, p[1] + (dy / nrm) * len * 0.8];
    return `M ${n1(p[0])} ${n1(p[1])} Q ${n1(c[0])} ${n1(c[1])} ${n1(e[0])} ${n1(e[1])}`;
  }).join(' ');
  const unterWimpern = Array.from({length: 7}, (_, i) => {
    const u = 0.3 + (i / 6) * 0.55;
    const p = bez(unten, u);
    return `M ${n1(p[0])} ${n1(p[1] + 4)} L ${n1(p[0] + 8 + (u - 0.5) * 30)} ${n1(p[1] + 30)}`;
  }).join(' ');
  const falte = bezD([[-420, -90], [-230, -410], [230, -430], [450, -120]].map((p, i) => (i === 0 || i === 3 ? p as Pt : mixP(p as Pt, [p[0], p[1] + 120], l))) as [Pt, Pt, Pt, Pt]);
  const wy = 20 + 26 * wasser;
  const wasserD = `M -330 ${n1(bez(unten, 0.12)[1] - 4)} C -200 ${n1(222 - wy * 1.6)}, 220 ${n1(226 - wy * 1.6)}, 360 ${n1(bez(unten, 0.9)[1] - 4)} C 220 ${n1(222 - 6)}, -200 ${n1(218 - 6)}, -330 ${n1(bez(unten, 0.12)[1] - 4)} Z`;
  const B = 1600;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: o, transform: `scale(${s})`}}>
      <svg style={{position: 'absolute', left: -B, top: -B, overflow: 'visible'}} width={B * 2} height={B * 2} viewBox={`${-B} ${-B} ${B * 2} ${B * 2}`}>
        <defs>
          <clipPath id={uid + 'o'}><path d={opening} /></clipPath>
          <radialGradient id={uid + 'sc'} cx="50%" cy="45%" r="60%"><stop offset="55%" stopColor={sclera} /><stop offset="100%" stopColor={hell ? '#D8CDBF' : '#8E887F'} /></radialGradient>
          <radialGradient id={uid + 'ir'}><stop offset="40%" stopColor={iris} stopOpacity={1} /><stop offset="78%" stopColor={iris} stopOpacity={0.9} /><stop offset="100%" stopColor="#1A120C" /></radialGradient>
        </defs>
        <g clipPath={`url(#${uid}o)`}>
          <rect x={-500} y={-400} width={1000} height={800} fill={`url(#${uid}sc)`} />
          <circle cx={bx} cy={by} r={R} fill={`url(#${uid}ir)`} />
          <path d={fasern} stroke={hell ? '#2A1C12' : '#120C08'} strokeWidth={4} strokeLinecap="round" opacity={0.42} />
          <circle cx={bx} cy={by} r={rp} fill="#07070A" />
        </g>
      </svg>
      {/* Spiegelbild in der Pupille (oder Iris), gewölbt: Rand abgedunkelt */}
      {children && (
        <div style={{position: 'absolute', left: bx - spiegelR, top: by - spiegelR, width: spiegelR * 2, height: spiegelR * 2, borderRadius: '50%', overflow: 'hidden', opacity: spiegelO * (1 - smooth(l * 1.6))}}>
          {children}
          <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,0,0,0) 48%, rgba(5,5,8,0.75) 100%)'}} />
        </div>
      )}
      <svg style={{position: 'absolute', left: -B, top: -B, overflow: 'visible'}} width={B * 2} height={B * 2} viewBox={`${-B} ${-B} ${B * 2} ${B * 2}`}>
        <defs><clipPath id={uid + 'o2'}><path d={opening} /></clipPath></defs>
        <g clipPath={`url(#${uid}o2)`}>
          {/* Limbusring, Schatten des Oberlids, feuchter Glanz */}
          <Ln d={ell(bx, by, R - 4)} c="#120C08" f={f} lw={16} seed="li" o={0.85} />
          <path d={`${bezD(oben)} L 440 -400 L -430 -400 Z`} transform="translate(0 26)" fill="#000" opacity={0.18} />
          <path d={`M ${-58 + bx * 0.3} ${-120 + by * 0.3} q 66 -26 108 4 q 10 50 -12 82 q -64 6 -104 -16 q -6 -38 8 -70 Z`} fill={GLANZ} opacity={0.88} />
          <circle cx={98 + bx * 0.3} cy={70 + by * 0.3} r={16} fill={GLANZ} opacity={0.7} />
          <path d={wasserD} fill={TRAENE} opacity={0.35 + 0.4 * wasser} />
          <path d={`M -300 ${n1(214 - wy * 1.2)} C -150 ${n1(222 - wy * 1.5)}, 150 ${n1(224 - wy * 1.5)}, 320 ${n1(206 - wy * 1.2)}`} stroke={GLANZ} strokeWidth={5} fill="none" opacity={0.55 + 0.4 * wasser} strokeLinecap="round" />
        </g>
        {/* Haut drumherum deckt alles außerhalb der Lidöffnung, damit der Lidschlag auch das Spiegelbild schließt */}
        <path d={`M ${-B} ${-B} H ${B} V ${B} H ${-B} Z ${opening}`} fill={fill} fillRule="evenodd" />
        <Ln d={falte} c={ink} f={f} lw={10} seed="fa" o={0.55} />
        <Ln d={wimpern} c={ink} f={f} lw={10} seed="wi" />
        <Ln d={unterWimpern} c={ink} f={f} lw={6} seed="uw" o={0.6 * (1 - l)} />
        <Ln d={bezD(unten)} c={ink} f={f} lw={11} seed="ul" />
        <Ln d={bezD(oben)} c={ink} f={f} lw={18} seed="ol" />
      </svg>
    </div>
  );
};

// =====================================================================================================
// 6. ERWACHSENENARM von oben (Draufsicht Esstisch): kommt vom oberen Bildrand und schiebt ein Tablet zum Kind.
//    schub 0..1 = Zeit der Aktion (Ausholen, schnelles Gleiten, Ruck mit Nachwackeln, Hand löst sich).
//    von/nach = Tablet-Mitte Start/Ende, schulter = Punkt außerhalb des Bildes. children = Tablet-Inhalt (an 0..1 Leuchten).
// =====================================================================================================
const tabletWeg = (t: number) => {
  const u = clamp01(t);
  if (u < 0.12) return -0.04 * Math.sin((u / 0.12) * Math.PI); // kurz zurückholen
  const v = (u - 0.12) / 0.48;
  if (v < 1) return 1 - Math.pow(1 - v, 3) * (1 + 0.0);
  const r = (u - 0.6) / 0.4; // Ruck: kleiner Überschwinger, abgedämpft
  return 1 + 0.03 * Math.exp(-5 * r) * Math.sin(r * Math.PI * 3.2);
};
export const ArmSchiebtTablet: React.FC<{
  schub: number; von?: Pt; nach?: Pt; schulter?: Pt; tw?: number; th?: number; ink?: string; haut?: string; aermel?: string; f?: number; an?: number; o?: number; children?: React.ReactNode;
}> = ({schub, von = [600, 330], nach = [540, 1160], schulter = [760, -700], tw = 520, th = 380, ink = TUSCHE, haut, aermel = '#7D8FA6', f = 0, an = 1, o = 1, children}) => {
  const fill = haut ?? autoHaut(ink);
  const k = tabletWeg(schub);
  const c = mixP(von, nach, k);
  const stopp = clamp01((schub - 0.6) / 0.4);
  const tRot = -6 * (1 - k) + 3.5 * Math.exp(-5 * stopp) * Math.sin(stopp * Math.PI * 3.2) * (schub > 0.6 ? 1 : 0);
  // Hand an der oberen Tabletkante, löst sich nach dem Ruck und zieht sich etwas zurück
  const los = smooth((schub - 0.78) / 0.22);
  const handPt: Pt = [c[0] + 40, c[1] - th / 2 - 70 - los * 120];
  const dir = Math.atan2(schulter[1] - handPt[1], schulter[0] - handPt[0]);
  const ang = (dir * 180) / Math.PI;
  const len = Math.hypot(schulter[0] - handPt[0], schulter[1] - handPt[1]);
  // Unterarm als Umriss vom Handgelenk zur Schulter, Ärmel ab 45 %
  const ax = (t: number): Pt => [handPt[0] + Math.cos(dir) * len * t, handPt[1] + Math.sin(dir) * len * t];
  const arm = limb(ax(0.0), ax(0.2), ax(0.42), 140, 170, 0.05);
  const aer = limb(ax(0.36), ax(0.7), ax(1), 225, 250, 0.02);
  const nx = -Math.sin(dir), ny = Math.cos(dir);
  const cp = ax(0.36);
  const manschette = `M ${n1(cp[0] + nx * 116)} ${n1(cp[1] + ny * 116)} Q ${n1(cp[0] - Math.cos(dir) * 14)} ${n1(cp[1] - Math.sin(dir) * 14)} ${n1(cp[0] - nx * 116)} ${n1(cp[1] - ny * 116)}`;
  // Hand von oben: Handrücken, vier Finger nach vorn (zum Kind), Daumen innen
  const HANDO = 'M -50 0 C -58 30, -60 70, -58 96 C -66 120, -66 146, -58 158 C -52 168, -40 166, -38 154 L -36 108 C -40 140, -38 176, -30 186 C -22 196, -8 194, -8 182 L -10 110 '
    + 'C -12 150, -8 192, 2 200 C 12 208, 24 202, 22 190 L 18 110 C 18 150, 24 180, 32 186 C 42 192, 52 184, 48 172 L 44 104 C 58 104, 74 112, 88 128 C 98 140, 112 132, 104 118 C 90 90, 70 50, 50 0 Z';
  const fingerHoch = los * 0.25;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <div style={{position: 'absolute', left: c[0] - tw / 2, top: c[1] - th / 2, width: tw, height: th, transform: `rotate(${n1(tRot)}deg)`,
        borderRadius: 30, background: '#0A0A0D', border: `10px solid ${ink}`, boxShadow: `0 26px 50px rgba(0,0,0,0.35), 0 0 ${120 * an}px rgba(158,194,255,${0.55 * an})`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 10, borderRadius: 18, overflow: 'hidden', opacity: 0.15 + 0.85 * an}}>{children}</div>
      </div>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${n1(handPt[0])} ${n1(handPt[1])}) rotate(${n1(ang + 90)}) scale(${1.6 + fingerHoch * 0.3})`}>
          <ellipse cx={0} cy={60} rx={70} ry={80} fill="#000" opacity={0.12 * (1 - los * 0.5)} transform={`translate(${12 + los * 30} ${14 + los * 30})`} />
          <Form d={HANDO} fill={fill} c={ink} f={f} lw={12} s={1.6} seed="ah" />
          <Ln d="M -40 92 Q -30 86 -22 94 M -14 96 Q -4 88 6 96 M 14 94 Q 24 86 32 92" c={ink} f={f} lw={6} s={1.6} seed="ak" o={0.45} />
        </g>
        <path d={arm.fill} fill={fill} />
        <Ln d={arm.l} c={ink} f={f} lw={12} seed="al" />
        <Ln d={arm.r} c={ink} f={f} lw={12} seed="ar" />
        <path d={aer.fill} fill={aermel} />
        <Ln d={aer.l} c={ink} f={f} lw={12} seed="el" />
        <Ln d={aer.r} c={ink} f={f} lw={12} seed="er" />
        <Ln d={manschette} c={ink} f={f} lw={12} seed="ec" />
      </svg>
    </div>
  );
};

// =====================================================================================================
// Kinderhände am Tisch von oben (Draufsicht): rechte Hand mit Löffel klopft, linke liegt flach. klopf 0..1 = Löffelhöhe.
// Anker (x, y) = Mitte zwischen den Händen; Unterarme laufen nach unten aus dem Bild.
// =====================================================================================================
export const KinderHaendeLoeffel: React.FC<{x?: number; y?: number; s?: number; klopf?: number; ink?: string; haut?: string; f?: number; o?: number}> =
  ({x = 540, y = 1500, s = 1, klopf = 0, ink = TUSCHE, haut, f = 0, o = 1}) => {
    const fill = haut ?? autoHaut(ink);
    const hoch = clamp01(klopf);
    // Höhe in der Draufsicht = größer und Schatten weiter weg
    const sc = 1 + 0.22 * hoch;
    const FAUST = 'M -46 -20 C -50 -44, -40 -56, -30 -56 C -26 -66, -12 -66, -8 -58 C -4 -68, 10 -68, 14 -58 C 18 -66, 32 -66, 34 -56 C 46 -56, 52 -40, 46 -16 C 46 10, 40 30, 30 40 L -30 40 C -42 28, -46 6, -46 -20 Z';
    const FLACH = 'M -44 -20 C -46 -40, -40 -70, -30 -84 C -24 -92, -14 -88, -16 -78 L -10 -96 C -6 -106, 6 -104, 6 -94 L 10 -94 C 14 -104, 26 -102, 26 -90 L 30 -80 C 36 -90, 48 -84, 44 -72 C 44 -40, 50 -10, 40 20 L 34 40 L -34 40 C -40 20, -44 0, -44 -20 Z';
    const arm = (cx: number) => limb([cx, 30], [cx, 200], [cx, 420], 74, 92, 0.03);
    const aL = arm(-170), aR = arm(150);
    return (
      <svg style={{position: 'absolute', left: x - 400 * s, top: y - 300 * s, overflow: 'visible', opacity: o}} width={800 * s} height={700 * s} viewBox="-400 -300 800 700">
        {/* linke Hand flach */}
        <path d={aL.fill} fill={fill} /><Ln d={aL.l} c={ink} f={f} s={s} seed="kl1" /><Ln d={aL.r} c={ink} f={f} s={s} seed="kl2" />
        <g transform="translate(-170 0)"><Form d={FLACH} fill={fill} c={ink} f={f} s={s} lw={10} seed="kfl" /></g>
        {/* rechte Hand mit Löffel, hebt sich */}
        <ellipse cx={150 + 40 * hoch} cy={-60 + 40 * hoch} rx={60} ry={90} fill="#000" opacity={0.14 - 0.06 * hoch} />
        <path d={aR.fill} fill={fill} /><Ln d={aR.l} c={ink} f={f} s={s} seed="kr1" /><Ln d={aR.r} c={ink} f={f} s={s} seed="kr2" />
        <g transform={`translate(150 0) scale(${n1(sc)})`}>
          <g transform="rotate(-12)">
            <Form d="M -8 -40 L -6 -150 C -40 -160, -40 -230, 0 -232 C 40 -230, 40 -160, 6 -150 L 8 -40 Z" fill="#C9CDD3" c={ink} f={f} s={s} lw={9} seed="lf" />
          </g>
          <Form d={FAUST} fill={fill} c={ink} f={f} s={s} lw={10} seed="kfa" />
        </g>
      </svg>
    );
  };
