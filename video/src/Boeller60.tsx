// Paket 60 "Ich böller doch nur einmal im Jahr.", Psycho-Falle #18, neue Fassung (30.12.2026). Schnitt "Wortbild", ruhige Figuren.
// Leitmotiv: jede Ausrede ist ein Schild, das er hochhält. Jedes geht kaputt, bis nur das Feuerzeug bleibt. Szenenplan: public/ep-boeller/storyboard_neu.md
import React from 'react';
import {AbsoluteFill, Audio, interpolateColors, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-boeller/timeline.json';
import MUNDWEG from '../public/ep-boeller/mund.json';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel} from './components/Figuren2D';
import type {Rolle, Wer} from './components/Figuren2D';
import {Zeile, passt} from './components/Wortbild';
import type {Wort} from './components/Wortbild';
import {Himmel, Stempel, stern} from './components/BoellerWelt';
import {Burst} from './components/SilvesterWelt';
import type {Rakete} from './components/SilvesterWelt';
import {Haeuser} from './components/HeimwegWelt';
import {Ganz, Handy} from './components/WerteWelt';
import {Rahmen, Likoer} from './components/KifferWelt';
import {WhatsAppChat} from './components/AppEcht';
import {AmKopf, Beleg} from './components/DoppelWelt';
import {Weichzug} from './components/Uebergaenge';
import {Karte, Klappe, Feuerzeug, Knall, Knaller, Plakette, Tafel, tafelLage, Pult, Klinik, ERSTES, Koeln, Muenze, Strom, Tisch} from './components/KartenWelt';
import {Svg, Grund, Um, FigH, Fig, FolgenKarte, Korn, n1, weich, lin} from './components/Wortbuehne';
import type {Wd} from './components/Wortbuehne';
import {cl, mix, aus, ein, sanft, seg} from './components/Kamera';

const {papier: P, tusche: K, rot: R} = SW, SAND = '#DDD5C6', TIEF = '#2B2822', ROTH = '#E4574C', WAND = '#E3DACA', G1 = '#A79F92', G2 = '#8E877C';
const WORDS = tl.words as Wd[], FPS = 30, L = (z: number) => WORDS.filter((w) => w.line === z), T = (z: number, i: number) => L(z)[i].start, A = (z: number) => L(z)[0].start;
export const BOELLER60_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LT = (BOELLER60_FRAMES - 1) / FPS, fr = (s: number) => Math.round(s * FPS) / FPS, auf = (s: number) => Math.floor(s * FPS) / FPS;
void MUNDWEG; // der Erzähler spricht alles, die Figur hält den Mund zu
// ---------- Zeitplan ----------
const FRESSE = auf(T(0, 2)), MIT = auf(T(0, 4) - 0.05), TROTZ = T(0, 7) - 0.04;
const BUMM = fr(L(0)[10].end + 0.06), REIN = BUMM - 0.34, CHAT = BUMM, BO: [number, number] = [490, 1000], NACHR = auf(T(1, 4)), RAUS = fr(T(1, 7) + 0.14), RAUS_E = RAUS + 0.42, FREMD = auf(T(1, 8));
const HEULST = T(1, 9), KOMM = T(2, 0), KLATSCH = auf(T(2, 5) + 0.06), TAFEL = fr(KLATSCH + 0.34), TAFEL_E = TAFEL + 0.5, SCHLAGEN = T(2, 7), BRUCH = auf(T(2, 11) + 0.12);
const FALL = fr(A(3) - 0.3), FALL_E = FALL + 0.46, KARTE1 = T(3, 0) + 0.2, TIPP1 = T(3, 2) + 0.05, SPASS = auf(T(4, 1) - 0.06);
const WENDE = fr(T(4, 2) - 0.22), WENDE_E = WENDE + 0.46, LICHT = auf(T(4, 3) + 0.04), MIO = auf(T(4, 4)), WEIT = LICHT + 0.03, WEIT_E = WEIT + 0.46;
const FENS = fr(T(4, 9) - 0.02), FENS_E = FENS + 0.5, FLUG = fr(T(4, 14) - 0.14), FLUG_E = FLUG + 0.62, FEIERN = T(4, 13), WELLE = T(4, 17) - 0.05, KOMMT = T(4, 18) - 0.1, DRAUF = T(4, 20);
const AUGE = auf(A(5)), LID = fr(T(5, 2) + 0.12), LID_Z = LID + 0.2, LID_A = LID_Z + 0.27, ZWEITE = T(5, 5) - 0.06, STAND = T(5, 7), DANEBEN = T(5, 9);
const SIEGEL = fr(A(6)), SIEGEL_V = SIEGEL + 0.3, SIEGEL_E = SIEGEL_V + 0.36, MUENZE = T(6, 2) + 0.04, GELD = T(6, 3), DIR = T(6, 7);
const BLATT = fr(A(7) - 0.32), BLATT_E = BLATT + 0.54, KNALL1 = auf(T(7, 1) + 0.06), ASO = auf(T(7, 6)), KLAPP = T(7, 7) - 0.02, KNALL2 = auf(T(7, 8)), TRAD = auf(T(7, 11)), DECK = T(7, 12) - 0.02, DOPP = auf(T(7, 14) - 0.03);
const DUNKEL = fr(A(8) - 0.02), DUNKEL_E = DUNKEL + 0.5, TASCHE = T(9, 0), NAH = fr(T(9, 2)), NAH_E = NAH + 0.55, FLAMME = T(9, 3) + 0.12, LEER = T(9, 6) - 0.1;
const HELL = fr(A(10) - 0.24), HELL_E = HELL + 0.5, KNALL3 = auf(T(10, 1) + 0.1), SCHEIN = T(10, 4), STATT = T(10, 5) - 0.04, FREUND = T(10, 7), BLUMEN = T(10, 9) - 0.04, ENDE = fr(A(11) - 0.2), KARTE2 = ENDE + 0.2, TIPP2 = T(11, 3), SAMMEL = T(11, 1), ZIEHT = T(11, 5) - 0.05, HEIM = LT - 0.42;
const BLUR: [number, number][] = [[FRESSE, FRESSE + 0.14], [MIT, MIT + 0.3], [REIN, BUMM], [BUMM + 0.07, BUMM + 0.4], [RAUS, RAUS_E], [TAFEL, TAFEL_E], [FALL, FALL_E], [WENDE, WENDE_E], [WEIT, WEIT_E], [FENS, FENS_E], [FLUG, FLUG_E], [LID, LID_A], [SIEGEL, SIEGEL_E], [BLATT, BLATT_E], [KLAPP, KLAPP + 0.4], [DECK, DECK + 0.34], [DOPP - 0.17, DOPP], [DUNKEL, DUNKEL_E], [NAH, NAH_E], [HELL, HELL_E], [KNALL3, KNALL3 + 0.3], [STATT - 0.1, STATT + 0.36], [ENDE, ENDE + 0.45]];

// ---------- Schrift ----------
type Sp = [y: number, b: number, w: Wort[], bis: number, c?: string];
const Texte: React.FC<{t: number; c: string; z: Sp[]}> = ({t, c, z}) => <>{z.map(([y, b, w, bis, f], i) => t < bis + 0.1 ? <Zeile key={i} t={t} y={y} gr={Math.min(330, passt(w.map((q) => q[0]).join(' '), w[0][2] ?? 'g', b))} max={790} c={f ?? c} bis={bis} w={w} /> : null)}</>;

// ---------- Grundstellung ----------
const X = 380, Y = 2010, S = 1.5;
const LEERL = {l: [{t: -9, a: 'ruhe' as const}]}, FZ = {a: 'krugRaus' as const, dx: -40, dy: -56}, HOCH = {t: -9, a: 'schildHoch' as const, dx: 14, dy: 4}, RU = {r: [{t: -9, a: 'ruhe' as const}]};
type Halt = {l?: React.ReactNode; r?: React.ReactNode};
/** Karte in der rechten Hand, in Figureinheiten */
const InHand: React.FC<{s: number; children: React.ReactNode; k?: number}> = ({s, k = 1, children}) => <g transform={`translate(${n1(34 * k)} ${n1(-172 * k)}) scale(${n1((k * 1000) / s) / 1000})`}>{children}</g>;
const SCHATTEN = {filter: 'grayscale(1) contrast(0.32) brightness(1.42)'};
const Strasse: React.FC<{t: number; w: number; boeller?: React.ReactNode}> = ({t, w, boeller}) => <><Grund c={P} /><g transform="translate(-30 0)"><Haeuser tag y={1500} /></g><Burst q={{t: -0.2, x: 850, y: 700, r: 0, c: G2}} t={-9} k={0} />{[{t: -0.22, x: 170, y: 1000, r: 120, c: '#B9AF9E'}, {t: 1.9, x: 900, y: 900, r: 130, c: '#B9AF9E'}, {t: LT - 0.22 - 38, x: 0, y: -900, r: 1}].map((q, i) => <Burst key={i} q={q as Rakete} t={w} k={i} />)}{boeller === undefined ? <Knaller x={800} y={1604} s={0.94} t={t} ab={t < BUMM ? 0.97 * seg(t, REIN - 0.1, BUMM, lin) : 0} /> : boeller}</>;

// ---------- 0: Straße, die Karte ----------
const DU0: Rolle = {k: 2, l: [{t: -9, ...FZ}], r: [HOCH, {t: 0.02, a: 'schildHoch', dx: 26, dy: 4, d: 0.35}, {t: FRESSE, a: 'schildHoch', dx: 14, dy: 40, d: 0.12}, {t: MIT + 0.05, a: 'schildHoch', dx: 14, dy: 4, d: 0.6}], x: [[-9, 0.5], [FRESSE, 0.65, 0.12], [T(0, 5), 0, 0.5]], y: [[-9, 0], [FRESSE, -0.7, 0.12], [MIT + 0.1, 0, 0.5]], duck: [[-9, 0], [FRESSE, 26, 0.12], [MIT + 0.05, 0, 0.5]], miene: [[-9, 'stolz'], [FRESSE, 'ertappt', 0.1], [T(0, 5) - 0.1, 'stolz', 0.4]]};
const plattBei = (t: number) => t < FRESSE ? 0 : t < MIT ? seg(t, FRESSE, FRESSE + 0.1, lin) : t < TROTZ ? mix(1, 0.3, aus((t - MIT) / 0.24)) + 0.06 * Math.sin((t - MIT) * 26) * Math.exp(-(t - MIT) * 7) : 0.3 * (1 - aus((t - TROTZ) / 0.3));
const kamera0 = (t: number) => mix(1, 1.2, seg(t, MIT, MIT + 0.55, weich)) * (1 + 0.035 * seg(t, MIT + 0.5, REIN + 0.4, lin));
const Szene0: React.FC<{t: number}> = ({t}) => { const z = kamera0(t), u = seg(t, REIN, BUMM - 0.02, weich), fall = seg(t, FRESSE - 0.1, FRESSE + 0.03, ein), hoch = seg(t, MIT, MIT + 0.24, ein), b = REIN + 0.02;
  return <Svg><Um p={[mix(490, 850, u), mix(1150, 1500, u)]} q={[mix(490, BO[0], u), mix(1150, BO[1], u)]} z={mix(z, 2.9, u)}><Strasse t={t} w={t} /><FigH wer="du" o={DU0} t={t} x={X} y={Y} s={S} halt={{l: <Feuerzeug t={t} an={1} />, r: <InHand s={S}><Karte art="einmal" platt={plattBei(t)} /></InHand>}} /></Um>
    {t < MIT && <Texte t={t} c={K} z={[[712, 776, [['MIT', -9], ['„ICH', -9], ['BÖLLER', -9], ['DOCH', -9]], MIT - 0.08]]} />}
    {hoch < 1 && <Plakette x={mix(490, 650, fall) + 1100 * hoch} y={mix(446, 1196, fall) - 700 * hoch} s={mix(1, 0.84, fall)} dreh={-4 * fall * (1 - hoch) + 40 * hoch + 7 * Math.exp(-Math.max(0, t - FRESSE) * 9) * Math.sin((t - FRESSE) * 40) * (t > FRESSE ? 1 : 0)} />}
    <Texte t={t} c={K} z={[[320, 330, [['„ICH', T(0, 4) + 0.04]], b], [555, 670, [['böller', T(0, 5), 's', R]], b], [690, 340, [['DOCH', T(0, 6)]], b]]} /></Svg>; };

// ---------- 1: Chat ----------
const HM: [number, number] = [728, 1096];
const DU1: Rolle = {k: 2, ...LEERL, r: [HOCH, {t: KLATSCH + 0.1, a: 'ruhe', d: 0.7}], x: [[-9, 0.75], [KLATSCH, 0.8, 0.4]], y: [[-9, -0.35]], miene: [[-9, 'grinst'], [FREMD + 0.06, 'ertappt', 0.28], [HEULST - 0.06, 'heult', 0.16], [KOMM + 0.05, 'sorge', 0.3], [KLATSCH, 'ertappt', 0.15]], heult: [[-9, 0], [HEULST, 1, 0.25], [KOMM + 0.1, 0, 0.3]]};
const handyLage = (t: number) => { const d = Math.max(0, t - BUMM), a = seg(t, BUMM, BUMM + 0.3, aus), f = 0.1 * Math.exp(-d * 9) * Math.sin(d * 17), u = seg(t, RAUS, RAUS_E, weich); return {x: mix(490, HM[0], u), y: mix(mix(BO[1] + 60, 1470, a), HM[1], u), r: -26 * (1 - a) + 60 * f, s: mix((mix(0.15, 1, a) + f) * (1 + 0.03 * seg(t, CHAT + 0.4, RAUS, lin)), 0.5, u)}; };
const Szene1: React.FC<{t: number}> = ({t}) => { const h = handyLage(t), u = seg(t, RAUS, RAUS_E, weich), da = t >= NACHR, b = RAUS + 0.06, tz = Math.min(1.9, h.s / 0.5), aus1 = t >= KLATSCH; void b;
  return <><Svg><Grund c={interpolateColors(t, [TAFEL, TAFEL + 0.28], [SAND, WAND])} />{t > RAUS && <g transform={`translate(0 ${n1(980 * ein((t - TAFEL) / 0.3))})`}><Um p={HM} q={[h.x, h.y]} z={tz}><FigH wer="du" o={DU1} t={t} x={X} y={Y} s={S} /></Um></g>}</Svg>
    <div style={{display: t >= TAFEL ? 'none' : undefined, position: 'absolute', left: 130, top: 810, width: 720, height: 1320, borderRadius: 84, background: K, transform: `translate(${n1(h.x - 490)}px, ${n1(h.y - 1470)}px) scale(${h.s.toFixed(4)}) rotate(${n1(3 * u + h.r)}deg)`}}><div style={{position: 'absolute', inset: 18, borderRadius: 68, overflow: 'hidden', background: '#2F332C'}}>{!aus1 && <WhatsAppChat w={684} h={1284} name="Schatz" avatar="aylin" status={!da && t > T(1, 2) - 0.1 ? 'schreibt' : 'online'} uhr="03:12" datum="" gross namePt={25} insel={false} versatz={-230} nachrichten={[{von: 'ich', text: 'Wo warst du gestern?', zeit: '03:09', gelesen: true}, {von: 'du', text: 'War doch nur einmal im Jahr.', zeit: '03:12', pop: t - NACHR > 1 ? undefined : t - NACHR}]} />}</div></div>
    <Svg><Texte t={t} c={K} z={[[390, 776, [['UND', T(1, 0) + 0.04], ['WENN', T(1, 1)], ['DEINE', T(1, 2)]], FREMD - 0.16], [630, 776, [['Freundin', T(1, 3), 's', R]], FREMD - 0.16], [560, 780, [['fremdgeht,', FREMD, 's', R]], HEULST - 0.12], [400, 640, [['HEULST', HEULST], ['DU', T(1, 10)]], KOMM - 0.12], [640, 480, [['rum.', T(1, 11), 's', R]], KOMM - 0.12], [400, 776, [['UND', KOMM], ['KOMM', T(2, 1)], ['MIR', T(2, 2)]], KLATSCH + 0.16], [590, 700, [['NICHT', T(2, 3)], ['MIT', T(2, 4)]], KLATSCH + 0.16]]} />
      {t >= KLATSCH - 0.2 && <KarteT t={t} />}<Knall d={t - BUMM} x={BO[0]} y={BO[1]} /></Svg></>; };
/** Die Karte TRADITION fliegt aus dem Fächer auf das Handy und wandert mit der Tafel */
const KarteT: React.FC<{t: number}> = ({t}) => { const v = seg(t, KLATSCH - 0.2, KLATSCH, ein), u = seg(t, TAFEL, TAFEL_E, weich), k = t > KLATSCH ? 0.09 * Math.exp(-(t - KLATSCH) * 12) * Math.cos((t - KLATSCH) * 34) : 0, r = t < BRUCH ? 0 : aus((t - BRUCH) / 0.16); return <Karte art="tradition" x={mix(mix(480, HM[0], v), 490, u)} y={mix(mix(2200, HM[1], v), 1030, u)} s={mix(mix(0.36, 0.84, v), 0.76, u) * (1 + k)} dreh={mix(mix(-26, -4, v), 2, u)} riss={r} />; };

// ---------- 2: Schulzimmer ----------
const Szene2: React.FC<{t: number; teil?: 'oben'}> = ({t, teil}) => { const u = seg(t, TAFEL, TAFEL_E, weich), l = tafelLage(u, {x: HM[0], y: HM[1], b: 324, h: 624}), z = 1 + 0.09 * seg(t, SCHLAGEN - 0.1, BRUCH, weich), r = t < BRUCH ? 0 : aus((t - BRUCH) / 0.16), b = T(2, 8) - 0.14;
  return <Svg><Um p={[540, 1300]} z={z}>{t >= TAFEL + 0.29 && <g><rect x={-100} y={-100} width={1280} height={2120} fill={WAND} /><path d="M 0 1290 H 1080" stroke="#CFC6B5" strokeWidth={14} /><g transform={`translate(0 ${n1(700 * (1 - aus(cl((t - TAFEL - 0.29) / 0.36))))})`}><Pult rollt={seg(t, SCHLAGEN, SCHLAGEN + 0.5, aus)} bruch={r} /></g></g>}<Tafel {...l} u={u} />
      {u >= 1 && <g stroke="#6B7064" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8}><path d="M 110 890 h 120 M 110 940 h 86 M 850 1150 h 110 M 850 900 l 40 40 l 60 -70" /></g>}
      {teil ? r >= 0 && <Karte art="tradition" x={490} y={1030} s={0.76} dreh={2} riss={1} teil="oben" /> : <KarteT t={t} />}</Um>
    <Texte t={t} c={K} z={[[370, 560, [['KINDER', T(2, 6)]], b], [630, 776, [['schlagen', T(2, 7), 's', R]], b], [400, 776, [['WAR', T(2, 8)], ['AUCH', T(2, 9)], ['MAL', T(2, 10)]], FALL], [660, 776, [['Tradition.', T(2, 11), 's', R]], FALL]]} /></Svg>; };

/** Übergang: mit der Karte reißt das ganze Bild. Obere und untere Hälfte klappen weg, dazwischen liegt die nächste Szene */
const ZACK: [number, number][] = Array.from({length: 25}, (_, i) => [-120 + i * 55, 1046 + (i - 12) * 5 + (i % 2 ? 24 : -20) + 13 * Math.sin(i * 2.7)]);
const Riss: React.FC<{u: number; children: React.ReactNode}> = ({u, children}) => { const z = ZACK.map((q) => q.map(n1).join(' ')).join(' L '), px = ZACK.map(([x, y]) => `${n1(x)}px ${n1(y)}px`).join(', ');
  return <>{([1, 0] as const).map((oben) => { const g = oben ? -1 : 1; return <AbsoluteFill key={oben} style={{transform: `translate(${n1(g * 160 * u)}px, ${n1(g * (oben ? 1330 : 1120) * u)}px) rotate(${n1(g * -9 * u)}deg)`, transformOrigin: '540px 1046px', filter: 'drop-shadow(0 0 22px rgba(27,25,22,.38))'}}>
    <AbsoluteFill style={{clipPath: oben ? `polygon(-120px -300px, 1200px -300px, ${[...ZACK].reverse().map(([x, y]) => `${n1(x)}px ${n1(y)}px`).join(', ')})` : `polygon(${px}, 1200px 2300px, -120px 2300px)`}}>{children}</AbsoluteFill><Svg><path d={`M ${z}`} fill="none" stroke={K} strokeWidth={30} strokeLinejoin="round" /><path d={`M ${z}`} fill="none" stroke="#FBF9F4" strokeWidth={19} strokeLinejoin="round" /></Svg></AbsoluteFill>; })}</>; };

// ---------- 3: Gesicht, Folgen ----------
const X3 = 400, Y3 = 2110, S3 = 1.78, K3: [number, number] = [n1(400 + (150 + 14 + 34) * 1.78), n1(2110 - (452 - 4 + 146) * 1.78)];
const DU3: Rolle = {k: 5, ...LEERL, r: [{t: -9, a: 'ruhe'}, {t: SPASS - 0.42, a: 'schildHoch', dx: 14, dy: 4, d: 0.42}], x: [[-9, 0.5], [FALL_E + 0.1, 0, 0.5], [SPASS - 0.3, 0.3, 0.5]], y: [[-9, -0.9], [FALL_E - 0.1, 0.6, 0.5], [FALL_E + 0.4, 0, 0.4], [T(3, 2) - 0.1, -0.5, 0.4], [T(3, 5), 0, 0.4]], blink: [T(3, 5) + 0.05], miene: [[-9, 'ertappt'], [T(3, 1), 'genervt', 0.4], [T(3, 5), 'ertappt', 0.2], [SPASS - 0.35, 'lacht', 0.35]]};
const Szene3: React.FC<{t: number}> = ({t}) => { const b = T(3, 2) - 0.14, b2 = SPASS - 0.2, um = seg(t, WENDE, WENDE + 0.3, weich); return <Svg><Grund c={P} /><Um p={[490, 1500]} z={1 + 0.04 * seg(t, FALL_E, WENDE, lin) + 0.14 * (1 - seg(t, FALL, FALL_E + 0.12, aus))}><FigH wer="du" o={DU3} t={t} x={X3} y={Y3} s={S3} /></Um>
    <FolgenKarte t={t} an={KARTE1} tipp={TIPP1} weg={SPASS - 0.08} y={985} />
    <Texte t={t} c={K} z={[[470, 760, [['Folg', T(3, 0) + 0.04, 's', R], ['mir,', T(3, 1), 's', R]], b], [340, 700, [['WENN', T(3, 2)], ['DU', T(3, 3)], ['DIE', T(3, 4)]], b2], [560, 776, [['Wahrheit', T(3, 5), 's', R]], b2], [740, 776, [['VERTRÄGST.', T(3, 6)]], b2]]} />
    {t >= SPASS - 0.24 && <Karte art="spass" x={mix(500, K3[0], seg(t, SPASS - 0.24, SPASS, ein))} y={mix(2200, K3[1], seg(t, SPASS - 0.24, SPASS, ein))} s={mix(0.45, 1, seg(t, SPASS - 0.24, SPASS, ein)) * (1 + 0.07 * (t > SPASS ? Math.exp(-(t - SPASS) * 11) * Math.cos((t - SPASS) * 32) : 0))} dreh={mix(-24, 0, seg(t, SPASS - 0.24, SPASS, ein))} um={um} />}</Svg>; };

// ---------- 4a: Klinik ----------
const ZK = 480 / 200, ZF = 4.2, FM: [number, number] = [490, 1250];
const ARZT: Rolle = {k: 5, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'offen'}, {t: FENS - 0.05, a: 'ruhe', d: 0.45}], x: [[-9, 0], [FENS + 0.15, -0.35, 0.5], [FEIERN - 0.1, 0.45, 0.5]], y: [[-9, 0.4], [FENS + 0.15, 0.5, 0.5], [FEIERN - 0.1, 0.7, 0.5]], miene: [[-9, 'ernst'], [FENS + 0.1, 'muede', 0.4], [FEIERN - 0.05, 'traurig', 0.4]]};
/** Ein Fenster der Klinik von nah: er arbeitet, Partyhut und Glas stehen unbenutzt da, in der Scheibe spiegelt sich das Feuerwerk */
const FensterNah: React.FC<{t: number; dunkel: number}> = ({t, dunkel}) => { const [x, y] = ERSTES, o = seg(t, FENS, FENS + 0.16, lin), q = seg(t, FENS + 0.12, FENS + 0.5, aus); if (o <= 0) return null; return <g>
  <path fillRule="evenodd" d={`M -400 -400 H 1500 V 2500 H -400 Z M ${x - 75} ${y - 100} H ${x + 75} V ${y + 100} H ${x - 75} Z`} fill="#1B1916" opacity={+(0.985 * dunkel).toFixed(3)} />
  <g opacity={o}><clipPath id="fnah"><rect x={x - 75} y={y - 100} width={150} height={200} /></clipPath><g clipPath="url(#fnah)"><rect x={x - 75} y={y - 100} width={150} height={200} fill="#F2E7C9" /><rect x={x - 75} y={y + 34} width={150} height={80} fill="#DCCFAE" />
    <path d={`M ${x + 56} ${y + 100} V ${y - 66} h -17`} fill="none" stroke={K} strokeWidth={2.4} /><path d={`M ${x + 32} ${y - 66} h 14 v 24 q -7 7 -14 0 Z`} fill="#FBF9F4" stroke={K} strokeWidth={2.2} />
    <Fig wer="arzt" o={ARZT} t={t} x={x} y={y + 118} s={0.31} />
    {[[x - 48, y - 64, FENS + 0.3, 24], [x + 6, y - 82, FEIERN - 0.05, 20], [x + 54, y - 40, FEIERN + 0.2, 22]].map(([bx, by, b0, br], i) => { const d = (t - b0) / 0.9; if (d <= 0 || d >= 1) return null; const a = 1 - (1 - d) ** 3; return <g key={i} stroke="#C2862B" strokeLinecap="round" opacity={0.85 * Math.min(1, (1 - d) * 2.2)}>{Array.from({length: 12}, (_, k) => { const w = k * 0.5236, l = k % 2 ? 0.7 : 1; return <path key={k} d={`M ${bx + Math.cos(w) * br * a * 0.45 * l} ${by + Math.sin(w) * br * a * 0.45 * l} L ${bx + Math.cos(w) * br * a * l} ${by + Math.sin(w) * br * a * l + 3 * d}`} strokeWidth={k % 2 ? 1.5 : 2.1} />; })}</g>; })}
    <path d={`M ${x - 80} ${y + 88} H ${x + 80} V ${y + 104} H ${x - 80} Z`} fill="#CFC6B5" stroke={K} strokeWidth={2.4} />
    <g transform={`translate(${x - 50} ${n1((y + 88 + 40 * (1 - q)) * 10) / 10})`} stroke={K} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round"><path d="M -14 0 L 1 -37 L 15 0 Z" fill="#FBF9F4" /><path d="M -9.500 -11 L 11 -10 M -5 -22 L 7 -21" fill="none" /><circle cx={1} cy={-38} r={4.4} fill="#C2862B" /></g>
    <g transform={`translate(${x + 37} ${n1((y + 88 + 40 * (1 - q)) * 10) / 10})`} stroke={K} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round"><path d="M -5 -33 H 5 L 3.500 -13 Q 0 -9 -3.500 -13 Z" fill="#FBF9F4" /><path d="M -4.500 -26 H 4.500 L 3.500 -13 Q 0 -9 -3.500 -13 Z" fill="#E9C46A" stroke="none" /><path d="M 0 -10 V -1 M -5 0 H 5" /></g>
  </g><rect x={x - 75} y={y - 100} width={150} height={200} fill="none" stroke="#8E877C" strokeWidth={6} /></g></g>; };
const Szene4: React.FC<{t: number}> = ({t}) => { const v = seg(t, WEIT, WEIT_E, weich), nah = seg(t, FENS, FENS_E, weich), z = mix(mix(ZK, 1, v) * (1 + 0.03 * seg(t, WEIT_E, FENS, lin)), ZF, nah) * (1 + 0.03 * seg(t, FENS_E, FLUG, lin)), s = '1.000.000', dt = t - MIO, gr = Math.min(190, passt(s, 'g', 790)), b = FENS - 0.04, b1 = FLUG - 0.06;
  return <Svg><Um p={ERSTES} q={[mix(mix(K3[0], ERSTES[0], v), FM[0], nah), mix(mix(K3[1], ERSTES[1], v), FM[1], nah)]} z={z}><Klinik t={t} erst={LICHT} ab={WEIT + 0.1} /><FensterNah t={t} dunkel={nah} /></Um>
    {t >= MIO && t < b && <><text x={490} y={450} textAnchor="middle" fontFamily={F.sans} fontWeight={850} fontSize={n1(gr * (1 + 0.16 * Math.exp(-Math.max(0, dt) * 14)))} letterSpacing={-gr * 0.045} fill={P}>{s}</text></>}
    <Texte t={t} c={P} z={[[285, 200, [['RUND', MIO]], b], [585, 660, [['LEUTE', T(4, 5)], ['helfen', T(4, 6), 's', '#F2E7C9']], b], [708, 520, [['UND', T(4, 7)], ['retten', T(4, 8), 's', '#F2E7C9']], b], [350, 776, [['AN', T(4, 9) + 0.14], ['SILVESTER,', T(4, 10)]], b1], [480, 520, [['STATT', T(4, 11)], ['ZU', T(4, 12)]], b1], [680, 560, [['feiern.', T(4, 13), 's', '#F2E7C9']], b1]]} /></Svg>; };
const Quelle: React.FC<{t: number}> = ({t}) => <><Beleg y={756} dt={t - T(4, 5) - 0.1} c="#CFC6B5">19 % im Gesundheits- und Sozialwesen, ab 14 Uhr</Beleg><Beleg y={794} dt={t - T(4, 5) - 0.1} c="#CFC6B5">WSI 2025, Destatis 2026, eigene Hochrechnung</Beleg></>;

// ---------- 4b: Köln ----------
const HP: [number, number] = [170, 1160], HZ = 0.115;
const DU5: Rolle = {k: 3, ...LEERL, r: [{t: -9, a: 'ruhe'}, {t: DRAUF - 0.05, a: 'schulterz', dx: -20, d: 0.45}, {t: AUGE - 0.42, a: 'schildHoch', dx: 14, dy: 4, d: 0.42}], x: [[-9, -0.55], [DRAUF - 0.1, 0.1, 0.4], [AUGE - 0.3, 0.4, 0.4]], y: [[-9, 0.9], [DRAUF - 0.1, 0, 0.4]], miene: [[-9, 'ruhig'], [DRAUF - 0.05, 'grinst', 0.35], [AUGE - 0.2, 'stolz', 0.3]]};
const Szene5: React.FC<{t: number}> = ({t}) => { const v = seg(t, FLUG, FLUG_E, weich), z = Math.exp(mix(Math.log((ZF * 1.03) / HZ), 0, v)) * (1 + 0.03 * seg(t, FLUG_E, LID_Z, lin)), k = aus((t - KOMMT) / 0.55), b2 = KOMMT - 0.04, b3 = AUGE - 0.14;
  const x = mix(-420, 330, k), kf = seg(t, AUGE - 0.24, AUGE, ein), kx = 330 + (150 + 14 + 34) * 1.5, ky = Y - (452 - 4 + 146) * 1.5;
  return <Svg><Grund c={'#1B1916'} /><Um p={HP} q={[mix(FM[0], HP[0], v), mix(FM[1], HP[1], v)]} z={z}><Himmel t={t} r={[{t: WELLE + 0.1, x: 300, y: 930, r: 120, c: '#E3C98A'}, {t: WELLE + 0.4, x: 930, y: 890, r: 95, c: '#CFC6B5'}]} /><Koeln t={t} welle={seg(t, WELLE, WELLE + 0.7, aus)} wagen={seg(t, FLUG, AUGE, lin)} />
      <g transform={`translate(${HP[0]} ${HP[1]}) scale(${HZ}) translate(${-ERSTES[0]} ${-ERSTES[1]})`}><Klinik t={t} erst={LICHT} ab={WEIT + 0.1} himmel={false} /><FensterNah t={t} dunkel={1 - seg(t, FLUG, FLUG + 0.3, lin)} /></g></Um>
    {k > 0 && <><FigH wer="du" o={DU5} t={t} x={x} y={Y} s={S} />{kf > 0 && <Karte art="pass" x={mix(480, kx, kf)} y={mix(2200, ky, kf)} s={mix(0.4, 1, kf)} dreh={mix(-24, 0, kf)} lid={1 - seg(t, LID, LID_Z, ein)} />}</>}
    <Texte t={t} c={P} z={[[430, 560, [['DAS', T(4, 14)], ['IST', T(4, 15)]], b2], [700, 780, [['ganz', T(4, 16), 's', '#F2E7C9'], ['Köln.', T(4, 17), 's', '#F2E7C9']], b2], [400, 600, [['UND', T(4, 18) + 0.06], ['DU', T(4, 19), 'g', ROTH]], b3], [640, 790, [['scheißt', DRAUF, 's', ROTH], ['drauf.', T(4, 21), 's', ROTH]], b3]]} /></Svg>; };

// ---------- 5: Gehweg ----------
const REIHE: [Wer, Rolle['miene']][] = [['kumpel', [[-9, 'sorge']]], ['gastC', [[-9, 'traurig']]], ['nachbar', [[-9, 'ernst']]], ['tante', [[-9, 'traurig']]], ['gastA', [[-9, 'genervt']]], ['bruder', [[-9, 'sorge']]]];
const Szene6: React.FC<{t: number}> = ({t}) => { const vor = seg(t, ZWEITE, ZWEITE + 0.55, aus), dun = t >= STAND, b1 = T(5, 6) - 0.14, b2 = STAND - 0.14, H = 640, s = H / 1180;
  const mann = (i: number) => { const [wer, miene] = REIHE[i], g = i % 2 === 1, x = 150 + i * 136, f = 1560 + (g ? 46 * vor : 0), o: Rolle = {k: i, l: [{t: -9, a: 'seite'}], r: i === 1 ? [{t: -9, a: 'tuete', dx: 6}] : i === 3 ? [{t: -9, a: 'tuete', dx: 6}] : [{t: -9, a: 'seite'}], x: [[-9, i < 3 ? 0.3 : -0.3], [DANEBEN, 0, 0.4]], miene, y: [[-9, 0.2], [ZWEITE + 0.1, -0.1, 0.4]]}, h = H * (g ? 1 + 0.06 * vor : 1), ss = h / 1180;
    return <g key={i} style={!g && dun ? SCHATTEN : undefined}><ellipse cx={x} cy={f + 4} rx={78} ry={11} fill={K} opacity={0.14} /><Ganz wer={wer} o={o} t={t} x={x} fuss={f} h={h} hose={['#5A5348', '#6E675C', '#4A443B'][i % 3]} halt={{r: i === 1 ? <Likoer /> : i === 3 ? <Handy dreh={8} /> : undefined}} /><AmKopf wer={wer} o={o} t={t} x={x} y={f - 680 * ss} s={ss} gesicht><g transform={`translate(${i % 3 === 0 ? 34 : -34} -2)`}><Klappe b={56} band={i % 3 === 0 ? [-118, -46, 46, -22] : [-46, -22, 118, -46]} /></g></AmKopf></g>; };
  void s;
  return <Svg><Grund c={P} /><g opacity={0.55}><Haeuser tag dx={120} y={1500} /></g><rect y={1500} width={1080} height={500} fill="#CFC6B5" /><path d="M 0 1640 H 1080" stroke={G1} strokeWidth={8} /><Um p={[490, 1300]} z={1 + 0.045 * seg(t, LID_Z, SIEGEL, lin)}>{[0, 2, 4, 1, 3, 5].map(mann)}</Um>
    <Texte t={t} c={K} z={[[350, 740, [['ETWA', T(5, 3) + 0.06], ['JEDER', T(5, 4)]], b1], [620, 760, [['zweite', T(5, 5), 's', R]], b1], [400, 560, [['AUGEN-', T(5, 6)]], b2], [570, 776, [['VERLETZTE', T(5, 6) + 0.22]], b2], [380, 776, [['STAND', T(5, 7)], ['NUR', T(5, 8)]], SIEGEL], [650, 776, [['daneben.', DANEBEN, 's', R]], SIEGEL]]} />
    <Beleg y={782} dt={t - T(5, 5) - 0.2}>Augenkliniken Deutschland und Niederlande, 2008–2023</Beleg></Svg>; };

// ---------- 6: Firma ----------
const X7 = 196, S7 = 1.34, K7: [number, number] = [n1(196 + (150 + 20 + 34) * 1.34), n1(2010 - (452 - 4 + 146) * 1.34)], SG: [number, number] = [K7[0], K7[1] - 84 * 0.86], CH: [number, number] = [780, 1478];
const DU7: Rolle = {k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'schildHoch', dx: 14, dy: 4}, {t: GELD + 0.1, a: 'tuete', dy: 60, d: 0.7}, {t: DIR - 0.05, a: 'offen', dy: 20, d: 0.45}], x: [[-9, 0.4], [GELD, 0.85, 0.5], [DIR, 0.2, 0.4]], y: [[-9, 0], [GELD + 0.2, 0.5, 0.5], [DIR, 0.6, 0.4]], miene: [[-9, 'stolz'], [GELD + 0.15, 'ertappt', 0.3], [DIR, 'sorge', 0.3]]};
const CHEF: Rolle = {k: 4, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, -0.7], [T(6, 5), -0.3, 0.5]], y: [[-9, 0.1]], miene: [[-9, 'ruhig'], [GELD + 0.05, 'grinst', 0.4], [T(6, 5), 'lacht', 0.5]]};
const Szene7: React.FC<{t: number}> = ({t}) => { const kf = seg(t, GELD + 0.12, GELD + 0.62, ein), kipp = seg(t, MUENZE, MUENZE + 0.3, weich), f = seg(t, MUENZE + 0.24, GELD + 0.36, lin), an = t >= GELD + 0.36, b = T(6, 5) - 0.14;
  return <Svg><Grund c={SAND} /><rect y={1640} width={1080} height={400} fill="#CFC6B5" /><Um p={[540, 1400]} z={1 + 0.04 * seg(t, SIEGEL_E, BLATT, lin)}>
    <g transform="translate(782 985) scale(.76)"><rect x={-150} y={-52} width={300} height={104} rx={12} fill={K} /><text y={26} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={74} letterSpacing={2} fill={P}>FIRMA</text></g>
    <Fig wer="lehrer" o={CHEF} t={t} x={780} y={1726} s={1.24} /><Tisch x={780} y={1500} b={520} />
    <FigH wer="du" o={DU7} t={t} x={X7} y={2010} s={S7} />
    {kf < 1 && <Karte art="erlaubt" x={K7[0] - 40 * kf} y={K7[1] + 1100 * kf} s={0.86} dreh={34 * kf} />}
    <Strom t={t} ab={GELD + 0.3} a={[300, 1870]} b={CH} hoch={60} />
    {t >= MUENZE && !an && <Muenze x={mix(SG[0], CH[0], f)} y={mix(SG[1], CH[1] + 12, f) - 4 * 60 * f * (1 - f)} r={mix(94 * 0.86, 37, f)} kipp={kipp} dreh={360 * f} />}</Um>
    <Texte t={t} c={K} z={[[330, 360, [['UND', T(6, 2) + 0.1]], b], [560, 776, [['geldgeile', T(6, 3), 's', R]], b], [735, 640, [['FIRMEN', T(6, 4)]], b], [400, 776, [['VERDIENEN', T(6, 5)]], BLATT + 0.1], [700, 700, [['an', T(6, 6), 's', R], ['dir.', T(6, 7), 's', R]], BLATT + 0.1]]} /></Svg>; };

// ---------- 7: zwei Kalender ----------
const FB = 372, FH = 640, FY = 1180, SO: [number, number] = [392, 968];
const Bild: React.FC<{x: number; t: number; knall: number; nacht: boolean; wer: Wer}> = ({x, t, knall, nacht, wer}) => { const d = t - knall, o: Rolle = {k: 2, l: [{t: -9, a: 'seite'}, {t: 0.12, a: 'hoch', dy: 90, d: 0.4}], r: [{t: -9, a: 'seite'}, {t: 0.12, a: 'hoch', dy: 90, d: 0.4}], x: [[-9, 0.5], [0.1, 0, 0.3]], miene: [[-9, 'froh'], [0.05, 'lacht', 0.2]]};
  return <Rahmen x={x} y={FY} b={FB} h={FH} hg={nacht ? '#2B2822' : '#F6EBD0'} rand={14}>{nacht && <><Himmel t={t} r={[{t: knall + 0.1, x: x + 96, y: 990, r: 70, c: '#DDD3C2'}]} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={x - 150 + i * 73} cy={930 + ((i * 47) % 90)} r={4} fill="#CFC6B5" />)}</>}<rect x={x - 200} y={1420} width={400} height={100} fill={nacht ? '#4A443B' : '#CFC9A8'} /><path d={`M ${x - 200} 1420 H ${x + 200}`} stroke={K} strokeWidth={6} />
    <Ganz wer={wer} o={o} t={d} x={x - 44} fuss={1452} h={450} /><Knaller x={x + 122} y={1470} s={0.46} t={t} rest={d > 0} />{d > 0 && d < 0.5 && <path d={stern(x + 128, 1410, 26 + 90 * aus(d / 0.18), 12, 0.6, 0.2)} fill={P} stroke={K} strokeWidth={7} opacity={1 - seg(d, 0.3, 0.5, lin)} />}</Rahmen>; };
const Kopf: React.FC<{x: number; s: string}> = ({x, s}) => <g><rect x={x - 130} y={806} width={260} height={74} rx={12} fill={K} /><text x={x} y={862} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={58} letterSpacing={-1} fill={P}>{s}</text></g>;
const Szene8: React.FC<{t: number}> = ({t}) => { const u = seg(t, DECK, DECK + 0.34, weich), xl = mix(280, 490, u), xr = mix(700, 490, u), k = seg(t, KLAPP, KLAPP + 0.36, weich), b1 = T(7, 4) - 0.14, b2 = KLAPP - 0.12, b3 = T(7, 9) - 0.14, b4 = DECK - 0.12;
  const pan = seg(t, KLAPP, KLAPP + 0.4, weich); return <Svg><Grund c={P} /><Um p={[mix(mix(280, 700, pan), 490, u), 1180]} q={[490, mix(1205, 1180, u)]} z={mix(1.4, 1.06, u) * (1 + 0.03 * seg(t, BLATT, KLAPP, lin) * (1 - pan) + 0.03 * seg(t, KLAPP + 0.4, DECK, lin) * (1 - u))}>
    <g><Bild x={xl} t={t} knall={KNALL1} nacht={false} wer="duGrau" /><g transform={`translate(${n1(xl - 280 + SO[0])} ${SO[1]})`} stroke={K} strokeWidth={6} strokeLinecap="round">{Array.from({length: 10}, (_, i) => { const w = i * 0.6283 + t * 0.25, q = 50 + 20 * aus((t - BLATT_E) / 0.3); return t < BLATT_E ? null : <path key={i} d={`M ${n1(50 * Math.cos(w))} ${n1(50 * Math.sin(w))} L ${n1(q * Math.cos(w))} ${n1(q * Math.sin(w))}`} stroke="#C99A3A" strokeWidth={9} />; })}<circle r={38} fill="#F2C75C" /></g><Kopf x={xl} s="JULI" /></g>
    <g transform={`translate(${n1(xr)} 0) scale(${Math.max(0.02, Math.abs(Math.cos(Math.PI * k))).toFixed(3)} 1) translate(${n1(-xr)} 0)`}>{k < 0.5 ? <><Rahmen x={xr} y={FY} b={FB} h={FH} hg="#3B352D" rand={14}><path d={`M ${xr - 60} 1130 V 1090 A 60 60 0 0 1 ${xr + 60} 1090 V 1130`} fill="none" stroke="#8E877C" strokeWidth={20} /><rect x={xr - 88} y={1126} width={176} height={140} rx={18} fill="#8E877C" stroke={K} strokeWidth={8} /><path d={`M ${xr} 1180 v 36`} stroke={K} strokeWidth={18} strokeLinecap="round" /></Rahmen><Kopf x={xr} s="31.12." /></> : <><Bild x={xr} t={t} knall={KNALL2} nacht wer="du" /><Kopf x={xr} s="31.12." /></>}</g>
    <Stempel x={xl} y={1330} dt={t - ASO} text="ASOZIAL" gr={72} b={350} c={K} /><Stempel x={xr} y={mix(1330, 1330, u)} dt={t - TRAD} text="TRADITION" gr={64} b={372} /></Um>
    <Texte t={t} c={K} z={[[330, 776, [['BÖLLERT', T(7, 0) + 0.06], ['EINER', T(7, 1)]], b1], [560, 560, [['im', T(7, 2), 's'], ['Juli,', T(7, 3), 's']], b1], [560, 560, [['IST', T(7, 4)], ['ER', T(7, 5)]], b2], [340, 776, [['BÖLLERST', T(7, 7)]], b3], [580, 380, [['du,', T(7, 8), 's', R]], b3], [560, 560, [['IST', T(7, 9)], ['ES', T(7, 10)]], b4], [560, 700, [['DAS', T(7, 12)], ['IST', T(7, 13)]], DOPP - 0.2]]} />{t > DOPP - 0.17 && (() => { const w = seg(t, DOPP - 0.17, DOPP, ein); return <rect x={n1(mix(304, -60, w))} y={n1(mix(860, -60, w))} width={n1(mix(372, 1200, w))} height={n1(mix(640, 2040, w))} fill={R} opacity={Math.min(1, w * 9)} />; })()}</Svg>; };

// ---------- 8, 9: Rot, Dunkel ----------
const FU = 1540, HG = 780, SG9 = HG / 1180, HUEFTE = FU - 680 * SG9;
const DU9: Rolle = {k: 2, l: [{t: -9, a: 'vorn', dx: -20, dy: -10}, {t: TASCHE - 0.05, a: 'seite', dx: -8, d: 0.45}, {t: LEER, a: 'offen', dy: -120, dx: -8, d: 0.55}, {t: HELL + 9, a: 'seite'}], r: [{t: -9, a: 'seite'}, {t: TASCHE - 0.05, a: 'seite', dx: 8, dy: -10, d: 0.4}, {t: T(9, 3) - 0.18, a: 'krugRaus', dy: -70, d: 0.5}], x: [[-9, 0], [T(8, 2), -0.35, 0.5], [T(9, 2), 0.6, 0.5], [LEER + 0.1, -0.6, 0.5]], y: [[-9, 0], [T(8, 2), 0.9, 0.5], [T(9, 2), 0, 0.5], [LEER + 0.1, 0.1, 0.5]], miene: [[-9, 'ernst'], [T(8, 2), 'ertappt', 0.35], [T(9, 3) + 0.1, 'stolz', 0.4], [LEER + 0.15, 'ertappt', 0.35]]};
const Szene9: React.FC<{t: number}> = ({t}) => { const u = seg(t, DUNKEL, DUNKEL_E, sanft), v = seg(t, NAH, NAH_E, weich), z = mix(1, 2.2, v) * (1 + 0.04 * seg(t, NAH_E, HELL, lin)), kopf: [number, number] = [490, HUEFTE - 372 * SG9], an = aus((t - FLAMME) / 0.18), b1 = TASCHE - 0.14, b2 = T(9, 5) - 0.14;
  return <Svg><Grund c={TIEF} /><Um p={kopf} q={[mix(490, 480, v), mix(kopf[1], 1380, v)]} z={z}><circle cx={490} cy={1180} r={520} fill="#4A443B" /><ellipse cx={490} cy={FU + 6} rx={150} ry={16} fill={K} opacity={0.4} />{an > 0 && <circle cx={640} cy={930} r={n1(210 * an + 6 * Math.sin(t * 7))} fill="#F2E7C9" opacity={0.2} />}
      <Ganz wer="du" o={DU9} t={t} x={490} fuss={FU} h={HG} hose="#6E675C" halt={{r: t > T(9, 3) - 0.3 ? <Feuerzeug t={t} an={an} /> : undefined}} /></Um>
    {u < 1 && (() => { const zu = [490 - 92, HUEFTE - 206, 184, 226]; return <rect x={n1(mix(-60, zu[0], u))} y={n1(mix(-60, zu[1], u))} width={n1(mix(1200, zu[2], u))} height={n1(mix(2040, zu[3], u))} rx={n1(mix(0, 66, u))} fill={R} />; })()}
    <Texte t={t} c={P} z={[[370, 776, [['WARUM', T(8, 0) + 0.1], ['TUST', T(8, 1)]], b1], [650, 740, [['du', T(8, 2), 's', ROTH], ['das?', T(8, 3), 's', ROTH]], b1], [350, 776, [['WEIL', T(9, 0)], ['DU', T(9, 1)], ['EIN', T(9, 2)]], b2], [580, 776, [['Feuerzeug', T(9, 3), 's', ROTH]], b2], [740, 380, [['HAST.', T(9, 4)]], b2], [370, 700, [['UND', T(9, 5)], ['KEIN', T(9, 6)]], HELL + 0.1], [640, 776, [['Argument.', T(9, 7), 's', ROTH]], HELL + 0.1]]} /></Svg>; };
const RotSz: React.FC<{t: number}> = ({t}) => <Svg><Grund c={R} /><Um p={[490, 900]} z={1 + 0.05 * seg(t, DOPP, DUNKEL, lin)}><Texte t={t} c={P} z={[[800, 776, [['Doppel-', T(7, 14) - 0.02, 's']], DUNKEL - 0.02], [1080, 700, [['moral.', T(7, 14) + 0.16, 's']], DUNKEL - 0.02]]} /></Um></Svg>;

// ---------- 10, 11: wieder auf der Straße ----------
const LAGE: [number, number, number, number][] = [[96, 1650, -12, 0], [668, 1590, 7, 1], [800, 1690, -5, 2], [968, 1610, 12, 3]];
const WEGE = (['tradition', 'spass', 'pass', 'erlaubt'] as const).map((art, i) => ({art, ab: SAMMEL + i * 0.12, l: LAGE[i]}));
const UEBER = ENDE + 0.36, ZUEND = LT - 0.62;
const DU11: Rolle = {k: 2, l: [{t: -9, a: 'ruhe'}, {t: KNALL3, a: 'offen', dy: -60, d: 0.3}, {t: FREUND - 0.1, a: 'ruhe', d: 0.5}, {t: ENDE, a: 'gitter', dx: -44, dy: 20, d: 0.4}, {t: UEBER + 0.04, ...FZ, d: 0.5}], r: [{t: -9, a: 'krugRaus', dx: -40, dy: 20}, {t: STATT - 0.1, a: 'schildHoch', dx: 6, dy: 30, d: 0.5}, {t: ENDE, a: 'gitter', dx: -44, dy: 20, d: 0.4}, {t: UEBER + 0.04, a: 'ruhe', d: 0.4}, {t: ZIEHT - 0.05, a: 'schildHoch', dx: 14, dy: 4, d: 0.55}], x: [[-9, 0.4], [KNALL3 + 0.05, 0.75, 0.2], [SCHEIN + 0.2, -0.2, 0.5], [BLUMEN, 0.75, 0.4], [ENDE, -0.3, 0.45], [ZIEHT, 0.5, 0.45]], y: [[-9, 0], [KNALL3 + 0.05, 0.1, 0.2], [SCHEIN, -0.8, 0.45], [BLUMEN, -0.4, 0.4], [ENDE, 0.3, 0.45], [ZIEHT, 0, 0.4]], miene: [[-9, 'ertappt'], [KNALL3 + 0.03, 'lacht', 0.2], [STATT, 'ernst', 0.35], [BLUMEN + 0.1, 'ertappt', 0.35], [ZIEHT - 0.1, 'stolz', 0.45]]};
/** Geldschein, Mitte auf (0,0). kipp dreht ihn um die Längsachse */
const Schein: React.FC<{x: number; y: number; dreh: number; kipp: number; s?: number}> = ({x, y, dreh, kipp, s = 1}) => <g transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1(dreh)}) scale(${s} ${n1(s * 1000 * Math.max(0.14, Math.abs(kipp))) / 1000})`}><rect x={-92} y={-48} width={184} height={96} rx={8} fill={kipp > 0 ? '#FBF9F4' : '#DDD5C6'} stroke={K} strokeWidth={7} /><rect x={-76} y={-32} width={152} height={64} rx={4} fill="none" stroke="#A79F92" strokeWidth={4} />{kipp > 0 && <text y={20} textAnchor="middle" fontFamily={F.sans} fontWeight={850} fontSize={56} fill={R}>50</text>}</g>;
/** Der Böller steht bei (800,1604). Beim Knall fliegt das Geld heraus und segelt weg */
const Geldregen: React.FC<{d: number}> = ({d}) => d < 0 || d > 3.4 ? null : <g strokeLinejoin="round">{d < 0.5 && <><path d={stern(800, 1500, 90 + 330 * aus(d / 0.16), 14, 0.62, 0.15)} fill={R} stroke={K} strokeWidth={12} opacity={1 - seg(d, 0.24, 0.5, lin)} /><path d={stern(800, 1500, 40 + 170 * aus(d / 0.14), 12, 0.6, 0.4)} fill="#FBF9F4" stroke={K} strokeWidth={9} opacity={1 - seg(d, 0.18, 0.4, lin)} /></>}
  {Array.from({length: 11}, (_, i) => { const zx = 60 + ((i * 397) % 980), h = 330 + ((i * 211) % 230), u = 1 - Math.exp(-d * 4.2), fall = 330 * Math.max(0, d - 0.35) ** 1.35; return <Schein key={i} x={mix(800, zx, u) + 34 * Math.sin(d * 3 + i)} y={1500 - h * u + fall} dreh={i * 47 + 60 * u + 16 * Math.sin(d * 2.6 + i * 1.7)} kipp={Math.cos(d * (3.2 + (i % 4) * 0.5) + i)} s={0.62 + 0.4 * Math.min(1, d * 5) * (0.6 + ((i * 13) % 5) / 10)} />; })}</g>;
/** Der Strauß, den es nicht gibt: nur eine gestrichelte Linie in der Hand */
const Strauss: React.FC<{u: number; weg: number; s: number}> = ({u, weg, s}) => u <= 0 || weg >= 1 ? null : <g transform={`translate(${n1(20)} ${n1(-20 - 60 * weg)}) scale(${n1(1000 * s) / 1000})`} opacity={1 - weg} fill="none" stroke={K} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="20 16">
  {([[-74, -246, 52], [74, -252, 52], [0, -326, 58]] as const).map(([x, y, r], i) => { const v = aus(Math.min(1, Math.max(0, u * 1.7 - i * 0.22))); return <g key={i} transform={`translate(${x} ${y}) scale(${n1(1000 * v) / 1000}) rotate(${n1(-40 * (1 - v))})`}><path d={Array.from({length: 6}, (_, j) => { const w = j * 1.0472, q = r * 1.25; return `M ${n1(0.36 * r * Math.cos(w - 0.5))} ${n1(0.36 * r * Math.sin(w - 0.5))} C ${n1(q * 1.15 * Math.cos(w - 0.62))} ${n1(q * 1.15 * Math.sin(w - 0.62))} ${n1(q * 1.15 * Math.cos(w + 0.62))} ${n1(q * 1.15 * Math.sin(w + 0.62))} ${n1(0.36 * r * Math.cos(w + 0.5))} ${n1(0.36 * r * Math.sin(w + 0.5))}`; }).join(' ')} fill="#FBF9F4" fillOpacity={0.7} stroke={R} strokeWidth={8} strokeDasharray="13 9" /><circle r={r * 0.34} stroke={R} strokeWidth={7} strokeDasharray="8 6" /></g>; })}
  <path d="M -92 -178 L 92 -178 L 26 40 L -26 40 Z" fill="#FBF9F4" fillOpacity={0.55} opacity={Math.min(1, u * 2.4)} /><path d="M -40 -178 L 0 -20 M 40 -178 L 0 -20" opacity={Math.min(1, u * 2.4)} strokeWidth={6} /></g>;
const Szene11: React.FC<{t: number}> = ({t}) => { const w = t - LT, zieh = seg(t, ZIEHT + 0.1, ZIEHT + 0.42, aus), h = LT - 0.2;
  const schilder = WEGE.map(({art, ab, l}, i) => { const u = seg(t, ab, ab + 0.4, ein), g = l[0] < 490 ? -1 : 1; return u >= 1 ? null : <Karte key={art} art={art} x={l[0] + g * 900 * u} y={l[1] - 80 - 60 * u} s={0.5} dreh={l[2] + g * 50 * u} platt={i % 2 ? 0.7 : 0.62} riss={i === 0 ? 1 : 0} klappe={art === 'pass' ? 1 : 0} />; });
  const zoom = 1 + 0.045 * seg(t, HELL, ENDE, lin) * (1 - seg(t, ENDE, ENDE + 0.7, weich));
  return <Svg><Um p={[490, 1400]} z={zoom}><Strasse t={t} w={w} boeller={t < KNALL3 ? <Knaller x={800} y={1604} s={0.94} t={t} ab={0.97 * seg(t, HELL, KNALL3, lin)} /> : t < ENDE + 0.1 ? <ellipse cx={800} cy={1604} rx={n1(96 * aus((t - KNALL3) / 0.2))} ry={13} fill="#6E675C" opacity={0.55} /> : <Knaller x={800} y={n1(1604 - 700 * (1 - aus((t - ENDE - 0.1) / 0.4)))} s={0.94} t={t} />} />
    {schilder}<Geldregen d={t - KNALL3} />
    <FigH wer="du" o={DU11} t={t} w={w} x={X} y={Y} s={S} halt={{l: t >= UEBER ? <Feuerzeug t={w} an={aus((t - ZUEND) / 0.16)} /> : undefined, r: zieh > 0 ? <InHand s={S} k={mix(0.3, 1, zieh)}><Karte art="einmal" dreh={-20 * (1 - zieh)} /></InHand> : t < STATT + 0.12 ? <Feuerzeug t={t} an={0} s={mix(1, 0.05, seg(t, STATT - 0.06, STATT + 0.12, lin))} /> : t < UEBER ? <Strauss u={seg(t, BLUMEN - 0.1, BLUMEN + 0.42, lin)} weg={seg(t, ENDE - 0.05, ENDE + 0.25, lin)} s={0.68} /> : undefined}} /></Um>
    <Texte t={t} c={K} z={[[310, 330, [['DANN', T(10, 0)]], STATT - 0.1], [470, 776, [['VERBALLER', KNALL3 - 0.04]], STATT - 0.1], [620, 460, [['HALT', T(10, 2)], ['DEIN', T(10, 3)]], STATT - 0.1], [800, 740, [['Scheißgeld,', T(10, 4), 's', R]], STATT - 0.1], [330, 700, [['STATT', T(10, 5)], ['DEINER', T(10, 6)]], ENDE + 0.02], [530, 740, [['Freundin', T(10, 7), 's', R]], ENDE + 0.02], [690, 720, [['MAL', T(10, 8)], ['BLUMEN', T(10, 9)]], ENDE + 0.02], [840, 640, [['ZU', T(10, 10)], ['KAUFEN.', T(10, 11)]], ENDE + 0.02]]} />
    <Texte t={t} c={K} z={[[370, 700, [['UND', T(11, 0) + 0.1], ['BEVOR', T(11, 1)], ['DU', T(11, 2)]], HEIM], [494, 230, [['DAS', T(11, 3)]], HEIM], [680, 776, [['nächste', T(11, 4), 's', R], ['Mal', T(11, 5), 's', R]], HEIM], [810, 400, [['SAGST:', T(11, 6)]], HEIM + 0.06]]} />
    <FolgenKarte t={t} an={KARTE2} tipp={TIPP2} weg={ZIEHT + 0.1} y={985} />
    {t > HEIM && <><Plakette x={490} y={446 - 700 * (1 - aus((t - HEIM - 0.02) / 0.34))} />{<Texte t={t} c={K} z={[[712, 776, [['MIT', h], ['„ICH', h], ['BÖLLER', h], ['DOCH', h]], 99]]} />}</>}</Svg>; };

// ---------- Ablauf ----------
const Lider: React.FC<{u: number}> = ({u}) => { const o = mix(-260, 1000, u), k = 300; return <Svg><path d={`M -20 -20 H 1100 V ${n1(o - k * (1 - u))} Q 540 ${n1(o + k * (1 - u) * 0.1 - 1.2 * k * (1 - u) * 0.6)} -20 ${n1(o - k * (1 - u))} Z`} fill={K} /><path d={`M -20 1940 H 1100 V ${n1(1920 - o + k * (1 - u))} Q 540 ${n1(1920 - o + 0.62 * k * (1 - u))} -20 ${n1(1920 - o + k * (1 - u))} Z`} fill={K} /></Svg>; };
const Welt: React.FC = () => { const t = useCurrentFrame() / FPS;
  if (t < CHAT) return <Szene0 t={t} />;
  if (t < TAFEL + 0.31) { const z = 1 + 0.04 * seg(t, RAUS_E - 0.1, TAFEL, lin) * (1 - seg(t, TAFEL, TAFEL + 0.3, weich)); const d = t - BUMM, w = 26 * Math.exp(-d * 9); return <AbsoluteFill style={{transform: `translate(${n1(w * Math.sin(d * 70))}px, ${n1(w * Math.cos(d * 58))}px) scale(${(z + 0.05 * Math.exp(-d * 9)).toFixed(5)})`, transformOrigin: '490px 1100px'}}><Szene1 t={t} />{t >= TAFEL && <AbsoluteFill><Szene2 t={t} /></AbsoluteFill>}</AbsoluteFill>; }
  if (t < FALL) return <Szene2 t={t} />;
  if (t < WENDE + 0.15) return <><Szene3 t={t} />{t < FALL_E && <Riss u={seg(t, FALL, FALL_E, (x) => 0.55 * ein(x) + 0.45 * weich(x))}><Szene2 t={t} /></Riss>}</>;
  if (t < FLUG) { const u = seg(t, WENDE + 0.17, WENDE_E, weich), b = 170 + 1000 * u, h = 240 + 1300 * u, or = `${K3[0]}px ${K3[1]}px`; return <>{u < 1 && <AbsoluteFill style={{transform: `scale(${(1 + 0.55 * u).toFixed(4)})`, transformOrigin: or}}><Szene3 t={t} /></AbsoluteFill>}<AbsoluteFill style={{clipPath: u < 1 ? `inset(${n1(Math.max(0, K3[1] - h))}px ${n1(Math.max(0, 1080 - K3[0] - b))}px ${n1(Math.max(0, 1920 - K3[1] - h))}px ${n1(Math.max(0, K3[0] - b))}px round ${n1(26 * (1 - u))}px)` : undefined, display: u > 0 ? undefined : 'none'}}><Szene4 t={t} /></AbsoluteFill>{u >= 1 && t < FENS + 0.1 && <Svg><g opacity={1 - seg(t, FENS, FENS + 0.1, lin)}><Quelle t={t} /></g></Svg>}</>; }
  if (t < LID_Z) return <><Szene5 t={t} />{t >= LID && <Lider u={seg(t, LID, LID_Z, ein)} />}</>;
  if (t < SIEGEL_V) { const u = seg(t, SIEGEL + 0.02, SIEGEL_V, ein); return <><Szene6 t={t} />{t < LID_A && <Lider u={1 - seg(t, LID_Z, LID_A, aus)} />}{u > 0 && <Svg><Muenze x={mix(490, 540, u)} y={mix(-260, 960, Math.min(1, u * 1.6))} r={mix(150, 1750, u)} kipp={0} /></Svg>}</>; }
  if (t < BLATT) { const u = seg(t, SIEGEL_V, SIEGEL_E, aus); return <><Szene7 t={t} />{t < SIEGEL_E && <Svg><Muenze x={mix(540, SG[0], u)} y={mix(960, SG[1], u)} r={mix(1750, 94 * 0.86, u)} kipp={0} /></Svg>}</>; }
  if (t < DOPP) { const x = mix(-1260, 2340, seg(t, BLATT, BLATT_E, (v) => 0.5 * v + 0.5 * weich(v))); return t >= BLATT_E ? <Szene8 t={t} /> : <><Szene7 t={t} /><AbsoluteFill style={{clipPath: `inset(0 ${n1(Math.max(0, 1080 - x))}px 0 0)`}}><Szene8 t={t} /></AbsoluteFill><Svg><Muenze x={x} y={960} r={1130} dreh={(x / 1130) * 57.3} /></Svg></>; }
  if (t < DUNKEL) return <RotSz t={t} />;
  if (t < HELL) return <Szene9 t={t} />;
  if (t < HELL_E) { const u = seg(t, HELL, HELL_E, sanft); return <><Szene9 t={t} /><AbsoluteFill style={{clipPath: `circle(${n1(mix(30, 1900, u))}px at 752px 1290px)`}}><Szene11 t={t} /></AbsoluteFill></>; }
  return <Szene11 t={t} />; };

export const Boeller60: React.FC = () => { const t = useCurrentFrame() / FPS, blur = BLUR.some(([a, b]) => t >= a && t < b);
  return <AbsoluteFill style={{background: P}}><Edel.Provider value><Weichzug an={blur} n={16}><Welt /></Weichzug></Edel.Provider><Korn /><Audio src={staticFile('ep-boeller/mix.wav')} /></AbsoluteFill>; };
export const BOELLER60_ZEITEN = {FRESSE, MIT, TROTZ, REIN, BUMM, CHAT, NACHR, RAUS, FREMD, HEULST, KOMM, KLATSCH, TAFEL, SCHLAGEN, BRUCH, FALL, KARTE1, TIPP1, SPASS, WENDE, LICHT, MIO, WEIT, FENS, FLUG, FEIERN, WELLE, KOMMT, DRAUF, AUGE, LID, LID_Z, ZWEITE, STAND, DANEBEN, SIEGEL, SIEGEL_V, SIEGEL_E, MUENZE, GELD, DIR, BLATT, KNALL1, ASO, KLAPP, KNALL2, TRAD, DECK, DOPP, DUNKEL, TASCHE, NAH, FLAMME, LEER, HELL, KNALL3, SCHEIN, STATT, FREUND, BLUMEN, ENDE, KARTE2, TIPP2, SAMMEL, ZIEHT, UEBER, ZUEND, HEIM, LT};
export const CoverBoeller60: React.FC = () => <Edel.Provider value><AbsoluteFill><Svg><Grund c={P} /><text x={540} y={318} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={36} letterSpacing={10} fill="#8E877C">PSYCHO-FALLE #18</text>
  <Zeile t={9} x={540} y={530} gr={215} max={840} c={K} w={[['DU', 0, 'g', R], ['HAST', 0]]} /><path d="M 136 566 C 210 552 290 552 366 558" fill="none" stroke={R} strokeWidth={14} strokeLinecap="round" /><Zeile t={9} x={540} y={742} gr={185} max={840} c={K} w={[['kein', 0, 's']]} /><Zeile t={9} x={540} y={945} gr={passt('Argument.', 's', 850)} max={860} c={K} w={[['Argument.', 0, 's']]} />
  <circle cx={840} cy={1190} r={190} fill="#F6EBD0" /><FigH wer="duHell" o={{k: 2, l: [{t: -9, a: 'offen', dy: -120}], r: [{t: -9, a: 'krugRaus', dy: -70}], x: [[-9, 0]], miene: [[-9, 'ertappt']]}} t={1.1} x={540} y={1990} s={1.62} halt={{r: <Feuerzeug t={1} an={1} />}} /></Svg></AbsoluteFill></Edel.Provider>;
