// Paket 38 "Familie geht über alles", Psycho-Falle #11 (Cutter, 24.12.2026) nach public/ep-familie/storyboard.md (Fassung 2) und ci/CI.md (CI 2.0).
// GERÜST (Teil 1 von 2): alle Zeiten, Kamerafahrten, Übergänge T1 bis T10, Untertitel, Folgen-Szene und Loop. Figuren kommen aus FamilieFiguren.tsx.
// Orte liegen als Ebenen in public/ep-familie/flach/ (Lage in familieEbenen.json) und werden hier vorläufig direkt gelegt (Eb). Was noch fehlt, ist unter "PLATZHALTER" grau gezeichnet.
// Tür hell und offen von Zeile 8 bis zum Ende. Frame 0 = letzter Frame: der Schlüssel schlägt auf.
import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-familie/timeline.json';
import MUNDWEG from '../public/ep-familie/mund.json';
import EB from './components/familieEbenen.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW} from './components/SchonWelt';
import {TikTokKommentare, textBreite, KANAL} from './components/AppEcht';
import {PovHandyLinks, POV_LINKS} from './components/Erwachsene';
import {HandReal} from './components/Realfiguren';
import type {TischHaltung} from './components/FamilieFiguren';
import {DuTisch, MutterTisch, MutterArm, MutterTuer, MutterLinie, JungeHinten, DuSteuer, SpiegelAugen, Kellner} from './components/FamilieFiguren';
import {Weichzug, InOeffnung, zoomKamera, Vorbeifahrt, Oeffnung} from './components/Uebergaenge';
import {Kam, Pt, RUHE, Kamera, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag, umPunkt, insBild, zoomUm, drift} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
const NACHT = '#26221D', NACHT2 = '#1D1A16';
const E = tl.ev as Record<string, number>;
type Wd = {text: string; start: number; end: number; line: number};
const WORDS = tl.words as Wd[];
const FPS = 30;
export const FAMILIE_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LOOP = FAMILIE_FRAMES - 1; // dieser Frame ist Frame 0
const LT = LOOP / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS;
const auf = (s: number) => Math.floor(s * FPS) / FPS; // Frame, in dem ein Geräusch bei s einsetzt
const lin = (x: number) => cl(x);
const weich = (u: number) => 0.5 * io(u) + 0.5 * sanft(u);
const kamMix = (a: Kam, b: Kam, u: number): Kam => ({cx: mix(a.cx, b.cx, u), cy: mix(a.cy, b.cy, u), z: mixZ(a.z, b.z, u)});
const lid = (t: number, ...ab: number[]) => ab.reduce((m, a) => Math.max(m, Math.sin(Math.PI * cl((t - a) / 0.2))), 0);
const n2 = (v: number) => +v.toFixed(2);

// ---------- Zeitplan (alles aus timeline.json) ----------
const FRESSE = auf(E.fresse0), MIT = E.mit0, UEBER = E.ueber0, ALLES = fr(E.alles0);
const Z2 = E.z1, Z2E = 5.42, KELLNER = auf(E.kellner1), MUTTER = E.mutter1;
const Z3 = E.z2, Z3E = 8.08, DANKE = E.danke2, JAJA = E.jaja2;
const T1A = fr(JAJA + 0.41), T1E = T1A + 15 / FPS; // Schüssel verdeckt
const SCHUESSEL_T = [0, 1, 2, 3, 4].map((i) => fr(E.z3 + 0.06 + i / 6));
const GABEL = fr(E.tage3 + 0.473), AUTOSCHL = auf(E.autoschluessel3), LIEGT = E.liegt3;
const Z5 = E.z4, T2A = fr(Z5 - 0.45), T2E = fr(Z5), T2M = T2A + 7 / FPS; // Ärmel hinauf
const Z6 = E.z5, D6 = E.zwoelf5 + 0.46 - E.z5, z6 = (a: number) => Z6 + a * D6; // Anteile der Verwandlung
const T3A = fr(E.z6 - 0.45), T3E = T3A + 18 / FPS; // Kelle senkt sich
const ISS = auf(E.iss6), NOCH = auf(E.noch6), NAH_A = NOCH + 0.1, NAH_E = NAH_A + 0.46;
const ROLL_A = auf(E.verdrehst6), ROLL_E = ROLL_A + 16 / FPS, WECHSEL = ROLL_A + 7.5 / FPS; // Iris ganz oben: Alter wechselt
const T4A = fr(E.augen6), T4E = T4A + 14 / FPS, FANG = fr(18.333), FALL_A = FANG - 8 / FPS; // Schlüssel fällt in die Hand
const T8Z_A = fr(E.dann7 - 0.3), SCHLOSS = fr(E.dann7 + 0.063), FLUT = auf(E.faehrst7), DREH = FLUT + 2 / FPS; // Faust zum Zündschloss, Licht geht aus
const FLUT_D = 0.7, FLUT_V = [0, 4 / FPS, 8 / FPS], STEHT7 = E.steht7;
const T5A = fr(E.z8 - 0.25), T5E = T5A + 30 / FPS; // rückwärts durch das Auto
const VERMISST = E.vermisst8, LATERNE = VERMISST + 0.02;
const T6A = fr(E.z9 - 0.37), T6E = T6A + 22 / FPS; // zwischen den Sitzen hindurch
const WINK = E.waere9;
const T7A = fr(25.84 + 0.3), T7E = T7A + 15 / FPS; // Scheibe wird Spiegel
const DABEI = E.dabei10, HALT_E = DABEI + 0.4, NOCH10 = E.noch10;
const T8A = fr(E.ehrlich11 - 0.03), T8E = T8A + 14 / FPS; // Spiegel kippt
const JA = auf(E.ja11), NEIN = auf(E.nein11), KREIS = fr(33.05), KREIS_D = 0.28;
const T9A = fr(KREIS + KREIS_D + 0.8), T9E = T9A + 15 / FPS, WEG = T9A - 0.06; // Bild wird Video
const TAP = fr(E.mir12 + 0.01), WENDE = fr(E.warum12), WENDE_E = WENDE + 1;
const RUECK_E = WENDE + 26 / FPS;
const T10A = fr(E.und13 - 0.03), SCHWELLE = fr(E.und13 + 0.55 * (LT + 0.052 - E.und13)); // Türschwelle, dort reißt der Außenton ab
const MAL = E.mal13, SAGST = E.sagst13;
const BLUR: [number, number][] = [
  [Z2 - 0.05, KELLNER - 0.2], [Z3 - 0.1, Z3 + 0.15], [T1A, T1E], [T2A + 0.03, T2E - 0.06], [z6(0.08), z6(0.3)], [NAH_A + 0.1, NAH_E - 0.1], [T4A + 0.07, T4E - 0.1],
  [T8Z_A + 0.1, SCHLOSS - 0.06], [T5A + 0.03, T5E - 0.14], [T6A + 0.1, T6E - 0.1], [T7A + 0.08, T7E - 0.08], [T9A + 0.05, T9E - 0.08], [WENDE + 0.12, WENDE_E - 0.16], [T10A + 0.14, SCHWELLE - 0.06],
];

// ---------- kleine Bausteine ----------
const Svg: React.FC<{children?: React.ReactNode; clip?: string}> = ({children, clip}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: clip ? 'hidden' : 'visible', clipPath: clip}}>{children}</svg>
);
const KamG: React.FC<{k: Kam; children: React.ReactNode}> = ({k, children}) => <g transform={`translate(540 960) scale(${k.z.toFixed(5)}) translate(${n2(-k.cx)} ${n2(-k.cy)})`}>{children}</g>;
// Parallaxe: Vordergrund 1,3-fach, Hintergrund 0,6-fach. In Ruhe (z 1, Mitte) liegen alle Ebenen deckungsgleich
const tiefe = (k: Kam, d: number): Kam => ({cx: 540 + (k.cx - 540) * d, cy: 960 + (k.cy - 960) * d, z: Math.pow(k.z, d)});
const Tg: React.FC<{x?: number; y?: number; s?: number; r?: number; um?: Pt; children: React.ReactNode}> = ({x = 0, y = 0, s = 1, r = 0, um, children}) => (
  <g transform={um ? `translate(${n2(um[0] + x)} ${n2(um[1] + y)}) rotate(${n2(r)}) scale(${s.toFixed(4)}) translate(${-um[0]} ${-um[1]})` : `translate(${n2(x)} ${n2(y)}) rotate(${n2(r)}) scale(${s.toFixed(4)})`}>{children}</g>
);
type EbName = keyof typeof EB;
const pfad = (n: string) => staticFile(`ep-familie/flach/${n}.webp`);
const Eb: React.FC<{n: EbName; clip?: string}> = ({n, clip}) => { const [x, y, w, h] = EB[n]; return <image href={pfad(n)} x={x} y={y} width={w} height={h} preserveAspectRatio="none" clipPath={clip} />; };
// SVG-Bilder wartet Remotion nicht ab: alle Ebenen einmal vorladen, sonst fehlen sie in den ersten Frames
const GELADEN = new Map<string, Promise<unknown>>();
const useVorladen = () => {
  const [h] = React.useState(() => delayRender('Ebenen laden'));
  React.useEffect(() => {
    const alle = Object.keys(EB).map((n) => { if (!GELADEN.has(n)) { const im = new window.Image(); im.src = pfad(n); GELADEN.set(n, im.decode().catch(() => null)); } return GELADEN.get(n)!; });
    Promise.all(alle).then(() => continueRender(h));
  }, [h]);
};
const Rot: React.FC<{d: string; p: number; size?: number; seed: string}> = ({d, p, size = 16, seed}) => p <= 0 ? null : <Svg><Ink d={d} p={p} size={size} color={R} seed={seed} /></Svg>;
const knall = (t: number, a: number) => mix(1.3, 1, federSchwing(t - a, 13, 22));
const Zeile: React.FC<{y: number; x?: number; b?: number; children: React.ReactNode}> = ({y, x = 70, b = 880, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: b, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>{children}</div>
);

// ---------- PLATZHALTER: fehlt noch in der Welt (illustrator) ----------
const PG = '#B8B0A2';
// Ursprung = Mitte des Schlüssels, 230 lang. anh = Winkel des Anhängers, offen
const Autoschluessel: React.FC<{x: number; y: number; s?: number; r?: number; anh?: number; flach?: number}> = ({x, y, s = 1, r = 0, anh = 0, flach = 0.55}) => (
  <g transform={`translate(${n2(x)} ${n2(y)}) scale(${s} ${n2(s * flach)}) rotate(${n2(r)})`} stroke={K} strokeWidth={5} strokeLinejoin="round">
    <g transform={`translate(58 0) rotate(${n2(anh)})`}><path d="M 0 0 L 34 0" fill="none" /><rect x={34} y={-17} width={46} height={34} rx={8} fill={PG} /></g>
    <path d="M -8 -9 L -106 -9 L -116 0 L -106 9 L -90 9 L -84 17 L -72 9 L -58 17 L -46 9 L -8 9 Z" fill={P} />
    <rect x={-12} y={-30} width={78} height={60} rx={22} fill={K} />
  </g>
);
const Zuendschloss: React.FC<{dreh: number; steckt: number}> = ({dreh, steckt}) => <g>
  <circle r={74} fill={PG} stroke={K} strokeWidth={5} /><circle r={52} fill={P} stroke={K} strokeWidth={3} />
  {steckt < 1 && <rect x={-7} y={-28} width={14} height={56} rx={4} fill={K} />}
  {steckt > 0 && <g transform={`rotate(${n2(dreh)})`}><rect x={-17} y={-46} width={34} height={92} rx={14} fill={K} /></g>}
</g>;
const Pfeil: React.FC<{an: boolean; links?: boolean; x: number; z: number}> = ({an, links, x, z}) => z <= 0 ? null : (
  <path transform={`translate(${x} 930) scale(${links ? -1 : 1} 1)`} d="M -52 -16 L 4 -16 L 4 -40 L 52 0 L 4 40 L 4 16 L -52 16 Z" fill={an ? P : 'none'} stroke={an ? P : '#5A534A'} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={z < 1 ? `${z.toFixed(3)} 2` : undefined} />
);
// Flocken: zug 1 schräg gezogen, 0 senkrecht. Drei Tiefen, periodisch über das Bild
const h1 = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const Schnee: React.FC<{t: number; zug?: number; n?: number; dichte?: number; weg?: number}> = ({t, zug = 0, n = 60, weg = 0}) => <g stroke={P} strokeLinecap="round" fill="none">
  {Array.from({length: n}, (_, i) => {
    const d = 0.45 + 1.1 * h1(i, 1) ** 2, v = 150 * d, x0 = h1(i, 2) * 1300, y0 = h1(i, 3) * 2100;
    const x = ((x0 + 26 * Math.sin(t * 0.9 + i) * d + weg * 900 * d) % 1300 + 1300) % 1300 - 110, y = (y0 + v * t) % 2100 - 90;
    const l = zug * 95 * d;
    return <path key={i} d={`M ${n2(x)} ${n2(y)} l ${n2(l * 0.85)} ${n2(-l * 0.5 - 0.01)}`} strokeWidth={n2(5 + 6 * d)} strokeOpacity={0.55 + 0.35 * h1(i, 5)} />;
  })}
</g>;
// Die Nacht wächst als Kreis aus dem Zündschloss (drei Tonstufen, glatte Kante)
const flutRand = (x: number, y: number, r: number, _j: number) => `M ${n2(x - r)} ${y} a ${n2(r)} ${n2(r)} 0 1 0 ${n2(2 * r)} 0 a ${n2(r)} ${n2(r)} 0 1 0 ${n2(-2 * r)} 0 Z`;
const QUELLE: Pt = [330, 1060];
const flutR = (t: number, j: number) => { const p = seg(t, FLUT + FLUT_V[j], FLUT + FLUT_V[j] + FLUT_D, lin); return p <= 0 ? 0 : 60 + 1520 * (0.35 * p + 0.65 * p * p * (3 - 2 * p)); };

// =====================================================================================================
// ESSZIMMER (Zeile 1 bis 7 und 14)
// =====================================================================================================
const TH = 1010, TV = 1190; // Tisch hinten, vorn
const DU = {x: 430, ay: 742, s: 0.8}, KIND = {x: 470, ay: 850, s: 0.8};
const mund = (t: number) => { const i = t * FPS, a = Math.floor(i), v = (j: number) => (MUNDWEG as number[])[j] ?? 0; return mix(v(a), v(a + 1), i - a); };
const spricht = (t: number, a: number, e: number) => mund(t) * seg(t, a - 0.05, a + 0.05, lin) * (1 - seg(t, e, e + 0.12, lin));
const TELLER: Pt = [440, 1100], SCHL: Pt = [750, 1115], HAKEN: Pt = [800, 380], GABELP: Pt = [652, 1096];
const kamS1 = (t: number): Kam => zoomUm(umPunkt([430, 900], [430, 900], mix(1, 1.06, seg(t, 0, UEBER, sanft))), [510, 440], schlag(t, FRESSE, 0.035));
const K2A = umPunkt([540, 860], [540, 800], 0.74), K2B = umPunkt([540, 860], [540, 800], 0.76);
const K3A = umPunkt([430, 860], [540, 800], 1.05), K3L = umPunkt([400, 860], [540, 800], 1.05), K3R = umPunkt([690, 860], [540, 800], 1.05);
const K4A = umPunkt([500, 1070], [500, 900], 1.3), K4B = umPunkt([500, 1070], [500, 900], 1.5), K4C = umPunkt([740, 1110], [540, 940], 2);
const K4D = umPunkt([765, 560], [540, 960], 9);
const kamAuge = (e: Pt, ps: Pt, z: number) => umPunkt(e, ps, z);
const K5U = umPunkt([DU.x, DU.ay + 200], [540, 700], 2.8);
const K5A = kamAuge([DU.x, DU.ay], [540, 630], 2.05), K5B = kamAuge([DU.x, DU.ay], [540, 625], 2.2);
// Verwandlung: jeder Teil hat seine eigene Kurve, g 0 = normal, 1 = riesig
type Gross = {tisch: number; teller: number; lehne: number; lampe: number; fig: number};
const KLEIN: Gross = {tisch: 0, teller: 0, lehne: 0, lampe: 0, fig: 0};
const ueberS = (u: number) => u + 0.04 * Math.sin(Math.PI * cl((u - 0.7) / 0.3)); // 4 % Überschwingen, nur der Tisch
const gross = (t: number): Gross => {
  if (t < Z6 || t > ROLL_E) return KLEIN;
  const z = 1 - seg(t, ROLL_A + 2 / FPS, ROLL_A + 14 / FPS, io); // beim Augenrollen schrumpft die Welt hinter den stehenden Augen zurück
  return {tisch: ueberS(seg(t, z6(0.12), z6(0.44), io)) * z, teller: seg(t, z6(0.17), z6(0.5), io) * z, lehne: seg(t, z6(0.22), z6(0.6), io) * z, lampe: seg(t, z6(0.12), z6(0.55), io) * z, fig: seg(t, z6(0.25), z6(0.75), io) * z};
};
const figur = (g: number) => ({x: mix(DU.x, KIND.x, g), ay: mix(DU.ay, KIND.ay, g), s: mix(DU.s, KIND.s, g)});
const kamTag = (t: number): Kam => {
  if (t < ALLES) return kamS1(t);
  if (t < Z3 - 0.25) { const e = Z2 + 0.55 * (Z2E - Z2); return t < e ? kamMix(kamS1(ALLES), K2A, seg(t, ALLES, e, weich)) : kamMix(K2A, K2B, seg(t, e, Z3 - 0.25, lin)); }
  if (t < T1E - 0.25) {
    const a = seg(t, Z3 - 0.25, Z3 + 0.25, weich), b = seg(t, Z3 + 0.43 * (Z3E - Z3), Z3 + 0.64 * (Z3E - Z3), weich);
    return a < 1 ? kamMix(K2B, K3L, a) : kamMix(K3L, K3R, b);
  }
  return RUHE;
};
const kamTisch = (t: number): Kam => {
  if (t < T2A) return t < LIEGT - 0.25 ? kamMix(K4A, K4B, seg(t, T1A, LIEGT - 0.25, sanft)) : kamMix(K4B, K4C, seg(t, LIEGT - 0.25, LIEGT + 0.45, weich));
  if (t < T2M) return kamMix(K4C, K4D, seg(t, T2A, T2M, ein)); // bis der Ärmel das Bild füllt
  if (t < Z5) return kamMix(K5U, K5A, seg(t, T2M, T2E, aus));
  if (t < Z6) return kamMix(K5A, K5B, seg(t, Z5, Z6, lin));
  if (t < NAH_A) return kamMix(K5B, RUHE, seg(t, z6(0), z6(0.36), weich));
  // nah an die Augen. Ab hier hängt die Kamera an der Figur: Augenabstand und Augenlage bleiben beim Wechsel im Bild gleich
  const g = gross(t).fig, w = figur(g), rein = seg(t, NAH_A, NAH_E, weich), raus = seg(t, T4A, T4E, weich);
  const nah = kamAuge([w.x, w.ay], [540, 620], (2.1 * KIND.s) / w.s);
  return raus > 0 ? kamMix(nah, RUHE, raus) : kamMix(RUHE, nah, rein);
};

// Schüsseln: Reihenfolge, in der sie in Zeile 4 landen. Ort steckt in der Ebene
const SCHUESSELN: {n: EbName; m: Pt; arm: 1 | -1}[] = [{n: 'braten', m: [140, 1110], arm: -1}, {n: 'sosse', m: [320, 1075], arm: -1}, {n: 'kloesse', m: [725, 1080], arm: 1}, {n: 'rotkohl', m: [915, 1090], arm: 1}, {n: 'bohnen', m: [110, 1200], arm: -1}];
const Dampf: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => {
  const f = (t - Math.floor(t / LT) * LT) * FPS; // wandert, schließt über die ganze Länge
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
    {[-34, 6, 40].map((dx, i) => { const p = f * ((2 * Math.PI * 14) / LOOP) + i * 2, d = `M ${dx} 0 C ${n2(dx + 26 * Math.sin(p))} -34 ${n2(dx - 28 * Math.sin(p + 0.8))} -70 ${n2(dx + 20 * Math.sin(p + 1.6))} -${112 + 14 * i}`; return <path key={i} d={d} stroke={P} strokeWidth={6} strokeDasharray="62 26" strokeDashoffset={n2(-((f * 88 * 18) / LOOP + i * 30))} />; })}
  </g>;
};
const Fenster: React.FC<{tag?: number; blinkt?: number; auto?: boolean}> = ({tag = 0, blinkt = 0, auto: mitAuto = true}) => {
  const [x, y, w, h] = EB.fenster_nacht, id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return <g><Eb n="fenster_nacht" />{mitAuto && tag < 1 && <Eb n="fenster_auto" />}
    {blinkt > 0 && <g fill={P} stroke={K} strokeWidth={2}><ellipse cx={703} cy={808} rx={11} ry={9} /><ellipse cx={783} cy={806} rx={9} ry={8} /></g>}
    {tag > 0 && <><clipPath id={id}><rect x={x} y={y} width={w * tag} height={h} /></clipPath><g clipPath={`url(#${id})`}><Eb n="fenster_tag" /></g></>}<Eb n="fenster" /></g>;
};
const LEHNE0 = 0.64; // die gezeichnete Lehne ist die große (Oberkante y 620), beim Erwachsenen steht sie klein
const Welle: React.FC<{g: number; um: Pt; z: number; children: React.ReactNode}> = ({g, um, z, children}) => <Tg um={um} s={mix(1, z, g)}>{children}</Tg>;

type StubeOpt = {kam: Kam; t: number; g?: Gross; tag?: number; auto?: boolean; blinkt?: number; haken?: boolean; schlHaken?: number; du?: React.ReactNode; hinten?: React.ReactNode; vorn?: React.ReactNode; aufTisch?: React.ReactNode; schuesseln?: number[]; voll?: boolean; gabel?: {r: number; dx?: number} | null; hub?: number; dampf?: boolean; haende?: Pt; sinkt?: number};
const Stube: React.FC<StubeOpt> = ({kam, t, g = KLEIN, tag = 0, auto: mitAuto = true, blinkt = 0, haken = false, schlHaken, du, hinten, vorn, aufTisch, schuesseln = [1, 1, 1, 1, 1], voll = true, gabel = {r: -14}, hub = 0, dampf = true, haende, sinkt = 0}) => {
  const H = tiefe(kam, 0.6), V = tiefe(kam, 1.3), dy = -50 * g.tisch, vy = 25 * g.tisch;
  return <>
    <KamG k={H}>
      <Eb n="wand" /><Fenster tag={tag} blinkt={blinkt} auto={mitAuto} /><Eb n="anrichte" />
      {haken && <><Eb n="haken" />{schlHaken !== undefined && <g transform={`translate(${HAKEN[0]} ${HAKEN[1] + 10}) rotate(${n2(90 + schlHaken)}) translate(70 0) scale(-1 1)`}><Autoschluessel x={0} y={0} s={0.62} flach={1} /></g>}</>}
    </KamG>
    <KamG k={kam}>
      <Welle g={g.lehne} um={[430, 1010]} z={1 / LEHNE0}><g transform={`translate(430 1010) scale(${LEHNE0}) translate(-430 -1010)`}><Eb n="lehne" /></g></Welle>
      {hinten}
      <g transform={`translate(0 ${n2(dy)})`}><Tg um={[540, TH]} s={1}><g transform={`translate(0 ${TH}) scale(1 ${(1 + (0.42 * g.tisch)).toFixed(4)}) translate(0 ${-TH})`}><Eb n="platte" /></g></Tg></g>
      {aufTisch}
      <g transform={`translate(0 ${n2(vy)})`}><Eb n="tuch" /></g>
      {du}
      {SCHUESSELN.map((b, i) => schuesseln[i] <= 0 ? null : <Tg key={b.n} x={(b.m[0] - 430) * 0.4 * g.teller} y={-420 * (1 - schuesseln[i]) - hub + dy * 0.4 + sinkt} um={b.m} s={mix(1, 1.35, g.teller)}><Eb n={b.n} /></Tg>)}
      <Tg um={TELLER} y={-hub + 14 * g.teller + sinkt} x={30 * g.teller} s={mix(1, 1.7, g.teller)}><Eb n="teller" />{voll && <Eb n="essen" />}</Tg>
      {gabel && <Tg x={GABELP[0] + (gabel.dx ?? 0) + 160 * g.teller} y={GABELP[1] - hub + sinkt} r={gabel.r} s={mix(1, 1.6, g.teller)}><Eb n="gabel" /></Tg>}
      {haende && <><clipPath id="hd"><rect x={haende[0]} y={TH + dy + haende[1]} width={900} height={420} /></clipPath><g clipPath="url(#hd)">{aufTisch}{du}</g></>}{vorn}
    </KamG>
    <KamG k={V}>{dampf && <Dampf x={455 + 40 * g.teller} y={1050 - 40 * g.teller + sinkt * 1.5} t={t} />}<g transform={`translate(0 ${n2(-620 * g.lampe)})`}><Eb n="lampe" /></g></KamG>
  </>;
};
const fTag = (t: number) => (t > T10A - 1 ? t * FPS - LOOP : t * FPS); // am Ende läuft dieselbe Uhr auf 0 zu, so atmet der letzte Frame wie Frame 0

// ---------- Zeile 1 bis 3 und Zeile 14 ----------
const schlFall = (t: number): {x: number; y: number; r: number; anh: number} => {
  // Zeile 14: hält ihn, lässt auf "sagst" los, letzter Frame = Aufprall
  if (t > SAGST - 0.5) { const p = seg(t, LT - 6 / FPS, LT, (u) => cl(u) ** 2); return {x: SCHL[0], y: SCHL[1] - 92 * (1 - p), r: -30 * (1 - p), anh: -64}; }
  return {x: SCHL[0], y: SCHL[1], r: 0, anh: -64 * Math.exp(-t * 9) * Math.cos(t * 26)};
};
// Haltungen nacheinander: ab Zeit, Haltung, Dauer des Wechsels
type Folge = [number, TischHaltung, number][];
const haltungBei = (t: number, l: Folge) => { let i = l.length - 1; while (i > 0 && t < l[i][0]) i--; const v = l[Math.max(0, i - 1)][1]; return {haltung: v, haltungNach: l[i][1], haltungT: i ? seg(t, l[i][0], l[i][0] + l[i][2], lin) : 1}; };
const HANDY_AB = Z3 + 0.58 * (Z3E - Z3);
const DU_FOLGE: Folge = [[0, 'drueber', 0], [0.02, 'schluessel', 0.22], [FRESSE, 'schreck', 0.14], [E.familie0 - 0.1, 'zeigt', 0.24], [ALLES - 0.08, 'schluessel', 0.2], [Z2 + 0.35, 'ruht', 0.3], [DANKE - 0.2, 'herz', 0.28], [HANDY_AB, 'handy', 0.36], [JAJA - 0.12, 'winktab', 0.22]];
const DuTag: React.FC<{t: number}> = ({t: tEcht}) => {
  const f = fTag(tEcht), ende = tEcht > T10A - 1, t = ende ? 0 : tEcht; // am Ende dieselbe Haltung wie Frame 0
  const hoch = seg(t, FRESSE - 0.02, FRESSE + 0.1, io) * (1 - seg(t, MIT, MIT + 0.2, io)), raus = seg(t, ALLES, ALLES + 0.14, io) * (1 - seg(t, Z2 - 0.1, Z2 + 0.1, io));
  const zuTeller = seg(t, Z2, Z2 + 0.2, io) * (1 - seg(t, KELLNER, KELLNER + 0.2, io)), kopfL = seg(t, KELLNER - 0.1, KELLNER + 0.35, sanft), kopfR = seg(t, Z3 + 0.45 * (Z3E - Z3), Z3 + 0.62 * (Z3E - Z3), sanft);
  const rede = spricht(t, E.familie0, ALLES + 0.4), sagt = rede + spricht(t, DANKE, DANKE + 0.4) + spricht(t, JAJA, JAJA + 0.45);
  const drehT = ende ? 15 : mix(mix(15, -26, kopfL), 30, kopfR);
  const b: Pt = ende ? [0, 0] : [mix(mix(0.62 * raus, -0.85, kopfL), 0.42, kopfR), mix(-0.75 * hoch - 0.2 * raus + 0.75 * zuTeller, 0.72, kopfR)];
  const handy = seg(t, HANDY_AB, HANDY_AB + 0.36, io), takt = Math.sin(t * 15), w = seg(t, JAJA, JAJA + 0.1, lin) * (1 - seg(t, JAJA + 0.6, JAJA + 0.75, lin)), z = seg(t, E.familie0, E.familie0 + 0.15, lin) * (1 - seg(t, ALLES - 0.1, ALLES, lin));
  const blickM = ende ? 0 : seg(t, MUTTER - 0.05, MUTTER + 0.2, io) * (1 - seg(t, MUTTER + 0.45, MUTTER + 0.7, io)), zuck = Math.sin(Math.PI * cl((t - FRESSE) / 0.22)); // fährt beim Schlag zusammen
  return <DuTisch x={DU.x - 5 * zuck + 6 * takt * z} y={TH} s={DU.s} f={f} tisch={(TH - DU.ay - 9 * zuck) / DU.s} ausdruck={hoch > 0.5 ? 'ertappt' : 'selbstsicher'} nach="genervt" uebergang={kopfR} dreh={drehT + 5 * takt * z + 44 * blickM} nick={2 * zuTeller + 5 * handy - 3 * hoch + 4 * rede + 7 * Math.sin(Math.PI * cl((t - DANKE) / 0.4))} blick={[b[0] + 1.2 * blickM, b[1]]} sprich={cl(sagt) * 0.95} neigung={3 * kopfR - 3 * kopfL * (1 - kopfR) + 1.6 * takt * z}
    blink={ende ? 0 : lid(t, 1.9, 3.6, Z3 + 0.52 * (Z3E - Z3))} {...(ende ? {haltung: 'drueber' as const} : haltungBei(t, DU_FOLGE))} wipp={[[-34 * Math.sin((t - JAJA) * 17) * w, 0], [10 * takt * z, -26 * rede * z]]} handy={handy > 0.45} k="du" />;
};
const MutterTag: React.FC<{t: number}> = ({t}) => {
  const ende = t > T10A - 1, vor = seg(t, Z2, KELLNER, io), halt = 1 - seg(t, MUTTER + 0.1, MUTTER + 0.5, io), wieder = seg(t, Z3 + 0.5, JAJA - 0.2, io), sink = ende ? 0 : seg(t, JAJA + 10 / FPS, JAJA + 0.55, io), x = ende ? mix(1500, 990, seg(t, SCHWELLE - 0.35, SCHWELLE + 0.3, aus)) : 990;
  return <MutterTisch x={x} y={TH} s={0.95} f={fTag(t)} tisch={(TH - 700) / 0.95} ausdruck="warm" nach="getroffen" uebergang={sink} teller={ende ? 0 : Math.max(vor * halt, wieder)} sinken={sink} k="mu" />;
};
const KellnerTag: React.FC<{t: number}> = ({t}) => {
  const rein = seg(t, Z2 - 0.05, KELLNER - 0.12, aus), raus = seg(t, DANKE + 0.3, DANKE + 0.85, ein), n = seg(t, DANKE + 0.05, DANKE + 0.35, lin);
  return rein <= 0 || raus >= 1 ? null : <Kellner x={mix(-460, 60, rein) - 640 * raus} y={TH} s={0.95} f={t * FPS} tisch={(TH - 690) / 0.95} teller={seg(t, KELLNER - 0.3, KELLNER, io) * (1 - seg(t, Z2E, Z2E + 0.3, io))} nicken={Math.sin(Math.PI * n)} k="ke" />;
};
const S1: React.FC<{t: number}> = ({t}) => {
  const ende = t > T10A - 1, kam = ende ? RUHE : kamTag(t), b = [0, 0.18].some((d) => t >= ALLES + d && t < ALLES + d + 0.1);
  const s = schlFall(t), hub = 8 * Math.sin(Math.PI * cl((t - FRESSE) / 0.17));
  return <AbsoluteFill style={{background: P}}><Svg>
    <Stube kam={kam} t={ende ? t - LT : t} blinkt={b ? 1 : 0} hub={hub} hinten={<><MutterTag t={t} />{!ende && <KellnerTag t={t} />}</>} aufTisch={<Autoschluessel {...s} />} du={<DuTag t={t} />} haende={[560, 0]} />
  </Svg></AbsoluteFill>;
};

// ---------- Zeile 4 bis 7 ----------
const DuVerwandelt: React.FC<{t: number}> = ({t}) => {
  const g = gross(t), w = figur(g.fig), y = TH - 50 * g.tisch, f = t * FPS;
  const alter = t < ROLL_A ? seg(t, z6(0.5), z6(0.58), lin) : t < WECHSEL ? 1 : 0;
  const ges = seg(t, z6(0.35), z6(0.5), io) * (1 - seg(t, z6(0.58), z6(0.75), io)), weite = t < ROLL_A ? 1 - seg(t, z6(0.58), z6(0.77), io) : undefined;
  const hebt = seg(t, Z5, Z5 + 0.33, io), runter = seg(t, z6(0), z6(0.12), io), hochS = seg(t, z6(0.72), z6(0.92), io), zuKelle = seg(t, T3A, T3E, io);
  const b: Pt = t < Z6 ? [0.3 * (1 - hebt), 0.85 * (1 - hebt)] : t < ROLL_A ? [mix(0, 0.62, hochS), mix(0.85 * runter, mix(-0.7, -0.5, zuKelle), hochS)] : t < T4A ? [-0.4, 0.1] : [mix(-0.4, 0.35, seg(t, T4A, T4E, io)), mix(0.1, -0.1, seg(t, T4A, T4E, io))];
  const klam = seg(t, z6(0.35), z6(0.75), io), faeng = seg(t, T4A - 0.05, FANG - 0.1, io), rollen = seg(t, ROLL_A, ROLL_E, lin);
  return <DuTisch x={w.x} y={y} s={w.s} f={f} tisch={(y - w.ay) / w.s} alter={alter} weite={weite} gesenkt={ges} ausdruck={t < Z6 ? 'ruhig' : 'schmollt'} nach="genervt" uebergang={seg(t, ISS, ROLL_A, io)}
    dreh={16 + (alter ? 9 * Math.sin((t - z6(0.6)) * 3.4) * seg(t, z6(0.6), z6(0.75), lin) * (1 - seg(t, NAH_A, NAH_E, lin)) : 0)} neigung={alter ? 3 * Math.sin(t * 4.2) * (1 - seg(t, NAH_A, NAH_E, lin)) : 0} nick={-7 * hochS * (1 - seg(t, NAH_A, NAH_E, io))} blick={b} rollen={rollen} blink={t < Z6 ? lid(t, E.das4) : t < T3A ? 0 : lid(t, 16.02)}
    haltung="verschraenkt" haltungNach={t > ROLL_A ? 'faengt' : 'klammert'} haltungT={t > ROLL_A ? faeng : klam} k="dv" />;
};
const tagLicht = (t: number) => { const a = SCHUESSEL_T; const w = (q: number) => seg(t, q, q + 4 / FPS, io); return w(a[0] - 0.2) - w(a[1]) + w(a[2]) - w(a[3]) + w(GABEL - 0.1); }; // hell, dunkel, hell, dunkel, dann Mittag am Festtag
const S4: React.FC<{t: number}> = ({t}) => {
  const g = gross(t), kam = kamTisch(t), sch = SCHUESSEL_T.map((a) => seg(t, a - 5 / FPS, a, (u) => cl(u) ** 1.6)), hinS = t >= T2M;
  const gerade = seg(t, GABEL - 0.12, GABEL, io), schub = seg(t, AUTOSCHL, AUTOSCHL + 0.1, aus), lief = seg(t, AUTOSCHL - 0.2, AUTOSCHL, ein);
  const flug = seg(t, z6(0.72), z6(0.95), io), pend = 26 * Math.exp(-(t - z6(0.95)) * 0.9) * Math.cos((t - z6(0.95)) * 9), amHaken = t >= z6(0.95) && t < FALL_A;
  const s: Pt = flug > 0 ? [mix(SCHL[0], HAKEN[0] + 10, flug), mix(SCHL[1], HAKEN[1] + 70, flug) - 170 * Math.sin(Math.PI * flug)] : [SCHL[0], SCHL[1] - 520 * (1 - lief)];
  const fall = seg(t, FALL_A, FANG, (u) => cl(u) ** 2), handP: Pt = [DU.x + 262 * DU.s * 0.98, TH - 52];
  const faust = seg(t, T8Z_A, SCHLOSS, io);
  const sinkt = hinS ? 600 * cl((kam.z - 1.15) / 0.8) : 0; // in der Nahaufnahme sinkt das Geschirr unter den Bildrand (Vordergrund), damit die Untertitel auf leerem Tuch stehen
  return <AbsoluteFill style={{background: P}}><Svg>
    <Stube kam={t < T8Z_A ? kam : kamS8(t)} t={t} g={g} tag={cl(tagLicht(t)) * (t < T2M ? 1 : 0)} auto={t > T2A} haken={t > Z6} schlHaken={amHaken ? pend : undefined} voll={hinS} schuesseln={t < T2M ? sch : [1, 1, 1, 1, 1]}
      gabel={{r: t < T2M ? mix(mix(12, 0, gerade), -15, schub) : -15, dx: t < T2M ? 14 * (1 - schub) : 0}} dampf={t > Z5}
      du={hinS && t < T8Z_A + 0.24 ? <g transform={`translate(${n2(1150 * seg(t, T8Z_A - 0.1, T8Z_A + 0.24, ein))} 0)`}><DuVerwandelt t={t} /></g> : null}
      aufTisch={<>{t > AUTOSCHL - 0.2 && !amHaken && t < z6(0.95) && <Autoschluessel x={s[0]} y={s[1] + sinkt} r={flug * 88} s={mix(1, 0.62, flug)} flach={mix(0.55, 1, flug)} />}</>}
      sinkt={sinkt} haende={t > ROLL_E ? [650, -130] : t > Z6 ? [560, 0] : undefined}
      vorn={<>
        {!hinS && SCHUESSELN.map((b, i) => { const a = SCHUESSEL_T[i], zurueck = seg(t, a + 1 / FPS, a + 7 / FPS, ein), her = seg(t, a - 6 / FPS, a, aus); return her <= 0 || zurueck >= 1 ? null : <MutterArm key={i} x={b.m[0] + b.arm * (70 + 380 * (1 - her) + 460 * zurueck)} y={b.m[1] - 40 - 380 * (1 - sch[i])} s={0.95} art="leer" links={b.arm < 0} winkel={-b.arm * 18} k={'ma' + i} />; })}
        {!hinS && t > GABEL - 0.2 && t < GABEL + 0.3 && <MutterArm x={GABELP[0] + 60 + 420 * (1 - seg(t, GABEL - 0.2, GABEL - 0.08, aus)) + 520 * seg(t, GABEL + 0.06, GABEL + 0.28, ein)} y={GABELP[1] - 30} s={0.95} art="leer" winkel={-18} k="mg" />}
        {!hinS && t > AUTOSCHL - 0.2 && <HandReal x={SCHL[0] + 10} y={mix(SCHL[1] - 560, SCHL[1] - 30, lief) - 9 * Math.abs(Math.sin((t - AUTOSCHL) * 9)) * seg(t, AUTOSCHL + 0.12, AUTOSCHL + 0.2, lin)} s={0.95} f={t * FPS} art="faust" winkel={0} lang={900} k="hs" />}
        <Kelle t={t} sinkt={sinkt} />
        {t >= FALL_A && t < T8Z_A + 0.02 && <Autoschluessel x={mix(HAKEN[0] + 5, handP[0], fall)} y={mix(HAKEN[1] + 75, handP[1], fall)} r={90 - 60 * fall} s={0.62} flach={1} />}
        {t >= T8Z_A && <Faust t={t} p={faust} />}
      </>} />
    {t >= T2M && t < T2E && <g transform={`translate(0 ${n2(2150 * seg(t, T2M, T2E, (u) => Math.pow(cl(u), 1.4)))})`}><path d="M -60 2200 V -20 C 200 -150 760 -190 1140 -60 V 2200 Z" fill={R} stroke={K} strokeWidth={12} /></g>}
  </Svg></AbsoluteFill>;
};
// T3: von der Stelle des Schlüssels senkt sich die Kelle. Zweimal Kloß
const Kelle: React.FC<{t: number; sinkt: number}> = ({t, sinkt}) => {
  if (t < T3A || t > T4A) return null;
  const rein = seg(t, T3A, T3E, weich), kipp = (a: number) => Math.sin(Math.PI * cl((t - a + 0.26) / 0.5)), hoch = seg(t, ISS + 0.1, NOCH - 0.22, (u) => Math.sin(Math.PI * cl(u))), weg = seg(t, NAH_A + 0.05, NAH_E, io);
  const x = mix(860, 610, rein), y = mix(250, 800, rein) - 60 * hoch - 30 * weg, z: Pt = [500, 1010];
  const ball = (a: number, dx: number) => { const p = seg(t, a - 5 / FPS, a, (u) => cl(u) ** 2); return t < a - 5 / FPS ? null : <Tg key={a} x={mix(x - 40, z[0] + dx, p)} y={mix(y + 20, z[1], p) + sinkt} s={1.15}><Eb n="kloss" /></Tg>; };
  return <>{ball(ISS, -46)}{ball(NOCH, 60)}<MutterArm x={x} y={y} s={0.9} f={t * FPS} art="kelle" kloss={t < ISS - 5 / FPS || (t > ISS + 0.12 && t < NOCH - 5 / FPS)} winkel={-14 * Math.max(kipp(ISS), kipp(NOCH))} k="mk" /></>;
};
// Zeile 8: die Faust fährt nach links unten zum Zündschloss
const SL: Pt = [150, 1470]; // Platz des Schlosses in der Welt, unten auf dem leeren Tuch
const K8 = umPunkt(SL, QUELLE, 2.2);
const kamS8 = (t: number): Kam => kamMix(RUHE, K8, seg(t, T8Z_A, SCHLOSS, weich));
const Faust: React.FC<{t: number; p: number}> = ({t, p}) => {
  const her = 1 - seg(t, T8Z_A, T8Z_A + 0.2, aus), x = mix(705, SL[0] + 34, p) + 620 * her, y = mix(958, SL[1] + 20, p) - 60 * Math.sin(Math.PI * p) - 420 * her;
  return <><Tg x={SL[0]} y={SL[1]} s={0.001 + 0.619 * seg(t, T8Z_A + 0.12, T8Z_A + 0.24, aus)}><Zuendschloss steckt={t >= SCHLOSS ? 1 : 0} dreh={90 * seg(t, DREH, DREH + 5 / FPS, aus)} /></Tg>
    {t < SCHLOSS && <Autoschluessel x={x - 60} y={y - 8} r={0} s={0.55} flach={1} />}
    <HandReal x={x + 28} y={y - 78} s={0.62} f={t * FPS} art="faust" winkel={38 + 16 * seg(t, DREH, DREH + 5 / FPS, aus)} lang={1100} k="hz" /></>;
};

// =====================================================================================================
// NACHT: eine Achse (Haustür, Heckscheibe p 0, Rückbank, Fahrer, Windschutzscheibe). e = Ort der Kamera auf der Achse, größer = weiter vorn im Auto
// =====================================================================================================
type Achse = {e: number; kx: number; ky: number};
const A10: Achse = {e: 1, kx: 0, ky: -30}, A9: Achse = {e: 820 / 300, kx: 410, ky: 137}, HZ = 640;
const PF = 1.55, PW = 2.3, PK = 0.55, PJ = 0.3;
const achse = (t: number): Achse => {
  const ab = (a: Achse, b: Achse, u: number): Achse => ({e: mix(a.e, b.e, u), kx: mix(a.kx, b.kx, u), ky: mix(a.ky, b.ky, u)});
  if (t < T5E) { const p = seg(t, T5A, T5E, lin), u = 0.72 * p + 0.28 * sanft(p); return ab({e: -0.45, kx: 0, ky: -30}, A9, u); }
  if (t < T6A) return ab(A9, {...A9, e: A9.e - 0.1}, seg(t, T5E, T6A, lin)); // z 1,0 auf 1,04
  const v = seg(t, T6A, T6E, weich);
  if (v < 1) return ab({...A9, e: A9.e - 0.1}, A10, v);
  return {...A10, e: A10.e - 0.075 * seg(t, T6E, T7A, sanft) - 0.03 * seg(t, T7A, T7E, io)};
};
// Ebene in Bildmaßen der Bezugskamera r an der Tiefe p
const proj = (a: Achse, r: Achse, p: number) => { const d = a.e - p; if (d < 0.035) return null; const s = (r.e - p) / d; return {s, tx: 540 - 540 * s + (r.kx - a.kx) / d, ty: HZ - HZ * s + (r.ky - a.ky) / d}; };
const Pj: React.FC<{a: Achse; r: Achse; p: number; children: React.ReactNode}> = ({a, r, p, children}) => { const q = proj(a, r, p); return q ? <g transform={`matrix(${q.s.toFixed(5)} 0 0 ${q.s.toFixed(5)} ${n2(q.tx)} ${n2(q.ty)})`}>{children}</g> : null; };

// Ort der Tür im Bild: Mitte und Höhe der Öffnung (Breite = 300/620 der Höhe). Sie bleibt durchgehend zu sehen
type Tuer = {x: number; y: number; h: number};
const tuerMix = (a: Tuer, b: Tuer, u: number): Tuer => ({x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), h: mixZ(a.h, b.h, u)});
const TU8A: Tuer = {x: 600, y: 640, h: 620}, TU8B: Tuer = {x: 600, y: 640, h: 393}, TU9: Tuer = {x: 392, y: 598, h: 74}, TU10: Tuer = {x: 680, y: 640, h: 230}, TU11: Tuer = {x: 540, y: 640, h: 350}, TU12: Tuer = {x: 890, y: 640, h: 145};
const tuerBei = (t: number): Tuer => {
  if (t < T5A) return tuerMix(TU8A, TU8B, seg(t, STEHT7 - 0.05, T5A + 0.1, sanft));
  if (t < T6A) return tuerMix(TU8B, TU9, seg(t, T5A, T5E, (u) => 0.72 * cl(u) + 0.28 * sanft(u)));
  if (t < T7A) return tuerMix(TU9, {...TU10, h: 230 * (1 + 0.08 * seg(t, T6E, T7A, sanft))}, seg(t, T6A, T6E, weich));
  if (t < T8A) return tuerMix({...TU10, h: 248}, {...TU11, h: 350 * (1 - 0.02 * seg(t, T7E, HALT_E, aus))}, seg(t, T7A, T7E, weich));
  return tuerMix({...TU11, h: 343}, TU12, seg(t, T8A, T8E, weich));
};
const winkBei = (t: number) => 1 - seg(t, NOCH10, NOCH10 + 0.45, io);
const zugBei = (t: number) => (t < T5A ? 0.12 * seg(t, STEHT7, T5A, lin) : mix(0.35, 0.9, seg(t, T5A, T5E, lin)) * (1 - seg(t, DABEI, HALT_E, aus)));
// Lichtbahn endet über der Untertitelzone
const Bahn: React.FC = () => <g transform="translate(0 310) scale(1 0.42) translate(0 -310)"><Eb n="lichtbahn" /></g>;
// Hof von der Straße gesehen
const Hof: React.FC<{t: number; d: Tuer; mutter?: boolean; schnee?: boolean; bahn?: boolean; licht?: React.ReactNode}> = ({t, d, mutter = true, schnee = true, bahn = true, licht}) => {
  const s = d.h / 620, hy = d.y + d.h * 0.22;
  return <g>
    <rect x={-700} y={-700} width={2500} height={3400} fill={NACHT} /><Eb n="himmel" />
    <g transform={`translate(540 ${n2(hy)})`}><g transform={`scale(${mix(0.75, 1.15, cl(s)).toFixed(4)})`}><Eb n="waldrand" /></g></g>
    <g transform={`translate(${n2((d.x - 540) * 0.6)} ${n2(hy)})`}><Eb n="boden" /></g>
    <g transform={`translate(${n2(d.x)} ${n2(d.y)}) scale(${s.toFixed(5)})`}><Eb n="haus" /><Eb n="haustuer" />{licht ?? <Eb n="tuer_licht" />}{bahn && <Bahn />}</g>
    {mutter && <MutterTuer x={d.x} y={d.y + d.h * 0.478} s={(0.85 * d.h) / 990} f={t * FPS} winkt={winkBei(t)} takt={1.1} linie={Math.max(1.2, Math.min(4, 5 * s + 1))} k="mt" />}
    {schnee && <Schnee t={t} zug={zugBei(t)} n={46} />}
  </g>;
};
const S8: React.FC<{t: number}> = ({t}) => {
  const r = [0, 1, 2].map((j) => flutR(t, j)), d = tuerBei(t), w = (d.h * 300) / 620, loch = `M ${d.x - w / 2} ${d.y - d.h / 2} h ${w} v ${d.h} h ${-w} Z`;
  return <AbsoluteFill style={{background: P}}>
    {r[2] < 1500 && <S4 t={t} />}
    <Svg>
      <clipPath id="trocken"><path d={`M -100 -100 H 1180 V 2020 H -100 Z ${loch}`} clipRule="evenodd" /></clipPath>
      {r[2] < 1500 && <g clipPath="url(#trocken)">{r[0] > 0 && <path d={flutRand(...QUELLE, r[0], 0)} fill="#BDB5A6" />}{r[1] > 0 && <path d={flutRand(...QUELLE, r[1], 1)} fill="#6B645A" />}</g>}
      {r[2] < 1500 && r[0] > 0 && <><clipPath id="fl0"><path d={flutRand(...QUELLE, r[0], 0)} /></clipPath><path d={loch} fill={P} clipPath="url(#fl0)" /></>}
      <clipPath id="fl3"><path d={flutRand(...QUELLE, Math.max(r[2], 1), 2)} /></clipPath>
      <g clipPath={r[2] < 1500 ? 'url(#fl3)' : undefined}><Hof t={t} d={d} /></g>
    </Svg>
  </AbsoluteFill>;
};
// Lichtstreifen der Laternen, alle 0,8 s von oben nach unten
const Laternen: React.FC<{t: number}> = ({t}) => <>{[0, 1, 2, 3].map((i) => { const p = (t - LATERNE - i * 0.8 + 0.35) / 0.7; return p <= 0 || p >= 1 || t > T6A + 0.35 ? null : <g key={i} transform={`translate(0 ${n2(mix(-640, 1980, p))})`}><path d="M -40 60 L 1120 -120 V 60 L -40 240 Z M -40 290 L 1120 110 V 160 L -40 340 Z" fill={P} fillOpacity={0.2} /></g>; })}</>;
// dunkle Lavur unten, darauf stehen die Untertitel in Papier (Platzhalter für eine gemalte Kante)
const Grund: React.FC<{y: number}> = ({y}) => <g><rect x={-20} y={n2(y + 30)} width={1120} height={930} fill={NACHT2} /><path d={`M -20 ${n2(y + 30)} H 1100`} stroke={G} strokeWidth={4} strokeOpacity={0.5} /></g>;
const SPUR = LATERNE + 0.1; // die Spiegelung kommt mit der Lichtkante, nicht mit Deckkraft
// Das Esszimmer als helle Linien auf der Scheibe: Lampe pendelt, Kerze flackert, Dampf steigt
const Spiegelstube: React.FC<{t: number}> = ({t}) => {
  const pend = 5 * Math.sin(t * 2.2), fl = Math.sin(t * 17) * 3 + Math.sin(t * 29) * 2;
  const schale = (x: number, y: number, R: number) => <g key={x}>{[-0.5, 0.02, 0.54].map((q, i) => <circle key={i} cx={x + q * R} cy={y - 14 - (i === 1 ? 12 : 0)} r={R * 0.36} />)}<path d={`M ${x - R} ${y} H ${x + R} C ${x + R * 0.9} ${y + 60} ${x + R * 0.4} ${y + 64} ${x} ${y + 64} C ${x - R * 0.4} ${y + 64} ${x - R * 0.9} ${y + 60} ${x - R} ${y} Z`} fill={NACHT2} /></g>;
  return <g fill="none" stroke={P} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    <g transform={`rotate(${n2(pend)} 300 250)`}><path d="M 300 250 V 370" /><path d="M 196 452 C 200 400 250 370 300 370 C 350 370 400 400 404 452 Z" fill={P} fillOpacity={0.92} /><ellipse cx={300} cy={452} rx={104} ry={18} fill={NACHT2} /></g>
    <path d="M 60 1010 L 96 886 H 560 M 60 1010 H 520" />
    {schale(174, 862, 72)}{schale(470, 868, 62)}
    <ellipse cx={320} cy={958} rx={92} ry={24} /><ellipse cx={320} cy={958} rx={58} ry={14} strokeWidth={3} />
    {[150, 196].map((x, i) => <path key={x} strokeWidth={4} d={`M ${x} 800 C ${n2(x + 16 * Math.sin(t * 3 + i))} 776 ${n2(x - 16 * Math.sin(t * 3 + i + 0.8))} 752 ${n2(x + 10 * Math.sin(t * 3 + i + 1.6))} 726`} />)}
    <path d="M 96 884 V 800" strokeWidth={11} /><path d={`M 96 792 C 82 778 88 764 ${n2(96 + fl)} 744 C 106 764 110 778 96 792 Z`} fill={P} />
  </g>;
};
const S9: React.FC<{t: number}> = ({t}) => {
  const a = achse(t), innen = a.e >= 1.15, kante = mix(-640, 1980, (t - LATERNE + 0.35) / 0.7) + 500, d = tuerBei(t), rueck = t > T6A;
  const seiten = rueck ? 1 - seg(t, T6A + 0.4 * (T6E - T6A), T6E, aus) : 0, knie = 1 - seg(t, T6A + 0.35 * (T6E - T6A), T6E - 0.02, aus), raus7 = seg(t, T7A, T7E, ein);
  return <AbsoluteFill style={{background: NACHT2}}><Svg>
    <Hof t={t} d={d} />
    {a.e > 0.035 && <Pj a={a} r={innen ? A9 : A10} p={0}>
      <path d={`M -4000 -4000 H 5000 V 6000 H -4000 Z ${innen ? 'M -60 -60 V 1980 H 1140 V -60 Z' : 'M -60 -60 V 1980 H 1140 V -60 Z'}`} fillRule="evenodd" fill={NACHT2} />
      <Eb n={innen ? 'auto_innen' : 'rueck_hinten'} />{!innen && <Eb n="scheibe_hinten" />}
    </Pj>}
    {rueck && a.e < 1.9 && <Pj a={a} r={A10} p={PJ}><g transform={`translate(0 ${n2(520 * knie + 900 * raus7)})`}><JungeHinten x={400} y={800} s={0.8} f={t * FPS} winkt={seg(t, WINK, WINK + 0.3, io)} takt={1.1} k="jh" /></g></Pj>}
    {!rueck && a.e < 1.3 && <Pj a={a} r={A10} p={PK}><Eb n="rueck_vorn" /></Pj>}
    {rueck && <>{[-1, 1].map((q) => <g key={q} transform={`translate(${n2(q * (520 * seiten + 260 * raus7))} ${n2(240 * raus7)})`}><g clipPath={q < 0 ? 'url(#hl)' : 'url(#hr)'}><Pj a={{...A10, e: Math.min(a.e, 1.05)}} r={A10} p={PK}><Eb n="rueck_vorn" /></Pj></g></g>)}<clipPath id="hl"><rect x={-900} y={-900} width={1440} height={4000} /></clipPath><clipPath id="hr"><rect x={540} y={-900} width={1440} height={4000} /></clipPath></>}
    {a.e > PF + 0.035 && <Pj a={a} r={A9} p={PF}><DuSteuer x={650} y={640} s={0.86} f={t * FPS} uebergang={seg(t, E.alles8, E.alles8 + 0.4, io)} blick={[0.05, 0.62]} lenken={2.5 * Math.sin(t * 1.7)} lenkrad={<Eb n="lenkrad" />} nacht={0.6} k="ds" /></Pj>}
    {t > SPUR - 0.4 && a.e > PW + 0.035 && <Pj a={a} r={A9} p={PW}><clipPath id="spk"><rect x={-900} y={-900} width={2900} height={n2(Math.max(0, kante + 900))} /></clipPath>
      <g clipPath="url(#spk)"><g transform={`translate(${n2(-20 * seg(t, SPUR, T6A, lin))} 0)`}><Spiegelstube t={t} /><MutterLinie x={325} y={870} s={0.5} f={t * FPS} w={5} /></g></g></Pj>}
    {t < T6A + 0.3 && t > T5E - 0.3 && <Laternen t={t} />}
    {a.e > PW + 0.035 && <Pj a={a} r={A9} p={PW}><path d="M -4000 -4000 H 5000 V 6000 H -4000 Z M -60 -60 V 1980 H 1140 V -60 Z" fillRule="evenodd" fill={NACHT2} /><Eb n="auto_vorn" /></Pj>}
    <Grund y={mix(1960, 1185, seg(t, T5E - 0.35, T5E, aus))} />
  </Svg></AbsoluteFill>;
};

// ---------- Rückspiegel (Zeile 11 bis 13) ----------
const SP = {x: 540, y: 640, b: 900, h: 400};
const spClip = `inset(${SP.y - SP.h / 2}px ${1080 - SP.x - SP.b / 2}px ${1920 - SP.y - SP.h / 2}px ${SP.x - SP.b / 2}px round 62px)`;
// Straße nach vorn. wende 0..1: Landschaft schwenkt, die Tür kommt von rechts in die Scheibe. licht: Scheinwerfer an
const TV0: Tuer = {x: 540, y: 794, h: 439};
const tuerVorn = (t: number): Tuer => ({...TV0, x: mix(2250, TV0.x, seg(t, WENDE + 0.12, WENDE_E, sanft)), h: mix(300, TV0.h, seg(t, WENDE + 0.3, WENDE_E + 0.1, sanft))});
const Strasse: React.FC<{t: number}> = ({t}) => {
  const w = seg(t, WENDE, WENDE_E, sanft), d = tuerVorn(t), v = Math.sin(Math.PI * w);
  return <g>
    <rect x={-700} y={-700} width={2500} height={3400} fill={NACHT2} /><Eb n="himmel" />
    {w < 1 && <g transform={`translate(${n2(540 - 2300 * w)} 860)`}><g transform="scale(1.1)"><Eb n="waldrand" /></g></g>}
    {w > 0 && <g transform={`translate(${n2(540 + 2300 * (1 - w))} 860)`}><g transform="scale(1.1)"><Eb n="waldrand" /></g></g>}
    <g transform={`translate(${n2(-260 * v)} 860) skewX(${n2(-26 * v)})`}><Eb n="boden" /></g>
    {w > 0 && <g transform={`translate(${n2(d.x)} ${n2(d.y)}) scale(${(d.h / 620).toFixed(5)})`}><Eb n="haus" /><Eb n="haustuer" /><Eb n="tuer_licht" /><Bahn /></g>}
    {t >= TAP && <g transform="translate(0 830)"><Eb n="kegel" /></g>}
    <Schnee t={t} zug={0.9 * v} weg={-1.6 * w} n={46} />
  </g>;
};
const Spiegelbild: React.FC<{t: number}> = ({t}) => {
  // Inhalt des Spiegels: Heckscheibe mit Tür, ab T8 deine Augen. Beim Kippen gleitet der Inhalt nach rechts
  const p = seg(t, T8A, T8E, weich), w = seg(t, WENDE + 0.05, WENDE + 0.5, ein), d = tuerBei(t);
  const zur = 1 - seg(t, E.wuerdest11, E.du11 + 0.1, io), strasse = seg(t, T9E, T9E + 0.3, io);
  const zuck = (a: number) => seg(t, a - 0.05, a + 0.1, io) * (1 - seg(t, a + 0.4, a + 0.55, io));
  const b: Pt = [mix(-0.8 * zur, 0.05, strasse) - 0.6 * zuck(JA) + 0.6 * zuck(E.nein11), mix(0.05, 0.4, strasse)];
  return <Svg clip={spClip}>
    <g transform={`translate(${n2(700 * w)} 0)`}><Hof t={t} d={d} mutter schnee /></g>
    <g transform={`translate(${n2(330 * p)} 0)`}>{t >= T7A + 0.25 && <Eb n="spiegel_innen" />}</g>
    {p > 0 && <g transform={`translate(${n2(-900 * (1 - p))} 0)`}><SpiegelAugen x={455} y={640} s={0.94} b={760} h={440} f={t * FPS} blick={b} weich={seg(t, E.familie11, E.familie11 + 0.5, io)} blink={lid(t, E.familie11 - 0.04, 33.62, 35.3)} k="sa" /></g>}
  </Svg>;
};
// Scheibenwischer: alle 2 s hin und zurück, dazwischen bleiben Flocken auf der Scheibe liegen
const WISCH = 2, HUB = 1.15;
const Wischer: React.FC<{t: number}> = ({t}) => {
  const ph = ((t - 27.15) % WISCH + WISCH) % WISCH, q = ph < HUB ? Math.sin((Math.PI * ph) / HUB) : 0, w = mix(-84, 16, q);
  return <g strokeLinecap="round" fill="none">
    {Array.from({length: 34}, (_, i) => { const x = (i * 397) % 1080, y = 330 + ((i * 263) % 800), da = HUB + ((i * 0.37) % 0.8), weg = ((i * 0.13) % 0.5); return ph > da || ph < weg ? <circle key={i} cx={x} cy={y} r={4 + (i % 4) * 1.5} fill={P} fillOpacity={0.85} /> : null; })}
    {[150, 690].map((x) => <g key={x} transform={`translate(${x} 1215) rotate(${n2(w)})`}><path d="M 0 0 V -640" stroke={K} strokeWidth={26} /><path d="M 0 0 V -300" stroke={G} strokeWidth={13} /><path d="M 0 -120 V -640" stroke={G} strokeWidth={7} /></g>)}
  </g>;
};
// deine Hände am Lenkrad, von oben gesehen
const LenkHaende: React.FC<{t: number}> = ({t}) => {
  const dreh = 3 * Math.sin(t * 1.3);
  const weg = seg(t, T9A - 0.1, T9E, ein); // im Handy bleibt unten Platz für die Knöpfe
  return weg >= 1 ? null : <g transform={`translate(0 ${n2(760 * weg)}) rotate(${n2(dreh)} 540 1885)`}>{[-1, 1].map((q) => <HandReal key={q} x={540 + q * 418} y={1690 + 3 * Math.sin(t * 5 + q)} s={0.95} f={t * FPS} art="faust" links={q < 0} winkel={180 - q * 14} lang={700} k={'lh' + q} />)}</g>;
};
// klein: 0 = Spiegel groß in der Mitte (Zeile 11, 12), 1 = oben in der Scheibe (Video im Handy)
const S11: React.FC<{t: number; klein?: number}> = ({t, klein = 0}) => {
  const p7 = seg(t, T7A, T7E, weich), p8 = seg(t, T8A, T8E, weich), rein = mix(1.75, 1, p7);
  const nick = 6 * Math.sin(Math.PI * cl((t - HALT_E + 0.1) / 0.3)), kipp = -4 * Math.sin(Math.PI * 0.5 * p8), z = 1 + 0.05 * seg(t, T7E, T8A, sanft) + 0.02 * seg(t, T8E, JA, sanft), wiege = 0.9 * Math.sin((t - T7E) * 1.9) * seg(t, T7E, T7E + 0.6, lin);
  const sm = mix(1, 0.56, klein), sy = mix(0, -330, klein);
  const rahmen = {transformOrigin: '540px 640px', transform: `translateY(${n2(nick + sy)}px) rotate(${n2(kipp + wiege)}deg) scale(${(rein * sm * z).toFixed(5)})`};
  return <AbsoluteFill style={{background: NACHT2}}>
    <Svg><Strasse t={t} />{t < T9E && <rect x={-20} y={-20} width={1120} height={1960} fill={NACHT2} fillOpacity={0.55 * (1 - seg(t, T9A, T9E, io))} />}<g transform={`translate(0 ${n2(60 * klein)})`}><Wischer t={t} /><Eb n="cockpit" /><LenkHaende t={t} /></g></Svg>
    <AbsoluteFill style={rahmen}><Spiegelbild t={t} /><Svg><Eb n="spiegel" /></Svg></AbsoluteFill>
  </AbsoluteFill>;
};
// T7: die Heckscheibe bleibt im Blick, der Spiegelrahmen kommt von außen und schließt sich um sie
const T7: React.FC<{t: number}> = ({t}) => {
  const p = seg(t, T7A, T7E, weich), s = mix(1.75, 1, p), h = {x: SP.b * s, y: SP.h * s};
  return <AbsoluteFill><S11 t={t} />
    {p < 0.62 && <AbsoluteFill style={{clipPath: `inset(${n2(Math.max(0, SP.y - h.y / 2))}px ${n2(Math.max(0, 540 - h.x / 2))}px ${n2(Math.max(0, 1920 - SP.y - h.y / 2))}px ${n2(Math.max(0, 540 - h.x / 2))}px round ${n2(62 * s)}px)`}}><S9 t={t} /></AbsoluteFill>}
    <AbsoluteFill style={{transformOrigin: '540px 640px', transform: `scale(${s.toFixed(5)})`}}><Svg><Eb n="spiegel" /></Svg></AbsoluteFill>
  </AbsoluteFill>;
};

// =====================================================================================================
// FOLGEN (Zeile 13): das Bild ist jetzt ein Video im Handy, T10: durch die Tür ins Licht
// =====================================================================================================
const SC = POV_LINKS.screen, HS = 1.34, HANDY: Pt = [540, 900];
const SO: Pt = [HANDY[0] - (SC.w * HS) / 2, HANDY[1] - (SC.h * HS) / 2];
const KPT = SC.w / 390, H_PT = SC.h / KPT;
const KN_BILD: Pt = [SO[0] + 358 * KPT * HS, SO[1] + (H_PT - 330 + 22) * KPT * HS];
const K_KNOPF: Kam = umPunkt(KN_BILD, [690, 900], 1.36);
const K_VOLL: Kam = umPunkt(HANDY, [540, 960], 1084 / (SC.w * HS)); // Display genau so breit wie das Bild
const sVoll = 1080 / SC.w, sDeckt = SC.h / 1920; // Maßstab des Videos im Display: am Anfang füllt es die Breite, danach die Höhe
const videoS = (t: number) => { const u = seg(t, T9A, T9E, weich); return mix(1 / sVoll, sDeckt, u); };
const kleinBei = (t: number) => seg(t, T9A + 0.02, T9E + 0.02, weich);
const Video: React.FC<{t: number; bw: number; bh: number}> = ({t, bw, bh}) => {
  const s = videoS(t) * (bw / SC.w);
  return <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: NACHT2}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${n2(bw / 2 - 540 * s)}px, ${n2(bh / 2 - 960 * s)}px) scale(${s.toFixed(5)})`}}>
      <S11 t={t} klein={kleinBei(t)} />{t > WENDE && <Raum t={t} />}
    </div>
  </div>;
};
// Der Raum hinter der Tür ist fertig: dieselbe Welt wie Zeile 1. Lage der Öffnung im Video
const oeffnung = (t: number): Oeffnung => { const d = tuerVorn(t); return {x: d.x, y: d.y, w: (d.h * 300) / 620, h: d.h}; };
const Raum: React.FC<{t: number; o?: Oeffnung}> = ({t, o = oeffnung(t)}) => <InOeffnung o={o}><RaumInhalt t={t} /></InOeffnung>;
const RaumInhalt: React.FC<{t: number}> = ({t}) => {
  const g = seg(t, E.und13 + 0.05, E.und13 + 0.62, io), ms = (0.85 * TV0.h) / 990 / (TV0.h / 1920);
  return <AbsoluteFill><S1 t={Math.max(t, T10A - 0.9)} />{g < 1 && <Svg><MutterTuer x={mix(540, 1720, g * g)} y={2040} s={ms * mix(1, 0.8, g)} f={fTag(t)} winkt={0} gehen={cl(g * 1.6)} laecheln={0} linie={5} k="mr" /></Svg>}</AbsoluteFill>;
};
const inDisplay = (x: number, y: number): Pt => [SO[0] + HS * (SC.w / 2 + (x - 540) * sDeckt), SO[1] + HS * (SC.h / 2 + (y - 960) * sDeckt)];
const Ende: React.FC<{t: number}> = ({t}) => {
  if (t >= SCHWELLE) return <S1 t={t} />;
  const p9 = seg(t, T9A, T9E, weich), hin = seg(t, T9E - 0.1, TAP - 0.02, io), zur = seg(t, WENDE, RUECK_E, sanft), n = hin * (1 - zur);
  const kOben = kamMix(K_VOLL, RUHE, p9), kF = kamMix(kOben, K_KNOPF, n);
  // T10: Kamera fährt nur hinein. Öffnung im Bild bei z 1
  const m = HS * sDeckt, [ox, oy] = inDisplay(TV0.x, TV0.y), oB: Oeffnung = {x: ox, y: oy, w: (TV0.h * 300 * m) / 620, h: TV0.h * m}, p10 = seg(t, T10A, SCHWELLE, lin);
  const k = p10 > 0 ? zoomKamera(oB, p10) : zoomUm(kF, [690, 900], mix(1, 1.02, n * seg(t, TAP, WENDE, lin)));
  const dt = t - TAP, punkt = dt > -0.08 && dt < 0.4 ? {r: 30 + 22 * seg(dt, 0, 0.4, io), o: 0.38 * (dt < 0 ? (dt + 0.08) / 0.08 : 1 - seg(dt, 0.05, 0.4, io))} : null;
  const neig = 2 * Math.sin(Math.PI * seg(t, WENDE, WENDE_E, sanft)), ui = seg(t, T9A + 0.55 * (T9E - T9A), T9E + 0.06, io), fH = (Math.min(t, T10A) * FPS);
  return <AbsoluteFill style={{background: NACHT2}}><Kamera k={k}>
    <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 900px', transform: `rotate(${n2(neig)}deg)`}}>
      <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={fH} insel>
        <TikTokKommentare w={SC.w} h={SC.h} offen={0} thema="dunkel" insel={false} eigen folgen={dt >= 0 ? dt : undefined} kanal={KANAL.name} beschreibung="Dreht er um? #psychofalle" video={(bw, bh) => <Video t={t} bw={bw} bh={bh} />} />
        {ui < 1 && <div style={{position: 'absolute', left: 0, top: 0, width: SC.w, height: SC.h, clipPath: `inset(0 ${n2(100 * ui)}% 0 0)`}}><Video t={t} bw={SC.w} bh={SC.h} /></div>}
      </PovHandyLinks>
      <Svg><rect x={HANDY[0] - (POV_LINKS.w / 2) * HS} y={HANDY[1] - (POV_LINKS.h / 2) * HS} width={POV_LINKS.w * HS} height={POV_LINKS.h * HS} rx={POV_LINKS.r * HS} fill="none" stroke={G} strokeWidth={3} /></Svg>
    </div>
    {p10 > 0 && <Raum t={t} o={oB} />}
    {punkt && <div style={{position: 'absolute', left: KN_BILD[0] - punkt.r, top: KN_BILD[1] - punkt.r, width: punkt.r * 2, height: punkt.r * 2, borderRadius: '50%', background: '#FFFFFF', opacity: punkt.o}} />}
  </Kamera></AbsoluteFill>;
};

// =====================================================================================================
// Ablauf der Welt (liegt im Weichzug) und Textebene (liegt nie im Weichzug)
// =====================================================================================================
// T1: sie trägt ihre Schüssel dicht an der Kamera vorbei
const VB = 1500;
const T1Ding: React.FC = () => <Svg><rect x={300} y={-40} width={900} height={2000} fill={PG} /><path d="M 300 -40 C 210 500 230 1300 320 1960 M 1200 -40 C 1300 600 1280 1300 1190 1960" stroke={K} strokeWidth={9} fill={PG} /><g transform="translate(-1060 -1500) scale(2.5)"><Eb n="kloesse" /></g></Svg>;
const Welt: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < T1A) return <S1 t={t} />;
  if (t < T1E) return <Vorbeifahrt p={(t - T1A) / (T1E - T1A)} richtung={-1} breite={VB} naht={750} gegenstand={<T1Ding />} alt={<S1 t={t} />} neu={<S4 t={t} />} />;
  if (t < FLUT) return <S4 t={t} />;
  if (t < T5A) return <S8 t={t} />;
  if (t < T7A) return <S9 t={t} />;
  if (t < T7E) return <T7 t={t} />;
  if (t < T9A) return <S11 t={t} />;
  return <Ende t={t} />;
};

// ---------- Blase und Plakette ----------
const MUND: Pt = [590, 865];
const BL = {x: 510, y: 415, b: 760, h: 290, fs: 100}, PLK = {x: 510, y0: 272, h: 286, b: 740};
const FRESSE_PX = 152, FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 30;
const blasenPfad = (unten: number, h: number, zip: number, sp: Pt) => {
  const l = BL.x - BL.b / 2, re = BL.x + BL.b / 2, r = Math.min(84, h / 2), o = unten - h, mx = 650, hw = 44;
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
      <Zeile y={BL.y - 110}><W a={E.familie0}>FAMILIE</W><W a={E.geht0} last>GEHT</W></Zeile><Zeile y={BL.y + 6}><W a={E.ueber0}>ÜBER</W><W a={E.alles0} last>ALLES.</W></Zeile></div>}
  </div>;
};
const Hook: React.FC<{t: number}> = ({t}) => {
  const LANDE = FRESSE - 3 / FPS, AUFA = MIT + 0.12, fall = seg(t, 3 / FPS, LANDE, ein), weg = seg(t, MIT, MIT + 0.22, ein), strich = seg(t, FRESSE, FRESSE + 0.3, aus);
  const h = t < AUFA ? Math.max(40, Math.min(BL.h, BL.y + BL.h / 2 + 8 - (PLK.y0 + PLK.h - 640 * (1 - fall)))) : Math.max(40, mix(40, BL.h, federSchwing(t - AUFA, 9, 17)));
  const zip = t < AUFA ? 1 - seg(t, LANDE - 0.1, LANDE, io) : seg(t, AUFA + 0.04, AUFA + 0.26, aus), zu = seg(t, Z2 - 0.32, Z2 - 0.1, ein); // zieht sich in den Mund zurück, bevor die Rückfahrt schnell wird
  const zuck = 1 + 0.035 * Math.sin(Math.PI * cl(t / 0.17));
  return <>
    {zu < 1 && <Blase t={t} h={h} s={zu > 0 ? 1 - zu : zuck} zip={zip} sp={insBild(kamTag(t), MUND)} />}
    {fall > 0 && weg < 1 && <div style={{position: 'absolute', inset: 0, transformOrigin: '510px 415px', transform: `translateY(${n2(-640 * (1 - fall) - 700 * weg)}px) rotate(${n2(-1.4 + 2.6 * (1 - fall) + 6 * weg)}deg) scale(${schlag(t, FRESSE, 0.05).toFixed(4)})`}}>
      <Svg><rect x={PLK.x - PLK.b / 2} y={PLK.y0} width={PLK.b} height={PLK.h} rx={22} fill={P} stroke={K} strokeWidth={9} /></Svg>
      <Zeile y={PLK.y0 + 22}><span style={{fontSize: 88, letterSpacing: -2, color: K}}>HALT DEINE</span></Zeile>
      <Zeile y={PLK.y0 + 100}>{t >= FRESSE && <span style={{display: 'inline-block', fontSize: FRESSE_PX, letterSpacing: -6, color: K, transform: `scale(${knall(t, FRESSE - 0.05).toFixed(4)})`, transformOrigin: '50% 70%'}}>FRESSE</span>}</Zeile>
      <Rot d={rotStrichPfad({x: 510 - FRESSE_W / 2, y: PLK.y0 + 100 + 0.865 * FRESSE_PX + 2, w: FRESSE_W, h: 30}, 'hk', 0.03)} p={strich} size={17} seed="hk" />
    </div>}
  </>;
};
const BildText: React.FC<{t: number}> = ({t}) => {
  if (t < Z2) return <Hook t={t} />;
  if (t > DANKE - 0.1 && t < T1E) {
    const pan = seg(t, Z3 + 0.43 * (Z3E - Z3), Z3 + 0.64 * (Z3E - Z3), weich), leit = mix(1080, -VB, 0.7 * seg(t, T1A, T1E, lin) + 0.3 * io((t - T1A) / (T1E - T1A))) + 300;
    return <>
      {t >= DANKE && pan < 1 && <Zeile x={110 - 760 * pan} b={410} y={300}><span style={{display: 'inline-block', fontSize: 120, letterSpacing: -4, color: K, transform: `scale(${knall(t, DANKE).toFixed(4)})`}}>DANKE</span></Zeile>}
      {t >= JAJA && <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${n2(Math.max(0, 1080 - leit))}px 0 0)`}}><Zeile x={520} b={200} y={396}><span style={{fontSize: 76, fontWeight: 700, letterSpacing: -1, color: '#6F695F'}}>jaja</span></Zeile></div>}
    </>;
  }
  if (t >= T8E - 0.1 && t < T9A + 0.12) {
    const runter = 1150 * seg(t, WEG, T9A + 0.12, ein), kom = seg(t, T8E - 0.1, T8E + 0.35, io);
    return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(runter)}px)`}}>
      <Svg><Pfeil links an={t >= JA} x={270} z={kom} /><Pfeil an={t >= NEIN} x={690} z={kom} /></Svg>
      {t >= JA && <Zeile x={120} b={300} y={985}><span style={{display: 'inline-block', fontSize: 130, letterSpacing: -4, color: P, transform: `scale(${knall(t, JA).toFixed(4)})`}}>JA</span></Zeile>}
      {t >= NEIN && <Zeile x={490} b={400} y={985}><span style={{display: 'inline-block', fontSize: 130, letterSpacing: -4, color: P, transform: `scale(${knall(t, NEIN).toFixed(4)})`}}>NEIN</span></Zeile>}
      <Rot d={rotKreisPfad({x: 180, y: 996, w: 690, h: 112}, 'jn', 52)} p={seg(t, KREIS, KREIS + KREIS_D, aus)} size={16} seed="jn" />
    </div>;
  }
  if (t > MAL - 0.05) { const dt = t - MAL, g = mix(federSchwing(dt, 9, 13), 1, seg(t, LT - 0.35, LT - 0.12, io)); return dt <= 0 ? null : <Blase s={Math.max(0.02, t > LT - 0.1 ? 1 : g)} />; }
  return null;
};

// ---------- Untertitel nach CI 2.0. Am Tag Tusche, in der Nacht Papier, im Handy Plakette ----------
const NO_CAP = new Set([0]);
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
const imBildwort = (w: Wd) => (w.line === 2 && ['danke', 'jaja'].includes(norm(w.text))) || (w.line === 11 && w.start > E.ja11 - 0.02);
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
// Ein Satz beginnt immer eine neue Tafel
const saetze = (ws: Wd[]): Wd[][] => ws.reduce<Wd[][]>((a, w, i) => { if (imBildwort(w)) { a.push([]); return a; } if (i && /[.:?]$/.test(ws[i - 1].text)) a.push([]); a[a.length - 1].push(w); return a; }, [[]]).filter((q) => q.length > 0);
const LINES = [...new Set(WORDS.map((w) => w.line))];
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : saetze(WORDS.filter((w) => w.line === li)).flatMap((q) => chunk(q, li === 12 ? 16 : 38)).map((ws) => ({li, ws}))));
const BIS: Record<number, number> = {3: T2M - 0.06, 13: LT - 0.25, 11: E.ja11 - 0.05};
const NACHT_A = E.sie7 - 0.1; // ab "Sie steht" Papier auf dunkel
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => c.ws[0].start - 0.08;
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1], weiter = next && next.li === c.li && next.ws[0].start - c.ws[c.ws.length - 1].end < 0.5;
  const ende = Math.min(c.ws[c.ws.length - 1].end + 0.32, BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const plakette = c.li >= 12, nacht = ab(c) >= NACHT_A - 0.01 && c.li < 12, [lx, lw] = c.li === 12 ? [100, 540] : c.li === 13 ? [195, 600] : [100, 780];
  const folge = idx > 0 && CHUNKS[idx - 1].li === c.li, o = plakette && folge ? (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1)) : plakette ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  const rein = plakette && !folge ? seg(t, ab(c), ab(c) + 0.1, aus) : 1;
  const text = (an: string, noch: string, clip?: string) => (
    <div style={{position: 'absolute', left: lx, width: lw, top: 1250, height: 170, display: 'flex', justifyContent: 'center', alignItems: plakette ? 'flex-start' : 'center', opacity: o, clipPath: clip}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, maxWidth: lw, padding: plakette ? '10px 24px' : '10px 0px', boxSizing: 'border-box', background: plakette ? P : undefined, borderRadius: 24, clipPath: rein < 1 ? `inset(0 ${n2((1 - rein) * 100)}% 0 0 round 24px)` : undefined}}>
        {umbruch2(c.ws, lw - 48).map((w, k) => w === null ? <span key={k} style={{flexBasis: '100%', height: 0}} /> : <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? an : noch}}>{w.text}</span>)}
      </div>
    </div>
  );
  // "Dann fährst du.": die Lavur läuft durch die Zeile, der Text kippt genau an ihrer Kante von Tusche auf Papier
  if (c.li === 7 && !nacht && t > FLUT) { const r = flutR(t, 1); return <>{text(K, G)}<div style={{position: 'absolute', inset: 0, clipPath: `circle(${n2(r)}px at ${QUELLE[0]}px ${QUELLE[1]}px)`}}>{text(P, '#A79F92')}</div></>; }
  return nacht ? text(P, '#8E877C') : text(K, G);
};

export const Familie38V: React.FC = () => {
  useVorladen();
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
      <Audio src={staticFile('ep-familie/mix.wav')} />
    </AbsoluteFill>
  );
};
// Zeitpunkte für sfx.json und Kontaktbögen
export const FAMILIE_ZEITEN = {FRESSE, ALLES, KELLNER, T1A, T1E, SCHUESSEL_T, GABEL, AUTOSCHL, T2A, T2E, T3A, T3E, ISS, NOCH, ROLL_A, WECHSEL, ROLL_E, T4A, FANG, SCHLOSS, FLUT, T5A, T5E, T6A, T6E, T7A, T7E, HALT_E, T8A, T8E, JA, NEIN, KREIS, T9A, T9E, TAP, WENDE, T10A, SCHWELLE, LT};
