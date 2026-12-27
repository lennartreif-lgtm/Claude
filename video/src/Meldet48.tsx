// Paket 48 "Wenn er will, meldet er sich.", Psycho-Falle #20 (27.12.2026). Schnitt "Wortbild", ruhige Figuren.
// Leitmotiv: beide sitzen vor demselben leeren Chat und warten. Szenenplan: public/ep-meldet/storyboard.md
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-meldet/timeline.json';
import MUNDWEG from '../public/ep-meldet/mund.json';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel} from './components/Figuren2D';
import type {Rolle} from './components/Figuren2D';
import {Zeile, passt} from './components/Wortbild';
import type {Wort} from './components/Wortbild';
import {Stempel} from './components/BoellerWelt';
import {Blase, Tippt, Handy, Wahl} from './components/WerteWelt';
import {Chat, KorbHut, Kommentar, Antwort, Uhr, HandyTisch, getippt} from './components/MeldetWelt';
import {Weichzug} from './components/Uebergaenge';
import {Svg, Grund, Um, Fig, FigH, FolgenKarte, Korn, sprecher, n1, weich, lin} from './components/Wortbuehne';
import type {Wd} from './components/Wortbuehne';
import {cl, mix, mixZ, io, ein, aus, sanft, seg} from './components/Kamera';

const {papier: P, tusche: K, rot: R} = SW, SAND = '#DDD5C6', TIEF = '#2B2822';
const WORDS = tl.words as Wd[], FPS = 30, L = (z: number) => WORDS.filter((w) => w.line === z), T = (z: number, i: number) => L(z)[i].start, A = (z: number) => L(z)[0].start, EN = (z: number) => L(z)[L(z).length - 1].end;
export const MELDET_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LT = (MELDET_FRAMES - 1) / FPS, fr = (s: number) => Math.round(s * FPS) / FPS, auf = (s: number) => Math.floor(s * FPS) / FPS, spricht = sprecher(MUNDWEG as number[]);
// ---------- Zeitplan ----------
const FRESSE = auf(T(0, 2)), MIT = auf(T(0, 3)), HEYA = T(0, 6), HEYB = T(0, 9) - 0.05;
const REIN = fr(A(1) - 0.42), REIN_E = REIN + 0.52, TIPPA = T(1, 0) + 0.08, TIPPB = T(1, 3) + 0.22, WEGA = T(1, 5) - 0.02, WEGB = EN(1) + 0.02;
const HOCH = fr(A(2) - 0.12), ONLINE = T(2, 5) - 0.04;
const TISCH = fr(A(3) - 0.32), TISCH_E = TISCH + 0.46, UHR = T(3, 3) - 0.1, UHR_E = T(3, 7) + 0.1, SCHIEL = T(3, 7);
const FRAG = fr(A(4) - 0.34), FRAG_E = FRAG + 0.46, FELDA = T(4, 2), JA = T(4, 4), NEIN = T(4, 6), JA2 = T(5, 0) + 0.04, FELDER_WEG = T(5, 1) - 0.14, KOMM = T(5, 1) - 0.02, WEIL = T(5, 4);
const ER6 = fr(A(6) - 0.34), ER6_E = ER6 + 0.46, ST1 = auf(T(6, 6) + 0.02), TEIL = fr(T(6, 7) - 0.3), TEIL_E = TEIL + 0.46, ST2 = auf(T(6, 13) + 0.05);
const DOPP = auf(A(7) - 0.03), WORT7 = T(7, 2), NACHT = fr(A(8) - 0.04), KORB = fr(T(9, 5) + 0.02), PEIN = T(9, 12);
const AUCH = fr(A(10) - 0.3), AUCH_E = AUCH + 0.62, HELL = fr(A(11) - 0.3), HELL_E = HELL + 0.5, HEY = auf(T(11, 2)), BEIDE = T(11, 7);
const ENDE = fr(A(12) - 0.06), KARTE = T(12, 0) - 0.04, TIPP = T(12, 2) - 0.02, KWEG = A(13) + 0.05, HEIM = LT - 0.72;
const BLUR: [number, number][] = [[REIN, REIN_E], [HOCH, HOCH + 0.4], [TISCH, TISCH_E], [FRAG, FRAG_E], [ER6, ER6_E], [TEIL, TEIL_E], [KORB - 0.2, KORB + 0.02], [AUCH, AUCH_E], [HELL, HELL_E]];

// ---------- Grundstellung: du links vorn, er rechts dahinter ----------
const X = 292, Y = 2010, S = 1.72, EX = 782, EY = 2004, ES = 1.36;
const HD = {l: <Handy dreh={14} />}, HDR = {r: <Handy dreh={-14} />};
const G1 = passt('WENN ER WILL,', 'g', 776), G2 = passt('meldet er', 's', 740);
const Satz: React.FC<{t: number; c: string; z: number[]}> = ({t, c, z}) => <><Zeile t={t} y={440} gr={G1} c={c} w={[['WENN', z[0]], ['ER', z[1]], ['WILL,', z[2]]]} /><Zeile t={t} y={672} gr={G2} c={c} w={[['meldet', z[3], 's'], ['er', z[4], 's']]} /><Zeile t={t} y={826} gr={150} c={c} w={[['SICH.', z[5]]]} /></>;
const LANG = [-9, -9, -9, -9, -9, -9];
// ---------- Rollen: eine Geste je Satz ----------
const ERW: Rolle = {k: 4, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'glas'}], x: [[-9, 0.35]], y: [[-9, 0.95]], miene: [[-9, 'denkt'], [HEYA, 'froh', 0.4], [HEYB, 'sorge', 0.4]]};
const DU0: Rolle = {k: 1, l: [{t: -9, a: 'glas'}], r: [{t: -9, a: 'ruhe'}, {t: MIT - 0.1, a: 'herz', d: 0.75}], x: [[-9, 0.1]], y: [[-9, 0], [REIN - 0.25, 0.7, 0.5]], miene: [[-9, 'stolz'], [FRESSE - 0.05, 'ertappt', 0.12], [MIT + 0.05, 'stolz', 0.3]]};
const DU2: Rolle = {k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, -0.1], [ONLINE + 0.25, 0.3, 0.6]], y: [[-9, -1.15]], miene: [[-9, 'denkt'], [ONLINE + 0.05, 'ertappt', 0.2]]};
const DU3: Rolle = {k: 5, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'finger'}, {t: T(3, 3), a: 'ruhe', d: 0.9}], x: [[-9, -0.55], [SCHIEL - 0.1, 0.85, 0.45]], y: [[-9, -0.3], [SCHIEL - 0.1, 0.9, 0.45]], miene: [[-9, 'stolz'], [T(3, 3), 'froh', 0.4], [SCHIEL - 0.05, 'ertappt', 0.25]]};
const DU4: Rolle = {k: 3, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'glas'}], x: [[-9, 0.8], [JA - 0.1, 0.1, 0.4], [T(5, 6) - 0.15, 0, 0.4]], y: [[-9, 0], [JA - 0.1, -0.95, 0.4], [T(5, 6) - 0.1, -0.2, 0.4]], miene: [[-9, 'denkt'], [JA2, 'stolz', 0.3], [T(5, 5) - 0.05, 'ertappt', 0.2]]};
const ER4: Rolle = {k: 6, l: [{t: -9, a: 'glas'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, -0.8], [JA + 0.15, -0.1, 0.4], [T(5, 6) - 0.2, -0.9, 0.5]], y: [[-9, 0], [JA + 0.15, -0.95, 0.4], [T(5, 6) - 0.2, 0, 0.4]], miene: [[-9, 'denkt'], [T(5, 6) - 0.1, 'ernst', 0.4]]};
const ER6R: Rolle = {k: 4, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'glas'}], x: [[-9, 0.35]], y: [[-9, 0.95], [ST1 + 0.12, 0.1, 0.4]], miene: [[-9, 'denkt'], [ST1 + 0.05, 'ertappt', 0.2], [ST1 + 1, 'traurig', 0.5]]};
const DU6R: Rolle = {k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'glas'}], x: [[-9, 0.35]], y: [[-9, 0.95], [T(6, 10), -0.1, 0.5]], miene: [[-9, 'denkt'], [T(6, 10), 'stolz', 0.4]]};
const DU7: Rolle = {k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], miene: [[-9, 'ertappt']]};
const DU8: Rolle = {k: 5, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.7], [T(8, 2), 0, 0.5]], y: [[-9, 0.4], [T(8, 2), 0, 0.5], [T(9, 4) - 0.1, -1, 0.35]], duck: [[-9, 0], [KORB - 0.02, 34, 0.14], [KORB + 0.2, 8, 0.6]], miene: [[-9, 'ernst'], [T(8, 2), 'ertappt', 0.4], [A(9), 'sorge', 0.5], [T(9, 4) - 0.1, 'angst', 0.3], [HELL, 'ruhig', 0.3], [HEY - 0.1, 'froh', 0.4]]};
const ER8: Rolle = {k: 6, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], miene: [[-9, 'ruhig'], [HEY - 0.1, 'froh', 0.4]]};
const DU12: Rolle = {k: 1, l: [{t: -9, a: 'glas'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.7], [ENDE + 0.1, 0, 0.6], [LT - 1.2, 0.1, 0.7]], miene: [[-9, 'froh'], [ENDE + 0.2, 'denkt', 0.5], [T(12, 5) - 0.1, 'ertappt', 0.35], [LT - 1.2, 'stolz', 0.7]]};
const ER12: Rolle = {k: 4, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'glas'}], x: [[-9, -0.7], [ENDE + 0.1, 0.35, 0.8]], y: [[-9, 0], [ENDE + 0.1, 0.95, 0.8]], miene: [[-9, 'froh'], [LT - 1.4, 'denkt', 0.8]]};

// ---------- 0: der Satz ----------
const Haken: React.FC<{t: number; ohne?: boolean}> = ({t, ohne}) => { const rot = t >= FRESSE && t < MIT, c = rot ? P : K, z = 1 + 0.04 * cl(t / A(1));
  return <Svg><Grund c={rot ? R : P} /><Um p={[490, 1500]} z={z}><g style={rot ? {filter: 'grayscale(1) brightness(0.2) contrast(1.25)'} : undefined}><FigH wer="match" o={ERW} t={t} x={EX} y={EY} s={ES} halt={HDR} /></g>{!rot && <Tippt x={940} y={1270} t={t} dt={t < FRESSE ? 9 : t < HEYA ? 0 : t < HEYB + 0.3 ? t - HEYA : 0} />}
      <g style={rot ? {filter: 'grayscale(1) brightness(0.2) contrast(1.25)'} : undefined}><FigH wer="sie" o={DU0} t={t} x={X} y={Y} s={S} m={spricht(t, T(0, 4), EN(0))} halt={ohne ? undefined : HD} /></g></Um>
    {rot ? <><Zeile t={t} y={560} gr={passt('HALT DEINE', 'g', 770)} c={c} w={[['HALT', -9], ['DEINE', -9]]} /><Zeile t={t} y={810} gr={passt('Fresse', 's', 760)} c={c} w={[['Fresse', FRESSE - 0.04, 's']]} /></>
      : t < FRESSE ? <><Zeile t={t} y={320} gr={76} c={c} w={[['HALT', T(0, 0) + 0.05], ['DEINE', T(0, 1)]]} /><Satz t={t} c={c} z={LANG} /></>
      : <><Zeile t={t} y={320} gr={76} c={c} w={[['MIT', T(0, 3)]]} /><Satz t={t} c={c} z={[4, 5, 6, 7, 8, 9].map((i) => T(0, i))} /></>}</Svg>; };

// ---------- 1, 2: der leere Chat ----------
const Bild = <Fig wer="match" o={{miene: [[-9, 'froh']]}} t={0.6} x={290} y={318} s={0.5} />;
const CHY = 880, HP: [number, number] = [168, 1805]; // dein Handy im ersten Bild
const ChatSz: React.FC<{t: number; rein?: number}> = ({t, rein}) => { const text = getippt('Hey, wie geht’s?', t, TIPPA, TIPPB, WEGA, WEGB), h = seg(t, HOCH, HOCH + 0.42, aus), b1 = T(1, 4) - 0.1, b2 = A(2) - 0.1, b3 = T(2, 3) - 0.08, z = 1 + 0.045 * seg(t, REIN_E, HOCH, lin) + 0.03 * seg(t, HOCH, TISCH_E, lin);
  const w = rein === undefined ? '' : `translate(${n1(mix(HP[0], 490, rein))} ${n1(mix(HP[1], CHY + 473, rein))}) rotate(${n1(14 * (1 - rein))}) scale(${mixZ(0.2, 1, rein).toFixed(4)}) translate(-490 ${-CHY - 473})`;
  return <Svg>{rein === undefined && <Grund c={P} />}<Um p={[490, CHY]} z={z}><g transform={w || undefined}><Chat y={CHY} t={t} text={text} on={(t - ONLINE) / 0.2} bild={Bild} hoch={930} /></g>{t > ONLINE && t < ONLINE + 0.5 && <circle cx={336} cy={CHY + 166} r={n1(mix(20, 92, aus((t - ONLINE) / 0.5)))} fill="none" stroke="#5E8C4A" strokeWidth={9} opacity={1 - cl((t - ONLINE) / 0.5)} />}</Um>
    <g transform={`translate(0 ${n1(980 * (1 - h))})`}><Fig wer="sie" o={DU2} t={t} x={490} y={2150} s={1.72} /></g>
    <Zeile t={t} y={440} gr={passt('DU WILLST', 'g', 740)} c={K} bis={b1} w={[['DU', T(1, 0)], ['WILLST', T(1, 1)]]} /><Zeile t={t} y={690} gr={passt('ja auch.', 's', 740)} c={R} bis={b1} w={[['ja', T(1, 2), 's'], ['auch.', T(1, 3), 's']]} />
    <Zeile t={t} y={420} gr={passt('UND MELDEST DICH', 'g', 776)} c={K} bis={b2} w={[['UND', T(1, 4)], ['MELDEST', T(1, 5)], ['DICH', T(1, 6)]]} /><Zeile t={t} y={710} gr={passt('nicht.', 's', 700)} c={R} bis={b2} w={[['nicht.', T(1, 7), 's']]} />
    <Zeile t={t} y={440} gr={passt('DU GUCKST', 'g', 740)} c={K} bis={b3} w={[['DU', T(2, 0)], ['GUCKST', T(2, 1)]]} /><Zeile t={t} y={690} gr={300} c={R} bis={b3} w={[['nur,', T(2, 2), 's']]} />
    <Zeile t={t} y={430} gr={190} c={K} w={[['OB', T(2, 3)], ['ER', T(2, 4)]]} /><Zeile t={t} y={690} gr={passt('online ist.', 's', 770)} c={R} w={[['online', T(2, 5), 's'], ['ist.', T(2, 6), 's']]} /></Svg>; };

// ---------- 3: Handy umgedreht, die Uhr läuft ----------
const KANTE = 1610;
const TischSz: React.FC<{t: number}> = ({t}) => { const b1 = T(3, 3) - 0.1, std = mix(8.02, 11.25, seg(t, UHR, UHR_E, sanft)), ab = seg(t, TISCH + 0.1, TISCH + 0.5, ein); return <Svg><Grund c={SAND} /><Um p={[490, KANTE]} z={1 + 0.045 * seg(t, TISCH_E, FRAG_E, lin)}><Uhr x={790} y={1030} r={104} std={std} /><Fig wer="sie" o={DU3} t={t} x={400} y={KANTE + 4} s={1.42} m={spricht(t, T(3, 0), T(3, 6) + 0.3)} />
    <rect x={-60} y={KANTE} width={1200} height={400} fill="#8E7F68" stroke={K} strokeWidth={8} /><rect x={-60} y={KANTE} width={1200} height={30} fill="#A8987F" stroke={K} strokeWidth={6} /><HandyTisch x={730} y={n1(KANTE + 6 - 120 * (1 - ab))} s={1.45} /></Um>
    <Zeile t={t} y={420} gr={passt('ICH SCHREIB', 'g', 760)} c={K} bis={b1} w={[['ICH', T(3, 0)], ['SCHREIB', T(3, 1)]]} /><Zeile t={t} y={690} gr={passt('nicht.', 's', 660)} c={R} bis={b1} w={[['nicht.', T(3, 2), 's']]} />
    <Zeile t={t} y={420} gr={passt('ER SCHREIBT', 'g', 760)} c={K} w={[['ER', T(3, 3)], ['SCHREIBT', T(3, 4)]]} /><Zeile t={t} y={660} gr={passt('schon noch.', 's', 760)} c={R} w={[['schon', T(3, 5), 's'], ['noch.', T(3, 6), 's']]} /></Svg>; };

// ---------- 4, 5: die Frage, dann das Kommentarfeld ----------
const FrageSz: React.FC<{t: number}> = ({t}) => { const b1 = FELDER_WEG, b2 = T(5, 4) - 0.1, w = seg(t, FELDER_WEG, FELDER_WEG + 0.22, lin), txt = getippt('Weil ich …', t, WEIL + 0.1, WEIL + 0.75), fz = JA2 - 0.32;
  return <Svg><Grund c={P} /><Um p={[490, 1500]} z={1 + 0.04 * seg(t, FRAG_E, ER6_E, lin)}><FigH wer="sie" o={DU4} t={t} x={258} y={2004} s={1.36} halt={HDR} /><FigH wer="match" o={ER4} t={t} x={742} y={2004} s={1.3} halt={HD} /></Um>
    <Zeile t={t} y={350} gr={190} c={K} bis={b1} w={[['MUSS', T(4, 0)], ['ER', T(4, 1)]]} /><Zeile t={t} y={570} gr={passt('zuerst', 's', 640)} c={R} bis={b1} w={[['zuerst', T(4, 2), 's']]} /><Zeile t={t} y={750} gr={passt('SCHREIBEN?', 'g', 760)} c={K} bis={b1} w={[['SCHREIBEN?', T(4, 3)]]} />
    <Antwort x={285} y={970} wort="JA" t={t} pop={FELDA} an={JA} aus1={NEIN} an2={JA2} weg={w} /><Antwort x={695} y={970} wort="NEIN" t={t} pop={FELDA + 0.1} an={NEIN} aus1={JA2 - 0.15} weg={cl(w * 1.4)} />
    {t > fz && t < FELDER_WEG + 0.05 && <g transform={`translate(${n1(mix(520, 330, seg(t, fz, JA2, weich)))} ${n1(mix(1230, 1030, seg(t, fz, JA2, weich)))})`}><circle r={n1(t > JA2 ? mix(44, 120, aus(cl((t - JA2) / 0.3))) : 44)} fill="none" stroke={R} strokeWidth={9} opacity={n1(t > JA2 ? 1 - cl((t - JA2) / 0.3) : 1)} /><circle r={40} fill={R} opacity={0.85} /></g>}
    <Kommentar x={490} y={990} dt={t - KOMM} t={t} text={txt} />
    <Zeile t={t} y={420} gr={passt('DANN ERKLÄR', 'g', 760)} c={K} bis={b2} w={[['DANN', T(5, 1)], ['ERKLÄR', T(5, 2)]]} /><Zeile t={t} y={690} gr={320} c={R} bis={b2} w={[['mir,', T(5, 3), 's']]} />
    <Zeile t={t} y={420} gr={passt('WARUM NICHT', 'g', 760)} c={K} w={[['WARUM', T(5, 4)], ['NICHT', T(5, 5)]]} /><Zeile t={t} y={735} gr={350} c={R} w={[['du.', T(5, 6), 's']]} /></Svg>; };

// ---------- 6: dieselbe Haltung, zwei Urteile ----------
const SM = 960;
const TeilSz: React.FC<{t: number}> = ({t}) => { const u = seg(t, TEIL, TEIL_E, weich), sy = mix(1990, SM, u), x = mix(490, 235, u), s = mix(1.85, 1.16, u), y = mix(2010, SM + 6, u), b = TEIL + 0.12, kx = mix(490, 650, u), ky = mix(1735, 700, u), ks = mix(1.15, 0.7, u);
  return <Svg><Grund c={SAND} /><Um p={[490, SM]} z={1 + 0.035 * seg(t, ST2, DOPP, lin)}><clipPath id="to"><rect width={1080} height={n1(sy)} /></clipPath><g clipPath="url(#to)"><FigH wer="match" o={ER6R} t={t} x={x} y={y} s={s} halt={HDR} /></g>
      <Zeile t={t} y={420} gr={passt('SCHREIBT ER', 'g', 760)} c={K} bis={T(6, 3) - 0.08} w={[['SCHREIBT', T(6, 0)], ['ER', T(6, 1)]]} /><Zeile t={t} y={690} gr={passt('nicht,', 's', 660)} c={R} bis={T(6, 3) - 0.08} w={[['nicht,', T(6, 2), 's']]} />
      <Zeile t={t} y={420} gr={passt('HAT ER KEIN', 'g', 760)} c={K} bis={b} w={[['HAT', T(6, 3)], ['ER', T(6, 4)], ['KEIN', T(6, 5)]]} /><Zeile t={t} y={670} gr={passt('Interesse.', 's', 770)} c={R} bis={b} w={[['Interesse.', T(6, 6), 's']]} />
      <Zeile t={t} y={430} gr={82} x={670} max={420} c={K} w={[['ER', TEIL + 0.22], ['SCHREIBT', TEIL + 0.26]]} /><Zeile t={t} y={530} gr={82} x={670} max={420} c={K} w={[['NICHT:', TEIL + 0.3]]} />
      <g transform={`translate(${n1(kx)} ${n1(ky)}) scale(${n1(ks * 100) / 100})`}>{t > TEIL && <Stempel x={0} y={0} dt={t - ST1} text="KEIN INTERESSE" gr={72} b={630} />}</g>
      {u > 0 && <g transform={`translate(0 ${n1(sy - SM)})`}><rect y={SM} width={1080} height={1000} fill={P} /><path d={`M 0 ${SM} H 1080`} stroke={K} strokeWidth={10} /><FigH wer="sie" o={DU6R} t={t} x={235} y={1892} s={1.24} halt={HDR} />
        <Zeile t={t} y={1170} gr={82} x={670} max={420} c={K} w={[['DU', T(6, 8)], ['SCHREIBST', T(6, 7)]]} /><Zeile t={t} y={1270} gr={82} x={670} max={420} c={K} w={[['NICHT:', T(6, 9)]]} />
        <Stempel x={650} y={1440} dt={t - ST2} text="SOLL SICH BEMÜHEN" gr={42} b={446} /></g>}</Um></Svg>; };

// ---------- 7: Rot ----------
const RotSz: React.FC<{t: number}> = ({t}) => <Svg><Grund c={R} /><Um p={[490, 1300]} z={1 + 0.24 * seg(t, DOPP, NACHT, lin)}><Fig wer="sie" o={DU7} t={t} x={490} y={2010} s={1.75} umriss /></Um><Zeile t={t} y={400} gr={150} c={P} w={[['DAS', T(7, 0)], ['IST', T(7, 1)]]} /><Zeile t={t} y={660} gr={passt('Doppel-', 's', 776)} c={P} w={[['Doppel-', WORT7, 's']]} /><Zeile t={t} y={920} gr={passt('moral.', 's', 720)} c={P} w={[['moral.', WORT7 + 0.3, 's']]} /></Svg>;

// ---------- 8 bis 11: der Korb, dann das Licht ----------
const NachtSz: React.FC<{t: number}> = ({t}) => { const sw = seg(t, AUCH, AUCH_E, weich), h = seg(t, HELL, HELL_E, weich), dx = mix(490, 262, sw), ex = mix(1320, 742, sw), s = mix(1.95, 1.36, sw), y = mix(2010, 2004, sw), fall = ein(cl((t - KORB + 0.24) / 0.24)), wegk = seg(t, HELL - 0.02, HELL + 0.4, ein), duck = (t > KORB ? 34 * Math.exp(-(t - KORB) * 7) : 0), oben = mix(-900, 0, fall) + 0, wack = t > KORB ? 7 * Math.exp(-(t - KORB) * 4) * Math.sin((t - KORB) * 22) : 0, c = h > 0.5 ? K : P, b9 = T(9, 4) - 0.08, b9b = T(9, 8) - 0.08;
  const o8: Rolle = t < HELL ? DU8 : {...DU8, l: [{t: -9, a: 'ruhe'}, {t: HELL + 0.05, a: 'glas', d: 0.5}], x: [[-9, 0], [HEY - 0.2, 0.7, 0.5]], y: [[-9, 0]]}, oe: Rolle = t < HELL ? ER8 : {...ER8, r: [{t: -9, a: 'ruhe'}, {t: HELL + 0.05, a: 'glas', d: 0.5}], x: [[-9, 0], [HEY - 0.2, -0.7, 0.5]]};
  const neig = seg(t, AUCH_E + 0.08, HELL + 0.05, sanft), blinz = Math.sin(Math.PI * cl((t - AUCH_E - 0.26) / 0.2)), steig = -34 * seg(t, BEIDE + 0.15, ENDE, lin); // Körbe neigen sich zueinander und blinzeln, Blasen steigen
  const zu = Math.sin(Math.PI * cl((t - BEIDE + 0.05) / 0.3)) * 14;
  return <Svg><Grund c={TIEF} />{h < 1 && <circle cx={dx} cy={1250} r={n1(mix(540, 470, sw) * mix(0.55, 1, seg(t, NACHT, NACHT + 0.75, aus)))} fill="#4A443B" />}{h < 1 && sw > 0 && <circle cx={ex} cy={1250} r={470} fill="#4A443B" />}{h > 0 && <circle cx={490} cy={1500} r={n1(1750 * h)} fill={P} />}
    <Um p={[490, 1250]} z={1 + 0.05 * seg(t, NACHT, AUCH, lin) * (1 - sw)}><FigH wer="sie" o={o8} t={t} x={dx} y={y} s={s} halt={t > HELL + 0.3 ? HD : undefined} /><g transform={`translate(${n1(dx)} ${n1(y - 372 * s + (oben + duck) * s - 1500 * wegk)}) scale(${n1(s * 1000) / 1000}) rotate(${n1(-24 * wegk)})`}>{t > KORB - 0.26 && wegk < 1 && <KorbHut rot={seg(t, PEIN - 0.1, PEIN + 0.35, lin)} blick={[mix(0, 0.9, seg(t, PEIN, PEIN + 0.2, sanft)) * (1 - sw) + 0.8 * sw, 0.2]} lid={blinz} schraeg={wack + 6 * neig} />}</g></Um>
    {sw > 0 && <><FigH wer="match" o={oe} t={t} x={ex} y={2004} s={1.3} halt={t > HELL + 0.3 ? HDR : undefined} />{wegk < 1 && <g transform={`translate(${n1(ex)} ${n1(2004 - 372 * 1.3 - 1500 * wegk)}) scale(1.3) rotate(${n1(24 * wegk)})`}><KorbHut rot={1} blick={[-0.8 * sw, 0.2]} lid={blinz} schraeg={-6 * neig} /></g>}</>}
    <Zeile t={t} y={420} gr={passt('WARUM TUST', 'g', 776)} c={P} bis={A(9) - 0.08} w={[['WARUM', T(8, 0)], ['TUST', T(8, 1)]]} /><Zeile t={t} y={700} gr={300} max={740} c={P} bis={A(9) - 0.08} w={[['du', T(8, 2), 's'], ['das?', T(8, 3), 's']]} />
    <Zeile t={t} y={330} gr={130} c={P} bis={b9} w={[['WEIL', T(9, 0)], ['DU', T(9, 1)]]} /><Zeile t={t} y={580} gr={passt('Angst', 's', 690)} c="#E4574C" bis={b9} w={[['Angst', T(9, 2), 's']]} /><Zeile t={t} y={740} gr={118} c={P} bis={b9} w={[['HAST,', T(9, 3)]]} />
    <Zeile t={t} y={330} gr={130} c={P} bis={b9b} w={[['EINEN', T(9, 4)]]} /><Zeile t={t} y={590} gr={passt('Korb', 's', 640)} c="#E8A33D" bis={b9b} w={[['Korb', T(9, 5), 's']]} /><Zeile t={t} y={740} gr={118} c={P} bis={b9b} w={[['ZU', T(9, 6)], ['KRIEGEN.', T(9, 7)]]} />
    <Zeile t={t} y={400} gr={passt('UND DAS WÄR DIR', 'g', 776)} c={P} bis={AUCH + 0.1} w={[['UND', T(9, 8)], ['DAS', T(9, 9)], ['WÄR', T(9, 10)], ['DIR', T(9, 11)]]} /><Zeile t={t} y={640} gr={passt('peinlich.', 's', 776)} c="#E4574C" bis={AUCH + 0.1} w={[['peinlich.', T(9, 12), 's']]} />
    <Zeile t={t} y={430} gr={230} c={P} bis={HELL + 0.08} w={[['IHM', T(10, 0)]]} /><Zeile t={t} y={760} gr={passt('auch.', 's', 720)} c="#E8A33D" bis={HELL + 0.08} w={[['auch.', T(10, 1), 's']]} />
    {t > HELL + 0.1 && <><Zeile t={t} y={420} gr={passt('WER WILL,', 'g', 760)} c={c} bis={T(11, 4) - 0.08} w={[['WER', T(11, 0)], ['WILL,', T(11, 1)]]} /><Zeile t={t} y={670} gr={passt('meldet sich.', 's', 770)} c={R} bis={T(11, 4) - 0.08} w={[['meldet', T(11, 2), 's'], ['sich.', T(11, 3), 's']]} />
      <Zeile t={t} y={420} gr={passt('DAS GILT FÜR', 'g', 760)} c={K} bis={ENDE - 0.16} w={[['DAS', T(11, 4)], ['GILT', T(11, 5)], ['FÜR', T(11, 6)]]} /><Zeile t={t} y={720} gr={passt('beide.', 's', 760)} c={R} bis={ENDE - 0.16} w={[['beide.', T(11, 7), 's']]} />
      {t < ENDE && <g opacity={1 - seg(t, ENDE - 0.18, ENDE - 0.02, lin)}><g transform={`translate(${n1(zu)} ${n1(steig)})`}><Blase x={150} y={1160} dt={t - HEY} seite="l" zeilen={['Hey']} gr={104} fett={800} /></g><g transform={`translate(${n1(-zu)} ${n1(steig)})`}><Blase x={835} y={1160} dt={t - HEY - 0.03} seite="r" zeilen={['Hey']} gr={104} fett={800} /></g></g>}</>}</Svg>; };

// ---------- 12, 13: Schluss ----------
const SchlussSz: React.FC<{t: number}> = ({t}) => { const b = LT - 0.42, f = T(12, 2) - 0.08, g = A(13) - 0.06, h = LT - 0.27, w = t - LT, u = seg(t, ENDE, ENDE + 0.8, weich), dx = mix(262, X, u), ds = mix(1.36, S, u), ex = mix(742, EX, u), es = mix(1.3, ES, u), q = seg(t, HEIM, HEIM + 0.3, ein);
  return <Svg><Grund c={P} /><Um p={[490, 1500]} z={1}><FigH wer="match" o={ER12} t={t} w={w} x={ex} y={EY} s={es} halt={HDR} /><Tippt x={940} y={1270} t={t - LT} dt={t - (LT - 0.5)} /><FigH wer="sie" o={DU12} t={t} w={w} x={dx} y={mix(2004, Y, u)} s={ds} halt={HD} /></Um>
    <Zeile t={t} y={620} gr={passt('Folg mir,', 's', 770)} c={R} bis={f} w={[['Folg', T(12, 0), 's'], ['mir,', T(12, 1), 's']]} />
    <Zeile t={t} y={330} gr={passt('WENN DU DIE', 'g', 740)} c={K} bis={g} w={[['WENN', T(12, 2)], ['DU', T(12, 3)], ['DIE', T(12, 4)]]} /><Zeile t={t} y={580} gr={passt('Wahrheit', 's', 776)} c={R} bis={g} w={[['Wahrheit', T(12, 5), 's']]} /><Zeile t={t} y={740} gr={passt('VERTRÄGST.', 'g', 740)} c={K} bis={g} w={[['VERTRÄGST.', T(12, 6)]]} />
    <Zeile t={t} y={380} gr={118} c={K} bis={b} w={[['UND', T(13, 0)], ['BEVOR', T(13, 1)], ['DU', T(13, 2)]]} /><Zeile t={t} y={490} gr={92} c={K} bis={b} w={[['DAS', T(13, 3)]]} /><Zeile t={t} y={670} gr={passt('nächste Mal', 's', 770)} c={R} bis={b} spalt={0.2} w={[['nächste', T(13, 4), 's'], ['Mal', T(13, 5), 's']]} /><Zeile t={t} y={800} gr={118} c={K} bis={b} w={[['SAGST:', T(13, 6)]]} />
    <Satz t={t} c={K} z={[h, h, h, h, h, h]} />
    <FolgenKarte t={t} an={KARTE} tipp={TIPP} weg={KWEG} y={905} />
    {q < 1 && <g transform={`translate(490 980) scale(${n1((1 - q) * 100) / 100}) translate(-490 -980)`}>{t > A(13) + 0.08 && <g opacity={cl((t - A(13) - 0.08) / 0.1)}><text x={490} y={930} textAnchor="middle" fontFamily={F.sans} fontWeight={850} fontSize={57} letterSpacing={-1.8} fill={R}>MUSS ER ZUERST SCHREIBEN?</text></g>}<g transform="translate(0 -36)"><Wahl x={320} y={1066} wort="JA" dt={t - A(13) - 0.05} /><Wahl x={660} y={1066} wort="NEIN" dt={t - A(13) - 0.18} /></g></g>}</Svg>; };

// ---------- Ablauf ----------
const Ein: React.FC<{x?: number; y?: number; children: React.ReactNode}> = ({x = 0, y = 0, children}) => <AbsoluteFill style={{transform: `translate(${n1(x)}px, ${n1(y)}px)`}}>{children}</AbsoluteFill>;
const Schieb: React.FC<{u: number; a: React.ReactNode; b: React.ReactNode; hoch?: boolean}> = ({u, a, b, hoch}) => hoch ? <><Ein y={-1920 * u}>{a}</Ein><Ein y={1920 * (1 - u)}>{b}</Ein></> : <><Ein x={-1080 * u}>{a}</Ein><Ein x={1080 * (1 - u)}>{b}</Ein></>;
const Welt: React.FC = () => { const t = useCurrentFrame() / FPS;
  if (t < REIN) return <Haken t={t} />;
  if (t < REIN_E) { const u = seg(t, REIN, REIN_E, weich), v = seg(t, REIN + 0.04, REIN_E - 0.06, (q) => mix(io(q), ein(q), 0.5)); // sie hebt das Handy vors Bild, die Szene sinkt weg
    return <><Ein y={1960 * v}><Haken t={t} ohne /></Ein><AbsoluteFill style={{background: P, height: 1960 * v}} /><ChatSz t={t} rein={u} /></>; }
  if (t < TISCH) return <ChatSz t={t} />;
  if (t < TISCH_E) return <Schieb u={seg(t, TISCH, TISCH_E, weich)} a={<ChatSz t={t} />} b={<TischSz t={t} />} hoch />;
  if (t < FRAG) return <TischSz t={t} />;
  if (t < FRAG_E) return <Schieb u={seg(t, FRAG, FRAG_E, weich)} a={<TischSz t={t} />} b={<FrageSz t={t} />} />;
  if (t < ER6) return <FrageSz t={t} />;
  if (t < ER6_E) return <Schieb u={seg(t, ER6, ER6_E, weich)} a={<FrageSz t={t} />} b={<TeilSz t={t} />} />;
  if (t < DOPP) return <TeilSz t={t} />;
  if (t < NACHT) return <RotSz t={t} />;
  if (t < ENDE) return <NachtSz t={t} />;
  return <SchlussSz t={t} />; };

export const Meldet48: React.FC = () => { const t = useCurrentFrame() / FPS, blur = BLUR.some(([a, b]) => t >= a && t < b);
  return <AbsoluteFill style={{background: P}}><Edel.Provider value><Weichzug an={blur} n={8}><Welt /></Weichzug></Edel.Provider><Korn /><Audio src={staticFile('ep-meldet/mix.wav')} /></AbsoluteFill>; };
export const MELDET_ZEITEN = {FRESSE, MIT, HEYA, HEYB, REIN, REIN_E, TIPPA, TIPPB, WEGA, WEGB, HOCH, ONLINE, TISCH, TISCH_E, UHR, UHR_E, SCHIEL, FRAG, FRAG_E, FELDA, JA, NEIN, JA2, FELDER_WEG, KOMM, WEIL, ER6, ER6_E, ST1, TEIL, TEIL_E, ST2, DOPP, WORT7, NACHT, KORB, PEIN, AUCH, AUCH_E, HELL, HELL_E, HEY, BEIDE, ENDE, KARTE, TIPP, HEIM, JA13: A(13), LT};
export const CoverMeldet: React.FC = () => <Edel.Provider value><AbsoluteFill><Svg><Grund c={P} /><text x={540} y={312} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={36} letterSpacing={10} fill="#8E877C">PSYCHO-FALLE #20</text>
  <Zeile t={9} x={540} y={490} gr={passt('ER MELDET', 'g', 850)} max={860} c={K} w={[['ER', 0], ['MELDET', 0]]} /><Zeile t={9} x={540} y={640} gr={passt('SICH NICHT.', 'g', 850)} max={860} c={K} w={[['SICH', 0], ['NICHT.', 0]]} /><Zeile t={9} x={540} y={880} gr={215} max={870} c={K} w={[['DU', 0, 'g', R], ['auch', 0, 's'], ['nicht.', 0, 's']]} />
  <FigH wer="match" o={{...ER8, k: 6}} t={1.1} x={800} y={2004} s={1.5} halt={undefined} /><g transform={`translate(800 ${2004 - 372 * 1.5}) scale(1.5)`}><KorbHut rot={1} blick={[-0.9, 0.1]} /></g>
  <FigH wer="sie" o={{...DU7}} t={1.1} x={310} y={2004} s={1.7} /><g transform={`translate(310 ${2004 - 372 * 1.7}) scale(1.7)`}><KorbHut rot={1} blick={[0.9, 0.1]} schraeg={-3} /></g></Svg></AbsoluteFill></Edel.Provider>;
