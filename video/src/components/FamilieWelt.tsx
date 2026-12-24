// FAMILIEWELT, Paket 38 "Familie geht über alles". Illustrator, 24.12.2026.
// Alles ist mit tools/familie_malen.py als lavierte Ebene vorgemalt (public/ep-familie/welt, Lage in familieEbenen.json). Hier wird nur noch verschoben, skaliert, maskiert.
// Deshalb schnell und ohne Flimmern: Korn und Rand stecken im Bild. Alle Bauteile sind HTML-Ebenen (position absolute, 1080 x 1920), Figuren kommen als <svg> in die Schlitze.
//
// BAUTEILE UND PROPS (Vorgabe in Klammern, alle Werte 0..1 dürfen beim Überschwingen über 1 gehen)
// Eb        name, x, y, s, sx, sy, r, ax, ay         eine einzelne Ebene. x, y verschiebt, s skaliert und r dreht um (ax, ay) der Szene. Damit lässt sich jede Ebene selbst setzen
// Lavur     d, ton 1|2|3, saum (1), licht [dx,dy]    Tuschewäsche für einen SVG-Pfad, im <svg> benutzen. Kachel ist an den Ursprung der Figur gebunden
// Esszimmer f, kam {zx,zy,bx,by,z}, tag (0), auto, blinker (0), gross (0) oder {tisch,teller,lehne,lampe}, schuesseln (5) 0..5, teller, voll (true), gabel (0) Grad schief, anKloss (0),
//           messer (false, Platz gehört dem Schlüssel), haken (true), dampf (1), tiefe (1 = volle Parallaxe), offen (nicht am Bildrand abschneiden, nötig in RaumInTuer).
//           Schlitze von hinten nach vorn: hinten (vor der Wand), hinterTisch, unter (auf dem Tisch, unter den Händen: Schlüssel), figur (schneidet sich selbst an der Tischkante ab, Hände liegen auf der Platte), tisch (über dem Geschirr), vorn (Bild, ohne Kamera)
//           Frame 0: Augen "du" (430/790). Tisch y 1010..1190, bei gross 1 y 960..1215, bei tisch -1 y 1060..1165 (mehr Oberkörper). Teller TELLER (440/1100). Fenster x 620..830, y 610..900
// tischPunkt(p, g) Ort auf der Tischplatte bei gross g · Schuessel nr, land 0..1 (fällt 90 px und setzt auf) · Kelle x, y, r, kloss · Kloss x, y, s
// Schluessel x, y, r, s (1 = 230 lang), art 'liegt'|'haengt', pendel (Grad)      Ursprung = Ringloch. liegt: Mitte des Ganzen ist x + 95 * s
// SCHLUESSEL         liegt x 655, y 1115 (Mitte 750/1115), bei tisch -1 y 1130 · Haken (800/392)
// Zuendung  dreh 0..1 (90 Grad), steckt 0..1, f      hell, Schloss (330/1060), Kopf 60 x 224, füllt das Format
// Flut      wert 0..1 (30 Frames = 1,0 s linear), hell, nacht      Tusche läuft aus (330/1060), Tür (600/640) 300 x 620 bleibt trocken. nacht = <Hof x={600} y={640} z={1}>
// Hof       x, y (Türmitte), z (1 = Tür 300 x 620), f, mutter, raum, licht (1), baeume (true), schnee (1), fahrt (0), weg (0)      mutter und raum: Ursprung Türmitte, Öffnung ±150, ±310
// RaumInTuer children                                 legt ein 1080 x 1920 Bild klein in die Tür. Bei Hof z = TUER_VOLL (3,6), x 540, y 960 ist es deckungsgleich mit dem Vollbild
// Schnee    f, fahrt 0..1 (1 = schräg gezogen, 0 = senkrecht), weg (schneeWeg(f, i => fahrt)), tiefen (alle) [0,1,2], menge (1), seite (-1)
// AutoVorn  f, z, tuerX/Y, tuerZ, hof, fahrer, spiegel 0..1 (Lavurkante von oben), mutter (Schlitz am Tisch, (300/760)), wandern, streif (null oder 0..1), schnee, fahrt, weg
//           Fahrer Augen (650/640), Heckscheibe (390/590) 300 x 120
// LenkradG  dreh      für DuSteuer lenkrad={<LenkradG/>}: Kranzmitte (0/-150), 206 x 214 in ihren Maßen, Hände bei (-206/-336) und (208/-350)
// Rueckbank f, z, tuerX, tuerY, tuerZ, mutter, junge, stuetzen (true), fahrt, weg, schieb {hinten,vorn}      Scheibe x 130..950, y 460..880, Tür (680/640) 110 x 230, Lehne ab y 990
// Rueckspiegel x, y (540/640), kipp (0) 0..1 = 4 Grad und Inhalt gleitet, tuerWeg (0), mutter, augen (Ursprung Spiegelmitte, sichtbar x 90..800), f, fahrt, weg, arm (true, Halter oben)      900 x 400, Tür 170 x 350, nach dem Kippen (890/640) 70 x 145
// NachVorn  f, licht 0..1, wende 0..1, mutter, raum, augen, fahrt, weg, tuerZ (0.6)      Straße, Cockpit, kleiner Spiegel oben. Wende: Tür gleitet rechts aus dem Spiegel und kommt vorn von rechts
// Pfeil     x, y, s, rechts, an (true)               Blinkerpfeil, JA (270/930), NEIN (690/930)
// NachtLavur                                         dunkle ruhige Lavur, füllt das Format (rund um das Handy)
// Mutter in der Tür: <MutterTuer x={-8} y={296} s={0.53} linie={2.6 / z} /> als mutter, z = Größe des Hofs im Bild (Spiegel 0,567, Rückbank 0,371)
// CoverFamilie
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {Ink} from './Zeichner';
import {MutterTuer} from './FamilieFiguren';
import {F} from '../theme';
import LAGE from './familieEbenen.json';

const PAP = '#F3EEE4', TU = '#1B1916', GR = '#8E877C', ROT = '#C8372D';
type Name = keyof typeof LAGE;
type P2 = [number, number];
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const glatt = (t: number) => { const c = c01(t); return c * c * (3 - 2 * c); };
const bildUrl = (n: string) => staticFile(`ep-familie/flach/${n}.webp`);
const n2 = (v: number) => Math.round(v * 100) / 100;
/** Zwischenstück ohne eigene Größe: verschiebt und skaliert um einen Punkt */
export const Gr: React.FC<{x?: number; y?: number; s?: number; sx?: number; sy?: number; r?: number; ax?: number; ay?: number; children?: React.ReactNode}> = ({x = 0, y = 0, s = 1, sx = 1, sy = 1, r = 0, ax = 0, ay = 0, children}) =>
  <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformOrigin: `${ax}px ${ay}px`, transform: `translate(${n2(x)}px, ${n2(y)}px) rotate(${r}deg) scale(${s * sx}, ${s * sy})`}}>{children}</div>;
export const Eb: React.FC<{name: Name; x?: number; y?: number; s?: number; sx?: number; sy?: number; r?: number; ax?: number; ay?: number; stil?: React.CSSProperties}> = ({name, x = 0, y = 0, s = 1, sx = 1, sy = 1, r = 0, ax = 0, ay = 0, stil}) => {
  const [l, t, w, h] = LAGE[name]; const eins = !x && !y && s * sx === 1 && s * sy === 1 && !r;
  return <Img src={bildUrl(name)} style={{position: 'absolute', left: l, top: t, width: w, height: h, maxWidth: 'none', transformOrigin: `${ax - l}px ${ay - t}px`, transform: eins ? undefined : `translate(${n2(x)}px, ${n2(y)}px) rotate(${r}deg) scale(${s * sx}, ${s * sy})`, ...stil}} />;
};
export const Sv: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;
const Fuell: React.FC<{children: React.ReactNode; bg?: string; offen?: boolean}> = ({children, bg, offen}) => <AbsoluteFill style={{overflow: offen ? 'visible' : 'hidden', background: bg}}>{children}</AbsoluteFill>;

// ---------- Lavur für Figuren ----------
export const Lavur: React.FC<{d: string; ton?: 1 | 2 | 3; saum?: number; licht?: P2; masstab?: number}> = ({d, ton = 1, saum = 1, licht, masstab = 1}) => {
  const id = 'lv' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), m = 512 * masstab;
  const mu = (n: string) => <pattern id={id + n} width={m} height={m} patternUnits="userSpaceOnUse"><image href={bildUrl(n)} width={m} height={m} /></pattern>;
  return <g><defs>{mu(`lavur-${ton}`)}{licht && mu(`lavur-${Math.min(3, ton + 1)}`)}{mu('rand')}<clipPath id={id + 'c'}><path d={d} /></clipPath>
    {licht && <mask id={id + 's'} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={6000} height={6000}><rect x={-3000} y={-3000} width={6000} height={6000} fill="#fff" /><path d={d} transform={`translate(${-licht[0]} ${-licht[1]})`} fill="#000" /></mask>}</defs>
    <g clipPath={`url(#${id}c)`}><path d={d} fill={`url(#${id}lavur-${ton})`} />{licht && <path d={d} fill={`url(#${id}lavur-${Math.min(3, ton + 1)})`} mask={`url(#${id}s)`} />}
      {saum > 0 && <path d={d} fill="none" stroke={`url(#${id}rand)`} strokeWidth={5 * saum * masstab} strokeLinejoin="round" />}</g></g>;
};

// ---------- Schnee ----------
/** aufsummierter Fahrtwind in Pixeln bis Frame f. fahrt(i) = Wert je Frame. Damit springen die Flocken nicht, wenn das Auto bremst */
export const schneeWeg = (f: number, fahrt: (i: number) => number) => { let w = 0; for (let i = 0; i < f; i++) w += fahrt(i); return w * 26; };
const TIEFE = [{n: 70, r: 2.6, v: 1.5, c: '#A9A398', q: 0.5}, {n: 36, r: 5, v: 2.6, c: '#D3CDC1', q: 0.8}, {n: 13, r: 10.5, v: 4.4, c: PAP, q: 1.25}];
const modu = (a: number, b: number) => ((a % b) + b) % b;
export const Schnee: React.FC<{f?: number; fahrt?: number; weg?: number; tiefen?: (0 | 1 | 2)[]; menge?: number; seite?: 1 | -1; k?: string}> = ({f: f0, fahrt = 0, weg = 0, tiefen = [0, 1, 2], menge = 1, seite = -1, k = 'sn'}) => {
  const fr = useCurrentFrame(), f = f0 ?? fr;
  return <Sv>{tiefen.map((t) => { const T = TIEFE[t]; const zx = seite * fahrt * 26 * T.q, zy = T.v + fahrt * 9 * T.q;
    return <g key={t} fill={T.c} stroke={T.c} strokeLinecap="round">{Array.from({length: Math.round(T.n * menge)}, (_, i) => {
      const z = (s: string) => random(`${k}${t}${i}${s}`), g = T.r * (0.65 + 0.7 * z('g')), v = 0.8 + 0.4 * z('v');
      const x = modu(z('x') * 1240 + Math.sin(f / (26 + 20 * z('p')) + z('q') * 6) * 9 * T.q * (1 - fahrt) + seite * weg * T.q * v, 1240) - 80, y = modu(z('y') * 2020 + f * T.v * v + weg * 0.35 * T.q * v, 2020) - 50;
      if (fahrt > 0.06) return <path key={i} d={`M ${n2(x)} ${n2(y)} l ${n2(-zx * 1.5 * v)} ${n2(-zy * 1.5 * v)}`} strokeWidth={n2(g * (1.7 - 0.5 * fahrt))} fill="none" />;
      const e = Array.from({length: 6}, (_u, j): P2 => { const w = (j / 6) * 6.283, q = g * (0.95 + 0.45 * z('e' + j)); return [x + q * Math.cos(w), y + q * Math.sin(w)]; }), m = e.map((p, j): P2 => { const q = e[(j + 1) % 6]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
      return <path key={i} d={`M ${n2(m[5][0])} ${n2(m[5][1])} ${e.map((p, j) => `Q ${n2(p[0])} ${n2(p[1])} ${n2(m[j][0])} ${n2(m[j][1])}`).join(' ')} Z`} strokeWidth={0} />; })}</g>; })}</Sv>;
};

// ---------- Schlüssel ----------
export const SCHLUESSEL = {liegt: {x: 655, y: 1115}, haken: {x: 800, y: 392}} as const;
export const Schluessel: React.FC<{x?: number; y?: number; r?: number; s?: number; art?: 'liegt' | 'haengt'; pendel?: number}> = ({x = SCHLUESSEL.liegt.x, y = SCHLUESSEL.liegt.y, r = 0, s = 1, art = 'liegt', pendel = 0}) => art === 'liegt'
  ? <Gr x={x} y={y} s={s} r={r}><Eb name="anhaenger" x={-20} y={22} r={-64} s={0.62} /><Eb name="schluessel" s={0.94} /><Eb name="ring" x={-19} y={6} s={0.94} sy={0.8} /></Gr>
  : <Gr x={x} y={y} s={s} r={r + pendel}><Gr x={0} y={46} r={pendel * 0.5}><Eb name="anhaenger" x={-6} r={7 + pendel * 0.6} s={0.72} /></Gr><Gr x={0} y={48} r={90 - 9 + pendel * 0.35}><Eb name="schluessel" s={0.94} /></Gr><Eb name="ring" x={0} y={24} /></Gr>;

// ---------- Esszimmer ----------
export const TELLER = {x: 440, y: 1100} as const;
export const KERZE = {x: 26, y: 826} as const;
export const AUTO_LICHT: P2[] = [[715, 821], [789, 821]];
export const TISCH = {hinten: 1010, vorn: 1190, grossHinten: 960, grossVorn: 1215} as const;
const TX = 440;
/** Ort auf der Tischplatte, wenn der Tisch um g gewachsen ist */
export const tischPunkt = ([x, y]: P2, g: number): P2 => [TX + (x - TX) * (1 + 0.42 * Math.max(0, g)), mix(1010, 960, g) + (y - 1010) * mix(1, 255 / 180, g)];
export type Kam = {zx: number; zy: number; bx: number; by: number; z: number};
export const FRAME0: Kam = {zx: 540, zy: 960, bx: 540, by: 960, z: 1};
/** Lage einer Tiefe d (1 = Figur und Tisch, unter 1 = weiter hinten) unter derselben Kamera. Bei z 1 ohne Schwenk liegt alles wie gemalt */
export const Tiefe: React.FC<{kam?: Kam; d?: number; children: React.ReactNode}> = ({kam = FRAME0, d = 1, children}) => <Gr x={kam.zx + (kam.bx - kam.zx) * d - kam.zx * (1 + (kam.z - 1) * d)} y={kam.zy + (kam.by - kam.zy) * d - kam.zy * (1 + (kam.z - 1) * d)} s={1 + (kam.z - 1) * d}>{children}</Gr>;
const SCH: {n: Name; x: number; y: number; dampf?: P2}[] = [{n: 'braten', x: 134, y: 1090, dampf: [150, 960]}, {n: 'kloesse', x: 700, y: 1060, dampf: [700, 930]}, {n: 'rotkohl', x: 902, y: 1058, dampf: [900, 936]}, {n: 'sosse', x: 322, y: 1052}, {n: 'bohnen', x: 94, y: 1166}];
export const Dampf: React.FC<{x: number; y: number; s?: number; f: number; h?: number; k?: number}> = ({x, y, s = 1, f, h = 300, k = 0}) => { const w = 220 * s, o = modu(-f * 2.1 * s + k * 170, 720 * s);
  return <div style={{position: 'absolute', left: x - w / 2, top: y - h * s, width: w, height: h * s, overflow: 'hidden', maskImage: 'linear-gradient(to top, transparent 0%, #000 22%, #000 40%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to top, transparent 0%, #000 22%, #000 40%, transparent 100%)'}}>
    {[0, 1].map((i) => <Img key={i} src={bildUrl('dampf')} style={{position: 'absolute', left: 0, top: o - 720 * s + i * 720 * s, width: w, height: 720 * s, maxWidth: 'none'}} />)}</div>; };
export const Schuessel: React.FC<{nr: 0 | 1 | 2 | 3 | 4; land?: number; g?: number; f?: number; dampf?: number}> = ({nr, land = 1, g = 0, f = 0, dampf = 1}) => {
  if (land <= 0) return null; const S = SCH[nr], [x, y] = tischPunkt([S.x, S.y], g), t = c01(land), fall = t < 0.7 ? 1 - (t / 0.7) ** 2 : 0, st = t >= 0.7 ? Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.045 : 0, m = 1 + 0.42 * Math.max(0, g);
  return <Gr><Eb name={S.n} x={x - S.x} y={y - S.y - fall * 90} s={m} sx={1 + st} sy={1 - st} ax={S.x} ay={S.y} />{S.dampf && dampf > 0 && t >= 1 && <Dampf x={x + (S.dampf[0] - S.x) * m} y={y + (S.dampf[1] - S.y) * m} s={0.62 * m} f={f} k={nr} h={330 * dampf} />}</Gr>;
};
export const Kloss: React.FC<{x: number; y: number; s?: number; sy?: number}> = ({x, y, s = 1, sy = 1}) => <Eb name="kloss" x={x} y={y} s={s} sy={sy} />;
export const Kelle: React.FC<{x: number; y: number; r?: number; s?: number; kloss?: boolean}> = ({x, y, r = 0, s = 1, kloss}) => <Gr x={x} y={y} r={r} s={s}><Eb name="kelle" />{kloss && <Eb name="kloss" y={-26} s={1.35} />}<Eb name="kelle_vorn" /></Gr>;
export const Flamme: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => { const w = Math.sin(f / 5) * 1.6 + Math.sin(f / 2.7) * 0.8, h = 36 + Math.sin(f / 3.4) * 2.4;
  return <Sv><g transform={`translate(${x} ${y}) scale(${s})`}><path d={`M 0 4 C -13 0 -11 -15 ${n2(w * 0.6 - 2)} ${n2(-h)} C ${n2(w * 0.6 + 9)} ${n2(-h * 0.52)} 12 -4 0 4 Z`} fill={PAP} stroke={TU} strokeWidth={3} strokeLinejoin="round" /><path d={`M 0 0 C -4 -4 -3 -10 ${n2(w * 0.3)} -15 C 4 -9 4 -3 0 0 Z`} fill={GR} /></g></Sv>; };
export type Gross = {tisch?: number; teller?: number; lehne?: number; lampe?: number};
export type EsszimmerProps = {f?: number; kam?: Kam; tag?: number; auto?: boolean; blinker?: number; gross?: number | Gross; schuesseln?: number; teller?: boolean; voll?: boolean; gabel?: number; messer?: boolean; haken?: boolean; dampf?: number; tiefe?: number; offen?: boolean; hinten?: React.ReactNode; hinterTisch?: React.ReactNode; unter?: React.ReactNode; figur?: React.ReactNode; tisch?: React.ReactNode; vorn?: React.ReactNode};
export const Esszimmer: React.FC<EsszimmerProps> = ({f: f0, kam = FRAME0, tag = 0, auto = true, blinker = 0, gross = 0, schuesseln = 5, teller = true, voll = true, gabel = 0, messer = false, haken = true, dampf = 1, tiefe = 1, offen, hinten, hinterTisch, unter, figur, tisch, vorn}) => {
  const fr = useCurrentFrame(), f = f0 ?? fr, G = typeof gross === 'number' ? {tisch: gross, teller: gross, lehne: gross, lampe: gross} : gross, gt = G.tisch ?? 0, gT = G.teller ?? 0, gl = G.lehne ?? 0, gL = G.lampe ?? 0, d = (v: number) => 1 - (1 - v) * tiefe;
  const [tx, ty] = tischPunkt([TELLER.x, TELLER.y], gt), sT = 1 + 0.7 * gT, py = mix(1, 255 / 180, gt), px = 1 + 0.42 * Math.max(0, gt), hin = mix(1010, 960, gt), besteck = (x: number, y: number): P2 => { const [, b] = tischPunkt([x, y], gt); return [tx + (x - TELLER.x) * sT, b]; };
  const [gx, gy] = besteck(232, 1106), [mx, my] = besteck(646, 1106), K = tischPunkt([26, 1040], gt), ZW = tischPunkt([1060, 1150], gt), GL = tischPunkt([1008, 1148], gt);
  return <Fuell bg={PAP} offen={offen}>
    <Tiefe kam={kam} d={d(0.67)}><Gr s={1.13} ax={725} ay={755}><Eb name="fenster_nacht" />{tag > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: `polygon(600px 590px, ${600 + 300 * tag}px 590px, ${560 + 300 * tag}px 920px, 560px 920px)`}}><Eb name="fenster_tag" /></div>}{auto && <Eb name="fenster_auto" />}
      {blinker > 0 && <Sv>{AUTO_LICHT.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><ellipse rx={8.5 + 9 * blinker} ry={7 + 8 * blinker} fill={GR} /><ellipse rx={8.5 + 4 * blinker} ry={7 + 4 * blinker} fill="#C9C3B7" /><ellipse rx={8.5} ry={7} fill={PAP} /></g>)}</Sv>}</Gr></Tiefe>
    <Tiefe kam={kam} d={d(0.7)}><WandLoch /><Eb name="fenster" /><Eb name="anrichte" />{haken && <Eb name="haken" />}{hinten}</Tiefe>
    <Tiefe kam={kam} d={d(0.92)}><Eb name="lehne" s={0.62 + 0.38 * gl} ax={430} ay={1060} x={(470 - 430) * gl} /></Tiefe>
    <Tiefe kam={kam} d={d(1.12)}><Eb name="lampe" y={-520 * gL} /></Tiefe>
    <Tiefe kam={kam}>{hinterTisch}
      <Eb name="platte" sx={px} sy={py} ax={TX} ay={1010} y={hin - 1010} /><Eb name="tuch" sx={px} ax={TX} ay={1190} y={hin + 180 * py - 1190} />{unter}{figur}
      <Eb name="kerze" s={px} ax={26} ay={1040} x={K[0] - 26} y={K[1] - 1040} /><Flamme x={K[0]} y={K[1] - (1040 - KERZE.y) * px} f={f} s={px} />
      {([0, 3, 1, 2] as const).map((nr) => <Schuessel key={nr} nr={nr} g={gt} f={f} dampf={dampf} land={c01(schuesseln - [0, 1, 2, 3, 4][nr])} />)}
      {teller && <Eb name="teller" s={sT} ax={500} ay={1100} x={tx - 500} y={ty - 1100} />}{teller && voll && <Eb name="essen" s={sT} ax={500} ay={1100} x={tx - 500} y={ty - 1100} />}
      {teller && voll && dampf > 0 && <Dampf x={tx} y={ty - 48 * sT} s={0.8 * sT} f={f} k={2.4} h={280 * dampf} />}
      <Eb name="gabel" x={gx} y={gy} r={gabel} s={sT} />{messer && <Eb name="messer" x={mx} y={my} s={sT} />}
      <Schuessel nr={4} g={gt} f={f} land={c01(schuesseln - 4)} /><Eb name="glas" s={px} ax={1008} ay={1148} x={GL[0] - 1008} y={GL[1] - 1148} /><Eb name="zweig" s={px} ax={1060} ay={1150} x={ZW[0] - 1060} y={ZW[1] - 1150} />{tisch}</Tiefe>
    {vorn}
  </Fuell>;
};
// Wand mit Fensteröffnung, damit der Hof dahinter eine eigene Tiefe haben kann
const WandLoch: React.FC = () => <div style={{position: 'absolute', left: 0, top: 0, width: 1, height: 1, clipPath: 'path(evenodd, "M -400 -400 H 1500 V 1500 H -400 Z M 618 608 H 832 V 902 H 618 Z")'}}><Eb name="wand" /></div>;

// ---------- Zündung und Flut ----------
export const Zuendung: React.FC<{dreh?: number; steckt?: number; f?: number; pendel?: number}> = ({dreh = 0, steckt = 1, pendel = 0}) => { const w = 90 * dreh, c = Math.cos((w + 90) * Math.PI / 180), s = Math.sin((w + 90) * Math.PI / 180), e = 1 + 0.5 * (1 - steckt);
  return <Fuell bg={PAP}><Eb name="zuendung" /><Gr x={330} y={1060}><Eb name="kern" r={w} s={1.02} />{steckt > 0 && <Gr x={(1 - steckt) * -190} y={(1 - steckt) * 230} s={e}><Gr x={104 * c} y={104 * s} r={pendel}><Eb name="anhaenger" y={38} s={0.95} /></Gr><Eb name="steckt" r={w} /><Gr x={104 * c} y={104 * s + 16} r={pendel}><Eb name="ring" sx={0.55} /></Gr></Gr>}</Gr></Fuell>; };
export const FLUT_BILDER = 30;
export const Flut: React.FC<{wert: number; hell: React.ReactNode; nacht: React.ReactNode}> = ({wert, hell, nacht}) => {
  if (wert <= 0) return <>{hell}</>; if (wert >= 1) return <>{nacht}</>;
  const k = String(Math.round(c01(wert) * (FLUT_BILDER - 1))).padStart(2, '0'), m = `url(${bildUrl('flutmaske-' + k)})`;
  return <Fuell>{hell}<AbsoluteFill style={{maskImage: m, WebkitMaskImage: m, maskSize: '100% 100%', WebkitMaskSize: '100% 100%'}}>{nacht}</AbsoluteFill><Img src={bildUrl('flutmaske-' + k)} style={{position: 'absolute', width: 1, height: 1, opacity: 0}} /><Img src={bildUrl('flut-' + k)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} /></Fuell>;
};

// ---------- Hof bei Nacht ----------
export const TUER_VOLL = 3.6;
export const NachtLavur: React.FC = () => <Fuell bg={TU}><Eb name="nachtgrund" /></Fuell>;
export const RaumInTuer: React.FC<{children: React.ReactNode}> = ({children}) => { const s = 1 / TUER_VOLL; return <Gr x={-540 * s} y={-960 * s} s={s}><div style={{position: 'absolute', left: 0, top: -320, width: 1080, height: 2560}}><div style={{position: 'absolute', left: 0, top: 320, width: 1080, height: 1920}}>{children}</div></div></Gr>; };
export type HofProps = {x?: number; y?: number; z?: number; f?: number; mutter?: React.ReactNode; raum?: React.ReactNode; licht?: number; baeume?: boolean; schnee?: number; fahrt?: number; weg?: number; nurHaus?: boolean; himmel?: boolean};
export const Hof: React.FC<HofProps> = ({x = 540, y = 640, z = 1, f, mutter, raum, licht = 1, baeume = true, schnee = 1, fahrt = 0, weg = 0, nurHaus, himmel = true}) => { const h = y - 44 * z;
  return <>{himmel && <Eb name="himmel" y={h - 900} />}<Gr x={x} y={h + 8} s={0.55 + 0.3 * z}><Eb name="waldrand" /></Gr>{!nurHaus && <Eb name="boden" x={x - 540} y={h} />}{schnee > 0 && <Schnee f={f} tiefen={[0]} menge={schnee} fahrt={fahrt} weg={weg} k="hi" />}
    <Gr x={x} y={y} s={z}><Eb name="haus" /><div style={{position: 'absolute', left: -150, top: -310, width: 300, height: 620, overflow: 'hidden', background: PAP}}><div style={{position: 'absolute', left: 150, top: 310}}><Eb name="tuer_licht" />{raum}</div></div>
      <Eb name="haustuer" /><div style={{position: 'absolute', left: 0, top: 0, clipPath: `polygon(-900px 324px, 900px 324px, 900px ${326 + 1180 * licht}px, -900px ${326 + 1180 * licht}px)`, width: 1, height: 1}}><Eb name="lichtbahn" /></div>
      <div style={{position: 'absolute', left: -150, top: -310, width: 300, height: 640, overflow: 'hidden'}}><div style={{position: 'absolute', left: 150, top: 310}}><svg width={1} height={1} style={{position: 'absolute', overflow: 'visible'}}>{mutter}</svg></div></div>
      {baeume && <><Eb name="tanne" x={-1080} y={440} s={2.2} /><Eb name="kahlbaum" x={830} y={520} s={2.4} /></>}</Gr>
    {schnee > 0 && <Schnee f={f} tiefen={[1, 2]} menge={schnee} fahrt={fahrt} weg={weg} k="vo" />}</>; };

// ---------- Auto von vorn ----------
export const LenkradG: React.FC<{dreh?: number}> = ({dreh = 0}) => { const [l, t, w, h] = LAGE.lenkrad; return <g transform={`rotate(${dreh} 0 -150)`}><image href={bildUrl('lenkrad')} x={l} y={t} width={w} height={h} /></g>; };
export type AutoVornProps = {f?: number; tuerX?: number; tuerY?: number; tuerZ?: number; mutterTuer?: React.ReactNode; fahrer?: React.ReactNode; spiegel?: number; mutter?: React.ReactNode; wandern?: number; streif?: number | null; schnee?: number; fahrt?: number; weg?: number; innen?: number; rahmen?: number};
export const AutoVorn: React.FC<AutoVornProps> = ({f: f0, tuerX = 390, tuerY = 596, tuerZ = 0.17, mutterTuer, fahrer, spiegel = 0, mutter, wandern = 0, streif = null, schnee = 1, fahrt = 1, weg = 0, innen = 1, rahmen = 1}) => { const fr = useCurrentFrame(), f = f0 ?? fr, ky = -80 + 1420 * spiegel;
  return <Fuell bg={TU}><div style={{position: 'absolute', left: 236, top: 526, width: 308, height: 128, overflow: 'hidden'}}><div style={{position: 'absolute', left: -236, top: -526, width: 1080, height: 1920}}><Hof x={tuerX} y={tuerY} z={tuerZ} f={f} baeume={false} schnee={0} mutter={mutterTuer} /></div></div>
    <Eb name="auto_innen" s={innen} ax={390} ay={590} />{fahrer}
    {streif !== null && <Eb name="lichtstreif" y={-620 + 2000 * streif} />}
    {spiegel > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: spiegel >= 1 ? undefined : `polygon(0 0, 1080px 0, 1080px ${ky - 60}px, 900px ${ky}px, 540px ${ky + 28}px, 180px ${ky + 8}px, 0 ${ky - 42}px)`}}><Gr x={wandern}><Sv>{mutter}</Sv><Eb name="spiegelung" /><Dampf x={174} y={842} s={0.42} f={f} h={300} k={1} /></Gr></div>}
    <Eb name="auto_vorn" s={rahmen} ax={540} ay={720} />{schnee > 0 && <Schnee f={f} menge={schnee * 0.8} fahrt={fahrt} weg={weg} k="av" />}</Fuell>; };

// ---------- Rückbank ----------
export type RueckbankProps = {f?: number; tuerX?: number; tuerY?: number; tuerZ?: number; mutter?: React.ReactNode; junge?: React.ReactNode; stuetzen?: boolean; fahrt?: number; weg?: number; schieb?: {hinten?: number; vorn?: number}};
export const Rueckbank: React.FC<RueckbankProps> = ({f, tuerX = 680, tuerY = 640, tuerZ = 0.371, mutter, junge, stuetzen = true, fahrt = 0, weg = 0, schieb = {}}) => <Fuell bg={TU}>
  <div style={{position: 'absolute', left: 120, top: 440, width: 840, height: 460, overflow: 'hidden'}}><div style={{position: 'absolute', left: -120, top: -440, width: 1080, height: 1920}}><Hof x={tuerX} y={tuerY} z={tuerZ} f={f} baeume={false} mutter={mutter} fahrt={fahrt} weg={weg} schnee={0.8} /></div></div>
  <Gr x={schieb.hinten ?? 0}><Eb name="scheibe_hinten" /><Eb name="rueck_hinten" />{junge}</Gr>{stuetzen && <Gr x={schieb.vorn ?? 0}><Eb name="rueck_vorn" /></Gr>}</Fuell>;

// ---------- Rückspiegel ----------
export type RueckspiegelProps = {x?: number; y?: number; s?: number; kipp?: number; tuerWeg?: number; tuerZ?: number; mutter?: React.ReactNode; augen?: React.ReactNode; f?: number; fahrt?: number; weg?: number; schnee?: number; nick?: number; arm?: boolean};
export const Rueckspiegel: React.FC<RueckspiegelProps> = ({x = 540, y = 640, s = 1, kipp = 0, tuerWeg = 0, tuerZ = 0.567, mutter, augen, f, fahrt = 0, weg = 0, schnee = 0.7, nick = 0, arm = true}) => { const g = glatt(kipp), k = mix(1, 145 / 350, g);
  return <Gr x={x} y={y + nick} s={s} r={-4 * kipp}><div style={{position: 'absolute', left: -450, top: -200, width: 900, height: 400, borderRadius: 92, overflow: 'hidden', background: TU}}><div style={{position: 'absolute', left: 450, top: 200, transform: `rotate(${4 * kipp}deg)`}}>
    <Eb name="nachtgrund" x={-540} y={-700} />
    <Gr x={350 * g + tuerWeg} s={k}><div style={{position: 'absolute', left: -384, top: -200, width: 768, height: 400, overflow: 'hidden'}}><div style={{position: 'absolute', left: -156, top: -440, width: 1080, height: 1920}}><Hof x={540} y={640} z={tuerZ} f={f} baeume={false} mutter={mutter} fahrt={fahrt} weg={weg} schnee={schnee} /></div></div>
      <Gr x={-540} y={-680}><Eb name="spiegel_innen" /></Gr></Gr>
    {augen && g > 0 && <div style={{position: 'absolute', left: -480 - 760 * (1 - g), top: -240, width: 742, height: 480, overflow: 'hidden'}}><svg width={1} height={1} style={{position: 'absolute', left: 480, top: 240, overflow: 'visible'}}>{augen}</svg><div style={{position: 'absolute', right: 0, top: 0, width: 5, height: 480, background: TU}} /></div>}</div></div><div style={{position: 'absolute', left: -520, top: arm ? -760 : -272, width: 1040, height: arm ? 1010 : 522, overflow: 'hidden'}}><div style={{position: 'absolute', left: 520, top: arm ? 760 : 272}}><Eb name="spiegel" x={-540} y={-680} /></div></div></Gr>; };

// ---------- Blick nach vorn mit Wende ----------
export type NachVornProps = {f?: number; licht?: number; wende?: number; mutter?: React.ReactNode; raum?: React.ReactNode; augen?: React.ReactNode; fahrt?: number; weg?: number; tuerZ?: number; tuerY?: number; spiegelMutter?: React.ReactNode; cockpit?: boolean; schnee?: number};
export const NachVorn: React.FC<NachVornProps> = ({f, licht = 1, wende = 0, mutter, raum, augen, fahrt = 0, weg = 0, tuerZ = 0.6, tuerY = 760, spiegelMutter, cockpit = true, schnee = 1}) => { const w = glatt(wende), pan = 2600 * (1 - w), h = tuerY - 44 * tuerZ, zug = Math.sin(Math.PI * w) * 0.9;
  return <Fuell bg={TU}><Eb name="himmel" y={h - 900} />{[-1, 0, 1].map((i) => <Gr key={i} x={540 + modu(pan * 0.8 + i * 1880, 5640) - 1880} y={h + 8} s={0.73}><Eb name="waldrand" /></Gr>)}<Eb name="boden" y={h} x={0} />
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, clipPath: licht >= 1 ? undefined : `ellipse(${900 * licht}px ${900 * licht}px at 540px ${h + 640}px)`}}>{licht > 0 && <Eb name="kegel" y={h} />}</div>
    {[{x: 60, s: 1.15, y: 60, n: 'tanne' as const}, {x: 1000, s: 0.8, y: 26, n: 'kahlbaum' as const}].map((b, i) => { const X = b.x - 2100 * w; return X > -500 ? <Eb key={i} name={b.n} x={X} y={h + b.y} s={b.s} /> : null; })}
    {pan < 2400 && <Hof x={540 + pan} y={tuerY} z={tuerZ} f={f} baeume={false} himmel={false} nurHaus mutter={mutter} raum={raum} schnee={0} />}
    {schnee > 0 && <Schnee f={f} fahrt={Math.max(fahrt, zug)} weg={weg + w * 2200} menge={schnee} k="nv" />}
    {cockpit && <Eb name="cockpit" />}<Rueckspiegel x={540} y={330} s={0.46} f={f} tuerWeg={900 * glatt(wende / 0.55)} mutter={spiegelMutter} augen={augen} kipp={0} schnee={0} /></Fuell>; };

export const Pfeil: React.FC<{x: number; y?: number; s?: number; rechts?: boolean; an?: boolean}> = ({x, y = 930, s = 1, rechts, an = true}) => <Eb name={an ? 'pfeil_an' : 'pfeil_aus'} x={x} y={y} s={s} sx={rechts ? -1 : 1} />;

// ---------- Cover ----------
export const CoverFamilie: React.FC = () => { const z = (t: string, c = TU) => <div style={{color: c}}>{t}</div>;
  return <Fuell bg={PAP}><Rueckspiegel x={540} y={1335} s={0.9} f={40} schnee={0} arm={false} mutter={<MutterTuer x={-8} y={296} s={0.53} f={8} linie={4.6} />} />
    <div style={{position: 'absolute', top: 330, width: 1080, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 10, color: GR}}>PSYCHO-FALLE #11</div>
    <div style={{position: 'absolute', left: 40, width: 1000, top: 410, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 151, lineHeight: 1.05, letterSpacing: -7}}><div style={{color: ROT, marginBottom: 26}}>DU</div>{z('BIST SCHON')}{z('FAST WEG.')}</div>
    <Sv><Ink d="M 424 580 C 480 572 580 570 664 566" size={20} color={ROT} seed="cva" /></Sv></Fuell>; };
