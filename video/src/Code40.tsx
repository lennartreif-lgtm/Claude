// Paket 40 "Ich vertraue dir.", Psycho-Falle #13 (25.12.2026), Gerüst nach Spass39.tsx, CI 2.0.
// Leitmotiv: das fremde Handy. Frame 0 zeigt dich von innen durch das Glas, am Ende wird das TikTok-Video wieder genau dieses Bild.
// Übergänge aus der Handlung: Entsperren dreht das Gerät, Display aus wird Spiegel, Kiefer schnappt zu, die Frage wandert Blase -> Suchfeld,
// Tag läuft durchs Fenster, Wasser stoppt = Reißschwenk zum Nachttisch und zurück, Feed wischt weiter, Video wird Frame 0.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-code/timeline.json';
import MUNDWEG from '../public/ep-code/mund.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW} from './components/SchonWelt';
import {IosTastatur, TASTATUR_H, TikTokKommentare, WhatsAppChat, WaNachricht, textBreite, KANAL} from './components/AppEcht';
import {PovHandyLinks, POV_LINKS} from './components/Erwachsene';
import {Du, Schatz, PaarBild, GlasFinger, SCHATZ_FARBE} from './components/CodeFiguren';
import {handyLage} from './components/FamilieFiguren';
import type {TischHaltung} from './components/FamilieFiguren';
import {HandReal} from './components/Realfiguren';
import type {AusdruckReal} from './components/Realfiguren';
import {Kammer, Kopfteil, Bettdecke, Nachttisch, Chatliste, Suche, Ziffern, Punkte, Kiefer, tastePos, Leiste, CHATS, ZH, TUER} from './components/CodeWelt';
import {TH} from './components/SpassWelt';
import {Weichzug} from './components/Uebergaenge';
import {Kam, Pt, RUHE, Kamera, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag, umPunkt, insBild, zoomUm, drift} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
const E = tl.ev as Record<string, number>;
type Wd = {text: string; start: number; end: number; line: number};
const WORDS = tl.words as Wd[];
const FPS = 30;
export const CODE_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LOOP = CODE_FRAMES - 1; // dieser Frame ist Frame 0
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
const letztes = (wort: string, li: number) => { const q = WORDS.filter((w) => w.line === li && w.text.toLowerCase().replace(/[^a-zäöüß]/g, '') === wort); return q[q.length - 1]?.start ?? 0; };
const FRESSE = auf(E.fresse0), MIT = E.mit0;
const CODE = [2, 5, 1, 2], TI = [auf(E.ich0 + 0.04), auf(E.vertraue0 + 0.14), auf(E.dir0 + 0.04)], LAEUFT = E.laeuft1, LICHT = auf(E.dusche1), TAP4 = auf(LAEUFT + 0.3), TIPPS = [...TI, TAP4];
const T1A = TAP4 + 4 / FPS, T1E = T1A + 15 / FPS; // entsperrt, Gerät dreht sich zu uns
const LESEN_A = E.dann2 + 0.1, LESEN_E = E.chat2 + 0.34, ZUR = fr(E.sogar2 - 0.05), MAMA = auf(E.den2 + 0.08), GRUSS = E.mama2 + 0.02;
const SUCH = fr(E.du3 + 0.02), LEER = auf(E.nichts3 + 0.14), ALSO = E.also3, WEITER = E.weiter3;
const AUS = fr(E.warum4 - 0.42), SP = AUS + 0.12; // Display aus, Fahrt in die schwarze Scheibe
const BISS = auf(E.auffrisst5 + 0.36), AUFM = fr(E.bin5 - 0.16), BIN = auf(E.bin5), GENUG = auf(E.genug5);
const T6A = fr(E.die6 - 0.3), T6E = T6A + 14 / FPS, KEINEM = auf(E.keinem6 + 0.1), FRAG2 = letztes('du', 6), T6B = fr(FRAG2 - 0.14), T6BE = T6B + 14 / FPS, TIPPT = T6BE - 0.1, NULL6 = auf(E.handy6 + 0.3);
const T7A = fr(E.und7 - 0.18), T7E = T7A + 15 / FPS, TAG_A = E.beruhigt7 - 0.35, TAG_E = E.morgen7 + 0.12, WIEDER = auf(E.morgen7 + 0.1);
const STOPP = auf(E.aus8), T8A = fr(letztes('du', 8) - 0.16), T8E = T8A + 9 / FPS, LEGT = auf(E.zurueck8 + 0.1), GENAU = E.genau8, SITZT = auf(E.lag8 + 0.06);
const T9A = fr(E.jetzt9 - 0.22), T9E = T9A + 9 / FPS, EINER = E.einer9, DU9 = auf(E.du9);
const TXA = fr(E.ehrlich10 - 0.24), TXE = TXA + 15 / FPS, OFFEN = auf(E.entsperrt10 + 0.05), RUEBER = E.ruebergeben10, JA = auf(E.ja10), NEIN = auf(E.nein10), KREIS = fr(E.nein10 + 0.42), KREIS_D = 0.28;
const T9 = fr(E.z11 - 0.3), FEED_E = T9 + 11 / FPS, TAP = fr(E.mir11 + 0.01), WENDE = fr(E.warum11), RUECK_E = WENDE + 26 / FPS;
const TLA = fr(E.z12 - 0.02), TLE = TLA + 15 / FPS, MAL = E.mal12;
const BLUR: [number, number][] = [[T1A + 0.05, T1E - 0.05], [T6B + 0.05, T6BE - 0.06], [T7A + 0.05, T7E - 0.05], [T8A, T8E - 0.02], [T9A, T9E - 0.02], [DU9 - 0.08, DU9 + 0.08], [TXA + 0.05, TXE - 0.05], [T9 + 0.03, FEED_E - 0.08], [TLA + 0.08, TLE - 0.08]];

const Svg: React.FC<{children?: React.ReactNode; clip?: string; o?: number}> = ({children, clip, o}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: clip ? 'hidden' : 'visible', clipPath: clip, opacity: o}}>{children}</svg>
);
const KamG: React.FC<{k: Kam; children: React.ReactNode}> = ({k, children}) => <g transform={`translate(540 960) scale(${k.z.toFixed(5)}) translate(${n2(-k.cx)} ${n2(-k.cy)})`}>{children}</g>;
const tiefe = (k: Kam, d: number): Kam => ({cx: 540 + (k.cx - 540) * d, cy: 960 + (k.cy - 960) * d, z: Math.pow(k.z, d)});const Rot: React.FC<{d: string; p: number; size?: number; seed: string}> = ({d, p, size = 16, seed}) => p <= 0 ? null : <Svg><Ink d={d} p={p} size={size} color={R} seed={seed} /></Svg>;
const knall = (t: number, a: number) => mix(1.3, 1, federSchwing(t - a, 13, 22));
const Zeile: React.FC<{y: number; x?: number; b?: number; children: React.ReactNode}> = ({y, x = 70, b = 880, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: b, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>{children}</div>
);
const mund = (t: number) => { const i = t * FPS, a = Math.floor(i), v = (j: number) => (MUNDWEG as number[])[j] ?? 0; return mix(v(a), v(a + 1), i - a); };
const spricht = (t: number, a: number, e: number) => mund(t) * seg(t, a - 0.05, a + 0.05, lin) * (1 - seg(t, e, e + 0.12, lin));// Gestenfolge: Haltung mit weichem Wechsel
type Geste = {t: number; h: TischHaltung; d?: number};
const haltungBei = (gs: Geste[], t: number) => { let i = 0; while (i < gs.length - 1 && t >= gs[i + 1].t) i++; const g = gs[i], v = gs[Math.max(0, i - 1)]; const u = i ? cl((t - g.t) / (g.d ?? 0.3)) : 1; return {haltung: v.h, haltungNach: g.h, haltungT: u}; };
type Mimik = {t: number; a: AusdruckReal; d?: number};
const mimikBei = (gs: Mimik[], t: number) => { let i = 0; while (i < gs.length - 1 && t >= gs[i + 1].t) i++; const g = gs[i], v = gs[Math.max(0, i - 1)]; return {ausdruck: v.a, nach: g.a, uebergang: i ? cl((t - g.t) / (g.d ?? 0.24)) : 1}; };

// =====================================================================================================
// HINTER DEM GLAS (Zeile 0, 1, im Video der Folgen-Szene, 12)
// =====================================================================================================
const DUG = {x: 440, y: 1936, s: 2.06, tisch: 545}, GES: Pt = [440, 1936 - 545 * 2.06];
const bump = (t: number, a: number, v = 0.07, n = 0.13) => (t < a - v || t > a + n ? 0 : t < a ? io((t - a + v) / v) : 1 - io((t - a) / n));
const fingerBei = (t: number): Pt => { let p: Pt = tastePos(CODE[0]); for (let i = 1; i < 4; i++) { const a = i === 3 ? TI[2] + 0.2 : TIPPS[i] - 0.2; p = mixP(p, tastePos(CODE[i]), seg(t, a, a + 0.15, io)); } return p; };
const SG: React.FC<{t: number}> = ({t: tt}) => {
  const t = tt > LT * 0.5 ? tt - LT : tt, f = t * FPS, warten = seg(t, E.wartest1 - 0.3, E.wartest1 + 0.05, weich) * (1 - seg(t, LAEUFT - 0.02, LAEUFT + 0.22, weich)), d = t > 0 ? seg(t, LICHT, LICHT + 0.16, lin) : 0;
  const k = zoomUm(kamMix(umPunkt(GES, GES, mix(1, 1.045, seg(t, 0, E.du1, sanft))), umPunkt([860, 700], [700, 700], 1.13), warten), [500, 700], schlag(t, FRESSE, 0.045) * schlag(t, TAP4, 0.03));
  const m = mimikBei([{t: -99, a: 'laechelt'}, {t: FRESSE - 0.04, a: 'ertappt', d: 0.1}, {t: E.ich0 - 0.12, a: 'laechelt', d: 0.16}, {t: E.du1 - 0.05, a: 'selbstsicher', d: 0.2}, {t: E.wartest1 - 0.25, a: 'zoegernd', d: 0.22}, {t: LICHT + 0.05, a: 'ertappt', d: 0.12}, {t: LAEUFT + 0.02, a: 'laechelt', d: 0.16}], t);
  const zumBad = seg(t, FRESSE, FRESSE + 0.08) * (1 - seg(t, MIT + 0.02, MIT + 0.14)), unten = seg(t, E.du1 - 0.1, E.du1 + 0.05) * (1 - warten), seite = Math.max(zumBad, warten);
  const fp = fingerBei(t), druck = TIPPS.reduce((q, a) => Math.max(q, bump(t, a)), 0), n = t < 0 ? 0 : TIPPS.filter((a) => t >= a).length, zitt = warten * 5, frei = seg(t, TAP4 + 0.03, T1A + 0.24, lin);
  const geht = seg(t, 1.0, 1.4, io), zuT = seg(t, 1.2, 1.55, io); // sie verschwindet im Bad
  return <AbsoluteFill style={{background: '#DCD3C3'}}><Svg>
    <KamG k={tiefe(k, 0.8)}><g transform="translate(610 640) scale(1.24) translate(-600 -640)"><Kammer t={t} d={d} spalt={2 * (1 - zuT)} innen={zuT < 1 && <><clipPath id="tuerIn"><rect width={TUER.b} height={TUER.h} /></clipPath><g clipPath="url(#tuerIn)"><Schatz x={150 + 60 * geht} y={900} s={0.92} tisch={620} f={f + 12} {...mimikBei([{t: -99, a: 'laechelt'}, {t: 0.7, a: 'freundlich', d: 0.2}], t)} haltung="ruht" dreh={-20 + 62 * geht} nick={2 * Math.sin(t * 1.5)} neigung={-5 + 3 * Math.sin(t * 1.2)} blick={[-0.75 + 1.5 * geht, 0.05]} blink={takt(t, 0.5, 2.4)} k="sh" /></g></>} /></g></KamG>
    <KamG k={k}><g stroke={K} strokeLinejoin="round"><path d="M -700 2300 V 1190 Q -700 1120 -630 1120 H 1330 Q 1400 1120 1400 1190 V 2300 Z" fill="#8E8475" strokeWidth={7} /><path d="M -700 1172 H 1400 M 120 1172 V 2300 M 960 1172 V 2300" strokeWidth={4} fill="none" /></g><Du {...DUG} f={f} {...m} haltung="ruht" dreh={mix(3, 26, seite) + 1.6 * Math.sin(t * 1.3)} nick={mix(3, 8, unten) - 3 * seite + 1.4 * Math.sin(t * 1.9)} neigung={1.5 * Math.sin(t * 1.1) - 3 * zumBad} blick={[mix(0.02, 0.95, seite), mix(mix(0.12, 0.5, unten), -0.05, seite)]} blink={Math.max(takt(t, 1.2, 3.1), lid(t, E.wartest1 - 0.28, LAEUFT))} sprich={spricht(t, E.ich0, E.dir0 + 0.5)} k="dg" /></KamG>
    <g opacity={1 - frei}><path d="M -40 1180 L 420 -40 H 640 L 60 1520 Z" fill="#fff" opacity={0.07} /><path d="M 700 1920 L 1120 760 V 1100 L 800 1920 Z" fill="#fff" opacity={0.06} /></g>
    <Punkte n={n} pop={TIPPS.reduce((q, a) => q + (t > a ? Math.exp(-(t - a) * 12) : 0), 0)} y={1112} o={1 - frei} />
    <Ziffern auf={frei} druck={(z) => TIPPS.reduce((q, a, i) => (CODE[i] === z ? Math.max(q, t >= a - 0.03 ? Math.exp(-Math.max(0, t - a) * 6) * seg(t, a - 0.03, a, lin) : 0) : q), 0)} />
    <GlasFinger x={fp[0] + 7 * Math.sin(t * 2.3) * (1 - druck) + zitt * Math.sin(t * 31)} y={fp[1] + 6 + 9 * Math.sin(t * 2.9) * (1 - druck) + zitt * Math.sin(t * 27) + 900 * seg(t, TAP4 + 0.12, T1E, ein)} druck={druck} />
  </Svg></AbsoluteFill>;
};

// =====================================================================================================
// DAS FREMDE HANDY (Zeile 2, 3, 6)
// =====================================================================================================
const SC = POV_LINKS.screen, HS = 1.34, HANDY: Pt = [540, 900];
const SO: Pt = [HANDY[0] - (SC.w * HS) / 2, HANDY[1] - (SC.h * HS) / 2];
const HPT = SC.h / (SC.w / 390);
const Bild: React.FC<{children?: React.ReactNode; hg?: string}> = ({children, hg = '#000'}) => <svg width={SC.w} height={SC.h} viewBox={`0 0 390 ${n2(HPT)}`} style={{position: 'absolute', left: 0, top: 0, background: hg}}>{children}</svg>;
// Decke, auf der das Handy vor uns liegt
const Schoss: React.FC<{t: number}> = ({t}) => <AbsoluteFill style={{background: '#EFE8DB'}}><Svg>{Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-60 + i * 150} -40 C ${-90 + i * 150 + 26 * Math.sin(t * 1.2 + i)} 600 ${-10 + i * 150 - 26 * Math.sin(t * 1.1 + i)} 1200 ${-60 + i * 150} 1980`} fill="none" stroke="#D2C8B6" strokeWidth={i % 2 ? 30 : 8} />)}{Array.from({length: 9}, (_, i) => <path key={i} d={`M -40 ${60 + i * 230} C 300 ${20 + i * 230 + 22 * Math.sin(t * 1.4 + i)} 760 ${110 + i * 230 - 22 * Math.sin(t * 1.3 + i)} 1120 ${50 + i * 230}`} fill="none" stroke="#D2C8B6" strokeWidth={i % 2 ? 30 : 8} />)}
  <path d={`M 60 -20 C ${120 + 14 * Math.sin(t)} 300 40 620 110 900 M 1010 200 C ${950 + 14 * Math.sin(t * 1.1)} 520 1050 800 980 1130 M 940 1500 C 900 1640 980 1780 930 1940`} fill="none" stroke={K} strokeWidth={5} strokeLinecap="round" /></Svg></AbsoluteFill>;
// p 0..1: kommt aus einer Hand (von) nach vorn und dreht sich dabei. nurVorn: zweite Hälfte einer Drehung am Platz
const HandyFlug: React.FC<{p: number; von?: Pt; t: number; aermel?: string; kipp?: number; nurVorn?: boolean; griff?: number; children: React.ReactNode}> = ({p, von = HANDY, t, aermel, kipp = 0, nurVorn, griff = 1, children}) => {
  const c = nurVorn ? Math.sin((Math.PI / 2) * p) : Math.cos(Math.PI * (1 - p)), sx = Math.max(0.03, Math.abs(c)), vorn = c > 0, s = nurVorn ? mix(0.92, 1, p) : mixZ(0.095, 1, p), [x, y] = mixP(von, HANDY, p), hand = seg(p, 0.7, 1, aus) * griff, pw = (POV_LINKS.w / 2) * HS + 12, ph = (POV_LINKS.h / 2) * HS + 12;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: vorn && hand < 0.04 ? `inset(${n2(HANDY[1] - ph)}px ${n2(1080 - HANDY[0] - pw)}px ${n2(1920 - HANDY[1] - ph)}px ${n2(HANDY[0] - pw)}px)` : undefined, transformOrigin: `${HANDY[0]}px ${HANDY[1]}px`, transform: `translate(${n2(x - HANDY[0])}px, ${n2(y - HANDY[1])}px) rotate(${n2(kipp + (nurVorn ? 0 : 8 * Math.sin(Math.PI * p)))}deg) scale(${(s * sx).toFixed(4)}, ${s.toFixed(4)})`}}>
    {vorn ? <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={t * FPS} insel greif={hand} aermel={aermel}>{children}</PovHandyLinks>
      : <Svg><rect x={HANDY[0] - 300 * HS} y={HANDY[1] - 620 * HS} width={600 * HS} height={1240 * HS} rx={92 * HS} fill="#4A453E" stroke={K} strokeWidth={22} /><circle cx={HANDY[0] + 230} cy={HANDY[1] - 640} r={72} fill={K} /><circle cx={HANDY[0] + 230} cy={HANDY[1] - 440} r={72} fill={K} /></Svg>}
  </div>;
};
const MAMACHAT: (WaNachricht & {an: number})[] = [{von: 'du', text: 'Sonntag Kuchen?', zeit: '20:12', an: -9}, {von: 'ich', text: 'Klar, gern!', zeit: '20:13', an: -9}, {von: 'du', text: 'Grüß deinen Schatz lieb von mir', zeit: '20:14', an: GRUSS}];
const FT = Math.max(0.2, (WEITER + 0.34 - ALSO) / 4);
const SUCHT: {w: string; a: number; e: number; leer: number}[] = [{w: 'ex', a: SUCH + 0.2, e: SUCH + 0.36, leer: LEER}, ...['süß', 'treffen', 'geheim', 'liebe'].map((w, i) => { const a = ALSO + i * FT; return {w, a, e: a + FT * 0.45, leer: a + FT * 0.55}; })];
const suchBei = (t: number) => { let i = 0; while (i < SUCHT.length - 1 && t >= SUCHT[i + 1].a) i++; const q = SUCHT[i]; return {text: q.w.slice(0, Math.ceil(q.w.length * seg(t, q.a, q.e, lin))), leer: seg(t, q.leer, q.leer + 0.12, aus), zuck: t > q.leer ? 11 * Math.exp(-(t - q.leer) * 11) * Math.sin((t - q.leer) * 62) : 0}; };
const ScreenLesen: React.FC<{t: number}> = ({t}) => {
  const scroll = 7.2 * seg(t, LESEN_A, LESEN_E, sanft) * (1 - seg(t, ZUR, ZUR + 0.26, io)), mk = (i: number) => (i === 0 ? seg(t, MAMA - 0.1, MAMA + 0.1, lin) : seg(t, LESEN_A - 0.05 + i * 0.075, LESEN_A + 0.17 + i * 0.075, lin)), rein = seg(t, MAMA, MAMA + 0.24, aus), raus = seg(t, SUCH, SUCH + 0.22, aus), such = suchBei(t);
  const box: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: SC.w, height: SC.h};
  return <><div style={{...box, transform: `translateX(${n2(-0.3 * SC.w * rein)}px)`}}><Bild hg="#fff"><Chatliste h={HPT} scroll={scroll} auf={mk} /></Bild></div>
    {rein > 0 && raus < 1 && <div style={{...box, transform: `translateX(${n2(SC.w * (1 - rein))}px)`}}><WhatsAppChat w={SC.w} h={SC.h} thema="hell" name="Mama" avatar="mama" status="online" uhr="21:15" insel={false} datum="" tastatur nachrichten={MAMACHAT.filter((m) => t >= m.an).map(({an, ...m}) => ({...m, pop: t - an > 1 ? undefined : t - an}))} /></div>}
    {raus > 0 && <div style={{...box, transform: `translateY(${n2(-SC.h * (1 - raus))}px)`}}><Bild hg="#fff"><Suche h={HPT} t={t} {...such} cursor={Math.floor(t * 4) % 2 === 0} /><IosTastatur y={HPT - TASTATUR_H} hell vorschlaege={['ex', 'süß', 'geheim']} /></Bild></div>}</>;
};
const FRAGE = 'bin ich genug?';
const ScreenFrage: React.FC<{t: number}> = ({t}) => <Bild hg="#fff"><Suche h={HPT} t={t} uhr="21:17" gross text={FRAGE.slice(0, Math.round(FRAGE.length * seg(t, TIPPT, E.dem6 + 0.16, lin)))} leer={seg(t, NULL6, NULL6 + 0.16, aus)} zuck={t > NULL6 ? 9 * Math.exp(-(t - NULL6) * 9) * Math.sin((t - NULL6) * 58) : 0} cursor={Math.floor(t * 4) % 2 === 0} /><IosTastatur y={HPT - TASTATUR_H} hell vorschlaege={['genug', 'gut genug', 'zu viel']} /></Bild>;
const kickSuche = (t: number) => SUCHT.reduce((s, q) => s + (t > q.leer ? 1.1 * Math.exp(-(t - q.leer) * 12) * Math.sin((t - q.leer) * 46) : 0), 0);
const HD: React.FC<{t: number}> = ({t}) => { // Zeile 2 und 3, danach Display aus
  const p = seg(t, (T1A + T1E) / 2, T1E + 0.06, aus), weg = seg(t, AUS, AUS + 0.09, lin), rein = seg(t, SP, E.warum4 + 0.06, weich), k = zoomUm(kamMix(kamMix(RUHE, umPunkt([540, 520], [540, 620], 1.13), seg(t, SUCH + 0.1, WEITER, sanft)), umPunkt(HANDY, [540, 960], 1100 / (SC.w * HS)), rein), [540, 600], schlag(t, MAMA, 0.025) * schlag(t, LEER, 0.03));
  return <Kamera k={k}><HandyFlug p={p} nurVorn t={t} kipp={kickSuche(t) + 0.8 * Math.sin(t * 1.7) * (1 - rein)}><ScreenLesen t={t} /><div style={{position: 'absolute', inset: 0, background: '#141210', opacity: weg}} />{t > AUS && <div style={{position: 'absolute', inset: 0, opacity: seg(t, AUS + 0.1, E.warum4, io), overflow: 'hidden'}}><div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${n2(SC.w / 2 - 540 * (SC.w / 1080))}px, ${n2(SC.h / 2 - 960 * (SC.w / 1080))}px) scale(${n2((SC.w / 1080) * 1000) / 1000})`}}><SR t={t} /></div></div>}</HandyFlug></Kamera>;
};

// ---------- Spiegelbild in der schwarzen Scheibe, Kiefer, die Frage ----------
const SR: React.FC<{t: number}> = ({t}) => { const k = umPunkt([540, 860], [540, 800], mix(1, 1.16, seg(t, AUS, BISS, sanft))), m = mimikBei([{t: -9, a: 'leer'}, {t: E.das4, a: 'getroffen', d: 0.4}, {t: E.frage5 - 0.05, a: 'ertappt', d: 0.2}], t);
  return <AbsoluteFill style={{background: '#141210'}}><Svg><KamG k={k}><g style={{filter: 'brightness(0.62) saturate(0.8)'}}><Du x={540} y={1960} s={2} tisch={545} f={t * FPS} {...m} haltung="ruht" dreh={2 + 3 * Math.sin(t * 1.2)} nick={4 * Math.sin(t * 0.9)} neigung={2 * Math.sin(t * 1.05)} blick={[0.05, 0.05 + 0.3 * seg(t, E.frage5, E.frage5 + 0.1)]} blink={lid(t, E.warum4 + 0.25, E.das4 + 0.1, E.weil5 + 0.1)} k="sr" /></g></KamG>
    <path d="M -40 1300 L 460 -40 H 700 L 60 1620 Z" fill="#fff" opacity={0.06} /><path d="M 640 1960 L 1120 620 V 900 L 760 1960 Z" fill="#fff" opacity={0.05} />
    {[[250, 1420, -20], [780, 1540, 14], [860, 330, 30]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.16}>{[18, 32, 46].map((q) => <path key={q} d={`M ${-q} 34 C ${-q} ${-q * 1.3} ${q} ${-q * 1.3} ${q} 34`} />)}</g>)}</Svg></AbsoluteFill>; };
const kieferZu = (t: number) => mix(mix(0, 0.3, seg(t, E.weil5 - 0.05, E.weil5 + 0.35, aus)) + 0.012 * Math.sin(t * 34) * seg(t, E.weil5, BISS), 1.06, seg(t, BISS - 0.13, BISS, ein)) * (1 - seg(t, AUFM, AUFM + 0.2, ein));
const TEXT_A = {y1: 330, y2: 560, s: 232}, MUND_B: Pt = [540, 1190];
const FrageText: React.FC<{t: number; p?: number; ziel?: Pt}> = ({t, p = 0, ziel = [540, 560]}) => <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 600px', transform: `translate(${n2((ziel[0] - 540) * p)}px, ${n2((ziel[1] - 600) * p)}px) scale(${n2(mix(1, 0.2, p) * 100) / 100})`, opacity: 1 - seg(p, 0.8, 1, lin)}}>
  {t >= BIN && <Zeile x={0} b={1080} y={TEXT_A.y1}><span style={{display: 'inline-block', fontSize: TEXT_A.s, letterSpacing: -11, color: P, transform: `scale(${knall(t, BIN).toFixed(4)})`}}>BIN ICH</span></Zeile>}
  {t >= GENUG && <Zeile x={0} b={1080} y={TEXT_A.y2}><span style={{display: 'inline-block', fontSize: TEXT_A.s, letterSpacing: -11, color: P, transform: `scale(${knall(t, GENUG).toFixed(4)})`}}>GENUG?</span></Zeile>}
  <Rot d={rotStrichPfad({x: 160, y: TEXT_A.y2 + 0.9 * TEXT_A.s, w: 740, h: 34}, 'gn', 0.03)} p={seg(t, GENUG + 0.12, GENUG + 0.42, aus)} size={22} seed="gn" /></div>;
const SB: React.FC<{t: number}> = ({t}) => { const flack = 1 - 0.08 * Math.abs(Math.sin(t * 23)); return <AbsoluteFill style={{background: '#1D1A16'}}><Svg>
  <path d={`M 470 -20 H 610 L ${980 + 16 * Math.sin(t * 2)} 1960 H ${100 + 16 * Math.sin(t * 2)} Z`} fill="#3B352D" opacity={flack} /><path d="M 505 -20 H 575 L 800 1960 H 280 Z" fill="#4E473D" opacity={flack} /><ellipse cx={540} cy={1760} rx={430} ry={70} fill="#5D5548" opacity={flack} />
  <Du x={540} y={1700} s={0.98} tisch={420} f={t * FPS} ausdruck="getroffen" nach="leer" uebergang={seg(t, GENUG, GENUG + 0.5)} haltung="verschraenkt" dreh={3 + 5 * Math.sin(t * 1.3)} nick={mix(-9, 7, seg(t, GENUG + 0.2, GENUG + 0.7, sanft))} neigung={1.6 * Math.sin(t * 2.1)} blick={[0, mix(-0.9, 0.5, seg(t, GENUG + 0.2, GENUG + 0.6))]} blink={lid(t, BIN + 0.2, GENUG + 0.5)} k="sb" /></Svg></AbsoluteFill>; };

// =====================================================================================================
// SCHLAFZIMMER (Zeile 6, 7, 8, 9)
// =====================================================================================================
const DUZ = {x: 250, s: 0.98, tisch: 418}, SZX = 640, DUZ_A: Pt = [DUZ.x, TH - DUZ.tisch * DUZ.s], SZ_A: Pt = [SZX, TH - 420 * 0.96], HAND: Pt = handyLage({x: DUZ.x, y: TH, s: DUZ.s});
const K_ZWEI = umPunkt([445, 760], [540, 800], 1.1), K_HAND = umPunkt(HAND, HANDY, 7.6), K_RAUM = umPunkt([500, 760], [540, 800], 1.0), K_DUZ = umPunkt(DUZ_A, [286, 730], 1.1), K_STARR = umPunkt(DUZ_A, [480, 760], 1.55), K_DU9 = umPunkt(DUZ_A, [540, 900], 2.05);
const kamZ = (t: number): Kam => {
  if (t < T6B) return kamMix(umPunkt([445, 760], [540, 800], 1.02), K_ZWEI, seg(t, T6A, T6B, sanft));
  if (t < T7A) return kamMix(K_ZWEI, K_HAND, seg(t, T6B, T6BE, ein));
  let k = kamMix(K_HAND, K_RAUM, seg(t, T7A, T7E + 0.1, aus)); k = kamMix(k, umPunkt([500, 760], [540, 800], 1.07), seg(t, T7E, WIEDER, sanft)); k = kamMix(k, K_DUZ, seg(t, WIEDER, WIEDER + 0.5, weich));
  k = zoomUm(kamMix(k, K_STARR, seg(t, STOPP + 0.12, STOPP + 0.34, weich)), [480, 760], schlag(t, STOPP, 0.04)); if (t < T9A) return k;
  k = kamMix(umPunkt([500, 760], [540, 800], 1.04), umPunkt([500, 760], [540, 800], 1.16), seg(t, T9A, DU9, sanft)); return zoomUm(kamMix(k, K_DU9, seg(t, DU9 - 0.13, DU9 + 0.09, weich)), [540, 900], mix(1, 1.05, seg(t, DU9, TXA, sanft)));
};
const SZ: React.FC<{t: number}> = ({t}) => {
  const k = kamZ(t), f = t * FPS, sechs = t < T7A, neun = t > T9A - 0.05, tag = seg(t, TAG_A, TAG_E, sanft), d = neun ? 0.0 : t > WIEDER ? seg(t, WIEDER, WIEDER + 0.14, lin) * (1 - seg(t, STOPP, STOPP + 0.1, lin)) : 0, nacht = sechs || neun ? 0 : Math.max(0, Math.cos(tag * Math.PI * 2 - 0.9)) * seg(t, TAG_A, TAG_A + 0.2) * (1 - seg(t, TAG_E - 0.25, TAG_E));
  const m = mimikBei([{t: -9, a: 'zoegernd'}, {t: KEINEM, a: 'laechelt', d: 0.16}, {t: T6B, a: 'leer', d: 0.2}, {t: T7A, a: 'leer'}, {t: E.beruhigt7 - 0.2, a: 'laechelt', d: 0.3}, {t: WIEDER + 0.04, a: 'zoegernd', d: 0.2}, {t: STOPP + 0.02, a: 'ertappt', d: 0.1}, {t: T9A, a: 'selbstsicher', d: 0.05}, {t: E.geheimnis9 - 0.1, a: 'gequaelt', d: 0.25}, {t: DU9 - 0.04, a: 'feige', d: 0.12}], t);
  const h = haltungBei([{t: -9, h: 'ruht'}, {t: KEINEM + 0.05, h: 'handy', d: 0.3}, {t: T7E + 0.1, h: 'handy'}, {t: E.beruhigt7 - 0.1, h: 'ruht', d: 0.34}, {t: WIEDER + 0.06, h: 'handy', d: 0.3}, {t: T9A - 0.04, h: 'ruht', d: 0.01}], t), hatHandy = (t > KEINEM + 0.15 && t < E.beruhigt7) || (t > WIEDER + 0.2 && t < T9A - 0.03);
  const zuTuer = Math.max(seg(t, WIEDER, WIEDER + 0.14) * (1 - seg(t, WIEDER + 0.4, WIEDER + 0.6)), seg(t, STOPP, STOPP + 0.09) * (t < T9A ? 1 : 0)), rufen = neun ? 0.5 + 0.5 * Math.sin(t * 5) : 0;
  const geht = seg(t, TAG_A + 0.55 * (TAG_E - TAG_A), TAG_E - 0.02, ein), kommt = neun ? seg(t, T9A, EINER - 0.05, aus) : 1, px = neun ? mix(1240, SZX - 10, kommt) : sechs ? SZX : SZX + 760 * geht, wipp = (neun ? 1 - kommt : geht) * 16 * Math.abs(Math.sin(t * 13));
  const sm = neun ? mimikBei([{t: -9, a: 'laechelt'}, {t: EINER, a: 'warm', d: 0.3}], t) : mimikBei([{t: -9, a: 'frech'}], t);
  return <AbsoluteFill style={{background: '#DCD3C3'}}><Svg>
    <KamG k={tiefe(k, 0.86)}><Kammer t={t} d={d} tag={tag} fenster spalt={neun ? 1 - seg(t, EINER, EINER + 0.4, io) : 0} /></KamG>
    <KamG k={k}><g transform="translate(110 0)"><Kopfteil cx={345} /></g>
      {px < 1230 && <Schatz x={px} y={TH - wipp} s={0.96} tisch={420} f={f + 20} {...sm} haltung={neun ? 'ruht' : 'handy'} handy={!neun} dreh={mix(-15, -19, neun ? 1 : 0) + 34 * (sechs || neun ? 0 : geht)} nick={2 + 2.5 * Math.sin(t * 1.4)} neigung={1.4 * Math.sin(t * 1.1 + 1) + (neun ? 5 * (1 - kommt) : 7 * geht)} blick={[-0.8 + (sechs || neun ? 0 : 1.6 * geht), 0.05]} blink={takt(t, 0.8, 2.6)} k="sz" />}
      <Du {...DUZ} y={TH} f={f} {...m} {...h} handy={hatHandy} dreh={mix(mix(t < KEINEM ? 17 : 13, 4, sechs || neun ? 0 : 0.6), 27, zuTuer) + 1.4 * Math.sin(t * 1.2) - (neun ? 24 * seg(t, T9E, EINER) : 0) + (t > DU9 - 0.1 ? 8 : 0)} nick={(hatHandy ? 6 : 0) - 7 * zuTuer - (neun && t < DU9 - 0.1 ? 6 : 0) + 1.6 * Math.sin(t * 1.7)} neigung={1.5 * Math.sin(t * 1.3) + (t > DU9 ? 0.8 * Math.sin(t * 43) : 0)} blick={neun ? (t > DU9 - 0.06 ? [0, 0.05] : [-0.5 + 0.4 * rufen, -0.75]) : [mix(hatHandy ? 0.5 : t < T6B ? 0.85 : 0.15, 1, zuTuer), mix(hatHandy ? 0.6 : 0, -0.1, zuTuer)]} blink={Math.max(takt(t, 0.3, 2.9), lid(t, KEINEM + 0.05))} sprich={0} wipp={[[neun ? 12 * Math.sin(t * 11) : 0, 0], [0, 0]]} k="dz" />
      <Bettdecke t={t} bis={1240} />
      {/* Herzen steigen aus ihrem Handy, während du dich fragst, ob du reichst */}
      {sechs && t < T6BE && [0, 1, 2].map((i) => { const u = ((t * 0.8 + i / 3) % 1), x = SZX + 128 + 26 * Math.sin(u * 8 + i * 2), y = TH - 236 - 210 * u; return <path key={i} transform={`translate(${n2(x)} ${n2(y)}) rotate(${n2(12 * Math.sin(u * 7 + i))}) scale(${n2(1.1 + 0.5 * Math.sin(Math.PI * u))})`} opacity={n2(cl(Math.sin(Math.PI * u) * 2))} d="M 0 13 C -20 -2 -14 -18 -5 -16 C -2 -15 0 -12 0 -9 C 0 -12 2 -15 5 -16 C 14 -18 20 -2 0 13 Z" fill={R} stroke={K} strokeWidth={2.4} />; })}
      {neun && t < DU9 - 0.02 && [0, 1, 2].map((i) => { const u = ((t * 0.9 + i / 3) % 1), x = DUZ_A[0] - 80 - 60 * u + 14 * Math.sin(u * 9), y = DUZ_A[1] + 60 - 190 * u; return <g key={i} transform={`translate(${n2(x)} ${n2(y)}) rotate(${n2(14 * Math.sin(u * 8))}) scale(1.5)`} opacity={n2(Math.sin(Math.PI * u))}><ellipse cx={-6} cy={12} rx={8} ry={6} fill={R} /><path d="M 1 12 V -18 L 14 -12" fill="none" stroke={R} strokeWidth={5} /></g>; })}
      {t > STOPP && t < T8E && [0, 1].map((i) => { const a = (t - STOPP - 0.1 - i * 0.22) / 0.6; return a < 0 || a > 1 ? null : <path key={i} transform={`translate(${DUZ_A[0] + (i ? 74 : -78)} ${n2(DUZ_A[1] - 30 + 90 * a * a)})`} d="M 0 -12 C -8 2 -8 10 0 12 C 8 10 8 2 0 -12 Z" fill={P} stroke={K} strokeWidth={3} />; })}
    </KamG>
    {nacht > 0.01 && <rect width={1080} height={1920} fill="#1D1A16" opacity={n2(0.5 * nacht)} />}
  </Svg></AbsoluteFill>;
};
// Sprechblase "Bin ich genug?", die du wieder verschluckst
const BlaseKlein: React.FC<{t: number}> = ({t}) => { const an = seg(t, T6A + 0.1, T6E + 0.02, aus), weg = seg(t, KEINEM - 0.06, KEINEM + 0.12, ein), s = an * (1 - weg) * (1 + 0.03 * Math.sin(t * 9)), m = insBild(kamZ(t), [DUZ_A[0] + 34, DUZ_A[1] + 84]); if (s <= 0.01) return null;
  const c: Pt = [mix(430, m[0], weg), mix(330, m[1], weg)]; return <Svg><g transform={`translate(${n2(c[0])} ${n2(c[1])}) scale(${n2(s * 100) / 100})`}><path d={`M -290 -88 H 290 Q 340 -88 340 -38 V 38 Q 340 88 290 88 H 10 L ${n2(m[0] - c[0] + 10)} ${n2(Math.max(120, Math.min(330, m[1] - c[1] - 40)))} L -60 88 H -290 Q -340 88 -340 38 V -38 Q -340 -88 -290 -88 Z`} fill={P} stroke={K} strokeWidth={8} strokeLinejoin="round" /><text y={28} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={82} letterSpacing={-3} fill={K}>Bin ich genug?</text></g></Svg>; };

// ---------- Nachttisch: Handy genau so hinlegen, wie es lag ----------
const PLATZ: Pt = [520, 830], WINKEL = -9, HB = 268, HH = 552;
const winkelBei = (t: number) => { let w = 16; const st: [number, number][] = [[LEGT + 0.02, 4], [GENAU + 0.02, -5], [GENAU + 0.3, -13], [SITZT, WINKEL]]; for (const [a, z] of st) w = mix(w, z, federSchwing(t - a, 13, 20) * (t > a ? 1 : 0)); return w; };
const NT: React.FC<{t: number}> = ({t}) => { const ab = seg(t, T8E - 0.12, LEGT, weich), w = winkelBei(t), fertig = t >= SITZT, pos: Pt = [mix(860, PLATZ[0], ab) + (t > GENAU && !fertig ? 5 * Math.sin(t * 24) : 0), mix(1500, PLATZ[1], ab)], hoch = 1 + 0.16 * (1 - ab), weg = seg(t, SITZT + 0.08, T9A + 0.1, ein), r = 46, rahmen = `M ${-HB / 2 - 16 + r} ${-HH / 2 - 16} H ${HB / 2 + 16 - r} Q ${HB / 2 + 16} ${-HH / 2 - 16} ${HB / 2 + 16} ${-HH / 2 - 16 + r} V ${HH / 2 + 16 - r} Q ${HB / 2 + 16} ${HH / 2 + 16} ${HB / 2 + 16 - r} ${HH / 2 + 16} H ${-HB / 2 - 16 + r} Q ${-HB / 2 - 16} ${HH / 2 + 16} ${-HB / 2 - 16} ${HH / 2 + 16 - r} V ${-HH / 2 - 16 + r} Q ${-HB / 2 - 16} ${-HH / 2 - 16} ${-HB / 2 - 16 + r} ${-HH / 2 - 16} Z`;
  const k = zoomUm(umPunkt(PLATZ, [520, 800], mix(1.02, 1.2, seg(t, T8E, SITZT, sanft))), [520, 800], schlag(t, SITZT, 0.035));
  return <AbsoluteFill style={{background: '#C6BBA8'}}><Svg><KamG k={k}><Nachttisch t={t} d={0} />
    <g transform={`translate(${PLATZ[0]} ${PLATZ[1]}) rotate(${WINKEL})`}><rect x={-HB / 2} y={-HH / 2} width={HB} height={HH} rx={40} fill="#B3A793" /><path d={rahmen} fill="none" stroke={R} strokeWidth={fertig ? 13 : 8} strokeDasharray={fertig ? undefined : '34 22'} strokeDashoffset={n2(-t * 90)} strokeLinecap="round" /></g>
    <g transform={`translate(${n2(pos[0] + 26 * (1 - ab) + 8)} ${n2(pos[1] + 40 * (1 - ab) + 12)}) rotate(${n2(w)})`}><rect x={-HB / 2} y={-HH / 2} width={HB} height={HH} rx={42} fill={K} opacity={0.28} /></g>
    <g transform={`translate(${n2(pos[0])} ${n2(pos[1])}) rotate(${n2(w)}) scale(${n2(hoch)})`}><rect x={-HB / 2} y={-HH / 2} width={HB} height={HH} rx={42} fill="#4A453E" stroke={K} strokeWidth={8} /><rect x={-HB / 2 + 13} y={-HH / 2 + 13} width={HB - 26} height={HH - 26} rx={30} fill="#141210" />{t < SITZT + 0.35 && <g opacity={n2(1 - seg(t, SITZT + 0.12, SITZT + 0.32, lin))}><clipPath id="ntS"><rect x={-HB / 2 + 13} y={-HH / 2 + 13} width={HB - 26} height={HH - 26} rx={30} /></clipPath><g clipPath="url(#ntS)"><g transform={`translate(${-HB / 2 + 13} ${-HH / 2 + 13})`}><PaarBild b={HB - 26} h={HH - 26} f={t * FPS} k="nb" /><text x={(HB - 26) / 2} y={112} textAnchor="middle" fontFamily={F.sans} fontSize={64} fontWeight={700} letterSpacing={-2} fill={K}>21:18</text></g></g></g>}<path d={`M ${-HB / 2 + 13} ${HH / 2 - 170} L ${HB / 2 - 90} ${-HH / 2 + 13} H ${HB / 2 - 20} L ${-HB / 2 + 13} ${HH / 2 - 60} Z`} fill="#fff" opacity={0.1} /><rect x={-34} y={-HH / 2 + 26} width={68} height={18} rx={9} fill="#000" />
      <g transform={`translate(${n2(92 + 420 * weg)} ${n2(168 + 900 * weg)})`}><HandReal art="foto" x={0} y={0} s={1.75} winkel={6} auf={seg(t, SITZT - 0.02, SITZT + 0.14)} f={t * FPS} fotoB={0.01} fotoH={0.01} foto={<g />} k="nt" /></g></g>
  </KamG></Svg></AbsoluteFill>; };

// =====================================================================================================
// DEIN HANDY (Zeile 10), Folgen (11), Loop (12)
// =====================================================================================================
const NOTIZ = [{an: OFFEN + 0.06, wer: 'Alex', text: 'Lösch das bitte wieder', bild: 'A'}, {an: OFFEN + 0.34, wer: 'Nele', text: 'Sag das bloß keinem', bild: 'N'}, {an: RUEBER + 0.1, wer: 'Alex', text: 'Hast du es schon erzählt?', bild: 'A'}];
const Eigen: React.FC<{t: number}> = ({t}) => { const auf1 = seg(t, OFFEN - 0.05, OFFEN + 0.15, io); return <Bild hg="#1D1A16">
  <circle cx={320} cy={n2(110 + 8 * Math.sin(t))} r={230} fill="#2B2721" /><circle cx={60} cy={640} r={260} fill="#26221D" /><Leiste hell={false} uhr="21:20" />
  <g transform={`translate(195 ${n2(112 - 6 * auf1)})`} fill="none" stroke={P} strokeWidth={6} strokeLinecap="round"><path d={`M -15 -4 V -20 C -15 -42 15 -42 15 -20 V ${n2(-4 - 0 * auf1)}`} transform={`translate(${n2(0)} ${n2(-9 * auf1)}) rotate(${n2(-24 * auf1)} 15 -4)`} /><rect x={-23} y={-4} width={46} height={36} rx={8} fill={P} stroke="none" /></g>
  <text x={195} y={236} textAnchor="middle" fontFamily={F.sans} fontSize={92} fontWeight={700} letterSpacing={-3} fill={P}>21:20</text>
  {NOTIZ.map((q, i) => { const da = federSchwing(t - TXA - 0.24 - i * 0.12, 9, 13), offen = t >= q.an, u = offen ? 1 + 0.09 * Math.exp(-(t - q.an) * 9) * Math.cos((t - q.an) * 24) : 1, y = 276 + i * 88; return <g key={i} transform={`translate(195 ${n2(y + 38 + 120 * (1 - da))}) scale(${n2(u)})`} opacity={cl(da * 2)}><rect x={-181} y={-38} width={362} height={80} rx={22} fill={offen ? P : '#5D5548'} /><circle cx={-142} cy={2} r={25} fill={i % 2 ? G : offen ? '#5A544B' : '#8E877C'} /><text x={-142} y={10} textAnchor="middle" fontFamily={F.sans} fontSize={24} fontWeight={700} fill={P}>{q.bild}</text><text x={-106} y={-6} fontFamily={F.sans} fontSize={21} fontWeight={700} fill={offen ? K : P}>{q.wer}</text>{offen ? <text x={-106} y={23} fontFamily={F.sans} fontSize={21} fill={K}>{q.text}</text> : [0, 1, 2].map((j) => <rect key={j} x={-106 + j * 62} y={9} width={52} height={13} rx={6} fill="#8E877C" />)}</g>; })}
</Bild>; };
const KPT = SC.w / 390, H_PT = SC.h / KPT;
const KN_BILD: Pt = [SO[0] + 358 * KPT * HS, SO[1] + (H_PT - 330 + 22) * KPT * HS];
const K_KNOPF: Kam = umPunkt(KN_BILD, [690, 900], 1.36), K_VOLL: Kam = umPunkt(HANDY, [540, 960], 1084 / (SC.w * HS));
const sVoll = 1080 / SC.w, sDeckt = SC.h / 1920;
const p9 = (t: number) => 1 - seg(t, TLA, TLE, weich);
const Video: React.FC<{t: number; bw: number; bh: number}> = ({t, bw, bh}) => { const s = mix(1 / sVoll, sDeckt, p9(t)) * (bw / SC.w); return <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: K}}>
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${n2(bw / 2 - 540 * s)}px, ${n2(bh / 2 - 960 * s)}px) scale(${s.toFixed(5)})`}}><SG t={t} /></div></div>; };
const Ende: React.FC<{t: number}> = ({t}) => {
  if (t >= TLE) return <SG t={t} />;
  const u = p9(t), hin = seg(t, FEED_E, TAP - 0.02, io), zur = seg(t, WENDE, RUECK_E, sanft), n = hin * (1 - zur), k = zoomUm(kamMix(kamMix(K_VOLL, RUHE, u), K_KNOPF, n), [690, 900], mix(1, 1.02, n * seg(t, TAP, WENDE, lin)) * mix(1, 1.07, seg(t, TXE, T9, sanft) * (1 - seg(t, T9, FEED_E, weich))));
  const dt = t - TAP, punkt = dt > -0.08 && dt < 0.4 ? {r: 30 + 22 * seg(dt, 0, 0.4, io), o: 0.38 * (dt < 0 ? (dt + 0.08) / 0.08 : 1 - seg(dt, 0.05, 0.4, io))} : null, feed = seg(t, T9, FEED_E, weich);
  // eine fremde Hand greift nach deinem Handy, du hältst fest
  const greift = seg(t, RUEBER - 0.12, RUEBER + 0.3, aus) * (1 - seg(t, T9 - 0.1, T9 + 0.14, ein)), zieh = greift * Math.max(0, Math.sin((t - RUEBER) * 7)) * (1 - seg(t, JA - 0.1, JA)), p = seg(t, TXA, TXE, weich);
  const neig = 2.2 * Math.sin(Math.PI * seg(t, WENDE, TLA, sanft)) + 0.5 * Math.sin(t * 1.8) * n + 3.2 * zieh + 0.8 * Math.sin(t * 1.7) * (1 - feed), ui = seg(t, TLA, TLA + 0.2, io);
  const inhalt = <><div style={{position: 'absolute', left: 0, top: 0, width: SC.w, height: SC.h, transform: `translateY(${n2(-SC.h * feed)}px)`}}><Eigen t={t} /></div>
    {feed > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: SC.w, height: SC.h, transform: `translateY(${n2(SC.h * (1 - feed))}px)`}}>
      <TikTokKommentare w={SC.w} h={SC.h} offen={0} thema="dunkel" insel={false} eigen folgen={dt >= 0 ? dt : undefined} kanal={KANAL.name} beschreibung="Vertraust du? #psychofalle" video={(bw, bh) => <Video t={t} bw={bw} bh={bh} />} />
      {ui > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: SC.w, height: SC.h, clipPath: `inset(0 0 0 ${n2(100 * (1 - ui))}%)`}}><Video t={t} bw={SC.w} bh={SC.h} /></div>}</div>}</>;
  return <AbsoluteFill><Kamera k={k}>
    <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 900px', transform: `translate(${n2(46 * zieh)}px, ${n2(-26 * zieh)}px) rotate(${n2(neig)}deg)`}}>
      <HandyFlug p={p} von={insBild(kamZ(TXA), [DUZ.x + 60, TH - 40])} t={t} griff={1 - seg(t, TLA + 0.02, TLA + 0.3, ein)}>{inhalt}</HandyFlug>
    </div>
    {greift > 0 && <Svg><g transform={`translate(${n2(1010 + 520 * (1 - greift) + 40 * zieh)} ${n2(560 - 160 * (1 - greift) - 20 * zieh)}) rotate(${n2(98 - 6 * zieh)})`}><HandReal art="faust" s={2.1} auf={mix(1, 0.45, zieh)} farbe={SCHATZ_FARBE} f={t * FPS} k="gr" /></g></Svg>}
    {punkt && <div style={{position: 'absolute', left: KN_BILD[0] - punkt.r, top: KN_BILD[1] - punkt.r, width: punkt.r * 2, height: punkt.r * 2, borderRadius: '50%', background: '#FFFFFF', opacity: punkt.o}} />}
  </Kamera></AbsoluteFill>;
};

// ---------- Ablauf ----------
const Kipp: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(y)}px)`}}>{children}</div>;
const Welt: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < T1A) return <SG t={t} />;
  if (t < T1E) { // das Bild im Glas ist das Display: es schrumpft, dreht sich, die Vorderseite kommt
    const p = seg(t, T1A, T1E, weich), a = seg(t, T1A, (T1A + T1E) / 2, ein), s = mix(1, (SC.w * HS) / 1080, a), sx = Math.max(0.02, Math.cos((Math.PI / 2) * a));
    return <AbsoluteFill><Schoss t={t} />{a < 1 ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 900px', transform: `scale(${n2(s * sx * 1000) / 1000}, ${n2(s * 1000) / 1000})`, borderRadius: 110 * p, overflow: 'hidden', boxShadow: `0 0 0 ${n2(20 * a)}px ${K}`}}><SG t={t} /></div> : <HD t={t} />}</AbsoluteFill>; }
  if (t < E.warum4 + 0.06) return <AbsoluteFill><Schoss t={t} /><HD t={t} /></AbsoluteFill>;
  if (t < T6A) { const z = kieferZu(t); return <AbsoluteFill>{t < BISS + 0.02 ? <SR t={t} /> : <SB t={t} />}{t > BIN - 0.1 && <FrageText t={t} />}{t < AUFM + 0.21 && z > 0.001 && <Svg><Kiefer zu={z} t={t} /></Svg>}</AbsoluteFill>; }
  if (t < T6E) { const g = seg(t, T6A, T6E, io); return <AbsoluteFill><SB t={t} /><AbsoluteFill style={{clipPath: `circle(${n2(1700 * g)}px at ${n2(mix(540, 330, g))}px ${n2(mix(1250, 700, g))}px)`}}><SZ t={t} /></AbsoluteFill><FrageText t={t} p={g} ziel={[430, 330]} /><BlaseKlein t={t} /></AbsoluteFill>; }
  if (t < T6B) return <AbsoluteFill><SZ t={t} /><BlaseKlein t={t} /></AbsoluteFill>;
  if (t < T7E) { const p = Math.min(seg(t, T6B, T6BE, weich), 1 - seg(t, T7A, T7E, weich)), o = Math.min(seg(t, T6B + 0.16, T6BE - 0.04, io), 1 - seg(t, T7A + 0.05, T7E - 0.12, io)), kz = 1 + 0.07 * seg(t, NULL6 - 0.1, T7A, sanft); return <AbsoluteFill>{o < 1 && <SZ t={t} />}{o > 0 && <AbsoluteFill style={{opacity: o}}><Schoss t={t} /></AbsoluteFill>}<div style={{position: 'absolute', inset: 0, transformOrigin: '540px 560px', transform: `scale(${n2(kz * 1000) / 1000})`}}><HandyFlug p={p} von={insBild(kamZ(t), HAND)} t={t} kipp={0.8 * Math.sin(t * 1.9)}><ScreenFrage t={t} /></HandyFlug></div></AbsoluteFill>; }
  if (t < T8A) return <SZ t={t} />;
  if (t < T8E) { const y = seg(t, T8A, T8E, weich); return <AbsoluteFill><Kipp y={-1920 * y}><SZ t={t} /></Kipp><Kipp y={1920 * (1 - y)}><NT t={t} /></Kipp></AbsoluteFill>; }
  if (t < T9A) return <NT t={t} />;
  if (t < T9E) { const y = seg(t, T9A, T9E, weich); return <AbsoluteFill><Kipp y={1920 * y}><NT t={t} /></Kipp><Kipp y={-1920 * (1 - y)}><SZ t={t} /></Kipp></AbsoluteFill>; }
  if (t < TXA) return <SZ t={t} />;
  if (t < TXE) return <AbsoluteFill><SZ t={t} /><AbsoluteFill style={{opacity: seg(t, TXA + 0.12, TXE - 0.06, io)}}><Schoss t={t} /></AbsoluteFill><Ende t={t} /></AbsoluteFill>;
  return <AbsoluteFill><Schoss t={t} /><Ende t={t} /></AbsoluteFill>;
};
void CHATS; void ZH; void TAG_E;

// ---------- Blase und Plakette ----------
const MUND: Pt = [GES[0] + 196, GES[1] + 128];
const BL = {x: 500, y: 325, b: 860, h: 290, fs: 110}, PLK = {x: 500, y0: 182, h: 286, b: 800};
const FRESSE_PX = 152, FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 30;
const blasenPfad = (unten: number, h: number, zip: number, sp: Pt) => {
  const l = BL.x - BL.b / 2, re = BL.x + BL.b / 2, r = Math.min(84, h / 2), o = unten - h, mx = 742, hw = 42;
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
      <Zeile x={BL.x - 440} y={BL.y - 122}><W a={E.ich0}>ICH</W><W a={E.vertraue0} last>VERTRAUE</W></Zeile><Zeile x={BL.x - 440} y={BL.y + 0}><W a={E.dir0} last>DIR.</W></Zeile></div>}
  </div>;
};
const Hook: React.FC<{t: number}> = ({t}) => {
  const LANDE = FRESSE - 3 / FPS, AUFA = MIT + 0.12, fall = seg(t, 3 / FPS, LANDE, ein), weg = seg(t, MIT, MIT + 0.22, ein), strich = seg(t, FRESSE, FRESSE + 0.3, aus);
  const h = t < AUFA ? Math.max(40, Math.min(BL.h, BL.y + BL.h / 2 + 8 - (PLK.y0 + PLK.h - 640 * (1 - fall)))) : Math.max(40, mix(40, BL.h, federSchwing(t - AUFA, 9, 17)));
  const zip = t < AUFA ? 1 - seg(t, LANDE - 0.1, LANDE, io) : seg(t, AUFA + 0.04, AUFA + 0.26, aus), zu = seg(t, E.du1 - 0.16, E.du1 + 0.02, ein);
  const zuck = 1 + 0.035 * Math.sin(Math.PI * cl(t / 0.17));
  return <>
    {zu < 1 && <Blase t={t} h={h} s={zu > 0 ? 1 - zu : zuck} zip={zip} sp={MUND} />}
    {fall > 0 && weg < 1 && <div style={{position: 'absolute', inset: 0, transformOrigin: '510px 400px', transform: `translateY(${n2(-640 * (1 - fall) - 700 * weg)}px) rotate(${n2(-1.4 + 2.6 * (1 - fall) + 6 * weg)}deg) scale(${schlag(t, FRESSE, 0.05).toFixed(4)})`}}>
      <Svg><rect x={PLK.x - PLK.b / 2} y={PLK.y0} width={PLK.b} height={PLK.h} rx={22} fill={P} stroke={K} strokeWidth={9} /></Svg>
      <Zeile y={PLK.y0 + 22}><span style={{fontSize: 88, letterSpacing: -2, color: K}}>HALT DEINE</span></Zeile>
      <Zeile y={PLK.y0 + 100}>{t >= FRESSE && <span style={{display: 'inline-block', fontSize: FRESSE_PX, letterSpacing: -6, color: K, transform: `scale(${knall(t, FRESSE - 0.05).toFixed(4)})`, transformOrigin: '50% 70%'}}>FRESSE</span>}</Zeile>
      <Rot d={rotStrichPfad({x: 510 - FRESSE_W / 2, y: PLK.y0 + 100 + 0.865 * FRESSE_PX + 2, w: FRESSE_W, h: 30}, 'hk', 0.03)} p={strich} size={17} seed="hk" />
    </div>}
  </>;
};const DU_W = textBreite('DU', 300, 800);
const BildText: React.FC<{t: number}> = ({t}) => {
  if (t < E.du1 + 0.1) return <Hook t={t} />;
  if (t >= DU9 && t < TXA + 0.2) return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-700 * seg(t, TXA, TXA + 0.2, ein))}px)`}}><Zeile y={210}><span style={{display: 'inline-block', fontSize: 300, letterSpacing: -10, color: R, transform: `scale(${knall(t, DU9).toFixed(4)})`, WebkitTextStroke: `18px ${P}`, paintOrder: 'stroke fill'}}>DU</span></Zeile>
    <Rot d={rotKreisPfad({x: 250, y: 560, w: 580, h: 700}, 'du9', 40)} p={seg(t, DU9 + 0.1, DU9 + 0.45, aus)} size={20} seed="du9" /></div>;
  if (t >= JA - 0.05 && t < T9 + 0.14) return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(-1500 * seg(t, T9 - 0.04, T9 + 0.14, ein))}px)`}}>
    {t >= JA && <Zeile x={180} b={300} y={1196}><span style={{display: 'inline-block', fontSize: 150, letterSpacing: -4, color: P, transform: `scale(${knall(t, JA).toFixed(4)})`}}>JA</span></Zeile>}
    {t >= NEIN && <Zeile x={450} b={430} y={1196}><span style={{display: 'inline-block', fontSize: 150, letterSpacing: -4, color: P, transform: `scale(${knall(t, NEIN).toFixed(4)})`}}>NEIN</span></Zeile>}
    <Rot d={rotKreisPfad({x: 220, y: 1206, w: 640, h: 128}, 'jn', 46)} p={seg(t, KREIS, KREIS + KREIS_D, aus)} size={16} seed="jn" /></div>;
  if (t > MAL - 0.05) { const dt = t - MAL, g = mix(federSchwing(dt, 9, 13), 1, seg(t, LT - 0.35, LT - 0.12, io)); return dt <= 0 ? null : <Blase s={Math.max(0.02, t > LT - 0.1 ? 1 : g)} />; }
  return null;
};
void DU_W;

// ---------- Untertitel ----------
const NO_CAP = new Set([0]);
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
const imBildwort = (w: Wd) => (w.line === 5 && w.start >= E.bin5 - 0.02) || (w.line === 9 && w.start >= E.du9 - 0.02) || (w.line === 10 && w.start > E.ja10 - 0.02);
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
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : saetze(WORDS.filter((w) => w.line === li)).flatMap((q) => chunk(q, li === 11 ? 16 : 38)).map((ws) => ({li, ws}))));
const BIS: Record<number, number> = {12: MAL - 0.02 > 0 ? LT - 0.25 : 0, 10: E.ja10 - 0.05, 9: DU9 - 0.05, 5: E.bin5 - 0.12, 1: T1A + 0.05};
const PLAK = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), DUNKEL_Z = new Set<number>();
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => c.ws[0].start - 0.08;
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1], weiter = next && next.li === c.li && next.ws[0].start - c.ws[c.ws.length - 1].end < 0.5;
  const ende = Math.min(c.ws[c.ws.length - 1].end + 0.32, BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const plakette = PLAK.has(c.li), [lx, lw] = c.li === 11 ? [100, 540] : c.li === 12 ? [165, 690] : [100, 780], top = c.li === 1 ? 330 : c.li === 10 ? 1180 : 1250;
  const folge = idx > 0 && CHUNKS[idx - 1].li === c.li, o = plakette && folge ? (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1)) : plakette ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  const rein = plakette && !folge ? seg(t, ab(c), ab(c) + 0.1, aus) : 1, [an, noch] = DUNKEL_Z.has(c.li) ? [P, '#8E877C'] : [K, G];
  return <div style={{position: 'absolute', left: lx, width: lw, top, height: 170, display: 'flex', justifyContent: 'center', alignItems: plakette ? 'flex-start' : 'center', opacity: o}}>
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, maxWidth: lw, padding: plakette ? '10px 24px' : '10px 0px', boxSizing: 'border-box', background: plakette ? P : undefined, borderRadius: 24, clipPath: rein < 1 ? `inset(0 ${n2((1 - rein) * 100)}% 0 0 round 24px)` : undefined}}>
      {umbruch2(c.ws, lw - 48).map((w, k) => w === null ? <span key={k} style={{flexBasis: '100%', height: 0}} /> : <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? an : noch}}>{w.text}</span>)}
    </div>
  </div>;
};
export const Code40: React.FC = () => {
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
      <Audio src={staticFile('ep-code/mix.wav')} />
    </AbsoluteFill>
  );
};
export const CODE_ZEITEN = {FRESSE, TI, LICHT, TAP4, T1A, T1E, LESEN_A, LESEN_E, ZUR, MAMA, GRUSS, SUCH, SUCHT: SUCHT.map((q) => [q.a, q.leer]), AUS, WEIL: E.weil5, BISS, AUFM, BIN, GENUG, T6A, KEINEM, T6B, TIPPT, NULL6, T7A, T7E, TAG_A, TAG_E, WIEDER, STOPP, T8A, LEGT, GENAU, SITZT, T9A, T9E, DU9, TXA, OFFEN, NOTIZ: NOTIZ.map((q) => q.an), RUEBER, JA, NEIN, KREIS, T9, TAP, TLA, TLE, MAL, LT};

// Titelbild: Raster wie Paket 39
export const CoverCode: React.FC = () => { const z = (q: string) => <div style={{color: K}}>{q}</div>; return <AbsoluteFill style={{background: P}}>
  <div style={{position: 'absolute', top: 330, width: 1080, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 10, color: G}}>PSYCHO-FALLE #13</div>
  <div style={{position: 'absolute', left: 40, width: 1000, top: 410, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 151, lineHeight: 1.05, letterSpacing: -7}}><div style={{color: R, marginBottom: 26}}>DU</div>{z('WARTEST AUF')}{z('DIE DUSCHE.')}</div>
  <Svg><Ink d="M 424 580 C 480 572 580 570 664 566" size={20} color={R} seed="cva" /></Svg></AbsoluteFill>; };
