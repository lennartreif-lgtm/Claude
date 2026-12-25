import React from 'react';
import {getLength, getPointAtLength} from '@remotion/paths';
import {noise2D} from '@remotion/noise';

// REALFIGUREN: Figuren nach Modell, CI 2.0, Licht immer von links oben. Übungsblätter: src/uebung/realfiguren.tsx
// Teile: DuReal, MannKapuze (kapuze={false} = dieselbe Person im Hemd), RueckenReal, HandReal. Einzeln: DuKopf, MannKopf, Hand3 mit HAND_POSEN.
// Ursprung der Figuren = Augenhöhe auf der Kopfachse. Bei s = 1 ist der Kopf rund 250 hoch, der Pullover endet bei y 760, hängende Hände bei y 1070, die Sohle (nur von hinten) bei y 1765.
// Körpermaße stehen in MASS (Kopfhöhen ab Scheitel). Dort ändern, nie an einzelnen Figuren. Kontrolle: Übungsblatt masse mit Raster
// Gefühl:   ausdruck, nach + uebergang (0..1) mischt zum zweiten Ausdruck. Die Haltung passt sich an, haltung setzt sie fest.
// Bewegung: arm 0 = Arme hängen, 1 = Haltung erreicht · blick [0,0] = Betrachter, [1,0] = 45 Grad nach rechts · blink, sprich 0..1 · f = Bild (Atem)
// Kopf:     dreh bei DuReal 15..34 Grad (wird begrenzt, Haar nur für rechts gebaut), bei MannKapuze -26..35, im Hemd 0..35. nick in Grad. Der Rumpf dreht mit
// HandReal: art 'foto' (Ursprung Fotomitte, Bild über foto), 'zeigt' (Ursprung Fingerspitze), 'faust' (Ursprung Handgelenk) · auf 0..1 (foto: Daumen hebt ab, zeigt: Finger zieht ein, faust: Hand öffnet) · lang = Ärmellänge
// Neue Armhaltung: Eintrag in DU_HALTUNG. v = Richtung der Finger, n = Richtung des Handrückens, z zeigt zum Betrachter.
// Prüfen:   Zwischenstände 0,35 und 0,65 immer rendern, dort liegen die Fehler.

const PAP = '#F3EEE4', TU = '#1B1916', GR = '#8E877C', ROT = '#C8372D';
type Pt = [number, number];
type V = [number, number, number];
const n1 = (v: number) => (Math.round(v * 10) / 10).toString();
const P = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const nrm = (a: Pt): Pt => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const perp = (a: Pt): Pt => [-a[1], a[0]];
const c01 = (t: number) => Math.max(0, Math.min(1, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixP = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const smooth = (t: number) => { const u = c01(t); return u * u * (3 - 2 * u); };
const RAD = Math.PI / 180;
const atem = (f: number, periode = 4.2, versatz = 0) => Math.sin(((f / 30 + versatz) * 2 * Math.PI) / periode);
const blinzeln = (f: number, versatz = 0) => { const k = (((f + versatz) % 104) + 104) % 104; return k < 6 ? Math.sin((Math.PI * k) / 6) : 0; };

// ---------- Werkzeug ----------
// Weiche Kurve durch Punkte (Catmull-Rom als Bézier). span < 1 zieht die Kurve straffer.
const K = (pts: Pt[], zu = false, span = 1) => {
  const n = pts.length;
  const g = (i: number) => (zu ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${P(pts[0])}`;
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    d += ` C ${P(add(b, mul(sub(c, a), span / 6)))} ${P(sub(c, mul(sub(e, b), span / 6)))} ${P(c)}`;
  }
  return zu ? d + ' Z' : d;
};
// Federzug: Tuschelinie mit Druckverlauf. w = Breite an der dicksten Stelle, a und e = Anteil am Anfang und Ende, m = Lage der dicksten Stelle.
const ZUEGE = new Map<string, string>();
const federzug = (d: string, w: number, a: number, e: number, m: number, k: string) => {
  const key = [d, w.toFixed(2), a, e, m, k].join('|');
  const hit = ZUEGE.get(key);
  if (hit !== undefined) return hit;
  let out = '';
  for (const teil of d.split(/(?=M)/).map((s) => s.trim()).filter((s) => s.length > 3)) {
    const L = getLength(teil);
    if (!(L > 0.5)) continue;
    const n = Math.max(4, Math.min(160, Math.ceil(L / Math.max(2.5, w * 0.7))));
    const pt: Pt[] = [];
    for (let i = 0; i <= n; i++) { const q = getPointAtLength(teil, (i / n) * L); if (q) pt.push([q.x, q.y]); }
    const l: Pt[] = [], r: Pt[] = [];
    let wEnde = 0, wAnf = 0;
    pt.forEach((p, i) => {
      const u = i / (pt.length - 1);
      const t = nrm(sub(pt[Math.min(pt.length - 1, i + 1)], pt[Math.max(0, i - 1)]));
      const f = u < m ? mix(a, 1, Math.sin(((u / m) * Math.PI) / 2)) : mix(e, 1, Math.sin((((1 - u) / (1 - m)) * Math.PI) / 2));
      const h = Math.max(0.35, (w / 2) * f * (1 + 0.1 * noise2D(k, u * 4 + L * 0.001, 0)));
      if (i === 0) wAnf = h;
      wEnde = h;
      l.push(add(p, mul(perp(t), h))); r.push(sub(p, mul(perp(t), h)));
    });
    r.reverse();
    out += `M ${P(l[0])} ${l.slice(1).map((p) => 'L ' + P(p)).join(' ')} A ${n1(wEnde)} ${n1(wEnde)} 0 0 0 ${P(r[0])} ${r.slice(1).map((p) => 'L ' + P(p)).join(' ')} A ${n1(wAnf)} ${n1(wAnf)} 0 0 0 ${P(l[0])} Z `;
  }
  if (ZUEGE.size > 6000) ZUEGE.clear();
  ZUEGE.set(key, out);
  return out;
};
const feder = (s: number) => Math.min(1.25, Math.max(s, 0.6, Math.min(0.8, s * 1.6))) / Math.max(0.2, s);
export const Feder = React.createContext(1); // Strichfaktor: die Linie bleibt im Bild gleich stark, auch wenn die Figur klein steht
const Z: React.FC<{d: string; w?: number; a?: number; e?: number; m?: number; c?: string; k?: string}> = ({d, w = 7, a = 0.45, e = 0.3, m = 0.5, c = TU, k = 'z'}) => {
  const q = React.useContext(Feder);
  return d ? <path d={federzug(d, w * q, a, e, m, k)} fill={c} /> : null;
};
// LAVUR. Licht als Wert: von = Richtung, aus der es kommt (Bild, y nach unten), schatten 0..1 Stärke der Wäsche, nacht 0..1 taucht alle Flächen in Tusche,
// kante 0..1 lässt an der Lichtseite einen Saum aus Papier stehen. Ohne Provider bleibt alles wie bisher (nur Strich)
export type LichtWert = {von: Pt; schatten: number; nacht: number; kante: number};
export const Licht = React.createContext<LichtWert | null>(null);
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const hexMix = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * c01(t)).toString(16).padStart(2, '0')).join(''); };
const tonVon = (c: string, l: LichtWert | null) => (l ? hexMix(c, TU, l.nacht * 0.66) : c);
// Fläche mit Wäsche in zwei Tonstufen: dieselbe Form, zum Licht hin versetzt, spart die helle Seite aus. Der dunkle Saum ist der Pigmentrand
export const Lasur: React.FC<{d: string | string[]; c?: string; off?: number; fein?: boolean}> = ({d, c = PAP, off = 6, fein}) => {
  const l = React.useContext(Licht), id = 'la' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), ds = Array.isArray(d) ? d : [d], pf = ds.map((x, i) => <path key={i} d={x} />);
  if (!l || off <= 0 || c === TU) return <g fill={tonVon(c, l)}>{pf}</g>;
  const u = nrm(l.von), c1 = tonVon(c, l), s = l.schatten, zu = (k: number) => `translate(${n1(u[0] * off * k)} ${n1(u[1] * off * k)})`;
  // Rand und Füllung getrennt, damit überlappende Teile (Glieder, Ärmel) innen keine Kante zeigen
  const lage = (f: string, st: string | null, tr: string) => <>{st && <g fill={st} stroke={st} strokeWidth={2.2} transform={tr}>{pf}</g>}<g fill={f} transform={tr}>{pf}</g></>;
  if (l.kante > 0.02) return <g><clipPath id={id}>{pf}</clipPath><g clipPath={`url(#${id})`}><g fill={hexMix(c1, c, l.kante)}>{pf}</g>{lage(c1, null, zu(-0.5 * l.kante - 0.08))}</g></g>;
  if (s < 0.02) return <g fill={c1}>{pf}</g>;
  return <g><clipPath id={id}>{pf}</clipPath><g clipPath={`url(#${id})`}><g fill={hexMix(c1, TU, (fein ? 0.24 : 0.42) * s)}>{pf}</g>{!fein && lage(hexMix(c1, TU, 0.22 * s), hexMix(c1, TU, 0.46 * s), zu(0.55))}{lage(c1, hexMix(c1, TU, 0.32 * s), zu(fein ? 1 : 1.35))}</g></g>;
};
// Wäsche als freie Form: ein Ton über allem, was darunter liegt, mit Pigmentrand
export const Wasch: React.FC<{d: string; t?: number; rand?: number}> = ({d, t = 0.17, rand = 0.1}) => { const l = React.useContext(Licht); return l && l.schatten > 0.02 && d ? <path d={d} fill={TU} fillOpacity={t * l.schatten} stroke={TU} strokeOpacity={rand * l.schatten} strokeWidth={1.2} strokeLinejoin="round" /> : null; };
const Fl: React.FC<{d: string; c?: string}> = ({d, c = PAP}) => <path d={d} fill={tonVon(c, React.useContext(Licht))} />;
// Schraffur, die der Form folgt: Striche zwischen zwei Leitkurven, ungleich lang
const schraff = (a: Pt[], b: Pt[], n: number, k: string) => {
  const da = K(a), db = K(b), la = getLength(da), lb = getLength(db);
  let d = '';
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const A = getPointAtLength(da, u * la), B = getPointAtLength(db, u * lb);
    if (!A || !B) continue;
    const kurz = 0.72 + 0.28 * noise2D(k, i * 0.9, 1);
    d += `M ${P([A.x, A.y])} L ${P(mixP([A.x, A.y], [B.x, B.y], kurz))} `;
  }
  return d;
};

// =====================================================================================================
// KOPF ALS KÖRPER. Alle Merkmale liegen als Raumpunkte am Schädel und werden mit dreh und nick auf das Blatt projiziert.
// Darum verkürzt sich das ferne Auge von selbst, und Braue, Nase, Mund und Kinn bleiben auf einer Achse.
// 1 mm = 1,087 Einheiten, Kopf 250 hoch, y 0 = Augen, z nach vorn, z 0 = Ohröffnung.
// =====================================================================================================
type Blickwinkel = {dreh: number; nick: number; ver?: (v: V) => V}; // ver verformt den Schädel samt Zügen und Haar, etwa zum Kind
const raum = (v0: V, w: Blickwinkel): V => {
  const v = w.ver ? w.ver(v0) : v0;
  const c = Math.cos(w.dreh * RAD), s = Math.sin(w.dreh * RAD), cn = Math.cos(w.nick * RAD), sn = Math.sin(w.nick * RAD);
  const x = v[0] * c + v[2] * s, z = -v[0] * s + v[2] * c;
  return [x, v[1] * cn + z * sn, z * cn - v[1] * sn];
};
const bild = (v: V, w: Blickwinkel): Pt => { const q = raum(v, w); return [q[0], q[1]]; };
const spiegel = (v: V, s: number): V => [v[0] * s, v[1], v[2]];
const lin3 = (a: V, b: V, t: number): V => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
// Catmull-Rom im Raum
const cr = (p: number[], t: number) => { const [a, b, c, d] = p; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
const kurveAn = (pts: V[], u: number): V => {
  const n = pts.length - 1, x = Math.max(0, Math.min(n - 1e-6, u * n)), i = Math.floor(x), t = x - i, g = (j: number) => pts[Math.max(0, Math.min(n, j))];
  return [0, 1, 2].map((k) => cr([g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]], t)) as V;
};
// Halbe Querschnitte des Gesichts: Höhe, dann Punkte (x, z) von der Mitte bis zum Ohr
type Schnitt = [number, Pt[]];
const GESICHT: Schnitt[] = [
  [-100, [[0, 66], [15, 65], [30, 60], [44, 50], [56, 34], [64, 10], [64, -15]]],
  [-80, [[0, 83], [16, 82], [32, 76], [47, 63], [59, 44], [68, 12], [70, -15]]],
  [-55, [[0, 91], [16, 90], [33, 85], [49, 71], [61, 48], [71, 14], [74, -15]]],
  [-32, [[0, 94], [16, 93], [34, 89], [51, 75], [62, 49], [70, 15], [75, -15]]],
  [-18, [[0, 92], [16, 90], [34, 87], [52, 74], [62, 48], [70, 15], [75, -15]]],
  [-4, [[0, 86], [14, 79], [33, 76], [49, 66], [61, 47], [70, 16], [75, -12]]],
  [10, [[0, 88], [14, 80], [33, 79], [51, 70], [65, 50], [73, 18], [74, -10]]],
  [24, [[0, 90], [15, 85], [34, 84], [53, 73], [68, 51], [73, 18], [73, -10]]],
  [40, [[0, 92], [16, 89], [35, 84], [52, 69], [65, 45], [70, 14], [70, -8]]],
  [56, [[0, 96], [16, 92], [33, 83], [48, 65], [60, 39], [66, 8], [66, -8]]],
  [72, [[0, 98], [15, 95], [30, 84], [44, 63], [56, 35], [63, 6], [63, -8]]],
  [86, [[0, 94], [14, 91], [28, 81], [41, 60], [53, 32], [60, 8], [60, -4]]],
  [100, [[0, 92], [13, 90], [26, 80], [38, 60], [49, 38], [54, 25], [54, 17]]],
  [112, [[0, 91], [12, 88], [23, 78], [32, 64], [37, 53], [38, 47], [38, 43]]],
  [122, [[0, 85], [10, 82], [19, 74], [24, 66], [26, 61], [27, 57], [27, 54]]],
  [128, [[0, 72], [6, 71], [11, 68], [14, 64], [15, 61], [16, 58], [16, 56]]],
];
type Form = (y: number, u: number) => V; // u 0 = Mitte, 1 = Ohr, negativ = linke Bildhälfte
const form = (sch: Schnitt[], ver: (v: V) => V = (v) => v): Form => (y, u) => {
  let i = 0;
  while (i < sch.length - 2 && sch[i + 1][0] < y) i++;
  const t = c01((y - sch[i][0]) / (sch[i + 1][0] - sch[i][0]));
  const g = (j: number) => { const q = sch[Math.max(0, Math.min(sch.length - 1, j))][1]; return kurveAn(q.map((p): V => [p[0], 0, p[1]]), Math.abs(u)); };
  const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
  return ver([Math.sign(u || 1) * cr([a[0], b[0], c[0], d[0]], t), y, cr([a[2], b[2], c[2], d[2]], t)]);
};
// Umriss einer Form auf einer Seite (seite 1 = rechts im Bild)
const rand = (F: Form, w: Blickwinkel, ys: number[], seite: 1 | -1, von = -1, bis = 1): Pt[] => ys.map((y) => {
  let best: Pt | null = null;
  for (let i = 0; i <= 40; i++) { const q = bild(F(y, mix(von, bis, i / 40)), w); if (!best || q[0] * seite > best[0] * seite) best = q; }
  return best as Pt;
});
// LICHT von links oben vorn, für alle Formen gleich
const LICHT: V = [-0.56, -0.6, 0.57];
// Schraffur nach dem Licht: Linien laufen über die Form, gezogen wird nur, wo sie im Schatten liegt. Breite wächst mit der Dunkelheit.
const lichtSchraff = (F: Form, w: Blickwinkel, linie: (i: number) => (t: number) => [number, number], n: number, grenze: number): string => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const L = linie(i); let lauf: Pt[] = [];
    const ende = () => { if (lauf.length > 2) d += K(lauf.filter((_, j) => j % 2 === 0 || j === lauf.length - 1)) + ' '; lauf = []; };
    for (let j = 0; j <= 30; j++) {
      const [y, u] = L(j / 30), e = 0.02;
      const p = raum(F(y, u), w), a = raum(F(y, u + e), w), b = raum(F(y + 1.5, u), w);
      const A: V = [a[0] - p[0], a[1] - p[1], a[2] - p[2]], B: V = [b[0] - p[0], b[1] - p[1], b[2] - p[2]];
      let N: V = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
      const l = Math.hypot(...N) || 1; N = [N[0] / l, N[1] / l, N[2] / l];
      const hell = N[0] * LICHT[0] + N[1] * LICHT[1] + N[2] * LICHT[2];
      if (N[2] > 0.06 && hell < grenze + 0.1 * noise2D('ls', i * 0.7, 0)) lauf.push([p[0], p[1]]); else ende();
    }
    ende();
  }
  return d;
};

export type AusdruckReal = 'selbstsicher' | 'ertappt' | 'zoegernd' | 'nachdenklich' | 'neutral' | 'freundlich' | 'laechelt' | 'genervt' | 'schmollt' | 'ruhig' | 'weich' | 'warm' | 'getroffen' | 'abschied' | 'lacht' | 'gequaelt' | 'leer' | 'feige' | 'schnappschuss' | 'frech';
type Miene = {zahn?: number; bi: number; bm: number; ba: number; lid: number; unter: number; mn: number; mf: number; press: number; spitz: number; auf: number; wange: number; zorn: number; stirn: number; nick: number; dreh: number; roll: number; schulter: number; einseit: number};
// bi, bm, ba Braue innen, Mitte, außen (minus = höher) · lid Öffnung oben · unter Unterlid hoch · mn, mf Mundwinkel nah, fern (minus = höher)
// press Lippen schmal · spitz Mund schmaler · auf Kiefer · einseit hebt nur die nahe Braue · nick, dreh, roll Kopf in Grad · schulter hochgezogen
const MIENE: Record<AusdruckReal, Miene> = {
  neutral: {bi: 0, bm: 0, ba: 0, lid: 1, unter: 0, mn: 0, mf: 0, press: 0, spitz: 0, auf: 0, wange: 0, zorn: 0, stirn: 0, nick: 0, dreh: 0, roll: 0, schulter: 0, einseit: 0},
  freundlich: {bi: -1, bm: -2, ba: 0, lid: 0.92, unter: 0.45, mn: -5, mf: -5, press: 0, spitz: -0.25, auf: 0, wange: 0.7, zorn: 0, stirn: 0, nick: 0, dreh: 0, roll: 0, schulter: 0, einseit: 0},
  selbstsicher: {bi: -2, bm: -3, ba: 0, lid: 1, unter: 0.45, mn: -8, mf: -8, press: 0, spitz: -0.32, auf: 0, wange: 0.55, zorn: 0, stirn: 0, nick: -4, dreh: 0, roll: -1.5, schulter: -0.25, einseit: 0},
  ertappt: {bi: -13, bm: -13, ba: -4, lid: 1.75, unter: -0.45, mn: 4, mf: 3, press: 0.1, spitz: 0.45, auf: 0.42, wange: 0, zorn: 0, stirn: 1, nick: 3, dreh: -4, roll: 2, schulter: 1, einseit: 0},
  zoegernd: {bi: -10, bm: -3, ba: 4, lid: 0.95, unter: 0.15, mn: 4, mf: 0, press: 0.35, spitz: 0.15, auf: 0, wange: 0, zorn: 0.5, stirn: 0.6, nick: 6, dreh: 0, roll: 5, schulter: 0.4, einseit: 0},
  nachdenklich: {bi: 2, bm: 0, ba: 0, lid: 0.92, unter: 0.1, mn: 1, mf: 1, press: 0.3, spitz: 0.2, auf: 0, wange: 0, zorn: 0.35, stirn: 0, nick: 2, dreh: 0, roll: 5, schulter: 0, einseit: 0.35},
  laechelt: {bi: -3, bm: -4, ba: 0, lid: 0.95, unter: 0.5, mn: -9, mf: -9, press: 0, spitz: -0.42, auf: 0.1, wange: 0.8, zorn: 0, stirn: 0, nick: -2, dreh: 0, roll: 2, schulter: 0, einseit: 0},
  genervt: {bi: 6, bm: 4, ba: -1, lid: 0.62, unter: 0.35, mn: 4, mf: 3, press: 0.55, spitz: 0.12, auf: 0, wange: 0, zorn: 0.55, stirn: 0, nick: 2, dreh: 0, roll: -2, schulter: 0, einseit: 0},
  schmollt: {bi: 7, bm: 4, ba: 1, lid: 0.74, unter: 0.2, mn: 6, mf: 6, press: -0.25, spitz: 0.55, auf: 0, wange: 0, zorn: 0.4, stirn: 0, nick: 7, dreh: 0, roll: -4, schulter: 0.55, einseit: 0},
  ruhig: {bi: 0, bm: 0, ba: 0, lid: 0.93, unter: 0.05, mn: 0, mf: 0, press: 0.12, spitz: 0, auf: 0, wange: 0, zorn: 0, stirn: 0, nick: 1, dreh: 0, roll: 0, schulter: 0, einseit: 0},
  weich: {bi: -8, bm: -1, ba: 4, lid: 0.8, unter: 0.42, mn: 2.5, mf: 2, press: 0.42, spitz: 0.1, auf: 0, wange: 0, zorn: 0.16, stirn: 0.35, nick: 4, dreh: 0, roll: -3, schulter: -0.1, einseit: 0},
  warm: {bi: -4, bm: -3, ba: 1, lid: 0.86, unter: 0.55, mn: -7, mf: -7, press: 0, spitz: -0.25, auf: 0, wange: 0.7, zorn: 0, stirn: 0, nick: 2, dreh: 0, roll: 3, schulter: 0, einseit: 0},
  getroffen: {bi: -9, bm: -2, ba: 4, lid: 1.08, unter: 0.05, mn: 1.5, mf: 1, press: 0.3, spitz: 0.12, auf: 0, wange: 0, zorn: 0, stirn: 0.4, nick: 1, dreh: 0, roll: 1, schulter: 0, einseit: 0},
  // Paket 39: lautes Lachen, aufgesetztes Lachen, danach, und das Lachen, das stecken bleibt. zahn 0..1 zeigt die obere Zahnreihe
  lacht: {bi: -3, bm: -8, ba: -3, lid: 0.6, unter: 0.95, mn: -13, mf: -13, press: 0, spitz: -0.62, auf: 1.75, wange: 1.15, zorn: 0, stirn: 0, nick: -7, dreh: 0, roll: 3, schulter: 0.4, einseit: 0, zahn: 1},
  gequaelt: {bi: -11, bm: -2, ba: 4, lid: 0.95, unter: 0.25, mn: -8, mf: -7, press: 0, spitz: -0.42, auf: 0.42, wange: 0.45, zorn: 0, stirn: 0.45, nick: 2, dreh: 0, roll: 0, schulter: 0.75, einseit: 0, zahn: 1.5},
  schnappschuss: {bi: -13, bm: -15, ba: -7, lid: 0.42, unter: 0.35, mn: 7, mf: -5, press: 0, spitz: -0.05, auf: 1.25, wange: 0.5, zorn: 0, stirn: 0.8, nick: -5, dreh: 0, roll: 7, schulter: 0.6, einseit: 0, zahn: 1},
  // Paket 40: freches Grinsen, ein Mundwinkel hoch, Lider halb zu
  frech: {bi: -3, bm: -6, ba: -2, lid: 0.86, unter: 0.4, mn: -5, mf: -11, press: 0, spitz: -0.2, auf: 0.1, wange: 0.35, zorn: 0, stirn: 0, nick: 5, dreh: -3, roll: -5, schulter: 0.2, einseit: 0.8},
  leer: {bi: -7, bm: 1, ba: 4, lid: 0.66, unter: 0.1, mn: 3.5, mf: 3.5, press: 0.2, spitz: 0.1, auf: 0, wange: 0, zorn: 0, stirn: 0.15, nick: 6, dreh: 0, roll: -2, schulter: -0.1, einseit: 0},
  feige: {bi: -13, bm: -10, ba: -2, lid: 1.5, unter: -0.1, mn: -5, mf: 3, press: 0, spitz: -0.15, auf: 0.55, wange: 0.2, zorn: 0, stirn: 1, nick: 3, dreh: 0, roll: -3, schulter: 1, einseit: 0, zahn: 1},
  abschied: {bi: -9, bm: -3, ba: 4, lid: 0.84, unter: 0.6, mn: -6, mf: -6, press: 0.2, spitz: -0.18, auf: 0, wange: 0.6, zorn: 0, stirn: 0.25, nick: 3, dreh: 0, roll: 5, schulter: 0, einseit: 0},
};
const mischM = (a: Miene, b: Miene, t: number): Miene => Object.fromEntries((Object.keys({...a, ...b}) as (keyof Miene)[]).map((s) => [s, mix(a[s] ?? 0, b[s] ?? 0, t)])) as Miene;

// Auge als Kugel im Schädel, Lider als Kurven auf der Kugel. blickG = Blick in Grad im Kopf (x nach rechts, y nach unten)
const Auge: React.FC<{s: 1 | -1; w: Blickwinkel; g: Miene; blickG: Pt; blink: number; gross?: number; detail?: number; wimper?: number; rund?: number; k: string}> = ({s, w, g, blickG, blink, gross = 1, detail = 0, wimper = 0, rund = 0, k}) => { // rund 0..1: Kinderauge, höher als breit gebaut, feine Linie
  const id = 'au' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const M: V = [33.5 * s, 1, 67.5], R = 16 * gross;
  const kugel = (ax: number, ay: number, r = R): V => [M[0] + r * Math.sin(ax * RAD) * Math.cos(ay * RAD), M[1] + r * Math.sin(ay * RAD), M[2] + r * Math.cos(ax * RAD) * Math.cos(ay * RAD)];
  const breit = gross * (1 - 0.12 * rund), innen: V = [(33.5 - 16.9 * breit) * s, 4.4, 78], aussen: V = [(33.5 + 16.5 * breit) * s, 1.5, 66 - gross];
  const runter = c01(blickG[1] / 26), hoch = c01(-blickG[1] / 26);
  const ob = mix(-31 * g.lid + runter * 17 - hoch * 5, 13, blink), un = mix(19 - g.unter * 8 + runter * 5, 14, blink);
  const lidO: V[] = [innen, kugel(-34 * s, ob * mix(0.72, 0.9, rund) + 3 * (1 - rund)), kugel(-8 * s, ob), kugel(22 * s, ob * 0.93), kugel(48 * s, ob * mix(0.42, 0.68, rund)), aussen];
  const lidU: V[] = [innen, kugel(-32 * s, un * 0.62 + 2), kugel(-2 * s, un), kugel(28 * s, un * 0.95), kugel(50 * s, un * 0.45), aussen];
  const b = (v: V) => bild(v, w);
  const dO = K(lidO.map(b)), dU = K(lidU.map(b));
  const falte: V[] = [[19 * s, -4, 80], kugel(-30 * s, ob * 0.8 - 14, R + 2), kugel(-4 * s, ob - 15, R + 2), kugel(26 * s, ob * 0.95 - 13, R + 2), [51 * s, -5, 68]];
  const ax = Math.max(-40, Math.min(40, blickG[0])), ay = Math.max(-38, Math.min(26, blickG[1]));
  const kreis = (r: number, dx = 0, dy = 0) => K(Array.from({length: 12}, (_, i): Pt => { const t = (i / 12) * 2 * Math.PI; return b(kugel(ax + dx + r * Math.cos(t), ay + dy + r * Math.sin(t), R - 0.6)); }), true);
  const zu = blink > 0.82, naeh = raum([s, 0, 0], w)[2] < 0 ? 1 : 0.8; // fernes Auge mit feinerer Linie
  return (
    <g>
      <defs><clipPath id={id}><path d={`${dO} L ${K([...lidU].reverse().map(b)).slice(2)} Z`} /></clipPath></defs>
      {!zu && <>
        <g clipPath={`url(#${id})`}>
          <path d={kreis(29)} fill={TU} />
          <path d={kreis(29)} fill="none" stroke={TU} strokeWidth={1} />
          {/* Iris in der Großaufnahme: grauer Ring mit feinen Strahlen, Pupille, zweites kleines Licht */}
          {detail > 0.02 && <g opacity={detail}><path d={kreis(24)} fill={hexMix(GR, TU, 0.25)} /><path d={kreis(24, 3, 5)} fill={GR} /><path d={Array.from({length: 22}, (_, i) => { const t = (i / 22) * 2 * Math.PI + 0.1, l = 0.5 + 0.5 * noise2D('ir', i, s), p = (r: number) => b(kugel(ax + r * Math.cos(t), ay + r * Math.sin(t), R - 0.5)); return `M ${P(p(25))} L ${P(p(mix(17, 13, l)))}`; }).join(' ')} stroke={TU} strokeWidth={0.55} /><path d={kreis(12)} fill={TU} /></g>}
          <path d={kreis(8.5, -11, -12 + Math.min(15, Math.max(0, -blickG[1] - 5) * 0.8))} fill={PAP} />
          {detail > 0.02 && <path d={kreis(3.6, 12, 11)} fill={PAP} opacity={0.75 * detail} />}
          {/* Schlagschatten des Oberlids auf dem Augapfel */}
          <Z d={K(lidO.map((v) => add(b(v), [0.6, 1.9])))} w={mix(2.6, 1.6, rund)} a={0.2} e={0.5} k={k + 'sl'} />
        </g>
        <Z d={K(lidU.slice(1).map(b))} w={2.2 * naeh} a={0.15} e={0.7} m={0.75} k={k + 'u'} />
        <Z d={K([innen, [21 * s, 5.2, 79.5]].map((v) => b(v as V)))} w={1.6} a={0.6} e={0.3} k={k + 'tk'} />
      </>}
      <Z d={K(lidO.map(b))} w={mix(5, 3.9, rund) * naeh} a={0.3} e={0.55} m={0.62} k={k + 'o'} />
      {wimper > 0 && <Z d={[0.52, 0.66, 0.8, 0.92].map((u, i) => { const q = kurveAn(lidO, u), r0 = b(q), r1 = b([q[0] + s * (1.5 + i * 1.6), q[1] - 4.2 + i * 0.5, q[2] + 2]); return `M ${P(r0)} L ${P(r1)}`; }).join(' ')} w={2.2 * wimper} a={0.9} e={0.05} m={0.1} k={k + 'wi'} />}
      <Z d={K(falte.map(b))} w={mix(2, 1.3, rund) * naeh} a={0.15} e={0.4} m={0.6} k={k + 'f'} />
    </g>
  );
};
const Braue: React.FC<{s: 1 | -1; w: Blickwinkel; g: Miene; nah: number; dicht: number; k: string}> = ({s, w, g, nah, dicht, k}) => {
  const h = g.einseit * nah * -6;
  const v: V[] = [[11 * s, -17 + g.bi, 91], [20 * s, -21 + g.bi * 0.8 + g.bm * 0.2 + h * 0.5, 91], [32 * s, -26 + g.bm + h, 88], [43 * s, -27 + g.bm * 0.6 + g.ba * 0.4 + h, 80], [56 * s, -18 + g.ba + h * 0.5, 66]];
  const mitte = v.map((q) => bild(q, w));
  const dick = [4, 6.2, 5.6, 4.2, 0.6].map((d) => d * dicht);
  const ob = mitte.map((p, i): Pt => [p[0], p[1] - dick[i] * 0.55]), un = mitte.map((p, i): Pt => [p[0], p[1] + dick[i] * 0.5]);
  // einzelne Haare am Rand, damit die Braue wächst statt aufgeklebt zu sein
  let haar = '';
  const L = K(mitte), l = getLength(L);
  for (let i = 0; i < 13; i++) {
    const u = 0.02 + i * 0.07, q = getPointAtLength(L, u * l), q2 = getPointAtLength(L, Math.min(l, u * l + 6)); if (!q || !q2) continue;
    const t = nrm([q2.x - q.x, q2.y - q.y]), dk = 5 * dicht * (1 - u * 0.6);
    haar += `M ${P([q.x - t[0] * 2, q.y + dk * 0.62])} L ${P([q.x + t[0] * mix(3, 9, u), q.y - dk * mix(1.15, 0.55, u) + t[1] * 5])} `;
  }
  return <g><Fl d={`${K(ob)} L ${K([...un].reverse()).slice(2)} Z`} c={TU} /><Z d={haar} w={2} a={0.8} e={0.1} m={0.2} k={k} /></g>;
};

type GesichtProps = {w: Blickwinkel; g: Miene; blickG: Pt; blink: number; sprich: number; bart?: boolean; brauen?: number; jung?: boolean; gross?: number; detail?: number; wimper?: number; falten?: number; lippe?: number; glatt?: number; schmoll?: number; k: string}; // gross Augengröße · detail Iris 0..1 · falten Alter 0..1 · lippe Tonwert der Lippen
const NASE: V[] = [[0, -12, 88], [0, 0, 91], [0, 12, 99], [0, 26, 108], [0, 36, 115], [0, 42, 117], [0, 48, 112], [0, 51, 101]];
// Nase, Mund, Augen, Brauen. Kontur und Schatten kommen aus der Form des Kopfes
const Zuege: React.FC<GesichtProps> = ({w, g, blickG, blink, sprich, bart, brauen = 1, jung, gross, detail = 0, wimper = 0, falten = 0, lippe = 0, glatt = 0, schmoll = 0, k}) => {
  const b = (x: number, y: number, z: number) => bild([x, y, z], w);
  const sn = Math.sin(w.dreh * RAD), as = Math.abs(sn), fern: 1 | -1 = sn >= 0 ? 1 : -1, nah: 1 | -1 = fern === 1 ? -1 : 1;
  const F = fern;
  const auf = Math.max(g.auf, sprich) * 13;
  const seit = smooth((as - 0.12) / 0.3); // ab etwa 10 Grad zeigt der Nasenrücken seine ferne Kante
  const ruecken = K([b(9 * F, -19 + g.bi * 0.5, 91), b(7 * F, -8, 86), b(5.5 * F, 3, 89), b(6 * F, 14, 97), b(6.5 * F, 26, 104.5), b(7.5 * F, 34, 111)]);
  const spitze = K([b(7.5 * F, 33, 111), b(9.5 * F, 39, 111), b(8 * F, 45, 110.5), b(2 * F, 49.5, 110), b(-4 * F, 52.5, 106)]);
  const fluegel = (s: number) => K([b(14 * s, 34, 93), b(17.8 * s, 39, 89), b(18.4 * s, 45.5, 87.5), b(14.5 * s, 50.5, 92), b(10.5 * s, 49, 97)]);
  const loch = (s: number) => `M ${P(b(13 * s, 50, 95))} Q ${P(b(9.5 * s, 46.8, 101))} ${P(b(4.8 * s, 50, 104))} Q ${P(b(9 * s, 51.5, 99))} ${P(b(13 * s, 50, 95))} Z`;
  // Mund
  const br = 26 * (1 - g.spitz * 0.35) - auf * 0.25;
  const wi = (s: number) => (s === nah ? g.mn : g.mf);
  const ecke = (s: number): Pt => b(br * s, 77 + wi(s), 82 - (1 - br / 26) * -6);
  const mitteO = [b(br * 0.55 * nah, 76 + wi(nah) * 0.35 - auf * 0.1, 93), b(6 * nah, 74.8 - auf * 0.15, 98.5), b(0, 76.6 - auf * 0.15, 99), b(6 * fern, 74.8 - auf * 0.15, 98.5), b(br * 0.55 * fern, 76 + wi(fern) * 0.35 - auf * 0.1, 93)];
  const spalt = [ecke(nah), ...mitteO, ecke(fern)];
  const voll = 1 - g.press * 0.55;
  const oberK = [ecke(nah), b(br * 0.6 * nah, 76 - 5.5 * voll + wi(nah) * 0.45, 92), b(5 * nah, 76 - 9 * voll, 98), b(0, 76 - 7.2 * voll, 98.5), b(5 * fern, 76 - 9 * voll, 98), b(br * 0.6 * fern, 76 - 5.5 * voll + wi(fern) * 0.45, 92), ecke(fern)];
  const sm = (y: number, z: number): [number, number] => [y + 3.4 * schmoll, z + 5 * schmoll]; const unterK = [b(br * 0.62 * nah, 82.5 * 1 + auf + wi(nah) * 0.3 - g.press * 2, 91), b(br * (0.3 + 0.04 * schmoll) * nah, ...sm(86.5 + auf - g.press * 3, 95.5)), b(0, ...sm(87.2 + auf - g.press * 3, 97)), b(br * (0.3 + 0.04 * schmoll) * fern, ...sm(86.5 + auf - g.press * 3, 95.5)), b(br * 0.62 * fern, 82.5 + auf + wi(fern) * 0.3 - g.press * 2, 91)];
  const mundInnen = `${K(spalt)} C ${P(b(br * 0.7 * fern, 78 + auf, 90))} ${P(b(br * 0.4 * fern, 78 + auf * 1.25, 95))} ${P(b(0, 78 + auf * 1.25, 97))} C ${P(b(br * 0.4 * nah, 78 + auf * 1.25, 95))} ${P(b(br * 0.7 * nah, 78 + auf, 90))} ${P(ecke(nah))} Z`;
  const naso = (s: number) => K([b(23 * s, 47, 88), b(31 * s + s * g.wange * 2, 56, 84), b(35 * s + s * g.wange * 2, 66 + wi(s) * 0.4, 79), b(34 * s, 74 + wi(s) * 0.6, 77)]);
  return (
    <g>
      <Auge s={-1} w={w} g={g} blickG={blickG} blink={blink} gross={gross ?? (jung ? 1.13 : 1)} detail={detail} wimper={wimper} rund={glatt} k={k + 'al'} />
      <Auge s={1} w={w} g={g} blickG={blickG} blink={blink} gross={(gross ?? (jung ? 1.13 : 1)) * (jung ? 1.018 : 1)} detail={detail} wimper={wimper} rund={glatt} k={k + 'ar'} />
      <Braue s={nah} w={w} g={g} nah={1} dicht={brauen} k={k + 'bn'} />
      <Braue s={fern} w={w} g={g} nah={0} dicht={brauen} k={k + 'bf'} />
      {g.zorn > 0.05 && <Z d={`${K([b(5 * nah, -22, 94), b(4 * nah, -14, 91), b(6 * nah, -8, 87)])} ${K([b(4 * fern, -21, 94), b(3 * fern, -14, 91)])}`} w={2.6 * g.zorn} a={0.2} e={0.2} k={k + 'zo'} />}
      {g.stirn > 0.05 && <Z d={[[-50, 34], [-61, 28], [-71, 20]].map(([y, br2], i) => K([b(-br2, y + 3, 84), b(-br2 * 0.4, y - 1 + i, 90), b(br2 * 0.3, y + 1, 90.5), b(br2, y + 3 - i, 84)])).join(' ')} w={2.4 * g.stirn} a={0.1} e={0.1} k={k + 'st'} />}
      {/* Nase */}
      <Z d={seit > 0.08 ? ruecken : ''} w={mix(1, 4.2, seit) * (1 - 0.42 * glatt)} a={0.75} e={0.35} m={0.2} k={k + 'nr'} />
      <Z d={spitze} w={mix(3.2, 4.8, seit)} a={0.4} e={0.35} m={0.45} k={k + 'ns'} />
      <Z d={fluegel(nah)} w={3.8} a={0.15} e={0.4} m={0.6} k={k + 'nf'} />
      {as < 0.45 && <Z d={fluegel(fern)} w={mix(4, 2, as / 0.45)} a={0.15} e={0.4} m={0.6} k={k + 'nf2'} />}
      {/* Schlagschatten der Nase auf die Oberlippe und der Lippe auf das Kinn, beide nach rechts unten */}
      {!bart && !jung && <Z d={schraff([b(-9, 53, 100), b(0, 53.5, 102), b(9, 52, 100), b(16, 50, 93)], [b(-3, 59, 97), b(5, 63, 99), b(13, 63, 96), b(21, 60, 88)], 9, k + 'ns1')} w={1.7} a={0.9} e={0.1} m={0.2} k={k + 'nsh'} />}
      {!bart && !jung && <Z d={schraff([b(-9, 89 + auf, 96), b(2, 89.5 + auf, 97), b(12, 88 + auf, 95)], [b(-4, 94 + auf, 93), b(6, 96 + auf, 93), b(16, 94 + auf, 90)], 8, k + 'us1')} w={1.6} a={0.9} e={0.1} m={0.2} k={k + 'ush'} />}
      {/* Augenhöhle zur Nase hin */}
      <Z d={schraff([b(8 * F, -14, 88), b(8 * F, -5, 85), b(8 * F, 3, 87)], [b(15 * F, -13, 87), b(14 * F, -6, 80), b(13 * F, 0, 80)], 6, k + 'ah1')} w={1.6 * seit * (1 - glatt)} a={0.9} e={0.1} m={0.2} k={k + 'ah'} />
      <Fl d={loch(nah)} c={TU} />{as < 0.55 && <Fl d={loch(fern)} c={TU} />}
      {/* Lippen als leichter Ton */}
      {lippe > 0 && <><path d={`${K(oberK)} L ${K([...spalt].reverse()).slice(2)} Z`} fill={TU} fillOpacity={0.3 * lippe} /><path d={`${K([ecke(nah), ...unterK, ecke(fern)])} Z`} fill={TU} fillOpacity={0.15 * lippe} /></>}
      {/* Alter in wenigen Linien: Lachfältchen, Tränenrinne, Mundwinkel */}
      {falten > 0 && [nah, fern].map((s, i) => (i && as > 0.62 ? null : <g key={s}>
        <Z d={[[-3, 5.5, -8], [1.5, 7, -1], [5, 5.5, 6]].map(([y, l, e]) => K([b(54 * s, y, 62), b((54 + l * 0.55) * s, y + e * 0.35, 57), b((54 + l) * s, y + e * 0.9, 51)])).join(' ')} w={1.7 * falten} a={0.6} e={0.05} m={0.2} k={k + 'kr' + s} />
        <Z d={K([b(20 * s, 14, 81), b(29 * s, 19, 81), b(40 * s, 18.5, 76)])} w={1.7 * falten} a={0.4} e={0.05} m={0.3} k={k + 'tr' + s} />
        <Z d={K([b((br + 4) * s, 82 + wi(s), 78), b((br + 6.5) * s, 89 + wi(s) * 0.5, 74), b((br + 5.5) * s, 95, 73)])} w={1.7 * falten} a={0.5} e={0.05} m={0.3} k={k + 'mk' + s} />
      </g>))}
      {/* Wangenfalten nur, wenn das Gesicht sie hat */}
      <Z d={jung && g.wange < 0.2 && !falten ? '' : naso(nah)} w={mix(1.7, 3.2, g.wange) * (jung ? 0.75 : 1)} a={0.35} e={0.05} m={0.35} k={k + 'na'} />
      {as < 0.5 && !(jung && g.wange < 0.2 && !falten) && <Z d={naso(fern)} w={mix(1.7, 3, g.wange)} a={0.35} e={0.05} m={0.35} k={k + 'na2'} />}
      {/* Mund */}
      {auf > 1.2 && <Fl d={mundInnen} c={TU} />}
      {auf > 1.2 && (g.zahn ?? 0) > 0.05 && (() => { const h = Math.min(9.5, auf * 0.62) * g.zahn!, sp = [ecke(nah), ...mitteO, ecke(fern)], q = mitteO.map((p, i) => add(p, [0, h * [0.75, 1, 1.05, 1, 0.75][i]])); return <>
        <Fl d={`${K(sp)} L ${K([...q].reverse()).slice(2)} Z`} c={PAP} />
        {auf > 12 && <Fl d={K([b(-13, 77 + auf * 1.1, 90), b(-6, 74 + auf * 0.86, 94), b(0, 75.5 + auf * 0.86, 95), b(6, 74 + auf * 0.86, 94), b(13, 77 + auf * 1.1, 90), b(0, 78.5 + auf * 1.2, 95)], true)} c={GR} />}
      </>; })()}
      {!bart && !jung && <Z d={schraff(oberK.slice(1, -1), mitteO, 13, k + 'ol')} w={1.5} a={0.6} e={0.5} k={k + 'olh'} />}
      <Z d={K(spalt)} w={4.8} a={0.45} e={0.45} m={0.5} k={k + 'mu'} />
      {!bart && <Z d={K(oberK)} w={1.7} a={0.1} e={0.1} m={0.5} k={k + 'lo'} />}
      <Z d={K(unterK)} w={3 + 1.6 * schmoll} a={0.05} e={0.1} m={0.55} k={k + 'lu'} />
      {schmoll > 0.05 && <Wasch d={`${K([b(-13, 91, 96), b(0, 92.5, 100), b(13, 91, 96), b(8, 98, 93), b(0, 100, 93), b(-8, 98, 93)], true)}`} t={0.3 * schmoll} />}
      <Z d={`M ${P(add(ecke(nah), [-2 * F, -2.5]))} Q ${P(add(ecke(nah), [-3.5 * F, 1]))} ${P(add(ecke(nah), [-1 * F, 4]))}`} w={2.4 * (1 - glatt)} a={0.2} e={0.2} k={k + 'mw'} />
    </g>
  );
};
// Ohr: Helix, Anthelix, Tragus, Läppchen, liegt schräg nach hinten an der Kopfseite
const Ohr: React.FC<{s: 1 | -1; w: Blickwinkel; k: string}> = ({s, w, k}) => {
  const b = (x: number, y: number, z: number) => bild([x * s, y, z], w);
  const aussen = [b(73, 2, 6), b(76, -10, 6), b(80, -20, -1), b(85, -23, -12), b(88, -17, -23), b(89, -3, -28), b(86, 12, -25), b(81, 25, -15), b(78, 36, -8), b(75, 41, -1), b(73, 36, 5), b(72, 26, 6)];
  return (
    <g>
      <Fl d={K(aussen) + ' Z'} />
      <Z d={K(aussen)} w={4.6} a={0.35} e={0.35} m={0.5} k={k + 'oa'} />
      <Z d={K([b(74, 7, 1), b(77, 0, -5), b(80, -9, -3), b(83, -15, -10), b(85, -11, -19), b(85.5, 0, -23), b(83, 12, -20)])} w={2.5} a={0.5} e={0.1} m={0.4} k={k + 'oh'} />
      <Z d={K([b(81, -5, -11), b(82, 4, -16), b(80, 15, -14), b(77, 22, -7), b(75, 23, -2)])} w={2.7} a={0.1} e={0.5} m={0.7} k={k + 'on'} />
      <Z d={K([b(73, 5, 5), b(75, 9, 0), b(75, 14, 0), b(73, 18, 4)])} w={3.4} a={0.4} e={0.4} k={k + 'ot'} />
      {/* Schlagschatten in der Muschel */}
      <Z d={schraff([b(76, 3, -3), b(79, -2, -9), b(81, 4, -13)], [b(75.5, 15, -2), b(77, 18, -6), b(79, 14, -11)], 7, k + 'om')} w={2} a={0.9} e={0.3} k={k + 'os'} />
    </g>
  );
};

// ---------- gemeinsamer Kopfbau: Fläche, Licht, Kontur ----------
const YS = [-96, -84, -70, -55, -42, -30, -20, -10, 0, 10, 20, 32, 44, 56, 66, 76, 86, 96, 105, 114];
const kopfRand = (F: Form, w: Blickwinkel) => ({r: rand(F, w, YS, 1), l: rand(F, w, YS, -1)});
const Schaedel: React.FC<{F: Form; w: Blickwinkel; k: string; bart?: boolean; jung?: boolean; off?: number; glatt?: number}> = ({F, w, k, bart, jung, off = 13, glatt = 0}) => { // glatt 0..1 nimmt die Schraffur zurück
  // links unter 12 Grad Drehung ist auch die linke Kontur frei
  const {r, l} = kopfRand(F, w);
  // Kinn: beide Seiten laufen in einem Bogen unter dem Kinn zusammen
  const kinn = [bild(F(125.5, 0.34), w), bild(F(127.5, 0.02), w), bild(F(126, -0.34), w)];
  const kr = [...r.slice(1), kinn[0], kinn[1]], kl = [kinn[0], kinn[1], ...l.slice(w.dreh < 12 ? 0 : 12).reverse()];
  // Schattenseite: schräge Striche über die Form. Um das Auge bleibt Luft, sonst verschluckt der Schatten den Blick
  const wange = lichtSchraff(F, w, (i) => { const y = mix(-84, 104, i / 40), u = Math.abs(y + 2) < 24 ? 0.7 : y < 0 ? 0.42 : jung ? 0.72 : 0.3; return (t) => [y + t * 26, mix(1, u, t)]; }, 41, 0.55);
  return (
    <g>
      <Lasur d={`${K(r)} L ${K([kinn[0], kinn[1], kinn[2], ...[...l].reverse()]).slice(2)} Z`} off={off} />
      {!bart && glatt < 0.98 && <Z d={wange} w={1.7 * (1 - glatt)} a={0.9} e={0.15} m={0.2} k={k + 'w'} />}
      <Z d={K(kr)} w={6.4} a={0.55} e={0.95} m={0.8} k={k + 'r'} />
      <Z d={K(kl)} w={7} a={0.9} e={w.dreh < 12 ? 0.6 : 0.25} m={w.dreh < 12 ? 0.6 : 0.25} k={k + 'l'} />
    </g>
  );
};
// "du": weichere Wange, voller unter dem Jochbein, runder Kieferwinkel
const JUNG: Record<number, Pt[]> = {
  10: [[0, 88], [14, 81], [33, 80], [51, 70], [64, 50], [72, 18], [74, -10]],
  24: [[0, 90], [15, 86], [34, 86], [53, 74], [66, 52], [72, 18], [73, -10]],
  40: [[0, 92], [16, 90], [35, 86], [53, 72], [65, 48], [70, 14], [70, -8]],
  56: [[0, 95], [16, 92], [34, 85], [50, 69], [61, 43], [67, 8], [67, -8]],
  72: [[0, 96], [15, 94], [31, 85], [46, 67], [57, 39], [63, 6], [63, -6]],
  86: [[0, 92], [14, 90], [28, 82], [41, 64], [51, 38], [57, 12], [57, 4]],
  100: [[0, 90], [13, 88], [25, 80], [36, 64], [44, 44], [48, 32], [48, 26]],
  112: [[0, 89], [12, 86], [22, 77], [30, 65], [35, 55], [36, 50], [36, 47]],
};
const FG = form(GESICHT.map(([y, p]): Schnitt => [y, JUNG[y] ?? p]));
// runder Abschluss oben zwischen linker und rechter Kontur
const kuppel = (l: Pt, r: Pt, oben: Pt, fuell = 0.86): Pt[] => [-62, -42, -21, 0, 21, 42, 62].map((g) => {
  const t = g * RAD, m = mixP(l, r, 0.5), e = 2 / (2 + (fuell - 0.8) * 4), sx = Math.sign(g) * Math.pow(Math.abs(Math.sin(t)), e), cy = Math.pow(Math.cos(t), e);
  return [mix(m[0], oben[0], cy * 0.5) + (sx * (r[0] - l[0])) / 2 * 0.985, mix(g < 0 ? l[1] : r[1], oben[1], cy)];
});

// ---------- "du" ----------
const DU_DREH = 30; // Hauptansicht
// Haar ist in der Hauptansicht entworfen und wird mit seiner Tiefe in den Raum gesetzt, damit es sich mitdreht
const haarP = (x: number, y: number, z: number): V => { const c = Math.cos(DU_DREH * RAD), s = Math.sin(DU_DREH * RAD); return [x * c - z * s, y, x * s + z * c]; };
const DuHaar: React.FC<{w: Blickwinkel; schwung: number; k: string}> = ({w, schwung, k}) => {
  const h = (x: number, y: number, z?: number): Pt => { const q = bild(haarP(x, y, z ?? 50 + x * 0.35), w), f = c01((-y - 84) / 70); return [q[0] + schwung * 6 * f, q[1]]; };
  const kr = (...p: number[][]) => K(p.map((q) => h(q[0], q[1], q[2])));
  const ansatz = [[60, -80, 70], [44, -88, 74], [22, -89, 74], [0, -82, 70], [-17, -67, 62], [-23, -50, 56], [-31, -38, 48], [-40, -22, 40], [-44, 0, 36], [-46, 20, 34], [-55, 22, 28], [-59, 4, 26], [-64, -14, 22], [-78, -25, 10], [-92, -20, 0], [-97, 0, -8], [-95, 26, -10], [-90, 48, -10], [-84, 62, -10]];
  const aussen = [[60, -80, 70], [73, -94, 66], [78, -112, 60], [70, -131, 50], [46, -146, 36], [10, -154, 20], [-30, -152, 0], [-70, -137, -10], [-100, -108, -10], [-116, -68, -10], [-119, -24, -10], [-111, 16, -10], [-99, 46, -10], [-84, 62, -10]];
  const fl = `${kr(...aussen)} L ${kr(...[...ansatz].reverse()).slice(2)} Z`;
  // Schattenkeile zwischen den Haarbüscheln
  const keil = (a: number[][], b: number[][]) => `${kr(...a)} L ${kr(...[...b].reverse()).slice(2)} Z`;
  const keile = [
    keil([[44, -88], [54, -103], [50, -120], [30, -131]], [[44, -88], [47, -104], [42, -117], [30, -131]]),
    keil([[14, -88], [22, -106], [10, -124], [-18, -133]], [[14, -88], [14, -105], [3, -118], [-18, -133]]),
    keil([[-10, -75], [-10, -95], [-30, -112], [-60, -114]], [[-10, -75], [-17, -92], [-34, -105], [-60, -114]]),
    keil([[-23, -52], [-34, -74], [-60, -86], [-92, -78]], [[-23, -52], [-40, -69], [-62, -79], [-92, -78]]),
  ].join(' ');
  const straehnen = [
    kr([58, -83], [67, -98], [66, -115], [50, -130], [24, -139]), kr([52, -86], [61, -102], [57, -118], [40, -130], [14, -136]),
    kr([33, -89], [37, -106], [26, -122], [0, -131]), kr([24, -89], [28, -106], [16, -122], [-10, -129]),
    kr([4, -85], [6, -102], [-10, -118], [-40, -124]), kr([-3, -80], [-3, -98], [-22, -113], [-52, -117]),
    kr([-15, -68], [-24, -86], [-46, -98], [-76, -96]), kr([-20, -60], [-32, -78], [-56, -90], [-86, -86]),
    kr([62, -128, 50], [40, -141, 40], [8, -146, 20], [-26, -143, 0]), kr([20, -143, 30], [-20, -144, 0], [-62, -130, -10], [-90, -104, -10]),
  ].join(' ');
  // kurze Seite: kurze Striche in Wuchsrichtung, dichter im Schatten hinten und unten
  let seite = '';
  for (let r = 0; r < 8; r++) for (let i = 0; i < 11; i++) {
    const u = i / 10, y = mix(-66, 44, r / 7) + 4 * noise2D('hy', r, i), x0 = mix(-30 - r * 4.4, -113 + Math.max(0, r - 4) * 5, u) + 4 * noise2D('hx', r, i);
    if ((r > 2 && x0 > -62 && y > -14) || (y > -26 && x0 > -96 && x0 < -52)) continue;
    const l = 12 + 5 * noise2D('hl', r, i);
    seite += `M ${P(h(x0, y, 0))} L ${P(h(x0 - l * 0.62, y + l * mix(0.35, 0.95, c01(u * 0.6 + r / 9)), 0))} `;
  }
  const kot = [[-44, -14], [-45, -4], [-46, 6], [-51, -10], [-51, 2], [-52, 12]].map(([x, y]) => `M ${P(h(x, y, 34))} L ${P(h(x - 2, y + 9, 34))}`).join(' ');
  const wuchs = [[52, -84, 3, 9], [40, -88, 2, 10], [29, -89, 2, 9], [16, -88, 4, 9], [5, -84, 5, 8], [-6, -77, 6, 7], [-15, -68, 7, 6], [-20, -58, 7, 5], [-24, -46, 6, 3], [-32, -36, 6, 4], [-38, -26, 5, 5], [-42, -12, 5, 5], [-44, 4, 5, 5]]
    .map(([x, y, dx, dy]) => `M ${P(h(x, y, 66))} L ${P(h(x + dx, y + dy, 66))}`).join(' ');
  return (
    <g>
      <Lasur d={fl} c={GR} off={14} />
      <Z d={seite + kot} w={2.6} a={0.7} e={0.1} m={0.3} k={k + 'se'} />
      <Fl d={keile} c={TU} />
      <Z d={straehnen} w={2.8} a={0.5} e={0.08} m={0.3} k={k + 'str'} />
      <Z d={kr(...aussen)} w={6.6} a={0.5} e={0.4} m={0.7} k={k + 'a'} />
      <Z d={wuchs} w={2.6} a={0.9} e={0.05} m={0.2} k={k + 'wu'} />
      <Z d={kr(...ansatz.slice(9, 18))} w={2.6} a={0.4} e={0.4} k={k + 'an'} />
    </g>
  );
};
type KopfReal = {ausdruck?: AusdruckReal; nach?: AusdruckReal; uebergang?: number; blick?: Pt; blink?: number; sprich?: number; dreh?: number; nick?: number; schwung?: number; k?: string};
const mieneVon = (a: AusdruckReal, b: AusdruckReal | undefined, t: number) => (b ? mischM(MIENE[a], MIENE[b], smooth(t)) : MIENE[a]);
// blick im Bild: [0, 0] = zum Betrachter, [1, 0] = 45 Grad nach rechts, [0, 1] = nach unten
const blickImKopf = (blick: Pt, w: Blickwinkel): Pt => [blick[0] * 45 - w.dreh, blick[1] * 30 - w.nick];
export const DuKopf: React.FC<KopfReal> = ({ausdruck = 'neutral', nach, uebergang = 0, blick = [0.8, 0], blink = 0, sprich = 0, dreh = DU_DREH, nick = 0, schwung = 0, k = 'du'}) => {
  const g = mieneVon(ausdruck, nach, uebergang), w = {dreh: dreh + g.dreh, nick: nick + g.nick};
  return (
    <g>
      <Schaedel F={FG} w={w} jung k={k + 'sch'} />
      <Zuege w={w} g={g} blickG={blickImKopf(blick, w)} blink={blink} sprich={sprich} jung k={k + 'z'} />
      <DuHaar w={w} schwung={schwung} k={k + 'h'} />
      <Ohr s={-1} w={w} k={k + 'o'} />
    </g>
  );
};

// ---------- Mann mit Vollbart, mit und ohne Kapuze ----------
const FM = FG;
const YB = [36, 44, 52, 60, 70, 80, 90, 100, 110, 119, 125];
// Bart als Masse: dieselbe Kopfform, nach außen und unten verdickt
const bartDicke = (y: number) => 13 * smooth((y - 34) / 60);
const FB: Form = (y, u) => { const v = FM(y, u), l = Math.hypot(v[0], v[2]) || 1, d = bartDicke(y); return [v[0] * (1 + d / l), y + 16 * smooth((y - 84) / 44), v[2] * (1 + d / l)]; };
const BARTKANTE: Pt[] = [[-14, 0.86], [2, 0.83], [18, 0.79], [34, 0.71], [47, 0.6], [57, 0.49], [63, 0.39], [62, 0.3], [56.5, 0.2], [54.5, 0.09]];
const Bart: React.FC<{w: Blickwinkel; g: Miene; sprich: number; k: string}> = ({w, g, sprich, k}) => {
  const seite = (s: 1 | -1) => { const sn = Math.sin(w.dreh * RAD) * s; return BARTKANTE.filter((q) => sn < 0.3 || q[1] < 0.62).map(([y, u]) => bild(FM(y, u * s), w)); };
  const re = seite(1), li = seite(-1), auf = Math.max(g.auf, sprich) * 13;
  const r = rand(FB, w, YB, 1), l = rand(FB, w, YB, -1);
  const kinn = [bild(FB(127.5, 0.3), w), bild(FB(128, 0), w), bild(FB(127.5, -0.3), w)];
  const oben = [...li, ...[...re].reverse()];
  const fl = `${K(oben)} L ${K([...r, ...kinn, ...[...l].reverse()]).slice(2)} Z`;
  // Haarstriche in Wuchsrichtung: vom Mund nach außen und unten
  let hell = '', dunkel = '';
  for (let i = 0; i < 15; i++) for (let j = 0; j < 9; j++) {
    const u = mix(-0.84, 0.84, (i + 0.5 * (j % 2)) / 14.5) + 0.02 * noise2D('bu', i, j), y = mix(Math.abs(u) > 0.5 ? 34 : Math.abs(u) > 0.24 ? 72 : 96, 121, j / 8) + 3 * noise2D('by', i, j);
    const p = raum(FB(y, u), w), q = raum(FB(Math.min(127, y + 11), u * 1.02 + 0.015 * Math.sign(u)), w), n = raum([FB(y, u)[0], 0, FB(y, u)[2]], w);
    if (n[2] < 8) continue;
    const licht = -p[0] * 0.6 - (p[1] - 80) * 0.35 + 30 + 22 * noise2D('bl', i, j);
    if (licht > 6) hell += `M ${P([p[0], p[1]])} Q ${P([mix(p[0], q[0], 0.5) + 1.5 * Math.sign(u), mix(p[1], q[1], 0.5)])} ${P([q[0], q[1]])} `;
  }
  // aufgebrochener Rand: Haare stehen über die Masse hinaus
  const kanteH = (pts: Pt[], aus: (p: Pt, i: number) => Pt, n: number, key: string) => {
    const d = K(pts), L = getLength(d);
    for (let i = 0; i < n; i++) { const a = getPointAtLength(d, ((i + 0.3 + 0.4 * noise2D(key, i, 0)) / n) * L); if (!a) continue; const p: Pt = [a.x, a.y], v = aus(p, i), z = 1 + 0.45 * noise2D(key, i, 5); dunkel += `M ${P(sub(p, mul(v, 0.5)))} L ${P(add(p, mul(v, z)))} `; }
  };
  kanteH([...r, ...kinn, ...[...l].reverse()], (p) => { const q = bild([0, 40, 40], w); return mul(nrm([(p[0] - q[0]) * 0.55, Math.max(20, p[1] - q[1])]), 5); }, 44, 'rb');
  kanteH(li.slice(0, 7), () => [2.5, -5], 20, 'rl'); kanteH(re.slice(0, 7), () => [-2.5, -5], 20, 'rr');
  // Schnurrbart: zwei Büschel, die über dem Mundwinkel enden
  const schnurr = [-1, 1].map((s) => [0.4, 0.33, 0.26, 0.19, 0.13].map((u, i) => { const a = bild(FM(57 + i * -0.4, u * 0.8 * s), w), b2 = bild(FB(75 + (0.4 - u) * -6, (u * 1.0 + 0.05) * s), w); return `M ${P(a)} Q ${P([mix(a[0], b2[0], 0.35), mix(a[1], b2[1], 0.6)])} ${P(b2)}`; }).join(' ')).join(' ');
  const z = (x: number, y: number, q: number) => bild([x, y, q], w);
  const unterlippe = K([z(-17, 78.6 + g.mn * 0.2, 93), z(-8, 78, 98), z(0, 78.8, 99), z(8, 78, 98), z(17, 78.6 + g.mn * 0.2, 93), z(9, 84.5 + auf, 96), z(0, 86 + auf, 97.5), z(-9, 84.5 + auf, 96)], true);
  return (
    <g>
      <Fl d={fl} c={TU} />
      <Z d={dunkel} w={3} a={0.9} e={0.05} m={0.2} k={k + 'd'} />
      <Z d={hell} w={1.7} a={0.2} e={0.1} c={PAP} k={k + 'h'} />
      <Z d={schnurr} w={1.7} a={0.2} e={0.2} c={PAP} k={k + 's'} />
      <Fl d={unterlippe} c={GR} />
    </g>
  );
};
const HAAR_M: Schnitt[] = [
  [-141, [[0, 15], [14, 12], [26, 2], [30, -12], [28, -28], [18, -42], [0, -50]]],
  [-130, [[0, 62], [26, 54], [48, 34], [59, 8], [59, -25], [42, -60], [0, -76]]],
  [-112, [[0, 84], [30, 77], [51, 56], [64, 16], [68, -25], [54, -70], [0, -95]]],
  [-85, [[0, 90], [34, 82], [57, 60], [74, 18], [78, -30], [60, -82], [0, -108]]],
  [-50, [[0, 80], [30, 74], [60, 48], [79, 16], [84, -32], [64, -88], [0, -114]]],
  [-10, [[0, 70], [30, 64], [60, 40], [76, 10], [83, -36], [62, -88], [0, -110]]],
  [25, [[0, 40], [30, 34], [56, 16], [70, -6], [77, -36], [58, -78], [0, -98]]],
  [52, [[0, 10], [26, 6], [48, -6], [58, -20], [62, -42], [48, -66], [0, -86]]],
];
const FH = form(HAAR_M);
const YH = [-98, -80, -60, -40, -20, 0, 20, 38, 52];
const MannHaar: React.FC<{w: Blickwinkel; k: string}> = ({w, k}) => {
  const sn = Math.sin(w.dreh * RAD);
  const oben: Pt = bild([0, -142, -10], w);
  const seite = (s: 1 | -1) => {
    const fern = sn * s > 0.3; // die abgewandte Schläfe verschwindet hinter der Stirn
    const L: V[] = [FM(-85, 0.05 * s), FM(-86, 0.18 * s), FM(-90, 0.32 * s), FM(-90, 0.43 * s), FM(-79, 0.53 * s), FM(-62, 0.58 * s), FM(-49, 0.62 * s), FM(-38, 0.7 * s), FM(-24, 0.77 * s), FM(-8, 0.79 * s), FM(6, 0.81 * s)];
    const ohr: V[] = [[73 * s, 6, 5], [76 * s, -12, 3], [82 * s, -24, -10], [86 * s, -14, -26], [84 * s, 12, -32], [74 * s, 40, -36], [62 * s, 52, -42]];
    return {ansatz: (fern ? L.slice(0, 7) : [...L, ...ohr]).map((v) => bild(v, w)), rand: rand(FH, w, fern ? YH.slice(0, 4) : YH, s)};
  };
  const r = seite(1), l = seite(-1);
  const innen = [...[...l.ansatz].reverse(), ...r.ansatz], aussen = [...[...l.rand].reverse(), ...kuppel(l.rand[0], r.rand[0], oben, 0.8), ...r.rand];
  const hell: string[] = [], rauh: string[] = [];
  // Haarmasse: vom Ansatz nach oben und hinten gekämmt, Licht links oben als Bündel heller Striche
  for (let b0 = 0; b0 < 7; b0++) for (let i = 0; i < 6; i++) {
    const m0 = [-0.7, -0.5, -0.31, -0.12, 0.08, 0.3, 0.52][b0], u = m0 + (i - 2.5) * 0.019, hoch = 5 * noise2D('mh', b0, 1);
    if (b0 > 4 && i % 2) continue;
    const a = bild(FH(-97 + hoch + Math.abs(i - 2) * 2.4, u), w), m = bild(FH(-119 + hoch, m0 * 0.98 + (u - m0) * 1.5 - 0.03), w), e = bild(FH(-134, m0 * 0.86 + (u - m0) * 0.4 - 0.1), w);
    hell.push(`M ${P(a)} Q ${P(m)} ${P(mixP(m, e, 0.62 + 0.2 * noise2D('mh', b0, i)))}`);
  }
  // kurze Seiten: feine helle Stoppeln, damit das Haar nicht wie ein Helm sitzt
  for (const s of [-1, 1] as const) for (let r0 = 0; r0 < 7; r0++) for (let i = 0; i < 7; i++) {
    const y = -78 + r0 * 11 + 3 * noise2D('sy', r0, i), u = (0.6 + i * 0.05 + 0.015 * noise2D('su', r0, i)) * s, q = raum(FH(y, u), w), q2 = raum(FH(y + 6, u + 0.012 * s), w), innenF = raum(FM(Math.max(-95, y), 0.66 * s), w);
    if (raum([FH(y, u)[0], 0, FH(y, u)[2] * 0.6], w)[2] < 4 || (q[0] - innenF[0]) * s < 3) continue;
    hell.push(`M ${P([q[0], q[1]])} L ${P([q2[0], q2[1]])}`);
  }
  const an = K(innen.filter((_, i) => i > (l.ansatz.length > 7 ? 8 : 0) && i < innen.length - (r.ansatz.length > 7 ? 8 : 0))), La = getLength(an);
  for (let i = 0; i < 46; i++) { const q = getPointAtLength(an, ((i + 0.5) / 46) * La); if (!q) continue; const p: Pt = [q.x, q.y], v = nrm([bild([0, -30, 60], w)[0] - p[0], -20 - p[1]]); rauh.push(`M ${P(sub(p, mul(v, 4)))} L ${P(add(p, mul(v, 5 + 3 * noise2D('ra', i, 0))))}`); }
  return (
    <g>
      <Fl d={`${K(aussen)} L ${K([...innen].reverse()).slice(2)} Z`} c={TU} />
      <Z d={K(aussen)} w={5} a={0.4} e={0.4} k={k + 'a'} />
      <Z d={rauh.join(' ')} w={2.8} a={0.9} e={0.05} m={0.2} k={k + 'r'} />
      <Z d={hell.join(' ')} w={1.9} a={0.1} e={0.1} c={PAP} k={k + 'h'} />
    </g>
  );
};
const HAUBE: Schnitt[] = [
  [-166, [[0, 6], [15, 4], [24, -4], [28, -16], [24, -30], [14, -44], [0, -50]]],
  [-154, [[0, 60], [28, 52], [50, 34], [60, 5], [56, -30], [36, -62], [0, -78]]],
  [-128, [[0, 94], [36, 86], [64, 60], [81, 15], [80, -35], [56, -88], [0, -108]]],
  [-82, [[0, 96], [40, 88], [72, 58], [94, 16], [96, -38], [72, -98], [0, -126]]],
  [-20, [[0, 80], [40, 72], [78, 50], [101, 10], [104, -38], [80, -102], [0, -132]]],
  [40, [[0, 70], [40, 64], [78, 46], [101, 10], [106, -36], [84, -100], [0, -130]]],
  [90, [[0, 74], [40, 68], [74, 50], [97, 14], [104, -30], [86, -90], [0, -118]]],
  [134, [[0, 80], [40, 74], [70, 54], [92, 18], [104, -22], [88, -76], [0, -104]]],
  [178, [[0, 84], [38, 78], [68, 58], [96, 20], [114, -16], [98, -66], [0, -94]]],
];
const FK = form(HAUBE);
const SAUM: V[] = [[0, -124, 94], [32, -119, 88], [60, -98, 70], [77, -60, 50], [83, -14, 38], [82, 34, 33], [74, 78, 34], [57, 116, 44], [34, 146, 58], [0, 163, 66]];
const saumPunkte = (w: Blickwinkel, dick = 0) => { const h = SAUM.map((v): V => [v[0] * (1 + dick / 80), v[1] - (dick * (20 - v[1])) / -140, v[2] - dick * 0.5]); return [...h, ...h.slice(1, -1).reverse().map((v) => spiegel(v, -1))].map((v) => bild(v, w)); };
const YK = [-92, -72, -50, -20, 10, 40, 66, 90, 114, 134, 156, 178];
// Kapuze: hintere Schale zuerst, dann Kopf, dann der Stoff vor dem Saum
const Kapuze: React.FC<{w: Blickwinkel; ebene: 'hinten' | 'vorne'; farbe: string; k: string}> = ({w, ebene, farbe, k}) => {
  const id = 'kap' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const r = rand(FK, w, YK, 1), l = rand(FK, w, YK, -1), oben = bild([0, -170, -14], w);
  const aussen = [...[...l].reverse(), ...kuppel(l[0], r[0], oben, 0.8), ...r], saum = saumPunkte(w), naht = saumPunkte(w, 11);
  if (ebene === 'hinten') return <Fl d={K(saum, true)} c={TU} />;
  const sn = Math.sin(w.dreh * RAD), s = sn >= 0 ? -1 : 1;
  const fk = (...p: Pt[]) => K(p.map(([y, u]) => bild(FK(y, u), w)));
  const falten = Math.abs(sn) > 2 ? [] : [fk([-150, 0.2 * s], [-138, 0.42 * s], [-112, 0.6 * s], [-80, 0.7 * s]), fk([-118, 0.62 * s], [-70, 0.74 * s], [-10, 0.78 * s], [30, 0.74 * s]), fk([20, 0.8 * s], [64, 0.72 * s], [104, 0.6 * s], [130, 0.44 * s]),
    fk([84, 0.86 * s], [116, 0.72 * s], [142, 0.56 * s], [156, 0.42 * s]), fk([120, -0.8 * s], [138, -0.66 * s], [152, -0.48 * s]), fk([-20, -0.8 * s], [30, -0.78 * s], [74, -0.68 * s])];
  const schatten = lichtSchraff(FK, w, (i) => (t) => [mix(-130, 150, i / 36) + t * 24, mix(1, 0.45, t)], 37, 0.12);
  const unten = [r[r.length - 1], bild([90, 200, 44], w), bild([44, 216, 74], w), bild([0, 222, 84], w), bild([-44, 216, 74], w), bild([-90, 200, 44], w), l[l.length - 1]];
  const flaeche = `${K(aussen)} L ${K(unten).slice(2)} Z ${K(saum, true)}`;
  return (
    <g>
      <path d={flaeche} fill={farbe} fillRule="evenodd" />
      <clipPath id={id}><path d={flaeche} clipRule="evenodd" /></clipPath>
      <g clipPath={`url(#${id})`}>
      <Z d={schatten} w={2} a={0.9} e={0.1} m={0.2} k={k + 'sh'} />
      <Z d={falten.slice(0, Math.abs(sn) > 0.2 ? 4 : 6).join(' ')} w={3} a={0.5} e={0.05} m={0.3} k={k + 'f'} />
      <path d={K(naht, true)} fill="none" stroke={TU} strokeWidth={1.7} strokeDasharray="6 4.5" />
      </g>
      <Z d={K(unten)} w={5} a={0.5} e={0.5} k={k + 'un'} />
      <Z d={schraff(unten.slice(0, 4).map((p) => add(p, [0, 3])), unten.slice(0, 4).map((p) => add(p, [9, 19])), 17, k + 'us')} w={2} a={0.9} e={0.1} m={0.2} k={k + 'us'} />
      <Z d={K(saum, true)} w={5} a={0.9} e={0.9} k={k + 's'} />
      <Z d={K(aussen)} w={7} a={0.6} e={0.8} m={0.7} k={k + 'a'} />
    </g>
  );
};
export const MannKopf: React.FC<KopfReal & {kapuze?: boolean; farbe?: string}> = ({ausdruck = 'neutral', nach, uebergang = 0, blick = [0, 0], blink = 0, sprich = 0, dreh = 0, nick = 0, kapuze = true, farbe = GR, k = 'ma'}) => {
  const g = {...mieneVon(ausdruck, nach, uebergang)}, w = {dreh: dreh + g.dreh, nick: nick + g.nick}, sn = Math.sin(w.dreh * RAD);
  return (
    <g>
      {kapuze && <Kapuze w={w} ebene="hinten" farbe={farbe} k={k + 'kh'} />}
      {!kapuze && sn > -0.3 && <Ohr s={-1} w={w} k={k + 'o1'} />}{!kapuze && sn < 0.3 && <Ohr s={1} w={w} k={k + 'o2'} />}
      <Schaedel F={FM} w={w} k={k + 'sch'} />
      <Bart w={w} g={g} sprich={sprich} k={k + 'b'} />
      <Zuege w={w} g={g} blickG={blickImKopf(blick, w)} blink={blink} sprich={sprich} bart brauen={1.25} k={k + 'z'} />
      <MannHaar w={w} k={k + 'h'} />
      {!kapuze && sn > 0.1 && <Ohr s={-1} w={w} k={k + 'o1'} />}{!kapuze && sn < -0.1 && <Ohr s={1} w={w} k={k + 'o2'} />}
      {kapuze && <Kapuze w={w} ebene="vorne" farbe={farbe} k={k + 'kv'} />}
    </g>
  );
};

// =====================================================================================================
// HAND ALS GELENKPUPPE. Maße in mm nach Männerhand 198 x 96 (Hsiao u. a. 2015), Beugung in Grad.
// v = Richtung der Finger, n = Handrücken. Beides im Bild (x rechts, y unten, z zum Betrachter). Verkürzung kommt aus der Projektion.
// =====================================================================================================
const kreuz = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm3 = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const plus = (...t: [V, number][]): V => t.reduce((s, [v, k]) => [s[0] + v[0] * k, s[1] + v[1] * k, s[2] + v[2] * k], [0, 0, 0] as V);
const punkt3 = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
type Beuge = [number, number, number]; // Grund-, Mittel-, Endgelenk
export type HandPose = {finger: [Beuge, Beuge, Beuge, Beuge]; spreiz?: [number, number, number, number]; daumen: [V, V, V]; nagel?: Pt}; // daumen: Grundgelenk, Endgelenk, Kuppe als [Daumenseite, Richtung Finger, Handrücken]. nagel: wohin der Daumennagel zeigt [Daumenseite, Handrücken]
const GRUND: V[] = [[29, 92, 2], [8, 96, 5], [-13, 91, 3], [-32, 82, -3]];
const GLIED = [[45, 27, 24], [50, 31, 25], [46, 29, 25], [36, 21, 22]];
const DICK = [[11.2, 10.2, 9.4, 7.8], [11.4, 10.4, 9.5, 7.9], [10.8, 9.8, 9, 7.5], [9.6, 8.6, 7.9, 6.7]];
export const HAND_POSEN: Record<string, HandPose> = {
  zeigt: {finger: [[6, 6, 4], [66, 92, 52], [74, 94, 54], [78, 90, 52]], daumen: [[44, 56, -26], [30, 84, -38], [10, 98, -40]]},
  locker: {finger: [[30, 44, 24], [40, 54, 30], [46, 58, 32], [50, 56, 32]], spreiz: [3, 0, -2, -5], daumen: [[45, 52, -20], [44, 82, -30], [36, 108, -34]]},
  faust: {finger: [[62, 88, 48], [70, 92, 50], [74, 92, 50], [76, 88, 50]], daumen: [[46, 52, -24], [36, 82, -44], [10, 92, -56]], nagel: [0.6, -0.6]},
  haengt: {finger: [[20, 30, 14], [24, 32, 16], [26, 30, 16], [24, 26, 14]], spreiz: [3, 1, -1, -4], daumen: [[42, 54, -20], [40, 84, -32], [34, 112, -40]]},
  halbfaust: {finger: [[42, 62, 34], [52, 72, 40], [58, 74, 42], [62, 72, 42]], spreiz: [2, 0, -1, -3], daumen: [[45, 52, -22], [40, 82, -36], [26, 104, -44]]},
  haelt: {finger: [[22, 26, 14], [26, 30, 16], [30, 34, 18], [36, 36, 18]], spreiz: [4, 0, -3, -8], daumen: [[44, 56, -26], [38, 88, -38], [30, 118, -36]], nagel: [0.45, -0.9]},
  offen: {finger: [[8, 10, 6], [4, 8, 6], [8, 12, 8], [16, 18, 10]], spreiz: [9, 2, -5, -14], daumen: [[56, 46, -12], [76, 74, -14], [88, 100, -10]]},
  kinn: {finger: [[34, 40, 16], [70, 84, 46], [74, 88, 48], [76, 84, 46]], spreiz: [2, 0, 0, 0], daumen: [[52, 50, -22], [66, 78, -28], [74, 106, -26]]},
};
const DN: Pt = [0.75, 0.66];
const mischPose = (a: HandPose, b: HandPose, t: number): HandPose => ({
  finger: a.finger.map((f, i) => f.map((g, j) => mix(g, b.finger[i][j], t))) as HandPose['finger'],
  spreiz: [0, 1, 2, 3].map((i) => mix(a.spreiz?.[i] ?? 0, b.spreiz?.[i] ?? 0, t)) as HandPose['spreiz'],
  nagel: mixP(a.nagel ?? DN, b.nagel ?? DN, t),
  daumen: a.daumen.map((p, i) => lin3(p, b.daumen[i], t)) as HandPose['daumen'],
});
const huelle2 = (ks: [Pt, number][]): Pt[] => {
  const p: Pt[] = ks.flatMap(([c, r]) => Array.from({length: 14}, (_, i): Pt => [c[0] + r * Math.cos((i / 14) * 2 * Math.PI), c[1] + r * Math.sin((i / 14) * 2 * Math.PI)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const kr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const h = (q: Pt[]) => { const s: Pt[] = []; for (const x of q) { while (s.length > 1 && kr(s[s.length - 2], s[s.length - 1], x) <= 0) s.pop(); s.push(x); } s.pop(); return s; };
  return [...h(p), ...h([...p].reverse())];
};
// gleichmäßig verteilen und Ecken abrunden, damit eine Hülle wie Haut wirkt und nicht wie ein Paket
const rund = (pts: Pt[], n = 26, mal = 2): Pt[] => {
  const L = pts.map((p, i) => len(sub(pts[(i + 1) % pts.length], p))), ges = L.reduce((a, b) => a + b, 0);
  let o: Pt[] = [];
  for (let i = 0; i < n; i++) { let t = (i / n) * ges, j = 0; while (t > L[j] && j < L.length - 1) t -= L[j++]; o.push(mixP(pts[j], pts[(j + 1) % pts.length], L[j] ? t / L[j] : 0)); }
  for (let m = 0; m < mal; m++) o = o.map((p, i) => add(mul(p, 0.5), mul(add(o[(i + n - 1) % n], o[(i + 1) % n]), 0.25)));
  return o;
};
// Fläche mit Tuscherand: der Rand ist zur Schattenseite (rechts unten) versetzt und wird dort dicker
const Teil: React.FC<{d: string | string[]; lw?: number; c?: string; stark?: number; off?: number; fein?: boolean}> = ({d, lw = 5, c = PAP, stark = 1, off = 7, fein}) => {
  const q = React.useContext(Feder), b = lw * q, l = Array.isArray(d) ? d : [d];
  return <g><g fill={TU} stroke={TU} strokeWidth={b * 1.5} strokeLinejoin="round" transform={`translate(${n1(b * 0.2 * stark)} ${n1(b * 0.26 * stark)})`}>{l.map((x, i) => <path key={i} d={x} />)}</g><Lasur d={l} c={c} off={off} fein={fein} /></g>;
};
// Glied: Kapsel mit weicher Unterseite. pal = Beugeseite im Bild
const glied = (a: Pt, b: Pt, ra: number, rb: number, pal: Pt, kuppe: boolean): Pt[] => {
  const t = len(sub(b, a)) > 0.01 ? nrm(sub(b, a)) : ([0, 1] as Pt), q = perp(t), l = len(sub(b, a)), L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6, r = mix(ra, rb, u) * (1 - 0.055 * Math.sin(Math.PI * u)), w = (s: number) => r * (1 + Math.max(0, s * (q[0] * pal[0] + q[1] * pal[1])) * (kuppe ? 0.17 : 0.13) * Math.sin(Math.PI * c01(u * 1.05))) * c01(l / 4 + 0.6);
    const c = add(a, mul(t, u * l));
    L.push(add(c, mul(q, w(1)))); R.push(sub(c, mul(q, w(-1))));
  }
  const kap = (c: Pt, r: number, von: number, ell: number): Pt[] => [30, 60, 90, 120, 150].map((g) => { const x = Math.cos((g + von) * RAD) * r, y = Math.sin((g + von) * RAD) * r * ell; return von === 0 ? add(add(c, mul(q, x)), mul(t, y)) : add(add(c, mul(q, x)), mul(t, y)); });
  return [...L, ...kap(b, rb, 0, kuppe ? 1.08 : 1), ...R.reverse(), ...kap(a, ra, 180, 1)];
};
export type HandProps = {pose: HandPose; v: V; n: V; links?: boolean; arm?: V; k: string; ebene?: 'alles' | 'finger' | 'vorn' | 'nurfinger'; haut?: string; armLang?: number};
// Ursprung = Handgelenk. 1 Einheit = 1 mm. ebene 'finger' = nur was hinter dem Gegenstand liegt, 'vorn' = Daumen, Ballen, Handgelenk
export const Hand3: React.FC<HandProps> = ({pose, v, n, links, arm, k, ebene = 'alles', haut = PAP, armLang = 60}) => {
  const li = React.useContext(Licht);
  const V0 = norm3(v), N0 = norm3(plus([n, 1], [V0, -punkt3(n, V0)])), U0 = plus([kreuz(V0, N0), links ? -1 : 1]);
  const ort = (p: V): V => plus([U0, p[0]], [V0, p[1]], [N0, p[2]]);
  const xy = (p: V): Pt => [p[0], p[1]];
  type Stueck = {z: number; el: React.ReactNode; art: 'finger' | 'palm' | 'daumen'};
  const st: Stueck[] = [];
  const fertig: {basis: V; ri: V[]; hin: V[]; gel: V[]}[] = [];
  const zT = (ort([0, 60, 0])[2] + ort(GRUND[1])[2] + ort(GRUND[2])[2]) / 3;
  // ---------- Finger ----------
  pose.finger.forEach((bg, f) => {
    const sp = ((pose.spreiz?.[f] ?? 0) + [4, 0, -4, -9][f] * (1 - c01(bg[0] / 70))) * RAD, ri0 = plus([V0, Math.cos(sp)], [U0, Math.sin(sp)]);
    const gel: V[] = [ort(GRUND[f])], ri: V[] = [], hin: V[] = [];
    let w = 0;
    const teile: {d: string; z: number; det: React.ReactNode; scharf: boolean; a: V; ra: number; ri: V}[] = [];
    for (let j = 0; j < 3; j++) { w += bg[j]; const c = Math.cos(w * RAD), s = Math.sin(w * RAD); ri.push(plus([ri0, c], [N0, -s])); hin.push(plus([N0, c], [ri0, s])); gel.push(plus([gel[j], 1], [ri[j], GLIED[f][j]])); }
    fertig.push({basis: gel[0], ri, hin, gel});
    for (let j = 0; j < 3; j++) {
      const a = gel[j], b = gel[j + 1], ra = DICK[f][j], rb = DICK[f][j + 1], pal: Pt = [-hin[j][0], -hin[j][1]];
      const ende: V = j === 2 ? plus([b, 1], [ri[j], -rb * 0.9]) : b, quer = norm3(kreuz(ri[j], hin[j]));
      const auf = (t: number, s: number, hoch = 1): Pt => { const L = GLIED[f][j], r = mix(ra, rb, c01(t)); return xy(plus([a, 1], [ri[j], t * L], [quer, s * r], [hin[j], hoch * r * Math.sqrt(Math.max(0, 1 - s * s))])); };
      const det: React.ReactNode[] = [];
      if (j === 2 && hin[2][2] > -0.12) { // Nagel liegt auf dem Fingerrücken und verkürzt sich mit ihm
        const ng = [auf(0.98, -0.62), auf(0.72, -0.74), auf(0.5, -0.66), auf(0.42, 0), auf(0.5, 0.66), auf(0.72, 0.74), auf(0.98, 0.62)], sp2 = [auf(0.98, -0.62), auf(1.05, 0), auf(0.98, 0.62)];
        det.push(<g key="n"><Z d={K(ng)} w={2.1} a={0.4} e={0.6} k={k + f + 'n'} /><Z d={K(sp2)} w={1.7} a={0.4} e={0.4} k={k + f + 'm'} /></g>);
      }
      if (j > 0 && hin[j][2] > 0.1) { // Hautfalten über dem Gelenk
        const b1 = c01((hin[j][2] - 0.1) * 3) * (bg[j] > 60 ? 0.6 : 1);
        det.push(<Z key="f" d={[-0.06, 0.05].map((t, i) => K([auf(t, -0.62 + i * 0.12, 1), auf(t - 0.05, 0, 1.02), auf(t, 0.5 + i * 0.14, 1)])).join(' ')} w={1.9 * b1} a={0.2} e={0.2} k={k + f + j + 'f'} />);
      }
      if (hin[j][2] < -0.25 && j > 0) det.push(<Z key="p" d={K([auf(0.02, -0.7, -1), auf(0.05, 0, -1), auf(0.02, 0.6, -1)])} w={1.9} a={0.3} e={0.2} k={k + f + j + 'p'} />);
      teile.push({d: K(glied(xy(a), xy(ende), ra, rb, pal, j === 2), true), z: (a[2] + b[2]) / 2, det: <g key={'d' + j}>{det}</g>, scharf: j > 0 && bg[j] > 66, a, ra, ri: ri[j]});
    }
    // Glieder ohne scharfen Knick bilden eine Kontur, ein scharfer Knick trennt und überdeckt
    let lauf: typeof teile = [];
    const ab = (nr: number) => {
      if (!lauf.length) return;
      const erstes = lauf[0] === teile[0], z0 = lauf.reduce((t, q) => t + q.z, 0) / lauf.length, z = erstes && N0[2] > 0.15 && bg[0] < 62 ? Math.max(z0, zT + 2 + f * 0.01) : z0;
      const fl = erstes ? K(glied(xy(plus([lauf[0].a, 1], [V0, -11])), xy(plus([lauf[0].a, 1], [lauf[0].ri, 10])), lauf[0].ra * 0.9, lauf[0].ra * 0.97, [0, 0], false), true) : '';
      st.push({z, art: 'finger', el: <g key={'f' + f + nr}><Teil d={lauf.map((q) => q.d)} c={haut} lw={4.4} off={4.5} fein />{fl && <path d={fl} fill={tonVon(haut, li)} />}{lauf.map((q) => q.det)}</g>});
      lauf = [];
    };
    teile.forEach((q, j) => { if (q.scharf) ab(j - 1); lauf.push(q); });
    ab(9);
  });
  // ---------- Handteller, Ballen, Daumen ----------
  const cmc = ort([22, 20, -8]), dp = pose.daumen.map(ort), bas = fertig.map((q) => q.basis);
  const teller = rund(huelle2([[xy(ort([17, 6, 0])), 14], [xy(ort([-17, 6, 0])), 13], [xy(ort([-31, 40, -6])), 14], ...bas.map((b, i): [Pt, number] => [xy(b), DICK[i][0] * 1.02])]), 30, 2);
  const ru = N0[2] > 0; // Handrücken sichtbar
  const sehnen = fertig.map((q, i) => { const a = plus([q.basis, 1], [N0, 11]), b = ort([GRUND[i][0] * 0.42, 34, 10]); return K([xy(plus([a, 0.9], [b, 0.1])), xy(plus([a, 0.62], [b, 0.38], [U0, 1.5])), xy(plus([a, 0.4], [b, 0.6]))]); }).join(' ');
  const knoechel = fertig.map((q, i) => { const m = plus([q.basis, 1], [N0, DICK[i][0] * 0.95]); return K([xy(plus([m, 1], [U0, -7], [V0, -5])), xy(plus([m, 1], [V0, 3.5])), xy(plus([m, 1], [U0, 7], [V0, -4]))]); }).join(' ');
  const linien = [K([xy(ort([34, 78, -13])), xy(ort([12, 70, -13])), xy(ort([2, 48, -13])), xy(ort([4, 22, -12]))]), K([xy(ort([-34, 66, -13])), xy(ort([-10, 74, -13])), xy(ort([14, 90, -11]))]), K([xy(ort([-32, 52, -13])), xy(ort([-6, 60, -13])), xy(ort([30, 76, -13]))])].join(' ');
  const haut2 = rund(huelle2([[xy(cmc), 14], [xy(dp[0]), 11.5], [xy(plus([bas[0], 1], [V0, -14], [U0, -2])), 8]]), 22, 2);
  const zD = (cmc[2] + dp[0][2]) / 2;
  const dRi = norm3(plus([dp[2], 1], [dp[1], -1])), dR1 = norm3(plus([dp[1], 1], [dp[0], -1]));
  // Daumennagel: Rücken des Daumens zeigt zur Daumenseite und zum Handrücken
  const dH = (() => { const h = plus([U0, (pose.nagel ?? DN)[0]], [N0, (pose.nagel ?? DN)[1]]); return norm3(plus([h, 1], [dRi, -punkt3(h, dRi)])); })(), dQ = norm3(kreuz(dRi, dH));
  const LD = Math.hypot(...plus([dp[2], 1], [dp[1], -1])), dA = (t: number, s: number, hoch = 1): Pt => { const r = mix(11, 9.4, c01(t)); return xy(plus([dp[1], 1], [dRi, t * LD], [dQ, s * r], [dH, hoch * r * Math.sqrt(Math.max(0, 1 - s * s))])); };
  const dPal: Pt = [-dH[0], -dH[1]];
  st.push({z: Math.max(zD, (dp[0][2] + dp[1][2] + dp[2][2]) / 3) + 0.5, art: 'daumen', el: <g key="d1">
    <Teil d={[K(glied(xy(dp[0]), xy(dp[1]), 12.2, 10.8, dPal, false), true), K(glied(xy(dp[1]), xy(plus([dp[2], 1], [dRi, -8])), 10.8, 9.2, dPal, true), true)]} c={haut} lw={4.4} off={4.5} fein />
    <path d={K(glied(xy(lin3(dp[0], cmc, 0.34)), xy(lin3(dp[0], dp[1], 0.3)), 11.4, 11.3, [0, 0], false), true)} fill={tonVon(haut, li)} />
    {dH[2] > -0.1 && <><Z d={K([dA(1, -0.66), dA(0.78, -0.78), dA(0.55, -0.68), dA(0.46, 0), dA(0.55, 0.68), dA(0.78, 0.78), dA(1, 0.66)])} w={2.2} a={0.4} e={0.6} k={k + 'dn'} /><Z d={K([dA(1, -0.66), dA(1.07, 0), dA(1, 0.66)])} w={1.7} a={0.4} e={0.4} k={k + 'dm'} />
      <Z d={[-0.05, 0.07].map((t, i) => K([dA(t, -0.55 + i * 0.1), dA(t - 0.04, 0), dA(t, 0.5 + i * 0.1)])).join(' ')} w={1.8} a={0.2} e={0.2} k={k + 'df'} /></>}
    {dH[2] < -0.3 && <Z d={K([dA(0.02, -0.7, -1), dA(0.05, 0, -1), dA(0.02, 0.6, -1)])} w={1.9} a={0.3} e={0.2} k={k + 'dp'} />}</g>});
  // ---------- Handgelenk ----------
  const A0 = norm3(arm ?? plus([V0, -1])), a2: Pt = nrm([A0[0], A0[1]]), q2 = perp(a2), hb = Math.max(20, Math.hypot(29 * (U0[0] * q2[0] + U0[1] * q2[1]), 20 * (N0[0] * q2[0] + N0[1] * q2[1])));
  const l2 = armLang * Math.max(0.3, Math.hypot(A0[0], A0[1])), g0 = xy(ort([0, 12, 0])), g1 = xy(ort([0, 34, 0]));
  const armL = [add(g1, mul(q2, hb * 0.62)), add(g0, mul(q2, hb * 0.9)), add(mul(a2, l2 * 0.25), mul(q2, hb * 0.95)), add(mul(a2, l2), mul(q2, hb * 1.12))], armR = [add(g1, mul(q2, -hb * 0.62)), add(g0, mul(q2, -hb * 0.9)), add(mul(a2, l2 * 0.25), mul(q2, -hb * 0.95)), add(mul(a2, l2), mul(q2, -hb * 1.12))];
  const armD = `${K(armL)} L ${K([...armR].reverse()).slice(2)} Z`;
  // Unterarm, Handteller und Daumenballen sind eine Kontur
  st.push({z: zT + (ru ? 1 : -1), art: 'palm', el: <g key="t"><Teil d={[armD, K(teller, true), K(haut2, true)]} c={haut} lw={4.8} off={9} />
    {ru ? <><Z d={sehnen} w={1.8 * c01(N0[2] * 1.6)} a={0.7} e={0.05} m={0.2} k={k + 'se'} /><Z d={knoechel} w={2.2 * c01(N0[2] * 1.8)} a={0.15} e={0.2} k={k + 'kn'} /></> : <Z d={linien} w={2} a={0.4} e={0.1} k={k + 'li'} />}</g>});
  const el = st.sort((a, b) => a.z - b.z).filter((q) => ebene === 'alles' || (ebene === 'nurfinger' ? q.art === 'finger' : ebene === 'finger' ? q.art !== 'daumen' : q.art === 'daumen')).map((q) => q.el);
  return <g>{el}</g>;
};

// =====================================================================================================
// KÖRPERMASSE in Kopfhöhen (Scheitel bis Kinn = 1), gemessen ab Scheitel. Alle drei Figuren leiten Rumpf, Arme und Beine hieraus ab.
// Grundlage: 7,5 Köpfe (Wikipedia Body proportions, thedrawingsource.com) und Männerwerte aus PMC4696393: Körperhöhe 1767 mm, Schulterpunkt 1445,
// Schritt 797, Breite über die Arme 490 (nackt), Hand 198. Geteilt durch 236 mm Kopfhöhe, dazu Stoff.
// =====================================================================================================
export const MASS = {
  kopf: 250, scheitel: -86, // Einheiten im Körperraum
  schulterpunkt: 1.37, achsel: 1.92, taille: 2.6, ellbogen: 2.9, saum: 3.42, handgelenk: 3.93, schritt: 4.12, finger: 4.73, knie: 5.5, hosensaum: 7.24, sohle: 7.5,
  bSchulterpunkte: 1.54, bSchulter: 2.22, bBrust: 1.48, bTaille: 1.35, bHuefte: 1.47, bOberarm: 0.48,
};
const my = (t: number) => MASS.scheitel + t * MASS.kopf, mb = (t: number) => (t * MASS.kopf) / 2; // Höhe und halbe Breite
// =====================================================================================================
// STOFF UND RUMPF. Landmarken im Raum (Acromion, Trapezrand, Achsel, Taille), Falten strahlen von Achsel und Ellbogen aus.
// =====================================================================================================
const SCHATTEN: Pt = nrm([0.62, 0.7]); // Richtung, in die Schlagschatten fallen
// Falte: kräftig am Zugpunkt, läuft spitz aus. Auf der Schattenseite liegen kurze Schraffen
const falte = (a: Pt, b: Pt, bauch: number): string => { const m = add(mixP(a, b, 0.45), mul(perp(nrm(sub(b, a))), bauch)); return `M ${P(a)} Q ${P(m)} ${P(b)}`; };
const faltSchatten = (a: Pt, b: Pt, bauch: number, n: number, l: number, k: string): string => {
  const d = falte(a, b, bauch), L = getLength(d); let o = '';
  for (let i = 0; i < n; i++) { const u = 0.08 + (i / n) * 0.72, q = getPointAtLength(d, u * L); if (!q) continue; const s = l * (1 - u * 0.75) * (1 + 0.25 * noise2D(k, i, 0)); o += `M ${P([q.x, q.y])} L ${P([q.x + SCHATTEN[0] * s * 0.95, q.y + SCHATTEN[1] * s * 0.75])} `; }
  return o;
};
const ARM_W: [number, number, number] = [MASS.bOberarm * MASS.kopf * 0.945, 100, 72];
type Bund = 'strick' | 'hemd' | 'kein';
type ArmProps = {s: Pt; e: Pt; h: Pt; hand?: Pt; w?: [number, number, number]; fill: string; bund?: Bund; k: string; falten?: number; achsel?: Pt; brust?: Pt; linie?: [Pt, Pt]}; // achsel und brust: dort geht der Ärmel ohne Kante in den Rumpf über
const ArmReal: React.FC<ArmProps> = ({s, e, h, w = [ARM_W[0], ARM_W[1], ARM_W[2]], fill, bund = 'strick', k, falten = 1, achsel, brust, linie}) => {
  const u1 = nrm(sub(e, s)), u2 = nrm(sub(h, e)), kr2 = u1[0] * u2[1] - u1[1] * u2[0], pu = u1[0] * u2[0] + u1[1] * u2[1];
  const innen = kr2 >= 0 ? 1 : -1, beug = c01(Math.acos(Math.max(-1, Math.min(1, pu))) / 2.2), L1 = len(sub(e, s)), L2 = len(sub(h, e));
  const q1 = perp(u1), q2 = perp(u2);
  const bl = bund === 'kein' ? 0 : bund === 'hemd' ? 44 : 34;
  // Oberarm: Deltarundung, Einzug darunter, Ellbogen. Unterarm: Muskelbauch im oberen Drittel, dann schmal, Stoff staut sich über dem Bund
  const oben = [[0, 0.5], [0.05, 0.52], [0.13, 0.535], [0.26, 0.53], [0.42, 0.485], [0.6, 0.46], [0.78, 0.475], [0.92, 0.5], [1, 0.49]];
  const unten = [[0, 0.5], [0.1, 0.525], [0.26, 0.53], [0.42, 0.49], [0.6, 0.44], [0.76, 0.42], [0.88, 0.47], [0.95, 0.44], [1, 0.34]];
  const wO = (u: number) => mix(w[0], w[1], u), wU = (u: number) => mix(w[1], w[2], c01(u * 0.95));
  const hE = sub(h, mul(u2, bl));
  const rohr = (a: Pt, u: Pt, L: number, tab: number[][], br: (u: number) => number, ed: number, key: string): Pt[] => {
    const q = perp(u), l: Pt[] = [], r: Pt[] = [];
    tab.forEach(([t, b], i) => { const am = key.endsWith('u') && t < 0.2 ? 0 : 0.045, un = 1 + am * noise2D(key, i, 0), un2 = 1 + am * noise2D(key, i, 7), c = add(a, mul(u, t * L)); l.push(add(c, mul(q, b * br(t) * un))); r.push(sub(c, mul(q, b * br(t) * un2))); });
    const dom = [mul(q, -0.4), [0, 0] as Pt, mul(q, 0.4)].map((v, i) => add(sub(a, mul(u, br(0) * (key.endsWith('u') ? (i === 1 ? 0.56 : 0.27) : i === 1 ? 0.5 : 0.36))), mul(v, br(0))));
    const rund2 = ed ? [mul(q, 0.36), [0, 0] as Pt, mul(q, -0.36)].map((v, i) => add(add(add(a, mul(u, L)), mul(v, br(1))), mul(u, br(1) * (i === 1 ? ed : ed * 0.78)))) : [];
    return [...l, ...rund2, ...r.reverse(), ...dom];
  };
  // Mit linie (Trapezpunkt, Acromion) läuft die Schulter ohne Absatz vom Hals in den Oberarm: Trapez, Acromion, Deltarundung, Außenarm
  const ausw = !linie || !brust ? -innen : (s[0] - brust[0]) * q1[0] + (s[1] - brust[1] - 40) * q1[1] >= 0 ? 1 : -1, zurBrust = -ausw;
  const kante = (v: number, von: number) => oben.slice(von).map(([t, bb], i) => add(add(s, mul(u1, t * L1)), mul(q1, v * bb * wO(t) * (1 + (t > 0.85 ? 0 : 0.03) * noise2D(k + 'o', i, v)))));
  const mitSchulter = (): string => {
    const [tr, ac0] = linie as [Pt, Pt], sx = Math.sign(s[0] - (brust as Pt)[0]) || 1;
    const vorn: Pt[] = [tr, add(mixP(tr, ac0, 0.5), [0, -1]), ac0];
    // Deltamuskel: flacher Übergang, breiteste Stelle erst auf halber Höhe des Oberarms
    [[0.44, 0.66], [0.8, 0.2], [0.97, -0.4]].forEach(([a, c]) => { const p = add(s, add(mul(q1, ausw * a * w[0] * 0.48), mul(u1, -c * w[0] * 0.4))); if (len(sub(p, ac0)) > 22 && (p[0] - ac0[0]) * sx > 8) vorn.push(p); });
    const ende = [ausw * 0.36, 0, -ausw * 0.36].map((v, i) => add(add(add(s, mul(u1, L1)), mul(q1, v * w[1])), mul(u1, w[1] * (i === 1 ? 0.42 : 0.33))));
    return `${K([...vorn, ...kante(ausw, vorn.length > 4 ? 3 : 2), ...ende, ...kante(zurBrust, 3).reverse()])} L ${P(add(s, mul(u1, L1 * 0.1)))} Z`;
  };
  const dO = linie && brust ? mitSchulter() : K(rohr(s, u1, L1, oben, wO, 0.42, k + 'o'), true), dU0 = rohr(e, u2, len(sub(hE, e)), unten, wU, 0, k + 'u');
  // Ellbogen als Ecke (Olecranon), nicht als runder Schlauch
  const spitze = add(e, mul(nrm(sub(u1, u2)), w[1] * mix(0.46, 0.6, beug)));
  const dU = K(dU0, true);
  const dE = beug > 0.2 && pu >= 0.1 ? K(rund([add(e, mul(q1, -innen * w[1] * 0.44)), spitze, add(e, mul(q2, -innen * w[1] * 0.46)), e], 12, 1), true) : beug <= 0.2 ? K(rund(Array.from({length: 10}, (_, i): Pt => add(e, [Math.cos((i / 10) * 2 * Math.PI) * w[1] * 0.497, Math.sin((i / 10) * 2 * Math.PI) * w[1] * 0.497])), 10, 1), true) : '';
  const scharf = pu < 0.1; // Unterarm liegt vor dem Oberarm
  const kn = add(e, mul(nrm(sub(u2, u1)), w[1] * 0.4 * (0.4 + beug))); // Innenknick
  const nb = nrm(sub(spitze, kn));
  const f: string[] = [], fs: string[] = [];
  const F = (a: Pt, b: Pt, bauch: number, n = 6, l = 13) => { f.push(falte(a, b, bauch)); if (n) fs.push(faltSchatten(a, b, bauch, n, l, k + f.length)); };
  if (falten > 0) {
    if (beug > 0.18) {
      F(add(kn, mul(u1, 2)), add(kn, mul(nrm(add(nb, mul(u1, -0.35))), w[1] * 0.72)), 9 * innen, 7);
      F(add(kn, mul(u2, 6)), add(kn, mul(nrm(add(nb, mul(u2, 0.55))), w[1] * 0.6)), -8 * innen, 6);
      F(sub(kn, mul(u1, 20)), add(sub(kn, mul(u1, 20)), mul(nrm(add(nb, mul(u1, -0.95))), w[1] * 0.5)), 7 * innen, 4);
      F(add(kn, mul(u2, 28)), add(add(kn, mul(u2, 28)), mul(nrm(add(nb, mul(u2, 1.1))), w[1] * 0.38)), -6 * innen, 0);
    } else {
      const m = add(e, mul(q1, innen * w[1] * 0.46));
      F(m, add(m, add(mul(q1, -innen * w[1] * 0.6), mul(u1, 16))), 8 * innen, 6); F(add(m, mul(u1, -34)), add(add(m, mul(u1, -34)), add(mul(q1, -innen * w[1] * 0.42), mul(u1, -8))), -7 * innen, 4);
      F(add(m, mul(u1, 30)), add(add(m, mul(u1, 30)), add(mul(q1, -innen * w[1] * 0.34), mul(u1, 14))), 5 * innen, 0);
    }
    // Zugfalten vom Schultergelenk, Stauchfalten im Zickzack über dem Bund
    const ac = add(add(s, mul(u1, w[0] * 0.55)), mul(q1, innen * w[0] * 0.49));
    F(ac, add(add(s, mul(u1, L1 * 0.36)), mul(q1, -innen * w[0] * 0.08)), 8 * innen, 6); F(add(ac, mul(u1, 14)), add(add(s, mul(u1, L1 * 0.52)), mul(q1, innen * w[0] * 0.14)), 7 * innen, 0);
    [0, 1, 2].forEach((i) => { const c = sub(hE, mul(u2, 9 + i * 15)), sd = i % 2 ? 1 : -1, b = w[2] * 0.5; F(add(c, mul(q2, sd * b)), add(add(c, mul(u2, 6 - i * 2)), mul(q2, -sd * b * (0.35 - i * 0.2))), 6 * sd, i ? 0 : 4, 9); });
  }
  // Schattenseite: Striche quer über den Schlauch
  const ks = (a: Pt, u: Pt, L: number, br: (u: number) => number, von: number, bis: number, n: number, key: string) => { const q = perp(u), sd = q[0] * SCHATTEN[0] + q[1] * SCHATTEN[1] > 0 ? 1 : -1; let o = ''; for (let i = 0; i < n; i++) { const t = mix(von, bis, i / n), c = add(a, mul(u, t * L)), b = br(t) * 0.47, l = br(t) * (0.2 + 0.07 * noise2D(key, i, 0)) * Math.sin(Math.PI * (0.15 + 0.75 * (i / n))); o += `M ${P(add(c, mul(q, sd * b)))} Q ${P(add(add(c, mul(q, sd * (b - l * 0.5))), mul(u, 5)))} ${P(add(add(c, mul(q, sd * (b - l))), mul(u, 3)))} `; } return o; };
  const sch = ks(s, u1, L1, wO, 0.3, 0.84, Math.round(L1 / 13), k + 'a') , sch2 = ks(e, u2, len(sub(hE, e)), wU, 0.16, 0.86, Math.round(L2 / 13), k + 'b');
  const achs = (t: number, v: number): Pt => add(add(s, mul(u1, t * L1)), mul(q1, zurBrust * v * wO(t)));
  const ik = kante(zurBrust, 3);
  // Fläche knapp unter der Schulterlinie deckt die Innenkante des Ärmels, die Linie oben bleibt stehen
  const sx0 = brust && s[0] < brust[0] ? -1 : 1, hoch2 = !!linie && u1[1] < 0.62, decke = linie && brust ? `M ${[add(linie[0], [-sx0 * 15, 14]), add(linie[0], add(mul(nrm(sub(linie[0], linie[1])), 14), [0, -0.8])), add(linie[0], [0, -0.3]), add(mixP(linie[0], linie[1], 0.5), [0, 5]), add(linie[1], [-sx0 * 4, 9]), s, brust].map(P).join(' L ')} Z` : '';
  const li = React.useContext(Licht), flick = brust ? <g>
    {decke && <Fl d={decke} c={fill} />}
    {hoch2 && achsel && <Fl d={`M ${[ik[1], ik[0], add(achsel, [sx0 * 1, 4]), add(achsel, [-sx0 * 20, 0]), brust, s].map(P).join(' L ')} Z`} c={fill} />}
    <path d={K(rund(huelle2([[add(s, mul(u1, 18)), w[0] * (hoch2 ? 0.42 : 0.33)], [brust, w[0] * 0.36], [achs(0.2, 0.2), w[0] * 0.24], [add(mixP(s, brust, 0.42), [0, -w[0] * 0.1]), w[0] * 0.3], [achs(0.12, 0.42), w[0] * 0.2], [add(add(ik[0], mul(u1, -5)), mul(q1, -zurBrust * 9)), 12]]), 22, 1), true)} fill={tonVon(fill, li)} />
    {achsel && <Z d={K([add(add(s, mul(q1, 0)), [(brust[0] - s[0]) * 0.34, -w[0] * 0.44]), add(mixP(s, brust, 0.52), [0, -4]), add(mixP(achsel, brust, 0.12), [0, -20])])} w={2.2} a={0.5} e={0.6} k={k + 'na'} />}
    {hoch2 && achsel ? <Z d={K([ik[3], ik[2], ik[1], add(mixP(ik[0], achsel, 0.4), [0, 1]), add(achsel, [0, 6]), add(achsel, [0, 24])])} w={6} a={0.7} e={0.5} m={0.4} k={k + 'ax'} /> : <Z d={K([achs(0.0, 0.2), achs(0.1, 0.4), add(ik[0], mul(q1, zurBrust * 1)), ik[1], ik[2]])} w={6.4} a={0.05} e={0.8} m={0.85} k={k + 'ax'} />}
  </g> : null;
  return (
    <g>
      {scharf ? <><Teil d={[dO, dE].filter(Boolean)} c={fill} lw={5.6} off={19} /><Z d={sch} w={1.8} a={0.9} e={0.1} m={0.2} k={k + 's1'} />{flick}<Teil d={[dU, dE].filter(Boolean)} c={fill} lw={5.6} off={19} /></>
        : <><Teil d={[dO, dU, dE].filter(Boolean)} c={fill} lw={5.6} off={19} /><Z d={sch} w={1.8} a={0.9} e={0.1} m={0.2} k={k + 's1'} />{flick}</>}
      <Z d={sch2} w={1.8} a={0.9} e={0.1} m={0.2} k={k + 's2'} />
      <Z d={fs.join(' ')} w={1.7} a={0.9} e={0.05} m={0.2} k={k + 'fs'} />
      <Z d={f.join(' ')} w={3.6} a={0.95} e={0.05} m={0.18} k={k + 'f'} />
    </g>
  );
};
// Bund wird nach der Hand gezeichnet, damit das Handgelenk aus dem Ärmel kommt
const BundReal: React.FC<{e: Pt; h: Pt; b: number; fill: string; bund: Bund; k: string}> = ({e, h, b, fill, bund, k}) => {
  const u2 = nrm(sub(h, e)), q2 = perp(u2), bl = bund === 'hemd' ? 44 : 34, hE = sub(h, mul(u2, bl)), w = [0, 0, b];
  const bw = w[2] * 0.46;
  const bk = (t: number, v: number): Pt => { const c = add(hE, mul(u2, t * bl)), bg = bund === 'hemd' ? 6 : 5; return add(add(c, mul(q2, v * bw * (bund === 'hemd' ? 1.08 : 1))), mul(u2, bg * (1 - v * v))); };
  const bd = `${K([bk(-0.1, -1), bk(0.5, -1.04), bk(1, -0.96)])} ${K([bk(1, -0.96), bk(1, 0), bk(1, 0.96)]).replace('M', 'L')} ${K([bk(1, 0.96), bk(0.5, 1.04), bk(-0.1, 1)]).replace('M', 'L')} Z`;
  return <g>      <Teil d={bd} c={fill} lw={4.6} />
        {bund === 'strick' ? <Z d={Array.from({length: 9}, (_, i) => { const v = -0.8 + i * 0.2; return `M ${P(bk(0.08, v))} L ${P(bk(0.9, v))}`; }).join(' ')} w={1.7} a={0.6} e={0.4} k={k + 'r'} />
          : <><Z d={K([bk(0.86, -0.95), bk(0.86, 0), bk(0.86, 0.95)])} w={1.6} a={0.6} e={0.6} k={k + 'r'} /><circle cx={bk(0.5, 0.45)[0]} cy={bk(0.5, 0.45)[1]} r={4.2} fill={PAP} stroke={TU} strokeWidth={2} /></>}</g>;
};
// Schlagschatten des Bunds auf dem Handgelenk
const BundSchatten: React.FC<{h: Pt; u: Pt; b: number; k: string}> = ({h, u, b, k}) => { const q = perp(u); return <Z d={Array.from({length: 9}, (_, i) => { const v = -0.85 + i * 0.21, a = add(add(h, mul(q, v * b)), mul(u, 6 * (1 - v * v) - 2)), l = 9 + 6 * c01((v * (q[0] * SCHATTEN[0] + q[1] * SCHATTEN[1]) + 1) / 2); return `M ${P(a)} L ${P(add(a, mul(u, l)))}`; }).join(' ')} w={2} a={0.95} e={0.1} m={0.15} k={k} />; };

type Haende = {e: Pt; h: Pt; pose: HandPose; v: V; n: V; vor: number; hinterKopf?: boolean}; // vor: Reihenfolge, größer = weiter vorn
const mm = 1.087;
const HandAn: React.FC<{q: Haende; links: boolean; k: string; bund: Bund; fill?: string; ebene?: HandProps['ebene']}> = ({q, links, k, bund, fill = ROT, ebene}) => {
  const u = nrm(sub(q.h, q.e)), g = add(q.h, mul(u, 16));
  return <g><g transform={`translate(${P(g)}) scale(${mm})`}><Hand3 pose={q.pose} v={q.v} n={q.n} links={links} arm={[-u[0], -u[1], 0]} armLang={40} k={k} ebene={ebene} /></g>{bund !== 'kein' && ebene !== 'vorn' && <BundReal e={q.e} h={q.h} b={74} fill={fill} bund={bund} k={k + 'bu'} />}{bund !== 'kein' && ebene !== 'vorn' && <BundSchatten h={q.h} u={u} b={26} k={k + 'bs'} />}</g>;
};
const mischH = (a: Haende, b: Haende, t: number): Haende => ({e: mixP(a.e, b.e, t), h: mixP(a.h, b.h, t), pose: mischPose(a.pose, b.pose, t), v: lin3(a.v, b.v, t), n: lin3(a.n, b.n, t), vor: t > 0.45 ? b.vor : a.vor, hinterKopf: t > 0.6 ? b.hinterKopf : a.hinterKopf});

// ---------- Rumpf: Punkte im Raum, drehbar ----------
const HALS_KURZ = 24; // so viel tiefer sitzt der Kopf auf den Schultern, Ursprung bleibt die Augenhöhe
// Kragenlinien als geschlossene Kurve im Raum (halbe Seite von hinten nach vorn). Hinten hoch, vorn tief, wie der Halsansatz selbst
const RING: V[] = [[0, 162, -74], [34, 164, -68], [61, 173, -48], [69, 187, -16], [58, 201, 16], [32, 211, 34], [0, 215, 40]];
const FALZ: V[] = [[0, 167, -71], [34, 168, -65], [60, 173, -46], [67, 182, -15], [56, 200, 17], [29, 218, 42], [0, 230, 52]]; // Umschlagkante des Hemdkragens
const BAND: V[] = [[0, 171, -79], [36, 174, -72], [68, 184, -51], [78, 199, -16], [66, 212, 19], [36, 222, 39], [0, 226, 46]];
const ringBild = (h: V[], w: Blickwinkel): Pt[] => {
  const g = [...h, ...h.slice(1, -1).reverse().map((v) => spiegel(v, -1))], n = g.length, o: Pt[] = [];
  for (let i = 0; i < n * 6; i++) { const a = Math.floor(i / 6), q = [0, 1, 2].map((c) => cr([-1, 0, 1, 2].map((d) => g[(a + d + n) % n][c]), (i % 6) / 6)) as V; o.push(bild(q, w)); }
  return o; // Punkt 0 = Nacken, Mitte = Halsgrube, erste Hälfte rechts
};
// Sichtbarer vorderer Bogen von der linken zur rechten Außenkante, dazu der hintere Bogen
const bogen = (ring: Pt[]): {vorn: Pt[]; hinten: Pt[]} => {
  const n = ring.length, x = ring.map((q) => q[0]), l = x.indexOf(Math.min(...x)), re = x.indexOf(Math.max(...x)), vorn: Pt[] = [], hinten: Pt[] = [];
  for (let i = l; i >= re; i--) vorn.push(ring[i]);
  for (let i = l; i <= n + re; i++) hinten.push(ring[i % n]);
  return {vorn, hinten};
};
const poly = (p: Pt[]) => p.map(P).join(' L ');
// HALS: nach vorn geneigt. Nackenlinie hohl in den Trapezmuskel, Kehle läuft zur Halsgrube zurück. Beides endet unter dem Kragen
const Hals: React.FC<{w: Blickwinkel; k: string; kinn: Pt; hemd: boolean}> = ({w, k, kinn, hemd}) => {
  const t = c01(Math.abs(w.dreh) / 25), g = w.dreh < 0 ? -1 : 1, b = (x: number, y: number, z: number) => bild([x, y, z], w);
  const zw = (a: Pt[], c: Pt[], s: number): Pt[] => a.map((q, i) => { const m = mixP(q, c[i], t); return [m[0] * s * g, m[1]] as Pt; });
  const li = zw([[62, 30], [59, 90], [58, 130], [60, 154], [67, 180], [84, 206]], [...(hemd ? [[74, 30], [78, 88], [73, 120], [69, 150]] : [[96, 16], [93, 72], [78, 122], [73, 150]]) as Pt[], [76, 174], [95, 204]], -1), re = zw([[60, 50], [58, 96], [58, 130], [60, 154], [67, 180], [84, 206]], [[60, 90], [57, 118], [51, 146], [46, 170], [45, 192], [50, 226]], 1);
  const grube = b(0, 205, 40), scm = K([mixP([-52 * g, 100], [-66 * g, 104], t), mixP([-46 * g, 136], [-55 * g, 138], t), mixP([-30 * g, 174], [-26 * g, 176], t), add(grube, [-8 * g, -2]), add(grube, [-2 * g, 3])]);
  const scm2 = K([mixP([31 * g, 174], [41 * g, 174], t), mixP([19 * g, 194], [32 * g, 194], t), add(grube, [7 * g, 2])]);
  // Kinnschatten: Sichel unter dem Kiefer, folgt der Rundung des Halses und ist unter dem Kinn am tiefsten
  const oben: Pt[] = [add(kinn, [-84, -52]), add(kinn, [-50, -24]), add(kinn, [-14, -6]), add(kinn, [22, -8]), add(kinn, [54, -30])], unten: Pt[] = [add(kinn, [-74, -36]), add(kinn, [-42, 4]), add(kinn, [-4, 24]), add(kinn, [32, 22]), add(kinn, [60, -2])];
  const id = 'ha' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const fl = `${K(li)} L 0 260 L ${K([...re].reverse()).slice(2)} Z`;
  return (
    <g>
      <Teil d={fl} lw={5} />
      <clipPath id={id}><path d={fl} /></clipPath>
      <g clipPath={`url(#${id})`}><Wasch d={K([add(kinn, [-104, -90]), add(kinn, [-80, -22]), add(kinn, [-40, 18]), add(kinn, [2, 36]), add(kinn, [44, 34]), add(kinn, [84, 10]), add(kinn, [104, -90])], true)} t={0.26} /><Z d={schraff(oben, unten, 24, k + 'ks')} w={2.3} a={0.9} e={0.35} m={0.3} k={k + 'k'} />
        <Z d={scm} w={3} a={0.1} e={0.35} m={0.66} k={k + 's'} /><Z d={scm2} w={2.2} a={0.1} e={0.5} m={0.7} k={k + 's2'} /></g>
    </g>
  );
};
// Schlagschatten eines Arms auf dem Rumpf: dichte Striche ab der Schattenkante, fallen nach rechts unten. Wird am Rumpf beschnitten, der Arm liegt darüber
const ArmSchatten: React.FC<{s: Pt; e: Pt; h: Pt; k: string}> = ({s, e, h, k}) => {
  const zug = (a: Pt, z: Pt, ba: number, bz: number, von: number, bis: number, l: number, key: string) => {
    const u = nrm(sub(z, a)), q = perp(u), L = len(sub(z, a)), pr = q[0] * SCHATTEN[0] + q[1] * SCHATTEN[1], sd = pr > 0 ? 1 : -1, n = Math.round((L * (bis - von)) / 8.5);
    if (Math.abs(pr) < 0.3) return '';
    return Array.from({length: n}, (_, i) => { const t = mix(von, bis, i / n), c = add(add(a, mul(u, t * L)), mul(q, sd * mix(ba, bz, t) * 0.36)), ll = (mix(ba, bz, t) * 0.12) / Math.abs(pr) + l * (0.9 + 0.16 * noise2D(key, i, 0)) * Math.min(1, 0.45 + Math.min(t - von, bis - t) * 5); return `M ${P(c)} L ${P(add(c, mul(SCHATTEN, ll)))}`; }).join(' ');
  };
  const u2 = nrm(sub(h, e));
  return <Z d={[zug(s, e, 114, 100, 0.42, 0.98, 24, k + '1'), zug(e, h, 100, 72, 0.06, 1, 30, k + '2'), zug(h, add(h, mul(u2, 92)), 76, 60, 0.05, 0.9, 24, k + '3')].join(' ')} w={2.5} a={1} e={0.12} m={0.2} k={k} />;
};
type RumpfProps = {w: Blickwinkel; hoch: number; fill: string; art: 'pullover' | 'hoodie' | 'hemd'; tief?: number; k: string; schulter?: [number, number]; children?: React.ReactNode};
// Schulterlinie = Trapezrand vom Hals zum Acromion (abfallend), dann Deltarundung. hoch zieht die Schultern zu den Ohren
const schulterPunkte = (w: Blickwinkel, s: 1 | -1, h: number) => {
  const b = (x: number, y: number, z: number) => bild([x * s, y - h * c01((x - 40) / 150) * c01((500 - y) / 150), z], w), ax = mb(MASS.bSchulterpunkte), ay = my(MASS.schulterpunkt), gx = mb(MASS.bSchulter) - ARM_W[0] * 0.54;
  return {hals: b(78, ay - 56, -8), trapez: b(126, ay - 23 + h * 0.06, -16), acro: b(ax, ay, -12), delta: b(ax + 14, ay + 30, -8), gelenk: b(gx, ay + 56, -4), brustP: b(gx * 0.6, ay + 40, 30), achsel: b(mb(MASS.bBrust) - 1, my(MASS.achsel), 8), brust: b(mb(MASS.bBrust) + 1, my(MASS.achsel) + 48, 8), taille: b(mb(MASS.bTaille), my(MASS.taille), 4), huefte: b(mb(MASS.bHuefte) - 1, my(MASS.saum), 0)};
};
// Halsöffnung: innen sieht man den hinteren Kragenrand mit Rippen, darunter liegt Schatten
const KragenInnen: React.FC<{w: Blickwinkel; fill: string; rippen?: boolean; k: string}> = ({w, fill, rippen = true, k}) => {
  const ring = ringBild(rippen ? RING : FALZ, w), h = bogen(ring).hinten, tief = h.map((q, i) => add(q, [0, 11 * Math.sin((Math.PI * i) / (h.length - 1)) ** 0.5]));
  return <g><Teil d={`M ${poly(ring)} Z`} c={TU} lw={3.4} /><Fl d={`M ${poly([...h, ...[...tief].reverse()])} Z`} c={fill} />{rippen && <Z d={Array.from({length: 18}, (_, i) => { const j = Math.round(((i + 0.5) / 18) * (h.length - 1)); return `M ${P(h[j])} L ${P(tief[j])}`; }).join(' ')} w={1.6} a={0.6} e={0.6} k={k} />}</g>;
};
// Rundhalsbündchen vorn: schmales Band, liegt flach auf, die Enden laufen in die Schulterlinie
const KragenVorn: React.FC<{w: Blickwinkel; fill: string; k: string}> = ({w, fill, k}) => {
  const a = bogen(ringBild(RING, w)).vorn, b = bogen(ringBild(BAND, w)).vorn, an = (p: Pt[], u: number): Pt => { const x = u * (p.length - 1), i = Math.min(p.length - 2, Math.floor(x)); return mixP(p[i], p[i + 1], x - i); };
  return <g><Teil d={`M ${poly([...a, ...[...b].reverse()])} Z`} c={fill} lw={3.4} />
    <Z d={Array.from({length: 23}, (_, i) => { const u = (i + 0.7) / 23.4; return `M ${P(mixP(an(a, u), an(b, u), 0.12))} L ${P(mixP(an(a, u), an(b, u), 0.85))}`; }).join(' ')} w={1.5} a={0.6} e={0.5} k={k} /></g>;
};
// Hohle Trapezkurve: vom Kragen steil ab, läuft tangential in die Schulterlinie
const hohl = (L: {hals: Pt; trapez: Pt; acro: Pt}): Pt[] => { const c = add(L.trapez, mul(nrm(sub(L.trapez, L.acro)), len(sub(L.trapez, L.hals)) * 0.5)); return [0, 0.25, 0.5, 0.75].map((u) => mixP(mixP(L.hals, c, u), mixP(c, L.trapez, u), u)); };
const Rumpf: React.FC<RumpfProps> = ({w, hoch, fill, art, tief = my(MASS.saum), k, schulter = [0, 0], children}) => {
  const L = schulterPunkte(w, -1, hoch * 40 + schulter[0]), R = schulterPunkte(w, 1, hoch * 40 + schulter[1]), b = (x: number, y: number, z: number) => bild([x, y, z], w);
  if (art !== 'hoodie') { const e = bogen(ringBild(art === 'hemd' ? FALZ : BAND, w)).vorn; L.hals = add(e[0], art === 'hemd' ? [-6, 12] : [1, 2]); R.hals = add(e[e.length - 1], art === 'hemd' ? [6, 12] : [-1, 2]); }
  const huefte = tief - my(MASS.saum), sack = art !== 'hemd'; // Strick und Sweat stauen sich über dem Bund
  const kontur = [...hohl(L), L.trapez, add(mixP(L.trapez, L.acro, 0.5), [0, -1]), add(L.acro, [9, 6]), L.delta, add(L.gelenk, [8, 40]), L.achsel, L.brust, L.taille, ...(sack ? [add(L.huefte, [-5, huefte - 66]), add(L.huefte, [-1, huefte - 40])] : []), add(L.huefte, [sack ? 7 : 0, huefte])], rk = [...hohl(R), R.trapez, add(mixP(R.trapez, R.acro, 0.5), [0, -1]), add(R.acro, [-9, 6]), R.delta, add(R.gelenk, [-8, 40]), R.achsel, R.brust, R.taille, ...(sack ? [add(R.huefte, [5, huefte - 66]), add(R.huefte, [1, huefte - 40])] : []), add(R.huefte, [sack ? -7 : 0, huefte])];
  const saum = [add(L.huefte, [sack ? 7 : 0, huefte]), b(0, tief + 16, 80), add(R.huefte, [sack ? -7 : 0, huefte])];
  const fl = `${K(kontur)} L ${K(saum).slice(2)} L ${K([...rk].reverse()).slice(2)} Z`;
  const f: string[] = [], fs: string[] = [];
  const F = (p: Pt, q: Pt, bauch: number, n = 6, l = 14) => { f.push(falte(p, q, bauch)); if (n) fs.push(faltSchatten(p, q, bauch, n, l, k + f.length)); };
  // Zugfalten von beiden Achseln zur Brust, hängende Falten zwischen Brust und Bund
  F(add(L.achsel, [8, 6]), b(-96, 404, 70), -12, 8); F(add(L.brust, [6, 14]), b(-116, 470, 66), -10, 4);
  F(add(R.achsel, [-8, 8]), b(92, 408, 70), 12, 7); F(add(R.brust, [-6, 16]), b(118, 474, 66), 10, 0);
  F(add(L.taille, [4, 50]), b(-76, tief - 84, 80), 10, 8); F(add(L.taille, [2, 92]), b(-60, tief - 54, 80), 10, 5); F(add(R.taille, [-4, 44]), b(84, tief - 88, 80), -10, 6); F(add(R.taille, [-4, 86]), b(66, tief - 56, 80), -10, 5);
  if (sack) { F(b(-118, tief - 62, 60), b(-70, tief - 38, 78), 6, 0); F(b(92, tief - 58, 66), b(134, tief - 46, 50), 5, 0); }
  const id = 'ru' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  // Schattenseite rechts am Rumpf
  const seite = Array.from({length: 31}, (_, i) => { const y = 330 + i * 14.5, x = mix(R.achsel[0], R.taille[0], c01((y - 392) / 184)) + 18 * c01((y - 600) / 150), l = 46 + 16 * noise2D(k + 'x', i, 0); return `M ${P([x + 4, y])} Q ${P([x - l * 0.5, y + 12])} ${P([x - l, y + 14])}`; }).join(' ');
  return (
    <g>
      <Teil d={fl} c={fill} lw={5.6} off={34} />
      <clipPath id={id}><path d={fl} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <Z d={seite} w={1.9} a={0.9} e={0.05} m={0.2} k={k + 'se'} />
        <Z d={fs.join(' ')} w={1.8} a={0.9} e={0.05} m={0.2} k={k + 'fs'} /><Z d={f.join(' ')} w={3.6} a={0.95} e={0.05} m={0.18} k={k + 'f'} />
        {art !== 'hemd' && <><Z d={K([add(L.huefte, [0, huefte - 40]), b(0, tief - 24, 82), add(R.huefte, [0, huefte - 40])])} w={4} a={0.7} e={0.7} k={k + 'bu'} />
          <Z d={Array.from({length: 34}, (_, i) => { const u = (i + 0.5) / 34, p = mixP(add(L.huefte, [0, huefte - 40]), add(R.huefte, [0, huefte - 40]), u), y = 16 * 4 * u * (1 - u); return `M ${P([p[0], p[1] + y + 5])} L ${P([p[0], p[1] + y + 34])}`; }).join(' ')} w={1.7} a={0.6} e={0.4} k={k + 'rb'} /></>}
        {art === 'hemd' && <><Z d={`${K([b(-9, 234, 56), b(-10, 420, 84), b(-10, tief + 18, 82)])} ${K([b(13, 234, 56), b(13, 420, 84), b(13, tief + 18, 82)])}`} w={2.8} a={0.8} e={0.8} k={k + 'kl'} />{[296, 378, 460, 542, 624, 706].map((y) => { const p = b(2, y, y < 420 ? mix(60, 84, smooth(0.5 + (y - 234) / 372) * 2 - 1) : 84); return <circle key={y} cx={p[0]} cy={p[1]} r={5} fill={PAP} stroke={TU} strokeWidth={2.2} />; })}</>}
        {children}
      </g>
      {art !== 'hoodie' && <KragenInnen w={w} fill={fill} rippen={art === 'pullover'} k={k + 'ki'} />}
    </g>
  );
};
// Der Hals endet überall unter dem vorderen Kragenbogen
const Ausschnitt = (w: Blickwinkel, hemd: boolean) => { const a = bogen(ringBild(hemd ? FALZ : RING, w)).vorn, b = hemd ? a : bogen(ringBild(BAND, w)).vorn, m = a.map((q, i) => mixP(q, b[Math.round((i / (a.length - 1)) * (b.length - 1))], 0.5)); return `M ${P(add(m[0], [-30, -400]))} L ${P(add(m[0], [-30, -3]))} L ${poly(m)} L ${P(add(m[m.length - 1], [30, -3]))} L ${P(add(m[m.length - 1], [30, -400]))} Z`; };

// =====================================================================================================
export type HaltungDu = 'haengt' | 'gruss' | 'verschraenkt' | 'haende_hoch' | 'nacken' | 'kinn';
const HP = HAND_POSEN;
const DU_HALTUNG: Record<HaltungDu, {nah: Haende; fern: Haende}> = {
  haengt: {nah: {e: [-218, 640], h: [-202, 898], pose: HP.locker, v: [0.02, 1, 0.12], n: [-0.72, 0, 0.7], vor: 2}, fern: {e: [213, 638], h: [203, 894], pose: HP.locker, v: [-0.05, 1, 0.1], n: [0.8, 0, 0.6], vor: 1}},
  gruss: {nah: {e: [-262, 606], h: [-280, 366], pose: HP.offen, v: [-0.12, -1, 0.12], n: [0.1, 0, -1], vor: 3}, fern: {e: [213, 638], h: [203, 894], pose: HP.locker, v: [-0.05, 1, 0.1], n: [0.8, 0, 0.6], vor: 1}},
  verschraenkt: {nah: {e: [-238, 596], h: [26, 546], pose: {...HP.offen, finger: [[14, 14, 8], [16, 16, 10], [20, 20, 12], [26, 24, 12]], spreiz: [2, 0, 1, 3], daumen: [[48, 48, -14], [56, 78, -16], [54, 106, -14]]}, v: [1, -0.22, -0.1], n: [0.1, 0.25, 1], vor: 3}, fern: {e: [218, 606], h: [-34, 590], pose: HP.faust, v: [-1, 0.05, 0], n: [0, 0, 1], vor: 1}},
  haende_hoch: {nah: {e: [-274, 582], h: [-258, 350], pose: HP.offen, v: [-0.06, -1, 0.12], n: [0.12, 0, -1], vor: 3}, fern: {e: [262, 574], h: [254, 342], pose: HP.offen, v: [0.1, -1, 0.12], n: [-0.12, 0, -1], vor: 3}},
  nacken: {nah: {e: [-386, 392], h: [-186, 180], pose: {...HP.locker, finger: [...HP.locker.finger.slice(0, 2), [30, 40, 24], [22, 20, 12]] as HandPose['finger']}, v: [0.86, -0.5, -0.5], n: [-0.3, -0.5, 0.8], vor: 0, hinterKopf: true}, fern: {e: [213, 638], h: [203, 894], pose: HP.locker, v: [-0.05, 1, 0.1], n: [0.8, 0, 0.6], vor: 1}},
  kinn: {nah: {e: [-104, 556], h: [14, 312], pose: {finger: [[58, 66, 34], [66, 82, 44], [70, 86, 46], [72, 84, 46]], spreiz: [0, 0, 0, 0], daumen: [[46, 56, -22], [50, 90, -30], [44, 120, -34]]}, v: [0.12, -1, 0.1], n: [0.25, -0.15, 1], vor: 4}, fern: {e: [214, 616], h: [-24, 610], pose: HP.locker, v: [-1, 0.12, 0.1], n: [0, -0.25, 1], vor: 2}},
};
const DU_STANDARD: Partial<Record<AusdruckReal, HaltungDu>> = {selbstsicher: 'verschraenkt', ertappt: 'haende_hoch', zoegernd: 'nacken', nachdenklich: 'kinn', neutral: 'haengt', freundlich: 'haengt'};
export type FigurProps = {x?: number; y?: number; s?: number; f?: number; ausdruck?: AusdruckReal; nach?: AusdruckReal; uebergang?: number; haltung?: HaltungDu; arm?: number; blick?: Pt; blink?: number; sprich?: number; dreh?: number; nick?: number; tief?: number; k?: string};
type Kleid = {art: 'pullover' | 'hoodie' | 'hemd'; fill: string; bund: Bund};
const Halbfigur: React.FC<FigurProps & {kleid: Kleid; Kopf: React.FC<KopfReal & {ebene?: 'alles' | 'hinten'}>; standard: HaltungDu}> = ({x = 0, y = 0, s = 1, f = 0, ausdruck = 'neutral', nach, uebergang = 0, haltung, arm = 1, blick = [0, 0], blink, sprich = 0, dreh = 0, nick = 0, tief = my(MASS.saum), k = 'fi', kleid, Kopf, standard}) => {
  const g = mieneVon(ausdruck, nach, uebergang), at = atem(f), wB = {dreh: dreh * 0.95, nick: 0}, hoch = g.schulter * 0.9 + at * 0.03;
  const h0 = DU_HALTUNG.haengt, h1 = DU_HALTUNG[haltung ?? standard], t = smooth(arm);
  const L = schulterPunkte(wB, -1, hoch * 40), R = schulterPunkte(wB, 1, hoch * 40);
  // Haltungen gelten für DU_DREH: bei anderer Drehung wandern Ellbogen und hängende Hände mit der Schulter
  const wR = {dreh: 25, nick: 0}, schub = (q: Haende, g0: Pt, s1: 1 | -1): Haende => { const d = g0[0] - schulterPunkte(wR, s1, 0).gelenk[0]; return {...q, e: add(q.e, [d, 0]), h: add(q.h, [d * mix(0.35, 1, c01((q.h[1] - 600) / 200)), 0])}; };
  const nah = schub(mischH(h0.nah, h1.nah, t), L.gelenk, -1), fern = schub(mischH(h0.fern, h1.fern, t), R.gelenk, 1);
  const bl = blink ?? blinzeln(f, 30), hw = {dreh: dreh + g.dreh, nick: nick + g.nick}, kinn = add(bild(FG(126, 0), hw), [0, 16 + HALS_KURZ]);
  const armEl = (q: Haende, seite: 'nah' | 'fern') => { const S = seite === 'nah' ? L : R; return <g key={seite}>
    <ArmReal s={S.gelenk} e={q.e} h={q.h} fill={kleid.fill} brust={S.brustP} achsel={S.achsel} linie={[S.trapez, S.acro]} bund={kleid.bund} w={kleid.art === 'hoodie' ? [ARM_W[0] + 5, ARM_W[1] + 8, ARM_W[2] + 8] : ARM_W} k={k + seite} />
    <HandAn q={q} links={seite === 'fern'} k={k + seite + 'h'} bund={kleid.bund} fill={kleid.fill} />
  </g>; };
  const id = 'fig' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const kopf = <g transform={`translate(0 ${n1(16 + HALS_KURZ - at * 1.2 - hoch * 4)}) rotate(${n1(g.roll)} -14 130)`}><Kopf ausdruck={ausdruck} nach={nach} uebergang={uebergang} blick={blick} blink={bl} sprich={sprich} dreh={dreh} nick={nick} k={k + 'k'} /></g>;
  const arme = [{q: fern, n: 'fern' as const}, {q: nah, n: 'nah' as const}];
  return (
    <g transform={`translate(${x} ${n1(y - HALS_KURZ * s)}) scale(${s})`}><Feder.Provider value={feder(s)}>
      {fern.vor === 0 && armEl(fern, 'fern')}
      <Rumpf w={wB} hoch={hoch} fill={kleid.fill} art={kleid.art} tief={tief} k={k + 'r'}>{[...(nah.hinterKopf ? [] : [{q: nah, S: L, n: 'n'}]), ...(fern.vor > 0 ? [{q: fern, S: R, n: 'f'}] : [])].map(({q, S, n}) => <ArmSchatten key={n} s={S.gelenk} e={q.e} h={q.h} k={k + 'as' + n} />)}</Rumpf>
      {nah.hinterKopf && armEl(nah, 'nah')}
      {kleid.art !== 'hoodie' && <><clipPath id={id}><path d={Ausschnitt(wB, kleid.art === 'hemd')} /></clipPath><g clipPath={`url(#${id})`}><Hals w={wB} kinn={kinn} hemd={kleid.art === 'hemd'} k={k + 'ha'} /></g></>}
      {kleid.art === 'pullover' && <KragenVorn w={wB} fill={kleid.fill} k={k + 'kv'} />}
      {arme.filter((q) => q.q.vor > 0 && q.q.vor < 3 && !q.q.hinterKopf).map((q) => armEl(q.q, q.n))}
      {kleid.art === 'hemd' && <HemdKragen w={wB} fill={kleid.fill} k={k + 'hk'} />}
      {kopf}
      {kleid.art === 'hoodie' && <Kordel w={wB} schwung={at} k={k + 'kd'} />}
      {arme.filter((q) => q.q.vor >= 3 && !q.q.hinterKopf).map((q) => armEl(q.q, q.n))}
    </Feder.Provider></g>
  );
};
// Hemdkragen: liegt oben am Hals an, fällt über die Umschlagkante auf die Schulter. Außenkante läuft in die Schulterlinie
const HemdKragen: React.FC<{w: Blickwinkel; fill: string; k: string}> = ({w, fill, k}) => {
  const abt = (h: V[], s: number, n: number): Pt[] => Array.from({length: n}, (_, i) => bild(spiegel(kurveAn(h, i / (n - 1)), s), w));
  const ab = (p: Pt[], s: number) => { const x = p.map((q) => q[0] * s); return p.slice(Math.min(25, x.indexOf(Math.max(...x)))); }; // ab der Außenkante, auf der abgewandten Seite spätestens ab der Schulter
  const blatt = (s: number) => {
    const falz = ab(abt([...FALZ.slice(0, 6), [2, 232, 54]], s, 40), s);
    const rand = ab(abt([[0, 192, -84], [46, 194, -74], [76, 202, -44], [87, 211, -8], [81, 232, 26], [70, 256, 50], [60, 274, 60]], s, 40).slice(0, 34), s);
    const a = falz[0], c = rand[0], q = sub(c, a), rueck = K([a, add(a, [4 * s, 1.5]), add(add(a, mul(q, 0.55)), [3 * s, -3]), c]); // runder Umschlag
    return {falz, rand, rueck, spitze: bild([62 * s, 278, 60], w)};
  };
  return <g>{[1, -1].map((s) => { const {falz, rand, rueck, spitze} = blatt(s), u = [rand[Math.floor(rand.length * 0.35)], rand[rand.length - 1], spitze];
    return <g key={s}><Teil d={`${rueck} L ${poly(rand.slice(1))} L ${P(spitze)} L ${poly([...falz].reverse())} Z`} c={fill} lw={4.4} />
      <Z d={schraff(u.map((q) => add(q, [2, 3])), u.map((q) => add(q, [13, 16])), 12, k + s)} w={1.9} a={0.9} e={0.1} m={0.2} k={k + 'k' + s} /></g>; })}</g>;
};
const Kordel: React.FC<{w: Blickwinkel; schwung: number; k: string}> = ({w, schwung, k}) => {
  const b = (x: number, y: number, z: number) => bild([x, y, z], w);
  return <g>{[-1, 1].map((s) => { const o = b(26 * s, 228, 80), l = s < 0 ? 122 : 106, u = add(o, [s * 5 + schwung * 1.5, l]), d = K([o, add(o, [s * 7, l * 0.4]), u]); return <g key={s}>
    <path d={d} fill="none" stroke={TU} strokeWidth={9} strokeLinecap="round" /><path d={d} fill="none" stroke={PAP} strokeWidth={5} strokeLinecap="round" />
    <path d={`M ${P(u)} L ${P(add(u, [s * 0.5, 15]))}`} stroke={TU} strokeWidth={9} strokeLinecap="round" /><circle cx={o[0]} cy={o[1] - 2} r={7} fill={PAP} stroke={TU} strokeWidth={2.6} />
    <Z d={Array.from({length: 6}, (_, i) => { const q = add(mixP(o, u, 0.12 + i * 0.14), [7, 2]); return `M ${P(q)} L ${P(add(q, [8, 7]))}`; }).join(' ')} w={1.8} a={0.9} e={0.1} k={k + s} /></g>; })}</g>;
};
export type DuRealProps = FigurProps;
export const DuReal: React.FC<DuRealProps> = ({blick = [0.7, 0], dreh = 26, k = 'dr', ...p}) => (
  <Halbfigur {...p} blick={blick} dreh={Math.max(15, Math.min(34, dreh))} k={k} Kopf={DuKopf} kleid={{art: 'pullover', fill: ROT, bund: 'strick'}} standard={DU_STANDARD[(p.uebergang ?? 0) > 0.5 && p.nach ? p.nach : p.ausdruck ?? 'neutral'] ?? 'haengt'} />
);
// kapuze false = dieselbe Person im Hemd
export type MannKapuzeProps = FigurProps & {kapuze?: boolean};
const MannMit: React.FC<KopfReal> = (p) => <MannKopf {...p} kapuze />;
const MannOhne: React.FC<KopfReal> = (p) => <MannKopf {...p} kapuze={false} />;
export const MannKapuze: React.FC<MannKapuzeProps> = ({kapuze = true, k = 'mk', ...p}) => (
  <Halbfigur {...p} dreh={Math.max(kapuze ? -26 : 0, Math.min(35, p.dreh ?? 0))} k={k} Kopf={kapuze ? MannMit : MannOhne} kleid={kapuze ? {art: 'hoodie', fill: GR, bund: 'strick'} : {art: 'hemd', fill: PAP, bund: 'hemd'}} standard="haengt" />
);

// =====================================================================================================
// VON HINTEN. Trapezmuskel als Drachenform vom Hinterkopf zum Acromion, Schulterblätter, Wirbelrinne, Gewicht auf einem Bein.
// =====================================================================================================
export type RueckenRealProps = {x?: number; y?: number; s?: number; f?: number; kopf?: number; dreh?: number; haltung?: 'haengt' | 'taschen'; haar?: 'kurz' | 'mittel'; haarFarbe?: string; farbe?: string; beine?: boolean; schulter?: number; koerper?: Pt; zaus?: number; arme?: [RueckenArm, RueckenArm]; k?: string};
export type RueckenArm = {e: Pt; h: Pt; pose: HandPose; v: V; n: V; hinten?: boolean};
// koerper = Maß des Rumpfs neben dem Kopf (Kind etwa [0.72, 0.8]) · arme = eigene Armhaltung links, rechts
// kopf 0 gesenkt, 1 gehoben · dreh -1..1 Kopf zur Seite · schulter 0..1 hochgezogen · beine = ganze Figur mit Hose und Schuhen
const HinterKopf: React.FC<{dreh: number; heb: number; haar: 'kurz' | 'mittel'; farbe: string; zaus?: number; k: string}> = ({dreh, heb, haar, farbe, zaus = 0, k}) => {
  const v = dreh * 20, lang = haar === 'mittel', ty = (1 - heb) * 26, dunkel = farbe === TU, rn = (i: number, j: number) => 0.5 + 0.5 * noise2D('hm', i * 1.7, j * 3.1);
  const id = 'hk' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  // Ohr von hinten: schmale Muschel auf Höhe von Braue bis Nase
  const ohr = (s: number) => { const c: Pt = [s * 80 + v * 0.25, -8 + ty * 0.45], z = 1 + s * dreh * 0.5, p = (a: number, b: number): Pt => [c[0] + s * a * z, c[1] + b]; return <g key={s}><Teil d={K([p(-6, -16), p(3, -23), p(11, -19), p(13, -6), p(9, 8), p(4, 20), p(-3, 24), p(-8, 8)], true)} lw={3.6} /><Z d={K([p(2, -15), p(7, -8), p(6, 4), p(1, 13)])} w={2} a={0.3} e={0.1} k={k + 'oh' + s} /></g>; };
  const wirbel: Pt = [12 + v * 1.4, -88 + ty * 0.35], yb = 80 - ty * 0.45;
  // Kopf und kurze Seiten: Haut mit dichten kurzen Härchen, die zum Nacken hin ausdünnen
  const bx = (a: number) => a + v * 0.3, basis: Pt[] = [[-83, -20], [-81, 12], [-75, 36], [-65, 54], [-56, 70], [-44, 77], [-38, yb + 14], [38, yb + 14], [44, 77], [56, 70], [65, 54], [75, 36], [81, 12], [83, -20], [60, -60], [-60, -60]].map(([a, b]) => [bx(a), b] as Pt);
  // Deckhaar: länger, leicht unruhige Kontur, fällt in ungleichen Büscheln über die kurzen Seiten
  const kap: Pt[] = [[-83, 0], [-88, -20], [-88, -44], [-83, -70], [-71, -97], [-53, -115], [-32, -127], [-8, -132], [14, -135], [36, -128], [57, -113], [73, -93], [84, -66], [89, -40], [88, -16], [83, 2]].map(([a, b], i): Pt => [a * (1 + 0.03 * zaus) + (2.8 + 2.4 * zaus) * noise2D('kp', i * 1.3, 3), b - 3 * zaus + (2.6 + 2.4 * zaus) * noise2D('kp', i * 1.3, 9) + ty * c01((20 - b) / 140)]);
  const kante = (ex: number) => (lang ? 50 + 13 * zaus : 20) - (ex / 84) ** 2 * (lang ? 40 : 22) - ty * 0.2;
  const zack: Pt[] = []; for (let i = 0; i <= 26; i++) { const u = i / 26, ex = mix(83, -83, u) + 2.4 * noise2D('zk', i, 1); zack.push([ex + v * 0.35, kante(ex) + (i % 2 ? 1 : -1) * (3 + 7 * rn(i, 21)) * (1 + 0.9 * zaus) * Math.sin(Math.PI * (0.12 + 0.76 * u))]); }
  const deck = K([...kap, ...zack], true);
  const bahn = (ex: number, ey: number, t: number): Pt => { const p: Pt[] = [wirbel, [ex * 0.98 + wirbel[0] * 0.5, -112 + Math.abs(ex) * 0.45 + ty], [ex * 1.34 + v * 0.45, -20 + ty * 0.7], [ex + v * 0.3, ey]], m = 1 - t; return [0, 1].map((i) => m * m * m * p[0][i] + 3 * m * m * t * p[1][i] + 3 * m * t * t * p[2][i] + t * t * t * p[3][i]) as Pt; };
  const zug = (ex: number, a0: number, a1: number, sw = 0) => K([0, 0.33, 0.66, 1].map((q) => { const p = bahn(ex, kante(ex) + 6, mix(a0, a1, q)); return [p[0] + sw * Math.sin(q * Math.PI), p[1]] as Pt; }));
  let str = '', tief = '', kurz = '', saum = '', wi = '', frei = '';
  // Strähnen laufen vom Wirbel aus, in Büscheln: lange feine Züge überall, tiefe Lücken auf der Schattenseite
  for (let i = 0; i < 74; i++) { const ex = mix(-84, 84, rn(i, 1) * 0.12 + ((i * 0.618) % 1) * 0.88), re = c01((ex + 50) / 120), a0 = 0.1 + 0.62 * rn(i * 2.3, 2), l = 0.2 + 0.24 * rn(i, 3); if (rn(i, 4) > 0.42 + 0.4 * re && !dunkel) continue; str += zug(ex, a0, Math.min(0.99, a0 + l), 5 * (rn(i, 5) - 0.5)) + ' '; }
  for (let i = 0; i < 17; i++) { const ex = mix(-78, 80, (i + 0.5) / 17) + 4 * (rn(i, 6) - 0.5), re = c01((ex + 60) / 120), a1 = 0.99 - 0.05 * rn(i, 7); tief += zug(ex, a1 - mix(0.14, 0.42, re) * (0.6 + 0.6 * rn(i, 8)), a1, 3) + ' '; }
  for (let i = 0; i < (farbe === PAP ? 170 : 380); i++) { const u = (i * 0.61803) % 1, tj = Math.pow((i * 0.75488) % 1, 1.35), y1 = mix(kante(mix(-80, 80, u)) - 8, yb + 2, tj), br = y1 < 36 ? mix(81, 74, c01((y1 - 5) / 31)) : mix(74, 48, c01((y1 - 36) / 44)), ex = mix(-br, br, u), y0 = y1 + 4 * (rn(i, 31) - 0.5), l = mix(17, 9, tj) * (0.75 + 0.5 * rn(i, 33)); kurz += `M ${P([bx(ex), y0])} L ${P([bx(ex) - ex * 0.06 + 3 * (rn(i, 32) - 0.5), y0 + l])} `; }
  for (let i = 0; i < 24; i++) { const ex = mix(-49, 49, (i + rn(i, 60)) / 24.5), y0 = yb - 4 + 9 * (rn(i, 61) - 0.5) - (Math.abs(ex) / 49) ** 2 * 5; saum += `M ${P([bx(ex), y0])} Q ${P([bx(ex) - ex * 0.03, y0 + 6])} ${P([bx(ex) - ex * 0.1, y0 + 9 + 7 * rn(i, 62)])} `; }
  for (let i = 0; i < 13; i++) { const g = (-160 + i * 28 + 8 * noise2D('ob', i, 0)) * RAD, r1 = 19 + 12 * rn(i, 11), a: Pt = add(wirbel, [Math.cos(g) * 5, Math.sin(g) * 3]), e: Pt = add(wirbel, [Math.cos(g + 0.9) * r1 * 1.35, Math.sin(g + 0.9) * r1 * 0.72]); wi += `M ${P(a)} Q ${P(add(wirbel, [Math.cos(g + 0.15) * r1 * 0.85, Math.sin(g + 0.15) * r1 * 0.5]))} ${P(e)} `; }
  for (let i = 0; i < 9; i++) { const q = kap[3 + i], q2 = kap[4 + i], m = mixP(q, q2, rn(i, 70)), r = nrm([m[0], m[1] + 20]); frei += `M ${P(sub(m, mul(r, 5)))} Q ${P(add(m, add(mul(r, 3), mul(perp(r), 4))))} ${P(add(m, add(mul(r, 3 + 4 * rn(i, 71)), mul(perp(r), 11 + 6 * rn(i, 72)))))} `; }
  return (
    <g>
      {ohr(-1)}{ohr(1)}
      <Fl d={`${K(basis, true)}`} c={PAP} />
      <Z d={`${K(basis.slice(0, 5))} ${K(basis.slice(9, 14).reverse())}`} w={4.6} a={0.7} e={0.3} k={k + 'ba'} />
      <Z d={kurz} w={dunkel ? 2.7 : farbe === GR ? 2.3 : 1.7} a={0.7} e={0.15} m={0.3} c={dunkel ? TU : farbe === GR ? GR : TU} k={k + 'ku'} />
      {farbe === GR && <Z d={kurz.split(/(?=M)/).filter((_, i) => i % 3 === 0).join(' ')} w={1.7} a={0.9} e={0.1} m={0.3} k={k + 'k2'} />}
      <Z d={saum} w={dunkel ? 2.6 : 1.8} a={0.9} e={0.05} m={0.25} k={k + 'sm'} />
      <Lasur d={deck} c={farbe} off={13} />
      <Z d={K(kap)} w={5.4} a={0.5} e={0.7} k={k + 'kk'} />
      <clipPath id={id}><path d={deck} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {dunkel ? <Z d={str.split(/(?=M)/).filter((_, i) => i % 2 === 0).join(' ')} w={1.9} a={0.05} e={0.05} c={PAP} k={k + 'gl'} /> : <><Z d={str} w={2} a={0.1} e={0.1} k={k + 'st'} /><Z d={tief} w={4.6} a={0.05} e={0.5} m={0.75} k={k + 'ti'} /></>}
        <Z d={wi} w={1.9} a={0.4} e={0.05} c={dunkel ? PAP : TU} k={k + 'wi'} />
      </g>
      <Z d={frei} w={2} a={0.7} e={0.05} m={0.3} k={k + 'fr'} />
      {zaus > 0 && [[[14, -124], [16, -146], [2, -158], [2, -144], [-4, -124]], [[0, -124], [-16, -154], [-46, -158], [-30, -144], [-28, -120]], [[-20, -122], [-38, -138], [-56, -136], [-44, -128], [-40, -112]]].map((q, i) => { const B = q.map(([a, b2]) => P([a + v * 0.5, b2 + ty])); return <g key={i}><Fl d={`M ${B[0]} Q ${B[1]} ${B[2]} Q ${B[3]} ${B[4]} Z`} c={farbe} /><Z d={`M ${B[0]} Q ${B[1]} ${B[2]} M ${B[4]} Q ${B[3]} ${B[2]}`} w={5 * zaus} a={0.6} e={0.35} m={0.6} k={k + 'zs' + i} /></g>; })}
    </g>
  );
};
// Hose und Schuhe von hinten, Maße aus MASS. Standbein rechts, linkes Knie locker
const HoseHinten: React.FC<{k: string}> = ({k}) => {
  const hb = mb(MASS.bHuefte) - 2, y0 = my(3.3), yh = my(3.88), ys = my(MASS.schritt), yk = my(MASS.knie), yf = my(MASS.hosensaum), yo = my(MASS.sohle);
  const aL: Pt[] = [[-hb + 14, y0], [-hb, yh], [-hb + 2, ys + 20], [-hb + 14, ys + 150], [-164, yk - 30], [-160, yk + 40], [-164, yk + 150], [-158, yf - 130], [-152, yf]], iL: Pt[] = [[-48, yf + 4], [-44, yf - 130], [-36, yk + 150], [-34, yk + 10], [-26, yk - 120], [-14, ys + 90], [0, ys + 6]];
  const iR: Pt[] = [[0, ys + 6], [12, ys + 80], [22, yk - 130], [28, yk], [32, yk + 140], [44, yf - 130], [50, yf + 4]], aR: Pt[] = [[154, yf], [158, yf - 130], [160, yk + 150], [156, yk + 40], [162, yk - 40], [hb - 10, ys + 150], [hb + 1, ys + 20], [hb, yh], [hb - 14, y0]];
  const d = `${K(aL)} L ${K([[-152, yf], [-100, yf + 9], [-48, yf + 4]]).slice(2)} ${K(iL).replace('M', 'L')} ${K(iR).replace('M', 'L')} L ${K([[50, yf + 4], [102, yf + 9], [154, yf]]).slice(2)} ${K(aR).replace('M', 'L')} Z`;
  const schuh = (s: number) => { const c = s * 103, p = (a: number, b: number): Pt => [c + s * a, yo + b]; return <g key={s}>
    <Teil d={`${K([p(-38, -74), p(-41, -44), p(-43, -16), p(-39, -1)])} L ${K([p(-39, -1), p(0, 3), p(40, 0), p(70, -7)]).slice(2)} ${K([p(70, -7), p(78, -20), p(68, -34), p(50, -46), p(40, -74)]).replace('M', 'L')} Z`} c={TU} lw={4} />
    <Z d={`${K([p(-41, -14), p(0, -9), p(40, -12), p(76, -19)])} M ${P(p(-11, -60))} Q ${P(p(-13, -42))} ${P(p(-10, -23))} M ${P(p(11, -60))} Q ${P(p(13, -42))} ${P(p(10, -23))} M ${P(p(44, -38))} Q ${P(p(56, -31))} ${P(p(66, -28))}`} w={2.6} a={0.7} e={0.4} c={PAP} k={k + 'sh' + s} /></g>; };
  const tasche = (s: number) => { const c = s * 92, yt = my(3.6), p = (a: number, b: number): Pt => [c + s * a, yt + b]; return `M ${P(p(-52, 6))} L ${P(p(54, -4))} ${K([p(54, -4), p(53, 50), p(49, 84)])} L ${P(p(3, 106))} L ${P(p(-47, 90))} ${K([p(-47, 90), p(-51, 50), p(-52, 6)])} M ${P(p(-50, 17))} L ${P(p(53, 7))}`; };
  const f: string[] = [], fs: string[] = [], F = (a: Pt, b: Pt, c: number, n = 5, l = 13) => { f.push(falte(a, b, c)); if (n) fs.push(faltSchatten(a, b, c, n, l, k + f.length)); };
  F([-4, ys + 2], [-124, ys + 18], 20, 9, 16); F([6, ys + 4], [136, ys + 12], -24, 9, 16); F([-8, ys + 24], [-86, ys + 66], 10, 0); F([12, ys + 26], [92, ys + 70], -12, 4);
  F([-hb + 3, ys - 8], [-hb + 52, ys + 14], 6, 0); F([hb - 3, ys - 4], [hb - 54, ys + 18], -7, 0);
  F([-40, yk - 22], [-122, yk - 2], 10, 6); F([-158, yk + 14], [-92, yk + 30], 9, 5); F([-38, yk + 34], [-96, yk + 52], 7, 0); F([32, yk - 30], [106, yk - 12], -9, 5); F([152, yk + 6], [92, yk + 26], -8, 4); F([34, yk + 26], [84, yk + 42], -6, 0);
  F([-150, yf - 56], [-84, yf - 30], 9, 4); F([-50, yf - 38], [-108, yf - 14], 7, 0); F([152, yf - 50], [90, yf - 26], -9, 4); F([50, yf - 34], [112, yf - 12], -7, 0);
  const seite = (i: number) => { const n = 44; return Array.from({length: n}, (_, j) => { const u = j / n, y = mix(i ? yh - 60 : ys + 60, yf - 10, u), k2 = i ? [...aR].reverse() : [...iL].reverse(); let x = k2[0][0]; for (let q = 1; q < k2.length; q++) if (y >= k2[q - 1][1] && y <= k2[q][1]) x = mix(k2[q - 1][0], k2[q][0], (y - k2[q - 1][1]) / (k2[q][1] - k2[q - 1][1])); const l = 27 + 8 * noise2D(k + 'be' + i, j, 0); return `M ${P([x, y])} Q ${P([x - l * 0.5, y + 8])} ${P([x - l, y + 10])}`; }).join(' '); };
  return <g>
    {schuh(-1)}{schuh(1)}
    <Teil d={d} c={PAP} lw={5.6} />
    <Z d={K([[4, y0], [7, my(3.7)], [5, my(3.95)], [0, ys + 8]])} w={3.6} a={0.7} e={0.8} k={k + 'mn'} />
    <Z d={`${tasche(-1)} ${tasche(1)}`} w={2.7} a={0.7} e={0.7} k={k + 'ta'} />
    <Z d={fs.join(' ')} w={1.8} a={0.9} e={0.05} m={0.2} k={k + 'fs'} /><Z d={f.join(' ')} w={3.6} a={0.95} e={0.05} m={0.18} k={k + 'hf'} />
    <Z d={`${seite(0)} ${seite(1)}`} w={1.9} a={0.9} e={0.05} m={0.2} k={k + 'hs'} />
    <Z d={`${K([[-150, yf - 14], [-100, yf - 5], [-50, yf - 10]])} ${K([[52, yf - 10], [102, yf - 5], [152, yf - 14]])}`} w={1.8} a={0.5} e={0.5} k={k + 'hn'} />
  </g>;
};
export const RueckenReal: React.FC<RueckenRealProps> = ({x = 0, y = 0, s = 1, f = 0, kopf = 0.6, dreh = 0, haltung = 'haengt', haar = 'kurz', haarFarbe = TU, farbe = GR, beine = true, schulter = 0, koerper = [1, 1], zaus = 0, arme, k = 'rr'}) => {
  const at = atem(f), h = schulter * 34 + at * 1.4, w: Blickwinkel = {dreh: 0, nick: 0}, L = schulterPunkte(w, -1, h + 3), R = schulterPunkte(w, 1, h - 3), ys = my(MASS.saum); L.hals = [-75, 194 - h * 0.12]; R.hals = [75, 194 - h * 0.12];
  // Pullover: liegt an Schulterblättern an, sackt über dem Bund und staut sich dort
  const hx = L.huefte[0], hr = R.huefte[0], li: Pt[] = [L.taille, [hx - 6, ys - 70], [hx - 1, ys - 40]], re: Pt[] = [[hr + 1, ys - 40], [hr + 6, ys - 70], R.taille], bl: Pt = [hx + 7, ys], br: Pt = [hr - 7, ys - 2], bm: Pt = [4, ys + 13], ol: Pt = [hx - 1, ys - 40], or: Pt = [hr + 1, ys - 42], om: Pt = [4, ys - 27];
  const rumpf = `${K([...hohl(L), L.trapez, add(mixP(L.trapez, L.acro, 0.5), [0, -1]), add(L.acro, [9, 6]), L.delta, add(L.gelenk, [8, 40]), L.achsel, L.brust, ...li, bl])} L ${K([bl, bm, br]).slice(2)} L ${K([br, ...re, R.brust, R.achsel, add(R.gelenk, [-8, 40]), R.delta, add(R.acro, [-9, 6]), add(mixP(R.trapez, R.acro, 0.5), [0, -1]), R.trapez, ...hohl(R).reverse()]).slice(2)} L ${K(([[60, 180], [30, 171], [0, 169], [-30, 171], [-60, 180]] as Pt[]).map((p) => add(p, [0, -h * 0.12]))).slice(2)} Z`;
  const id = 'rue' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const fa: string[] = [], fs: string[] = [];
  const F = (p: Pt, q: Pt, b: number, n = 6, l = 14) => { fa.push(falte(p, q, b)); if (n) fs.push(faltSchatten(p, q, b, n, l, k + fa.length)); };
  F(add(L.achsel, [6, 10]), [-112, 456], -14, 8); F(add(L.brust, [4, 26]), [-124, 516], -10, 4);
  F(add(R.achsel, [-6, 10]), [116, 460], 14, 7); F(add(R.brust, [-4, 28]), [128, 522], 10, 0);
  F(add(L.taille, [2, 40]), [-76, ys - 104], 12, 8); F(add(L.taille, [-6, 88]), [-44, ys - 66], 13, 7); F([-150, ys - 62], [-66, ys - 42], 9, 0);
  F(add(R.taille, [-2, 30]), [88, ys - 118], -11, 6); F(add(R.taille, [4, 82]), [56, ys - 74], -13, 8); F([158, ys - 64], [84, ys - 44], -9, 4);
  // Schulterblätter: je eine weiche Falte am inneren Rand, die unter dem Blatt ausläuft. Rinne der Wirbelsäule nur im Kreuz
  const blatt = `${K([[-52, 318], [-46, 362], [-58, 408], [-90, 436]])} ${K([[56, 322], [50, 366], [62, 412], [94, 440]])}`, blattS = schraff([[-50, 330], [-45, 366], [-56, 402], [-84, 430]], [[-37, 338], [-31, 374], [-40, 412], [-66, 444]], 13, k + 'b1') + schraff([[58, 334], [52, 370], [64, 408], [90, 434]], [[70, 344], [66, 380], [78, 418], [102, 444]], 13, k + 'b2');
  const rinne = K([[4, 540], [1, 610], [5, 690]]) + ' ' + schraff([[3, 560], [2, 610], [5, 670]], [[18, 568], [18, 620], [19, 678]], 9, k + 'ri');
  const seite = Array.from({length: 30}, (_, i) => { const y0 = 340 + i * 14, x0 = mix(R.achsel[0], R.taille[0], c01((y0 - 400) / 176)) + 24 * c01((y0 - 590) / 130), l = 46 + 14 * noise2D(k + 'x', i, 0); return `M ${P([x0 + 4, y0])} Q ${P([x0 - l * 0.5, y0 + 12])} ${P([x0 - l, y0 + 14])}`; }).join(' ');
  const ye = my(MASS.ellbogen), yw = my(MASS.handgelenk), gx = R.gelenk[0];
  const armD: {e: Pt; h: Pt}[] = haltung === 'taschen' ? [{e: [-gx - 62, ye - 26], h: [-184, 822]}, {e: [gx + 62, ye - 30], h: [186, 816]}] : [{e: [-gx - 13, ye - 3], h: [-gx - 1, yw - 2]}, {e: [gx + 14, ye + 3], h: [gx + 5, yw + 4]}];
  const arm = (i: 0 | 1) => { const S = i ? R : L, q: Haende = {...armD[i], pose: HP.haengt, v: [i ? -0.06 : 0.06, 1, 0], n: [i ? 0.62 : -0.62, 0, 0.78], vor: 1, ...(arme ? arme[i] : {})}; return <g key={i}><ArmReal s={S.gelenk} e={q.e} h={q.h} fill={farbe} brust={S.brustP} achsel={S.achsel} linie={[S.trapez, S.acro]} k={k + 'a' + i} />{haltung === 'haengt' ? <HandAn q={q} links={i === 0} k={k + 'h' + i} bund="strick" fill={farbe} /> : <BundReal e={q.e} h={q.h} b={74} fill={farbe} bund="strick" k={k + 'c' + i} />}</g>; };
  const hh = h * 0.12, hals = `${K([[-59, 60], [-56, 118], [-56, 145], [-62, 172], [-74, 194]])} L ${K([[74, 194], [62, 172], [56, 145], [56, 118], [59, 60]]).slice(2)} Z`;
  // Kragen: schmales Strickband, flach nach oben gewölbt über die volle Halsbreite, die Enden laufen in die Schulterlinie
  const ring: Pt[] = ([[-66, 181], [-51, 172], [-27, 166], [0, 164], [27, 166], [51, 172], [66, 181]] as Pt[]).map((p) => add(p, [0, -hh])), ring2: Pt[] = ([[-72, 192], [-56, 184], [-30, 178], [0, 176], [30, 178], [57, 184], [72, 192]] as Pt[]).map((p) => add(p, [0, -hh]));
  return (
    <g transform={`translate(${x} ${n1(y - HALS_KURZ * s)}) scale(${s})`}><Feder.Provider value={feder(s)}>
      <g transform={koerper[0] === 1 && koerper[1] === 1 ? undefined : `translate(0 176) scale(${koerper[0]} ${koerper[1]}) translate(0 -176)`}>
      {beine && <HoseHinten k={k + 'ho'} />}
      {arme?.map((q, i) => (q.hinten ? arm(i as 0 | 1) : null))}
      <Teil d={hals} lw={5} />
      <Teil d={rumpf} c={farbe} lw={5.6} off={34} />
      <clipPath id={id}><path d={rumpf} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <Wasch d={K([[4, 300], [40, 360], [30, 480], [58, 600], [40, ys + 30], [260, ys + 30], [260, 300], [150, 250]], true)} t={0.13} /><Wasch d={K([[-50, 330], [-44, 372], [-58, 414], [-96, 440], [-70, 452], [-34, 420], [-26, 366]], true)} t={0.18} />
        <Z d={blattS} w={1.7} a={0.8} e={0.05} m={0.3} k={k + 'bl'} /><Z d={blatt} w={2.8} a={0.05} e={0.05} m={0.55} k={k + 'bf'} /><Z d={rinne} w={1.8} a={0.3} e={0.1} m={0.4} k={k + 'rn'} /><Z d={seite} w={1.9} a={0.9} e={0.05} m={0.2} k={k + 'se'} />
        <Z d={fs.join(' ')} w={1.8} a={0.9} e={0.05} m={0.2} k={k + 'fs'} /><Z d={fa.join(' ')} w={3.6} a={0.95} e={0.05} m={0.18} k={k + 'fa'} />
        <Z d={K([ol, om, or])} w={4.4} a={0.8} e={0.8} k={k + 'bu'} />
        <Z d={Array.from({length: 38}, (_, i) => { const u = (i + 0.5) / 38, p = mixP(ol, or, u), q = mixP(bl, br, u), c = 4 * u * (1 - u) * 14; return `M ${P([p[0], p[1] + c + 5])} L ${P([q[0], q[1] + c - 4])}`; }).join(' ')} w={1.7} a={0.6} e={0.4} k={k + 'rb'} />
      </g>
      {!arme?.[0].hinten && arm(0)}{!arme?.[1].hinten && arm(1)}
      {beine && haltung === 'taschen' && <><clipPath id={id + 'b'}><path d={`M -400 ${P(add(bl, [0, 4]))} L ${K([bl, bm, br].map((p) => add(p, [0, 4]))).slice(2)} L 400 ${n1(br[1])} L 400 1900 L -400 1900 Z`.replace(/M -400 (\S+) (\S+)/, 'M -400 $2')} /></clipPath><g clipPath={`url(#${id}b)`}><HoseHinten k={k + 'ho'} /></g></>}
      <Fl d={`${K(ring)} L ${K([...ring2].reverse()).slice(2)} Z`} c={farbe} /><Z d={K(ring)} w={3.2} a={0.6} e={0.8} k={k + 'kg'} /><Z d={K(ring2)} w={4.8} a={0.35} e={0.5} k={k + 'kg2'} />
      <Z d={Array.from({length: 19}, (_, i) => { const u = (i + 0.5) / 19, a = kurveAn(ring.map((p): V => [p[0], p[1], 0]), u), b = kurveAn(ring2.map((p): V => [p[0], p[1], 0]), u); return `M ${P(mixP([a[0], a[1]], [b[0], b[1]], 0.15))} L ${P(mixP([a[0], a[1]], [b[0], b[1]], 0.85))}`; }).join(' ')} w={1.7} a={0.5} e={0.5} k={k + 'kr'} />
      </g>
      <g transform={`translate(0 ${n1(46 - at)}) rotate(${n1(dreh * 3)} 0 110) scale(1.09)`}><HinterKopf dreh={dreh} heb={kopf} haar={haar} zaus={zaus} farbe={haarFarbe} k={k + 'k'} /></g>
      <Z d={schraff(([[-34, 142], [0, 145], [32, 142], [55, 131]] as Pt[]).map((p) => add(p, [0, (kopf - 1) * 12])), ([[-29, 150], [6, 160], [40, 159], [59, 151]] as Pt[]).map((p) => add(p, [0, (kopf - 1) * 12])), 19, k + 'hs')} w={2.1} a={0.9} e={0.15} m={0.25} k={k + 'hsh'} />
    </Feder.Provider></g>
  );
};

// =====================================================================================================
// HÄNDE EINZELN, mit Handgelenk, Bund und Ärmel in einer Linie
// =====================================================================================================
export type HandRealProps = {x?: number; y?: number; s?: number; f?: number; art?: 'foto' | 'zeigt' | 'faust'; winkel?: number; auf?: number; links?: boolean; farbe?: string; bund?: Bund; lang?: number; foto?: React.ReactNode; fotoB?: number; fotoH?: number; k?: string};
// Ursprung: foto = Mitte des Fotos, zeigt = Spitze des Zeigefingers, faust = Handgelenk. auf 0..1 öffnet die Hand (faust, foto) oder nimmt den Zeigefinger zurück (zeigt)
export const HandReal: React.FC<HandRealProps> = ({x = 0, y = 0, s = 1, f = 0, art = 'zeigt', winkel = 0, auf = 0, links = false, farbe = ROT, bund = 'strick', lang = 330, foto, fotoB = 210, fotoH = 260, k = 'hr'}) => {
  const at = atem(f), sp = links ? -1 : 1;
  const D: Record<string, {pose: HandPose; v: V; n: V; u: Pt; h: Pt}> = {
    zeigt: {pose: mischPose(HP.zeigt, HP.faust, smooth(auf)), v: [-0.96, -0.2, 0.2], n: [-0.12, -0.72, 0.68], u: nrm([-1, -0.24]), h: [212, 48]},
    faust: {pose: mischPose(HP.halbfaust, HP.offen, smooth(auf)), v: [0.02, 1, 0.1], n: [-0.97, 0, 0.24], u: nrm([0.04, 1]), h: [0, 0]},
    foto: {pose: {...HP.haelt, daumen: HP.haelt.daumen.map((p, i) => lin3(p, ([[52, 44, -14], [70, 66, -4], [90, 82, 6]] as V[])[i], smooth(auf))) as HandPose['daumen']}, v: [-0.5, -0.86, 0.16], n: [0.42, -0.3, -0.86], u: nrm([-0.5, -0.86]), h: [138, 196]},
  };
  const d = D[art], E = add(d.h, mul(d.u, -lang)), q: Haende = {e: E, h: d.h, pose: d.pose, v: d.v, n: d.n, vor: 1};
  const aermel = <UnterArm e={E} h={d.h} fill={farbe} bund={bund} k={k + 'u'} />;
  return (
    <g transform={`translate(${x} ${n1(y + at * 1.2)}) scale(${s * sp} ${s}) rotate(${winkel})`}><Feder.Provider value={feder(s)}>
      {aermel}
      {art !== 'foto' ? <HandAn q={q} links={false} k={k} bund={bund} fill={farbe} /> : <>
        <HandAn q={q} links={false} k={k} bund={bund} fill={farbe} ebene="finger" />
        <g transform={`rotate(-5) scale(${sp} 1)`}><Teil d={`M ${-fotoB / 2} ${-fotoH / 2} H ${fotoB / 2} V ${fotoH / 2} H ${-fotoB / 2} Z`} lw={5} />{foto ?? <path d={`M ${-fotoB / 2 + 14} ${-fotoH / 2 + 14} H ${fotoB / 2 - 14} V ${fotoH / 2 - 48} H ${-fotoB / 2 + 14} Z`} fill="none" stroke={GR} strokeWidth={3} />}</g>
        {auf < 0.12 && <FotoSchatten k={k + 'fsh'} />}
        <HandAn q={q} links={false} k={k + 'v'} bund={bund} fill={farbe} ebene="vorn" />
      </>}
    </Feder.Provider></g>
  );
};
// Schlagschatten des Daumens auf dem Foto
const FotoSchatten: React.FC<{k: string}> = ({k}) => <Z d={schraff([[72, 90], [88, 107], [103, 122]], [[77, 104], [90, 122], [101, 130]], 9, k)} w={2} a={0.9} e={0.2} k={k} />;
const UnterArm: React.FC<{e: Pt; h: Pt; fill: string; bund: Bund; k: string}> = ({e, h, fill, bund, k}) => {
  const u = nrm(sub(h, e)), q = perp(u), L = len(sub(h, e)) - 30, sd = q[0] * SCHATTEN[0] + q[1] * SCHATTEN[1] > 0 ? 1 : -1;
  const br = (t: number) => (37 + 30 * Math.pow(c01(((1 - Math.max(0, t)) * L) / 330), 1.1)) * (1 + 0.03 * noise2D(k, t * 7, 0)), pt = (t: number, v: number) => add(add(e, mul(u, t * L)), mul(q, v * br(t)));
  const ts = [-0.1, 0.1, 0.25, 0.4, 0.55, 0.7, 0.82, 0.91, 0.97, 1];
  const bau = (t: number) => (t > 0.86 && t < 0.99 ? 1.12 : 1);
  const d = `${K(ts.map((t) => pt(t, bau(t))))} L ${K([...ts].reverse().map((t) => pt(t, -bau(t)))).slice(2)} Z`;
  const fa = [[0.93, -1, 0.9, 0.35, 5], [0.88, 1, 0.84, -0.3, -6], [0.8, -1, 0.75, 0.2, 7], [0.7, 1, 0.62, 0.05, -8], [0.5, -1, 0.36, 0.1, 10], [0.34, 1, 0.14, 0.2, -10]].map(([a, va, b, vb, bg]) => [pt(a, va), pt(b, vb), bg] as [Pt, Pt, number]);
  const sch = Array.from({length: Math.round(L / 13)}, (_, i) => { const t = 0.02 + (i / Math.round(L / 13)) * 0.86, l = 0.36 + 0.1 * noise2D(k + 's', i, 0); return `M ${P(pt(t, sd * 0.97))} Q ${P(add(pt(t, sd * (0.97 - l * 0.5)), mul(u, 6)))} ${P(add(pt(t, sd * (0.97 - l)), mul(u, 4)))}`; }).join(' ');
  return <g><Teil d={d} c={fill} lw={5.6} /><Z d={sch} w={1.9} a={0.9} e={0.05} m={0.2} k={k + 'sc'} /><Z d={fa.map(([a, b, c], i) => faltSchatten(a, b, c, 5, 12, k + i)).join(' ')} w={1.8} a={0.9} e={0.05} m={0.2} k={k + 'fs'} /><Z d={fa.map(([a, b, c]) => falte(a, b, c)).join(' ')} w={3.6} a={0.95} e={0.05} m={0.18} k={k + 'fa'} /></g>;
};

// Bausteine für FamilieFiguren.tsx
export {Bart, BAND, HAAR_M, FH, YH, MannHaar, kuppel, GLIED, UnterArm, HinterKopf, PAP, TU, GR, ROT, n1, P, add, sub, mul, len, nrm, perp, c01, mix, mixP, smooth, RAD, atem, blinzeln, K, Z, Fl, Teil, schraff, feder, raum, bild, spiegel, lin3, kurveAn, form, GESICHT, FG, rand, YS, MIENE, mischM, mieneVon, Zuege, Ohr, Schaedel, DuHaar, blickImKopf, plus, norm3, kreuz, mischPose, huelle2, rund, my, mb, falte, faltSchatten, ArmReal, ARM_W, BundReal, HandAn, mischH, Hals, ArmSchatten, schulterPunkte, Rumpf, KragenInnen, KragenVorn, Ausschnitt, HemdKragen, HALS_KURZ, SCHATTEN, poly, hohl, tonVon, ringBild, bogen, RING};
export type {Pt, V, Blickwinkel, Miene, Haende, Schnitt, Form, KopfReal, GesichtProps, Bund};
