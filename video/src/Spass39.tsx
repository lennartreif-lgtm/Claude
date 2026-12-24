// Paket 39 "War doch nur Spaß.", Psycho-Falle #12 (24.12.2026), Gerüst nach Familie38V.tsx, CI 2.0.
// Leitmotiv Sticker: am Anfang sein Gesicht, bei der Frage deins, am Ende fliegt deins zurück an den Tisch von Frame 0.
// Orte: Pausentisch (S), Handy "du" (HD), sein Handy bei Nacht (HE), sein Zimmer, zwei Zimmer nebeneinander, Frage, Folgen, Loop.
import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-spass/timeline.json';
import MUNDWEG from '../public/ep-spass/mund.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW} from './components/SchonWelt';
import {TASTATUR_H, TikTokKommentare, WhatsAppChat, WaNachricht, textBreite, KANAL} from './components/AppEcht';
import {PovHandyLinks, POV_LINKS} from './components/Erwachsene';
import {Jung, KopfAllein} from './components/SpassFiguren';
import {handyLage} from './components/FamilieFiguren';
import type {TischHaltung} from './components/FamilieFiguren';
import type {AusdruckReal} from './components/Realfiguren';
import {STICKER, STICKER_PFAD, StickerFilter, StickerG, StickerName} from './components/SpassSticker';
import {Flur, Platte, Vorn, Becher, Pommes, Lacher, Zimmer, Decke, NACHT, NACHT2, TH} from './components/SpassWelt';
import {Weichzug} from './components/Uebergaenge';
import {Kam, Pt, RUHE, Kamera, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag, umPunkt, insBild, zoomUm, drift} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
const E = tl.ev as Record<string, number>;
type Wd = {text: string; start: number; end: number; line: number};
const WORDS = tl.words as Wd[];
const FPS = 30;
export const SPASS_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LOOP = SPASS_FRAMES - 1; // dieser Frame ist Frame 0
const LT = LOOP / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS;
const auf = (s: number) => Math.floor(s * FPS) / FPS;
const lin = (x: number) => cl(x);
const weich = (u: number) => 0.5 * io(u) + 0.5 * sanft(u);
const kamMix = (a: Kam, b: Kam, u: number): Kam => ({cx: mix(a.cx, b.cx, u), cy: mix(a.cy, b.cy, u), z: mixZ(a.z, b.z, u)});
const n2 = (v: number) => +v.toFixed(2);
const lid = (t: number, ...ab: number[]) => ab.reduce((m, a) => Math.max(m, Math.sin(Math.PI * cl((t - a) / 0.2))), 0);
const takt = (t: number, ph: number, w = 3.4) => lid(((t + ph) % w + w) % w, w * 0.5); // ruhiges Blinzeln

// ---------- Zeitplan ----------
const FRESSE = auf(E.fresse0), MIT = E.mit0;
const T1A = fr(E.du1 - 0.3), T1E = T1A + 16 / FPS; // Handy dreht sich zu uns
const SCHNITT_A = E.gesicht1 - 0.42, SCHNITT_E = E.sticker1 - 0.05, HEB = auf(E.sticker1 + 0.02), FLUG_A = fr(E.gemacht1 + 0.12), FLUG_E = FLUG_A + 12 / FPS; // Umriss läuft, Sticker löst sich, fliegt in den Chat
const BEN = auf(E.und3 + 0.12), T2A = fr(E.er3 - 0.42), T2E = T2A + 15 / FPS; // zurück an den Tisch
const LACHT3 = E.lacht3, WARUM = E.warum4;
const K5A = fr(E.weil5 - 0.3), WITZ = auf(E.witz5 + 0.04), RAD = [0, 1, 2, 3, 4, 5].map((i) => fr(mix(E.weil5 + 0.22, WITZ, i / 5)));
const PAN6 = fr(E.solange6 - 0.12), BIST = E.bist6, KOMMT = fr(BIST - 0.08), ABWEHR = auf(E.nicht6 - 0.02);
const Z7 = E.z7, FEIGE = auf(E.feige7);
const T3A = fr(E.z8 - 0.42), T3E = T3A + 18 / FPS; // Nacht wächst, sein Handy kommt
const VIB = [E.vibriert8 - 0.02, E.handy8 + 0.12, E.wieder8 - 0.02], WIEDER = auf(E.wieder8), GESICHT8 = auf(E.gesicht8 + 0.02);
const T4A = fr(E.z9 - 0.32), T4E = T4A + 15 / FPS;
const SMILEY = auf(E.lachsmiley9 + 0.02), MASKE = SMILEY + 9 / FPS, FAELLT = auf(E.lacht9 - 0.05);
const T5A = fr(E.z10 - 0.34), T5E = T5A + 15 / FPS;
const SCHLIMM = auf(E.schlimmer10 + 0.02), ZURUECK = fr(E.was10 + 0.04);
const T6A = fr(E.z11 - 0.34), T6E = T6A + 15 / FPS;
const ANGST = E.angst11, NUR = auf(E.nur11), ZAHLT = E.bezahlt11;
const T7A = fr(E.ehrlich12 - 0.26), T7E = T7A + 14 / FPS;
const DEIN = auf(E.dein12 - 0.02), JA = auf(E.ja12), NEIN = auf(E.nein12), KREIS = fr(E.nein12 + 0.42), KREIS_D = 0.28;
const T9A = fr(E.z13 - 0.3), T9E = T9A + 15 / FPS, WEG = T9A - 0.06; // Bild wird Video
const TAP = fr(E.mir13 + 0.01), WENDE = fr(E.warum13), RUECK_E = WENDE + 26 / FPS;
const T10A = fr(E.z14 - 0.02), T10E = T10A + 15 / FPS, IRIS_A = T10E - 0.1, IRIS_E = IRIS_A + 0.5, MAL = E.mal14, SAGST = E.sagst14;
const BLUR: [number, number][] = [[T1A + 0.05, T1E - 0.05], [FLUG_A + 0.04, FLUG_E - 0.06], [T2A + 0.05, T2E - 0.05], [WARUM - 0.18, WARUM + 0.02], [PAN6 + 0.06, PAN6 + 0.26], [KOMMT - 0.1, KOMMT + 0.14], [Z7 - 0.2, Z7 - 0.02],
  [T4A + 0.05, T4E - 0.05], [T5A + 0.05, T5E - 0.05], [T6A + 0.05, T6E - 0.05], [T7A + 0.05, T7E - 0.08], [T9A + 0.05, T9E - 0.08], [T10A + 0.08, T10E - 0.08]];

// ---------- kleine Bausteine ----------
const Svg: React.FC<{children?: React.ReactNode; clip?: string; o?: number}> = ({children, clip, o}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: clip ? 'hidden' : 'visible', clipPath: clip, opacity: o}}>{children}</svg>
);
const KamG: React.FC<{k: Kam; children: React.ReactNode}> = ({k, children}) => <g transform={`translate(540 960) scale(${k.z.toFixed(5)}) translate(${n2(-k.cx)} ${n2(-k.cy)})`}>{children}</g>;
const tiefe = (k: Kam, d: number): Kam => ({cx: 540 + (k.cx - 540) * d, cy: 960 + (k.cy - 960) * d, z: Math.pow(k.z, d)});
const GELADEN = new Map<string, Promise<unknown>>();
const useVorladen = () => {
  const [h] = React.useState(() => delayRender('Sticker laden'));
  React.useEffect(() => {
    Promise.all((Object.keys(STICKER) as StickerName[]).map((n) => { if (!GELADEN.has(n)) { const im = new window.Image(); im.src = STICKER_PFAD(n); GELADEN.set(n, im.decode().catch(() => null)); } return GELADEN.get(n)!; })).then(() => continueRender(h));
  }, [h]);
};
const Rot: React.FC<{d: string; p: number; size?: number; seed: string}> = ({d, p, size = 16, seed}) => p <= 0 ? null : <Svg><Ink d={d} p={p} size={size} color={R} seed={seed} /></Svg>;
const knall = (t: number, a: number) => mix(1.3, 1, federSchwing(t - a, 13, 22));
const Zeile: React.FC<{y: number; x?: number; b?: number; children: React.ReactNode}> = ({y, x = 70, b = 880, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: b, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>{children}</div>
);
const mund = (t: number) => { const i = t * FPS, a = Math.floor(i), v = (j: number) => (MUNDWEG as number[])[j] ?? 0; return mix(v(a), v(a + 1), i - a); };
const spricht = (t: number, a: number, e: number) => mund(t) * seg(t, a - 0.05, a + 0.05, lin) * (1 - seg(t, e, e + 0.12, lin));
// Sticker, Ursprung = Mitte des Kopfs. b = Kantenlänge des Bilds. Kopf darin 0,43 b hoch über der Mitte ausgeglichen
const St: React.FC<{n: StickerName; x: number; y: number; b: number; r?: number; sx?: number; o?: number}> = ({n, x, y, b, r = 0, sx = 1, o = 1}) => o <= 0 || b <= 0 ? null : <g transform={`translate(${n2(x)} ${n2(y)}) rotate(${n2(r)}) scale(${n2(sx)} 1)`} opacity={o}><StickerG n={n} x={-0.483 * b} y={-0.555 * b} b={b} /></g>;

// Gestenfolge: Haltung mit weichem Wechsel
type Geste = {t: number; h: TischHaltung; d?: number};
const haltungBei = (gs: Geste[], t: number) => { let i = 0; while (i < gs.length - 1 && t >= gs[i + 1].t) i++; const g = gs[i], v = gs[Math.max(0, i - 1)]; const u = i ? cl((t - g.t) / (g.d ?? 0.3)) : 1; return {haltung: v.h, haltungNach: g.h, haltungT: u}; };
type Mimik = {t: number; a: AusdruckReal; d?: number};
const mimikBei = (gs: Mimik[], t: number) => { let i = 0; while (i < gs.length - 1 && t >= gs[i + 1].t) i++; const g = gs[i], v = gs[Math.max(0, i - 1)]; return {ausdruck: v.a, nach: g.a, uebergang: i ? cl((t - g.t) / (g.d ?? 0.24)) : 1}; };

// =====================================================================================================
// PAUSENTISCH (Zeile 0, 3 bis 7, 14)
// =====================================================================================================
const DU = {x: 420, s: 0.8, tisch: 372}, CAN = {x: 122, s: 0.68, tisch: 402}, MIA = {x: 688, s: 0.62, tisch: 452}, ER = {x: 938, s: 0.72, tisch: 398};
const augen = (q: {x: number; s: number; tisch: number}): Pt => [q.x, TH - q.tisch * q.s];
const DU_A = augen(DU), ER_A = augen(ER), CAN_A = augen(CAN), MIA_A = augen(MIA);
const HAND = handyLage({x: DU.x, y: TH, s: DU.s}); // Handy in deiner Hand
const HS = 1.34, HANDY: Pt = [540, 900];
// Lachen: Oberkörper schaukelt, Kopf nickt
const lache = (t: number, ph: number, st = 1) => ({neigung: 2.1 * st * Math.sin(8.6 * t + ph), nick: 4.4 * st * Math.sin(10.8 * t + ph * 2) - 2 * st, auf: 0.12 * Math.sin(10.8 * t + ph * 2)});
const K_WEIT = umPunkt([540, 860], [540, 800], 0.88), K_ER3 = umPunkt([690, 760], [540, 730], 1.16), K_ER3B = umPunkt([850, 760], [540, 720], 1.4);
const K_DU4 = umPunkt(DU_A, [540, 660], 1.32), K_DU4B = umPunkt(DU_A, [540, 650], 1.52), K_ER6 = umPunkt(ER_A, [590, 700], 1.34), K_DU6 = umPunkt([DU.x + 60, DU_A[1]], [520, 700], 1.2);
const K_DU7 = umPunkt(DU_A, [500, 770], 1.4), K_DU7B = umPunkt(DU_A, [500, 780], 1.52), K_HAND = umPunkt(HAND, HANDY, 7.6);
const kamTisch = (t: number): Kam => {
  if (t < T1A + 0.01) return zoomUm(umPunkt([420, 880], [420, 880], mix(1, 1.05, seg(t, 0, T1A, sanft))), [510, 440], schlag(t, FRESSE, 0.035));
  if (t < T2A - 0.2) return kamMix(umPunkt([420, 880], [420, 880], 1.05), K_HAND, seg(t, T1A, T1E, ein));
  if (t < T2E + 0.001) return kamMix(K_HAND, K_ER3, seg(t, T2A, T2E + 0.12, aus));
  let k = kamMix(kamMix(K_HAND, K_ER3, seg(t, T2A, T2E + 0.12, aus)), K_ER3B, seg(t, LACHT3 + 0.1, WARUM - 0.1, sanft));
  k = kamMix(k, K_DU4, seg(t, WARUM - 0.24, WARUM + 0.16, weich)); k = kamMix(k, K_DU4B, seg(t, WARUM + 0.1, K5A, sanft));
  k = kamMix(k, K_WEIT, seg(t, K5A, K5A + 0.5, weich)); k = kamMix(k, K_ER6, seg(t, PAN6, PAN6 + 0.36, weich)); k = kamMix(k, umPunkt(ER_A, [590, 690], 1.44), seg(t, PAN6 + 0.3, KOMMT, sanft));
  k = kamMix(k, K_DU6, seg(t, KOMMT - 0.16, KOMMT + 0.24, weich)); k = kamMix(k, K_DU7, seg(t, Z7 - 0.28, Z7 + 0.08, weich)); k = kamMix(k, K_DU7B, seg(t, Z7 + 0.08, FEIGE, sanft));
  return zoomUm(k, [500, 780], schlag(t, FEIGE, 0.05) * mix(1, 1.09, seg(t, FEIGE, T3A, sanft)));
};
// Sticker klatscht auf ein Gesicht: von groß nach klein, mit Nachfedern
const klatsch = (t: number, a: number) => (t < a - 0.1 ? 0 : t < a ? mix(1.7, 0.92, (t - a + 0.1) / 0.1) : mix(0.92, 1, federSchwing(t - a, 9, 26)));
const ROLLE: [StickerName | 'can' | 'mia', Pt, number][] = [['can', CAN_A, CAN.s], ['mia', MIA_A, MIA.s], ['du0', DU_A, DU.s], ['can', CAN_A, CAN.s], ['du0', DU_A, DU.s], ['er1', ER_A, ER.s]];
const S: React.FC<{t: number}> = ({t: tt}) => {
  const t = tt > LT * 0.8 ? tt - LT : tt, f = t * FPS, k = kamTisch(t), u = tt / LT; // am Ende läuft dieselbe Szene auf Frame 0 zu
  const allein = seg(t, WARUM - 0.16, WARUM + 0.1, io) * (1 - seg(t, K5A, K5A + 0.3, io)) + seg(t, Z7 - 0.2, Z7 + 0.1, io), blass = 1 - 0.8 * allein;
  const still = seg(t, WARUM - 0.1, WARUM + 0.1, lin) * (1 - seg(t, WITZ + 0.04, WITZ + 0.22, lin)), laut = 1 - still;
  const L = (ph: number, st = 1) => lache(t, ph, st * laut * (t > FEIGE ? Math.max(0, 1 - (t - FEIGE) * 5) : 1));
  const duH = haltungBei([{t: -9, h: 'zeigtrechts'}, {t: T1A - 0.42, h: 'handy', d: 0.34}, {t: T2E - 0.02, h: 'zeigtrechts', d: 0.34}, {t: WARUM - 0.2, h: 'ruht', d: 0.36}, {t: KOMMT + 0.02, h: 'hoch', d: 0.2}, {t: ABWEHR - 0.08, h: 'zeigtrechts', d: 0.16}, {t: Z7 - 0.15, h: 'mundzu', d: 0.01}, {t: Z7 - 0.14, h: 'ruht', d: 0.3}], t);
  const duM = mimikBei([{t: -9, a: 'lacht'}, {t: E.er3 - 0.1, a: 'laechelt'}, {t: LACHT3 + 0.5, a: 'lacht'}, {t: WARUM - 0.12, a: 'zoegernd', d: 0.3}, {t: RAD[2] - 0.05, a: 'ertappt', d: 0.12}, {t: RAD[3], a: 'neutral'}, {t: RAD[4] - 0.05, a: 'ertappt', d: 0.12}, {t: WITZ + 0.08, a: 'lacht', d: 0.16}, {t: KOMMT + 0.06, a: 'ertappt', d: 0.14}, {t: ABWEHR + 0.02, a: 'lacht', d: 0.16}, {t: FEIGE, a: 'feige', d: 0.12}], t);
  const erM = mimikBei([{t: -9, a: 'gequaelt'}, {t: T2A, a: 'leer', d: 0.1}, {t: LACHT3 - 0.04, a: 'gequaelt', d: 0.16}, {t: WARUM - 0.3, a: 'leer', d: 0.5}, {t: K5A, a: 'neutral'}], t);
  const L0 = L(0, t > Z7 ? 1.5 : 1), L1 = L(1.4), L2 = L(2.6), dreh = mix(mix(14, 22, seg(t, T2E, T2E + 0.2)), 2, Math.max(seg(t, WARUM - 0.2, WARUM + 0.1), 0) * (1 - seg(t, WITZ + 0.04, WITZ + 0.24))) + 12 * seg(t, ABWEHR - 0.05, ABWEHR + 0.15) * (1 - seg(t, Z7 - 0.2, Z7)) ;
  const zuUns = seg(t, WARUM - 0.1, WARUM + 0.12, io) * (1 - seg(t, WITZ + 0.04, WITZ + 0.18)), hoch = seg(t, KOMMT, KOMMT + 0.12) * (1 - seg(t, ABWEHR - 0.05, ABWEHR + 0.06)), weg7 = seg(t, FEIGE, FEIGE + 0.1);
  const seitlich = weg7 * Math.cos(Math.floor((t - FEIGE) / 0.55) * Math.PI); // Augen springen hin und her
  const blickDu: Pt = [mix(mix(mix(0.8, 0, zuUns), 0, hoch), 0.95 * (seitlich || 1), weg7), mix(mix(0.1, 0, zuUns), -0.9, hoch)];
  const klopf: [Pt, Pt] = [[0, -Math.abs(Math.sin(t * 7.4)) * 22 * laut * (t < T2A || t > Z7 && t < FEIGE ? 1 : 0)], [t < T1A - 0.4 || (t > T2E && t < WARUM) ? 12 * Math.sin(t * 8.4) : 0, 0]];
  const st = t >= RAD[0] - 0.1 && t < Z7 ? ROLLE.map(([n, p, s], i) => { const a = RAD[i], bis = i < 5 ? RAD[i + 1] - 0.03 : 99; if (t < a - 0.1 || t > bis + 0.1) return null; const q = klatsch(t, a), hin = seg(t, bis, bis + 0.1, ein), b = 410 * s * 1.05 * q; return <g key={i} transform={`translate(0 ${n2(-220 * hin)})`} opacity={1 - hin}>
    {n === 'can' || n === 'mia' ? <g transform={`translate(${p[0]} ${p[1]}) scale(${n2(s * q * 0.96)}) rotate(${i % 2 ? 5 : -6})`}><StickerFilter id={'rl' + n} /><g filter={`url(#rl${n})`}><KopfAllein wer={n} ausdruck="schnappschuss" dreh={8} k={'ro' + i} /></g></g> : <St n={n} x={p[0]} y={p[1]} b={b * 1.02} r={(i === 5 ? 3 * Math.sin(t * 6) : 0)} />}</g>; }) : null;
  // dein Sticker fällt von oben, du schiebst ihn weiter
  const fall = seg(t, KOMMT - 0.1, KOMMT + 0.3, aus), fort = seg(t, ABWEHR, ABWEHR + 0.3, ein), dq: Pt = [mix(DU_A[0] - 10, ER_A[0] + 240, fort), mix(-200, DU_A[1] - 170, fall) - 90 * Math.sin(Math.PI * fort) + 8 * Math.sin(t * 9)];
  const sauber = (q: {x: number; s: number; tisch: number}) => ({x: q.x, y: TH, s: q.s, tisch: q.tisch, f});
  return <AbsoluteFill style={{background: P}}><Svg>
    <KamG k={tiefe(k, 0.86)}><g opacity={mix(1, 0.45, allein)}><Flur u={u} /></g></KamG>
    <KamG k={k}>
      <Platte />
      <g opacity={blass}>
        <Jung wer="can" {...sauber(CAN)} ausdruck="laechelt" nach="lacht" uebergang={laut * (0.88 + L1.auf)} haltung={t > T2A ? 'ruht' : 'mundzu'} haltungNach="ruht" haltungT={0} neigung={L1.neigung} nick={L1.nick} dreh={20 - 14 * still} blick={[0.7 - 0.7 * still, 0.1]} blink={takt(t, 1)} wipp={[[0, -Math.abs(Math.sin(t * 6.8 + 1)) * 20 * laut], [0, 0]]} k="can" />
        <Jung wer="mia" {...sauber(MIA)} ausdruck="laechelt" nach="lacht" uebergang={laut * (0.88 + L2.auf)} haltung="ruht" haltungNach="mundzu" haltungT={seg(t, E.deine0, E.deine0 + 0.3, lin) * (1 - seg(t, K5A, K5A + 0.2, lin))} neigung={L2.neigung} nick={L2.nick} dreh={(t > T2E ? 16 : 18) - 14 * still} blick={[0.8 - 0.8 * still, 0.1]} blink={takt(t, 2.1)} k="mia" />
        <Jung wer="er" {...sauber(ER)} {...erM} haltung={t > T2A ? 'verschraenkt' : 'ruht'} neigung={0.8 * Math.sin(t * 2.1) + 1.6 * Math.sin(t * 9) * seg(t, LACHT3, LACHT3 + 0.1) * (1 - seg(t, WARUM - 0.4, WARUM - 0.2))} nick={3 * Math.sin(t * 1.7) + 4 * seg(t, WARUM - 0.4, WARUM)} dreh={mix(-14, -4, seg(t, K5A, K5A + 0.3))} blick={[mix(-0.75, 0, seg(t, K5A, K5A + 0.3)) + (t < T1A ? 0.35 * Math.sin(t * 2.4) : 0), 0.15 + 0.6 * seg(t, WARUM - 0.4, WARUM - 0.1) * (1 - seg(t, K5A, K5A + 0.3))]} blink={takt(t, 0.4, 2.3)} k="er" />
        <Pommes x={700} y={1140} s={0.92} /><Becher x={268} y={1162} s={0.86} wackel={1.6 * Math.sin(t * 7.4) * laut} /><Becher x={862} y={1166} s={0.8} />
      </g>
      <Jung wer="du" {...sauber(DU)} {...duM} {...duH} handy={t > T1A - 0.36 && t < T1A + 0.03 || t > T2E - 0.04 && t < T2E + 0.03} neigung={L0.neigung + 2.2 * Math.sin(t * 1.5) * still - 3 * hoch} nick={L0.nick - 7 * hoch + (t > FEIGE ? 1.2 * Math.sin(t * 19) : 0)} dreh={dreh} blick={blickDu} blink={Math.max(takt(t, 0.9), lid(t, WARUM + 0.5, FEIGE + 0.5))} sprich={spricht(t, E.er3, LACHT3 + 0.9)} wipp={klopf} k="du" />
      <g opacity={blass}><Vorn u={u} bild={<St n={(['er1', 'er3', 'er5', 'er2'] as StickerName[])[(((Math.floor(u * 12 + 1e-6) % 4) + 4) % 4)]} x={0} y={0} b={150} />} /></g>
      {t > FEIGE + 0.12 && t < T3E && [0, 1].map((i) => { const a = (t - FEIGE - 0.12 - i * 0.4) / 0.8; return a < 0 || a > 1 ? null : <path key={i} transform={`translate(${DU_A[0] + (i ? 68 : -66)} ${n2(DU_A[1] - 58 + 110 * a * a)})`} d="M 0 -12 C -8 2 -8 10 0 12 C 8 10 8 2 0 -12 Z" fill={P} stroke={K} strokeWidth={3} />; })}
      {st}
      {t > KOMMT - 0.12 && fort < 1 && t < Z7 && <St n="du0" x={dq[0]} y={dq[1]} b={380} r={-12 + 14 * Math.sin(t * 5) + 260 * fort} />}
    </KamG>
  </Svg></AbsoluteFill>;
};
// HA HA HA: fliegt aus dem Mund, bleibt hängen, stürzt bei "feige" ab
const HAS = Array.from({length: 13}, (_, i) => { const a = [-2.5, -0.55, -2.05, -0.95, 3.0, 0.12, -2.75, -0.3, -1.75, -1.25, 2.8, -0.75, -2.3][i], r = [330, 340, 420, 430, 360, 350, 470, 470, 380, 400, 430, 500, 520][i]; return {t: fr(mix(Z7 + 0.02, FEIGE - 0.3, i / 12)), zu: [500 + Math.cos(a) * r * 0.98, 730 + Math.sin(a) * r] as Pt, gr: 96 + ((i * 37) % 80), dreh: ((i * 53) % 44) - 22}; });
const Has: React.FC<{t: number}> = ({t}) => t < Z7 - 0.1 || t > T3E ? null : <Svg>{HAS.map((h, i) => { const q = t - h.t; if (q < 0) return null; const u = 1 - Math.exp(-7 * q), dt = Math.max(0, t - FEIGE - (i % 5) * 0.025), x = mix(500, h.zu[0], u), y = mix(850, h.zu[1], u) + 2600 * dt * dt + (dt > 0 ? 0 : 7 * Math.sin(t * 13 + i)), s = u * (1 + 0.08 * Math.sin(t * 15 + i * 2) * (dt > 0 ? 0 : 1));
  return y > 2100 ? null : <text key={i} transform={`translate(${n2(x)} ${n2(y)}) rotate(${n2(h.dreh + dt * (i % 2 ? 160 : -160))}) scale(${n2(s)})`} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={h.gr} letterSpacing={-3} fill={K} stroke={P} strokeWidth={10} paintOrder="stroke">HA</text>; })}</Svg>;

// =====================================================================================================
// HANDY: dreht sich aus der Hand zu uns und wieder zurück (flip 0 = klein in der Hand, 1 = groß)
// =====================================================================================================
const SC = POV_LINKS.screen;
const SO: Pt = [HANDY[0] - (SC.w * HS) / 2, HANDY[1] - (SC.h * HS) / 2];
const GRUND = '#D9D2C4';
const HandyFlug: React.FC<{p: number; von: Pt; t: number; aermel?: string; ruettel?: number; kipp?: number; children: React.ReactNode}> = ({p, von, t, aermel, ruettel = 0, kipp = 0, children}) => {
  const c = Math.cos(Math.PI * (1 - p)), sx = Math.max(0.03, Math.abs(c)), vorn = c > 0, s = mixZ(0.095, 1, p), [x, y] = mixP(von, HANDY, p), hand = seg(p, 0.76, 1, aus), pw = (POV_LINKS.w / 2) * HS + 12, ph = (POV_LINKS.h / 2) * HS + 12;
  const zit = ruettel * 7 * Math.sin(t * 190), zr = ruettel * 0.9 * Math.sin(t * 170 + 1) + kipp;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: vorn && hand < 0.04 ? `inset(${n2(HANDY[1] - ph)}px ${n2(1080 - HANDY[0] - pw)}px ${n2(1920 - HANDY[1] - ph)}px ${n2(HANDY[0] - pw)}px)` : undefined, transformOrigin: `${HANDY[0]}px ${HANDY[1]}px`, transform: `translate(${n2(x - HANDY[0] + zit)}px, ${n2(y - HANDY[1])}px) rotate(${n2(zr + 8 * Math.sin(Math.PI * p))}deg) scale(${(s * sx).toFixed(4)}, ${s.toFixed(4)})`}}>
    {vorn && aermel && <Svg><rect x={HANDY[0] - (POV_LINKS.w / 2) * HS - 5} y={HANDY[1] - (POV_LINKS.h / 2) * HS - 5} width={POV_LINKS.w * HS + 10} height={POV_LINKS.h * HS + 10} rx={POV_LINKS.r * HS + 5} fill="#7D7364" /></Svg>}
    {vorn ? <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={t * FPS} insel greif={hand} aermel={aermel}>{children}</PovHandyLinks>
      : <Svg><rect x={HANDY[0] - 300 * HS} y={HANDY[1] - 620 * HS} width={600 * HS} height={1240 * HS} rx={92 * HS} fill="#4A453E" stroke={K} strokeWidth={22} /><circle cx={HANDY[0] + 230} cy={HANDY[1] - 640} r={72} fill={K} /><circle cx={HANDY[0] + 230} cy={HANDY[1] - 440} r={72} fill={K} /></Svg>}
  </div>;
};
const pt = SC.w / 390, HPT = SC.h / pt;
const Bild: React.FC<{children?: React.ReactNode; hg?: string}> = ({children, hg = '#000'}) => <svg width={SC.w} height={SC.h} viewBox={`0 0 390 ${n2(HPT)}`} style={{position: 'absolute', left: 0, top: 0, background: hg}}>{children}</svg>;

// ---------- Foto: Umriss läuft um den Kopf, Sticker löst sich ----------
const FOTO: Pt = [195, 372], FB = 330; // Lage des Kopfs in pt, Kantenlänge des Stickers
const Foto: React.FC<{t: number}> = ({t}) => {
  const lauf = seg(t, SCHNITT_A, SCHNITT_E, io), hebt = federSchwing(t - HEB, 8, 15), ab = t >= HEB, dunkel = 0.62 * seg(t, HEB - 0.05, HEB + 0.2, io), fort = seg(t, FLUG_A, FLUG_E, weich);
  const w = -90 + 360 * lauf, bogen = Array.from({length: 40}, (_, i) => { const a = (mix(-90, w, i / 39) * Math.PI) / 180; return `${n2(FOTO[0] + 400 * Math.cos(a))} ${n2(FOTO[1] + 400 * Math.sin(a))}`; }).join(' L ');
  const sp: Pt = [FOTO[0] + 122 * Math.cos((w * Math.PI) / 180), FOTO[1] - 6 + 148 * Math.sin((w * Math.PI) / 180)];
  return <><Bild hg="#EDE6D9">
    <g transform={`translate(195 372) scale(${n2(1.12 + 0.05 * seg(t, T1A, HEB, sanft))}) translate(-195 -372)`}>
      <rect x={-60} y={-60} width={520} height={960} fill="#E4DDCF" />{Array.from({length: 7}, (_, i) => <g key={i}><rect x={-50 + i * 74} y={90} width={66} height={330} fill={i % 2 ? '#CFC6B5' : '#DDD5C6'} stroke={K} strokeWidth={2} /><path d={`M ${-28 + i * 74} 110 h 24 m -24 10 h 24`} stroke={K} strokeWidth={2} /></g>)}
      <g transform={`translate(${FOTO[0]} ${FOTO[1]}) scale(0.72)`}><g transform="translate(0 0)"><path d="M -44 96 L -50 190 H 50 L 44 96 Z" fill={P} stroke={K} strokeWidth={6} /><path d="M -250 560 C -260 330 -220 230 -60 176 C -40 214 40 214 60 176 C 220 230 260 330 250 560 Z" fill="#D9D2C4" stroke={K} strokeWidth={7} /></g></g>
      {!ab && <image href={STICKER_PFAD('er0')} x={FOTO[0] - 0.483 * FB} y={FOTO[1] - 0.555 * FB} width={FB} height={FB} />}
    </g>
    <rect width={390} height={HPT} fill="#000" opacity={dunkel} />
    {!ab && lauf > 0 && <><defs><clipPath id="lauf"><path d={`M ${FOTO[0]} ${FOTO[1]} L ${bogen} Z`} /></clipPath></defs>
      <g clipPath="url(#lauf)"><g transform={`translate(195 372) scale(${n2(1.12 + 0.05 * seg(t, T1A, HEB, sanft))}) translate(-195 -372)`} style={{filter: 'drop-shadow(0 0 5px #fff) drop-shadow(0 0 3px #fff) drop-shadow(0 0 2px #fff)'}}><image href={STICKER_PFAD('er0')} x={FOTO[0] - 0.483 * FB} y={FOTO[1] - 0.555 * FB} width={FB} height={FB} /></g></g>
      <circle cx={sp[0]} cy={sp[1]} r={9} fill="#fff" /><circle cx={sp[0]} cy={sp[1]} r={18} fill="#fff" opacity={0.35} /></>}
    {ab && <><g opacity={cl(hebt) * (1 - fort)} transform={`translate(195 ${n2(560 + 20 * (1 - hebt))}) scale(${n2(mix(0.7, 1, hebt))})`}><rect x={-128} y={-26} width={256} height={52} rx={14} fill="#F2F2F7" /><text x={-106} y={7} fontFamily={F.sans} fontSize={19} fontWeight={500} fill="#000">Sticker hinzufügen</text><g transform="translate(100 0)" fill="none" stroke="#000" strokeWidth={2}><path d="M -9 -9 H 9 V 3 L 3 9 H -9 Z" /><path d="M 9 3 H 3 V 9" /></g></g></>}
    <g opacity={1 - fort}><rect y={0} width={390} height={62} fill="#000" opacity={0.001} /><rect x={128} y={76} width={134} height={29} rx={14.5} fill={ab ? "#000" : "#fff"} opacity={ab ? 0.4 : 0.85} /><text x={195} y={96} textAnchor="middle" fontFamily={F.sans} fontSize={16} fontWeight={600} fill={ab ? '#fff' : '#1B1916'}>Mensa, 12:47</text></g>
  </Bild></>;
};
// ---------- Gruppenchat ----------
type Ein = WaNachricht & {an: number; h: number};
const sti = (n: StickerName, von: 'ich' | 'du', zeit: string, an: number, datum?: string, seite = 178): Ein => ({von, text: '', zeit, an, datum, seite, sticker: <StickerG n={n} b={100} />, h: seite + 16 + (datum ? 40 : 0)});
const txt = (text: string, name: string, farbe: string, zeit: string, an: number, zeilen = 1): Ein => ({von: 'du', text, name, farbe, zeit, an, h: 24 + 34 * zeilen + 32});
const Z2 = E.z2, m2 = (i: number) => fr(mix(Z2 - 0.1, E.fertig2 + 0.3, Math.pow(i / 8, 0.8)));
const CHAT: Ein[] = [
  {von: 'du', text: 'wer hat mathe', name: 'Can', farbe: '#E26A2C', zeit: '12:41', an: -9, h: 90, datum: '12. September'},
  sti('er0', 'ich', '12:48', FLUG_E - 0.02), txt('😂😂😂', 'Mia', '#B14AC9', '12:48', m2(0)), sti('er1', 'ich', '13:02', m2(1), '4. Oktober'), txt('ich kann nicht mehr', 'Can', '#E26A2C', '13:03', m2(2)),
  sti('er2', 'du', '09:15', m2(3), '11. November'), sti('er5', 'ich', '09:16', m2(4)), txt('neues Profilbild 💀', 'Mia', '#B14AC9', '09:17', m2(5)), sti('er3', 'ich', '20:33', m2(6), 'Gestern'), sti('er1', 'du', '20:33', m2(7)), sti('er4', 'ich', '12:50', m2(8), 'Heute'),
  txt('😂 hahaha', 'Ben', '#0C8F7E', '12:51', BEN)];
const chatBei = (alle: Ein[], t: number) => { const da = alle.filter((m) => t >= m.an), versatz = da.reduce((s, m) => s + m.h * (1 - seg(t, m.an, m.an + 0.2, aus)), 0); return {da: da.slice(-6).map(({an, h, ...m}) => ({...m, pop: t - an > 1 ? undefined : Math.max(0.03, t - an)})), versatz}; };
const Chat: React.FC<{t: number}> = ({t}) => { const {da, versatz} = chatBei(CHAT, t); return <WhatsAppChat w={SC.w} h={SC.h} thema="hell" name="Die Gang 🔥" avatar="gruppe" status="Ben, Can, Mia, Du" uhr="12:51" insel={false} datum="" nachrichten={da} versatz={versatz} tastatur />; };
// Stickerfeld statt Tastatur: hier wird getippt, oben landet der Sticker
const FELD: StickerName[] = ['er0', 'er1', 'er2', 'er3', 'er5', 'er4'];
const FTIPP: [number, StickerName][] = [[m2(1), 'er1'], [m2(4), 'er5'], [m2(6), 'er3'], [m2(8), 'er4']];
const Feld: React.FC<{t: number}> = ({t}) => { const y0 = HPT - TASTATUR_H; return <Bild hg="transparent"><rect x={0} y={y0} width={390} height={TASTATUR_H} fill="#ECE9E2" /><path d={`M 0 ${n2(y0)} H 390`} stroke="#D3CEC3" strokeWidth={1} /><rect x={175} y={y0 + 8} width={40} height={5} rx={2.5} fill="#B9B2A5" />
  <text x={18} y={y0 + 34} fontFamily={F.sans} fontSize={15} fontWeight={600} fill="#6F695F">Zuletzt benutzt</text>
  {FELD.map((n, i) => { const a = FTIPP.find((q) => q[1] === n)?.[0] ?? 99, d = t - a + 0.12, dr = d > 0 && d < 0.3 ? Math.sin((Math.PI * d) / 0.3) : 0, x = 68 + (i % 3) * 127, y = y0 + 148 + Math.floor(i / 3) * 84; return <g key={n}><rect x={x - 56} y={y - 42} width={112} height={82} rx={14} fill="#CFC8BA" opacity={dr} /><St n={n} x={x} y={y + 4} b={(78 + 3 * Math.sin(t * 5 + i)) * (1 - 0.16 * dr)} r={2.5 * Math.sin(t * 3 + i * 2)} /></g>; })}
  <rect x={128} y={HPT - 13} width={134} height={5} rx={2.5} fill="#1B1916" /></Bild>; };
const HD: React.FC<{t: number}> = ({t}) => { // dein Handy
  const p = seg(t, T1A, T1E, weich) * (1 - seg(t, T2A, T2E, weich)), wo = insBild(kamTisch(t), HAND), fort = seg(t, FLUG_A, FLUG_E, weich), y1 = waY(t);
  const kick = CHAT.reduce((s, m) => s + (m.an > 0 && t > m.an && m.sticker ? 0.9 * Math.exp(-(t - m.an) * 14) * Math.sin((t - m.an) * 60) : 0), 0);
  return <HandyFlug p={p} von={wo} t={t} kipp={kick + 0.7 * Math.sin(t * 1.6)}>
    {fort > 0.35 || t > FLUG_E ? <><Chat t={t} /><Feld t={t} /></> : null}
    {fort < 1 && <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 ${n2(100 * seg(fort, 0.2, 1, lin))}% 0)`}}><Foto t={t} /></div>}
    {t >= HEB && t < FLUG_E + 0.02 && (() => { const hb = federSchwing(t - HEB, 8, 15), b = mix(FB * mix(1.12, 1.34, hb), 178, fort), x = mix(195, 390 - 12 - 89, fort), y = mix(372 - 10 * hb, y1, fort) - 70 * Math.sin(Math.PI * fort); return <svg width={SC.w} height={SC.h} viewBox={`0 0 390 ${n2(HPT)}`} style={{position: 'absolute', left: 0, top: 0}}><St n="er0" x={x} y={y} b={b} r={(1 - fort) * 6 * Math.sin((t - HEB) * 11) * Math.exp(-(t - HEB) * 1.2)} /></svg>; })()}
  </HandyFlug>;
};
const waY = (_t: number) => HPT - TASTATUR_H - 52 - 10 - 182 + 0.555 * 178; // Kopfmitte des untersten Stickers

// =====================================================================================================
// NACHT: sein Handy, sein Zimmer
// =====================================================================================================
const HELL_A = '#D9D2C4';
const ER_N = {x: 540, s: 1.16, tisch: 392}, ER_NA: Pt = [540, TH - 392 * 1.16], HAND_N = handyLage({x: 540, y: TH, s: 1.16});
const NOTIZ: {an: number; wer: string; text: string; n: StickerName}[] = [{an: VIB[0], wer: 'Can', text: 'Sticker', n: 'er1'}, {an: VIB[1], wer: 'Mia', text: 'Sticker', n: 'er2'}, {an: VIB[2], wer: 'Du', text: 'Sticker', n: 'er3'}];
const ruettel = (t: number) => VIB.reduce((m, a) => Math.max(m, t > a && t < a + 0.36 ? Math.sin((Math.PI * (t - a)) / 0.36) ** 0.4 : 0), 0);
const Sperre: React.FC<{t: number}> = ({t}) => { const an = seg(t, VIB[0] - 0.02, VIB[0] + 0.08, lin), gross = federSchwing(t - GESICHT8, 9, 16); return <Bild hg="#0B0A09">
  <g opacity={0.12 + 0.88 * an}><rect width={390} height={HPT} fill="#1D1A16" /><circle cx={320} cy={90 + 6 * Math.sin(t)} r={220} fill="#2B2721" /><circle cx={60} cy={640} r={260} fill="#26221D" />
    <text x={195} y={118} textAnchor="middle" fontFamily={F.sans} fontSize={21} fontWeight={600} fill="#D9D2C4">Dienstag, 16. Dezember</text><text x={195} y={214} textAnchor="middle" fontFamily={F.sans} fontSize={98} fontWeight={700} letterSpacing={-3} fill="#F3EEE4">23:47</text></g>
  {NOTIZ.map((q, i) => { if (t < q.an) return null; const u = federSchwing(t - q.an, 9, 14), unten = NOTIZ.filter((o, j) => j > i).reduce((s, o) => s + 88 * seg(t, o.an, o.an + 0.22, aus), 0), y = 262 + unten; return <g key={i} transform={`translate(195 ${n2(y + 38 - 60 * (1 - u))}) scale(${n2(mix(0.8, 1, u))})`} opacity={cl((t - q.an) * 14)}>
    <rect x={-181} y={-38} width={362} height={78} rx={22} fill="#F3EEE4" opacity={0.94} /><rect x={-168} y={-24} width={48} height={48} rx={11} fill="#25D366" /><path d="M -144 -15 a 15 15 0 1 1 -8 28 l -8 3 l 3 -8 a 15 15 0 0 1 13 -23 Z" fill="#fff" />
    <text x={-108} y={-6} fontFamily={F.sans} fontSize={18.5} fontWeight={700} fill="#1B1916">Die Gang 🔥</text><text x={-108} y={20} fontFamily={F.sans} fontSize={18.5} fill="#1B1916">{q.wer}: {q.text}</text><text x={168} y={-8} textAnchor="end" fontFamily={F.sans} fontSize={13} fill="#6F695F">jetzt</text>
    <g transform="translate(112 -30)"><StickerG n={q.n} b={66} /></g></g>; })}
  {t > GESICHT8 && <><rect width={390} height={HPT} fill="#0B0A09" opacity={0.55 * cl(gross)} /><St n="er3" x={mix(326, 195, cl(gross))} y={mix(300, 420, gross)} b={mix(66, 430, gross)} r={7 * Math.sin((t - GESICHT8) * 9) * Math.exp(-(t - GESICHT8) * 1.4)} /></>}
</Bild>; };
const erBlick = (t: number): Pt => [0.35, 0.62 + 0.05 * Math.sin(t * 2)];
const ErNacht: React.FC<{t: number; cx?: number; s?: number; tisch?: number; ausdruck?: AusdruckReal; nach?: AusdruckReal; uebergang?: number; handy?: boolean; blick?: Pt; nick?: number; dreh?: number; k?: string}> = ({t, cx = ER_N.x, s = ER_N.s, tisch = ER_N.tisch, ausdruck = 'leer', nach, uebergang = 0, handy = true, blick, nick = 4, dreh = 12, k = 'en'}) =>
  <Jung wer="er" x={cx} y={TH} s={s} tisch={tisch} f={t * FPS} ausdruck={ausdruck} nach={nach} uebergang={uebergang} haltung="handy" handy={handy} dreh={dreh + 1.5 * Math.sin(t * 0.9)} nick={nick + 1.2 * Math.sin(t * 1.3)} neigung={0.8 * Math.sin(t * 1.1)} blick={blick ?? erBlick(t)} blink={takt(t, 0.5, 2.1)} nacht={0.26} kante={0.6} lichtRichtung={[0.5, 0.86]} schatten={0.5} wipp={[[0, 0], [2 * Math.sin(t * 2.2), 3 * Math.sin(t * 1.7)]]} k={k} />;
const S9: React.FC<{t: number}> = ({t}) => { // er im Bett, der Lachsmiley vor dem Gesicht
  const k = kamMix(umPunkt(ER_NA, [540, 690], 1.14), umPunkt(ER_NA, [540, 720], 1.36), seg(t, T4E, T5A, sanft)), zu = cl((t - T4A) / 0.1);
  const auf1 = seg(t, SMILEY, MASKE, weich), ab = Math.max(0, t - FAELLT), W: Pt = mixP([HAND_N[0], HAND_N[1]], [ER_NA[0] + 4, ER_NA[1] - 4], auf1), fy = 2300 * ab * ab, r = mix(34, 176, auf1) * (1 + 0.1 * Math.sin(Math.PI * auf1));
  const wackel = auf1 >= 1 && ab === 0 ? 10 * Math.sin(t * 15) : 0;
  return <AbsoluteFill style={{background: NACHT}}><Svg><KamG k={k}>
    <Zimmer t={t} licht={0.85 + 0.12 * Math.sin(t * 5)} /><ErNacht t={t} handy={zu > 0} /><Decke f={t * FPS} />
    {t > SMILEY && W[1] + fy < 2300 && <Lacher x={W[0] + 60 * ab} y={W[1] + fy - 150 * Math.sin(Math.PI * auf1)} r={r} dreh={wackel + ab * 130} f={t * FPS} />}
    {t > E.er9 && t < SMILEY + 0.3 && [0, 1].map((i) => { const u = (t - E.er9 - i * 0.22) / 0.5; return u < 0 || u > 1 ? null : <circle key={i} cx={HAND_N[0]} cy={HAND_N[1]} r={60 + 150 * u} fill="none" stroke={P} strokeWidth={5} opacity={0.5 * (1 - u)} />; })}
  </KamG></Svg></AbsoluteFill>;
};
// ---------- Zeile 10: er tippt, sieht, was käme, löscht ----------
const FRAGE = 'Könnt ihr das lassen?', FT = 'Lasst das bitte';
const SCH: Ein[] = [sti('er1', 'du', '23:40', -9, undefined, 200), sti('er3', 'du', '23:47', -9, undefined, 200), {von: 'ich', text: '😂', zeit: '23:48', an: -9, h: 60}];
const DROHT: Ein[] = [{von: 'ich', text: FT, zeit: '23:49', an: SCHLIMM - 0.12, h: 70}, sti('er4', 'du', '23:49', SCHLIMM, undefined, 236), txt('heul leise 😂', 'Can', '#E26A2C', '23:49', SCHLIMM + 0.22), txt('war doch nur spaß', 'Du', '#C8372D', '23:49', SCHLIMM + 0.42), sti('er5', 'du', '23:49', SCHLIMM + 0.6, undefined, 236)];
const ChatNacht: React.FC<{t: number}> = ({t}) => { void FRAGE;
  const tip = Math.round(FT.length * seg(t, T5E - 0.12, SCHLIMM - 0.2, lin)), los = t >= ZURUECK, rest = Math.round(FT.length * (1 - seg(t, ZURUECK + 0.12, T6A + 0.1, lin))), {da, versatz} = chatBei(los ? SCH : [...SCH, ...DROHT], t), eingabe = los ? FT.slice(0, rest) : t < SCHLIMM - 0.12 ? FT.slice(0, tip) : '';
  return <WhatsAppChat w={SC.w} h={SC.h} thema="dunkel" name="Die Gang 🔥" avatar="gruppe" status={t > SCHLIMM - 0.5 && !los ? 'Can schreibt …' : 'Can, Mia, Du'} uhr="23:49" insel={false} datum="" nachrichten={da} versatz={versatz + (los ? -220 * (1 - seg(t, ZURUECK, ZURUECK + 0.2, aus)) : 0)} eingabe={eingabe} cursor={Math.floor(t * 3) % 2 === 0} tastatur gross={false} vorschlaege={['bitte', 'sein', '😂']} />; };
const HE: React.FC<{t: number; p: number; von: Pt; children: React.ReactNode; r?: number}> = ({t, p, von, children, r = 0}) => <HandyFlug p={p} von={von} t={t} aermel={HELL_A} ruettel={r} kipp={0.9 * Math.sin(t * 1.5)}>{children}</HandyFlug>;

// ---------- Zeile 11: zwei Zimmer ----------
const treffer: {an: number; n: StickerName; x: number; y: number; r: number}[] = [{an: NUR + 0.1, n: 'er1', x: 650, y: 500, r: -12}, {an: NUR + 0.34, n: 'er5', x: 930, y: 470, r: 14}, {an: ZAHLT - 0.05, n: 'er2', x: 690, y: 985, r: 10}, {an: ZAHLT + 0.16, n: 'er4', x: 935, y: 930, r: -8}, {an: ZAHLT + 0.34, n: 'er3', x: 800, y: 330, r: 5}];
const S11: React.FC<{t: number}> = ({t}) => {
  const aus1 = seg(t, NUR + 0.05, NUR + 0.4, io), z = 1 + 0.04 * seg(t, T6A, T7A, sanft), er = 1 + 0.1 * seg(t, NUR, ZAHLT, sanft), stoss = treffer.reduce((s, q) => s + (t > q.an ? Math.exp(-(t - q.an) * 12) * Math.sin((t - q.an) * 50) : 0), 0);
  const angst = seg(t, T6E - 0.2, ANGST + 0.4, sanft), zitter = 0.7 * Math.sin(t * 47) * angst * (1 - seg(t, NUR, NUR + 0.4)), schar = (cx: number, o: number) => <g opacity={0.95 * o}>{[[-150, 470, 118], [40, 360, 150], [185, 520, 104], [-40, 590, 90]].map(([x, y, rr], i) => <Lacher key={i} x={cx + x + 16 * Math.sin(t * 6.5 + i * 2)} y={y + 330 * (1 - angst) + 22 * Math.sin(t * 9 + i * 1.7)} r={rr * (0.55 + 0.45 * angst) * (1 + 0.06 * Math.sin(t * 12 + i))} dreh={12 * Math.sin(t * 7 + i)} f={t * FPS} farbe="#5D5548" />)}</g>;
  const halb = (links: boolean, inhalt: React.ReactNode) => <Svg clip={links ? 'inset(0 543px 0 0)' : 'inset(0 0 0 543px)'}>{inhalt}</Svg>;
  return <AbsoluteFill style={{background: NACHT2}}>
    {halb(true, <g transform={`translate(270 860) scale(${n2(z * 1.12)}) translate(-270 -800)`}><Zimmer t={t} art="du" cx={270} licht={0.9 * (1 - aus1)} />{schar(270, 1 - aus1)}
      <Jung wer="du" x={262} y={TH} s={0.84} tisch={430} f={t * FPS} ausdruck="feige" nach="laechelt" uebergang={aus1} haltung="handy" haltungNach="ruht" haltungT={aus1} handy={aus1 < 0.5} dreh={mix(12, -14, aus1) + 1.5 * Math.sin(t)} nick={mix(6, -2, aus1) + 1.5 * Math.sin(t * 1.4)} neigung={mix(0, -4, aus1) + 0.9 * Math.sin(t * 1.2) + zitter} blick={[mix(0.4 + 0.3 * Math.sin(t * 5), -0.6, aus1), mix(0.55, 0.1, aus1)]} blink={takt(t, 0.2, 2)} nacht={mix(0.24, 0.5, aus1)} kante={mix(0.6, 0.15, aus1)} lichtRichtung={[0.5, 0.86]} schatten={0.5} k="d11" /><Decke cx={270} f={t * FPS} art="du" licht={1 - aus1} /></g>)}
    {halb(false, <g transform={`translate(${n2(810 + 9 * stoss)} 860) scale(${n2(z * er * 1.12)}) translate(-810 -800)`}><Zimmer t={t} cx={810} licht={0.85 + 0.2 * Math.abs(stoss)} />{schar(810, 1 - 0.45 * aus1)}<ErNacht t={t} cx={806} s={0.84} tisch={430 - 14 * seg(t, NUR, ZAHLT + 0.4, sanft)} ausdruck="feige" nach="leer" uebergang={seg(t, ANGST + 0.3, NUR + 0.1, io)} nick={4 + 10 * seg(t, NUR, ZAHLT + 0.3, sanft)} k="e11" /><Decke cx={810} f={t * FPS + 40} />
      {treffer.map((q, i) => { if (t < q.an - 0.12) return null; const u = seg(t, q.an - 0.12, q.an, ein); return <St key={i} n={q.n} x={mix(q.x + (i % 2 ? 420 : -200), q.x, u)} y={mix(q.y - 500, q.y, u)} b={250 * (t > q.an ? 1 + 0.12 * Math.exp(-(t - q.an) * 10) * Math.cos((t - q.an) * 40) : 1.2)} r={q.r + 4 * Math.sin(t * 4 + i)} />; })}</g>)}
    <Svg><path d="M 540 -20 V 1960" stroke={P} strokeWidth={8} /></Svg>
  </AbsoluteFill>;
};

// ---------- Zeile 12: der Sticker, erst er, dann du. Auch Inhalt des Videos im Handy ----------
const REGEN = Array.from({length: 11}, (_, i) => ({x: 70 + ((i * 397) % 960), v: 210 + ((i * 131) % 170), ph: (i * 0.37) % 1, r: 34 + ((i * 29) % 36)}));
const WECHSEL: [number, StickerName][] = [[DEIN, 'du0'], [E.waere12 + 0.02, 'du1'], [T9E + 0.25, 'du2'], [E.wenn13, 'du4'], [E.wissen13, 'du1'], [WENDE, 'du2'], [E.tust13, 'du4'], [T10A - 0.02, 'du0']];
const FRAGE_M: Pt = [510, 660];
const SF: React.FC<{t: number; klein?: number}> = ({t, klein = 0}) => {
  const hin = federSchwing(t - T7A - 0.08, 7, 10), i = WECHSEL.filter(([a]) => t >= a).length - 1, n: StickerName = i < 0 ? 'er1' : WECHSEL[i][1], a = i < 0 ? T7A : WECHSEL[i][0], next = WECHSEL[i + 1]?.[0] ?? 99;
  const dv = seg(t, next - 0.09, next, ein), dn = i < 0 ? 1 : seg(t, a, a + 0.12, aus), sx = Math.max(0.04, Math.min(1 - dv, dn)), puls = 1 + 0.03 * Math.sin(t * 6.4), b = 800 * hin * puls * (i >= 0 ? 1 + 0.1 * Math.exp(-(t - a) * 8) : 1), kl = seg(klein, 0, 1, lin);
  return <AbsoluteFill style={{background: NACHT2}}><Svg>
    <rect width={1080} height={1920} fill="#2A251F" /><g transform={`translate(${FRAGE_M[0] + 30 * kl} ${FRAGE_M[1] + 170 * kl}) rotate(${n2(t * 9)})`}>{Array.from({length: 9}, (_, j) => <path key={j} d="M 0 0 L -190 -1900 L 190 -1900 Z" fill="#38322A" transform={`rotate(${j * 40})`} />)}</g>
    {REGEN.map((q, j) => { const y = ((q.ph * 2200 + q.v * t) % 2200) - 140; return <g key={j} opacity={0.34}><Lacher x={q.x + 26 * Math.sin(t * 1.4 + j)} y={y} r={q.r} dreh={18 * Math.sin(t * 1.9 + j * 2)} f={t * FPS + j * 9} farbe="#A79F92" /></g>; })}
    <circle cx={FRAGE_M[0] + 30 * kl} cy={FRAGE_M[1] + 170 * kl} r={n2(430 * hin * puls)} fill={i < 0 ? "#4A4339" : R} stroke={P} strokeWidth={9} /><St n={n} x={FRAGE_M[0] + 30 * kl} y={FRAGE_M[1] + 170 * kl} b={b} sx={sx} r={5 * Math.sin(t * 3.1)} />
    {t > DEIN - 0.05 && ([['can', 236, 1], ['mia', 844, -1]] as const).map(([wer, x, ri], j) => { const u = federSchwing(t - DEIN - 0.06 - j * 0.12, 7, 11), l = lache(t, j * 1.7, 1.2); return <Jung key={wer} wer={wer} x={x} y={2010 + 620 * (1 - u) + 700 * kl} s={1.02} tisch={400} f={t * FPS} ausdruck="laechelt" nach="lacht" uebergang={0.9 + l.auf} haltung={j ? 'zeigtlinks' : 'zeigtrechts'} neigung={l.neigung} nick={l.nick - 9} dreh={ri * 13} blick={[ri * 0.45, -0.85]} blink={takt(t, 0.7 + j)} k={'sf' + wer} />; })}
  </Svg></AbsoluteFill>;
};

// =====================================================================================================
// FOLGEN (Zeile 13) und Loop (Zeile 14)
// =====================================================================================================
const KPT = SC.w / 390, H_PT = SC.h / KPT;
const KN_BILD: Pt = [SO[0] + 358 * KPT * HS, SO[1] + (H_PT - 330 + 22) * KPT * HS];
const K_KNOPF: Kam = umPunkt(KN_BILD, [690, 900], 1.36), K_VOLL: Kam = umPunkt(HANDY, [540, 960], 1084 / (SC.w * HS));
const sVoll = 1080 / SC.w, sDeckt = SC.h / 1920;
const p9 = (t: number) => seg(t, T9A, T9E, weich) * (1 - seg(t, T10A, T10E, weich));
const Video: React.FC<{t: number; bw: number; bh: number}> = ({t, bw, bh}) => { const s = mix(1 / sVoll, sDeckt, p9(t)) * (bw / SC.w); return <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: NACHT2}}>
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${n2(bw / 2 - 540 * s)}px, ${n2(bh / 2 - 960 * s)}px) scale(${s.toFixed(5)})`}}><SF t={t} klein={p9(t)} /></div></div>; };
const Ende: React.FC<{t: number}> = ({t}) => {
  if (t >= T10E) { // Tisch öffnet sich hinter dem Sticker, der Sticker setzt sich auf deinen Kopf und fliegt weg
    const g = seg(t, IRIS_A, IRIS_E, io), hin = seg(t, IRIS_A, IRIS_E - 0.06, weich), ab = seg(t, IRIS_E + 0.02, IRIS_E + 0.3, ein), x = mix(FRAGE_M[0], DU_A[0], hin), y = mix(FRAGE_M[1], DU_A[1] - 8, hin);
    return <AbsoluteFill><SF t={t} />{g > 0 && <AbsoluteFill style={{clipPath: g < 1 ? `circle(${n2(1500 * g)}px at ${FRAGE_M[0]}px ${FRAGE_M[1]}px)` : undefined}}><S t={t} /></AbsoluteFill>}
      {ab < 1 && <Svg><St n="du0" x={x + 330 * ab} y={y - 900 * ab * ab} b={mix(800, 348, hin)} r={mix(4, 0, hin) + 70 * ab} /></Svg>}</AbsoluteFill>;
  }
  const u = p9(t), hin = seg(t, T9E - 0.1, TAP - 0.02, io), zur = seg(t, WENDE, RUECK_E, sanft), n = hin * (1 - zur), k = zoomUm(kamMix(kamMix(K_VOLL, RUHE, u), K_KNOPF, n), [690, 900], mix(1, 1.02, n * seg(t, TAP, WENDE, lin)));
  const dt = t - TAP, punkt = dt > -0.08 && dt < 0.4 ? {r: 30 + 22 * seg(dt, 0, 0.4, io), o: 0.38 * (dt < 0 ? (dt + 0.08) / 0.08 : 1 - seg(dt, 0.05, 0.4, io))} : null;
  const neig = 2.2 * Math.sin(Math.PI * seg(t, WENDE, T10A, sanft)) + 0.5 * Math.sin(t * 1.8) * n, ui = seg(t, T9A + 0.55 * (T9E - T9A), T9E + 0.06, io) * (1 - seg(t, T10A, T10A + 0.2, io));
  return <AbsoluteFill style={{background: NACHT2}}><Kamera k={k}>
    <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 900px', transform: `rotate(${n2(neig)}deg)`}}>
      <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={t * FPS} insel>
        <TikTokKommentare w={SC.w} h={SC.h} offen={0} thema="dunkel" insel={false} eigen folgen={dt >= 0 ? dt : undefined} kanal={KANAL.name} beschreibung="Lachst du noch? #psychofalle" video={(bw, bh) => <Video t={t} bw={bw} bh={bh} />} />
        {ui < 1 && <div style={{position: 'absolute', left: 0, top: 0, width: SC.w, height: SC.h, clipPath: `inset(0 ${n2(100 * ui)}% 0 0)`}}><Video t={t} bw={SC.w} bh={SC.h} /></div>}
      </PovHandyLinks>
      <Svg><rect x={HANDY[0] - (POV_LINKS.w / 2) * HS} y={HANDY[1] - (POV_LINKS.h / 2) * HS} width={POV_LINKS.w * HS} height={POV_LINKS.h * HS} rx={POV_LINKS.r * HS} fill="none" stroke={G} strokeWidth={3} /></Svg>
    </div>
    {punkt && <div style={{position: 'absolute', left: KN_BILD[0] - punkt.r, top: KN_BILD[1] - punkt.r, width: punkt.r * 2, height: punkt.r * 2, borderRadius: '50%', background: '#FFFFFF', opacity: punkt.o}} />}
  </Kamera></AbsoluteFill>;
};

// ---------- Ablauf ----------
const Deckel: React.FC<{o: number; c: string}> = ({o, c}) => (o <= 0 ? null : <AbsoluteFill style={{background: c, opacity: o}} />);
const Welt: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < T1A) return <S t={t} />;
  if (t < T2E) { const o = Math.min(seg(t, T1A + 0.2, T1E - 0.05, io), 1 - seg(t, T2A + 0.05, T2E - 0.14, io)); return <AbsoluteFill>{o < 1 && <S t={t} />}<Deckel o={o} c={GRUND} /><HD t={t} /></AbsoluteFill>; }
  if (t < T3A) return <><S t={t} /><Has t={t} /></>;
  if (t < T3E) { const g = seg(t, T3A, T3A + 0.36, io); return <AbsoluteFill><S t={t} /><Has t={t} /><AbsoluteFill style={{background: NACHT2, clipPath: `circle(${n2(2300 * g)}px at 540px 2150px)`}} /><div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(1900 * (1 - seg(t, T3A + 0.12, T3E, aus)))}px)`}}><HE t={t} p={1} von={HANDY}><Sperre t={t} /></HE></div></AbsoluteFill>; }
  if (t < T4A) return <AbsoluteFill style={{background: NACHT2}}><HE t={t} p={1} von={HANDY} r={ruettel(t)}><Sperre t={t} /></HE></AbsoluteFill>;
  if (t < T4E) return <AbsoluteFill style={{background: NACHT2}}><AbsoluteFill style={{opacity: seg(t, T4A + 0.06, T4E - 0.1, io)}}><S9 t={t} /></AbsoluteFill><HE t={t} p={1 - seg(t, T4A, T4E, weich)} von={HAND_N}><Sperre t={t} /></HE></AbsoluteFill>;
  if (t < T5A) return <S9 t={t} />;
  if (t < T6A) { const p = seg(t, T5A, T5E, weich); return <AbsoluteFill style={{background: NACHT2}}>{p < 1 && <AbsoluteFill style={{opacity: 1 - seg(t, T5A + 0.12, T5E, io)}}><S9 t={t} /></AbsoluteFill>}<HE t={t} p={p} von={insBild(umPunkt(ER_NA, [540, 720], 1.36), HAND_N)} r={t > SCHLIMM && t < SCHLIMM + 0.7 ? 0.6 : 0}><ChatNacht t={t} /></HE></AbsoluteFill>; }
  if (t < T6E) return <AbsoluteFill style={{background: NACHT2}}><AbsoluteFill style={{opacity: seg(t, T6A + 0.06, T6E - 0.1, io)}}><S11 t={t} /></AbsoluteFill><HE t={t} p={1 - seg(t, T6A, T6E, weich)} von={handyLage({x: 806, y: TH, s: 0.84})}><ChatNacht t={t} /></HE></AbsoluteFill>;
  if (t < T7A) return <S11 t={t} />;
  if (t < T7E) { const g = seg(t, T7A, T7E, io); return <AbsoluteFill><S11 t={t} /><AbsoluteFill style={{clipPath: `circle(${n2(1500 * g)}px at ${n2(mix(810, FRAGE_M[0], g))}px 660px)`}}><SF t={t} /></AbsoluteFill></AbsoluteFill>; }
  if (t < T9A) return <SF t={t} />;
  return <Ende t={t} />;
};

// ---------- Blase und Plakette ----------
const MUND: Pt = [DU_A[0] + 66, DU_A[1] + 62];
const BL = {x: 510, y: 400, b: 720, h: 290, fs: 104}, PLK = {x: 510, y0: 257, h: 286, b: 740};
const FRESSE_PX = 152, FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 30;
const blasenPfad = (unten: number, h: number, zip: number, sp: Pt) => {
  const l = BL.x - BL.b / 2, re = BL.x + BL.b / 2, r = Math.min(84, h / 2), o = unten - h, mx = 610, hw = 40;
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
      <Zeile y={BL.y - 113}><W a={E.war0}>WAR</W><W a={E.doch0} last>DOCH</W></Zeile><Zeile y={BL.y + 4}><W a={E.nur0}>NUR</W><W a={E.spass0} last>SPASS.</W></Zeile></div>}
  </div>;
};
const Hook: React.FC<{t: number}> = ({t}) => {
  const LANDE = FRESSE - 3 / FPS, AUFA = MIT + 0.12, fall = seg(t, 3 / FPS, LANDE, ein), weg = seg(t, MIT, MIT + 0.22, ein), strich = seg(t, FRESSE, FRESSE + 0.3, aus);
  const h = t < AUFA ? Math.max(40, Math.min(BL.h, BL.y + BL.h / 2 + 8 - (PLK.y0 + PLK.h - 640 * (1 - fall)))) : Math.max(40, mix(40, BL.h, federSchwing(t - AUFA, 9, 17)));
  const zip = t < AUFA ? 1 - seg(t, LANDE - 0.1, LANDE, io) : seg(t, AUFA + 0.04, AUFA + 0.26, aus), zu = seg(t, T1A - 0.1, T1A + 0.08, ein);
  const zuck = 1 + 0.035 * Math.sin(Math.PI * cl(t / 0.17));
  return <>
    {zu < 1 && <Blase t={t} h={h} s={zu > 0 ? 1 - zu : zuck} zip={zip} sp={insBild(kamTisch(Math.min(t, T1A)), MUND)} />}
    {fall > 0 && weg < 1 && <div style={{position: 'absolute', inset: 0, transformOrigin: '510px 400px', transform: `translateY(${n2(-640 * (1 - fall) - 700 * weg)}px) rotate(${n2(-1.4 + 2.6 * (1 - fall) + 6 * weg)}deg) scale(${schlag(t, FRESSE, 0.05).toFixed(4)})`}}>
      <Svg><rect x={PLK.x - PLK.b / 2} y={PLK.y0} width={PLK.b} height={PLK.h} rx={22} fill={P} stroke={K} strokeWidth={9} /></Svg>
      <Zeile y={PLK.y0 + 22}><span style={{fontSize: 88, letterSpacing: -2, color: K}}>HALT DEINE</span></Zeile>
      <Zeile y={PLK.y0 + 100}>{t >= FRESSE && <span style={{display: 'inline-block', fontSize: FRESSE_PX, letterSpacing: -6, color: K, transform: `scale(${knall(t, FRESSE - 0.05).toFixed(4)})`, transformOrigin: '50% 70%'}}>FRESSE</span>}</Zeile>
      <Rot d={rotStrichPfad({x: 510 - FRESSE_W / 2, y: PLK.y0 + 100 + 0.865 * FRESSE_PX + 2, w: FRESSE_W, h: 30}, 'hk', 0.03)} p={strich} size={17} seed="hk" />
    </div>}
  </>;
};
const FG_W = textBreite('FEIGE', 190, 800) - 36;
const BildText: React.FC<{t: number}> = ({t}) => {
  if (t < T1A + 0.1) return <Hook t={t} />;
  if (t >= FEIGE && t < T3E) return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-560 * seg(t, T3A, T3A + 0.25, ein))}px)`}}><Zeile y={262}><span style={{display: 'inline-block', fontSize: 190, letterSpacing: -7, color: K, transform: `scale(${knall(t, FEIGE).toFixed(4)})`, WebkitTextStroke: `14px ${P}`, paintOrder: 'stroke fill'}}>FEIGE</span></Zeile>
    <Rot d={rotStrichPfad({x: 510 - FG_W / 2, y: 262 + 0.875 * 190, w: FG_W, h: 32}, 'fg', 0.03)} p={seg(t, FEIGE + 0.08, FEIGE + 0.36, aus)} size={19} seed="fg" /></div>;
  if (t >= JA - 0.05 && t < T9A + 0.12) return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(1000 * seg(t, WEG, T9A + 0.12, ein))}px)`}}>
    {t >= JA && <Zeile x={150} b={300} y={1130}><span style={{display: 'inline-block', fontSize: 150, letterSpacing: -4, color: P, transform: `scale(${knall(t, JA).toFixed(4)})`}}>JA</span></Zeile>}
    {t >= NEIN && <Zeile x={450} b={430} y={1130}><span style={{display: 'inline-block', fontSize: 150, letterSpacing: -4, color: P, transform: `scale(${knall(t, NEIN).toFixed(4)})`}}>NEIN</span></Zeile>}
    <Rot d={rotKreisPfad({x: 200, y: 1140, w: 640, h: 128}, 'jn', 46)} p={seg(t, KREIS, KREIS + KREIS_D, aus)} size={16} seed="jn" /></div>;
  if (t > MAL - 0.05) { const dt = t - MAL, g = mix(federSchwing(dt, 9, 13), 1, seg(t, LT - 0.35, LT - 0.12, io)); return dt <= 0 ? null : <Blase s={Math.max(0.02, t > LT - 0.1 ? 1 : g)} />; }
  return null;
};

// ---------- Untertitel ----------
const NO_CAP = new Set([0]);
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
const imBildwort = (w: Wd) => (w.line === 7 && norm(w.text) === 'feige') || (w.line === 7 && w.start > E.feige7) || (w.line === 12 && w.start > E.ja12 - 0.02);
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
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : saetze(WORDS.filter((w) => w.line === li)).flatMap((q) => chunk(q, li === 13 ? 16 : 38)).map((ws) => ({li, ws}))));
const BIS: Record<number, number> = {14: LT - 0.25, 12: E.ja12 - 0.05, 7: FEIGE - 0.02};
const PLAK = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]), DUNKEL_Z = new Set<number>();
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => c.ws[0].start - 0.08;
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1], weiter = next && next.li === c.li && next.ws[0].start - c.ws[c.ws.length - 1].end < 0.5;
  const ende = Math.min(c.ws[c.ws.length - 1].end + 0.32, BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const plakette = PLAK.has(c.li), [lx, lw] = c.li === 13 ? [100, 540] : c.li === 14 ? [195, 600] : [100, 780], top = c.li === 12 ? 1180 : 1250;
  const folge = idx > 0 && CHUNKS[idx - 1].li === c.li, o = plakette && folge ? (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1)) : plakette ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  const rein = plakette && !folge ? seg(t, ab(c), ab(c) + 0.1, aus) : 1, [an, noch] = DUNKEL_Z.has(c.li) ? [P, '#8E877C'] : [K, G];
  return <div style={{position: 'absolute', left: lx, width: lw, top, height: 170, display: 'flex', justifyContent: 'center', alignItems: plakette ? 'flex-start' : 'center', opacity: o}}>
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, maxWidth: lw, padding: plakette ? '10px 24px' : '10px 0px', boxSizing: 'border-box', background: plakette ? P : undefined, borderRadius: 24, clipPath: rein < 1 ? `inset(0 ${n2((1 - rein) * 100)}% 0 0 round 24px)` : undefined}}>
      {umbruch2(c.ws, lw - 48).map((w, k) => w === null ? <span key={k} style={{flexBasis: '100%', height: 0}} /> : <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? an : noch}}>{w.text}</span>)}
    </div>
  </div>;
};

export const Spass39: React.FC = () => {
  useVorladen();
  const f = useCurrentFrame(), t = f / FPS, blur = BLUR.some(([a, b]) => t >= a && t < b), [dx, dy] = drift(Math.min(f, LOOP), LOOP);
  return (
    <AbsoluteFill style={{background: P}}>
      <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(1.01)`}}>
        <Weichzug an={blur} n={8}><Welt /></Weichzug>
        <BildText t={t} />
      </AbsoluteFill>
      <Untertitel t={t} />
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.06, mixBlendMode: 'multiply'}}>
        <svg width={1080} height={1920}><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#papier)" /></svg>
      </AbsoluteFill>
      <Audio src={staticFile('ep-spass/mix.wav')} />
    </AbsoluteFill>
  );
};
export const SPASS_ZEITEN = {FRESSE, T1A, T1E, SCHNITT_A, HEB, FLUG_A, FLUG_E, CHAT: CHAT.map((m) => m.an), BEN, T2A, T2E, RAD, WITZ, KOMMT, ABWEHR, HAS: HAS.map((h) => h.t), FEIGE, T3A, T3E, VIB, GESICHT8, T4A, T4E, SMILEY, MASKE, FAELLT, T5A, T5E, SCHLIMM, ZURUECK, T6A, T6E, NUR, TREFFER: treffer.map((q) => q.an), T7A, T7E, DEIN, WECHSEL: WECHSEL.map((w) => w[0]), JA, NEIN, KREIS, T9A, T9E, TAP, WENDE, T10A, T10E, IRIS_A, IRIS_E, MAL, LT};
void SAGST; void WIEDER;

// Titelbild: Raster wie Paket 38, Motiv ist der Sticker
export const CoverSpass: React.FC = () => { useVorladen(); const z = (q: string) => <div style={{color: K}}>{q}</div>; return <AbsoluteFill style={{background: P}}>
  <div style={{position: 'absolute', top: 330, width: 1080, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 10, color: G}}>PSYCHO-FALLE #12</div>
  <div style={{position: 'absolute', left: 40, width: 1000, top: 410, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 151, lineHeight: 1.05, letterSpacing: -7}}><div style={{color: R, marginBottom: 26}}>DU</div>{z('LACHST AM')}{z('LAUTESTEN.')}</div>
  <Svg><Ink d="M 424 580 C 480 572 580 570 664 566" size={20} color={R} seed="cva" />
    <g style={{filter: 'drop-shadow(0px 10px 0px rgba(27,25,22,0.9))'}}><St n="er1" x={540} y={1330} b={760} r={-5} /></g></Svg></AbsoluteFill>; };
