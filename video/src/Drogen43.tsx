// Paket 43 "Ich nehm keine Drogen.", Psycho-Falle #16 (Kurztest, 25.12.2026), Gerüst nach Treu42.tsx, Figuren Stil "Klare Form".
// Leitbild: der Bierkrug. Er ist in jeder Szene da und macht jeden Übergang: hinein ins Bier, als 120 wieder heraus, durch die Öffnung auf den Boden, groß vor die Kamera, zurück in deine Hand.
// Regel: Was nur in deinem Kopf ist, zeichnet der Rotstift. Szenenplan: public/ep-drogen/storyboard.md
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-drogen/timeline.json';
import MUNDWEG from '../public/ep-drogen/mund.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW} from './components/SchonWelt';
import {TikTokKommentare, textBreite, KANAL} from './components/AppEcht';
import {PovHandyLinks, POV_LINKS} from './components/Erwachsene';
import {Figur, spiel, zug, mundOrt} from './components/Figuren2D';
import type {Rolle, Haltung} from './components/Figuren2D';
import {Schlag, feder} from './components/Spiel';
import {Stift} from './components/WitzWelt';
import {SilvesterRaum, Tisch, Krug, Wasserglas, Aufkleber, Abzieh, Schaumbart, Spritzer, BierInnen, KrugWand, Krugloch, TH} from './components/SilvesterWelt';
import type {Rakete} from './components/SilvesterWelt';
import {Weichzug} from './components/Uebergaenge';
import {Kam, Pt, RUHE, Kamera, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag, umPunkt, insBild, zoomUm, drift} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
// Fassung vom 26.12.2026: Die Zuschauerfrage steht früh. ALT übersetzt die neue Zeilenfolge in die Nummern, mit denen dieser Film gebaut ist.
const ALT = [0, 1, 2, 8, 3, 4, 5, 6, 7, 9, 10];
const E = Object.fromEntries(Object.entries(tl.ev as Record<string, number>).map(([k, v]) => [k.replace(/\d+$/, (n) => String(ALT[+n])), v])) as Record<string, number>;
type Wd = {text: string; start: number; end: number; line: number};
const WORDS = (tl.words as Wd[]).map((w) => ({...w, line: ALT[w.line]}));
const FPS = 30;
export const DROGEN_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LOOP = DROGEN_FRAMES - 1; // dieser Frame ist Frame 0
const LT = LOOP / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS;
const auf = (s: number) => Math.floor(s * FPS) / FPS;
const lin = (x: number) => cl(x);
const weich = (u: number) => 0.5 * io(u) + 0.5 * sanft(u);
const kamMix = (a: Kam, b: Kam, u: number): Kam => ({cx: mix(a.cx, b.cx, u), cy: mix(a.cy, b.cy, u), z: mixZ(a.z, b.z, u)});
const n2 = (v: number) => +v.toFixed(2);
const wort = (z: number, s: string, k = 0) => WORDS.filter((w) => w.line === z && w.text.toLowerCase().replace(/[^a-zäöüß]/g, '').startsWith(s))[k].start;
// ---------- Zeitplan ----------
const FRESSE = auf(E.fresse0), MIT = E.mit0, EINS = auf(E.sagst1), ZWEI = auf(E.mit1), DREI = auf(E.dritten1);
const PAAR = fr(E.z2 - 0.34), KLEB1 = auf(E.suechtig2 + 0.06), KLEB2 = auf(E.gesellig2 + 0.06);
const REIN = fr(E.z3 - 0.4), REIN_E = REIN + 16 / FPS, TOD = E.toetet3 + 0.05, TOD_E = E.menschen3 + 0.3, TAG = auf(E.jeden3), RAUS = fr(E.z4 - 0.34), RAUS_E = RAUS + 19 / FPS;
const PROST = fr(E.trinkst4 + 0.12), LOCH = fr(E.z5 - 0.36), LOCH_E = fr(E.z5 + 0.02);
const KOPF = fr(E.hast6 - 0.06), KOPF_E = KOPF + 13 / FPS, WASSER = fr(E.nuechtern6 - 0.02), GRAU = E.langweilig6 - 0.05;
const WAND = fr(E.z7 - 0.36), WAND_E = WAND + 15 / FPS, FEIERN = auf(E.feiern7), ZIEH = fr(E.und7 - 0.06), DROGE = auf(E.droge7), S_E = WORDS.filter((w) => w.line === 7).slice(-1)[0].end, HER = fr(S_E + 0.24), HER_E = HER + 16 / FPS;
const JA = fr(S_E + 0.72), NEIN = fr(S_E + 0.86), KREIS = fr(S_E + 0.96), JA_F = auf(E.ja8), NEIN_F = auf(E.nein8), FRAGE_WEG = REIN - 0.14, KREIS_D = 0.26;
const T9 = fr(S_E + 1.42), FEED_E = T9 + 15 / FPS, TAP = fr(E.mir9 + 0.06);
const TLA = fr(E.das10 + 0.02), TLE = TLA + 16 / FPS, WENDE = TLA - 2 / FPS, RUECK_E = TLE, MAL = Math.max(E.mal10, TLE);
const BLUR: [number, number][] = [[PAAR + 0.14, PAAR + 0.46], [REIN + 0.1, REIN_E - 0.04], [RAUS + 0.08, RAUS_E - 0.14], [KOPF + 0.06, KOPF_E - 0.06], [WAND + 0.02, WAND_E - 0.06], [HER + 0.08, HER_E - 0.06], [T9 + 0.05, FEED_E - 0.08], [TLA + 0.08, TLE - 0.08]];

const Svg: React.FC<{children?: React.ReactNode; clip?: string; o?: number}> = ({children, clip, o}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: clip ? 'hidden' : 'visible', clipPath: clip, opacity: o}}>{children}</svg>
);
const KamG: React.FC<{k: Kam; children: React.ReactNode}> = ({k, children}) => <g transform={`translate(540 960) scale(${k.z.toFixed(5)}) translate(${n2(-k.cx)} ${n2(-k.cy)})`}>{children}</g>;
const Rot: React.FC<{d: string; p: number; size?: number; seed: string}> = ({d, p, size = 16, seed}) => p <= 0 ? null : <Svg><Ink d={d} p={p} size={size} color={R} seed={seed} /></Svg>;
const knall = (t: number, a: number) => mix(1.3, 1, federSchwing(t - a, 13, 22));
const Zeile: React.FC<{y: number; x?: number; b?: number; children: React.ReactNode}> = ({y, x = 70, b = 880, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: b, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>{children}</div>
);
const mund = (t: number) => { const i = t * FPS, a = Math.floor(i), v = (j: number) => (MUNDWEG as number[])[j] ?? 0; return mix(v(a), v(a + 1), i - a); };
const spricht = (t: number, a: number, e: number) => mund(t) * seg(t, a - 0.05, a + 0.05, lin) * (1 - seg(t, e, e + 0.12, lin));
type KamKey = {t: number; k: Kam; d: number; e?: (u: number) => number};
const kamBei = (ks: KamKey[], t: number): Kam => ks.reduce((k, q, i) => (i === 0 ? q.k : t <= q.t ? k : kamMix(k, q.k, seg(t, q.t, q.t + q.d, q.e ?? weich))), ks[0].k);

// =====================================================================================================
// WOHNZIMMER AN SILVESTER
// =====================================================================================================
const DU = {x: 420, s: 1.1, tisch: 372};
const D: Pt = [DU.x, TH - DU.tisch * DU.s], GES: Pt = [372, 812];
const K_HOOK = umPunkt(D, GES, 1.5), K_HOOK2 = umPunkt(D, [376, 818], 1.59), K_PAAR = umPunkt([262, 780], [500, 850], 1.14), K_PAAR2 = umPunkt([262, 780], [500, 850], 1.22), K_KRUG = umPunkt([610, 880], [520, 830], 1.5), K_PROST = umPunkt([660, 700], [500, 880], 1.08), K_PROST2 = umPunkt([655, 695], [500, 880], 1.18), OEFF: Pt = [DU.x + DU.s * 341, TH - DU.s * 358], K_OEFF = umPunkt(OEFF, [500, 900], 4.2), K_LOCH = umPunkt(D, [500, 880], 2.3), K_LOCH2 = umPunkt(D, [500, 880], 2.42), K_KOPF = umPunkt([430, 700], [500, 880], 1.02), K_KOPF2 = umPunkt([425, 690], [500, 880], 1.14);
const KAMS: KamKey[] = [{t: -99, k: K_HOOK, d: 0}, {t: E.ich0 - 0.1, k: K_HOOK2, d: PAAR - E.ich0 + 0.05, e: sanft}, {t: PAAR, k: K_PAAR, d: 0.7}, {t: PAAR + 0.75, k: K_PAAR2, d: REIN - PAAR - 0.7, e: sanft}, {t: REIN - 0.04, k: K_KRUG, d: 0.5}, {t: REIN_E + 0.1, k: K_KRUG, d: 0.01}, {t: RAUS, k: K_PROST, d: 0.66}, {t: RAUS_E + 0.05, k: K_PROST2, d: LOCH - RAUS_E - 0.05, e: sanft}, {t: LOCH - 0.1, k: K_OEFF, d: 0.28, e: ein}, {t: LOCH + 0.175, k: K_LOCH, d: 0.01}, {t: LOCH + 0.21, k: K_LOCH2, d: KOPF - LOCH - 0.23, e: sanft}, {t: KOPF - 0.02, k: K_KOPF, d: 0.66}, {t: KOPF + 0.68, k: K_KOPF2, d: WAND - KOPF - 0.3, e: sanft}, {t: WAND_E + 0.1, k: K_HOOK, d: 0.01}];
// ---------- Rollen (nach T9 läuft t negativ auf den Loop zu) ----------
const Z = (x: number) => x - LT;
const mundW = (t: number) => (mund(t - 0.066) + mund(t - 0.033) + mund(t) + mund(t + 0.033) + mund(t + 0.066)) / 5;
const redet = (t: number, a: number, e: number) => mundW(t) * seg(t, a - 0.05, a + 0.1, lin) * (1 - seg(t, e, e + 0.15, lin));
const wiege = (t: number) => 30 * Math.sin((t - NEIN - 0.26) * 4.6) * seg(t, NEIN + 0.26, NEIN + 0.6, lin) * (1 - seg(t, T9 - 0.34, T9 - 0.04, lin));
const SCHNITT = WAND_E + 0.12; // der große Krug deckt alles zu, darunter wechselt die Haltung
const DU_R: Rolle = {k: 3,
  r: [{t: -99, a: 'krug', dy: -14}, {t: Z(T9) + 0.02, a: 'trinkt', d: 0.72}, {t: Z(TLA) + 0.16, a: 'krug', d: 0.86}, {t: DREI - 0.3, a: 'krug', dy: -58, d: 0.6}, {t: PAAR, a: 'krug', dx: 14, dy: 10, d: 0.9}, {t: RAUS - 0.2, a: 'krugRaus', dx: -34, dy: 60, d: 0.01}, {t: PROST - 0.6, a: 'krugRaus', d: 0.6}, {t: PROST + 0.3, a: 'krugRaus', dx: -14, dy: -26, d: 0.8}, {t: LOCH + 0.18, a: 'ruhe', d: 0.01}, {t: WASSER - 0.42, a: 'wasser', dx: 34, d: 0.62}, {t: SCHNITT, a: 'krug', dy: -66, d: 0.01}, {t: T9 - 0.3, a: 'krug', dy: -14, d: 0.4}],
  l: [{t: -99, a: 'ruhe'}, {t: E.ich0 - 0.05, a: 'abwehr', dx: -26, d: 0.8}, {t: EINS - 0.24, a: 'ruhe', d: 0.9}, {t: KLEB1 - 0.62, a: 'klebt', dx: -14, d: 0.62}, {t: KLEB1 + 0.24, a: 'ruhe', d: 0.6}, {t: KLEB2 - 0.5, a: 'herz', dy: 18, dx: 20, d: 0.5}, {t: KLEB2 + 0.24, a: 'ruhe', d: 0.6}, {t: REIN - 0.05, a: 'ruhe', d: 0.9}, {t: E.weil6, a: 'ruhe'}, {t: E.dass6, a: 'schulterz', d: 0.8}, {t: SCHNITT, a: 'wasser', dy: -86, dx: 14, d: 0.01}, {t: T9 - 0.34, a: 'ruhe', d: 0.5}],
  x: [[-99, 0], [Z(T9) + 0.1, 0.05], [E.ich0, -0.2, 0.6], [E.drogen0, 0.15, 0.6], [EINS, -0.6, 0.55], [DREI - 0.25, 0.75, 0.5], [PAAR + 0.05, -0.85, 0.7], [KLEB1 + 0.34, -0.1, 0.5], [KLEB2 + 0.2, 0, 0.5], [RAUS - 0.2, 0.5, 0.01], [PROST + 0.35, 0, 0.6], [LOCH + 0.18, 0, 0.01], [KOPF + 0.1, -0.5, 0.6], [WASSER + 0.1, 0.55, 0.6], [GRAU + 0.3, 0, 0.5], [SCHNITT, 0, 0.01], [KREIS + 0.02, 0, 0.32]],
  y: [[-99, 0], [Z(T9) + 0.1, -0.5, 0.6], [Z(TLA) + 0.2, 0, 0.7], [0.14, -1, 0.34], [MIT + 0.02, 0, 0.6], [EINS, 0.75, 0.55], [DREI - 0.2, 0.2, 0.5], [PAAR, 0.1], [KLEB2 - 0.3, 0.6, 0.5], [KLEB2 + 0.2, 0, 0.5], [LOCH + 0.18, 0.35, 0.01], [E.tust5, 0.1, 0.6], [KOPF + 0.1, 0.1], [WASSER, 0.7, 0.45], [GRAU + 0.2, 0.2], [SCHNITT, 0, 0.01], [KREIS + 0.02, 0, 0.32]],
  roll: [[-99, 0], [E.ich0, -4], [E.drogen0, 3], [EINS, -5], [DREI - 0.2, 5], [PAAR + 0.1, -5, 1], [KLEB1 + 0.4, 3], [KLEB2 + 0.1, -5], [E.schaffst8, 4], [RAUS - 0.2, 4, 0.01], [PROST, -5, 0.8], [LOCH + 0.18, -3, 0.01], [E.tust5, 5], [KOPF - 0.1, 0, 0.6], [WASSER, 5], [GRAU, -6, 1], [SCHNITT, 0, 0.01], [KREIS + 0.02, 0, 0.32]],
  biegen: [[-99, 0], [E.ich0, -2], [E.drogen0, 1.5], [EINS, 0], [PAAR + 0.1, -5, 1], [KLEB1 + 0.4, 1.4, 0.9], [RAUS - 0.2, 0, 0.01], [PROST - 0.4, 3, 0.7], [WASSER, -1], [SCHNITT, 0, 0.01], [KREIS + 0.02, 0, 0.32]],
  duck: [[-99, 0], [0.3, 26, 0.3], [MIT, 0, 0.7], [GRAU, 30, 1], [SCHNITT, 0, 0.01]], heb: [[-99, 0], [0.3, 0.6, 0.3], [MIT, 0], [KLEB2, 0.5, 0.5], [REIN, 0], [E.dass6, 0.8], [GRAU, 0]],
  miene: [[-99, 'stolz'], [Z(T9) + 0.1, 'zu', 0.4], [Z(TLA) + 0.3, 'stolz', 0.5], [0.12, 'ertappt', 0.24], [MIT + 0.02, 'genervt', 0.35], [E.ich0 - 0.02, 'stolz', 0.4], [EINS, 'ertappt', 0.4], [DREI - 0.1, 'grinst', 0.4], [PAAR + 0.2, 'ernst', 0.5], [KLEB1 + 0.1, 'stolz', 0.5], [KLEB2 - 0.05, 'grinst', 0.4], [E.schaffst8 - 0.1, 'ernst', 0.5], [JA_F, 'denkt', 0.4], [RAUS - 0.2, 'froh', 0.01], [PROST - 0.1, 'lacht', 0.4], [LOCH + 0.18, 'ernst', 0.01], [E.tust5 + 0.1, 'denkt', 0.5], [E.angst6 - 0.1, 'angst', 0.4], [WASSER, 'sorge', 0.4], [GRAU + 0.1, 'traurig', 0.5], [SCHNITT, 'ruhig', 0.01], [KREIS - 0.02, 'stolz', 0.4]], blink: [E.drogen0 + 0.5, KLEB1 + 0.5, E.das5 + 0.3]};
// der Typ neben dir: wach, freundlich, trinkt Wasser
const TYP_R: Rolle = {k: 7, r: [{t: -99, a: 'ruhe'}, {t: REIN, a: 'ruhe', d: 0.9}], l: [{t: -99, a: 'wasser', dx: 46, dy: 6}, {t: PROST - 0.7, a: 'wasser', dy: -90, d: 0.7}, {t: LOCH + 0.18, a: 'wasser', d: 0.01}],
  x: [[-99, 0.7], [KLEB1 - 0.3, 0.85, 0.5], [KLEB1 + 0.1, 0.2, 0.45], [KLEB2, 0.75, 0.6], [RAUS, 0.7], [E.dass6 - 0.1, -1, 0.7]], y: [[-99, 0], [KLEB1 + 0.1, 0.95, 0.4], [KLEB2, 0, 0.6]], roll: [[-99, 3], [KLEB1 + 0.1, -5, 0.6], [KLEB2, 5, 0.9], [E.dass6, -4]], biegen: [[-99, 0], [KLEB1 - 0.02, -4, 0.35], [KLEB1 + 0.4, 1, 0.9], [E.dass6 - 0.1, -4]], miene: [[-99, 'froh'], [KLEB1, 'ertappt', 0.22], [KLEB2, 'denkt', 0.5], [RAUS, 'froh', 0.1], [PROST, 'lacht', 0.4], [KOPF, 'genervt', 0.3]], blink: [KLEB1 + 0.3]};
const SIE_R: Rolle = {k: 5, l: [{t: -99, a: 'krugRaus', dx: -150, dy: 50}, {t: PROST - 0.6, a: 'krugRaus', dy: 4, d: 0.6}, {t: PROST + 0.2, a: 'krugRaus', dx: -44, dy: 26, d: 0.8}, {t: LOCH + 0.18, a: 'ruhe', d: 0.01}], r: [{t: -99, a: 'ruhe'}], x: [[-99, -0.7], [E.dass6 + 0.1, 1, 0.7]], y: [[-99, 0]], roll: [[-99, -4], [PROST, 5, 0.8], [E.dass6, 4]], biegen: [[-99, 0], [PROST - 0.4, -4, 0.7], [PROST + 0.5, 0], [E.dass6, 5]], miene: [[-99, 'froh'], [PROST - 0.1, 'lacht', 0.4], [KOPF, 'genervt', 0.3]]};
const RAKETEN: Rakete[] = [{t: -0.42, x: 716, y: 470, r: 150}, {t: PAAR + 0.35, x: -30, y: 330, r: 190}, {t: KLEB1 + 0.1, x: 560, y: 260, r: 170}, {t: KLEB2, x: 200, y: 200, r: 180}, {t: RAUS + 0.1, x: 880, y: 330, r: 200}, {t: PROST, x: 560, y: 180, r: 260, n: 18}, {t: PROST + 0.35, x: 220, y: 300, r: 190}, {t: PROST + 0.6, x: 820, y: 240, r: 200}, {t: E.ohne8, x: 716, y: 420, r: 150}, {t: Z(FEED_E), x: 700, y: 430, r: 150}];
const VOLL = 0.95, istProst = (t: number) => t > RAUS - 0.21 && t < LOCH + 0.18, hand = (t: number): Pt => [istProst(t) ? 163 : -163, 0]; // beim Anstoßen zeigt das Glas nach außen, der Henkel zu dir
const lauf = (t: number, a: number, von: number, bis: number, d = 0.9) => mix(von, bis, seg(t, a, a + d, sanft));
const duBei = (tt: number): Haltung => { const t = tt >= T9 ? tt - LT : tt, w = tt >= T9 ? tt - LT : tt, m = Math.max(redet(tt, E.ich0, E.drogen0 + 0.6), redet(tt, E.trinkst4, LOCH - 0.1), redet(tt, E.ehrlich8, E.nein8 + 0.5), 0), q = spiel(DU_R, t, w, {mund: m}), g = tt < T9 ? wiege(tt) / 1.65 : 0; return g ? {...q, l: {...q.l, h: [q.l.h[0], q.l.h[1] + g]}, r: {...q.r, h: [q.r.h[0], q.r.h[1] - g]}} : q; };
const kipp = (tt: number) => { const t = tt >= T9 ? tt - LT : tt, trinkt = seg(t, Z(T9) + 0.3, Z(T9) + 0.75) * (1 - seg(t, Z(TLA) + 0.16, Z(TLA) + 0.7)); return 1.6 * Math.sin((tt >= T9 ? t : tt) * 1.7) - 9 * trinkt; };
const stossen = (t: number, a: number) => (t > a ? Math.exp(-(t - a) * 5) * Math.sin((t - a) * 24) : 0);
// Lage des Krugs in deiner Hand im Bild: Mitte und Breite
const krugBild = (tt: number): {c: Pt; b: number} => { const t = tt >= T9 ? tt - LT : tt, q = duBei(tt), k = kamBei(KAMS, t); return {c: insBild(k, [DU.x + DU.s * (q.r.h[0] + hand(t)[0]), TH + DU.s * q.r.h[1]]), b: 176 * DU.s * k.z}; };
const Zahl: React.FC<{z: string; t: number; a: number; c?: string; fs?: number}> = ({z, t, a, c = K, fs = 128}) => t < a ? null : <text y={52} transform={`scale(${n2(knall(t, a))})`} fontFamily={F.sans} fontWeight={800} fontSize={fs} textAnchor="middle" fill={c} stroke={P} strokeWidth={14} strokeLinejoin="round" paintOrder="stroke">{z}</text>;
const PartySz: React.FC<{t: number; k?: Kam}> = ({t: tt, k: kx}) => {
  const t = tt >= T9 ? tt - LT : tt, w = tt >= T9 ? tt - LT : tt, k = kx ?? zoomUm(kamBei(KAMS, t), [500, 800], schlag(t, FRESSE, 0.03) * schlag(t, PROST, 0.045));
  const du = duBei(tt), kopf = t >= LOCH + 0.18 && t < SCHNITT, prost = istProst(t), typX = t > SCHNITT ? -560 : kopf ? lauf(t, E.dass6 + 0.02, 76, -560, 1.4) : t > REIN_E ? -20 : lauf(t, PAAR - 0.1, -190, 46, 0.85), sieX = kopf ? lauf(t, E.dass6 + 0.14, 800, 1400, 1.4) : 1352;
  const typ = spiel(TYP_R, t, w), sie = spiel(SIE_R, t, w), zieht = (a: number) => (kopf && t > a ? 9 * Math.abs(Math.sin((t - a) * 7)) : 0), grau = kopf ? seg(t, GRAU, GRAU + 0.75, io) : 0;
  const voll = VOLL, bart = tt >= T9 ? seg(t, Z(TLA), Z(TLA) + 0.1) : t < REIN_E ? 1 - 0.35 * seg(t, PAAR, REIN) : 0, tropf = (() => { const u = (t - 0.5) / 0.9; return u > 0 && u < 1 ? u : 0; })();
  const druck = prost ? <text y={52} fontFamily={F.sans} fontWeight={800} fontSize={PRF} letterSpacing={-3} textAnchor="middle" fill={K}>120</text> : t > DREI - 0.01 && t < REIN_E ? <Zahl z="3" t={t} a={DREI} c={R} fs={150} /> : tt > SCHNITT && tt < T9 + 0.4 ? <text x={DRX} y={DRY} fontFamily={F.sans} fontWeight={800} fontSize={DRF} letterSpacing={-1.35} textAnchor="middle" fill={K} opacity={n2(1 - seg(tt, T9, T9 + 0.3))}>DROGE</text> : null;
  const krug = <g transform={`translate(${hand(t)[0]} 0)`}><Krug t={w} sp={prost ? -1 : 1} voll={voll} kipp={kipp(tt) + 5 * stossen(t, PROST)} schwapp={11 * stossen(t, FRESSE) + 9 * stossen(t, PROST) + 1.5 * Math.sin(w * 2.4)} ueber={prost || (t > SCHNITT && tt < T9) ? 0.16 : tt >= T9 ? mix(0.16, 0.86, seg(tt, T9, T9 + 0.5)) + 0.08 * Math.sin(w * 1.3) * seg(tt, T9, T9 + 0.5) : 0.86 + 0.08 * Math.sin(w * 1.3)} druck={druck} /></g>;
  const glas = (sp: 1 | -1, s = 0.9) => <g transform={`translate(${34 * sp} 6)`}><Wasserglas t={w} s={s} kipp={2 * Math.sin(w * 1.8)} /></g>;
  const haelt = (q: Haltung) => ({r: kopf ? <g transform="translate(-34 6)"><Wasserglas t={w} /></g> : krug, l: t > SCHNITT && tt < T9 + 0.35 || (tt >= T9 && t < Z(T9) + 0.35) ? glas(1) : undefined});
  const klebt = <g transform={`translate(${n2(-14 + 3 * Math.sin(w * 1.2))} -108) rotate(-3) scale(${n2(t < KLEB2 ? 0 : knall(t, KLEB2))})`}><Aufkleber wort="GESELLIG" s={0.9} /></g>, b1 = seg(t, KLEB1 - 0.62, KLEB1, io), klapp = (i: number) => 7 * Math.abs(stossen(t, FRESSE)) * (i ? 1 : 0.7);
  const linkeHand: Pt = [DU.x + DU.s * (du.l.h[0] - 40), TH + DU.s * du.l.h[1]], ziel: Pt = [typX + 6, TH - 112];
  return <AbsoluteFill style={{background: P}}><Svg><KamG k={k}>
    <SilvesterRaum t={t} w={w} raketen={RAKETEN} />
    {typX > -540 && <Figur wer="kumpel" x={typX} y={TH + zieht(E.dass6)} s={1.04} q={typ} halt={{l: glas(1)}} zwischen={t >= KLEB1 && t < SCHNITT ? <g transform={`translate(-6 -108) rotate(4) scale(${n2(knall(t, KLEB1))})`}><Aufkleber wort="SÜCHTIG" s={0.96} /></g> : undefined} />}
    {(prost || kopf) && sieX < 1390 && <Figur wer="fremd" x={sieX} y={TH + zieht(E.dass6 + 0.14)} s={1.06} q={sie} halt={{l: kopf ? undefined : <g transform="translate(-163 0)"><Krug t={w + 2} voll={0.86} k={3} kipp={-5 * stossen(t, PROST)} schwapp={-8 * stossen(t, PROST)} /></g>}} />}
    {b1 > 0 && t < KLEB1 && <g transform={`translate(${n2(mix(linkeHand[0], ziel[0], b1 ** 2))} ${n2(mix(linkeHand[1], ziel[1], b1 ** 2))}) rotate(${n2(mix(-16, 4, b1))}) scale(${n2(mix(0.5, 1.1, b1))})`}><Aufkleber wort="SÜCHTIG" /></g>}
    <Figur wer="du" {...DU} y={TH} q={du} zwischen={t >= KLEB2 && t < LOCH + 0.18 ? klebt : undefined} lippe={bart > 0 ? <Schaumbart t={w} p={bart} tropf={tropf} /> : undefined} halt={haelt(du)} />
    {grau > 0 && <><clipPath id="grauC"><rect x={-200} y={TH - 640} width={1300} height={n2(700 * grau)} /></clipPath><g clipPath="url(#grauC)"><Figur wer="duGrau" {...DU} y={TH} q={du} halt={haelt(du)} /></g></>}
    <Tisch t={w} />
    {!kopf && !(t > REIN_E && t < SCHNITT) && [[272, 78, 0.8, 1], [404, 96, 0.84, 2]].map(([x, y, s, n], i) => <g key={i} transform={`translate(${n2(x + (t < REIN_E ? 760 * seg(t, PAAR + 0.02 - i * 0.05, PAAR + 0.86 - i * 0.05, sanft) : 0))} ${n2(TH + y - 122 * s - klapp(i))}) rotate(${n2((i ? 2.4 : -2.4) * stossen(t, FRESSE))})`}><Krug t={w} s={s} voll={0.05} schaum={0.9} k={i * 5} druck={tt < T9 && t < REIN_E ? <Zahl z={String(n)} t={t} a={i ? ZWEI : EINS} /> : null} /></g>)}
    <Spritzer t={t} a={FRESSE} x={DU.x + DU.s * 172} y={TH - 310} /><Spritzer t={t} a={PROST} x={DU.x + DU.s * 430} y={TH - 420} s={1.15} /><Schlag t={t} a={PROST} x={DU.x + DU.s * 431} y={TH - 300} r={130} l={90} n={10} c={P} />
  </KamG></Svg></AbsoluteFill>;
};

// =====================================================================================================
// IM BIER: 120 Menschen. Der Krug wird das Bild und das Bild wieder der Krug
// =====================================================================================================
const PRF = 92, DRF = 38, DRY = 6, DRX = -50 / 1120 * 176;
type Re = {c: Pt; b: number; h: number};
const VOLLBILD: Re = {c: [540, 960], b: 1120, h: 2000};
const alsRe = (t: number): Re => { const q = krugBild(t); return {c: q.c, b: q.b, h: q.b * 1.386}; };
const mixRe = (a: Re, b: Re, u: number): Re => ({c: mixP(a.c, b.c, u), b: mixZ(a.b, b.b, u), h: mixZ(a.h, b.h, u)});
const InKrug: React.FC<{re: Re; u: number; o?: number; children: React.ReactNode}> = ({re, u, o = 1, children}) => { const s = re.b / VOLLBILD.b, r = 30 * s * 3; return <AbsoluteFill style={{opacity: o}}><div style={{position: 'absolute', left: re.c[0] - re.b / 2, top: re.c[1] - re.h / 2, width: re.b, height: re.h, overflow: 'hidden', borderRadius: n2(r), boxShadow: u > 0.985 ? undefined : `0 0 0 ${n2(mix(11, 26, u))}px ${K}`}}><div style={{position: 'absolute', left: re.b / 2, top: re.h / 2, width: 0, height: 0, transform: `scale(${s.toFixed(5)})`}}><svg width={1080} height={1920} style={{position: 'absolute', left: -540, top: -960, overflow: 'visible'}}>{children}</svg></div></div></AbsoluteFill>; };
const Hundert: React.FC<{t: number}> = ({t}) => { const a = auf(E.hundertzwanzig3), u = seg(t, RAUS, RAUS_E, weich), zi = krugBild(t), z = kamBei(KAMS, t).z, von: [number, number, number] = [598, 452, 330], bis: [number, number, number] = [zi.c[0], zi.c[1] + 52 * DU.s * z, PRF * DU.s * z], q = von.map((v, i) => (i === 2 ? mixZ(v, bis[i], u) : mix(v, bis[i], u))), weg = 1 - seg(t, RAUS - 0.02, RAUS + 0.16), T: React.FC<{x: number; y: number; fs: number; a: number; e?: number; anker?: 'start' | 'middle'; children: string}> = ({x, y, fs, a: an, e = 99, anker = 'middle', children}) => t < an - 0.02 || t >= e ? null : <text transform={`translate(${x} ${y}) scale(${n2(knall(t, an - 0.02))})`} fontSize={fs} letterSpacing={-fs * 0.035} textAnchor={anker} opacity={weg}>{children}</text>;
  return <Svg><g fontFamily={F.sans} fontWeight={800} fill={K}><T x={196} y={452} fs={96} a={E.rund3}>RUND</T><T x={500} y={606} fs={128} a={E.menschen3} e={TAG}>TOTE</T><T x={500} y={606} fs={128} a={TAG}>JEDEN TAG</T>
    {t >= a && t < RAUS_E && <text transform={`translate(${n2(q[0])} ${n2(q[1])}) scale(${n2(knall(t, a))})`} fontSize={n2(q[2])} letterSpacing={n2(-q[2] * 0.033)} textAnchor="middle">120</text>}</g>
    {t > a + 0.2 && <text x={500} y={1476} fontFamily={F.sans} fontSize={30} fontWeight={600} fill={K} opacity={0.75 * weg} textAnchor="middle">Schätzung, DHS Jahrbuch Sucht 2026</text>}</Svg>; };
const BierSz: React.FC<{t: number}> = ({t}) => { const u = t < REIN_E ? seg(t, REIN, REIN_E, weich) : 1 - seg(t, RAUS, RAUS_E, weich), neu = t >= TAG, aus2 = neu ? seg(t, TAG + 0.42, TAG + 1.15, lin) : seg(t, TOD, TOD_E, lin), da = neu ? 0.6 + 0.4 * seg(t, TAG, TAG + 0.3, aus) : 1; return <AbsoluteFill><PartySz t={t} /><InKrug re={mixRe(alsRe(t), VOLLBILD, u)} u={u} o={Math.min(seg(t, REIN, REIN + 0.14, lin), 1 - seg(t, RAUS_E - 0.13, RAUS_E, lin))}><g opacity={1}><BierInnen t={t} aus={aus2} da={da * (1 - seg(t, RAUS, RAUS + 0.2))} /></g></InKrug></AbsoluteFill>; };

// =====================================================================================================
// VOM BODEN DES KRUGS: du schaust hinein. Dann geht das Loch auf, dahinter ist die Party in deinem Kopf
// =====================================================================================================
const LC: Pt = [500, 880];
const LochSz: React.FC<{t: number}> = ({t}) => { const auf1 = seg(t, LOCH + 0.19, LOCH_E + 0.2, aus), offen = seg(t, KOPF, KOPF_E, io), r = t < KOPF ? mix(0, 338, auf1) + 4 * Math.sin(t * 1.6) : mix(338, 1420, offen);
  return <AbsoluteFill style={{background: '#17140F'}}><PartySz t={t} /><Svg>{r > 1 ? <Krugloch t={t} c={LC} r={r} /> : <rect x={-60} y={-60} width={1200} height={2040} fill="#17140F" />}</Svg></AbsoluteFill>; };
const OeffSz: React.FC<{t: number}> = ({t}) => { const u = seg(t, LOCH - 0.1, LOCH + 0.16, ein), k = kamBei(KAMS, t), c = insBild(k, OEFF), rx = mix(80 * DU.s * k.z * seg(t, LOCH - 0.1, LOCH - 0.02, aus), 1700, u), ry = rx * mix(0.2, 1, Math.min(1, u * 1.6)); return <AbsoluteFill><PartySz t={t} /><Svg><ellipse cx={n2(c[0])} cy={n2(c[1])} rx={n2(rx)} ry={n2(ry)} fill="#17140F" stroke={P} strokeWidth={n2(mix(6, 17, Math.min(1, u * 3)))} /></Svg></AbsoluteFill>; };

// =====================================================================================================
// DER KRUG GROSS VOR DER KAMERA: FEIERN wird abgezogen, darunter steht DROGE
// =====================================================================================================
const WandSz: React.FC<{t: number}> = ({t}) => { const rein = seg(t, WAND, WAND_E, (x) => mix(io(x), aus(x), 0.5)), u = 1 - seg(t, HER, HER_E, weich), basis = mixRe(alsRe(t), VOLLBILD, u), re: Re = t < WAND_E ? {...VOLLBILD, c: [540 + 1240 * (1 - rein), 960]} : basis, p = seg(t, ZIEH, DROGE + 0.08, (x) => mix(x, io(x), 0.6)), fall = Math.max(0, t - DROGE - 0.02), kl = t < FEIERN ? 0 : knall(t, FEIERN);
  return <AbsoluteFill><PartySz t={t} /><InKrug re={re} u={t < WAND_E ? 0.98 : u} o={1 - seg(t, HER_E - 0.13, HER_E, lin)}><KrugWand t={t} druck={<text transform={`translate(490 ${960 + DRY / 176 * VOLLBILD.b}) scale(${n2(t < DROGE ? 0.9 : Math.min(1, mix(0.9, 1, federSchwing(t - DROGE, 13, 22))))})`} fontFamily={F.sans} fontWeight={800} fontSize={n2(DRF / 176 * VOLLBILD.b)} letterSpacing={n2(-1.35 / 176 * VOLLBILD.b)} textAnchor="middle" fill={K} opacity={t >= ZIEH ? 1 : 0}>DROGE</text>}
    sticker={<>{fall < 0.6 && <g transform={`translate(${n2(490 - 500 * fall)} ${n2(912 + 200 * fall + 3600 * fall * fall)}) rotate(${n2(-3 - 80 * fall + 1.2 * Math.sin(t * 1.7))}) scale(${n2(mix(2.86, 3, seg(t, WAND_E, FEIERN, sanft)) * (t > FEIERN ? 1 + 0.05 * Math.exp(-(t - FEIERN) * 9) : 1))})`}><Abzieh p={Math.min(0.995, p)} kopf="DEIN KOPF NENNT ES" wort={kl > 0 ? 'FEIERN' : ''} wortS={kl} /></g>}</>} /></InKrug></AbsoluteFill>; };

// =====================================================================================================
// HANDY IN DEINER HAND: das Bild wird das Video, Folgen, Loop
// =====================================================================================================

const SC = POV_LINKS.screen, HS = 1.34, HANDY: Pt = [540, 900];
const SO: Pt = [HANDY[0] - (SC.w * HS) / 2, HANDY[1] - (SC.h * HS) / 2];
const KPT = SC.w / 390, H_PT = SC.h / KPT;
const KN_BILD: Pt = [SO[0] + 358 * KPT * HS, SO[1] + (H_PT - 330 + 22) * KPT * HS];
const K_KNOPF: Kam = umPunkt(KN_BILD, [748, 900], 1.36), K_VOLL: Kam = umPunkt(HANDY, [540, 960], 1084 / (SC.w * HS));
const sVoll = 1080 / SC.w, sDeckt = SC.h / 1920;
const p9 = (t: number) => Math.min(seg(t, T9, FEED_E, weich), 1 - seg(t, TLA, TLE, weich));
const Video: React.FC<{t: number; bw: number; bh: number}> = ({t, bw, bh}) => { const s = mix(1 / sVoll, sDeckt, p9(t)) * (bw / SC.w); return <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: K}}>
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${n2(bw / 2 - 540 * s)}px, ${n2(bh / 2 - 960 * s)}px) scale(${s.toFixed(5)})`}}><PartySz t={t} /></div></div>; };
const Decke: React.FC<{t: number}> = ({t}) => <AbsoluteFill style={{background: '#DCD3C3'}}><Svg>{Array.from({length: 7}, (_, i) => <path key={i} d={`M ${-40 + i * 200} -40 C ${-70 + i * 200 + 16 * Math.sin(t + i)} 600 ${10 + i * 200} 1200 ${-40 + i * 200} 1980`} fill="none" stroke="#CDC2AF" strokeWidth={i % 2 ? 24 : 7} />)}{Array.from({length: 24}, (_, i) => <path key={i} transform={`translate(${60 + (i % 4) * 320 + (Math.floor(i / 4) % 2) * 160} ${120 + Math.floor(i / 4) * 330}) rotate(${n2(6 * Math.sin(t * 0.9 + i))}) scale(1.9)`} d="M 0 -20 L 5 -6 L 20 -6 L 8 3 L 13 18 L 0 9 L -13 18 L -8 3 L -20 -6 L -5 -6 Z" fill={P} />)}</Svg></AbsoluteFill>;
const Ende: React.FC<{t: number}> = ({t}) => {
  if (t >= TLE) return <PartySz t={t} />;
  const u = p9(t), n = 0, k = zoomUm(kamMix(kamMix(K_VOLL, RUHE, u), K_KNOPF, n), [748, 900], mix(1, 1.02, n * seg(t, TAP, WENDE, lin)));
  const dt = t - TAP, punkt = dt > -0.08 && dt < 0.4 ? {r: 30 + 22 * seg(dt, 0, 0.4, io), o: 0.38 * (dt < 0 ? (dt + 0.08) / 0.08 : 1 - seg(dt, 0.05, 0.4, io))} : null;
  const ui = t < TLA ? 1 - seg(t, T9 + 0.12, FEED_E - 0.04, io) : seg(t, TLA, TLA + 0.2, io), neig = (2.2 * Math.sin(Math.PI * seg(t, WENDE, TLA, sanft)) + 0.5 * Math.sin(t * 1.8) * n + 5 * Math.sin(Math.PI * seg(t, T9, FEED_E + 0.1))) * Math.min(1, u * 3), griff = Math.min(seg(t, T9 + 0.16, FEED_E + 0.02, aus), 1 - seg(t, TLA + 0.02, TLA + 0.3, ein));
  return <AbsoluteFill><Decke t={t} /><Kamera k={k}><div style={{position: 'absolute', inset: 0, transformOrigin: '540px 900px', transform: `rotate(${n2(neig)}deg)`}}>
    <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={t * FPS} insel greif={griff}><TikTokKommentare w={SC.w} h={SC.h} offen={0} thema="dunkel" insel={false} eigen folgen={dt >= 0 ? dt : undefined} kanal={KANAL.name} beschreibung="Schaffst du es ohne? #psychofalle" video={(bw, bh) => <div style={{position: 'relative', width: bw, height: bh}}><Video t={t} bw={bw} bh={bh} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(20,18,15,0) 58%, rgba(20,18,15,.72) 100%), linear-gradient(to right, rgba(20,18,15,0) 78%, rgba(20,18,15,.42) 100%), linear-gradient(to bottom, rgba(20,18,15,.78) 0%, rgba(20,18,15,.55) 9%, rgba(20,18,15,0) 20%)'}} /></div>} />
      {ui > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: SC.w, height: SC.h, opacity: ui}}><Video t={t} bw={SC.w} bh={SC.h} /></div>}</PovHandyLinks></div>
    {punkt && <div style={{position: 'absolute', left: KN_BILD[0] - punkt.r, top: KN_BILD[1] - punkt.r, width: punkt.r * 2, height: punkt.r * 2, borderRadius: '50%', background: '#FFFFFF', opacity: punkt.o}} />}
  </Kamera></AbsoluteFill>;
};

// ---------- Ablauf ----------
const Welt: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < REIN) return <PartySz t={t} />;
  if (t < RAUS_E) return <BierSz t={t} />;
  if (t < LOCH - 0.1) return <PartySz t={t} />;
  if (t < LOCH + 0.17) return <OeffSz t={t} />;
  if (t < KOPF_E) return <LochSz t={t} />;
  if (t < WAND) return <PartySz t={t} />;
  if (t < HER_E) return <WandSz t={t} />;
  if (t < T9) return <PartySz t={t} />;
  return <Ende t={t} />;
};

// ---------- Bildtexte ----------
const duMund = (tt: number): Pt => { const t = tt, m = mundOrt('du', spiel(DU_R, t, t)), b = insBild(kamBei(KAMS, t), [DU.x + m[0] * DU.s, TH + m[1] * DU.s]); return [b[0] + 124, b[1] - 34]; };
const BL = {x: 500, y: 325, b: 880, h: 290, fs: 110}, PLK = {x: 500, y0: 182, h: 286, b: 800}, MUND: Pt = [GES[0] + 124, GES[1] + 74];
const FRESSE_PX = 152, FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 30;
const blasenPfad = (unten: number, h: number, zip: number, sp: Pt) => {
  const l = BL.x - BL.b / 2, re = BL.x + BL.b / 2, r = Math.min(84, h / 2), o = unten - h, mx = 640, hw = 42;
  const tx = mix(mx, sp[0], zip), ty = mix(unten, sp[1], zip), dy = ty - unten;
  const zipfel = zip < 0.06 ? '' : `H ${mx + hw} Q ${n2(mx + hw - 10 * zip)} ${n2(unten + dy * 0.6)} ${n2(tx)} ${n2(ty)} Q ${n2(mx - hw + 18 * zip)} ${n2(unten + dy * 0.52)} ${mx - hw} ${n2(unten)} `;
  return `M ${l + r} ${n2(o)} H ${re - r} Q ${re} ${n2(o)} ${re} ${n2(o + r)} V ${n2(unten - r)} Q ${re} ${n2(unten)} ${re - r} ${n2(unten)} ${zipfel}H ${l + r} Q ${l} ${n2(unten)} ${l} ${n2(unten - r)} V ${n2(o + r)} Q ${l} ${n2(o)} ${l + r} ${n2(o)} Z`;
};
const huepf = (t: number, a: number) => 1 + 0.07 * Math.sin(Math.PI * cl((t - a) / 0.2));
const Blase: React.FC<{t?: number; h?: number; s?: number; zip?: number; sp?: Pt}> = ({t = -1, h = BL.h, s = 1, zip = 1, sp = MUND}) => {
  const u = h / BL.h, unten = BL.y + BL.h / 2 + 26 * (1 - Math.min(1, u)), pf = blasenPfad(unten, h, zip, sp);
  const W: React.FC<{a: number; last?: boolean; children: React.ReactNode}> = ({a, last, children}) => <span style={{display: 'inline-block', fontSize: BL.fs, letterSpacing: -3, color: K, marginRight: last ? 0 : BL.fs * 0.22, transform: `scale(${huepf(t, a).toFixed(4)})`, transformOrigin: '50% 60%'}}>{children}</span>;
  return <div style={{position: 'absolute', inset: 0, transformOrigin: `${n2(sp[0])}px ${n2(sp[1])}px`, transform: `scale(${s.toFixed(4)})`}}>
    <Svg><path d={pf} fill={P} stroke={K} strokeWidth={6} strokeLinejoin="round" /><Ink d={pf} size={8} color={K} seed="blase" /></Svg>
    {u > 0.24 && <div style={{position: 'absolute', inset: 0, transformOrigin: `${BL.x}px ${BL.y + BL.h / 2}px`, transform: `translateY(${n2(unten - BL.y - BL.h / 2)}px) scaleY(${u.toFixed(4)})`}}>
      <Zeile x={BL.x - 440} y={BL.y - 118}><W a={E.ich0}>ICH</W><W a={E.nehm0} last>NEHM</W></Zeile><Zeile x={BL.x - 440} y={BL.y + 0}><W a={E.keine0}>KEINE</W><W a={E.drogen0} last>DROGEN.</W></Zeile></div>}
  </div>;
};
const Hook: React.FC<{t: number}> = ({t}) => {
  const LANDE = FRESSE - 3 / FPS, AUFA = MIT + 0.12, fall = seg(t, 3 / FPS, LANDE, ein), weg = seg(t, MIT, MIT + 0.22, ein), strich = seg(t, FRESSE, FRESSE + 0.3, aus);
  const h = t < AUFA ? Math.max(40, Math.min(BL.h, BL.y + BL.h / 2 + 8 - (PLK.y0 + PLK.h - 640 * (1 - fall)))) : Math.max(40, mix(40, BL.h, federSchwing(t - AUFA, 9, 17)));
  const zip = t < AUFA ? 1 - seg(t, LANDE - 0.1, LANDE, io) : seg(t, AUFA + 0.04, AUFA + 0.26, aus), zu = seg(t, PAAR - 0.12, PAAR + 0.06, ein);
  const zuck = 1 + 0.035 * Math.sin(Math.PI * cl(t / 0.17));
  return <>
    {zu < 1 && <Blase t={t} h={h} s={zu > 0 ? 1 - zu : zuck} zip={zip} sp={duMund(t)} />}
    {fall > 0 && weg < 1 && <div style={{position: 'absolute', inset: 0, transformOrigin: '510px 400px', transform: `translateY(${n2(-640 * (1 - fall) - 700 * weg)}px) rotate(${n2(-1.4 + 2.6 * (1 - fall) + 6 * weg)}deg) scale(${schlag(t, FRESSE, 0.05).toFixed(4)})`}}>
      <Svg><path d={`M ${PLK.x - 250} ${PLK.y0 + 6} V -900 M ${PLK.x + 250} ${PLK.y0 + 6} V -900`} stroke={K} strokeWidth={7} /><rect x={PLK.x - PLK.b / 2} y={PLK.y0} width={PLK.b} height={PLK.h} rx={22} fill={P} stroke={K} strokeWidth={9} /></Svg>
      <Zeile y={PLK.y0 + 22}><span style={{fontSize: 88, letterSpacing: -2, color: K}}>HALT DEINE</span></Zeile>
      <Zeile y={PLK.y0 + 100}>{t >= FRESSE && <span style={{display: 'inline-block', fontSize: FRESSE_PX, letterSpacing: -6, color: K, transform: `scale(${knall(t, FRESSE - 0.05).toFixed(4)})`, transformOrigin: '50% 70%'}}>FRESSE</span>}</Zeile>
      <Rot d={rotStrichPfad({x: 510 - FRESSE_W / 2, y: PLK.y0 + 100 + 0.865 * FRESSE_PX + 2, w: FRESSE_W, h: 30}, 'hk', 0.03)} p={strich} size={17} seed="hk" />
    </div>}
  </>;
};
const Knopf: React.FC<{x: number; b: number; an: number; t: number; dy?: number; children: string}> = ({x, b, an, t, dy = 0, children}) => t < an ? null : <div style={{position: 'absolute', left: x, top: n2(392 + dy + 170 * (1 - feder(t - an, 2.8, 0.6))), width: b, height: 190, borderRadius: 95, background: P, border: `9px solid ${K}`, boxSizing: 'border-box', textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 138, lineHeight: '168px', letterSpacing: -5, color: K, transform: `scale(${knall(t, an).toFixed(4)}) rotate(${n2(1.4 * Math.sin(t * 3 + x))}deg)`}}>{children}</div>;
// Trinkspruch in deiner Blase
const Spruch: React.FC<{t: number}> = ({t}) => { const a = E.auf4 - 0.12, weg = seg(t, LOCH - 0.2, LOCH - 0.02, ein); if (t < a || weg >= 1) return null; const m = mundOrt('du', duBei(t)), b = insBild(kamBei(KAMS, t), [DU.x + m[0] * DU.s, TH + m[1] * DU.s]), sp: Pt = [b[0] + 92, b[1] - 40], g = federSchwing(t - a, 9, 14) * (1 - weg), W: React.FC<{an: number; children: string}> = ({an, children}) => <span style={{display: 'inline-block', marginRight: 24, opacity: t >= an - 0.03 ? 1 : 0.22, transform: `scale(${(t >= an - 0.03 ? knall(t, an - 0.03) : 1).toFixed(4)})`}}>{children}</span>, Z2: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => <Zeile x={60} b={880} y={y}><span style={{fontSize: 104, letterSpacing: -4, color: K, marginRight: -24}}>{children}</span></Zeile>;
  return <div style={{position: 'absolute', inset: 0, transformOrigin: `${n2(sp[0])}px ${n2(sp[1])}px`, transform: `scale(${Math.max(0.02, g).toFixed(4)})`}}><Svg><path d={`M 160 172 H 840 Q 920 172 920 252 V 476 Q 920 556 840 556 H 560 Q 540 ${n2(mix(556, sp[1], 0.6))} ${n2(sp[0])} ${n2(sp[1])} Q 470 ${n2(mix(556, sp[1], 0.5))} 470 556 H 160 Q 80 556 80 476 V 252 Q 80 172 160 172 Z`} fill={P} stroke={K} strokeWidth={9} strokeLinejoin="round" /></Svg>
    <Z2 y={196}><W an={E.auf4}>AUF</W><W an={E.ein4}>EIN</W></Z2><Z2 y={312}><W an={E.gesundes4}>GESUNDES</W></Z2><Z2 y={428}><W an={E.neues4}>NEUES</W><W an={E.jahr4}>JAHR!</W></Z2></div>; };
// Rotstift: nur in deinem Kopf
const RAHMEN = 'M 96 170 C 330 128 720 138 952 160 C 1004 420 988 1160 966 1512 C 700 1552 300 1546 78 1520 C 44 1180 50 460 96 170 Z';
const ImKopf: React.FC<{t: number}> = ({t}) => { const o = 1 - seg(t, WAND - 0.12, WAND + 0.02), a = GRAU + 0.03, fs = 760 / textBreite('LANGWEILIG?', 1, 800); return <div style={{position: 'absolute', inset: 0, opacity: o}}><Svg><Stift d={RAHMEN} p={seg(t, KOPF + 0.12, KOPF + 0.75, io)} w={13} t={t} /></Svg>{t >= a && <><Zeile x={60} b={900} y={250}><span style={{display: 'inline-block', fontSize: fs, letterSpacing: -4, color: R, padding: '14px 26px 18px', background: P, borderRadius: 24, transform: `rotate(-2deg) scale(${knall(t, a).toFixed(4)})`}}>LANGWEILIG?</span></Zeile></>}</div>; };
// Die Zuschauerfrage, früh und groß: Schild mit der Frage, darunter JA und NEIN
const FrueheFrage: React.FC<{t: number; y: number; ky: number; z: [string, string][][]}> = ({t, y, ky, z}) => { const a = E.ehrlich8 - 0.05, weg = seg(t, FRAGE_WEG, FRAGE_WEG + 0.2, ein); if (t < a || weg >= 1) return null; const fs = Math.min(112, ...z.map((q) => 800 / textBreite(q.map((w) => w[0]).join(' '), 1, 800)));
  return <><div style={{position: 'absolute', left: 60, top: n2(y - 700 * weg), width: 900, height: n2(2 * fs * 1.1 + 62), background: P, border: `9px solid ${K}`, borderRadius: 40, boxSizing: 'border-box', transform: `scale(${Math.max(0.02, federSchwing(t - a, 9, 14)).toFixed(4)})`}}>{z.map((q, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: n2(20 + i * fs * 1.1), textAlign: 'center', whiteSpace: 'nowrap', fontFamily: F.sans, fontWeight: 800, fontSize: n2(fs), letterSpacing: -3, lineHeight: 1.1, color: K}}>{q.map(([w, k], j) => <span key={k} style={{display: 'inline-block', marginRight: j < q.length - 1 ? fs * 0.24 : 0, opacity: t >= E[k] - 0.03 ? 1 : 0.2, color: w.startsWith('ALKOHOL') && t >= E[k] - 0.03 ? R : K, transform: `scale(${(t >= E[k] - 0.03 ? knall(t, E[k] - 0.03) : 1).toFixed(4)})`}}>{w}</span>)}</div>)}</div>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2((ky > 500 ? 900 : -760) * weg)}px)`}}><Knopf x={70} b={300} an={JA_F} t={t} dy={ky}>JA</Knopf><Knopf x={530} b={400} an={NEIN_F} t={t} dy={ky}>NEIN</Knopf></div></>; };
const BildText: React.FC<{t: number}> = ({t}) => {
  if (t < PAAR + 0.08) return <Hook t={t} />;
  if (t > KLEB2 && t < REIN + 0.1) return <FrueheFrage t={t} y={176} ky={822} z={[[['SCHAFFST', 'schaffst8'], ['DU', 'du8'], ['SILVESTER', 'silvester8']], [['OHNE', 'ohne8'], ['ALKOHOL?', 'alkohol8']]]} />;
  if (t >= E.rund3 - 0.05 && t < RAUS_E) return <Hundert t={t} />;
  if (t >= RAUS_E && t < LOCH) return <Spruch t={t} />;
  if (t >= E.warum5 - 0.05 && t < KOPF + 0.1) { const o = seg(t, E.weil6 - 0.2, E.weil6, ein); return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-700 * o)}px)`}}>{([['WARUM', E.warum5, 262], ['TUST DU DAS?', E.tust5, 386]] as [string, number, number][]).map(([q, a, y]) => t >= a - 0.03 && <Zeile key={q} y={y}><span style={{display: 'inline-block', fontSize: 128, letterSpacing: -5, color: P, transform: `scale(${knall(t, a - 0.03).toFixed(4)})`}}>{q}</span></Zeile>)}</div>; }
  if (t >= KOPF + 0.1 && t < WAND + 0.2) return <ImKopf t={t} />;
  if (t >= JA - 0.2 && t < T9) return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-760 * seg(t, T9 - 0.2, T9 - 0.03, ein))}px)`}}><div style={{position: 'absolute', left: 50, top: 176, width: 900, height: 150, background: P, border: `9px solid ${K}`, borderRadius: 40, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', fontFamily: F.sans, fontWeight: 800, fontSize: 64, letterSpacing: -2.5, lineHeight: '130px', color: K}}>SILVESTER OHNE <span style={{color: R}}>ALKOHOL?</span></div><Knopf x={56} b={280} an={JA} t={t} dy={wiege(t)}>JA</Knopf><Knopf x={546} b={400} an={NEIN} t={t} dy={-wiege(t)}>NEIN</Knopf>
    <Rot d={rotKreisPfad({x: 20, y: 350, w: 960, h: 274}, 'jn', 40)} p={seg(t, KREIS, KREIS + KREIS_D, aus)} size={18} seed="jn" /></div>;
  if (t > MAL - 0.05) { const dt = t - MAL, g = mix(federSchwing(dt, 9, 13), 1, seg(t, LT - 0.35, LT - 0.12, io)); return dt <= 0 ? null : <Blase s={Math.max(0.02, t > LT - 0.1 ? 1 : g)} sp={duMund(t - LT)} />; }
  return null;
};

// ---------- Untertitel ----------
const NO_CAP = new Set([0, 5]);
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
const imBildwort = (w: Wd) => w.line === 8 || (w.line === 3 && w.start > E.jeden3 - 0.02) || (w.line === 4 && w.start > E.auf4 - 0.02);
const chunk = (ws: Wd[], max: number): Wd[][] => {
  const len = (a: Wd[]) => a.map((w) => w.text).join(' ').length;
  if (len(ws) <= max || ws.length < 2) return [ws];
  let best = 1, bs = 1e9;
  for (let k = 1; k < ws.length; k++) { const sc = Math.max(len(ws.slice(0, k)), len(ws.slice(k))) - (/[.,:!?“]$/.test(ws[k - 1].text) ? 12 : 0); if (sc < bs) { bs = sc; best = k; } }
  return [...chunk(ws.slice(0, best), max), ...chunk(ws.slice(best), max)];
};
const umbruch2 = (ws: Wd[], max: number): (Wd | null)[] => {
  const b = (a: Wd[]) => textBreite(a.map((w) => w.text).join(' '), 56, 600);
  if (b(ws) <= max) return ws;
  let best = 1, bs = 1e9;
  for (let k = 1; k < ws.length; k++) { const m = Math.max(b(ws.slice(0, k)), b(ws.slice(k))) - (/[.,:!?]$/.test(ws[k - 1].text) ? 60 : 0); if (m < bs) { bs = m; best = k; } }
  return [...ws.slice(0, best), null, ...ws.slice(best)];
};
const saetze = (ws: Wd[]): Wd[][] => ws.reduce<Wd[][]>((a, w, i) => { if (imBildwort(w)) { a.push([]); return a; } if (i && /[.:?]$/.test(ws[i - 1].text)) a.push([]); a[a.length - 1].push(w); return a; }, [[]]).filter((q) => q.length > 0);
const LINES = [...new Set(WORDS.map((w) => w.line))];
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : saetze(WORDS.filter((w) => w.line === li)).flatMap((q) => chunk(q, 38)).map((ws) => ({li, ws}))));
const BIS: Record<number, number> = {10: LT - 0.25, 8: E.ja8 - 0.05, 3: TAG - 0.02, 4: E.auf4 + 0.2};
const PLAK = new Set(LINES), DUNKEL_Z = new Set<number>();
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => c.ws[0].start - 0.08;
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1], weiter = next && next.li === c.li && next.ws[0].start - c.ws[c.ws.length - 1].end < 0.5;
  const ende = Math.min(c.ws[c.ws.length - 1].end + 0.32, BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const plakette = PLAK.has(c.li), [lx, lw] = c.li === 10 ? [mix(90, 210, seg(t, TLA, TLE, weich)), 600] : [100, 780], top = 1250;
  const zl = umbruch2(c.ws, lw - 48), zeilen = zl.reduce<Wd[][]>((a, w) => { if (w) a[a.length - 1].push(w); else a.push([]); return a; }, [[]]), breit = Math.min(lw, Math.ceil(Math.max(...zeilen.map((q) => textBreite(q.map((w) => w.text).join(' '), 56, 600))) + 92));
  const folge = idx > 0 && CHUNKS[idx - 1].li === c.li, o = plakette && folge ? (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1)) : plakette ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  const rein = plakette && !folge ? seg(t, ab(c), ab(c) + 0.1, aus) : 1, [an, noch] = DUNKEL_Z.has(c.li) ? [P, '#8E877C'] : [K, G];
  return <div style={{position: 'absolute', left: lx, width: lw, top, height: 170, display: 'flex', justifyContent: 'center', alignItems: plakette ? 'flex-start' : 'center', opacity: o}}>
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, whiteSpace: 'nowrap', width: breit, padding: plakette ? '10px 24px' : '10px 0px', boxSizing: 'border-box', background: plakette ? P : undefined, borderRadius: 24, clipPath: rein < 1 ? `inset(0 ${n2((1 - rein) * 100)}% 0 0 round 24px)` : undefined}}>
      {zl.map((w, k) => w === null ? <span key={k} style={{flexBasis: '100%', height: 0}} /> : <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? an : noch}}>{w.text.replace("'", '’')}</span>)}
    </div>
  </div>;
};
export const Drogen43: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, blur = BLUR.some(([a, b]) => t >= a && t < b), [dx, dy] = drift(Math.min(f, LOOP), LOOP);
  return (
    <AbsoluteFill style={{background: P}}>
      <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(1.01)`}}>
        <Weichzug an={blur} n={16}><Welt /></Weichzug>
        <BildText t={t} />
      </AbsoluteFill>
      <Untertitel t={t} />
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.06, mixBlendMode: 'multiply'}}>
        <svg width={1080} height={1920}><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#papier)" /></svg>
      </AbsoluteFill>
      <Audio src={staticFile('ep-drogen/mix.wav')} />
    </AbsoluteFill>
  );
};
export const DROGEN_ZEITEN = {JA_F, NEIN_F, FRESSE, EINS, ZWEI, DREI, PAAR, KLEB1, KLEB2, REIN, REIN_E, TOD, TOD_E, TAG, RAUS, RAUS_E, PROST, LOCH, LOCH_E, KOPF, KOPF_E, WASSER, GRAU, WAND, WAND_E, FEIERN, ZIEH, DROGE, HER, HER_E, JA, NEIN, KREIS, T9, TAP, WENDE, TLA, TLE, MAL, LT};
export const CoverDrogen: React.FC = () => { const z = (q: string) => <div style={{color: K}}>{q}</div>; return <AbsoluteFill style={{background: P}}>
  <Svg><g transform="translate(470 1270) rotate(-5) scale(2)"><Krug t={0} voll={0.95} ueber={0.9} /></g></Svg>
  <div style={{position: 'absolute', top: 310, width: 1080, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 10, color: G}}>PSYCHO-FALLE #16</div>
  <div style={{position: 'absolute', left: 40, width: 1000, top: 384, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 151, lineHeight: 1.05, letterSpacing: -7}}><div style={{color: R, marginBottom: 26}}>DU</div>{z('NENNST ES')}{z('FEIERN.')}</div>
  <Svg><Ink d="M 424 554 C 480 546 580 544 664 540" size={20} color={R} seed="cvt" /></Svg></AbsoluteFill>; };
