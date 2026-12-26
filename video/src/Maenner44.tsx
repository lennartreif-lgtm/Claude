// Paket 44 "Nicht alle Männer.", Psycho-Falle #17 (26.12.2026). Neuer Schnitt: Wörter groß hinter dem Kopf statt Untertitelbalken, zwei Schriften, Bilder kippen in Rot und Nacht.
// Zweite Fassung, 26.12.2026: neuer Text, ruhige Figuren. Je Satz eine Geste, danach steht die Pose; die Welt um die Figur wechselt.
// Leitmotiv: der Schlusspunkt hinter "Männer." wächst und wird das nächste Bild. Szenenplan: public/ep-maenner/storyboard.md
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-maenner/timeline.json';
import MUNDWEG from '../public/ep-maenner/mund.json';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {KANAL, KanalAvatar, TT_ROT} from './components/AppEcht';
import {Ink} from './components/Zeichner';
import {Edel, Figur, spiel, HELLW} from './components/Figuren2D';
import type {Rolle, Wer} from './components/Figuren2D';
import {Zeile, passt, punkt} from './components/Wortbild';
import type {Wort} from './components/Wortbild';
import {NACHT, FERN, Haeuser, Laterne, Oma, Fahne, Dampf, Kugel, Lichter, Pfiff, Mann, Decke, Kommentarfeld} from './components/HeimwegWelt';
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
const CLUB = fr(A(2) - 0.42), CLUB_E = CLUB + 0.72, GRAB = fr(T(2, 1) - 0.12), TAG = fr(A(3) - 0.36), TAG_E = TAG + 0.56, PFIFF = T(3, 1) + 0.04;
const RAST = fr(A(4) - 0.4), RAST_E = RAST + 0.8, ACHT = T(4, 8) - 0.05, ZOOM = fr(A(5) - 0.66), ZOOM_E = ZOOM + 0.56, TUER_E = ZOOM_E + 0.5, OFFEN = fr(T(5, 2) - 0.2), EINER = T(6, 3) - 0.1;
const HB = fr(A(7) + 0.1), HA = HB - 0.44, ZURUECK = fr(T(7, 2) - 0.22), ZURUECK_E = ZURUECK + 0.46, WARUM = auf(A(8) - 0.03), AUGE = fr(A(9) - 0.5), AUGE_E = fr(A(9) - 0.02);
const GROSS = fr(T(9, 4) - 0.4), GROSS_E = GROSS + 0.62, GEG = T(9, 6), GEP = T(9, 8), ANG = auf(T(9, 10) - 0.03), DAMPF = T(9, 13) + 0.12, WOLKE = fr(A(10) - 0.56), WOLKE_E = WOLKE + 0.46;
const TROST = fr(T(10, 5) - 0.3), NAH = fr(A(11) - 0.5), NAH_E = NAH + 0.8, FELD = T(11, 4), PFIFF2 = T(11, 6) + 0.05;
const WEH = fr(A(12) - 0.34), WEH_M = WEH + 0.27, WEH_E = WEH + 0.58, SENK = fr(A(13) - 0.42), SENK_E = SENK + 0.6, KARTE = T(13, 1), TIPP = T(13, 4) + 0.12;
const BLUR: [number, number][] = [[RAST + 0.1, RAST_E - 0.2], [ZOOM + 0.15, ZOOM_E], [HA, HB], [ZURUECK + 0.1, ZURUECK_E - 0.08], [AUGE + 0.12, AUGE_E], [WEH, WEH_E]];

const Svg: React.FC<{children?: React.ReactNode; clip?: string}> = ({children, clip}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'hidden', clipPath: clip}}>{children}</svg>;
const Grund: React.FC<{c: string}> = ({c}) => <rect width={1080} height={1920} fill={c} />;
/** Zoom z um den Bildpunkt p, der dabei nach q wandert */
const Um: React.FC<{p: [number, number]; q?: [number, number]; z: number; children: React.ReactNode}> = ({p, q = p, z, children}) => <g transform={`translate(${n1(q[0])} ${n1(q[1])}) scale(${z.toFixed(5)}) translate(${n1(-p[0])} ${n1(-p[1])})`}>{children}</g>;
const mund = (t: number) => { const i = t * FPS, a = Math.floor(i), v = (j: number) => (MUNDWEG as number[])[j] ?? 0; return mix(v(a), v(a + 1), i - a); };
const spricht = (t: number, a: number, e: number) => mund(t) * seg(t, a - 0.05, a + 0.05, lin) * (1 - seg(t, e, e + 0.12, lin));
const UMRISS = 'grayscale(1) brightness(0.2) contrast(1.25)';
const Fig: React.FC<{wer: Wer; o: Rolle; t: number; x: number; y: number; s: number; m?: number; fest?: number; w?: number; r?: React.ReactNode; umriss?: boolean | number; flach?: string}> = ({wer, o, t, x, y, s, m = 0, fest = 0, w = t, r, umriss, flach}) => {
  const id = 'fl' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), f = <Figur wer={wer} x={x} y={y} s={s} q={spiel({ruhig: true, ...o}, t, w, {mund: m, fest})} halt={{r}} offen />;
  if (flach) return <g><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feFlood floodColor={flach} /><feComposite in2="SourceAlpha" operator="in" /></filter><g filter={`url(#${id})`}>{f}</g></g>;
  return umriss ? <g style={{filter: umriss === true ? UMRISS : `brightness(${mix(1, 0.1, umriss).toFixed(3)})`}}>{f}</g> : f; };
// ---------- Schriftbilder, die wiederkommen ----------
const NA = passt('NICHT ALLE', 'g', 770), MA = passt('Männer.', 's', 766);
const nichtAlle = (a: number, b: number): Wort[] => [['NICHT', a], ['ALLE', b]], Y1 = 716, Y2 = 902;
const DOT = punkt({w: [['Männer.', 0, 's']], gr: MA, y: Y2});
const kreisR = (t: number, a: number, e: number) => DOT[2] * Math.pow(1800 / DOT[2], seg(t, a, e, (u) => mix(io(u), ein(u), 0.35)));
const Loch: React.FC<{t: number; a: number; e: number; c: string; children: React.ReactNode}> = ({t, a, e, c, children}) => t < a ? null : t >= e ? <>{children}</> : <><AbsoluteFill style={{clipPath: `circle(${n1(kreisR(t, a, e))}px at ${n1(DOT[0])}px ${n1(DOT[1])}px)`, background: c}}>{children}</AbsoluteFill></>;

// ---------- Rollen: eine Geste je Satz, dann steht die Pose ----------
const X = 490, Y = 2000, S = 2.2, KOPFP: [number, number] = [X, 1182], XF = 620;
const HK: Rolle = {k: 1, l: [{t: -9, a: 'schild'}], r: [{t: -9, a: 'schild'}], miene: [[-9, 'empoert'], [FRESSE - 0.05, 'ertappt', 0.12], [MIT + 0.05, 'empoert', 0.25]]};
const SIE1: Rolle = {k: 2, l: [{t: -9, a: 'herz'}, {t: CLUB, a: 'ruhe', d: 0.9}], r: [{t: -9, a: 'herz'}, {t: CLUB, a: 'ruhe', d: 0.9}], x: [[-9, 0], [T(1, 6), -0.85, 0.7], [CLUB, 0, 0.8], [GRAB + 0.42, -0.7, 0.5]], heb: [[-9, 0.2], [CLUB, 0, 0.8], [GRAB + 0.4, 0.7, 0.4]], miene: [[-9, 'sorge'], [OMA + 0.25, 'denkt', 0.4], [CLUB, 'ruhig', 0.6], [GRAB + 0.42, 'angst', 0.3]]};
const SIE3: Rolle = {k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0], [PFIFF + 0.22, 0.6, 0.7]], miene: [[-9, 'ruhig'], [PFIFF + 0.15, 'genervt', 0.35]]};
const SIE5: Rolle = {k: 5, l: [{t: -9, a: 'herz'}], r: [{t: -9, a: 'herz', dy: 34}], heb: [[-9, 0.6]], x: [[-9, 0.35], [A(6) - 0.15, 0, 0.6]], miene: [[-9, 'angst'], [A(6), 'angst']]};
const DU7: Rolle = {k: 3, l: [{t: -9, a: 'schild'}, {t: A(8) + 0.12, a: 'ruhe', d: 1}], r: [{t: -9, a: 'schild'}, {t: A(8) + 0.12, a: 'ruhe', d: 1}], miene: [[-9, 'empoert'], [A(8), 'ertappt', 0.4]]};
const DU9: Rolle = {k: 5, l: [{t: -9, a: 'herz'}, {t: GROSS, a: 'ruhe', d: 0.9}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0]], miene: [[-9, 'sorge'], [GROSS, 'ernst', 0.5], [ANG, 'empoert', 0.2]]};
const SIE10: Rolle = {k: 2, l: [{t: -9, a: 'herz'}], r: [{t: -9, a: 'herz', dy: 34}], heb: [[-9, 0.6], [TROST + 0.35, 0, 0.7]], x: [[-9, 0.2], [NAH, 0, 0.7]], miene: [[-9, 'angst'], [TROST + 0.4, 'weich', 0.6], [NAH + 0.2, 'ernst', 0.6]]};
const DU10: Rolle = {k: 0, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.6], [T(10, 6), 0, 0.6]], miene: [[-9, 'sorge'], [T(10, 6), 'ertappt', 0.4]]};
const DU12: Rolle = {k: 1, l: [{t: -9, a: 'ruhe'}, {t: LT - 1.0, a: 'schild', d: 0.95}], r: [{t: -9, a: 'ruhe'}, {t: LT - 1.0, a: 'schild', d: 0.95}], miene: [[-9, 'denkt'], [T(12, 8), 'ruhig', 0.6], [LT - 0.8, 'empoert', 0.5]]};

// =====================================================================================================
const Haken: React.FC<{t: number}> = ({t}) => { const rot = t >= FRESSE && t < MIT, z = 1 + 0.045 * cl(t / N1_E), c = rot ? P : K;
  return <Svg><Grund c={rot ? R : P} />
    {rot ? <><Zeile t={t} y={650} gr={passt('HALT DEINE', 'g', 770)} c={c} w={[['HALT', -9], ['DEINE', -9]]} /><Zeile t={t} y={912} gr={passt('Fresse', 's', 760)} c={c} w={[['Fresse', FRESSE - 0.04, 's']]} /></>
      : t < FRESSE ? <><Zeile t={t} y={560} gr={92} c={c} w={[['HALT', T(0, 0) + 0.05], ['DEINE', T(0, 1)]]} /><Zeile t={t} y={Y1} gr={NA} c={c} w={nichtAlle(-9, -9)} /><Zeile t={t} y={Y2} gr={MA} c={c} w={[['Männer.', -9, 's']]} /></>
      : <><Zeile t={t} y={560} gr={92} c={c} w={[['MIT', T(0, 3)]]} /><Zeile t={t} y={Y1} gr={NA} c={c} w={nichtAlle(T(0, 4), T(0, 5))} /><Zeile t={t} y={Y2} gr={MA} c={c} w={[['Männer.', T(0, 6), 's']]} /></>}
    <Um p={KOPFP} z={z}><Fig wer="du" o={HK} t={t} x={X} y={Y} s={S} m={spricht(t, T(0, 4), EN(0))} umriss={rot} /></Um></Svg>; };

// Nacht und Club sind ein Bild: Sie bleibt stehen, die Häuser sinken weg, die Kugel kommt herunter
const KU = {x: 748, y: 214, r: 104};
const nachtK = (t: number) => seg(t, OMA - 0.1, OMA + 0.5, weich);
const NachtSz: React.FC<{t: number}> = ({t}) => { const u = nachtK(t), c = seg(t, CLUB, CLUB_E, weich), an = t < OMA ? 0 : t < OMA + 0.07 ? 0.5 : t < OMA + 0.12 ? 0.25 : 1, z = mix(1, 1.24, u) * (1 + 0.03 * cl((t - N1) / 2.4)), b1 = T(1, 7) - 0.12, b2 = CLUB + 0.1, b3 = TAG + 0.3;
  const sx = mix(mix(655, 850, u), XF, c), sy = mix(mix(2010, 2110, u), Y, c), ss = mix(mix(1.95, 2.2, u), S, c), g = seg(t, GRAB, GRAB + 0.55, aus) - seg(t, TAG - 0.05, TAG + 0.4, ein), schub = 1 + 0.03 * seg(t, CLUB_E, TAG_E, lin);
  return <Svg><Grund c={NACHT} />
    {c < 1 && <g transform={`translate(0 ${n1(900 * c)})`} opacity={1 - 0.7 * c}><Um p={[230, 1360]} q={[mix(230, 330, u), mix(1360, 1330, u)]} z={z}><Haeuser y={1575} dx={-14 * (t - N1)} /><Laterne x={92} y={1590} h={610} an={an} /><Oma x={236} y={1610} s={0.6} t={t} an={an} /></Um></g>}
    <Lichter t={t} o={seg(t, CLUB + 0.3, CLUB_E + 0.2, lin)} />{c > 0 && <Kugel x={KU.x} y={mix(-260, KU.y, c)} r={KU.r} t={t} />}
    <Zeile t={t} y={430} gr={150} c={P} bis={b1} w={[['VOR', T(1, 0)], ['WEM', T(1, 1)]]} /><Zeile t={t} y={536} gr={92} c={P} bis={b1} w={[['HAT', T(1, 2)], ['DEINE', T(1, 3)], ['FREUNDIN', T(1, 4)]]} /><Zeile t={t} y={638} gr={92} c={P} bis={b1} w={[['NACHTS', T(1, 5)]]} /><Zeile t={t} y={872} gr={passt('Angst?', 's', 750)} c={P} bis={b1} w={[['Angst?', T(1, 6), 's']]} />
    <Zeile t={t} y={480} gr={170} c={P} bis={b2} w={[['VOR', T(1, 7)]]} /><Zeile t={t} y={765} gr={passt('Oma?', 's', 760)} c={P} bis={b2} w={[['Oma?', T(1, 8), 's']]} />
    <Zeile t={t} y={430} gr={150} c={P} x={270} max={340} bis={b3} w={[['WER', T(2, 0)]]} /><Zeile t={t} y={630} gr={passt('grapscht', 's', 770)} c={P} bis={b3} w={[['grapscht', T(2, 1), 's']]} /><Zeile t={t} y={762} gr={108} c={P} bis={b3} w={[['IM', T(2, 2)], ['CLUB', T(2, 3)]]} /><Zeile t={t} y={858} gr={passt('BEIM VORBEIGEHEN?', 'g', 760)} c={P} bis={b3} w={[['BEIM', T(2, 4)], ['VORBEIGEHEN?', T(2, 5)]]} />
    <Um p={[XF, 1500]} z={schub}><Fig wer="schatz" o={SIE1} t={t} x={sx} y={sy} s={ss} />{g > 0 && <g style={{filter: 'grayscale(1) brightness(0.5)'}}><Fig wer="gastA" o={ARM} t={0} x={mix(-960, -376, g)} y={Y + 44} s={2.1} /></g>}</Um></Svg>; };
const ARM: Rolle = {k: 5, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'klebt', dy: -100}], miene: [[-9, 'ruhig']]};

// Straße am Tag, aufgegangen aus der Kugel. Er ist nur ein Zeichen, eins von hundert
const ER: [number, number] = [196, 1600], ERK = 5;
const StrasseSz: React.FC<{t: number; o?: number; weg?: number}> = ({t, o = 1, weg = 0}) => { const b = RAST; return <g opacity={o}><Haeuser y={1580} tag dx={-60} />{t < RAST && <Mann x={ER[0]} y={ER[1]} k={ERK} c="#6F675C" />}
  <Zeile t={t} y={372} gr={150} c={K} bis={b} w={[['WER', T(3, 0)]]} /><Zeile t={t} y={606} gr={280} c={R} bis={b} w={[['pfeift', T(3, 1), 's']]} /><Zeile t={t} y={766} gr={112} c={K} bis={b} w={[['FRAUEN', T(3, 2)]]} /><Zeile t={t} y={864} gr={104} c={K} bis={b} w={[['HINTERHER?', T(3, 3)]]} />
  <Um p={[XF, 1500]} z={1 + 0.03 * seg(t, TAG, RAST_E, lin)}><g transform={`translate(${n1(760 * weg)} 0)`}><Fig wer="schatz" o={SIE3} t={t} x={XF} y={Y} s={S} /></g></Um>{t < RAST + 0.2 && <Pfiff x={ER[0] + 14} y={1318} dt={t - PFIFF} c={R} />}</g>; };

// Hundert Verdächtige. Die Kamera fährt von dem einen zurück, 98 werden rot, dann in einen Roten hinein
const ZK = 0.94, zelle = (c: number, r: number): [number, number] => [148 + c * 76, 1062 + r * 68], VON = zelle(2, 5), NACH = zelle(4, 4);
const RasterSz: React.FC<{t: number}> = ({t}) => { const v = seg(t, RAST, RAST_E, weich), z0 = ERK / ZK, z = mixZ(z0, 1, v), rein = seg(t, ZOOM, ZOOM_E, (u) => mix(ein(u), io(u), 0.4)), ziel: [number, number] = [NACH[0], NACH[1] - 32 * ZK], b1 = T(4, 3) - 0.1, b2 = ACHT - 0.08, b = ZOOM + 0.1, leise = 1 + 0.06 * seg(t, RAST_E, ZOOM, lin);
  return <Svg><Grund c={P} />{v < 0.6 && <Um p={ER} q={[mix(ER[0], VON[0], v), mix(ER[1], VON[1], v)]} z={z / z0}><StrasseSz t={t} o={1 - cl(v / 0.55)} weg={seg(t, RAST, RAST + 0.4, io)} /></Um>}
    <Um p={ziel} q={[mix(ziel[0], 540, rein), mix(ziel[1], 960, rein)]} z={mixZ(1, 120, rein) * leise}><Um p={VON} q={[mix(ER[0], VON[0], v), mix(ER[1], VON[1], v)]} z={z}>{Array.from({length: 100}, (_, i) => { const c = i % 10, r = Math.floor(i / 10), [x, y] = zelle(c, r), ich = c === 2 && r === 5, zwei = i >= 98, f = t - ACHT - (r + c * 0.4) * 0.055 > 0 && !zwei, h = f ? 1 + 0.16 * Math.sin(Math.PI * cl((t - ACHT - (r + c * 0.4) * 0.055) / 0.22)) : 1; return <g key={i} opacity={ich ? 1 : seg(v, 0.12, 0.7, lin)}><Mann x={x} y={y} k={ZK * h} c={f ? R : ich ? mixF(v) : zwei && t > ACHT ? HELLW : '#BDB3A1'} rand={zwei && t > ACHT ? K : undefined} /></g>; })}</Um></Um>
    <Zeile t={t} y={430} gr={140} c={K} bis={b1} w={[['STIMMT,', T(4, 0)]]} /><Zeile t={t} y={690} gr={passt('nicht alle.', 's', 770)} c={K} spalt={0.2} bis={b1} w={[['nicht', T(4, 1), 's'], ['alle.', T(4, 2), 's']]} />
    <Zeile t={t} y={380} gr={84} c={K} bis={b2} w={[['ABER', T(4, 3)], ['WERDEN', T(4, 4)]]} /><Zeile t={t} y={530} gr={160} c={K} bis={b2} w={[['FRAUEN', T(4, 5)]]} /><Zeile t={t} y={738} gr={passt('belästigt,', 's', 770)} c={K} bis={b2} w={[['belästigt,', T(4, 6), 's']]} /><Zeile t={t} y={838} gr={84} c={K} bis={b2} w={[['SIND', T(4, 7)]]} />
    <Zeile t={t} y={520} gr={372} c={R} x={318} max={440} bis={b} w={[['98', T(4, 8)]]} /><Zeile t={t} y={384} gr={118} c={K} x={712} max={330} bis={b} w={[['VON', T(4, 9)]]} /><Zeile t={t} y={518} gr={150} c={K} x={712} max={330} bis={b} w={[['100', T(4, 10)]]} /><Zeile t={t} y={636} gr={passt('VERDÄCHTIGEN', 'g', 770)} c={K} bis={b} w={[['VERDÄCHTIGEN', T(4, 11)]]} /><Zeile t={t} y={816} gr={226} c={R} bis={b} w={[['Männer.', T(4, 12), 's']]} />
    {t > ACHT && t < ZOOM && <g textAnchor="middle" fontFamily={F.sans} fill={K} opacity={seg(t, ACHT, ACHT + 0.15, lin)}><text x={490} y={890} fontWeight={750} fontSize={Math.min(44, passt(BKA1, 'g', 780))} letterSpacing={-1}>{BKA1}</text><text x={490} y={938} fontWeight={600} fontSize={34} fill="#5D564B">BKA, Deutschland 2025</text></g>}</Svg>; };
const BKA1 = 'Verdächtige bei sexueller Belästigung';
const mixF = (v: number) => { const a = [111, 103, 92], b = [189, 179, 161]; return `rgb(${a.map((x, i) => Math.round(mix(x, b[i], v))).join(',')})`; };

// Das Rot wird deine Wohnungstür. Sie geht auf, sie steht da
const TR = {x: 146, y: 800, b: 688, h: 1240};
const FlurSz: React.FC<{t: number}> = ({t}) => { const v = seg(t, ZOOM_E, TUER_E, weich), r = {x: mix(-20, TR.x, v), y: mix(-20, TR.y, v), b: mix(1120, TR.b, v), h: mix(1960, TR.h, v)}, w = seg(t, OFFEN, OFFEN + 0.8, weich) * 1.8, hx = r.x + r.b, fx = hx - r.b * Math.cos(w), fy = 86 * Math.sin(w), z = 1 + 0.07 * seg(t, OFFEN + 0.7, HB, (u) => mix(u, io(u), 0.4)), zit = t > T(5, 3) && t < T(5, 3) + 0.55 ? 5 * Math.sin(t * 74) : 0, b1 = A(6) - 0.12, b2 = A(7) - 0.12;
  return <Svg><Grund c={P} /><Um p={[490, 1200]} z={z}><rect x={r.x - 30 * v} y={r.y - 30 * v} width={r.b + 60 * v} height={r.h + 90} fill="#DDD5C6" stroke={K} strokeWidth={7} />
    <clipPath id="tuer44"><rect x={r.x} y={r.y} width={r.b} height={r.h + 90} /></clipPath>{w > 0 && <g clipPath="url(#tuer44)"><Grund c={NACHT} /><Haeuser y={1640} dx={-10} /><Laterne x={176} y={1660} h={690} an={1} /><g opacity={seg(t, EINER, EINER + 0.5, lin)}><Mann x={748} y={1640} k={5.9} c="#857C6E" /></g><Fig wer="schatz" o={SIE5} t={t} x={404} y={Y} s={2.1} m={spricht(t, A(6), EN(6))} /></g>}
    <rect x={r.x} y={r.y} width={r.b} height={r.h + 90} fill="none" stroke={K} strokeWidth={7 * v} />
    <path d={`M ${n1(hx)} ${n1(r.y)} L ${n1(fx)} ${n1(r.y - fy)} V ${n1(r.y + r.h + 90)} H ${n1(hx)} Z`} fill={w > 1.57 ? '#A92C24' : R} stroke={K} strokeWidth={7 * v} strokeLinejoin="round" />{v > 0.4 && <circle cx={n1(mix(fx, hx, 0.11))} cy={1430} r={n1(20 * v)} fill={HELLW} stroke={K} strokeWidth={6} />}</Um>
    <Zeile t={t} y={330} gr={92} c={v < 0.5 ? P : K} bis={b1} w={[['DEINE', T(5, 0)], ['FREUNDIN', T(5, 1)]]} /><Zeile t={t} y={440} gr={92} c={K} bis={b1} w={[['KOMMT', T(5, 2)]]} /><g transform={`translate(${n1(zit)} 0)`}><Zeile t={t} y={616} gr={passt('zitternd', 's', 740)} c={K} bis={b1} w={[['zitternd', T(5, 3), 's']]} /></g><Zeile t={t} y={736} gr={118} c={K} bis={b1} w={[['HEIM.', T(5, 4)]]} />
    <Zeile t={t} y={330} gr={100} c={K} bis={b2} w={[['„MIR', T(6, 0)], ['IST', T(6, 1)], ['GRAD', T(6, 2)]]} /><Zeile t={t} y={548} gr={270} c={R} bis={b2} w={[['einer', T(6, 3), 's']]} /><Zeile t={t} y={690} gr={passt('NACHGELAUFEN.“', 'g', 770)} c={K} bis={b2} w={[['NACHGELAUFEN.“', T(6, 4)]]} /></Svg>; };

// Deine Handfläche deckt sie zu, dahinter kommst du. Rot kippt, die Hände sinken, die Kamera fährt ins Auge
const FLAECHE: [number, number] = [X + 146.3 * S, Y - 344.5 * S];
const HandSz: React.FC<{t: number}> = ({t}) => { const a = seg(t, HA, HB, aus), b = seg(t, ZURUECK, ZURUECK_E, weich), z = t < HB ? mixZ(5.5, 14.5, seg(t, HA + 0.1, HB, io)) : mixZ(mixZ(14.5, 7, seg(t, HB, ZURUECK + 0.1, (u) => mix(u, aus(u), 0.6))), 1, b), q: [number, number] = t < HB ? [mix(760, 540, a), mix(3300, 960, a)] : [mix(540, FLAECHE[0], b), mix(960, FLAECHE[1], b)], schub = 1 + 0.03 * seg(t, ZURUECK_E, WARUM + 0.3, lin);
  return <>{t < HB && <FlurSz t={t} />}<Svg>{t >= HB && <><Grund c={P} /><Zeile t={t} y={Y1} gr={NA} c={K} w={nichtAlle(T(7, 2), T(7, 3))} /><Zeile t={t} y={Y2} gr={MA} c={K} w={[['Männer.', T(7, 4), 's']]} /></>}
    <Um p={KOPFP} z={schub}><Um p={FLAECHE} q={q} z={z}><Fig wer="du" o={DU7} t={t} x={X} y={Y} s={S} m={spricht(t, T(7, 2), EN(7))} /></Um></Um>
    <Zeile t={t} y={940} gr={112} c={K} bis={T(7, 2) - 0.1} w={[['DU', T(7, 0) + 0.06, 'k'], ['SAGST:', T(7, 1), 'k']]} /></Svg></>; };
const WarumSz: React.FC<{t: number}> = ({t}) => { const dreh = seg(t, AUGE, AUGE_E, (u) => mix(ein(u), io(u), 0.5)), z = (1.03 + 0.05 * seg(t, WARUM, AUGE, lin)) * Math.pow(75, dreh), au: [number, number] = [X + 31 * S, Y - 372 * S + 1];
  return <Svg><Grund c={R} /><Zeile t={t} y={600} gr={passt('WARUM', 'g', 760)} c={P} bis={AUGE + 0.1} w={[['WARUM', T(8, 0)]]} /><Zeile t={t} y={800} gr={250} c={P} bis={AUGE + 0.1} w={[['tust', T(8, 1), 's'], ['du', T(8, 2), 's'], ['das?', T(8, 3), 's']]} />
    <Um p={au} q={[mix(au[0], 490, dreh), mix(au[1], 1180, dreh)]} z={z}><Fig wer="duHell" o={DU7} t={t} x={X} y={Y} s={S} fest={seg(t, AUGE - 0.35, AUGE)} /></Um></Svg>; };

// In der Pupille stehst du, klein. Dann kommt die Kamera näher, Rot kippt, es dampft
const KM: [number, number] = [490, 1240];
const UnsicherSz: React.FC<{t: number}> = ({t}) => { const zu = seg(t, AUGE_E, AUGE_E + 0.5, aus), g = seg(t, GROSS, GROSS_E, weich), rot = t >= ANG, c = rot || g > 0.5 ? P : K, r = t < GROSS ? mixZ(1800, 352, zu) : mixZ(352, 1800, seg(t, GROSS, GROSS_E, (u) => mix(io(u), ein(u), 0.3))), s = mix(1.12, S, g), y = mix(1640, Y, g), schub = 1 + 0.035 * seg(t, GROSS_E, WOLKE_E, lin), b1 = GROSS + 0.05, b2 = ANG;
  return <Svg><Grund c={rot ? R : P} />{!rot && <circle cx={KM[0]} cy={KM[1]} r={n1(r)} fill={K} />}
    <Zeile t={t} y={440} gr={130} c={c} bis={b1} w={[['WEIL', T(9, 0)], ['DU', T(9, 1)]]} /><Zeile t={t} y={650} gr={passt('unsicher', 's', 770)} c={R} bis={b1} w={[['unsicher', T(9, 2), 's']]} /><Zeile t={t} y={780} gr={118} c={c} bis={b1} w={[['BIST.', T(9, 3)]]} />
    {!rot && <><Zeile t={t} y={350} gr={118} c={P} bis={b2} w={[['WER', T(9, 4)], ['NIE', T(9, 5)]]} /><Zeile t={t} y={540} gr={passt('gegrapscht', 's', 770)} c={P} bis={b2} w={[['gegrapscht', GEG, 's']]} /><Zeile t={t} y={640} gr={84} c={P} bis={b2} w={[['ODER', T(9, 7)]]} /><Zeile t={t} y={826} gr={passt('gepfiffen', 's', 700)} c={P} x={450} bis={b2} w={[['gepfiffen', GEP, 's']]} /><Zeile t={t} y={906} gr={66} c={P} x={800} max={150} bis={b2} w={[['HAT,', T(9, 9)]]} /></>}
    {rot && <><Zeile t={t} y={430} gr={130} c={P} w={[['FÜHLT', T(9, 10)], ['SICH', T(9, 11)]]} /><Zeile t={t} y={590} gr={150} c={P} w={[['NICHT', T(9, 12)]]} /><Zeile t={t} y={790} gr={passt('angegriffen.', 's', 774)} c={P} w={[['angegriffen.', T(9, 13), 's']]} /></>}
    <Um p={KOPFP} z={schub}>{([-1, 1] as const).map((sd) => <Dampf key={sd} x={X + sd * 178} y={Y - 366 * S} sd={sd} dt={t - DAMPF} />)}<g opacity={seg(t, AUGE_E + 0.15, AUGE_E + 0.45, lin)}><clipPath id="pup"><circle cx={KM[0]} cy={KM[1]} r={n1(r)} /></clipPath><g clipPath={g < 1 ? 'url(#pup)' : undefined}><Fig wer={rot ? 'duHell' : 'du'} o={DU9} t={t} x={X} y={y} s={s} /></g></g></Um></Svg>; };

// Aus dem Dampf: sie. Sie bekommt die Decke, du stehst daneben
const WK: [number, number, number, number][] = [[230, 1190, 0, 900], [750, 1190, 0.03, 900], [120, 760, 0.1, 760], [860, 760, 0.1, 760], [490, 480, 0.16, 800], [200, 1700, 0.12, 760], [820, 1700, 0.12, 760], [490, 1200, 0.2, 900]];
const TrostSz: React.FC<{t: number}> = ({t}) => { const n = seg(t, NAH, NAH_E, weich), d = seg(t, TROST, TROST + 0.62, (u) => mix(aus(u), io(u), 0.5)), sie = {x: mix(664, X, n), y: mix(1985, 2050, n), s: mix(1.72, 2.3, n)}, b1 = T(10, 3) - 0.1, b2 = NAH + 0.05, auf10 = 1050 * (1 - seg(t, WOLKE_E - 0.04, WOLKE_E + 0.42, aus)), schub = 1 + 0.03 * seg(t, NAH_E, WEH_M, lin);
  return <Svg><Grund c={P} />
    <Zeile t={t} y={440} gr={140} c={K} bis={b1} w={[['SIE', T(10, 0)], ['HAT', T(10, 1)]]} /><Zeile t={t} y={700} gr={passt('Angst.', 's', 760)} c={K} bis={b1} w={[['Angst.', T(10, 2), 's']]} />
    <Zeile t={t} y={370} gr={112} c={K} bis={b2} w={[['SIE', T(10, 3)], ['BRAUCHT', T(10, 4)]]} /><Zeile t={t} y={612} gr={268} c={R} bis={b2} w={[['Trost,', T(10, 5), 's']]} /><Zeile t={t} y={760} gr={136} c={K} bis={b2} w={[['NICHT', T(10, 6)], ['DU.', T(10, 7)]]} />
    <Zeile t={t} y={360} gr={passt('FRAUEN:', 'g', 700)} c={K} w={[['FRAUEN:', T(11, 0)]]} /><Zeile t={t} y={478} gr={82} c={K} w={[['WANN', T(11, 1)], ['HAT', T(11, 2)], ['EUCH', T(11, 3)]]} /><Zeile t={t} y={572} gr={82} c={K} w={[['ZULETZT', T(11, 4)], ['EINER', T(11, 5)]]} /><Zeile t={t} y={710} gr={passt('hinterhergepfiffen?', 's', 776)} c={R} w={[['hinterhergepfiffen?', T(11, 6), 's']]} />
    {n < 1 && <g transform={`translate(${n1(-620 * n)} ${n1(auf10)})`}><Fig wer="du" o={DU10} t={t} x={214} y={1985} s={1.66} /></g>}
    <g transform={`translate(0 ${n1(auf10)})`}><Um p={[X, 1300]} z={schub}><Fig wer="schatz" o={SIE10} t={t} x={sie.x} y={sie.y} s={sie.s} />{d > 0 && <g transform={`translate(${n1(sie.x)} ${n1(sie.y)}) scale(${sie.s.toFixed(4)})`}><clipPath id="decke44"><path d={`M -320 -320 H 320 V ${n1(mix(-290, 110, d))} Q 0 ${n1(mix(-290, 110, d) - 90 * (1 - d))} -320 ${n1(mix(-290, 110, d))} Z`} /></clipPath><g clipPath={d < 1 ? 'url(#decke44)' : undefined}><Decke /></g></g>}</Um></g>
    {t > PFIFF2 && <Pfiff x={70} y={1120} dt={t - PFIFF2} c={R} />}{t > FELD && <Kommentarfeld t={t - FELD} y={mix(1980, 1500, seg(t, FELD, FELD + 0.5, aus))} text="Schreib es hier" />}</Svg>; };

// Weiße Fahne, sie sinkt, der Weg zurück zu Bild 0
const SchlussSz: React.FC<{t: number}> = ({t}) => { const b = LT - 0.4, h = LT - 0.27, b1 = T(12, 3) - 0.12, b2 = T(12, 8) - 0.12, f = seg(t, SENK, SENK_E, io); return <Svg><Grund c={P} />
  <Zeile t={t} y={440} gr={118} c={K} bis={b} w={[['UND', T(13, 0)], ['BEVOR', T(13, 1)], ['DU', T(13, 2)]]} /><Zeile t={t} y={560} gr={92} c={K} bis={b} w={[['DAS', T(13, 3)]]} /><Zeile t={t} y={740} gr={passt('nächste Mal', 's', 770)} c={R} bis={b} spalt={0.2} w={[['nächste', T(13, 4), 's'], ['Mal', T(13, 5), 's']]} /><Zeile t={t} y={862} gr={118} c={K} bis={b} w={[['SAGST:', T(13, 6)]]} />
  <Zeile t={t} y={Y1} gr={NA} c={K} w={nichtAlle(h, h)} /><Zeile t={t} y={Y2} gr={MA} c={K} w={[['Männer.', h, 's']]} />
  <Um p={KOPFP} z={1 + 0.05 * (1 - seg(t, WEH_M, LT, sanft))}><Fig wer="du" o={DU12} t={t} w={t - LT} x={X} y={Y} s={S} /></Um>
  {f < 1 && <g transform={`translate(112 ${n1(mix(330, 2050, f))})`}><Fahne t={t * 0.55} b={752} h={440}><Zeile t={t} y={196} gr={112} c={K} x={378} max={640} faktor={1.4} bis={b1} w={[['GANZ', T(12, 0)], ['ruhig,', T(12, 1), 's']]} /><Zeile t={t} y={346} gr={130} c={K} x={378} max={640} bis={b1} w={[['JUNGE.', T(12, 2)]]} />
    <Zeile t={t} y={180} gr={120} c={K} x={378} max={640} bis={b2} w={[['WENN', T(12, 3)], ['DU', T(12, 4)]]} /><Zeile t={t} y={330} gr={120} c={K} x={378} max={650} bis={b2} w={[['NICHT', T(12, 5)], ['SO', T(12, 6)], ['BIST,', T(12, 7)]]} />
    <Zeile t={t} y={170} gr={96} c={K} x={378} max={640} w={[['MEINEN', T(12, 8)], ['WIR', T(12, 9)]]} /><Zeile t={t} y={346} gr={passt('nicht dich.', 's', 640)} c={R} x={378} max={650} spalt={0.2} w={[['nicht', T(12, 10), 's'], ['dich.', T(12, 11), 's']]} /></Fahne></g>}<Karte t={t} /></Svg>; };
const Karte: React.FC<{t: number}> = ({t}) => { const u = aus((t - KARTE) / 0.36), w = seg(t, LT - 0.5, LT - 0.28, ein), g = t >= TIPP, d = 1 - 0.07 * Math.sin(Math.PI * cl((t - TIPP + 0.06) / 0.2)); if (u <= 0 || w >= 1) return null;
  return <g transform={`translate(0 ${n1(760 * (1 - u) + 760 * w)})`}><rect x={120} y={1392} width={740} height={166} rx={40} fill={HELLW} stroke={K} strokeWidth={6} /><KanalAvatar cx={206} cy={1475} r={58} /><text x={286} y={1465} fontFamily={F.sans} fontWeight={750} fontSize={33} letterSpacing={-1} fill={K}>{KANAL.name}</text><text x={286} y={1508} fontFamily={F.sans} fontWeight={550} fontSize={28} fill="#8E877C">Psycho-Fallen</text>
    <g transform={`translate(748 1475) scale(${d.toFixed(3)})`}><rect x={-92} y={-37} width={184} height={74} rx={18} fill={g ? '#DDD5C6' : TT_ROT} />{g ? <path d="M -24 0 L -7 18 L 26 -18" fill="none" stroke={K} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : <text y={11} textAnchor="middle" fontFamily={F.sans} fontWeight={750} fontSize={33} fill="#FFFFFF">Folgen</text>}</g></g>; };
const Tuch: React.FC<{t: number}> = ({t}) => { const re = mix(-260, 1420, seg(t, WEH, WEH_M, (u) => mix(u, io(u), 0.6))), li = mix(-420, 1420, seg(t, WEH_M, WEH_E, (u) => mix(u, io(u), 0.6))), kante = (x: number, zur: boolean, ph: number) => Array.from({length: 15}, (_, i) => { const y = -40 + (zur ? 14 - i : i) * 143; return `${n1(x + 74 * Math.sin(y / 300 + t * 7 + ph))} ${y}`; }).join(' L ');
  return <Svg><path d={`M ${kante(li, false, 1)} L ${kante(re, true, 0)} Z`} fill={HELLW} stroke={K} strokeWidth={9} strokeLinejoin="round" />{[0.3, 0.6].map((q) => <path key={q} d={`M ${kante(mix(li, re, q), false, q * 3)}`} fill="none" stroke="#DDD5C6" strokeWidth={14} strokeLinecap="round" />)}</Svg>; };

const Welt: React.FC = () => { const t = useCurrentFrame() / FPS;
  if (t < N1_E) return <><Haken t={t} /><Loch t={t} a={N1} e={N1_E} c={NACHT}><NachtSz t={t} /></Loch></>;
  if (t < TAG) return <NachtSz t={t} />;
  if (t < RAST) return <>{t < TAG_E && <NachtSz t={t} />}<AbsoluteFill style={{background: P, clipPath: t < TAG_E ? `circle(${n1(mixZ(KU.r, 2100, seg(t, TAG, TAG_E, (u) => mix(io(u), ein(u), 0.35))))}px at ${KU.x}px ${KU.y}px)` : undefined}}><Svg><StrasseSz t={t} /></Svg></AbsoluteFill></>;
  if (t < ZOOM_E) return <RasterSz t={t} />;
  if (t < HA) return <FlurSz t={t} />;
  if (t < WARUM) return <HandSz t={t} />;
  if (t < AUGE_E) return <WarumSz t={t} />;
  if (t < WOLKE_E) return <><UnsicherSz t={t} />{t > WOLKE && <Svg>{WK.map(([x, y, d, r], i) => <circle key={i} cx={x} cy={y} r={n1(r * 1.25 * seg(t, WOLKE + d * 0.6, WOLKE + d * 0.6 + 0.34, (u) => mix(u, io(u), 0.6)))} fill={P} />)}</Svg>}</>;
  return <>{t < WEH_M ? <TrostSz t={t} /> : <SchlussSz t={t} />}{t > WEH && t < WEH_E && <Tuch t={t} />}</>; };

export const Maenner44: React.FC = () => { const t = useCurrentFrame() / FPS, blur = BLUR.some(([a, b]) => t >= a && t < b);
  return <AbsoluteFill style={{background: P}}><Edel.Provider value><Weichzug an={blur} n={8}><Welt /></Weichzug></Edel.Provider>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 46% 52%, rgba(27,25,22,0) 52%, rgba(27,25,22,.13) 100%)'}} />
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.05, mixBlendMode: 'multiply'}}><svg width={1080} height={1920}><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#papier)" /></svg></AbsoluteFill>
    <Audio src={staticFile('ep-maenner/mix.wav')} /></AbsoluteFill>; };
export const MAENNER_ZEITEN = {FRESSE, MIT, N1, N1_E, OMA, CLUB, CLUB_E, GRAB, TAG, TAG_E, PFIFF, RAST, RAST_E, ACHT, ZOOM, ZOOM_E, TUER_E, OFFEN, EINER, HA, HB, ZURUECK, ZURUECK_E, WARUM, AUGE, AUGE_E, GROSS, GROSS_E, GEG, GEP, ANG, DAMPF, WOLKE, WOLKE_E, TROST, NAH, NAH_E, FELD, PFIFF2, WEH, WEH_M, WEH_E, SENK, SENK_E, KARTE, TIPP, LT};
export const CoverMaenner: React.FC = () => <Edel.Provider value><AbsoluteFill><Svg><Grund c={P} /><text x={540} y={312} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={36} letterSpacing={10} fill="#8E877C">PSYCHO-FALLE #17</text>
  <Zeile t={9} x={540} y={490} gr={168} c={K} max={820} w={[['DU', 0, 'g', R], ['SAGST:', 0]]} /><Zeile t={9} x={540} y={682} gr={passt('NICHT ALLE', 'g', 850)} max={850} c={K} w={nichtAlle(0, 0)} /><Zeile t={9} x={540} y={890} gr={passt('Männer.', 's', 850)} max={850} c={K} w={[['Männer.', 0, 's']]} />
  <Ink d="M 146 520 C 190 510 270 508 336 506" size={20} color={R} seed="cv44" /><Fig wer="du" o={HK} t={0} x={540} y={2010} s={S} /></Svg></AbsoluteFill></Edel.Provider>;
