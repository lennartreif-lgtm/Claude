// =====================================================================================================
// FAMILIEFIGUREN, Paket 38 "Familie geht über alles". Alle Figuren in lavierter Tusche, gebaut aus Realfiguren.tsx.
// Alle Fahrwerte laufen 0..1 und sind innen geglättet: linear hineingeben. f = Frame, daraus Atmen, Blinzeln, Nachschwingen.
//
// LICHT, bei jeder Figur: schatten 0..1 Stärke der Wäsche (0,85) · lichtRichtung [x, y] woher das Licht kommt ([-0.35, -0.94]) · nacht 0..1 taucht alles in Tusche ·
//   kante 0..1 heller Saum an der Lichtseite. Tisch: Standard. Draußen: nacht 0.6, kante 0.8. Laternenstreifen: kante von 0.2 auf 1 und nacht von 0.7 auf 0.35 pulsen
//
// DuTisch      x, y = Mitte der Tischkante, an der er sitzt (über die Tischplatte legen, Hände liegen darauf)
//              alter 0 erwachsen .. 1 zwölf · weite 0..1 Pullover (ohne Angabe passend; 1 bei alter 1 = viel zu groß) · gesenkt 0..1 Kopf und Lider unten
//              tisch = Abstand Augen zu Tischkante in Einheiten (erwachsen 478, zwölf 385; Riesentisch Zeile 6: 175 mit haltung klammert)
//              haltung, haltungNach, haltungT: ruht, drueber (Hand über dem Schlüssel), schluessel, handy (dazu handy), faengt, verschraenkt, klammert
//              ausdruck, nach, uebergang: selbstsicher (Frame 0), laechelt, genervt, schmollt, ertappt, neutral, ruhig, weich ...
//              dreh -30..34 (links negativ) · blick [x, y], [0, 0] = zu uns · nick · rollen 0..1 Augenrollen, bei 0,38..0,56 alter umschalten · detail 0..1 Iris für Großaufnahme · nurKopf
// duAugen({x, y, s, alter, tisch}) = Augenmitte im Bild. Beim Alterswechsel y so führen, dass sie stehen bleibt
// MutterTisch  x, y = Tischkante · teller 0 gehalten .. 1 abgesetzt · sinken 0..1 Schultern · kelle 0..1, kloss · tellerBild (Ursprung Tellermitte, 316 breit) · dreh -24 · ausdruck warm, getroffen
// MutterArm    x, y = Ding oder Hand · art kelle, schuessel, gabel, leer · winkel · auf 0..1 lässt los · ding (eigene Schüssel, liegt hinter der Hand)
// MutterTuer   x, y = Türschwelle (-8/296 bei s 0.53 in Hof), 1000 hoch, lehnt rechts am Rahmen (Schulter x +298, Füße x +150) · winkt 1..0 · takt s · gehen 0..1 nach rechts hinaus (Tür beschneidet) · laecheln 0..1 · linie = Strich in px, bei Zoom mitwachsen lassen
// MutterLinie  x, y = Tischkante, 490 hoch, nur Linien · farbe, w, zeichnen 0..1
// JungeHinten  x, y = Kopfmitte, Kopf rund 250 hoch · winkt 0..1 · takt wie MutterTuer
// DuSteuer     x, y = Augenmitte · uebergang 0 ruhig .. 1 weich · lenken Grad · lenkrad (Ursprung 760 unter den Augen, Kranz Mitte y -222, 230 x 226)
// SpiegelAugen x, y = Mitte, b x h (800 x 300) · blick [-0.9, 0.1] zur Seite, [0, 0] trifft uns · weich 0..1 · blink
// Kellner      x, y = Tischkante · teller 0..1 · tablett · nicken 0..1 · tellerBild
// =====================================================================================================
import React from 'react';
import {noise2D} from '@remotion/noise';
import {PAP, TU, GR, ROT, n1, P, add, sub, mul, nrm, perp, len, c01, mix, mixP, smooth, RAD, atem, blinzeln, K, Z, Fl, Teil, schraff, feder, Feder, bild, lin3, FG, MIENE, mischM, Zuege, Ohr, Schaedel, mischPose, HAND_POSEN, Hand3, my, ArmReal, ARM_W, BundReal, Hals, ArmSchatten, schulterPunkte, Rumpf, KragenVorn, Ausschnitt, MASS, Licht, Lasur, Wasch, hexMix, BAND, bogen, ringBild} from './Realfiguren';
import {HemdKragen, UnterArm, RueckenReal} from './Realfiguren';
import type {Pt, V, Blickwinkel, Miene, Form, AusdruckReal, LichtWert, HandPose} from './Realfiguren';

// ---------- Licht ----------
export type LichtProps = {schatten?: number; lichtRichtung?: Pt; nacht?: number; kante?: number};
const lichtWert = (p: LichtProps): LichtWert => ({von: p.lichtRichtung ?? [-0.35, -0.94], schatten: p.schatten ?? 0, nacht: p.nacht ?? 0, kante: p.kante ?? 0});
const r3 = (v: number) => +v.toFixed(3);
const sicht = (d: number, w: Blickwinkel) => Math.sin(w.dreh * RAD) * d;

// ---------- Augenrollen: eine Bewegung für beide Alter ----------
// t 0..1 = ganzer Ablauf (16 bis 24 Frames). Iris startet oben auf der Seite der Kelle, läuft am oberen Lidrand entlang und kommt unten auf der anderen Seite heraus.
// t 0,38..0,56: Iris ganz oben, Lider halb zu. Dort das Alter wechseln
const spur = (t: number, ks: [number, number][]) => { let i = 0; while (i < ks.length - 2 && ks[i + 1][0] < t) i++; const [a, x] = ks[i], [b, y] = ks[i + 1]; return mix(x, y, smooth((t - a) / (b - a))); };
export const augenrollen = (t: number, seite: 1 | -1 = -1) => ({
  gewicht: smooth(t / 0.12) * (1 - smooth((t - 0.88) / 0.12)),
  blick: [seite * spur(t, [[0, -20], [0.2, -24], [0.48, 1], [0.7, 25], [0.86, 25], [1, 14]]), spur(t, [[0, -6], [0.2, -20], [0.4, -38], [0.56, -38], [0.72, -16], [0.88, 11], [1, 7]])] as Pt,
  lid: spur(t, [[0, 0], [0.2, 0.05], [0.42, -0.3], [0.56, -0.32], [0.76, -0.1], [0.9, -0.36], [1, 0]]),
  braue: spur(t, [[0, 0], [0.28, -5], [0.5, -8], [0.85, 0], [1, 0]]),
  nick: spur(t, [[0, 0], [0.42, -7], [0.58, -7], [0.88, 5], [1, 0]]), dreh: seite * spur(t, [[0, 0], [0.25, -3], [0.75, 6], [1, 0]]), roll: seite * spur(t, [[0, 0], [0.45, -3], [0.8, 4], [1, 0]]),
  seufzer: spur(t, [[0, 0], [0.45, 1], [0.7, 0.8], [0.95, -0.5], [1, 0]]),
});

// ---------- Kind: verformt denselben Schädel. Untergesicht kürzer, Nase kleiner, Wange voller. Augen bleiben genau an ihrem Ort ----------
export const kindForm = (t: number) => (v: V): V => {
  if (t <= 0) return v;
  let [x, y, z] = v;
  const ax = Math.abs(x), nase = c01((z - 84) / 14) * c01((26 - ax) / 12) * c01((y + 6) / 14) * c01((62 - y) / 9);
  // Breite je Höhe: Wange tief und voll, dann schnell rund ins kleine Kinn
  const tab = [[-100, 1.04], [-20, 1.02], [24, 1.03], [40, 1.055], [56, 1.085], [72, 1.09], [86, 1.03], [100, 0.94], [112, 0.86], [122, 0.78], [140, 0.7]]; let i = 0; while (i < tab.length - 2 && tab[i + 1][0] < y) i++;
  const br = mix(tab[i][1], tab[i + 1][1], smooth((y - tab[i][0]) / (tab[i + 1][0] - tab[i][0]))), aussen = c01((ax - 16) / 26);
  x *= 1 + t * ((br - 1) * mix(y > 90 ? 1 : 0, 1, aussen) - 0.26 * nase);
  if (y > 60 && y < 100 && ax < 40) x *= 1 - 0.13 * t * smooth((y - 60) / 10) * smooth((100 - y) / 8) * smooth((40 - ax) / 12); // kleiner Mund
  z -= t * (nase * Math.max(0, z - 90) * 0.62 + 11 * smooth((y - 94) / 30)); z += t * 5 * Math.exp(-(((y - 58) / 24) ** 2)) * aussen;
  y = y > 0 ? y * (1 - 0.23 * t) - t * 5.5 * nase - t * 4 * smooth((y - 108) / 20) : y * (1 + 0.03 * t * c01((-y - 24) / 40));
  return [x, y, z];
};

// ---------- Gesicht: Wäsche nach dem Licht ----------
const GesichtWaesche: React.FC<{F: Form; w: Blickwinkel; stirn?: V[]; hohl?: number}> = ({F, w, stirn, hohl = 1}) => {
  const l = React.useContext(Licht); if (!l || l.schatten < 0.02) return null;
  const b = (v: V) => bild(v, w), s: 1 | -1 = l.von[0] <= 0 ? 1 : -1, oben = c01(-l.von[1] * 1.15), seit = c01(Math.abs(l.von[0]) * 1.5 + 0.12);
  const sb = (p: V[], sp: number) => K(p.map((v) => b([v[0] * sp, v[1], v[2]])), true);
  const hoehle = (sp: 1 | -1) => sb([[11, -15, 90], [22, -20, 90], [36, -23, 85], [50, -19, 72], [55, -9, 65], [46, -9, 70], [33, -15, 84], [19, -8, 82], [12, 1, 82], [8.5, -5, 84]], sp);
  const ebene = (sp: 1 | -1) => { const ys = [-66, -44, -22, -4, 14, 30, 46, 62, 80, 98, 112], ub = [0.72, 0.76, 0.83, 0.86, 0.8, 0.7, 0.62, 0.6, 0.58, 0.5, 0.36]; const i1 = ys.map((y, i) => b(F(y, sp * ub[i]))), i2 = ys.map((y) => b(F(y, sp))); return `${K(i1)} L ${K([...i2].reverse()).slice(2)} Z`; };
  const vorn = (sp: 1 | -1) => sicht(sp, w) < 0.44, fern = (sp: 1 | -1) => c01((0.42 - sicht(sp, w)) / 0.3);
  return <g>
    {vorn(1) && <Wasch d={hoehle(1)} t={(0.25 * oben + 0.03) * mix(0.35, 1, hohl)} />}{vorn(-1) && <Wasch d={hoehle(-1)} t={(0.25 * oben + 0.03) * mix(0.35, 1, hohl)} />}
    {vorn(s) && <Wasch d={ebene(s)} t={0.34 * seit * hohl * fern(s)} />}
    {seit < 0.85 && vorn(s === 1 ? -1 : 1) && <Wasch d={ebene(s === 1 ? -1 : 1)} t={0.12 * (1 - seit) * hohl * fern(s === 1 ? -1 : 1)} />}
    <Wasch d={sb([[5, -8, 86], [6, 10, 95], [7, 28, 106], [8, 42, 111], [15, 49, 94], [18, 43, 87], [15, 30, 87], [12, 8, 81]], s)} t={0.17 * seit} />
    <Wasch d={K([b([-15, 49, 93]), b([-6, 47, 106]), b([6, 47, 107]), b([16, 49, 93]), b([13 + s * 5, 57, 95]), b([s * 5, 67, 98]), b([-10 + s * 4, 58, 96])], true)} t={0.17 * oben + 0.04} />
    <Wasch d={K([b([-15, 88, 93]), b([0, 86.5, 97]), b([15, 88, 93]), b([10, 96, 92]), b([0, 99, 93]), b([-10, 96, 92])], true)} t={0.13 * oben} />
    {stirn && <Wasch d={`${K(stirn.map(b))} Z`} t={0.2} />}
  </g>;
};

// ---------- Haar "du" für alle Drehungen ----------
// Zwei gezeichnete Ansichten (30 Grad wie in Realfiguren und frontal), links = Spiegelung. Jede liegt im Raum, dazwischen wird gemischt
const R30 = (p: number[]): V => { const c = Math.cos(30 * RAD), s = Math.sin(30 * RAD), z = p[2] ?? 50 + p[0] * 0.35; return [p[0] * c - z * s, p[1], p[0] * s + z * c]; };
const V0 = (p: number[]): V => [p[0], p[1], p[2] ?? 40];
type Reihe = {a: V[]; m: V[]; b: V[]}; // rechts, Mitte, links
const spRueck = (l: V[]): V[] => [...l].reverse().map((v): V => [-v[0], v[1], v[2]]);
const reihe = (a30: number[][], a0: number[][]): Reihe => { const a = a30.map(R30); return {a, m: a0.map(V0), b: spRueck(a)}; };
const klapp = (l: number[][]) => [...[...l].reverse().map((p) => [-p[0], p[1], p[2]])]; // linke Hälfte zur rechten
const ANS_L = [[-55, -64, 58], [-65, -44, 48], [-69, -22, 40], [-70, -4, 36], [-74, 14, 30], [-79, 6, 26], [-81, -8, 24], [-85, -20, 14], [-90, -14, 4], [-91, -2, 0], [-90, 10, -4], [-88, 20, -8], [-85, 28, -10]];
const ANS30 = [[60, -80, 70], [44, -88, 74], [22, -89, 74], [0, -82, 70], [-17, -67, 62], [-23, -50, 56], [-31, -38, 48], [-40, -22, 40], [-44, 0, 36], [-46, 20, 34], [-55, 22, 28], [-59, 4, 26], [-64, -14, 22], [-78, -25, 10], [-92, -20, 0], [-97, 0, -8], [-95, 26, -10], [-90, 48, -10], [-84, 62, -10]];
const eng = (n: number) => Array.from({length: n}, (_, i) => [60 + (n - i) * 0.25, -80 + (n - i) * 0.3, 70]);
const ANSATZ = reihe([...eng(13), ...ANS30], [...klapp(ANS_L), [44, -78, 66], [27, -86, 72], [9, -89, 75], [-10, -88, 75], [-28, -84, 72], [-43, -76, 66], ...ANS_L]);
const AUSSEN = reihe([...eng(5), [60, -80, 70], [73, -94, 66], [78, -112, 60], [70, -131, 50], [46, -146, 36], [10, -154, 20], [-30, -152, 0], [-70, -137, -10], [-100, -108, -10], [-116, -68, -10], [-119, -24, -10], [-111, 16, -10], [-99, 46, -10], [-84, 62, -10]],
  [[85, 28, -10], [88, 14, -8], [94, -16, -4], [97, -52, 0], [93, -88, 6], [83, -114, 14], [66, -135, 22], [44, -148, 28], [22, -155, 30], [-2, -157, 30], [-26, -153, 28], [-48, -144, 24], [-67, -130, 18], [-82, -110, 12], [-92, -84, 6], [-96, -50, 0], [-94, -14, -4], [-88, 14, -8], [-85, 28, -10]]);
const STR30 = [[[58, -83], [66, -103], [62, -122], [38, -136]], [[52, -86], [60, -104], [54, -121], [24, -135]], [[33, -89], [37, -106], [26, -122], [0, -131]], [[24, -89], [28, -106], [16, -122], [-10, -129]], [[4, -85], [6, -102], [-10, -118], [-40, -124]], [[-3, -80], [-3, -98], [-22, -113], [-52, -117]], [[-15, -68], [-24, -86], [-46, -98], [-76, -96]], [[-20, -60], [-32, -78], [-56, -90], [-86, -86]]];
const STR0 = [52, 42, 25, 12, -8, -20, -38, -48].map((x, i) => [[x, -89 + (x / 13) ** 2 * 0.95, 70], [x * 1.22 + 5, -106 + Math.abs(x) * 0.13, 66], [x * 1.3 + 2, -122 + Math.abs(x) * 0.18, 56], [x * 1.16 - 7, -139 + Math.abs(x) * 0.22 + (i % 2) * 5, 44]]);
const KEIL30 = [[[[44, -88], [54, -103], [50, -120], [30, -131]], [[44, -88], [47, -104], [42, -117], [30, -131]]], [[[14, -88], [22, -106], [10, -124], [-18, -133]], [[14, -88], [14, -105], [3, -118], [-18, -133]]], [[[-10, -75], [-10, -95], [-30, -112], [-60, -114]], [[-10, -75], [-17, -92], [-34, -105], [-60, -114]]], [[[-23, -52], [-34, -74], [-60, -86], [-92, -78]], [[-23, -52], [-40, -69], [-62, -79], [-92, -78]]]];
const KEIL0 = [34, 17, -14, -31].map((x) => [0, 1].map((j) => [[x, -89 + (x / 13) ** 2, 72], [x * 1.25 + (j ? 1 : 8), -107 + Math.abs(x) * 0.13, 66], [x * 1.36 + (j ? -3 : 6), -123 + Math.abs(x) * 0.16, 56], [x * 1.3 - 6, -141 + Math.abs(x) * 0.2, 44]]));
const satz = (l30: number[][][], l0: number[][][]): Reihe[] => l30.map((q, i) => ({a: q.map(R30), m: l0[i].map(V0), b: l30[l30.length - 1 - i].map(R30).map((v): V => [-v[0], v[1], v[2]])}));
const STRAEHNEN = satz(STR30, STR0), KEILE = [0, 1].map((j) => satz(KEIL30.map((q) => q[j]), KEIL0.map((q) => q[j])));
// Pony von rechts nach links: Spalt, Spitze, Spalt ... Ungleiche Büschel, alle zur selben Seite gefallen
const PONY: Pt[] = [[78, -36], [66, -6], [50, -47], [30, -25], [17, -58], [5, -36], [-4, -61], [-31, -19], [-37, -50], [-49, -29], [-54, -46], [-70, 2], [-78, -26]];
const STR_K: Pt[] = [[69, -22], [56, -36], [38, -36], [26, -46], [-2, -50], [-20, -38], [-34, -44], [-62, -22]];
export const FamHaar: React.FC<{w: Blickwinkel; schwung?: number; farbe?: string; alter?: number; k: string}> = ({w, schwung = 0, farbe = GR, alter = 0, k}) => {
  const id = 'fh' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), t = Math.max(-1, Math.min(1, w.dreh / 30)), u = Math.abs(t);
  const an = (r: Reihe): Pt[] => r.m.map((v, i) => { const q = mixP(bild(v, w), bild((t >= 0 ? r.a : r.b)[i], w), u), f = c01((-v[1] - 84) / 70); return [q[0] + schwung * 6 * f, q[1]]; });
  // Kind: der Schwung sackt zusammen, der Umriss wird unruhig
  const zz = smooth(alter), M0 = bild([0, -40, 0], w);
  const ans = an(ANSATZ), aus = an(AUSSEN).map((q, i): Pt => { const d = sub(q, M0), o = c01((-d[1] - 10) / 70), vor = c01((d[0] * (t >= 0 ? 1 : -1) - 30) / 40) * u; return add(M0, [d[0] * (1 - zz * o * 0.05 * (1 + 2 * vor)) + zz * 5 * noise2D('kx', i, 1), d[1] * (1 - zz * o * (0.06 + 0.1 * vor)) + zz * 7 * o * noise2D('ky', i, 2)]); }), fl = `${K(aus)} L ${K([...ans].reverse()).slice(2)} Z`;
  const ke = KEILE[0].map((r, i) => `${K(an(r))} L ${K([...an(KEILE[1][i])].reverse()).slice(2)} Z`).join(' ');
  // Pony: Büschel fallen mit zz nach vorn in die Stirn. Dieselben Strähnen legen sich dabei um, alle laufen vom Wirbel aus
  const stirnP = (x: number, y: number): Pt => { const h = Math.sqrt(Math.max(0.12, 1 - (Math.max(0, -y - 40) / 106) ** 2)), xx = x * mix(1, h, 0.9), q = bild([xx, y, 7 + 90 * h * Math.sqrt(Math.max(0, 1 - (x / 86) ** 2))], w); return [q[0] + schwung * 9 * c01((y + 120) / 90), q[1]]; };
  const hl = (x: number) => -90 + (x / 13.5) ** 2, zy = (x: number, y: number) => mix(hl(x) - 6, y, zz), zacken = PONY.map(([x, y]) => stirnP(x, zy(x, y)));
  // Spitzen laufen in einem Bogen aus: eine Seite bauchig, die andere hohl
  const bg = (i: number): Pt => { const v = zacken[i - 1], q = zacken[i], d = sub(q, v), n: Pt = [-d[1], d[0]]; return add(mixP(v, q, i % 2 ? 0.55 : 0.5), mul(n, i % 2 ? -0.17 : 0.2)); };
  const saumK = zacken.slice(1).map((q, i) => `Q ${P(bg(i + 1))} ${P(q)}`).join(' ');
  const pony = `${K([[-76, -40], [-78, -72], [-70, -100], [-40, -128], [0, -134], [40, -128], [70, -100], [78, -72], [78, -44]].map(([x, y]) => stirnP(x, y)))} L ${P(zacken[0])} ${saumK} Z`;
  const saumP = zacken.slice(1).map((q, i) => (i % 2 ? `M ${P(zacken[i])} Q ${P(bg(i + 1))} ${P(q)}` : `M ${P(q)} Q ${P(bg(i + 1))} ${P(zacken[i])}`)).join(' ');
  const straehne = (x: number, y: number, l: number, i: number) => { const W: Pt = [-16, -150], o = zy(x, y); return K([0, 0.33, 0.66, 1].map((u2) => { const a = u2 * l, xx = mix(x, W[0], a ** 1.5), yy = mix(o, W[1], a); return stirnP(Math.max(-80, Math.min(80, xx + 5 * Math.sin(Math.PI * u2) + 2 * noise2D('sx', i, u2))), Math.max(-136, yy)); })); };
  // kurze Seiten: Striche in Wuchsrichtung zwischen Ansatz und Kontur
  const seite = (s: 1 | -1) => { const vis = c01((s * -t + 0.36) / 0.3); if (vis <= 0) return ''; let o = '';
    const n = ans.length, I = (i: number) => (s < 0 ? i : n - 1 - i), J = (i: number) => (s < 0 ? i : aus.length - 1 - i);
    for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) { const vv = r / 6, a = mixP(ans[I(18)], ans[I(26)], 0), oben = mixP(ans[I(17 + Math.min(3, Math.floor(vv * 4)))], ans[I(18 + Math.min(3, Math.floor(vv * 4)))], (vv * 4) % 1), auss = mixP(aus[J(13 + Math.min(4, Math.floor(vv * 4.5)))], aus[J(14 + Math.min(4, Math.floor(vv * 4.5)))], (vv * 4.5) % 1);
      const q = add(mixP(oben, auss, 0.1 + 0.86 * (i / 8)), [3 * noise2D('fx', r, i), 5 * noise2D('fy', r, i)]), l = (11 + 4 * noise2D('fl', r, i)) * (1 + 1.1 * zz); if (zz > 0.5 && (r + i) % 2) continue; if (!a) continue; o += `M ${P(q)} L ${P(add(q, [s * l * 0.5 * (0.3 + u), l * mix(0.4, 0.95, c01((i / 8) * 0.6 + vv * 0.5))]))} `; }
    return o; };
  const wu = ans.slice(t < -0.3 ? 13 : 8, t > 0.3 ? 19 : 24).map((p, i, a) => { const q = a[Math.min(a.length - 1, i + 1)], v = a[Math.max(0, i - 1)], n = perp(nrm(sub(q, v))); return len(sub(q, v)) < 5 ? '' : [0.15, 0.62].map((h) => { const r = mixP(p, q, h), d = n[1] < 0.2 && n[1] > -0.2 ? n : n; return `M ${P(r)} L ${P(sub(r, mul(d, 7 + 2 * noise2D('wu', i, h))))}`; }).join(' '); }).join(' ');
  const nah = (s: 1 | -1) => s * -t > -0.55, ohrL = (s: 1 | -1) => { const p = s < 0 ? ans.slice(21, 31) : ans.slice(1, 11); return K(p); };
  return <g>
    {zz >= 0.02 && <path d={pony} fill={TU} stroke={TU} strokeWidth={5} strokeLinejoin="round" />}
    <Lasur d={fl} c={farbe} off={14} />
    <clipPath id={id}><path d={fl} /></clipPath>
    <g clipPath={`url(#${id})`}>
      <Z d={seite(-1) + seite(1)} w={2.5} a={0.7} e={0.1} m={0.3} k={k + 'se'} />
      {zz < 0.02 && <Fl d={ke} c={TU} />}
      {zz < 0.02 && <Z d={STRAEHNEN.map((r) => K(an(r))).join(' ')} w={2.8} a={0.5} e={0.08} m={0.3} k={k + 'str'} />}
    </g>
    <Z d={K(aus)} w={6.6} a={0.5} e={0.4} m={0.7} k={k + 'a'} />
    <Z d={wu} w={2.5 * (1 - 0.6 * zz)} a={0.9} e={0.05} m={0.2} k={k + 'wu'} />
    {zz >= 0.02 && <>
      <path d={`M ${P(add(zacken[1], [0, 4]))} ${zacken.slice(2, -1).map((q, i) => `Q ${P(add(bg(i + 2), [1, 9]))} ${P(add(q, [1, 9]))}`).join(' ')} L ${P(zacken[11])} L ${P(stirnP(-50, -80))} L ${P(stirnP(50, -80))} Z`} fill={TU} fillOpacity={0.17 * zz} />
      <Lasur d={pony} c={farbe} off={-0.01} />
      <Wasch d={`M ${P(zacken[0])} ${saumK} ${zacken.slice(0, -1).reverse().map((q, i) => (i % 2 ? `L ${P(add(q, [2, -16]))}` : `L ${P(add(q, [3, -30]))}`)).join(' ')} Z`} t={0.16 * zz} />
      <Z d={[...STR_K.map(([x, y], i) => straehne(x, y, [0.62, 0.42, 0.8, 0.5, 0.86, 0.55, 0.7, 0.6][i], i)), ...PONY.slice(2, -1).filter((_, i) => i % 2 === 0).map(([x, y], i) => straehne(x, y, [0.7, 0.5, 0.78, 0.6, 0.5][i], i + 9))].join(' ')} w={3} a={0.45} e={0.05} m={0.35} k={k + 'str'} />
      <Z d={saumP} w={3.4 * smooth(zz * 1.6)} a={0.25} e={0.55} m={0.6} k={k + 'sa'} />
      {/* Wirbel, der absteht: ein Büschel aus drei Blättern */}
      {[[[0, -134], [2, -158], [-14, -170], [-12, -154], [-16, -134]], [[-14, -132], [-32, -162], [-64, -166], [-46, -152], [-40, -126]], [[-34, -122], [-50, -138], [-66, -137], [-56, -130], [-46, -118]]].map((q, i) => { const B = q.map(([x, y]) => { const o = mixP(bild([-22, -128, 4], w), bild([x, y, 4], w), zz); return P([o[0] + schwung * 5 * c01((-y - 130) / 40), o[1]]); }); return <g key={i}><Fl d={`M ${B[0]} Q ${B[1]} ${B[2]} Q ${B[3]} ${B[4]} Z`} c={farbe} /><Z d={`M ${B[0]} Q ${B[1]} ${B[2]} M ${B[4]} Q ${B[3]} ${B[2]}`} w={5 * zz} a={0.6} e={0.35} m={0.6} k={k + 'wb' + i} /></g>; })}
    </>}
    {nah(-1) && <Z d={ohrL(-1)} w={2.6} a={0.4} e={0.4} k={k + 'an'} />}{nah(1) && <Z d={ohrL(1)} w={2.6} a={0.4} e={0.4} k={k + 'an2'} />}
  </g>;
};
const STIRN: V[] = [[-62, -30, 54], [-46, -52, 72], [-24, -72, 84], [4, -84, 86], [34, -86, 78], [56, -74, 58], [50, -66, 66], [30, -74, 82], [6, -73, 89], [-18, -60, 90], [-38, -40, 82], [-52, -16, 68], [-60, 6, 58]];
const STIRN0: V[] = [[-66, -30, 50], [-52, -62, 68], [-28, -82, 80], [0, -88, 86], [28, -82, 80], [52, -62, 68], [66, -30, 50], [58, -30, 60], [44, -54, 78], [22, -70, 88], [0, -74, 90], [-22, -70, 88], [-44, -54, 78]];

// Kellner: breiterer Kiefer, längere Nase
const KELLNERFORM = (v: V): V => { const [x, y, z] = v, n = c01((z - 84) / 14) * c01((26 - Math.abs(x)) / 12) * c01((y + 6) / 14) * c01((62 - y) / 9); return [x * (1 + 0.07 * smooth((y - 50) / 40) + 0.16 * n), y > 0 ? y * 1.04 : y, z + n * 5]; };
const SPROSSEN: [number, number, number][] = [[-40, 27, 1.5], [-33, 32, 1.8], [-27, 26, 1.3], [-35, 38, 1.3], [-22, 33, 1.4], [40, 27, 1.5], [33, 33, 1.7], [27, 27, 1.3], [36, 39, 1.3], [22, 32, 1.4], [-10, 22, 1.2], [9, 23, 1.3]];
// ---------- Kopf ----------
export type KopfDuProps = {g: Miene; dreh: number; nick: number; blick: Pt; rollen?: number; rollSeite?: 1 | -1; blink?: number; sprich?: number; alter?: number; schwung?: number; detail?: number; art?: 'du' | 'kellner'; k: string};
export const FamKopfDu: React.FC<KopfDuProps> = ({g: g0, dreh, nick, blick, rollen = 0, rollSeite = -1, blink = 0, sprich = 0, alter = 0, schwung = 0, detail = 0, art = 'du', k}) => {
  const an = rollen > 0 && rollen < 1, r = augenrollen(rollen, rollSeite), q = an ? r.gewicht : 0, e = an ? 1 : 0, z = alter, du = art === 'du';
  const schmoll = z * c01(g0.spitz * 1.8), g: Miene = {...g0, stirn: g0.stirn * (1 - z), lid: mix(mix(g0.lid, Math.min(1.02, g0.lid + 0.27), z), 1, q) + r.lid * e, bi: mix(g0.bi, Math.min(g0.bi * 0.4, 1) - 6.5 + schmoll * 7.5, z) + r.braue * 0.5 * e, bm: mix(g0.bm, Math.min(g0.bm, 1) - 1 + schmoll * 3.5, z) + r.braue * e, ba: g0.ba + r.braue * 0.7 * e, zorn: g0.zorn * (1 - q) * (1 - z)};
  const w: Blickwinkel = {dreh: dreh + g.dreh + r.dreh * e, nick: nick + g.nick + r.nick * e, ver: du ? kindForm(z) : KELLNERFORM}, sn = Math.sin(w.dreh * RAD);
  const blickG = mixP([blick[0] * 45 - w.dreh, blick[1] * 30 - w.nick], r.blick, q), u = Math.min(1, Math.abs(w.dreh) / 26);
  const stirn = STIRN0.map((v, i): V => { const p = STIRN[i]; return lin3(v, [w.dreh < 0 ? -p[0] : p[0], p[1], p[2]], w.dreh < 0 ? 0 : u); });
  return <g>
    {sn > -0.3 && <Ohr s={-1} w={w} k={k + 'o1'} />}{sn < 0.3 && <Ohr s={1} w={w} k={k + 'o2'} />}
    <Schaedel F={FG} w={w} jung={du} glatt={z} k={k + 'sch'} off={mix(12, 9, z)} />
    <GesichtWaesche F={FG} w={w} hohl={mix(1, 0.45, z)} stirn={stirn} />
    <Zuege w={w} g={g} blickG={blickG} blink={blink} sprich={sprich} jung glatt={z} schmoll={schmoll} gross={mix(du ? 1.13 : 1, 1.55, z)} brauen={mix(du ? 1 : 1.25, 0.44, z)} detail={detail} lippe={mix(0.5, 0.42, z)} falten={du ? 0 : 0.6} k={k + 'z'} />
    {z > 0.5 && <path d={SPROSSEN.map(([a, b2, q2]) => { const [px0, py0] = bild([a, b2, 74 + 16 * Math.sqrt(Math.max(0, 1 - (a / 52) ** 2))], w); return `M ${n1(px0 - q2)} ${n1(py0)} a ${q2} ${q2 * 0.8} 0 1 0 ${q2 * 2} 0 a ${q2} ${q2 * 0.8} 0 1 0 ${-q2 * 2} 0`; }).join(' ')} fill={TU} fillOpacity={0.3 * c01((z - 0.5) * 2)} />}
    <FamHaar w={w} alter={z} schwung={schwung} farbe={du ? GR : '#4A453E'} k={k + 'h'} />
    {sn > 0.06 && <Ohr s={-1} w={w} k={k + 'o1'} />}{sn < -0.06 && <Ohr s={1} w={w} k={k + 'o2'} />}
  </g>;
};

// ---------- "du" am Tisch ----------
// Ursprung ist die Mitte der Tischkante, an der er sitzt. Alles darunter ist abgeschnitten, Unterarme und Hände liegen davor auf der Platte.
export type TischHaltung = 'drueber' | 'schluessel' | 'handy' | 'faengt' | 'verschraenkt' | 'klammert' | 'ruht' | 'steuer' | 'zeigt' | 'schreck' | 'herz' | 'winktab' | 'zeigtrechts' | 'zeigtlinks' | 'mundzu' | 'hoch';
export type ArmZiel = {e: Pt; h: Pt; pose: HandPose; v: V; n: V}; // vom Punkt auf der Tischkante aus
const HP = HAND_POSEN;
const FLACH: HandPose = {...HP.offen, finger: [[12, 16, 8], [14, 18, 10], [16, 20, 12], [20, 22, 12]], spreiz: [3, 0, -3, -7], daumen: [[50, 48, -14], [58, 78, -20], [56, 106, -24]]};
const DRUECKT: HandPose = {...FLACH, finger: [[20, 26, 12], [30, 40, 22], [36, 46, 26], [42, 46, 26]], daumen: [[48, 50, -20], [48, 80, -34], [40, 104, -46]]};
const GREIFT: HandPose = {...HP.haelt, finger: [[26, 34, 16], [30, 38, 18], [32, 40, 20], [36, 40, 20]], spreiz: [5, 1, -4, -9]};
const UMFASST: HandPose = {finger: [[52, 62, 34], [56, 66, 36], [60, 68, 36], [62, 64, 34]], spreiz: [2, 0, -1, -4], daumen: [[46, 52, -28], [44, 78, -46], [36, 98, -62]]};
const LIEGT = {e: [-262, 2] as Pt, h: [-112, 66] as Pt, pose: HP.locker, v: [0.9, 0.3, 0.3] as V, n: [0.1, -0.72, 0.68] as V};
const TISCH: Record<TischHaltung, {l: ArmZiel; r: ArmZiel}> = {
  ruht: {l: LIEGT, r: {...LIEGT, e: [258, -20], h: [122, 34], v: [-0.93, 0.12, 0.3]}},
  drueber: {l: LIEGT, r: {e: [278, -36], h: [254, 30], pose: GREIFT, v: [-0.1, 0.82, 0.56], n: [0.06, -0.55, 0.83]}},
  schluessel: {l: LIEGT, r: {e: [278, -30], h: [250, 82], pose: DRUECKT, v: [-0.2, 0.72, 0.66], n: [0.06, -0.72, 0.7]}},
  handy: {l: LIEGT, r: {e: [276, 40], h: [196, 10], pose: HP.haelt, v: [-0.2, -0.93, 0.1], n: [0.25, 0.02, 0.96]}},
  faengt: {l: LIEGT, r: {e: [274, 0], h: [262, -44], pose: {...HP.offen, finger: [[22, 26, 14], [22, 28, 16], [26, 32, 18], [32, 34, 18]]}, v: [0.34, -0.72, 0.6], n: [0.1, 0.64, -0.76]}},
  verschraenkt: {l: {e: [-256, -34], h: [66, -20], pose: HP.locker, v: [0.98, -0.1, 0.16], n: [0.05, -0.5, 0.86]}, r: {e: [250, -46], h: [-74, -58], pose: HP.locker, v: [-0.98, 0.05, 0.1], n: [0, -0.4, 0.9]}},
  steuer: {l: {e: [-246, -120], h: [-204, -284], pose: UMFASST, v: [-0.1, -0.62, 0.78], n: [-0.88, -0.22, 0.3]}, r: {e: [254, -126], h: [205, -290], pose: UMFASST, v: [0.1, -0.62, 0.78], n: [0.88, -0.22, 0.3]}},
  zeigt: {l: {e: [-286, -30], h: [-262, -214], pose: HP.zeigt, v: [0.06, -0.98, 0.14], n: [-0.1, 0.05, 0.98]}, r: {e: [262, 6], h: [66, -96], pose: HP.locker, v: [-0.97, -0.16, 0.16], n: [0.05, -0.2, -0.97]}},
  schreck: {l: {e: [-288, -40], h: [-284, -230], pose: HP.offen, v: [-0.16, -0.97, 0.16], n: [-0.06, 0.05, 0.98]}, r: {e: [286, -40], h: [284, -230], pose: HP.offen, v: [0.16, -0.97, 0.16], n: [0.06, 0.05, 0.98]}},
  herz: {l: LIEGT, r: {e: [262, 6], h: [66, -96], pose: HP.locker, v: [-0.97, -0.16, 0.16], n: [0.05, -0.2, -0.97]}},
  winktab: {l: {e: [-286, -40], h: [-250, -190], pose: HP.offen, v: [-0.1, -0.95, 0.3], n: [-0.1, 0.1, 0.98]}, r: {e: [276, 40], h: [196, 10], pose: HP.haelt, v: [-0.2, -0.93, 0.1], n: [0.25, 0.02, 0.96]}},
  zeigtrechts: {l: LIEGT, r: {e: [286, -70], h: [372, -190], pose: HP.zeigt, v: [0.95, -0.26, 0.16], n: [0.2, 0.75, 0.62]}},
  zeigtlinks: {l: {e: [-286, -70], h: [-372, -190], pose: HP.zeigt, v: [-0.95, -0.26, 0.16], n: [-0.2, 0.75, 0.62]}, r: {...LIEGT, e: [258, -20], h: [122, 34], v: [-0.93, 0.12, 0.3]}},
  mundzu: {l: {...LIEGT, h: [-60, 60]}, r: {e: [262, -20], h: [96, -270], pose: HP.locker, v: [-0.6, -0.78, 0.2], n: [0.3, -0.1, 0.95]}},
  hoch: {l: LIEGT, r: {e: [276, -20], h: [236, -170], pose: HP.offen, v: [0.1, -0.97, 0.16], n: [0.06, 0.05, -0.98]}},
  klammert: {l: {...LIEGT, e: [-250, 90], h: [-150, 40]}, r: {...LIEGT, e: [250, 90], h: [156, 40]}},
};
const mischZ = (a: ArmZiel, b: ArmZiel, t: number): ArmZiel => ({e: mixP(a.e, b.e, t), h: mixP(a.h, b.h, t), pose: mischPose(a.pose, b.pose, t), v: lin3(a.v, b.v, t), n: lin3(a.n, b.n, t)});
const KRALLE: HandPose = {finger: [[14, 30, 12], [12, 32, 14], [14, 32, 14], [18, 30, 12]], spreiz: [4, 1, -2, -6], daumen: [[44, 60, -26], [40, 86, -36], [34, 104, -46]]};
export type DuTischProps = LichtProps & {
  x?: number; y?: number; s?: number; f?: number; alter?: number; weite?: number; tisch?: number; ausdruck?: AusdruckReal; nach?: AusdruckReal; uebergang?: number; haltung?: TischHaltung; haltungNach?: TischHaltung; haltungT?: number;
  blick?: Pt; dreh?: number; nick?: number; gesenkt?: number; rollen?: number; rollSeite?: 1 | -1; blink?: number; sprich?: number; neigung?: number; detail?: number; handy?: boolean; wipp?: [Pt, Pt]; nurKopf?: boolean; hoodie?: boolean; farbe?: string; Kopf?: React.FC<KopfDuProps>; Davor?: React.FC<KopfDuProps>; zwischen?: React.ReactNode; k?: string;
  arme?: {l: ArmZiel; r: ArmZiel}; halte?: {l?: React.ReactNode; r?: React.ReactNode}; lehn?: number; hub?: number; rumpfDreh?: number; achsel?: [number, number]; kopfRoll?: number; wehen?: number; mikro?: Partial<Miene>; flach?: boolean; form?: Pt; kopfXY?: Pt; kopfForm?: number}; // flach: dreh und nick sind fertige Ansichten, keine Unruhe in der Tiefe; form staucht um die Tischkante
// // Spiel.tsx: freie Arme, Dinge in der Hand, Oberkörper lehnt, hebt sich, dreht, Schultern einzeln, wehen = Trägheit von Haar und Kordel
 // // zwischen: liegt zwischen Körper und Händen (Lenkrad), Koordinaten der Figur, Ursprung = Tischkante
// Wäsche auf dem Pullover: Schattenseite, Mulde unter dem Kragen, Falten unter der Brust
const RumpfWasch: React.FC<{L: ReturnType<typeof schulterPunkte>; R: ReturnType<typeof schulterPunkte>; tief: number; k: string}> = ({L, R, tief}) => {
  const l = React.useContext(Licht); if (!l) return null; const re = l.von[0] <= 0, S = re ? R : L, o = re ? 1 : -1, X = (d: number, y: number): Pt => [S.achsel[0] - o * d, y];
  return <g><Wasch d={K([add(S.gelenk, [o * 60, -30]), add(S.gelenk, [-o * 34, 26]), X(44, 392), X(86, 440), X(58, 500), X(92, 570), X(70, tief - 40), X(96, tief + 40), X(-60, tief + 40)], true)} t={0.2} />
    <Wasch d={K([X(20, 392), X(50, 470), X(30, 540), X(48, tief + 40), X(-60, tief + 40), X(-40, 400)], true)} t={0.16} />
    {/* Lampe von oben: unterhalb der Brust liegt der Stoff im zweiten Ton, die Kante läuft wie nasse Farbe */}
    <Wasch d={K([[L.achsel[0] - 20, 520], [L.achsel[0] + 60, 512], [-40, 490], [30, 462], [80, 452], [120, 424], [R.achsel[0] + 20, 404], [R.achsel[0] + 40, tief + 60], [L.achsel[0] - 40, tief + 60]], true)} t={0.13} />
    <Wasch d={K([[L.taille[0] - 20, 640], [-80, 624], [0, 592], [70, 560], [R.taille[0] + 20, 500], [R.taille[0] + 30, tief + 70], [L.taille[0] - 30, tief + 70]], true)} t={0.13} />
    <Wasch d={K([add(L.achsel, [0, 4]), add(L.achsel, [60, 22]), add(L.achsel, [124, 30]), add(L.achsel, [70, 44]), add(L.achsel, [6, 40])], true)} t={0.18} />
    <Wasch d={K([add(L.hals, [-10, 4]), [L.hals[0] + 40, L.hals[1] + 52], [0, L.hals[1] + 74], [R.hals[0] - 34, R.hals[1] + 56], add(R.hals, [16, 4]), [0, L.hals[1] + 20]], true)} t={0.2} /></g>;
};
const HOCH = [8, 40]; // so viel rückt der Körper zum Kinn hinauf, erwachsen und zwölf
const HY = 40; // Kopf sitzt so viel tiefer als der Körperursprung
const tischAbstand = (z: number, tisch?: number) => tisch ?? mix(478, 385, z); // Augen über der Tischkante
// Lage des Handys in der rechten Hand bei haltung handy, für Flüge vom und zum Gerät (Näherung ohne Wippen)
export const handyLage = ({x = 0, y = 0, s = 1, alter = 0.42}: {x?: number; y?: number; s?: number; alter?: number}): Pt => { const z = smooth(alter); return [x + (196 * mix(1, 0.62, z) - 24) * s, y + (10 * mix(1, 0.74, z) - 128) * s]; };
/** Augenmitte im Bild, passend zu denselben Props. Damit legt der cutter Kopf auf Kopf und Bild auf Bild */
export const duAugen = ({x = 0, y = 0, s = 1, alter = 0, tisch}: Pick<DuTischProps, 'x' | 'y' | 's' | 'alter' | 'tisch'>): Pt => [x, y - tischAbstand(smooth(alter), tisch) * s];
export const DuTisch: React.FC<DuTischProps> = ({x = 0, y = 0, s = 1, f = 0, alter = 0, weite, tisch, ausdruck = 'neutral', nach, uebergang = 0, haltung = 'schluessel', haltungNach, haltungT = 0, blick = [0, 0], dreh = 15, nick = 0, gesenkt = 0, rollen = 0, rollSeite = -1, blink, sprich = 0, neigung = 0, detail = 0, handy, wipp, farbe = ROT, Kopf = FamKopfDu, Davor, nurKopf, hoodie, zwischen, arme, halte, lehn: lehnX = 0, hub = 0, rumpfDreh, achsel: ach = [0, 0], kopfRoll = 0, wehen = 0, mikro, flach, form, kopfXY = [0, 0], kopfForm = 1, k = 'dt', ...licht}) => {
  const z = smooth(alter), sk = smooth(gesenkt), g1 = nach ? mischM(MIENE[ausdruck], MIENE[nach], smooth(uebergang)) : MIENE[ausdruck], g0: Miene = {...g1, ...(mikro ? Object.fromEntries(Object.entries(mikro).map(([n, v]) => [n, ((g1 as Record<string, number | undefined>)[n] ?? 0) + (v as number)])) : {}), lid: g1.lid * (1 - 0.72 * sk), ...(flach ? {dreh: 0, nick: 0} : {})}, rollt = rollen > 0 && rollen < 1, r = augenrollen(rollen, rollSeite);
  const at = atem(f, 4.1), spaet = atem(f - 8, 4.1); // Kopf und Haar folgen dem Atem verspätet
  const bx = mix(1, 0.62, z), by = mix(1, 0.74, z), we = weite ?? 1 - z, ex = c01((we - (1 - z)) * 1.0), px = mix(bx, 0.88, ex), py = mix(by, 1, ex * 0.9); // p = Pullover, b = Körper darin
  const K0 = tischAbstand(z, tisch) + hub, auf = 200 - mix(HOCH[0], HOCH[1], z) - ex * 8, yT = 200 + (HY + K0 - auf) / py, tief = Math.max(my(MASS.saum), yT + 60);
  const lehn = lehnX + neigung + mix(1.5, -1.3, z) + 0.35 * noise2D('ln', f / 170, 1), hoch = g0.schulter * 0.9 + (rollt ? r.seufzer * 0.35 : 0) + at * 0.035 - ex * 1.05;
  const wB: Blickwinkel = {dreh: rumpfDreh !== undefined ? Math.max(-26, Math.min(26, rumpfDreh)) : Math.max(-18, Math.min(18, dreh * 0.42)), nick: 0}, dr = (p: Pt): Pt => { const a = lehn * RAD, d = sub(p, [0, yT]); return [d[0] * Math.cos(a) - d[1] * Math.sin(a), yT + d[0] * Math.sin(a) + d[1] * Math.cos(a)]; };
  const sL = (hoch + ach[0]) * 40 + 5, sR = (hoch + ach[1]) * 40 - 6, L0 = schulterPunkte(wB, -1, sL), R0 = schulterPunkte(wB, 1, sR);
  const dreher = (S: typeof L0) => Object.fromEntries(Object.entries(S).map(([n, p]) => [n, dr(p as Pt)])) as typeof L0, L = dreher(L0), R = dreher(R0);
  const u = haltungNach ? smooth(haltungT) : 0, T = {l: mischZ(TISCH[haltung].l, TISCH[haltungNach ?? haltung].l, u), r: mischZ(TISCH[haltung].r, TISCH[haltungNach ?? haltung].r, u)}, jetzt = haltungNach && u > 0.5 ? haltungNach : haltung;
  const ziel = (q: ArmZiel): ArmZiel => ({...q, e: [(q.e[0] * mix(bx, px, 0.7)) / px, yT + (q.e[1] * by) / py + at * 1.4], h: [(q.h[0] * bx) / px, yT + (q.h[1] * by) / py]}), wi = (q: ArmZiel, w?: Pt): ArmZiel => w ? {...q, h: add(q.h, w), e: add(q.e, mul(w, 0.25)), v: lin3(q.v, [q.v[0] + w[0] / 60, q.v[1], q.v[2]], 1)} : q, mitLehn = (q: ArmZiel): ArmZiel => { const c = c01((-q.h[1] - 50) / 130), a = ziel(q); if (!lehnX) return a; const dl = (p: Pt): Pt => { const w = lehnX * RAD, d = sub(p, [0, yT]); return [d[0] * Math.cos(w) - d[1] * Math.sin(w), yT + d[0] * Math.sin(w) + d[1] * Math.cos(w)]; }; return {...a, h: mixP(a.h, dl(a.h), c), e: mixP(a.e, dl(a.e), Math.max(c, 0.45))}; }, qL = arme ? mitLehn(arme.l) : ziel(wi(T.l, wipp?.[0])), qR = arme ? mitLehn(arme.r) : ziel(wi(T.r, wipp?.[1])), id = 'dt' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const kDreh = flach ? dreh : dreh + 0.7 * noise2D('kd', f / 120, 2), kNick = flach ? nick : nick + sk * 21 + 0.6 * noise2D('kn', f / 140, 3), bl = Math.max(sk > 0.6 ? c01((sk - 0.6) / 0.25) : 0, blink ?? blinzeln(f, 30));
  const rollG = (lehn - lehnX) * 0.4 + kopfRoll - lehnX * 0.45 + g0.roll * (1 - sk) + (rollt ? r.roll : 0), kinnK = bild(FG(126, 0), {dreh: kDreh + g0.dreh, nick: kNick + g0.nick, ver: kindForm(z)}), kinn: Pt = [kinnK[0] / px, 200 + (kinnK[1] + HY - auf) / py];
  const body = `translate(0 ${n1(auf)}) scale(${px.toFixed(4)} ${py.toFixed(4)}) translate(0 -200)`;
  // Hand behält ihre eigene Größe. Ist der Pullover zu weit, rutscht der Bund über die Finger
  const arm = (q: ArmZiel, S: typeof L, links: boolean, kk: string) => { const a = nrm(sub(q.h, q.e)), g = add(q.h, mul(a, 16 - ex * 78)), hs = 1.087 * mix(1, 0.94, z), duenn = z * (1 - ex), aw: [number, number, number] = [ARM_W[0] * (1 - 0.1 * duenn), ARM_W[1] * (1 - 0.16 * duenn), ARM_W[2] * (1 - 0.16 * duenn)];
    return <g><ArmReal w={aw} s={S.gelenk} e={q.e} h={q.h} fill={farbe} brust={S.brustP} achsel={S.achsel} linie={[S.trapez, S.acro]} bund="strick" k={k + kk} />
      {handy && links && <HandyG h={g} v={q.v} />}
      {ex > 0.02 && <clipPath id={id + kk + 'hc'}><path d={`M ${[[4, -260], [420, -260], [420, 260], [4, 260]].map(([l, b]) => P(add(q.h, add(mul(a, l), mul(perp(a), b))))).join(' L ')} Z`} /></clipPath>}
      <g clipPath={ex > 0.02 ? `url(#${id}${kk}hc)` : undefined}><g transform={`translate(${P(g)}) scale(${r3((hs * bx) / px)} ${r3((hs * by) / py)})`}><Hand3 pose={q.pose} v={q.v} n={q.n} links={links} arm={[-a[0], -a[1], 0]} armLang={40} k={k + kk + 'h'} ebene={(links ? halte?.r : halte?.l) ? 'finger' : 'alles'} />{(links ? halte?.r : halte?.l) && <><g transform={`translate(${n1(q.v[0] * 74)} ${n1(q.v[1] * 74)})`}>{links ? halte?.r : halte?.l}</g><Hand3 pose={q.pose} v={q.v} n={q.n} links={links} arm={[-a[0], -a[1], 0]} armLang={40} k={k + kk + 'hv'} ebene="vorn" /></>}</g></g>
      <BundReal e={q.e} h={q.h} b={74 * (1 - 0.14 * duenn)} fill={farbe} bund="strick" k={k + kk + 'b'} /></g>; };
  const hw: Blickwinkel = {dreh: flach ? 0 : mix(wB.dreh, dreh, 0.55), nick: 0}, halsZ = flach ? ` matrix(1 0 ${r3(-kopfXY[0] / 106)} 1 ${n1((kopfXY[0] / 106) * 206)} 0)` : '', kreuz2 = jetzt === 'verschraenkt', klam = jetzt === 'klammert' || yT < 330;
  const armL = klam ? null : arm(qL, L, false, 'l'), armR = klam ? null : arm(qR, R, true, 'r');
  const hk = mix(1, 0.96, z), hl = bx / px, hSk = `translate(0 200) scale(${r3(hl)} 1) translate(0 -200)`;
  const kopfMit = (Teil2: React.FC<KopfDuProps>) => <g transform={`rotate(${((lehn - lehnX) * 0.6 + lehnX).toFixed(2)} 0 ${n1(HY + K0)}) translate(0 ${n1(HY - spaet * 1.3 - (hoch + ex * 1.05) * 3)})${flach ? ` translate(${n1(kopfXY[0])} ${n1(kopfXY[1])})` : ''} scale(${hk.toFixed(4)}) rotate(${n1(rollG)} 0 118)${flach ? ` translate(0 118) scale(${r3(1 / kopfForm)} ${r3(kopfForm)}) translate(0 -118)` : ''}`}>
    <Teil2 g={g0} dreh={kDreh} nick={kNick} blick={[blick[0], mix(blick[1], 1, sk)]} rollen={rollen} rollSeite={rollSeite} blink={bl} sprich={sprich} alter={z} schwung={spaet * 0.15 + wehen * 0.35 + (rollt ? r.dreh * -0.06 : 0)} detail={detail} k={k + 'k'} />
  </g>;
  return <Licht.Provider value={lichtWert(licht)}><g transform={`translate(${n1(x)} ${n1(y)}) scale(${form ? `${r3(s * form[0])} ${r3(s * form[1])}` : s}) translate(0 ${n1(-(HY + K0))})`}><Feder.Provider value={feder(s)}>
    {!nurKopf && <g transform={body}>
      <clipPath id={id + 't'}><path d={`M -900 -400 H 900 V ${n1(yT + 3)} H -900 Z`} /></clipPath>
      <g clipPath={`url(#${id}t)`}><g transform={`rotate(${lehn.toFixed(2)} 0 ${n1(yT)})`}>
        {hoodie && <HaubeHinten w={wB} L={L0} R={R0} fill={farbe} k={k + 'hh'} />}
        <Rumpf w={wB} hoch={0} schulter={[sL, sR]} fill={farbe} art="pullover" tief={tief} k={k + 'r'}><RumpfWasch L={L0} R={R0} tief={yT} k={k} />{!klam && <ArmSchatten s={L0.gelenk} e={qL.e} h={qL.h} k={k + 'as1'} />}</Rumpf>
        <clipPath id={id}><path d={Ausschnitt(wB, false)} /></clipPath>
        <g clipPath={`url(#${id})`}><g transform={hSk + halsZ}><Hals w={hw} kinn={[kinn[0] / hl, kinn[1] + (flach ? kopfXY[1] / py : 0)]} hemd={false} k={k + 'ha'} /></g></g>
        <KragenVorn w={wB} fill={farbe} k={k + 'kv'} />
        {hoodie && <HaubeVorn w={wB} L={L0} R={R0} fill={farbe} schwung={at + wehen} k={k + 'hv'} />}
        {klam && ([[-1, L0], [1, R0]] as const).map(([sd, S]) => <g key={sd}><ArmReal s={S.gelenk} e={[sd * 262, S.gelenk[1] + 270]} h={[sd * 200, S.gelenk[1] + 420]} fill={farbe} brust={S.brustP} achsel={S.achsel} linie={[S.trapez, S.acro]} k={k + 'kl' + sd} /></g>)}
      </g></g>
    </g>}
    {!nurKopf && kreuz2 && <g transform={body}>{armR}</g>}
    {kopfMit(Kopf)}
    {zwischen && <g transform={`translate(0 ${n1(HY + K0)})`}>{zwischen}</g>}
    {!nurKopf && <g transform={body}>{!kreuz2 && armR}{armL}</g>}
    {Davor && kopfMit(Davor)}
    {/* zehn Finger von hinten über der Tischkante */}
    {!nurKopf && jetzt === 'klammert' && [-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * mix(200, 158, z)} ${n1(HY + K0 - 46 + (sd > 0 ? -2 : 1))}) rotate(${sd * -7}) scale(${r3(1.06 * mix(1, 0.86, z))})`}><g><g transform={`translate(${sd * 3} 40)`}><Teil d="M -46 16 C -48 -6 -34 -18 -8 -22 C 20 -24 42 -14 45 10 L 44 30 L -45 30 Z" lw={4.4} off={5} fein /></g><Hand3 pose={KRALLE} v={[sd * -0.05, 0.42, 0.9]} n={[0, -0.9, 0.42]} links={sd > 0} armLang={10} k={k + 'kr' + sd} ebene="nurfinger" /></g></g>)}
  </Feder.Provider></g></Licht.Provider>;
};
// Kapuze liegt im Nacken (Paket 40): hinten die Mulde, vorn zwei Stoffbahnen, die sich unter dem Hals treffen, dazu die Kordel
type Schu = ReturnType<typeof schulterPunkte>;
const HaubeHinten: React.FC<{w: Blickwinkel; L: Schu; R: Schu; fill: string; k: string}> = ({w, L, R, fill, k}) => { const m = bild([0, 0, -30], w)[0], l = add(L.trapez, [8, 10]), r = add(R.trapez, [-8, 10]); return <g>
  <Teil d={K([l, add(l, [-10, -34]), add(l, [16, -72]), [m - 52, l[1] - 98], [m + 52, r[1] - 98], add(r, [-16, -72]), add(r, [10, -34]), r, [m, r[1] + 40]], true)} c={fill} lw={5.4} off={9} />
  <Z d={`${K([add(l, [18, -22]), add(l, [36, -58]), [m - 40, l[1] - 80], [m + 40, r[1] - 80], add(r, [-36, -58]), add(r, [-18, -22])])}`} w={2.6} a={0.3} e={0.3} k={k} /></g>; };
const HaubeVorn: React.FC<{w: Blickwinkel; L: Schu; R: Schu; fill: string; schwung: number; k: string}> = ({w, L, R, fill, schwung, k}) => {
  const b = bogen(ringBild(BAND, w)).vorn, n = b.length - 1, u = (q: number) => b[Math.round(q * n)], mi = u(0.5), sp: Pt = [mi[0], mi[1] + 50];
  const bahn = (s: 1 | -1) => { const t = add(s < 0 ? L.trapez : R.trapez, [s * 6, 4]), q = (v: number) => u(s < 0 ? v : 1 - v); return {d: K([add(q(0), [s * 4, -26]), add(q(0.06), [s * 2, 4]), add(q(0.24), [0, 0]), add(q(0.4), [0, 4]), add(sp, [s * -5, -16]), add(sp, [s * -2, 10]), add(mixP(q(0.3), sp, 0.45), [s * 38, 26]), add(q(0.12), [s * 44, 26]), add(t, [s * 6, 2]), add(t, [s * -4, -30])], true),
    f: `${K([add(q(0.02), [s * 22, -8]), add(q(0.16), [s * 24, 18]), add(mixP(q(0.34), sp, 0.4), [s * 18, 18])])} ${K([add(q(0.05), [s * 40, -2]), add(q(0.14), [s * 34, 18])])}`}; };
  const l = bahn(-1), r = bahn(1), kd = (s: 1 | -1): Pt[] => { const o = add(sp, [s * 26, -8]); return [o, add(o, [s * 6 + schwung, 34]), add(o, [s * 3 + schwung * 3, 78]), add(o, [s * 7 + schwung * 5, s > 0 ? 128 : 112])]; };
  return <g><Teil d={r.d} c={fill} lw={5} off={8} /><Teil d={l.d} c={fill} lw={5} off={8} /><Z d={`${l.f} ${r.f}`} w={2.6} a={0.4} e={0.1} m={0.3} k={k} />
    {([-1, 1] as const).map((s) => { const q = kd(s), e = q[3]; return <g key={s}><circle cx={q[0][0]} cy={q[0][1]} r={6} fill={TU} /><Z d={K(q)} w={9} a={0.9} e={0.9} m={0.1} k={k + 'k' + s} /><Z d={K(q)} w={5} a={0.9} e={0.9} m={0.1} c={PAP} k={k + 'w' + s} /><path d={`M ${e[0] - 4} ${n1(e[1])} h 8 v 16 h -8 Z`} fill={TU} /></g>; })}</g>;
};
// Handy von hinten, liegt in der Hand
const HandyG: React.FC<{h: Pt; v: V}> = ({h, v}) => { const a = (Math.atan2(v[1], v[0]) * 180) / Math.PI + 90; return <g transform={`translate(${P(add(h, mul(nrm([v[0], v[1]]), 118)))}) rotate(${n1(a - 6)})`}><Teil d="M -47 -102 Q -47 -112 -37 -112 H 37 Q 47 -112 47 -102 V 74 Q 47 84 37 84 H -37 Q -47 84 -47 74 Z" c={hexMix(GR, TU, 0.55)} lw={4.6} off={6} /><circle cx={-28} cy={-92} r={8} fill={TU} stroke={PAP} strokeWidth={1.6} /><circle cx={-28} cy={-69} r={8} fill={TU} stroke={PAP} strokeWidth={1.6} /></g>; };

// =====================================================================================================
// MUTTER, Anfang 60. Eigene Maße: 7,2 Köpfe, schmale Schultern, weiche Mitte, Kopf leicht vorgeneigt.
// =====================================================================================================
const STRICK = '#BDB4A5', GRAUHAAR = '#C4BDB0', SCHUERZE = '#EDE8DC';
const FRAU = (v: V): V => {
  let [x, y, z] = v; const ax = Math.abs(x), nase = c01((z - 84) / 14) * c01((26 - ax) / 12) * c01((y + 6) / 14) * c01((62 - y) / 9);
  x *= 1 - 0.085 * smooth((y - 56) / 50) - 0.12 * nase; z -= nase * Math.max(0, z - 92) * 0.3; y = y > 0 ? y * 0.95 : y;
  return [x, y, z];
};
// Locker gewachsen statt Helm: rechts hinter das Ohr gestrichen, links fällt eine schmale Partie neben das Gesicht. Umriss je Seite eigen, Enden in ungleichen Spitzen
const LINIE_R: V[] = [[14, -90, 80], [32, -86, 82], [54, -66, 72], [68, -42, 54], [78, -25, 26], [86, -16, 0], [93, -2, -22], [93, 20, -27], [87, 44, -18], [81, 66, -8], [80, 86, -4]]; // über das Ohr und dahinter hinunter
const LINIE_L: V[] = [[14, -90, 80], [-12, -82, 86], [-38, -65, 80], [-58, -41, 66], [-71, -14, 54], [-79, 12, 46], [-82, 36, 42], [-79, 58, 44], [-73, 74, 48]];
const BOB_R: Pt[] = [[10, -144], [36, -147], [68, -132], [92, -104], [103, -70], [105, -34], [110, 4], [114, 40], [109, 70], [101, 92], [97, 102]];
const BOB_L: Pt[] = [[10, -144], [-26, -141], [-62, -130], [-90, -99], [-100, -58], [-99, -18], [-106, 20], [-107, 50], [-97, 80]];
const teilen = (p: Pt[], n: number): Pt[] => Array.from({length: n}, (_, i) => { const u = (i / (n - 1)) * (p.length - 1), j = Math.min(p.length - 2, Math.floor(u)); return mixP(p[j], p[j + 1], u - j); });
// Haarenden zwischen zwei Punkten: Spitzen verschiedener Länge
const enden = (a: Pt, b: Pt, l: number[], zug: number) => l.map((q, i) => { const n = l.length, m = mixP(a, b, (i + 0.5) / n), e = mixP(a, b, (i + 1) / n), t = add(m, [zug * q * 0.5, q]), v = mixP(a, b, i / n); return `Q ${P(add(mixP(v, t, 0.6), [zug * -3, 3]))} ${P(t)} Q ${P(add(mixP(t, e, 0.35), [zug * 2, -1]))} ${P(e)}`; }).join(' ');
const FrauHaar: React.FC<{w: Blickwinkel; schwung: number; ebene: 'hinten' | 'vorn'; klein?: boolean; k: string}> = ({w, schwung, ebene, klein, k}) => {
  const nk = bild([0, 0, -16], w), sw = (p: Pt): Pt => [p[0] + schwung * 7 * c01((p[1] - 10) / 90), p[1]], fein = klein ? 0.55 : 1;
  const a = (s: 1 | -1) => (s > 0 ? BOB_R : BOB_L).map(([x, y]): Pt => sw([nk[0] + x, bild([0, y, -10], w)[1]]));
  if (ebene === 'hinten') { const re = a(1), li = a(-1), r0 = add(re[10], [-3, -2]), l0 = add(li[8], [8, 8]);
    return <g><Teil d={`${K([...li].reverse())} L ${K(re).slice(2)} L ${P(r0)} ${enden(r0, l0, klein ? [15, 9, 17] : [13, 20, 11, 18, 10], -0.4)} Z`} c={hexMix(GRAUHAAR, TU, 0.36)} lw={klein ? 5 : 4.4} off={8} />
      {!klein && <Z d={[0.16, 0.3, 0.46, 0.62, 0.8].map((v) => { const q = mixP(r0, l0, v); return K([add(q, [4, -44]), add(q, [1, -20]), add(q, [-3, 5])]); }).join(' ')} w={2.4} a={0.3} e={0.2} k={k + 'hs'} />}</g>; }
  const haelfte = (s: 1 | -1) => {
    const weg = s > 0 && w.dreh > 16, aus = weg ? a(s).slice(0, 6) : a(s), m = aus.length, inn = (s > 0 ? LINIE_R : LINIE_L).slice(0, m).map((v, i): Pt => { const q = sw(bild(v, w)), g = aus[i][0] - s * (i < 2 ? 0 : 7 + i * 1.1); return i < 1 ? q : [s > 0 ? Math.min(q[0], g) : Math.max(q[0], g), q[1]]; });
    const n = 16, A = teilen(aus, n), I = teilen(inn, n), br = Math.abs(A[8][0] - I[8][0]), z = (v: number, i: number) => A.map((p, j) => mixP(I[j], p, v + 0.05 * noise2D('mh', i + (s > 0 ? 9 : 0), j * 0.35)));
    const fl = `${K(inn)} ${enden(inn[m - 1], aus[m - 1], s > 0 ? (br > 22 ? [15, 8, 17] : [13]) : br > 24 ? [18, 9] : [15], s > 0 ? 0.25 : 0.5)} L ${K([...aus].reverse()).slice(2)} Z`;
    const vs = klein ? (br > 20 ? [0.36, 0.7] : [0.5]) : br > 22 ? [0.1, 0.2, 0.34, 0.46, 0.6, 0.71, 0.86] : [0.22, 0.45, 0.75];
    const str = vs.map((v, i) => { const von = [1, 0, 3, 0, 2, 0, 4][i], bis = n - 1 - [0, 5, 0, 2, 0, 4, 0][i]; return K(z(v, i).slice(von, bis + 1)); }).join(' ');
    const dunkel = `${K(z(0.6, 3).slice(5))} L ${K(A.slice(5).reverse()).slice(2)} Z`, tief = `${K(I.slice(6))} L ${K(z(0.34, 5).slice(6).reverse()).slice(2)} Z`;
    return <g key={s}><Teil d={fl} c={GRAUHAAR} lw={klein ? 5 : 4.6} off={11} />{s > 0 && <Wasch d={dunkel} t={0.18} />}{s > 0 && !klein && br > 18 && <Wasch d={tief} t={0.2} />}
      {!klein && <Z d={`${K(z(0.53, 11).slice(2, 8))} ${br > 22 ? K(z(0.28, 12).slice(1, 7)) : ''}`} w={6} a={0.1} e={0.1} m={0.5} c={PAP} k={k + 'he' + s} />}<Z d={str} w={2.7 * (klein ? 1.1 : 1)} a={0.35} e={0.08} m={0.35} k={k + 'st' + s} /></g>;
  };
  // lose Haare: am Scheitel, an der Kontur, eine dünne Strähne vor dem Ohr
  const q = (x: number, y: number, z = -10): Pt => sw(bild([x, y, z], w)), o = (x: number, y: number): Pt => sw([nk[0] + x, bild([0, y, -10], w)[1]]);
  const lose = [[q(68, -36, 56), q(74, -8, 52), q(71, 22, 52), q(76, 46, 46)], ...(klein ? [[o(-96, -30), o(-110, 6), o(-116, 34)]] : [[q(66, -40, 58), q(70, -16, 56), q(66, 6, 58)], [o(74, -127), o(92, -118), o(106, -98)], [o(-60, -131), o(-82, -118), o(-101, -92)], [o(-99, -30), o(-110, 4), o(-119, 26)], [o(110, 0), o(120, 30), o(122, 58)], [q(10, -92, 80), q(-22, -72, 90), q(-44, -44, 82), q(-52, -26, 78)]])];
  return <g>{w.dreh < 0 ? [haelfte(-1), haelfte(1)] : [haelfte(1), haelfte(-1)]}
    {/* Scheitel: keine Naht, ein paar Haare queren ihn */}
    <Z d={K([add(o(10, -144), [0, 5]), mixP(o(10, -144), q(14, -90, 80), 0.5), add(q(14, -90, 80), [0, -9])])} w={9 / fein ** 0.4} a={0.6} e={0.6} c={GRAUHAAR} k={k + 'sn'} />{!klein && <Z d={`${K([q(20, -98, 76), q(12, -118, 60), o(0, -139)])} ${K([q(4, -92, 82), q(6, -112, 66), o(16, -141)])}`} w={2.4} a={0.2} e={0.05} m={0.3} k={k + 'sq'} />}
    <Z d={lose.map((p) => K(p)).join(' ')} w={2.2 / fein ** 0.6} a={0.7} e={0.05} m={0.3} k={k + 'lo'} /></g>;
};
type FrauKopfProps = {g: Miene; dreh: number; nick: number; blick: Pt; blink: number; sprich?: number; schwung?: number; k: string};
export {kindForm as KIND, STIRN0, GesichtWaesche};
const FrauKopf: React.FC<FrauKopfProps> = ({g, dreh, nick, blick, blink, sprich = 0, schwung = 0, k}) => {
  const w: Blickwinkel = {dreh: dreh + g.dreh, nick: nick + g.nick, ver: FRAU};
  return <g>
    <Schaedel F={FG} w={w} jung glatt={0.8} k={k + 'sch'} off={11} />
    <GesichtWaesche F={FG} w={w} hohl={0.8} stirn={STIRN0} />
    <Zuege w={w} g={g} blickG={[blick[0] * 45 - w.dreh, blick[1] * 30 - w.nick]} blink={blink} sprich={sprich} jung gross={1.14} brauen={0.62} lippe={1.5} wimper={0.9} falten={1} k={k + 'z'} />
    <FrauHaar w={w} schwung={schwung} ebene="vorn" k={k + 'h'} />
    {w.dreh < 12 && <Ohr s={1} w={w} k={k + 'or'} />}
  </g>;
};
// Schürze über Bluse und Strickjacke, am Rumpf beschnitten
const Schuerze: React.FC<{w: Blickwinkel; tief: number; k: string}> = ({w, tief, k}) => {
  const b = (x: number, y: number, z = 82) => bild([x, y, z], w), rz = (y: number, br: number): Pt[] => [b(-br, y), b(0, y + 7, 90), b(br, y)];
  const latz = `${K([b(-84, 384), b(-92, 470), b(-112, 566)])} L ${K([b(112, 566), b(92, 470), b(84, 384)]).slice(2)} Q ${P(b(0, 396, 90))} ${P(b(-84, 384))} Z`;
  const rock = `M ${P(b(-122, 566))} C ${P(b(-172, 640, 60))} ${P(b(-186, tief - 40, 50))} ${P(b(-180, tief + 60, 50))} L ${P(b(180, tief + 60, 50))} C ${P(b(186, tief - 40, 50))} ${P(b(172, 640, 60))} ${P(b(122, 566))} Z`;
  const traeger = (s: number) => `M ${P(b(84 * s, 390))} L ${P(b(66 * s, 385))} L ${P(b(58 * s, 230, 50))} L ${P(b(76 * s, 222, 40))} Z`;
  return <g>
    <Teil d={`M ${P(b(-52, 214, 50))} L ${P(b(0, 420, 84))} L ${P(b(52, 214, 50))} Z`} lw={3} off={5} />
    <Z d={`${K([b(-52, 214, 50), b(-30, 330, 80), b(-14, 420, 84)])} ${K([b(52, 214, 50), b(30, 330, 80), b(14, 420, 84)])}`} w={4} a={0.8} e={0.5} k={k + 'v'} />
    <Teil d={[traeger(-1), traeger(1)]} c={SCHUERZE} lw={3.8} off={4} />
    <Teil d={rock} c={SCHUERZE} lw={4.6} off={14} /><Teil d={latz} c={SCHUERZE} lw={4.6} off={12} />
    <Z d={K(rz(396, 80))} w={1.8} a={0.8} e={0.8} k={k + 'n'} />
    <Teil d={`${K(rz(556, 120))} L ${K(rz(584, 124).reverse()).slice(2)} Z`} c={SCHUERZE} lw={3.8} off={5} />
    <Z d={[[-70, 596, -86, 690], [-36, 600, -40, 668], [30, 600, 40, 700], [74, 594, 96, 680], [-50, 470, -70, 548], [54, 490, 76, 550]].map(([a, c, d, e]) => falteK(b(a, c), b(d, e))).join(' ')} w={2.8} a={0.9} e={0.05} m={0.3} k={k + 'fa'} />
    <Wasch d={K([b(92, 400), b(112, 566), b(172, 700, 56), b(178, tief + 60, 50), b(96, tief + 60), b(82, 660), b(64, 560), b(66, 470)], true)} t={0.17} />
    <Wasch d={K([b(-92, 588), b(0, 596, 90), b(100, 588), b(60, 616), b(0, 612, 90), b(-64, 612)], true)} t={0.16} />
  </g>;
};
const falteK = (a: Pt, b: Pt) => `M ${P(a)} Q ${P(add(mixP(a, b, 0.5), [6, 0]))} ${P(b)}`;
// Einfacher Teller, solange der cutter keinen eigenen einsetzt. Ursprung = Tellermitte
export const TellerEinfach: React.FC<{voll?: boolean}> = ({voll = true}) => <g><Teil d="M -158 0 A 158 47 0 0 0 158 0 A 158 47 0 0 0 -158 0 Z" lw={4.8} off={7} /><ellipse cx={0} cy={1} rx={106} ry={29} fill="none" stroke={TU} strokeWidth={2} /><Wasch d="M -104 -4 A 106 29 0 0 1 104 -4 A 120 24 0 0 0 -104 -4 Z" t={0.24} />
  {voll && <><Wasch d="M -84 6 C -60 -14 40 -16 78 4 C 60 24 -40 26 -84 6 Z" t={0.5} />{[[-34, -20, 36], [36, -14, 34]].map(([x, y, q]) => <Teil key={x} d={`M ${x - q} ${y} A ${q} ${q * 0.86} 0 0 1 ${x + q} ${y} A ${q} ${q * 0.62} 0 0 1 ${x - q} ${y} Z`} lw={4} off={11} />)}</>}</g>;
export const KelleEinfach: React.FC<{kloss?: boolean}> = ({kloss}) => <g><Teil d="M -6 -40 L 6 -40 L 9 240 L -9 240 Z" c={GR} lw={4} off={4} />{kloss && <Teil d="M -44 246 A 44 40 0 0 1 44 246 Z" lw={4} off={10} />}<Teil d="M -58 236 A 58 13 0 0 1 58 236 C 56 286 28 304 0 304 C -28 304 -56 286 -58 236 Z" c={GR} lw={4.6} off={12} /></g>;

const FRAU_ARM: [number, number, number] = [98, 86, 62];
const frauArm = (q: ArmZiel, S: ReturnType<typeof schulterPunkte>, links: boolean, k: string, dinge: {hinten?: React.ReactNode; mitte?: React.ReactNode; teil?: 'finger'}) => { const a = nrm(sub(q.h, q.e)), g = add(q.h, mul(a, 14)), hand = (ebene: 'finger' | 'vorn' | 'alles') => <g transform={`translate(${P(g)}) scale(1.06 0.98)`}><Hand3 pose={q.pose} v={q.v} n={q.n} links={links} arm={[-a[0], -a[1], 0]} armLang={40} k={k + ebene} ebene={ebene} /></g>;
  return <g><ArmReal s={S.gelenk} e={q.e} h={q.h} w={FRAU_ARM} fill={STRICK} brust={S.brustP} achsel={S.achsel} linie={[S.trapez, S.acro]} bund="strick" k={k} />{dinge.hinten}{hand(dinge.mitte ? 'finger' : 'alles')}<BundReal e={q.e} h={q.h} b={64} fill={STRICK} bund="strick" k={k + 'b'} />{dinge.mitte}{dinge.mitte && hand('vorn')}</g>; };
export type MutterTischProps = LichtProps & {x?: number; y?: number; s?: number; f?: number; tisch?: number; ausdruck?: AusdruckReal; nach?: AusdruckReal; uebergang?: number; teller?: number; tellerBild?: React.ReactNode; kelle?: number; kloss?: boolean; sinken?: number; blick?: Pt; dreh?: number; nick?: number; blink?: number; sprich?: number; k?: string};
export const MutterTisch: React.FC<MutterTischProps> = ({x = 0, y = 0, s = 1, f = 0, tisch = 640, ausdruck = 'warm', nach, uebergang = 0, teller = 0, tellerBild, kelle = 0, kloss, sinken = 0, blick = [-0.75, 0.1], dreh = -24, nick = 4, blink, sprich = 0, k = 'mt', ...licht}) => {
  const g = nach ? mischM(MIENE[ausdruck], MIENE[nach], smooth(uebergang)) : MIENE[ausdruck], at = atem(f + 40, 4.6), spaet = atem(f + 31, 4.6), t = smooth(teller), ke = smooth(kelle), si = smooth(sinken);
  const px = 0.81, py = 0.93, yT = 200 + (tisch - 160) / py, tief = yT + 40, lehn = -3 - t * 6 + 0.4 * noise2D('ml', f / 160, 4), hoch = at * 0.03 - si * 0.34 + g.schulter * 0.3;
  const wB: Blickwinkel = {dreh: dreh * 0.5, nick: 0}, a0 = lehn * RAD, dr = (p: Pt): Pt => { const d = sub(p, [0, yT]); return [d[0] * Math.cos(a0) - d[1] * Math.sin(a0), yT + d[0] * Math.sin(a0) + d[1] * Math.cos(a0)]; };
  const sL = hoch * 40 - 7, sR = hoch * 40 + 5, L0 = schulterPunkte(wB, -1, sL), R0 = schulterPunkte(wB, 1, sR), dreher = (S: typeof L0) => Object.fromEntries(Object.entries(S).map(([n, p]) => [n, dr(p as Pt)])) as typeof L0, L = dreher(L0), R = dreher(R0);
  const lH = mixP([-150, yT - 150], [-176, yT + 40], t), qL: ArmZiel = {e: mixP([-196, yT - 100], [-214, yT - 96], t), h: add(lH, [0, at * 1.5]), pose: {...HP.haelt, daumen: [[42, 54, -26], [50, 82, -34], [44, 108, -40]]}, v: [-0.94, 0.1 + t * 0.08, 0.3], n: [0.02, 0.62, -0.78]};
  const ruhe: ArmZiel = {e: [214, yT - 60], h: [104, yT + 12], pose: HP.locker, v: [-0.8, 0.46, 0.36], n: [0.1, -0.7, 0.7]}, oben: ArmZiel = {e: [222, yT - 120], h: [40, yT - 214], pose: {...HP.faust, daumen: HP.haelt.daumen}, v: [-0.86, -0.12, 0.4], n: [0.1, -0.5, 0.86]}, qR = mischZ(ruhe, oben, ke);
  const kw = 1, HYm = 40, w2: Blickwinkel = {dreh: dreh * 0.8, nick: 0}, kinnK = bild(FG(126, 0), {dreh: dreh + g.dreh, nick: nick + g.nick, ver: FRAU}), kinn: Pt = [kinnK[0] / px, 200 + (kinnK[1] * kw + HYm - 200) / py];
  const body = `translate(0 200) scale(${px} ${py}) translate(0 -200)`, id = 'mt' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), bl = blink ?? blinzeln(f + 22, 30), rot = `rotate(${lehn.toFixed(2)} 0 ${n1(yT)})`;
  const kopfT = `rotate(${lehn.toFixed(2)} 0 ${n1(HYm + tisch)}) translate(0 ${n1(HYm - spaet * 1.4 + si * 5)}) rotate(${n1(g.roll - lehn * 0.5)} 0 110)`;
  const pl = add(qL.h, [-196, 2 - t * 2]);
  return <Licht.Provider value={lichtWert(licht)}><g transform={`translate(${n1(x)} ${n1(y)}) scale(${s}) translate(0 ${n1(-(HYm + tisch))})`}><Feder.Provider value={feder(s)}>
    <g transform={kopfT}><FrauHaar w={{dreh: dreh + g.dreh, nick: nick + g.nick, ver: FRAU}} schwung={spaet * 0.2} ebene="hinten" k={k + 'hh'} /></g>
    <g transform={body}>
      <clipPath id={id + 't'}><path d={`M -900 -400 H 900 V ${n1(yT + 3)} H -900 Z`} /></clipPath>
      <g clipPath={`url(#${id}t)`}><g transform={rot}>
        <Rumpf w={wB} hoch={0} schulter={[sL, sR]} fill={STRICK} art="hemd" tief={tief} k={k + 'r'}><RumpfWasch L={L0} R={R0} tief={yT} k={k} /><Schuerze w={wB} tief={tief} k={k + 'sz'} /></Rumpf>
        <clipPath id={id}><path d={Ausschnitt(wB, true)} /></clipPath>
        <g clipPath={`url(#${id})`}><Hals w={w2} kinn={kinn} hemd k={k + 'ha'} /></g>
        <HemdKragen w={wB} fill={PAP} k={k + 'hk'} />
      </g></g>
    </g>
    <g transform={body}>{frauArm(qR, R, true, k + 'ar', ke > 0.02 ? {hinten: <g transform={`translate(${P(add(qR.h, [-52, 4]))}) rotate(${n1(8 - ke * 4)}) scale(${r3(1 / px)} ${r3(1 / py)})`}><KelleEinfach kloss={kloss} /></g>} : {})}</g>
    <g transform={kopfT}><FrauKopf g={g} dreh={dreh} nick={nick} blick={blick} blink={bl} sprich={sprich} schwung={spaet * 0.2} k={k + 'k'} /></g>
    <g transform={body}>{frauArm(qL, L, false, k + 'al', {mitte: <g transform={`translate(${P(pl)}) scale(${r3(1 / px)} ${r3(1 / py)})`}>{tellerBild ?? <TellerEinfach />}</g>})}</g>
  </Feder.Provider></g></Licht.Provider>;
};

// ---------- Unterarm der Mutter allein ----------
export type MutterArmProps = LichtProps & {x?: number; y?: number; s?: number; f?: number; art?: 'kelle' | 'schuessel' | 'gabel' | 'leer'; winkel?: number; auf?: number; links?: boolean; lang?: number; kloss?: boolean; ding?: React.ReactNode; k?: string};
export const MutterArm: React.FC<MutterArmProps> = ({x = 0, y = 0, s = 1, f = 0, art = 'leer', winkel = 0, auf = 0, links = false, lang = 520, kloss, ding, k = 'ma', ...licht}) => {
  const at = atem(f + 40, 4.6), D: Record<string, {pose: HandPose; v: V; n: V; u: Pt; h: Pt}> = {
    kelle: {pose: {...HP.faust, daumen: HP.haelt.daumen}, v: [-0.82, 0.42, 0.38], n: [0.36, -0.42, 0.83], u: nrm([-0.62, 0.78]), h: [58, -262]},
    schuessel: {pose: GREIFT, v: [-0.5, 0.78, 0.36], n: [0.5, -0.12, 0.86], u: nrm([-0.5, 0.86]), h: [196, -108]},
    gabel: {pose: {...HP.zeigt, finger: [[34, 44, 18], [44, 52, 24], [54, 62, 30], [60, 62, 30]], daumen: [[42, 58, -28], [28, 86, -44], [12, 102, -52]]}, v: [-0.6, 0.68, 0.42], n: [0.2, -0.5, 0.84], u: nrm([-0.56, 0.83]), h: [88, -92]},
    leer: {pose: HP.haengt, v: [-0.5, 0.8, 0.34], n: [0.3, -0.4, 0.86], u: nrm([-0.5, 0.86]), h: [0, 0]},
  };
  const d = D[art], E = add(d.h, mul(d.u, -lang)), pose = mischPose(d.pose, HP.offen, smooth(auf)), g = add(d.h, mul(d.u, 14));
  return <Licht.Provider value={lichtWert(licht)}><g transform={`translate(${n1(x)} ${n1(y + at)}) scale(${links ? -s : s} ${s}) rotate(${winkel})`}><Feder.Provider value={feder(s)}>
    <UnterArm e={E} h={d.h} fill={STRICK} bund="strick" k={k + 'u'} />
    {ding ?? (art === 'kelle' ? <g transform="translate(0 -260)"><KelleEinfach kloss={kloss} /></g> : null)}
    <g transform={`translate(${P(g)}) scale(1)`}><Hand3 pose={pose} v={d.v} n={d.n} arm={[-d.u[0], -d.u[1], 0]} armLang={40} k={k + 'h'} /></g>
    <BundReal e={E} h={d.h} b={66} fill={STRICK} bund="strick" k={k + 'b'} />
  </Feder.Provider></g></Licht.Provider>;
};

// ---------- Mutter in der Tür, ganze Figur, für kleine Größen gezeichnet ----------
// Figur 1000 hoch, Ursprung = Mitte der Türschwelle. Sie lehnt mit der Schulter am rechten Rahmen (x = 298 bei s 0,53 in der Tür von FamilieWelt).
// Kopf aus denselben Bausteinen wie am Tisch, im Gesicht nur Augen, Lachfalten, Nase, Mund
const TuerKopf: React.FC<{dreh: number; nick: number; blick: number; blink: number; mund: number; schwung: number; ebene: 'hinten' | 'vorn'; k: string}> = ({dreh, nick, blick, blink, mund, schwung, ebene, k}) => {
  const w: Blickwinkel = {dreh, nick, ver: FRAU}, b = (x: number, y: number, z: number) => bild([x, y, z], w), haar = <FrauHaar w={w} schwung={schwung} ebene={ebene} klein k={k + ebene} />;
  if (ebene === 'hinten') return haar;
  const sicht1 = (s: 1 | -1) => c01(1.5 - (dreh * s) / 34), offen = 1 - c01(blink / 0.7);
  const auge = (s: 1 | -1) => { const v = sicht1(s); if (v < 0.25) return null; const i = b(14 * s, 4, 80), a = b(54 * s, 1, 64), o = b(33 * s, 1 - 15 * offen + 6 * (1 - offen), 86), u = b(34 * s, 9.5, 85), m = b(33 * s, -1.5, 86), ix = m[0] + blick * 5; return <g key={s}>
    {offen > 0.3 && <><path d={`M ${P(i)} Q ${P(add(o, [0, -5]))} ${P(a)} Q ${P(add(u, [0, 3]))} ${P(i)} Z`} fill={PAP} /><circle cx={ix} cy={m[1]} r={9.6} fill={TU} /><circle cx={ix - 3} cy={m[1] - 3.6} r={2.6} fill={PAP} /></>}
    <Z d={`M ${P(i)} Q ${P(add(o, [0, -5]))} ${P(add(a, [s * 3, 2]))}`} w={6.2} a={0.4} e={0.45} m={0.62} k={k + 'li' + s} />
    <Z d={`M ${P(add(i, [s * 5, 4]))} Q ${P(add(u, [0, 3]))} ${P(add(a, [-s * 2, 2]))}`} w={2.6} a={0.2} e={0.4} k={k + 'un' + s} />
    <Z d={K([b(13 * s, -25, 91), b(33 * s, -34, 88), b(55 * s, -24, 66)])} w={4.4} a={0.7} e={0.15} k={k + 'br' + s} />
    <Z d={`${K([b(59 * s, -4, 58), b(66 * s, -9, 50)])} ${K([b(60 * s, 4, 57), b(68 * s, 5, 49)])}`} w={2.8} a={0.6} e={0.1} k={k + 'kr' + s} />
    <Z d={K([b(22 * s, 19, 82), b(33 * s, 23, 82), b(45 * s, 19, 74)])} w={2.2} a={0.3} e={0.1} k={k + 'tr' + s} />
    <Z d={K([b(24 * s, 50, 88), b(33 * s, 59, 84), b(36 * s, 72 - mund * 4, 78)])} w={2.8} a={0.3} e={0.1} k={k + 'na' + s} /></g>; };
  const e = -7 * mund;
  return <g>
    <Schaedel F={FG} w={w} jung glatt={1} k={k + 'sch'} off={10} />
    <GesichtWaesche F={FG} w={w} hohl={0.6} stirn={STIRN0} />
    {auge(-1)}{auge(1)}
    <Z d={K([b(8 * Math.sign(dreh || 1), 20, 100), b(10 * Math.sign(dreh || 1), 38, 110), b(2, 49, 110), b(-8 * Math.sign(dreh || 1), 48, 101)])} w={3.6} a={0.1} e={0.35} m={0.65} k={k + 'ns'} />
    <Z d={K([b(-25, 78 + e, 86), b(-12, 77, 95), b(0, 78.5, 98), b(12, 77, 95), b(25, 78 + e, 86)])} w={5.6} a={0.4} e={0.4} m={0.6} k={k + 'mu'} />
    <Wasch d={K([b(-15, 81, 93), b(0, 82, 98), b(15, 81, 93), b(0, 92, 96)], true)} t={0.3} />
    {haar}{dreh < 12 && <Ohr s={1} w={w} k={k + 'or'} />}
  </g>;
};
export type MutterTuerProps = LichtProps & {x?: number; y?: number; s?: number; f?: number; winkt?: number; takt?: number; gehen?: number; blick?: number; nick?: number; laecheln?: number; blink?: number; linie?: number; k?: string};
// winkt 1 Hand auf Schulterhöhe und winkt klein, 0 Hand hängt · takt Sekunden je Hin und Her · gehen 0..1 löst sich vom Rahmen und geht nach rechts hinaus · linie Strichstärke im Bild (Pixel, dickster Strich)
export const MutterTuer: React.FC<MutterTuerProps> = ({x = 0, y = 0, s = 0.3, f = 0, winkt = 1, takt = 1.1, gehen = 0, blick = 0, nick = 0, laecheln = 0.35, blink, linie = 2.4, k = 'mtu', ...licht}) => {
  const ge = smooth(gehen), los = smooth(gehen / 0.24), st = 1 - los, wi = smooth(winkt) * st, schritt = gehen * 5.2 * Math.PI, hub = Math.sin(schritt) * los * (1 - c01((gehen - 0.94) / 0.06)), at = atem(f + 40, 4.6), wg = Math.sin((f / 30 / takt) * 2 * Math.PI), wg2 = Math.sin((f / 30 / takt) * 2 * Math.PI - 0.7);
  const q = Math.max(0.3, linie / s / 4.6), tx = ge * 330, br = 1 - 0.16 * los;
  // Rückgrat: Mitte je Höhe und Neigung von Schulter und Becken gegeneinander. Gewicht auf dem linken Bein, Hüfte dorthin geschoben, Schulter rechts am Rahmen
  const HOEHE = [-900, -800, -640, -480, -300, 0], MITTE = [190, 191, 163, 138, 146, 150], KIPP = [-0.02, -0.13, -0.03, 0.13, 0.07, 0];
  const zw = (l: number[], b: number) => { let i = 0; while (i < 4 && HOEHE[i + 1] < b) i++; return mix(l[i], l[i + 1], smooth((b - HOEHE[i]) / (HOEHE[i + 1] - HOEHE[i]))); };
  const p = (a: number, b: number): Pt => [mix(165, zw(MITTE, b), st) + a * br + los * 10 * c01(-b / 900), b + a * zw(KIPP, b) * st - at * 1.8 * c01((-b - 600) / 200)];
  // Bein mit Knie, Wade und Fessel
  const bein = (H: Pt, N: Pt, F: Pt, fuss: Pt, kk: string) => { const u1 = nrm(sub(N, H)), u2 = nrm(sub(F, N)), n1a = perp(u1), n2 = perp(u2), a = (c: Pt, n: Pt, d: number) => add(c, mul(n, d)), L = [a(H, n1a, 37), a(N, n1a, 27), a(mixP(N, F, 0.3), n2, 29), a(mixP(N, F, 0.62), n2, 19), a(F, n2, 13)], R2 = [a(H, n1a, -37), a(N, n1a, -26), a(mixP(N, F, 0.26), n2, -31), a(mixP(N, F, 0.6), n2, -20), a(F, n2, -13)];
    const v = nrm(fuss), l = len(fuss), so = (x1: number, y1: number): Pt => add(F, [v[0] * x1 - v[1] * y1, v[1] * x1 + v[0] * y1]);
    return <g key={kk}><Teil d={`${K(L)} L ${K([...R2].reverse()).slice(2)} Z`} c={hexMix(STRICK, PAP, 0.4)} lw={3.4} off={9} /><Teil d={K([so(-14, -5), so(-19, 13), so(-14, 25), so(l * 0.45, 27), so(l * 0.95, 27), so(l + 6, 20), so(l * 0.86, 11), so(l * 0.5, 4), so(14, -5)], true)} c={hexMix(GR, TU, 0.45)} lw={3.4} off={4} /></g>; };
  const hL = p(-44, -400), hR = p(46, -400), gL: Pt = [mix(128, 152 + hub * -46, los), -38 - Math.max(0, -hub) * 16], gR: Pt = [mix(206, 170 + hub * 46, los), -40 - Math.max(0, hub) * 16];
  const knL = mixP([112, -222], [160 + hub * -14, -224], los), knR = mixP([172, -226], [182 + hub * 30, -226], los);
  const schw = hub * 9;
  const kleid = `${K([p(-88, -540), p(-104, -470), p(-112, -390), p(-112 - schw, -262)])} Q ${P(p(-40, -248))} ${P(p(6, -254))} Q ${P(p(60, -246))} ${P(p(112 - schw, -260))} L ${K([p(112 - schw, -260), p(112, -390), p(104, -470), p(88, -540)]).slice(2)} Z`;
  const schurz = `${K([p(-62, -560), p(-84, -470), p(-90, -390), p(-88 - schw, -306)])} Q ${P(p(4, -290))} ${P(p(92 - schw, -304))} L ${K([p(92 - schw, -304), p(94, -390), p(86, -470), p(62, -560)]).slice(2)} Z`;
  const jacke = `${K([p(-26, -846), p(-46, -836), p(-78, -820), p(-100, -794), p(-101, -740), p(-88, -676), p(-84, -626), p(-96, -560), p(-104, -500)])} Q ${P(p(-66, -488))} ${P(p(-38, -494))} L ${P(p(-30, -520))} L ${P(p(32, -520))} L ${P(p(44, -494))} Q ${P(p(76, -486))} ${P(p(106, -498))} L ${K([p(106, -498), p(98, -560), p(86, -626), p(90, -676), p(103, -742), p(103, -796), p(80, -822), p(48, -838), p(26, -848)]).slice(2)} Z`;
  const faust = p(4, -704);
  const arm = (S: Pt, e: Pt, h: Pt, sd: 1 | -1, ha: {v: V; n: V; pose: HandPose}, kk: string) => { const u1 = nrm(sub(e, S)), u2 = nrm(sub(h, e)), q1 = perp(u1), q2 = perp(u2), hE = add(h, mul(u2, -4)), a = (c: Pt, qq: Pt, b: number) => add(c, mul(qq, b));
    const d1 = `${K([a(add(S, mul(u1, -18)), q1, 14), a(S, q1, 27), a(mixP(S, e, 0.55), q1, 25), a(e, q1, 23)])} L ${K([a(e, q1, -23), a(mixP(S, e, 0.55), q1, -25), a(S, q1, -27), a(add(S, mul(u1, -18)), q1, -14)]).slice(2)} Z`, d2 = `${K([a(e, q2, 23), a(mixP(e, hE, 0.4), q2, 23), a(hE, q2, 16)])} L ${K([a(hE, q2, -16), a(mixP(e, hE, 0.4), q2, -22), a(e, q2, -23)]).slice(2)} Z`, d3 = K(Array.from({length: 10}, (_, i): Pt => add(e, [Math.cos((i / 10) * 2 * Math.PI) * 23.3, Math.sin((i / 10) * 2 * Math.PI) * 23.3])), true);
    return <g key={kk}><g transform={`translate(${P(h)}) scale(0.49)`}><Feder.Provider value={q * 1.25}><Hand3 pose={ha.pose} v={ha.v} n={ha.n} links={sd > 0} arm={[-u2[0], -u2[1], 0]} armLang={26} k={k + kk + 'h'} ebene="alles" /></Feder.Provider></g><Teil d={[d1, d2, d3]} c={STRICK} lw={3.8} off={9} /><Fl d={K([add(S, [-sd * 40, -22]), add(S, [-sd * 6, -31]), add(S, [sd * 10, -26]), add(S, add(mul(u1, 14), [-sd * 3, 0])), add(S, add(mul(u1, 36), [-sd * 8, 0])), add(S, [-sd * 34, 40]), add(S, [-sd * 46, 12])], true)} c={STRICK} /><Z d={`${K([add(S, [-sd * 22, 8]), add(S, [-sd * 25, 32]), add(S, [-sd * 20, 58])])} ${K([a(hE, q2, 15), a(add(hE, mul(u2, -14)), q2, 16), a(add(hE, mul(u2, -14)), q2, -16)])} ${falteK(a(e, nrm(sub(u1, u2)), 4), a(e, nrm(sub(u2, u1)), 19))} ${falteK(add(e, add(mul(u2, 22), mul(q2, sd * 16))), add(e, add(mul(u2, 34), mul(q2, sd * -4))))}`} w={2.1} a={0.5} e={0.2} k={k + kk + 'f'} /></g>; };
  // Winkarm: Oberarm liegt am Körper, nur Unterarm und Hand bewegen sich. Beim Sinken streckt sich der Ellbogen, die Hand läuft außen herum
  const sL = p(-78, -778), sR = p(80, -778), wU = mix(94, 243, wi) + (wg * 5 + at) * wi, eL = add(sL, mixP([-10 - hub * -16, 138], [-28, 132], wi)), rL = wU * RAD, vz = Math.sin(Math.PI * wi) ** 1.4, kurz = 1 - 0.5 * vz, hWx = add(eL, [Math.cos(rL) * mix(122, 112, wi) * kurz + hub * 34 + vz * 26, Math.sin(rL) * mix(122, 112, wi) * kurz]), hd = (mix(92, 258, wi) + (wg * 5 + wg2 * 11) * wi) * RAD;
  const winkArm = arm(sL, eL, hWx, -1, {pose: mischPose(HP.haengt, mischPose(HP.offen, HP.locker, 0.18), wi), v: [Math.cos(hd), Math.sin(hd), 0.12 + 0.9 * vz], n: lin3([-0.6, 0, 0.8], [0.12, 0, -1], wi)}, 'w');
  const eR = add(sR, [4, 134]), hH = add(faust, [34, 9 + at]);
  const hals = p(0, -846), kopfN = add(p(0, -932), [mix(-4, 14, los), 0]), drehK = mix(-9 + blick * 22, 44, los), kopfT = `translate(${P(kopfN)}) rotate(${n1(st * (9 + 0.8 * noise2D('mt', f / 90, 5)) + los * 2)} 0 60) scale(0.565)`, bl = blink ?? blinzeln(f + 22, 30), hv = at * 0.2 + wg2 * 0.12 * wi;
  const kopf = (ebene: 'hinten' | 'vorn') => <g transform={kopfT}><Feder.Provider value={q * 1.05}><TuerKopf dreh={drehK} nick={nick * 8 + 3 + at * 0.3} blick={mix(blick, 0.6, los)} blink={bl} mund={laecheln} schwung={hv} ebene={ebene} k={k + 'k'} /></Feder.Provider></g>;
  const saum = (d: string, w = 7) => <Z d={d} w={w} a={0.25} e={0.15} m={0.5} c={PAP} k={k + 'li' + d.length} />;
  return <Licht.Provider value={lichtWert({schatten: 0, lichtRichtung: [-0.6, -0.8], ...licht})}><g transform={`translate(${n1(x + tx * s)} ${n1(y - Math.abs(hub) * 5 * s)}) scale(${s})`}><Feder.Provider value={q}>
    {bein(hR, knR, gR, mixP([34, 6], [44, 0], los), 'br')}{bein(hL, knL, gL, mixP([-34, 5], [44, 0], los), 'bl')}
    {kopf('hinten')}
    {los > 0.5 && winkArm}
    <Teil d={`M ${P(add(hals, [-20, -34]))} L ${P(add(hals, [-19, -2]))} L ${P(p(-32, -836))} L ${P(p(0, -770))} L ${P(p(32, -838))} L ${P(add(hals, [19, -4]))} L ${P(add(hals, [21, -34]))} Z`} lw={3} off={5} /><Wasch d={K([add(hals, [-22, -32]), add(hals, [0, -8]), add(hals, [24, -32]), add(hals, [22, 0]), add(hals, [0, 14]), add(hals, [-14, 0])], true)} t={0.32} />
    <Teil d={kleid} c={hexMix(STRICK, PAP, 0.15)} lw={3.8} off={14} /><Teil d={schurz} c={SCHUERZE} lw={3.6} off={13} />
    <Z d={[[-40, -500, -58, -340], [-6, -500, -12, -420], [34, -500, 48, -330], [60, -480, 72, -400], [-98, -420, -102, -290]].map(([a, b, c, e]) => falteK(p(a, b), p(c, e))).join(' ')} w={2.3} a={0.8} e={0.05} m={0.3} k={k + 'fs'} />
    <Teil d={jacke} c={STRICK} lw={3.8} off={13} />
    {/* Jacke steht unter der Faust offen, darunter die Schürze mit Bund */}
    <Teil d={`M ${P(p(4, -664))} Q ${P(p(-8, -590))} ${P(p(-36, -497))} L ${P(p(42, -497))} Q ${P(p(26, -590))} ${P(p(8, -664))} Z`} c={SCHUERZE} lw={3} off={9} /><Z d={`${K([p(-14, -574), p(4, -570), p(22, -575)])} ${K([p(-19, -556), p(4, -552), p(27, -557)])}`} w={2.2} a={0.7} e={0.7} k={k + 'gu'} />
    {/* Bluse im kleinen Ausschnitt, Leisten laufen zur Faust */}
    <Teil d={`M ${P(p(-28, -842))} Q ${P(p(-20, -780))} ${P(p(4, -726))} Q ${P(p(22, -780))} ${P(p(28, -844))} Q ${P(p(0, -838))} ${P(p(-28, -842))} Z`} lw={2.8} off={4} />
    <Fl d={`M ${P(add(hals, [-17, -6]))} L ${P(add(hals, [17, -8]))} L ${P(p(27, -840))} L ${P(p(0, -806))} L ${P(p(-27, -838))} Z`} />
    <Wasch d={K([p(-17, -846), p(17, -848), p(12, -822), p(3, -806), p(-8, -822)], true)} t={0.24} />
    <Teil d={[`M ${P(p(-29, -846))} L ${P(p(1, -802))} L ${P(p(-19, -786))} L ${P(p(-34, -822))} Z`, `M ${P(p(29, -848))} L ${P(p(1, -802))} L ${P(p(21, -786))} L ${P(p(35, -823))} Z`]} lw={2.6} off={3} />
    <Z d={`${K([p(-41, -838), p(-33, -782), p(-6, -716)])} ${K([p(42, -840), p(35, -782), p(12, -716)])}`} w={2.2} a={0.5} e={0.2} k={k + 'ls'} />
    {/* Zugfalten von der Faust in den Stoff */}
    <Z d={[[-14, -712, -66, -742], [-16, -700, -72, -700], [-12, -688, -60, -652], [-4, -676, -30, -620], [16, -680, 40, -624]].map(([a, b, c, e]) => falteK(p(a, b), p(c, e))).join(' ')} w={2.5} a={0.9} e={0.05} m={0.25} k={k + 'zf'} />
    {/* Vorderseite im Halbschatten, nur ein Saum links bleibt im Licht */}
    <Wasch d={K([p(-70, -800), p(-86, -760), p(-76, -676), p(-72, -626), p(-82, -560), p(-88, -500), p(-44, -500), p(-20, -580), p(-8, -690), p(-34, -770), p(-48, -820)], true)} t={0.12} />
    <Wasch d={K([p(46, -826), p(34, -740), p(40, -640), p(56, -560), p(60, -498), p(104, -500), p(88, -626), p(98, -740), p(98, -806)], true)} t={0.17} /><Wasch d={K([p(52, -494), p(62, -400), p(58, -300), p(108, -264), p(110, -390), p(102, -480)], true)} t={0.15} />
    {arm(sR, eR, hH, 1, {pose: {...HP.faust, daumen: HP.haelt.daumen}, v: [-0.93, -0.22, 0.3], n: [0.1, -0.42, 0.9]}, 'r')}
    {kopf('vorn')}
    {los <= 0.5 && winkArm}
    {/* Gegenlicht aus dem Haus: heller Saum innen an Haar und Schulter */}
    {saum(`${K([p(-54, -826), p(-78, -812), p(-94, -788)])}`)}{saum(K([p(-92, -556), p(-99, -510)]), 6)}{saum(K([p(-103, -480), p(-105, -390), p(-105, -290)]), 6)}
    <g transform={kopfT}>{saum(`${K([[-88, -86], [-66, -118], [-30, -133], [8, -136], [40, -138]])}`, 11)}</g>
  </Feder.Provider></g></Licht.Provider>;
};

// ---------- Mutter am Tisch als reine Linie, für die Spiegelung auf der Scheibe ----------
// Ursprung = Tischkante. Ohne Fläche, eine Farbe. zeichnen 0..1 lässt die Linien wachsen
export const MutterLinie: React.FC<{x?: number; y?: number; s?: number; f?: number; farbe?: string; w?: number; zeichnen?: number}> = ({x = 0, y = 0, s = 1, f = 0, farbe = PAP, w = 4, zeichnen = 1}) => {
  const at = atem(f + 40, 4.6) * 1.6, z: Pt[][] = [
    [[8, -486], [-36, -480], [-66, -446], [-74, -396], [-73, -352], [-62, -326], [-46, -326], [-49, -368], [-46, -404], [-26, -434], [6, -450]],
    [[8, -486], [46, -478], [70, -444], [76, -396], [74, -350], [62, -324], [46, -325], [50, -366], [46, -404], [30, -430], [6, -450]],
    [[-49, -360], [-40, -330], [-18, -308], [-2, -304], [16, -309], [38, -332], [49, -362]],
    [[-30, -385], [-22, -389], [-13, -385]], [[13, -385], [22, -389], [30, -385]], [[-1, -380], [3, -356], [-4, -353]], [[-15, -334], [0, -331], [15, -335]],
    [[-22, -312], [-24, -290], [-66, -272], [-118, -250], [-138, -200], [-150, -120], [-154, -40], [-110, -14], [-20, -10], [30, -14]],
    [[22, -314], [24, -291], [66, -274], [118, -252], [138, -200], [150, -120], [152, -36], [96, -26], [20, -30], [-34, -18]],
    [[-44, -204], [-40, -120], [-56, -50]], [[44, -204], [40, -120], [54, -52]], [[-44, -204], [0, -198], [44, -204]], [[-44, -204], [-32, -284]], [[44, -204], [32, -286]], [[-86, -190], [-98, -110], [-92, -44]], [[88, -190], [100, -112], [94, -50]]];
  return <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`} fill="none" stroke={farbe} strokeWidth={w / s} strokeLinecap="round" strokeLinejoin="round">{z.map((p, i) => <path key={i} d={K(p.map((q): Pt => [q[0], q[1] - at * c01((-q[1] - 60) / 200)]))} pathLength={1} strokeDasharray={zeichnen < 1 ? '1 1' : undefined} strokeDashoffset={zeichnen < 1 ? r3(1 - c01(zeichnen * 1.6 - (i / z.length) * 0.6)) : undefined} />)}</g>;
};

// ---------- Zwölfjähriger von hinten, kniet auf der Rückbank ----------
// Ursprung = Kopfmitte (Höhe der Ohren). winkt 0..1 hebt die rechte Hand und winkt
export type JungeHintenProps = LichtProps & {x?: number; y?: number; s?: number; f?: number; winkt?: number; takt?: number; dreh?: number; k?: string};
export const JungeHinten: React.FC<JungeHintenProps> = ({x = 0, y = 0, s = 1, f = 0, winkt = 0, takt = 1.1, dreh = 0.12, k = 'jh', ...licht}) => {
  const w = smooth(winkt), wg = Math.sin((f / 30 / takt) * 2 * Math.PI), wg2 = Math.sin((f / 30 / takt) * 2 * Math.PI - 0.6), g = (-84 + wg * 12 * w) * RAD, e: Pt = mixP([262, 556], [292, 470], w), oben: Pt = add(e, [Math.cos(g) * 232, Math.sin(g) * 232]), h = mixP([290, 424], oben, w), a = (-88 + wg * 15 * w + wg2 * 8 * w) * RAD;
  return <Licht.Provider value={lichtWert(licht)}><g transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1(-1.4 + wg2 * 0.5 * w)} 0 ${n1(400 * s)})`}>
    <RueckenReal s={s} y={24 * s} f={f} kopf={0.85} dreh={dreh + 0.03 * noise2D('jh', f / 80, 1)} haar="mittel" haarFarbe={GR} farbe={ROT} beine={false} zaus={1} schulter={0.18 + 0.25 * w} koerper={[0.72, 0.8]} k={k}
      arme={[{e: [-268, 556], h: [-292, 424], pose: HP.locker, v: [0.25, -0.42, -0.87], n: [-0.1, -0.87, 0.48], hinten: true}, {e, h, pose: mischPose(HP.locker, HP.offen, w), v: lin3([-0.25, -0.42, -0.87], [Math.cos(a), Math.sin(a), 0], w), n: lin3([0.1, -0.87, 0.48], [0, 0, 1], w), hinten: w < 0.12}]} />
  </g></Licht.Provider>;
};

// ---------- "du" am Steuer, von vorn durch die Scheibe ----------
export const LenkradEinfach: React.FC<{dreh?: number}> = ({dreh = 0}) => { const c = hexMix(TU, GR, 0.35); return <g transform={`translate(0 -222) rotate(${dreh.toFixed(2)})`}><path d="M -210 30 C -120 -10 -80 -34 0 -34 C 80 -34 120 -10 210 30 L 196 62 C 120 44 90 60 62 110 L 26 214 L -26 214 L -62 110 C -90 60 -120 44 -196 62 Z" fill={c} stroke={TU} strokeWidth={6} strokeLinejoin="round" /><ellipse cx={0} cy={0} rx={230} ry={226} fill="none" stroke={TU} strokeWidth={42} /><ellipse cx={0} cy={0} rx={230} ry={226} fill="none" stroke={c} strokeWidth={30} /><path d={Array.from({length: 15}, (_, q) => { const a = (-150 + q * 8) * RAD; return `${q ? 'L' : 'M'} ${P([Math.cos(a) * 238, Math.sin(a) * 234])}`; }).join(' ')} fill="none" stroke={hexMix(c, PAP, 0.55)} strokeWidth={5} strokeLinecap="round" /></g>; };
export type DuSteuerProps = LichtProps & {x?: number; y?: number; s?: number; f?: number; ausdruck?: AusdruckReal; nach?: AusdruckReal; uebergang?: number; blick?: Pt; dreh?: number; nick?: number; blink?: number; sprich?: number; lenken?: number; lenkrad?: React.ReactNode; k?: string};
// Ursprung = Augenmitte. blick knapp unter die Kamera, auf die Straße. lenken in Grad
export const DuSteuer: React.FC<DuSteuerProps> = ({x = 0, y = 0, s = 1, f = 0, ausdruck = 'ruhig', nach = 'weich', uebergang = 0, blick = [0.05, 0.62], dreh = -13, nick = 2, blink, sprich = 0, lenken = 0, lenkrad, k = 'ds', ...licht}) =>
  <DuTisch x={x} y={y + 760 * s} s={s} f={f} tisch={760} ausdruck={ausdruck} nach={nach} uebergang={uebergang} haltung="steuer" blick={blick} dreh={dreh + 1.2 * noise2D('st', f / 90, 1)} nick={nick} blink={blink} sprich={sprich} neigung={-0.8 + lenken * 0.05} zwischen={lenkrad ?? <LenkradEinfach dreh={lenken + 1.6 * noise2D('lr', f / 60, 1)} />} k={k} nacht={0.6} kante={0.8} schatten={0.9} lichtRichtung={[-0.5, -0.87]} {...licht} />;

// ---------- Augen im Rückspiegel, eigene Großaufnahme ----------
// Ursprung = Mitte zwischen den Augen, je Auge 200 breit (Mitten -178 und 178). blick [0, 0] trifft die Kamera, [-1, 0] ganz nach links. weich 0..1: es arbeitet in ihm
const AugeNah: React.FC<{sei: 1 | -1; blick: Pt; blink: number; weich: number; haut: string; k: string}> = ({sei, blick, blink, weich, haut, k}) => {
  const id = 'an' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), auf = 0.93 - weich * 0.1 - Math.max(0, blick[1]) * 0.35 + Math.max(0, -blick[1]) * 0.1;
  const U: Pt[] = [[-92, 14], [-70, -16], [-28, -40], [20, -43], [64, -28], [100, -2]], L: Pt[] = ([[-92, 14], [-62, 27], [-16, 35], [30, 32], [70, 18], [100, -2]] as Pt[]).map((p, i) => add(p, [0, -weich * 5 * Math.sin((Math.PI * i) / 5)]));
  const lid = L.map((q, i) => mixP([q[0], q[1] - 1], [U[i][0], q[1] + (U[i][1] - q[1]) * auf], 1 - blink)), falte = lid.map((q, i) => [q[0] + (i === 0 ? 10 : 0), Math.min(q[1], U[i][1] * 0.6) - (i === 0 ? 14 : i === 5 ? 13 : 17) * (1 - 0.35 * blink)] as Pt);
  const auge = `${K(lid)} L ${K([...L].reverse()).slice(2)} Z`, ix = 4 + sei * blick[0] * 38, iy = -5 + blick[1] * 20;
  const strahlen = Array.from({length: 28}, (_, i) => { const a = (i / 28) * Math.PI * 2, r0 = 19 + (i % 3) * 1.5, r1 = 31 - (i % 2) * 4; return `M ${P([ix + Math.cos(a) * r0, iy + Math.sin(a) * r0])} L ${P([ix + Math.cos(a) * r1, iy + Math.sin(a) * r1])}`; }).join(' ');
  // Braue: innen hebt sie sich, wenn es ihn trifft
  const bo = (u: number) => -66 - Math.sin(u * 2.5) * 34 + u * 24 - weich * 15 * (1 - u) ** 1.6 + blink * 4, bx = (u: number) => mix(-90, 116, u), dick = (u: number) => 21 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.17)) * smooth((u + 0.1) / 0.16);
  const braue = `${K([0, 0.15, 0.35, 0.55, 0.75, 1].map((u): Pt => [bx(u), bo(u) - dick(u) * 0.55]))} L ${K([1, 0.75, 0.55, 0.35, 0.15, 0].map((u): Pt => [bx(u), bo(u) + dick(u) * 0.6])).slice(2)} Z`;
  const haare = Array.from({length: 34}, (_, i) => { const u = i / 33, h = dick(u) * 1.25 * (0.85 + 0.3 * noise2D('bn', i, sei)); return `M ${n1(bx(u) - 2)} ${n1(bo(u) + h * 0.62)} L ${n1(bx(u) + 7 + u * 15)} ${n1(bo(u) - h * (0.95 - u * 0.75))}`; }).join(' ');
  const schatten = sei > 0 ? 1.25 : 0.85;
  return <g transform={`translate(${sei * 178} 14) scale(${sei} 1)`}>
    {/* Augenhöhle: zwei Tonstufen, innen am tiefsten */}
    <Wasch d={K([[-128, -40], [-104, -66], [-40, -88], [40, -88], [112, -56], [140, -14], [108, -18], [62, -44], [18, -58], [-30, -55], [-74, -30], [-98, 2], [-116, 10]], true)} t={0.2 * schatten} />
    <Wasch d={K([[-132, -30], [-112, -56], [-80, -66], [-62, -48], [-84, -24], [-100, 4], [-114, 20], [-128, 8]], true)} t={0.13 * schatten} />
    <Wasch d={K([[-86, 34], [-40, 46], [20, 46], [72, 30], [54, 56], [6, 72], [-50, 64]], true)} t={0.12 * schatten} />
    <clipPath id={id}><path d={auge} /></clipPath>
    <path d={auge} fill={hexMix(haut, PAP, 0.72)} />
    {blink < 0.93 && <g clipPath={`url(#${id})`}>
      <path d="M -92 14 C -84 6 -74 10 -70 22 L -92 24 Z" fill={hexMix(haut, TU, 0.12)} />
      <circle cx={ix} cy={iy} r={37} fill={TU} /><circle cx={ix} cy={iy} r={31.5} fill={hexMix(GR, TU, 0.1)} /><path d={`M ${ix - 29} ${iy + 8} A 31 31 0 0 0 ${ix + 29} ${iy + 8} A 34 26 0 0 1 ${ix - 29} ${iy + 8} Z`} fill={PAP} fillOpacity={0.28} />
      <Z d={strahlen} w={2.4} a={0.9} e={0.3} k={k + 'ir'} /><circle cx={ix} cy={iy} r={17 + weich * 1.5} fill={TU} />
      {/* Lidschatten als Wäsche auf dem Augapfel */}
      <path d={`${K(lid.map((q) => add(q, [0, -8])))} L ${K([...lid].reverse().map((q) => add(q, [0, 15]))).slice(2)} Z`} fill={TU} fillOpacity={0.36} />
      <circle cx={ix - sei * 11} cy={iy - 13} r={7.8} fill={PAP} /><circle cx={ix + sei * 12} cy={iy + 13} r={3.2} fill={PAP} />
      {/* feuchter Lidrand, keine Träne */}
      <Z d={K(L.slice(1, 5).map((q) => add(q, [0, -4.5])))} w={3 + weich * 2} a={0.1} e={0.1} c={PAP} k={k + 'fe'} />
    </g>}
    <Z d={K(L.slice(1))} w={4.4} a={0.2} e={0.6} m={0.7} k={k + 'ul'} /><Z d={K(lid)} w={12.5} a={0.35} e={0.5} m={0.62} k={k + 'ol'} />
    <Z d={[[2, 0.2], [3, 0], [3, 0.5], [4, 0], [4, 0.45], [5, -0.1]].map(([i, q0], j) => { const q = q0 < 0 ? lid[i] : mixP(lid[i], lid[Math.min(5, i + 1)], q0), l = 8 + j * 1.8; return `M ${P(q)} Q ${P(add(q, [l * 0.6, -l * 0.35 + blink * l * 0.6]))} ${P(add(q, [l * 0.95, -l * 0.95 + blink * l * 1.7]))}`; }).join(' ')} w={4} a={0.9} e={0.1} m={0.15} k={k + 'wi'} />
    <Z d={K(falte)} w={4.2} a={0.15} e={0.25} k={k + 'lf'} /><Z d="M -78 44 C -44 60 0 64 40 53" w={2.8} a={0.15} e={0.1} k={k + 'ts'} />
    <path d={braue} fill={TU} fillOpacity={0.82} /><Z d={haare} w={5.4} a={0.5} e={0.12} m={0.35} k={k + 'bh'} />
  </g>;
};
export type SpiegelAugenProps = LichtProps & {x?: number; y?: number; s?: number; f?: number; b?: number; h?: number; rund?: number; blick?: Pt; weich?: number; blink?: number; k?: string};
export const SpiegelAugen: React.FC<SpiegelAugenProps> = ({x = 0, y = 0, s = 1, f = 0, b = 800, h = 300, rund: rx = 60, blick = [0, 0], weich = 0, blink, k = 'sa', nacht = 0.5, ...licht}) => {
  const id = 'sa' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), at = atem(f, 4.1), haut = hexMix(PAP, TU, nacht * 0.56), haar = hexMix(GR, TU, nacht * 0.66), w = smooth(weich), bl = blink ?? blinzeln(f, 30);
  const stirn = (o: number, l: number, kk: string) => <Z d={`M ${-l} ${n1(o + 6)} C ${n1(-l * 0.5)} ${n1(o - 8)} ${n1(l * 0.4)} ${n1(o - 9)} ${l} ${n1(o + 3)}`} w={3.4 * w} a={0.1} e={0.1} k={k + kk} />;
  return <Licht.Provider value={lichtWert({schatten: 0, ...licht})}><g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}><clipPath id={id}><rect x={-b / 2} y={-h / 2} width={b} height={h} rx={rx} /></clipPath><g clipPath={`url(#${id})`}><Feder.Provider value={1 / Math.max(0.6, s)}>
    <rect x={-b / 2} y={-h / 2} width={b} height={h} fill={haut} />
    {/* Der Kopf dreht sich beim Wegsehen leicht mit */}
    <g transform={`translate(${n1(blick[0] * 16)} ${n1(at * 1.2)})`}>
      <Wasch d="M 250 -260 C 300 -170 338 -110 342 -40 C 346 30 330 90 300 200 L 520 200 L 520 -260 Z" t={0.2} /><Wasch d="M -330 -200 C -316 -80 -330 40 -340 200 L -520 200 L -520 -200 Z" t={0.12} />
      <Wasch d="M 26 -170 C 62 -110 46 -30 38 8 C 38 50 48 90 70 170 L 6 170 C 14 90 10 20 8 -40 C 6 -90 8 -130 26 -170 Z" t={0.24} />
      <Wasch d="M -60 -150 C -30 -128 40 -128 80 -150 L 80 -260 L -60 -260 Z" t={0.1} />
      {[-1, 1].map((q) => <g key={q} transform={`scale(${q} 1)`}><path d="M 440 -190 L 326 -190 C 340 -130 350 -84 352 -48 C 354 -8 356 40 366 92 C 380 82 398 66 440 60 Z" fill={hexMix(haar, TU, q > 0 ? 0.2 : 0)} /><Z d="M 326 -190 C 340 -130 350 -84 352 -48 C 354 -8 356 40 366 92" w={4} a={0.7} e={0.5} k={k + 'sh' + q} /><Z d={Array.from({length: 26}, (_, i) => { const yy = -170 + i * 10, xx = mix(332, 356, c01((yy + 170) / 190)) + (i % 3) * 14; return `M ${xx - 8} ${yy} L ${xx + 6 + (i % 2) * 5} ${yy + 22}`; }).join(' ')} w={4} a={0.8} e={0.1} m={0.3} k={k + 'ss' + q} /></g>)}
      <AugeNah sei={-1} blick={blick} blink={bl} weich={w} haut={haut} k={k + 'l'} /><AugeNah sei={1} blick={blick} blink={bl} weich={w} haut={haut} k={k + 'r'} />
      <Z d="M 44 -58 C 34 -34 32 -6 36 26 C 38 60 44 96 54 160" w={5} a={0.1} e={0.5} m={0.6} k={k + 'n1'} /><Z d="M -44 -44 C -36 -26 -34 -4 -36 18" w={3} a={0.1} e={0.1} k={k + 'n2'} />
      <Z d={schraff([[42, -40], [36, -8], [38, 30], [48, 110]], [[58, -30], [52, 0], [56, 44], [72, 116]], 13, k + 'na')} w={2.3} a={0.8} e={0.1} k={k + 'n4'} />
      {w > 0.02 && <><Z d="M -11 -92 C -17 -74 -15 -58 -8 -46" w={4 * w} a={0.15} e={0.15} k={k + 'z1'} />{stirn(-122, 150, 's1')}{stirn(-138, 110, 's2')}</>}
    </g></Feder.Provider></g></g></Licht.Provider>;
};

// ---------- Kellner ----------
export type KellnerProps = LichtProps & {x?: number; y?: number; s?: number; f?: number; tisch?: number; ausdruck?: AusdruckReal; nach?: AusdruckReal; uebergang?: number; teller?: number; tellerBild?: React.ReactNode; tablett?: boolean; nicken?: number; blick?: Pt; dreh?: number; blink?: number; k?: string};
export const Kellner: React.FC<KellnerProps> = ({x = 0, y = 0, s = 1, f = 0, tisch = 690, ausdruck = 'laechelt', nach, uebergang = 0, teller = 0, tellerBild, tablett = true, nicken = 0, blick = [0.75, 0.1], dreh = 24, blink, k = 'ke', ...licht}) => {
  const g = nach ? mischM(MIENE[ausdruck], MIENE[nach], smooth(uebergang)) : MIENE[ausdruck], gk = {...g, auf: g.auf * 0.2}, at = atem(f + 15, 4), spaet = atem(f + 7, 4), t = smooth(teller), ni = Math.sin(Math.PI * c01(nicken)) * 13;
  const yT = tisch + 40, tief = yT + 40, lehn = 3 + t * 6, a0 = lehn * RAD, wB: Blickwinkel = {dreh: dreh * 0.5, nick: 0}, dr = (p: Pt): Pt => { const d = sub(p, [0, yT]); return [d[0] * Math.cos(a0) - d[1] * Math.sin(a0), yT + d[0] * Math.sin(a0) + d[1] * Math.cos(a0)]; };
  const sL = at * 1.2 + 6, sR = at * 1.2 - 5, L0 = schulterPunkte(wB, -1, sL), R0 = schulterPunkte(wB, 1, sR), dreher = (S: typeof L0) => Object.fromEntries(Object.entries(S).map(([n, p]) => [n, dr(p as Pt)])) as typeof L0, L = dreher(L0), R = dreher(R0);
  const qR: ArmZiel = {e: mixP([222, yT - 112], [240, yT - 108], t), h: add(mixP([166, yT - 160], [190, yT + 34], t), [0, at * 1.5]), pose: {...HP.haelt, daumen: [[42, 54, -26], [50, 82, -34], [44, 108, -40]]}, v: [0.94, 0.1 + t * 0.08, 0.3], n: [-0.02, 0.62, -0.78]};
  const hT: Pt = [-276, yT - 372 + spaet * 2], qL: ArmZiel = tablett ? {e: [-262, yT - 150], h: hT, pose: {...HP.offen, spreiz: [16, 5, -8, -22]}, v: [-0.1, -0.62, 0.78], n: [0, 0.78, 0.62]} : {e: [-242, yT - 60], h: [-96, yT + 6], pose: HP.locker, v: [0.85, 0.4, 0.34], n: [-0.1, -0.7, 0.7]};
  const arm = (q: ArmZiel, S: typeof L, links: boolean, kk: string, mitte?: React.ReactNode) => { const a = nrm(sub(q.h, q.e)), hp = add(q.h, mul(a, 16)), H = (ebene: 'finger' | 'vorn' | 'alles') => <g transform={`translate(${P(hp)}) scale(1.087)`}><Hand3 pose={q.pose} v={q.v} n={q.n} links={links} arm={[-a[0], -a[1], 0]} armLang={40} k={k + kk + ebene} ebene={ebene} /></g>;
    return <g><ArmReal s={S.gelenk} e={q.e} h={q.h} w={[ARM_W[0], 96, 70]} fill={PAP} brust={S.brustP} achsel={S.achsel} linie={[S.trapez, S.acro]} bund="hemd" k={k + kk} />{H(mitte ? 'finger' : 'alles')}<BundReal e={q.e} h={q.h} b={72} fill={PAP} bund="hemd" k={k + kk + 'b'} />{mitte}{mitte && H('vorn')}</g>; };
  const b = (X: number, Y: number, Z0 = 80) => bild([X, Y, Z0], wB), W = '#3B352E', vorn = (sd: 1 | -1) => `${K([b(66 * sd, 214, 40), b(48 * sd, 330, 76), b(2, 452, 86)])} L ${P(b(2, tief + 20, 86))} L ${P(b(230 * sd, tief + 20, 20))} L ${K([b(190 * sd, 560, 20), b(176 * sd, 440, 30), b(134 * sd, 376, 44), b(116 * sd, 300, 40), b(118 * sd, 222, 0)]).slice(2)} Z`;
  const kd = dreh + g.dreh, kn = 4 + ni + g.nick, kinn = add(bild(FG(126, 0), {dreh: kd, nick: kn, ver: KELLNERFORM}), [0, 32]) as Pt, id = 'ke' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), rot = `rotate(${lehn.toFixed(2)} 0 ${n1(yT)})`, fl = b(0, 240, 62);
  return <Licht.Provider value={lichtWert(licht)}><g transform={`translate(${n1(x)} ${n1(y)}) scale(${s}) translate(0 ${n1(-yT)})`}><Feder.Provider value={feder(s)}>
    <clipPath id={id + 't'}><path d={`M -900 -400 H 900 V ${n1(yT + 3)} H -900 Z`} /></clipPath>
    <g clipPath={`url(#${id}t)`}><g transform={rot}>
      <Rumpf w={wB} hoch={0} schulter={[sL, sR]} fill={PAP} art="hemd" tief={tief} k={k + 'r'}><Teil d={[vorn(-1), vorn(1)]} c={W} lw={4.6} off={20} /><Z d={K([b(2, 452, 86), b(3, 560, 86), b(2, tief + 20, 86)])} w={3} a={0.7} e={0.7} c={GR} k={k + 'kn'} />{[486, 560, 634].map((Y) => { const p = b(14, Y, 86); return <circle key={Y} cx={p[0]} cy={p[1]} r={6} fill={GR} stroke={TU} strokeWidth={2} />; })}<Z d={`${K([b(66, 214, 40), b(48, 330, 76), b(2, 452, 86)])} ${K([b(-66, 214, 40), b(-48, 330, 76), b(2, 452, 86)])}`} w={2.4} a={0.4} e={0.4} c={GR} k={k + 'rv'} /></Rumpf>
      <clipPath id={id}><path d={Ausschnitt(wB, true)} /></clipPath><g clipPath={`url(#${id})`}><Hals w={{dreh: dreh * 0.8, nick: 0}} kinn={kinn} hemd k={k + 'ha'} /></g>
    </g></g>
    {arm(qL, L, false, 'l')}
    {arm(qR, R, true, 'r', <g transform={`translate(${P(add(qR.h, [180, 2 - t * 2]))})`}>{tellerBild ?? <TellerEinfach />}</g>)}
    <g transform={rot}><clipPath id={id + 'w'}><path d={`M ${P(b(-124, 150, 30))} L ${P(b(124, 150, 30))} L ${P(b(124, 330, 42))} L ${P(b(138, 396, 42))} L ${P(b(-138, 396, 42))} L ${P(b(-124, 330, 42))} Z`} /></clipPath><g clipPath={`url(#${id}w)`}><Teil d={[vorn(-1), vorn(1)]} c={W} lw={4.6} off={20} /></g><path d={[-1, 1].map((q) => `M ${P(b(q * 44, 396))} L ${P(b(q * 112, 396, 60))}`).join(' ')} stroke={W} strokeWidth={5} />
      <HemdKragen w={wB} fill={PAP} k={k + 'hk'} />
      <Teil d={[`M ${P(add(fl, [0, 0]))} C ${P(add(fl, [-24, -22]))} ${P(add(fl, [-50, -26]))} ${P(add(fl, [-54, -18]))} L ${P(add(fl, [-52, 22]))} C ${P(add(fl, [-44, 28]))} ${P(add(fl, [-20, 18]))} ${P(fl)} Z`, `M ${P(fl)} C ${P(add(fl, [24, -22]))} ${P(add(fl, [48, -26]))} ${P(add(fl, [52, -18]))} L ${P(add(fl, [50, 22]))} C ${P(add(fl, [42, 28]))} ${P(add(fl, [20, 18]))} ${P(fl)} Z`]} c={W} lw={3.4} off={5} /><Teil d={K([add(fl, [-10, -11]), add(fl, [10, -11]), add(fl, [11, 11]), add(fl, [-10, 11])], true)} c={W} lw={3} off={3} />
    </g>
    <g transform={`${rot} translate(0 ${n1(34 - spaet * 1.2 + ni * 0.5)}) rotate(${n1(g.roll + 2 - lehn * 0.5)} 0 118)`}><FamKopfDu g={gk} dreh={dreh} nick={4 + ni} blick={blick} blink={blink ?? blinzeln(f + 11, 30)} art="kellner" schwung={spaet * 0.1} k={k + 'k'} /></g>
    {tablett && <g transform={`translate(${P(add(hT, [-14, -84]))}) rotate(-2)`}><Teil d="M -176 0 A 176 34 0 0 0 176 0 A 176 34 0 0 0 -176 0 Z" c={hexMix(GR, PAP, 0.35)} lw={5} off={8} /><ellipse cx={0} cy={-3} rx={158} ry={25} fill="none" stroke={TU} strokeWidth={2} />{[[-64, 1], [44, 0.86]].map(([X, q]) => <g key={X} transform={`translate(${X} -4) scale(${q})`}><Teil d="M -27 -112 L 27 -112 L 21 0 Q 0 7 -21 0 Z" lw={4} off={7} /><path d="M -24 -66 L 24 -66 L 21 -4 Q 0 3 -21 -4 Z" fill={TU} fillOpacity={0.24} /><ellipse cx={0} cy={-112} rx={27} ry={6} fill={PAP} stroke={TU} strokeWidth={2.4} /></g>)}</g>}
  </Feder.Provider></g></Licht.Provider>;
};
