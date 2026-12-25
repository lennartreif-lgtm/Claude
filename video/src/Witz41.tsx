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
const K_HOOK = umPunkt(D, GES, 1.75), K_WEIT = umPunkt([655, 640], [540, 890], 0.69), K_ONK = umPunkt(auge(ONK), [590, 940], 1.5), K_ONK2 = umPunkt(auge(ONK), [590, 930], 1.62), K_TAN = umPunkt(auge(TAN), [520, 880], 1.75), K_COU = umPunkt(auge(COU), [500, 880], 1.75), K_DU = umPunkt(D, [500, 860], 1.95), K_DU2 = umPunkt(D, [500, 880], 2.25), K_NEWS = umPunkt(D, [500, 1030], 1.34), K_RUHIG = umPunkt(D, [500, 900], 1.6);
const PUP: Pt = [D[0] - 34, D[1] + 1];
const KAMS: KamKey[] = [{t: -99, k: K_HOOK, d: 0}, {t: WEIT, k: K_WEIT, d: 0.62}, {t: ZUM_ONKEL, k: K_ONK, d: 0.72}, {t: ZUM_ONKEL + 0.7, k: K_ONK2, d: 4.8, e: sanft}, {t: GR_T, k: K_TAN, d: 0.4}, {t: GR_C, k: K_COU, d: 0.44}, {t: GR_D, k: K_DU, d: 0.4},
  {t: AUGE2E, k: K_DU, d: 0.01}, {t: DUNKEL, k: K_DU2, d: 1.3, e: sanft}, {t: NEWS - 0.12, k: K_NEWS, d: 0.5}, {t: ANGST - 0.1, k: umPunkt(D, [500, 1040], 1.5), d: 0.5, e: aus}, {t: HELL, k: K_RUHIG, d: 1.0, e: sanft}, {t: T9WE, k: K_HOOK, d: 0.01}];
// Zoom hält den Zielpunkt im Bild: Bildort und Größe laufen getrennt
const zuPunkt = (p: Pt, von: Kam, ziel: Pt, z: number, u: number): Kam => umPunkt(p, mixP(insBild(von, p), ziel, cl(u * 1.25)), mixZ(von.z, z, u));
const StubeSz: React.FC<{t: number; k?: Kam}> = ({t: tt, k: kx}) => {
  const t = tt >= T9 ? tt - LT : tt, w = tt >= AUGE3 ? tt - LT : tt, f = w * FPS, k = kx ?? zoomUm(kamBei(KAMS, t), [500, 800], schlag(t, FRESSE, 0.045) * schlag(t, ANGST, 0.03));
  const dunkel = seg(t, DUNKEL, DUNKEL + 0.1, lin) * (1 - seg(t, HELL, HELL + 0.22, io)), flack = dunkel > 0.5 && t > NEWS ? 0.06 * Math.sin(w * 23) + 0.05 * Math.sin(w * 37) : 0, licht = seg(t, KARTEN[0], KARTEN[3], lin);
  const mD = mimikBei([{t: -99, a: 'selbstsicher'}, {t: FRESSE - 0.04, a: 'ertappt', d: 0.1}, {t: E.ich0 - 0.12, a: 'selbstsicher', d: 0.16}, {t: E.dein1, a: 'laechelt'}, {t: GR_D + 0.12, a: 'neutral', d: 0.1}, {t: E.du4 - 0.04, a: 'frech', d: 0.2}, {t: AUGE2, a: 'ertappt', d: 0.1}, {t: E.kopf5 + 0.1, a: 'zoegernd', d: 0.3}, {t: DUNKEL, a: 'getroffen', d: 0.2}, {t: ANGST - 0.06, a: 'ertappt', d: 0.12}, {t: HELL + 0.05, a: 'weich', d: 0.4}, {t: AUGE3 - 0.3, a: 'ertappt', d: 0.1}, {t: E.hattest11 - 0.05, a: 'zoegernd', d: 0.25}, {t: JA, a: 'nachdenklich', d: 0.2}, {t: KREIS - 0.12, a: 'selbstsicher', d: 0.25}], t);
  const mO = mimikBei([{t: -99, a: 'laechelt'}, {t: E.erzaehlt1 - 0.1, a: 'frech', d: 0.25}, {t: E.z2 - 0.1, a: 'laechelt', d: 0.2}, {t: ZURUECK_E - 0.2, a: 'frech', d: 0.2}, {t: E.nicht3 + 0.1, a: 'lacht', d: 0.25}], t);
  const zuO = seg(t, E.onkel1 - 0.1, E.onkel1 + 0.25) * (1 - seg(t, E.du4 - 0.3, E.du4 - 0.05)), seite = seg(t, FRESSE, FRESSE + 0.08) * (1 - seg(t, MIT, MIT + 0.14)), klein = seg(t, NEWS, NEWS + 0.3) * (1 - seg(t, HELL, HELL + 0.3));
  const schau = klein * Math.sin((t - NEWS) * 5.2), oben = klein * 0.55;
  const lachC = seg(t, GR_C + 0.36, GR_C + 0.5), lachT = seg(t, GR_T + 0.3, GR_T + 0.45), lachO = seg(t, E.nicht3 + 0.2, E.nicht3 + 0.4) * (1 - seg(t, E.du4, E.du4 + 0.2)), red = Math.max(spricht(t, E.z2 - 0.05, E.z2 + 2.1), seg(t, WITZ - 0.4, WITZ) * (1 - seg(t, ZURUECK, ZURUECK + 0.2)) * 0.5), wippt = (a: number, v: number): Pt => [n2(a * Math.sin(w * v)), n2(a * 0.8 * Math.sin(w * v * 1.3 + 1))];
  const gD = haltungBei([{t: -99, h: 'ruht'}, {t: -1.35, h: 'herz', d: 0.4}, {t: FRESSE - 0.02, h: 'schreck', d: 0.14}, {t: E.ich0 - 0.14, h: 'herz', d: 0.24}, {t: WEIT + 0.05, h: 'ruht', d: 0.4}, {t: ANGST - 0.12, h: 'schreck', d: 0.2}, {t: HELL + 0.1, h: 'ruht', d: 0.6}, {t: E.hattest11 - 0.1, h: 'herz', d: 0.35}, {t: KREIS - 0.2, h: 'zeigt', d: 0.25}, {t: T9 - 0.12, h: 'ruht', d: 0.3}], t);
  const gC = haltungBei([{t: -99, h: 'ruht'}, {t: WEIT + 0.2, h: 'herz', d: 0.4}, {t: ZUM_ONKEL + 0.5, h: 'ruht'}, {t: GR_C + 0.34, h: 'mundzu', d: 0.26}], t), gT = haltungBei([{t: -99, h: 'ruht'}, {t: GR_T + 0.24, h: 'winktab', d: 0.24}], t);
  return <AbsoluteFill style={{background: P}}><Svg>
    <KamG k={k}><Stube t={w} />
      <Cousine {...COU} y={TH + 5 * lachC * Math.sin(w * 26)} f={f + 40} {...mimikBei([{t: -99, a: 'laechelt'}, {t: ZURUECK, a: 'neutral'}, {t: GR_C + 0.24, a: 'laechelt', d: 0.16}, {t: GR_C + 0.42, a: 'lacht', d: 0.2}], t)} {...gC} wipp={[wippt(6, 4), wippt(6, 4.6)]} dreh={12 + 3 * Math.sin(w * 1.2)} nick={2 * Math.sin(w * 1.7)} neigung={2 * Math.sin(w * 1.1)} blick={[0.45, 0]} blink={takt(w, 0.7, 2.9)} />
      <Tante {...TAN} y={TH + 5 * lachT * Math.sin(w * 24)} f={f + 90} {...mimikBei([{t: -99, a: 'freundlich'}, {t: ZURUECK, a: 'neutral'}, {t: GR_T + 0.18, a: 'laechelt', d: 0.16}, {t: GR_T + 0.34, a: 'lacht', d: 0.2}], t)} {...gT} wipp={[wippt(12, 9), wippt(12, 8)]} dreh={-14 + 3 * Math.sin(w * 1.3)} nick={2 * Math.sin(w * 1.5)} neigung={-2 * Math.sin(w * 0.9)} blick={[-0.45, 0]} blink={takt(w, 1.9, 3.3)} />
      <Onkel {...ONK} y={TH + 4 * lachO * Math.sin(w * 25)} wipp={[wippt(9 + 22 * red, 8), wippt(9 + 26 * red, 7)]} f={f + 15} {...mO} {...haltungBei([{t: -99, h: 'ruht'}, {t: E.erzaehlt1 - 0.15, h: 'zeigt', d: 0.35}, {t: ZURUECK_E - 0.25, h: 'verschraenkt', d: 0.35}], t)} dreh={-6 + 5 * Math.sin(w * 1.4) - 5 * seg(t, ZUM_ONKEL, WITZ)} nick={3 * Math.sin(w * 2.1) + 5 * seg(t, WITZ - 0.2, WITZ)} neigung={3 * Math.sin(w * 1.6)} blick={[-0.3 + 0.7 * Math.sin(w * 2.2) * seg(t, ZURUECK_E, ZURUECK_E + 0.1), 0]} blink={takt(w, 0.2, 3.7)} sprich={spricht(t, E.z2 - 0.05, E.z2 + 2.1)} />
      {dunkel > 0 && <rect x={-1600} y={-1200} width={4400} height={3900} fill="#14120F" opacity={n2(0.9 * dunkel)} />}
      <g style={dunkel > 0 ? {filter: `brightness(${n2(mix(1, 0.74 + 0.2 * licht + flack, dunkel))})`} : undefined}><Du41 {...DU} y={TH} f={f} {...mD} {...gD} wipp={[wippt(7, 3.1), wippt(7, 3.7)]} dreh={mix(4 + 1.6 * Math.sin(w * 1.3), 22, Math.max(zuO, seite)) + 9 * schau} nick={1.6 * Math.sin(w * 1.9) - 8 * oben - 3 * seite} neigung={1.6 * Math.sin(w * 1.1) - 3 * seite} blick={[mix(0.02, 0.9, Math.max(zuO, seite)) + 0.7 * schau, 0.04 - oben]} blink={Math.max(takt(w, 0.55, 3.1) * (t > 0 && t < WEIT ? 0 : 1), lid(t, AUGE2E + 0.12, E.das6 + 0.1, HELL + 0.25))} sprich={spricht(t, E.ich0, E.vorurteile0 + 0.62)} /></g>
      <Tafel t={w} /><Essen t={w} />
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
const AutoSz: React.FC<{t: number}> = ({t}) => { const u = seg(t, VORBEI, VORBEI_M, ein), k = kamMix(umPunkt([520, 700], [520, 780], mix(1.22, 1.32, seg(t, TAUCH1, VORBEI, lin))), umPunkt([540, 1120], [540, 1000], 7.5), u); return <AbsoluteFill style={{background: '#26221D'}}><Svg><KamG k={k}>
  <AutoVornG t={t} innen={<><Geschenk x={694} y={866} s={0.92} /><Er x={FRONT.auge[0]} y={FRONT.auge[1] + 470} s={0.72} tisch={652} f={t * FPS} haltung="steuer" {...mimikBei([{t: -9, a: 'freundlich'}, {t: E.syrer2, a: 'warm', d: 0.3}], t)} dreh={6 + 7 * Math.sin(t * 1.6)} nick={3 * Math.sin(t * 6)} neigung={3 * Math.sin(t * 3)} blick={[0.1, 0]} blink={lid(t, E.mit2)} zwischen={<LenkradEinfach dreh={5 * Math.sin(t * 3)} />} /></>} /></KamG></Svg></AbsoluteFill>; };
const kinoBei = (t: number) => (t < LOESCH ? seg(t, KINO_A, KINO_E, lin) : 1 - seg(t, LOESCH, LOESCH_E, io));
const MarktSz: React.FC<{t: number; tm?: number}> = ({t, tm = t}) => { const p = kinoBei(t), wild = seg(t, E.wusstest4, KNALL, ein) * (1 - seg(t, KNALL + 0.35, LOESCH, io)), tk = tm;
  const k = zoomUm(kamMix(RUHE, umPunkt([540, 1080], [540, 1000], 1.16), t > KINO_A - 0.5 ? seg(t, KINO_A, KNALL, sanft) * (1 - seg(t, LOESCH, LOESCH_E, sanft)) : 0), [540, 1000], schlag(t, KNALL, 0.09));
  return <AbsoluteFill style={{background: '#26221D', overflow: 'hidden'}}><Svg><KamG k={{...k, cx: k.cx + 7 * wild * Math.sin(t * 61), cy: k.cy + 6 * wild * Math.sin(t * 53)}}><Markt t={tk} auto={autoBei(t)} kino={p} flucht={t > KNALL - 0.1 && t < AUGE2 ? cl((t - KNALL) / 1.1) : 0} abdunkeln={0.42 * Math.min(1, p * 2)} /></KamG></Svg></AbsoluteFill>; };
const Witzblase: React.FC<{t: number}> = ({t}) => { // Blase des Onkels, das Bild wächst heraus und kommt wieder
  const c0: Pt = [312, 470], r0 = 214, zl: Pt = t < VORBEI_M ? [500, 760] : [540, 960], da = federSchwing(t - BLASE_A, 11, 15), u = t < ZURUECK ? seg(t, TAUCH1, TAUCH1E, weich) : 1 - seg(t, ZURUECK, ZURUECK_E, weich), leer = seg(t, ZURUECK_E, ZURUECK_E + 0.12, lin), weg = 1 - seg(t, GR_T - 0.02, GR_T + 0.14, ein), r = mix(r0, 1300, u) * Math.max(0.01, t < TAUCH1 ? da : 1) * weg, c = mixP(c0, zl, u), mu: Pt = [520, 1046];
  if (t < BLASE_A || weg <= 0) return null;
  return <><Svg o={cl(1 - u * 3)}><path d={`M ${n2(c[0] + r * 0.1)} ${n2(c[1] + r * 0.88)} C ${n2(c[0] + 60)} ${n2(c[1] + r + 150)} ${n2(mix(c[0], mu[0] - 110, weg))} ${n2(mu[1] - 20)} ${n2(mix(c[0], mu[0], weg))} ${n2(mix(c[1], mu[1], weg))} C ${n2(mix(c[0], mu[0] - 80, weg))} ${n2(mu[1] - 70)} ${n2(c[0] + 130)} ${n2(c[1] + r + 90)} ${n2(c[0] + r * 0.5)} ${n2(c[1] + r * 0.7)} Z`} fill={P} stroke={K} strokeWidth={8} strokeLinejoin="round" /><circle cx={c[0]} cy={c[1]} r={r} fill={P} /></Svg>
    <Loch c={c} r={r} ziel={zl} rand={u < 0.95 ? 13 : 0}>{t < VORBEI_M ? <AutoSz t={t} /> : <MarktSz t={t} />}</Loch>
    {leer > 0 && <Svg><circle cx={c[0]} cy={c[1]} r={r} fill={P} opacity={leer} stroke={K} strokeWidth={9} />{[-1, 0, 1].map((i) => <circle key={i} cx={c[0] + i * 94 * weg} cy={c[1] - 26 * Math.max(0, Math.sin((t - ZURUECK_E) * 8 - (i + 1) * 0.9)) * weg} r={27 * weg * leer} fill={K} />)}</Svg>}</>; };
const Pupille: React.FC<{t: number; rein?: number; raus?: number; children: React.ReactNode}> = ({t, rein, raus, children}) => { const u = rein !== undefined ? seg(t, rein, rein + 13 / FPS, (x) => mix(x, io(x), 0.6)) : 1 - seg(t, raus!, raus! + 13 / FPS, (x) => mix(x, io(x), 0.6)), von = raus === AUGE3 ? K_HOOK : K_DU, k = zuPunkt(PUP, von, [540, 960], 118, u), r = 10.9 * k.z, c = insBild(k, PUP);
  return <AbsoluteFill style={{overflow: 'hidden', background: K}}>{u < 0.86 && <StubeSz t={t} k={k} />}<Loch c={c} r={r * seg(u, 0, 0.1, lin)} ><AbsoluteFill>{children}</AbsoluteFill></Loch></AbsoluteFill>; };

// ---------- Nachrichten im Dunkeln ----------
const PL: [number, number, number, number][] = [[292, 362, -4, 0.92], [716, 346, 3, 0.92], [286, 664, 3, 0.92], [720, 650, -3, 0.92], [502, 500, -1.5, 1.06]];
const News: React.FC<{t: number}> = ({t}) => <Svg>{PL.map(([x, y, r, s], i) => { const a = KARTEN[i], da = federSchwing(t - a, 12, 15), an = 1 + 0.07 * seg(t, ANGST - 0.08, ANGST + 0.08, aus) + 0.012 * Math.sin(t * 9 + i), off = HELL - 0.1 + (4 - i) * 0.06, zu = seg(t, off, off + 0.1, ein), dünn = seg(t, off + 0.1, off + 0.2, ein); if (t < a || dünn >= 1) return null;
  return <g key={i} transform={`translate(${x} ${n2(y + 90 * (1 - da))}) scale(${n2(da * an * (1 - dünn))} ${n2(da * an * (1 - 0.97 * zu))}) translate(${-x} ${-y})`}><Karte art={[0, 2, 1, 4, 3][i]} t={t} x={x} y={y} s={s} r={r} />{zu > 0 && <rect x={x - 220} y={y - 170} width={440} height={340} fill="#FFFDF7" opacity={zu} />}</g>; })}</Svg>;

// ---------- Einer war's, dein Kopf verhaftet alle ----------
const GX = [208, 502, 796], GY = [572, 892, 1212, 1688], WER: (WerWand | null)[] = ['arzt', 'opa', 'koch', 'schueler', null, 'er', 'bau', 'prof', 'kumpel', 'lehrer', 'nachbar', 'bruder'], ERZ: Pt = [GX[2], GY[1]];
const zelle = (x: number, y: number) => ({rahmen: `M ${x - 132} ${y - 292} H ${x + 132} V ${y + 2} H ${x - 132} Z`, stab: [-88, -44, 0, 44, 88].map((q) => `M ${x + q} ${y - 292} V ${y + 2}`)});
const WandSz: React.FC<{t: number}> = ({t}) => { const u = seg(t, RAUS, RAUS + 0.5, weich), v = seg(t, ZELLE, STAND - 0.1, weich), k = zoomUm(zuPunkt([ERZ[0], ERZ[1] + 6 - 210], kamMix(umPunkt([GX[1], GY[1] - 150], [510, 760], mix(2.7, 2.9, seg(t, T9W, RAUS, lin))), umPunkt([502, 760], [502, 730], 1), u), [560, THEKE - 465 * 1.1], 2.2, v), [502, 760], schlag(t, HAFT, 0.05) * schlag(t, ALLE, 0.03));
  return <AbsoluteFill style={{background: '#EAE2D4'}}><Svg><KamG k={k}><rect x={-900} y={-900} width={2900} height={3600} fill="#EAE2D4" />
    {WER.map((w, i) => { const x = GX[i % 3], y = GY[Math.floor(i / 3)], z = zelle(x, y), an = HAFT + (i % 3) * 0.035 + Math.floor(i / 3) * 0.03, fr0 = w === 'er' ? seg(t, FREI, FREI + 0.24, io) : 0, pop = w ? federSchwing(t - RAUS - 0.04 * ((i * 5) % 9), 10, 13) : 1;
      return <g key={i} opacity={w ? n2(seg(t, RAUS - 0.02, RAUS + 0.14, lin)) : 1}><clipPath id={'ze' + i}><rect x={x - 132} y={y - 292} width={264} height={294} /></clipPath><rect x={x - 132} y={y - 292} width={264} height={294} fill={w ? P : '#CFC6B5'} /><g clipPath={`url(#ze${i})`}>{w ? pop > 0 && <g transform={`translate(0 ${n2(320 * (1 - pop))})`}><Wand wer={w} x={x} y={y + 24} s={0.52} tisch={w === 'er' ? 420 : 372} f={t * FPS + i * 31} {...mimikBei([{t: -9, a: i % 2 ? 'freundlich' : 'laechelt'}, {t: an, a: 'ertappt', d: 0.1}, ...(w === 'er' ? [{t: FREI + 0.1, a: 'freundlich' as AusdruckReal, d: 0.3}] : [])], t)} {...haltungBei([{t: -9, h: 'ruht'}, {t: an - 0.05, h: 'hoch', d: 0.2}, ...(w === 'er' ? [{t: FREI, h: 'ruht' as TischHaltung, d: 0.4}] : [])], t)} wipp={[[5 * Math.sin(t * 9 + i), 0], [5 * Math.sin(t * 8 + i), 0]]} dreh={(i % 3 === 0 ? 8 : i % 3 === 2 ? -8 : 0) + 4 * Math.sin(t * 1.3 + i)} blick={[0, 0]} blink={takt(t, i * 0.7, 2.7)} k={'wa' + i} /></g> : <g transform={`translate(${n2(3 * Math.sin(t * 1.4))} 0)`}><Schatten x={x} y={y + 6} s={0.5} /></g>}</g>
        <path d={z.rahmen} fill="none" stroke={K} strokeWidth={6} />
        {!w && z.stab.map((d, j) => { const p = seg(t, EINER + j * 0.02, EINER + 0.14 + j * 0.02, ein); return p > 0 && <g key={j} fill="none"><path d={d} pathLength={1} strokeDasharray={`${n2(p)} 2`} stroke="#EAE2D4" strokeWidth={17} /><path d={d} pathLength={1} strokeDasharray={`${n2(p)} 2`} stroke={K} strokeWidth={10} /></g>; })}
        {w && fr0 < 1 && <g>{z.stab.map((d, j) => <Stift key={j} d={d} p={seg(t, an + j * 0.02, an + 0.13 + j * 0.02, ein) * (1 - fr0)} w={13} t={t} k={i * 5 + j} />)}<Stift d={`M ${x - 140} ${y - 150} H ${x + 140}`} p={seg(t, an + 0.12, an + 0.24, aus) * (1 - fr0)} w={13} t={t} k={i} /></g>}</g>; })}
  </KamG></Svg></AbsoluteFill>; };
const StandSz: React.FC<{t: number; nurEr?: boolean}> = ({t}) => { const da = federSchwing(t - TUETE, 9, 12), kau = seg(t, MANDELN + 0.35, MANDELN + 0.5), kk = zoomUm(RUHE, [560, 800], mix(1, 1.08, seg(t, STAND, AUGE3, sanft)) * schlag(t, TUETE + 0.12, 0.025)); return <AbsoluteFill style={{background: '#26221D'}}><Svg><KamG k={kk}><StandHinten t={t} />
  <Er x={560} y={THEKE} s={1.1} tisch={465} f={t * FPS} wipp={[[5 * Math.sin(t * 2.2), 6 * Math.sin(t * 3)], [5 * Math.sin(t * 2.2), 6 * Math.sin(t * 3)]]} {...haltungBei([{t: -9, h: 'ruht'}, {t: TUETE - 0.12, h: 'handy', d: 0.3}], t)} {...mimikBei([{t: -9, a: 'freundlich'}, {t: TUETE, a: 'warm', d: 0.25}, {t: MANDELN + 0.1, a: 'laechelt', d: 0.25}], t)} dreh={-4 + 5 * Math.sin(t * 1.4) + 9 * seg(t, TUETE, TUETE + 0.25)} nick={3 * Math.sin(t * 1.8) + 5 * seg(t, TUETE, TUETE + 0.25)} neigung={2.4 * Math.sin(t * 1.2)} blick={[0.1 + 0.5 * seg(t, TUETE - 0.1, TUETE + 0.1) * (1 - kau), 0.35 * seg(t, TUETE - 0.1, TUETE + 0.1) * (1 - kau)]} blink={takt(t, 0.4, 2.6)} sprich={0.25 * kau * Math.max(0, Math.sin(t * 15))} />
  {([[mix(900, 768, da) + 5 * Math.sin(t * 2.2), mix(1500, 962, da) + 6 * Math.sin(t * 3)]] as Pt[]).map(([x, y]) => <g key="tu"><MandelTuete x={x} y={y} s={1.16} r={3 + 2 * Math.sin(t * 2.2)} t={t} /><TuetenDaumen x={x + 8} y={y + 34} s={1.05} /></g>)}
  <StandVorn t={t} /></KamG></Svg></AbsoluteFill>; };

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
const MUND: Pt = [GES[0] + 122, GES[1] + 128];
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
    {zu < 1 && <Blase t={t} h={h} s={zu > 0 ? 1 - zu : zuck} zip={zip} sp={MUND} />}
    {fall > 0 && weg < 1 && <div style={{position: 'absolute', inset: 0, transformOrigin: '510px 400px', transform: `translateY(${n2(-640 * (1 - fall) - 700 * weg)}px) rotate(${n2(-1.4 + 2.6 * (1 - fall) + 6 * weg)}deg) scale(${schlag(t, FRESSE, 0.05).toFixed(4)})`}}>
      <Svg><rect x={PLK.x - PLK.b / 2} y={PLK.y0} width={PLK.b} height={PLK.h} rx={22} fill={P} stroke={K} strokeWidth={9} /></Svg>
      <Zeile y={PLK.y0 + 22}><span style={{fontSize: 88, letterSpacing: -2, color: K}}>HALT DEINE</span></Zeile>
      <Zeile y={PLK.y0 + 100}>{t >= FRESSE && <span style={{display: 'inline-block', fontSize: FRESSE_PX, letterSpacing: -6, color: K, transform: `scale(${knall(t, FRESSE - 0.05).toFixed(4)})`, transformOrigin: '50% 70%'}}>FRESSE</span>}</Zeile>
      <Rot d={rotStrichPfad({x: 510 - FRESSE_W / 2, y: PLK.y0 + 100 + 0.865 * FRESSE_PX + 2, w: FRESSE_W, h: 30}, 'hk', 0.03)} p={strich} size={17} seed="hk" />
    </div>}
  </>;
};const Knopf: React.FC<{x: number; b: number; an: number; t: number; children: string}> = ({x, b, an, t, children}) => t < an ? null : <div style={{position: 'absolute', left: x, top: 330, width: b, height: 190, borderRadius: 95, background: P, border: `9px solid ${K}`, boxSizing: 'border-box', textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 138, lineHeight: '168px', letterSpacing: -5, color: K, transform: `scale(${knall(t, an).toFixed(4)}) rotate(${n2(1.4 * Math.sin(t * 3 + x))}deg)`}}>{children}</div>;
const BildText: React.FC<{t: number}> = ({t}) => {
  if (t < WEIT + 0.14) return <Hook t={t} />;
  if (t >= AUGE2E - 0.1 && t < DUNKEL + 0.1) { const p = seg(t, AUGE2E - 0.08, E.kopf5 + 0.02, io), w = 1 - seg(t, DUNKEL - 0.06, DUNKEL + 0.08, ein); return <Svg><g transform={`translate(500 ${n2(316 + 8 * Math.sin(t * 2))}) scale(${n2(0.86 * w)})`}><KinoMini t={t} p={p} /></g></Svg>; }
  if (t >= E.warum6 - 0.05 && t < NEWS) { const o = seg(t, NEWS - 0.14, NEWS, ein); return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-700 * o)}px)`}}>{([['WARUM', E.warum6, 236], ['TUST DU DAS?', E.tust6, 360]] as [string, number, number][]).map(([w, a, y]) => t >= a - 0.03 && <Zeile key={w} y={y}><span style={{display: 'inline-block', fontSize: 128, letterSpacing: -5, color: P, transform: `scale(${knall(t, a - 0.03).toFixed(4)})`}}>{w}</span></Zeile>)}</div>; }
  if (t >= E.sofort11 && t < JA - 0.02) { const p = seg(t, E.sofort11, E.bild11 + 0.3, io), w = 1 - seg(t, JA - 0.2, JA - 0.03, ein); return <Svg><g transform={`translate(500 ${n2(330 + 8 * Math.sin(t * 2))}) scale(${n2(0.92 * w)})`}><KinoMini t={t} p={p} /></g></Svg>; } // das Bild im Kopf ist wieder da
  if (t >= JA - 0.02 && t < T9 + 0.1) return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-760 * seg(t, T9 - 0.1, T9 + 0.08, ein))}px)`}}><Knopf x={130} b={290} an={JA} t={t}>JA</Knopf><Knopf x={450} b={430} an={NEIN} t={t}>NEIN</Knopf>
    <Rot d={rotKreisPfad({x: 96, y: 306, w: 812, h: 236}, 'jn', 40)} p={seg(t, KREIS, KREIS + KREIS_D, aus)} size={18} seed="jn" /></div>;
  if (t > MAL - 0.05) { const dt = t - MAL, g = mix(federSchwing(dt, 9, 13), 1, seg(t, LT - 0.35, LT - 0.12, io)); return dt <= 0 ? null : <Blase s={Math.max(0.02, t > LT - 0.1 ? 1 : g)} />; }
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
