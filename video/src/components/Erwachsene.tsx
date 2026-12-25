import React from 'react';
import {Ink} from './Zeichner';
import {LEITER_MASS} from './StartWelt';

// Erwachsener Figurenstil für CI 2.0 "Tusche auf Papier" (video/ci/CI.md), Zeichner, 19.12.2026.
// Etwa 7 Kopflängen, editoriale Tuschelinie (Ink, perfect-freehand: Druck in der Mitte, spitze Enden),
// Papierfüllung, Grau nur als flache Zweitfläche (Haar, Hose, Möbel), Tusche als Spot-Schwarz (Chefsessel, Schuhe),
// Rot nur am "du" (Pullover, Ärmel). Kein Wackeln (CI: gestrichen), Leben kommt aus Atmen, Blinzeln, Gesten.
// Alle Figuren: (x, y) = Ankerpunkt im Bild, s = Maßstab, f = Frame (30 fps) für Atem, Blinzeln und Loops.

export const ERW = {papier: '#F3EEE4', tusche: '#1B1916', grau: '#8E877C', rot: '#C8372D'};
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
const rotP = ([x, y]: Pt, d: number, [cx, cy]: Pt = [0, 0]): Pt => {
  const r = (d * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};
const smooth = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };

// Gestenkurve: ausholen (bis -7 %), schnell hin, überschwingen (etwa +9 %), nachschwingen, ruhig stehen.
export const geste = (t: number) => {
  const u = clamp01(t);
  if (u < 0.2) return -0.035 * (1 - Math.cos((Math.PI * u) / 0.2));
  const v = (u - 0.2) / 0.8, a = 7, b = 9;
  return 1 - 1.07 * Math.exp(-a * v) * (Math.cos(b * v) + (a / b) * Math.sin(b * v));
};

// Blinzeln: 0 offen, 1 zu. Alle ~3,4 s, je Figur versetzt, 5 Frames lang.
const blinzeln = (f: number, versatz: number) => {
  const k = (f + versatz) % 102;
  return k < 5 ? Math.sin((Math.PI * k) / 5) : 0;
};
const atem = (f: number, periode = 3.8, versatz = 0) => Math.sin(((f / 30 + versatz) * 2 * Math.PI) / periode);

// Pfade aus M und C: umdrehen und zu einer Fläche schließen
const rev = (d: string) => {
  const nums = d.replace(/[MC]/g, ' ').trim().split(/[\s,]+/).map(Number);
  const pts: Pt[] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
  const out = [`M ${P(pts[pts.length - 1])}`];
  for (let i = pts.length - 1; i >= 3; i -= 3) out.push(`C ${P(pts[i - 1])} ${P(pts[i - 2])} ${P(pts[i - 3])}`);
  return out.join(' ');
};
const zu = (...ds: string[]) => ds.map((d, i) => (i === 0 ? d : d.replace(/^\s*M/, 'L'))).join(' ') + ' Z';
const ellD = (cx: number, cy: number, rx: number, ry = rx) =>
  `M ${n1(cx - rx)} ${n1(cy)} A ${n1(rx)} ${n1(ry)} 0 1 0 ${n1(cx + rx)} ${n1(cy)} A ${n1(rx)} ${n1(ry)} 0 1 0 ${n1(cx - rx)} ${n1(cy)} Z`;

// Strich und Fläche
// Linienhierarchie: Umrisse (w ab 6) werden auf 7 bis 9 px angehoben, Innenlinien (3 bis 4 px) bleiben fein
const S: React.FC<{d: string; w?: number; c?: string; k: string}> = ({d, w = 7, c = TU, k}) => <Ink d={d} size={w >= 5.9 ? w * 1.22 : w} color={c} seed={k} />;
// Tusche-Schraffur nur in Schattenzonen: parallele Striche (2 bis 3 px, Abstand 10 bis 14 px), auf die Fläche d beschnitten.
// box = [x0, y0, x1, y1] der Zone. Einzelne Striche enden früher, damit es nach Hand aussieht.
export const Schraffur: React.FC<{d: string; box: [number, number, number, number]; winkel?: number; abstand?: number; w?: number; k: string; c?: string}> =
  ({d, box, winkel = 52, abstand = 12, w = 2.5, k, c: farbe = TU}) => {
    const id = 'sch' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
    const [x0, y0, x1, y1] = box;
    const c: Pt = [(x0 + x1) / 2, (y0 + y1) / 2];
    const R = Math.hypot(x1 - x0, y1 - y0) / 2 + 4;
    const a = (winkel * Math.PI) / 180;
    const u: Pt = [Math.cos(a), Math.sin(a)], p = perp(u);
    const teile: string[] = [];
    let i = 0;
    for (let t = -R; t <= R; t += abstand, i++) {
      const r1 = ((i * 37) % 11) / 11, r2 = ((i * 53) % 13) / 13;
      const A = add(add(c, mul(p, t)), mul(u, -R * (1 - 0.25 * r1)));
      const B = add(add(c, mul(p, t + abstand * 0.15)), mul(u, R * (1 - 0.3 * r2)));
      teile.push(`M ${P(A)} L ${P(B)}`);
    }
    return (
      <g>
        <defs><clipPath id={id}><path d={d} /></clipPath></defs>
        <g clipPath={`url(#${id})`}><S d={teile.join(' ')} w={w} c={farbe} k={k} /></g>
      </g>
    );
  };
const Fl: React.FC<{d: string; c?: string}> = ({d, c = PAP}) => <path d={d} fill={c} />;

// Zwei-Gelenk-IK (Ellbogen, Knie, Daumengelenk). seite wählt die Beugerichtung.
const ik = (a: Pt, ziel: Pt, l1: number, l2: number, seite: number): [Pt, Pt] => {
  let d = sub(ziel, a);
  let dist = len(d);
  const maxd = (l1 + l2) * 0.995;
  if (dist > maxd) { ziel = add(a, mul(nrm(d), maxd)); d = sub(ziel, a); dist = maxd; }
  dist = Math.max(dist, Math.abs(l1 - l2) + 1);
  const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const u = nrm(d);
  return [add(add(a, mul(u, x)), mul(perp(u), h * seite)), ziel];
};

// IK mit Polpunkt: das Gelenk beugt sich immer zur Seite des Pols (stetig, kein Umklappen)
const ikPol = (a: Pt, ziel: Pt, l1: number, l2: number, pol: Pt): [Pt, Pt] => {
  let d = sub(ziel, a);
  let dist = len(d);
  const maxd = (l1 + l2) * 0.995;
  if (dist > maxd) { ziel = add(a, mul(nrm(d), maxd)); d = sub(ziel, a); dist = maxd; }
  dist = Math.max(dist, Math.abs(l1 - l2) + 1);
  const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const u = nrm(d);
  const pr = sub(pol, a);
  const dot = pr[0] * u[0] + pr[1] * u[1];
  const q = nrm(sub(pr, mul(u, dot)));
  return [add(add(a, mul(u, x)), mul(q, h)), ziel];
};

// Glied als Schlauch von a nach b mit runden Enden. bauch wölbt die Seiten (Stoff).
const seg = (a: Pt, b: Pt, wa: number, wb: number, bauch = 0) => {
  const u = nrm(sub(b, a)), p = perp(u), m = mixP(a, b, 0.5), wm = (wa + wb) / 2;
  const side = (k: number) => {
    const A = add(a, mul(p, (k * wa) / 2)), B = add(b, mul(p, (k * wb) / 2)), M = add(m, mul(p, k * (wm / 2 + bauch)));
    const c = sub(mul(M, 2), mul(add(A, B), 0.5));
    return {A, B, d: `M ${P(A)} Q ${P(c)} ${P(B)}`, c};
  };
  const L = side(1), R = side(-1);
  const kappeB = `M ${P(L.B)} A ${n1(wb / 2)} ${n1(wb / 2)} 0 0 0 ${P(R.B)}`;
  const fill = `M ${P(L.A)} Q ${P(L.c)} ${P(L.B)} A ${n1(wb / 2)} ${n1(wb / 2)} 0 0 0 ${P(R.B)} Q ${P(R.c)} ${P(R.A)} A ${n1(wa / 2)} ${n1(wa / 2)} 0 0 0 ${P(L.A)} Z`;
  return {L: L.d, R: R.d, kappeB, fill, u, p};
};
// Querlinie über ein Glied an Stelle t (Bündchen, Ärmelsaum)
const quer = (a: Pt, b: Pt, t: number, w: number, bogen = 4) => {
  const u = nrm(sub(b, a)), p = perp(u), m = mixP(a, b, t);
  const A = add(m, mul(p, w / 2)), B = add(m, mul(p, -w / 2)), c = add(m, mul(u, bogen));
  return `M ${P(A)} Q ${P(c)} ${P(B)}`;
};

// Arm aus Oberarm und Unterarm. Reihenfolge: Oberarm, Ellbogenkappe, Unterarm deckt die Innenseite.
const Arm: React.FC<{s: Pt; e: Pt; h: Pt; w: [number, number, number]; fill?: string; fillU?: string; k: string; lw?: number; bauch?: number}> =
  ({s, e, h, w, fill = PAP, fillU, k, lw = 6.5, bauch = 3}) => {
    const o = seg(s, e, w[0], w[1], bauch), u = seg(e, h, w[1] * 0.94, w[2], bauch * 0.6);
    return (
      <g>
        <Fl d={o.fill} c={fill} />
        <S d={o.L} w={lw} k={k + 'o1'} /><S d={o.R} w={lw} k={k + 'o2'} /><S d={o.kappeB} w={lw} k={k + 'o3'} />
        <Fl d={u.fill} c={fillU ?? fill} />
        <S d={u.L} w={lw} k={k + 'u1'} /><S d={u.R} w={lw} k={k + 'u2'} />
      </g>
    );
  };

// Faust von der Handrückenseite, hält einen Stiel senkrecht (lokal: Stiel entlang y, Unterarm kommt von links unten).
const FAUST = {
  umriss: 'M -38 6 C -34 -12 -18 -24 0 -26 C 16 -27 28 -20 32 -8 C 37 6 34 20 25 28 C 16 35 2 36 -12 32 C -24 28 -34 20 -38 10',
  daumen: 'M -20 -22 C -10 -36 8 -40 22 -32 C 26 -29 26 -24 22 -21',
  nagel: 'M 10 -37 C 17 -37 22 -32 21 -27',
  knoechel: 'M -6 -20 C 6 -14 12 -4 12 8 C 12 18 9 26 4 31',
  finger: 'M 24 -8 C 28 -5 30 -1 30 3 M 22 9 C 26 12 27 15 26 19 M 15 24 C 18 27 18 29 17 31',
};
const Faust: React.FC<{at: Pt; rot: number; s?: number; spiegel?: boolean; k: string}> = ({at, rot, s = 1, spiegel, k}) => (
  <g transform={`translate(${P(at)}) rotate(${n1(rot)}) scale(${spiegel ? -s : s} ${s})`}>
    <Fl d={FAUST.umriss + ' Z'} />
    <S d={FAUST.umriss} w={6.5 / s} k={k + 'f1'} />
    <Fl d={FAUST.daumen + ' C 10 -18 -6 -16 -20 -22 Z'} />
    <S d={FAUST.daumen} w={5 / s} k={k + 'f2'} />
    <S d={FAUST.nagel} w={3 / s} k={k + 'f3'} />
    <S d={FAUST.knoechel} w={3.5 / s} k={k + 'f4'} />
    <S d={FAUST.finger} w={3.5 / s} k={k + 'f5'} />
  </g>
);

// =====================================================================================================
// PROFILKÖPFE (Blick nach rechts). Ursprung = Kopfmitte. Kopf etwa 135 hoch.
// =====================================================================================================
export type Mimik = 'ruhig' | 'bestimmt' | 'gelangweilt' | 'erwartend' | 'ertappt' | 'selbstgefaellig';
type Brauen = {b: string; lid: number};
const PROFIL_BRAUE: Record<Mimik, Brauen> = {
  ruhig: {b: 'M 22 -27 C 28 -30 36 -30 43 -27', lid: 0.15},
  bestimmt: {b: 'M 21 -30 C 28 -31 36 -28 43 -23', lid: 0.3},
  gelangweilt: {b: 'M 22 -26 C 28 -28 36 -28 43 -26', lid: 0.55},
  erwartend: {b: 'M 21 -33 C 28 -38 36 -37 43 -31', lid: 0.35},
  ertappt: {b: 'M 21 -35 C 28 -40 36 -39 43 -34', lid: 0},
  selbstgefaellig: {b: 'M 21 -31 C 28 -35 36 -34 43 -29', lid: 0.45},
};
const mundEcke = (m: Mimik) => (m === 'bestimmt' ? 3 : m === 'ertappt' ? 1 : m === 'gelangweilt' ? 2.5 : m === 'selbstgefaellig' ? -4 : 0);

const profilGesicht = (typ: 'mutter' | 'vater', kiefer: number) => {
  const j = kiefer * 7;
  if (typ === 'mutter') {
    return `M 20 -54 C 33 -48 42 -36 44 -22 C 45 -16 44 -12 45 -8 C 50 0 56 10 59 16 C 60 20 56 23 50 22 `
      + `C 50 26 53 28 52 31 C 50 33 48 34 47 ${n1(35 + j * 0.4)} C 50 ${n1(37 + j)} 51 ${n1(40 + j)} 48 ${n1(42 + j)} `
      + `C 45 ${n1(44 + j)} 45 ${n1(46 + j)} 46 ${n1(50 + j)} C 47 ${n1(56 + j)} 42 ${n1(62 + j)} 32 ${n1(63 + j * 0.8)} C 24 ${n1(64 + j * 0.5)} 18 62 12 60`;
  }
  return `M 16 -60 C 34 -52 44 -38 45 -24 C 47 -17 45 -12 46 -8 C 52 2 62 12 63 19 C 63 24 57 26 51 25 `
    + `M 47 ${n1(36 + j * 0.5)} C 50 ${n1(39 + j)} 49 ${n1(42 + j)} 46 ${n1(45 + j)} C 46 ${n1(52 + j)} 44 ${n1(60 + j)} 34 ${n1(64 + j)} `
    + `C 28 ${n1(66 + j)} 24 68 20 72 M 34 ${n1(64 + j)} C 30 ${n1(72 + j)} 24 76 16 78`;
};

const ProfilKopf: React.FC<{typ: 'mutter' | 'vater'; mimik: Mimik; blink: number; kiefer?: number; k: string}> = ({typ, mimik, blink, kiefer = 0, k}) => {
  const br = PROFIL_BRAUE[mimik];
  const lid = Math.max(br.lid, blink);
  const ecke = mundEcke(mimik);
  const ay = -10; // Augenhöhe
  const oberlid = `M 27 ${n1(ay - 4 + lid * 4)} C 31 ${n1(ay - 8 + lid * 7)} 37 ${n1(ay - 7 + lid * 6)} 41 ${n1(ay - 3 + lid * 2)}`;
  const unterlid = `M 31 ${n1(ay + 3)} C 34 ${n1(ay + 4)} 38 ${n1(ay + 3)} 40 ${n1(ay + 1)}`;
  const face = profilGesicht(typ, kiefer);
  const mundY = typ === 'mutter' ? 35 + kiefer * 3 : 35 + kiefer * 3;
  const mund = `M ${typ === 'mutter' ? 47 : 47} ${n1(mundY)} C 44 ${n1(mundY + ecke * 0.3)} 41 ${n1(mundY + ecke * 0.7)} 38 ${n1(mundY + ecke)}`;
  const offen = kiefer > 0.15 ? <Fl d={`M 47 ${n1(mundY - 1)} C 42 ${n1(mundY + 1)} 42 ${n1(mundY + kiefer * 6)} 48 ${n1(mundY + kiefer * 7)} Z`} c={TU} /> : null;
  if (typ === 'mutter') {
    const HAAR = 'M 20 -54 C 22 -72 4 -82 -20 -80 C -48 -78 -66 -58 -68 -30 C -69 -6 -60 12 -48 24 C -42 30 -34 32 -26 30 C -18 14 -14 -2 -10 -18 C -6 -34 6 -48 20 -54 Z';
    return (
      <g>
        <Fl d={ellD(-4, -2, 58, 64)} />
        <Fl d={face + ' L 0 60 L -4 -60 Z'} />
        <Fl d={HAAR} c={GR} />
        <Fl d={ellD(-70, -36, 21)} c={GR} />
        <S d="M -62 -54 C -84 -58 -94 -34 -82 -20 C -72 -10 -54 -16 -52 -30" w={5.5} k={k + 'dutt'} />
        <S d="M -70 -46 C -80 -42 -80 -30 -72 -28 C -66 -27 -62 -32 -64 -38" w={3} k={k + 'dutt2'} />
        <S d="M 20 -54 C 22 -72 4 -82 -20 -80 C -42 -78 -58 -66 -64 -50 M -82 -22 C -76 -2 -62 14 -48 24 C -42 30 -34 32 -26 30" w={6} k={k + 'haar'} />
        <S d="M 20 -54 C 6 -48 -6 -34 -10 -18 C -14 -2 -18 14 -26 30" w={4} k={k + 'haar2'} />
        <S d="M 14 -64 C -6 -70 -30 -66 -50 -50 M 6 -52 C -12 -54 -30 -48 -46 -34 M -6 -36 C -20 -36 -34 -30 -42 -18" w={2.8} k={k + 'str'} />
        <Fl d="M -6 -16 C -18 -20 -24 -4 -18 8 C -14 14 -8 12 -6 8 Z" />
        <S d="M -6 -16 C -18 -20 -24 -4 -18 8 C -14 14 -8 12 -6 8 M -10 -8 C -14 -6 -14 0 -12 2" w={3.6} k={k + 'ohr'} />
        <S d={ellD(-15, 16, 3.5)} w={2.6} k={k + 'ring'} />
        <S d={face} w={6.5} k={k + 'prof'} />
        {offen}
        <S d={mund} w={3.4} k={k + 'mund'} />
        <S d={oberlid} w={3.8} k={k + 'ol'} />
        {lid < 0.85 && <circle cx={37} cy={ay + lid * 3} r={2.6} fill={TU} />}
        {lid < 0.85 && <S d={unterlid} w={2.4} k={k + 'ul'} />}
        <S d={br.b} w={4.2} k={k + 'br'} />
        <S d="M 42 6 C 39 14 40 22 44 30 M 23 -8 L 19 -6 M 23 -4 L 20 -1" w={2.4} k={k + 'falte'} />
      </g>
    );
  }
  // Vater: Halbglatze, Haarkranz grau, Schnurrbart, Doppelkinn
  const KRANZ = 'M 2 -40 C -18 -48 -48 -42 -60 -18 C -66 2 -58 22 -42 34 C -36 26 -30 14 -26 0 C -22 -14 -12 -30 2 -40 Z';
  return (
    <g>
      <Fl d={ellD(-6, -4, 58, 66)} />
      <Fl d={face.split(' M ')[0] + ' L 20 72 L 0 70 L -4 -66 Z'} />
      <Fl d={KRANZ} c={GR} />
      <S d="M 16 -60 C 0 -72 -36 -74 -56 -50 C -64 -40 -66 -28 -64 -16" w={6.5} k={k + 'schaedel'} />
      <S d="M -64 -16 C -64 6 -54 24 -40 34" w={5} k={k + 'kranz'} />
      <S d="M 2 -40 C -12 -30 -22 -14 -26 0 C -30 14 -36 26 -42 34" w={3.6} k={k + 'kranz2'} />
      <S d="M -14 -38 C -28 -38 -44 -30 -52 -18 M -20 -26 C -32 -24 -42 -16 -48 -4" w={2.6} k={k + 'str'} />
      <Fl d="M -4 -14 C -20 -20 -28 -2 -20 12 C -16 18 -8 16 -5 10 Z" />
      <S d="M -4 -14 C -20 -20 -28 -2 -20 12 C -16 18 -8 16 -5 10 M -9 -6 C -14 -4 -14 2 -12 6" w={3.8} k={k + 'ohr'} />
      <S d={face} w={6.5} k={k + 'prof'} />
      {offen}
      <Fl d="M 51 25 C 55 29 55 34 49 36 C 43 38 35 35 31 29 C 36 26 44 24 51 25 Z" c={GR} />
      <S d="M 51 25 C 55 29 55 34 49 36 C 43 38 35 35 31 29" w={4.5} k={k + 'bart'} />
      <S d={`M 46 ${n1(37 + kiefer * 3)} C 43 ${n1(38 + ecke * 0.4 + kiefer * 3)} 40 ${n1(38 + ecke * 0.8 + kiefer * 3)} 37 ${n1(38 + ecke + kiefer * 3)}`} w={3} k={k + 'mund'} />
      <S d={oberlid} w={4} k={k + 'ol'} />
      <S d={`M 26 ${n1(ay - 9 + lid * 3)} C 31 ${n1(ay - 12 + lid * 3)} 38 ${n1(ay - 11 + lid * 3)} 42 ${n1(ay - 7 + lid * 2)}`} w={2.4} k={k + 'deckel'} />
      {lid < 0.85 && <circle cx={37} cy={ay + lid * 3} r={2.6} fill={TU} />}
      {lid < 0.85 && <S d={unterlid} w={2.4} k={k + 'ul'} />}
      <S d={br.b} w={5.5} k={k + 'br'} />
      <S d="M 44 8 C 40 16 38 22 36 28 M 22 -6 L 17 -3 M 22 -1 L 18 2" w={2.4} k={k + 'falte'} />
    </g>
  );
};

// =====================================================================================================
// MUTTER AM HERD. Profil nach rechts, Strickjacke, rührt im Loop, andere Hand in der Hüfte.
//   Anker (x, y) = Fußpunkt (Boden). Höhe etwa 980 bei s = 1.
//   Topf: Löffel taucht bei MUTTER_TOPF.rand ein (lokal, vor dem Skalieren). topf = true zeichnet einen eigenen Probe-Topf.
// =====================================================================================================
export const MUTTER_TOPF = {mitte: [205, -640] as Pt, rand: -632, breite: 180};
export const MutterHerd: React.FC<{
  x: number; y: number; s?: number; f: number;
  /** 0 steht still, 1 normales Rühren */ ruehren?: number;
  /** 0..1 Mund bewegt sich (spricht) */ spricht?: number;
  mimik?: Mimik; /** Kopfneigung in Grad, + = Richtung Topf */ neig?: number; topf?: boolean; flip?: boolean; o?: number;
}> = ({x, y, s = 1, f, ruehren = 1, spricht = 0, mimik = 'ruhig', neig = 9, topf = false, flip, o = 1}) => {
  const t = f / 30;
  const phi = (t * 2 * Math.PI) / 1.5;
  const br = atem(f, 3.9, 0.4);
  const lean = 3 + Math.sin(phi + 0.6) * 0.7 * ruehren;
  const hip: Pt = [0, -450];
  const up = (p: Pt): Pt => add(rotP(p, lean, hip), [0, -br * 1.6]);
  const kiefer = spricht > 0 ? clamp01(spricht) * (0.5 + 0.5 * Math.sin(t * 17) * Math.sin(t * 7.3)) : 0;
  // Rührhand: Ellipse über dem Topf, Löffel kippt um einen Punkt im Topf
  const G: Pt = [196 + Math.cos(phi) * 30 * ruehren, -716 + Math.sin(phi) * 7 * ruehren];
  const pivot: Pt = [MUTTER_TOPF.mitte[0], MUTTER_TOPF.mitte[1] + 70];
  const dir = nrm(sub(pivot, G));
  const loeffelOben = sub(G, mul(dir, 78));
  const W: Pt = add(G, rotP([-36, 18], deg(dir) - 90));
  const S1 = up([6, -786]);
  const [E1] = ik(S1, W, 186, 168, 1);
  const S2 = up([-8, -790]);
  const H2: Pt = up([-44, -574]);
  const [E2] = ik(S2, H2, 186, 168, 1);
  const kopfMitte: Pt = [26, -905];
  const blink = blinzeln(f, 17);
  const BACK = 'M -22 -818 C -42 -806 -52 -778 -52 -738 C -52 -690 -44 -650 -46 -606 C -48 -560 -60 -500 -64 -430';
  const HEM = 'M -64 -430 C -30 -420 20 -420 56 -428';
  const FRONT = 'M 24 -812 C 34 -792 46 -770 56 -742 C 66 -714 60 -692 48 -682 C 56 -650 62 -604 60 -560 C 58 -512 56 -470 56 -428';
  const LEGB = 'M -62 -446 C -68 -400 -56 -330 -44 -280 C -38 -250 -46 -210 -42 -160 C -38 -110 -28 -70 -26 -38';
  const LEGF = 'M 52 -446 C 52 -380 46 -320 38 -278 C 34 -248 24 -190 20 -130 C 18 -90 16 -60 14 -38';
  const LEGH = 'M -24 -38 C -10 -34 2 -34 14 -38';
  const SCHUH = 'M -30 -28 C -36 -12 -32 0 -20 0 L 66 0 C 82 0 86 -12 76 -20 C 60 -30 36 -36 12 -36 C -2 -34 -18 -32 -30 -28';
  const bein = (dx: number, k: string) => (
    <g transform={`translate(${dx} 0)`}>
      <Fl d={zu(LEGB, LEGH, rev(LEGF))} c={GR} />
      <S d={LEGB} k={k + 'b'} /><S d={LEGF} k={k + 'f'} /><S d={LEGH} w={4} k={k + 'h'} />
      <S d="M 4 -420 C 4 -360 0 -300 -2 -262 M 26 -270 C 18 -262 10 -262 4 -267" w={3} k={k + 'kn'} />
      <Schraffur d="M -62 -446 C -68 -400 -56 -330 -44 -280 C -38 -250 -46 -210 -42 -160 C -38 -110 -28 -70 -26 -38 L -10 -38 C -14 -120 -20 -220 -24 -300 C -28 -360 -30 -410 -30 -446 Z" box={[-70, -450, -8, -36]} winkel={62} abstand={13} k={k + 'sch'} />
      <Fl d="M -21 -40 L -21 -26 L 13 -30 L 13 -40 Z" />
      <S d="M -21 -40 L -22 -27 M 13 -40 L 13 -32" w={4} k={k + 'kn2'} />
      <Fl d={SCHUH + ' Z'} />
      <S d={SCHUH} w={6} k={k + 's'} />
      <S d="M -26 -9 C 10 -8 50 -8 80 -9" w={3} k={k + 's2'} />
    </g>
  );
  return (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o}} width={1} height={1}>
      <g transform={`scale(${flip ? -s : s} ${s})`}>
        {topf && <ProbeHerd />}
        <g transform="rotate(-2.5 0 -450)">{bein(30, 'mbf')}</g>
        {/* hinterer Arm, Hand in der Hüfte (vom Körper verdeckt) */}
        <Arm s={S2} e={E2} h={H2} w={[44, 38, 32]} k="mah" />
        {bein(0, 'mbn')}
        <g transform={`translate(0 ${n1(-br * 1.6)}) rotate(${n1(lean)} ${P(hip)})`}>
          <Fl d={zu(BACK, HEM, rev(FRONT))} />
          {/* Hals */}
          <Fl d="M 2 -880 L 38 -846 L 32 -804 L -16 -812 Z" />
          <S d="M 36 -846 C 34 -832 32 -820 32 -806 M 2 -878 C -4 -858 -12 -838 -16 -816" w={5} k="mhals" />
          <S d={BACK} k="mback" /><S d={FRONT} k="mfront" /><S d={HEM} w={6} k="mhem" />
          <S d="M -62 -452 C -30 -444 20 -444 57 -452" w={3.5} k="mrib" />
          <S d={Array.from({length: 9}, (_, i) => { const xx = -52 + i * 13; return `M ${xx} -448 L ${xx} -426`; }).join(' ')} w={2.2} k="mribs" />
          {/* Schalkragen und Knopfleiste */}
          <S d="M -20 -818 C -6 -800 14 -796 32 -806 M -22 -800 C -4 -784 18 -782 38 -792" w={4} k="mkragen" />
          <S d="M 38 -792 C 46 -744 48 -704 46 -664 C 44 -604 48 -520 52 -454" w={3.6} k="mleiste" />
          {[-712, -652, -592, -532].map((yy, i) => <circle key={i} cx={47 + i * 0.6} cy={yy} r={3.4} fill={TU} />)}
          {/* Tasche und Falten */}
          <Fl d="M -14 -548 C 6 -550 24 -550 40 -546 L 40 -470 L -10 -470 Z" />
          <S d="M -14 -548 C 6 -550 24 -550 40 -546 M -14 -548 C -14 -520 -12 -494 -10 -470 M 40 -546 C 40 -520 40 -494 40 -472" w={3.6} k="mtasche" />
          <S d="M -14 -536 C 6 -538 24 -538 40 -534" w={2.4} k="mtasche2" />
          <S d="M -46 -640 C -38 -620 -38 -600 -44 -588 M 18 -660 C 10 -640 10 -620 16 -606" w={2.6} k="mfalte" />
          <Schraffur d="M -52 -738 C -52 -690 -44 -650 -46 -606 C -48 -560 -60 -500 -64 -452 L -40 -452 C -34 -520 -28 -600 -30 -660 C -32 -700 -38 -730 -52 -738 Z" box={[-66, -740, -28, -450]} winkel={60} k="msch1" />
          <Schraffur d="M -14 -812 L 34 -806 L 30 -790 C 16 -790 0 -796 -14 -812 Z" box={[-16, -814, 36, -786]} winkel={40} abstand={9} k="msch2" />
          <g transform={`translate(${P(kopfMitte)}) rotate(${n1(neig + Math.sin(phi) * 0.8 * ruehren)} 0 56)`}>
            <ProfilKopf typ="mutter" mimik={mimik} blink={blink} kiefer={kiefer} k="mk" />
          </g>
        </g>
        {/* Löffel (unterhalb des Topfrands abgeschnitten), dann Rührarm und Faust */}
        <clipPath id="mloeffel"><rect x={-2000} y={-3000} width={4000} height={3000 + MUTTER_TOPF.rand} /></clipPath>
        <g clipPath="url(#mloeffel)">
          {(() => { const sg = seg(loeffelOben, pivot, 13, 11, 0); return <><Fl d={sg.fill} /><S d={sg.L} w={4.5} k="ml1" /><S d={sg.R} w={4.5} k="ml2" /><S d={`M ${P(add(loeffelOben, mul(sg.p, 6.5)))} A 6.5 6.5 0 0 1 ${P(add(loeffelOben, mul(sg.p, -6.5)))}`} w={4.5} k="ml3" /></>; })()}
        </g>
        <Arm s={S1} e={E1} h={W} w={[50, 41, 32]} k="mav" bauch={4} />
        <S d={quer(E1, W, 0.84, 36)} w={3.5} k="mbund" />
        <S d={[0.88, 0.92, 0.96].map((tt) => { const a = mixP(E1, W, tt); const pp = perp(nrm(sub(W, E1))); return `M ${P(add(a, mul(pp, 15)))} L ${P(add(a, mul(pp, 11)))} M ${P(add(a, mul(pp, -15)))} L ${P(add(a, mul(pp, -11)))}`; }).join(' ')} w={2.2} k="mbund2" />
        <S d={quer(S1, E1, 0.06, 48, -6)} w={3} k="mnaht" />
        <Faust at={G} rot={deg(dir) - 90} k="mfaust" />
        {topf && <ProbeTopfVorne />}
      </g>
    </svg>
  );
};
// Probe-Herd nur für Teststandbilder (die echte Küche zeichnet SchonWelt)
const ProbeHerd: React.FC = () => {
  const {mitte: [cx, cy], breite: b} = MUTTER_TOPF;
  return (
    <g>
      <Fl d={`M 110 -560 L 420 -560 L 420 0 L 110 0 Z`} />
      <S d="M 104 -560 L 426 -560 M 110 -560 L 110 0 M 420 -560 L 420 0 M 130 -470 L 400 -470" w={6} k="ph1" />
      <Fl d={`M ${cx - b / 2} ${cy} L ${cx - b / 2 + 6} -564 L ${cx + b / 2 - 6} -564 L ${cx + b / 2} ${cy} Z`} c={GR} />
      <S d={`M ${cx - b / 2} ${cy} L ${cx - b / 2 + 6} -564 L ${cx + b / 2 - 6} -564 L ${cx + b / 2} ${cy}`} w={6} k="ph2" />
    </g>
  );
};
const ProbeTopfVorne: React.FC = () => {
  const {mitte: [cx, cy], breite: b} = MUTTER_TOPF;
  return <S d={`M ${cx - b / 2 - 4} ${cy} C ${cx - b / 2} ${cy + 12} ${cx + b / 2} ${cy + 12} ${cx + b / 2 + 4} ${cy}`} w={6} k="ptv" />;
};

// =====================================================================================================
// VATER AUF DEM SOFA. Profil nach rechts (Fernseher), zurückgelehnt, Füße gekreuzt auf dem Tisch,
// Fernbedienung auf dem Bauch. heben 0..1: hebt wortlos die leere Tasse über die Schulter nach hinten (Richtung Küche).
//   Anker (x, y) = Sitzfläche unter dem Gesäß. VATER_ANKER.fersen = Fersenpunkt auf der Tischplatte (lokal).
// =====================================================================================================
export const VATER_ANKER = {fersen: [452, -22] as Pt, sitz: [0, 0] as Pt, boden: 160};
export const VaterSofa: React.FC<{
  x: number; y: number; s?: number; f: number; heben?: number; mimik?: Mimik; moebel?: boolean; flip?: boolean; o?: number;
}> = ({x, y, s = 1, f, heben = 0, mimik, moebel = false, flip, o = 1}) => {
  const br = atem(f, 4.4, 1.1);
  const g = geste(heben);
  const sm = smooth(heben);
  const mim: Mimik = mimik ?? (heben > 0.15 ? 'erwartend' : 'gelangweilt');
  const SH: Pt = [-122, -318 - br * 2];
  const R0: Pt = [-10, -206], R1: Pt = [-392, -432];
  const bog = Math.sin(Math.PI * clamp01(g));
  const W: Pt = add(mixP(R0, R1, g), [-20 * bog, -80 * bog]);
  const [E] = ikPol(SH, W, 176, 162, [-340, -190]);
  const fa = deg(sub(W, E));
  // Tasse: Griffpunkt vor dem Handgelenk, Tasse bleibt fast senkrecht, schwingt mit Verzögerung nach
  const Gp: Pt = add(W, rotP([30, 0], fa));
  const lag = (g - sm) * 40;
  const tasseRot = -6 + lag - 14 * clamp01(g);
  // Tasse dreht sich mit, wenn der Unterarm nach links zeigt (wirkt wie eine Drehung um die Hochachse)
  const tasseSx = Math.max(-1, Math.min(1, Math.cos((fa * Math.PI) / 180) * 2.5));
  const randRy = 7 + 5 * clamp01(g);
  const bauch = br * 2.5;
  const BACK = 'M -132 -392 C -162 -370 -188 -330 -188 -290 C -188 -230 -160 -170 -120 -110 C -96 -72 -70 -40 -40 -14 C -30 -6 -14 0 4 0';
  const FRONT = `M -64 -382 C -60 -350 -62 -320 -56 -296 C -46 -266 -20 -240 ${n1(8 + bauch)} -214 C ${n1(40 + bauch)} -186 ${n1(62 + bauch)} -150 ${n1(64 + bauch)} -118 C ${n1(66 + bauch)} -96 58 -80 48 -68`;
  const HOSE_O = 'M 48 -68 C 64 -70 76 -74 92 -78 C 150 -92 200 -100 252 -102';
  const HOSE_U = 'M 4 0 C 80 0 160 -20 238 -44';
  const KNIE = 'M 252 -102 C 270 -98 276 -72 264 -52 C 258 -46 248 -44 238 -44';
  const SCHIEN_O = 'M 262 -98 C 330 -88 390 -78 440 -70';
  const SCHIEN_U = 'M 252 -46 C 320 -40 380 -36 432 -32';
  const SOCKE = 'M 440 -72 C 452 -86 468 -112 488 -138 C 496 -150 514 -150 520 -136 C 525 -120 514 -96 500 -76 C 486 -52 476 -32 462 -22 C 450 -16 436 -20 430 -32';
  const unterkoerper = (k: string) => (
    <g>
      <Fl d={zu(HOSE_O, KNIE, rev(HOSE_U), 'M 4 0 L -40 -14 L -96 -72 L 48 -68')} c={GR} />
      <Fl d={zu(SCHIEN_O, 'M 440 -70 L 432 -32', rev(SCHIEN_U), 'M 252 -46 L 262 -98')} c={GR} />
      <S d={HOSE_O} k={k + '1'} /><S d={HOSE_U} k={k + '2'} /><S d={KNIE} k={k + '3'} />
      <S d={SCHIEN_O} k={k + '4'} /><S d={SCHIEN_U} k={k + '5'} />
      <S d="M 418 -72 C 424 -58 424 -44 418 -32 M 404 -74 C 410 -58 410 -44 404 -33" w={3} k={k + '6'} />
      <S d="M 120 -70 C 150 -60 180 -56 210 -60 M 280 -88 C 300 -82 316 -80 330 -82" w={2.6} k={k + '7'} />
      <Fl d={SOCKE + ' Z'} />
      <S d={SOCKE} w={6.5} k={k + '8'} />
      <S d="M 466 -28 C 486 -60 504 -96 516 -128" w={2.4} k={k + '9'} />
    </g>
  );
  return (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o}} width={1} height={1}>
      <g transform={`scale(${flip ? -s : s} ${s})`}>
        {moebel && <ProbeSofa />}
        {/* hinteres Bein, gekreuzt: liegt unter dem vorderen */}
        <g transform="translate(26 -26) rotate(-3 252 -80)">{unterkoerper('vbh')}</g>
        {unterkoerper('vbv')}
        <S d={ellD(509, -136, 5.5, 7)} w={2.6} k="vloch" />
        {/* Oberkörper */}
        <Fl d={zu(BACK, 'M 4 0 L 48 -68', rev(FRONT))} />
        <S d={BACK} k="vback" /><S d={FRONT} k="vfront" />
        <S d="M -100 -78 C -50 -70 0 -66 48 -68 M -96 -92 C -50 -84 0 -80 46 -82" w={3.6} k="vsaum" />
        {/* Schatten: unter dem Bauch, am Rücken, unter der Brust */}
        <Schraffur d={`M -90 -72 C -40 -66 10 -66 48 -68 C ${n1(60 + bauch)} -84 ${n1(66 + bauch)} -104 ${n1(64 + bauch)} -120 C 30 -96 -20 -86 -90 -90 Z`} box={[-100, -130, 80, -60]} winkel={60} k="vsch1" />
        <Schraffur d="M -186 -300 C -186 -230 -160 -170 -120 -110 C -100 -80 -80 -60 -60 -40 C -100 -90 -140 -170 -150 -240 C -156 -280 -160 -320 -170 -350 Z" box={[-190, -360, -50, -30]} winkel={64} k="vsch2" />
        <Schraffur d={`M -58 -300 C -46 -268 -20 -242 ${n1(8 + bauch)} -214 C -20 -226 -40 -240 -52 -256 Z`} box={[-60, -305, 20, -205]} winkel={58} abstand={10} k="vsch3" />
        {/* Zugfalten über dem Bauch */}
        <S d={`M -30 -232 C -10 -216 ${n1(10 + bauch)} -196 ${n1(26 + bauch)} -176 M -50 -190 C -26 -176 ${n1(-4 + bauch)} -160 ${n1(14 + bauch)} -140 M -70 -140 C -48 -130 -28 -120 -12 -108`} w={3} k="vfalte" />
        <S d="M -140 -240 C -120 -220 -110 -200 -104 -180" w={3} k="vfalte2" />
        {/* Hals und Kopf */}
        <Fl d="M -140 -400 L -62 -392 L -64 -350 L -146 -366 Z" />
        <S d="M -66 -392 C -64 -376 -62 -362 -58 -350" w={5.5} k="vhals" />
        {/* Polokragen mit Knopfleiste */}
        <Fl d="M -136 -372 C -112 -356 -84 -352 -58 -364 L -50 -340 C -70 -326 -92 -324 -104 -330 Z" />
        <S d="M -136 -372 C -112 -356 -84 -352 -58 -364 L -50 -340 C -70 -326 -92 -324 -104 -330 C -116 -340 -126 -354 -136 -372" w={4} k="vkragen" />
        <S d="M -78 -332 C -72 -310 -66 -292 -60 -276 M -66 -334 C -60 -312 -54 -296 -48 -282" w={3} k="vleiste" />
        <circle cx={-66} cy={-312} r={3.6} fill={TU} /><circle cx={-58} cy={-290} r={3.6} fill={TU} />
        <Schraffur d="M -138 -398 L -62 -390 L -60 -364 C -84 -352 -112 -356 -136 -372 Z" box={[-140, -400, -58, -350]} winkel={40} abstand={10} k="vsch4" />
        <g transform={`translate(-94 ${n1(-452 - br * 1.2)}) rotate(${n1(-4 + sm * 2)} 0 60) scale(1.12)`}>
          <ProfilKopf typ="vater" mimik={mim} blink={blinzeln(f, 53)} k="vk" />
        </g>
        {/* Fernbedienung und hintere Hand auf dem Bauch */}
        <g transform={`translate(${n1(52 + bauch)} -132) rotate(-58)`}>
          <Fl d="M -40 -12 L 40 -12 C 46 -12 46 12 40 12 L -40 12 C -46 12 -46 -12 -40 -12 Z" c={TU} />
          <circle cx={28} cy={0} r={4} fill={PAP} />
        </g>
        <g transform={`translate(${n1(36 + bauch)} -140) rotate(-50)`}>
          <Fl d="M -36 -6 C -26 -24 0 -26 14 -20 C 26 -16 30 -4 22 6 C 10 14 -20 14 -36 6 Z" />
          <S d="M -36 -6 C -26 -24 0 -26 14 -20 C 26 -16 30 -4 22 6 C 10 14 -20 14 -36 6 M 4 -20 C 8 -12 8 -4 4 8 M 14 -18 C 18 -10 18 -2 14 8" w={4.5} k="vhand2" />
        </g>
        {/* vorderer Arm mit Tasse */}
        <Arm s={SH} e={E} h={W} w={[56, 44, 34]} k="vav" bauch={2} />
        {(() => { const ae = seg(SH, mixP(SH, E, 0.5), 66, 60, 3); return <><Fl d={ae.fill} /><S d={ae.L} w={6.5} k="varm1" /><S d={ae.R} w={6.5} k="varm2" /><S d={ae.kappeB} w={5} k="varm3" /></>; })()}
        <g transform={`translate(${P(Gp)}) rotate(${n1(tasseRot)}) scale(${n1(tasseSx)} 1)`}>
          <Fl d="M 16 -36 L 78 -36 C 78 0 76 24 66 32 L 28 32 C 18 24 16 0 16 -36 Z" />
          <S d="M 16 -36 C 16 0 18 24 28 32 L 66 32 C 76 24 78 0 78 -36" w={6} k="vt1" />
          <Fl d={ellD(47, -36, 31, randRy)} />
          <Schraffur d={ellD(47, -36, 28, randRy - 2)} box={[18, -50, 76, -24]} winkel={70} abstand={7} w={1.8} k="vtsch" />
          <S d={ellD(47, -36, 31, randRy)} w={4.5} k="vt2" />
          <S d="M 16 -22 C -6 -24 -8 12 18 10" w={6} k="vt3" />
        </g>
        <Faust at={Gp} rot={fa - 20} s={0.95} k="vfaust" />
      </g>
    </svg>
  );
};
const ProbeSofa: React.FC = () => (
  <g>
    {/* Rückenkissen */}
    <Fl d="M -262 10 C -276 -110 -268 -250 -232 -356 C -220 -392 -176 -398 -160 -372 C -150 -356 -152 -330 -160 -300 C -176 -200 -170 -100 -150 10 Z" c={GR} />
    <S d="M -262 10 C -276 -110 -268 -250 -232 -356 C -220 -392 -176 -398 -160 -372 C -150 -356 -152 -330 -160 -300" w={6.5} k="ps1" />
    <S d="M -236 -330 C -226 -340 -214 -344 -200 -342 M -252 -150 C -240 -130 -236 -110 -240 -90" w={3} k="ps1b" />
    {/* Sitzkissen mit gewölbter Vorderkante */}
    <Fl d="M -290 0 C -290 -14 -280 -20 -262 -20 L 176 -20 C 200 -20 212 -8 212 10 C 212 40 206 60 186 64 L -270 64 C -286 60 -292 40 -290 0 Z" />
    <S d="M -262 -20 L 176 -20 C 200 -20 212 -8 212 10 C 212 40 206 60 186 64 L -270 64" w={6.5} k="ps2" />
    <S d="M -40 -18 C -36 10 -36 40 -40 62 M -270 52 C -60 58 100 58 196 50" w={3} k="ps2b" />
    <Schraffur d="M -280 40 C -60 50 100 50 206 40 C 204 56 196 64 186 64 L -270 64 C -280 60 -284 52 -280 40 Z" box={[-290, 36, 212, 66]} winkel={70} abstand={11} k="ps2c" />
    {/* Sockel */}
    <Fl d="M -280 64 L 196 64 L 190 150 L -274 150 Z" c={GR} />
    <S d="M -280 64 L -274 150 L 190 150 L 196 64" w={6.5} k="ps3" />
    {/* Couchtisch */}
    <Fl d="M 352 -24 L 690 -24 L 690 -2 L 352 -2 Z" />
    <S d="M 346 -24 L 696 -24 M 352 -2 L 690 -2 M 376 -2 L 380 160 M 666 -2 L 662 160" w={6.5} k="ps4" />
    <Schraffur d="M 354 -10 L 688 -10 L 688 -2 L 354 -2 Z" box={[352, -12, 690, 0]} winkel={70} abstand={11} k="ps5" />
  </g>
);

// =====================================================================================================
// CHEF IM BÜROSTUHL. Von vorn, Hände hinter dem Kopf (linker Ellbogen tiefer), Bein überschlagen. Schwarzer Ledersessel.
//   Anker (x, y) = Boden unter der Sesselmitte. wipp: Wippen (-1..1), ohne Angabe leiser Loop. neig: Kopfneigung.
// =====================================================================================================
export const ChefStuhl: React.FC<{x: number; y: number; s?: number; f: number; wipp?: number; mimik?: Mimik; spricht?: number; neig?: number; o?: number}> =
  ({x, y, s = 1, f, wipp, mimik = 'selbstgefaellig', spricht = 0, neig = -6, o = 1}) => {
    const t = f / 30;
    const w = wipp ?? Math.sin((t * 2 * Math.PI) / 2.6) * 0.8;
    const br = atem(f, 4, 0.2);
    const blink = blinzeln(f, 71);
    const mitte: Pt = [0, -420];
    const kiefer = spricht > 0 ? clamp01(spricht) * (0.5 + 0.5 * Math.sin(t * 16) * Math.sin(t * 6.1)) : 0;
    const lid = Math.max(mimik === 'ertappt' ? 0 : 0.3, blink);
    // Auge mit schwerem Oberlid, Lidfalte und Tränensack
    const auge = (cx: number, k: string) => {
      const oy = -906 + lid * 6;
      return (
        <g>
          {lid < 0.9 && <circle cx={cx + 1} cy={-903} r={3.6} fill={TU} />}
          <Fl d={`M ${cx - 13} -914 L ${cx + 13} -914 L ${cx + 13} ${n1(oy)} C ${cx + 6} ${n1(oy - 3)} ${cx - 6} ${n1(oy - 3)} ${cx - 13} ${n1(oy)} Z`} />
          <S d={`M ${cx - 13} ${n1(oy + 1)} C ${cx - 6} ${n1(oy - 3)} ${cx + 6} ${n1(oy - 3)} ${cx + 13} ${n1(oy + 1)}`} w={3.8} k={k + 'o'} />
          <S d={`M ${cx - 11} -915 C ${cx - 4} -919 ${cx + 5} -919 ${cx + 11} -914`} w={2} k={k + 'f'} />
          <S d={`M ${cx - 11} -900 C ${cx - 4} -896 ${cx + 4} -896 ${cx + 12} -901`} w={1.8} k={k + 'u'} />
        </g>
      );
    };
    const armSeite = (sx: number) => {
      const sh: Pt = [sx * 112, -766 - br * 2];
      const el: Pt = sx < 0 ? [-190, -906 - br * 3] : [214, -996 - br * 3];
      const hd: Pt = [sx * 46, -950];
      return {sh, el, hd};
    };
    const L = armSeite(-1), R = armSeite(1);
    const unterarm = (a: {el: Pt; hd: Pt}, k: string) => {
      const sg = seg(a.el, a.hd, 50, 42, 2);
      return <g><Fl d={sg.fill} /><S d={sg.L} w={6} k={k + '1'} /><S d={sg.R} w={6} k={k + '2'} />
        <S d={quer(a.el, a.hd, 0.42, 46, 3)} w={2.4} k={k + '3'} /></g>;
    };
    const oberarm = (a: {sh: Pt; el: Pt}, k: string) => {
      const sg = seg(a.sh, a.el, 76, 58, 4);
      const wulst = seg(mixP(a.sh, a.el, 0.84), mixP(a.sh, a.el, 1.06), 68, 64, 2);
      const u = nrm(sub(a.el, a.sh)), p = perp(u);
      const fz = (tt: number, o1: number, o2: number) => { const m = mixP(a.sh, a.el, tt); return `M ${P(add(m, mul(p, o1)))} C ${P(add(add(m, mul(u, 10)), mul(p, (o1 + o2) / 2)))} ${P(add(add(m, mul(u, 18)), mul(p, o2)))} ${P(add(add(m, mul(u, 24)), mul(p, o2 - 4)))}`; };
      return <g><Fl d={sg.fill} /><S d={sg.L} w={6.5} k={k + '1'} /><S d={sg.R} w={6.5} k={k + '2'} />
        <S d={`${fz(0.3, 30, 10)} ${fz(0.52, -28, -8)} ${fz(0.66, 26, 6)}`} w={2.6} k={k + '3'} />
        <Schraffur d={`M ${P(add(a.sh, mul(p, -12)))} L ${P(add(a.el, mul(p, -10)))} L ${P(add(a.el, mul(p, -28)))} L ${P(add(a.sh, mul(p, -37)))} Z`}
          box={[Math.min(a.sh[0], a.el[0]) - 50, Math.min(a.sh[1], a.el[1]) - 50, Math.max(a.sh[0], a.el[0]) + 50, Math.max(a.sh[1], a.el[1]) + 50]} winkel={40} abstand={11} k={k + 's'} />
        <Fl d={wulst.fill} /><S d={wulst.L} w={5} k={k + '4'} /><S d={wulst.R} w={5} k={k + '5'} /><S d={wulst.kappeB} w={5} k={k + '6'} />
        <S d={quer(mixP(a.sh, a.el, 0.84), mixP(a.sh, a.el, 1.06), 0.5, 60, 3)} w={2.4} k={k + '7'} /></g>;
    };
    const finger = (sx: number) => (
      <g transform={`scale(${sx} 1)`}>
        <Fl d="M 40 -974 C 62 -980 74 -966 66 -956 C 74 -948 72 -936 60 -934 C 66 -924 58 -914 46 -918 Z" />
        <S d="M 46 -976 C 64 -982 74 -966 64 -956 C 74 -948 72 -936 60 -934 C 66 -924 58 -914 46 -918" w={4.5} k={'cf' + sx} />
      </g>
    );
    const rock = `translate(0 ${n1(w * 5)}) rotate(${n1(w * 1.2)} ${P(mitte)})`;
    return (
      <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o}} width={1} height={1}>
        <g transform={`scale(${s})`}>
          {/* Fußkreuz und Säule stehen fest */}
          <S d="M 0 -40 L -176 -14 M 0 -40 L 176 -14 M 0 -40 L -92 8 M 0 -40 L 92 8" w={13} k="cfk" />
          {[[-176, -14], [176, -14], [-92, 8], [92, 8]].map(([cx, cy], i) => <g key={i}><Fl d={ellD(cx, cy + 6, 13)} /><S d={ellD(cx, cy + 6, 13)} w={4.5} k={'crad' + i} /></g>)}
          <Fl d="M -14 -380 L 14 -380 L 14 -40 L -14 -40 Z" c={TU} />
          {/* Standbein (Bildseite links), Schuh auf dem Boden */}
          <Fl d={`M -110 ${n1(-400 + w * 5)} C -104 -330 -112 -250 -118 -170 C -122 -120 -124 -84 -124 -56 L -178 -56 C -178 -84 -180 -120 -182 -170 C -188 -250 -192 -330 -184 ${n1(-396 + w * 5)} Z`} c={GR} />
          <S d={`M -110 ${n1(-400 + w * 5)} C -104 -330 -112 -250 -118 -170 C -122 -120 -124 -84 -124 -56 M -184 ${n1(-396 + w * 5)} C -192 -330 -188 -250 -182 -170 C -180 -120 -178 -84 -178 -56`} k="cschien" />
          <Fl d="M -118 -60 C -112 -40 -108 -12 -120 0 L -200 0 C -212 -4 -212 -30 -192 -44 C -186 -52 -180 -58 -176 -60 Z" c={TU} />
          <S d="M -118 -60 C -112 -40 -108 -12 -120 0 L -200 0 C -212 -4 -212 -30 -192 -44 C -186 -52 -180 -58 -176 -60" w={5} k="cschuh" />
          <g transform={rock}>
            {/* Rückenlehne */}
            <Fl d="M -156 -470 C -166 -700 -160 -900 -132 -1012 C -104 -1056 104 -1056 132 -1012 C 160 -900 166 -700 156 -470 Z" c={TU} />
            <S d="M -110 -1020 C -60 -1034 60 -1034 110 -1020 M -150 -760 C -60 -750 60 -750 150 -760" w={3} c={GR} k="cnaht" />
            {unterarm(L, 'cul')}{unterarm(R, 'cur')}
            {finger(-1)}{finger(1)}
            {/* Hals */}
            <Fl d="M -26 -850 L 26 -850 L 30 -796 L -30 -796 Z" />
            <S d="M -24 -846 C -24 -830 -26 -818 -28 -806 M 24 -846 C 24 -830 26 -818 28 -806" w={5} k="chals" />
            <Schraffur d="M -26 -846 C -10 -830 10 -830 26 -846 L 28 -812 L -28 -812 Z" box={[-30, -850, 30, -808]} winkel={35} abstand={9} k="chsch" />
            {/* Kopf, größer und leicht geneigt */}
            <g transform={`translate(0 ${n1(-br * 1.5)}) rotate(${n1(neig)} 0 -840) translate(0 -840) scale(1.22) translate(0 840)`}>
              <Fl d={ellD(0, -912, 52, 66)} />
              <Fl d="M -50 -930 C -52 -890 -48 -868 -34 -850 C -22 -836 -10 -830 0 -830 C 10 -830 22 -836 34 -850 C 48 -868 52 -890 50 -930 Z" />
              <Fl d="M -50 -912 C -58 -918 -64 -900 -58 -890 C -54 -882 -50 -884 -48 -886 Z M 50 -912 C 58 -918 64 -900 58 -890 C 54 -882 50 -884 48 -886 Z" />
              <S d="M -50 -912 C -60 -918 -64 -900 -58 -890 C -54 -882 -50 -884 -48 -886 M 50 -912 C 60 -918 64 -900 58 -890 C 54 -882 50 -884 48 -886" w={3.6} k="cohr" />
              <S d={`M -51 -930 C -52 -892 -46 -866 -32 ${n1(-850 + kiefer * 4)} C -22 ${n1(-838 + kiefer * 6)} -10 ${n1(-832 + kiefer * 6)} 2 ${n1(-832 + kiefer * 6)} C 14 ${n1(-832 + kiefer * 6)} 24 ${n1(-838 + kiefer * 6)} 34 ${n1(-850 + kiefer * 4)} C 48 -868 52 -890 51 -930`} w={6} k="ckinn" />
                            {/* Haar in Strichgruppen, Seitenscheitel, graue Schläfen als Schraffur */}
              <Fl d="M -52 -924 C -58 -976 -26 -1002 4 -1000 C 40 -998 62 -972 52 -922 C 48 -940 40 -952 28 -958 C 6 -964 -28 -960 -46 -940 Z" />
              <S d="M -52 -924 C -58 -976 -26 -1002 4 -1000 C 40 -998 62 -972 52 -922" w={6.5} k="chaar" />
              <S d="M -46 -936 C -38 -948 -26 -954 -16 -955 M -6 -958 C 12 -958 28 -952 40 -940 C 46 -934 50 -928 52 -922" w={2.6} k="chaar2" />
              <S d="M 2 -960 C 8 -950 16 -947 24 -949" w={2.2} k="chlocke" />
              <S d="M -20 -998 C -22 -986 -20 -972 -16 -962" w={3} k="chscheitel" />
              <S d="M -14 -994 C 6 -992 30 -980 44 -958 M -10 -984 C 8 -980 26 -968 38 -952 M -6 -974 C 8 -970 20 -964 28 -956" w={2.4} k="chg1" />
              <S d="M -24 -994 C -38 -988 -48 -970 -50 -950 M -28 -982 C -40 -974 -46 -960 -47 -944" w={2.4} k="chg2" />
              <Schraffur d="M -52 -924 C -54 -940 -52 -950 -48 -956 L -40 -940 C -44 -934 -48 -928 -50 -918 Z M 52 -922 C 54 -938 52 -950 48 -958 L 40 -944 C 44 -936 48 -930 50 -916 Z" box={[-54, -960, 54, -914]} winkel={80} abstand={5} w={1.8} k="chschl" />
              {auge(-20, 'cal')}{auge(20, 'car')}
              <S d={mimik === 'ertappt' ? 'M -33 -928 C -27 -936 -17 -937 -9 -932' : 'M -34 -922 C -27 -925 -17 -926 -8 -923'} w={4.4} k="cbl" />
              <S d={mimik === 'ertappt' ? 'M 9 -932 C 17 -937 27 -936 33 -928' : 'M 8 -925 C 16 -931 26 -933 34 -929'} w={4.4} k="cbr" />
              <S d="M -4 -912 C -5 -900 -7 -888 -6 -880 M -10 -878 C -6 -873 4 -872 8 -876 C 10 -878 10 -881 7 -883" w={3} k="cnase" />
              <S d="M -14 -880 C -19 -874 -20 -868 -19 -864 M 16 -880 C 21 -874 22 -868 21 -864" w={1.8} k="cnaso" />
              {kiefer > 0.15 && <Fl d={`M -12 -860 C -2 -858 8 -859 16 -862 C 10 ${n1(-856 + kiefer * 7)} -4 ${n1(-853 + kiefer * 7)} -12 -860 Z`} c={TU} />}
              <S d={mimik === 'ertappt' ? 'M -13 -858 C -4 -860 6 -860 14 -858' : 'M -13 -859 C -4 -857 6 -858 15 -863'} w={3.4} k="cmund" />
              <S d="M -6 -850 C -2 -849 3 -849 7 -850" w={1.8} k="clippe" />
            </g>
            {/* Hemd */}
            <Fl d="M -30 -814 C -70 -804 -104 -792 -124 -770 C -116 -740 -106 -700 -102 -640 C -100 -600 -106 -540 -118 -480 L 118 -480 C 106 -540 100 -600 102 -640 C 106 -700 116 -740 124 -770 C 104 -792 70 -804 30 -814 Z" />
            <Schraffur d="M -124 -770 C -116 -740 -106 -700 -102 -640 C -100 -600 -106 -540 -118 -480 L -88 -480 C -82 -560 -80 -640 -86 -720 Z M 124 -770 C 116 -740 106 -700 102 -640 C 100 -600 106 -540 118 -480 L 92 -480 C 86 -560 84 -640 90 -720 Z" box={[-126, -772, 126, -478]} winkel={62} k="cssch" />
            <S d="M -106 -742 C -100 -694 -96 -634 -100 -580 C -104 -544 -112 -512 -118 -480 M 106 -742 C 100 -694 96 -634 100 -580 C 104 -544 112 -512 118 -480" k="crumpf" />
            <S d="M -30 -814 C -64 -806 -96 -796 -118 -782 M 30 -814 C 64 -806 96 -796 118 -782" w={6} k="cschulter" />
            {/* Zugfalten aus den Achseln, Stoffbausch über dem Gürtel */}
            <S d="M -98 -730 C -76 -700 -58 -664 -46 -620 M -100 -700 C -86 -680 -76 -660 -70 -636 M 98 -730 C 78 -706 62 -672 52 -632 M 100 -704 C 88 -686 80 -668 76 -648" w={2.6} k="czug" />
            <S d="M -96 -586 C -80 -596 -64 -598 -50 -592 M -30 -590 C -20 -598 -8 -598 4 -594 M 40 -594 C 56 -600 74 -598 92 -588" w={2.6} k="cbausch" />
            {/* Knopfleiste, Brusttasche mit Stift */}
            <S d="M -8 -778 C -8 -720 -8 -640 -9 -580 M 8 -778 C 8 -720 8 -640 7 -580" w={2.6} k="cleiste" />
            {[-742, -696, -650, -604].map((yy, i) => <circle key={i} cx={-0.5} cy={yy} r={3.4} fill={TU} />)}
            <Fl d="M 34 -728 L 80 -730 L 80 -680 C 70 -674 44 -674 34 -680 Z" />
            <S d="M 34 -728 L 80 -730 L 80 -680 C 70 -674 44 -674 34 -680 Z M 34 -716 L 80 -718" w={2.8} k="ctasche" />
            <S d="M 68 -748 L 68 -716" w={5} k="cstift" />
            {/* Kragen offen, Krawatte gelockert und schief */}
            <Fl d="M -34 -818 L -8 -778 L -50 -786 Z M 34 -818 L 8 -778 L 50 -786 Z" />
            <S d="M -34 -818 L -8 -778 L -50 -786 Z M 34 -818 L 8 -778 L 50 -786 Z" w={4.5} k="ckragen" />
            <g transform="rotate(-5 4 -770)">
              <Fl d="M -6 -772 L 14 -772 L 10 -752 L -2 -752 Z M -2 -752 C -10 -700 -8 -650 0 -612 L 12 -598 L 20 -612 C 18 -660 14 -706 10 -752 Z" c={TU} />
            </g>
            {/* Gürtel */}
            <Fl d="M -104 -574 C -40 -566 40 -566 104 -574 L 106 -552 C 40 -544 -40 -544 -106 -552 Z" c={TU} />
            <Fl d="M -14 -572 L 14 -572 L 14 -550 L -14 -550 Z" c={GR} />
            {/* Sitz */}
            <Fl d="M -170 -440 C -170 -462 170 -462 170 -440 L 168 -404 C 120 -386 -120 -386 -168 -404 Z" c={TU} />
            {/* Oberschenkel des Standbeins */}
            <g transform="scale(-1 1)">
              <Fl d="M 4 -494 C 50 -502 96 -502 118 -490 C 150 -476 178 -456 186 -432 C 194 -408 182 -390 160 -390 C 128 -390 96 -398 74 -410 C 46 -426 22 -446 12 -470 Z" c={GR} />
              <S d="M 118 -490 C 150 -476 178 -456 186 -432 C 194 -408 182 -390 160 -390 C 128 -390 96 -398 74 -410" k="cknie" />
            </g>
            {/* überschlagenes Bein: Oberschenkel quer über das Knie, Unterschenkel hängt, Sohle zeigt zu uns */}
            <Fl d="M 118 -492 C 150 -476 144 -446 102 -438 C 40 -428 -40 -420 -110 -406 C -150 -398 -184 -404 -186 -428 C -188 -454 -160 -468 -120 -474 C -40 -486 40 -498 118 -492 Z" c={GR} />
            <Schraffur d="M 102 -438 C 40 -428 -40 -420 -110 -406 C -150 -398 -184 -404 -186 -428 C -150 -420 -100 -428 -40 -440 C 20 -450 70 -452 110 -454 Z" box={[-190, -458, 120, -396]} winkel={70} abstand={11} k="cbsch" />
            <S d="M 118 -492 C 40 -498 -40 -486 -120 -474 C -160 -468 -188 -454 -186 -428 M 118 -492 C 150 -476 144 -446 102 -438 C 40 -428 -40 -420 -110 -406" k="cbein" />
            <Fl d="M -184 -430 C -190 -360 -192 -280 -186 -206 L -132 -206 C -126 -270 -118 -340 -112 -408 Z" c={GR} />
            <S d="M -184 -430 C -190 -360 -192 -280 -186 -206 M -112 -408 C -118 -340 -126 -270 -132 -206" k="cbein2" />
            <S d="M -150 -400 C -152 -340 -154 -280 -156 -220" w={2.4} k="cbein3" />
            <Fl d="M -192 -210 C -214 -204 -228 -184 -220 -164 C -212 -150 -152 -150 -126 -162 C -116 -172 -122 -198 -132 -210 Z" c={TU} />
            <S d="M -192 -210 C -214 -204 -228 -184 -220 -164 C -212 -150 -152 -150 -126 -162 C -116 -172 -122 -198 -132 -210" w={5} k="cschuh2" />
            <S d="M -206 -178 C -184 -172 -156 -172 -134 -178" w={2.4} c={GR} k="csohle" />
          </g>
          {/* Oberarme vorn */}
          <g transform={rock}>
            {oberarm(L, 'col')}{oberarm(R, 'cor')}
            <S d="M -150 -570 L -196 -570 M 150 -570 L 196 -570" w={16} k="clehne" />
          </g>
        </g>
      </svg>
    );
  };

// =====================================================================================================
// "DU" VON HINTEN. Hinterkopf, Nacken, Schultern und angedeutete Oberarme im Anschnitt, roter Pullover (das einzige Rot).
//   Anker (x, y) = Mitte der Unterkante. Etwa 660 breit, 720 hoch bei s = 1.
//   blick -1..1: Kopf dreht sich (Wange und Kieferkante werden sichtbar), neig in Grad.
// =====================================================================================================
const HAAR_HINTEN = 'M -112 -556 C -122 -612 -104 -662 -66 -690 C -44 -706 -10 -712 14 -708 C 22 -722 40 -724 48 -708 C 92 -692 120 -646 114 -584 C 116 -548 106 -516 92 -492 C 86 -484 80 -478 74 -474 C 66 -484 58 -476 52 -470 C 44 -482 36 -474 26 -466 C 20 -478 8 -474 0 -466 C -8 -478 -20 -474 -28 -464 C -34 -478 -46 -476 -54 -470 C -60 -480 -72 -478 -80 -476 C -98 -496 -110 -522 -112 -556';
// Strichgruppen: je Locke zwei bis drei Linien, die der Wuchsrichtung vom Wirbel aus folgen
const HAAR_GRUPPEN = [
  'M 4 -666 C -20 -664 -50 -650 -74 -624 M 0 -656 C -22 -652 -46 -640 -66 -618 M -4 -646 C -22 -640 -40 -630 -54 -614',
  'M 30 -664 C 56 -656 82 -634 98 -604 M 32 -654 C 54 -646 74 -628 88 -604',
  'M 8 -636 C 0 -610 -10 -580 -18 -548 M 18 -634 C 14 -606 10 -578 6 -548 M -8 -640 C -20 -614 -32 -588 -42 -560',
  'M 34 -636 C 44 -610 54 -580 58 -550 M 44 -640 C 58 -616 70 -590 76 -562',
  'M -70 -600 C -84 -578 -94 -554 -98 -528 M -78 -590 C -90 -568 -98 -546 -102 -524',
  'M 84 -580 C 92 -560 96 -538 96 -516 M 92 -588 C 100 -566 104 -544 104 -522',
  'M -40 -530 C -44 -514 -48 -500 -54 -488 M -14 -526 C -14 -510 -16 -496 -18 -480 M 20 -528 C 22 -512 22 -498 22 -484 M 52 -526 C 56 -512 58 -498 58 -486',
];
export const DuVonHinten: React.FC<{x: number; y: number; s?: number; f: number; blick?: number; neig?: number; o?: number}> =
  ({x, y, s = 1, f, blick = 0, neig = 0, o = 1}) => {
    const br = atem(f, 4.2, 2.3);
    const dy = -br * 3;
    const b = Math.max(-1, Math.min(1, blick));
    // Schulterlinie: Trapez vom Hals zur Schulterspitze, Deltamuskel rund, dann Oberarm nach unten
    const SCH_L = 'M -74 -404 C -120 -394 -184 -380 -232 -356 C -272 -336 -298 -300 -304 -250 C -310 -180 -314 -90 -316 0';
    const SCH_R = 'M 74 -404 C 120 -394 184 -380 232 -356 C 272 -336 298 -300 304 -250 C 310 -180 314 -90 316 0';
    const ARM_L = 'M -238 -268 C -236 -200 -236 -110 -242 0';
    const ARM_R = 'M 238 -268 C 236 -200 236 -110 242 0';
    const ohr = (sx: number, sicht: number, k: string) => {
      const ox = sx * (106 - (sx * b > 0 ? b * sx * 10 : b * sx * 22));
      return (
        <g transform={`translate(${n1(ox)} -566) scale(${sx * (0.7 + 0.3 * sicht)} 1)`}>
          <Fl d="M 0 -18 C 18 -28 30 -6 22 20 C 18 32 8 36 0 30 Z" />
          <S d="M 0 -18 C 18 -28 30 -6 22 20 C 18 32 8 36 0 30 M 8 -8 C 16 -6 18 6 14 14" w={4} k={k} />
        </g>
      );
    };
    return (
      <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o}} width={1} height={1}>
        <g transform={`scale(${s})`}>
          {/* Hals mit Schatten unter dem Haaransatz */}
          <g transform={`translate(0 ${n1(dy)})`}>
            <Fl d="M -64 -480 L 64 -480 L 74 -396 L -74 -396 Z" />
            <S d="M -62 -480 C -64 -446 -66 -424 -72 -402 M 62 -480 C 64 -446 66 -424 72 -402" w={6} k="dhals" />
            <Schraffur d="M -64 -484 L 64 -484 L 66 -450 C 30 -440 -30 -440 -66 -450 Z" box={[-68, -486, 68, -440]} winkel={68} abstand={10} k="dnsch" />
            <S d="M -6 -436 C -2 -426 2 -426 6 -436" w={2.2} k="dnacken" />
          </g>
          {/* Pullover */}
          <g transform={`translate(0 ${n1(dy * 0.7)})`}>
            <Fl d={zu(SCH_L, 'M -316 0 L 316 0', rev(SCH_R), 'M 74 -404 C 34 -382 -34 -382 -74 -404')} c={ROT} />
            {/* Schatten zwischen Arm und Rücken, unter dem Kragen */}
            <Schraffur d="M -238 -268 C -236 -200 -236 -110 -242 0 L -206 0 C -204 -100 -206 -190 -214 -250 Z M 238 -268 C 236 -200 236 -110 242 0 L 206 0 C 204 -100 206 -190 214 -250 Z" box={[-244, -270, 244, 0]} winkel={64} abstand={11} k="dasch" />
            <Schraffur d="M -88 -394 C -44 -360 44 -360 88 -394 L 92 -380 C 44 -340 -44 -340 -92 -380 Z" box={[-94, -396, 94, -340]} winkel={60} abstand={10} k="dksch" />
            <S d={SCH_L} w={7} k="dpl" /><S d={SCH_R} w={7} k="dpr" />
            <S d={ARM_L} w={4} k="dal" /><S d={ARM_R} w={4} k="dar" />
            <S d="M -76 -406 C -36 -380 36 -380 76 -406 M -92 -394 C -44 -360 44 -360 92 -394" w={4.5} k="dkragen" />
            <S d={Array.from({length: 11}, (_, i) => { const xx = -70 + i * 14; const yy = -386 + (xx * xx) / 900; return `M ${xx} ${n1(yy)} L ${n1(xx * 1.15)} ${n1(yy + 16)}`; }).join(' ')} w={2} k="drib" />
            {/* Falten: Schulterblätter, Zug aus den Achseln, Ärmel */}
            <S d="M -170 -300 C -140 -276 -110 -266 -74 -268 M 170 -300 C 140 -276 110 -266 74 -268 M -226 -236 C -196 -214 -168 -206 -136 -210 M 226 -236 C 196 -214 168 -206 136 -210" w={2.8} k="dfalte" />
            <S d="M 4 -360 C 8 -300 4 -240 -2 -180 M -110 -170 C -100 -130 -100 -90 -108 -50 M 120 -160 C 112 -120 112 -80 120 -40" w={2.4} k="dfalte2" />
            <S d="M -296 -200 C -280 -190 -266 -176 -258 -160 M 296 -200 C 280 -190 266 -176 258 -160 M -300 -110 C -284 -100 -272 -86 -266 -70" w={2.4} k="dfalte3" />
          </g>
          {/* Kopf von hinten */}
          <g transform={`translate(${n1(b * 12)} ${n1(dy * 1.2)}) rotate(${n1(neig + b * 3)} 0 -470)`}>
            <Fl d={ellD(0, -566, 110, 134)} />
            {b > 0.1 && <S d={`M ${n1(96 + b * 6)} -520 C ${n1(108 + b * 10)} -496 ${n1(100 + b * 8)} -470 ${n1(80 + b * 4)} -456`} w={4.5} k="dwange" />}
            {b < -0.1 && <S d={`M ${n1(-96 + b * 6)} -520 C ${n1(-108 + b * 10)} -496 ${n1(-100 + b * 8)} -470 ${n1(-80 + b * 4)} -456`} w={4.5} k="dwange" />}
            <S d="M -98 -520 C -94 -490 -82 -470 -66 -458 M 98 -520 C 94 -490 82 -470 66 -458" w={6} k="dschaedel" />
            <Fl d={HAAR_HINTEN + ' Z'} c={GR} />
            <Schraffur d={HAAR_HINTEN + ' Z'} box={[30, -620, 120, -470]} winkel={58} abstand={9} w={2} k="dhsch" />
            <S d={HAAR_HINTEN} w={7} k="dhaar" />
            {HAAR_GRUPPEN.map((d, i) => <S key={i} d={d} w={2.4} k={'dhg' + i} />)}
            <S d="M 8 -658 C 22 -664 30 -650 20 -642 C 14 -638 8 -644 12 -650" w={2.6} k="dwirbel" />
            {ohr(-1, 1 - Math.max(0, b), 'dol')}{ohr(1, 1 + Math.min(0, b), 'dor')}
          </g>
        </g>
      </svg>
    );
  };

// =====================================================================================================
// ICH-SICHT: HANDY IN DER LINKEN HAND. Roter Ärmel ("du"). Daumen wischt über die Home-Leiste und tippt.
// Alle Aktion links von x 900 (Handy 600 breit, Fingerkuppen rechts bis Mitte + 350 bei s = 1).
//   (x, y) = Handymitte im Bild. Bildschirm POV_LINKS.screen (Inhalt als children, oben links = 0 0).
//   wisch 0..1: Daumen zur Home-Leiste, Flick nach oben, zurück (Handy kippt mit).
//   tipp 0..1 mit ziel (Bildschirmkoordinaten): Daumen fährt hin, drückt, kehrt zurück.
//   greif 0..1: Hand kommt von links unten ins Bild und schließt sich um das Gerät (Formschnitt Zettel zu Handy).
//   geraet = false: nur Hand (z. B. solange der Zettel noch zum Handy wird).
// =====================================================================================================
export const POV_LINKS = {w: 600, h: 1240, r: 92, rand: 16, screen: {w: 568, h: 1208, r: 78}};
export const PovHandyLinks: React.FC<{
  x?: number; y?: number; s?: number; f?: number; wisch?: number; tipp?: number; ziel?: Pt; greif?: number; kipp?: number;
  geraet?: boolean; insel?: boolean; o?: number; children?: React.ReactNode; rutschMax?: number; aermel?: string;
}> = ({x = 520, y = 980, s = 1, f = 0, wisch = 0, tipp = 0, ziel, greif = 1, kipp = 0, geraet = true, insel = true, o = 1, children, rutschMax = 200, aermel = ROT}) => {
  const {w: PW, h: PH, r: PR, rand: RD, screen: SC} = POV_LINKS;
  const br = atem(f, 4.6, 0.7);
  const L1 = 128, L2 = 112;
  // Ruhe: Daumen liegt tief an der linken Kante (unteres Viertel, höchstens etwa 30 px ins Display).
  // Beim Wischen und Tippen gleitet er in die Greifhaltung über dem Display und danach zurück.
  let aktiv = 0;
  if (wisch > 0 && wisch < 1) aktiv = Math.min(smooth(wisch / 0.22), smooth((1 - wisch) / 0.3));
  else if (tipp > 0 && tipp < 1) aktiv = Math.min(smooth(tipp / 0.25), smooth((1 - tipp) / 0.3));
  const B0: Pt = mixP([-322, 556], [-236, 352], aktiv);
  const ruhe: Pt = mixP([-300, 346], [-62, 214], aktiv);
  const homeBar: Pt = [0, PH / 2 - 34];
  let tip: Pt = ruhe;
  let druck = 0, schub = 0, rutsch = 0;
  if (wisch > 0 && wisch < 1) {
    const w = wisch;
    const hoch: Pt = [10, PH / 2 - 230];
    rutsch = Math.sin(Math.PI * clamp01(w / 0.8));
    if (w < 0.34) tip = mixP(ruhe, homeBar, smooth(w / 0.34));
    else if (w < 0.56) { const u = (w - 0.34) / 0.22; tip = mixP(homeBar, hoch, u * u * (3 - 2 * u)); schub = Math.sin(Math.PI * u); }
    else tip = mixP(hoch, ruhe, geste((w - 0.56) / 0.44));
    druck = w > 0.28 && w < 0.4 ? Math.sin((Math.PI * (w - 0.28)) / 0.12) : 0;
  } else if (tipp > 0 && tipp < 1) {
    const zielL: Pt = ziel ? [ziel[0] - SC.w / 2 + 4, ziel[1] - SC.h / 2 + 22] : [0, 160];
    const u = tipp;
    if (u < 0.4) tip = mixP(ruhe, zielL, smooth(u / 0.4));
    else if (u < 0.6) { tip = zielL; druck = Math.sin((Math.PI * (u - 0.4)) / 0.2); }
    else tip = mixP(zielL, ruhe, geste((u - 0.6) / 0.4));
  }
  // Greifen: Hand fährt mit Ausholen und Überschwingen ein, dann schließen sich Daumen und Finger
  // Greifen: schnell von unten links ans Gerät (bei greif 0,4 liegt die Hand an), kleines Überschwingen, dann schließen sich die Finger
  const ug = clamp01(greif / 0.4);
  const fahrt = ug >= 1 ? 1 : 1 - Math.pow(1 - ug, 3) + 0.05 * Math.sin(Math.PI * ug);
  const zu1 = smooth((greif - 0.3) / 0.35);
  const aufF = 1 - zu1;
  if (aufF > 0) tip = mixP(tip, [-390, 150], aufF);
  // Die Hand rutscht am Gerät, wenn der Daumen weiter muss, als er reicht
  let handV: Pt = mul([16, 24], rutsch);
  const reach = (L1 + L2) * 0.96;
  const bis = sub(tip, add(B0, handV));
  if (len(bis) > reach) {
    const zuviel = len(bis) - reach, nb = nrm(bis);
    // nach oben: Hand rutscht an der Kante hoch; nach unten (Home-Leiste): Hand rückt eher seitlich, damit der Ärmel im Bild bleibt
    const r: Pt = mul(nrm(nb[1] > 0 ? [nb[0], nb[1] * 0.3] : [nb[0] * 0.45, nb[1]]), Math.min(rutschMax, zuviel * 1.08));
    handV = add(handV, r);
  }
  const B = add(B0, handV);
  const ein: Pt = mul([-420, 900], 1 - fahrt);
  const handRot = -14 * (1 - fahrt);
  // Gewicht: Handy sinkt beim Druck, kippt beim Flick, federt beim Zugreifen
  const gz = clamp01((greif - 0.38) / 0.62);
  const fang = greif > 0.38 && greif < 1 ? Math.sin(Math.PI * gz * 2) * Math.exp(-4 * gz) : 0;
  const dip = druck * 7 + fang * 14 - br * 2;
  const rot = kipp + schub * 1.8 - druck * 0.5 + fang * 1.5;
  // Daumen: Pol liegt oben links, so beugt sich das Gelenk immer zur Außenseite
  const pol: Pt = add(B, [-260, -260]);
  const [J, T] = ikPol(B, tip, L1, L2, pol);
  const d1 = seg(B, J, 108, 96, 4), d2 = seg(J, T, 94, 82, 3);
  const u1 = nrm(sub(J, B)), u2 = nrm(sub(T, J));
  const nagelMitte = sub(T, mul(u2, 30));
  // Daumenballen: Außenkontur links neben dem Gerät, Innenfalte schräg über die untere linke Ecke
  const aussen = add(B, mul(perp(u1), -52));
  const innen = add(B, mul(perp(u1), 50));
  const P1 = add(handV, mixP([-384, 640], [-346, 470], aktiv));
  const ballen = `M ${P(add(handV, [-364, 704]))} C ${P(add(handV, [-390, 660]))} ${P(add(handV, mixP([-392, 650], [-392, 550], aktiv)))} ${P(P1)} C ${P(add(P1, mul([24, -50], aktiv)))} ${P(add(aussen, [-30, 20]))} ${P(aussen)}`;
  const fK = add(handV, mixP([-258, 610], [-150, 540], aktiv)), fE = add(handV, mixP([-256, 660], [-138, 640], aktiv)), fU = add(handV, mixP([-256, 712], [-138, 712], aktiv));
  const falte = `M ${P(innen)} C ${P(add(innen, mul([26, 60], aktiv)))} ${P(fK)} ${P(fE)}`;
  const ballenFl = `${ballen} L ${P(innen)} C ${P(add(innen, mul([26, 60], aktiv)))} ${P(fK)} ${P(fE)} L ${P(fU)} Z`;
  const kuppe = (yy: number, h: number, weit: number, k: string) => {
    const ox = aufF * 90, oy = aufF * 50;
    const a: Pt = [286, yy - h], b: Pt = [288, yy + h];
    const d = `M ${P(a)} C ${n1(312 + weit * 0.5 + ox)} ${n1(yy - h - 8 + oy)} ${n1(300 + weit + ox)} ${n1(yy - 12 + oy)} ${n1(298 + weit + ox)} ${n1(yy + 6 + oy)} `
      + `C ${n1(296 + weit + ox)} ${n1(yy + h * 0.8 + oy)} ${n1(312 + weit * 0.4 + ox)} ${n1(yy + h + 6 + oy)} ${P(b)}`;
    return <g key={k}><Fl d={d + ' Z'} /><S d={d} w={6.5} k={k} />
      <S d={`M ${n1(300 + weit * 0.35 + ox * 0.6)} ${n1(yy - h * 0.45 + oy * 0.6)} C ${n1(306 + weit * 0.5 + ox * 0.7)} ${n1(yy + oy * 0.7)} ${n1(304 + weit * 0.5 + ox * 0.7)} ${n1(yy + h * 0.3 + oy * 0.7)} ${n1(298 + weit * 0.35 + ox * 0.6)} ${n1(yy + h * 0.55 + oy * 0.6)}`} w={2.6} k={k + 'n'} /></g>;
  };
  const vb = 3200;
  const svg = (inhalt: React.ReactNode, z: number) => (
    <svg style={{position: 'absolute', left: -vb / 2, top: -vb / 2, overflow: 'visible', zIndex: z}} width={vb} height={vb} viewBox={`${-vb / 2} ${-vb / 2} ${vb} ${vb}`}>{inhalt}</svg>
  );
  const handG = (inhalt: React.ReactNode) => <g transform={`translate(${P(ein)}) rotate(${n1(handRot)} -200 900)`}>{inhalt}</g>;
  const hinten = handG(
    <g transform={`translate(${P(handV)})`}>
      {/* Ärmel */}
      {/* Ärmel: Pflicht, Bündchen direkt unter dem Gerät (lokal y 700 bis 780), damit Rot in jeder Ich-Sicht im Bild ist */}
      <Fl d="M -480 1500 C -446 1160 -408 900 -370 702 L -48 752 C -62 920 -78 1200 -90 1500 Z" c={aermel} />
      <Schraffur d="M -370 702 L -48 752 L -54 800 L -378 752 Z" box={[-380, 700, -46, 802]} winkel={70} abstand={11} k="pa5" />
      <S d="M -480 1500 C -446 1160 -408 900 -370 702 M -48 752 C -62 920 -78 1200 -90 1500" w={7} k="pa1" />
      <S d="M -376 704 C -262 720 -152 736 -44 754 M -384 742 C -268 758 -158 774 -52 792" w={5} k="pa2" />
      <S d={Array.from({length: 12}, (_, i) => { const xx = -366 + i * 26; return `M ${xx} ${n1(710 + (xx + 366) * 0.155)} L ${n1(xx - 2)} ${n1(742 + (xx + 366) * 0.155)}`; }).join(' ')} w={2.2} k="pa3" />
      <S d="M -320 860 C -302 940 -306 1020 -322 1100 M -190 840 C -180 900 -186 960 -200 1020" w={3} k="pa4" />
      {/* Handkante unter dem Gerät */}
      <Fl d="M -366 706 C -372 672 -370 648 -360 620 L -18 620 C -16 668 -26 712 -46 752 Z" />
      <S d="M -16 600 C -12 660 -24 712 -46 752" w={7} k="pb2" />
      <S d="M -250 668 C -200 684 -150 692 -96 696" w={2.8} k="pb3" />
    </g>,
  );
  // Fingerkuppen liegen hinter dem Gerät und erscheinen nur rechts der Kante (auch beim Greifen nie über dem Display)
  const fingerClip = 'pf' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const finger = (
    <g>
      <defs><clipPath id={fingerClip}><rect x={PW / 2 - 16} y={-2000} width={2000} height={4000} /></clipPath></defs>
      <g clipPath={`url(#${fingerClip})`}>{handG(
        <g transform={`translate(${n1(handV[0] * 0.15)} ${n1(handV[1] * 0.6)})`}>
          {kuppe(262, 26, 30, 'pk4')}{kuppe(190, 33, 44, 'pk3')}{kuppe(106, 36, 50, 'pk2')}{kuppe(20, 34, 44, 'pk1')}
        </g>,
      )}</g>
    </g>
  );
  const vorn = handG(
    <g>
      {/* Daumenballen */}
      <Fl d={ballenFl} />
      <S d={ballen} w={7} k="pb1" />
      <S d={falte} w={3.4} k="pb4" />
      {/* Daumen */}
      <Fl d={d1.fill} />
      <S d={d1.R} w={7} k="pd2" />
      <S d={d1.L} w={6} k="pd1" />
      <Fl d={d2.fill} />
      <S d={d2.L} w={7} k="pd3" /><S d={d2.R} w={7} k="pd4" /><S d={d2.kappeB} w={7} k="pd5" />
      <S d={quer(J, T, 0.04, 56, -7)} w={2.6} k="pd6" />
      <S d={quer(J, T, 0.12, 44, -6)} w={2.2} k="pd7" />
      <g transform={`translate(${P(nagelMitte)}) rotate(${n1(deg(u2))}) scale(${n1(1 - druck * 0.04)} ${n1(1 + druck * 0.06)})`}>
        <Fl d="M -20 -19 L 10 -19 C 27 -19 27 19 10 19 L -20 19 Z" />
        <S d="M -20 -19 L 10 -19 C 27 -19 27 19 10 19 L -20 19" w={3.8} k="pd8" />
        <S d="M 14 -12 C 20 -6 20 6 14 12" w={2} k="pd9" />
      </g>
    </g>,
  );
  const screenL = -PW / 2 + RD, screenT = -PH / 2 + RD;
  const koerper = `M ${-PW / 2 + PR} ${-PH / 2} L ${PW / 2 - PR} ${-PH / 2} Q ${PW / 2} ${-PH / 2} ${PW / 2} ${-PH / 2 + PR} L ${PW / 2} ${PH / 2 - PR} Q ${PW / 2} ${PH / 2} ${PW / 2 - PR} ${PH / 2} L ${-PW / 2 + PR} ${PH / 2} Q ${-PW / 2} ${PH / 2} ${-PW / 2} ${PH / 2 - PR} L ${-PW / 2} ${-PH / 2 + PR} Q ${-PW / 2} ${-PH / 2} ${-PW / 2 + PR} ${-PH / 2} Z`;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: o, transform: `translateY(${n1(dip * s)}px) rotate(${n1(rot)}deg) scale(${s})`, transformOrigin: '0 0'}}>
      {svg(hinten, 1)}
      {geraet && (
        <>
          {svg(<g><path d={koerper} fill={TU} /><S d="M 301 -330 L 301 -200" w={10} k="ptaste" /><S d="M -301 -420 L -301 -360 M -301 -320 L -301 -250" w={10} k="ptaste2" /></g>, 2)}
          <div style={{position: 'absolute', left: screenL, top: screenT, width: SC.w, height: SC.h, borderRadius: SC.r, overflow: 'hidden', background: PAP, zIndex: 3}}>
            {children}
            {insel && <div style={{position: 'absolute', left: SC.w / 2 - 62, top: 20, width: 124, height: 36, borderRadius: 18, background: TU}} />}
          </div>
        </>
      )}
      {svg(<>{finger}{vorn}</>, 4)}
    </div>
  );
};

// =====================================================================================================
// PAKET 34 "JEDER KANN ES SCHAFFEN": Figuren an der Leiter (Zeichner, 21.12.2026).
// Einheiten: Figur lokal etwa 1000 hoch, eine Sprosse = 150 lokal; k = sprosse / 150 rechnet auf Bildpunkte um.
// Anker (x, y) aller Leiterfiguren = Leiterfuß Mitte auf dem Boden (Bildpunkte).
// Sprosse n (ab 1) liegt erste + (n - 1) * sprosse über dem Boden (erste ohne Angabe = sprosse).
// Maße aus StartWelt.LEITER_MASS (Illustrator). Standard = empfohlener Maßstab 0,7.
// =====================================================================================================
export const LEITER_ANNAHME = {sprosse: LEITER_MASS.sprosse * LEITER_MASS.massstab, breite: LEITER_MASS.breite * LEITER_MASS.massstab, erste: LEITER_MASS.ersteSprosse * LEITER_MASS.massstab};
/** Leitermaße in Pixeln für Maßstab s, passend zu StartWelt.LeiterG mit demselben s. */
export const leiterMassBei = (s: number = LEITER_MASS.massstab): Required<LeiterMass> => ({sprosse: LEITER_MASS.sprosse * s, breite: LEITER_MASS.breite * s, erste: LEITER_MASS.ersteSprosse * s});
export type LeiterMass = {sprosse?: number; breite?: number; erste?: number};
const SPL = 160; // = StartWelt.LEITER_MASS.sprosse: bei Maßstab 1 sind lokale Einheiten = Pixel
const leiterLokal = (m: LeiterMass) => {
  const sp = m.sprosse ?? LEITER_ANNAHME.sprosse, br = m.breite ?? LEITER_ANNAHME.breite;
  const ersteStd = m.sprosse === undefined ? LEITER_ANNAHME.erste : sp * (LEITER_MASS.ersteSprosse / LEITER_MASS.sprosse);
  const k = sp / SPL;
  return {k, ersteL: (m.erste ?? ersteStd) / k, holm: br / k / 2};
};
const sprossenH = (n: number, ersteL: number) => (n <= 0 ? 0 : ersteL + (n - 1) * SPL);
const hoeheAuf = (q: number, ersteL: number) => (q <= 0 ? 0 : q < 1 ? q * ersteL : ersteL + (q - 1) * SPL);

export type Gelenke = {
  becken: Pt; huefteL: Pt; huefteR: Pt; knieL: Pt; knieR: Pt; fussL: Pt; fussR: Pt;
  schulterL: Pt; schulterR: Pt; ellL: Pt; ellR: Pt; handL: Pt; handR: Pt; kopf: Pt;
  /** Hand umgreift gerade eine Sprosse (Faust), sonst offene Hand */ griffL: number; griffR: number;
};
const mixG = (a: Gelenke, b: Gelenke, t: number): Gelenke => {
  const o = {} as Record<string, Pt | number>;
  (Object.keys(a) as (keyof Gelenke)[]).forEach((key) => {
    const va = a[key], vb = b[key];
    o[key] = typeof va === 'number' ? mix(va, vb as number, t) : mixP(va as Pt, vb as Pt, t);
  });
  return o as unknown as Gelenke;
};
const knie = (h: Pt, fuss: Pt, seite: number) => {
  // Knie beugt sich zur Leiter (in die Tiefe): im Bild nur leicht nach außen, Oberschenkel verkürzt
  const d = len(sub(fuss, h)), fold = Math.sqrt(Math.max(0, 240 * 240 - (d / 2) * (d / 2)));
  return add(mixP(h, fuss, 0.5), [seite * fold * 0.2, -fold * 0.1]) as Pt;
};
const ellbogen = (sch: Pt, hand: Pt, seite: number) => ikPol(sch, hand, 176, 166, add(sch, [seite * 120, 240]))[0];
const koerper = (becken: Pt, hoeheSchulter: number) => {
  const sL: Pt = [becken[0] - 118, becken[1] - hoeheSchulter], sR: Pt = [becken[0] + 118, becken[1] - hoeheSchulter];
  return {sL, sR, kopf: [becken[0], becken[1] - hoeheSchulter - 118] as Pt, hL: add(becken, [-52, 0]) as Pt, hR: add(becken, [52, 0]) as Pt};
};

// Fußfolge: linker Fuß steigt in [2k, 2k+1] um zwei Sprossen, rechter in [2k-1, 2k] (stufe -1..0 = erster Schritt auf Sprosse 1)
const tritt = (q: number, versatz: number) => {
  const qq = q + versatz;
  if (qq < 0) return {von: 0, nach: 0, u: 1};
  const kk = Math.floor(qq / 2), u = qq - 2 * kk;
  const von = Math.max(0, 2 * kk - versatz), nach = 2 * kk + 2 - versatz;
  return u < 1 ? {von, nach, u} : {von: nach, nach, u: 1};
};
const HAND_VOR = 7; // Hände greifen sieben Sprossen über dem Standfuß

/**
 * Gemeinsame Kletterbewegung aller Figuren ("gleicher Wille"): stufe = Fortschritt in Sprossen.
 * stufe -1: steht unten, beide Hände an der Leiter; -1..0: Fuß auf die erste Sprosse; ab 0 klettert die Figur,
 * je ganze Stufe eine Sprosse höher. Gegengleich: rechte Hand mit linkem Fuß, linke Hand mit rechtem Fuß.
 * Rückgabe in lokalen Einheiten (Leiterfuß = 0 0, oben negativ).
 */
export const kletterPose = (stufe: number, mass: LeiterMass = {}): Gelenke => {
  const {ersteL, holm} = leiterLokal(mass);
  const q = Math.max(-1, stufe);
  const hip = q >= 0 ? hoeheAuf(q, ersteL) + 440 : mix(470, 440, q + 1);
  const bx = 10 * Math.sin(Math.PI * q);
  const becken: Pt = [bx, -hip];
  const kp = koerper(becken, 310);
  const glied = (t: {von: number; nach: number; u: number}, off: number, x: number, hub: number, aus: number): [Pt, number] => {
    const sm = smooth(t.u), bog = t.u < 1 ? Math.sin(Math.PI * t.u) : 0;
    const y = mix(sprossenH(t.von + off, ersteL), sprossenH(t.nach + off, ersteL), sm) + hub * bog;
    return [[x + Math.sign(x) * aus * bog, -y], t.u < 1 ? smooth(Math.abs(t.u - 0.5) * 2 - 0.4) : 1];
  };
  const tL = tritt(q, 0), tR = tritt(q, 1);
  const [fussL] = glied(tL, 0, -82, 60, 10), [fussR] = glied(tR, 0, 82, 60, 10);
  const hx = Math.min(100, holm - 60);
  const [handR, gR] = glied(tL, HAND_VOR, hx, 50, 30), [handL, gL] = glied(tR, HAND_VOR - 1, -hx, 50, 30);
  return {
    becken, huefteL: kp.hL, huefteR: kp.hR, fussL, fussR, knieL: knie(kp.hL, fussL, -1), knieR: knie(kp.hR, fussR, 1),
    schulterL: kp.sL, schulterR: kp.sR, handL, handR, ellL: ellbogen(kp.sL, handL, -1), ellR: ellbogen(kp.sR, handR, 1),
    kopf: kp.kopf, griffL: gL, griffR: gR,
  };
};
// Freie Pose aus Becken, Füßen und Händen (Ellbogen und Knie werden berechnet)
const posiere = (becken: Pt, fussL: Pt, fussR: Pt, handL: Pt, handR: Pt, griffL = 0, griffR = 0, schulterH = 310): Gelenke => {
  const kp = koerper(becken, schulterH);
  return {
    becken, huefteL: kp.hL, huefteR: kp.hR, fussL, fussR, knieL: knie(kp.hL, fussL, -1), knieR: knie(kp.hR, fussR, 1),
    schulterL: kp.sL, schulterR: kp.sR, handL, handR, ellL: ellbogen(kp.sL, handL, -1), ellR: ellbogen(kp.sR, handR, 1),
    kopf: kp.kopf, griffL, griffR,
  };
};

// ---------- Aussehen ----------
type Haar = 'dutt' | 'kurz' | 'zopf' | 'lang' | 'locken' | 'bob' | 'muetze' | 'kapuze' | 'wuschel';
type Oberteil = 'kittel' | 'kapuzenpulli' | 'pulli' | 'jacke' | 'strick' | 'streifen' | 'blazer' | 'hemd' | 'jeansjacke';
export type Aussehen = {haar: Haar; oberteil: Oberteil; farbe: string; hose: string; schuh: string; haarFarbe?: string};
const LOOKS = {
  kassiererin: {haar: 'dutt', oberteil: 'kittel', farbe: PAP, hose: GR, schuh: TU, haarFarbe: GR},
  typ: {haar: 'kapuze', oberteil: 'kapuzenpulli', farbe: GR, hose: PAP, schuh: PAP, haarFarbe: TU},
  du: {haar: 'wuschel', oberteil: 'pulli', farbe: ROT, hose: GR, schuh: PAP, haarFarbe: GR},
} satisfies Record<string, Aussehen>;
// Sechs Generationen über der Kassiererin: nur Frisur und Kleidung unterscheiden sie
export const GENERATIONEN: Aussehen[] = [
  {haar: 'muetze', oberteil: 'jacke', farbe: GR, hose: PAP, schuh: TU, haarFarbe: TU},
  {haar: 'zopf', oberteil: 'strick', farbe: PAP, hose: GR, schuh: TU, haarFarbe: GR},
  {haar: 'locken', oberteil: 'streifen', farbe: PAP, hose: GR, schuh: PAP, haarFarbe: GR},
  {haar: 'bob', oberteil: 'blazer', farbe: GR, hose: PAP, schuh: TU, haarFarbe: PAP},
  {haar: 'kurz', oberteil: 'hemd', farbe: PAP, hose: GR, schuh: TU, haarFarbe: GR},
  {haar: 'lang', oberteil: 'jeansjacke', farbe: GR, hose: PAP, schuh: PAP, haarFarbe: TU},
];

// ---------- Zeichnung von hinten (Rücken zum Betrachter, Gesicht zur Leiter) ----------
type Stift = {li: string; fl: (c: string) => string; papier: boolean};
const stift = (papier: boolean): Stift => ({li: papier ? PAP : TU, fl: (c: string) => (papier ? ROT : c), papier});
const Glied: React.FC<{a: Pt; b: Pt; c: Pt; w: [number, number, number]; fill: string; st: Stift; k: string}> = ({a, b, c, w, fill, st, k}) => {
  const o = seg(a, b, w[0], w[1], 3), u = seg(b, c, w[1] * 0.94, w[2], 2);
  return (
    <g>
      <Fl d={o.fill} c={fill} /><S d={o.L} w={6} c={st.li} k={k + '1'} /><S d={o.R} w={6} c={st.li} k={k + '2'} /><S d={o.kappeB} w={6} c={st.li} k={k + '3'} />
      <Fl d={u.fill} c={fill} /><S d={u.L} w={6} c={st.li} k={k + '4'} /><S d={u.R} w={6} c={st.li} k={k + '5'} />
    </g>
  );
};
// Hand von hinten: Faust um eine Sprosse (griff 1) oder offene Hand (griff 0)
const RueckHand: React.FC<{at: Pt; griff: number; seite: number; st: Stift; k: string}> = ({at, griff, seite, st, k}) => {
  const g = clamp01(griff);
  const finger = mix(26, 6, g);
  return (
    <g transform={`translate(${P(at)}) scale(${seite} 1)`}>
      <Fl d={`M -22 4 C -26 -16 -12 -24 4 -24 C 20 -24 26 -12 24 2 C 24 ${n1(10 + finger)} 10 ${n1(16 + finger)} -6 ${n1(14 + finger)} C -18 ${n1(12 + finger * 0.6)} -22 10 -22 4 Z`} c={st.fl(PAP)} />
      <S d={`M -22 4 C -26 -16 -12 -24 4 -24 C 20 -24 26 -12 24 2 C 24 ${n1(10 + finger)} 10 ${n1(16 + finger)} -6 ${n1(14 + finger)} C -18 ${n1(12 + finger * 0.6)} -22 10 -22 4`} w={5} c={st.li} k={k + 'h'} />
      <S d={`M -8 ${n1(-2 + g * 4)} L -8 ${n1(12 + finger)} M 4 ${n1(-2 + g * 4)} L 5 ${n1(13 + finger)} M 15 ${n1(-4 + g * 4)} L 16 ${n1(10 + finger)}`} w={2.4} c={st.li} k={k + 'f'} />
    </g>
  );
};
const Rumpf: React.FC<{j: Gelenke; look: Aussehen; st: Stift; k: string}> = ({j, look, st, k}) => {
  const {schulterL: sL, schulterR: sR, huefteL: hL, huefteR: hR} = j;
  const lang = look.oberteil === 'kittel' ? 190 : look.oberteil === 'blazer' || look.oberteil === 'jacke' ? 90 : 46;
  const halsL = add(mixP(sL, sR, 0.5), [-36, -26]), halsR = add(mixP(sL, sR, 0.5), [36, -26]);
  const tL = add(sL, [-8, 6]), tR = add(sR, [8, 6]);
  const wL = add(mixP(sL, hL, 0.6), [18, 0]), wR = add(mixP(sR, hR, 0.6), [-18, 0]);
  const bL = add(hL, [-22 - lang * 0.06, lang]), bR = add(hR, [22 + lang * 0.06, lang]);
  const umriss = `M ${P(halsL)} Q ${P(add(sL, [18, -20]))} ${P(tL)} Q ${P(add(mixP(tL, wL, 0.5), [-12, 0]))} ${P(wL)} Q ${P(add(mixP(wL, bL, 0.5), [-8, 0]))} ${P(bL)} `
    + `L ${P(bR)} Q ${P(add(mixP(wR, bR, 0.5), [8, 0]))} ${P(wR)} Q ${P(add(mixP(tR, wR, 0.5), [12, 0]))} ${P(tR)} Q ${P(add(sR, [-18, -20]))} ${P(halsR)} Z`;
  const fill = st.fl(look.farbe);
  const mitte = mixP(sL, sR, 0.5), unten = mixP(bL, bR, 0.5);
  return (
    <g>
      <Fl d={umriss} c={fill} />
      <S d={umriss.replace(/ Z$/, '')} w={6.5} c={st.li} k={k + 'u'} />
      {/* Schatten an der Seite unter dem Arm */}
      {!st.papier && <Schraffur d={`M ${P(tR)} Q ${P(add(mixP(tR, wR, 0.5), [12, 0]))} ${P(wR)} Q ${P(add(mixP(wR, bR, 0.5), [8, 0]))} ${P(bR)} L ${P(add(bR, [-40, 0]))} L ${P(add(wR, [-34, 0]))} L ${P(add(tR, [-40, 20]))} Z`}
        box={[tR[0] - 60, tR[1] - 10, bR[0] + 20, bR[1] + 10]} winkel={62} abstand={12} c={look.farbe === TU ? PAP : TU} k={k + 'sch'} />}
      {look.oberteil === 'kittel' && <>
        <S d={`M ${P(add(mitte, [0, 30]))} L ${P(unten)}`} w={2.6} c={st.li} k={k + 'naht'} />
        <S d={`M ${P(add(wL, [-6, 30]))} C ${P(add(mixP(wL, wR, 0.3), [0, 40]))} ${P(add(mixP(wL, wR, 0.7), [0, 40]))} ${P(add(wR, [6, 30]))}`} w={3.4} c={st.li} k={k + 'gurt'} />
        <S d={`M ${P(add(mixP(wL, wR, 0.5), [0, 38]))} C ${P(add(mixP(wL, wR, 0.5), [-40, 10]))} ${P(add(mixP(wL, wR, 0.5), [-44, 60]))} ${P(add(mixP(wL, wR, 0.5), [0, 38]))} C ${P(add(mixP(wL, wR, 0.5), [40, 10]))} ${P(add(mixP(wL, wR, 0.5), [44, 60]))} ${P(add(mixP(wL, wR, 0.5), [0, 38]))} M ${P(add(mixP(wL, wR, 0.5), [-4, 40]))} L ${P(add(mixP(wL, wR, 0.5), [-18, 110]))} M ${P(add(mixP(wL, wR, 0.5), [4, 40]))} L ${P(add(mixP(wL, wR, 0.5), [20, 104]))}`} w={3} c={st.li} k={k + 'schleife'} />
        <S d={`M ${P(add(halsL, [-10, 4]))} L ${P(add(mitte, [0, 24]))} L ${P(add(halsR, [10, 4]))}`} w={3.4} c={st.li} k={k + 'kragen'} />
      </>}
      {look.oberteil === 'kapuzenpulli' && <>
        <Fl d={`M ${P(add(halsL, [-34, 6]))} C ${P(add(halsL, [-40, 80]))} ${P(add(mitte, [-30, 150]))} ${P(add(mitte, [0, 150]))} C ${P(add(mitte, [30, 150]))} ${P(add(halsR, [40, 80]))} ${P(add(halsR, [34, 6]))} Z`} c={st.fl(look.farbe)} />
        <S d={`M ${P(add(halsL, [-34, 6]))} C ${P(add(halsL, [-40, 80]))} ${P(add(mitte, [-30, 150]))} ${P(add(mitte, [0, 150]))} C ${P(add(mitte, [30, 150]))} ${P(add(halsR, [40, 80]))} ${P(add(halsR, [34, 6]))}`} w={5} c={st.li} k={k + 'kap'} />
        <S d={`M ${P(add(halsL, [-14, 10]))} C ${P(add(mitte, [-20, 100]))} ${P(add(mitte, [20, 100]))} ${P(add(halsR, [14, 10]))}`} w={2.6} c={st.li} k={k + 'kap2'} />
        <S d={`M ${P(add(bL, [6, -26]))} L ${P(add(bR, [-6, -26]))}`} w={3} c={st.li} k={k + 'bund'} />
      </>}
      {(look.oberteil === 'pulli' || look.oberteil === 'strick') && <>
        <S d={`M ${P(add(bL, [6, -24]))} L ${P(add(bR, [-6, -24]))}`} w={3} c={st.li} k={k + 'bund'} />
        <S d={`M ${P(halsL)} C ${P(add(halsL, [16, 14]))} ${P(add(halsR, [-16, 14]))} ${P(halsR)}`} w={3.6} c={st.li} k={k + 'krag'} />
        <S d={`M ${P(add(mitte, [-60, 90]))} C ${P(add(mitte, [-40, 110]))} ${P(add(mitte, [-20, 118]))} ${P(add(mitte, [0, 116]))} M ${P(add(mitte, [60, 96]))} C ${P(add(mitte, [44, 116]))} ${P(add(mitte, [28, 124]))} ${P(add(mitte, [14, 124]))}`} w={2.6} c={st.li} k={k + 'falt'} />
      </>}
      {look.oberteil === 'streifen' && <S d={[0.3, 0.45, 0.6, 0.75, 0.9].map((tt) => `M ${P(add(mixP(tL, bL, tt), [10, 0]))} L ${P(add(mixP(tR, bR, tt), [-10, 0]))}`).join(' ')} w={3.4} c={st.li} k={k + 'str'} />}
      {(look.oberteil === 'jacke' || look.oberteil === 'jeansjacke' || look.oberteil === 'blazer') && <>
        <S d={`M ${P(add(mitte, [0, 20]))} L ${P(unten)}`} w={2.6} c={st.papier ? PAP : look.farbe === GR ? TU : TU} k={k + 'naht'} />
        <S d={`M ${P(add(halsL, [-20, 2]))} L ${P(add(halsL, [-6, 40]))} L ${P(add(halsR, [6, 40]))} L ${P(add(halsR, [20, 2]))}`} w={3.4} c={st.li} k={k + 'krag'} />
        {look.oberteil === 'jeansjacke' && <S d={`M ${P(add(tL, [26, 70]))} C ${P(add(mitte, [-30, 90]))} ${P(add(mitte, [30, 90]))} ${P(add(tR, [-26, 70]))} M ${P(add(wL, [6, 40]))} L ${P(add(wR, [-6, 40]))}`} w={2.4} c={st.li} k={k + 'jn'} />}
      </>}
      {look.oberteil === 'hemd' && <S d={`M ${P(add(halsL, [-12, 2]))} L ${P(add(mitte, [0, 30]))} L ${P(add(halsR, [12, 2]))} M ${P(add(tL, [30, 70]))} L ${P(add(tR, [-30, 70]))}`} w={2.8} c={st.li} k={k + 'passe'} />}
    </g>
  );
};
const HinterKopf: React.FC<{at: Pt; look: Aussehen; st: Stift; neig?: number; k: string}> = ({at, look, st, neig = 0, k}) => {
  const hf = st.fl(look.haarFarbe ?? GR);
  const haarUmriss: Record<Haar, string> = {
    dutt: 'M -60 4 C -66 -50 -36 -72 0 -72 C 36 -72 66 -50 60 4 C 54 30 40 40 24 40 C 10 34 -10 34 -24 40 C -40 40 -54 30 -60 4 Z',
    kurz: 'M -60 4 C -66 -52 -36 -74 0 -74 C 36 -74 66 -52 60 4 C 58 26 50 36 40 40 C 20 32 -20 32 -40 40 C -50 36 -58 26 -60 4 Z',
    zopf: 'M -60 4 C -66 -50 -36 -72 0 -72 C 36 -72 66 -50 60 4 C 56 28 42 38 26 42 C 10 36 -10 36 -26 42 C -42 38 -56 28 -60 4 Z',
    lang: 'M -62 0 C -68 -52 -36 -74 0 -74 C 36 -74 68 -52 62 0 C 66 60 70 110 60 150 C 30 160 -30 160 -60 150 C -70 110 -66 60 -62 0 Z',
    locken: 'M -66 0 C -80 -30 -64 -66 -34 -74 C -16 -86 16 -86 34 -74 C 64 -66 80 -30 66 0 C 72 22 60 40 44 42 C 30 52 -30 52 -44 42 C -60 40 -72 22 -66 0 Z',
    bob: 'M -64 2 C -70 -52 -36 -76 0 -76 C 36 -76 70 -52 64 2 C 66 30 66 50 60 62 C 30 56 -30 56 -60 62 C -66 50 -66 30 -64 2 Z',
    muetze: 'M -62 -8 C -64 -56 -34 -80 0 -80 C 34 -80 64 -56 62 -8 C 40 -14 -40 -14 -62 -8 Z',
    kapuze: 'M -70 10 C -78 -56 -40 -86 0 -86 C 40 -86 78 -56 70 10 C 66 50 50 70 30 76 C 10 80 -10 80 -30 76 C -50 70 -66 50 -70 10 Z',
    wuschel: 'M -62 4 C -70 -40 -54 -70 -20 -76 C -10 -84 10 -84 22 -76 C 52 -72 70 -42 62 4 C 60 24 52 34 42 38 C 30 30 18 40 4 34 C -10 40 -24 30 -38 38 C -50 34 -60 24 -62 4 Z',
  };
  const strich: Record<Haar, string> = {
    dutt: 'M -40 -40 C -20 -20 -10 0 -6 24 M 40 -40 C 20 -20 10 0 6 24 M 0 -66 L 0 -20',
    kurz: 'M -30 -60 C -36 -30 -40 0 -44 30 M 0 -70 C 0 -40 0 0 0 30 M 30 -60 C 36 -30 40 0 44 30',
    zopf: 'M -40 -50 C -20 -30 -6 -10 0 30 M 40 -50 C 20 -30 6 -10 0 30',
    lang: 'M -40 -40 C -46 20 -44 80 -40 140 M 0 -60 C 2 20 0 80 2 150 M 40 -40 C 46 20 44 80 40 140',
    locken: 'M -40 -50 C -50 -40 -46 -28 -36 -30 M 10 -64 C 0 -56 6 -44 16 -48 M -20 -10 C -30 0 -26 12 -16 10 M 30 -16 C 20 -6 26 6 36 4 M 0 20 C -10 30 -4 40 6 36',
    bob: 'M -40 -50 C -50 0 -52 30 -48 56 M 0 -70 L 0 50 M 40 -50 C 50 0 52 30 48 56',
    muetze: 'M -62 -8 C -40 -14 40 -14 62 -8 M -50 -30 C -20 -36 20 -36 50 -30',
    kapuze: 'M -40 -60 C -46 -10 -36 40 -20 70 M 40 -60 C 46 -10 36 40 20 70',
    wuschel: 'M 6 -60 C -10 -50 -30 -30 -40 0 M 10 -56 C 24 -40 34 -20 40 6 M 0 -40 C -4 -20 -6 0 -8 26 M 20 -36 C 22 -16 20 4 18 26',
  };
  return (
    <g transform={`translate(${P(at)}) rotate(${n1(neig)})`}>
      {/* Hals */}
      <Fl d="M -30 30 L 30 30 L 34 80 L -34 80 Z" c={st.fl(PAP)} />
      <S d="M -30 30 L -33 80 M 30 30 L 33 80" w={5} c={st.li} k={k + 'hals'} />
      <Fl d={ellD(0, 0, 58, 68)} c={st.fl(PAP)} />
      <S d="M -56 10 C -52 34 -38 52 -24 58 M 56 10 C 52 34 38 52 24 58" w={5.5} c={st.li} k={k + 'kiefer'} />
      {look.haar === 'zopf' && <><Fl d="M -10 34 C -20 70 -14 110 0 140 C 14 110 20 70 10 34 Z" c={hf} /><S d="M -10 34 C -20 70 -14 110 0 140 C 14 110 20 70 10 34 M -12 70 L 12 74 M -10 100 L 10 104" w={4} c={st.li} k={k + 'zopf'} /></>}
      <Fl d={haarUmriss[look.haar]} c={look.haar === 'kapuze' ? st.fl(look.farbe) : hf} />
      <S d={haarUmriss[look.haar].replace(/ Z$/, '')} w={6.5} c={st.li} k={k + 'haar'} />
      <S d={strich[look.haar]} w={2.6} c={st.li} k={k + 'str'} />
      {look.haar === 'dutt' && <><Fl d={ellD(0, -60, 24)} c={hf} /><S d={ellD(0, -60, 24)} w={5} c={st.li} k={k + 'dutt'} /><S d="M -12 -66 C -4 -76 12 -70 10 -58 C 8 -50 -2 -50 -4 -58" w={2.6} c={st.li} k={k + 'dutt2'} /></>}
      {look.haar === 'muetze' && <S d="M -8 -80 C -4 -92 8 -92 10 -80" w={5} c={st.li} k={k + 'bommel'} />}
      {look.haar !== 'kapuze' && look.haar !== 'lang' && look.haar !== 'bob' && <>
        <Fl d="M -56 -6 C -70 -14 -74 12 -60 22 Z M 56 -6 C 70 -14 74 12 60 22 Z" c={st.fl(PAP)} />
        <S d="M -56 -6 C -70 -14 -74 12 -60 22 M 56 -6 C 70 -14 74 12 60 22" w={4} c={st.li} k={k + 'ohr'} />
      </>}
    </g>
  );
};
const Schuh: React.FC<{at: Pt; fill: string; st: Stift; k: string}> = ({at, fill, st, k}) => (
  <g transform={`translate(${P(at)})`}>
    <Fl d="M -34 0 C -38 -22 -26 -34 0 -34 C 26 -34 38 -22 34 0 Z" c={st.fl(fill)} />
    <S d="M -34 0 C -38 -22 -26 -34 0 -34 C 26 -34 38 -22 34 0 Z" w={5} c={st.li} k={k} />
    <S d="M -30 -8 L 30 -8" w={2.4} c={st.li} k={k + 's'} />
  </g>
);
// Eimer mit Mopp, Henkel bei (0, 0)
const EimerMopp: React.FC<{at: Pt; rot?: number; st: Stift; k: string}> = ({at, rot = 0, st, k}) => (
  <g transform={`translate(${P(at)}) rotate(${n1(rot)})`}>
    <S d="M 18 60 L 70 -220" w={7} c={st.li} k={k + 'stiel'} />
    <S d="M -46 50 C -40 0 40 0 46 50" w={4} c={st.li} k={k + 'henkel'} />
    <Fl d="M -54 50 L 54 50 L 44 150 L -44 150 Z" c={st.fl(GR)} />
    <Fl d={ellD(0, 50, 54, 12)} c={st.fl(TU)} />
    <S d={'M -54 50 L -44 150 L 44 150 L 54 50 ' + ellD(0, 50, 54, 12)} w={5.5} c={st.li} k={k + 'eimer'} />
    <S d="M 4 46 C 0 30 -6 20 -14 14 M 14 46 C 14 28 10 18 6 10 M 24 46 C 30 30 34 22 40 18" w={3.4} c={st.li} k={k + 'mopp'} />
    <S d="M -48 96 L 48 96" w={2.4} c={st.li} k={k + 'rille'} />
  </g>
);
const Mappen: React.FC<{at: Pt; weg: number; st: Stift; k: string; nurOben?: boolean}> = ({at, weg, st, k, nurOben}) => {
  const w = clamp01(weg);
  const lage = (dy: number, i: number, extra = '') => (
    <g key={i} transform={`translate(0 ${dy}) ${extra}`}>
      <Fl d="M -70 -14 L 70 -14 L 70 14 L -70 14 Z" c={st.fl(i % 2 ? PAP : GR)} />
      <S d="M -70 -14 L 70 -14 L 70 14 L -70 14 Z" w={4.5} c={st.li} k={k + i} />
    </g>
  );
  return (
    <g transform={`translate(${P(at)})`}>
      {!nurOben && lage(28, 0)}{!nurOben && lage(0, 1)}
      {(nurOben || w === 0) && lage(-28, 2, `translate(${n1(w * 260)} ${n1(w * w * 420)}) rotate(${n1(w * 70)})`)}
    </g>
  );
};
const RueckenFigur: React.FC<{j: Gelenke; look: Aussehen; papier?: boolean; k: string; kopf?: React.ReactNode; vorArm?: React.ReactNode}> =
  ({j, look, papier = false, k, kopf, vorArm}) => {
    const st = stift(papier);
    const hose = st.fl(look.hose), arm = st.fl(look.farbe);
    return (
      <g>
        <Glied a={j.huefteL} b={j.knieL} c={add(j.fussL, [0, -30])} w={[86, 64, 46]} fill={hose} st={st} k={k + 'bl'} />
        <Glied a={j.huefteR} b={j.knieR} c={add(j.fussR, [0, -30])} w={[86, 64, 46]} fill={hose} st={st} k={k + 'br'} />
        <Schuh at={j.fussL} fill={look.schuh} st={st} k={k + 'sl'} />
        <Schuh at={j.fussR} fill={look.schuh} st={st} k={k + 'sr'} />
        <Rumpf j={j} look={look} st={st} k={k + 'r'} />
        {kopf ?? <HinterKopf at={j.kopf} look={look} st={st} k={k + 'k'} />}
        <Glied a={j.schulterL} b={j.ellL} c={j.handL} w={[60, 48, 38]} fill={arm} st={st} k={k + 'al'} />
        <Glied a={j.schulterR} b={j.ellR} c={j.handR} w={[60, 48, 38]} fill={arm} st={st} k={k + 'ar'} />
        {vorArm}
        <RueckHand at={j.handL} griff={j.griffL} seite={-1} st={st} k={k + 'hl'} />
        <RueckHand at={j.handR} griff={j.griffR} seite={1} st={st} k={k + 'hr'} />
      </g>
    );
  };
const Buehne: React.FC<{x: number; y: number; k: number; o?: number; children: React.ReactNode}> = ({x, y, k, o = 1, children}) => (
  <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o}} width={1} height={1}>
    <g transform={`scale(${(Math.round(k * 1000) / 1000).toString()})`}>{children}</g>
  </svg>
);

/** Kletterbewegung als ganze Figur: gleiche Bewegung für alle, Aussehen frei (look). Für eigene Figuren an der Leiter. */
export const Kletterbewegung: React.FC<{x: number; y: number; stufe: number; look?: Aussehen; papier?: boolean; o?: number} & LeiterMass> =
  ({x, y, stufe, look = GENERATIONEN[0], papier, o, ...mass}) => {
    const {k} = leiterLokal(mass);
    return <Buehne x={x} y={y} k={k} o={o}><RueckenFigur j={kletterPose(stufe, mass)} look={look} papier={papier} k="kb" /></Buehne>;
  };

/**
 * Kassiererin: Kassenkittel, Dutt, Eimer mit Mopp. stufe <= -2: steht in der Grube, hält mit rechts den Holm, Eimer links;
 * -2..-1: greift mit beiden Händen an; -1..0: Fuß auf die erste Sprosse; ab 0 klettert sie (Eimer hängt am linken Unterarm).
 * blickHoch 0..1 dreht den Kopf ins Profil und hebt den Blick zur Leiter.
 */
export const Kassiererin: React.FC<{x: number; y: number; f: number; stufe?: number; blickHoch?: number; papier?: boolean; o?: number} & LeiterMass> =
  ({x, y, f, stufe = -2, blickHoch = 0, papier, o, ...mass}) => {
    const {k, holm} = leiterLokal(mass);
    const br = atem(f, 3.9, 0.8);
    const stehen = posiere([0, -470 - br * 2], [-70, 0], [70, 0], [-150, -430], [holm - 4, -790], 0, 1);
    const j = stufe <= -2 ? stehen : stufe < -1 ? mixG(stehen, kletterPose(-1, mass), smooth(stufe + 2)) : kletterPose(stufe, mass);
    const st = stift(!!papier);
    const amHenkel = stufe <= -1.6;
    const eimerAt: Pt = amHenkel ? add(j.handL, [0, 6]) : add(mixP(j.ellL, j.handL, 0.12), [-6, 4]);
    const kopf = blickHoch > 0.02 ? (
      <g transform={`translate(${P(add(j.kopf, [6, 0]))}) rotate(${n1(-32 * blickHoch)}) scale(${n1(mix(0.94, 1, blickHoch))})`}>
        {!papier ? <ProfilKopf typ="mutter" mimik="erwartend" blink={blinzeln(f, 29)} k="kaK" /> : <HinterKopf at={[0, 0]} look={LOOKS.kassiererin} st={st} k="kaK2" />}
      </g>
    ) : undefined;
    return (
      <Buehne x={x} y={y} k={k} o={o}>
        <RueckenFigur j={j} look={LOOKS.kassiererin} papier={papier} k="ka" kopf={kopf}
          vorArm={<EimerMopp at={eimerAt} rot={amHenkel ? 0 : -6} st={st} k="kaE" />} />
      </Buehne>
    );
  };

/**
 * Typ ohne Ausbildungsplatz: grauer Kapuzenpulli, Bewerbungsmappen unter dem linken Arm.
 * sprung 0..1: in die Knie (Ausholen), Sprung, rechte Hand greift an der höchsten Stelle ins Leere
 * (Handhöhe lokal ca. 1330 über dem Boden, in Bildpunkten 1330 * sprosse / 150), Landung mit Nachfedern.
 * mappeWeg 0..1: oberste Mappe rutscht nach rechts unten weg. stufe (optional, ab -1) klettert stattdessen.
 */
export const TypOhneAusbildung: React.FC<{x: number; y: number; f: number; sprung?: number; mappeWeg?: number; stufe?: number; papier?: boolean; o?: number;
  /** Cutter (21.12.2026): oberste Mappe nicht zeichnen, sie fliegt als eigenes Objekt weiter (T3) */ mappeOhne?: boolean} & LeiterMass> =
  ({x, y, f, sprung = 0, mappeWeg = 0, stufe, papier, o, mappeOhne = false, ...mass}) => {
    const {k} = leiterLokal(mass);
    const br = atem(f, 4.1, 1.7);
    const t = clamp01(sprung);
    // Hüfthöhe, Fußhöhe, Armhöhe über die Sprungphasen
    const key = (a: number, b: number, u: number) => mix(a, b, smooth(u));
    let hip = 470, fussY = 0, arm = 0, faust = 0;
    if (t < 0.2) { hip = key(470, 360, t / 0.2); arm = -0.3 * smooth(t / 0.2); }
    else if (t < 0.45) { const u = (t - 0.2) / 0.25; hip = mix(360, 790, 1 - Math.pow(1 - u, 2)); fussY = Math.max(0, hip - 450); arm = mix(-0.3, 1, smooth(u)); }
    else if (t < 0.55) { hip = 790 + 12 * Math.sin(Math.PI * (t - 0.45) / 0.1); fussY = 340; arm = 1; faust = smooth((t - 0.45) / 0.07); }
    else if (t < 0.78) { const u = (t - 0.55) / 0.23; hip = mix(790, 400, u * u); fussY = Math.max(0, hip - 450); arm = mix(1, 0.3, u); faust = 1; }
    else if (t < 0.9) { const u = (t - 0.78) / 0.12; hip = mix(400, 350, Math.sin((Math.PI * u) / 2)); arm = mix(0.3, 0, u); faust = 1 - u; }
    else { const u = (t - 0.9) / 0.1; hip = mix(350, 470, smooth(u)) + 8 * Math.sin(Math.PI * u); }
    const b: Pt = [0, -hip - (t === 0 ? br * 2 : 0)];
    const sch = -hip - 310;
    const handR: Pt = arm >= 0 ? mixP([150, -hip + 40], [120, sch - 330], arm) : mixP([150, -hip + 40], [190, -hip + 120], -arm / 0.3);
    const springen = posiere(b, [-70, -fussY], [70, -fussY], [-132, -hip - 84], handR, 1, faust);
    const j = stufe !== undefined && t === 0 ? kletterPose(stufe, mass) : springen;
    const st = stift(!!papier);
    const mappeAt: Pt = add(mixP(j.schulterL, j.huefteL, 0.62), [-74, 0]);
    return (
      <Buehne x={x} y={y} k={k} o={o}>
        {stufe === undefined || t > 0 ? <Mappen at={mappeAt} weg={mappeWeg} st={st} k="tyM0" /> : null}
        <RueckenFigur j={j} look={LOOKS.typ} papier={papier} k="ty" />
        {(stufe === undefined || t > 0) && mappeWeg > 0 && !mappeOhne ? <Mappen at={mappeAt} weg={mappeWeg} st={st} k="tyM" nurOben /> : null}
      </Buehne>
    );
  };

/**
 * "du" als ganze Figur im roten Pullover. pose 'steht': steht entspannt auf Sprosse `stufe` (Rücken zur Leiter, Gesicht zu uns),
 * rechte Hand am Holm, linke in der Hosentasche; 'verschraenkt': Arme verschränkt; 'klettert': von hinten mit der Kletterbewegung.
 * papier = Papierlinien auf Rot (für das rote Bild).
 */
export const DuGanz: React.FC<{x: number; y: number; f: number; pose?: 'steht' | 'verschraenkt' | 'klettert'; stufe?: number; papier?: boolean; o?: number} & LeiterMass> =
  ({x, y, f, pose = 'steht', stufe = 0, papier = false, o, ...mass}) => {
    const {k, ersteL, holm} = leiterLokal(mass);
    if (pose === 'klettert') return <Buehne x={x} y={y} k={k} o={o}><RueckenFigur j={kletterPose(stufe, mass)} look={LOOKS.du} papier={papier} k="dk" /></Buehne>;
    const st = stift(papier);
    const br = atem(f, 4.2, 0.3);
    const F = -sprossenH(Math.round(stufe), ersteL);
    const hip = F - 480 - br * 1.5, sch = hip - 312, kopfY = sch - 116;
    const sL: Pt = [-118, sch], sR: Pt = [118, sch];
    const blink = blinzeln(f, 41);
    const lid = Math.max(0.35, blink);
    const pul = st.fl(ROT), hose = st.fl(GR);
    // Beine gerade, leicht gekreuzt im Stand (entspannt)
    const beine = (
      <g>
        <Glied a={[-50, hip]} b={[-46, hip + 240]} c={[-40, F - 30]} w={[88, 64, 48]} fill={hose} st={st} k="dgbl" />
        <Glied a={[50, hip]} b={[38, hip + 240]} c={[20, F - 30]} w={[88, 64, 48]} fill={hose} st={st} k="dgbr" />
        <Fl d={`M -80 ${F} C -84 ${F - 26} -60 ${F - 36} -30 ${F - 34} C -8 ${F - 32} -4 ${F - 10} -6 ${F} Z`} c={st.fl(PAP)} />
        <S d={`M -80 ${F} C -84 ${F - 26} -60 ${F - 36} -30 ${F - 34} C -8 ${F - 32} -4 ${F - 10} -6 ${F} Z`} w={5} c={st.li} k="dgsl" />
        <Fl d={`M 60 ${F} C 64 ${F - 26} 40 ${F - 36} 10 ${F - 34} C -12 ${F - 32} -14 ${F - 10} -10 ${F} Z`} c={st.fl(PAP)} />
        <S d={`M 60 ${F} C 64 ${F - 26} 40 ${F - 36} 10 ${F - 34} C -12 ${F - 32} -14 ${F - 10} -10 ${F} Z`} w={5} c={st.li} k="dgsr" />
      </g>
    );
    const rumpf = `M -34 ${sch - 26} Q -100 ${sch - 18} -124 ${sch + 8} Q -112 ${sch + 120} -100 ${sch + 200} Q -110 ${hip - 10} -112 ${hip + 40} L 112 ${hip + 40} Q 110 ${hip - 10} 100 ${sch + 200} Q 112 ${sch + 120} 124 ${sch + 8} Q 100 ${sch - 18} 34 ${sch - 26} Z`;
    const armeSteht = (
      <g>
        {/* rechte Hand am Holm, linke in der Hosentasche */}
        <Glied a={sR} b={[190, sch + 120]} c={[holm - 6, sch + 40]} w={[62, 50, 40]} fill={pul} st={st} k="dgar" />
        <RueckHand at={[holm - 2, sch + 40]} griff={1} seite={1} st={st} k="dghr" />
        <Glied a={sL} b={[-158, sch + 170]} c={[-82, hip + 10]} w={[62, 50, 42]} fill={pul} st={st} k="dgal" />
        <S d={`M -110 ${hip + 2} C -94 ${hip + 10} -76 ${hip + 12} -60 ${hip + 6}`} w={3} c={st.li} k="dgtasche" />
      </g>
    );
    const armeVerschr = (
      <g>
        <Glied a={sL} b={[-132, sch + 190]} c={[70, sch + 150]} w={[62, 52, 46]} fill={pul} st={st} k="dgvl" />
        <Glied a={sR} b={[132, sch + 196]} c={[-74, sch + 132]} w={[62, 52, 46]} fill={pul} st={st} k="dgvr" />
        <S d={`M -100 ${sch + 128} C -96 ${sch + 118} -84 ${sch + 116} -78 ${sch + 124} M -94 ${sch + 136} C -90 ${sch + 128} -80 ${sch + 126} -74 ${sch + 134}`} w={3} c={st.li} k="dgfing" />
        <Fl d={`M 66 ${sch + 128} C 86 ${sch + 118} 104 ${sch + 132} 96 ${sch + 150} L 70 ${sch + 160} Z`} c={st.fl(PAP)} />
        <S d={`M 66 ${sch + 128} C 86 ${sch + 118} 104 ${sch + 132} 96 ${sch + 150} L 72 ${sch + 160}`} w={4} c={st.li} k="dghand" />
        <S d={`M -40 ${sch + 160} C -10 ${sch + 150} 20 ${sch + 150} 50 ${sch + 158}`} w={2.6} c={st.li} k="dgvf" />
      </g>
    );
    return (
      <Buehne x={x} y={y} k={k} o={o}>
        {beine}
        <Fl d={rumpf} c={pul} />
        {!papier && <Schraffur d={`M 124 ${sch + 8} Q 112 ${sch + 120} 100 ${sch + 200} Q 110 ${hip - 10} 112 ${hip + 40} L 84 ${hip + 40} L 80 ${sch + 30} Z`} box={[78, sch, 126, hip + 42]} winkel={62} c={TU} k="dgsch" />}
        <S d={rumpf.replace(/ Z$/, '')} w={6.5} c={st.li} k="dgrumpf" />
        <S d={`M -112 ${hip + 12} L 112 ${hip + 12} M -36 ${sch - 24} C -20 ${sch - 4} 20 ${sch - 4} 36 ${sch - 24}`} w={3.4} c={st.li} k="dgbund" />
        <S d={`M -60 ${sch + 110} C -40 ${sch + 130} -20 ${sch + 136} 0 ${sch + 134} M 70 ${sch + 220} C 50 ${sch + 236} 30 ${sch + 240} 10 ${sch + 236}`} w={2.6} c={st.li} k="dgfalte" />
        {/* Kopf von vorn */}
        <g transform={`translate(0 ${kopfY}) rotate(${n1(-3 + 2 * Math.sin(f / 40))})`}>
          <Fl d="M -28 40 L 28 40 L 32 90 L -32 90 Z" c={st.fl(PAP)} />
          <S d="M -26 40 L -30 88 M 26 40 L 30 88" w={5} c={st.li} k="dghals" />
          <Fl d="M -54 -20 C -56 24 -40 56 0 64 C 40 56 56 24 54 -20 C 54 -60 30 -72 0 -72 C -30 -72 -54 -60 -54 -20 Z" c={st.fl(PAP)} />
          <S d="M -54 -20 C -56 24 -40 56 0 64 C 40 56 56 24 54 -20" w={6} c={st.li} k="dggesicht" />
          <Fl d="M -60 -4 C -70 -50 -46 -84 -6 -84 C 30 -90 66 -60 60 -6 C 54 -30 40 -44 20 -46 C 0 -38 -24 -44 -40 -38 C -52 -30 -56 -18 -60 -4 Z" c={st.fl(GR)} />
          <S d="M -60 -4 C -70 -50 -46 -84 -6 -84 C 30 -90 66 -60 60 -6 M 60 -6 C 54 -30 40 -44 20 -46 C 0 -38 -24 -44 -40 -38 C -52 -30 -56 -18 -60 -4" w={5} c={st.li} k="dghaar" />
          <S d="M -30 -70 C -24 -60 -20 -52 -22 -42 M 0 -80 C 6 -66 6 -56 2 -44 M 26 -74 C 34 -62 38 -54 36 -46" w={2.4} c={st.li} k="dghs" />
          <Fl d="M -54 -10 C -66 -16 -68 8 -56 14 Z M 54 -10 C 66 -16 68 8 56 14 Z" c={st.fl(PAP)} />
          <S d="M -54 -10 C -66 -16 -68 8 -56 14 M 54 -10 C 66 -16 68 8 56 14" w={3.6} c={st.li} k="dgohr" />
          {[-20, 20].map((cx) => (
            <g key={cx}>
              {lid < 0.9 && <circle cx={cx + 1} cy={-4} r={3.4} fill={st.li} />}
              <S d={`M ${cx - 11} ${n1(-6 + lid * 4)} C ${cx - 4} ${n1(-10 + lid * 4)} ${cx + 4} ${n1(-10 + lid * 4)} ${cx + 11} ${n1(-6 + lid * 4)}`} w={3.4} c={st.li} k={'dgau' + cx} />
            </g>
          ))}
          <S d="M -32 -20 C -24 -24 -14 -24 -8 -21 M 8 -22 C 16 -27 26 -27 32 -22" w={4} c={st.li} k="dgbrauen" />
          <S d="M -2 -4 C -4 6 -6 14 -2 18 C 2 20 6 19 8 17" w={2.8} c={st.li} k="dgnase" />
          <S d="M -12 34 C -4 36 6 35 14 30" w={3.2} c={st.li} k="dgmund" />
        </g>
        {pose === 'verschraenkt' ? armeVerschr : armeSteht}
      </Buehne>
    );
  };

/**
 * Papas Hand mit Hemdmanschette und Sakkoärmel, kommt von rechts. (x, y) = Fingerspitzen (Kontakt zum Umschlag).
 * schieben 0: fängt (Hand offen, Finger leicht hoch), 1: schiebt flach nach links. s = Maßstab (ohne Angabe wie die Leiterfiguren).
 */
export const PapaHand: React.FC<{x: number; y: number; f: number; schieben?: number; s?: number; papier?: boolean; o?: number}> =
  ({x, y, f, schieben = 1, s, papier = false, o = 1}) => {
    const st = stift(papier);
    const kk = s ?? (LEITER_ANNAHME.sprosse / SPL) * 0.75;
    const sb = clamp01(schieben);
    const kipp = mix(-18, 4, sb) + Math.sin(f / 18) * 0.6;
    const finger = mix(-14, 0, sb);
    return (
      <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o}} width={1} height={1}>
        <g transform={`scale(${(Math.round(kk * 1000) / 1000).toString()}) rotate(${n1(kipp)} 120 0)`}>
          {/* Sakkoärmel und Manschette */}
          <Fl d="M 228 -52 L 900 -66 L 900 64 L 228 50 Z" c={st.fl(GR)} />
          <S d="M 900 -66 L 228 -52 M 228 50 L 900 64" w={6.5} c={st.li} k="phs" />
          <Fl d="M 164 -46 L 234 -50 L 234 48 L 164 40 Z" c={st.fl(PAP)} />
          <S d="M 164 -46 L 234 -50 L 234 48 L 164 40 Z" w={5} c={st.li} k="phm" />
          <circle cx={198} cy={0} r={6} fill={st.li} />
          {/* Hand von der Daumenseite: Zeigefinger vorn (Nagel, zwei Gelenkfalten), Mittelfinger dahinter, Daumen unten */}
          <g transform={`translate(18 ${n1(finger * 0.3)}) rotate(${n1(finger * 0.6)} 150 0)`}>
            <Fl d="M 20 -18 C 22 -32 36 -36 66 -36 L 150 -42 L 150 -20 Z" c={st.fl(PAP)} />
            <S d="M 20 -18 C 22 -32 36 -36 66 -36 L 110 -38" w={4.4} c={st.li} k="phmf" />
            <Fl d="M 150 -40 C 120 -42 96 -36 80 -30 C 60 -26 30 -24 14 -20 C 2 -18 -4 -8 0 2 C 4 10 14 12 26 10 C 44 8 60 10 74 14 C 64 22 56 30 50 38 C 46 46 52 52 62 48 C 80 40 100 34 118 34 C 132 34 144 30 150 26 Z" c={st.fl(PAP)} />
            <S d="M 150 -40 C 120 -42 96 -36 80 -30 C 60 -26 30 -24 14 -20 C 2 -18 -4 -8 0 2 C 4 10 14 12 26 10 C 44 8 60 10 74 14 C 64 22 56 30 50 38 C 46 46 52 52 62 48 C 80 40 100 34 118 34 C 132 34 144 30 150 26" w={6} c={st.li} k="phh" />
            <S d="M 4 -14 C 10 -17 17 -15 19 -9 M 36 -22 C 38 -16 38 -10 36 -4 M 60 -26 C 62 -20 62 -14 60 -8 M 52 41 C 54 45 58 46 61 43 M 96 -34 C 92 -26 92 -18 96 -12" w={2.4} c={st.li} k="phf" />
          </g>
        </g>
      </svg>
    );
  };

/**
 * Zwei Paar Hände halten die Leiter unten an den Holmen: links Mama (Strickärmel, Ring), rechts Papa (Hemd, Armbanduhr).
 * (x, y) = Leiterfuß Mitte; Hände greifen bei Sprosse 1 und 2. papier (Standard) = Papierlinien auf Rot.
 */
export const HaltendeHaende: React.FC<{x: number; y: number; f: number; papier?: boolean; o?: number} & LeiterMass> =
  ({x, y, f, papier = true, o, ...mass}) => {
    const {k, holm} = leiterLokal(mass);
    const st = stift(papier);
    const druck = 1 + 0.015 * Math.sin(f / 9);
    // Faust um einen senkrechten Holm (Holm bei x 0): Handrücken außen, vier Fingerglieder quer über dem Holm, Daumen oben.
    // Unterarm kommt schräg von unten außen. seite -1 = linker Holm (Arm nach links unten), 1 = rechter Holm.
    const faust = (hx: number, hy: number, seite: number, aermel: string, kk: string, extra?: React.ReactNode) => (
      <g key={kk} transform={`translate(${hx} ${hy}) scale(${-seite * druck} ${druck})`}>
        <Fl d="M -40 44 L -230 400 L -130 430 L 20 60 Z" c={st.fl(aermel === 'strick' ? GR : PAP)} />
        <S d="M -40 44 L -230 400 M 20 60 L -130 430" w={6} c={st.li} k={kk + 'a'} />
        {aermel === 'strick'
          ? <S d="M -70 120 L -10 140 M -78 138 L -18 158 M -86 156 L -26 176" w={2.4} c={st.li} k={kk + 'rib'} />
          : <><S d="M -64 116 L 2 138 M -72 140 L -6 162" w={3.4} c={st.li} k={kk + 'man'} /><circle cx={-30} cy={140} r={4} fill={st.li} /></>}
        <Fl d="M -54 52 C -64 10 -56 -36 -32 -54 C -22 -60 -10 -58 -4 -50 L -4 50 C -18 62 -42 64 -54 52 Z" c={st.fl(PAP)} />
        <S d="M -54 52 C -64 10 -56 -36 -32 -54 C -22 -60 -10 -58 -4 -50" w={6} c={st.li} k={kk + 'h'} />
        {[-46, -22, 2, 26].map((y0, i) => (
          <g key={i}>
            <Fl d={`M -8 ${y0} L 16 ${y0} C 30 ${y0} 30 ${y0 + 22} 16 ${y0 + 22} L -8 ${y0 + 22} Z`} c={st.fl(PAP)} />
            <S d={`M -8 ${y0} L 16 ${y0} C 30 ${y0} 30 ${y0 + 22} 16 ${y0 + 22} L -8 ${y0 + 22}`} w={4.2} c={st.li} k={kk + 'f' + i} />
          </g>
        ))}
        <Fl d="M -36 -48 C -22 -72 10 -70 22 -56 C 26 -50 20 -44 12 -46 C 0 -50 -14 -46 -24 -38 Z" c={st.fl(PAP)} />
        <S d="M -36 -48 C -22 -72 10 -70 22 -56 C 26 -50 20 -44 12 -46 C 0 -50 -14 -46 -24 -38" w={4.6} c={st.li} k={kk + 'd'} />
        <S d="M 8 -62 C 14 -62 18 -58 18 -54" w={2.2} c={st.li} k={kk + 'dn'} />
        {extra}
      </g>
    );
    const ring = <><Fl d="M 4 -24 L 16 -24 L 16 0 L 4 0 Z" c={st.li} /><Fl d="M 10 -30 L 18 -38 L 26 -30 L 18 -22 Z" c={st.li} /><S d="M 10 -30 L 18 -38 L 26 -30 L 18 -22 Z" w={2.4} c={st.papier ? ROT : TU} k="hhrs" /></>;
    const uhr = <g><Fl d="M -54 72 L 8 92 L 0 118 L -62 98 Z" c={st.li} /><Fl d={ellD(-26, 94, 17)} c={st.fl(PAP)} /><S d={ellD(-26, 94, 17)} w={3.4} c={st.li} k="hhuhr" /><S d="M -26 94 L -26 84 M -26 94 L -18 98" w={2.2} c={st.li} k="hhuhr2" /></g>;
    const y1 = -sprossenH(1, leiterLokal(mass).ersteL) + 20, y2 = -sprossenH(2, leiterLokal(mass).ersteL) - 30;
    return (
      <Buehne x={x} y={y} k={k} o={o}>
        {faust(-holm, y2, -1, 'strick', 'hhm1', ring)}
        {faust(-holm, y1, -1, 'strick', 'hhm2')}
        {faust(holm, y2 + 26, 1, 'hemd', 'hhp1')}
        {faust(holm, y1 + 14, 1, 'hemd', 'hhp2', uhr)}
      </Buehne>
    );
  };

/**
 * Sechs Generationen über der Kassiererin (nr 1 bis 6, die Kassiererin zählt nicht mit), alle mit der Kletterbewegung.
 * nr 6 (Ururururenkelin) zieht sich mit ueber 0..1 über die Linie: linie = Höhe der Linie über dem Leiterfuß in Bildpunkten.
 */
export const Generationen: React.FC<{x: number; y: number; f: number; nr: number; stufe?: number; ueber?: number; linie?: number; papier?: boolean; o?: number} & LeiterMass> =
  ({x, y, f, nr, stufe = 2, ueber = 0, linie, papier, o, ...mass}) => {
    const {k, ersteL} = leiterLokal(mass);
    const look = GENERATIONEN[Math.max(0, Math.min(5, Math.round(nr) - 1))];
    let j = kletterPose(stufe, mass);
    if (nr >= 6 && ueber > 0) {
      const L = linie !== undefined ? linie / k : sprossenH(9, ersteL);
      const br = atem(f, 3.6, 0.2);
      const u0 = posiere([0, -(L - 640)], [-82, -(L - 1000)], [82, -(L - 1060)], [-150, -L], [150, -L], 1, 1);
      const u1 = posiere([0, -(L - 300)], [-70, -(L - 560)], [90, -(L - 620)], [-190, -L], [190, -L], 1, 1);
      const u2 = {...posiere([0, -(L + 60) - br], [-150, -L], [80, -(L - 250)], [-210, -L], [210, -L], 1, 1)};
      u2.knieL = [-130, -(L + 40)];
      const start = mixG(j, u0, smooth(ueber / 0.2));
      j = ueber < 0.2 ? start : ueber < 0.6 ? mixG(u0, u1, geste((ueber - 0.2) / 0.4)) : mixG(u1, u2, smooth((ueber - 0.6) / 0.4));
    }
    return <Buehne x={x} y={y} k={k} o={o}><RueckenFigur j={j} look={look} papier={papier} k={'gen' + nr} /></Buehne>;
  };
