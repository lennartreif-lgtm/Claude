// FIGUREN 2D, Stil "Klare Form" (vom Nutzer am 25.12.2026 gewählt). Baukasten: ein Gerüst, viele Personen über TYPEN.
// Form: dünner Tuschestrich, flache Farbe, runder Körper, Arme wie Schläuche, Gesicht aus wenigen Strichen. Keine Falten, keine Anatomie.
// Bewegung: eine große Geste zugleich, 0,7 bis 1,1 s je Weg, weich an und aus. Arme und Mimik über Schlüssel (Rolle), Hände in festen Posen (POSE).
import React from 'react';
type Pt = [number, number];
export const TU = '#1B1916', PA = '#F3EEE4', GR = '#8E877C', ROT = '#C8372D', HELLW = '#FFFDF7';
const L = 5.5; // Strichstärke
const n1 = (v: number) => +v.toFixed(2), c01 = (x: number) => Math.max(0, Math.min(1, x)), mix = (a: number, b: number, u: number) => a + (b - a) * u, mixP = (a: Pt, b: Pt, u: number): Pt => [mix(a[0], b[0], u), mix(a[1], b[1], u)], RAD = Math.PI / 180;
const P = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
/** weicher Weg: Geschwindigkeit und Beschleunigung sind an beiden Enden null */
export const weg = (u: number) => { const x = c01(u); return x * x * x * (x * (x * 6 - 15) + 10); };
export type Zug = [number, number, number?]; // Beginn, Zielwert, Dauer
export const zug = (ks: Zug[] | undefined, t: number, d0 = 0.9) => (ks ? ks.reduce((v, [a, z, d = d0]) => mix(v, z, weg((t - a) / d)), ks[0][1]) : 0);

// ---------- Hände ----------
export type HandArt = 'locker' | 'herz' | 'offen' | 'griff' | 'zeig';
const FINGER: Record<HandArt, {f: [number, number, number][]; d: [number, number, number]}> = { // je Finger: Ansatz quer, Winkel, Länge. Daumen ebenso
  locker: {f: [[-19, -3, 36], [-6, 0, 42], [7, 2, 40], [19, 5, 32]], d: [-20, -36, 34]},
  herz: {f: [[-20, -7, 46], [-7, -2, 54], [7, 3, 52], [20, 9, 42]], d: [-22, -56, 40]},
  offen: {f: [[-20, -22, 46], [-7, -7, 55], [7, 7, 53], [20, 22, 43]], d: [-20, -70, 42]},
  griff: {f: [[-19, 0, 12], [-6, 0, 14], [7, 0, 13], [19, 0, 10]], d: [-12, -30, 24]},
  zeig: {f: [[-17, -3, 60], [-5, 0, 14], [7, 0, 13], [18, 0, 10]], d: [-14, -34, 26]}};
export type ArmPose = {h: Pt; w: number; hand: HandArt};
// Posen für die rechte Bildseite, x zählt nach außen. Links wird gespiegelt. Ursprung: Mitte der Tischkante
export const POSE = {
  ruhe: {h: [65, 80], w: 168, hand: 'locker'}, herz: {h: [58, -118], w: 196, hand: 'herz'}, offen: {h: [214, -128], w: -38, hand: 'offen'}, abwehr: {h: [176, -196], w: -82, hand: 'offen'}, schulterz: {h: [190, -146], w: -62, hand: 'offen', e: [192, -46]},
  mund: {h: [62, -262], w: 232, hand: 'locker', e: [172, -84]}, kopf: {h: [172, -392], w: 189, hand: 'zeig'}, finger: {h: [196, -214], w: -86, hand: 'zeig'}, quer: {h: [-66, -146], w: 207, hand: 'zeig', e: [66, -22]}, winkt: {h: [196, -236], w: -84, hand: 'offen'},
  hoch: {h: [150, -506], w: -90, hand: 'offen'}, schildHoch: {h: [150, -452], w: 196, hand: 'griff', e: [212, -250]}, schild: {h: [150, -318], w: -98, hand: 'offen'}, haare: {h: [112, -452], w: 208, hand: 'locker'},
  glas: {h: [92, -46], w: 220, hand: 'griff'}, prost: {h: [160, -112], w: 242, hand: 'griff'}, gabel: {h: [96, -64], w: 205, hand: 'griff'}, isst: {h: [74, -208], w: 226, hand: 'griff', e: [182, -70]}, tisch: {h: [176, -18], w: 185, hand: 'locker'}, ausholen: {h: [190, -168], w: 215, hand: 'locker'},
  gitter: {h: [74, -196], w: 180, hand: 'griff'}, tuete: {h: [104, -92], w: 196, hand: 'griff'}, greift: {h: [-34, -150], w: 176, hand: 'locker'}, wirft: {h: [206, -262], w: -78, hand: 'offen'}, vorn: {h: [30, -84], w: 190, hand: 'locker'},
  deutet: {h: [286, -236], w: -14, hand: 'zeig'}, krug: {h: [334, -150], w: 186, hand: 'griff'}, krugHoch: {h: [322, -262], w: 190, hand: 'griff'}, krugRaus: {h: [178, -238], w: -8, hand: 'griff', e: [214, -84]}, trinkt: {h: [166, -232], w: 184, hand: 'griff', e: [262, -92]}, klebt: {h: [300, -128], w: -6, hand: 'offen'}, wasser: {h: [158, -150], w: 236, hand: 'griff'},
  schluessel: {h: [52, -206], w: 184, hand: 'griff', e: [176, -64]}, krault: {h: [240, -470], w: 16, hand: 'herz', e: [134, -462]}, hebt: {h: [122, -392], w: -84, hand: 'locker', e: [172, -196]}, haengt: {h: [134, -8], w: 172, hand: 'locker', e: [170, -96]}, seite: {h: [148, 4], w: 98, hand: 'locker', e: [178, -92]}, gehtA: {h: [150, -30], w: 150, hand: 'locker'}, gehtB: {h: [128, -42], w: 176, hand: 'locker'}} as const satisfies Record<string, {h: readonly [number, number]; w: number; hand: HandArt; e?: readonly [number, number]}>;
export type PoseName = keyof typeof POSE;
export type ArmKey = {t: number; a: PoseName; dx?: number; dy?: number; dw?: number; d?: number; bogen?: number; weg?: (u: number) => number};
export type ArmLage = ArmPose & {alt: HandArt; u: number; e?: Pt; ew?: number}; // e: Ellbogen von Hand gesetzt, ew: wie stark er gilt
export const armBei = (ks: ArmKey[], t: number, sd: 1 | -1): ArmLage => { const ziel = (k: ArmKey): ArmPose => { const p: {h: readonly [number, number]; w: number; hand: HandArt} = POSE[k.a], w = p.w + (k.dw ?? 0); return {h: [sd * (p.h[0] + (k.dx ?? 0)), p.h[1] + (k.dy ?? 0)], w: sd > 0 ? w : 180 - w, hand: p.hand}; };
  const ell = (k: ArmKey) => (POSE[k.a] as {e?: Pt}).e; let {h, w, hand} = ziel(ks[0]), alt = hand, um = 1, e = ell(ks[0]), ew = e ? 1 : 0;
  for (const k of ks.slice(1)) { if (t <= k.t) break; const z = ziel(k), d = k.d ?? 0.9, f = k.weg ?? weg, u = f(c01((t - k.t) / d)), v = f(c01((t - k.t - 0.06) / d)), dx = z.h[0] - h[0], dy = z.h[1] - h[1], l = Math.hypot(dx, dy) || 1, b = (k.bogen ?? 0.12) * Math.min(l, 420) * Math.sin(Math.PI * u), m = -dy * sd >= 0 ? 1 : -1, dw = ((((z.w - w) % 360) + 540) % 360) - 180;
    h = [mix(h[0], z.h[0], u) + (Math.abs(dy) / l) * b * sd * (dy !== 0 ? 1 : 0), mix(h[1], z.h[1], u) + 0 * m]; w = w + dw * v; alt = hand; hand = z.hand; um = u; const en = ell(k); if (en) { e = e && ew > 0.01 ? mixP(e, en, u) : en; ew = mix(ew, 1, u); } else ew = mix(ew, 0, u); }
  return {h, w, hand, alt, u: um, e: e ? [e[0] * sd, e[1]] : undefined, ew}; };

// ---------- Mimik ----------
type Mienen = {braue: number; schraeg: number; mund: number; auf: number; breit: number; lid: number; gross: number};
const M = (braue: number, schraeg: number, mund: number, auf: number, breit: number, lid = 0, gross = 1): Mienen => ({braue, schraeg, mund, auf, breit, lid, gross});
export const MIENE = {ruhig: M(0, 0, 0.35, 0, 0.8), stolz: M(0.5, -0.2, 0.9, 0, 1), froh: M(0.5, -0.3, 1, 0, 1.05), lacht: M(0.7, -0.6, 1.15, 0.75, 1.05, 0.95), grinst: M(0.4, 0.2, 1.15, 0.12, 1.1), ertappt: M(1.1, -0.9, -0.15, 0, 0.55, 0, 1.18), sorge: M(0.7, -1.1, -0.5, 0, 0.7, 0, 1.08), angst: M(1.2, -1.3, -0.7, 0.32, 0.72, 0, 1.25), genervt: M(-0.35, 0.8, -0.35, 0, 0.75, 0.25), ernst: M(-0.1, 0.35, -0.1, 0, 0.7), traurig: M(0.3, -1, -0.45, 0, 0.7, 0.2), denkt: M(0.7, -0.3, 0.05, 0, 0.55), weich: M(0.2, -0.6, 0.5, 0, 0.8), zu: M(0.2, -0.5, 0.45, 0, 0.8, 1), kuss: M(0.4, -0.4, 0.1, 0.16, 0.26, 1), heult: M(0.9, -1.5, -0.95, 0.85, 0.95, 1), empoert: M(0.3, 0.9, -0.5, 0.4, 0.8), muede: M(0.25, -0.35, 0.6, 0, 0.95, 0.5), muedefroh: M(0.4, -0.2, 1.15, 0.14, 1.12, 0.5)} as const;
export type MieneKey = [number, keyof typeof MIENE, number?];
const mieneBei = (ks: MieneKey[], t: number): Mienen => ks.slice(1).reduce((v, [a, z, d = 0.45]) => { const u = weg((t - a) / d), q = MIENE[z]; return u <= 0 ? v : (Object.fromEntries(Object.keys(v).map((k) => [k, mix(v[k as keyof Mienen], q[k as keyof Mienen], u)])) as Mienen); }, {...MIENE[ks[0][1]]} as Mienen);

// ---------- Rolle: was eine Person wann tut ----------
export type Rolle = {k?: number; l?: ArmKey[]; r?: ArmKey[]; x?: Zug[]; y?: Zug[]; roll?: Zug[]; biegen?: Zug[]; duck?: Zug[]; heb?: Zug[]; lach?: Zug[]; miene: MieneKey[]; blink?: number[]; heult?: Zug[]; ruhig?: boolean}; // ruhig: kein Dauer-Schwanken, die Pose steht (Wunsch des Nutzers, 26.12.2026)
/** Zweiter Ton auf Gesicht und Hals, ab Paket 44 */
export const Edel = React.createContext(false);
export type Haltung = {biegen: number; duck: number; heb: number; atem: number; wackel: number; x: number; y: number; roll: number; m: Mienen; l: ArmLage; r: ArmLage; heult?: [number, number]};
const RUHE: ArmKey[] = [{t: -99, a: 'ruhe'}];
/** t: Zeit der Handlung, w: durchlaufende Zeit für Atem und Blinzeln, fest 1: Kopf steht genau in der Mitte (Fahrt ins Auge) */
export const spiel = (o: Rolle, t: number, w: number, {mund = 0, fest = 0}: {mund?: number; fest?: number} = {}): Haltung => { const k = o.k ?? 0, f = 1 - fest, la = zug(o.lach, t, 0.5), m = mieneBei(o.miene, t), tk = (o.ruhig ? 3.9 : 2.7) + ((k * 37) % 13) / 10, ph = (((w + k * 1.37) % tk) + tk) % tk, zu = (a: number) => (a > 0 && a < 0.24 ? Math.sin((Math.PI * a) / 0.24) ** 0.6 : 0), bl = Math.max(zu(ph), ...(o.blink ?? []).map((a) => zu(t - a))), la2 = la * Math.sin(w * 11 + k);
  const he = o.heult ? zug(o.heult, t, 0.2) : 0;
  return {heult: he > 0.02 ? [he, w] : undefined, biegen: f * zug(o.biegen, t), duck: f * zug(o.duck, t), heb: f * zug(o.heb, t, 0.7), atem: o.ruhig ? f * 0.3 * Math.sin(w * 1.5 + k) : f * (Math.sin(w * 1.65 + k) + la2 * 0.9), wackel: o.ruhig ? 0 : 5 * Math.sin(w * 1.65 + k - 0.6), x: f * zug(o.x, t, 0.8), y: f * (zug(o.y, t, 0.8) + 0.05 * la2) + 0.1 * he * Math.sin(w * 15), roll: f * (zug(o.roll, t) + (o.ruhig ? 0 : 0.6) * Math.sin(w * 0.9 + k)),
    m: {...m, gross: mix(m.gross, 1, fest), lid: Math.max(m.lid, bl) * (fest > 0.2 ? 0 : 1), auf: Math.max(m.auf + la2 * 0.1 * (m.auf > 0.3 ? 1 : 0), mund * 0.95)}, l: armBei(o.l ?? RUHE, t, -1), r: armBei(o.r ?? RUHE, t, 1)}; };

// ---------- Personen ----------
type Typ = {sb: number; hb?: number; bb?: number; ab?: number; o?: number; u?: number; hals?: number; ky?: number; kb?: number; farbe: string; bund: string; kragen: 'kapuze' | 'rolli' | 'rund' | 'hemd'; kopf?: 'oval' | 'breit' | 'schmal'; haar?: 'seite' | 'lang' | 'bob' | 'tolle' | 'glatt' | 'locken' | 'kranz' | 'kurz'; haarC?: string; braueC?: string; braueW?: number; bart?: 'schnurr' | 'voll' | 'spitz' | 'stoppel'; bartC?: string; brille?: boolean; wimpern?: boolean; hut?: 'weihnacht' | 'koch' | 'helm' | 'beanie' | 'stroh'; rot?: boolean; knolle?: boolean; extra?: 'perlen' | 'ohrringe' | 'schal' | 'stetho' | 'rucksack' | 'weste' | 'knoepfe'};
export const TYPEN = {
  du: {sb: 118, farbe: ROT, bund: '#A92C24', kragen: 'kapuze', haar: 'seite'},
  duMalle: {sb: 118, farbe: ROT, bund: '#A92C24', kragen: 'rund', haar: 'seite', hut: 'stroh', rot: true}, putz: {sb: 108, bb: 130, ab: 76, hals: 26, farbe: '#A79F92', bund: '#8E877C', kragen: 'rund', kopf: 'schmal', haar: 'bob', haarC: '#4A433A', wimpern: true},
  duHell: {sb: 118, farbe: PA, bund: HELLW, kragen: 'kapuze', haar: 'seite'},
  duGrau: {sb: 118, farbe: '#A79F92', bund: '#8E877C', kragen: 'kapuze', haar: 'seite'},
  onkel: {sb: 158, hb: 52, bb: 214, ab: 96, o: 196, u: 178, hals: 42, ky: -378, kb: 1.12, farbe: '#6E675C', bund: '#5A5348', kragen: 'rolli', kopf: 'breit', hut: 'weihnacht', bart: 'schnurr', bartC: '#CFC7B8', braueC: '#5A5348', braueW: 13, knolle: true},
  cousine: {sb: 104, bb: 122, ab: 74, hals: 25, farbe: '#CFC6B5', bund: '#B3A894', kragen: 'kapuze', kopf: 'schmal', haar: 'lang', haarC: '#4A433A', wimpern: true},
  tante: {sb: 118, bb: 150, ab: 82, hals: 27, ky: -364, farbe: '#A79F92', bund: '#8E877C', kragen: 'rund', kopf: 'schmal', haar: 'bob', haarC: '#CFC7B8', braueC: '#8E877C', brille: true, wimpern: true, extra: 'perlen'},
  er: {sb: 130, bb: 146, ab: 86, o: 182, u: 168, hals: 32, ky: -410, farbe: '#5D564B', bund: '#4A443B', kragen: 'rund', haar: 'tolle', haarC: '#2B2620', bart: 'voll', bartC: '#2B2620', extra: 'schal'},
  arzt: {sb: 118, farbe: HELLW, bund: '#DDD5C6', kragen: 'hemd', haar: 'glatt', haarC: '#2B2620', brille: true, extra: 'stetho'},
  opa: {sb: 116, bb: 150, farbe: '#A79F92', bund: '#8E877C', kragen: 'hemd', haar: 'kranz', haarC: '#DDD5C6', braueC: '#8E877C', braueW: 12, bart: 'schnurr', bartC: '#DDD5C6', knolle: true, extra: 'knoepfe'},
  koch: {sb: 126, bb: 158, farbe: '#EDE8DC', bund: '#CFC6B5', kragen: 'rund', kopf: 'breit', hut: 'koch', bart: 'schnurr', bartC: '#2B2620', extra: 'knoepfe'},
  schueler: {sb: 104, bb: 124, ab: 76, hals: 26, farbe: '#D9D2C4', bund: '#B9AF9E', kragen: 'kapuze', haar: 'locken', haarC: '#2B2620', extra: 'rucksack'},
  bau: {sb: 128, bb: 156, farbe: GR, bund: '#6E675C', kragen: 'rund', kopf: 'breit', hut: 'helm', bart: 'stoppel', extra: 'weste'},
  prof: {sb: 118, farbe: '#6B6156', bund: '#4A443B', kragen: 'hemd', haar: 'kranz', haarC: GR, bart: 'spitz', bartC: GR, brille: true},
  kumpel: {sb: 118, farbe: '#6B6156', bund: '#4A443B', kragen: 'kapuze', hut: 'beanie', bart: 'stoppel'},
  lehrer: {sb: 118, farbe: '#B9AF9E', bund: '#8E877C', kragen: 'hemd', haar: 'glatt', haarC: '#6E675C', bart: 'schnurr', bartC: '#6E675C'},
  nachbar: {sb: 122, bb: 150, farbe: '#5D564B', bund: '#4A443B', kragen: 'rolli', kopf: 'breit', haar: 'kurz', haarC: GR, bart: 'voll', bartC: GR},
  fremd: {sb: 106, bb: 122, ab: 74, hals: 25, farbe: '#3B352D', bund: '#26221D', kragen: 'rund', kopf: 'schmal', haar: 'bob', haarC: '#26221D', wimpern: true, extra: 'ohrringe'},
  schatz: {sb: 104, bb: 124, ab: 76, hals: 25, farbe: '#EDE8DC', bund: '#CFC6B5', kragen: 'rund', kopf: 'schmal', haar: 'lang', haarC: '#8E877C', wimpern: true, extra: 'knoepfe'},
  gastA: {sb: 118, farbe: '#B9AF9E', bund: '#8E877C', kragen: 'hemd', haar: 'tolle', haarC: '#2B2620'}, gastB: {sb: 104, bb: 122, ab: 74, hals: 25, farbe: '#8E877C', bund: '#6E675C', kragen: 'rund', kopf: 'schmal', haar: 'lang', haarC: '#2B2620', wimpern: true}, gastC: {sb: 106, bb: 124, ab: 74, hals: 25, farbe: '#DDD5C6', bund: '#B9AF9E', kragen: 'rolli', kopf: 'schmal', haar: 'bob', haarC: '#8E877C', wimpern: true},
  sie: {sb: 104, bb: 124, ab: 76, hals: 25, farbe: ROT, bund: '#A92C24', kragen: 'kapuze', kopf: 'schmal', haar: 'lang', haarC: '#4A433A', wimpern: true},
  match: {sb: 114, bb: 136, farbe: '#E8A33D', bund: '#C98728', kragen: 'rund', haar: 'locken', haarC: '#2B2620', bart: 'stoppel'},
  bruder: {sb: 112, farbe: '#EDE8DC', bund: '#CFC6B5', kragen: 'kapuze', haar: 'kurz', haarC: '#2B2620'},
  ben: {sb: 128, bb: 150, hals: 36, farbe: '#EDE8DC', bund: '#CFC6B5', kragen: 'hemd', haar: 'kurz', haarC: '#2B2620', bart: 'voll', bartC: '#2B2620'}, tim: {sb: 122, bb: 146, hals: 33, farbe: '#B9AF9E', bund: '#8E877C', kragen: 'hemd', haar: 'tolle', haarC: '#2B2620', bart: 'stoppel'},
  leon: {sb: 124, bb: 146, hals: 34, farbe: '#7F8A57', bund: '#66703F', kragen: 'rund', haar: 'tolle', haarC: '#6E5A40', braueC: '#4A3D2B'},
  kiffer: {sb: 118, farbe: '#7F8A57', bund: '#66703F', kragen: 'kapuze', hut: 'beanie', bart: 'stoppel'},
  papa: {sb: 136, bb: 176, ab: 88, hals: 38, farbe: '#8E877C', bund: '#6E675C', kragen: 'hemd', kopf: 'breit', haar: 'kranz', haarC: '#6E675C', braueC: '#4A443B', bart: 'schnurr', bartC: '#6E675C', extra: 'knoepfe'},
  finn: {sb: 124, bb: 146, hals: 34, farbe: '#6B6156', bund: '#4A443B', kragen: 'rund', haar: 'seite', bart: 'voll', bartC: GR}} satisfies Record<string, Typ>;
export type Wer = keyof typeof TYPEN;
const bau = (wer: Wer) => ({hb: 40, bb: 142, ab: 82, o: 170, u: 158, hals: 30, ky: -372, kb: 1, sy: -178, kopf: 'oval' as const, haarC: GR, braueC: TU, braueW: 9.5, bartC: GR, ...(TYPEN[wer] as Typ)});
const biege = (b: number) => (p: Pt): Pt => { const h = Math.max(0, -p[1]) / 380; return [p[0] + b * 5.4 * h * h, p[1] + Math.abs(b) * 0.25 * h * Math.sign(p[0] * b)]; };
export const lage = (wer: Wer, q: Haltung) => { const B = bau(wer), W = biege(q.biegen), Y = (v: number) => v - q.atem * 4 * c01(-v / 200) + q.duck * c01(-v / 120), hp = W([0, Y(B.ky)]), kw = q.biegen * 1.25 + q.roll; return {B, W, Y, hp, kw}; };
/** Mundmitte in Figurkoordinaten (für Sprechblasen und Dinge, die in den Mund fliegen) */
export const mundOrt = (wer: Wer, q: Haltung): Pt => { const {B, hp, kw} = lage(wer, q), x = (q.x * 28.5) * B.kb, y = (q.y * 14 + 60) * B.kb, c = Math.cos(kw * RAD), s = Math.sin(kw * RAD); return [hp[0] + x * c - y * s, hp[1] + x * s + y * c]; };

const Form: React.FC<{d: string; c: string; lw?: number}> = ({d, c, lw = L}) => <path d={d} fill={c} stroke={TU} strokeWidth={lw} strokeLinejoin="round" strokeLinecap="round" />;
const Strich: React.FC<{d: string; w?: number; c?: string}> = ({d, w = L, c = TU}) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

const Hand: React.FC<{a: ArmLage; sd: 1 | -1; gr: number; halt?: React.ReactNode}> = ({a, sd, gr, halt}) => { const v = FINGER[a.alt], n = FINGER[a.hand], fz = n.f.map((f, i) => f.map((q, j) => mix(v.f[i][j], q, a.u)) as [number, number, number]), dz = n.d.map((q, j) => mix(v.d[j], q, a.u));
  const fi = fz.map(([y, w, l]) => `M 24 ${n1(y)} L ${n1(28 + l * Math.cos(w * RAD))} ${n1(y + l * Math.sin(w * RAD))}`).join(' '), da = `M 6 ${n1(dz[0])} Q ${n1(8 + dz[2] * 0.3)} ${n1(dz[0] - 14)} ${n1(8 + dz[2] * Math.cos(dz[1] * RAD))} ${n1(dz[0] + dz[2] * Math.sin(dz[1] * RAD))}`, dicke = (o: number) => <><path d="M 6 -13 L 6 13 L 22 13 L 22 -13 Z" strokeWidth={30 + o} /><path d={fi} strokeWidth={17 + o} /><path d={da} strokeWidth={17 + o} /></>;
  const trenn = fz.slice(0, 3).map(([y, w, l], i) => { const w2 = (w + fz[i + 1][1]) / 2 * RAD, yy = (y + fz[i + 1][0]) / 2, m = Math.min(l, fz[i + 1][2]), sp = fz[i + 1][1] - w; return sp > 11 ? '' : `M 30 ${n1(yy)} L ${n1(30 + m * 0.86 * Math.cos(w2))} ${n1(yy + m * 0.86 * Math.sin(w2))}`; }).join(' '), faust = 'M 24 -19 h 19 M 24 -6 h 21 M 24 7 h 20 M 24 19 h 16';
  return <g transform={`translate(${P(a.h)}) rotate(${n1(a.w)}) scale(${gr} ${n1(gr * -sd)})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g stroke={TU} fill={TU}>{dicke(L * 2)}</g><g stroke={PA} fill={PA}>{dicke(0)}</g>
    <path d={trenn} stroke={TU} strokeWidth={4} />
    {halt && <><g transform={`scale(${n1(1 / gr)} ${n1(-sd / gr)}) rotate(${n1(-a.w)})`}>{halt}</g><path d={faust} stroke={TU} strokeWidth={17 + L * 2} /><path d={faust} stroke={PA} strokeWidth={17} /><path d="M 20 -12.5 h 22 M 20 0.5 h 23 M 20 13 h 20" stroke={TU} strokeWidth={4} /></>}</g>; };

const gelenk = (s: Pt, h: Pt, a0: number, b0: number, sd: number): Pt => { const dx = h[0] - s[0], dy = h[1] - s[1], l = Math.hypot(dx, dy) || 1, k = Math.max(0.7, l / (0.62 * (a0 + b0)) < 1 ? l / (0.62 * (a0 + b0)) : Math.max(1, l / (0.985 * (a0 + b0)))), a = a0 * k, b = b0 * k, d = Math.min(a + b - 1, Math.max(30, l)), x = (a * a - b * b + d * d) / (2 * d), y = Math.sqrt(Math.max(0, a * a - x * x)), q: Pt = [-dy / l, dx / l];
  // Ellbogen hängt nach außen und unten. Der Wechsel der Seite läuft weich, damit nie ein Arm umspringt
  const v = q[0] * sd * 0.75 + q[1] * 0.65, r = Math.tanh(v * 9), m: Pt = [s[0] + (dx / l) * x, s[1] + (dy / l) * x]; return [m[0] + q[0] * y * r, m[1] + q[1] * y * r]; };
const rund = (s: Pt, e: Pt, h: Pt, k: number) => `M ${P(s)} L ${P(mixP(e, s, k))} Q ${P(e)} ${P(mixP(e, h, k))} L ${P(h)}`;

// ---------- Kopf, Ursprung Kopfmitte auf Augenhöhe ----------
const wolke = (cx: number, cy: number, rx: number, ry: number, n: number, von: number, bis: number, b: number) => { const p = (i: number): Pt => { const a = (von + ((bis - von) * i) / n) * RAD; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }; return `M ${P(p(0))} ${Array.from({length: n}, (_, i) => `A ${b} ${b} 0 0 1 ${P(p(i + 1))}`).join(' ')}`; };
const Kopf: React.FC<{wer: Wer; q: Haltung; teil: 'hinten' | 'vorn'}> = ({wer, q, teil}) => { const B = bau(wer), {x: kx, y: ky, m, wackel: w} = q, hx = kx * 8, breit = B.kopf === 'breit', schmal = B.kopf === 'schmal', b = breit ? 86 : schmal ? 70 : 76, hc = B.haarC, Z = Form, edel = React.useContext(Edel), sid = 's' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (teil === 'hinten') return B.haar === 'lang' ? <Z c={hc} d={`M -84 -40 C -92 -140 92 -140 86 -40 C 92 30 ${100 - w} 100 ${100 - w * 1.4} 176 C 70 196 40 190 0 190 C -40 190 -70 196 ${-100 - w * 1.4} 176 C ${-100 - w} 100 -90 30 -84 -40 Z`} /> : B.haar === 'bob' ? <Z c={hc} d={`M -84 -40 C -92 -136 92 -136 84 -40 C 92 20 ${108 - w * 0.5} 60 ${96 - w} 92 C 60 104 -60 104 ${-96 - w} 92 C ${-108 - w * 0.5} 60 -92 20 -84 -40 Z`} /> : null;
  const schaedel = breit ? 'M -84 -50 C -90 10 -92 56 -62 86 C -36 108 36 108 62 86 C 92 56 90 10 84 -50 C 78 -104 -78 -104 -84 -50 Z' : schmal ? 'M -70 -46 C -75 12 -70 48 -42 80 C -22 102 22 102 42 80 C 70 48 75 12 70 -46 C 64 -100 -64 -100 -70 -46 Z' : 'M -76 -46 C -80 14 -76 52 -48 84 C -26 106 26 106 48 84 C 76 52 80 14 76 -46 C 70 -100 -70 -100 -76 -46 Z';
  const ox = (s: number) => s * (b - 2) - kx * 7, ohr = (s: number) => <Z key={s} c={PA} d={`M ${n1(ox(s))} -10 C ${n1(ox(s) + s * 24)} -24 ${n1(ox(s) + s * 28)} 26 ${n1(ox(s))} 24 Z`} />;
  const dx = kx * 24, dy = ky * 14, nx = kx * 9, ab = breit ? 35 : 31, r = (s: number) => 1 - 0.13 * Math.max(0, kx * s), my = breit ? 52 : 57, mb = 27 * m.breit, kr = m.mund * 15, of = Math.max(0, m.auf) * 30, bw = B.braueW, lachAuge = m.mund > 0.8;
  const mund = of > 1.5 ? <path d={`M ${n1(-mb)} ${n1(my - kr * 0.5)} Q 0 ${n1(my + kr * 0.5)} ${n1(mb)} ${n1(my - kr * 0.5)} Q ${n1(mb * 0.8)} ${n1(my + of + kr * 0.4)} 0 ${n1(my + of + kr * 0.6)} Q ${n1(-mb * 0.8)} ${n1(my + of + kr * 0.4)} ${n1(-mb)} ${n1(my - kr * 0.5)} Z`} fill={TU} stroke={TU} strokeWidth={6} strokeLinejoin="round" /> : <Strich w={7} d={`M ${n1(-mb)} ${n1(my - kr * 0.55)} Q 0 ${n1(my + kr * 1.1)} ${n1(mb)} ${n1(my - kr * 0.55)}`} />;
  const zu = c01((m.lid - 0.7) / 0.2);
  return <g>{B.haar !== 'lang' && B.haar !== 'bob' && <>{ohr(-1)}{ohr(1)}</>}<Z c={PA} d={schaedel} />{edel && <><clipPath id={sid}><path d={schaedel} /></clipPath><g clipPath={`url(#${sid})`}><path d={schaedel} fill="#DCD3C2" /><path d={schaedel} transform="translate(-13 -5)" fill={PA} /></g><path d={schaedel} fill="none" stroke={TU} strokeWidth={L} strokeLinejoin="round" /></>}
    {B.bart === 'voll' && <Z c={B.bartC} d={`M ${-b - 1} -14 C ${-b - 3} 40 ${-b + 2} 66 -50 92 C -26 116 26 116 50 92 C ${b - 2} 66 ${b + 3} 40 ${b + 1} -14 C ${b - 8} 14 ${n1(58 + hx)} 34 ${n1(40 + hx * 2)} 36 C ${n1(18 + hx * 2)} 28 ${n1(-18 + hx * 2)} 28 ${n1(-40 + hx * 2)} 36 C ${n1(-58 + hx)} 34 ${-b + 8} 14 ${-b - 1} -14 Z`} />}
    {B.bart === 'spitz' && <Z c={B.bartC} d={`M ${n1(-30 + dx * 0.6)} 74 C -18 66 18 66 ${n1(30 + dx * 0.6)} 74 C 26 104 14 122 ${n1(dx * 0.4)} 126 C -14 122 -26 104 ${n1(-30 + dx * 0.6)} 74 Z`} />}
    {B.bart === 'stoppel' && <path transform={`translate(${n1(dx * 0.4)} 0)`} d="M -52 46 v 1 M -40 66 v 1 M -24 82 v 1 M -4 90 v 1 M 16 86 v 1 M 34 74 v 1 M 50 52 v 1 M -58 28 v 1 M 57 30 v 1" stroke={GR} strokeWidth={6} strokeLinecap="round" />}
    <g transform={`translate(${n1(dx)} ${n1(dy)})`}>
      {[-1, 1].map((s) => { const x = s * ab * r(s), g = m.gross, by = breit ? -20 : -25; return <g key={s}>
        {zu < 1 && <ellipse cx={n1(x)} cy={0} rx={8.5 * g} ry={n1(12.5 * g * (1 - 0.92 * m.lid))} fill={TU} />}{zu > 0 && <Strich w={6.5 * zu} d={lachAuge ? `M ${n1(x - 13)} 5 Q ${n1(x)} -9 ${n1(x + 13)} 5` : `M ${n1(x - 12)} 0 Q ${n1(x)} 8 ${n1(x + 12)} 0`} />}
        {B.wimpern && <Strich w={5} d={`M ${n1(x + s * 8)} -9 L ${n1(x + s * 17)} -16`} />}
        {B.brille && <circle cx={n1(x)} cy={2} r={25} fill={HELLW} fillOpacity={0.25} stroke={TU} strokeWidth={5} />}
        <Strich w={bw} c={B.braueC} d={`M ${n1(x - 17)} ${n1(by - m.braue * 9 + s * m.schraeg * 5 - (B.brille ? 8 : 0))} Q ${n1(x)} ${n1(by - 8 - m.braue * 10 - (B.brille ? 8 : 0))} ${n1(x + 17)} ${n1(by - m.braue * 9 - s * m.schraeg * 5 - (B.brille ? 8 : 0))}`} /></g>; })}
      {q.heult && [-1, 1].map((s) => { const [u, w0] = q.heult!, x = s * ab * r(s), l = 78 * u, z = 3 * Math.sin(w0 * 9 + s); return <g key={'t' + s} fill={HELLW} stroke={TU} strokeLinejoin="round">
        <path strokeWidth={5} d={`M ${n1(x - 8)} 8 C ${n1(x - 9 + z)} ${n1(8 + l * 0.5)} ${n1(x + s * 7 - 12)} ${n1(l * 0.8)} ${n1(x + s * 9 - 11)} ${n1(8 + l)} Q ${n1(x + s * 9)} ${n1(22 + l)} ${n1(x + s * 9 + 11)} ${n1(8 + l)} C ${n1(x + s * 7 + 12)} ${n1(l * 0.8)} ${n1(x + 9 + z)} ${n1(8 + l * 0.5)} ${n1(x + 8)} 8 Z`} />
        {[0, 0.5].map((v) => { const h = (w0 * 1.7 + v + (s > 0 ? 0.25 : 0)) % 1, k = u * Math.min(1, h * 6) * Math.min(1, (1 - h) * 5); return <path key={v} strokeWidth={5} transform={`translate(${n1(x + s * (18 + 105 * h))} ${n1(4 - 120 * h + 200 * h * h)}) rotate(${n1(s * (-60 + 150 * h))}) scale(${k.toFixed(2)})`} d="M 0 -16 C 8 -4 11 2 11 7 A 11 11 0 0 1 -11 7 C -11 2 -8 -4 0 -16 Z" />; })}</g>; })}
      {B.brille && <><Strich w={5} d={`M ${n1(-ab * r(-1) + 25)} 0 Q 0 -7 ${n1(ab * r(1) - 25)} 0`} /></>}
      {B.rot && <g fill="#E2A093">{[-1, 1].map((g) => <ellipse key={g} cx={n1(g * 44 * r(g))} cy={31} rx={17} ry={10} />)}<ellipse cx={n1(nx)} cy={24} rx={17} ry={9} /></g>}
      {B.knolle ? <path transform={`translate(${n1(nx)} 0)`} d="M -14 14 C -22 22 -20 38 -4 38 C 12 40 22 34 18 22 C 16 16 12 13 8 12" fill={PA} stroke={TU} strokeWidth={6} strokeLinecap="round" /> : <Strich w={6} d={`M ${n1(nx * 0.6)} 7 Q ${n1(nx + mix(10, 15, Math.abs(kx)) * (kx < -0.15 ? -1 : 1))} 27 ${n1(nx * 0.7 - 2)} 31`} />}
      <g transform={`translate(${n1(nx * 0.5)} 0)`}>{B.bart === 'voll' && <ellipse cx={0} cy={n1(my + of * 0.45)} rx={n1(mb + 9)} ry={n1(13 + of * 0.62 + Math.abs(kr) * 0.4)} fill={PA} />}{mund}
        {B.bart === 'schnurr' && <Z c={B.bartC} d={`M 0 38 C 14 32 34 38 50 ${n1(58 - m.mund * 5)} C 36 ${n1(62 - m.mund * 2)} 14 62 0 52 C -14 62 -36 ${n1(62 - m.mund * 2)} -50 ${n1(58 - m.mund * 5)} C -34 38 -14 32 0 38 Z`} />}</g>
    </g>
    {B.haar === 'seite' && <><Z c={hc} d={`M -84 10 C -104 -56 -86 -118 -22 -130 C -14 -146 ${8 + w} -156 ${26 + w} -148 C ${16 + w} -142 12 -136 14 -130 C 72 -128 104 -78 84 10 C 80 -8 76 -28 69 -46 C ${58 + hx} -50 ${48 + hx} -60 ${42 + hx} -74 C ${30 + hx} -54 ${4 + hx} -47 ${-14 + hx} -47 C ${-10 + hx} -54 ${-6 + hx} -62 ${-6 + hx} -70 C ${-26 + hx} -52 -52 -44 -69 -44 C -76 -28 -80 -8 -84 10 Z`} /><Strich w={4} d="M -58 -74 C -52 -98 -36 -112 -14 -116 M 40 -112 C 58 -104 68 -90 72 -72" /></>}
    {B.haar === 'lang' && <><Z c={hc} d={`M -76 44 C -104 -50 -84 -128 ${4 + hx} -128 C 88 -128 104 -50 77 44 C 76 -14 56 -58 ${12 + hx} -84 C -38 -62 -72 -18 -76 44 Z`} /><Strich w={3.5} c={GR} d={`M ${-14 + hx} -100 C -48 -86 -70 -56 -78 -22 M ${34 + hx} -100 C 62 -84 76 -56 82 -22`} /></>}
    {B.haar === 'bob' && <><Z c={hc} d={`M -78 44 C -104 -50 -84 -126 0 -126 C 84 -126 104 -50 78 44 C 76 0 72 -24 62 -46 C ${22 + hx} -42 ${-20 + hx} -56 ${-40 + hx} -84 C -56 -54 -74 -14 -78 44 Z`} /><Strich w={3.5} d={`M ${-26 + hx} -98 C 2 -74 34 -66 58 -66`} /></>}
    {B.extra === 'ohrringe' && [-1, 1].map((s) => <circle key={s} cx={n1(s * (b - 2) - kx * 7 + w * 0.3)} cy={52} r={13} fill="none" stroke={HELLW} strokeWidth={5} />)}
    {B.haar === 'tolle' && <><Z c={hc} d={`M -80 0 C -94 -56 -88 -98 -58 -118 C -34 -146 44 -150 74 -118 C 92 -96 92 -52 80 0 C 78 -20 74 -36 66 -50 C ${44 + hx} -66 ${10 + hx} -72 ${-20 + hx} -66 C -44 -62 -58 -58 -66 -50 C -74 -36 -78 -20 -80 0 Z`} /><Strich w={4} c={GR} d="M -44 -92 C -20 -116 24 -120 50 -100" /></>}
    {B.haar === 'glatt' && <><Z c={hc} d={`M -81 4 C -98 -60 -84 -122 -10 -126 C 74 -128 98 -66 81 4 C 78 -22 74 -40 68 -52 C ${30 + hx} -52 ${-10 + hx} -62 ${-36 + hx} -84 C -44 -66 -58 -56 -68 -50 C -76 -36 -79 -18 -81 4 Z`} /><Strich w={3.5} c={hc === '#2B2620' ? GR : TU} d={`M ${-30 + hx} -92 C 0 -78 30 -72 60 -72`} /></>}
    {B.haar === 'kurz' && <Z c={hc} d={`M ${-b - 4} -4 C ${-b - 12} -56 ${-b + 4} -106 0 -108 C ${b - 4} -106 ${b + 12} -56 ${b + 4} -4 C ${b} -24 ${b - 4} -40 ${b - 10} -52 C ${36 + hx} -62 ${-36 + hx} -62 ${-b + 10} -52 C ${-b + 4} -40 ${-b} -24 ${-b - 4} -4 Z`} />}
    {B.haar === 'locken' && <Z c={hc} d={`${wolke(0, -44, 82, 76, 9, 172, 368, 21)} C 72 -34 66 -46 58 -52 A 20 20 0 0 1 ${22 + hx} -50 A 20 20 0 0 1 ${-16 + hx} -50 A 20 20 0 0 1 -56 -50 C -66 -44 -74 -40 -81 -33 Z`} />}
    {B.haar === 'kranz' && <>{[-1, 1].map((s) => <Z key={s} c={hc} d={`M ${s * (b - 4)} -52 C ${s * (b + 26)} -56 ${s * (b + 34)} -20 ${s * (b + 22)} 4 C ${s * (b + 14)} 14 ${s * (b + 2)} 8 ${s * (b - 1)} -6 C ${s * (b + 2)} -22 ${s * b} -38 ${s * (b - 4)} -52 Z`} />)}<Strich w={3.5} d="M -26 -78 Q 0 -86 26 -78" /></>}
    {B.hut === 'weihnacht' && <><Z c={GR} d={`M -88 -52 C -84 -128 -40 -176 16 -172 C 78 -168 ${126 + w} -122 ${130 + w * 2} -36 L ${100 + w} -36 L 88 -52 Z`} /><Z c={HELLW} d="M -88 -80 C -40 -92 40 -92 88 -80 C 108 -76 108 -42 88 -40 C 40 -48 -40 -48 -88 -40 C -108 -42 -108 -76 -88 -80 Z" /><Z c={HELLW} d={`M ${90 + w * 2} -34 a 24 24 0 1 1 48 0 a 24 24 0 1 1 -48 0 Z`} /></>}
    {B.hut === 'stroh' && <><Z c="#D9C08A" d="M -66 -84 C -72 -178 72 -178 66 -84 Z" /><Z c="#A92C24" d="M -69 -104 C -30 -92 30 -92 69 -104 L 68 -76 H -68 Z" /><Z c="#D9C08A" d="M -132 -66 C -90 -98 90 -98 132 -66 C 140 -54 120 -46 96 -50 C 40 -62 -40 -62 -96 -50 C -120 -46 -140 -54 -132 -66 Z" /><Strich w={3.5} d="M -36 -128 L -20 -140 M -6 -134 L 10 -146 M 24 -128 L 40 -138 M -104 -64 L -84 -70 M 84 -70 L 104 -64" /></>}
    {B.hut === 'koch' && <><Z c={HELLW} d="M -70 -84 C -122 -96 -118 -176 -60 -168 C -44 -214 44 -214 60 -168 C 118 -176 122 -96 70 -84 Z" /><Z c={HELLW} d="M -84 -92 C -30 -102 30 -102 84 -92 V -48 C 30 -58 -30 -58 -84 -48 Z" /><Strich w={3.5} d="M -34 -112 V -138 M 0 -114 V -146 M 34 -112 V -138" /></>}
    {B.hut === 'helm' && <><Z c="#DDD5C6" d="M -88 -56 C -92 -150 92 -150 88 -56 Z" /><Z c="#DDD5C6" d="M -20 -128 C -18 -140 18 -140 20 -128 L 24 -58 H -24 Z" /><Z c="#DDD5C6" d="M -104 -62 C -40 -76 40 -76 104 -62 C 112 -50 104 -42 94 -42 C 40 -52 -40 -52 -94 -42 C -104 -42 -112 -50 -104 -62 Z" /></>}
    {B.hut === 'beanie' && <><Z c="#4A443B" d="M -82 -50 C -92 -152 92 -152 82 -50 Z" /><Z c="#6E675C" d="M -86 -80 C -30 -92 30 -92 86 -80 C 94 -70 94 -46 86 -38 C 30 -50 -30 -50 -86 -38 C -94 -46 -94 -70 -86 -80 Z" /><Strich w={3.5} d="M -56 -82 V -46 M -28 -86 V -48 M 0 -87 V -49 M 28 -86 V -48 M 56 -82 V -46" /></>}
  </g>; };

// ---------- Figur ----------
export type FigurProps = {wer: Wer; x: number; y: number; s?: number; q: Haltung; halt?: {l?: React.ReactNode; r?: React.ReactNode}; zwischen?: React.ReactNode; offen?: boolean; lippe?: React.ReactNode}; // lippe: liegt auf der Oberlippe und dreht sich mit dem Kopf (Bierschaum)
// // offen: unten nicht an der Tischkante abschneiden
export const Figur: React.FC<FigurProps> = ({wer, x, y, s = 1, q, halt, zwischen, offen, lippe}) => {
  const edelF = React.useContext(Edel), {B, W, Y, hp, kw} = lage(wer, q), T = B as ReturnType<typeof bau>, id = 'f' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), hebe = (v: number) => -q.heb * 26 * c01(-v / 170), pt = (a: number, b: number): Pt => W([a, Y(b) + hebe(b)]), r = T.ab / 2, sl = pt(-T.sb, T.sy), sr = pt(T.sb, T.sy), ob = T.sy - r, col = T.farbe;
  const rumpf = `M ${P(pt(-T.hb, ob - 24))} C ${P(pt(-T.hb - 24, ob - 6))} ${P(pt(-T.sb - r * 0.7, ob - 4))} ${P(pt(-T.sb - r, T.sy + 6))} C ${P(pt(-T.sb - r - 4, T.sy + 60))} ${P(pt(-T.bb, -80))} ${-T.bb} 60 L ${T.bb} 60 C ${P(pt(T.bb, -80))} ${P(pt(T.sb + r + 4, T.sy + 60))} ${P(pt(T.sb + r, T.sy + 6))} C ${P(pt(T.sb + r * 0.7, ob - 4))} ${P(pt(T.hb + 24, ob - 6))} ${P(pt(T.hb, ob - 24))} Z`;
  const halsU = pt(0, ob + (T.kragen === 'kapuze' ? 6 : -12)), halsO: Pt = [hp[0] - Math.sin(kw * RAD) * 60, hp[1] + 60], kapuze = T.kragen === 'kapuze', kopfT = `translate(${P(hp)}) rotate(${n1(kw)}) scale(${T.kb})`;
  const arm = (a: ArmLage, sd: 1 | -1) => { const S0 = sd < 0 ? sl : sr, e0 = gelenk(S0, a.h, T.o, T.u, sd), e = a.e ? mixP(e0, a.e, a.ew ?? 1) : e0, dir = Math.atan2(a.h[1] - e[1], a.h[0] - e[0]), rueck = (d: number): Pt => [a.h[0] - Math.cos(dir) * d, a.h[1] - Math.sin(dir) * d], d = rund(S0, e, rueck(24), 0.8), bm = rueck(10), quer: Pt = [-Math.sin(dir) * T.ab * 0.3, Math.cos(dir) * T.ab * 0.3], bd = `M ${P([bm[0] - quer[0], bm[1] - quer[1]])} L ${P([bm[0] + quer[0], bm[1] + quer[1]])}`, k = id + (sd > 0 ? 'r' : 'l');
    // Vereinigung von Rumpf und Ärmel: im Kreis um die Schulter verschwindet die innere Linie, die Außenkante bleibt
    const aermel = <g fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke={TU} strokeWidth={T.ab + L} /><g clipPath={`url(#${k}k)`}><g clipPath={`url(#${id}b)`}><path d={rumpf} fill={col} /></g><path d={rumpf} stroke={TU} strokeWidth={L} /></g><path d={d} stroke={col} strokeWidth={T.ab - L} /></g>;
    const nah = rueck(46), ueber = Math.abs(a.h[0]) < 150 && a.h[1] < -60; // Unterarm liegt vor Kapuze, Kragen und Kinn
    return {defs: <><clipPath id={k + 'k'}><circle cx={n1(S0[0])} cy={n1(S0[1])} r={r + 7} /></clipPath><clipPath id={k + 'n'}><circle cx={n1(nah[0])} cy={n1(nah[1])} r={66} /></clipPath></>, aermel, vorn: <>{ueber && <g clipPath={`url(#${k}n)`} opacity={0.999}>{aermel}</g>}{(sd < 0 ? halt?.l : halt?.r) && <g fill="none" strokeLinecap="round"><path d={bd} stroke={TU} strokeWidth={33} /><path d={bd} stroke={T.bund} strokeWidth={33 - L * 2} /></g>}<Hand a={a} sd={sd} gr={T.kb > 1.05 ? 1.14 : 1.03} halt={sd < 0 ? halt?.l : halt?.r} />{!(sd < 0 ? halt?.l : halt?.r) && <g fill="none" strokeLinecap="round"><path d={bd} stroke={TU} strokeWidth={33} /><path d={bd} stroke={T.bund} strokeWidth={33 - L * 2} /></g>}</>}; };
  const al = arm(q.l, -1), ar = arm(q.r, 1), R = pt, kap = q.wackel * 0.5;
  return <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
    <defs><clipPath id={id + 'b'}><path d={rumpf} /></clipPath><clipPath id={id + 't'}><path d={`M -900 -1400 H 900 V ${offen ? 60 : 0} H -900 Z`} /></clipPath>{al.defs}{ar.defs}</defs>
    <g clipPath={`url(#${id}t)`}>
      <g transform={kopfT}><Kopf wer={wer} q={q} teil="hinten" /></g>
      {kapuze && <Form c={T.bund} d={`M ${P(R(-94, ob + 14))} C ${P(R(-112, ob - 54))} ${P(R(-50, ob - 74))} ${P(R(0, ob - 74))} C ${P(R(50, ob - 74))} ${P(R(112, ob - 54))} ${P(R(94, ob + 14))} Z`} />}
      <Form c={col} d={rumpf} />
      {T.extra === 'weste' && <g clipPath={`url(#${id}b)`}><Form c={HELLW} d={`M ${P(R(-190, -92))} L ${P(R(190, -92))} L 200 -56 L -200 -56 Z`} />{[-1, 1].map((g) => <Form key={g} c={HELLW} d={`M ${P(R(g * 52, ob - 10))} L ${P(R(g * 82, ob - 6))} L ${g * 86} 60 L ${g * 54} 60 Z`} />)}</g>}
      {T.extra === 'rucksack' && <g clipPath={`url(#${id}b)`}>{[-1, 1].map((g) => <Form key={g} c="#4A443B" d={`M ${P(R(g * 62, ob - 6))} L ${P(R(g * 90, ob - 2))} L ${g * 86} 60 L ${g * 60} 60 Z`} />)}</g>}
      {T.extra === 'knoepfe' && <>{[-128, -88, -48].map((v) => <circle key={v} cx={n1(R(0, v)[0])} cy={n1(R(0, v)[1])} r={6.5} fill={TU} />)}</>}
      {al.aermel}{ar.aermel}
      <g strokeLinecap={kapuze ? 'round' : 'butt'} fill="none"><path d={`M ${P(halsU)} L ${P(halsO)}`} stroke={TU} strokeWidth={T.hals * 2 + L} /><path d={`M ${P(halsU)} L ${P(halsO)}`} stroke={PA} strokeWidth={T.hals * 2 - L} />{edelF && <path d={`M ${n1(halsO[0])} ${n1(hp[1] + 70 * T.kb)} L ${n1(mix(halsO[0], halsU[0], 0.4))} ${n1(hp[1] + 122 * T.kb)}`} stroke="#CFC4B0" strokeWidth={T.hals * 2 - L} strokeLinecap="butt" />}</g>
      {kapuze && <><Form c={col} d={`M ${P(R(-94, ob - 10))} C ${P(R(-80, ob - 40))} ${P(R(-46, ob - 34))} ${P(R(-36, ob - 14))} C ${P(R(-24, ob + 16))} ${P(R(24, ob + 16))} ${P(R(36, ob - 14))} C ${P(R(46, ob - 34))} ${P(R(80, ob - 40))} ${P(R(94, ob - 10))} C ${P(R(92, ob + 40))} ${P(R(40, ob + 66))} ${P(R(0, ob + 66))} C ${P(R(-40, ob + 66))} ${P(R(-92, ob + 40))} ${P(R(-94, ob - 10))} Z`} />
        {[-1, 1].map((g) => { const a = R(g * 24, ob + 42), b = R(g * 27, ob + 116 + g * 5), z = `M ${P(a)} Q ${P([a[0], (a[1] + b[1]) / 2])} ${P([b[0] + kap, b[1]])}`; return <g key={g} strokeLinecap="round" fill="none"><path d={z} stroke={TU} strokeWidth={14} /><path d={z} stroke={HELLW} strokeWidth={5} /></g>; })}</>}
      {T.kragen === 'rolli' && <Form c={T.bund} d={`M ${P(R(-T.hb - 6, ob - 34))} Q ${P(R(0, ob + 6))} ${P(R(T.hb + 6, ob - 34))} L ${P(R(T.hb + 10, ob - 8))} Q ${P(R(0, ob + 36))} ${P(R(-T.hb - 10, ob - 8))} Z`} />}
      {T.kragen === 'rund' && <Form c={T.bund} d={`M ${P(R(-T.hb - 6, ob - 24))} Q ${P(R(0, ob + 14))} ${P(R(T.hb + 6, ob - 24))} L ${P(R(T.hb + 8, ob - 8))} Q ${P(R(0, ob + 38))} ${P(R(-T.hb - 8, ob - 8))} Z`} />}
      {T.kragen === 'hemd' && <><path d={`M ${P(R(-T.hals, ob - 26))} L ${P(R(T.hals, ob - 26))} L ${P(R(0, ob + 28))} Z`} fill={PA} />{[-1, 1].map((g) => <Form key={g} c={HELLW} d={`M ${P(R(0, ob + 26))} L ${P(R(g * (T.hb + 4), ob - 28))} L ${P(R(g * (T.hb + 18), ob + 4))} L ${P(R(g * 26, ob + 50))} Z`} />)}{T.extra !== 'knoepfe' && <Strich w={4} d={`M ${P(R(0, ob + 30))} L 0 0`} />}</>}
      {T.extra === 'perlen' && Array.from({length: 11}, (_, i) => { const u = -1 + i / 5, p = R(u * 58, ob - 2 + 46 * (1 - u * u)); return <circle key={i} cx={n1(p[0])} cy={n1(p[1])} r={8.5} fill={HELLW} stroke={TU} strokeWidth={4} />; })}
      {T.extra === 'stetho' && <><Strich w={9} d={`M ${P(R(-46, ob - 14))} C ${P(R(-60, ob + 60))} ${P(R(-20, ob + 78))} ${P(R(0, ob + 96))} C ${P(R(20, ob + 78))} ${P(R(60, ob + 60))} ${P(R(46, ob - 14))} M ${P(R(0, ob + 96))} V ${n1(R(0, ob + 130)[1])}`} /><circle cx={n1(R(0, ob + 140)[0])} cy={n1(R(0, ob + 140)[1])} r={15} fill={GR} stroke={TU} strokeWidth={5} /></>}
      {T.extra === 'schal' && <><Form c="#CFC6B5" d={`M ${P(R(20, ob + 10))} L ${P(R(66, ob + 6))} L ${P([R(74, ob + 150)[0] + kap, R(0, ob + 150)[1]])} L ${P([R(26, ob + 156)[0] + kap, R(0, ob + 156)[1]])} Z`} /><Strich w={5} d={`M ${P([R(27, ob + 122)[0] + kap * 0.7, R(0, ob + 122)[1]])} L ${P([R(71, ob + 117)[0] + kap * 0.7, R(0, ob + 117)[1]])} M ${P([R(26, ob + 104)[0] + kap * 0.6, R(0, ob + 104)[1]])} L ${P([R(70, ob + 99)[0] + kap * 0.6, R(0, ob + 99)[1]])}`} /><Form c="#CFC6B5" d={`M ${P(R(-72, ob - 42))} C ${P(R(-40, ob - 16))} ${P(R(40, ob - 16))} ${P(R(72, ob - 42))} C ${P(R(92, ob - 28))} ${P(R(90, ob + 2))} ${P(R(70, ob + 14))} C ${P(R(30, ob + 34))} ${P(R(-30, ob + 34))} ${P(R(-70, ob + 14))} C ${P(R(-90, ob + 2))} ${P(R(-92, ob - 28))} ${P(R(-72, ob - 42))} Z`} /></>}
      <g transform={kopfT}><Kopf wer={wer} q={q} teil="vorn" />{lippe && <g transform={`translate(${n1(q.x * 28.5)} ${n1(q.y * 14 + 38)})`}>{lippe}</g>}</g>
    </g>
    {zwischen}{al.vorn}{ar.vorn}
  </g>;
};
