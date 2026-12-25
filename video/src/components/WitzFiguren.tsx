// Figuren für Paket 41 "Ich hab keine Vorurteile.": Onkel (Weihnachtsmütze, Schnauzer), Er (der Mann aus dem Witz, Bart, Wintermantel),
// die Leute für die Wand der Verdächtigen (Arzt, Koch, Bauarbeiter, Opa, Schüler) und kleine Marktbesucher.
import React from 'react';
import {noise2D} from '@remotion/noise';
import {PAP, TU, GR, P, add, mix, c01, smooth, RAD, K, Z, Fl, Teil, bild, FG, kuppel, Zuege, Ohr, Schaedel, MannHaar, Bart, hexMix, form, GESICHT} from './Realfiguren';
import type {Pt, V, Blickwinkel, Miene} from './Realfiguren';
import {DuTisch, FamHaar} from './FamilieFiguren';
import type {DuTischProps, KopfDuProps} from './FamilieFiguren';
import {Locken, Muetze} from './SpassFiguren';
import {Fm, KopfDu, KopfCousine, KopfTante, mannKopfP, onkelKopfP, jungKopfP} from './ProfiKoepfe';

const n2 = (v: number) => +v.toFixed(2);
const oh = (sn: number, vorn: boolean, w: Blickwinkel, k: string) => vorn
  ? <>{sn > 0.06 && <Ohr s={-1} w={w} k={k + 'o1'} />}{sn < -0.06 && <Ohr s={1} w={w} k={k + 'o2'} />}</>
  : <>{sn > -0.3 && <Ohr s={-1} w={w} k={k + 'o1'} />}{sn < 0.3 && <Ohr s={1} w={w} k={k + 'o2'} />}</>;
const ring = (w: Blickwinkel, y0: number, r: number, n = 19, von = -100, bis = 100): Pt[] => Array.from({length: n}, (_, i) => { const a = (mix(von, bis, i / (n - 1)) - w.dreh) * RAD; return bild([88 * r * Math.sin(a), y0 + 13 * (1 - Math.cos(a)), -10 + 106 * r * Math.cos(a)], {...w, ver: undefined}); });

// ---------- Weihnachtsmütze: Zipfel fällt zur Seite, Bommel schwingt ----------
const Zipfel: React.FC<{w: Blickwinkel; schwung: number; k: string}> = ({w, schwung, k}) => {
  const u = ring(w, -52, 1.03), o = ring(w, -90, 1.05), l = o[0], r = o[o.length - 1], sp = bild([26, -214, -40], w), s = schwung * 26;
  const knick: Pt = add(sp, [34 + s * 0.4, 6]), bo: Pt = add(r, [40 + s, 34 + Math.abs(s) * 0.2]);
  const stoff = `M ${P(l)} C ${P(add(l, [-2, -56]))} ${P(add(sp, [-78, 8]))} ${P(add(sp, [-22, -8]))} C ${P(add(sp, [18, -22]))} ${P(add(knick, [40, -6]))} ${P(add(knick, [58 + s * 0.4, 52]))} C ${P(add(knick, [70 + s * 0.6, 92]))} ${P(add(bo, [14, -50]))} ${P(add(bo, [12, -6]))} L ${P(add(bo, [-16, -4]))} C ${P(add(bo, [-20, -44]))} ${P(add(r, [14, -44]))} ${P(r)} Z`;
  const pelz = (pts: Pt[], d: number) => pts.map((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + d * (0.8 + 0.3 * noise2D('pz', i, d))]; return `Q ${P(m)} ${P(q)}`; }).slice(0, -1).join(' ');
  const oR = [...o].reverse();
  return <g>
    <Fm d={stoff} c={GR} lw={6} /><clipPath id={k + 'zc'}><path d={stoff} /></clipPath><g clipPath={`url(#${k}zc)`}><path d={`${K([add(sp, [16, -30]), add(sp, [40, 20]), add(sp, [38, 90]), add(r, [-24, 10])])} L ${P(add(r, [120, 60]))} L ${P(add(sp, [190, -40]))} Z`} fill="#6B6156" /><Z d={`${K([add(l, [22, -44]), add(sp, [-70, 40]), add(sp, [-34, 16])])}`} w={11} a={0.05} e={0.05} c="#B5AEA2" k={k + 'gl'} /></g>
    <Z d={`${K([add(sp, [-6, 6]), add(knick, [14, 30]), add(r, [6, -34])])} ${K([add(l, [16, -30]), add(sp, [-52, 44]), add(sp, [-20, 26])])} ${K([add(knick, [40, 30]), add(knick, [48, 62]), add(bo, [2, -34])])}`} w={3} a={0.5} e={0.05} m={0.3} k={k + 'f'} />
    <Teil d={`M ${P(u[0])} ${pelz(u, 9)} L ${P(add(r, [7, 0]))} ${pelz(oR, -9)} L ${P(add(l, [-7, 0]))} Z`} c={PAP} lw={5.4} off={8} />
    <Z d={Array.from({length: 34}, (_, i) => { const j = i % 17, a = o[j + 1], b = u[j + 1], v = 0.25 + 0.5 * c01(0.5 + 0.6 * noise2D('fl', i, 1)), p: Pt = [mix(a[0], b[0], v), mix(a[1], b[1], v)]; return `M ${P(p)} q 4 -5 9 1`; }).join(' ')} w={2} a={0.5} e={0.2} k={k + 'h'} />
    <Teil d={K(Array.from({length: 12}, (_, j): Pt => { const a = (j / 12) * 2 * Math.PI, d = 27 * (1 + 0.1 * noise2D('bo', j, 1)); return [bo[0] + d * Math.cos(a), bo[1] + 14 + d * Math.sin(a)]; }), true)} c={PAP} lw={5} off={7} />
    <Z d={[0, 1, 2, 3, 4].map((j) => `M ${P(add(bo, [-12 + j * 6, 6 + (j % 3) * 9]))} q 5 -5 9 2`).join(' ')} w={2} a={0.4} e={0.1} k={k + 'b'} />
  </g>;
};
// Schnauzer: zwei Hälften, die an den Mundwinkeln hängen und mitlachen
const Schnauzer: React.FC<{w: Blickwinkel; g: Miene; farbe: string; k: string}> = ({w, g, farbe, k}) => {
  const h = (s: 1 | -1) => { const m = s > 0 ? g.mf : g.mn, b = (x: number, y: number, z: number) => bild([x * s, y + m * 0.45 * c01(x / 34), z], w);
    return {f: K([b(0, 57, 108), b(12, 55, 105), b(27, 60, 94), b(38, 71, 82), b(45, 84, 74), b(35, 82, 82), b(22, 76, 93), b(9, 72, 102), b(0, 70, 105)], true), z: [0.2, 0.4, 0.6, 0.8].map((q) => K([b(mix(3, 14, q), 58, 106), b(mix(10, 30, q), mix(67, 65, q), 97), b(mix(18, 41, q), mix(74, 80, q), mix(92, 77, q))])).join(' ')}; };
  const l = h(-1), r = h(1), sn = Math.sin(w.dreh * RAD), q = sn > 0 ? [r, l] : [l, r];
  return <g>{q.map((x, i) => <g key={i}><Teil d={x.f} c={farbe} lw={4.4} off={5} /><Z d={x.z} w={2} a={0.4} e={0.1} k={k + i} /></g>)}</g>;
};
const schwer = form(GESICHT); void schwer; void Fl; void kuppel;
const RUND = (v: V): V => { const [x, y, z] = v; return [x * (1 + 0.13 * smooth((y - 16) / 60)), y > 60 ? y * 1.02 : y, z + 2 * c01((z - 96) / 14)]; };
const GRAUBART = hexMix(GR, PAP, 0.55);
const onkelKopf = (hut: 'zipfel' | 'kappe'): React.FC<KopfDuProps> => ({g, dreh, nick, blick, blink = 0, sprich = 0, schwung = 0, detail = 0, k}) => {
  const w: Blickwinkel = {dreh: dreh + g.dreh, nick: nick + g.nick, ver: RUND}, sn = Math.sin(w.dreh * RAD);
  return <g>
    {oh(sn, false, w, k)}
    <Schaedel F={FG} w={w} glatt={0.35} k={k + 'sch'} off={11} />
    <Zuege w={w} g={g} blickG={[blick[0] * 45 - w.dreh, blick[1] * 30 - w.nick]} blink={blink} sprich={sprich} brauen={1.7} falten={0.9} detail={detail} k={k + 'z'} />
    <Schnauzer w={w} g={g} farbe={GRAUBART} k={k + 's'} />
    {hut === 'zipfel' ? <Zipfel w={w} schwung={schwung} k={k + 'h'} /> : <Muetze w={w} schwung={schwung} k={k + 'h'} />}
    {/* graue Schläfen unter dem Hut */}
    <Z d={([-1, 1] as const).flatMap((s) => (sn * s > 0.35 ? [] : [0, 1, 2, 3, 4, 5, 6].map((i) => { const p = bild([(67 + i * 2.2) * s, -36 + (i % 3) * 12, 32 - i * 7], w); return `M ${P(p)} L ${P(add(p, [s * 2, 14]))}`; }))).join(' ')} w={3.4} a={0.8} e={0.05} m={0.2} c={'#6B6156'} k={k + 'gs'} />
    {oh(sn, true, w, k)}
  </g>;
};
const KOPF_ONKEL = onkelKopfP(Zipfel), KOPF_OPA = onkelKopfP(Muetze);
export const Onkel: React.FC<DuTischProps> = (p) => <DuTisch alter={0} farbe="#7A7266" {...p} Kopf={KOPF_ONKEL} k={p.k ?? 'on'} />;

// ---------- Er: der Mann aus dem Witz ----------
type Auf = 'ohne' | 'helm' | 'koch';
const Helm: React.FC<{w: Blickwinkel; k: string}> = ({w, k}) => { const o = ring(w, -66, 1.08), l = o[0], r = o[o.length - 1], ob = bild([0, -166, -20], w), dom = kuppel(l, r, ob, 0.92), sch = ring(w, -62, 1.3, 11, -44, 44); return <g>
  <Teil d={`M ${P(l)} L ${K(dom).slice(2)} L ${P(r)} L ${K([...o].reverse()).slice(2)} Z`} c="#CFC6B5" lw={6} off={11} />
  <Z d={[-0.35, 0, 0.35].map((q) => K([[mix(l[0], r[0], 0.5 + q * 0.7), o[9][1] - 6], [mix(l[0], r[0], 0.5 + q * 0.56), mix(o[9][1], ob[1], 0.6)], [mix(l[0], r[0], 0.5 + q * 0.3), ob[1] + 14]])).join(' ')} w={4} a={0.5} e={0.2} k={k + 'r'} />
  <Teil d={`${K(o.slice(4, 15))} L ${K([...sch].reverse()).slice(2)} Z`} c="#CFC6B5" lw={5} off={6} /></g>; };
const KochHut: React.FC<{w: Blickwinkel; schwung: number; k: string}> = ({w, schwung, k}) => { const u = ring(w, -58, 1.03), o = ring(w, -106, 1.03), l = o[0], r = o[o.length - 1], s = schwung * 8, hb = l[1] - 116; return <g>
  <Teil d={`M ${P(add(l, [6, 6]))} C ${P(add(l, [-60, -30]))} ${P([l[0] - 50 + s, hb + 10])} ${P([l[0] + 26 + s, hb])} C ${P([l[0] + 56 + s, hb - 46])} ${P([r[0] - 60 + s, hb - 50])} ${P([r[0] - 26 + s, hb])} C ${P([r[0] + 54 + s, hb + 6])} ${P(add(r, [60, -30]))} ${P(add(r, [-6, 6]))} Z`} lw={6} off={11} />
  <Z d={[0.25, 0.45, 0.65, 0.8].map((q) => K([[mix(l[0], r[0], q), l[1] - 2], [mix(l[0], r[0], q) + (q - 0.5) * 20, l[1] - 44], [mix(l[0], r[0], q) + (q - 0.5) * 40, l[1] - 76]])).join(' ')} w={2.6} a={0.6} e={0.05} m={0.2} k={k + 'f'} />
  <Teil d={`${K(o)} L ${K([...u].reverse()).slice(2)} Z`} lw={5.4} off={8} /></g>; };
const Brille: React.FC<{w: Blickwinkel}> = ({w}) => { const gl = (s: number) => K(Array.from({length: 12}, (_, j): Pt => { const a = (j / 12) * 2 * Math.PI; return bild([33.5 * s + 25 * Math.cos(a), 3 + 21 * Math.sin(a), 92 - 5 * Math.abs(Math.cos(a))], w); }), true); return <path d={`${gl(-1)} ${gl(1)} M ${P(bild([-9, 0, 97], w))} L ${P(bild([9, 0, 97], w))} M ${P(bild([58, -1, 84], w))} L ${P(bild([76, -6, 8], w))} M ${P(bild([-58, -1, 84], w))} L ${P(bild([-76, -6, 8], w))}`} fill="none" stroke={TU} strokeWidth={5.4} />; };
const mannKopf = (auf: Auf, form2?: (v: V) => V, bart: 'voll' | 'schnauz' | 'glatt' = 'voll', brille = false): React.FC<KopfDuProps> => ({g, dreh, nick, blick, blink = 0, sprich = 0, schwung = 0, detail = 0, k}) => {
  const w: Blickwinkel = {dreh: dreh + g.dreh, nick: nick + g.nick, ver: form2}, sn = Math.sin(w.dreh * RAD);
  return <g>
    {oh(sn, false, w, k)}
    <Schaedel F={FG} w={w} jung glatt={0.4} k={k + 'sch'} off={10} />
    {bart === 'voll' && <Bart w={w} g={g} sprich={sprich} k={k + 'b'} />}
    <Zuege w={w} g={g} blickG={[blick[0] * 45 - w.dreh, blick[1] * 30 - w.nick]} blink={blink} sprich={sprich} bart={bart === 'voll'} jung gross={1.17} brauen={1.2} glatt={0.3} detail={detail} k={k + 'z'} />
    {bart === 'schnauz' && <Schnauzer w={w} g={g} farbe="#3B352E" k={k + 'sn'} />}
    <MannHaar w={w} k={k + 'h'} />
    {brille && <Brille w={w} />}
    {auf === 'helm' && <Helm w={w} k={k + 'he'} />}{auf === 'koch' && <KochHut w={w} schwung={schwung} k={k + 'ko'} />}
    {oh(sn, true, w, k)}
  </g>;
};
const KOPF_ER = mannKopfP({}), BREIT = (v: V): V => [v[0] * (1 + 0.08 * smooth((v[1] - 20) / 50)), v[1], v[2]], SCHMAL = (v: V): V => [v[0] * 0.95, v[1] * 1.02, v[2]];
const KOPF_HELM = mannKopfP({platt: true, bau: {kiefer: 1.1, wange: 1.03}}, Helm), KOPF_KOCH = mannKopfP({platt: true, bart: 'schnauz', bau: {kiefer: 1.08}}, KochHut), KOPF_ARZT = mannKopfP({bart: 'glatt', brille: true, bau: {kiefer: 0.94, nase: 1}});
export const Du41: React.FC<DuTischProps> = (p) => <DuTisch alter={0.42} hoodie {...p} Kopf={KopfDu} k={p.k ?? 'du'} />;
export const Cousine: React.FC<DuTischProps> = (p) => <DuTisch alter={0.6} hoodie farbe="#C6BBA8" {...p} Kopf={KopfCousine} k={p.k ?? 'co'} />;
const KOPF_LEHRER = mannKopfP({bart: 'schnauz', bau: {lang: 1.03, nase: 1.12}}), KOPF_NACHBAR = mannKopfP({bart: 'glatt', grau: 0.4, bau: {kiefer: 1.08}}), KOPF_BRUDER = jungKopfP(Locken, {kiefer: 1.06, bart: 0.5} as never);
const KOPF_PROF = mannKopfP({brille: true, grau: 0.62, bau: {kiefer: 0.98}});
const KOPF_LOCKEN = jungKopfP(Locken, {braue: 1.1}), KOPF_BEANIE = jungKopfP(Muetze, {nase: 1.1});
const Perlen: React.FC<{tisch: number}> = ({tisch}) => <g>{Array.from({length: 11}, (_, i) => { const a = (i / 10) * Math.PI; return <circle key={i} cx={-62 * Math.cos(a)} cy={-tisch + 158 + 44 * Math.sin(a)} r={7.5} fill="#FFFDF7" stroke={TU} strokeWidth={3.4} />; })}</g>;
export const Tante: React.FC<DuTischProps> = (p) => <DuTisch alter={0.36} farbe="#A2978A" {...p} Kopf={KopfTante} zwischen={<Perlen tisch={p.tisch ?? 430} />} k={p.k ?? 'ta'} />;
// Schal liegt über dem Kragen, Ursprung wie zwischen: Mitte der Tischkante
const Schal: React.FC<{tisch: number; s?: number; schwung?: number; c?: string}> = ({tisch, schwung = 0, c = '#CFC6B5'}) => { const y = -tisch + 150; return <g>
  <Teil d={K([[40, y + 26], [66, y + 40], [70 + schwung * 4, y + 150], [76 + schwung * 8, y + 232], [16 + schwung * 8, y + 238], [14 + schwung * 4, y + 150], [6, y + 50]], true)} c={c} lw={5.4} off={8} />
  <path d={[0, 1, 2, 3, 4, 5].map((i) => `M ${n2(20 + i * 10 + schwung * 8)} ${y + 236} l ${n2(schwung * 2)} 22`).join(' ')} stroke={TU} strokeWidth={4} strokeLinecap="round" />
  <path d={`M ${n2(15 + schwung * 6)} ${y + 186} L ${n2(74 + schwung * 6)} ${y + 181} M ${n2(15 + schwung * 7)} ${y + 206} L ${n2(75 + schwung * 7)} ${y + 201}`} stroke={GR} strokeWidth={8} />
  <Teil d={K([[-92, y - 26], [-50, y + 6], [0, y + 14], [52, y + 4], [92, y - 28], [100, y + 6], [66, y + 46], [4, y + 62], [-62, y + 46], [-102, y + 6]], true)} c={c} lw={5.4} off={9} />
  <Z d={`${K([[-78, y + 6], [-30, y + 32], [30, y + 32], [80, y + 4]])} ${K([[-60, y + 28], [-10, y + 46], [40, y + 42]])}`} w={2.8} a={0.4} e={0.1} k="sl" /></g>; };
export const Er: React.FC<DuTischProps & {schal?: boolean}> = ({schal = true, zwischen, ...p}) => <DuTisch alter={0.12} weite={0.75} farbe="#5D564B" {...p} zwischen={<>{schal && <Schal tisch={p.tisch ?? 465} schwung={Math.sin((p.f ?? 0) / 17)} />}{zwischen}</>} Kopf={KOPF_ER} k={p.k ?? 'er'} />;

// ---------- Wand der Verdächtigen: ganz normale Leute ----------
export type WerWand = 'arzt' | 'koch' | 'bau' | 'opa' | 'schueler' | 'kumpel' | 'er' | 'prof' | 'lehrer' | 'nachbar' | 'bruder';
const Stetho: React.FC<{tisch: number}> = ({tisch}) => { const y = -tisch + 150; return <g fill="none" stroke={TU} strokeLinecap="round"><path d={`M -62 ${y - 6} C -70 ${y + 90} -30 ${y + 120} -6 ${y + 150} M 62 ${y - 6} C 74 ${y + 90} 30 ${y + 120} -6 ${y + 150} V ${y + 200} C -6 ${y + 250} 60 ${y + 250} 60 ${y + 200}`} strokeWidth={11} /><circle cx={60} cy={y + 190} r={18} fill={GR} strokeWidth={5} /></g>; };
const Rucksack: React.FC<{tisch: number}> = ({tisch}) => { const y = -tisch + 140; return <g>{[-1, 1].map((s) => <Teil key={s} d={`M ${s * 78} ${y + 26} L ${s * 112} ${y + 34} L ${s * 104} ${y + 250} L ${s * 74} ${y + 250} Z`} c="#4A453E" lw={5} off={5} />)}<path d={`M -89 ${y + 150} H 89`} stroke={TU} strokeWidth={9} /></g>; };
const Weste: React.FC<{tisch: number}> = ({tisch}) => { const y = -tisch + 150; return <g>{[-1, 1].map((s) => <path key={s} d={`M ${s * 60} ${y + 30} L ${s * 96} ${y + 22} L ${s * 100} ${y + 300} H ${s * 62} Z`} fill={PAP} stroke={TU} strokeWidth={5} strokeLinejoin="round" />)}<path d={`M -170 ${y + 190} H 170 V ${y + 226} H -170 Z`} fill={PAP} stroke={TU} strokeWidth={5} /></g>; };
export const Wand: React.FC<DuTischProps & {wer: WerWand}> = ({wer, ...p}) => { const T = p.tisch ?? 420, a = {tisch: T, ...p};
  if (wer === 'er') return <Er {...a} />;
  if (wer === 'arzt') return <DuTisch alter={0.12} weite={0.75} farbe={PAP} {...a} Kopf={KOPF_ARZT} zwischen={<><Stetho tisch={T} />{p.zwischen}</>} />;
  if (wer === 'prof') return <DuTisch alter={0.12} weite={0.75} farbe="#6B6156" {...a} Kopf={KOPF_PROF} />;
  if (wer === 'lehrer') return <DuTisch alter={0.12} weite={0.75} farbe="#B9AF9E" {...a} Kopf={KOPF_LEHRER} />;
  if (wer === 'nachbar') return <DuTisch alter={0.05} farbe="#5D564B" {...a} Kopf={KOPF_NACHBAR} />;
  if (wer === 'bruder') return <DuTisch alter={0.35} hoodie farbe="#EDE8DC" {...a} Kopf={KOPF_BRUDER} />;
  if (wer === 'koch') return <DuTisch alter={0.05} farbe="#EDE8DC" {...a} Kopf={KOPF_KOCH} />;
  if (wer === 'bau') return <DuTisch alter={0.05} farbe="#8E877C" {...a} Kopf={KOPF_HELM} zwischen={<><Weste tisch={T} />{p.zwischen}</>} />;
  if (wer === 'opa') return <DuTisch alter={0} farbe="#A79F92" {...a} Kopf={KOPF_OPA} />;
  if (wer === 'schueler') return <DuTisch alter={0.42} hoodie farbe="#D9D2C4" {...a} Kopf={KOPF_LOCKEN} zwischen={<><Rucksack tisch={T} />{p.zwischen}</>} />;
  return <DuTisch alter={0.42} hoodie farbe="#6B6156" {...a} Kopf={KOPF_BEANIE} />; };
// Der eine: schwarze Gestalt ohne Gesicht, Ursprung Schulterlinie unten Mitte
export const Schatten: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = TU}) => <path transform={`translate(${x} ${y}) scale(${s})`} fill={c} d="M -214 0 C -214 -150 -196 -196 -120 -222 C -76 -236 -44 -244 -42 -276 C -70 -300 -84 -338 -84 -384 C -96 -388 -98 -420 -84 -424 C -86 -500 -46 -532 0 -532 C 46 -532 86 -500 84 -424 C 98 -420 96 -388 84 -384 C 84 -338 70 -300 42 -276 C 44 -244 76 -236 120 -222 C 196 -196 214 -150 214 0 Z" />;

// ---------- Marktbesucher, etwa 330 hoch, Ursprung zwischen den Füßen ----------
const MANTEL = ['#6B6156', '#B9AF9E', '#4A453E', '#8E877C', '#D9D2C4', '#A79F92'];
export type MenschProps = {x: number; y: number; s?: number; art?: number; t: number; dreh?: 1 | -1; becher?: boolean; hinten?: boolean; geht?: number; k?: number; nacht?: number};
export const Mensch: React.FC<MenschProps> = ({x, y, s = 1, art = 0, t, dreh = 1, becher, hinten, geht = 0, k = 0, nacht = 0}) => {
  const ph = k * 1.7, bob = 2.4 * Math.sin(t * 2.1 + ph), sw = Math.sin(t * 7 + ph) * geht, c = hexMix(MANTEL[(art + k) % MANTEL.length], TU, nacht), lw = 5 / Math.max(0.55, s), kind = art === 5, h = kind ? 0.66 : 1, kipp = 3.4 * Math.sin(t * 1.5 + ph) + (geht ? 4 : 0), sch = hinten ? 0 : Math.max(-1, Math.min(1, 1.7 * Math.sin(t * 1.25 + ph * 2.3))), tr = becher ? Math.max(0, Math.sin(t * 1.35 + ph * 1.9)) ** 3 : 0, hop = kind && !geht ? Math.abs(Math.sin(t * 5.2 + ph)) * 26 : 0, arm = 10 * Math.sin(t * 2.3 + ph);
  const hd = hexMix(PAP, TU, nacht * 0.5), ha = ['#3B352E', '#1B1916', '#6B6156', '#C4BDB0'][(art + k * 2) % 4];
  return <g transform={`translate(${n2(x)} ${n2(y - Math.abs(sw) * 9 - hop * s)}) scale(${n2(s * h * dreh)} ${n2(s * h)})`} stroke={TU} strokeWidth={lw} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M -22 -92 L ${n2(-24 + 20 * sw)} -8 L ${n2(-40 + 20 * sw)} 2 H ${n2(-6 + 20 * sw)} L 0 -90 Z M 22 -92 L ${n2(26 - 20 * sw)} -8 L ${n2(42 - 20 * sw)} 2 H ${n2(8 - 20 * sw)} L 0 -90 Z`} fill={TU} />
    <g transform={`rotate(${n2(kipp)} 0 -90) translate(0 ${n2(bob * 0.5)})`}>
      <path d={art % 2 ? 'M -44 -226 C -60 -190 -66 -120 -70 -78 C -30 -68 30 -68 70 -78 C 66 -120 60 -190 44 -226 C 20 -238 -20 -238 -44 -226 Z' : 'M -48 -226 C -60 -180 -56 -130 -56 -84 C -26 -76 26 -76 56 -84 C 56 -130 60 -180 48 -226 C 20 -238 -20 -238 -48 -226 Z'} fill={c} />
      {!hinten && <path d="M 2 -216 V -82 M 12 -186 v 1 M 12 -156 v 1 M 12 -126 v 1" fill="none" strokeWidth={lw * 0.8} />}
      {hinten && <path d="M 0 -200 C 4 -160 -2 -120 0 -80" fill="none" strokeWidth={lw * 0.6} />}
      <path transform={`rotate(${n2(geht ? 26 * Math.sin(t * 7 + ph + 3) : arm)} -44 -214)`} d={`M -46 -218 C -76 -190 -78 -160 -66 -128 L -48 -134 C -54 -160 -46 -180 -38 -194 Z`} fill={c} />
      {becher && <g transform={`translate(0 ${n2(-52 * tr)}) rotate(${n2(-14 * tr)} 40 -190)`}><path d="M 46 -218 C 76 -196 82 -170 66 -154 L 26 -160 L 28 -178 L 52 -180 L 38 -196 Z" fill={c} /><path d="M 8 -184 H 34 L 30 -150 H 12 Z" fill={PAP} /><path d={`M 16 -192 c ${n2(4 * Math.sin(t * 3 + ph))} -10 -4 -16 2 -26 M 27 -192 c ${n2(4 * Math.sin(t * 3 + ph + 1))} -10 -4 -14 2 -22`} fill="none" stroke={PAP} strokeWidth={lw * 0.7} opacity={0.8} /></g>}
      {!becher && <path transform={`rotate(${n2(geht ? 26 * Math.sin(t * 7 + ph) : -arm)} 44 -214)`} d="M 46 -218 C 76 -190 78 -160 66 -128 L 48 -134 C 54 -160 46 -180 38 -194 Z" fill={c} />}
      
      <g transform={`translate(${n2(sch * 3)} ${n2(bob * 0.4)}) rotate(${n2(sch * 4 - 9 * tr)} 0 -226)`}>
        {art === 1 && <path d="M -36 -290 C -46 -250 -46 -222 -38 -200 C -10 -192 14 -192 38 -200 C 46 -222 46 -250 36 -290 Z" fill={ha} />}
        <path d="M -30 -276 C -32 -246 -16 -226 0 -226 C 16 -226 32 -246 30 -276 C 30 -304 -30 -304 -30 -276 Z" fill={hinten ? ha : hd} />
        {!hinten && <><g transform={`translate(${n2(sch * 11)} 0)`}><path d="M -11 -266 v 4 M 11 -266 v 4" strokeWidth={lw * 1.1} /><path d="M -9 -245 Q 0 -238 9 -245" fill="none" strokeWidth={lw * 0.8} /></g></>}
        {(art % 3 === 0 || kind) ? <><path d="M -35 -276 C -38 -318 -18 -330 0 -330 C 18 -330 38 -318 35 -276 C 14 -286 -14 -286 -35 -276 Z" fill={hexMix(MANTEL[(art + k + 3) % 6], TU, nacht)} /><circle cx={0} cy={-334} r={10} fill={hd} /></>
          : <path d="M -33 -270 C -40 -312 -14 -322 4 -320 C 30 -318 38 -296 33 -270 C 26 -290 10 -298 -8 -296 C -22 -294 -30 -286 -33 -270 Z" fill={ha} />}
      </g>
      <path d="M -34 -228 C -14 -214 14 -214 34 -228 L 36 -210 C 14 -196 -14 -196 -36 -210 Z" fill={hexMix(art % 2 ? PAP : '#8E877C', TU, nacht * 0.6)} />
    </g>
  </g>; };
void FamHaar; void GR;
