// Paket 49 "Ich nehm keine Drogen.", Psycho-Falle #16, neue Fassung (27.12.2026). Schnitt "Wortbild", ruhige Figuren.
// Leitmotiv: das Schild "PROBLEM". Du klebst es dem Kiffer auf, Papa und Oma bekommen das Gegenteil. Szenenplan: public/ep-drogen/storyboard.md
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-drogen/timeline.json';
import MUNDWEG from '../public/ep-drogen/mund.json';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel} from './components/Figuren2D';
import type {Rolle} from './components/Figuren2D';
import {Zeile, passt} from './components/Wortbild';
import {Himmel} from './components/BoellerWelt';
import {Aufkleber, BierInnen} from './components/SilvesterWelt';
import type {Rakete} from './components/SilvesterWelt';
import {GRUEN, Bier, Gelaender, Chips, Likoer, Rahmen, Klebt, Feld, Joint, Suff, Leere, RoteAugen} from './components/KifferWelt';
import {WhatsAppChat} from './components/AppEcht';
import {AmKopf} from './components/DoppelWelt';
import {Weichzug} from './components/Uebergaenge';
import {Svg, Grund, Um, FigH, FolgenKarte, Korn, sprecher, n1, weich, lin} from './components/Wortbuehne';
import type {Wd} from './components/Wortbuehne';
import {cl, mix, aus, ein, sanft, seg} from './components/Kamera';

const {papier: P, tusche: K, rot: R} = SW, SAND = '#DDD5C6', GELB = '#E8A33D', TIEF = '#2B2822', ROTH = '#E4574C', WAND = '#E3DACA', HGRUEN = '#D3D7BB';
const WORDS = tl.words as Wd[], FPS = 30, L = (z: number) => WORDS.filter((w) => w.line === z), T = (z: number, i: number) => L(z)[i].start, A = (z: number) => L(z)[0].start, EN = (z: number) => L(z)[L(z).length - 1].end;
export const DROGEN49_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LT = (DROGEN49_FRAMES - 1) / FPS, fr = (s: number) => Math.round(s * FPS) / FPS, auf = (s: number) => Math.floor(s * FPS) / FPS, spricht = sprecher(MUNDWEG as number[]);
// ---------- Zeitplan ----------
const FRESSE = auf(T(0, 2)), MIT = auf(T(0, 3)), SCHWAPP = T(0, 7);
const BALK = fr(A(1) - 0.3), BALK_E = BALK + 0.5, LEER = [T(1, 1), T(1, 1) + 0.16, T(1, 1) + 0.32], VIER = T(1, 2), APFEL = auf(T(1, 5) + 0.06);
const KOMMT = fr(A(2) - 0.26), PROB = auf(T(2, 7) + 0.1), CHIPS = auf(T(3, 3)), EX = auf(T(3, 4) - 0.12), EX_E = A(4) + 0.02, EXN = [EX + 0.16, EX + 0.5, T(3, 7) + 0.02];
const KARTE1 = T(4, 0) + 0.14, TIPP1 = T(4, 2) - 0.02;
const ZOOM = fr(A(5) - 0.34), ZOOM_E = ZOOM + 0.5, EINER = T(5, 6) - 0.16, TOD = T(5, 6) + 0.38, TOD_E = T(5, 7) + 0.6, TAG = T(5, 8);
const ABFL = fr(A(6) - 0.32), ABFL_E = ABFL + 0.5, PROB2 = auf(T(6, 6));
const DOPP = auf(T(6, 7) - 0.03), WORT = T(6, 9), NACHT = fr(A(7) - 0.04), HELL = fr(A(8) - 0.12), HELL_E = HELL + 0.5;
const NORM = auf(T(8, 2) + 0.06), PAPA = T(8, 4) - 0.1, OMA = T(8, 8) - 0.1, KEIN1 = auf(T(9, 4)), KEIN2 = KEIN1 + 0.2, FREMD = fr(A(10) - 0.3), FREMD_E = FREMD + 0.5, SUCHT = auf(T(10, 8) - 0.02);
const NAH = fr(A(11) - 0.3), NAH_E = NAH + 0.5, GRINS = T(11, 6), UNGES = auf(T(11, 9));
const WAHL = fr(A(12) - 0.32), WAHL_E = WAHL + 0.5, FELDA = T(12, 3) - 0.02, BEK = T(12, 4), BES = T(12, 6);
const ENDE = fr(A(13) - 0.06), KARTE = ENDE + 0.12, TIPP = T(13, 3), HEIM = LT - 0.42;
const BLUR: [number, number][] = [[BALK, BALK_E], [ZOOM, ZOOM_E], [ABFL, ABFL_E], [HELL, HELL_E], [FREMD, FREMD_E], [NAH, NAH_E], [WAHL, WAHL_E], [ENDE, ENDE + 0.4]];

// ---------- Grundstellung ----------
const X = 330, Y = 2010, S = 1.72, DX = 262, DY = 2004, DS = 1.36, KX = 778, KS = 1.3;
const HAND = {l: [{t: -9, a: 'gitter' as const, dx: -54}]}, TIEFER = {l: [{t: -9, a: 'gitter' as const, dx: -54, dy: 38}]}, RU = {r: [{t: -9, a: 'ruhe' as const}]}, TUETE = {r: [{t: -9, a: 'tuete' as const}], l: [{t: -9, a: 'ruhe' as const}]};
const G1 = passt('„ICH NEHM KEINE', 'g', 776), G2 = passt('Drogen.“', 's', 776);
const Satz: React.FC<{t: number; c: string; z: number[]}> = ({t, c, z}) => <><Zeile t={t} y={440} gr={G1} c={c} w={[['„ICH', z[0]], ['NEHM', z[1]], ['KEINE', z[2]]]} /><Zeile t={t} y={710} gr={G2} c={c} w={[['Drogen.“', z[3], 's']]} /></>;
/** Der ganze Vorwurf, steht im ersten und im letzten Bild */
const Ganz: React.FC<{t: number; an: number}> = ({t, an}) => <><Zeile t={t} y={330} gr={passt('HALT DEINE', 'g', 480)} c={K} w={[['HALT', an], ['DEINE', an]]} /><Zeile t={t} y={500} gr={passt('Fresse', 's', 500)} c={K} w={[['Fresse', an, 's', R]]} /><Zeile t={t} y={650} gr={passt('MIT „ICH NEHM KEINE', 'g', 790)} c={K} w={[['MIT', an], ['„ICH', an], ['NEHM', an], ['KEINE', an]]} /><Zeile t={t} y={860} gr={passt('Drogen.“', 's', 700)} c={K} w={[['Drogen.“', an, 's']]} /></>;
const Apfel: React.FC<{t: number}> = ({t}) => { const d = t - APFEL; return d < 0 ? null : <g transform={`translate(-6 -18) rotate(-7) scale(${n1((0.6 + 0.35 * Math.exp(-d * 16)) * 100) / 100})`}><Aufkleber kopf="100 %" wort="APFELSAFT" /></g>; };
/** mit: Joint, Rauch und rote Augen (Wunsch des Nutzers) */
const MitJoint = React.createContext(false);
const Kiffer: React.FC<{o: Rolle; t: number; w?: number; x: number; y: number; s: number; halt?: {l?: React.ReactNode; r?: React.ReactNode}}> = (p) => { const mit = React.useContext(MitJoint); return <><FigH wer="kiffer" {...p} />{<AmKopf wer="kiffer" o={p.o} t={p.t} w={p.w} x={p.x} y={p.y} s={p.s} gesicht>{mit ? <Joint t={p.w ?? p.t} /> : <RoteAugen />}</AmKopf>}</>; };
/** du, angetrunken: rote Nase und Wangen */
const Du: React.FC<{o: Rolle; t: number; w?: number; x: number; y: number; s: number; m?: number; halt?: {l?: React.ReactNode; r?: React.ReactNode}}> = (p) => <><FigH wer="du" {...p} /><AmKopf wer="du" o={p.o} t={p.t} w={p.w} x={p.x} y={p.y} s={p.s} gesicht><Suff t={p.w ?? p.t} /></AmKopf></>;
const Problem: React.FC = () => <Aufkleber kopf="ER HAT EIN" wort="PROBLEM" />;
const SCHATTEN = {filter: 'grayscale(1) brightness(0.2) contrast(1.25)'};
// ---------- Rollen: eine Geste je Satz ----------
const DU0: Rolle = {k: 2, ...TIEFER, r: [{t: -9, a: 'deutet'}, {t: BALK + 0.1, a: 'ruhe', d: 0.7}], x: [[-9, 0.6], [T(0, 4), -0.1, 0.4]], y: [[-9, 0]], miene: [[-9, 'genervt'], [T(0, 4) - 0.1, 'stolz', 0.3]]};
const KI0: Rolle = {k: 5, ...TUETE, x: [[-9, -0.6], [SCHWAPP, -0.8, 0.4]], miene: [[-9, 'muedefroh'], [SCHWAPP, 'ertappt', 0.25]]};
const DU1: Rolle = {k: 2, l: [{t: -9, a: 'gitter', dx: -54, dy: 38}, {t: T(1, 4) - 0.2, a: 'gitter', dx: -185, dy: -112, d: 0.4}, {t: T(2, 2), a: 'gitter', dx: -54, d: 0.7}], r: [{t: -9, a: 'deutet'}, {t: BALK + 0.1, a: 'ruhe', d: 0.7}, {t: PROB - 0.52, a: 'klebt', dx: 6, dy: -322, d: 0.5}, {t: PROB + 0.2, a: 'ruhe', d: 0.8}], x: [[-9, 0.1], [T(1, 1) - 0.1, 0.55, 0.5], [EX - 0.1, 0, 0.5], [T(4, 2), 0, 0.5]], y: [[-9, 0], [A(1), -0.6, 0.5], [T(1, 1) - 0.1, 0.2, 0.5], [A(2), 0, 0.5]], miene: [[-9, 'stolz'], [A(1), 'froh', 0.4], [APFEL, 'ertappt', 0.15], [A(2) + 0.1, 'genervt', 0.35], [PROB + 0.2, 'stolz', 0.4], [EX, 'ertappt', 0.2], [T(4, 5), 'ruhig', 0.5]]};
const KI1: Rolle = {k: 5, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'tuete'}, {t: CHIPS - 0.3, a: 'tuete', dx: -40, dy: -96, d: 0.4}, {t: EX_E, a: 'tuete', d: 0.6}], x: [[-9, -0.8], [T(1, 2), 0.2, 0.5], [T(2, 4), -0.75, 0.45], [T(3, 1), 0.3, 0.45], [EX_E, -0.6, 0.5]], y: [[-9, 0], [PROB + 0.12, -0.9, 0.35], [T(3, 0), 0.8, 0.4], [EX_E, 0, 0.4]], miene: [[-9, 'ertappt'], [T(1, 5) + 0.1, 'muedefroh', 0.3], [PROB, 'ertappt', 0.2], [T(3, 0), 'muedefroh', 0.3]]};
const KI6: Rolle = {k: 3, r: [{t: -9, a: 'tuete'}], l: [{t: -9, a: 'ruhe'}, {t: T(6, 2), a: 'schulterz', d: 0.6}, {t: DOPP + 9, a: 'ruhe'}], x: [[-9, 0], [T(6, 2), -0.2, 0.5]], y: [[-9, -0.8], [T(6, 2) - 0.1, 0, 0.5], [PROB2, -0.8, 0.4]], miene: [[-9, 'muede'], [T(6, 2), 'sorge', 0.4], [PROB2, 'ertappt', 0.25]]};
const DU6: Rolle = {k: 2, ...HAND, ...RU, miene: [[-9, 'ertappt']]};
const DU7: Rolle = {k: 5, ...HAND, ...RU, x: [[-9, 0.6], [T(7, 2), 0, 0.5]], y: [[-9, 0.9], [T(7, 2), 0, 0.5]], miene: [[-9, 'ernst'], [T(7, 2), 'ertappt', 0.35]]};
const DU8: Rolle = {k: 4, ...HAND, ...RU, x: [[-9, 0], [PAPA, -0.75, 0.5], [OMA, 0.75, 0.5], [T(9, 1), -0.4, 0.5], [T(9, 6), 0, 0.5], [FREMD + 0.1, 0.5, 0.4], [T(10, 2), 0, 0.5], [T(10, 6), 0.35, 0.5]], y: [[-9, 0], [NORM + 0.06, -0.8, 0.3], [PAPA, -1, 0.5], [T(9, 6), 0, 0.5], [T(9, 8), 0.5, 0.22], [T(9, 8) + 0.26, 0, 0.3], [FREMD + 0.1, -1, 0.4]], miene: [[-9, 'ertappt'], [NORM - 0.1, 'stolz', 0.35], [PAPA, 'weich', 0.4], [T(9, 1), 'stolz', 0.4], [T(9, 6), 'froh', 0.4], [FREMD + 0.15, 'denkt', 0.4], [T(10, 4), 'genervt', 0.3]]};
const PA8: Rolle = {k: 6, ...HAND, ...RU, x: [[-9, 0.2], [T(9, 6), 0.5, 0.5]], miene: [[-9, 'ruhig'], [T(8, 6), 'froh', 0.4]]};
const OM8: Rolle = {k: 7, l: [{t: -9, a: 'gitter', dx: -40}], ...RU, x: [[-9, -0.2], [T(9, 6), -0.5, 0.5]], miene: [[-9, 'ruhig'], [T(8, 9), 'froh', 0.35]]};
const KI10: Rolle = {k: 3, r: [{t: -9, a: 'tuete'}, {t: UNGES + 0.05, a: 'tuete', dy: 50, d: 0.6}], l: [{t: -9, a: 'ruhe'}], x: [[-9, 0], [SUCHT, 0.4, 0.3], [T(11, 0), 0, 0.4], [UNGES + 0.1, -0.3, 0.5]], y: [[-9, 0], [SUCHT + 0.1, -0.8, 0.35], [T(11, 0), 0, 0.4], [UNGES + 0.1, 0.9, 0.5]], miene: [[-9, 'muede'], [SUCHT, 'ertappt', 0.2], [NAH - 0.05, 'muedefroh', 0.35], [GRINS, 'ertappt', 0.2], [UNGES + 0.05, 'traurig', 0.4]]};
const DU12: Rolle = {k: 1, ...HAND, r: [{t: -9, a: 'ruhe'}, {t: BEK - 0.1, a: 'offen', d: 0.5}, {t: ENDE - 0.1, a: 'ruhe', d: 0.7}], x: [[-9, 0.2], [FELDA - 0.1, 0.75, 0.5], [ENDE + 0.05, 0.1, 0.6]], y: [[-9, 0], [FELDA - 0.3, -0.5, 0.4], [BEK - 0.1, 0, 0.4]], miene: [[-9, 'ruhig'], [BEK - 0.1, 'genervt', 0.35], [BES + 0.05, 'genervt', 0.2], [ENDE, 'stolz', 0.6]]};
const KI12: Rolle = {k: 3, r: [{t: -9, a: 'tuete', dy: 50}, {t: WAHL + 0.02, a: 'tuete', d: 0.5}], l: [{t: -9, a: 'ruhe'}], x: [[-9, -0.3], [FELDA, -0.7, 0.5]], y: [[-9, 0.9], [WAHL + 0.02, 0, 0.45], [FELDA - 0.2, -0.5, 0.4], [BEK, 0, 0.4]], miene: [[-9, 'traurig'], [WAHL + 0.05, 'muede', 0.45], [BEK, 'ertappt', 0.2], [BES - 0.1, 'genervt', 0.3]]};

// ---------- 0: der Satz ----------
const Haken: React.FC<{t: number}> = ({t}) => { const rot = t >= FRESSE && t < MIT, c = rot ? P : K, nah = t >= MIT, z = nah ? 1.62 + 0.1 * seg(t, MIT, BALK, lin) : 1 + (rot ? 0.05 : 0);
  return <Svg><Grund c={rot ? R : P} /><Um p={nah ? [130, 1690] : [490, 1500]} z={z}><g style={rot ? SCHATTEN : undefined}>{!nah && <Kiffer o={KI0} t={t} x={KX} y={DY} s={KS} halt={{r: <Chips />}} />}<Du o={DU0} t={t} x={DX} y={DY} s={DS} m={spricht(t, T(0, 4), T(0, 7) + 0.4)} halt={{l: <Bier t={t} ueber={seg(t, SCHWAPP - 0.05, SCHWAPP + 0.6, aus)} kipp={5 * Math.sin((t - SCHWAPP) * 14) * (t > SCHWAPP ? Math.exp(-(t - SCHWAPP) * 4) : 0)} />}} /></g></Um>
    {rot ? <><Zeile t={t} y={560} gr={passt('HALT DEINE', 'g', 770)} c={c} w={[['HALT', -9], ['DEINE', -9]]} /><Zeile t={t} y={810} gr={passt('Fresse', 's', 760)} c={c} w={[['Fresse', FRESSE - 0.04, 's']]} /></>
      : t < FRESSE ? <Ganz t={t} an={-9} />
      : <><Zeile t={t} y={320} gr={76} c={c} bis={BALK + 1} w={[['MIT', T(0, 3)]]} /><Satz t={t} c={c} z={[4, 5, 6, 7].map((i) => T(0, i))} /></>}</Svg>; };

// ---------- 1 bis 4: Balkon ----------
const RAK: Rakete[] = [{t: BALK, x: 760, y: 600, r: 330, c: GELB}, {t: BALK + 0.9, x: 250, y: 1010, r: 210}, {t: BALK + 2, x: 870, y: 1010, r: 200, c: GELB}, {t: BALK + 3.3, x: 480, y: 1060, r: 190}, {t: BALK + 4.6, x: 170, y: 1010, r: 200, c: GELB}, {t: EX - 0.1, x: 260, y: 960, r: 240, c: GELB}, {t: EX + 1.1, x: 900, y: 1180, r: 170}, {t: EX + 2.2, x: 90, y: 1160, r: 170, c: GELB}];
const Zwei: React.FC<{t: number}> = ({t}) => { return <><Kiffer o={KI1} t={t} x={KX} y={DY} s={KS} halt={{r: <Chips />}} /><Du o={DU1} t={t} x={DX} y={DY} s={DS} m={spricht(t, T(2, 4), T(2, 7) + 0.4)} halt={{l: <><Bier t={t} ueber={0} kipp={6 * Math.sin((t - VIER) * 16) * (t > VIER ? Math.exp(-(t - VIER) * 5) : 0)} /><g transform="translate(127 0)"><Apfel t={t} /></g></>}} /><Klebt t={t} an={PROB} dauer={0.5} glatt a={[600, 1800]} b={[KX - 4, 1386]} s={1.04}><Problem /></Klebt></>; };
/** Nachts um 03:12: das Handy schiebt sich hoch, drei Nachrichten an die Ex */
const EXCHAT = ['bist du wach?', 'ich vermis dich', 'bin nich betrunkn'].map((text, i) => ({an: EXN[i], text, zeit: ['03:09', '03:11', '03:12'][i]}));
const Handy: React.FC<{t: number}> = ({t}) => { const u = aus(cl((t - EX) / 0.3)), v = ein(cl((t - EX_E) / 0.3)); if (u <= 0 || v >= 1) return null;
  return <div style={{position: 'absolute', left: 130, top: 800, width: 720, height: 1320, borderRadius: 84, background: K, transform: `translateY(${n1(1200 * (1 - u) + 1300 * v)}px) rotate(${n1(-3 + 5 * (1 - u) + 6 * v)}deg)`}}><div style={{position: 'absolute', inset: 18, borderRadius: 68, overflow: 'hidden'}}><WhatsAppChat w={684} h={1284} name="Ex (NICHT SCHREIBEN)" avatar="lena" status="online" uhr="03:12" datum="" gross namePt={25} insel={false} nachrichten={EXCHAT.map(({an, ...m}) => ({...m, von: 'ich' as const, pop: t - an > 1 ? undefined : t - an}))} versatz={-255} /></div></div>; };
const BalkonSz: React.FC<{t: number}> = ({t}) => { const b1 = T(1, 5) - 0.04, b2 = A(2) - 0.1, b3 = T(2, 4) - 0.1, b4 = A(3) - 0.08, b5 = A(4) - 0.1;
  return <Svg><Grund c={TIEF} /><Um p={[490, 1560]} z={1 + 0.04 * seg(t, BALK_E, ZOOM, lin)}><Himmel t={t} r={RAK} /><Gelaender y={1560} t={t} leer={[440, 552, 664].map((x, i) => ({x, ab: LEER[i]}))} /><Zwei t={t} /></Um>
    <Zeile t={t} y={370} gr={passt('UND DEIN', 'g', 640)} c={P} bis={b1} w={[['UND', T(1, 0)], ['DEIN', T(1, 1)]]} /><Zeile t={t} y={590} gr={passt('viertes Bier', 's', 776)} c={GELB} bis={b1} w={[['viertes', T(1, 2) - 0.04, 's'], ['Bier', T(1, 2) - 0.01, 's']]} /><Zeile t={t} y={760} gr={150} c={P} bis={b1} w={[['IST', T(1, 4)]]} />
    <Zeile t={t} y={560} gr={passt('Apfelsaft?', 's', 780)} c={GELB} bis={b2} w={[['Apfelsaft?', T(1, 5), 's']]} />
    <Zeile t={t} y={400} gr={passt('NEBEN DIR', 'g', 740)} c={P} bis={b3} w={[['NEBEN', T(2, 0)], ['DIR', T(2, 1)]]} /><Zeile t={t} y={660} gr={passt('kifft einer.', 's', 770)} c="#B9C48E" bis={b3} w={[['kifft', T(2, 2), 's'], ['einer.', T(2, 3), 's']]} />
    <Zeile t={t} y={400} gr={passt('„DER HAT EIN', 'g', 760)} c={P} bis={b4} w={[['„DER', T(2, 4)], ['HAT', T(2, 5)], ['EIN', T(2, 6)]]} /><Zeile t={t} y={660} gr={passt('Problem.“', 's', 770)} c={ROTH} bis={b4} w={[['Problem.“', T(2, 7), 's']]} />
    <Zeile t={t} y={400} gr={passt('SPÄTER ISST ER', 'g', 776)} c={P} bis={EX - 0.02} w={[['SPÄTER', T(3, 0)], ['ISST', T(3, 1)], ['ER', T(3, 2)]]} /><Zeile t={t} y={680} gr={passt('Chips.', 's', 700)} c="#B9C48E" bis={EX - 0.02} w={[['Chips.', T(3, 3) - 0.04, 's']]} />
    <Zeile t={t} y={390} gr={passt('DU SCHREIBST', 'g', 776)} c={P} bis={b5} w={[['DU', T(3, 4)], ['SCHREIBST', T(3, 5)]]} /><Zeile t={t} y={640} gr={passt('deiner Ex.', 's', 770)} c={ROTH} bis={b5} w={[['deiner', T(3, 6), 's'], ['Ex.', T(3, 7), 's']]} />
    <Zeile t={t} y={560} gr={passt('Folg mir,', 's', 770)} c={ROTH} bis={T(4, 2) + 0.1} w={[['Folg', T(4, 0), 's'], ['mir,', T(4, 1), 's']]} />
    <Zeile t={t} y={320} gr={passt('WENN DU DIE', 'g', 740)} c={P} w={[['WENN', Math.max(T(4, 2), T(4, 2) + 0.13)], ['DU', Math.max(T(4, 3), T(4, 2) + 0.19)], ['DIE', Math.max(T(4, 4), T(4, 2) + 0.25)]]} /><Zeile t={t} y={560} gr={passt('Wahrheit', 's', 776)} c={ROTH} w={[['Wahrheit', T(4, 5), 's']]} /><Zeile t={t} y={710} gr={passt('VERTRÄGST.', 'g', 740)} c={P} w={[['VERTRÄGST.', T(4, 6)]]} />
    <FolgenKarte t={t} an={KARTE1} tipp={TIPP1} weg={99} y={900} /></Svg>; };

// ---------- 5: im Bier stehen 120 Menschen ----------
const BierSz: React.FC<{t: number}> = ({t}) => { const neu = t >= TAG, a = neu ? seg(t, TAG + 0.36, TAG + 1.05, lin) : seg(t, TOD, TOD_E, lin), da = neu ? 0.6 + 0.4 * seg(t, TAG, TAG + 0.26, aus) : 1, b1 = T(5, 5) + 0.22;
  return <g><BierInnen t={t} aus={a} da={da} solo={1 - seg(t, EINER, EINER + 0.45, weich)} />
    <Zeile t={t} y={360} gr={passt('AN ALKOHOL', 'g', 776)} c={K} bis={b1} w={[['AN', T(5, 0)], ['ALKOHOL', T(5, 1)]]} /><Zeile t={t} y={480} gr={passt('STERBEN IN', 'g', 640)} c={K} bis={b1} w={[['STERBEN', T(5, 2)], ['IN', T(5, 3)]]} /><Zeile t={t} y={600} gr={passt('DEUTSCHLAND', 'g', 700)} c={K} bis={b1} w={[['DEUTSCHLAND', T(5, 4)]]} />
    <Zeile t={t} y={300} gr={96} c={K} w={[['RUND', T(5, 5) + 0.26]]} /><Zeile t={t} y={610} gr={400} c={K} w={[['120', T(5, 6), 's']]} />
    <Zeile t={t} y={1400} gr={passt('MENSCHEN.', 'g', 760)} c={K} bis={TAG - 0.08} w={[['MENSCHEN.', T(5, 7)]]} /><Zeile t={t} y={1410} gr={passt('JEDEN Tag.', 'g', 800)} c={K} w={[['JEDEN', T(5, 8)], ['Tag.', T(5, 9), 's']]} />
    <text x={490} y={1270} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={29} fill={K} opacity={0.75 * seg(t, T(5, 6), T(5, 6) + 0.2, lin)}>Schätzung, DHS Jahrbuch Sucht 2026</text></g>; };

// ---------- 6: nur der Kiffer, dann Rot ----------
const KiffSz: React.FC<{t: number}> = ({t}) => { const b = T(6, 5) - 0.08; return <><Grund c={SAND} /><Um p={[490, 1500]} z={1 + 0.05 * seg(t, ABFL_E, DOPP, lin)}><Kiffer o={KI6} t={t} x={490} y={2010} s={1.5} halt={{r: <Chips />}} /><g transform={`translate(484 1276) rotate(-5) scale(${n1((1.25 + (t > PROB2 ? 0.14 * Math.exp(-(t - PROB2) * 9) * Math.cos((t - PROB2) * 26) : 0)) * 100) / 100})`}><Problem /></g></Um>
  <Zeile t={t} y={360} gr={passt('TROTZDEM HAT', 'g', 776)} c={K} bis={b} w={[['TROTZDEM', T(6, 0)], ['HAT', T(6, 1)]]} /><Zeile t={t} y={490} gr={130} c={K} bis={b} w={[['NUR', T(6, 2)], ['DER', T(6, 3)]]} /><Zeile t={t} y={740} gr={passt('Kiffer', 's', 700)} c="#66703F" bis={b} w={[['Kiffer', T(6, 4), 's']]} />
  <Zeile t={t} y={400} gr={200} c={K} w={[['EIN', T(6, 5)]]} /><Zeile t={t} y={680} gr={passt('Problem.', 's', 776)} c={R} w={[['Problem.', T(6, 6), 's']]} /></>; };
const KIR: Rolle = {k: 3, ...TUETE, x: [[-9, -0.5]], miene: [[-9, 'muede']]};
const DUR: Rolle = {k: 2, l: [{t: -9, a: 'gitter', dx: -150, dy: -96}], ...RU, x: [[-9, 0.6]], miene: [[-9, 'ertappt']]};
const RotSz: React.FC<{t: number}> = ({t}) => { const p = t > WORT ? 0.2 * Math.exp(-(t - WORT) * 8) * Math.cos((t - WORT) * 24) : 0, q = t > DOPP ? 0.16 * Math.exp(-(t - DOPP) * 9) * Math.cos((t - DOPP) * 26) : 0; return <Svg><Grund c={R} /><Um p={[540, 1560]} z={1 + 0.06 * seg(t, DOPP, NACHT, lin)}><g style={SCHATTEN}><Kiffer o={KIR} t={t} x={KX + 22} y={DY} s={KS} halt={{r: <Chips />}} /><Du o={DUR} t={t} x={DX - 16} y={DY} s={DS} halt={{l: <Bier t={t} />}} /></g>
    <g transform={`translate(566 1566) rotate(-6) scale(${n1((0.98 + q) * 1000) / 1000})`}><Aufkleber kopf="100 %" wort="APFELSAFT" /></g><g transform={`translate(${KX + 18} 1352) rotate(-5) scale(${n1((1.14 + p) * 1000) / 1000})`}><Problem /></g></Um>
  <Zeile t={t} y={400} gr={150} c={P} w={[['DAS', T(6, 7)], ['IST', T(6, 8)]]} /><Zeile t={t} y={660} gr={passt('Doppel-', 's', 776)} c={P} w={[['Doppel-', WORT, 's']]} /><Zeile t={t} y={920} gr={passt('moral.', 's', 720)} c={P} w={[['moral.', WORT + 0.3, 's']]} /></Svg>; };

// ---------- 7 bis 11: Warum, dann die Wand mit den Bildern ----------
const RB = 350, RH = 440, RY = 1140;
const REIN = PAPA + 0.14, OMAF = OMA - 0.04, RAUS = A(9) - 0.2;
const drin = (t: number) => seg(t, REIN, REIN + 0.46, weich) * (1 - seg(t, RAUS, RAUS + 0.5, weich));
const Fahrt: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => { const b = seg(t, OMAF, OMAF + 0.4, weich), k = drin(t); return <Um p={[mix(490, mix(285, 695, b), k), mix(1200, 1140, k)]} q={[490, mix(1200, 1235, k)]} z={mix(1, 1.8, k)}>{children}</Um>; };
/** Das Duell: links Bier, rechts Grün, die Kante wird hin und her gedrückt */
const Duell: React.FC<{t: number}> = ({t}) => { const da = seg(t, FELDA - 0.1, FELDA + 0.3, aus), w = seg(t, ENDE, ENDE + 0.34, ein), d = -130 * seg(t, BEK, BEK + 0.3, aus) + 260 * seg(t, BES - 0.02, BES + 0.26, aus) - 130 * seg(t, BES + 0.34, BES + 0.6, weich), x = 520 + d, l = da * (1 - w); return l <= 0 ? null : <><rect x={-60} y={-60} width={n1((x + 60) * l)} height={2040} fill="#EDC27A" /><rect x={n1(1140 - (1140 - x) * l)} y={-60} width={n1((1140 - x) * l)} height={2040} fill="#BCC698" /><rect x={n1(-60 + (x + 60) * l - 6)} y={1040} width={12} height={940} fill={K} opacity={l > 0.98 ? 1 : 0} /></>; };
const WandSz: React.FC<{t: number}> = ({t}) => { const h = seg(t, HELL, HELL_E, weich), f = seg(t, FREMD, FREMD_E, weich), v = seg(t, NAH, NAH_E, weich), w = seg(t, WAHL, WAHL_E, weich), sx = -1080 * f, pop = (a: number) => aus(cl((t - a) / 0.36)), schw = (a: number) => (t > a ? 3.2 * Math.exp(-(t - a) * 3.2) * Math.sin((t - a) * 9) : 0), p1 = pop(PAPA), p2 = pop(OMA), b1 = PAPA - 0.02, b2 = OMA, b3 = A(9) - 0.1, b4 = T(9, 6) - 0.08, b5 = FREMD + 0.1, b6 = T(10, 5) - 0.1, b7 = NAH + 0.1, b8 = T(11, 5) - 0.08, b9 = T(11, 7) - 0.08, b10 = WAHL + 0.1;
  const kx = mix(n1(490 + 1080 * (1 - f)), 490, v), kfx = mix(kx, KX, w), kfy = mix(mix(1372, 2010, v), DY, w), ks = mix(mix(0.84, 1.6, v), KS, w), hoch = t > SUCHT, kl = seg(t, PAPA - 0.12, PAPA + 0.42, weich), dx = w > 0 ? mix(-420, DX, w) : 490, dy = w > 0 ? DY : mix(2010, 2130, kl) + 760 * v + 260 * drin(t), ds = w > 0 ? DS : mix(1.42, 1.24, kl);
  return <Svg><Grund c={h >= 1 ? WAND : TIEF} />{h < 1 && <circle cx={490} cy={1500} r={n1(500 * mix(0.55, 1, seg(t, NACHT, NACHT + 0.75, aus)))} fill="#4A443B" />}{h > 0 && h < 1 && <circle cx={490} cy={1500} r={n1(1750 * h)} fill={WAND} />}
    <Fahrt t={t}>
    {p1 > 0 && f < 1 && <g transform={`translate(${n1(sx)} ${n1(-900 * (1 - p1))})`}><Rahmen x={285} y={RY} b={RB} h={RH} hg="#CFC6B5" dreh={schw(PAPA + 0.3)}><FigH wer="papa" o={PA8} t={t} x={285} y={RY + 228} s={0.74} halt={{l: <Bier t={t} k={0.7} />}} /><Leere t={t} y={RY + 176} s={0.36} k={[150, 236, 322, 408].map((x, i) => ({x, ab: T(8, 6) - 0.04 + i * 0.12}))} /></Rahmen></g>}
    {p2 > 0 && f < 1 && <g transform={`translate(${n1(sx)} ${n1(-900 * (1 - p2))})`}><Rahmen x={695} y={RY} b={RB} h={RH} hg="#E9DFCB" dreh={schw(OMA + 0.3)}><FigH wer="tante" o={OM8} t={t} x={695} y={RY + 228} s={0.78} halt={{l: <Likoer />}} /></Rahmen></g>}
    {f < 1 && <g transform={`translate(${n1(sx)} 0)`}><Klebt t={t} an={KEIN1} a={[90, 1700]} b={[285, RY + 196]} s={1.12}><Aufkleber kopf="HAT NATÜRLICH KEIN" wort="PROBLEM" /></Klebt><Klebt t={t} an={KEIN2} a={[930, 1700]} b={[695, RY + 196]} s={1.12} r={4}><Aufkleber kopf="HAT NATÜRLICH KEIN" wort="PROBLEM" /></Klebt></g>}
    {f > 0 && <><Rahmen x={kx} y={mix(RY, 960, v)} b={mix(430, 1400, v)} h={mix(480, 2300, v)} hg={HGRUEN} rand={24} dreh={v > 0 ? 0 : schw(FREMD_E - 0.1)}>{w > 0 && <rect width={1080} height={1920} fill={P} opacity={w} />}<Duell t={t} /><Kiffer o={w > 0 ? KI12 : KI10} t={t} x={n1(kfx)} y={n1(kfy)} s={ks} halt={{r: <Chips />}} /></Rahmen>
      {hoch && w <= 0 && t < UNGES - 0.3 && <Klebt t={t} an={SUCHT} a={[940, 1700]} b={[n1(kfx - 3 * ks), n1(kfy - 490 * ks)]} s={ks * 0.98}><Aufkleber kopf="DER IST" wort="SÜCHTIG" /></Klebt>}{!hoch && <Klebt t={t} an={SUCHT} a={[940, 1700]} b={[n1(kfx - 3 * ks), n1(kfy - 490 * ks)]} s={ks * 0.98}><Aufkleber kopf="DER IST" wort="SÜCHTIG" /></Klebt>}
      {t >= UNGES - 0.3 && t < WAHL + 0.4 && <g transform={`translate(0 ${n1(1300 * ein((t - WAHL) / 0.36))})`}>{t < UNGES && <g transform={`translate(${n1(490 - 3 * 1.6)} ${n1(2010 - 490 * 1.6)}) rotate(-5) scale(1.57)`}><Aufkleber kopf="DER IST" wort="SÜCHTIG" /></g>}<Klebt t={t} an={UNGES} a={[800, 1640]} b={[490, 2010 - 490 * 1.6 + 4]} s={1.6} r={3}><Aufkleber kopf="AUCH NICHT" wort="GESUND" /></Klebt></g>}</>}
    {(v < 1 || w > 0) && <Um p={[490, 1500]} z={1 + 0.05 * seg(t, NACHT, HELL, lin) * (1 - h)}><Du o={w > 0 ? DU12 : t < HELL ? DU7 : DU8} t={t} x={n1(dx)} y={n1(dy)} s={ds} halt={{l: <Bier t={t} />}} /></Um>}
    {w <= 0 && v < 1 && <Klebt t={t} an={NORM} a={[800, 1660]} b={[n1(dx - 4), n1(dy - 478 * ds)]} s={ds * 0.86} r={4}><Aufkleber kopf="GANZ" wort="NORMAL" /></Klebt>}
    </Fahrt>
    <Zeile t={t} y={420} gr={passt('WARUM TUST', 'g', 776)} c={P} bis={HELL + 0.08} w={[['WARUM', T(7, 0)], ['TUST', T(7, 1)]]} /><Zeile t={t} y={700} gr={300} max={740} c={P} bis={HELL + 0.08} w={[['du', T(7, 2), 's'], ['das?', T(7, 3), 's']]} />
    {t > HELL + 0.1 && <><Zeile t={t} y={400} gr={passt('WEIL ALKOHOL', 'g', 776)} c={K} bis={b1} w={[['WEIL', T(8, 0) + 0.06], ['ALKOHOL', T(8, 1)]]} /><Zeile t={t} y={650} gr={passt('normal', 's', 740)} c={R} bis={b1} w={[['normal', T(8, 2), 's']]} /><Zeile t={t} y={800} gr={140} c={K} bis={b1} w={[['IST.', T(8, 3)]]} />
      <Zeile t={t} y={390} gr={passt('PAPA TRINKT', 'g', 776)} c={K} bis={b2} w={[['PAPA', T(8, 4)], ['TRINKT', T(8, 5)]]} /><Zeile t={t} y={620} gr={passt('jeden Abend.', 's', 776)} c={R} bis={b2} w={[['jeden', T(8, 6), 's'], ['Abend.', T(8, 7), 's']]} />
      <Zeile t={t} y={370} gr={200} c={K} bis={b3} w={[['OMA', T(8, 8)]]} /><Zeile t={t} y={610} gr={passt('auch.', 's', 560)} c={R} bis={b3} w={[['auch.', T(8, 9), 's']]} />
      <Zeile t={t} y={350} gr={passt('ABER DIE HABEN', 'g', 776)} c={K} bis={b4} w={[['ABER', T(9, 0)], ['DIE', T(9, 1)], ['HABEN', T(9, 2)]]} /><Zeile t={t} y={570} gr={passt('natürlich', 's', 760)} c={R} bis={b4} w={[['natürlich', T(9, 3), 's']]} /><Zeile t={t} y={730} gr={passt('KEIN PROBLEM.', 'g', 776)} c={K} bis={b4} w={[['KEIN', T(9, 4)], ['PROBLEM.', T(9, 5)]]} />
      <Zeile t={t} y={400} gr={passt('DIE KENNST', 'g', 776)} c={K} bis={b5} w={[['DIE', T(9, 6)], ['KENNST', T(9, 7)]]} /><Zeile t={t} y={680} gr={passt('du ja.', 's', 700)} c={R} bis={b5} w={[['du', T(9, 8), 's'], ['ja.', T(9, 9), 's']]} />
      <Zeile t={t} y={340} gr={passt('DEN KIFFER', 'g', 760)} c={K} bis={b6} w={[['DEN', T(10, 0)], ['KIFFER', T(10, 1)]]} /><Zeile t={t} y={480} gr={passt('KENNST DU', 'g', 740)} c={K} bis={b6} w={[['KENNST', T(10, 2)], ['DU', T(10, 3)]]} /><Zeile t={t} y={730} gr={300} c={R} bis={b6} w={[['nicht.', T(10, 4), 's']]} />
      <Zeile t={t} y={400} gr={passt('ALSO IST ER', 'g', 776)} c={K} bis={b7} w={[['ALSO', T(10, 5)], ['IST', T(10, 6)], ['ER', T(10, 7)]]} /><Zeile t={t} y={670} gr={passt('süchtig.', 's', 776)} c={R} bis={b7} w={[['süchtig.', T(10, 8), 's']]} />
      <Zeile t={t} y={400} gr={passt('UND DU MIT', 'g', 776)} c={K} bis={b8} w={[['UND', T(11, 0)], ['DU', T(11, 1)], ['MIT', T(11, 2)]]} /><Zeile t={t} y={560} gr={passt('DEM', 'g', 300)} max={300} c={K} bis={b8} w={[['DEM', T(11, 3)]]} /><Zeile t={t} y={810} gr={passt('Joint,', 's', 700)} c="#66703F" bis={b8} w={[['Joint,', T(11, 4), 's']]} />
      <Zeile t={t} y={420} gr={passt('GRINS', 'g', 740)} c={K} bis={b9} w={[['GRINS', T(11, 5)]]} /><Zeile t={t} y={720} gr={passt('nicht.', 's', 740)} c={R} bis={b9} w={[['nicht.', T(11, 5) + 0.06, 's']]} />
      <Zeile t={t} y={360} gr={passt('GESUND IST', 'g', 776)} c={K} bis={b10} w={[['GESUND', T(11, 7)], ['IST', T(11, 8)]]} /><Zeile t={t} y={500} gr={passt('DAS AUCH', 'g', 700)} c={K} bis={b10} w={[['DAS', T(11, 9)], ['AUCH', T(11, 10)]]} /><Zeile t={t} y={760} gr={passt('nicht.', 's', 700)} c={R} bis={b10} w={[['nicht.', T(11, 11), 's']]} /></>}
    {t > WAHL && <><Zeile t={t} y={560} gr={190} c={K} bis={T(12, 1) - 0.04} w={[['ALSO:', T(12, 0)]]} /><Zeile t={t} y={420} gr={passt('WAS IST', 'g', 720)} c={K} bis={ENDE - 0.02} w={[['WAS', T(12, 1)], ['IST', T(12, 2)]]} /><Zeile t={t} y={680} gr={passt('schlimmer?', 's', 776)} c={K} bis={ENDE - 0.02} w={[['schlimmer?', T(12, 3), 's']]} />
      <Feld x={290} y={920} wort="BESOFFEN" t={t} pop={FELDA + 0.1} an={BES} dauer={0.34} weg={0} /><Feld x={690} y={920} wort="BEKIFFT" t={t} pop={FELDA} an={BEK} dauer={0.4} weg={0} /></>}</Svg>; };

// ---------- 13: Schluss ----------
const DUE: Rolle = {k: 2, l: [{t: -9, a: 'gitter', dx: -54}, {t: ENDE + 0.2, a: 'gitter', dx: -54, dy: 38, d: 0.8}], r: [{t: -9, a: 'offen'}, {t: ENDE, a: 'ruhe', d: 0.5}, {t: T(13, 4), a: 'deutet', d: 0.7}], x: [[-9, 0.75], [ENDE + 0.05, 0, 0.5], [T(13, 4), 0.6, 0.6]], miene: [[-9, 'genervt'], [ENDE + 0.1, 'stolz', 0.4], [T(13, 4), 'genervt', 0.4]]};
const KIE: Rolle = {...KI12, k: 5, x: [[-9, -0.7], [T(13, 1), 0, 0.5], [T(13, 4) + 0.1, -0.6, 0.5]], y: [[-9, 0]], miene: [[-9, 'genervt'], [ENDE + 0.2, 'muedefroh', 0.4]]};
const SchlussSz: React.FC<{t: number}> = ({t}) => { const b = LT - 0.42, h = LT - 0.27, w = t - LT, fw = seg(t, ENDE, ENDE + 0.18, lin);
  return <Svg><Grund c={P} /><Duell t={t} /><Kiffer o={KIE} t={t} w={w} x={KX} y={DY} s={KS} halt={{r: <Chips />}} /><Du o={DUE} t={t} w={w} x={DX} y={DY} s={DS} halt={{l: <Bier t={w} />}} />
    <Feld x={290} y={920} wort="BESOFFEN" t={t} pop={FELDA} an={99} weg={fw} /><Feld x={690} y={920} wort="BEKIFFT" t={t} pop={FELDA} an={99} weg={fw} />
    <Zeile t={t} y={380} gr={118} c={K} bis={b} w={[['UND', T(13, 0) + 0.06], ['BEVOR', T(13, 1)], ['DU', T(13, 2)]]} /><Zeile t={t} y={490} gr={92} c={K} bis={b} w={[['DAS', T(13, 3)]]} /><Zeile t={t} y={670} gr={passt('nächste Mal', 's', 770)} c={R} bis={b} spalt={0.2} w={[['nächste', T(13, 4), 's'], ['Mal', T(13, 5), 's']]} /><Zeile t={t} y={800} gr={118} c={K} bis={b} w={[['SAGST:', T(13, 6)]]} />
    <Ganz t={t} an={h} /><FolgenKarte t={t} an={KARTE} tipp={TIPP} weg={HEIM + 0.24} y={985} /></Svg>; };

// ---------- Ablauf ----------
const Welt: React.FC = () => { const t = useCurrentFrame() / FPS;
  if (t < BALK) return <Haken t={t} />;
  if (t < BALK_E) { const r = 2100 * seg(t, BALK, BALK_E - 0.06, sanft); // die erste Rakete platzt, aus ihr kommt die Nacht
    return <><Haken t={t} /><AbsoluteFill style={{clipPath: `circle(${n1(r)}px at 760px 600px)`}}><BalkonSz t={t} /></AbsoluteFill></>; }
  if (t < ZOOM) return <><BalkonSz t={t} /><Handy t={t} /></>;
  if (t < ABFL) { const z = seg(t, ZOOM, ZOOM_E, weich); return <>{z < 1 && <BalkonSz t={t} />}<AbsoluteFill style={{clipPath: z < 1 ? `circle(${n1(mix(60, 1950, z))}px at 390px 1730px)` : undefined}}><Svg><BierSz t={t} /></Svg></AbsoluteFill></>; }
  if (t < DOPP) { const u = seg(t, ABFL, ABFL_E, weich); return <Svg><KiffSz t={t} />{u < 1 && <g transform={`translate(0 ${n1(2060 * u)})`}><BierSz t={t} /></g>}</Svg>; }
  if (t < NACHT) return <RotSz t={t} />;
  if (t < ENDE) return <WandSz t={t} />;
  return <SchlussSz t={t} />; };

export const Drogen49: React.FC = () => { const t = useCurrentFrame() / FPS, blur = BLUR.some(([a, b]) => t >= a && t < b);
  return <AbsoluteFill style={{background: P}}><Edel.Provider value><Weichzug an={blur} n={8}><Welt /></Weichzug></Edel.Provider><Korn /><Audio src={staticFile('ep-drogen/mix.wav')} /></AbsoluteFill>; };
export const DROGEN49_ZEITEN = {JEDEN: T(8, 6), REIN, OMAF, RAUS, EINER, FRESSE, MIT, SCHWAPP, BALK, BALK_E, LEER, VIER, APFEL, KOMMT, PROB, CHIPS, EX, EX_E, EXN, KARTE1, TIPP1, ZOOM, ZOOM_E, TOD, TOD_E, TAG, ABFL, ABFL_E, PROB2, DOPP, WORT, NACHT, HELL, HELL_E, PAPA, OMA, KEIN1, KEIN2, FREMD, FREMD_E, SUCHT, NAH, NAH_E, GRINS, UNGES, NORM, WAHL, WAHL_E, FELDA, BEK, BES, ENDE, KARTE, TIPP, HEIM, LT};
export const CoverDrogen49: React.FC = () => <Edel.Provider value><AbsoluteFill><Svg><Grund c={P} /><text x={540} y={312} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={36} letterSpacing={10} fill="#8E877C">PSYCHO-FALLE #16</text>
  <Zeile t={9} x={540} y={515} gr={200} max={860} c={K} w={[['BIER', 0], ['IST', 0]]} /><Zeile t={9} x={540} y={675} gr={passt('KEINE DROGE.', 'g', 850)} max={860} c={K} w={[['KEINE', 0], ['DROGE.', 0]]} /><Zeile t={9} x={540} y={900} gr={215} max={820} c={K} w={[['Sagst', 0, 's'], ['DU.', 0, 'g', R]]} /><path d="M 640 934 C 720 918 830 916 934 926" fill="none" stroke={R} strokeWidth={13} strokeLinecap="round" />
  <FigH wer="kiffer" o={{k: 5, ...TUETE, x: [[-9, -0.7]], miene: [[-9, 'ertappt']]}} t={1.1} x={800} y={2004} s={1.5} halt={{r: <Chips />}} /><Du o={{k: 1, ...HAND, ...RU, x: [[-9, 0.2]], miene: [[-9, 'stolz']]}} t={1.1} x={310} y={2004} s={1.7} halt={{l: <Bier t={1} />}} /><g transform="translate(796 1294) rotate(-5) scale(1.18)"><Problem /></g></Svg></AbsoluteFill></Edel.Provider>;

export const Drogen49Joint: React.FC = () => <MitJoint.Provider value><Drogen49 /></MitJoint.Provider>;
