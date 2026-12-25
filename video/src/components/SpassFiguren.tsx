// =====================================================================================================
// SPASSFIGUREN, Paket 39 "War doch nur Spaß.": vier junge Leute an einem Tisch, alle auf dem Körper von DuTisch.
// DuJung (roter Pullover) · Er (Locken, heller Pullover) · Can (Mütze, dunkler Pullover) · Mia (Dutt, grauer Pullover)
// Props wie DuTisch. KopfAllein: nur der Kopf mit Hals, Ursprung Kopfmitte, etwa 180 breit und 300 hoch (für Sticker).
// =====================================================================================================
import React from 'react';
import {noise2D} from '@remotion/noise';
import {PAP, TU, GR, ROT, P, add, sub, mul, nrm, len, c01, mix, mixP, smooth, RAD, K, Z, Fl, Teil, bild, raum, FG, FH, YH, kuppel, rand, Zuege, Ohr, Schaedel, hexMix, Feder} from './Realfiguren';
import type {Pt, V, Blickwinkel, Miene, AusdruckReal} from './Realfiguren';
import {MIENE, mischM} from './Realfiguren';
import {DuTisch, FamHaar, KIND} from './FamilieFiguren';
import type {DuTischProps, KopfDuProps} from './FamilieFiguren';

const JUGEND = 0.3; // Anteil Kindergesicht: runder, kleinere Nase
const LOCKE = '#3B352E', DUNKEL = '#4A453E', HELL = '#D9D2C4';
const k0 = KIND(JUGEND);
// Eigene Gesichter: Er schmaler, Can breiter, Mia zierlicher
export const FORM: Record<string, (v: V) => V> = {
  du: k0,
  er: (v) => { const [x, y, z] = k0(v); return [x * (1 - 0.04 * smooth((y - 40) / 40)), y * (y > 0 ? 1.03 : 1), z + 4 * c01((z - 92) / 14)]; },
  can: (v) => { const [x, y, z] = k0(v); return [x * (1 + 0.06 * smooth((y - 30) / 40)), y, z]; },
  mia: (v) => { const [x, y, z] = k0(v); return [x * (1 - 0.09 * smooth((y - 56) / 50)), y > 0 ? y * 0.95 : y, z - 2 * c01((z - 96) / 14)]; },
};
type Wer = 'du' | 'er' | 'can' | 'mia';

// ---------- Locken: Büschel auf dem Schädel, hintere zuerst ----------
const STOPPEL = ([-1, 1] as const).flatMap((s) => Array.from({length: 26}, (_, i): {v: V; s: 1 | -1} => ({s, v: [(77 + 5 * c01(i / 26)) * s, -44 + (i % 6) * 9 + 3 * noise2D('st', i, s), 10 - Math.floor(i / 6) * 12]})));
const LOCKEN: {v: V; r: number}[] = (() => {
  const l: {v: V; r: number}[] = [];
  const reihen: [number, number, number][] = [[-8, 11, 0.5], [16, 11, 0], [38, 9, 0.5], [60, 6, 0], [84, 1, 0]]; // Höhe über der Schläfe in Grad, Anzahl, Versatz
  reihen.forEach(([hoch, n, ver], r) => { for (let i = 0; i < n; i++) {
    const a = ((i + ver) / n) * 2 * Math.PI, h = hoch * RAD + 0.08 * noise2D('lh', r, i), c = Math.cos(h);
    const x = 74 * Math.sin(a) * c, z = -12 + 84 * Math.cos(a) * c, y = -52 - 82 * Math.sin(h);
    if (z > 4 && y > -66) continue; // Stirn und Augen frei
    l.push({v: [x, y, z], r: 25 + 5 * noise2D('lr', r, i)});
  } });
  for (const [x, y] of [[-52, -72], [-31, -80], [-8, -76], [16, -82], [38, -76], [57, -66]] as Pt[]) l.push({v: [x, y, 92 - Math.abs(x) * 0.62], r: 19 + 4 * noise2D('lp', x, y)}); // fallen in die Stirn
  return l;
})();
export const Locken: React.FC<{w: Blickwinkel; schwung: number; k: string}> = ({w, schwung, k}) => {
  const q = LOCKEN.map((l, i) => { const [x, y, z] = raum(l.v, w); return {x: x + schwung * 7 * c01((-y - 60) / 80), y, z, r: l.r, i}; }).filter((l) => l.z > -70).sort((a, b) => a.z - b.z);
  // Büschel: leicht unrunder Kreis
  const form = (l: {x: number; y: number; r: number; i: number}, r: number) => K(Array.from({length: 9}, (_, j): Pt => { const a = (j / 9) * 2 * Math.PI, d = r * (1 + 0.09 * noise2D('lf', l.i, j)); return [l.x + d * Math.cos(a), l.y + d * Math.sin(a) * 0.94]; }), true);
  const wirbel = (l: {x: number; y: number; r: number; i: number}) => { const s = l.i % 2 ? 1 : -1, o = l.i * 1.7; return K([0, 1, 2, 3, 4, 5, 6, 7].map((j): Pt => { const a = o + s * j * 0.72, d = l.r * (0.84 - j * 0.1); return [l.x + d * Math.cos(a), l.y + d * Math.sin(a) * 0.94]; })); };
  const mitte = K([[-70, -60], [-60, -110], [0, -128], [60, -110], [70, -60], [40, -84], [0, -90], [-40, -84]].map(([x, y]): Pt => bild([x, y, 10], w)), true);
  return <g>
    <Z d={STOPPEL.filter((o) => Math.sin(w.dreh * RAD) * o.s < 0.12).map((o) => { const p = bild(o.v, w); return `M ${P(p)} L ${P(add(p, [o.s * 1.5, 9]))}`; }).join(' ')} w={3} a={0.8} e={0.1} m={0.2} k={k + 'sp'} />
    <path d={q.map((l) => form(l, l.r)).join(' ')} fill={TU} stroke={TU} strokeWidth={9} strokeLinejoin="round" />
    <Fl d={mitte} c={LOCKE} />
    {q.map((l) => <g key={l.i}><path d={form(l, l.r)} fill={LOCKE} stroke={TU} strokeWidth={3} /></g>)}
    <Z d={q.filter((l) => l.z > -20).map(wirbel).join(' ')} w={2.3} a={0.2} e={0.2} c={'#8E877C'} k={k + 'w'} />
  </g>;
};

// ---------- Mütze: Umschlag als Ring um den Kopf, darüber die Kuppe ----------
const MUETZE = hexMix(GR, PAP, 0.25);
export const Muetze: React.FC<{w: Blickwinkel; schwung: number; k: string}> = ({w, k}) => {
  const ring = (y0: number, r: number, von = -100, bis = 100, n = 17): Pt[] => Array.from({length: n}, (_, i) => { const a = (mix(von, bis, i / (n - 1)) - w.dreh) * RAD; return bild([88 * r * Math.sin(a), y0 + 13 * (1 - Math.cos(a)), -10 + 106 * r * Math.cos(a)], {...w, ver: undefined}); });
  const u = ring(-46, 1), o = ring(-92, 1.02), l = o[0], r = o[o.length - 1], oben = bild([-6, -172, -34], w);
  const dom = kuppel([l[0] + 3, l[1] + 4], [r[0] - 3, r[1] + 4], oben, 0.86);
  const rippe = (a: number) => { const i = Math.round(((a + 1) / 2) * 16), p = o[i], q: Pt = [mix(p[0], oben[0], 0.5) + (p[0] - oben[0]) * 0.28, mix(p[1], oben[1], 0.56)]; return K([p, q, [mix(p[0], oben[0], 0.72), oben[1] + 9 + 14 * a * a]]); };
  return <g>
    <Teil d={`M ${P(o[0])} L ${K([[o[0][0] + 3, o[0][1] + 2], ...dom, [r[0] - 3, r[1] + 2]]).slice(2)} L ${K([...o].reverse()).slice(2)} Z`} c={MUETZE} lw={6} off={11} />
    <Z d={[-0.8, -0.55, -0.3, -0.05, 0.2, 0.45, 0.7].map(rippe).join(' ')} w={2.2} a={0.3} e={0.05} m={0.3} k={k + 'r'} />
    <Teil d={`${K(o)} L ${K([...u].reverse()).slice(2)} Z`} c={MUETZE} lw={5.4} off={8} />
    <Z d={o.slice(1, -1).flatMap((p, i) => { const q = u[i + 1]; const p2 = o[i + 2], q2 = u[i + 2]; return [`M ${P(mixP(p, q, 0.1))} L ${P(mixP(p, q, 0.9))}`, ...(p2 ? [`M ${P(mixP(mixP(p, p2, 0.5), mixP(q, q2, 0.5), 0.1))} L ${P(mixP(mixP(p, p2, 0.5), mixP(q, q2, 0.5), 0.9))}`] : [])]; }).join(' ')} w={2} a={0.5} e={0.4} k={k + 'b'} />
    {/* kurze Haare unter der Mütze */}
    <Z d={([-1, 1] as const).flatMap((s) => (Math.sin(w.dreh * RAD) * s > 0.35 ? [] : [0, 1, 2, 3, 4, 5].map((i) => { const p = bild([(66 + i * 2.4) * s, -36 + (i % 3) * 11, 34 - i * 7], w); return `M ${P(p)} L ${P(add(p, [s * 1.5, 13]))}`; }))).join(' ')} w={3.6} a={0.8} e={0.05} m={0.2} k={k + 'h'} />
  </g>;
};

// ---------- Dutt: glatt nach hinten, Knoten oben, zwei lose Strähnen ----------
const HAARM = '#6B6156';
const LINIE: V[] = [[0, -88, 80], [22, -86, 78], [44, -76, 66], [60, -56, 48], [68, -34, 36], [72, -14, 26], [76, -4, 10], [80, -20, -8], [84, 6, -24], [76, 34, -34]];
const Dutt: React.FC<{w: Blickwinkel; schwung: number; k: string}> = ({w, schwung, k}) => {
  const b = (v: V) => bild(v, w), li = LINIE.map(([x, y, z]) => b([-x, y, z])), re = LINIE.map(b), ys = YH.slice(1, -1);
  const r = rand(FH, w, ys, 1).map((p): Pt => [p[0] - 4, p[1]]), l = rand(FH, w, ys, -1).map((p): Pt => [p[0] + 4, p[1]]), oben = b([0, -132, -10]);
  const aussen = [...[...l].reverse(), ...kuppel(l[0], r[0], oben, 0.8), ...r], innen = [...[...li].reverse(), ...re.slice(1)];
  const kn: Pt = [...b([0, -158, -34])] as Pt; kn[0] += schwung * 9;
  const buendel = Array.from({length: 15}, (_, i) => { const p = innen[2 + i], ziel: Pt = [mix(p[0], kn[0], 0.86), kn[1] + 30]; const m: Pt = [p[0] * 1.02 + (kn[0] - p[0]) * 0.18, mix(p[1], kn[1] + 30, 0.55)]; return p ? K([add(p, [0, -3]), m, ziel]) : ''; }).join(' ');
  const knoten = K(Array.from({length: 11}, (_, j): Pt => { const a = (j / 11) * 2 * Math.PI; return [kn[0] + (43 + 3 * noise2D('kn', j, 1)) * Math.cos(a), kn[1] + (35 + 3 * noise2D('kn', j, 2)) * Math.sin(a)]; }), true);
  const straehne = (s: 1 | -1) => { const a = b([54 * s, -62, 58]), e = b([72 * s, 46, 44]); return K([a, add(b([70 * s, -30, 52]), [s * 3, 0]), add(b([76 * s, 10, 46]), [s * 4 + schwung * 4, 0]), add(e, [schwung * 8, 0])]); };
  return <g>
    <Teil d={knoten} c={HAARM} lw={5.6} off={9} />
    <Z d={[0, 1, 2, 3].map((j) => K([0, 1, 2, 3, 4].map((i): Pt => { const a = 0.5 + j * 1.5 + i * 0.5, d = 0.82 - i * 0.14; return [kn[0] + 42 * d * Math.cos(a), kn[1] + 34 * d * Math.sin(a)]; }))).join(' ')} w={2.6} a={0.3} e={0.1} k={k + 'kn'} />
    <Fl d={`${K(aussen)} L ${K([...innen].reverse()).slice(2)} Z`} c={HAARM} />
    <Z d={buendel} w={2.5} a={0.4} e={0.2} m={0.3} k={k + 'bu'} />
    <Z d={K(aussen)} w={6} a={0.5} e={0.5} m={0.7} k={k + 'a'} />
    <Z d={K(innen.slice(2, -2))} w={2.6} a={0.3} e={0.3} k={k + 'i'} />
    <Z d={`${straehne(-1)} ${straehne(1)}`} w={6.5} a={0.6} e={0.05} m={0.35} k={k + 'st'} />
    {([-1, 1] as const).map((s) => <Z key={s} d={straehne(s)} w={2.6} a={0.6} e={0.05} m={0.35} c={HAARM} k={k + 'sh' + s} />)}
  </g>;
};

// ---------- Köpfe ----------
const kopfVon = (wer: Wer): React.FC<KopfDuProps> => ({g, dreh, nick, blick, blink = 0, sprich = 0, schwung = 0, detail = 0, k}) => {
  const w: Blickwinkel = {dreh: dreh + g.dreh, nick: nick + g.nick, ver: FORM[wer]}, sn = Math.sin(w.dreh * RAD), mia = wer === 'mia';
  return <g>
    {sn > -0.3 && <Ohr s={-1} w={w} k={k + 'o1'} />}{sn < 0.3 && <Ohr s={1} w={w} k={k + 'o2'} />}
    <Schaedel F={FG} w={w} jung glatt={mia ? 0.75 : 0.45} k={k + 'sch'} off={mia ? 9 : 10} />
    <Zuege w={w} g={g} blickG={[blick[0] * 45 - w.dreh, blick[1] * 30 - w.nick]} blink={blink} sprich={sprich} jung glatt={0.35} gross={mia ? 1.3 : 1.24} brauen={wer === 'er' ? 1.05 : mia ? 0.6 : wer === 'can' ? 1.15 : 0.9} detail={detail} wimper={mia ? 0.9 : 0} lippe={mia ? 1.1 : 0.4} k={k + 'z'} />
    {wer === 'du' && <FamHaar w={w} schwung={schwung} farbe={GR} k={k + 'h'} />}
    {wer === 'er' && <Locken w={w} schwung={schwung} k={k + 'h'} />}
    {wer === 'can' && <Muetze w={w} schwung={schwung} k={k + 'h'} />}
    {mia && <Dutt w={w} schwung={schwung} k={k + 'h'} />}
    {sn > 0.06 && <Ohr s={-1} w={w} k={k + 'o1'} />}{sn < -0.06 && <Ohr s={1} w={w} k={k + 'o2'} />}
    {wer === 'mia' && ([-1, 1] as const).map((s) => { const p = bild([75 * s, 42, -4], w); return sn * s > 0.25 ? null : <circle key={s} cx={p[0]} cy={p[1] + 4} r={5} fill={PAP} stroke={TU} strokeWidth={2.6} />; })}
  </g>;
};
export const KOEPFE: Record<Wer, React.FC<KopfDuProps>> = {du: kopfVon('du'), er: kopfVon('er'), can: kopfVon('can'), mia: kopfVon('mia')};
const FARBE: Record<Wer, string> = {du: ROT, er: HELL, can: DUNKEL, mia: hexMix(GR, PAP, 0.2)};
export const Jung: React.FC<DuTischProps & {wer: Wer}> = ({wer, ...p}) => <DuTisch alter={0.42} {...p} farbe={FARBE[wer]} Kopf={KOEPFE[wer]} k={p.k ?? 'j' + wer} />;

// Kopf allein mit Halsansatz (Sticker). Ursprung = Augenmitte
export const KopfAllein: React.FC<{wer: Wer; ausdruck?: AusdruckReal; nach?: AusdruckReal; uebergang?: number; dreh?: number; nick?: number; blick?: Pt; blink?: number; sprich?: number; schwung?: number; linie?: number; detail?: number; k?: string}> = ({wer, ausdruck = 'lacht', nach, uebergang = 0, dreh = 8, nick = 0, blick = [0, 0], blink = 0, sprich = 0, schwung = 0, linie = 1, detail = 0, k = 'ka'}) => {
  const g: Miene = nach ? mischM(MIENE[ausdruck], MIENE[nach], smooth(uebergang)) : MIENE[ausdruck], Kopf = KOEPFE[wer];
  return <Feder.Provider value={linie}><g transform={`rotate(${g.roll} 0 118)`}><Kopf g={g} dreh={dreh} nick={nick} blick={blick} blink={blink} sprich={sprich} schwung={schwung} detail={detail} k={k + wer} /></g></Feder.Provider>;
};
void sub; void mul; void nrm; void len;
