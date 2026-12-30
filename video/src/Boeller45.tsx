// Paket 45 "Ich tu keinem Tier was.", Psycho-Falle #18 (26.12.2026). Schnitt "Wortbild" wie Paket 44, ruhige Figuren.
// Leitmotiv: die brennende Zündschnur. Sie erreicht den Böller genau auf "Doch.". Szenenplan: public/ep-boeller-alt/storyboard.md
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-boeller-alt/timeline.json';
import MUNDWEG from '../public/ep-boeller-alt/mund.json';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Ink} from './components/Zeichner';
import {Edel, HELLW} from './components/Figuren2D';
import type {Rolle} from './components/Figuren2D';
import {Zeile, passt} from './components/Wortbild';
import type {Wort} from './components/Wortbild';
import {Haeuser} from './components/HeimwegWelt';
import {NACHT, HOLZ, Boeller, stern, Himmel, Zimmer, Kalender, Meldung, Wiese, Stempel} from './components/BoellerWelt';
import {Hund2D} from './components/Hund2D';
import type {Rakete} from './components/SilvesterWelt';
import {Weichzug} from './components/Uebergaenge';
import {Svg, Grund, Um, Fig, FolgenKarte, Korn, sprecher, n1, weich, lin} from './components/Wortbuehne';
import type {Wd} from './components/Wortbuehne';
import {cl, mix, mixZ, io, ein, aus, sanft, seg} from './components/Kamera';

const {papier: P, tusche: K, rot: R} = SW;
const WORDS = tl.words as Wd[], FPS = 30, L = (z: number) => WORDS.filter((w) => w.line === z), T = (z: number, i: number) => L(z)[i].start, A = (z: number) => L(z)[0].start, EN = (z: number) => L(z)[L(z).length - 1].end;
export const BOELLER_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LT = (BOELLER_FRAMES - 1) / FPS, fr = (s: number) => Math.round(s * FPS) / FPS, auf = (s: number) => Math.floor(s * FPS) / FPS, spricht = sprecher(MUNDWEG as number[]);
// ---------- Zeitplan ----------
const FRESSE = auf(T(0, 2)), MIT = auf(T(0, 3)), BUM = fr(A(1) - 0.12), NA = fr(A(2) - 0.34), NA_E = NA + 0.46, GLUT = fr(T(2, 7) - 0.05), LACH = T(2, 8);
const REIN = fr(A(3) - 0.62), REIN_E = REIN + 0.72, WAND = fr(T(3, 7) - 0.12), WAND_E = WAND + 0.7, KAL = fr(A(5) - 0.42), KAL_E = KAL + 0.36, HUNDK = fr(T(5, 8)), HUNDK_E = HUNDK + 0.56, FRAG = T(5, 12);
const JULI = fr(A(6) - 0.36), JULI_E = JULI + 0.46, KNALL1 = fr(T(6, 1) + 0.1), STEMPEL = auf(T(6, 10)), SILV = auf(T(6, 11) - 0.05), KNALL2 = fr(T(6, 12) + 0.1), TRAD = T(6, 16);
const NAH = fr(A(7) - 0.3), NAH_E = NAH + 0.7, M1 = T(7, 3) + 0.12, M2 = M1 + 0.55, M3 = T(7, 8) - 0.05, SPALT = fr(A(8) - 0.42), SPALT_E = SPALT + 0.42, GEW = fr(T(8, 2) - 0.2), GEW_E = GEW + 0.42, SEINE = auf(T(8, 3) - 0.06), JA2 = EN(8) + 0.12, NEIN2 = JA2 + 0.18;
const FRAGE = fr(A(4) - 0.36), FRAGE_E = FRAGE + 0.5, JA = T(4, 6), NEIN = T(4, 8), ENDE = fr(A(9) - 0.32), ENDE_E = ENDE + 0.5, KARTE = T(9, 0) - 0.04, TIPP = T(9, 2) - 0.02, KWEG = A(10) + 0.05, HEIM = LT - 0.64, HEIM_E = LT - 0.22;
const BLUR: [number, number][] = [[REIN + 0.1, REIN_E], [WAND + 0.08, WAND_E - 0.08], [KAL, KAL_E], [JULI + 0.05, JULI_E], [SPALT, SPALT_E], [FRAGE, FRAGE_E], [ENDE, ENDE_E]];
// Raketen: Zeit ist der Moment, in dem sie aufgehen
const RN: Rakete[] = [{t: NA + 0.42, x: 210, y: 420, r: 190, c: '#E8A33D'}, {t: NA + 1.15, x: 850, y: 330, r: 220}, {t: GLUT - 0.1, x: 160, y: 700, r: 170}, {t: LACH + 0.1, x: 800, y: 640, r: 200, c: '#E8A33D'}];
const KN = [REIN_E + 0.12, REIN_E + 0.95, WAND - 0.25, WAND_E + 0.1, FRAGE - 0.3], RZ: Rakete[] = KN.map((t, i) => ({t, x: [300, 780, 520, 700, 330][i], y: [210, 260, 190, 230, 250][i], r: 210, c: i % 2 ? '#DDD3C2' : '#E8A33D'}));
const RW: Rakete[] = [{t: SILV + 0.12, x: 880, y: 330, r: 230, c: '#E8A33D'}, {t: SILV + 0.75, x: 150, y: 420, r: 190}, {t: TRAD + 0.1, x: 860, y: 900, r: 200}, {t: NAH_E + 0.3, x: 180, y: 480, r: 170, c: '#E8A33D'}, {t: M3, x: 900, y: 560, r: 170}];
const nach = (t: number, ks: number[], d: number) => Math.max(0, ...ks.map((k) => (t < k ? 0 : Math.exp(-(t - k) / d))));

const X = 490, Y = 2000, S = 2.2, KOPFP: [number, number] = [X, 1182], XH = 424, KOPFH: [number, number] = [XH, 1182], Y1 = 664, Y2 = 850;
const ZA = passt('ICH TU KEINEM', 'g', 776), ZB = passt('Tier was.', 's', 766);
const satz1 = (a: number, b: number, c: number): Wort[] => [['ICH', a], ['TU', b], ['KEINEM', c]], satz2 = (a: number, b: number): Wort[] => [['Tier', a, 's'], ['was.', b, 's']];
// ---------- Rollen: eine Geste je Satz ----------
const HK: Rolle = {k: 1, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'herz'}], miene: [[-9, 'stolz'], [FRESSE - 0.05, 'ertappt', 0.12], [MIT + 0.05, 'stolz', 0.25]]};
const DU1: Rolle = {k: 5, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'herz'}, {t: T(1, 1) - 0.05, a: 'ruhe', d: 0.7}], x: [[-9, 0]], miene: [[-9, 'angst'], [T(1, 1) - 0.1, 'ertappt', 0.35]]};
const DU2: Rolle = {k: 3, miene: [[-9, 'froh'], [LACH - 0.1, 'lacht', 0.35]], x: [[-9, 0.2], [GLUT - 0.2, -0.65, 0.6], [LACH, 0, 0.5]], y: [[-9, 0], [GLUT - 0.2, 0.5, 0.6], [LACH, 0, 0.5]]};
const DU4: Rolle = {k: 2, l: [{t: -9, a: 'ruhe'}, {t: T(5, 2) - 0.2, a: 'schulterz', d: 0.8}], r: [{t: -9, a: 'ruhe'}, {t: T(5, 2) - 0.2, a: 'schulterz', d: 0.8}], heb: [[-9, 0], [T(5, 2) - 0.2, 0.7, 0.7]], miene: [[-9, 'ruhig'], [T(5, 2) - 0.2, 'grinst', 0.5]]};
const FREMD: Rolle = {k: 4, miene: [[-9, 'froh'], [KNALL1 + 0.05, 'lacht', 0.25], [STEMPEL + 0.1, 'ertappt', 0.2]]};
const DU5: Rolle = {k: 4, miene: [[-9, 'froh'], [KNALL2 + 0.05, 'lacht', 0.25], [NAH, 'froh', 0.4], [M1, 'denkt', 0.4], [T(7, 6) - 0.1, 'sorge', 0.4]], y: [[-9, 0], [M1, -0.8, 0.6]]};
const DU7: Rolle = {k: 5, l: [{t: -9, a: 'herz'}], r: [{t: -9, a: 'ruhe'}], miene: [[-9, 'sorge']], y: [[-9, 0], [GEW, -0.6, 0.6]]};
const DU8: Rolle = {k: 0, miene: [[-9, 'froh'], [NEIN, 'lacht', 0.3]]};
const DU9: Rolle = {k: 1, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}, {t: LT - 1.1, a: 'herz', d: 0.95}], miene: [[-9, 'denkt'], [T(9, 5) - 0.1, 'sorge', 0.35], [LT - 1.1, 'stolz', 0.6]]};

// =====================================================================================================
/** Kante mit Hund und Böller, u: 0 weg, 1 da */
const Vorn: React.FC<{t: number; w: number; u: number; schnur: number; funke: boolean; angst: number}> = ({t, w, u, schnur, funke, angst}) => <g transform={`translate(0 ${n1(1000 * (1 - u))})`}><path d="M -20 1470 H 1100 V 1940 H -20 Z" fill={HOLZ} stroke={K} strokeWidth={8} /><path d="M -20 1610 H 1100" stroke="#B9AF9E" strokeWidth={7} />
  <Hund2D x={794} y={1532} s={0.86} links={false} t={w} blick={[mix(-0.5, -1, angst), mix(-0.8, 0.7, angst)]} neig={mix(-5, 3, angst)} angst={angst} zit={0.6 * cl(angst * 2 - 1)} hechel={angst < 0.3 ? 1 : 0} /><Boeller x={150} y={1568} t={w} schnur={schnur} funke={funke} /></g>;
const Haken: React.FC<{t: number}> = ({t}) => { const rot = t >= FRESSE && t < MIT, z = 1 + 0.04 * cl(t / BUM), c = rot ? P : K;
  return <Svg><Grund c={rot ? R : P} />
    {rot ? <><Zeile t={t} y={650} gr={passt('HALT DEINE', 'g', 770)} c={c} w={[['HALT', -9], ['DEINE', -9]]} /><Zeile t={t} y={912} gr={passt('Fresse', 's', 760)} c={c} w={[['Fresse', FRESSE - 0.04, 's']]} /></>
      : t < FRESSE ? <><Zeile t={t} y={508} gr={92} c={c} w={[['HALT', T(0, 0) + 0.05], ['DEINE', T(0, 1)]]} /><Zeile t={t} y={Y1} gr={ZA} c={c} w={satz1(-9, -9, -9)} /><Zeile t={t} y={Y2} gr={ZB} c={c} w={satz2(-9, -9)} /></>
      : <><Zeile t={t} y={508} gr={92} c={c} w={[['MIT', T(0, 3)]]} /><Zeile t={t} y={Y1} gr={ZA} c={c} w={satz1(T(0, 4), T(0, 5), T(0, 6))} /><Zeile t={t} y={Y2} gr={ZB} c={c} w={satz2(T(0, 7), T(0, 8))} /></>}
    <Um p={KOPFH} z={z}><Fig wer="du" o={HK} t={t} x={XH} y={Y} s={S} m={spricht(t, T(0, 4), EN(0))} umriss={rot} /></Um><Vorn t={t} w={t} u={1} schnur={1 - 0.98 * cl(t / (BUM - 0.03))} funke angst={seg(t, T(0, 4), EN(0) - 0.2, io)} /></Svg>; };

const DochSz: React.FC<{t: number}> = ({t}) => { const d = t - BUM, u = aus(cl(d / 0.22)), r = 1010 * u + 40 * cl(d / 2), b = T(1, 1) - 0.08;
  return <Svg><Grund c={R} /><path d={stern(490, 960, r * 1.14, 15, 0.7, 0.2)} fill={K} /><path d={stern(490, 960, r, 15, 0.7, 0.2)} fill={P} stroke={K} strokeWidth={9} strokeLinejoin="round" />
    <Zeile t={t} y={760} gr={passt('DOCH.', 'g', 780)} c={K} bis={b} w={[['DOCH.', A(1) - 0.03]]} />
    <Zeile t={t} y={560} gr={200} c={R} w={[['DU', T(1, 1)]]} /><Zeile t={t} y={800} gr={passt('böllerst.', 's', 776)} c={K} w={[['böllerst.', T(1, 2), 's']]} />
    <Um p={KOPFP} z={1.04 + 0.03 * cl(d / 1.6)}><Fig wer="du" o={DU1} t={t} x={X} y={Y} s={S} /></Um>{d < 0.034 && <Grund c={HELLW} />}</Svg>; };

// Nacht: du mit dem Böller, hinter dir ein helles Fenster. Dorthin fliegt die Kamera
const FE = {x: 742, y: 1010, k: 0.115}, FM: [number, number] = [FE.x + 540 * FE.k, FE.y + 960 * FE.k];
const NachtSz: React.FC<{t: number}> = ({t}) => { const v = seg(t, REIN, REIN_E, (u) => mix(io(u), sanft(u), 0.5)), z = mixZ(1, 1 / FE.k, v), q: [number, number] = [mix(FM[0], 540, v), mix(FM[1], 960, v)], b1 = T(2, 4) - 0.1, b2 = REIN + 0.12, glut = t > GLUT, le = REIN + 0.1, sch = 1 - 0.96 * cl((t - GLUT) / (le - GLUT)), bz = nach(t, RN.map((x) => x.t), 0.16);
  return <Svg><Grund c={NACHT} /><Um p={FM} q={q} z={z}><Himmel t={t} r={RN} /><Haeuser y={1520} dx={40} /><path d="M 700 1520 V 960 L 806 880 L 912 960 V 1520 Z" fill="#312D27" /><svg x={FE.x} y={FE.y} width={1080 * FE.k} height={1920 * FE.k} viewBox="0 0 1080 1920"><ZiSz t={t} /></svg><rect x={FE.x} y={FE.y} width={1080 * FE.k} height={1920 * FE.k} fill="none" stroke="#5F584C" strokeWidth={5 * (1 - v)} /></Um>
    {v < 0.5 && <Um p={FM} q={[mix(FM[0], 1500, v), mix(FM[1], 1500, v)]} z={mixZ(1, 40, v)}><Zeile t={t} y={420} gr={passt('SILVESTER,', 'g', 776)} c={P} bis={b1} w={[['SILVESTER,', T(2, 0)]]} /><Zeile t={t} y={540} gr={108} c={P} bis={b1} w={[['KURZ', T(2, 1)], ['NACH', T(2, 2)]]} /><Zeile t={t} y={800} gr={passt('zwölf.', 's', 740)} c={P} bis={b1} w={[['zwölf.', T(2, 3), 's']]} />
      <Zeile t={t} y={400} gr={passt('DU ZÜNDEST', 'g', 770)} c={P} bis={b2} w={[['DU', T(2, 4)], ['ZÜNDEST', T(2, 5)]]} /><Zeile t={t} y={530} gr={112} c={P} bis={b2} w={[['EINEN', T(2, 6)], ['AN', T(2, 7)], ['UND', T(2, 8) - 0.12]]} /><Zeile t={t} y={800} gr={passt('lachst.', 's', 760)} c={'#E8A33D'} bis={b2} w={[['lachst.', T(2, 9), 's']]} />
      <rect x={-20} y={1540} width={1120} height={420} fill="#2B2822" stroke="#3B352D" strokeWidth={7} /><Fig wer="du" o={DU2} t={t} x={X - 40} y={Y} s={S * 0.96} /><path d="M -20 1500 H 1100 V 1940 H -20 Z" fill="#3B352D" stroke={K} strokeWidth={8} /><path d="M -20 1620 H 1100" stroke="#4A443B" strokeWidth={7} /><Boeller x={150} y={1580} t={t} schnur={sch} funke={glut} schnurC="#CFC6B5" /></Um>}
    <Grund c={`rgba(255,253,247,${n1(0.16 * bz)})`} /></Svg>; };
const HR: [number, number] = [540, 1500];
const ZiSz: React.FC<{t: number}> = ({t}) => { const w = seg(t, WAND, WAND_E, weich), bl = nach(t, KN, 0.13), du = nach(t, KN, 0.4), z = 1 + 0.05 * seg(t, REIN_E, FRAGE_E, lin); return <Um p={HR} z={z}><g transform={`translate(${n1(-1150 * w)} 0)`}>{w < 1 && <Zimmer t={t} r={RZ} blitz={bl} duck={du} />}{w > 0 && <><rect x={1080} width={70} height={1920} fill={K} /><g transform="translate(1150 0)"><Zimmer t={t} b={1} r={RZ} blitz={bl} duck={du} /></g></>}</g></Um>; };
const DrinnenSz: React.FC<{t: number}> = ({t}) => { const b1 = T(3, 6) - 0.12, b2 = T(3, 7) - 0.12, zi = t > T(3, 1) && t < b1 ? 5 * Math.sin(t * 70) : 0; return <Svg><ZiSz t={t} /><Zeile t={t} y={304} gr={104} c={K} bis={b1} w={[['DRINNEN', T(3, 0)]]} /><g transform={`translate(${n1(zi)} 0)`}><Zeile t={t} y={522} gr={passt('zittert', 's', 740)} c={R} bis={b1} w={[['zittert', T(3, 1), 's']]} /></g><Zeile t={t} y={640} gr={104} c={K} bis={b1} w={[['EIN', T(3, 2)], ['HUND', T(3, 3)]]} /><Zeile t={t} y={742} gr={104} c={K} bis={b1} w={[['UNTERM', T(3, 4)], ['TISCH.', T(3, 5)]]} />
  <Zeile t={t} y={640} gr={passt('Deiner.', 's', 770)} c={R} bis={b2} w={[['Deiner.', T(3, 6), 's']]} /><Zeile t={t} y={420} gr={118} c={K} w={[['ODER', T(3, 7)], ['DER', T(3, 8)], ['VOM', T(3, 9)]]} /><Zeile t={t} y={650} gr={passt('Nachbarn.', 's', 770)} c={K} w={[['Nachbarn.', T(3, 10), 's']]} /></Svg>; };

// Kalenderblatt
const KalSz: React.FC<{t: number}> = ({t}) => { const h = seg(t, HUNDK, HUNDK_E, weich), b0 = T(5, 2) - 0.06, b1 = T(5, 8) + 0.02, f = seg(t, FRAG - 0.1, FRAG + 0.2, io), zoom = 1 + 0.03 * seg(t, HUNDK_E, JULI_E, lin);
  return <Svg><Grund c={P} /><Zeile t={t} y={420} gr={130} c={K} bis={b0} w={[['DU', T(5, 0)], ['SAGST:', T(5, 1)]]} /><Zeile t={t} y={370} gr={passt('„IST DOCH NUR', 'g', 770)} c={K} bis={b1} w={[['„IST', T(5, 2)], ['DOCH', T(5, 3)], ['NUR', T(5, 4)]]} /><Zeile t={t} y={600} gr={passt('einmal', 's', 740)} c={R} bis={b1} w={[['einmal', T(5, 5), 's']]} /><Zeile t={t} y={740} gr={126} c={K} bis={b1} w={[['IM', T(5, 6) - 0.04], ['JAHR.“', T(5, 6) + 0.06]]} />
    <Zeile t={t} y={370} gr={130} c={K} w={[['DER', T(5, 8) + 0.12], ['HUND', T(5, 9)]]} /><Zeile t={t} y={492} gr={130} c={K} w={[['WEISS', T(5, 10)], ['DAS', T(5, 11)]]} /><Zeile t={t} y={740} gr={passt('nicht.', 's', 640)} c={R} w={[['nicht.', T(5, 12), 's']]} />
    <Um p={[490, 1200]} z={zoom}><Kalender x={mix(228, 268, h)} y={mix(1010, 1075, h)} s={mix(0.56, 0.72, h)} dreh={-4} kopf="DEZEMBER" zahl={<><text y={168} textAnchor="middle" fontFamily={F.sans} fontWeight={850} fontSize={360} letterSpacing={-14} fill={K} opacity={1 - f}>31</text><text y={180} textAnchor="middle" fontFamily={F.serif} fontWeight={700} fontStyle="italic" fontSize={400} fill={R} opacity={f}>?</text></>} />
      {h < 1 && <g transform={`translate(${n1(900 * h)} 0)`}><Fig wer="du" o={DU4} t={t} x={610} y={2030} s={2.05} m={spricht(t, T(5, 2), EN(5) - 0.9)} /></g>}<Hund2D x={668} y={mix(2800, 1700, h)} s={1.16} t={t} blick={[-0.95, -0.45]} neig={mix(0, 11, f)} angst={0.25} /></Um></Svg>; };

// Zweimal dasselbe Bild: im Juli ein Fremder, an Silvester du
const PX = 236, KP: [number, number] = [612, 1652];
const WieseSz: React.FC<{t: number}> = ({t}) => { const s = t >= SILV, kn = s ? KNALL2 : KNALL1, d = t - kn, du = nach(t, [kn], 0.7), n = seg(t, NAH, NAH_E, weich), b1 = T(6, 7) - 0.1, b2 = NAH + 0.05, b3 = T(7, 4) - 0.02, b4 = T(7, 8) - 0.02, c = s ? P : K, bl = nach(t, [kn], 0.12);
  return <Svg><Wiese t={t} nacht={s ? 1 : 0} r={RW} />
    {!s && <><Zeile t={t} y={372} gr={118} c={c} bis={b1} x={410} max={600} w={[['KNALLT', T(6, 0)], ['EINER', T(6, 1)]]} /><Zeile t={t} y={630} gr={passt('im Juli', 's', 760)} c={R} bis={b1} w={[['im', T(6, 2), 's'], ['Juli', T(6, 3), 's']]} /><Zeile t={t} y={752} gr={104} c={c} bis={b1} w={[['NEBEN', T(6, 4)], ['EINEM', T(6, 5)]]} /><Zeile t={t} y={882} gr={150} c={c} bis={b1} w={[['HUND,', T(6, 6)]]} />
      <Zeile t={t} y={560} gr={passt('NENNST DU IHN', 'g', 770)} c={c} w={[['NENNST', T(6, 7)], ['DU', T(6, 8)], ['IHN', T(6, 9)]]} /><Stempel x={490} y={780} dt={t - STEMPEL} text="TIERQUÄLER." gr={118} b={800} /></>}
    {s && <><Zeile t={t} y={400} gr={passt('AN SILVESTER', 'g', 770)} c={c} bis={b2} w={[['AN', T(6, 11)], ['SILVESTER', T(6, 12)]]} /><Zeile t={t} y={530} gr={112} c={c} bis={b2} w={[['NENNST', T(6, 13)], ['DU', T(6, 14)], ['ES', T(6, 15)]]} /><Zeile t={t} y={760} gr={passt('Tradition.', 's', 776)} c={'#E8A33D'} bis={b2} w={[['Tradition.', TRAD, 's']]} />
      <Zeile t={t} y={360} gr={130} c={c} bis={b3} w={[['DU', T(7, 0)], ['MACHST', T(7, 1)]]} /><Zeile t={t} y={570} gr={passt('trotzdem', 's', 770)} c={'#E8A33D'} bis={b3} w={[['trotzdem', T(7, 2), 's']]} /><Zeile t={t} y={700} gr={130} c={c} bis={b3} w={[['MIT,', T(7, 2) + 0.2]]} />
      <Zeile t={t} y={350} gr={118} c={c} bis={b4} w={[['WEIL', T(7, 4) + 0.1], ['DU', T(7, 5)]]} /><Zeile t={t} y={590} gr={290} c={'#E8A33D'} bis={b4} w={[['Angst', T(7, 6), 's']]} /><Zeile t={t} y={708} gr={118} c={c} bis={b4} w={[['HAST,', T(7, 6) + 0.12]]} />
      <Zeile t={t} y={420} gr={130} c={c} w={[['WAS', T(7, 8) + 0.1], ['ZU', T(7, 9)]]} /><Zeile t={t} y={650} gr={passt('verpassen.', 's', 776)} c={'#E8A33D'} w={[['verpassen.', T(7, 10), 's']]} /></>}
    {d > 0 && d < 0.5 && <path d={stern(KP[0], KP[1] - 70, 215 * aus(cl(d / 0.1)) * (1 - 0.25 * cl(d / 0.5)), 12, 0.55, 0.3)} fill={d < 0.07 ? HELLW : '#E8A33D'} stroke={K} strokeWidth={9} strokeLinejoin="round" opacity={1 - seg(d, 0.3, 0.5, lin)} />}{d > 0.2 && d < 2 && [0, 1, 2].map((i) => <circle key={i} cx={KP[0] - 40 + i * 42} cy={KP[1] - 60 - 90 * (d - 0.2) * (1 + i * 0.3)} r={34 + 40 * (d - 0.2)} fill={s ? '#5F584C' : '#DDD5C6'} opacity={0.7 * (1 - cl((d - 0.2) / 1.6))} />)}
    <Um p={[PX, 1500]} z={1 + 0.02 * cl((t - (s ? SILV : JULI)) / 3)}><Fig wer={s ? 'du' : 'kumpel'} o={s ? DU5 : FREMD} t={t} x={mix(PX, X, n)} y={mix(1990, 2112, n)} s={mix(1.86, 1.74, n)} /></Um>
    {d <= 0 && <Boeller x={KP[0]} y={KP[1]} s={0.62} t={t} schnur={0.12 * cl(-d / 0.5)} funke schnurC={s ? '#CFC6B5' : K} />}
    {n < 1 && <g transform={`translate(${n1(620 * n)} 0)`}><Hund2D x={818} y={1650} s={0.84} t={t} blick={d > 0 ? [-0.6, -0.1] : [-0.9, 0.5]} angst={d > 0 ? 1 : 0.15} duck={du} zit={d > 0 ? 0.9 : 0} strich={s ? P : undefined} /></g>}
    <Meldung y={790} dt={t - M1} app="whatsapp" von="Silvester 2026" text="Wo bleibst du??" /><Meldung y={938} dt={t - M2} app="instagram" von="leon.kr" text="hat eine Story gepostet" /><Meldung y={1086} dt={t - M3} app="snapchat" von="Mia" text="Alle sind draußen!!" />
    <Grund c={`rgba(255,253,247,${n1(0.4 * bl)})`} /></Svg>; };

// Deine Angst drückt seine weg, dann bleibt nur er
/** Kleine Erinnerung an die Frage von Sekunde 13, nur im Bild */
const Wahl: React.FC<{x: number; wort: string; dt: number}> = ({x, wort, dt}) => dt <= 0 ? null : <g transform={`translate(${x} 860) scale(${n1(mix(0.6, 1, aus(cl(dt / 0.22))))})`} opacity={cl(dt / 0.08)}><rect x={-135} y={-66} width={270} height={132} rx={40} fill={P} stroke={K} strokeWidth={8} /><text y={33} textAnchor="middle" fontFamily={F.sans} fontWeight={850} fontSize={92} letterSpacing={-3} fill={K}>{wort}</text></g>;
const SpaltSz: React.FC<{t: number}> = ({t}) => { const a = seg(t, SPALT, SPALT_E, (u) => mix(aus(u), io(u), 0.4)), g = seg(t, GEW, GEW_E, weich), k = mix(mix(1980, 640, a), 372, g), hs = mix(1.12, 0.6, g);
  if (t >= SEINE) { const z = 1 + 0.06 * seg(t, SEINE, ENDE_E, lin); return <Svg><Grund c={NACHT} /><Zeile t={t} y={420} gr={150} c={P} w={[['GEGEN', T(8, 3)]]} /><Zeile t={t} y={700} gr={passt('seine.', 's', 740)} c={P} w={[['seine.', T(8, 4), 's']]} /><Um p={[540, 1300]} z={z}><ellipse cx={500} cy={1560} rx={430} ry={60} fill="#2B2822" /><Hund2D x={500} y={1560} s={1.42} t={t} kauert={1} angst={1} zit={0.8} strich={P} blick={[0, -0.2]} /></Um>{t > JA2 - 0.1 && <text x={490} y={838} textAnchor="middle" fontFamily={F.sans} fontWeight={850} fontSize={74} letterSpacing={-2.5} fill={P} opacity={cl((t - JA2 + 0.1) / 0.1)}>BÖLLERN VERBIETEN?</text>}<g transform="translate(0 90)"><Wahl x={330} wort="JA" dt={t - JA2} /><Wahl x={650} wort="NEIN" dt={t - NEIN2} /></g></Svg>; }
  return <Svg>{a < 0.34 && <WieseIn t={t} />}<g><rect width={1080} height={n1(k + 20)} fill={NACHT} opacity={cl(a * 3)} /><Hund2D x={490} y={k - 6} s={hs} t={t} kauert={1} angst={1} duck={0.4 * g * (1 - seg(t, GEW_E, GEW_E + 0.2))} zit={1} strich={P} blick={[0, 0.7]} /></g>
    <rect x={-20} y={n1(k)} width={1120} height={1960} fill={R} stroke={K} strokeWidth={9} /><g transform={`translate(0 ${n1(mix(1300, 0, a))})`}><g transform={`translate(0 ${n1(-262 * g)})`}><Zeile t={t} y={780} gr={130} c={P} w={[['DEINE', T(8, 0)]]} /><Zeile t={t} y={1000} gr={290} c={P} w={[['Angst', T(8, 1), 's']]} /></g><Zeile t={t} y={936} gr={passt('GEWINNT.', 'g', 776)} c={P} w={[['GEWINNT.', T(8, 2) + 0.12]]} /><Um p={[X, 1400]} z={1 + 0.09 * g}><Fig wer="duHell" o={DU7} t={t} x={X} y={2110} s={1.92} /></Um></g></Svg>; };
const WieseIn: React.FC<{t: number}> = ({t}) => <foreignObject width={1080} height={1920}><div style={{position: 'relative', width: 1080, height: 1920}}><WieseSz t={t} /></div></foreignObject>;

// Zwei Felder für zwei Lager
const Feld: React.FC<{x: number; c: string; wort: string; an: number; t: number; children: React.ReactNode}> = ({x, c, wort, an, t, children}) => { const u = t < an ? 0 : aus(cl((t - an) / 0.25)), s = 1 + 0.05 * u; return <g transform={`translate(${x} 1120) scale(${s.toFixed(3)})`}><clipPath id={`fe${wort}`}><rect x={-186} y={-310} width={372} height={620} rx={44} /></clipPath><g clipPath={`url(#fe${wort})`}><rect x={-186} y={-310} width={372} height={620} fill={c} />{children}<rect x={-186} y={140} width={372} height={170} fill={u > 0.3 ? K : HELLW} /><path d="M -186 140 H 186" stroke={K} strokeWidth={8} /></g><rect x={-186} y={-310} width={372} height={620} rx={44} fill="none" stroke={K} strokeWidth={10} /><text y={266} textAnchor="middle" fontFamily={F.sans} fontWeight={850} fontSize={122} letterSpacing={-4} fill={u > 0.3 ? P : K}>{wort}</text></g>; };
const FrageSz: React.FC<{t: number}> = ({t}) => { const a = seg(t, FRAGE, FRAGE_E, (u) => mix(aus(u), io(u), 0.4)), o = 760 * (1 - a), b = KAL_E + 1; return <Svg>
  <Zeile t={t} y={330} gr={112} c={K} bis={b} w={[['EHRLICH:', T(4, 0)]]} /><Zeile t={t} y={440} gr={100} c={K} bis={b} w={[['WÜRDEST', T(4, 1)], ['DU', T(4, 2)], ['DAS', T(4, 3)]]} /><Zeile t={t} y={626} gr={passt('Böllern', 's', 700)} c={R} bis={b} w={[['Böllern', T(4, 4), 's']]} /><Zeile t={t} y={746} gr={passt('VERBIETEN?', 'g', 640)} c={K} bis={b} w={[['VERBIETEN?', T(4, 5)]]} />
  <Um p={[490, 1120]} z={1 + 0.035 * seg(t, FRAGE_E, KAL_E, lin)}><g transform={`translate(${n1(-o)} 0)`}><Feld x={290} c="#DDD5C6" wort="JA" an={JA} t={t}><Hund2D x={0} y={136} s={0.72} t={t} angst={0.6} blick={[0, 0]} /></Feld></g><g transform={`translate(${n1(o)} 0)`}><Feld x={690} c={NACHT} wort="NEIN" an={NEIN} t={t}><g transform="translate(-540 -330) scale(1)"><Himmel t={t} r={[{t: FRAGE_E + 0.1, x: 460, y: 160, r: 110, c: '#E8A33D'}, {t: NEIN, x: 640, y: 130, r: 110}]} /></g><Fig wer="du" o={DU8} t={t} x={16} y={286} s={1.02} /><Boeller x={-130} y={132} s={0.6} t={t} schnur={0.14} schnurC="#CFC6B5" /></Feld></g></Um></Svg>; };

const SchlussSz: React.FC<{t: number}> = ({t}) => { const b = LT - 0.4, f = T(9, 2) - 0.08, g = A(10) - 0.06, h = LT - 0.27, w = t - LT; return <Svg>
  <Zeile t={t} y={700} gr={passt('Folg mir.', 's', 770)} c={R} bis={f} w={[['Folg', T(9, 0), 's'], ['mir.', T(9, 1), 's']]} />
  <Zeile t={t} y={480} gr={passt('MORGEN BIST DU', 'g', 770)} c={K} bis={g} w={[['MORGEN', T(9, 2)], ['BIST', T(9, 3)], ['DU', T(9, 4)]]} /><Zeile t={t} y={720} gr={passt('wieder dran.', 's', 770)} c={R} bis={g} w={[['wieder', T(9, 5), 's'], ['dran.', T(9, 6), 's']]} />
  <Zeile t={t} y={440} gr={118} c={K} bis={b} w={[['UND', T(10, 0)], ['BEVOR', T(10, 1)], ['DU', T(10, 2)]]} /><Zeile t={t} y={560} gr={92} c={K} bis={b} w={[['DAS', T(10, 3)]]} /><Zeile t={t} y={740} gr={passt('nächste Mal', 's', 770)} c={R} bis={b} spalt={0.2} w={[['nächste', T(10, 4), 's'], ['Mal', T(10, 5), 's']]} /><Zeile t={t} y={862} gr={118} c={K} bis={b} w={[['SAGST:', T(10, 6)]]} />
  <Zeile t={t} y={Y1} gr={ZA} c={K} w={satz1(h, h, h)} /><Zeile t={t} y={Y2} gr={ZB} c={K} w={satz2(h, h)} />
  <g transform={`translate(0 ${n1(1000 * (1 - seg(t, ENDE + 0.05, ENDE_E + 0.05, aus)))})`}><Um p={KOPFH} z={1 + 0.05 * (1 - seg(t, ENDE_E, LT, sanft))}><Fig wer="du" o={DU9} t={t} w={w} x={XH} y={Y} s={S} /></Um></g><Vorn t={t} w={w} u={seg(t, HEIM, HEIM_E, aus)} schnur={1} funke={t > LT - 0.3} angst={0} />
  <FolgenKarte t={t} an={KARTE} tipp={TIPP} weg={KWEG} /></Svg>; };

const Welt: React.FC = () => { const t = useCurrentFrame() / FPS;
  if (t < BUM) return <Haken t={t} />;
  if (t < NA_E) { const r = 320 + 1180 * seg(t, NA, NA_E, (u) => mix(io(u), ein(u), 0.4)); return <><DochSz t={t} />{t > NA && <><Svg><path d={stern(490, 960, r * 1.12, 15, 0.7, 0.5)} fill={'#E8A33D'} stroke={K} strokeWidth={9} /></Svg><AbsoluteFill style={{clipPath: `path('${stern(490, 960, r, 15, 0.7, 0.5)}')`}}><NachtSz t={t} /></AbsoluteFill></>}</>; }
  if (t < REIN_E) return <NachtSz t={t} />;
  if (t < FRAGE_E) { const u = seg(t, FRAGE, FRAGE_E, (q) => mix(aus(q), io(q), 0.4)); return <><DrinnenSz t={t} />{u > 0 && <><Svg><path d={`M 0 0 H ${n1(541 * u)} V 1920 H 0 Z M 1080 0 H ${n1(1080 - 541 * u)} V 1920 H 1080 Z`} fill={P} /></Svg><FrageSz t={t} /></>}</>; }
  if (t < KAL_E) return <AbsoluteFill style={{background: P}}><FrageSz t={t} />{t > KAL && <AbsoluteFill style={{transform: `translateY(${n1(-1960 * (1 - seg(t, KAL, KAL_E, aus)))}px)`, borderBottom: `10px solid ${K}`}}><KalSz t={t} /></AbsoluteFill>}</AbsoluteFill>;
  if (t < JULI_E) { const u = seg(t, JULI, JULI_E, ein); return <>{t > JULI && <WieseSz t={t} />}<AbsoluteFill style={{transformOrigin: '0% 0%', transform: `translate(${n1(-260 * u)}px, ${n1(2100 * u)}px) rotate(${n1(24 * u)}deg)`, outline: `10px solid ${K}`}}><KalSz t={t} /></AbsoluteFill></>; }
  if (t < SPALT) return <WieseSz t={t} />;
  if (t < ENDE_E) { const u = seg(t, ENDE, ENDE_E - 0.08, (q) => mix(aus(q), io(q), 0.6)), k = n1(546 * u); return <><SpaltSz t={t} />{t > ENDE && <><Svg><g fill={P} stroke={K} strokeWidth={10}><path d={`M -20 -20 H ${k} V 1940 H -20 Z`} /><path d={`M 1100 -20 H ${n1(1080 - k)} V 1940 H 1100 Z`} /></g>{u >= 1 && <Grund c={P} />}</Svg><SchlussSz t={t} /></>}</>; }
  return <AbsoluteFill style={{background: P}}><SchlussSz t={t} /></AbsoluteFill>; };

export const Boeller45: React.FC = () => { const t = useCurrentFrame() / FPS, blur = BLUR.some(([a, b]) => t >= a && t < b);
  return <AbsoluteFill style={{background: P}}><Edel.Provider value><Weichzug an={blur} n={8}><Welt /></Weichzug></Edel.Provider><Korn /><Audio src={staticFile('ep-boeller-alt/mix.wav')} /></AbsoluteFill>; };
export const BOELLER_ZEITEN = {FRESSE, MIT, BUM, NA, NA_E, GLUT, LACH, REIN, REIN_E, WAND, WAND_E, KAL, KAL_E, HUNDK, HUNDK_E, FRAG, JULI, JULI_E, KNALL1, STEMPEL, SILV, KNALL2, TRAD, NAH, M1, M2, M3, SPALT, SPALT_E, GEW, SEINE, JA2, NEIN2, FRAGE, FRAGE_E, JA, NEIN, ENDE, ENDE_E, KARTE, TIPP, HEIM, HEIM_E, LT, KN0: KN[0], KN1: KN[1], KN2: KN[2], KN3: KN[3], KN4: KN[4]};
export const CoverBoeller: React.FC = () => <Edel.Provider value><AbsoluteFill><Svg><Grund c={P} /><text x={540} y={312} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={36} letterSpacing={10} fill="#8E877C">PSYCHO-FALLE #18</text>
  <Zeile t={9} x={540} y={500} gr={passt('ER ZITTERT.', 'g', 850)} max={850} c={K} w={[['ER', 0], ['ZITTERT.', 0]]} /><Zeile t={9} x={540} y={740} gr={210} max={850} c={K} w={[['DU', 0, 'g', R], ['knallst.', 0, 's']]} /><Ink d="M 122 776 C 180 764 260 762 330 758" size={20} color={R} seed="cv45" />
  <Hund2D x={490} y={1640} s={1.6} t={0.5} kauert={1} angst={1} zit={0.9} blick={[0, -0.1]} /><path d="M -20 1640 H 1100" stroke={K} strokeWidth={9} /><Boeller x={880} y={1640} s={0.9} t={0.2} schnur={0.13} /></Svg></AbsoluteFill></Edel.Provider>;
