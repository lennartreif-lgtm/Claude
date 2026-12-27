// Paket 42 "Ich würde nie fremdgehen.", Psycho-Falle #15 (25.12.2026), Gerüst nach Witz41.tsx, CI 2.0, Figuren aus Figuren2D.tsx (Stil "Klare Form").
// Leitbild: das umgedrehte Handy auf der Party. Regel: Was nur in deinem Kopf ist (Verehrer, Krone, Ausrede), zeichnet der Rotstift.
// Übergänge aus der Handlung: Schwenk über die Discokugel, das Handy vom Tresen wird das Handy von oben, Fahrt in die Kameralinse ins Dunkle, unter dem Handy liegt ihr Zimmer, sie macht das Licht aus, Pupille auf.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-treu/timeline.json';
import MUNDWEG from '../public/ep-treu/mund.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW} from './components/SchonWelt';
import {TikTokKommentare, textBreite, KANAL} from './components/AppEcht';
import {PovHandyLinks, POV_LINKS} from './components/Erwachsene';
import {Figur, spiel, zug, mundOrt} from './components/Figuren2D';
import type {Rolle, Wer, Haltung} from './components/Figuren2D';
import {Schlag, feder} from './components/Spiel';
import {Stift} from './components/WitzWelt';
import {Raum, Gaeste, Tresen, Becher, HandyFlach, HandyOben, Sperrbild, Daheim, TH, KUGEL, HO} from './components/PartyWelt';
import {Weichzug} from './components/Uebergaenge';
import {Kam, Pt, RUHE, Kamera, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag, umPunkt, insBild, zoomUm, drift} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
// Fassung vom 26.12.2026: Die Zuschauerfrage steht früh. ALT übersetzt die neue Zeilenfolge in die Nummern, mit denen dieser Film gebaut ist.
const ALT = [0, 1, 2, 3, 10, 4, 5, 6, 7, 8, 9, 11, 12];
const E = Object.fromEntries(Object.entries(tl.ev as Record<string, number>).map(([k, v]) => [k.replace(/\d+$/, (n) => String(ALT[+n])), v])) as Record<string, number>;
type Wd = {text: string; start: number; end: number; line: number};
const WORDS = (tl.words as Wd[]).map((w) => ({...w, line: ALT[w.line]}));
const FPS = 30;
export const TREU_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LOOP = TREU_FRAMES - 1; // dieser Frame ist Frame 0
const LT = LOOP / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS;
const auf = (s: number) => Math.floor(s * FPS) / FPS;
const lin = (x: number) => cl(x);
const weich = (u: number) => 0.5 * io(u) + 0.5 * sanft(u);
const kamMix = (a: Kam, b: Kam, u: number): Kam => ({cx: mix(a.cx, b.cx, u), cy: mix(a.cy, b.cy, u), z: mixZ(a.z, b.z, u)});
const n2 = (v: number) => +v.toFixed(2);
// ---------- Zeitplan ----------
const FRESSE = auf(E.fresse0), MIT = E.mit0, WEIT = fr(E.z1 - 0.3), DREH = fr(E.solange1 - 0.16), ZUR_KUGEL = fr(E.z2 - 0.5), RUNTER = fr(E.party2 - 0.16), ZU_IHR = fr(E.jemand2 + 0.12);
const REDEN = fr(E.z3 - 0.34), STUNDEN = fr(E.redet3 - 0.1), STUNDEN_E = E.stunden3 + 0.72, ZU_DIR = fr(E.dass3 - 0.3), SATZ = fr(E.vergeben3 - 0.1), SCHLUCK = fr(E.sagst3 - 0.02);
const SUMM = fr(E.z4 - 0.42), ZUM_HANDY = fr(E.handy4 - 0.34), LEUCHT = auf(E.leuchtet4), OBEN = fr(E.komm4 - 0.3), OBEN_A = OBEN - 13 / FPS, KARTE = fr(E.komm4 - 0.16);
const GREIF = fr(E.z5 - 0.42), UM = fr(E.drehst5 - 0.02), UM_E = UM + 0.52, LOS = fr(UM_E + 0.1), LINSE = fr(E.z6 - 0.62), LINSE_E = LINSE + 15 / FPS;
const SPOT = LINSE_E, HELL = fr(E.und8 - 0.12), KRONE = fr(E.fuehlt8 - 0.1), AUSREDE = fr(E.ist8 - 0.1), DOCH = auf(E.doch9), ZUM_H2 = fr(DOCH + 0.16), OBEN2 = fr(E.du9 + 0.1), OBEN2_A = OBEN2 - 11 / FPS;
const AUFD = fr(E.hast9 + 0.06), AUFD_E = AUFD + 0.62, REIN = fr(E.den9 - 0.02), REIN_E = REIN + 22 / FPS, S_E = WORDS.filter((w) => w.line === 9).slice(-1)[0].end, LICHTAUS = fr(S_E + 0.2);
const AUGE = fr(S_E + 0.38), AUGE_E = AUGE + 13 / FPS, JA = fr(S_E + 0.78), NEIN = fr(S_E + 0.92), KREIS = fr(S_E + 1.0), JA_F = auf(E.ja10), NEIN_F = auf(E.nein10), FRAGE_WEG = SUMM - 0.06, KREIS_D = 0.26;
// Fassung B (25.12.2026): ohne den langen Folg-Satz. Fassung C (26.12.2026): kurzer Folg-Satz. Das Handy mit dem Folgen-Knopf läuft in der Pause nach der Frage und unter dem Loop-Satz.
const T9 = fr(S_E + 1.42), FEED_E = T9 + 15 / FPS, TAP = fr(E.mir11 + 0.06);
const TLA = fr(E.das12 + 0.02), TLE = TLA + 16 / FPS, WENDE = TLA - 2 / FPS, RUECK_E = TLE, MAL = Math.max(E.mal12, TLE);
const BLUR: [number, number][] = [[WEIT + 0.1, WEIT + 0.45], [ZUR_KUGEL + 0.12, ZUR_KUGEL + 0.45], [RUNTER + 0.12, RUNTER + 0.5], [ZU_DIR + 0.12, ZU_DIR + 0.45], [OBEN_A + 0.1, OBEN - 0.03], [OBEN + 0.03, OBEN + 0.2], [LINSE + 0.12, LINSE_E - 0.04], [ZUM_H2, OBEN2 - 0.03], [OBEN2 + 0.03, OBEN2 + 0.18], [REIN + 0.2, REIN_E - 0.18], [AUGE, AUGE_E - 0.05], [T9 + 0.05, FEED_E - 0.08], [TLA + 0.08, TLE - 0.08]];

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
// PARTY (Zeile 0 bis 4, 6 bis 8, 10, Video im Handy, 11)
// =====================================================================================================
const DU = {x: 420, s: 1.1, tisch: 372}, SIE = {x: 884, s: 1.06, tisch: 372};
const auge = (q: {x: number; s: number; tisch: number}): Pt => [q.x, TH - q.tisch * q.s];
const D: Pt = auge(DU), GES: Pt = [440, 850], TEL: Pt = [566, 1150];
const K_HOOK = umPunkt(D, GES, 1.75), K_WEIT = umPunkt([560, 640], [540, 980], 0.82), K_KUGEL = umPunkt(KUGEL, [540, 860], 1.75), K_BEIDE = umPunkt([655, 640], [540, 690], 1.0), K_SIE = umPunkt(auge(SIE), [570, 740], 1.36), K_UHR = umPunkt([655, 560], [540, 595], 0.96), K_DU = umPunkt(D, [440, 900], 1.72), K_DU2 = umPunkt(D, [450, 905], 1.86);
const K_TEL = umPunkt([610, 900], [540, 900], 1.12), K_TELNAH = umPunkt([TEL[0], TEL[1] - 10], [HO.x, HO.y], 3.9), K_SPOT = umPunkt(D, [500, 960], 1.5), K_SPOT2 = umPunkt(D, [500, 940], 1.24), K_KRONE = umPunkt(D, [500, 960], 1.36), K_AUSREDE = umPunkt([600, 640], [540, 885], 1.05);
const anlauf = (x: number) => { const u = cl(x); return u * u * (1.6 - 0.6 * u); };
const PUP: Pt = [D[0] - 31 * DU.s, D[1]];
const KAMS: KamKey[] = [{t: -99, k: K_HOOK, d: 0}, {t: WEIT, k: K_WEIT, d: 0.66}, {t: ZUR_KUGEL, k: K_KUGEL, d: 0.66}, {t: RUNTER, k: K_BEIDE, d: 0.72}, {t: ZU_IHR, k: K_SIE, d: 0.8}, {t: REDEN, k: K_UHR, d: 0.78}, {t: ZU_DIR, k: K_DU, d: 0.66}, {t: SATZ + 0.2, k: K_DU2, d: 1.2, e: sanft}, {t: SUMM - 0.12, k: K_TEL, d: 0.66},
  {t: ZUM_HANDY + 0.1, k: umPunkt([TEL[0], TEL[1] - 90], [540, 960], 1.5), d: 0.8}, {t: OBEN_A, k: K_TELNAH, d: 13 / FPS, e: anlauf}, {t: OBEN + 0.5, k: K_SPOT, d: 0.01}, {t: E.weil7 - 0.2, k: K_SPOT2, d: 1.1, e: sanft}, {t: KRONE - 0.1, k: K_KRONE, d: 1, e: sanft}, {t: HELL, k: K_AUSREDE, d: 0.8}, {t: ZUM_H2, k: K_TELNAH, d: OBEN2 - ZUM_H2, e: anlauf}, {t: OBEN2 + 0.5, k: K_HOOK, d: 0.01}];
// Zoom hält den Zielpunkt im Bild: Bildort und Größe laufen getrennt
const zuPunkt = (p: Pt, von: Kam, ziel: Pt, z: number, u: number): Kam => umPunkt(p, mixP(insBild(von, p), ziel, cl(u * 1.25)), mixZ(von.z, z, u));
// ---------- Rollen: wer tut wann was (Zeit t der Handlung, nach T9 läuft sie negativ auf den Loop zu) ----------
const Z = (x: number) => x - LT;
const mundW = (t: number) => (mund(t - 0.066) + mund(t - 0.033) + mund(t) + mund(t + 0.033) + mund(t + 0.066)) / 5;
const redet = (t: number, a: number, e: number) => mundW(t) * seg(t, a - 0.05, a + 0.1, lin) * (1 - seg(t, e, e + 0.15, lin));
const plaudert = (t: number, a: number, e: number, k: number) => 0.55 * Math.max(0, Math.sin(t * 8.5 + k) + 0.35 * Math.sin(t * 13 + k)) * seg(t, a, a + 0.15, lin) * (1 - seg(t, e, e + 0.15, lin));
const wiege = (t: number) => 46 * Math.sin((t - NEIN - 0.3) * 4.6) * seg(t, NEIN + 0.3, NEIN + 0.7, lin) * (1 - seg(t, T9 - 0.34, T9 - 0.04, lin));
// Regel: je Person eine große Geste zugleich, Weg 0,7 bis 1,1 s.
const BECHER_AN = WEIT + 0.52, BECHER_WEG = OBEN + 0.4; // die Hand ist dann hinter der Tresenkante oder nicht im Bild
const DU_R: Rolle = {k: 3,
  r: [{t: -99, a: 'hoch', dx: 16, dy: 34}, {t: Z(T9) + 0.04, a: 'ruhe', d: 1.1}, {t: -0.98, a: 'herz', d: 0.94},
    {t: WEIT - 0.3, a: 'ruhe', d: 1}, {t: REDEN + 0.1, a: 'offen', d: 0.95}, {t: E.zwei3 + 0.1, a: 'ruhe', d: 0.95}, {t: SCHLUCK - 0.14, a: 'mund', d: 0.7}, {t: E.faengt10 - 0.3, a: 'offen', d: 0.95}, {t: SUMM, a: 'ruhe', d: 0.95}, {t: OBEN + 0.4, a: 'ruhe'}, {t: E.warum6 - 0.1, a: 'schulterz', dx: -30, d: 0.85}, {t: E.das6 + 0.4, a: 'ruhe', d: 0.95}, {t: KRONE - 0.05, a: 'herz', d: 0.95}, {t: HELL + 0.1, a: 'ruhe', d: 1}, {t: AUSREDE - 0.25, a: 'schulterz', dx: -44, d: 0.95},
    {t: AUGE - 0.6, a: 'hoch', dx: 16, dy: 34, d: 0.4}],
  l: [{t: -99, a: 'hoch', dx: -31, dy: 34}, {t: Z(T9) + 0.04, a: 'quer', d: 0.95, bogen: 0.42}, {t: Z(TLA) + 0.02, a: 'ruhe', d: 0.95}, {t: E.ich0 + 0.1, a: 'abwehr', d: 0.85}, {t: WEIT - 0.4, a: 'ruhe', d: 0.9},
    {t: WEIT + 0.55, a: 'prost', dx: 26, dy: -50, d: 0.95}, {t: E.keiner1 + 0.05, a: 'glas', d: 1}, {t: RUNTER, a: 'prost', d: 1}, {t: REDEN, a: 'glas', d: 1}, {t: E.redet3 + 0.35, a: 'prost', d: 1}, {t: ZU_DIR, a: 'ruhe', dy: 60, d: 0.9}, {t: E.warum6 - 0.1, a: 'schulterz', dx: -30, d: 0.85}, {t: E.das6 + 0.4, a: 'ruhe', d: 0.95},
    {t: AUGE - 0.6, a: 'hoch', dx: -31, dy: 34, d: 0.4}],
  x: [[-99, 0], [Z(T9) + 0.3, 0.7], [Z(TLA) - 0.1, 0, 0.75], [E.ich0 + 0.1, -0.5, 0.6], [E.nie0 - 0.05, 0.5, 0.6], [E.fremdgehen0 + 0.15, 0, 0.6], [WEIT + 0.35, -0.75, 0.8], [E.dich1 - 0.1, 0.75, 0.9], [E.will1 + 0.1, 0.1, 0.7], [RUNTER + 0.1, 0.8, 0.9], [ZU_DIR + 0.1, 0.35], [SCHLUCK - 0.05, -0.55, 0.55], [E.ehrlich10 - 0.1, 0, 0.6], [SUMM + 0.05, 0.55, 0.7], [OBEN + 0.4, 0, 0.01], [E.tust6, 0.2], [E.weil7 + 0.1, -0.7, 0.9], [E.noch7, 0.7, 1], [KRONE - 0.1, 0, 0.8], [HELL + 0.05, 0.75, 0.8], [AUSREDE, 0.1, 0.7], [DOCH - 0.02, 0.5, 0.3], [AUGE - 0.6, 0, 0.3], [KREIS + 0.02, 0, 0.32]],
  y: [[-99, 0], [0.14, -1.1, 0.34], [MIT + 0.02, 0, 0.6], [WEIT + 0.4, -0.25], [E.will1, 0.35, 0.8], [RUNTER, 0], [SCHLUCK, 0.4, 0.5], [E.ehrlich10 - 0.1, -0.2, 0.6], [SUMM + 0.05, 0.95, 0.6], [OBEN + 0.4, 0.2, 0.01], [E.tust6, -0.1], [E.weil7 + 0.1, -0.5, 0.9], [KRONE, -0.35, 0.8], [HELL + 0.1, 0], [AUSREDE, -0.4, 0.7], [DOCH - 0.02, 0.9, 0.35], [AUGE - 0.6, 0, 0.3], [KREIS + 0.02, 0, 0.32]],
  roll: [[-99, 0], [Z(T9) + 0.2, 4], [Z(TLA) - 0.05, 0, 0.9], [E.ich0 + 0.1, -4], [E.fremdgehen0, 3], [WEIT + 0.3, -4, 1], [E.dich1 - 0.1, 4, 1], [E.will1 + 0.1, 7, 1], [RUNTER, 2], [ZU_IHR + 0.2, 6, 1], [REDEN + 0.1, -3, 1], [E.zwei3 + 0.2, 5, 1], [ZU_DIR + 0.2, 0], [SCHLUCK, -6, 0.6], [E.ehrlich10 - 0.1, 0, 0.7], [E.da10 - 0.1, 4, 0.8], [SUMM, 3], [OBEN + 0.4, 0, 0.01], [E.warum6 + 0.05, 6], [E.weil7, -4, 1], [E.noch7, 4, 1], [KRONE, 0], [HELL + 0.1, 5, 1], [AUSREDE, -4], [AUGE - 0.6, 0, 0.3], [KREIS + 0.02, 0, 0.32]],
  biegen: [[-99, 0], [Z(T9) + 0.1, 2], [Z(TLA) - 0.1, 0, 1], [E.ich0 + 0.1, -2], [E.fremdgehen0 - 0.1, 1.5], [WEIT + 0.2, -2.4, 1.1], [E.dich1 - 0.2, 2.2, 1.1], [RUNTER, 1], [REDEN + 0.1, 3, 1.1], [E.stunden3, 1, 1.1], [SCHLUCK - 0.05, -2, 0.7], [E.ehrlich10 - 0.1, 0, 0.8], [SUMM, 1.6], [OBEN + 0.4, 0, 0.01], [E.weil7, -2, 1.1], [E.noch7, 2, 1.1], [KRONE, 0], [HELL + 0.1, 2.4, 1.1], [AUGE - 0.6, 0, 0.3], [KREIS + 0.02, 0, 0.32]],
  duck: [[-99, 0], [0.3, 30, 0.3], [MIT, 0, 0.7], [E.will1 - 0.05, 34, 1], [RUNTER, 0, 0.9], [SCHLUCK - 0.05, 22, 0.6], [E.ehrlich10 - 0.1, 0, 0.7], [KRONE, -26, 1.1], [HELL + 0.2, 0, 1], [DOCH - 0.02, 36, 0.35], [AUGE - 0.6, 0, 0.3]], heb: [[-99, 0], [0.3, 0.6, 0.3], [MIT, 0], [SCHLUCK, 0.8, 0.5], [E.ehrlich10 - 0.1, 0, 0.6], [E.warum6 + 0.02, 1], [E.das6 + 0.35, 0], [AUSREDE - 0.1, 0.8], [DOCH + 0.3, 0]],
  lach: [[-99, 0], [E.redet3 + 0.3, 0.8], [ZU_DIR, 0]],
  miene: [[-99, 'stolz'], [Z(T9) + 0.1, 'froh'], [Z(TLA), 'stolz', 0.7], [0.14, 'ertappt', 0.26], [MIT + 0.02, 'genervt', 0.35], [E.ich0 - 0.02, 'stolz', 0.4], [WEIT + 0.4, 'froh', 0.7], [E.keiner1 + 0.05, 'sorge', 0.6], [RUNTER, 'ertappt', 0.4], [ZU_IHR + 0.1, 'froh', 0.6], [REDEN + 0.2, 'lacht', 0.5], [ZU_DIR + 0.1, 'froh', 0.4], [SCHLUCK - 0.08, 'ertappt', 0.35], [E.ehrlich10 - 0.1, 'ernst', 0.5], [JA_F, 'denkt', 0.4], [SUMM + 0.5, 'sorge', 0.5], [OBEN + 0.4, 'ernst', 0.01], [E.weil7, 'denkt', 0.6], [E.noch7 + 0.1, 'froh', 0.6], [KRONE, 'stolz', 0.6], [HELL + 0.2, 'grinst', 0.6], [AUSREDE - 0.05, 'weich', 0.5], [DOCH - 0.02, 'ertappt', 0.22], [AUGE - 0.6, 'ruhig', 0.3], [KREIS - 0.05, 'stolz', 0.38]], blink: [E.fremdgehen0 + 0.4, E.will1 + 0.2, E.das6 + 0.25, E.faengt10 - 0.1]};
const SIE_R: Rolle = {k: 5,
  l: [{t: -99, a: 'glas'}, {t: RUNTER + 0.3, a: 'prost', d: 1}, {t: REDEN, a: 'glas', d: 1}, {t: E.stunden3 + 0.1, a: 'prost', d: 1}, {t: SUMM - 0.3, a: 'glas', d: 1}],
  r: [{t: -99, a: 'ruhe'}, {t: ZU_IHR + 0.05, a: 'haare', d: 1}, {t: REDEN + 0.25, a: 'ruhe', d: 1}, {t: E.redet3 + 0.05, a: 'mund', d: 0.95}, {t: E.stunden3 + 0.4, a: 'offen', d: 1}, {t: SUMM, a: 'ruhe', d: 1}, {t: HELL + 0.05, a: 'offen', d: 1}],
  x: [[-99, -0.6], [ZU_IHR, -0.35, 0.8], [REDEN, -0.8], [SUMM + 0.2, -0.6], [HELL, -0.8]], y: [[-99, 0], [SUMM + 0.12, 0.85, 0.6], [HELL - 0.5, 0, 0.3]], roll: [[-99, 0], [RUNTER + 0.2, 4], [ZU_IHR + 0.25, -8, 1], [REDEN, 4, 1], [E.zwei3, -5, 1], [SUMM, 0], [HELL, -5, 1]], biegen: [[-99, -1], [ZU_IHR, 1.6, 1.1], [REDEN + 0.1, -3, 1.1], [E.stunden3, -1, 1.1], [HELL, -3, 1.1]],
  lach: [[-99, 0], [E.redet3, 1], [ZU_DIR, 0.3], [SUMM, 0]], miene: [[-99, 'froh'], [E.laechelt2 - 0.15, 'stolz', 0.4], [E.redet3 - 0.1, 'lacht', 0.5], [E.dass3, 'froh'], [SUMM + 0.2, 'denkt', 0.5], [HELL - 0.5, 'froh', 0.3]]};
// wo der Mund einer Figur gerade im Bild sitzt (Sprechblasen)
const mundBild = (wer: Wer, o: Rolle, ort: {x: number; s: number}, t: number, w: number, fest = 0): Pt => { const m = mundOrt(wer, spiel(o, t, w, {fest})); return insBild(kamBei(KAMS, t), [ort.x + m[0] * ort.s, TH + m[1] * ort.s]); };
const festBei = (tt: number) => tt >= AUGE && tt < T9 ? 1 - seg(tt, AUGE_E - 0.04, AUGE_E + 0.2, io) : 0;
const HERZ = 'M 0 30 C -44 0 -40 -36 -18 -36 C -6 -36 0 -26 0 -20 C 0 -26 6 -36 18 -36 C 40 -36 44 0 0 30 Z', KRONEN = 'M -66 40 L -80 -34 L -38 -4 L 0 -58 L 38 -4 L 80 -34 L 66 40 Z M -62 22 H 62';
// Verehrer: Köpfe aus einem Strich, nur in deinem Kopf
const FAN: {x: number; y: number; s: number; a: number; haar: string}[] = [
  {x: 170, y: 440, s: 0.92, a: E.wissen7, haar: 'M -78 -10 C -92 -110 92 -110 78 -10 C 60 -52 20 -60 -10 -74 C -26 -50 -60 -44 -78 -10'}, {x: 700, y: 410, s: 0.96, a: E.ob7, haar: 'M -78 -6 C -100 -120 100 -120 78 -6 C 96 60 96 110 82 140 M -78 -6 C -96 60 -96 110 -82 140 M -70 -34 C -30 -40 20 -56 34 -84 C 44 -56 60 -44 72 -34'},
  {x: 96, y: 744, s: 0.84, a: E.noch7 + 0.05, haar: 'M -78 -6 C -100 -120 100 -120 78 -6 C 96 50 90 80 84 96 M -78 -6 C -96 50 -90 80 -84 96 M -70 -36 C 0 -40 40 -60 70 -36'}, {x: 762, y: 726, s: 0.88, a: E.jemanden7 + 0.1, haar: 'M -76 -20 C -90 -70 -60 -96 -40 -84 C -30 -110 6 -110 14 -90 C 34 -110 66 -98 62 -76 C 88 -72 88 -40 76 -20'}];
const Fans: React.FC<{t: number}> = ({t}) => { const z = 1 - seg(t, HELL - 0.16, HELL + 0.12, io); return <>{FAN.map((q, i) => { const p = seg(t, q.a - 0.1, q.a + 0.5, io) * z, sch = Math.sin(t * 2.3 + i * 1.7), b = 1 + 0.12 * Math.max(0, Math.sin(t * 6 + i)) ** 2, S = (d: string, a: number, e: number, w = 9) => <Stift d={d} p={cl((p - a) / (e - a))} w={w} t={t} k={i + d.length} />; return p <= 0 ? null : <g key={i} transform={`translate(${q.x} ${n2(q.y + 11 * sch)}) rotate(${n2(5 * Math.sin(t * 1.6 + i))}) scale(${q.s})`}>
  {S('M -76 -30 C -82 40 -50 96 0 96 C 50 96 82 40 76 -30', 0, 0.35)}{S(q.haar, 0.2, 0.6)}{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 31} 2) scale(${n2(0.52 * b)})`}>{S(HERZ, 0.5, 0.8, 13)}</g>)}{S('M -30 48 Q 0 78 30 48', 0.7, 1)}
  {[0, 1].map((j) => { const h = (t * 0.55 + i * 0.31 + j * 0.5) % 1; return p > 0.95 && <g key={j} transform={`translate(${n2((i % 2 ? -1 : 1) * (70 + 90 * h))} ${n2(-70 - 90 * h)}) scale(${n2(0.55 * Math.sin(Math.PI * h))})`}><path d={HERZ} fill={R} /></g>; })}</g>; })}</>; };
const PartySz: React.FC<{t: number; k?: Kam}> = ({t: tt, k: kx}) => {
  const t = tt >= T9 ? tt - LT : tt, w = tt >= AUGE ? tt - LT : tt, k = kx ?? zoomUm(kamBei(KAMS, t), [500, 800], schlag(t, FRESSE, 0.03) * schlag(t, DOCH, 0.05));
  const dunkel = t > OBEN ? 1 - seg(t, HELL, HELL + 0.3, io) : 0, imSaal = t > ZUR_KUGEL + 0.4 && t < AUGE;
  const pend = 5 * Math.sin((t - SPOT) * 1.7 + 0.6), mD = Math.max(redet(tt, E.ich0, E.fremdgehen0 + 0.62), redet(tt, E.ehrlich10, E.nein10 + 0.5), redet(tt, E.und12, LT - 0.3), plaudert(t, E.zwei3, ZU_DIR, 1), redet(t, SATZ - 0.2, E.bist3 + 0.2));
  const du0 = spiel(DU_R, t, w, {mund: mD, fest: festBei(tt)}), si = spiel(SIE_R, t, w, {mund: Math.max(plaudert(t, REDEN + 0.1, E.zwei3, 0), plaudert(t, E.stunden3 + 0.2, SUMM - 0.4, 2), plaudert(t, HELL + 0.1, AUSREDE + 1, 3))}), wg = tt < T9 ? wiege(tt) / 1.92 : 0;
  const du: Haltung = wg ? {...du0, l: {...du0.l, h: [du0.l.h[0], du0.l.h[1] + wg]}, r: {...du0.r, h: [du0.r.h[0], du0.r.h[1] - wg]}} : du0;
  const komm = seg(t, RUNTER - 0.35, RUNTER + 0.75, aus), sieX = mix(1500, SIE.x, komm), uhr = 22 + 2 * (t > STUNDEN && t < AUGE ? seg(t, STUNDEN, STUNDEN_E, sanft) : 0);
  const becher = (ph: number, c: string) => <g transform="translate(20 -14)"><Becher s={0.84} c={c} kipp={3 * Math.sin(w * 1.7 + ph)} /></g>, stapel = (i: number) => (t > STUNDEN && t < AUGE ? federSchwing(t - (STUNDEN + 0.12 + i * 0.22), 9, 15) : 0);
  const summ = [SUMM, SUMM + 0.36].reduce((s, a) => s + (t > a && t < a + 0.26 ? 4.5 * Math.sin(t * 120) : 0), 0), an = t > LEUCHT - 0.02 && t < AUGE ? (t < OBEN + 0.4 ? seg(t, LEUCHT, LEUCHT + 0.1, lin) : 0) : 0, um = t > OBEN + 0.4 ? 1 : 0;
  const m = mundOrt('du', du), kw = du.roll + du.biegen * 1.25, kr = t > KRONE - 0.1 && t < DOCH + 0.5 ? seg(t, KRONE, KRONE + 0.55, io) : 0, faellt = Math.max(0, t - DOCH), a0 = ((kw - 90) * Math.PI) / 180;
  return <AbsoluteFill style={{background: P}}><Svg><KamG k={k}>
      <Raum t={w} uhr={uhr} uhrStark={seg(t, REDEN + 0.1, REDEN + 0.5, lin) * (1 - seg(t, ZU_DIR, ZU_DIR + 0.4, lin))} /><Gaeste t={w} />
      {imSaal && <Figur wer="fremd" x={sieX} s={SIE.s} y={TH + 9 * Math.abs(Math.sin(t * 8)) * (1 - komm)} q={si} halt={{l: becher(1, '#8E877C')}} />}
      {dunkel > 0 && <rect x={-1700} y={-1500} width={4800} height={4600} fill="#14120F" opacity={n2(0.93 * dunkel)} />}
      {/* ein Strahl der Discokugel bleibt auf dir stehen */}
      {dunkel > 0 && <g opacity={n2(dunkel)} transform={`rotate(${n2(pend)} ${KUGEL[0]} ${KUGEL[1]})`}><path d={`M ${KUGEL[0] - 40} ${KUGEL[1]} L -60 1500 H 800 L ${KUGEL[0] + 30} ${KUGEL[1]} Z`} fill={P} opacity={0.12} /><path d={`M ${KUGEL[0] - 24} ${KUGEL[1]} L 90 1500 H 660 L ${KUGEL[0] + 14} ${KUGEL[1]} Z`} fill={P} opacity={0.12} /></g>}
      {dunkel > 0 && <Fans t={t} />}
      <Figur wer="du" {...DU} y={TH} q={du} halt={{l: t > BECHER_AN && t < BECHER_WEG ? becher(0, '#CFC5B4') : undefined}} />
      {kr > 0 && <g opacity={n2(1 - seg(faellt, 0.3, 0.45, lin))} transform={`translate(${n2(DU.x + DU.s * (m[0] + 178 * Math.cos(a0) + 260 * faellt))} ${n2(TH + DU.s * (m[1] + 196 * Math.sin(a0) - 420 * faellt + 1500 * faellt * faellt) + 5 * Math.sin(t * 2.4))}) rotate(${n2(kw + 420 * faellt)}) scale(1.12)`}><path d={KRONEN} fill={P} opacity={kr > 0.9 ? 1 : 0} /><Stift d={KRONEN} p={kr} w={11} t={t} />{[0, 1, 2].map((i) => <Stift key={i} d={`M ${-60 + i * 60} ${i === 1 ? -92 : -74} v -34`} p={kr > 0.95 ? cl(Math.sin(t * 3.4 + i)) : 0} w={9} t={t} k={i} />)}</g>}
      <g style={dunkel > 0 ? {filter: `brightness(${n2(1 - 0.84 * dunkel)})`} : undefined}><Tresen t={w} becher={stapel} />
      {imSaal && <HandyFlach x={TEL[0]} y={TEL[1]} s={1.1} an={an} um={um} zitter={summ} />}</g>
      {imSaal && t < OBEN && <><Schlag t={t} a={SUMM + 0.02} x={TEL[0]} y={TEL[1] - 6} r={122} l={44} n={6} von={-165} bis={-15} /><Schlag t={t} a={SUMM + 0.38} x={TEL[0]} y={TEL[1] - 6} r={122} l={44} n={6} von={-165} bis={-15} /><Schlag t={t} a={LEUCHT} x={TEL[0]} y={TEL[1] - 20} r={130} l={90} n={9} von={-170} bis={-10} /></>}
    </KamG></Svg></AbsoluteFill>;
};

// =====================================================================================================
// HANDY VON OBEN: Nachricht, umdrehen, Linse, aufdecken
// =====================================================================================================
const LIN_P: Pt = [HO.x + 142, HO.y - 422], ZD = 1.8;
const LINSENFAHRT = umPunkt(LIN_P, [540, 900], 46);
const ObenSz: React.FC<{t: number}> = ({t}) => {
  if (t < OBEN2_A) { const u = seg(t, LINSE, LINSE_E, (x) => mix(x, io(x), 0.55)), ruhig = kamMix(umPunkt([HO.x, HO.y], [500, 800], 1.02), umPunkt([HO.x, HO.y - 60], [500, 790], 1.1), seg(t, OBEN, UM, sanft)), k = u > 0 ? umPunkt(LIN_P, mixP(insBild(ruhig, LIN_P), [540, 900], cl(u * 1.3)), mixZ(ruhig.z, LINSENFAHRT.z, u)) : ruhig;
    const an = 1 - seg(t, UM + 0.1, UM + 0.26, lin), greif = seg(t, GREIF, GREIF + 0.4, weich) * (1 - seg(t, LOS, LOS + 0.42, weich));
    return <AbsoluteFill style={{background: K}}><Svg><KamG k={k}><HandyOben t={t} flach={mix(0.2, 1, seg(t, OBEN - 1 / FPS, OBEN + 0.36, aus))} an={an} um={seg(t, UM, UM_E, io)} greif={greif} zitter={t > KARTE && t < KARTE + 0.24 ? 5 * Math.sin(t * 110) : 0} schirm={<Sperrbild t={t} karte={federSchwing(t - KARTE, 9, 15)} z={[seg(t, E.komm4 - 0.06, E.komm4 + 0.12, lin), seg(t, E.ich4 - 0.06, E.ich4 + 0.12, lin)]} />} /></KamG></Svg></AbsoluteFill>; }
  // Zeile 9: unter dem Handy liegt der Mensch, den du versteckt hast
  const u = seg(t, REIN, REIN_E, weich), k = kamMix(umPunkt([HO.x, HO.y], [500, 800], 1.02 + 0.03 * seg(t, OBEN2, REIN, lin)), umPunkt([HO.x, HO.y], [540, 960], ZD), u), puls = 0.75 + 0.25 * Math.sin(t * 9);
  return <AbsoluteFill style={{background: K}}><Svg><KamG k={k}><HandyOben t={t} flach={mix(0.2, 1, seg(t, OBEN2 - 1 / FPS, OBEN2 + 0.32, aus))} dreh={mix(-3, 0, u)} an={1} um={1 - seg(t, AUFD, AUFD_E, io)} greif={0} rand={seg(t, OBEN2 - 0.05, OBEN2 + 0.2, lin) * puls * (1 - u)} ohneInsel={seg(t, AUFD_E, REIN + 0.2, lin)} schirm={<g transform={`translate(${HO.w / 2} ${HO.h / 2}) scale(${1 / ZD}) translate(-540 -960)`}><DaheimSz t={t} /></g>} /></KamG></Svg></AbsoluteFill>; };
const SCH_R: Rolle = {k: 6, l: [{t: -99, a: 'ruhe'}], r: [{t: -99, a: 'gitter', dx: 40, dy: 34}, {t: E.der9 - 0.1, a: 'herz', dx: 4, d: 1}],
  x: [[-99, 0.45], [E.menschen9 + 0.1, -0.75, 1], [E.dich9 + 0.1, 0.1, 0.9]], y: [[-99, 0.6], [E.menschen9 + 0.1, 0.35, 1], [E.dich9 + 0.1, 0.5]], roll: [[-99, 5], [E.menschen9 + 0.1, -5, 1.1], [E.dich9, 6, 1]], biegen: [[-99, 1], [E.menschen9 + 0.1, -1.6, 1.2], [E.dich9, 1, 1]], miene: [[-99, 'weich'], [E.menschen9 + 0.2, 'sorge', 0.7], [E.dich9 + 0.1, 'traurig', 0.7]], blink: [E.liebt9 + 0.2]};
const DaheimSz: React.FC<{t: number}> = ({t}) => <Daheim t={t} rolle={SCH_R} zeit={t} licht={1 - seg(t, LICHTAUS, LICHTAUS + 0.05, lin)} />;
const DaheimVoll: React.FC<{t: number}> = ({t}) => <AbsoluteFill style={{background: K}}><Svg><KamG k={umPunkt([530, 760], [530, 760], 1 + 0.06 * seg(t, REIN_E, LICHTAUS, sanft))}><DaheimSz t={t} /></KamG></Svg></AbsoluteFill>;
const AugeAuf: React.FC<{t: number}> = ({t}) => { const u = 1 - seg(t, AUGE, AUGE_E, (x) => mix(x, io(x), 0.6)), k = zuPunkt(PUP, K_HOOK, [540, 960], 150, u); return <AbsoluteFill style={{overflow: 'hidden', background: K}}><PartySz t={t} k={k} /></AbsoluteFill>; };
const SpotSz: React.FC<{t: number}> = ({t}) => { const r = 1500 * seg(t, SPOT, SPOT + 0.42, io), c = insBild(kamBei(KAMS, t), D); return <AbsoluteFill style={{background: K}}><AbsoluteFill style={{clipPath: r < 1490 ? `circle(${n2(r)}px at ${n2(c[0])}px ${n2(c[1])}px)` : undefined}}><PartySz t={t} /></AbsoluteFill></AbsoluteFill>; };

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
  const u = p9(t), n = seg(t, FEED_E - 0.1, TAP - 0.02, io) * (1 - seg(t, WENDE, RUECK_E, sanft)), k = zoomUm(kamMix(kamMix(K_VOLL, RUHE, u), K_KNOPF, n), [748, 900], mix(1, 1.02, n * seg(t, TAP, WENDE, lin)));
  const dt = t - TAP, punkt = dt > -0.08 && dt < 0.4 ? {r: 30 + 22 * seg(dt, 0, 0.4, io), o: 0.38 * (dt < 0 ? (dt + 0.08) / 0.08 : 1 - seg(dt, 0.05, 0.4, io))} : null;
  const ui = t < TLA ? 1 - seg(t, T9 + 0.12, FEED_E - 0.04, io) : seg(t, TLA, TLA + 0.2, io), neig = (2.2 * Math.sin(Math.PI * seg(t, WENDE, TLA, sanft)) + 0.5 * Math.sin(t * 1.8) * n + 5 * Math.sin(Math.PI * seg(t, T9, FEED_E + 0.1))) * Math.min(1, u * 3), griff = Math.min(seg(t, T9 + 0.16, FEED_E + 0.02, aus), 1 - seg(t, TLA + 0.02, TLA + 0.3, ein));
  return <AbsoluteFill><Decke t={t} /><Kamera k={k}><div style={{position: 'absolute', inset: 0, transformOrigin: '540px 900px', transform: `rotate(${n2(neig)}deg)`}}>
    <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={t * FPS} insel greif={griff}><TikTokKommentare w={SC.w} h={SC.h} offen={0} thema="dunkel" insel={false} eigen folgen={dt >= 0 ? dt : undefined} kanal={KANAL.name} beschreibung="Wo fängt es an? #psychofalle" video={(bw, bh) => <div style={{position: 'relative', width: bw, height: bh}}><Video t={t} bw={bw} bh={bh} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(20,18,15,0) 58%, rgba(20,18,15,.72) 100%), linear-gradient(to right, rgba(20,18,15,0) 78%, rgba(20,18,15,.42) 100%), linear-gradient(to bottom, rgba(20,18,15,.78) 0%, rgba(20,18,15,.55) 9%, rgba(20,18,15,0) 20%)'}} /></div>} />
      {ui > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: SC.w, height: SC.h, opacity: ui}}><Video t={t} bw={SC.w} bh={SC.h} /></div>}</PovHandyLinks></div>
    {punkt && <div style={{position: 'absolute', left: KN_BILD[0] - punkt.r, top: KN_BILD[1] - punkt.r, width: punkt.r * 2, height: punkt.r * 2, borderRadius: '50%', background: '#FFFFFF', opacity: punkt.o}} />}
  </Kamera></AbsoluteFill>;
};

// ---------- Ablauf ----------
const Welt: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < OBEN) return <PartySz t={t} />;
  if (t < SPOT) return <ObenSz t={t} />;
  if (t < HELL) return <SpotSz t={t} />;
  if (t < OBEN2) return <PartySz t={t} />;
  if (t < REIN_E) return <ObenSz t={t} />;
  if (t < AUGE) return <DaheimVoll t={t} />;
  if (t < AUGE_E) return <AugeAuf t={t} />;
  if (t < T9) return <PartySz t={t} />;
  return <Ende t={t} />;
};

// ---------- Bildtexte ----------
const MUND: Pt = [GES[0] + 146, GES[1] + 124];
const duMund = (t: number): Pt => { const m = mundBild('du', DU_R, DU, t, t); return [m[0] + 138, m[1] + 4]; };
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
      <Zeile x={BL.x - 440} y={BL.y - 118}><W a={E.ich0}>ICH</W><W a={E.wuerde0}>WÜRDE</W><W a={E.nie0} last>NIE</W></Zeile><Zeile x={BL.x - 440} y={BL.y + 0}><W a={E.fremdgehen0} last>FREMDGEHEN.</W></Zeile></div>}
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
      <Svg><path d={`M ${PLK.x - 250} ${PLK.y0 + 6} V -900 M ${PLK.x + 250} ${PLK.y0 + 6} V -900`} stroke={K} strokeWidth={7} /><rect x={PLK.x - PLK.b / 2} y={PLK.y0} width={PLK.b} height={PLK.h} rx={22} fill={P} stroke={K} strokeWidth={9} /></Svg>
      <Zeile y={PLK.y0 + 22}><span style={{fontSize: 88, letterSpacing: -2, color: K}}>HALT DEINE</span></Zeile>
      <Zeile y={PLK.y0 + 100}>{t >= FRESSE && <span style={{display: 'inline-block', fontSize: FRESSE_PX, letterSpacing: -6, color: K, transform: `scale(${knall(t, FRESSE - 0.05).toFixed(4)})`, transformOrigin: '50% 70%'}}>FRESSE</span>}</Zeile>
      <Rot d={rotStrichPfad({x: 510 - FRESSE_W / 2, y: PLK.y0 + 100 + 0.865 * FRESSE_PX + 2, w: FRESSE_W, h: 30}, 'hk', 0.03)} p={strich} size={17} seed="hk" />
    </div>}
  </>;
};
const Knopf: React.FC<{x: number; b: number; an: number; t: number; dy?: number; children: string}> = ({x, b, an, t, dy = 0, children}) => t < an ? null : <div style={{position: 'absolute', left: x, top: n2(392 + dy + 170 * (1 - feder(t - an, 2.8, 0.6))), width: b, height: 190, borderRadius: 95, background: P, border: `9px solid ${K}`, boxSizing: 'border-box', textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 138, lineHeight: '168px', letterSpacing: -5, color: K, transform: `scale(${knall(t, an).toFixed(4)}) rotate(${n2(1.4 * Math.sin(t * 3 + x))}deg)`}}>{children}</div>;
// Party-Schild an zwei Schnüren: vorn "TREU SEIN IST LEICHT,", hinten "SOLANGE DICH KEINER WILL."
const Schild: React.FC<{t: number}> = ({t}) => { const da = federSchwing(t - (E.z1 - 0.2), 10, 11), weg = seg(t, ZUR_KUGEL, ZUR_KUGEL + 0.34, ein), d = seg(t, DREH, DREH + 0.4, io), c = Math.cos(Math.PI * d), hinten = c < 0, w = 1.6 * Math.sin(t * 2.6) + 5 * (1 - Math.min(1, da)); if (t < E.z1 - 0.2 || weg >= 1) return null;
  const Wo: React.FC<{a: number; children: string; f?: string}> = ({a, children, f = K}) => t < a - 0.04 ? null : <span style={{display: 'inline-block', color: f, marginRight: 24, transform: `scale(${knall(t, a - 0.03).toFixed(4)})`}}>{children}</span>;
  const Z: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => <Zeile x={60} b={900} y={y}><span style={{fontSize: 112, letterSpacing: -4, marginRight: -24}}>{children}</span></Zeile>;
  return <div style={{position: 'absolute', inset: 0, transformOrigin: '510px -300px', transform: `translateY(${n2(-760 * (1 - da) - 900 * weg)}px) rotate(${n2(w)}deg)`}}>
    <Svg><path d={`M 230 ${n2(408 - 138 * Math.abs(c))} V -900 M 790 ${n2(408 - 138 * Math.abs(c))} V -900`} stroke={K} strokeWidth={7} /></Svg>
    <div style={{position: 'absolute', inset: 0, transformOrigin: '510px 408px', transform: `scaleY(${n2(Math.max(0.03, Math.abs(c)))})`}}><Svg><rect x={70} y={268} width={880} height={280} rx={22} fill={hinten ? '#FFFDF4' : P} stroke={K} strokeWidth={9} /></Svg>
      {!hinten ? <><Z y={294}><Wo a={E.treu1}>TREU</Wo><Wo a={E.sein1}>SEIN</Wo></Z><Z y={408}><Wo a={E.ist1}>IST</Wo><Wo a={E.leicht1}>LEICHT,</Wo></Z></> : <><Z y={294}><Wo a={E.solange1}>SOLANGE</Wo><Wo a={E.dich1}>DICH</Wo></Z><Z y={408}><Wo a={E.keiner1}>KEINER</Wo><Wo a={E.will1}>WILL.</Wo></Z></>}</div></div>; };
// der Satz, der nicht herauskommt: die Blase bläht sich auf und wird wieder geschluckt
const Verschluckt: React.FC<{t: number}> = ({t}) => { if (t < SATZ - 0.12 || t > SCHLUCK + 0.42) return null; const g = federSchwing(t - SATZ + 0.12, 9, 13), z = seg(t, SCHLUCK, SCHLUCK + 0.36, ein), s = Math.max(0.02, g * (1 - z)), m = mundBild('du', DU_R, DU, t, t), sp: Pt = [m[0] + 132, m[1] + 4], woerter: [string, number][] = [['ICH', SATZ], ['BIN', SATZ + 0.12], ['VERGE...', SATZ + 0.26]], zit = z > 0 ? 0 : 3 * Math.sin(t * 40) * seg(t, E.bist3, SCHLUCK, lin);
  return <div style={{position: 'absolute', inset: 0, transformOrigin: `${n2(sp[0])}px ${n2(sp[1])}px`, transform: `translateX(${n2(zit)}px) rotate(${n2(30 * z)}deg) scale(${s.toFixed(4)})`}}><Svg><path d={`M 220 300 H 800 Q 880 300 880 380 V 520 Q 880 600 800 600 H 790 Q 780 ${n2(mix(600, sp[1], 0.72))} ${n2(sp[0])} ${n2(sp[1])} Q ${n2(sp[0] + 118)} ${n2(mix(600, sp[1], 0.55))} 706 600 H 220 Q 140 600 140 520 V 380 Q 140 300 220 300 Z`} fill={P} stroke={K} strokeWidth={9} strokeLinejoin="round" /></Svg>
    <Zeile x={140} b={740} y={336}><span style={{fontSize: 108, letterSpacing: -4, color: K}}>{t >= woerter[0][1] && 'ICH '}{t >= woerter[1][1] && 'BIN'}</span></Zeile><Zeile x={140} b={740} y={452}><span style={{fontSize: 108, letterSpacing: -4, color: K}}>{t >= woerter[2][1] ? 'VERGE...' : ' '}</span></Zeile></div>; };
// Ausrede als rote Gedankenwolke, sie platzt bei "Doch."
const WOLKE = 'M 190 470 C 90 470 70 340 170 320 C 170 220 320 200 370 262 C 430 190 590 190 640 258 C 720 200 850 240 846 330 C 950 350 930 480 830 482 C 810 560 670 570 620 520 C 560 580 420 576 376 520 C 320 568 200 550 190 470 Z';
const Ausrede: React.FC<{t: number}> = ({t}) => { if (t < AUSREDE - 0.1 || t > OBEN2) return null; const p = seg(t, AUSREDE - 0.1, AUSREDE + 0.4, io), pl = seg(t, DOCH - 0.02, DOCH + 0.1, aus), m = mundBild('du', DU_R, DU, t, t), k: Pt = [m[0] + 168, m[1] - 176], sch = 7 * Math.sin(t * 2.1);
  const Wo: React.FC<{a: number; children: string}> = ({a, children}) => t < a - 0.04 ? null : <span style={{display: 'inline-block', marginRight: 24, transform: `scale(${knall(t, a - 0.03).toFixed(4)})`}}>{children}</span>;
  return <>{pl < 1 && <div style={{position: 'absolute', inset: 0, opacity: 1 - pl, transformOrigin: '500px 390px', transform: `translateY(${n2(sch)}px) scale(${n2(1 + 0.25 * pl)})`}}><Svg><path d={WOLKE} fill={P} opacity={p > 0.6 ? 1 : p / 0.6} /><Stift d={WOLKE} p={p} w={12} t={t} />{[0, 1, 2].map((i) => <circle key={i} cx={n2(mix(k[0], 640, i / 2.6))} cy={n2(mix(k[1], 578, i / 2.6))} r={9 + i * 7} fill={P} stroke={R} strokeWidth={8} opacity={p > i * 0.2 ? 1 : 0} />)}</Svg>
      <Zeile x={60} b={900} y={284}><span style={{fontSize: 104, letterSpacing: -4, color: K, marginRight: -24}}><Wo a={E.ist8}>IST</Wo><Wo a={E.ja8}>JA</Wo><Wo a={E.nichts8}>NICHTS</Wo></span></Zeile><Zeile x={60} b={900} y={394}><span style={{fontSize: 104, letterSpacing: -4, color: K, marginRight: -24}}><Wo a={E.passiert8}>PASSIERT.</Wo></span></Zeile></div>}
    {t >= DOCH && <Zeile x={60} b={900} y={300}><span style={{display: 'inline-block', fontSize: 236, letterSpacing: -12, color: K, transform: `translateY(${n2(-900 * seg(t, OBEN2_A + 0.06, OBEN2 - 0.02, ein))}px) scale(${knall(t, DOCH).toFixed(4)})`}}>DOCH.</span></Zeile>}
    <Svg><Schlag t={t} a={DOCH - 0.02} x={500} y={390} r={330} l={170} n={14} w={14} c={R} /></Svg></>; };
// Die Zuschauerfrage, früh und groß: Schild mit der Frage, darunter JA und NEIN
const FrueheFrage: React.FC<{t: number; y: number; ky: number; z: [string, string][][]}> = ({t, y, ky, z}) => { const a = E.ehrlich10 - 0.05, weg = seg(t, FRAGE_WEG, FRAGE_WEG + 0.2, ein); if (t < a || weg >= 1) return null; const fs = Math.min(112, ...z.map((q) => 800 / textBreite(q.map((w) => w[0]).join(' '), 1, 800)));
  return <><div style={{position: 'absolute', left: 60, top: n2(y - 700 * weg), width: 900, height: n2(2 * fs * 1.1 + 62), background: P, border: `9px solid ${K}`, borderRadius: 40, boxSizing: 'border-box', transform: `scale(${Math.max(0.02, federSchwing(t - a, 9, 14)).toFixed(4)})`}}>{z.map((q, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: n2(20 + i * fs * 1.1), textAlign: 'center', whiteSpace: 'nowrap', fontFamily: F.sans, fontWeight: 800, fontSize: n2(fs), letterSpacing: -3, lineHeight: 1.1, color: K}}>{q.map(([w, k], j) => <span key={k} style={{display: 'inline-block', marginRight: j < q.length - 1 ? fs * 0.24 : 0, opacity: t >= E[k] - 0.03 ? 1 : 0.2, color: w.startsWith('FREMD') && t >= E[k] - 0.03 ? R : K, transform: `scale(${(t >= E[k] - 0.03 ? knall(t, E[k] - 0.03) : 1).toFixed(4)})`}}>{w}</span>)}</div>)}</div>
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2((ky > 500 ? 900 : -760) * weg)}px)`}}><Knopf x={70} b={300} an={JA_F} t={t} dy={ky}>JA</Knopf><Knopf x={530} b={400} an={NEIN_F} t={t} dy={ky}>NEIN</Knopf></div></>; };
const BildText: React.FC<{t: number}> = ({t}) => {
  if (t < WEIT + 0.14) return <Hook t={t} />;
  if (t < ZUR_KUGEL + 0.4) return <Schild t={t} />;
  if (t < SCHLUCK + 0.43) return <Verschluckt t={t} />;
  if (t < SUMM + 0.3) return <FrueheFrage t={t} y={176} ky={62} z={[[['FÄNGT', 'faengt10'], ['FREMDGEHEN', 'fremdgehen10']], [['DA', 'da10'], ['SCHON', 'schon10'], ['AN?', 'an10']]]} />;
  if (t >= E.warum6 - 0.05 && t < E.weil7 + 0.1) { const o = seg(t, E.weil7 - 0.26, E.weil7 - 0.06, ein); return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-700 * o)}px)`}}>{([['WARUM', E.warum6, 270], ['TUST DU DAS?', E.tust6, 394]] as [string, number, number][]).map(([q, a, y]) => t >= a - 0.03 && <Zeile key={q} y={y}><span style={{display: 'inline-block', fontSize: 128, letterSpacing: -5, color: P, transform: `scale(${knall(t, a - 0.03).toFixed(4)})`}}>{q}</span></Zeile>)}</div>; }
  if (t >= AUSREDE - 0.1 && t < OBEN2) return <Ausrede t={t} />;
  if (t >= JA - 0.2 && t < T9 + 0.1) return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-760 * seg(t, T9 - 0.1, T9 + 0.08, ein))}px)`}}><div style={{position: 'absolute', left: 60, top: 176, width: 900, height: 150, background: P, border: `9px solid ${K}`, borderRadius: 40, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', fontFamily: F.sans, fontWeight: 800, fontSize: 76, letterSpacing: -3, lineHeight: '130px', color: K}}>IST DAS <span style={{color: R}}>FREMDGEHEN?</span></div><Knopf x={70} b={280} an={JA} t={t} dy={wiege(t)}>JA</Knopf><Knopf x={560} b={400} an={NEIN} t={t} dy={-wiege(t)}>NEIN</Knopf>
    <Rot d={rotKreisPfad({x: 30, y: 350, w: 960, h: 274}, 'jn', 40)} p={seg(t, KREIS, KREIS + KREIS_D, aus)} size={18} seed="jn" /></div>;
  if (t > MAL - 0.05) { const dt = t - MAL, g = mix(federSchwing(dt, 9, 13), 1, seg(t, LT - 0.35, LT - 0.12, io)); return dt <= 0 ? null : <Blase s={Math.max(0.02, t > LT - 0.1 ? 1 : g)} sp={duMund(t - LT)} />; }
  return null;
};

// ---------- Untertitel ----------
const NO_CAP = new Set([0, 1, 6]);
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
const imBildwort = (w: Wd) => w.line === 10 || (w.line === 4 && w.start > E.komm4 - 0.02) || (w.line === 8 && w.start > E.ist8 - 0.02) || (w.line === 9 && w.start < E.du9 - 0.02);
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
const BIS: Record<number, number> = {4: OBEN - 0.06, 12: LT - 0.25, 10: E.ja10 - 0.05, 5: LINSE + 0.1};
const PLAK = new Set(LINES), DUNKEL_Z = new Set<number>();
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => c.ws[0].start - 0.08;
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1], weiter = next && next.li === c.li && next.ws[0].start - c.ws[c.ws.length - 1].end < 0.5;
  const ende = Math.min(c.ws[c.ws.length - 1].end + 0.32, BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const plakette = PLAK.has(c.li), [lx, lw] = c.li === 12 ? [mix(90, 210, seg(t, TLA, TLE, weich)), 600] : [100, 780], top = 1250;
  const zl = umbruch2(c.ws, lw - 48), zeilen = zl.reduce<Wd[][]>((a, w) => { if (w) a[a.length - 1].push(w); else a.push([]); return a; }, [[]]), breit = Math.min(lw, Math.ceil(Math.max(...zeilen.map((q) => textBreite(q.map((w) => w.text).join(' '), 56, 600))) + 92));
  const folge = idx > 0 && CHUNKS[idx - 1].li === c.li, o = plakette && folge ? (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1)) : plakette ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  const rein = plakette && !folge ? seg(t, ab(c), ab(c) + 0.1, aus) : 1, [an, noch] = DUNKEL_Z.has(c.li) ? [P, '#8E877C'] : [K, G];
  return <div style={{position: 'absolute', left: lx, width: lw, top, height: 170, display: 'flex', justifyContent: 'center', alignItems: plakette ? 'flex-start' : 'center', opacity: o}}>
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, whiteSpace: 'nowrap', width: breit, padding: plakette ? '10px 24px' : '10px 0px', boxSizing: 'border-box', background: plakette ? P : undefined, borderRadius: 24, clipPath: rein < 1 ? `inset(0 ${n2((1 - rein) * 100)}% 0 0 round 24px)` : undefined}}>
      {zl.map((w, k) => w === null ? <span key={k} style={{flexBasis: '100%', height: 0}} /> : <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? an : noch}}>{w.text.replace("'", '’')}</span>)}
    </div>
  </div>;
};
export const Treu42: React.FC = () => {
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
      <Audio src={staticFile('ep-treu/mix.wav')} />
    </AbsoluteFill>
  );
};
export const TREU_ZEITEN = {JA_F, NEIN_F, FRESSE, WEIT, DREH, ZUR_KUGEL, RUNTER, ZU_IHR, REDEN, STUNDEN, STUNDEN_E, ZU_DIR, SATZ, SCHLUCK, SUMM, LEUCHT, OBEN_A, OBEN, KARTE, GREIF, UM, UM_E, LOS, LINSE, SPOT, KRONE, HELL, AUSREDE, DOCH, OBEN2, AUFD, AUFD_E, REIN, REIN_E, LICHTAUS, AUGE, JA, NEIN, KREIS, T9, TAP, WENDE, TLA, TLE, MAL, LT};
export const CoverTreu: React.FC = () => { const z = (q: string) => <div style={{color: K}}>{q}</div>; return <AbsoluteFill style={{background: P}}>
  <Svg><g transform="translate(500 1290) rotate(-7) scale(0.52) translate(-500 -800)"><HandyOben t={0} an={0} um={1} greif={1} ohneTisch tusche schirm={null} /></g></Svg>
  <div style={{position: 'absolute', top: 310, width: 1080, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 10, color: G}}>PSYCHO-FALLE #15</div>
  <div style={{position: 'absolute', left: 40, width: 1000, top: 384, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 151, lineHeight: 1.05, letterSpacing: -7}}><div style={{color: R, marginBottom: 26}}>DU</div>{z('DREHST DAS')}{z('HANDY UM.')}</div>
  <Svg><Ink d="M 424 554 C 480 546 580 544 664 540" size={20} color={R} seed="cvt" /></Svg></AbsoluteFill>; };
