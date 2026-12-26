// Paket 44 "Nicht alle Männer.", Psycho-Falle #17 (26.12.2026). Neuer Schnitt: Wörter groß hinter dem Kopf statt Untertitelbalken, zwei Schriften, Bilder kippen in Rot und Nacht.
// Leitmotiv: der Schlusspunkt hinter "Männer." wächst und wird das nächste Bild. Szenenplan: public/ep-maenner/storyboard.md
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-maenner/timeline.json';
import MUNDWEG from '../public/ep-maenner/mund.json';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {KANAL, KanalAvatar, TT_ROT} from './components/AppEcht';
import {Ink} from './components/Zeichner';
import {Figur, spiel, HELLW} from './components/Figuren2D';
import type {Rolle, Wer} from './components/Figuren2D';
import {Zeile, passt, punkt} from './components/Wortbild';
import type {Wort} from './components/Wortbild';
import {NACHT, FERN, Haeuser, Laterne, Oma, Schluessel, Fahne, Dampf} from './components/HeimwegWelt';
import {Weichzug} from './components/Uebergaenge';
import {cl, mix, mixZ, io, ein, aus, sanft, seg, federSchwing} from './components/Kamera';

const {papier: P, tusche: K, rot: R} = SW;
type Wd = {text: string; start: number; end: number; line: number};
const WORDS = tl.words as Wd[], FPS = 30, L = (z: number) => WORDS.filter((w) => w.line === z), T = (z: number, i: number) => L(z)[i].start, A = (z: number) => L(z)[0].start, EN = (z: number) => L(z)[L(z).length - 1].end;
export const MAENNER_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LT = (MAENNER_FRAMES - 1) / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS, auf = (s: number) => Math.floor(s * FPS) / FPS, lin = (x: number) => cl(x), n1 = (v: number) => +v.toFixed(2);
const weich = (u: number) => 0.5 * io(u) + 0.5 * sanft(u);
// ---------- Zeitplan ----------
const FRESSE = auf(T(0, 2)), MIT = auf(T(0, 3)), N1 = fr(EN(0) - 0.12), N1_E = N1 + 0.6, OMA = auf(T(1, 8) - 0.03);
const TUER = fr(A(2) - 0.4), TUER_E = TUER + 0.66, FAUST = fr(T(2, 3) - 0.12), KOPF = fr(A(3) - 0.34), GEHT = T(3, 1) - 0.12;
const HB = fr(A(4) + 0.1), HA = HB - 0.44, ZURUECK = fr(T(4, 2) - 0.22), ZURUECK_E = ZURUECK + 0.46;
const TEIL = fr(A(5) - 0.34), UND = auf(T(5, 3) - 0.02), RAUS = T(5, 5) - 0.3, AUGE = fr(A(7) - 0.58), AUGE_E = fr(A(7) - 0.06);
const RUF = fr(T(7, 6) - 0.05), SIE = T(7, 10) - 0.04, S8 = fr(A(8) - 0.22), S8_E = S8 + 0.56, BLICK = EN(8) + 0.3, GEH = fr(A(9) - 0.78), GEH_E = GEH + 0.86;
const WEG9 = T(9, 4) - 0.05, HAND9 = T(9, 7) - 0.55, N3 = fr(EN(9) - 0.1), N3_E = N3 + 0.6, DAMPF = T(10, 5) + 0.1, PAP = auf(T(10, 6) - 0.03);
const FL = fr(A(11) - 0.48), FL_E = FL + 0.62, WEH = fr(A(12) - 0.56), WEH_M = WEH + 0.36, WEH_E = WEH + 0.78, KARTE = T(12, 1), TIPP = T(12, 4) + 0.12;
const BLUR: [number, number][] = [[TUER + 0.1, TUER_E - 0.12], [FAUST + 0.1, FAUST + 0.4], [HA, HB], [ZURUECK + 0.1, ZURUECK_E - 0.08], [AUGE + 0.12, AUGE_E], [GEH + 0.12, GEH_E - 0.12]];

const Svg: React.FC<{children?: React.ReactNode; clip?: string}> = ({children, clip}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'hidden', clipPath: clip}}>{children}</svg>;
const Grund: React.FC<{c: string}> = ({c}) => <rect width={1080} height={1920} fill={c} />;
/** Zoom z um den Bildpunkt p, der dabei nach q wandert */
const Um: React.FC<{p: [number, number]; q?: [number, number]; z: number; children: React.ReactNode}> = ({p, q = p, z, children}) => <g transform={`translate(${n1(q[0])} ${n1(q[1])}) scale(${z.toFixed(5)}) translate(${n1(-p[0])} ${n1(-p[1])})`}>{children}</g>;
const mund = (t: number) => { const i = t * FPS, a = Math.floor(i), v = (j: number) => (MUNDWEG as number[])[j] ?? 0; return mix(v(a), v(a + 1), i - a); };
const spricht = (t: number, a: number, e: number) => mund(t) * seg(t, a - 0.05, a + 0.05, lin) * (1 - seg(t, e, e + 0.12, lin));
const UMRISS = 'grayscale(1) brightness(0.2) contrast(1.25)';
const Fig: React.FC<{wer: Wer; o: Rolle; t: number; x: number; y: number; s: number; m?: number; fest?: number; w?: number; r?: React.ReactNode; umriss?: boolean | number; flach?: string}> = ({wer, o, t, x, y, s, m = 0, fest = 0, w = t, r, umriss, flach}) => {
  const id = 'fl' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), f = <Figur wer={wer} x={x} y={y} s={s} q={spiel(o, t, w, {mund: m, fest})} halt={{r}} offen />;
  if (flach) return <g><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feFlood floodColor={flach} /><feComposite in2="SourceAlpha" operator="in" /></filter><g filter={`url(#${id})`}>{f}</g></g>;
  return umriss ? <g style={{filter: umriss === true ? UMRISS : `brightness(${mix(1, 0.1, umriss).toFixed(3)})`}}>{f}</g> : f; };
// ---------- Schriftbilder, die wiederkommen ----------
const NA = passt('NICHT ALLE', 'g', 770), MA = passt('Männer.', 's', 766);
const nichtAlle = (a: number, b: number): Wort[] => [['NICHT', a], ['ALLE', b]], Y1 = 716, Y2 = 902;
const DOT = punkt({w: [['Männer.', 0, 's']], gr: MA, y: Y2});
const kreisR = (t: number, a: number, e: number) => DOT[2] * Math.pow(1800 / DOT[2], seg(t, a, e, (u) => mix(io(u), ein(u), 0.35)));
const Loch: React.FC<{t: number; a: number; e: number; c: string; children: React.ReactNode}> = ({t, a, e, c, children}) => t < a ? null : t >= e ? <>{children}</> : <><AbsoluteFill style={{clipPath: `circle(${n1(kreisR(t, a, e))}px at ${n1(DOT[0])}px ${n1(DOT[1])}px)`, background: c}}>{children}</AbsoluteFill></>;

// ---------- Rollen ----------
const X = 490, Y = 2000, S = 2.2, KOPFP: [number, number] = [X, 1182];
const HK: Rolle = {k: 1, l: [{t: -9, a: 'schild'}, {t: FRESSE - 0.05, a: 'schild', dx: 14, dy: 34, d: 0.35}, {t: MIT, a: 'schild', dx: -8, dy: -14, d: 0.6}], r: [{t: -9, a: 'schild'}, {t: FRESSE - 0.05, a: 'schild', dx: 14, dy: 34, d: 0.35}, {t: MIT + 0.05, a: 'schild', dx: -8, dy: -14, d: 0.6}], duck: [[-9, 0], [FRESSE - 0.05, 16, 0.25], [MIT, 0, 0.5]], roll: [[-9, 0], [MIT + 0.1, -4, 0.6], [T(0, 6), 3, 0.7]], miene: [[-9, 'empoert'], [FRESSE - 0.05, 'ertappt', 0.12], [MIT + 0.05, 'empoert', 0.25]]};
const SIE1: Rolle = {k: 2, l: [{t: -9, a: 'herz'}], r: [{t: -9, a: 'schluessel', dx: 20, dy: 40}], x: [[-9, 0.35], [T(1, 3), -0.9, 0.7], [T(1, 7), -1, 0.4], [TUER + 0.1, 0.2, 0.7], [GEHT + 0.2, -0.75, 0.6], [T(3, 6), 0, 0.5]], heb: [[-9, 0.2], [T(1, 5), 0.8, 0.5], [TUER + 0.2, 0.2, 0.7]], roll: [[-9, 0], [T(1, 3), -4, 0.7], [TUER, 2, 0.7]], duck: [[-9, 0], [T(1, 5), 10], [TUER, 0]], miene: [[-9, 'sorge'], [T(1, 5), 'angst', 0.4], [OMA + 0.2, 'denkt', 0.35], [TUER + 0.2, 'sorge', 0.4], [T(3, 3), 'angst', 0.4]]};
const SIE2: Rolle = {...SIE1, l: [{t: -9, a: 'herz'}, {t: TUER_E - 0.1, a: 'ruhe', d: 0.8}], r: [{t: -9, a: 'schluessel', dx: 20, dy: 40}, {t: T(2, 3) - 0.15, a: 'schluessel', dy: -6, d: 0.8}]};
const ER3: Rolle = {k: 5, l: [{t: -9, a: 'gehtA'}], r: [{t: -9, a: 'gehtB'}], miene: [[-9, 'ruhig']]};
const DU4: Rolle = {k: 0, l: [{t: -9, a: 'schild'}, {t: T(4, 4), a: 'schild', dx: 10, dy: -14, d: 0.6}, {t: RAUS - 0.1, a: 'schild', dx: 44, dy: 26, d: 0.5}, {t: A(6) - 0.35, a: 'ruhe', d: 1.1}], r: [{t: -9, a: 'schild'}, {t: T(4, 4), a: 'schild', dx: -8, dy: -14, d: 0.6}, {t: A(6) - 0.3, a: 'ruhe', d: 1.1}], x: [[-9, 0], [TEIL, 0.25, 0.4], [UND, -0.5, 0.5], [A(6) - 0.2, 0, 0.6]], roll: [[-9, 0], [T(4, 4), -4, 0.6], [UND, 5, 0.6], [A(6) - 0.2, 0, 0.8]], miene: [[-9, 'empoert'], [UND, 'empoert'], [A(6) - 0.15, 'ertappt', 0.5]]};
const SIE5: Rolle = {k: 2, l: [{t: -9, a: 'herz'}], r: [{t: -9, a: 'herz'}], x: [[-9, 0.1], [UND, 0.7, 0.4]], heb: [[-9, 0.5]], roll: [[-9, 0], [UND, -7, 0.5]], miene: [[-9, 'angst'], [UND, 'traurig', 0.4]]};
const DU7: Rolle = {k: 0, l: [{t: -9, a: 'ruhe'}, {t: RUF + 0.15, a: 'herz', d: 0.8}, {t: S8, a: 'ruhe', d: 0.7}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0], [S8 + 0.1, 0.35, 0.6]], roll: [[-9, 0], [T(8, 3) - 0.1, 7, 0.8]], duck: [[-9, 0], [T(8, 3), 8, 0.6]], miene: [[-9, 'ertappt'], [RUF, 'sorge', 0.3], [T(8, 1), 'weich', 0.4], [T(8, 3), 'zu', 0.4]]};
const kraul = Array.from({length: 6}, (_, i) => ({t: Math.max(T(8, 3) - 0.05, S8 + 1.16) + i * 0.42, a: 'krault' as const, dx: i % 2 ? -26 : 20, dy: i % 2 ? 6 : 0, d: 0.42})).filter((k) => k.t < GEH - 0.7);
const SIE8: Rolle = {k: 2, l: [{t: -9, a: 'haengt'}, {t: S8 + 0.42, a: 'hebt', d: 0.42}, {t: S8 + 0.74, a: 'krault', dy: -8, d: 0.46}, ...kraul, {t: GEH - 0.34, a: 'hebt', d: 0.4}, {t: GEH, a: 'haengt', d: 0.5}], r: [{t: -9, a: 'ruhe'}, {t: GEH, a: 'schluessel', dx: 20, dy: 40, d: 0.8}], x: [[-9, -0.75], [BLICK, 0, 0.35], [GEH - 0.1, 0.8, 0.5]], roll: [[-9, -3], [BLICK, 0, 0.4]], miene: [[-9, 'genervt'], [BLICK, 'genervt'], [GEH, 'sorge', 0.5]]};
const ER9: Rolle = {k: 5, l: [{t: -9, a: 'gehtB'}, {t: HAND9, a: 'schild', d: 0.75}], r: [{t: -9, a: 'gehtA'}, {t: HAND9 + 0.05, a: 'schild', d: 0.75}], roll: [[-9, 0], [T(9, 9), -4, 0.6]], miene: [[-9, 'ruhig']]};
const NEINE = [0, 1, 2, 3, 4, 5, 6].map((i) => [T(10, 5) + 0.15 + i * 0.3, i % 2 ? 0.6 : -0.6, 0.34] as [number, number, number]);
const DU10: Rolle = {k: 0, l: [{t: -9, a: 'ruhe'}, {t: WEH_M + 0.05, a: 'schild', dx: 0, dy: 60, d: 0.02}, {t: LT - 1.0, a: 'schild', d: 0.9}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0], ...NEINE, [FL, 0, 0.5], [FL + 0.4, -0.3, 0.6]], y: [[-9, 0], [FL + 0.2, -0.4, 0.6]], miene: [[-9, 'ernst'], [T(10, 5) - 0.1, 'empoert', 0.25], [FL + 0.15, 'genervt', 0.5], [T(11, 4), 'denkt', 0.5]]};
const DU12: Rolle = {k: 1, l: [{t: -9, a: 'ruhe'}, {t: LT - 1.0, a: 'schild', d: 0.95}], r: [{t: -9, a: 'ruhe'}, {t: LT - 1.0, a: 'schild', d: 0.95}], x: [[-9, 0.4], [T(12, 3), 0, 0.5]], miene: [[-9, 'denkt'], [LT - 0.8, 'empoert', 0.5]]};

// =====================================================================================================
const Haken: React.FC<{t: number}> = ({t}) => { const rot = t >= FRESSE && t < MIT, z = 1 + 0.045 * cl(t / N1_E), c = rot ? P : K;
  return <Svg><Grund c={rot ? R : P} />
    {rot ? <><Zeile t={t} y={650} gr={passt('HALT DEINE', 'g', 770)} c={c} w={[['HALT', -9], ['DEINE', -9]]} /><Zeile t={t} y={912} gr={passt('Fresse', 's', 760)} c={c} w={[['Fresse', FRESSE - 0.04, 's']]} /></>
      : t < FRESSE ? <><Zeile t={t} y={560} gr={92} c={c} w={[['HALT', T(0, 0) + 0.05], ['DEINE', T(0, 1)]]} /><Zeile t={t} y={Y1} gr={NA} c={c} w={nichtAlle(-9, -9)} /><Zeile t={t} y={Y2} gr={MA} c={c} w={[['Männer.', -9, 's']]} /></>
      : <><Zeile t={t} y={560} gr={92} c={c} w={[['MIT', T(0, 3)]]} /><Zeile t={t} y={Y1} gr={NA} c={c} w={nichtAlle(T(0, 4), T(0, 5))} /><Zeile t={t} y={Y2} gr={MA} c={c} w={[['Männer.', T(0, 6), 's']]} /></>}
    <Um p={KOPFP} z={z}><Fig wer="du" o={HK} t={t} x={X} y={Y} s={S} m={spricht(t, T(0, 4), EN(0))} umriss={rot} /></Um></Svg>; };

// Nacht: sie vorn, Oma im Dunkeln. Die Kamera rückt zu Oma nach. zimmer: dieselbe Nacht draußen vor der Tür
const nachtK = (t: number) => seg(t, OMA - 0.1, OMA + 0.45, weich);
const Draussen: React.FC<{t: number; leer?: number}> = ({t, leer = 0}) => { const u = nachtK(t), an = t < OMA ? 0 : t < OMA + 0.07 ? 0.5 : t < OMA + 0.12 ? 0.25 : 1, z = mix(1, 1.24, u) * (1 + 0.03 * cl((t - N1) / 2.4));
  return <g><Grund c={NACHT} /><Um p={[230, 1360]} q={[mix(230, 330, u), mix(1360, 1330, u)]} z={z}><Haeuser dx={-30 * (t - N1)} y={1575} />{leer < 1 && <g opacity={1 - leer}><Laterne x={92} y={1590} h={610} an={an} /><Oma x={236} y={1610} s={0.6} t={t} an={an} /></g>}{leer > 0 && <g opacity={leer}><Laterne x={92} y={1590} h={610} an={0.8} /></g>}</Um></g>; };
// Lage der Frau: in der Nacht rechts vorn, danach mitten im Flur
const sieLage = (t: number) => { const u = nachtK(t), v = seg(t, TUER, TUER_E, weich), a = {x: mix(655, 850, u), y: mix(2010, 2110, u), s: mix(1.95, 2.2, u)}; return {x: mix(a.x, X, v) + 118 * seg(t, KOPF, KOPF + 0.7, weich), y: mix(a.y, Y, v), s: mix(a.s, S, v)}; };
const NachtSz: React.FC<{t: number}> = ({t}) => { const q = sieLage(t); return <Svg><Draussen t={t} />
  <Zeile t={t} y={430} gr={150} c={P} bis={T(1, 7) - 0.12} w={[['VOR', T(1, 0)], ['WEM', T(1, 1)]]} /><Zeile t={t} y={536} gr={92} c={P} bis={T(1, 7) - 0.12} w={[['HAT', T(1, 2)], ['DEINE', T(1, 3)], ['FREUNDIN', T(1, 4)]]} /><Zeile t={t} y={638} gr={92} c={P} bis={T(1, 7) - 0.12} w={[['NACHTS', T(1, 5)]]} /><Zeile t={t} y={872} gr={passt('Angst?', 's', 750)} c={P} bis={T(1, 7) - 0.12} w={[['Angst?', T(1, 6), 's']]} />
  <Zeile t={t} y={480} gr={170} c={P} bis={TUER} w={[['VOR', T(1, 7)]]} /><Zeile t={t} y={765} gr={passt('Oma?', 's', 760)} c={P} bis={TUER} w={[['Oma?', T(1, 8), 's']]} />
  <Fig wer="schatz" o={SIE1} t={t} x={q.x} y={q.y} s={q.s} /></Svg>; };

// Flur: die Nacht schrumpft zum Türrahmen, sie steht davor
const TR = {x: 166, y: 800, b: 688, h: 1240};
const FlurSz: React.FC<{t: number}> = ({t}) => { const v = seg(t, TUER, TUER_E, weich), q = sieLage(t), r = {x: mix(0, TR.x, v), y: mix(0, TR.y, v), b: mix(1080, TR.b, v), h: mix(1920, TR.h, v)}, s = r.h / 1920, k = seg(t, FAUST, FAUST + 0.62, weich) - seg(t, KOPF, KOPF + 0.6, weich), z = mix(1, 1.27, k) * (1 + 0.03 * seg(t, KOPF, HB, lin)), er = seg(t, GEHT, T(3, 5) + 0.1, (u) => aus(u) * 0.35 + 0.65 * u), ex = mix(1330, 178, er) - 40 * seg(t, T(3, 5), HB, lin), ss = passt('SCHLÜSSEL', 'g', 770);
  return <Svg><Grund c={P} /><Um p={[490, 1480]} z={z}>
    {v > 0.9 && <g opacity={cl((v - 0.9) * 10)}><path d="M 882 772 L 1016 700 V 2100 H 882 Z" fill="#CFC6B5" stroke={K} strokeWidth={7} strokeLinejoin="round" /><circle cx={984} cy={1440} r={15} fill={HELLW} stroke={K} strokeWidth={6} /></g>}
    <rect x={r.x - 30 * v} y={r.y - 30 * v} width={r.b + 60 * v} height={r.h + 90} fill="#DDD5C6" stroke={K} strokeWidth={7} />
    <svg x={n1(r.x)} y={n1(r.y)} width={n1(r.b)} height={n1(r.h)} overflow="hidden"><g transform={`translate(${n1(r.b / 2)} 0) scale(${s.toFixed(4)}) translate(-540 0)`}><Draussen t={t} leer={seg(t, TUER + 0.1, TUER + 0.45, lin)} />{er > 0 && <g transform={`translate(0 ${n1(-9 * Math.abs(Math.sin(t * 5.4)))})`}><rect x={ex - 372} y={1500} width={744} height={700} fill={FERN} /><Fig wer="gastA" o={ER3} t={t} x={ex} y={1520} s={2.6} flach={FERN} /></g>}</g></svg>
    <rect x={r.x} y={r.y} width={r.b} height={r.h + 90} fill="none" stroke={K} strokeWidth={7 * v} /></Um>
    <Zeile t={t} y={470} gr={passt('SIE KOMMT', 'g', 700)} c={K} bis={FAUST} w={[['SIE', T(2, 0)], ['KOMMT', T(2, 1)]]} /><Zeile t={t} y={730} gr={300} c={K} bis={FAUST} w={[['heim,', T(2, 2), 's']]} />
    <Zeile t={t} y={292} gr={84} c={K} bis={KOPF} w={[['DEN', T(2, 3)]]} /><Zeile t={t} y={448} gr={ss} c={K} bis={KOPF} w={[['SCHLÜSSEL', T(2, 4)]]} /><Zeile t={t} y={540} gr={74} c={K} bis={KOPF} w={[['NOCH', T(2, 5)], ['IN', T(2, 6)], ['DER', T(2, 7)]]} />
    <Zeile t={t} y={312} gr={66} c={K} bis={A(4) - 0.12} w={[['SIE', T(3, 0), 'k'], ['SAGT:', T(3, 1), 'k']]} /><Zeile t={t} y={430} gr={120} c={K} bis={A(4) - 0.12} w={[['DA', T(3, 2)], ['LIEF', T(3, 3)]]} /><Zeile t={t} y={610} gr={235} c={R} bis={A(4) - 0.12} w={[['einer', T(3, 4), 's']]} /><Zeile t={t} y={720} gr={98} c={K} bis={A(4) - 0.12} w={[['HINTER', T(3, 5)], ['MIR.', T(3, 6)]]} />
    <Um p={[490, 1480]} z={z}><Fig wer="schatz" o={t < TUER_E ? SIE1 : SIE2} t={t} x={q.x} y={q.y} s={q.s} m={spricht(t, T(3, 2), EN(3))} r={t > TUER_E - 0.3 ? <Schluessel t={t} /> : undefined} /></Um>
    <Zeile t={t} y={772} gr={210} c={P} bis={KOPF} w={[['Faust.', T(2, 8), 's']]} /></Svg>; };

// Deine Handfläche deckt sie zu, dahinter kommst du
const FLAECHE: [number, number] = [X + 146.3 * S, Y - 344.5 * S];
const HandSz: React.FC<{t: number}> = ({t}) => { const a = seg(t, HA, HB, aus), b = seg(t, ZURUECK, ZURUECK_E, weich), z = t < HB ? mixZ(5.5, 14.5, seg(t, HA + 0.1, HB, io)) : mixZ(mixZ(14.5, 7, seg(t, HB, ZURUECK + 0.1, (u) => mix(u, aus(u), 0.6))), 1, b), q: [number, number] = t < HB ? [mix(760, 540, a), mix(3300, 960, a)] : [mix(540, FLAECHE[0], b), mix(960, FLAECHE[1], b)], schub = 1 + 0.03 * seg(t, ZURUECK_E, TEIL + 0.3, lin);
  return <>{t < HB && <FlurSz t={t} />}<Svg>{t >= HB && <Grund c={P} />}{t >= HB && <Zeile t={t} y={Y1} gr={NA} c={K} bis={TEIL} w={nichtAlle(T(4, 2), T(4, 3))} />}{t >= HB && <Zeile t={t} y={Y2} gr={MA} c={K} bis={TEIL} w={[['Männer.', T(4, 4), 's']]} />}
    <Um p={KOPFP} z={schub}><Um p={FLAECHE} q={q} z={z}><Fig wer="du" o={DU4} t={t} x={X} y={Y} s={S} m={spricht(t, T(4, 2), EN(4))} /></Um></Um>
    <Zeile t={t} y={940} gr={112} c={K} bis={T(4, 2) - 0.1} w={[['DU', T(4, 0) + 0.06, 'k'], ['SAGST:', T(4, 1), 'k']]} /></Svg></>; };

// Sie links in der Nacht, du schiebst sie hinaus. Danach die Frage, dann ins Auge
const teilX = (t: number) => mix(mix(mix(-20, 556, seg(t, TEIL, TEIL + 0.42, weich)), 330, seg(t, UND - 0.16, UND + 0.14, weich)), -30, seg(t, RAUS, RAUS + 0.42, weich));
const TeilSz: React.FC<{t: number}> = ({t}) => { const g = teilX(t), rot = t >= UND, dx = mix(mix(0, 300, seg(t, TEIL, TEIL + 0.42, weich)), 0, seg(t, UND, RAUS + 0.4, weich)), dreh = seg(t, AUGE, AUGE_E, (u) => mix(ein(u), io(u), 0.5)), fest = seg(t, AUGE - 0.35, AUGE), z = (1 + 0.075 * seg(t, UND, AUGE, lin)) * Math.pow(75, dreh), au: [number, number] = [X + 31 * S, Y - 372 * S + 1], c = rot ? P : K, fz = A(6) - 0.3;
  return <Svg><Grund c={rot ? R : P} />
    <Zeile t={t} y={505} gr={128} c={c} x={640} max={480} bis={fz} w={[['UND', T(5, 3)], ['DU', T(5, 4)]]} /><Zeile t={t} y={672} gr={passt('verteidigst', 's', 770)} c={c} bis={fz} w={[['verteidigst', T(5, 5), 's']]} /><Zeile t={t} y={806} gr={128} c={c} bis={fz} w={[['DICH.', T(5, 6)]]} />
    <Zeile t={t} y={600} gr={passt('WARUM', 'g', 760)} c={c} bis={AUGE + 0.1} w={[['WARUM', T(6, 0)]]} /><Zeile t={t} y={800} gr={250} c={c} bis={AUGE + 0.1} w={[['tust', T(6, 1), 's'], ['du', T(6, 2), 's'], ['das?', T(6, 3), 's']]} />
    <Um p={au} q={[mix(au[0], 490, dreh), mix(au[1], 1180, dreh)]} z={z}><Fig wer={rot ? 'duHell' : 'du'} o={DU4} t={t} x={X + dx} y={Y} s={S} fest={fest} /></Um>
    {g > -10 && <g><clipPath id="teil"><rect x={-10} y={0} width={n1(g + 10)} height={1920} /></clipPath><g clipPath="url(#teil)"><Grund c={NACHT} /><g transform={`translate(${n1(g - 556)} 0)`}><Haeuser dx={-60} y={1575} /><Zeile t={t} y={760} gr={104} c={P} x={300} max={400} w={[['SIE', T(5, 0)], ['HAT', T(5, 1)]]} /><Zeile t={t} y={950} gr={passt('Angst.', 's', 410)} c={P} x={305} max={410} w={[['Angst.', T(5, 2), 's']]} /><Fig wer="schatz" o={SIE5} t={t} x={300} y={1990} s={1.75} /></g></g><path d={`M ${n1(g)} -10 V 1930`} stroke={K} strokeWidth={10} /></g>}</Svg>; };

// Die Pupille wird ein Kreis: dein Ruf riesig, sie winzig. Dann streichelt sie dir den Kopf, und du folgst ihr in die Nacht
const KM: [number, number] = [490, 1180];
const RufSz: React.FC<{t: number}> = ({t}) => { const zu = seg(t, AUGE_E, AUGE_E + 0.45, aus), schwell = federSchwing(t - RUF, 8, 11), leer = seg(t, S8, S8_E, weich), r = (t < RUF ? mixZ(1800, 96, zu) + 34 * seg(t, T(7, 2), T(7, 3) + 0.2) + 7 * Math.sin((t - T(7, 3)) * 9) * seg(t, T(7, 3), T(7, 3) + 0.1, lin) : mix(130, 366, schwell)) * (1 - leer), k2 = federSchwing(t - SIE, 11, 16) * (1 - seg(t, S8 - 0.05, S8 + 0.15, ein));
  const u = leer, du = {x: mix(490, 262, u), y: mix(1915, 2000, u), s: mix(1.95, 1.8, u)}, pan = 1130 * seg(t, GEH, GEH_E, weich), rein = seg(t, S8 + 0.1, S8_E + 0.15, weich), los = seg(t, GEH - 0.05, GEH_E + 0.05, weich), geh9 = seg(t, WEG9, WEG9 + 0.95, io), sx = mix(1450, 716, rein) + (1130 - 716 + 690) * los + 760 * geh9, schritt = -10 * Math.abs(Math.sin(t * 5.6)) * los, schub = t < BLICK ? 1 + 0.03 * seg(t, S8_E, BLICK, aus) : 1.03, b8 = GEH - 0.05;
  const e9 = seg(t, WEG9 + 0.05, T(9, 7) - 0.05, weich), ez = {x: mix(215, X, e9), y: Y, s: mix(1.66, S, e9)}, spaet = t >= GEH;
  return <Svg><Grund c={P} />{spaet && <g transform={`translate(${n1(1130 - pan)} 0)`}><clipPath id="nachtk"><rect width={1400} height={1920} /></clipPath><g clipPath="url(#nachtk)"><rect width={1400} height={1920} fill={NACHT} /><Haeuser dx={-40 - 26 * (t - GEH)} y={1575} /></g></g>}
    <Zeile t={t} y={430} gr={92} c={K} bis={RUF - 0.06} w={[['WEIL', T(7, 0)], ['DU', T(7, 1)], ['MEHR', T(7, 2)]]} /><Zeile t={t} y={680} gr={passt('Angst', 's', 740)} c={K} bis={RUF - 0.06} w={[['Angst', T(7, 3), 's']]} />
    <Zeile t={t} y={842} gr={80} c={K} bis={RUF - 0.06} w={[['UM', T(7, 4)], ['DEINEN', T(7, 5)]]} /><Zeile t={t} y={400} gr={92} c={K} bis={S8} w={[['UM', RUF + 0.06], ['DEINEN', RUF + 0.06]]} /><Zeile t={t} y={660} gr={345} c={R} bis={S8} w={[['Ruf', T(7, 6), 's']]} /><Zeile t={t} y={786} gr={56} c={K} x={376} max={420} bis={S8} w={[['HAST', T(7, 7), 'k'], ['ALS', T(7, 8), 'k'], ['UM', T(7, 9), 'k']]} /><Zeile t={t} y={786} gr={74} c={K} x={640} bis={S8} w={[['sie.', T(7, 10), 's']]} />
    <g transform={`translate(${n1(-pan)} 0)`}><Zeile t={t} y={476} gr={66} c={K} bis={b8} w={[['DU', T(8, 0), 'k'], ['WILLST', T(8, 1), 'k'], ['HÖREN:', T(8, 2), 'k']]} /><Zeile t={t} y={648} gr={122} c={K} bis={b8} faktor={1.3} w={[['DU', T(8, 3)], ['DOCH', T(8, 4)], ['nicht,', T(8, 5), 's']]} /><Zeile t={t} y={912} gr={passt('Schatz.', 's', 760)} c={R} bis={b8} w={[['Schatz.', T(8, 6), 's']]} /></g>
    {spaet && <><Zeile t={t} y={470} gr={160} c={P} bis={T(9, 7) - 0.12} w={[['DER', T(9, 0)], ['TYP', T(9, 1)]]} /><Zeile t={t} y={690} gr={passt('hinter ihr', 's', 770)} c={P} bis={T(9, 7) - 0.12} spalt={0.2} w={[['hinter', T(9, 2), 's'], ['ihr', T(9, 3), 's']]} /><Zeile t={t} y={810} gr={66} c={P} bis={T(9, 7) - 0.12} w={[['HÄTTE', T(9, 4), 'k'], ['AUCH', T(9, 5), 'k'], ['GESAGT:', T(9, 6), 'k']]} />
      <Zeile t={t} y={Y1} gr={NA} c={P} w={nichtAlle(T(9, 7), T(9, 8))} /><Zeile t={t} y={Y2} gr={MA} c={P} w={[['Männer.', T(9, 9), 's']]} />{t > T(9, 9) + 0.22 && <circle cx={DOT[0]} cy={DOT[1]} r={DOT[2] * 1.06} fill={R} />}</>}
    {spaet && <g transform={`translate(${n1(-560 * (1 - seg(t, T(9, 0) - 0.15, T(9, 2) + 0.05, aus)))} ${n1(-9 * Math.abs(Math.sin(t * 5.6 + 1)) * (1 - e9))})`}><Um p={KOPFP} z={1 + 0.045 * seg(t, T(9, 7), N3_E, lin)}><Fig wer="gastA" o={ER9} t={t} x={ez.x} y={ez.y} s={ez.s} flach={FERN} /></Um></g>}
    <Um p={[490, 1400]} z={schub}><g transform={`translate(${n1(-pan)} 0)`}>
      {r > 1 && <circle cx={mix(KM[0], du.x, u)} cy={mix(KM[1], 1340, u)} r={n1(r)} fill={t < RUF ? K : R} stroke={K} strokeWidth={8} />}
      {t > RUF && <><clipPath id="ruf"><circle cx={mix(KM[0], du.x, u)} cy={mix(KM[1], 1340, u)} r={n1(Math.max(1, t < S8 ? r - 4 : mix(362, 1900, seg(t, S8, S8 + 0.24, ein))))} /></clipPath><g clipPath={t < S8 + 0.4 ? 'url(#ruf)' : undefined}><Fig wer={t < S8 ? 'duHell' : 'du'} o={DU7} t={t} x={du.x} y={du.y} s={du.s} /></g></>}
      {k2 > 0.02 && <g transform={`translate(824 826) scale(${k2.toFixed(3)})`}><circle r={66} fill="#DDD5C6" stroke={K} strokeWidth={7} /><clipPath id="klein"><circle r={62} /></clipPath><g clipPath="url(#klein)"><Fig wer="schatz" o={{k: 2, miene: [[-9, 'traurig']]}} t={t} x={0} y={138} s={0.36} /></g></g>}
      {t > S8 && geh9 < 1 && <g transform={`translate(0 ${n1(schritt)})`}><Fig wer="schatz" o={SIE8} t={t} x={sx} y={2000} s={1.8} r={los > 0.5 ? <Schluessel t={t} /> : undefined} /></g>}</g></Um>
</Svg>; };

// Die Frage, die Fahne, der Weg zurück zu Bild 0
const Karte: React.FC<{t: number}> = ({t}) => { const u = aus((t - KARTE) / 0.36), w = seg(t, LT - 0.5, LT - 0.28, ein), g = t >= TIPP, d = 1 - 0.07 * Math.sin(Math.PI * cl((t - TIPP + 0.06) / 0.2)); if (u <= 0 || w >= 1) return null;
  return <g transform={`translate(0 ${n1(760 * (1 - u) + 760 * w)})`}><rect x={120} y={1392} width={740} height={166} rx={40} fill={HELLW} stroke={K} strokeWidth={6} /><KanalAvatar cx={206} cy={1475} r={58} /><text x={286} y={1465} fontFamily={F.sans} fontWeight={750} fontSize={33} letterSpacing={-1} fill={K}>{KANAL.name}</text><text x={286} y={1508} fontFamily={F.sans} fontWeight={550} fontSize={28} fill="#8E877C">Psycho-Fallen</text>
    <g transform={`translate(748 1475) scale(${d.toFixed(3)})`}><rect x={-92} y={-37} width={184} height={74} rx={18} fill={g ? '#DDD5C6' : TT_ROT} />{g ? <path d="M -24 0 L -7 18 L 26 -18" fill="none" stroke={K} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : <text y={11} textAnchor="middle" fontFamily={F.sans} fontWeight={750} fontSize={33} fill="#FFFFFF">Folgen</text>}</g></g>; };
const FrageSz: React.FC<{t: number}> = ({t}) => { const rot = t < PAP, c = rot ? P : K, f = seg(t, FL, FL_E, weich), s = mix(2.7 * (1 + 0.05 * seg(t, N3, PAP + 0.4, lin)), S, f), y = mix(2236, Y, f), dt = t < FL + 0.3 ? t - DAMPF : 0, ohrY = y - 366 * s, kr = 0.32 * 620 / 2;
  return <Svg><Grund c={rot ? R : P} />
    {rot ? <><Zeile t={t} y={340} gr={66} c={c} w={[['EHRLICH:', T(10, 0), 'k']]} /><Zeile t={t} y={468} gr={120} c={c} w={[['FÜHLST', T(10, 1)], ['DU', T(10, 2)], ['DICH', T(10, 3)]]} /><Zeile t={t} y={590} gr={120} c={c} w={[['GERADE', T(10, 4)]]} /><Zeile t={t} y={760} gr={passt('angegriffen?', 's', 774)} c={c} w={[['angegriffen?', T(10, 5), 's']]} /></>
      : <><Zeile t={t} y={640} gr={300} c={K} x={250} max={310} bis={FL + 0.05} w={[['JA', T(10, 6)]]} /><Zeile t={t} y={400} gr={66} c={K} bis={FL + 0.05} w={[['ODER', T(10, 7), 'k']]} /><Zeile t={t} y={640} gr={passt('nein.', 's', 420)} c={R} x={668} max={424} bis={FL + 0.05} w={[['nein.', T(10, 8), 's']]} /></>}
    {([-1, 1] as const).map((sd) => <Dampf key={sd} x={X + sd * kr * 2.2 * (s / 2.7)} y={ohrY} sd={sd} dt={dt} />)}<Fig wer={rot ? 'duHell' : 'du'} o={DU10} t={t} x={X} y={y} s={s} />
    {t > FL && <g transform={`translate(112 ${n1(mix(2050, 330, seg(t, FL, FL_E, aus)))}) rotate(${n1(2.2 * Math.sin(t * 2.1) + 10 * (1 - f))} 0 1500)`}><Fahne t={t} b={752} h={440}><Zeile t={t} y={260} gr={104} c={K} x={378} max={640} faktor={1.45} bis={T(11, 2) - 0.12} w={[['GANZ', T(11, 0), 'k'], ['ruhig.', T(11, 1), 's']]} /><Zeile t={t} y={126} gr={62} c={K} x={378} max={640} w={[['WIR', T(11, 2), 'k'], ['WOLLEN', T(11, 3), 'k'], ['NUR', T(11, 4), 'k']]} /><Zeile t={t} y={216} gr={62} c={K} x={378} max={640} w={[['ZUM', T(11, 5), 'k'], ['NACHDENKEN', T(11, 6), 'k']]} /><Zeile t={t} y={360} gr={138} c={K} x={378} max={640} w={[['anregen.', T(11, 7), 's']]} /></Fahne></g>}</Svg>; };
const SchlussSz: React.FC<{t: number}> = ({t}) => { const b = LT - 0.4, h = LT - 0.27; return <Svg><Grund c={P} />
  <Zeile t={t} y={440} gr={118} c={K} bis={b} w={[['UND', T(12, 0)], ['BEVOR', T(12, 1)], ['DU', T(12, 2)]]} /><Zeile t={t} y={560} gr={92} c={K} bis={b} w={[['DAS', T(12, 3)]]} /><Zeile t={t} y={740} gr={passt('nächste Mal', 's', 770)} c={R} bis={b} spalt={0.2} w={[['nächste', T(12, 4), 's'], ['Mal', T(12, 5), 's']]} /><Zeile t={t} y={862} gr={118} c={K} bis={b} w={[['SAGST:', T(12, 6)]]} />
  <Zeile t={t} y={Y1} gr={NA} c={K} w={nichtAlle(h, h)} /><Zeile t={t} y={Y2} gr={MA} c={K} w={[['Männer.', h, 's']]} />
  <Um p={KOPFP} z={1 + 0.05 * (1 - seg(t, WEH_M, LT, sanft))}><Fig wer="du" o={DU12} t={t} w={t - LT} x={X} y={Y} s={S} /></Um><Karte t={t} /></Svg>; };
const Tuch: React.FC<{t: number}> = ({t}) => { const re = mix(-260, 1420, seg(t, WEH, WEH_M, (u) => mix(u, io(u), 0.6))), li = mix(-420, 1420, seg(t, WEH_M, WEH_E, (u) => mix(u, io(u), 0.6))), kante = (x: number, zur: boolean, ph: number) => Array.from({length: 15}, (_, i) => { const y = -40 + (zur ? 14 - i : i) * 143; return `${n1(x + 74 * Math.sin(y / 300 + t * 7 + ph))} ${y}`; }).join(' L ');
  return <Svg><path d={`M ${kante(li, false, 1)} L ${kante(re, true, 0)} Z`} fill={HELLW} stroke={K} strokeWidth={9} strokeLinejoin="round" />{[0.3, 0.6].map((q) => <path key={q} d={`M ${kante(mix(li, re, q), false, q * 3)}`} fill="none" stroke="#DDD5C6" strokeWidth={14} strokeLinecap="round" />)}</Svg>; };

const Welt: React.FC = () => { const t = useCurrentFrame() / FPS;
  if (t < N1_E) return <><Haken t={t} /><Loch t={t} a={N1} e={N1_E} c={NACHT}><NachtSz t={t} /></Loch></>;
  if (t < TUER) return <NachtSz t={t} />;
  if (t < HA) return <FlurSz t={t} />;
  if (t < TEIL) return <HandSz t={t} />;
  if (t < AUGE_E) return <>{t < UND && <HandSz t={t} />}<AbsoluteFill style={{clipPath: t < UND ? `inset(0 0 0 0)` : undefined}}><TeilSz t={t} /></AbsoluteFill></>;
  if (t < N3_E) return <><RufSz t={t} /><Loch t={t} a={N3} e={N3_E} c={R}><FrageSz t={t} /></Loch></>;
  return <>{t < WEH_M ? <FrageSz t={t} /> : <SchlussSz t={t} />}{t > WEH && t < WEH_E && <Tuch t={t} />}</>; };

export const Maenner44: React.FC = () => { const t = useCurrentFrame() / FPS, blur = BLUR.some(([a, b]) => t >= a && t < b);
  return <AbsoluteFill style={{background: P}}><Weichzug an={blur} n={8}><Welt /></Weichzug>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 46% 52%, rgba(27,25,22,0) 52%, rgba(27,25,22,.13) 100%)'}} />
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.05, mixBlendMode: 'multiply'}}><svg width={1080} height={1920}><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#papier)" /></svg></AbsoluteFill>
    <Audio src={staticFile('ep-maenner/mix.wav')} /></AbsoluteFill>; };
export const MAENNER_ZEITEN = {FRESSE, MIT, N1, N1_E, OMA, TUER, TUER_E, FAUST, KOPF, GEHT, HA, HB, ZURUECK, ZURUECK_E, TEIL, UND, RAUS, AUGE, AUGE_E, RUF, SIE, S8, S8_E, BLICK, GEH, GEH_E, WEG9, HAND9, N3, N3_E, DAMPF, PAP, FL, FL_E, WEH, WEH_M, WEH_E, KARTE, TIPP, LT};
export const CoverMaenner: React.FC = () => <AbsoluteFill><Svg><Grund c={P} /><text x={540} y={312} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={36} letterSpacing={10} fill="#8E877C">PSYCHO-FALLE #17</text>
  <Zeile t={9} x={540} y={490} gr={168} c={K} max={820} w={[['DU', 0, 'g', R], ['SAGST:', 0]]} /><Zeile t={9} x={540} y={682} gr={passt('NICHT ALLE', 'g', 850)} max={850} c={K} w={nichtAlle(0, 0)} /><Zeile t={9} x={540} y={890} gr={passt('Männer.', 's', 850)} max={850} c={K} w={[['Männer.', 0, 's']]} />
  <Ink d="M 146 520 C 190 510 270 508 336 506" size={20} color={R} seed="cv44" /><Fig wer="du" o={HK} t={0} x={540} y={2010} s={S} /></Svg></AbsoluteFill>;
