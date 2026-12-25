// Paket 41 "Ich hab keine Vorurteile.", Psycho-Falle #14 (25.12.2026), Gerüst nach Code40.tsx, CI 2.0, Köpfe aus ProfiKoepfe.tsx.
// Regel: Echtes ist schwarze Tusche. Was sich nur dein Kopf ausmalt, zieht der Rotstift. Der Täter sitzt hinter schwarzen Gittern, alle anderen nur hinter roten.
// Übergänge aus der Handlung: Witzblase wird Bild, das Auto fährt durch die Kamera, Blick in die Pupille und wieder heraus, Licht aus, Zelle wird Mandelstand, das Bild wird Video im Handy, das Video wird Frame 0.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-witz/timeline.json';
import MUNDWEG from '../public/ep-witz/mund.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW} from './components/SchonWelt';
import {TikTokKommentare, textBreite, KANAL} from './components/AppEcht';
import {PovHandyLinks, POV_LINKS} from './components/Erwachsene';
import {LenkradEinfach} from './components/FamilieFiguren';
import type {TischHaltung} from './components/FamilieFiguren';
import type {AusdruckReal} from './components/Realfiguren';
import {spiele, kopfFlach, Schlag, Tropfen, UMFASST, SPITZ, Weinglas, Gabel, feder, spur} from './components/Spiel';
import type {Rolle, ArmKey, Kn} from './components/Spiel';
import {Du41, Onkel, Cousine, Tante, Er, Wand, Schatten} from './components/WitzFiguren';
import type {WerWand} from './components/WitzFiguren';
import {Stube, Tafel, Essen, TH, Markt, AutoVornG, Geschenk, FRONT, Karte, StandHinten, StandVorn, THEKE, MandelTuete, TuetenDaumen, Stift, KinoMini} from './components/WitzWelt';
import type {AutoLage} from './components/WitzWelt';
import {Weichzug} from './components/Uebergaenge';
import {Kam, Pt, RUHE, Kamera, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag, umPunkt, insBild, zoomUm, drift} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
const E = tl.ev as Record<string, number>;
type Wd = {text: string; start: number; end: number; line: number};
const WORDS = tl.words as Wd[];
const FPS = 30;
export const WITZ_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LOOP = WITZ_FRAMES - 1; // dieser Frame ist Frame 0
const LT = LOOP / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS;
const auf = (s: number) => Math.floor(s * FPS) / FPS;
const lin = (x: number) => cl(x);
const weich = (u: number) => 0.5 * io(u) + 0.5 * sanft(u);
const kamMix = (a: Kam, b: Kam, u: number): Kam => ({cx: mix(a.cx, b.cx, u), cy: mix(a.cy, b.cy, u), z: mixZ(a.z, b.z, u)});
const n2 = (v: number) => +v.toFixed(2);
const lid = (t: number, ...ab: number[]) => ab.reduce((m, a) => Math.max(m, Math.sin(Math.PI * cl((t - a) / 0.2))), 0);
const takt = (t: number, ph: number, w = 3.4) => lid(((t + ph) % w + w) % w, w * 0.5);
// ---------- Zeitplan ----------
const FRESSE = auf(E.fresse0), MIT = E.mit0;
const WEIT = fr(E.z1 - 0.12), ZUM_ONKEL = fr(E.dein1 + 0.12), WITZ = E.witz1;
const BLASE_A = fr(E.z2 - 0.34), TAUCH1 = fr(E.z2 - 0.06), TAUCH1E = TAUCH1 + 12 / FPS, VORBEI = fr(E.auto2 - 0.02), VORBEI_M = VORBEI + 7 / FPS, VORBEI_E = VORBEI_M + 18 / FPS;
const STARR = fr(E.z2 + 2.12), ZURUECK = STARR + 4 / FPS, ZURUECK_E = ZURUECK + 11 / FPS;
const GR_T = fr(E.alle3 - 0.2), GR_C = fr(E.grinsen3 + 0.02), GR_D = fr(E.z4 - 0.36);
const AUGE1 = fr(E.weil4 - 0.06), AUGE1E = AUGE1 + 13 / FPS, KINO_A = AUGE1E - 0.02, KINO_E = E.ausgeht4 - 0.02, KNALL = fr(E.ausgeht4 + 0.04);
const LOESCH = fr(E.dabei5 + 0.12), LOESCH_E = E.passiert5 + 0.05, AUGE2 = fr(E.nur5 - 0.12), AUGE2E = AUGE2 + 13 / FPS;
const DUNKEL = fr(E.z6 - 0.2), NEWS = fr(E.z7 - 0.16), HELL = fr(E.dafuer8 + 0.02);
const KARTEN = [E.weil7 + 0.02, E.bilder7, E.den7 - 0.02, E.nachrichten7 + 0.22, E.kennst7 + 0.02].map(auf), ANGST = auf(E.angst7);
const T9W = fr(E.z9 - 0.3), T9WE = T9W + 9 / FPS, EINER = auf(E.einer9), RAUS = fr(E.wars9 + 0.12), HAFT = auf(E.verhaftet9), ALLE = auf(E.alle9);
const FREI = fr(E.z10 - 0.34), ZELLE = fr(E.z10 - 0.2), STAND = ZELLE + 16 / FPS, TUETE = fr(E.nur10 + 0.02), MANDELN = auf(E.gebrannte10);
const AUGE3 = fr(E.z11 - 0.42), AUGE3E = AUGE3 + 13 / FPS, JA = auf(E.ja11), NEIN = auf(E.nein11), KREIS = fr(E.nein11 + 0.36), KREIS_D = 0.26;
const T9 = fr(E.z12 - 0.28), FEED_E = T9 + 15 / FPS, TAP = fr(E.mir12 + 0.04), WENDE = fr(E.warum12), RUECK_E = WENDE + 26 / FPS;
const TLA = fr(E.z13 - 0.02), TLE = TLA + 15 / FPS, MAL = E.mal13;
const BLUR: [number, number][] = [[WEIT + 0.1, WEIT + 0.45], [TAUCH1 + 0.05, TAUCH1E], [VORBEI + 0.05, VORBEI_E - 0.25], [ZURUECK, ZURUECK_E], [GR_T + 0.05, GR_T + 0.33], [GR_C + 0.05, GR_C + 0.38], [GR_D + 0.05, GR_D + 0.33], [AUGE1 + 0.06, AUGE1E], [AUGE2, AUGE2E - 0.05], [T9W, T9WE - 0.02], [RAUS + 0.05, RAUS + 0.4], [ZELLE + 0.06, STAND - 0.2], [AUGE3, AUGE3E - 0.05], [T9 + 0.05, FEED_E - 0.08], [TLA + 0.08, TLE - 0.08]];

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
type Geste = {t: number; h: TischHaltung; d?: number};
const haltungBei = (gs: Geste[], t: number) => { let i = 0; while (i < gs.length - 1 && t >= gs[i + 1].t) i++; const g = gs[i], v = gs[Math.max(0, i - 1)]; const u = i ? cl((t - g.t) / (g.d ?? 0.3)) : 1; return {haltung: v.h, haltungNach: g.h, haltungT: u}; };
type Mimik = {t: number; a: AusdruckReal; d?: number};
const mimikBei = (gs: Mimik[], t: number) => { let i = 0; while (i < gs.length - 1 && t >= gs[i + 1].t) i++; const g = gs[i], v = gs[Math.max(0, i - 1)]; return {ausdruck: v.a, nach: g.a, uebergang: i ? cl((t - g.t) / (g.d ?? 0.24)) : 1}; };
type KamKey = {t: number; k: Kam; d: number; e?: (u: number) => number};
const kamBei = (ks: KamKey[], t: number): Kam => ks.reduce((k, q, i) => (i === 0 ? q.k : t <= q.t ? k : kamMix(k, q.k, seg(t, q.t, q.t + q.d, q.e ?? weich))), ks[0].k);

// =====================================================================================================
// STUBE (Zeile 0, 1, 3, 4, 5, 6 bis 8, 11, Video im Handy, 13)
// =====================================================================================================
const DU = {x: 420, s: 0.98, tisch: 418}, ONK = {x: 880, s: 0.92, tisch: 478}, TAN = {x: 1300, s: 0.88, tisch: 450}, COU = {x: 24, s: 0.92, tisch: 430};
const auge = (q: {x: number; s: number; tisch: number}): Pt => [q.x, TH - q.tisch * q.s];
const D: Pt = auge(DU), GES: Pt = [440, 850];
const K_HOOK = umPunkt(D, GES, 1.75), K_WEIT = umPunkt([655, 640], [540, 890], 0.69), K_ONK = umPunkt(auge(ONK), [590, 940], 1.5), K_ONK2 = umPunkt(auge(ONK), [590, 930], 1.62), K_TAN = umPunkt(auge(TAN), [520, 880], 1.75), K_COU = umPunkt(auge(COU), [500, 880], 1.75), K_DU = umPunkt(D, [500, 860], 1.95), K_DU2 = umPunkt(D, [500, 880], 2.25), K_NEWS = umPunkt(D, [500, 975], 1.34), K_RUHIG = umPunkt(D, [500, 900], 1.6);
const PUP: Pt = [D[0] - 34, D[1] + 1];
const KAMS: KamKey[] = [{t: -99, k: K_HOOK, d: 0}, {t: WEIT, k: K_WEIT, d: 0.62}, {t: ZUM_ONKEL, k: K_ONK, d: 0.72}, {t: ZUM_ONKEL + 0.7, k: K_ONK2, d: 4.8, e: sanft}, {t: GR_T, k: K_TAN, d: 0.4}, {t: GR_C, k: K_COU, d: 0.44}, {t: GR_D, k: K_DU, d: 0.4},
  {t: AUGE2E, k: K_DU, d: 0.01}, {t: DUNKEL, k: K_DU2, d: 1.3, e: sanft}, {t: NEWS - 0.12, k: K_NEWS, d: 0.5}, {t: ANGST - 0.1, k: umPunkt(D, [500, 985], 1.5), d: 0.5, e: aus}, {t: HELL, k: K_RUHIG, d: 1.0, e: sanft}, {t: T9WE, k: K_HOOK, d: 0.01}];
// Zoom hält den Zielpunkt im Bild: Bildort und Größe laufen getrennt
const zuPunkt = (p: Pt, von: Kam, ziel: Pt, z: number, u: number): Kam => umPunkt(p, mixP(insBild(von, p), ziel, cl(u * 1.25)), mixZ(von.z, z, u));
// ---------- Rollen: wer tut wann was (Zeit t der Handlung, nach T9 läuft sie negativ auf den Loop zu) ----------
const PLATT = fr(E.nicht3 + 0.1), PLATT_T = fr(GR_T + 0.42), STUPS = fr(GR_D + 0.02), WISCH = fr(DUNKEL - 0.12), M12 = (n: string) => E[n] - LT;
const mundW = (t: number) => (mund(t - 0.066) + mund(t - 0.033) + mund(t) + mund(t + 0.033) + mund(t + 0.066)) / 5;
const redet = (t: number, a: number, e: number) => mundW(t) * seg(t, a - 0.05, a + 0.1, lin) * (1 - seg(t, e, e + 0.15, lin));
// so weit wandert der Mund einer Figur, weil sie lehnt, sich hebt und den Kopf dreht (Bildpunkte bei Kamerazoom z)
const mundWeg = (o: Rolle, t: number, z: number, tisch: number): Pt => { const g = (k: Kn[] | undefined, hz = 1.7, d = 0.6) => spur(k ?? [[0, 0]], t, hz, d), l = (g(o.lehn) * Math.PI) / 180, F = kopfFlach(o, t), ro = (g(o.roll, 1.6, 0.55) * 1.25 * Math.PI) / 180; return [n2(z * (Math.sin(l) * tisch * 0.8 + 62 * Math.sin((F.dreh * Math.PI) / 180) + F.x - 40 * Math.sin(ro))), n2(z * (F.y - g(o.hub, 2, 0.55)))]; };
const wiege = (t: number) => 58 * Math.sin((t - NEIN - 0.12) * 7.4) * seg(t, NEIN + 0.12, NEIN + 0.4, lin) * (1 - seg(t, T9 - 0.24, T9 - 0.04, lin));
const DU_R: Rolle = {k: 3,
  r: [{t: -99, a: 'stemmt', dx: -28, dy: -8}, {t: M12('z12') - 0.24, a: 'winkt', hz: 2.2}, {t: M12('mir12') - 0.06, a: 'rechts', hz: 2.4}, {t: M12('wissen12') - 0.02, a: 'finger', dx: -92, dy: -30, hz: 2.4}, {t: M12('wissen12') + 0.34, a: 'brust', hz: 2.2}, {t: M12('warum12') - 0.08, a: 'kopf', dx: 40, dy: -44, hz: 1.8}, {t: M12('was12') - 0.1, a: 'schulterz', dx: -70, dy: -60, hz: 2.1}, {t: M12('was12') + 0.42, a: 'brust', hz: 2.2}, {t: M12('z13') - 0.06, a: 'offen'}, {t: M12('naechste13') - 0.1, a: 'finger', hz: 2.2}, {t: M12('sagst13') + 0.06, a: 'brust', hz: 1.9},
    {t: FRESSE - 0.02, a: 'stemmt', dx: -40, dy: 26, hz: 4.2}, {t: MIT - 0.04, a: 'stemmt', dx: 26, dy: -96, hz: 3.4}, {t: E.ich0 - 0.02, a: 'brust', hz: 2.5}, {t: E.keine0 - 0.1, a: 'weg', hz: 2.7}, {t: E.vorurteile0 - 0.02, a: 'abwehr', hz: 2.6, dx: 40}, {t: E.vorurteile0 + 0.26, a: 'weg', hz: 2.4}, {t: WEIT - 0.05, a: 'gabel', hz: 2}, {t: E.dein1 - 0.1, a: 'isst', hz: 1.8}, {t: E.erzaehlt1 + 0.05, a: 'gabel'},
    {t: GR_D - 0.3, a: 'liegt'}, {t: STUPS + 0.08, a: 'schreck', dy: 90, dx: -30, hz: 2.6}, {t: E.auch4 + 0.02, a: 'mund', dx: 26, dy: 44, hz: 2.4}, {t: AUGE1 + 0.3, a: 'liegt'}, {t: AUGE2, a: 'schreck', dy: 60, hz: 9}, {t: E.in5 + 0.12, a: 'kopf', dx: 66, dy: -66, hz: 2.2}, {t: WISCH - 0.22, a: 'stemmt', dx: -70, hz: 2.8}, {t: WISCH, a: 'weg', dy: -190, hz: 3.2}, {t: E.tust6 - 0.04, a: 'schulterz', hz: 2.2}, {t: E.das6 + 0.18, a: 'flach', dx: -46, dy: -20},
    {t: KARTEN[1] - 0.02, a: 'abwehr', hz: 2.4}, {t: KARTEN[3] - 0.04, a: 'schild', hz: 2.6}, {t: KARTEN[4] + 0.16, a: 'schild', dx: 60, dy: 40, hz: 2}, {t: ANGST - 0.42, a: 'schild', dx: -20, hz: 3}, {t: ANGST - 0.1, a: 'stirn', dx: 74, dy: -26, hz: 3.2}, {t: HELL + 0.26, a: 'stirn', dx: 14, hz: 2}, {t: HELL + 0.56, a: 'stirn', dx: 118, dy: 26, hz: 1.7}, {t: E.nichts8 + 0.02, a: 'brust', hz: 1.7},
    {t: AUGE3, a: 'liegt', hz: 9}, {t: AUGE3E + 0.02, a: 'brust', hz: 2.1}, {t: E.hattest11 - 0.08, a: 'finger', hz: 2.3}, {t: E.sofort11 + 0.05, a: 'offen', dx: 40}, {t: E.im11 - 0.1, a: 'kopf', dx: 40, dy: -44, hz: 2.2}, {t: JA + 0.06, a: 'offen'}, {t: NEIN - 0.1, a: 'stemmt', dx: -28, dy: -8, hz: 2.8}],
  l: [{t: -99, a: 'stemmt', dx: -76, dy: -8}, {t: M12('z12') - 0.2, a: 'liegt', hz: 1.9}, {t: M12('wenn12'), a: 'offen'}, {t: M12('warum12') - 0.02, a: 'liegt'}, {t: M12('was12') - 0.06, a: 'schulterz', hz: 2.1}, {t: M12('z13'), a: 'liegt'},
    {t: FRESSE, a: 'stemmt', dx: -40, dy: 26, hz: 4.2}, {t: MIT - 0.02, a: 'stemmt', dx: 26, dy: -96, hz: 3.4}, {t: E.ich0 + 0.06, a: 'offen', hz: 2.2}, {t: E.keine0 - 0.06, a: 'weg', hz: 2.7}, {t: E.vorurteile0 + 0.02, a: 'abwehr', hz: 2.6, dx: 40}, {t: E.vorurteile0 + 0.3, a: 'schulterz', hz: 2.4}, {t: WEIT, a: 'liegt', hz: 2},
    {t: STUPS + 0.05, a: 'flach', dx: 30, hz: 2.6}, {t: AUGE2, a: 'schreck', dy: 60, hz: 9}, {t: E.in5 + 0.2, a: 'liegt'}, {t: E.tust6 + 0.02, a: 'schulterz', hz: 2.2}, {t: E.das6 + 0.22, a: 'flach', dx: -46, dy: -20},
    {t: KARTEN[0] + 0.02, a: 'abwehr', dy: 40, hz: 2.4}, {t: KARTEN[2] - 0.02, a: 'schild', hz: 2.6}, {t: ANGST - 0.08, a: 'stirn', dx: 74, dy: -26, hz: 3.2}, {t: HELL + 0.2, a: 'liegt', hz: 1.5}, {t: E.nichts8 + 0.1, a: 'offen', dy: 30, hz: 1.7},
    {t: AUGE3, a: 'liegt', hz: 9}, {t: E.hattest11, a: 'offen', hz: 2}, {t: E.ein11, a: 'liegt'}, {t: JA - 0.1, a: 'stemmt', dx: -76, dy: -8, hz: 2.8}],
  lehn: [[-99, 0], [M12('z12') - 0.2, -4], [M12('mir12'), 5], [M12('wissen12'), -6], [M12('wissen12') + 0.3, 4], [M12('warum12'), -5], [M12('was12'), 5], [M12('was12') + 0.4, -5], [M12('z13'), -3], [M12('naechste13'), 4], [M12('sagst13'), 0], [E.ich0, -4], [E.keine0, 5], [E.vorurteile0, -5], [E.vorurteile0 + 0.4, 3], [WEIT, -2], [E.dein1, 6], [E.am1, 3], [STUPS, 11, 3, 0.4], [STUPS + 0.34, -3, 2], [E.auch4, 5], [AUGE2, -7, 6, 0.9], [E.deinem5, 4], [WISCH - 0.1, -6, 3], [E.tust6, 5], [E.das6, -2, 1], [KARTEN[0], -6, 3], [KARTEN[1], 6, 3], [KARTEN[2], -6, 3], [KARTEN[3], 5, 3], [KARTEN[4], -2, 3], [HELL + 0.1, 3, 1], [E.nichts8, -3, 1], [AUGE3, 0], [E.hattest11 - 0.1, 5], [E.ein11, -4], [JA, -6], [NEIN, 6], [T9 - 0.3, 0]],
  hub: [[-99, 8], [M12('z12'), 0], [M12('was12'), 20], [M12('z13'), 0], [M12('naechste13'), 14], [M12('sagst13') + 0.1, 0], [0.2, -8], [FRESSE - 0.03, -58, 5, 0.5], [MIT - 0.06, 34, 3.4, 0.5], [E.ich0 + 0.1, 0], [E.vorurteile0, 18], [E.vorurteile0 + 0.4, 0], [STUPS, 16, 3], [STUPS + 0.3, 0], [AUGE2, -22, 5], [E.in5 + 0.1, 0], [E.tust6, 20], [E.das6 + 0.1, -10, 1], [KARTEN[0], 12, 3], [KARTEN[3], -14, 3], [ANGST - 0.08, -58, 3.6, 0.45], [HELL + 0.1, 14, 1.2], [E.kannst8 + 0.3, -22, 0.8, 0.9], [AUGE3, 0], [E.ehrlich11, 14], [E.hattest11, 0], [JA - 0.06, 18, 3], [NEIN - 0.06, 8, 3]],
  ach: [[-99, 0.2], [M12('z12'), 0], [M12('was12') - 0.04, 1], [M12('z13'), 0], [FRESSE - 0.03, 1.3, 5], [MIT + 0.2, 0], [E.vorurteile0 + 0.24, 1.1, 3], [E.vorurteile0 + 0.62, 0], [AUGE2, 0.9, 5], [E.deinem5, 0], [E.tust6 - 0.02, 1.2, 3], [E.das6 + 0.2, 0.3], [KARTEN[3], 0.9], [ANGST - 0.08, 1.7, 4], [HELL + 0.1, 0.9], [E.kannst8 + 0.2, -0.5, 1, 0.9], [AUGE3, 0], [JA, 0.2]],
  dreh: [[-99, 4], [M12('z12'), -8], [M12('mir12') - 0.1, 20, 2.6], [M12('wenn12') + 0.1, 0], [M12('warum12') - 0.1, -16], [M12('was12') - 0.1, 9], [M12('was12') + 0.4, 14], [M12('z13') - 0.1, 0], [M12('das13'), -9], [M12('sagst13'), 4, 1.8, 0.9], [E.ich0 - 0.05, -8, 2.6], [E.keine0 - 0.08, 16, 2.8], [E.keine0 + 0.12, -14, 2.8], [E.vorurteile0, 12, 2.8], [E.vorurteile0 + 0.4, -4], [E.dein1 - 0.2, 26], [GR_D - 0.3, 20], [STUPS + 0.02, -24, 3], [E.du4 + 0.02, 10], [E.auch4 + 0.15, 22], [AUGE1 - 0.3, 4, 3, 0.9], [AUGE2, 4], [AUGE2E + 0.1, 22, 3], [AUGE2E + 0.32, -18, 3], [E.kopf5, 8, 2.6], [WISCH - 0.1, 24, 3], [E.warum6 + 0.05, 0], [E.das6 + 0.3, 6], [KARTEN[0] + 0.02, -28, 3.4], [KARTEN[1] + 0.02, 28, 3.4], [KARTEN[2] + 0.02, -26, 3.4], [KARTEN[3] + 0.02, 26, 3.4], [KARTEN[4] + 0.02, -10, 3.4], [ANGST - 0.1, 12, 3], [ANGST + 0.12, -14, 4], [ANGST + 0.3, 12, 4], [HELL, 0], [E.kannst8, -13], [E.nichts8 + 0.1, 8, 1.2], [AUGE3, 4], [E.ehrlich11 + 0.2, -8], [E.hattest11, 6], [E.sofort11 + 0.05, -12], [E.im11, 9], [JA - 0.05, -24, 3], [NEIN - 0.05, 24, 3], [KREIS + 0.1, 4]],
  nick: [[-99, 0], [M12('mir12'), 5], [M12('wissen12') - 0.04, -5, 3], [M12('wissen12') + 0.2, 8, 3], [M12('wissen12') + 0.44, -2, 3], [M12('warum12'), -6], [M12('was12'), 4], [M12('was12') + 0.4, 9, 3], [M12('was12') + 0.62, -4, 3], [M12('z13'), -3], [M12('sagst13'), 0], [0.16, -13, 3], [FRESSE - 0.03, 17, 5, 0.5], [MIT - 0.04, -14, 3.4], [E.ich0 - 0.04, 0, 3], [E.vorurteile0 + 0.24, -6], [WEIT, 0], [E.erzaehlt1, 5], [STUPS + 0.3, 0], [E.auch4, 9, 3], [AUGE1 - 0.3, 0, 3, 0.9], [AUGE2E, -9, 3], [E.deinem5, -14], [WISCH, 3, 3], [E.warum6, -11], [E.das6, 4, 1.2], [KARTEN[0], -9, 3], [ANGST - 0.08, 11, 3.6], [ANGST + 0.3, 16, 3], [HELL + 0.1, -11, 1.4], [E.kannst8 + 0.3, 8, 1], [E.nichts8 + 0.3, 0], [AUGE3, 0], [E.ehrlich11, 7, 3], [E.sofort11, -13, 2.4], [E.kopf11, 0], [JA, -9, 3], [NEIN + 0.3, -3]],
  roll: [[-99, 0], [M12('mir12'), -5], [M12('warum12'), 8], [M12('was12'), -7], [M12('was12') + 0.4, 8], [M12('z13'), 5], [M12('sagst13'), 0], [0.2, -4], [FRESSE, 8, 4, 0.4], [MIT, -4], [E.keine0, 6], [E.vorurteile0, -7], [E.vorurteile0 + 0.4, 4], [WEIT, 0], [E.dein1, -5], [STUPS, 14, 3.4, 0.4], [STUPS + 0.3, -4], [E.auch4, 9], [AUGE1 - 0.3, 0], [AUGE2E + 0.1, -7], [E.kopf5, 9], [E.warum6, -5], [E.das6, 7, 1], [KARTEN[1], -8], [KARTEN[2], 8], [KARTEN[3], -8], [HELL + 0.2, 6, 1], [E.nichts8, -7, 1], [AUGE3, 0], [E.hattest11, -7], [E.im11, 7], [JA, 9], [NEIN, -9], [T9 - 0.4, 0]],
  schau: [[-99, 0], [M12('z12'), 0], [M12('folg12') + 0.1, 0.9], [M12('wenn12'), 0], [M12('warum12'), -0.6], [M12('was12'), 0], [E.keine0 - 0.12, 0.5], [E.keine0 + 0.08, -0.5], [E.vorurteile0 + 0.1, 0], [E.dein1 - 0.24, 0.9], [STUPS - 0.02, -0.95], [E.du4 + 0.05, 0.1], [E.auch4 + 0.1, 0.9], [E.auch4 + 0.38, 0], [AUGE2E + 0.02, 0.7], [AUGE2E + 0.26, -0.7], [E.deinem5 - 0.1, 0.1], [WISCH - 0.24, 0.6], [E.warum6, 0], [KARTEN[0] - 0.02, -0.9], [KARTEN[1] - 0.02, 0.9], [KARTEN[2] - 0.02, -0.9], [KARTEN[3] - 0.02, 0.9], [KARTEN[4], 0], [HELL + 0.3, -0.4], [E.nichts8, 0], [E.sofort11 - 0.04, 0.3], [E.im11, 0], [JA - 0.12, -0.9], [NEIN - 0.12, 0.9], [KREIS + 0.1, 0]],
  hoch: [[-99, 0.03], [M12('folg12'), 0.4], [M12('wenn12'), 0.03], [0.14, -0.95], [MIT + 0.16, 0.03], [E.in5, -0.9], [E.warum6 + 0.05, -0.8], [E.das6, 0.03], [KARTEN[0] - 0.02, -0.7], [ANGST - 0.05, 0.2], [HELL, -0.5], [E.kannst8, 0.5], [E.nichts8 + 0.1, 0.03], [E.sofort11 - 0.04, -0.9], [E.kopf11, 0.03], [JA - 0.12, -0.7], [KREIS + 0.1, 0.03]],
  lach: [[-99, 0], [E.auch4 + 0.06, 0.8], [AUGE1 - 0.24, 0]],
  mimik: [{t: -99, a: 'selbstsicher'}, {t: M12('warum12'), a: 'nachdenklich'}, {t: M12('was12'), a: 'laechelt'}, {t: M12('z13'), a: 'frech'}, {t: M12('sagst13'), a: 'selbstsicher', d: 0.3}, {t: 0.16, a: 'ertappt', d: 0.14}, {t: MIT - 0.06, a: 'genervt', d: 0.1}, {t: E.ich0 - 0.06, a: 'selbstsicher', d: 0.16}, {t: E.vorurteile0 + 0.2, a: 'schmollt', d: 0.16}, {t: E.vorurteile0 + 0.62, a: 'selbstsicher'}, {t: E.dein1, a: 'laechelt'}, {t: STUPS - 0.02, a: 'ertappt', d: 0.1}, {t: STUPS + 0.24, a: 'neutral', d: 0.12}, {t: E.auch4 - 0.02, a: 'frech', d: 0.14}, {t: E.auch4 + 0.18, a: 'lacht', d: 0.14}, {t: AUGE1 - 0.2, a: 'ertappt', d: 0.14}, {t: E.deinem5, a: 'zoegernd', d: 0.3}, {t: WISCH - 0.1, a: 'genervt', d: 0.14}, {t: E.tust6 - 0.05, a: 'getroffen', d: 0.2}, {t: KARTEN[0], a: 'ertappt', d: 0.14}, {t: KARTEN[2], a: 'getroffen', d: 0.12}, {t: KARTEN[4], a: 'ertappt', d: 0.12}, {t: HELL + 0.05, a: 'weich', d: 0.4}, {t: E.nichts8, a: 'ruhig', d: 0.3}, {t: AUGE3 - 0.3, a: 'ertappt', d: 0.1}, {t: E.hattest11 - 0.05, a: 'nachdenklich', d: 0.25}, {t: E.sofort11, a: 'ertappt', d: 0.2}, {t: JA - 0.05, a: 'zoegernd', d: 0.2}, {t: NEIN, a: 'nachdenklich', d: 0.2}, {t: KREIS - 0.05, a: 'selbstsicher', d: 0.25}]};
const ON_R: Rolle = {k: 5,
  l: [{t: -99, a: 'liegt'}, {t: WEIT + 0.02, a: 'prost', hz: 2}, {t: E.dein1 + 0.08, a: 'trinkt', dx: 26, dy: 34, hz: 1.7}, {t: E.erzaehlt1 - 0.1, a: 'glas', hz: 1.7}, {t: E.witz1, a: 'glas', dx: 26, dy: -40}, {t: ZURUECK, a: 'prost', hz: 1.6}, {t: E.sagt3, a: 'glas', dx: 60}, {t: PLATT - 0.3, a: 'prost', dx: 30, dy: -60, hz: 2.4}, {t: GR_D, a: 'glas'}],
  r: [{t: -99, a: 'liegt'}, {t: WEIT + 0.12, a: 'flach', hz: 2}, {t: E.onkel1 + 0.04, a: 'finger', hz: 2.1}, {t: E.am1 - 0.02, a: 'finger', dx: -44, dy: 46, hz: 2.6}, {t: E.tisch1 + 0.04, a: 'finger', dx: 20, dy: -30, hz: 2.6}, {t: E.einen1 + 0.08, a: 'fluester', dx: 74, dy: 30, hz: 1.9}, {t: BLASE_A + 0.06, a: 'offen', hz: 2.2}, {t: E.faehrt2 + 0.1, a: 'steuer', hz: 2}, {t: ZURUECK, a: 'schulterz', hz: 2}, {t: E.sagt3 + 0.04, a: 'abwehr', dx: 40, hz: 2.4}, {t: E.er3 - 0.04, a: 'weg', hz: 2.4}, {t: PLATT - 0.16, a: 'klatsch', hz: 4.5, dy: -40}, {t: PLATT - 0.03, a: 'flach', hz: 6, z: 0.8}, {t: PLATT + 0.22, a: 'klatsch', hz: 4}, {t: PLATT + 0.4, a: 'flach', hz: 6, z: 0.8}, {t: GR_D + 0.2, a: 'brust'}],
  lehn: [[-99, 0], [WEIT + 0.1, -5], [E.dein1 + 0.1, 4], [E.erzaehlt1, -4], [E.am1, 5], [E.einen1, 7, 1.6], [BLASE_A, 2], [ZURUECK, -4], [E.sagt3, 5], [E.er3, -5], [PLATT - 0.16, -9, 3], [PLATT, 7, 3.4], [PLATT + 0.22, -7, 3], [GR_D, 0]],
  hub: [[-99, 0], [WEIT + 0.05, 34], [E.dein1 + 0.1, 0], [E.erzaehlt1 - 0.1, 62, 1.6], [E.einen1, -16, 2], [BLASE_A - 0.05, 0], [ZURUECK_E - 0.1, 18], [E.sagt3 + 0.1, 0], [PLATT - 0.16, 40, 3], [PLATT, -18, 4], [PLATT + 0.22, 20, 3], [GR_D, 0]],
  ach: [[-99, 0], [E.einen1, 0.9], [BLASE_A, 0], [ZURUECK_E - 0.2, 1.3, 2.6], [E.sagt3 + 0.1, 0.1], [E.er3, 0.7], [GR_D, 0]],
  dreh: [[-99, -6], [WEIT, 14], [E.dein1, -16], [E.erzaehlt1, 14], [E.am1 + 0.05, -20], [E.witz1 - 0.1, -8], [E.faehrt2, 10], [ZURUECK, -4], [E.mehr3, 14], [E.sagt3 + 0.06, -18, 2.6], [E.er3 - 0.04, 16, 2.8], [E.nicht3 - 0.08, -14, 2.8], [PLATT, 6], [GR_D, -8]],
  nick: [[-99, 0], [E.dein1 + 0.2, -13], [E.erzaehlt1, 0], [E.am1, 8, 3], [E.tisch1, -3, 3], [E.einen1, 9], [BLASE_A, 0], [E.er3, 5], [PLATT - 0.16, -17, 3], [PLATT, 11, 3.4], [PLATT + 0.22, -16, 3], [GR_D, 0]],
  roll: [[-99, 0], [WEIT, 5], [E.erzaehlt1, -6], [E.einen1, 8], [BLASE_A, 0], [ZURUECK_E, 9], [E.sagt3, -5], [E.er3, 6], [PLATT, -6], [GR_D, 3]],
  schau: [[-99, -0.3], [WEIT, 0.6], [E.erzaehlt1 - 0.05, -0.7], [E.tisch1, 0.7], [E.einen1, -0.6], [E.faehrt2, 0], [ZURUECK_E - 0.1, 0.8], [E.sagt3, -0.8], [E.er3, 0.5], [PLATT, -0.2]],
  lach: [[-99, 0], [PLATT - 0.06, 1], [GR_D + 0.5, 0.25], [E.weil4, 0]],
  mimik: [{t: -99, a: 'laechelt'}, {t: E.erzaehlt1 - 0.1, a: 'frech', d: 0.25}, {t: E.einen1, a: 'selbstsicher', d: 0.2}, {t: E.z2 - 0.1, a: 'laechelt', d: 0.2}, {t: ZURUECK_E - 0.2, a: 'schmollt', d: 0.2}, {t: E.er3 - 0.02, a: 'frech', d: 0.2}, {t: PLATT - 0.14, a: 'lacht', d: 0.16}, {t: E.weil4, a: 'laechelt', d: 0.3}]};
const CO_R: Rolle = {k: 7,
  l: [{t: -99, a: 'glas'}, {t: WEIT + 0.06, a: 'prost', hz: 2}, {t: E.dein1, a: 'trinkt', dx: 26, dy: 34, hz: 1.7}, {t: E.am1, a: 'glas'}, {t: GR_C + 0.1, a: 'glas', dx: 30, dy: 26, hz: 3}],
  r: [{t: -99, a: 'liegt'}, {t: WEIT + 0.2, a: 'offen'}, {t: E.dein1, a: 'liegt'}, {t: E.witz1, a: 'brust'}, {t: GR_C + 0.1, a: 'abwehr', hz: 2.4}, {t: GR_C + 0.36, a: 'mund', hz: 3}, {t: STUPS - 0.2, a: 'poke', hz: 4, dx: -40}, {t: STUPS - 0.05, a: 'poke', hz: 5, dx: 130, dy: -40}, {t: STUPS + 0.4, a: 'mund', hz: 2.4}, {t: AUGE1 + 0.3, a: 'liegt'}],
  lehn: [[-99, 2], [WEIT, 7], [E.dein1, -4], [E.am1, 5], [GR_C, -8, 2.4], [GR_C + 0.36, 8, 2.6], [STUPS - 0.2, -5, 3], [STUPS - 0.05, 12, 4], [STUPS + 0.4, 2]], hub: [[-99, 0], [GR_C + 0.05, 20], [GR_C + 0.36, -22, 3], [STUPS + 0.3, 0]], ach: [[-99, 0], [GR_C + 0.3, 0.45], [STUPS + 0.4, 0]],
  dreh: [[-99, 12], [WEIT, 24], [E.dein1, -6], [E.am1, 26], [GR_C, 8], [GR_C + 0.3, 24, 2.6], [STUPS - 0.1, 28]], nick: [[-99, 0], [E.dein1 + 0.1, -14], [E.am1, 0], [GR_C + 0.05, -13, 2.6], [GR_C + 0.36, 13, 3], [STUPS + 0.3, 0]], roll: [[-99, 0], [WEIT, -6], [E.am1, 5], [GR_C, -8], [GR_C + 0.36, 9, 3], [STUPS + 0.3, 0]], schau: [[-99, 0.5], [GR_C + 0.2, 0.1], [STUPS - 0.2, 0.95]], lach: [[-99, 0], [GR_C + 0.1, 1.1], [AUGE1, 0]],
  mimik: [{t: -99, a: 'laechelt'}, {t: ZURUECK, a: 'neutral'}, {t: GR_C - 0.02, a: 'laechelt', d: 0.12}, {t: GR_C + 0.14, a: 'lacht', d: 0.16}]};
const TA_R: Rolle = {k: 9,
  r: [{t: -99, a: 'gabel'}, {t: E.weihnachten1 + 0.1, a: 'isst', hz: 1.7}, {t: E.dein1 + 0.4, a: 'gabel'}, {t: GR_T + 0.12, a: 'prost', dx: 30, dy: -40, hz: 2.6}],
  l: [{t: -99, a: 'liegt'}, {t: E.dein1, a: 'offen'}, {t: E.erzaehlt1, a: 'liegt'}, {t: GR_T + 0.1, a: 'klatsch', dy: -50, hz: 4}, {t: PLATT_T - 0.04, a: 'flach', hz: 6, z: 0.8}, {t: PLATT_T + 0.12, a: 'klatsch', hz: 4}, {t: PLATT_T + 0.3, a: 'flach', hz: 6, z: 0.8}],
  lehn: [[-99, 0], [WEIT, -6], [E.dein1, 4], [GR_T + 0.08, 10, 2.6], [PLATT_T - 0.04, -9, 3.2], [PLATT_T + 0.14, 8, 3]], hub: [[-99, 0], [GR_T + 0.08, 34, 3], [PLATT_T - 0.04, -20, 4], [PLATT_T + 0.14, 24, 3]], ach: [[-99, 0], [GR_T + 0.1, 0.9]],
  dreh: [[-99, -14], [WEIT, -26], [E.dein1, 4], [E.erzaehlt1, -28], [GR_T + 0.08, -4, 2.6], [PLATT_T, -26, 2.6]], nick: [[-99, 0], [GR_T + 0.08, -19, 3], [PLATT_T - 0.04, 9, 3.4], [PLATT_T + 0.14, -15, 3]], roll: [[-99, 0], [WEIT, 5], [E.dein1, -6], [GR_T + 0.08, 10, 3], [PLATT_T, -8, 3]], schau: [[-99, -0.5]], lach: [[-99, 0], [GR_T + 0.06, 1.1]],
  mimik: [{t: -99, a: 'freundlich'}, {t: ZURUECK, a: 'laechelt'}, {t: GR_T + 0.08, a: 'lacht', d: 0.16}]};
const festBei = (tt: number) => Math.max(seg(tt, AUGE1 - 0.22, AUGE1, io) * (tt < AUGE2E ? 1 : 0), tt >= AUGE2E ? 1 - seg(tt, AUGE2E, AUGE2E + 0.22, io) : 0) * (tt < AUGE2E + 1 ? 1 : 0) + (tt >= AUGE3 && tt < T9 ? 1 - seg(tt, AUGE3E - 0.04, AUGE3E + 0.2, io) : 0);
const schwapp = (ks: Kn[], t: number) => 260 * (spur(ks, t) - spur(ks, t - 0.05)) * 0.12;
const StubeSz: React.FC<{t: number; k?: Kam}> = ({t: tt, k: kx}) => {
  const t = tt >= T9 ? tt - LT : tt, w = tt >= AUGE3 ? tt - LT : tt, f = w * FPS, k = kx ?? zoomUm(kamBei(KAMS, t), [500, 800], schlag(t, FRESSE, 0.045) * schlag(t, ANGST, 0.03) * schlag(t, PLATT, 0.035) * schlag(t, PLATT_T, 0.03));
  const dunkel = seg(t, DUNKEL, DUNKEL + 0.1, lin) * (1 - seg(t, HELL, HELL + 0.22, io)), flack = dunkel > 0.5 && t > NEWS ? 0.06 * Math.sin(w * 23) + 0.05 * Math.sin(w * 37) : 0, licht = seg(t, KARTEN[0], KARTEN[3], lin);
  const pend = 19 * Math.sin((t - DUNKEL) * 3.3 + 0.9) * Math.exp(-(t - DUNKEL) * 0.12), hell = 1 - Math.min(1, Math.abs(pend) / 19);
  const mD = Math.max(redet(tt, E.ich0, E.vorurteile0 + 0.62), redet(tt, E.ehrlich11, E.nein11 + 0.5), redet(tt, E.folg12, LT - 0.3)), kau = seg(t, E.dein1 + 0.1, E.dein1 + 0.2, lin) * (1 - seg(t, E.witz1, E.witz1 + 0.2, lin));
  const du = spiele(DU_R, t, w, {mund: mD, fest: festBei(tt)}), on = spiele(ON_R, t, w, {mund: redet(t, E.z2 - 0.05, E.z2 + 2.1)}), co = spiele(CO_R, t, w), ta = spiele(TA_R, t, w), wg = wiege(tt) / 1.54, wk = 0.2 * Math.sin(w * 13) * seg(t, M12('z12') - 0.1, M12('z12') + 0.05, lin) * (1 - seg(t, M12('mir12') - 0.1, M12('mir12'), lin));
  const arme = tt > JA && tt < T9 && du.arme ? {l: {...du.arme.l, h: [du.arme.l.h[0], du.arme.l.h[1] + wg] as Pt}, r: {...du.arme.r, h: [du.arme.r.h[0], du.arme.r.h[1] - wg * seg(tt, NEIN, NEIN + 0.2, lin)] as Pt}} : du.arme && {l: du.arme.l, r: {...du.arme.r, v: [du.arme.r.v[0] + wk * 3, du.arme.r.v[1], du.arme.r.v[2]] as [number, number, number]}};
  const zi = seg(t, KARTEN[1], KARTEN[3], lin) * (1 - seg(t, HELL, HELL + 0.2, lin)) * (3 + 4 * seg(t, ANGST - 0.1, ANGST, lin)), arme2 = zi > 0 && arme ? {l: {...arme.l, h: [arme.l.h[0] + zi * Math.sin(w * 61), arme.l.h[1] + zi * Math.sin(w * 47)] as Pt}, r: {...arme.r, h: [arme.r.h[0] + zi * Math.sin(w * 57 + 1), arme.r.h[1] + zi * Math.sin(w * 52 + 2)] as Pt}} : arme;
  const kippO = 44 * (feder(t - E.dein1 - 0.16, 1.7, 0.8) - feder(t - E.erzaehlt1 + 0.12, 2, 0.8)), kippC = 44 * (feder(t - E.dein1 - 0.08, 1.7, 0.8) - feder(t - E.am1, 2, 0.8)), glasWeg = t > WEIT + 0.05 && tt < AUGE3;
  return <AbsoluteFill style={{background: P}}><Svg>
    <KamG k={k}><Stube t={w} />
      <Cousine {...COU} y={TH} f={f + 40} {...co} halte={{l: <Weinglas s={0.92} kipp={kippC + 5 * Math.sin(w * 1.7)} schwapp={14 * Math.sin(w * 5) + schwapp(CO_R.lehn!, t) * 6} voll={0.8} />}} blink={takt(w, 0.7, 2.9)} />
      <Tante {...TAN} y={TH} f={f + 90} {...ta} halte={{r: <Gabel r={-52 + 8 * Math.sin(w * 2)} kloss={t < E.dein1 + 0.2} />}} blink={takt(w, 1.9, 3.3)} sprich={0.35 * Math.max(0, Math.sin(w * 14)) * seg(t, E.dein1, E.dein1 + 0.1, lin) * (1 - seg(t, E.witz1, E.witz1 + 0.1, lin))} />
      <Onkel {...ONK} y={TH} f={f + 15} {...on} halte={glasWeg ? {l: <Weinglas kipp={kippO + 6 * Math.sin(w * 1.9)} schwapp={14 * Math.sin(w * 5.4) + schwapp(ON_R.lehn!, t) * 6} />} : undefined} blink={takt(w, 0.2, 3.7)} sprich={spricht(t, E.z2 - 0.05, E.z2 + 2.1)} />
      {dunkel > 0 && <rect x={-1600} y={-1200} width={4400} height={3900} fill="#14120F" opacity={n2(0.9 * dunkel)} />}
      {/* Lampe schwingt über ihm, der Lichtkegel wandert */}
      {dunkel > 0 && <g opacity={n2(dunkel * (1 - 0.6 * licht))} transform={`rotate(${n2(pend)} 430 -900)`}><path d="M 430 -900 V 60" stroke={P} strokeWidth={5} /><path d="M 300 130 L -260 1600 H 1120 L 560 130 Z" fill={P} opacity={0.13} /><path d="M 340 130 L 60 1600 H 800 L 520 130 Z" fill={P} opacity={0.1} /><path d="M 300 132 C 312 70 370 40 430 40 C 490 40 548 70 560 132 Z" fill="#3B352D" stroke={P} strokeWidth={6} strokeLinejoin="round" /><circle cx={430} cy={140} r={30} fill="#FFFBEF" /></g>}
      <g style={dunkel > 0 ? {filter: `brightness(${n2(mix(1, 0.62 + 0.24 * hell + 0.16 * licht + flack, dunkel))})`} : undefined}><Du41 {...DU} y={TH} f={f} {...du} arme={arme2} halte={t > WEIT + 0.05 && t < GR_D - 0.2 && tt < T9 ? {r: <Gabel r={-52} kloss={t < E.dein1 + 0.22} s={0.92} />} : undefined} blink={Math.max(takt(w, 0.55, 3.1) * (t > 0 && t < WEIT ? 0 : 1), lid(t, E.vorurteile0 + 0.3, AUGE2E + 0.12, E.das6 + 0.1, KARTEN[1], KARTEN[3]), seg(t, HELL + 0.2, HELL + 0.34, io) * (1 - seg(t, E.nichts8 - 0.1, E.nichts8 + 0.06, io)))} sprich={Math.max(spricht(tt, E.ich0, E.vorurteile0 + 0.62), spricht(tt, E.ehrlich11, E.nein11 + 0.5), spricht(tt, E.folg12, LT - 0.3), 0.3 * kau * Math.max(0, Math.sin(w * 14)))} /></g>
      <Tafel t={w} /><Essen t={w} stoss={[[FRESSE, 1], [PLATT, 1.2], [PLATT + 0.43, 0.7], [PLATT_T, 1], [PLATT_T + 0.34, 0.8]]} ohne={['glas20', ...(glasWeg ? ['glas760'] : [])]} />
      <Schlag t={t} a={FRESSE + 0.02} x={DU.x} y={TH - 400} r={175} l={95} n={8} von={-172} bis={-8} />
      <Schlag t={t} a={PLATT + 0.05} x={ONK.x + 210} y={TH + 30} r={104} l={90} n={9} von={-170} bis={10} /><Schlag t={t} a={PLATT + 0.46} x={ONK.x + 210} y={TH + 30} r={104} l={70} n={7} von={-165} bis={5} />
      <Schlag t={t} a={PLATT_T} x={TAN.x - 200} y={TH + 30} r={100} l={90} n={9} von={-185} bis={-10} />
      <Schlag t={t} a={STUPS} x={DU.x - 250} y={TH - 190} r={26} l={84} n={6} von={-70} bis={70} />
      <Schlag t={t} a={E.auch4 + 0.18} x={DU.x} y={TH - 400} r={180} l={60} n={6} von={-140} bis={-40} w={7} />
      {[0, 1, 2, 3].map((i) => <Tropfen key={i} t={t} a={ANGST + i * 0.14} x={DU.x + (i % 2 ? 112 : -112)} y={TH - 318 + (i % 3) * 22} s={i % 2 ? 1 : -1} />)}
      {dunkel > 0 && <rect x={-1600} y={TH} width={4400} height={1700} fill="#14120F" opacity={n2(0.86 * dunkel)} />}
    </KamG></Svg></AbsoluteFill>;
};

// =====================================================================================================
// BLICK DURCH EIN LOCH: Witzblase, Pupille
// =====================================================================================================
const Loch: React.FC<{c: Pt; r: number; rand?: number; ziel?: Pt; children: React.ReactNode}> = ({c, r, rand = 0, ziel = [540, 960], children}) => { const s = Math.max(0.02, (c[0] - Math.max(0, c[0] - r)) / ziel[0], (Math.min(1080, c[0] + r) - c[0]) / (1080 - ziel[0]), (c[1] - Math.max(0, c[1] - r)) / ziel[1], (Math.min(1920, c[1] + r) - c[1]) / (1920 - ziel[1])); return <>
  <AbsoluteFill style={{clipPath: `circle(${n2(r)}px at ${n2(c[0])}px ${n2(c[1])}px)`}}><div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${n2(c[0] - ziel[0] * s)}px, ${n2(c[1] - ziel[1] * s)}px) scale(${s.toFixed(4)})`}}>{children}</div></AbsoluteFill>
  {rand > 0 && <Svg><circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={K} strokeWidth={rand} /></Svg>}</>; };
const autoBei = (t: number): AutoLage => { const an = seg(t, VORBEI_M, VORBEI_E, aus), rollt = seg(t, VORBEI_E - 0.2, STARR + 0.3, lin), z = t > KINO_A - 1 ? 1 : 0, roll2 = z * seg(t, KINO_A - 0.3, KNALL, sanft), ab = z * seg(t, LOESCH_E - 0.35, AUGE2E, io);
  return {x: 540 + 70 * ab, y: mix(2300, 1256, an) - 34 * rollt - 14 * roll2, s: mixZ(4.4, 0.9, an) * (1 - 0.03 * rollt - 0.03 * roll2), bremse: z ? seg(t, LOESCH, LOESCH + 0.05, lin) * (1 - ab) : 0, blinker: ab > 0 || t > LOESCH_E - 0.5 ? (Math.floor((t - LOESCH_E + 0.5) * 5) % 2 === 0 ? 1 : 0) : 0}; };
const lenkW = (t: number) => 24 * Math.sin(t * 2.7) + 7 * Math.sin(t * 6.1);
const lenk = (sd: 1 | -1, t: number) => { const w = (lenkW(t) * Math.PI) / 180, q = [Math.cos(w) * sd * 205, Math.sin(w) * sd * 205], tipp = sd > 0 ? 5 * Math.max(0, Math.sin(t * 12)) : 0; return {e: [sd * 254 + (q[0] - sd * 205) * 0.4, -126 + q[1] * 0.35] as Pt, h: [q[0], -287 + q[1] - tipp] as Pt, pose: UMFASST, v: [sd * 0.1 + Math.sin(w) * 0.62, -0.62 * Math.cos(w), 0.78] as [number, number, number], n: [sd * 0.88, -0.22, 0.3] as [number, number, number]}; };
const ER_A: Rolle = {k: 11, l: [{t: -9, a: 'steuer'}], r: [{t: -9, a: 'steuer'}], lehn: [[-9, 0], [E.faehrt2, 4], [E.syrer2, -4], [E.mit2 + 0.1, 3]], dreh: [[-9, -14], [BLASE_A + 0.1, 16], [E.ein2, 24, 2.4], [E.syrer2 + 0.05, -8, 2.4], [E.mit2 + 0.1, 8]], nick: Array.from({length: 14}, (_, i): Kn => [BLASE_A - 0.4 + i * 0.17, i % 2 ? 6 : -3, 3.4]), roll: [[-9, 0], [E.faehrt2, 6], [E.syrer2, -7], [E.mit2, 6]], schau: [[-9, 0.1], [E.ein2 - 0.06, 0.8], [E.syrer2, 0]], hoch: [[-9, 0], [E.ein2 - 0.06, -0.6], [E.syrer2, 0]], ach: [[-9, 0], [E.syrer2, 0.5], [E.mit2, 0]], mimik: [{t: -9, a: 'freundlich'}, {t: E.syrer2, a: 'warm', d: 0.3}]};
const AutoSz: React.FC<{t: number}> = ({t}) => { const u = seg(t, VORBEI, VORBEI_M, ein), k = kamMix(umPunkt([520, 700], [520, 780], mix(1.22, 1.32, seg(t, TAUCH1, VORBEI, lin))), umPunkt([540, 1120], [540, 1000], 7.5), u); return <AbsoluteFill style={{background: '#26221D'}}><Svg><KamG k={k}>
  <AutoVornG t={t} innen={<><Geschenk x={694} y={866} s={0.92} /><Er x={FRONT.auge[0]} y={FRONT.auge[1] + 470} s={0.72} tisch={652} f={t * FPS} {...spiele(ER_A, t, t)} arme={{l: lenk(-1, t), r: lenk(1, t)}} blink={lid(t, E.mit2)} sprich={0.5 * Math.max(0, Math.sin(t * 11)) * seg(t, E.syrer2, E.syrer2 + 0.1, lin)} zwischen={<LenkradEinfach dreh={lenkW(t)} />} /></>} /></KamG></Svg></AbsoluteFill>; };
const kinoBei = (t: number) => (t < LOESCH ? seg(t, KINO_A, KINO_E, lin) : 1 - seg(t, LOESCH, LOESCH_E, io));
const MarktSz: React.FC<{t: number; tm?: number}> = ({t, tm = t}) => { const p = kinoBei(t), wild = seg(t, E.wusstest4, KNALL, ein) * (1 - seg(t, KNALL + 0.35, LOESCH, io)), tk = tm;
  const k = zoomUm(kamMix(RUHE, umPunkt([540, 1080], [540, 1000], 1.16), t > KINO_A - 0.5 ? seg(t, KINO_A, KNALL, sanft) * (1 - seg(t, LOESCH, LOESCH_E, sanft)) : 0), [540, 1000], schlag(t, KNALL, 0.09));
  return <AbsoluteFill style={{background: '#26221D', overflow: 'hidden'}}><Svg><KamG k={{...k, cx: k.cx + 7 * wild * Math.sin(t * 61), cy: k.cy + 6 * wild * Math.sin(t * 53)}}><Markt t={tk} auto={autoBei(t)} kino={p} flucht={t > KNALL - 0.1 && t < AUGE2 ? cl((t - KNALL) / 1.1) : 0} abdunkeln={0.42 * Math.min(1, p * 2)} /></KamG></Svg></AbsoluteFill>; };
const Witzblase: React.FC<{t: number}> = ({t}) => { // Blase des Onkels, das Bild wächst heraus und kommt wieder
  const c0: Pt = [312, 470], r0 = 214, zl: Pt = t < VORBEI_M ? [500, 760] : [540, 960], da = federSchwing(t - BLASE_A, 11, 15), u = t < ZURUECK ? seg(t, TAUCH1, TAUCH1E, weich) : 1 - seg(t, ZURUECK, ZURUECK_E, weich), leer = seg(t, ZURUECK_E, ZURUECK_E + 0.12, lin), weg = 1 - seg(t, GR_T - 0.02, GR_T + 0.14, ein), r = mix(r0, 1300, u) * Math.max(0.01, t < TAUCH1 ? da : 1) * weg, c = mixP(c0, zl, u), mw = mundWeg(ON_R, t, 1.45, 478), mu: Pt = [520 + mw[0], 1046 + mw[1]];
  if (t < BLASE_A || weg <= 0) return null;
  return <><Svg o={cl(1 - u * 3)}><path d={`M ${n2(c[0] + r * 0.1)} ${n2(c[1] + r * 0.88)} C ${n2(c[0] + 60)} ${n2(c[1] + r + 150)} ${n2(mix(c[0], mu[0] - 110, weg))} ${n2(mu[1] - 20)} ${n2(mix(c[0], mu[0], weg))} ${n2(mix(c[1], mu[1], weg))} C ${n2(mix(c[0], mu[0] - 80, weg))} ${n2(mu[1] - 70)} ${n2(c[0] + 130)} ${n2(c[1] + r + 90)} ${n2(c[0] + r * 0.5)} ${n2(c[1] + r * 0.7)} Z`} fill={P} stroke={K} strokeWidth={8} strokeLinejoin="round" /><circle cx={c[0]} cy={c[1]} r={r} fill={P} /></Svg>
    <Loch c={c} r={r} ziel={zl} rand={u < 0.95 ? 13 : 0}>{t < VORBEI_M ? <AutoSz t={t} /> : <MarktSz t={t} />}</Loch>
    {leer > 0 && <Svg><circle cx={c[0]} cy={c[1]} r={r} fill={P} opacity={leer} stroke={K} strokeWidth={9} />{[-1, 0, 1].map((i) => <circle key={i} cx={c[0] + i * 94 * weg} cy={c[1] - 26 * Math.max(0, Math.sin((t - ZURUECK_E) * 8 - (i + 1) * 0.9)) * weg} r={27 * weg * leer} fill={K} />)}</Svg>}</>; };
const Pupille: React.FC<{t: number; rein?: number; raus?: number; children: React.ReactNode}> = ({t, rein, raus, children}) => { const u = rein !== undefined ? seg(t, rein, rein + 13 / FPS, (x) => mix(x, io(x), 0.6)) : 1 - seg(t, raus!, raus! + 13 / FPS, (x) => mix(x, io(x), 0.6)), von = raus === AUGE3 ? K_HOOK : K_DU, k = zuPunkt(PUP, von, [540, 960], 118, u), r = 10.9 * k.z, c = insBild(k, PUP);
  return <AbsoluteFill style={{overflow: 'hidden', background: K}}>{u < 0.86 && <StubeSz t={t} k={k} />}<Loch c={c} r={r * seg(u, 0, 0.1, lin)} ><AbsoluteFill>{children}</AbsoluteFill></Loch></AbsoluteFill>; };

// ---------- Nachrichten im Dunkeln ----------
// Kartenfächer über ihm, flach wie ein Blatt Spielkarten: jede Meldung knallt von oben drauf und schiebt die alten zur Seite,
// bei „Angst" schlägt der Fächer auf und zu und rückt ihm auf den Kopf, bei „Dafür" fliegen die Karten auseinander
const News: React.FC<{t: number}> = ({t}) => { const an = seg(t, ANGST - 0.12, ANGST + 0.1, lin), schl = an * Math.sin((t - ANGST + 0.12) * 17), weg = seg(t, HELL - 0.06, HELL + 0.24, ein), stoss = KARTEN.reduce((m, k) => m + (t > k + 0.08 ? Math.exp(-(t - k - 0.08) * 9) * Math.sin((t - k - 0.08) * 34) : 0), 0);
  return <Svg>{KARTEN.map((a, i) => { if (t < a || weg >= 1) return null; const sd = i % 2 ? 1 : -1, platz = spur([[-9, 0], ...KARTEN.slice(i + 1).map((k, j): Kn => [k + 0.05, sd * Math.ceil((j + 1) / 2), 2.6, 0.55])], t), fall = seg(t, a, a + 0.1, ein), nach = t > a + 0.1 ? Math.exp(-(t - a - 0.1) * 11) * Math.cos((t - a - 0.1) * 30) : 0;
    const w = platz * 13 * (1 + 0.42 * schl) + (i - 2) * 1.6 + 1.6 * Math.sin(t * 2.3 + i * 1.9) + weg * (platz || (i % 2 ? 0.4 : -0.4)) * 90, R0 = 880 + 700 * weg, th = (w * Math.PI) / 180, x = 500 + R0 * Math.sin(th), y = 1340 - R0 * Math.cos(th) + 26 * an + 12 * schl + stoss * 10 - 760 * (1 - fall);
    return <g key={i} transform={`translate(${n2(x)} ${n2(y)}) rotate(${n2(w + weg * sd * 70)}) scale(${n2(0.86 * (1 + 0.16 * nach))} ${n2(0.86 * (1 - 0.2 * nach) * (1 + 0.25 * (1 - fall)))})`}><Karte art={[0, 2, 1, 4, 3][i]} t={t} x={0} y={0} s={1} /></g>; })}</Svg>; };

// ---------- Einer war's, dein Kopf verhaftet alle ----------
const GX = [208, 502, 796], GY = [572, 892, 1212, 1688], WER: (WerWand | null)[] = ['arzt', 'opa', 'koch', 'schueler', null, 'er', 'bau', 'prof', 'kumpel', 'lehrer', 'nachbar', 'bruder'], ERZ: Pt = [GX[2], GY[1]];
const zelle = (x: number, y: number) => ({rahmen: `M ${x - 132} ${y - 292} H ${x + 132} V ${y + 2} H ${x - 132} Z`, stab: [-88, -44, 0, 44, 88].map((q) => `M ${x + q} ${y - 292} V ${y + 2}`)});
const ruettel = (t: number, i: number, an: number) => 7 * Math.sin(t * 34 + i * 1.7) * Math.max(Math.exp(-3.4 * Math.max(0, t - an - 0.22)), 0.9 * Math.exp(-3 * Math.abs(t - ALLE - 0.12))) * (t > an + 0.2 ? 1 : 0);
const wandRolle = (i: number, an: number, er: boolean): Rolle => { const vor = (['winkt', 'brust', 'finger', 'offen', 'abwehr', 'schulterz'] as const)[i % 6], g = {a: 'gitter' as const, dx: 62 - 6 * (i % 3), dy: -16 - 22 * ((i * 2) % 3), hz: 3.4}, s = i % 2 ? 1 : -1; return {k: 30 + i,
  r: [{t: -9, a: 'liegt'}, {t: RAUS + 0.1 + 0.03 * i, a: vor, hz: 2.2}, {t: RAUS + 0.62, a: i % 3 ? 'liegt' : 'brust', hz: 2}, {t: an - 0.08, a: 'schreck', dy: 30, hz: 4}, {t: an + 0.08, ...g}, ...(er ? [{t: FREI + 0.04, a: 'winkt' as const, dx: -60, hz: 2.2}] : [])],
  l: [{t: -9, a: 'liegt'}, {t: RAUS + 0.3 + 0.02 * i, a: i % 4 === 1 ? 'winkt' : 'liegt', hz: 2.2}, {t: an - 0.06, a: 'schreck', dy: 30, hz: 4}, {t: an + 0.1, ...g}, ...(er ? [{t: FREI + 0.1, a: 'liegt' as const, hz: 1.8}] : [])],
  lehn: [[-9, 0], [RAUS + 0.1, 5 * s], [RAUS + 0.6, -4 * s], [an - 0.05, -5 * s, 4], [an + 0.3, 4 * s, 3], [ALLE, -4 * s, 3], ...(er ? [[FREI, 0] as Kn] : [])], hub: [[-9, 0], [RAUS + 0.2 + 0.03 * i, 16, 3], [RAUS + 0.5, 0], [an - 0.05, 22, 4], [an + 0.15, -6, 3]],
  dreh: [[-9, 0], [RAUS + 0.12, 20 * s, 2.4], [RAUS + 0.55, -16 * s, 2.4], [an - 0.04, 4, 4], [an + 0.3, 18 * s, 3], [an + 0.52, -18 * s, 3], [ALLE + 0.1, 16 * s, 3], [ALLE + 0.32, er ? 2 : -12 * s, 3]], nick: [[-9, 0], [RAUS + 0.3, 8, 3], [RAUS + 0.5, -4, 3], [an - 0.04, -9, 4], [an + 0.3, 0]], roll: [[-9, 0], [RAUS + 0.2, 6 * s], [an + 0.2, -7 * s], [ALLE, 6 * s]], ach: [[-9, 0], [an - 0.04, 1.2, 4], [an + 0.4, 0.5], ...(er ? [[FREI, 0] as Kn] : [])], schau: [[-9, 0], [an + 0.3, 0.5 * s], [an + 0.55, -0.5 * s], [ALLE, 0]],
  mimik: [{t: -9, a: i % 2 ? 'freundlich' : 'laechelt'}, {t: an - 0.04, a: 'ertappt', d: 0.1}, ...(er ? [{t: FREI + 0.1, a: 'freundlich' as AusdruckReal, d: 0.3}] : [{t: ALLE, a: (i % 2 ? 'gequaelt' : 'ertappt') as AusdruckReal, d: 0.2}])]}; };
const WandSz: React.FC<{t: number}> = ({t}) => { const u = seg(t, RAUS, RAUS + 0.5, weich), v = seg(t, ZELLE, STAND - 0.1, weich), k = zoomUm(zuPunkt([ERZ[0], ERZ[1] + 6 - 210], kamMix(umPunkt([GX[1], GY[1] - 150], [510, 760], mix(2.7, 2.9, seg(t, T9W, RAUS, lin))), umPunkt([502, 760], [502, 730], 1), u), [560, THEKE - 465 * 1.1], 2.2, v), [502, 760], schlag(t, HAFT, 0.05) * schlag(t, ALLE, 0.03));
  return <AbsoluteFill style={{background: '#EAE2D4'}}><Svg><KamG k={k}><rect x={-900} y={-900} width={2900} height={3600} fill="#EAE2D4" />
    {WER.map((w, i) => { const x = GX[i % 3], y = GY[Math.floor(i / 3)], z = zelle(x, y), an = HAFT + (i % 3) * 0.035 + Math.floor(i / 3) * 0.03, fr0 = w === 'er' ? seg(t, FREI, FREI + 0.24, io) : 0, pop = w ? federSchwing(t - RAUS - 0.04 * ((i * 5) % 9), 10, 13) : 1;
      return <g key={i} opacity={w ? n2(seg(t, RAUS - 0.02, RAUS + 0.14, lin)) : 1}><clipPath id={'ze' + i}><rect x={x - 132} y={y - 292} width={264} height={294} /></clipPath><rect x={x - 132} y={y - 292} width={264} height={294} fill={w ? P : '#CFC6B5'} /><g clipPath={`url(#ze${i})`}>{w ? pop > 0 && <g transform={`translate(0 ${n2(320 * (1 - pop))})`}><Wand wer={w} x={x} y={y + 24} s={0.52} tisch={w === 'er' ? 420 : 372} f={t * FPS + i * 31} {...(() => { const p = spiele(wandRolle(i, an, w === 'er'), t, t + i * 3.1), d = (ruettel(t, i, an) * (1 - fr0)) / 0.52, h = seg(t, an + 0.12, an + 0.2, lin) * (1 - fr0); return {...p, lehn: (p.lehn ?? 0) + d * 0.35, arme: p.arme && {l: {...p.arme.l, h: [p.arme.l.h[0] + d * h, p.arme.l.h[1]] as Pt}, r: {...p.arme.r, h: [p.arme.r.h[0] + d * h, p.arme.r.h[1]] as Pt}}}; })()} blink={takt(t, i * 0.7, 2.7)} sprich={0.7 * Math.max(0, Math.sin(t * 13 + i * 2)) * seg(t, an + 0.1, an + 0.2, lin) * (1 - fr0)} k={'wa' + i}
          zwischen={fr0 < 1 && t > an - 0.02 ? <g transform={`scale(${1 / 0.52}) translate(${n2(-x + ruettel(t, i, an))} ${-(y + 24)})`}>{z.stab.map((d, j) => <Stift key={j} d={d} p={seg(t, an + j * 0.02, an + 0.13 + j * 0.02, ein) * (1 - fr0)} w={13} t={t} k={i * 5 + j} />)}<Stift d={`M ${x - 134} ${y - 176} H ${x + 134}`} p={seg(t, an + 0.12, an + 0.24, aus) * (1 - fr0)} w={13} t={t} k={i} /></g> : undefined} /></g> : (() => { const z = t - EINER, ruck = z > 0 ? Math.sin(z * 15) * Math.exp(-z * 3.4) : 0; return <g transform={`translate(${n2(9 * Math.sin(t * 2.6) + 12 * ruck)} ${n2(5 * Math.sin(t * 4.1))}) rotate(${n2(3.4 * Math.sin(t * 3.1) - 5 * ruck)} ${x} ${y})`}><Schatten x={x} y={y + 22} s={0.53} /></g>; })()}</g>
        <path d={z.rahmen} fill="none" stroke={K} strokeWidth={6} />
        {!w && z.stab.map((d, j) => { const p = seg(t, EINER + j * 0.02, EINER + 0.14 + j * 0.02, ein); return p > 0 && <g key={j} fill="none"><path d={d} pathLength={1} strokeDasharray={`${n2(p)} 2`} stroke="#EAE2D4" strokeWidth={17} /><path d={d} pathLength={1} strokeDasharray={`${n2(p)} 2`} stroke={K} strokeWidth={10} /></g>; })}</g>; })}
  </KamG></Svg></AbsoluteFill>; };
const WURF = fr(TUETE + 0.6), FANG = WURF + 0.44, MUNDP: Pt = [566, 716];
const ER_S: Rolle = {k: 21,
  r: [{t: -9, a: 'liegt'}, {t: STAND - 0.5, a: 'reibt'}, {t: TUETE - 0.42, a: 'tuete', dy: 250, hz: 2.4}, {t: TUETE - 0.04, a: 'tuete', dx: 14, dy: -6, hz: 2.3, z: 0.55}, {t: FANG + 0.1, a: 'tuete', dx: 24, dy: -40, hz: 2}],
  l: [{t: -9, a: 'liegt'}, {t: STAND - 0.46, a: 'reibt', dy: -8}, {t: TUETE - 0.2, a: 'liegt'}, {t: TUETE + 0.16, a: {e: [280, -70], h: [-66, -222], pose: SPITZ, v: [-0.86, -0.1, 0.5], n: [0.2, -0.8, 0.56]}, hz: 2.3}, {t: WURF - 0.17, a: 'wirft', dy: 150, hz: 3.2}, {t: WURF - 0.05, a: 'wirft', dx: 10, dy: -60, hz: 4}, {t: FANG + 0.02, a: 'brust', hz: 1.9}],
  lehn: [[-9, 0], [STAND - 0.3, 4], [TUETE - 0.42, 8, 2], [TUETE + 0.1, -2], [WURF - 0.17, 4, 3], [WURF, -5, 3], [FANG, -2], [FANG + 0.2, 3]], hub: [[-9, 0], [TUETE - 0.42, -24, 2.4], [TUETE, 12, 2.4], [WURF - 0.17, -16, 3], [WURF, 20, 3.4], [FANG, 4, 4], [FANG + 0.1, 0]], ach: [[-9, 0.2], [STAND - 0.4, 1], [TUETE - 0.1, 0], [WURF, 0.4], [FANG + 0.1, 0]],
  dreh: [[-9, 10], [STAND - 0.4, -12], [TUETE - 0.42, 18, 2.4], [TUETE + 0.2, 14], [WURF - 0.1, -14, 2.6], [FANG - 0.16, 2, 2.4], [FANG + 0.24, 10]], nick: [[-9, 0], [TUETE - 0.42, 2, 2.6], [TUETE + 0.24, 4], [WURF, -10, 3], [WURF + 0.16, -21, 3], [FANG + 0.05, 6, 3.4], [FANG + 0.22, 0]], roll: [[-9, 0], [STAND - 0.3, -6], [TUETE + 0.1, 6], [WURF, -4], [FANG + 0.1, 5]],
  schau: [[-9, 0], [STAND - 0.4, -0.7], [TUETE - 0.5, 0.7], [TUETE + 0.5, 0.4], [WURF - 0.04, -0.5], [FANG - 0.1, 0]], hoch: [[-9, 0], [TUETE - 0.45, 0.6], [WURF - 0.04, -0.9], [FANG, 0]],
  mimik: [{t: -9, a: 'freundlich'}, {t: TUETE - 0.05, a: 'warm', d: 0.25}, {t: WURF - 0.05, a: 'freundlich', d: 0.12}, {t: FANG + 0.08, a: 'laechelt', d: 0.2}]};
const StandSz: React.FC<{t: number; nurEr?: boolean}> = ({t}) => { const u = cl((t - WURF) / (FANG - WURF)), kau = seg(t, FANG + 0.08, FANG + 0.14, lin), auf = seg(t, WURF + 0.12, FANG - 0.12) * (1 - seg(t, FANG, FANG + 0.06)), von: Pt = [330, 812], reib = seg(t, STAND - 0.3, STAND, lin) * (1 - seg(t, TUETE - 0.46, TUETE - 0.36, lin)), hauch = (t * 0.8) % 1, sp = spiele(ER_S, t, t), dy = 26 * reib * Math.sin(t * 24);
  const kk = zoomUm(RUHE, [560, 800], mix(1, 1.1, seg(t, STAND, AUGE3, sanft)) * schlag(t, TUETE + 0.12, 0.025) * schlag(t, FANG, 0.03)); return <AbsoluteFill style={{background: '#26221D'}}><Svg><KamG k={kk}><StandHinten t={t} />
  <Er x={560} y={THEKE} s={1.1} tisch={465} f={t * FPS} {...sp} arme={sp.arme && {l: {...sp.arme.l, h: [sp.arme.l.h[0], sp.arme.l.h[1] + dy] as Pt}, r: {...sp.arme.r, h: [sp.arme.r.h[0], sp.arme.r.h[1] - dy] as Pt}}} halte={{r: t > TUETE - 0.3 ? <g transform="translate(4 -84)"><MandelTuete x={0} y={0} s={0.98} r={3 + 5 * Math.sin(t * 2.2)} t={t} /></g> : undefined, l: t > TUETE + 0.36 && t < WURF ? <Mandel s={0.9} /> : undefined}} blink={takt(t, 0.4, 2.6)} sprich={Math.max(1.1 * auf, 0.4 * kau * Math.max(0, Math.sin(t * 17)))} />
  {reib > 0 && [0, 1].map((i) => { const h = (hauch + i * 0.5) % 1; return <path key={i} transform={`translate(${n2(566 + 90 * h)} ${n2(730 - 70 * h)}) scale(${n2(0.5 + 1.1 * h)})`} d="M -30 10 C -44 -14 -14 -30 2 -18 C 14 -36 46 -22 38 0 C 50 18 18 30 4 20 C -10 32 -34 26 -30 10 Z" fill={P} opacity={n2(0.75 * reib * Math.sin(Math.PI * h))} />; })}
  <Schlag t={t} a={FANG} x={MUNDP[0]} y={MUNDP[1] - 40} r={170} l={70} n={8} von={-165} bis={-15} c={P} />
  {t >= WURF && u < 1 && <g transform={`translate(${n2(mix(von[0], MUNDP[0], u))} ${n2(mix(von[1], MUNDP[1], u) - 4 * 400 * u * (1 - u))}) rotate(${n2(u * 760)})`}><Mandel s={1.5} /></g>}
  <StandVorn t={t} /></KamG></Svg></AbsoluteFill>; };
const Mandel: React.FC<{s?: number}> = ({s = 1}) => <g transform={`scale(${s})`} stroke={K} strokeLinejoin="round"><path d="M 0 -21 C 16 -13 16 13 0 19 C -16 13 -16 -13 0 -21 Z" fill="#C9BBA3" strokeWidth={5} /><path d="M 0 -11 V 10" strokeWidth={2.8} /></g>;

// =====================================================================================================
// HANDY: das Bild wird das Video, Folgen, Loop
// =====================================================================================================
const SC = POV_LINKS.screen, HS = 1.34, HANDY: Pt = [540, 900];
const SO: Pt = [HANDY[0] - (SC.w * HS) / 2, HANDY[1] - (SC.h * HS) / 2];
const KPT = SC.w / 390, H_PT = SC.h / KPT;
const KN_BILD: Pt = [SO[0] + 358 * KPT * HS, SO[1] + (H_PT - 330 + 22) * KPT * HS];
const K_KNOPF: Kam = umPunkt(KN_BILD, [690, 900], 1.36), K_VOLL: Kam = umPunkt(HANDY, [540, 960], 1084 / (SC.w * HS));
const sVoll = 1080 / SC.w, sDeckt = SC.h / 1920;
const p9 = (t: number) => Math.min(seg(t, T9, FEED_E, weich), 1 - seg(t, TLA, TLE, weich));
const Video: React.FC<{t: number; bw: number; bh: number}> = ({t, bw, bh}) => { const s = mix(1 / sVoll, sDeckt, p9(t)) * (bw / SC.w); return <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: K}}>
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${n2(bw / 2 - 540 * s)}px, ${n2(bh / 2 - 960 * s)}px) scale(${s.toFixed(5)})`}}><StubeSz t={t} /></div></div>; };
const Decke: React.FC<{t: number}> = ({t}) => <AbsoluteFill style={{background: '#DCD3C3'}}><Svg>{Array.from({length: 7}, (_, i) => <path key={i} d={`M ${-40 + i * 200} -40 C ${-70 + i * 200 + 16 * Math.sin(t + i)} 600 ${10 + i * 200} 1200 ${-40 + i * 200} 1980`} fill="none" stroke="#CDC2AF" strokeWidth={i % 2 ? 24 : 7} />)}{Array.from({length: 24}, (_, i) => <path key={i} transform={`translate(${60 + (i % 4) * 320 + (Math.floor(i / 4) % 2) * 160} ${120 + Math.floor(i / 4) * 330}) rotate(${n2(6 * Math.sin(t * 0.9 + i))}) scale(1.9)`} d="M 0 -20 L 5 -6 L 20 -6 L 8 3 L 13 18 L 0 9 L -13 18 L -8 3 L -20 -6 L -5 -6 Z" fill={P} />)}</Svg></AbsoluteFill>;
const Ende: React.FC<{t: number}> = ({t}) => {
  if (t >= TLE) return <StubeSz t={t} />;
  const u = p9(t), n = seg(t, FEED_E - 0.1, TAP - 0.02, io) * (1 - seg(t, WENDE, RUECK_E, sanft)), k = zoomUm(kamMix(kamMix(K_VOLL, RUHE, u), K_KNOPF, n), [690, 900], mix(1, 1.02, n * seg(t, TAP, WENDE, lin)));
  const dt = t - TAP, punkt = dt > -0.08 && dt < 0.4 ? {r: 30 + 22 * seg(dt, 0, 0.4, io), o: 0.38 * (dt < 0 ? (dt + 0.08) / 0.08 : 1 - seg(dt, 0.05, 0.4, io))} : null;
  const ui = t < TLA ? 1 - seg(t, T9 + 0.12, FEED_E - 0.04, io) : seg(t, TLA, TLA + 0.2, io), neig = (2.2 * Math.sin(Math.PI * seg(t, WENDE, TLA, sanft)) + 0.5 * Math.sin(t * 1.8) * n + 5 * Math.sin(Math.PI * seg(t, T9, FEED_E + 0.1))) * Math.min(1, u * 3), griff = Math.min(seg(t, T9 + 0.16, FEED_E + 0.02, aus), 1 - seg(t, TLA + 0.02, TLA + 0.3, ein));
  return <AbsoluteFill><Decke t={t} /><Kamera k={k}><div style={{position: 'absolute', inset: 0, transformOrigin: '540px 900px', transform: `rotate(${n2(neig)}deg)`}}>
    <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={t * FPS} insel greif={griff}><TikTokKommentare w={SC.w} h={SC.h} offen={0} thema="dunkel" insel={false} eigen folgen={dt >= 0 ? dt : undefined} kanal={KANAL.name} beschreibung="Hand aufs Herz. #psychofalle" video={(bw, bh) => <div style={{position: 'relative', width: bw, height: bh}}><Video t={t} bw={bw} bh={bh} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(20,18,15,0) 58%, rgba(20,18,15,.72) 100%), linear-gradient(to right, rgba(20,18,15,0) 78%, rgba(20,18,15,.42) 100%), linear-gradient(to bottom, rgba(20,18,15,.78) 0%, rgba(20,18,15,.55) 9%, rgba(20,18,15,0) 20%)'}} /></div>} />
      {ui > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: SC.w, height: SC.h, opacity: ui}}><Video t={t} bw={SC.w} bh={SC.h} /></div>}</PovHandyLinks></div>
    {punkt && <div style={{position: 'absolute', left: KN_BILD[0] - punkt.r, top: KN_BILD[1] - punkt.r, width: punkt.r * 2, height: punkt.r * 2, borderRadius: '50%', background: '#FFFFFF', opacity: punkt.o}} />}
  </Kamera></AbsoluteFill>;
};

// ---------- Ablauf ----------
const Kipp: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(y)}px)`}}>{children}</div>;
const Welt: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < TAUCH1E) return <AbsoluteFill><StubeSz t={t} /><Witzblase t={t} /></AbsoluteFill>;
  if (t < VORBEI_M) return <AutoSz t={t} />;
  if (t < ZURUECK) return <MarktSz t={t} />;
  if (t < AUGE1) return <AbsoluteFill><StubeSz t={t} /><Witzblase t={t} /></AbsoluteFill>;
  if (t < AUGE1E) return <Pupille t={t} rein={AUGE1}><MarktSz t={t} /></Pupille>;
  if (t < AUGE2) return <MarktSz t={t} />;
  if (t < AUGE2E) return <Pupille t={t} raus={AUGE2}><MarktSz t={t} /></Pupille>;
  if (t < T9W) return <AbsoluteFill><StubeSz t={t} />{t > KARTEN[0] - 0.05 && <News t={t} />}</AbsoluteFill>;
  if (t < T9WE) { const y = seg(t, T9W, T9WE, weich); return <AbsoluteFill><Kipp y={-1920 * y}><StubeSz t={t} /></Kipp><Kipp y={1920 * (1 - y)}><WandSz t={t} /></Kipp></AbsoluteFill>; }
  if (t < ZELLE) return <WandSz t={t} />;
  if (t < STAND) { const g = seg(t, STAND - 0.24, STAND, io); return <AbsoluteFill><WandSz t={t} /><AbsoluteFill style={{clipPath: `circle(${n2(1500 * g)}px at 560px 700px)`}}><StandSz t={t} /></AbsoluteFill></AbsoluteFill>; }
  if (t < AUGE3) return <StandSz t={t} />;
  if (t < AUGE3E) return <Pupille t={t} raus={AUGE3}><StandSz t={t} /></Pupille>;
  if (t < T9) return <StubeSz t={t} />;
  return <Ende t={t} />;
};

// ---------- Bildtexte ----------
const MUND: Pt = [GES[0] + 146, GES[1] + 124];
const duMund = (t: number): Pt => { const m = mundWeg(DU_R, t, 1.715, 418); return [MUND[0] + m[0], MUND[1] + m[1]]; };
const BL = {x: 500, y: 325, b: 860, h: 290, fs: 110}, PLK = {x: 500, y0: 182, h: 286, b: 800};
const FRESSE_PX = 152, FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 30;
const blasenPfad = (unten: number, h: number, zip: number, sp: Pt) => {
  const l = BL.x - BL.b / 2, re = BL.x + BL.b / 2, r = Math.min(84, h / 2), o = unten - h, mx = 742, hw = 42;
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
      <Zeile x={BL.x - 440} y={BL.y - 118}><W a={E.ich0}>ICH</W><W a={E.hab0}>HAB</W><W a={E.keine0} last>KEINE</W></Zeile><Zeile x={BL.x - 440} y={BL.y + 0}><W a={E.vorurteile0} last>VORURTEILE.</W></Zeile></div>}
  </div>;
};
const Hook: React.FC<{t: number}> = ({t}) => {
  const LANDE = FRESSE - 3 / FPS, AUFA = MIT + 0.12, fall = seg(t, 3 / FPS, LANDE, ein), weg = seg(t, MIT, MIT + 0.22, ein), strich = seg(t, FRESSE, FRESSE + 0.3, aus);
  const h = t < AUFA ? Math.max(40, Math.min(BL.h, BL.y + BL.h / 2 + 8 - (PLK.y0 + PLK.h - 640 * (1 - fall)))) : Math.max(40, mix(40, BL.h, federSchwing(t - AUFA, 9, 17)));
  const zip = t < AUFA ? 1 - seg(t, LANDE - 0.1, LANDE, io) : seg(t, AUFA + 0.04, AUFA + 0.26, aus), zu = seg(t, WEIT - 0.06, WEIT + 0.12, ein);
  const zuck = 1 + 0.035 * Math.sin(Math.PI * cl(t / 0.17));
  return <>
    {zu < 1 && <Blase t={t} h={h} s={zu > 0 ? 1 - zu : zuck} zip={zip} sp={duMund(t)} />}
    {fall > 0 && weg < 1 && <div style={{position: 'absolute', inset: 0, transformOrigin: '510px 400px', transform: `translateY(${n2(-640 * (1 - fall) - 700 * weg)}px) rotate(${n2(-1.4 + 2.6 * (1 - fall) + 6 * weg)}deg) scale(${schlag(t, FRESSE, 0.05).toFixed(4)})`}}>
      <Svg><rect x={PLK.x - PLK.b / 2} y={PLK.y0} width={PLK.b} height={PLK.h} rx={22} fill={P} stroke={K} strokeWidth={9} /></Svg>
      <Zeile y={PLK.y0 + 22}><span style={{fontSize: 88, letterSpacing: -2, color: K}}>HALT DEINE</span></Zeile>
      <Zeile y={PLK.y0 + 100}>{t >= FRESSE && <span style={{display: 'inline-block', fontSize: FRESSE_PX, letterSpacing: -6, color: K, transform: `scale(${knall(t, FRESSE - 0.05).toFixed(4)})`, transformOrigin: '50% 70%'}}>FRESSE</span>}</Zeile>
      <Rot d={rotStrichPfad({x: 510 - FRESSE_W / 2, y: PLK.y0 + 100 + 0.865 * FRESSE_PX + 2, w: FRESSE_W, h: 30}, 'hk', 0.03)} p={strich} size={17} seed="hk" />
    </div>}
  </>;
};const Knopf: React.FC<{x: number; b: number; an: number; t: number; dy?: number; children: string}> = ({x, b, an, t, dy = 0, children}) => t < an ? null : <div style={{position: 'absolute', left: x, top: n2(392 + dy + 170 * (1 - feder(t - an, 2.8, 0.6))), width: b, height: 190, borderRadius: 95, background: P, border: `9px solid ${K}`, boxSizing: 'border-box', textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 138, lineHeight: '168px', letterSpacing: -5, color: K, transform: `scale(${knall(t, an).toFixed(4)}) rotate(${n2(1.4 * Math.sin(t * 3 + x))}deg)`}}>{children}</div>;
const BildText: React.FC<{t: number}> = ({t}) => {
  if (t < WEIT + 0.14) return <Hook t={t} />;
  if (t >= AUGE2E - 0.1 && t < DUNKEL + 0.1) { const p = seg(t, AUGE2E - 0.08, E.kopf5 + 0.02, io), w = seg(t, WISCH + 0.02, DUNKEL + 0.09, ein); return <Svg><g transform={`translate(${n2(500 + 1000 * w)} ${n2(316 + 8 * Math.sin(t * 2) - 160 * w)}) rotate(${n2(34 * w)}) scale(0.86)`}><KinoMini t={t} p={p} /></g></Svg>; }
  if (t >= E.warum6 - 0.05 && t < NEWS) { const o = seg(t, NEWS - 0.14, NEWS, ein); return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-700 * o)}px)`}}>{([['WARUM', E.warum6, 236], ['TUST DU DAS?', E.tust6, 360]] as [string, number, number][]).map(([w, a, y]) => t >= a - 0.03 && <Zeile key={w} y={y}><span style={{display: 'inline-block', fontSize: 128, letterSpacing: -5, color: P, transform: `scale(${knall(t, a - 0.03).toFixed(4)})`}}>{w}</span></Zeile>)}</div>; }
  if (t >= E.sofort11 && t < JA - 0.02) { const p = seg(t, E.sofort11, E.bild11 + 0.3, io), w = 1 - seg(t, JA - 0.2, JA - 0.03, ein); return <Svg><g transform={`translate(500 ${n2(330 + 8 * Math.sin(t * 2))}) scale(${n2(0.92 * w)})`}><KinoMini t={t} p={p} /></g></Svg>; } // das Bild im Kopf ist wieder da
  if (t >= JA - 0.02 && t < T9 + 0.1) return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-760 * seg(t, T9 - 0.1, T9 + 0.08, ein))}px)`}}><Knopf x={70} b={280} an={JA} t={t} dy={wiege(t)}>JA</Knopf><Knopf x={560} b={400} an={NEIN} t={t} dy={-wiege(t)}>NEIN</Knopf>
    <Rot d={rotKreisPfad({x: 30, y: 350, w: 960, h: 274}, 'jn', 40)} p={seg(t, KREIS, KREIS + KREIS_D, aus)} size={18} seed="jn" /></div>;
  if (t > MAL - 0.05) { const dt = t - MAL, g = mix(federSchwing(dt, 9, 13), 1, seg(t, LT - 0.35, LT - 0.12, io)); return dt <= 0 ? null : <Blase s={Math.max(0.02, t > LT - 0.1 ? 1 : g)} sp={duMund(t - LT)} />; }
  return null;
};

// ---------- Untertitel ----------
const NO_CAP = new Set([0, 6]);
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
const imBildwort = (w: Wd) => w.line === 11 && w.start > E.ja11 - 0.02;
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
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : saetze(WORDS.filter((w) => w.line === li)).flatMap((q) => chunk(q, li === 12 ? 16 : 38)).map((ws) => ({li, ws}))));
const BIS: Record<number, number> = {13: LT - 0.25, 11: E.ja11 - 0.05, 1: 5.5, 2: 8.12, 5: 17.1};
const PLAK = new Set(LINES), DUNKEL_Z = new Set<number>();
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => c.ws[0].start - 0.08;
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1], weiter = next && next.li === c.li && next.ws[0].start - c.ws[c.ws.length - 1].end < 0.5;
  const ende = Math.min(c.ws[c.ws.length - 1].end + 0.32, BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const plakette = PLAK.has(c.li), [lx, lw] = c.li === 12 ? [100, 540] : c.li === 13 ? [165, 690] : [100, 780], top = 1250;
  const zl = umbruch2(c.ws, lw - 48), zeilen = zl.reduce<Wd[][]>((a, w) => { if (w) a[a.length - 1].push(w); else a.push([]); return a; }, [[]]), breit = Math.min(lw, Math.ceil(Math.max(...zeilen.map((q) => textBreite(q.map((w) => w.text).join(' '), 56, 600))) + 92));
  const folge = idx > 0 && CHUNKS[idx - 1].li === c.li, o = plakette && folge ? (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1)) : plakette ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  const rein = plakette && !folge ? seg(t, ab(c), ab(c) + 0.1, aus) : 1, [an, noch] = DUNKEL_Z.has(c.li) ? [P, '#8E877C'] : [K, G];
  return <div style={{position: 'absolute', left: lx, width: lw, top, height: 170, display: 'flex', justifyContent: 'center', alignItems: plakette ? 'flex-start' : 'center', opacity: o}}>
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, whiteSpace: 'nowrap', width: breit, padding: plakette ? '10px 24px' : '10px 0px', boxSizing: 'border-box', background: plakette ? P : undefined, borderRadius: 24, clipPath: rein < 1 ? `inset(0 ${n2((1 - rein) * 100)}% 0 0 round 24px)` : undefined}}>
      {zl.map((w, k) => w === null ? <span key={k} style={{flexBasis: '100%', height: 0}} /> : <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? an : noch}}>{w.text.replace("'", '’')}</span>)}
    </div>
  </div>;
};
export const Witz41: React.FC = () => {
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
      <Audio src={staticFile('ep-witz/mix.wav')} />
    </AbsoluteFill>
  );
};
export const WITZ_ZEITEN = {FRESSE, WEIT, ZUM_ONKEL, BLASE_A, TAUCH1, VORBEI, VORBEI_M, VORBEI_E, STARR, ZURUECK, ZURUECK_E, GR_T, GR_C, GR_D, AUGE1, KINO_A, KINO_E, KNALL, LOESCH, LOESCH_E, AUGE2, AUGE2E, DUNKEL, NEWS, KARTEN, ANGST, HELL, T9W, EINER, RAUS, HAFT, ALLE, FREI, ZELLE, STAND, TUETE, MANDELN, AUGE3, JA, NEIN, KREIS, T9, TAP, WENDE, TLA, TLE, MAL, LT};
export const CoverWitz: React.FC = () => { const z = (q: string) => <div style={{color: K}}>{q}</div>; return <AbsoluteFill style={{background: P}}>
  <div style={{position: 'absolute', top: 310, width: 1080, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 10, color: G}}>PSYCHO-FALLE #14</div>
  <div style={{position: 'absolute', left: 40, width: 1000, top: 390, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 164, lineHeight: 1.03, letterSpacing: -8}}>{z('ER WOLLTE')}{z('NUR')}<div style={{color: R}}>MANDELN.</div></div>
  <Svg><Er x={540} y={2030} s={1.42} tisch={540} f={0} ausdruck="warm" haltung="handy" dreh={6} blink={0} /><MandelTuete x={808} y={1788} s={1.5} r={4} t={0.4} /><TuetenDaumen x={818} y={1832} s={1.36} /></Svg></AbsoluteFill>; };
