// Paket 47 "Auf die inneren Werte kommt es an.", Psycho-Falle #19 (26.12.2026). Schnitt "Wortbild", ruhige Figuren.
// Leitmotiv: die Messlatte "AB 1,80". Ihre Schranke knallt über ihm zu, trennt euch im Chat und geht im Loop wieder auf. Szenenplan: public/ep-werte/storyboard.md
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
import {Stempel} from './components/BoellerWelt';
import {Messlatte, Stange, Rose, Blase, Tippt, Ganz, Karte, Handy, Wischkarte, Blitz, Match, Aufloesen} from './components/WerteWelt';
import {Antwort} from './components/MeldetWelt';
import {Weichzug} from './components/Uebergaenge';
import {Svg, Grund, Um, Fig, FigH, FolgenKarte, Korn, sprecher, n1, weich, lin} from './components/Wortbuehne';
import type {Wd} from './components/Wortbuehne';
import {cl, mix, mixZ, io, ein, aus, sanft, seg, federSchwing} from './components/Kamera';

const {papier: P, tusche: K, rot: R} = SW, SAND = '#DDD5C6', TIEF = '#2B2822';
const WORDS = tl.words as Wd[], FPS = 30, L = (z: number) => WORDS.filter((w) => w.line === z), T = (z: number, i: number) => L(z)[i].start, A = (z: number) => L(z)[0].start, EN = (z: number) => L(z)[L(z).length - 1].end;
export const WERTE_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LT = (WERTE_FRAMES - 1) / FPS, fr = (s: number) => Math.round(s * FPS) / FPS, auf = (s: number) => Math.floor(s * FPS) / FPS, spricht = sprecher(MUNDWEG as number[]);
// ---------- Zeitplan ----------
const FRESSE = auf(T(0, 2)), MIT = auf(T(0, 3)), BLICK = A(1) - 0.1, ZU = fr(T(1, 5)), KNICK = ZU + 0.3;
const RAST1 = fr(A(1) - 0.02), RAST2 = fr(T(1, 1)), RAST3 = fr(T(1, 2));
const WISCHE = [0, 1, 2, 3].map((i) => MIT + 0.1 + (i * (A(1) - MIT - 0.92)) / 3), WD = 0.34, OFFEN = fr(A(1) - 0.16), OFFEN_E = OFFEN + 0.44;
const CHAT = fr(A(2) - 0.36), CHAT_E = CHAT + 0.5, WITZ = T(2, 4) - 0.1, LACH = T(2, 8) - 0.25, FRAGT = T(3, 3) - 0.06, TIPP1 = EN(3) + 0.02, ZAHL = T(4, 0) - 0.05, LOESCH = fr(T(4, 3) + 0.05), LOESCH_E = LOESCH + 0.42;
const GRUND = A(5) - 0.02, KARTE1 = T(6, 0) - 0.04, TIPP2 = T(6, 2) - 0.02, AUF = fr(T(7, 0) - 0.12), AUF_E = AUF + 0.45, WIEGT = T(7, 2) - 0.06;
const ROTT = auf(T(7, 5) - 0.05), DRUECK = fr(T(7, 6) - 0.1), DRUECK_E = DRUECK + 0.62, BEL = T(7, 9);
const WARUM = fr(A(8) - 0.34), WARUM_E = WARUM + 0.46, SCHUH = fr(A(9) - 0.3), SCHUH_E = SCHUH + 0.46, HOCH1 = fr(T(9, 4) + 0.02), HOCH = fr(T(9, 5) + 0.14), HOCH_E = HOCH + 0.42, FAHRT = fr(T(9, 6) - 0.1), FAHRT_E = FAHRT + 0.66;
const GES = fr(A(10) - 0.34), GES_E = GES + 0.42, WISCH1 = fr(T(10, 4) - 0.08), IHM = fr(T(10, 5) - 0.3), IHM_E = IHM + 0.5, WISCH2 = fr(T(10, 9) - 0.05), STEMPEL = auf(T(10, 9) + 0.12);
const ENDE = fr(A(11) - 0.32), ENDE_E = ENDE + 0.48, FELDA = T(11, 3), JA = T(11, 4), NEIN = T(11, 6), JA2 = T(12, 0) + 0.04, DEL = fr(T(12, 6) - 0.04), NEIN2 = T(12, 7) + 0.04, FELDER_WEG = T(12, 9) - 0.12, KAFFEE = auf(T(12, 9) + 0.08);
const SCHL = fr(A(13) - 0.06), KARTE = SCHL + 0.12, TIPP = T(13, 3), HEIM = LT - 0.6, HEIM_E = LT - 0.14;
const BLUR: [number, number][] = [[CHAT, CHAT_E], [LOESCH, LOESCH_E], [DRUECK, DRUECK_E - 0.1], [WARUM, WARUM_E], [SCHUH, SCHUH_E], [FAHRT + 0.05, FAHRT_E], [GES, GES_E], [IHM, IHM_E], [ENDE, ENDE_E]];

const X = 285, Y = 2010, S = 1.75, EX = 690, EY = 1957, ES = 1.75, PX = 800, Y180 = 1024;
const KOPF: [number, number] = [X, Y - 372 * S];
const G1 = passt('AUF DIE INNEREN', 'g', 776), G2 = passt('Werte', 's', 640), G3 = 118;
const satz1 = (a: number, b: number, c: number): Wort[] => [['AUF', a], ['DIE', b], ['INNEREN', c]];
const Satz: React.FC<{t: number; c: string; z: number[]}> = ({t, c, z}) => <><Zeile t={t} y={440} gr={G1} c={c} w={satz1(z[0], z[1], z[2])} /><Zeile t={t} y={668} x={420} gr={G2} c={c} w={[['Werte', z[3], 's']]} /><Zeile t={t} y={802} gr={G3} c={c} x={352} max={505} w={[['KOMMT', z[4]], ['ES', z[5]], ['AN.', z[6]]]} /></>;
const LANG = [-9, -9, -9, -9, -9, -9, -9];
// ---------- Rollen: eine Geste je Satz ----------
const HK: Rolle = {k: 1, r: [{t: -9, a: 'ruhe'}], l: [{t: -9, a: 'herz'}, {t: ZU + 0.25, a: 'ruhe', d: 0.8}], x: [[-9, 0], [BLICK, 0.85, 0.6]], y: [[-9, 0], [ZU, 0.1, 0.4]], miene: [[-9, 'weich'], [FRESSE - 0.05, 'ertappt', 0.12], [MIT + 0.05, 'stolz', 0.25], [ZU + 0.05, 'ernst', 0.4]]};
const ER1: Rolle = {k: 3, l: [{t: -9, a: 'gitter', dx: 52, dy: 76}], r: [{t: -9, a: 'ruhe'}], x: [[-9, -0.75], [ZU + 0.05, 0.1, 0.4]], y: [[-9, -0.35], [RAST1, -0.85, 0.5], [ZU + 0.02, -1, 0.3]], duck: [[-9, 0], [ZU - 0.02, 26, 0.16], [ZU + 0.22, 8, 0.6]], miene: [[-9, 'froh'], [RAST1 + 0.1, 'denkt', 0.4], [RAST2 + 0.1, 'sorge', 0.4], [ZU - 0.02, 'ertappt', 0.12], [ZU + 0.6, 'traurig', 0.6]]};
const SIE2: Rolle = {k: 2, l: [{t: -9, a: 'glas'}], r: [{t: -9, a: 'ruhe'}, {t: LACH, a: 'mund', d: 0.7}, {t: FRAGT - 0.7, a: 'ruhe', d: 0.7}], x: [[-9, 0.25], [FRAGT - 0.4, 0.45, 0.6], [GRUND, -0.55, 0.5], [KARTE1, 0, 0.4], [AUF + 0.1, 0.6, 0.4], [ROTT, 0.1, 0.3]], y: [[-9, 0.55], [LACH, -0.2, 0.5], [FRAGT - 0.3, 0.35, 0.5], [GRUND, 0.1, 0.5], [KARTE1, 0, 0.4], [AUF + 0.1, 0.4, 0.4], [ROTT, 0, 0.3]], lach: [[-9, 0], [LACH, 1, 0.3], [A(3) - 0.1, 0, 0.5]], miene: [[-9, 'ruhig'], [WITZ + 0.5, 'froh', 0.4], [LACH, 'lacht', 0.3], [A(3) - 0.05, 'ruhig', 0.5], [FRAGT - 0.1, 'denkt', 0.4], [ZAHL + 0.35, 'genervt', 0.35], [GRUND, 'ertappt', 0.4], [KARTE1 + 0.1, 'ruhig', 0.4], [WIEGT + 0.25, 'ertappt', 0.2], [ROTT, 'empoert', 0.25]]};
const ER2: Rolle = {k: 4, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'glas'}], x: [[-9, -0.35]], y: [[-9, 0.35], [LACH + 0.2, -0.5, 0.5], [FRAGT + 0.4, -0.2, 0.5]], miene: [[-9, 'froh'], [LACH + 0.1, 'grinst', 0.4], [FRAGT + 0.35, 'ertappt', 0.3], [ZAHL + 0.1, 'sorge', 0.4], [LOESCH - 0.1, 'ertappt', 0.2]]};
const ER3: Rolle = {k: 4, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'glas'}], x: [[-9, -0.35]], y: [[-9, 0.2], [WIEGT, -0.35, 0.5]], miene: [[-9, 'froh'], [WIEGT, 'denkt', 0.4], [ROTT, 'ertappt', 0.2]]};
const SIE9: Rolle = {k: 5, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.6], [T(8, 2), 0, 0.5]], miene: [[-9, 'ernst'], [T(8, 2), 'ertappt', 0.4]]};
const SIE10: Rolle = {k: 2, x: [[-9, 0.7]], y: [[-9, 0.2], [HOCH, 0.95, 0.6]], miene: [[-9, 'froh'], [HOCH + 0.2, 'angst', 0.4]]};
const ER10: Rolle = {k: 6, l: [{t: -9, a: 'gitter', dx: 52, dy: 76}], r: [{t: -9, a: 'seite'}], x: [[-9, -0.7]], y: [[-9, 0], [HOCH + 0.1, -1, 0.7]], miene: [[-9, 'froh'], [HOCH + 0.5, 'grinst', 0.4]]};
const SIE11: Rolle = {k: 3, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'offen', dx: -30}, {t: WISCH1 - 0.1, a: 'greift', dx: -40, d: 0.46}], x: [[-9, 0.2], [WISCH1, -0.4, 0.5], [IHM + 0.1, 0.2, 0.5]], y: [[-9, 0.6], [WISCH1 + 0.4, 0, 0.5], [IHM + 0.1, 0.8, 0.5]], miene: [[-9, 'ernst'], [WISCH1 + 0.1, 'stolz', 0.4], [STEMPEL, 'empoert', 0.25]]};
const ER11: Rolle = {k: 3, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'offen', dx: -30}, {t: WISCH2 - 0.1, a: 'greift', dx: -40, d: 0.46}], x: [[-9, 0.2], [WISCH2, -0.4, 0.5]], y: [[-9, 0.6], [WISCH2 + 0.3, 0, 0.5]], miene: [[-9, 'ernst'], [WISCH2 + 0.05, 'stolz', 0.3], [STEMPEL + 0.1, 'ertappt', 0.2]]};
const SIE13: Rolle = {k: 1, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.3], [FELDA - 0.2, 0, 0.5], [T(12, 1), 0.7, 0.4], [NEIN2 + 0.1, 0.1, 0.4], [KAFFEE - 0.1, 0.7, 0.4]], y: [[-9, 0], [FELDA - 0.2, -0.7, 0.5], [T(12, 1), 0, 0.4]], miene: [[-9, 'denkt'], [T(12, 2), 'ertappt', 0.3], [NEIN2 + 0.1, 'ruhig', 0.3], [KAFFEE, 'froh', 0.4]]};
const ER13: Rolle = {k: 4, r: [{t: -9, a: 'ruhe'}], l: [{t: -9, a: 'ruhe'}, {t: DEL - 0.75, a: 'greift', d: 0.42}, {t: DEL - 0.24, a: 'offen', dx: 95, d: 0.32}, {t: DEL + 0.55, a: 'ruhe', d: 0.6}], x: [[-9, -0.3], [FELDA - 0.2, 0, 0.5], [T(12, 1), -0.7, 0.4], [NEIN2 + 0.1, -0.4, 0.4]], y: [[-9, 0], [FELDA - 0.2, -0.7, 0.5], [T(12, 1), 0, 0.4]], miene: [[-9, 'traurig'], [FELDA - 0.2, 'denkt', 0.4], [T(12, 1), 'stolz', 0.4], [NEIN2 + 0.1, 'denkt', 0.4], [KAFFEE + 0.18, 'froh', 0.35]]};
const SIE12: Rolle = {k: 1, r: [{t: -9, a: 'ruhe'}], l: [{t: -9, a: 'ruhe'}, {t: LT - 1.1, a: 'herz', d: 0.95}], x: [[-9, 0.7], [SCHL + 0.1, 0, 0.7]], miene: [[-9, 'froh'], [LT - 1.1, 'weich', 0.6]]};
const ROSE = {l: <Rose />};

// =====================================================================================================
const RAST: [number, number][] = [[RAST1, 62], [RAST2, 36], [RAST3, 21]], rast = (t: number) => RAST.reduce((v, [a, z]) => mix(v, z, aus(cl((t - a) / 0.14))), 86);
const winkel = (t: number) => t < ZU - 0.12 ? rast(t) : t < ZU ? 21 * (1 - ein((t - ZU + 0.12) / 0.12)) : 7 * Math.abs(Math.sin((t - ZU) * 17)) * Math.exp(-(t - ZU) * 9);
const MANN: [string, string, Wer][] = [['Ben, 23', '1,70 m', 'ben'], ['Paul, 25', '1,72 m', 'kumpel'], ['Tim, 24', '1,76 m', 'tim'], ['Finn, 26', '1,79 m', 'finn']], FOTO: Rolle = {l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, -0.3]], y: [[-9, -0.2]], miene: [[-9, 'froh']]};
/** Stapel der Tinder-Karten: gezeichnet werden nur die oberste und die darunter */
const Stapel: React.FC<{t: number; auf?: number; er: React.ReactNode}> = ({t, auf = 0, er}) => { const k = WISCHE.filter((w) => t >= w + WD).length, eins = (i: number) => { const ab = i ? WISCHE[i - 1] + 0.1 : -9; if (i > 3) return <Wischkarte key={i} name="Jonas, 24" cm="1,74 m" auf={auf} glanz={cl((t - ab) / 0.35)}>{er}</Wischkarte>; const [name, cm, wer] = MANN[i]; return <Wischkarte key={i} name={name} cm={cm} weg={ein(cl((t - WISCHE[i]) / WD))} nope={cl((t - WISCHE[i] + 0.17) / 0.14)} glanz={cl((t - ab) / 0.35)}><Fig wer={wer} o={{...FOTO, k: i}} t={1} x={EX} y={EY - 75} s={1.72} /></Wischkarte>; }; return <>{k < 4 && eins(k + 1)}{eins(k)}</>; };
const Haken: React.FC<{t: number}> = ({t}) => { const rot = t >= FRESSE && t < MIT, c = rot ? P : K, z = 1 + 0.035 * cl(t / A(1)), v = seg(t, BLICK, BLICK + 0.7, weich), b0 = T(1, 3) - 0.08, b1 = CHAT + 0.1, st = t > ZU ? 9 * Math.exp(-(t - ZU) * 9) * Math.sin((t - ZU) * 60) : 0, rk = 0.9 * aus(cl((t - KNICK) / 0.5)), vor = seg(t, OFFEN + 0.21, OFFEN_E, io), bw = A(1) - 0.06;
  return <Svg><Grund c={rot ? R : P} />
    <g transform={`translate(${n1(st)} ${n1(st * 0.6)})`}><Um p={[690, 1560]} z={1 + 0.09 * v}>{t < OFFEN_E ? <g style={rot ? {filter: 'grayscale(1) brightness(0.2) contrast(1.25)'} : undefined}><Stapel t={t} auf={seg(t, OFFEN, OFFEN_E, io)} er={<><Messlatte x={PX} boden={1960} y180={Y180} a={winkel(t)} l={330} /><Er o={ER1} t={t} /></>} /></g> : <Messlatte x={PX} boden={1960} y180={Y180} a={winkel(t)} l={330} stange={t < CHAT} />}
      <Um p={KOPF} z={z}><g transform={`translate(${n1(-70 * v)} 0)`}><Fig wer="sie" o={HK} t={t} x={X} y={Y} s={S} m={spricht(t, T(0, 4), EN(0))} umriss={rot} /></g></Um>
      {t >= OFFEN_E ? <Er o={ER1} t={t} knick={rk} /> : vor > 0 && <><clipPath id="vor"><rect x={n1(mix(660, -60, vor))} y={-60} width={n1(mix(894, 1140, seg(t, OFFEN, OFFEN_E, io)) - mix(660, -60, vor))} height={n1(mix(1636, 1980, seg(t, OFFEN, OFFEN_E, io)) + 60)} /></clipPath><g clipPath="url(#vor)"><Er o={ER1} t={t} /></g></>}</Um></g><Blitz dt={t - 0.05} x={690} y={1230} />
    {rot ? <><Zeile t={t} y={560} gr={passt('HALT DEINE', 'g', 770)} c={c} w={[['HALT', -9], ['DEINE', -9]]} /><Zeile t={t} y={810} gr={passt('Fresse', 's', 760)} c={c} w={[['Fresse', FRESSE - 0.04, 's']]} /></>
      : t < FRESSE ? <><Zeile t={t} y={332} gr={76} c={c} w={[['HALT', T(0, 0) + 0.05], ['DEINE', T(0, 1)]]} /><Satz t={t} c={c} z={LANG} /></>
      : t < bw ? <><Zeile t={t} y={332} gr={76} c={c} w={[['MIT', T(0, 3)]]} /><Satz t={t} c={c} z={[4, 5, 6, 7, 8, 9, 10].map((i) => T(0, i))} /></>
      : <><Zeile t={t} y={400} gr={passt('DEINE INNEREN', 'g', 776)} c={K} bis={b0} w={[['DEINE', Math.max(T(1, 0), OFFEN + 0.32)], ['INNEREN', T(1, 1)]]} /><Zeile t={t} y={660} gr={passt('Werte', 's', 600)} x={400} c={K} bis={b0} w={[['Werte', T(1, 2), 's']]} /><Zeile t={t} y={400} gr={124} c={K} bis={b1} w={[['FANGEN', T(1, 3)], ['BEI', T(1, 4)]]} /><Zeile t={t} y={660} gr={320} x={400} max={600} c={R} bis={b1} w={[['1,80', T(1, 5), 's']]} /><Zeile t={t} y={790} gr={118} x={400} c={K} bis={b1} w={[['AN.', T(1, 7)]]} /></>}
    </Svg>; };
const Er: React.FC<{o: Rolle; t: number; w?: number; knick?: number; umriss?: boolean; dy?: number}> = ({o, t, w = t, knick = 0, umriss, dy = 0}) => <g transform={`translate(0 ${n1(dy)})`} style={umriss ? {filter: 'grayscale(1) brightness(0.2) contrast(1.25)'} : undefined}><FigH wer="match" o={o} t={t} w={w} x={EX} y={EY} s={ES} halt={{l: <Rose knick={knick} />}} /></g>;

// ---------- Chat: oben du, unten er, dazwischen die Schranke ----------
const SEAM = 1050, H = 46;
const Unten: React.FC<{t: number; o: Rolle; hg: string; children?: React.ReactNode}> = ({t, o, hg, children}) => <><rect y={SEAM} width={1080} height={880} fill={hg} /><FigH wer="match" o={o} t={t} x={748} y={1790} s={1.24} halt={{r: <Handy dreh={-14} />}} /><rect x={-20} y={1790} width={1120} height={160} fill="#8E7F68" stroke={K} strokeWidth={8} />{children}</>;
const ChatSz: React.FC<{t: number}> = ({t}) => { const d = seg(t, DRUECK, DRUECK_E, (u) => mix(io(u), ein(u), 0.4)), sy = mix(SEAM, 2010, d), rot = t >= ROTT, zi = rot ? 5 * Math.exp(-(t - ROTT) * 3) * Math.sin(t * 60) : 0, w = seg(t, LOESCH, LOESCH_E, ein), a = seg(t, AUF, AUF_E, weich), b2 = T(2, 4) - 0.1, b3 = A(3) - 0.1, b4 = T(4, 2) - 0.06, b5 = A(5) - 0.08, b6 = A(6) - 0.08, b7 = T(6, 2) - 0.08, bE = WARUM + 0.1, sx = mix(290, 490, d), ss = mix(1.2, 2.2, d), c = rot ? P : K;
  return <Svg><Grund c={rot ? R : P} /><Um p={[490, SEAM]} z={1 + 0.05 * seg(t, FRAGT, LOESCH, lin) * (1 - seg(t, LOESCH, GRUND, lin)) + 0.045 * seg(t, GRUND, ROTT, lin) * (1 - d)}>
    <Zeile t={t} y={400} gr={passt('DU SCHREIBST', 'g', 776)} c={K} bis={b2} w={[['DU', T(2, 0)], ['SCHREIBST', T(2, 1)]]} /><Zeile t={t} y={540} gr={130} x={670} max={400} c={K} bis={b2} w={[['MIT', T(2, 2)]]} /><Zeile t={t} y={720} gr={190} x={670} max={420} c={R} bis={b2} w={[['einem.', T(2, 3), 's']]} />
    <Zeile t={t} y={400} gr={passt('ER BRINGT DICH', 'g', 776)} c={K} bis={b3} w={[['ER', T(2, 4)], ['BRINGT', T(2, 5)], ['DICH', T(2, 6)]]} /><Zeile t={t} y={540} gr={130} x={670} max={400} c={K} bis={b3} w={[['ZUM', T(2, 7)]]} /><Zeile t={t} y={720} gr={190} x={670} max={420} c={R} bis={b3} w={[['Lachen.', T(2, 8), 's']]} />
    <Zeile t={t} y={400} gr={passt('DANN FRAGST DU:', 'g', 776)} c={K} bis={b4} w={[['DANN', T(3, 0)], ['FRAGST', T(3, 1)], ['DU:', T(3, 2)]]} />
    <Zeile t={t} y={400} gr={passt('DU LÖSCHST', 'g', 700)} c={K} bis={b5} w={[['DU', T(4, 2)], ['LÖSCHST', T(4, 3)]]} /><Zeile t={t} y={640} gr={300} x={680} max={400} c={R} bis={b5} w={[['ihn.', T(4, 4), 's']]} />
    <Zeile t={t} y={400} gr={passt('DEN WAHREN', 'g', 776)} c={K} bis={b6} w={[['DEN', T(5, 0)], ['WAHREN', T(5, 1)]]} /><Zeile t={t} y={590} gr={190} x={670} max={420} c={R} bis={b6} w={[['Grund', T(5, 2), 's']]} /><Zeile t={t} y={710} gr={92} x={670} max={400} c={K} bis={b6} w={[['SAGST', T(5, 3)], ['DU', T(5, 4)]]} /><Zeile t={t} y={810} gr={92} x={670} max={400} c={K} bis={b6} w={[['KEINEM.', T(5, 5)]]} />
    <Zeile t={t} y={410} gr={passt('Folg mir,', 's', 770)} c={R} bis={b7} w={[['Folg', T(6, 0), 's'], ['mir,', T(6, 1), 's']]} />
    <Zeile t={t} y={400} gr={passt('WENN DU DIE', 'g', 776)} c={K} bis={AUF + 0.05} w={[['WENN', T(6, 2)], ['DU', T(6, 3)], ['DIE', T(6, 4)]]} /><Zeile t={t} y={600} gr={190} x={670} max={420} c={R} bis={AUF + 0.05} w={[['Wahrheit', T(6, 5), 's']]} /><Zeile t={t} y={730} gr={92} x={670} max={420} c={K} bis={AUF + 0.05} w={[['VERTRÄGST.', T(6, 6)]]} />
    <Zeile t={t} y={400} gr={passt('ER FRAGT:', 'g', 776)} c={K} bis={ROTT} w={[['ER', T(7, 0)], ['FRAGT:', T(7, 1)]]} />
    {rot && <><Zeile t={t} y={400} gr={passt('DA WÄRST DU', 'g', 776)} c={P} bis={bE} w={[['DA', T(7, 5)], ['WÄRST', T(7, 6)], ['DU', T(7, 7)]]} /><Zeile t={t} y={540} gr={150} c={P} bis={bE} w={[['SOFORT', T(7, 8)]]} /><Zeile t={t} y={770} gr={passt('beleidigt.', 's', 776)} c={P} bis={bE} w={[['beleidigt.', BEL, 's']]} /></>}
    {/* unten: er, dann Leere mit JA und NEIN, dann wieder er */}
    <g transform={`translate(0 ${n1(sy - SEAM)})`}><rect y={SEAM} width={1080} height={900} fill="#CFC6B5" />
      {t > GRUND + 0.1 && t < AUF_E && <g opacity={cl((t - GRUND - 0.1) / 0.15) * (1 - seg(t, KARTE1 + 0.3, KARTE1 + 0.36, lin))}><text x={490} y={1330} opacity={1 - seg(t, KARTE1 - 0.05, KARTE1 + 0.2, lin)} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={58} letterSpacing={-2} fill={K}>Warum hast du ihn gelöscht?</text><rect x={120} y={1392} width={740} height={166} rx={40} fill={HELLW} stroke={K} strokeWidth={6} />{(t * 1.8) % 1 < 0.55 && <rect x={172} y={1432} width={8} height={86} rx={4} fill={R} />}<text x={206} y={1495} fontFamily={F.sans} fontWeight={550} fontSize={52} letterSpacing={-1} fill="#A79F92">Grund angeben</text></g>}
      {t < AUF_E && <FolgenKarte t={t} an={KARTE1} tipp={TIPP2} weg={99} y={1475} steht />}
      {w < 1 && <g transform={`translate(${n1(-1250 * w)} ${n1(120 * w)}) rotate(${n1(-16 * w)} 540 1900)`}><Unten t={t} o={ER2} hg={SAND}><Blase x={582} y={1470} dt={t < b3 + 0.05 ? t - WITZ : 0} seite="r" zeilen={['Ich koche super.', 'Vor allem', 'Wasser.']} gr={58} /><Match x={318} y={1400} dt={t - CHAT_E - 0.02} weg={cl((t - WITZ + 0.16) / 0.12)} /><Aufloesen x={330} y={1610} dt={t - ZAHL - 0.55} tipp={LOESCH - 0.1 - ZAHL - 0.55} /><Tippt x={560} y={1420} t={t} dt={t < ZAHL ? t - TIPP1 : 0} /><Blase x={582} y={1440} dt={t - ZAHL} seite="r" zeilen={['1,74']} gr={150} fett={800} breite={400} /></Unten></g>}
      {a > 0 && <><clipPath id="jaauf"><rect x={n1(mix(120, -10, a))} y={n1(mix(1392, SEAM, a))} width={n1(mix(740, 1100, a))} height={n1(mix(166, 900, a))} rx={n1(40 * (1 - a))} /></clipPath><g clipPath="url(#jaauf)"><Unten t={t} o={ER3} hg={SAND}><Blase x={582} y={1440} dt={t - WIEGT} seite="r" zeilen={['Was', 'wiegst du?']} gr={74} fett={750} /></Unten><rect y={SEAM} width={1080} height={900} fill={HELLW} opacity={n1(1 - cl(a * 2.2))} /></g></>}</g>
    <g transform={`translate(${n1(zi)} 0)`}><clipPath id="obenc"><rect width={1080} height={n1(sy + 4)} /></clipPath><g clipPath="url(#obenc)"><FigH wer="sie" o={SIE2} t={t} x={sx} y={sy + 6} s={ss} m={spricht(t, T(3, 3), EN(3))} halt={{l: <Handy dreh={14} />}} /></g>
      <Blase x={450} y={900} dt={t < b4 ? t - FRAGT : 0} seite="l" zeilen={['Wie groß', 'bist du?']} gr={86} fett={750} /></g>
    <Stange x={-40} y={n1(sy)} l={1160} h={H} rund={0} /></Um></Svg>; };

// ---------- Warum, dann die Schuhe ----------
const WarumSz: React.FC<{t: number}> = ({t}) => <Svg><Grund c={TIEF} /><circle cx={490} cy={1250} r={520} fill="#4A443B" /><Zeile t={t} y={420} gr={passt('WARUM TUST', 'g', 776)} c={P} w={[['WARUM', T(8, 0)], ['TUST', T(8, 1)]]} /><Zeile t={t} y={700} gr={300} max={740} c={P} w={[['du', T(8, 2), 's'], ['das?', T(8, 3), 's']]} /><Um p={[490, 1250]} z={1 + 0.06 * seg(t, WARUM, SCHUH_E, lin)}><Fig wer="sie" o={SIE9} t={t} x={490} y={2010} s={2.0} /></Um></Svg>;
const BO = 1640;
const SchuhSz: React.FC<{t: number}> = ({t}) => { const f = seg(t, FAHRT, FAHRT + 0.4, weich), z = mixZ(2.7, 1, f), cu = mix(870, -80, seg(t, FAHRT + 0.28, FAHRT_E, weich)), p: [number, number] = [330, BO], a = 20 + 40 * seg(t, HOCH1, HOCH1 + 0.16, aus) + 50 * seg(t, HOCH, HOCH + 0.18, aus), b = T(9, 4) - 0.08, dr = 1 + 0.03 * seg(t, FAHRT_E, GES_E, lin);
  return <Svg><Grund c={P} /><Um p={[490, 1200]} z={dr}><Um p={p} q={[mix(490, 330, f), mix(1600, BO, f)]} z={z}><rect x={-900} y={BO} width={3000} height={900} fill="#CFC6B5" /><path d={`M -900 ${BO} H 2100`} stroke={K} strokeWidth={7} /><Ganz wer="match" o={ER10} t={t} x={690} fuss={BO} h={885} hose="#4A443B" schuh={HELLW} halt={ROSE} /><Ganz wer="sie" o={SIE10} t={t} x={330} fuss={BO} h={842} hose="#3B352D" schuh={R} absatz={a} /></Um></Um>{cu > -60 && <><rect width={1080} height={n1(Math.max(0, cu))} fill={P} /><Stange x={-40} y={n1(cu - 10)} l={1160} h={H} rund={0} /></>}
    <Zeile t={t} y={400} gr={130} c={K} bis={b} w={[['WEIL', T(9, 0)], ['DU', T(9, 1)]]} /><Zeile t={t} y={612} gr={passt('Angst', 's', 690)} c={R} bis={b} w={[['Angst', T(9, 2), 's']]} /><Zeile t={t} y={808} gr={118} c={K} bis={b} w={[['HAST,', T(9, 3)]]} />
    <Zeile t={t} y={350} gr={passt('AUF ABSÄTZEN', 'g', 740)} c={K} w={[['AUF', T(9, 4)], ['ABSÄTZEN', T(9, 5)]]} /><Zeile t={t} y={550} gr={200} max={620} c={R} w={[['größer', T(9, 6), 's']]} /><Zeile t={t} y={680} gr={92} x={490} c={K} w={[['ZU', T(9, 7)], ['SEIN', T(9, 8)], ['ALS', T(9, 9)], ['ER.', T(9, 10)]]} /></Svg>; };

// ---------- Zweimal dieselbe Geste ----------
const SM = 960;
const Wisch: React.FC<{t: number; ab: number; x: number; y: number; s: number; children: (rot: number) => React.ReactNode}> = ({t, ab, x, y, s, children}) => { const u = ein(cl((t - ab) / 0.36)); return u >= 1 ? null : <g transform={`translate(${n1(x - 1150 * u)} ${n1(y - 60 * u)}) rotate(${n1(-22 * u)}) scale(${s})`}>{children(cl((t - ab + 0.12) / 0.16))}</g>; };
const kopfER = <Fig wer="match" o={{miene: [[-9, 'froh']]}} t={0.6} x={0} y={262} s={0.82} />, kopfSIE = <Fig wer="sie" o={{miene: [[-9, 'froh']]}} t={0.6} x={0} y={262} s={0.82} />;
const GeschSz: React.FC<{t: number}> = ({t}) => { const u = seg(t, IHM, IHM_E, weich), sy = mix(1980, SM, u), x = mix(360, 250, u), s = mix(1.9, 1.12, u), y = mix(2010, SM + 10, u), k = t - IHM_E; return <Svg><Grund c={P} /><Um p={[490, SEAM]} z={1 + 0.045 * seg(t, STEMPEL, ENDE_E + 0.1, lin)}>
  <Zeile t={t} y={400} gr={passt('BEI DIR HEISST ES', 'g', 776)} c={K} bis={IHM + 0.12} w={[['BEI', T(10, 0)], ['DIR', T(10, 1)], ['HEISST', T(10, 2)], ['ES', T(10, 3)]]} /><Zeile t={t} y={660} gr={passt('Geschmack.', 's', 776)} c={K} bis={IHM + 0.12} w={[['Geschmack.', T(10, 4), 's']]} />
  <Zeile t={t} y={520} gr={100} x={670} max={420} c={K} w={[['BEI', IHM + 0.2], ['DIR:', IHM + 0.24]]} /><Zeile t={t} y={690} gr={150} x={660} max={470} c={K} w={[['Geschmack.', IHM + 0.28, 's']]} />
  <clipPath id="gesch"><rect width={1080} height={n1(sy)} /></clipPath><g clipPath="url(#gesch)"><Fig wer="sie" o={SIE11} t={t} x={x} y={y} s={s} /><Wisch t={t} ab={WISCH1} x={735} y={1400} s={1.1}>{(r) => <Karte x={0} y={0} name="Er, 24" zeile="1,74 m" bild={kopfER} rot={r} hg="#CFC6B5" />}</Wisch></g>
  {u > 0 && <g transform={`translate(0 ${n1(sy - SM)})`}><rect y={SM} width={1080} height={980} fill={SAND} /><Zeile t={t} y={1130} gr={72} x={670} max={420} c={K} w={[['BEI', T(10, 5)], ['IHM', T(10, 6)]]} /><Zeile t={t} y={1212} gr={72} x={670} max={420} c={K} w={[['HEISST', T(10, 7)], ['ES', T(10, 8)]]} /><Wisch t={t} ab={WISCH2} x={705} y={1450} s={0.92}>{(r) => <Karte x={0} y={0} name="Du, 24" zeile="Gewicht: ?" bild={kopfSIE} rot={r} hg="#CFC6B5" />}</Wisch><Fig wer="match" o={ER11} t={t} x={262} y={1886} s={1.35} /><Stange x={-40} y={SM - 23} l={1160} h={H} rund={0} /></g>}
  <Stempel x={490} y={1536} dt={k > -9 ? t - STEMPEL : 0} text="OBERFLÄCHLICH." gr={94} b={790} /></Um></Svg>; };

// ---------- Die Frage mit beiden Antworten, dann der Schluss ----------
const SchlussSz: React.FC<{t: number}> = ({t}) => { const b = LT - 0.46, h = LT - 0.27, w = t - LT, u = seg(t, HEIM, HEIM_E, aus), v = seg(t, SCHL, SCHL + 0.8, weich), fw = seg(t, FELDER_WEG, FELDER_WEG + 0.22, lin), nein = t >= NEIN2, klein = seg(t, JA2 - 0.06, JA2 + 0.14, lin) * (1 - fw), bF = JA2 - 0.1, weg = ein(cl((t - DEL) / 0.42)), da = seg(t, NEIN2 - 0.05, NEIN2 + 0.4, aus), sx = mix(258, X, v) - 900 * (t < NEIN2 - 0.05 ? weg : 1 - da), sr = -20 * (t < NEIN2 - 0.05 ? weg : 1 - da);
  return <Svg><Grund c={P} />
    <g transform={`rotate(${n1(sr)} ${n1(sx)} 2004)`}><FigH wer="sie" o={t < SCHL ? SIE13 : SIE12} t={t} w={w} x={sx} y={mix(2004, Y, v)} s={mix(1.36, S, v)} /></g>
    <FigH wer="match" o={ER13} t={t} x={n1(742 + 760 * seg(t, SCHL, SCHL + 0.55, ein))} y={2004} s={1.3} />
    <Zeile t={t} y={560} gr={190} c={K} bis={T(11, 1) - 0.04} w={[['ALSO:', T(11, 0)]]} />
    <Zeile t={t} y={420} gr={passt('IST LÖSCHEN', 'g', 770)} c={K} bis={bF} w={[['IST', T(11, 1)], ['LÖSCHEN', T(11, 2)]]} /><Zeile t={t} y={710} gr={330} max={760} c={R} bis={bF} w={[['okay?', T(11, 3), 's']]} />
    <Antwort x={285} y={970} wort="JA" t={t} pop={FELDA} an={nein ? 99 : JA} aus1={nein ? 99 : NEIN} an2={nein ? 99 : JA2} weg={cl(fw * 1.4)} /><Antwort x={695} y={970} wort="NEIN" t={t} pop={FELDA + 0.1} an={NEIN} aus1={JA2 - 0.15} an2={NEIN2} weg={fw} />
    {klein > 0 && <text x={490} y={806} textAnchor="middle" opacity={klein} fontFamily={F.sans} fontWeight={850} fontSize={62} letterSpacing={-2} fill={R}>LÖSCHEN OKAY?</text>}
    <Zeile t={t} y={400} gr={passt('DANN DARF ER', 'g', 770)} c={K} bis={T(12, 7) - 0.06} w={[['DANN', T(12, 1)], ['DARF', T(12, 2)], ['ER', T(12, 3)]]} /><Zeile t={t} y={630} gr={passt('dich löschen.', 's', 776)} c={R} bis={T(12, 7) - 0.06} w={[['dich', T(12, 4), 's'], ['auch', T(12, 5), 's'], ['löschen.', T(12, 6), 's']]} />
    <Zeile t={t} y={400} gr={passt('DANN SCHREIB', 'g', 770)} c={K} bis={SCHL - 0.1} w={[['DANN', T(12, 8)], ['SCHREIB', T(12, 9)]]} /><Zeile t={t} y={650} gr={passt('ihm zurück.', 's', 776)} c={R} bis={SCHL - 0.1} w={[['ihm', T(12, 10), 's'], ['zurück.', T(12, 11), 's']]} />
    {t < SCHL && <g opacity={1 - seg(t, SCHL - 0.16, SCHL - 0.01, lin)}><Blase x={150} y={1120} dt={t - KAFFEE} seite="l" zeilen={['Kaffee?']} gr={96} fett={800} /></g>}
    <Zeile t={t} y={380} gr={118} c={K} bis={b} w={[['UND', T(13, 0)], ['BEVOR', T(13, 1)], ['DU', T(13, 2)]]} /><Zeile t={t} y={490} gr={92} c={K} bis={b} w={[['DAS', T(13, 3)]]} /><Zeile t={t} y={670} gr={passt('nächste Mal', 's', 770)} c={R} bis={b} spalt={0.2} w={[['nächste', T(13, 4), 's'], ['Mal', T(13, 5), 's']]} /><Zeile t={t} y={800} gr={118} c={K} bis={b} w={[['SAGST:', T(13, 6)]]} />
    <FolgenKarte t={t} an={KARTE} tipp={TIPP} weg={HEIM + 0.12} y={985} />
    <Satz t={t} c={K} z={[h, h, h, h, h, h, h]} /><g transform={`translate(${n1(700 * (1 - u))} 0)`}><Stapel t={-1} er={null} /></g></Svg>; };

// ---------- Ablauf ----------
const Ein: React.FC<{x?: number; y?: number; children: React.ReactNode; rand?: boolean}> = ({x = 0, y = 0, children}) => <AbsoluteFill style={{transform: `translate(${n1(x)}px, ${n1(y)}px)`}}>{children}</AbsoluteFill>;
const Welt: React.FC = () => { const t = useCurrentFrame() / FPS;
  if (t < CHAT) return <Haken t={t} />;
  if (t < CHAT_E) { const a = seg(t, CHAT, CHAT + 0.18, io), u = seg(t, CHAT + 0.14, CHAT_E, (q) => mix(io(q), ein(q), 0.4)), y = mix(953, SEAM, a), o = 1120 * u; return <><ChatSz t={t} />
    <AbsoluteFill style={{clipPath: `inset(0 0 ${n1(1920 - SEAM - 10)}px 0)`, transform: `translateY(${n1(-o)}px)`}}><Haken t={t} /></AbsoluteFill><AbsoluteFill style={{clipPath: `inset(${SEAM + 10}px 0 0 0)`, transform: `translateY(${n1(o)}px)`}}><Haken t={t} /></AbsoluteFill><Svg>{u > 0 && <path d={`M 0 ${n1(SEAM - o)} H 1080 M 0 ${n1(SEAM + H + o)} H 1080`} stroke={K} strokeWidth={8} />}<Stange x={n1(mix(459, -40, a))} y={n1(y)} l={n1(mix(382, 1160, a))} h={H} rund={n1(14 * (1 - a))} /></Svg></>; }
  if (t < WARUM) return <ChatSz t={t} />;
  if (t < WARUM_E) { const u = seg(t, WARUM, WARUM_E, weich); return <><Ein x={-1080 * u}><ChatSz t={t} /></Ein><Ein x={1080 * (1 - u)}><WarumSz t={t} /></Ein></>; }
  if (t < SCHUH) return <WarumSz t={t} />;
  if (t < SCHUH_E) { const u = seg(t, SCHUH, SCHUH_E, weich); return <><Ein y={-1920 * u}><WarumSz t={t} /></Ein><Ein y={1920 * (1 - u)}><SchuhSz t={t} /></Ein></>; }
  if (t < GES) return <SchuhSz t={t} />;
  if (t < GES_E) { const u = seg(t, GES, GES_E, weich); return <><Ein x={-1080 * u}><SchuhSz t={t} /></Ein><Ein x={1080 * (1 - u)}><GeschSz t={t} /></Ein></>; }
  if (t < ENDE) return <GeschSz t={t} />;
  if (t < ENDE_E) { const u = seg(t, ENDE, ENDE_E, weich), y = 1920 * (1 - u); return <><GeschSz t={t} /><AbsoluteFill style={{clipPath: `inset(${n1(y)}px 0 0 0)`}}><SchlussSz t={t} /></AbsoluteFill><Svg><Stange x={-40} y={n1(y - 40 - 20 * u)} l={1160} h={H} rund={0} /></Svg></>; }
  return <SchlussSz t={t} />; };

export const Werte47: React.FC = () => { const t = useCurrentFrame() / FPS, blur = BLUR.some(([a, b]) => t >= a && t < b);
  return <AbsoluteFill style={{background: P}}><Edel.Provider value><Weichzug an={blur} n={8}><Welt /></Weichzug></Edel.Provider><Korn /><Audio src={staticFile('ep-werte/mix.wav')} /></AbsoluteFill>; };
export const WERTE_ZEITEN = {WISCHE, OFFEN, OFFEN_E, FRESSE, MIT, RAST1, RAST2, RAST3, ZU, KNICK, CHAT, CHAT_E, WITZ, LACH, FRAGT, TIPP1, ZAHL, LOESCH, LOESCH_E, GRUND, KARTE1, TIPP2, AUF, AUF_E, WIEGT, ROTT, DRUECK, DRUECK_E, BEL, WARUM, WARUM_E, SCHUH, SCHUH_E, HOCH1, HOCH, FAHRT, FAHRT_E, GES, GES_E, WISCH1, IHM, IHM_E, WISCH2, STEMPEL, ENDE, ENDE_E, FELDA, JA, NEIN, JA2, DEL, NEIN2, FELDER_WEG, KAFFEE, SCHL, KARTE, TIPP, HEIM, HEIM_E, LT};
export const CoverWerte: React.FC = () => <Edel.Provider value><AbsoluteFill><Svg><Grund c={P} /><text x={540} y={312} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={36} letterSpacing={10} fill="#8E877C">PSYCHO-FALLE #19</text>
  <Zeile t={9} x={540} y={490} gr={passt('DU LIEBST AB', 'g', 850)} max={850} c={K} w={[['DU', 0, 'g', R], ['LIEBST', 0], ['AB', 0]]} /><Zeile t={9} x={540} y={730} gr={250} max={870} c={K} w={[['eins', 0, 's'], ['achtzig.', 0, 's']]} />
  <Messlatte x={880} boden={1960} y180={920} a={0} l={760} schild={false} oben={70} /><FigH wer="match" o={{l: [{t: -9, a: 'gitter', dx: 52, dy: 56}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.1]], y: [[-9, -1]], miene: [[-9, 'sorge']]}} t={1.1} x={545} y={1990} s={1.9} halt={{l: <Rose knick={0.9} />}} /></Svg></AbsoluteFill></Edel.Provider>;
