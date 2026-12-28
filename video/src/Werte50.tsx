// Paket 50 "Halt deine Fresse mit deiner Doppelmoral", Psycho-Falle #19, neue Fassung (28.12.2026). Schnitt "Wortbild", ruhige Figuren.
// Leitmotiv: Er bekommt eine Schweinsnase, du eine Krone, für dieselbe Sache. Beide tragen das bis zur Schlussfrage. Szenenplan: public/ep-werte/storyboard.md
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-werte/timeline.json';
import MUNDWEG from '../public/ep-werte/mund.json';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel, HELLW} from './components/Figuren2D';
import type {Rolle, Wer} from './components/Figuren2D';
import {Zeile, passt} from './components/Wortbild';
import type {Wort} from './components/Wortbild';
import {Nope, Stange, Blase, Tippt, Ganz, Karte, Handy, Wischkarte, Blitz} from './components/WerteWelt';
import {Feld} from './components/KifferWelt';
import {Wangen} from './components/MeldetWelt';
import {AmKopf, Schnauze, Schweineohren, Krone, Stiel, Filter, Beleg, Zahl, Unterschied} from './components/DoppelWelt';
import {Weichzug} from './components/Uebergaenge';
import {Svg, Grund, Um, Fig, FigH, FolgenKarte, Korn, sprecher, n1, weich, lin} from './components/Wortbuehne';
import type {Wd} from './components/Wortbuehne';
import {cl, mix, io, ein, aus, seg} from './components/Kamera';

const {papier: P, tusche: K, rot: R} = SW, SAND = '#DDD5C6', TIEF = '#2B2822', TISCH = '#8E7F68';
const WORDS = tl.words as Wd[], FPS = 30, L = (z: number) => WORDS.filter((w) => w.line === z), T = (z: number, i: number) => L(z)[i].start, A = (z: number) => L(z)[0].start, EN = (z: number) => L(z)[L(z).length - 1].end;
export const WERTE_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LT = (WERTE_FRAMES - 1) / FPS, fr = (s: number) => Math.round(s * FPS) / FPS, auf = (s: number) => Math.floor(s * FPS) / FPS, spricht = sprecher(MUNDWEG as number[]);
// ---------- Zeitplan ----------
const FRESSE = auf(T(0, 2)), MIT = auf(T(0, 3)), VON = T(0, 6) - 0.04, WISCHE = [0, 1, 2, 3].map((i) => MIT + 0.1 + (i * (A(1) - MIT - 1.0)) / 3), WD = 0.34, LIKE = fr(A(1) - 0.42), CHAT = fr(A(1) - 0.2), CHAT_E = CHAT + 0.5;
const WIEGT = Math.max(T(1, 3) - 0.05, CHAT_E - 0.1), ROTT = auf(T(1, 5) - 0.04), NEU = fr(A(2) - 0.12), NEU_E = NEU + 0.5, TIPP1 = NEU_E - 0.05, GROSS = T(2, 4) - 0.05, KLEIN = EN(2) - 0.12, LOESCH = fr(A(3) - 0.1), LOESCH_E = LOESCH + 0.42, KARTE1 = A(3) + 0.02, TIPP2 = T(3, 3) - 0.02;
const STUD = fr(A(4) - 0.36), STUD_E = STUD + 0.52, HOCH = T(4, 8) - 0.12, MANN = fr(A(5) - 0.34), MANN_E = MANN + 0.5, EINER = T(5, 2) - 0.1, FILT = fr(A(6) - 0.34), FILT_E = FILT + 0.46, REGLER = T(6, 1), TOGGLE = fr(T(6, 6));
const ZWEI = fr(A(7) - 0.36), ZWEI_E = ZWEI + 0.44, WISCHA = fr(T(7, 3) + 0.04), SCHWEIN = auf(T(7, 7) - 0.03), RUNTER = fr(T(7, 8) - 0.34), RUNTER_E = RUNTER + 0.46, WISCHB = fr(T(7, 11) + 0.04), KRONE = auf(T(7, 14) - 0.03);
const WARUM = fr(A(8) - 0.34), WARUM_E = WARUM + 0.46, RUTSCH = T(8, 3) + 0.05, FREUND = fr(A(9) - 0.32), FREUND_E = FREUND + 0.46, SCHAM = T(9, 6) - 0.1, KLEINER = T(9, 9) - 0.06, MAEN = fr(A(10) - 0.34), MAEN_E = MAEN + 0.46, ARME = T(10, 5) - 0.1;
const ENDE = fr(A(11) - 0.34), ENDE_E = ENDE + 0.48, FELDER = T(11, 2) - 0.02, F1 = T(11, 5) - 0.03, F2 = T(11, 9) - 0.03, SCHL = fr(A(12) - 0.08), KARTE = SCHL + 0.14, TIPP = T(12, 4), HEIM = LT - 0.6, HEIM_E = LT - 0.14;
const BLUR: [number, number][] = [[CHAT, CHAT_E], [NEU, NEU_E], [LOESCH, LOESCH_E], [STUD, STUD_E], [MANN, MANN_E], [FILT, FILT_E], [ZWEI, ZWEI_E], [RUNTER, RUNTER_E], [WARUM, WARUM_E], [FREUND, FREUND_E], [MAEN, MAEN_E], [ENDE, ENDE_E]];

const X = 285, Y = 2010, S = 1.75, EX = 690, EY = 1957;
const KOPF: [number, number] = [X, Y - 372 * S];
const LANG = [-9, -9, -9, -9, -9, -9];
/** Der Vorwurf, steht vollständig im ersten Bild */
const Satz: React.FC<{t: number; c: string; z: number[]; bis?: number}> = ({t, c, z, bis}) => <><Zeile t={t} y={350} gr={passt('HALT DEINE', 'g', 560)} c={c} bis={bis} w={[['HALT', z[0]], ['DEINE', z[1]]]} /><Zeile t={t} y={545} gr={passt('Fresse', 's', 560)} c={c} bis={bis} w={[['Fresse', z[2], 's', R]]} /><Zeile t={t} y={650} gr={86} c={c} bis={bis} w={[['MIT', z[3]], ['DEINER', z[4]]]} /><Zeile t={t} y={808} gr={passt('Doppelmoral.', 's', 776)} c={c} bis={bis} w={[['Doppelmoral.', z[5], 's']]} /></>;
// ---------- Rollen: eine Geste je Satz ----------
const HK: Rolle = {k: 1, r: [{t: -9, a: 'ruhe'}], l: [{t: -9, a: 'herz'}], x: [[-9, 0], [MIT + 0.1, 0.7, 0.4]], y: [[-9, 0]], miene: [[-9, 'weich'], [FRESSE - 0.05, 'ertappt', 0.12], [MIT + 0.05, 'stolz', 0.25], [LIKE - 0.25, 'froh', 0.3]]};
const SIE2: Rolle = {k: 2, l: [{t: -9, a: 'herz'}, {t: CHAT, a: 'glas', d: 0.42}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.7], [CHAT + 0.1, 0.25, 0.5], [WIEGT + 0.15, 0.5, 0.4], [ROTT, 0.1, 0.3], [NEU + 0.1, 0.6, 0.4], [LOESCH, 0, 0.4]], y: [[-9, 0], [CHAT + 0.1, 0.55, 0.5], [ROTT, -0.15, 0.3], [NEU + 0.1, 0.6, 0.4], [GROSS + 0.2, 0.2, 0.4], [LOESCH_E, 0, 0.4]], miene: [[-9, 'froh'], [WIEGT + 0.15, 'ertappt', 0.2], [ROTT, 'empoert', 0.18], [NEU + 0.15, 'grinst', 0.4], [KLEIN + 0.1, 'genervt', 0.3], [LOESCH_E, 'ruhig', 0.4]]};
const LEON: Rolle = {k: 4, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'glas'}], x: [[-9, -0.35]], y: [[-9, 0.5], [WIEGT + 0.1, -0.35, 0.4]], miene: [[-9, 'froh'], [ROTT + 0.1, 'ertappt', 0.2]]};
const MATCH: Rolle = {k: 6, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'glas'}], x: [[-9, -0.35]], y: [[-9, 0.4], [GROSS + 0.2, -0.5, 0.4], [KLEIN, 0.4, 0.4]], miene: [[-9, 'froh'], [GROSS + 0.35, 'ertappt', 0.25], [KLEIN, 'sorge', 0.3]]};
const reihe = (k: number, extra: Partial<Rolle> = {}): Rolle => ({k, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0]], ...extra, miene: extra.miene ?? [[-9, 'ruhig']]});
const FRAUEN: [Wer, number, Rolle][] = [['cousine', 152, reihe(1, {x: [[-9, 0.2], [HOCH + 0.2, 0.7, 0.5]], miene: [[-9, 'ruhig'], [HOCH + 0.2, 'denkt', 0.4]]})], ['sie', 372, reihe(2, {l: [{t: -9, a: 'ruhe'}, {t: HOCH, a: 'schildHoch', d: 0.44}], miene: [[-9, 'ruhig'], [HOCH, 'stolz', 0.3]]})], ['fremd', 596, reihe(3, {x: [[-9, -0.1], [HOCH + 0.25, -0.7, 0.5]], miene: [[-9, 'ruhig'], [HOCH + 0.25, 'denkt', 0.4]]})], ['schatz', 816, reihe(5, {l: [{t: -9, a: 'ruhe'}, {t: HOCH + 0.1, a: 'schildHoch', d: 0.44}], miene: [[-9, 'ruhig'], [HOCH + 0.1, 'stolz', 0.3]]})]];
const schau = (x: number, k: number): Rolle => reihe(k, {x: [[-9, 0], [EINER + 0.2 + k * 0.03, x, 0.45]], miene: [[-9, 'ruhig'], [EINER + 0.25 + k * 0.03, 'denkt', 0.4]]});
const HINTEN: [Wer, number, Rolle][] = [['ben', 262, schau(0.5, 1)], ['tim', 648, schau(-0.4, 2)], ['finn', 806, schau(-0.7, 3)]], VORN: [Wer, number, Rolle][] = [['kumpel', 152, schau(0.8, 4)], ['leon', 372, reihe(5, {r: [{t: -9, a: 'ruhe'}, {t: EINER, a: 'schildHoch', d: 0.44}], miene: [[-9, 'ruhig'], [EINER, 'stolz', 0.3]]})], ['bruder', 596, schau(-0.8, 6)], ['match', 816, schau(-0.8, 7)]];
const SIE6: Rolle = {k: 1, r: [{t: -9, a: 'ruhe'}], l: [{t: -9, a: 'herz'}, {t: TOGGLE - 0.1, a: 'ruhe', d: 0.7}], x: [[-9, 0.1], [REGLER, 0.65, 0.5], [TOGGLE + 0.1, 0, 0.35]], y: [[-9, 0], [REGLER, 0.3, 0.5], [TOGGLE + 0.1, 0, 0.35]], miene: [[-9, 'weich'], [REGLER, 'stolz', 0.4], [TOGGLE + 0.02, 'ertappt', 0.2]]};
const ERW: Rolle = {k: 3, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'offen', dx: -30}, {t: WISCHA - 0.1, a: 'greift', dx: -40, d: 0.46}, {t: SCHWEIN + 0.3, a: 'ruhe', d: 0.6}], x: [[-9, 0.5], [WISCHA, -0.3, 0.5], [RUNTER + 0.1, 0.1, 0.5]], y: [[-9, 0.4], [WISCHA + 0.3, 0, 0.5], [RUNTER_E, 0.5, 0.5]], miene: [[-9, 'ernst'], [WISCHA + 0.05, 'stolz', 0.3], [SCHWEIN, 'ertappt', 0.14], [RUNTER_E, 'traurig', 0.4], [KRONE + 0.1, 'empoert', 0.25]]};
const SIEW: Rolle = {k: 3, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'offen', dx: -30}, {t: WISCHB - 0.1, a: 'greift', dx: -40, d: 0.46}, {t: KRONE + 0.25, a: 'ruhe', d: 0.6}], x: [[-9, 0.5], [WISCHB, -0.3, 0.5], [KRONE, 0, 0.3]], y: [[-9, 0.4], [WISCHB + 0.3, 0, 0.4], [KRONE, -0.4, 0.3]], miene: [[-9, 'ernst'], [WISCHB + 0.05, 'stolz', 0.3], [KRONE + 0.02, 'froh', 0.3]]};
const SIE9: Rolle = {k: 5, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.6], [T(8, 2), 0, 0.5]], miene: [[-9, 'stolz'], [T(8, 2), 'ernst', 0.3], [RUTSCH, 'ertappt', 0.3]]};
const SIE10: Rolle = {k: 2, x: [[-9, 0.5], [FREUND_E, 1, 0.5], [SCHAM, 0.2, 0.4]], y: [[-9, 0], [SCHAM + 0.1, 0.8, 0.5]], miene: [[-9, 'sorge'], [SCHAM, 'ertappt', 0.25], [KLEINER, 'angst', 0.3]]};
const ER10: Rolle = {k: 6, l: [{t: -9, a: 'winkt'}, {t: SCHAM + 0.1, a: 'seite', d: 0.6}], r: [{t: -9, a: 'seite'}], x: [[-9, 0.7], [KLEINER, -0.6, 0.4]], y: [[-9, 0], [KLEINER, -0.7, 0.4]], miene: [[-9, 'froh'], [KLEINER, 'sorge', 0.4]]};
const FR1: Rolle = {k: 4, l: [{t: -9, a: 'seite'}, {t: FREUND_E - 0.1, a: 'quer', d: 0.55}], r: [{t: -9, a: 'seite'}], x: [[-9, -0.7]], y: [[-9, 0.3]], miene: [[-9, 'grinst'], [SCHAM - 0.2, 'lacht', 0.3]]}, FR2: Rolle = {k: 7, l: [{t: -9, a: 'mund'}], r: [{t: -9, a: 'seite'}], x: [[-9, -0.9]], y: [[-9, 0.2]], miene: [[-9, 'grinst'], [SCHAM, 'lacht', 0.3]]};
const mann = (k: number, x: number, m: 'grinst' | 'froh' | 'stolz', hand: 'l' | 'r'): Rolle => ({k, l: [{t: -9, a: 'ruhe'}, ...(hand === 'l' ? [{t: ARME + k * 0.06, a: 'hoch' as const, d: 0.42}] : [])], r: [{t: -9, a: 'ruhe'}, ...(hand === 'r' ? [{t: ARME + k * 0.06, a: 'hoch' as const, d: 0.42}] : [])], x: [[-9, x], [ARME, 0, 0.4]], miene: [[-9, 'ernst'], [T(10, 3), 'ertappt', 0.25], [ARME + k * 0.06, m, 0.3]]});
const M1 = mann(1, 0.5, 'froh', 'l'), M2 = mann(0, 0, 'stolz', 'r'), M3 = mann(2, -0.5, 'grinst', 'r');
const SIE13: Rolle = {k: 1, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.8], [FELDER, 0.2, 0.4], [F1 + 0.1, 0.8, 0.4], [F2, 0, 0.35]], y: [[-9, 0], [F2, -0.4, 0.35]], miene: [[-9, 'genervt'], [F1 + 0.1, 'grinst', 0.3], [F2, 'ertappt', 0.2]]};
const ER13: Rolle = {k: 4, r: [{t: -9, a: 'ruhe'}], l: [{t: -9, a: 'ruhe'}], x: [[-9, -0.8], [FELDER, -0.2, 0.4], [F1, 0, 0.35], [F2 + 0.1, -0.8, 0.4]], y: [[-9, 0], [F1, -0.4, 0.35], [F2 + 0.1, 0, 0.35]], miene: [[-9, 'genervt'], [F1, 'ertappt', 0.2], [F2 + 0.1, 'grinst', 0.3]]};
const SIE12: Rolle = {k: 1, r: [{t: -9, a: 'ruhe'}], l: [{t: -9, a: 'ruhe'}, {t: LT - 1.1, a: 'herz', d: 0.95}], x: [[-9, 0], [SCHL + 0.1, 0.4, 0.5], [LT - 1.0, 0, 0.7]], miene: [[-9, 'ertappt'], [SCHL + 0.3, 'stolz', 0.4], [LT - 1.1, 'weich', 0.6]]};
/** Er mit Schweinsnase, du mit Krone */
export const Schwein: React.FC<{o: Rolle; t: number; x: number; y: number; s: number; ab: number; m?: number}> = ({o, t, x, y, s, ab}) => { const k = {wer: 'leon' as const, o, t, x, y, s}; return <><Fig {...k} /><AmKopf {...k}><Schweineohren dt={t - ab} /></AmKopf><AmKopf {...k} gesicht><Schnauze dt={t - ab} /></AmKopf></>; };
const Dame: React.FC<{o: Rolle; t: number; w?: number; x: number; y: number; s: number; ab: number; schief?: number; weg?: number}> = ({o, t, w, x, y, s, ab, schief, weg}) => { const k = {wer: 'sie' as const, o, t, w, x, y, s}; return <><Fig {...k} /><AmKopf {...k}><Krone dt={t - ab} schief={schief} weg={weg} /></AmKopf></>; };

// =====================================================================================================
const MANNER: [string, string, Wer][] = [['Ben, 23', '1,70 m', 'ben'], ['Paul, 25', '1,72 m', 'kumpel'], ['Tim, 24', '1,76 m', 'tim'], ['Finn, 26', '1,79 m', 'finn']], FOTO: Rolle = {l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, -0.3]], y: [[-9, -0.2]], miene: [[-9, 'froh']]};
/** Stapel der Tinder-Karten: gezeichnet werden nur die oberste und die darunter. Die fünfte bekommt ein LIKE */
const Stapel: React.FC<{t: number}> = ({t}) => { const Z5 = [...WISCHE, LIKE], M5 = [...MANNER, ['Leon, 24', '1,84 m', 'leon'] as [string, string, Wer]], k = Z5.filter((w) => t >= w + WD).length, eins = (i: number) => { const ab = i ? Z5[i - 1] + 0.1 : -9, [name, cm, wer] = M5[i]; return <Wischkarte key={i} name={name} cm={cm} like={i === 4} weg={ein(cl((t - Z5[i]) / WD))} nope={i === 0 ? 1 : cl((t - Z5[i] + (i === 4 ? 0.3 : 0.17)) / 0.14)} glanz={cl((t - ab) / 0.35)}><Fig wer={wer} o={{...FOTO, k: i}} t={1} x={EX} y={EY - 75} s={1.72} /></Wischkarte>; }; return <>{k < 4 && eins(k + 1)}{k < 5 && eins(k)}</>; };
const ZK = 1.035;
const Haken: React.FC<{t: number}> = ({t}) => { const rot = t >= FRESSE && t < MIT, c = rot ? P : K;
  return <Svg><Grund c={rot ? R : P} /><g style={rot ? {filter: 'grayscale(1) brightness(0.2) contrast(1.25)'} : undefined}><Um p={[894, 872]} z={0.86}><Stapel t={t} /></Um></g>
    <Um p={KOPF} z={1 + (ZK - 1) * cl(t / CHAT)}><Fig wer="sie" o={HK} t={t} x={X} y={Y} s={S} m={0} umriss={rot} /></Um><Blitz dt={t - 0.05} x={690} y={1230} />
    {rot ? <><Zeile t={t} y={560} gr={passt('HALT DEINE', 'g', 770)} c={c} w={[['HALT', -9], ['DEINE', -9]]} /><Zeile t={t} y={810} gr={passt('Fresse', 's', 760)} c={c} w={[['Fresse', FRESSE - 0.04, 's']]} /></>
      : t < FRESSE ? <Satz t={t} c={c} z={LANG} />
      : <><Zeile t={t} y={420} gr={passt('MIT DEINER', 'g', 776)} c={c} bis={VON} w={[['MIT', T(0, 3)], ['DEINER', T(0, 4)]]} /><Zeile t={t} y={680} gr={passt('Doppelmoral.', 's', 776)} c={R} bis={VON} w={[['Doppelmoral.', T(0, 5), 's']]} />
        <Zeile t={t} y={420} gr={passt('VON WEGEN', 'g', 776)} c={c} w={[['VON', VON + 0.03], ['WEGEN', T(0, 7)]]} /><Zeile t={t} y={690} gr={passt('innere Werte.', 's', 776)} c={R} w={[['innere', T(0, 8), 's'], ['Werte.', T(0, 9), 's']]} /></>}</Svg>; };

// ---------- Chat: oben du, unten er, dazwischen die Stange ----------
const SEAM = 1050, H = 46;
const Unten: React.FC<{t: number; wer: Wer; o: Rolle; hg: string; children?: React.ReactNode}> = ({t, wer, o, hg, children}) => <><rect y={SEAM} width={1080} height={880} fill={hg} /><FigH wer={wer} o={o} t={t} x={748} y={1790} s={1.24} halt={{r: <Handy dreh={-14} />}} /><rect x={-20} y={1790} width={1120} height={160} fill={TISCH} stroke={K} strokeWidth={8} />{children}</>;
const ChatSz: React.FC<{t: number; bar?: boolean}> = ({t, bar = true}) => { const e = 1 - seg(t, CHAT, CHAT_E, weich), sy = mix(SEAM, 1990, e), rot = t >= ROTT && t < NEU + 0.12, zi = rot ? 5 * Math.exp(-(t - ROTT) * 3) * Math.sin(t * 60) : 0, nu = seg(t, NEU, NEU_E, weich), w = seg(t, LOESCH, LOESCH_E, ein), b2 = NEU + 0.1, b3 = LOESCH - 0.02, b8 = T(3, 2) + 0.16, c = rot ? P : K;
  return <Svg><Grund c={rot ? R : P} /><Um p={[490, SEAM]} z={1 + 0.05 * seg(t, CHAT_E, LOESCH, lin) * (1 - seg(t, LOESCH, KARTE1 + 0.3, lin)) + 0.04 * seg(t, KARTE1 + 0.3, STUD, lin)}>
    <Zeile t={t} y={400} gr={passt('FRAGT ER NACH', 'g', 776)} c={K} bis={ROTT} w={[['FRAGT', T(1, 0)], ['ER', T(1, 1)], ['NACH', T(1, 2)]]} /><Zeile t={t} y={540} gr={100} x={670} max={420} c={K} bis={ROTT} w={[['DEINEM', T(1, 3)]]} /><Zeile t={t} y={720} gr={190} x={670} max={420} c={R} bis={ROTT} w={[['Gewicht,', T(1, 4), 's']]} />
    {t >= ROTT && <><Zeile t={t} y={400} gr={passt('BIST DU', 'g', 640)} c={c} bis={b2} w={[['BIST', T(1, 5)], ['DU', T(1, 6)]]} /><Zeile t={t} y={680} gr={210} x={670} max={430} c={c} bis={b2} w={[['beleidigt.', T(1, 7), 's']]} /></>}
    <Zeile t={t} y={400} gr={passt('ABER DEINE', 'g', 776)} c={K} bis={b3} w={[['ABER', Math.max(T(2, 0), b2 + 0.03)], ['DEINE', Math.max(T(2, 1), b2 + 0.1)]]} /><Zeile t={t} y={590} gr={180} x={670} max={420} c={K} bis={b3} w={[['erste', T(2, 2), 's']]} /><Zeile t={t} y={740} gr={180} x={670} max={420} c={K} bis={GROSS + 0.02} w={[['Frage:', T(2, 3), 's']]} />
    <Zeile t={t} y={410} gr={passt('Folg mir,', 's', 770)} c={R} bis={b8} w={[['Folg', T(3, 0), 's'], ['mir,', T(3, 1), 's']]} />
    <Zeile t={t} y={400} gr={passt('WENN DU DIE', 'g', 776)} c={K} w={[['WENN', b8 + 0.03], ['DU', Math.max(T(3, 3), b8 + 0.09)], ['DIE', Math.max(T(3, 4), b8 + 0.15)]]} /><Zeile t={t} y={600} gr={190} x={670} max={420} c={R} w={[['Wahrheit', T(3, 5), 's']]} /><Zeile t={t} y={730} gr={92} x={670} max={420} c={K} w={[['VERTRÄGST.', T(3, 6)]]} />
    {/* unten: Leon, dann der Nächste, dann leer mit der Folgen-Karte */}
    <g transform={`translate(0 ${n1(sy - SEAM)})`}><rect y={SEAM} width={1080} height={900} fill="#CFC6B5" /><FolgenKarte t={t} an={KARTE1} tipp={TIPP2} weg={99} y={1475} />
      {nu < 1 && <g transform={`translate(${n1(-1080 * nu)} 0)`}><Unten t={t} wer="leon" o={LEON} hg={SAND}><Blase x={582} y={1440} dt={t - WIEGT} seite="r" zeilen={['Wie viel', 'wiegst du?']} gr={74} fett={750} /></Unten></g>}
      {nu > 0 && w < 1 && <g transform={`translate(${n1(1080 * (1 - nu) - 1250 * w)} ${n1(120 * w)}) rotate(${n1(-16 * w)} 540 1900)`}><Unten t={t} wer="match" o={MATCH} hg="#D3C9B7"><Blase x={582} y={1290} dt={t < GROSS + 0.1 ? t - NEU_E + 0.2 : 0} seite="r" zeilen={['Hey, wie war', 'dein Tag?']} gr={62} /><Tippt x={560} y={1420} t={t} dt={t < KLEIN ? t - GROSS - 0.35 : 0} /><Blase x={582} y={1440} dt={t - KLEIN} seite="r" zeilen={['1,74 …']} gr={92} fett={800} /></Unten><Nope x={748} y={1590} s={1.3} u={cl((t - LOESCH + 0.16) / 0.12)} /></g>}</g>
    <g transform={`translate(${n1(zi)} 0)`}><clipPath id="obenc"><rect width={1080} height={n1(sy + 4)} /></clipPath><g clipPath="url(#obenc)"><FigH wer="sie" o={SIE2} t={t} x={mix(290, X, e)} y={mix(SEAM + 6, KOPF[1] + (Y - KOPF[1]) * ZK, e)} s={mix(1.2, S * ZK, e)} m={spricht(t, T(2, 4), EN(2))} halt={{l: t > CHAT + 0.16 ? <Handy dreh={14} /> : undefined}} /></g>
      <Blase x={445} y={900} dt={t < LOESCH ? t - GROSS : 0} seite="l" zeilen={['Wie groß', 'bist du?']} gr={88} fett={850} /></g>
    {bar && <Stange x={-40} y={n1(sy)} l={1160} h={H} rund={0} />}</Um></Svg>; };

// ---------- 4 und 5: die Studie ----------
const TY = 1800;
const StudSz: React.FC<{t: number; bar?: boolean}> = ({t, bar = true}) => { const u = seg(t, MANN, MANN_E, weich), h = aus(cl((t - HOCH) / 0.34)), h2 = aus(cl((t - HOCH - 0.1) / 0.34)), g = aus(cl((t - EINER) / 0.34)), b1 = T(4, 3) - 0.05, b2 = T(4, 8) - 0.06, z1 = seg(t, T(4, 4), T(4, 6) + 0.1, aus), z2 = seg(t, MANN_E - 0.1, EINER + 0.25, aus);
  return <Svg><Grund c={P} /><Um p={[484, 1500]} z={1 + 0.035 * seg(t, STUD_E, MANN, lin) * (1 - u) + 0.035 * seg(t, MANN_E, FILT_E, lin)}>
    {u < 1 && <g transform={`translate(${n1(-1080 * u)} 0)`}>{FRAUEN.map(([wer, x, o], i) => { const v = i === 1 ? h : i === 3 ? h2 : 0; return <FigH key={i} wer={wer} o={o} t={t} x={x} y={TY + 14 - 70 * v} s={0.92} halt={v > 0 ? {l: <Stiel x={0} y={0} u={v} oben="NUR" wort="GRÖSSER" r={i === 1 ? -4 : 3} />} : undefined} />; })}</g>}
    {u > 0 && <g transform={`translate(${n1(1080 * (1 - u))} 0)`}>{HINTEN.map(([wer, x, o], i) => <Fig key={i} wer={wer} o={o} t={t} x={x} y={TY - 190} s={0.86} />)}{VORN.map(([wer, x, o], i) => <FigH key={i} wer={wer} o={o} t={t} x={x} y={TY + 14 - (i === 1 ? 70 * g : 0)} s={0.9} halt={i === 1 && g > 0 ? {r: <Stiel x={0} y={0} u={g} oben="NUR" wort="KLEINER" r={4} />} : undefined} />)}</g>}
    <rect x={-60} y={TY + 20} width={1240} height={300} fill={TISCH} />{bar && <Stange x={-40} y={TY} l={1160} h={H} rund={0} />}</Um>
    <Zeile t={t} y={400} gr={passt('IN EINER', 'g', 640)} c={K} bis={b1} w={[['IN', Math.max(T(4, 0), STUD + 0.24)], ['EINER', Math.max(T(4, 1), STUD + 0.3)]]} /><Zeile t={t} y={650} gr={passt('US-Studie', 's', 776)} c={K} bis={b1} w={[['US-Studie', T(4, 2), 's']]} />
    <Zeile t={t} y={400} gr={passt('WOLLTE FAST JEDE', 'g', 776)} c={K} bis={b2} w={[['WOLLTE', T(4, 3)], ['FAST', T(4, 4)], ['JEDE', T(4, 5)]]} /><Zeile t={t} y={650} gr={passt('zweite Frau', 's', 776)} c={R} bis={b2} w={[['zweite', T(4, 6), 's'], ['Frau', T(4, 7), 's']]} />
    <Zeile t={t} y={400} gr={passt('NUR EINEN', 'g', 700)} c={K} bis={MANN + 0.14} w={[['NUR', T(4, 8)], ['EINEN', T(4, 9)]]} /><Zeile t={t} y={650} gr={passt('Größeren.', 's', 776)} c={R} bis={MANN + 0.14} w={[['Größeren.', T(4, 10), 's']]} />
    <Zeile t={t} y={400} gr={passt('NUR JEDER', 'g', 700)} c={K} bis={T(5, 4) - 0.05} w={[['NUR', Math.max(T(5, 0), MANN + 0.17)], ['JEDER', Math.max(T(5, 1), MANN + 0.24)]]} /><Zeile t={t} y={650} gr={passt('siebte Mann', 's', 776)} c={R} bis={T(5, 4) - 0.05} w={[['siebte', T(5, 2), 's'], ['Mann', T(5, 3), 's']]} />
    <Zeile t={t} y={400} gr={passt('WAR SO', 'g', 560)} c={K} w={[['WAR', T(5, 4)], ['SO', T(5, 5)]]} /><Zeile t={t} y={650} gr={passt('wählerisch.', 's', 776)} c={K} w={[['wählerisch.', T(5, 6), 's']]} />
    <Zahl x={490} y={852} gr={176} v={u > 0.5 ? 13.5 * z2 : 48.9 * z1} dt={u > 0.5 ? t - MANN_E + 0.12 : t < MANN + 0.2 ? t - T(4, 4) : 0} c={K} /><Beleg y={936} dt={t - T(4, 2)}>Yancey und Emerson 2014, 925 Kontaktanzeigen</Beleg></Svg>; };

// ---------- 6: dein Filter ----------
const FilterSz: React.FC<{t: number}> = ({t}) => { const b1 = T(6, 5) - 0.05, b2 = T(6, 8) - 0.05; return <Svg><Grund c={P} /><Um p={[490, 1250]} z={1 + 0.045 * seg(t, FILT, ZWEI_E, lin)}><Fig wer="sie" o={SIE6} t={t} x={250} y={2010} s={1.7} /><Filter x={672} y={1210} dt={t - FILT - 0.2} groesse={seg(t, REGLER, REGLER + 0.6, weich)} an={1 - seg(t, TOGGLE, TOGGLE + 0.14, io)} tipp={t - TOGGLE} s={0.98} /></Um>
    <Zeile t={t} y={400} gr={passt('UND DU WILLST', 'g', 776)} c={K} bis={b1} w={[['UND', Math.max(T(6, 0), FILT + 0.26)], ['DU', Math.max(T(6, 1), FILT + 0.32)], ['WILLST', T(6, 2)]]} /><Zeile t={t} y={560} gr={passt('MIR WAS VON', 'g', 700)} c={K} bis={b1} w={[['MIR', T(6, 3)], ['WAS', T(6, 4)]]} />
    <Zeile t={t} y={380} gr={100} c={K} bis={b2} w={[['VON', T(6, 5)]]} /><Zeile t={t} y={620} gr={passt('inneren Werten', 's', 776)} c={R} w={[['inneren', T(6, 6), 's'], ['Werten', T(6, 7), 's']]} /><Zeile t={t} y={770} gr={passt('ERZÄHLEN?', 'g', 620)} c={K} w={[['ERZÄHLEN?', T(6, 8)]]} /></Svg>; };

// ---------- 7: zweimal dasselbe, einmal Schwein, einmal Standards ----------
const SM = 960;
const Wisch: React.FC<{t: number; ab: number; x: number; y: number; s: number; children: (rot: number) => React.ReactNode}> = ({t, ab, x, y, s, children}) => { const u = ein(cl((t - ab) / 0.36)); return u >= 1 ? null : <g transform={`translate(${n1(x - 1150 * u)} ${n1(y - 60 * u)}) rotate(${n1(-22 * u)}) scale(${s})`}>{children(cl((t - ab + 0.12) / 0.16))}</g>; };
const kopfER = <Fig wer="match" o={{miene: [[-9, 'froh']]}} t={0.6} x={0} y={262} s={0.82} />, kopfSIE = <Fig wer="sie" o={{miene: [[-9, 'froh']]}} t={0.6} x={0} y={262} s={0.82} />;
const ZweiSz: React.FC<{t: number}> = ({t}) => { const u = seg(t, RUNTER, RUNTER_E, weich), sy = mix(1980, SM, u), x = mix(360, 250, u), s = mix(1.85, 1.08, u), y = mix(2010, SM + 10, u), b1 = T(7, 4) - 0.05, b2 = RUNTER + 0.1, b3 = T(7, 12) - 0.05; return <Svg><Grund c={P} /><Um p={[490, SEAM]} z={1 + 0.06 * seg(t, ZWEI, WARUM_E, lin)}>
  <Zeile t={t} y={400} gr={passt('SORTIERT ER NACH', 'g', 776)} c={K} bis={b1} w={[['SORTIERT', Math.max(T(7, 0), ZWEI + 0.2)], ['ER', T(7, 1)], ['NACH', T(7, 2)]]} /><Zeile t={t} y={650} gr={passt('Gewicht,', 's', 740)} c={K} bis={b1} w={[['Gewicht,', T(7, 3), 's']]} />
  <Zeile t={t} y={400} gr={passt('IST ER EIN', 'g', 740)} c={K} bis={b2} w={[['IST', T(7, 4)], ['ER', T(7, 5)], ['EIN', T(7, 6)]]} /><Zeile t={t} y={670} gr={passt('Schwein.', 's', 760)} c={R} bis={b2} w={[['Schwein.', T(7, 7), 's']]} />
  <Zeile t={t} y={500} gr={96} x={670} max={420} c={K} w={[['ER', b2 + 0.16], ['IST', b2 + 0.18]]} /><Zeile t={t} y={640} gr={150} x={670} max={430} c={K} w={[['Schwein.', b2 + 0.2, 's']]} />
  <clipPath id="zwei"><rect width={1080} height={n1(sy)} /></clipPath><g clipPath="url(#zwei)"><Schwein o={ERW} t={t} x={x} y={y} s={s} ab={SCHWEIN} /><Wisch t={t} ab={WISCHA} x={735} y={1330} s={1.1}>{(r) => <Karte x={0} y={0} name="Du, 24" zeile="Gewicht: ?" bild={kopfSIE} rot={r} hg="#CFC6B5" />}</Wisch></g>
  {u > 0 && <g transform={`translate(0 ${n1(sy - SM)})`}><rect y={SM} width={1080} height={980} fill={SAND} /><Dame o={SIEW} t={t} x={262} y={1886} s={1.24} ab={KRONE} /><Zeile t={t} y={1078} gr={66} x={670} max={420} c={K} bis={b3} w={[['SORTIERST', T(7, 8)], ['DU', T(7, 9)]]} /><Zeile t={t} y={1150} gr={66} x={670} max={420} c={K} bis={b3} w={[['NACH', T(7, 10)], ['GRÖSSE,', T(7, 11)]]} /><Wisch t={t} ab={WISCHB} x={705} y={1376} s={0.98}>{(r) => <Karte x={0} y={0} name="Er, 24" zeile="1,74 m" bild={kopfER} rot={r} hg="#CFC6B5" />}</Wisch>
    <Zeile t={t} y={1200} gr={104} x={670} max={420} c={K} w={[['HAST', T(7, 12)], ['DU', T(7, 13)]]} /><Zeile t={t} y={1370} gr={170} x={668} max={440} c={R} w={[['Standards.', T(7, 14), 's']]} /><Stange x={-40} y={SM - 23} l={1160} h={H} rund={0} /></g>}</Um></Svg>; };

// ---------- 8 bis 10 ----------
const WarumSz: React.FC<{t: number}> = ({t}) => <Svg><Grund c={TIEF} /><circle cx={490} cy={1250} r={520} fill="#4A443B" /><Zeile t={t} y={400} gr={passt('WARUM TUST', 'g', 776)} c={P} w={[['WARUM', T(8, 0)], ['TUST', T(8, 1)]]} /><Zeile t={t} y={670} gr={290} max={740} c={P} w={[['du', T(8, 2), 's'], ['das?', T(8, 3), 's']]} /><Um p={[490, 1250]} z={1 + 0.06 * seg(t, WARUM, FREUND_E, lin)}><Dame o={SIE9} t={t} x={490} y={2010} s={1.9} ab={-9} schief={-26 * seg(t, RUTSCH, RUTSCH + 0.34, aus)} /></Um></Svg>;
const BO = 1690;
const FreundSz: React.FC<{t: number}> = ({t}) => { const hs = 850, ss = hs / 1180, hm = 770, a = 40 * ss, kopfS = {wer: 'sie' as const, o: {l: [{t: -9, a: 'seite' as const}], r: [{t: -9, a: 'seite' as const}], ...SIE10}, t, x: 215, y: BO - 680 * ss - a, s: ss}, b1 = T(9, 7) - 0.06;
  return <Svg><Grund c={P} /><Um p={[490, 1250]} z={1 + 0.05 * seg(t, FREUND_E, MAEN_E, lin)}><rect x={-60} y={BO} width={1240} height={400} fill="#CFC6B5" /><path d={`M -60 ${BO} H 1180`} stroke={K} strokeWidth={7} />
    <Ganz wer="schatz" o={FR2} t={t} x={858} fuss={BO - 26} h={800} hose="#6E675C" schuh="#4A443B" /><Ganz wer="fremd" o={FR1} t={t} x={690} fuss={BO} h={815} hose="#8E877C" schuh="#2B2620" />
    <Ganz wer="match" o={ER10} t={t} x={432} fuss={BO} h={hm} hose="#4A443B" schuh={HELLW} /><Ganz wer="sie" o={SIE10} t={t} x={215} fuss={BO} h={hs} hose="#3B352D" schuh={R} absatz={40} /><AmKopf {...kopfS} gesicht><Wangen x={0} y={0} s={1} u={seg(t, SCHAM, SCHAM + 0.3)} /></AmKopf><AmKopf {...kopfS}><Krone dt={9} schief={-26} /></AmKopf>
    <Unterschied x0={300} x1={500} y0={BO - 1190 * ss + 24} y1={BO - 1180 * (hm / 1180) - 4} dt={t - KLEINER} text="" /><Blase x={625} y={866} dt={t - SCHAM + 0.35} seite="l" zeilen={['Süß.', 'So klein.']} gr={50} fett={750} /></Um>
    <Zeile t={t} y={360} gr={passt('WEIL DU DICH VOR', 'g', 776)} c={K} bis={b1} w={[['WEIL', T(9, 0)], ['DU', T(9, 1)], ['DICH', T(9, 2)], ['VOR', T(9, 3)]]} /><Zeile t={t} y={560} gr={passt('Freundinnen', 's', 776)} c={R} bis={b1} w={[['Freundinnen', T(9, 5), 's']]} /><Zeile t={t} y={680} gr={100} x={300} max={420} c={K} bis={b1} w={[['SCHÄMST,', T(9, 6)]]} />
    <Zeile t={t} y={380} gr={118} c={K} w={[['WENN', T(9, 7)], ['ER', T(9, 8)]]} /><Zeile t={t} y={600} gr={passt('kleiner ist.', 's', 776)} c={R} w={[['kleiner', T(9, 9), 's'], ['ist.', T(9, 10), 's']]} /></Svg>; };
const MaennerSz: React.FC<{t: number}> = ({t}) => { const b = T(10, 4) - 0.06; return <Svg><Grund c={SAND} /><Um p={[490, 1400]} z={1 + 0.04 * seg(t, MAEN_E, ENDE_E, lin)}><Fig wer="ben" o={M1} t={t} x={232} y={TY} s={1.06} /><Fig wer="finn" o={M3} t={t} x={794} y={TY} s={1.06} /><Schwein o={M2} t={t} x={490} y={TY + 14} s={1.2} ab={-9} /><Blase x={470} y={1120} dt={t - ARME - 0.5} seite="r" zeilen={['Ja. Und?']} gr={72} fett={800} /><rect x={-60} y={TY + 20} width={1240} height={300} fill={TISCH} /><Stange x={-40} y={TY} l={1160} h={H} rund={0} /></Um>
    <Zeile t={t} y={400} gr={passt('MÄNNER SIND AUCH', 'g', 776)} c={K} bis={b} w={[['MÄNNER', T(10, 0)], ['SIND', T(10, 1)], ['AUCH', T(10, 2)]]} /><Zeile t={t} y={650} gr={passt('oberflächlich.', 's', 776)} c={R} bis={b} w={[['oberflächlich.', T(10, 3), 's']]} />
    <Zeile t={t} y={400} gr={passt('DIE GEBEN', 'g', 740)} c={K} w={[['DIE', T(10, 4)], ['GEBEN', T(10, 5)]]} /><Zeile t={t} y={690} gr={310} c={R} w={[['es', T(10, 6), 's'], ['zu.', T(10, 7), 's']]} /></Svg>; };

// ---------- 11 und 12: die Frage, dann zurück ----------
const SchlussSz: React.FC<{t: number}> = ({t}) => { const b = LT - 0.46, h = LT - 0.27, w = t - LT, u = seg(t, HEIM, HEIM_E, aus), v = seg(t, SCHL, SCHL + 0.8, weich), fw = seg(t, SCHL - 0.16, SCHL + 0.02, lin), th = seg(t, SCHL, SCHL + 0.4, ein), b1 = T(11, 4) - 0.06, b2 = T(11, 7) - 0.05;
  return <Svg><Grund c={P} /><Um p={[490, 1400]} z={1 + 0.05 * seg(t, ENDE, SCHL, lin) * (1 - seg(t, SCHL, SCHL + 0.7, weich))}><Dame o={t < SCHL ? SIE13 : SIE12} t={t} w={w} x={mix(262, X, v)} y={mix(1836, Y, v)} s={mix(1.32, S, v)} ab={-9} weg={seg(t, SCHL + 0.25, SCHL + 0.6, lin)} /><Schwein o={ER13} t={t} x={n1(726 + 760 * seg(t, SCHL, SCHL + 0.55, ein))} y={1836} s={1.28} ab={-9} />{th < 1 && <g transform={`translate(0 ${n1(220 * th)})`}><rect x={-60} y={TY + 20} width={1240} height={300} fill={TISCH} /><Stange x={-40} y={TY} l={1160} h={H} rund={0} /></g>}</Um>
    <Zeile t={t} y={380} gr={passt('ALSO: WAS IST', 'g', 776)} c={K} bis={b1} w={[['ALSO:', T(11, 0)], ['WAS', T(11, 1)], ['IST', T(11, 2)]]} /><Zeile t={t} y={650} gr={passt('schlimmer?', 's', 776)} c={R} bis={b1} w={[['schlimmer?', T(11, 3), 's']]} />
    <Zeile t={t} y={400} gr={passt('NACH GEWICHT', 'g', 776)} c={K} bis={b2} w={[['NACH', T(11, 4)], ['GEWICHT', T(11, 5)]]} /><Zeile t={t} y={650} gr={passt('sortieren', 's', 776)} c={K} bis={b2} w={[['sortieren', T(11, 6), 's']]} />
    <Zeile t={t} y={400} gr={passt('ODER NACH', 'g', 700)} c={K} bis={SCHL - 0.06} w={[['ODER', T(11, 7)], ['NACH', T(11, 8)]]} /><Zeile t={t} y={680} gr={passt('Größe?', 's', 700)} c={R} bis={SCHL - 0.06} w={[['Größe?', T(11, 9), 's']]} />
    <Feld x={286} y={905} wort="GRÖSSE" t={t} pop={FELDER + 0.08} an={F2} weg={fw} /><Feld x={696} y={905} wort="GEWICHT" t={t} pop={FELDER} an={F1} weg={fw} />
    <Zeile t={t} y={400} gr={passt('UND BEVOR DU', 'g', 740)} c={K} bis={b} w={[['UND', T(12, 0)], ['BEVOR', T(12, 1)], ['DU', T(12, 2)]]} /><Zeile t={t} y={510} gr={84} c={K} bis={b} w={[['WIEDER', T(12, 3)], ['VON', T(12, 4)]]} /><Zeile t={t} y={690} gr={passt('inneren Werten', 's', 776)} c={R} bis={b} w={[['inneren', T(12, 5), 's'], ['Werten', T(12, 6), 's']]} /><Zeile t={t} y={815} gr={104} c={K} bis={b} w={[['REDEST:', T(12, 7)]]} />
    <FolgenKarte t={t} an={KARTE} tipp={TIPP} weg={HEIM + 0.12} y={1010} />
    <Satz t={t} c={K} z={[h, h, h, h, h, h]} /><g transform={`translate(${n1(700 * (1 - u))} 0)`}><Um p={[894, 872]} z={0.86}><Stapel t={-1} /></Um></g></Svg>; };

// ---------- Ablauf ----------
const Ein: React.FC<{x?: number; y?: number; children: React.ReactNode}> = ({x = 0, y = 0, children}) => <AbsoluteFill style={{transform: `translate(${n1(x)}px, ${n1(y)}px)`}}>{children}</AbsoluteFill>;
const Welt: React.FC = () => { const t = useCurrentFrame() / FPS;
  const quer = (a: number, e: number, A1: React.ReactNode, B1: React.ReactNode) => { const u = seg(t, a, e, weich); return <><Ein x={-1080 * u}>{A1}</Ein><Ein x={1080 * (1 - u)}>{B1}</Ein></>; }, hoch = (a: number, e: number, A1: React.ReactNode, B1: React.ReactNode) => { const u = seg(t, a, e, weich); return <><Ein y={-1920 * u}>{A1}</Ein><Ein y={1920 * (1 - u)}>{B1}</Ein></>; };
  if (t < CHAT) return <Haken t={t} />;
  if (t < STUD) return <ChatSz t={t} />;
  if (t < STUD_E) { const a = seg(t, STUD, STUD_E, weich), o = 1120 * seg(t, STUD + 0.06, STUD_E, (q) => mix(io(q), ein(q), 0.4)), y = SEAM + H / 2; return <><StudSz t={t} bar={false} />
    <AbsoluteFill style={{clipPath: `inset(0 0 ${n1(1920 - y)}px 0)`, transform: `translateY(${n1(-o)}px)`}}><ChatSz t={t} bar={false} /></AbsoluteFill><AbsoluteFill style={{clipPath: `inset(${y}px 0 0 0)`, transform: `translateY(${n1(o)}px)`}}><ChatSz t={t} bar={false} /></AbsoluteFill><Svg><Stange x={-40} y={n1(mix(SEAM, TY, a))} l={1160} h={H} rund={0} /></Svg></>; }
  if (t < FILT) return <StudSz t={t} />;
  if (t < FILT_E) return hoch(FILT, FILT_E, <StudSz t={t} />, <FilterSz t={t} />);
  if (t < ZWEI) return <FilterSz t={t} />;
  if (t < ZWEI_E) return quer(ZWEI, ZWEI_E, <FilterSz t={t} />, <ZweiSz t={t} />);
  if (t < WARUM) return <ZweiSz t={t} />;
  if (t < WARUM_E) return quer(WARUM, WARUM_E, <ZweiSz t={t} />, <WarumSz t={t} />);
  if (t < FREUND) return <WarumSz t={t} />;
  if (t < FREUND_E) return hoch(FREUND, FREUND_E, <WarumSz t={t} />, <FreundSz t={t} />);
  if (t < MAEN) return <FreundSz t={t} />;
  if (t < MAEN_E) return quer(MAEN, MAEN_E, <FreundSz t={t} />, <MaennerSz t={t} />);
  if (t < ENDE) return <MaennerSz t={t} />;
  if (t < ENDE_E) { const y = 1920 * (1 - seg(t, ENDE, ENDE_E, weich)); return <><MaennerSz t={t} /><AbsoluteFill style={{clipPath: `inset(${n1(y)}px 0 0 0)`}}><SchlussSz t={t} /></AbsoluteFill><Svg><Stange x={-40} y={n1(y - 50)} l={1160} h={H} rund={0} /></Svg></>; }
  return <SchlussSz t={t} />; };

export const Werte50: React.FC = () => { const t = useCurrentFrame() / FPS, blur = BLUR.some(([a, b]) => t >= a && t < b);
  return <AbsoluteFill style={{background: P}}><Edel.Provider value><Weichzug an={blur} n={8}><Welt /></Weichzug></Edel.Provider><Korn /><Audio src={staticFile('ep-werte/mix.wav')} /></AbsoluteFill>; };
export const WERTE_ZEITEN = {FRESSE, MIT, VON, WISCHE, LIKE, CHAT, CHAT_E, WIEGT, ROTT, NEU, NEU_E, TIPP1, GROSS, KLEIN, LOESCH, LOESCH_E, KARTE1, TIPP2, STUD, STUD_E, HOCH, MANN, MANN_E, EINER, FILT, FILT_E, REGLER, TOGGLE, ZWEI, ZWEI_E, WISCHA, SCHWEIN, RUNTER, RUNTER_E, WISCHB, KRONE, WARUM, WARUM_E, RUTSCH, FREUND, FREUND_E, SCHAM, KLEINER, MAEN, MAEN_E, ARME, ENDE, ENDE_E, FELDER, F1, F2, SCHL, KARTE, TIPP, HEIM, HEIM_E, LT};
const CER: Rolle = {l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.35]], y: [[-9, 0]], miene: [[-9, 'empoert']]}, CSIE: Rolle = {l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, -0.1]], y: [[-9, -0.35]], miene: [[-9, 'stolz']]};
export const CoverWerte: React.FC = () => <Edel.Provider value><AbsoluteFill><Svg><Grund c={P} /><text x={540} y={312} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={36} letterSpacing={10} fill="#8E877C">PSYCHO-FALLE #19</text>
  <Zeile t={9} x={540} y={450} gr={104} max={860} c={K} w={[['ER', 0], ['IST', 0], ['EIN', 0]]} /><Zeile t={9} x={540} y={640} gr={passt('Schwein.', 's', 620)} max={860} c={K} w={[['Schwein.', 0, 's']]} />
  <Zeile t={9} x={540} y={790} gr={118} max={860} c={K} w={[['DU', 0, 'g', R], ['HAST', 0]]} /><path d="M 298 818 Q 370 806 442 816" fill="none" stroke={R} strokeWidth={13} strokeLinecap="round" /><Zeile t={9} x={540} y={960} gr={passt('Standards.', 's', 800)} max={860} c={R} w={[['Standards.', 0, 's']]} />
  <Schwein o={CER} t={1.1} x={300} y={2010} s={1.55} ab={-9} /><Dame o={CSIE} t={1.1} x={778} y={2010} s={1.55} ab={-9} /></Svg></AbsoluteFill></Edel.Provider>;
