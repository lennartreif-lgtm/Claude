// PROFIKÖPFE, ab Paket 41. Gleicher Stil (Tusche auf Papier, dieselben Figuren), aber gezeichnet wie von einem Comiczeichner:
// klare Formen statt Schraffur, eine Lichtquelle links oben, EINE harte Schattenfläche, Pinselstrich dick-dünn, Augen mit schwerem Oberlid, Münder mit Zähnen.
// Alle Köpfe passen als Kopf={...} in DuTisch (gleiche Props wie KopfDuProps). Maße: Augen y 0, Kinn y 126, Scheitel y -140, Gesicht x ±79.
// Baukasten: Gesicht (Schädel, Ohren, Schatten, Augen, Nase, Mund) nimmt einen Bau (Kinn, Nase, Brauen, Lippen). Haar, Bart, Brille kommen als Schichten dazu.
import React from 'react';
import {TU, PAP, P, add, mix, c01, RAD, K, Z, Fl, bild, hexMix, Feder} from './Realfiguren';
import type {Pt, V, Blickwinkel} from './Realfiguren';
import type {KopfDuProps} from './FamilieFiguren';

export const HAUT = PAP, SCHATT = '#D9CFBE', WEISS = '#FFFDF7', LIPPE = '#A89D8E';
const uid = () => 'pk' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
type B = (x: number, y: number, z: number) => Pt;
const bau = (w: Blickwinkel): B => (x, y, z) => bild([x, y, z], w);
/** Pfad aus weichen Stücken mit scharfen Ecken dazwischen: jede Strähne ist ein Stück */
const zug = (b: B, segs: V[][], zu = true) => segs.map((s, i) => { const d = K(s.map((v) => b(...v))); return i ? d.slice(d.indexOf('C')) : d; }).join(' ') + (zu ? ' Z' : '');
/** Fläche mit Kontur, unten rechts schwerer */
export const Fm: React.FC<{d: string; c?: string; lw?: number; schwer?: number; rand?: string}> = ({d, c = HAUT, lw = 5.4, schwer = 1, rand = TU}) => { const q = React.useContext(Feder), b = lw * q; return <g><path d={d} fill={rand} stroke={rand} strokeWidth={b * 1.35} strokeLinejoin="round" transform={`translate(${(b * 0.24 * schwer).toFixed(2)} ${(b * 0.3 * schwer).toFixed(2)})`} /><path d={d} fill={rand} stroke={rand} strokeWidth={b} strokeLinejoin="round" /><Fl d={d} c={c} /></g>; };

export type Bau = {wange?: number; kiefer?: number; kinn?: number; lang?: number; nase?: number; braue?: number; brauC?: string; auge?: number; wimper?: number; lippe?: number; falten?: number; bart?: boolean; ohrring?: boolean; jung?: boolean};
const wange3 = (o: Bau, s: 1 | -1): V[] => { const {wange = 1, kiefer = 1, kinn = 1, lang = 0} = o; return [[s * 77, -46, 4], [s * 79 * wange, -6, 12], [s * 78 * wange, 32, 22], [s * 70 * kiefer, 74 + lang * 0.4, 32], [s * 46 * kiefer * mix(1, kinn, 0.5), 108 + lang, 54], [s * 18 * kinn, 126 + lang, 72]]; };
const kontur = (b: B, o: Bau): Pt[] => [...wange3(o, -1), ...[...wange3(o, 1)].reverse()].map((v) => b(...v));

type AugeP = {s: 1 | -1; b: B; w: Blickwinkel; g: KopfDuProps['g']; bl: Pt; blink: number; o: Bau; k: string};
const AugeP: React.FC<AugeP> = ({s, b, w, g, bl, blink, o, k}) => {
  const id = uid(), q = React.useContext(Feder), gr = o.auge ?? 1, c = b(s * 35, 1, 84), e = b(s * 47, 1, 78), i = b(s * 23, 1, 86), fx = Math.max(0.35, Math.abs(e[0] - i[0]) / 24.5), dir = s;
  const W = 19.5 * gr * fx, schief = -2.6 * (o.wimper ? 1.5 : 1), h = 14.5 * gr * Math.min(1.5, g.lid) ** 0.9, u0 = 8.4 * gr - 12.5 * g.unter * (g.unter > 0 ? 1 : 0.25), zu = c01(blink);
  const n = 8, pt = (u: number, y: number): Pt => [c[0] + dir * mix(-W, W, u), c[1] + y + schief * u + 1.5], sn = (u: number, p: number) => Math.sin(Math.PI * Math.pow(u, p));
  const lo = (u: number) => u0 * sn(u, 1.12), up = (u: number) => mix(-h * Math.pow(sn(u, 0.86), 0.82), lo(u) - 0.6, zu), us = Array.from({length: n + 1}, (_, j) => j / n);
  const oben = us.map((u) => pt(u, Math.min(up(u), lo(u) - 0.4))), unten = us.map((u) => pt(u, lo(u))), auf = c01((h + u0) * (1 - zu) / 9);
  const loch = `${K(oben)} L ${K([...unten].reverse()).slice(2)} Z`, dick = 5.6 * Math.min(1.25, q) * (o.wimper ? 1.12 : 1);
  const lid = `${K([pt(-0.04, 2.4), ...us.slice(1, -1).map((u, j) => add(oben[j + 1], [0, -dick * (0.35 + 0.75 * u)])), pt(1.1, o.wimper ? -5.5 : -1.5)])} L ${K([pt(1.0, 1.4), ...us.slice(1, -1).reverse().map((u) => add(pt(u, Math.min(up(u), lo(u) - 0.4)), [0, dick * 0.28])), pt(-0.02, 3.4)]).slice(2)} Z`;
  const r = 11.6 * gr, ix = c[0] + bl[0] * W * 0.42, iy = c[1] - 1.6 + bl[1] * 5 - (g.unter > 0.6 ? 1.5 : 0), falte = us.slice(1, 8).map((u) => pt(u, mix(-h * Math.pow(sn(u, 0.86), 0.82), -h * 0.35, zu * 0.7) - 7.2 * gr - 1.4 * u));
  return <g>
    {/* Schatten in der Augenhöhle, zur Nase hin */}
    <path d={K([pt(-0.42, 2), pt(-0.16, -13 * gr), pt(0.35, -21 * gr), pt(0.9, -17 * gr), pt(0.5, -13 * gr), pt(0.05, -4), pt(-0.12, 6)], true)} fill={SCHATT} opacity={s > 0 ? 0.95 : 0.7} />
    {auf > 0.04 && <><clipPath id={id}><path d={loch} /></clipPath><Fl d={loch} c={WEISS} /><g clipPath={`url(#${id})`}>
      <ellipse cx={ix} cy={iy} rx={r * Math.min(1, fx * 1.05)} ry={r} fill={TU} /><ellipse cx={ix} cy={iy + 1.5} rx={r * 0.74 * Math.min(1, fx * 1.05)} ry={r * 0.74} fill="#6E655A" /><ellipse cx={ix} cy={iy} rx={r * 0.46} ry={r * 0.48} fill={TU} />
      <path d={`${K(oben)} L ${K([...oben].reverse().map((p) => add(p, [0, 4.6]))).slice(2)} Z`} fill={TU} opacity={0.28} />
      <circle cx={ix - r * 0.36} cy={iy - r * 0.38} r={r * 0.3} fill={WEISS} /><circle cx={ix + r * 0.36} cy={iy + r * 0.4} r={r * 0.13} fill={WEISS} opacity={0.85} /></g></>}
    <path d={lid} fill={TU} />
    {o.wimper && <Z d={[0.72, 0.88, 1.02].map((u, j) => { const p = pt(u, Math.min(up(Math.min(1, u)), lo(Math.min(1, u))) - 2); return `M ${P(p)} Q ${P(add(p, [dir * (5 + j), -3 + zu * 5]))} ${P(add(p, [dir * (8 + j * 2), -8 + zu * 14 + j]))}`; }).join(' ')} w={3.4} a={0.9} e={0.05} m={0.15} k={k + 'w'} />}
    <Z d={K(us.slice(3, 9).map((u) => pt(u, lo(u) + 0.8)))} w={2.8} a={0.05} e={0.5} m={0.6} k={k + 'u'} />
    {g.unter < 0.9 && <Z d={K(falte)} w={2.6} a={0.1} e={0.2} m={0.5} k={k + 'f'} />}
    {g.unter > 0.55 && <Z d={K([pt(0.12, u0 + 8), pt(0.45, u0 + 11.5), pt(0.8, u0 + 8.5)])} w={2.4 * c01(g.unter * 1.4 - 0.5)} a={0.1} e={0.1} k={k + 'b'} />}
    {(o.falten ?? 0) > 0 && <Z d={[[-5, 11, -7], [1, 14, 0], [7, 11, 7]].map(([y, l, a]) => `M ${P(pt(1.16, y))} Q ${P(add(pt(1.16, y), [dir * l * 0.5, a * 0.35]))} ${P(add(pt(1.16, y), [dir * l, a]))}`).join(' ')} w={2.6 * (o.falten ?? 0) * c01(0.4 + g.wange)} a={0.5} e={0.05} m={0.25} k={k + 'kf'} />}
  </g>; };
const BraueP: React.FC<{s: 1 | -1; b: B; g: KopfDuProps['g']; nah: boolean; o: Bau; k: string}> = ({s, b, g, nah, o}) => { const d = o.braue ?? 1, hoch = nah ? g.einseit * -8 : 0, y = [-25 + g.bi * 1.15, -34.5 + g.bm * 1.15 + hoch, -34 + g.bm * 0.9 + g.ba * 0.4 + hoch, -26 + g.ba * 1.1 + hoch * 0.5], x = [15, 32, 48, 63], z = [92, 90, 80, 62], t = [8.5 * d, 9.5 * d, 7 * d, 0.8];
  const o1 = x.map((q, i) => b(s * q, y[i] - t[i] * 0.55, z[i])), u1 = x.map((q, i) => b(s * q, y[i] + t[i] * 0.45, z[i])), i0 = b(s * 11.5, y[0] - t[0] * 0.1, 93); return <g>
    <path d={`${K(o1)} L ${K([...u1].reverse()).slice(2)} L ${P(i0)} Z`} fill={o.brauC ?? TU} stroke={o.brauC ? TU : 'none'} strokeWidth={2.4} strokeLinejoin="round" />
    <Z d={[0.12, 0.3, 0.5].map((q) => { const a = b(s * mix(15, 63, q), mix(y[0], y[1], c01(q * 3)) + t[1] * 0.25, 90); return `M ${P(a)} l ${s * 9} ${-t[1] * 0.62}`; }).join(' ')} w={1.7} a={0.5} e={0.1} c={o.brauC ? TU : '#6E655A'} k="bs" /></g>; };

const NaseP: React.FC<{b: B; w: Blickwinkel; o: Bau; k: string}> = ({b, w, o, k}) => { const n = o.nase ?? 1, sn = Math.sin(w.dreh * RAD), S = sn > 0 ? 1 : -1, br = 16.5 * n, u = 50 + (n - 1) * 8, z = 100 + (n - 1) * 10;
  return <g>
    {/* harter Schatten rechts neben und unter der Nase */}
    <path d={K([b(6, 6, 90), b(10, 30, 98), b(br * 1.08, u - 6, 88), b(br * 0.9, u + 6, 88), b(2, u + 11, 95), b(-br * 0.7, u + 6, 91), b(0, u + 1, z), b(br * 0.5, u - 7, z - 4), b(3, 26, 101)], true)} fill={SCHATT} />
    {Math.abs(sn) > 0.1 && <Z d={K([b(S * 6, -6, 88), b(S * 5, 14, 95), b(S * 7, 32, 101), b(S * 9 * n, u - 10, z)])} w={3.4 * c01(Math.abs(sn) * 3.4)} a={0.05} e={0.35} m={0.5} k={k + 'r'} />}
    <Z d={K([b(-8.5 * n, u + 1, z - 5), b(-3, u + 5.5 * n, z), b(4 * n, u + 5 * n, z), b(9 * n, u, z - 5)])} w={o.wimper ? 3.8 : 4.8} a={0.15} e={0.2} m={0.55} k={k + 's'} />
    {([-1, 1] as const).map((s) => <Z key={s} d={K([b(s * br * 0.82, u - 13, 90), b(s * br * 1.08, u - 5, 86), b(s * br * 0.98, u + 3, 86), b(s * br * 0.64, u + 2.5, 91)])} w={(s === S ? 3.4 : 4.4) * (o.wimper ? 0.72 : 1)} a={0.1} e={0.3} m={0.55} k={k + 'f' + s} />)}
    {n > 1.2 && <Z d={K([b(-9 * n, u - 14, z - 3), b(-11 * n, u - 5, z - 4)])} w={2.4} a={0.2} e={0.1} k={k + 'g'} />}
  </g>; };

export const mundMass = (g: KopfDuProps['g'], sprich: number) => { const auf = Math.max(Math.max(0, g.auf - 0.12) * 14, sprich * 15), W = 25 * (1 - g.spitz * 0.42) * (1 - 0.16 * sprich); return {auf, W}; };
const MundP: React.FC<{b: B; g: KopfDuProps['g']; sprich: number; o: Bau; k: string}> = ({b, g, sprich, o, k}) => { const id = uid(), {auf, W} = mundMass(g, sprich), y0 = 82, li = o.lippe ?? 0;
  const lach = c01(-(g.mn + g.mf) / 16), yl = y0 + g.mn * 1.05, yr = y0 + g.mf * 1.05, mitte = y0 + lach * 2.6 - auf * 0.1, E = b(-W, yl, 82), F = b(W, yr, 82);
  const ob: Pt[] = [E, b(-W * 0.58, mix(yl, mitte, 0.74), 90), b(-6, mitte - 0.8, 95), b(0, mitte + 0.6, 95.5), b(6, mitte - 0.8, 95), b(W * 0.58, mix(yr, mitte, 0.74), 90), F];
  const tief = mitte + auf * 1.55, un: Pt[] = [E, b(-W * 0.72, mix(yl, tief, 0.6), 88), b(-W * 0.3, tief - auf * 0.05, 93), b(W * 0.3, tief - auf * 0.05, 93), b(W * 0.72, mix(yr, tief, 0.6), 88), F];
  const offen = `${K(ob)} L ${K([...un].reverse()).slice(2)} Z`, zahn = 7.5 + lach * 1.6, schm = g.press, grins = li ? 0 : lach;
  const olip = `${K([E, b(-W * 0.5, mix(yl, mitte, 0.6) - 5.4 * li, 91), b(-5, mitte - 8.6 * li, 96), b(0, mitte - 6.6 * li, 97), b(5, mitte - 8.6 * li, 96), b(W * 0.5, mix(yr, mitte, 0.6) - 5.4 * li, 91), F])} L ${K([...ob].reverse()).slice(2)} Z`;
  const ulip = `${K(un)} L ${K([F, b(W * 0.55, mix(yr, tief, 0.8) + 8 * li, 90), b(0, tief + 10.5 * li, 95), b(-W * 0.55, mix(yl, tief, 0.8) + 8 * li, 90), E]).slice(2)} Z`;
  return <g>
    {li > 0 && <><Fl d={olip} c={hexMix(LIPPE, TU, 0.22)} /><Fl d={ulip} c={LIPPE} /><Z d={K([b(-W * 0.3, tief + 4.2 * li, 95), b(0, tief + 5.2 * li, 96), b(W * 0.12, tief + 4.8 * li, 96)])} w={2.4} a={0.2} e={0.2} c={PAP} k={k + 'gl'} /></>}
    {auf > 1.6 && <><clipPath id={id}><path d={offen} /></clipPath><path d={offen} fill={TU} /><g clipPath={`url(#${id})`}>
      <path d={K([b(-W * 0.62, tief + 3, 90), b(-W * 0.3, tief - auf * 0.42, 92), b(0, tief - auf * 0.36, 92), b(W * 0.3, tief - auf * 0.42, 92), b(W * 0.62, tief + 3, 90)], false) + ' Z'} fill="#8E877C" />
      <path d={`${K(ob)} L ${K([...ob].reverse().map((p, i) => add(p, [0, i === 0 || i === 6 ? 1.5 : zahn * Math.min(1, auf / 7)]))).slice(2)} Z`} fill={WEISS} /></g></>}
    <Z d={K(ob)} w={(auf > 1.6 ? 5 : 5.6) * (1 - schm * 0.25)} a={0.3} e={0.3} m={0.5} k={k + 'o'} />
    {auf > 1.6 && <Z d={K(un)} w={4.2} a={0.2} e={0.2} m={0.55} k={k + 'u'} />}
    {/* Mundwinkel */}
    <Z d={[[E, -1, g.mn], [F, 1, g.mf]].map(([p, s, m]) => { const q = p as Pt, t = s as number, c = c01(-(m as number) / 9); return `M ${P(add(q, [t * -1, 3.2 - c]))} Q ${P(add(q, [t * (2 + c * 4), -0.5 - c * 2]))} ${P(add(q, [t * (1.6 + c * 3.4), -4.6 - c * 4]))}`; }).join(' ')} w={3.4} a={0.4} e={0.1} m={0.4} k={k + 'w'} />
    {!o.bart && li === 0 && <Z d={K([b(-9, tief + 10.5, 93), b(0, tief + 12.6, 94), b(10, tief + 10.2, 93)])} w={3} a={0.15} e={0.15} k={k + 'l'} />}
    {/* Lachfalte rahmt den Mund */}
    {!o.bart && g.wange > 0.25 && !((li || o.jung) && auf < 1.6) && ([-1, 1] as const).map((s) => <Z key={s} d={K([b(s * 24, 52, 86), b(s * (34 + grins * 5), 64, 80), b(s * (38 + grins * 6), 80 + grins * 2, 74)])} w={(o.jung ? 2.2 : li ? 2.4 : 3.2) * c01(g.wange * 1.2)} a={0.1} e={0.2} m={0.5} k={k + 'n' + s} />)}
  </g>; };

const OhrP: React.FC<{s: 1 | -1; b: B; o: Bau; k: string}> = ({s, b, o, k}) => { const c = b(s * 80 * (o.wange ?? 1), 16, -4), f = Math.max(0.5, Math.min(1.25, Math.abs(b(s * 80, 0, -20)[0] - b(s * 80, 0, 10)[0]) / 10 + 0.7)), q = (x: number, y: number): Pt => [c[0] + s * x * f, c[1] + y]; return <g>
  <Fm d={K([q(-8, -24), q(4, -30), q(15, -23), q(16, -6), q(9, 13), q(3, 25), q(-8, 22)], true)} c={s > 0 ? hexMix(HAUT, SCHATT, 0.7) : HAUT} lw={5} />
  <Z d={`${K([q(-2, -17), q(7, -20), q(10, -10), q(5, 4), q(2, 13)])} ${K([q(-4, -5), q(3, -8), q(3, 2), q(-2, 7)])}`} w={3} a={0.2} e={0.2} k={k} />
  {o.ohrring && <circle cx={q(3, 33)[0]} cy={q(3, 33)[1]} r={5.4} fill={WEISS} stroke={TU} strokeWidth={3} />}</g>; };

type GesichtP = KopfDuProps & {o: Bau; w: Blickwinkel; hinten?: React.ReactNode; bart?: React.ReactNode; haar?: string; ohren?: boolean; danach?: React.ReactNode};
/** Der ganze Kopf ohne Haar. haar = Pfad der Frisur, wirft seinen Schatten auf die Stirn */
export const Gesicht: React.FC<GesichtP> = ({g, blick, blink = 0, sprich = 0, k, o, w, hinten, bart, haar, ohren = true, danach}) => { const id = uid(), b = bau(w), q = React.useContext(Feder), rand = kontur(b, o), sn = Math.sin(w.dreh * RAD), nah: 1 | -1 = sn > 0 ? -1 : 1;
  const wd = Math.max(-1, Math.min(1, w.dreh / 30)), bl: Pt = [Math.max(-1.1, Math.min(1.1, blick[0] - wd * 0.85)), Math.max(-1, Math.min(1.1, blick[1] - w.nick / 32))];
  const schaedel = `${K([...rand, b(77, -78, 0), b(50, -124, 0), b(0, -138, 0), b(-50, -124, 0), b(-77, -78, 0)], true)}`;
  const licht = zug(b, [[[52, -140, 60], [63, -70, 66], [66, -30, 60], [54, 8, 70], [58, 34, 68], [50, 62, 72], [44, 92, 70], [16, 118 + (o.lang ?? 0), 76], [4, 134 + (o.lang ?? 0), 70]], [[4, 134 + (o.lang ?? 0), 70], [120, 160, 0], [140, 0, 0], [120, -160, 0], [52, -140, 60]]]);
  return <g>{hinten}
    {ohren && <>{sn < 0.62 && <OhrP s={1} b={b} o={o} k={k + 'or'} />}{sn > -0.62 && <OhrP s={-1} b={b} o={o} k={k + 'ol'} />}</>}
    <path d={schaedel} fill={TU} stroke={TU} strokeWidth={6.6 * q} strokeLinejoin="round" transform={`translate(${1.4 * q} ${1.8 * q})`} /><Fl d={schaedel} c={HAUT} />
    <clipPath id={id}><path d={schaedel} /></clipPath>
    <g clipPath={`url(#${id})`}><path d={licht} fill={SCHATT} />{haar && <path d={haar} fill={SCHATT} transform="translate(5 13)" />}</g>
    {bart}
    <NaseP b={b} w={w} o={o} k={k + 'n'} />
    <AugeP s={-1} b={b} w={w} g={g} bl={bl} blink={blink} o={o} k={k + 'al'} /><AugeP s={1} b={b} w={w} g={g} bl={bl} blink={blink} o={o} k={k + 'ar'} />
    <BraueP s={-1} b={b} g={g} nah={nah === -1} o={o} k={k + 'bl'} /><BraueP s={1} b={b} g={g} nah={nah === 1} o={o} k={k + 'br'} />
    {g.stirn > 0.3 && <Z d={`${K([b(-34, -58, 88), b(-10, -62, 95), b(14, -61, 95), b(36, -57, 87)])} ${K([b(-22, -69, 90), b(4, -72, 94), b(26, -69, 89)])}`} w={2.8 * c01(g.stirn)} a={0.1} e={0.1} k={k + 'st'} />}
    {g.zorn > 0.1 && <Z d={`${K([b(-5, -28, 95), b(-4, -20, 94), b(-6, -13, 92)])} ${K([b(5, -27, 95), b(4, -20, 94)])}`} w={3 * c01(g.zorn * 1.6)} a={0.2} e={0.1} k={k + 'zo'} />}
    <MundP b={b} g={g} sprich={sprich} o={o} k={k + 'm'} />
    {danach}
  </g>; };

const blickW = (p: KopfDuProps): Blickwinkel => ({dreh: p.dreh + p.g.dreh, nick: p.nick + p.g.nick});
/** Haar: Grundfläche, dunklere Schattenseite, Strähnenschnitte, Glanz */
const Haar: React.FC<{d: string; c: string; b: B; schatten: V[][]; schnitte: V[][]; glanz: V[][]; k: string; lw?: number; glanzC?: string}> = ({d, c, b, schatten, schnitte, glanz, k, lw = 6, glanzC}) => { const id = uid(); return <g><Fm d={d} c={c} lw={lw} /><clipPath id={id}><path d={d} /></clipPath><g clipPath={`url(#${id})`}><path d={zug(b, schatten)} fill={hexMix(c, TU, 0.34)} />{glanz.map((s, i) => <Z key={i} d={K(s.map((v) => b(...v)))} w={i % 2 ? 6 : 10} a={0.05} e={0.05} m={0.5} c={glanzC ?? hexMix(c, PAP, 0.42)} k={k + 'g' + i} />)}{schnitte.map((s, i) => <Z key={i} d={K(s.map((v) => b(...v)))} w={i % 3 === 0 ? 5 : 3.4} a={0.05} e={0.7} m={0.7} k={k + 's' + i} />)}</g></g>; };

// ---------- Du ----------
const duHaar = (h: number): V[][] => [
  [[-76, -2, 22], [-87, -26, 2], [-92, -62, 0], [-87, -100, 0], [-66, -128, 0]],
  [[-66, -128, 0], [-78, -138, 0], [-95 - h, -140, 0]], [[-95 - h, -140, 0], [-72, -153, 0], [-42, -149, 0]],
  [[-42, -149, 0], [-46, -162, 0], [-58 - h * 1.4, -174, 0]], [[-58 - h * 1.4, -174, 0], [-20, -178, 0], [6, -158, 0]],
  [[6, -158, 0], [14, -166, 0], [32 + h, -172, 0]], [[32 + h, -172, 0], [66, -150, 0], [88, -106, 0], [93, -60, 0], [87, -24, 0], [76, 0, 22]],
  [[76, 0, 22], [71, -14, 44], [68, -34, 58], [68, -56, 62]], [[68, -56, 62], [63, -44, 74], [53, -35, 84]], [[53, -35, 84], [49, -52, 90], [46, -70, 90]],
  [[46, -70, 90], [36, -48, 95], [14, -31, 99]], [[14, -31, 99], [17, -52, 98], [12, -74, 96]], [[12, -74, 96], [0, -54, 99], [-24, -38, 97]], [[-24, -38, 97], [-20, -58, 97], [-24, -76, 94]],
  [[-24, -76, 94], [-36, -52, 92], [-58, -34, 80]], [[-58, -34, 80], [-54, -54, 82], [-57, -70, 78]], [[-57, -70, 78], [-65, -44, 66], [-70, -18, 48]], [[-70, -18, 48], [-73, -8, 36], [-76, -2, 22]]];
export const KopfDu: React.FC<KopfDuProps> = (p) => { const w = blickW(p), b = bau(w), d = zug(b, duHaar((p.schwung ?? 0) * 10)), k = p.k; return <Gesicht {...p} o={{wange: 0.98, kiefer: 0.98, kinn: 1.08, nase: 0.95, braue: 1.15, jung: true}} w={w} haar={d} danach={
  <Haar d={d} c="#8B7F71" b={b} k={k + 'h'} schatten={[[[54, -170, 0], [48, -110, 60], [60, -72, 80], [40, -54, 95], [54, -10, 90], [70, 30, 60], [110, 30, 0], [120, -170, 0], [54, -170, 0]]]}
    glanz={[[[-66, -96, 50], [-40, -112, 70], [-8, -114, 80], [22, -108, 82]], [[-72, -74, 50], [-50, -88, 72], [-22, -94, 86]]]}
    schnitte={[[[-12, -146, 40], [-26, -108, 78], [-24, -74, 95]], [[0, -146, 40], [12, -108, 80], [12, -72, 96]], [[14, -146, 40], [40, -112, 74], [46, -68, 90]], [[-30, -140, 40], [-54, -104, 66], [-57, -68, 78]], [[34, -146, 30], [66, -108, 48], [68, -54, 62]], [[-48, -130, 30], [-78, -92, 36], [-79, -42, 40]], [[-2, -112, 82], [-4, -84, 95], [-12, -54, 99]], [[28, -104, 82], [32, -78, 93], [27, -50, 96]], [[-40, -106, 78], [-38, -78, 91], [-46, -50, 90]]]} />} />; };

// ---------- Er, der Mann aus dem Witz ----------
const BART = '#2B2620';
const bartForm = (b: B, W: number, tief: number, voll: number) => { const a = (s: 1 | -1): V[] => [[s * 76, -10, 26], [s * 83, 30, 18], [s * 76, 78, 28], [s * 52, 118 + voll * 5, 52], [s * 20, 138 + voll * 8, 70]], i = (s: 1 | -1): V[] => [[s * 68, -6, 52], [s * 66, 26, 60], [s * 52, 50, 78], [s * 34, 58, 88]];
  return `${zug(b, [a(-1).concat([...a(1)].reverse()), [...i(1), [16, 63, 98], [0, 66, 102], [-16, 63, 98], ...[...i(-1)].reverse()].slice(0) as V[]].map((s, n) => n ? [[76, -10, 26] as V, ...s] : s))} ${K([b(-W - 1, 80, 82), b(-W * 0.5, 74, 92), b(0, 73, 96), b(W * 0.5, 74, 92), b(W + 1, 80, 82), b(W * 0.62, tief + 8, 88), b(0, tief + 13, 93), b(-W * 0.62, tief + 8, 88)], true)}`; };
export const BartP: React.FC<{b: B; g: KopfDuProps['g']; sprich: number; k: string; c?: string}> = ({b, g, sprich, k, c = BART}) => { const {auf, W} = mundMass(g, sprich), tief = 82 + auf * 1.5; return <g>
  <path d={bartForm(b, W * 0.94, tief, 1)} fill={c} fillRule="evenodd" stroke={TU} strokeWidth={5} strokeLinejoin="round" />
  <Z d={[-58, -46, -33, -20, -7, 7, 20, 33, 46].map((x, i) => K([b(x, 100 - Math.abs(x) * 0.5 + (i % 2) * 5, 84 - Math.abs(x) * 0.5), b(x * 0.97, 114 - Math.abs(x) * 0.42, 76 - Math.abs(x) * 0.5), b(x * 0.88, 128 - Math.abs(x) * 0.36, 68 - Math.abs(x) * 0.4)])).join(' ')} w={3.6} a={0.1} e={0.1} m={0.45} c="#7A6F62" k={k + 'l'} />
  <Z d={[-1, 1].map((s) => [0, 1, 2].map((i) => K([b(s * (74 - i * 6), 28 + i * 13, 44 + i * 5), b(s * (74 - i * 7), 44 + i * 13, 42 + i * 5), b(s * (69 - i * 8), 60 + i * 13, 42 + i * 5)])).join(' ')).join(' ')} w={3} a={0.1} e={0.1} c="#7A6F62" k={k + 's'} /></g>; };
const SchnauzE: React.FC<{b: B; g: KopfDuProps['g']; sprich: number; c: string; k: string; gross?: number; strich?: string}> = ({b, g, sprich, c, k, gross = 1, strich = '#7A6F62'}) => { const {W, auf} = mundMass(g, sprich), h = (s: 1 | -1): V[] => { const m = (s < 0 ? g.mn : g.mf) * 0.7; return [[0, 60, 103], [s * 13 * gross, 58 - gross * 1.5, 100], [s * W * 0.95 * gross, 67 + m * 0.7, 88], [s * (W + 7) * gross, 84 + m + gross * 3, 76], [s * W * 0.86 * gross, 81 + m * 0.9 + gross * 1.5, 84], [s * W * 0.4, 78.5 + gross * 1.5 - auf * 0.05, 94], [0, 74 + gross * 1.5, 99]]; };
  return <g>{([1, -1] as const).map((s) => <g key={s}><Fm d={K(h(s).map((v) => b(...v)), true)} c={c} lw={3.6 + gross} schwer={0.6} /><Z d={[0.25, 0.5, 0.75].map((q) => K([b(s * mix(3, 14, q), mix(66, 61, q), 101), b(s * W * gross * mix(0.32, 0.6, q), mix(72, 66, q), 95), b(s * W * gross * mix(0.6, 1, q), mix(77, 75, q) + (s < 0 ? g.mn : g.mf) * 0.4, 86)])).join(' ')} w={2.6 * gross} a={0.1} e={0.1} c={strich} k={k + s} /></g>)}</g>; };
const erHaar = (h: number): V[][] => [[[-72, -2, 46], [-82, -14, 8], [-86, -50, 0], [-84, -82, 0]], [[-84, -82, 0], [-94, -104, 0], [-84, -140, 0], [-52, -160, 0]], [[-52, -160, 0], [-58, -168, 0], [-62 + h, -176, 0]], [[-62 + h, -176, 0], [-10, -180, 0], [44, -170, 0], [82, -140, 0], [92, -104, 0], [86, -78, 0]], [[86, -78, 0], [86, -44, 0], [82, -14, 8], [72, -2, 46]],
  [[72, -2, 46], [69, -26, 58], [66, -50, 64], [58, -66, 74]], [[58, -66, 74], [36, -84, 86], [8, -82, 92], [-22, -66, 93], [-50, -64, 82]], [[-50, -64, 82], [-64, -50, 66], [-69, -26, 58], [-72, -2, 46]]];
export type ErArt = {hut?: React.ReactNode; bart?: 'voll' | 'schnauz' | 'glatt'; brille?: boolean; bau?: Bau; grau?: number; platt?: boolean};
const Seiten: React.FC<{b: B; c: string}> = ({b, c}) => <>{([-1, 1] as const).map((s) => <path key={s} d={zug(b, [[[s * 73, -2, 46], [s * 82, -14, 8], [s * 86, -50, 0], [s * 84, -80, 0]], [[s * 84, -80, 0], [s * 72, -78, 50], [s * 58, -66, 74]], [[s * 58, -66, 74], [s * 66, -48, 64], [s * 69, -26, 58], [s * 73, -2, 46]]])} fill={c} />)}</>;
export const BrilleP: React.FC<{b: B; rund?: boolean}> = ({b, rund}) => { const q = React.useContext(Feder), gl = (s: number) => K(Array.from({length: 12}, (_, j): Pt => { const a = (j / 12) * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a), e = rund ? 1 : 0.78; return b(s * 35 + 25 * Math.sign(c) * Math.abs(c) ** e, 4 + 20 * Math.sign(n) * Math.abs(n) ** e, 94 - 6 * Math.abs(c)); }), true); return <g><path d={`${gl(-1)} ${gl(1)}`} fill={WEISS} fillOpacity={0.22} stroke={TU} strokeWidth={5.6 * q} /><path d={`M ${P(b(-11, 0, 99))} Q ${P(b(0, -5, 104))} ${P(b(11, 0, 99))} M ${P(b(60, -3, 86))} L ${P(b(79, -7, 10))} M ${P(b(-60, -3, 86))} L ${P(b(-79, -7, 10))}`} fill="none" stroke={TU} strokeWidth={5 * q} strokeLinecap="round" /><path d={`M ${P(b(-48, 12, 92))} L ${P(b(-38, -8, 95))} M ${P(b(24, 12, 97))} L ${P(b(34, -8, 95))}`} stroke={WEISS} strokeWidth={4} strokeLinecap="round" opacity={0.8} /></g>; };
export const mannKopfP = ({hut, bart = 'voll', brille, bau: o = {}, grau = 0, platt}: ErArt & {hut?: React.ReactNode}, Hut?: React.FC<{w: Blickwinkel; schwung: number; k: string}>): React.FC<KopfDuProps> => (p) => { const w = blickW(p), b = bau(w), d = zug(b, erHaar((p.schwung ?? 0) * 8)), k = p.k, C = hexMix('#2B2620', PAP, grau); void hut; return <Gesicht {...p} o={{kiefer: 1.02, kinn: 1.1, nase: 1.12, braue: 1.3, bart: bart === 'voll', ...o}} w={w} haar={d}
  bart={bart === 'voll' ? <BartP b={b} g={p.g} sprich={p.sprich ?? 0} k={k + 'b'} c={C} /> : undefined} danach={<>
    {bart !== 'glatt' && <SchnauzE b={b} g={p.g} sprich={p.sprich ?? 0} c={C} k={k + 'sn'} />}
    {!platt && <Haar d={d} c={C} b={b} k={k + 'h'} glanzC={hexMix(C, PAP, 0.36)} schatten={[[[60, -190, 0], [50, -120, 60], [58, -66, 74], [120, -60, 0], [120, -190, 0], [60, -190, 0]]]}
      glanz={[[[-72, -112, 30], [-46, -142, 40], [-4, -150, 40], [36, -142, 40]], [[-60, -96, 60], [-34, -116, 68], [2, -122, 70], [40, -112, 66]], [[-44, -80, 80], [-18, -94, 86], [12, -100, 84]], [[-78, -96, 20], [-68, -128, 20], [-50, -146, 20]]]} schnitte={[]} />}
    <Seiten b={b} c={hexMix('#544B40', PAP, grau)} />
    {brille && <BrilleP b={b} rund />}
    {Hut && <Hut w={w} schwung={p.schwung ?? 0} k={k + 'hu'} />}</>} />; };

// ---------- Onkel ----------
export const onkelKopfP = (Hut: React.FC<{w: Blickwinkel; schwung: number; k: string}>, c = '#C9BFB0'): React.FC<KopfDuProps> => (p) => { const w = blickW(p), b = bau(w), k = p.k; return <Gesicht {...p} o={{wange: 1.05, kiefer: 1.17, kinn: 1.45, lang: 3, nase: 1.42, braue: 1.6, brauC: c, falten: 1, auge: 0.94, bart: true}} w={w}
  bart={<><Z d={`${K([b(-40, 118, 58), b(-14, 141, 60), b(18, 141, 60), b(44, 117, 58)])}`} w={3.6} a={0.1} e={0.1} k={k + 'dk'} />{([-1, 1] as const).map((s) => <Z key={s} d={K([b(s * 26, 50, 88), b(s * 42, 62, 78), b(s * 52, 80, 64), b(s * 50, 94, 58)])} w={3.6} a={0.1} e={0.1} m={0.4} k={k + 'wa' + s} />)}</>}
  danach={<>
    {([-1, 1] as const).map((s) => <Fm key={s} d={zug(b, [[[s * 80, 10, 14], [s * 86, -16, 2], [s * 87, -44, 0], [s * 84, -66, 0]], [[s * 84, -66, 0], [s * 72, -62, 50]], [[s * 72, -62, 50], [s * 72, -46, 50], [s * 69, -32, 54]], [[s * 69, -32, 54], [s * 74, -30, 44]], [[s * 74, -30, 44], [s * 74, -18, 42], [s * 71, -6, 46]], [[s * 71, -6, 46], [s * 77, -6, 32]], [[s * 77, -6, 32], [s * 79, 2, 24], [s * 80, 10, 14]]])} c={c} lw={4.4} />)}
    <SchnauzE b={b} g={p.g} sprich={p.sprich ?? 0} c={c} k={k + 'sn'} gross={1.36} strich={TU} />
    <Hut w={w} schwung={p.schwung ?? 0} k={k + 'hu'} /></>} />; };

// ---------- Cousine: lange dunkle Haare, Mittelscheitel ----------
export const KopfCousine: React.FC<KopfDuProps> = (p) => { const w = blickW(p), b = bau(w), k = p.k, C = '#4B3E34', h = (p.schwung ?? 0) * 10;
  const hinten = zug(b, [[[0, -150, 0], [-52, -144, 0], [-88, -104, 0], [-98, -44, 0], [-98, 24, 0], [-110 + h, 96, 0], [-102 + h, 176, 0], [-116 + h * 1.5, 246, 0]], [[-116 + h * 1.5, 246, 0], [-70 + h, 236, 10], [-42, 150, 20], [0, 120, 20], [42, 150, 20], [70 + h, 236, 10], [116 + h * 1.5, 246, 0]], [[116 + h * 1.5, 246, 0], [102 + h, 176, 0], [112 + h, 96, 0], [98, 24, 0], [98, -44, 0], [88, -104, 0], [52, -144, 0], [0, -150, 0]]]);
  const seite = (s: 1 | -1): V[][] => [[[4, -146, 10], [s * 40, -140, 10], [s * 84, -106, 0], [s * 97, -48, 0], [s * 97, 24, 4], [s * 107 + h, 92, 10], [s * 99 + h, 168, 14], [s * 110 + h * 1.5, 238, 10]], [[s * 110 + h * 1.5, 238, 10], [s * 74 + h, 206, 26], [s * 66 + h, 150, 34], [s * 78, 90, 34], [s * 72, 34, 46], [s * 68, -14, 58], [s * 52, -62, 78], [s * 24, -92, 88], [4, -102, 90]], [[4, -102, 90], [3, -126, 60], [4, -146, 10]]];
  const L = zug(b, seite(-1)), R = zug(b, seite(1));
  const glz = (s: 1 | -1): V[][] => [[[s * 26, -118, 50], [s * 56, -96, 56], [s * 76, -58, 44], [s * 82, -14, 34]], [[s * 86, 40, 24], [s * 90 + h, 88, 24], [s * 84 + h, 140, 24]]], sch = (s: 1 | -1): V[][] => [[[s * 12, -124, 60], [s * 52, -86, 70], [s * 76, -20, 48], [s * 80, 50, 40], [s * 88 + h, 110, 30], [s * 82 + h, 170, 26]], [[s * 34, -136, 20], [s * 76, -96, 30], [s * 90, -30, 16], [s * 90, 40, 14]], [[s * 92 + h, 120, 14], [s * 92 + h, 170, 14], [s * 98 + h, 214, 12]]], scht = (s: 1 | -1): V[][] => [[[s * 70, -20, 60], [s * 78, 40, 44], [s * 84, 96, 40], [s * 74, 150, 36], [s * 84, 230, 30]], [[s * 84, 230, 30], [s * 60, 230, 40], [s * 56, 60, 70], [s * 60, -40, 80], [s * 70, -20, 60]]];
  return <Gesicht {...p} o={{wange: 0.95, kiefer: 0.88, kinn: 0.78, nase: 0.78, braue: 0.72, auge: 1.12, wimper: 1, lippe: 1}} w={w} ohren={false} haar={`${L} ${R}`} hinten={<Fm d={hinten} c={hexMix(C, TU, 0.45)} lw={6} />} danach={<>
    <Haar d={R} c={C} b={b} k={k + 'r'} schatten={scht(1)} glanz={glz(1)} schnitte={sch(1)} glanzC="#8B7868" /><Haar d={L} c={C} b={b} k={k + 'l'} schatten={scht(-1)} glanz={glz(-1)} schnitte={sch(-1)} glanzC="#8B7868" /></>} />; };

// ---------- Tante: grauer Bob, Brille ----------
export const KopfTante: React.FC<KopfDuProps> = (p) => { const w = blickW(p), b = bau(w), k = p.k, C = '#CFC5B5', h = (p.schwung ?? 0) * 9;
  const hinten = zug(b, [[[0, -150, 0], [-56, -142, 0], [-92, -98, 0], [-100, -34, 0], [-98, 30, 0], [-104 + h, 78, 0], [-86 + h, 112, 10]], [[-86 + h, 112, 10], [-40, 104, 10], [40, 104, 10], [86 + h, 112, 10]], [[86 + h, 112, 10], [104 + h, 78, 0], [98, 30, 0], [100, -34, 0], [92, -98, 0], [56, -142, 0], [0, -150, 0]]]);
  const li: V[][] = [[[-26, -148, 10], [-66, -134, 0], [-94, -92, 0], [-100, -32, 0], [-97, 30, 6], [-102 + h, 74, 12], [-80 + h, 108, 24]], [[-80 + h, 108, 24], [-70 + h, 70, 44], [-73, 26, 46], [-68, -16, 58], [-58, -52, 76], [-40, -80, 86], [-26, -96, 90]], [[-26, -96, 90], [-30, -124, 60], [-26, -148, 10]]];
  const re: V[][] = [[[-26, -148, 10], [16, -154, 10], [66, -136, 0], [94, -92, 0], [100, -32, 0], [97, 30, 6], [102 + h, 74, 12], [80 + h, 108, 24]], [[80 + h, 108, 24], [70 + h, 70, 44], [73, 26, 46], [70, -14, 56], [62, -40, 70]], [[62, -40, 70], [36, -52, 90], [6, -70, 96], [-26, -96, 90]], [[-26, -96, 90], [-30, -124, 60], [-26, -148, 10]]];
  const L = zug(b, li), R = zug(b, re);
  return <Gesicht {...p} o={{wange: 0.98, kiefer: 0.94, kinn: 0.86, nase: 0.92, braue: 0.72, brauC: '#8E877C', auge: 1.0, wimper: 1, lippe: 0.9, falten: 0.7}} w={w} ohren={false} haar={`${L} ${R}`} hinten={<Fm d={hinten} c={hexMix(C, TU, 0.4)} lw={6} />} danach={<>
    <BrilleP b={b} /><Haar d={L} c={C} b={b} k={k + 'l'} schatten={[[[-60, -40, 80], [-72, 20, 56], [-76, 70, 48], [-84, 110, 30], [-60, 116, 40], [-50, 0, 80], [-60, -40, 80]]]} glanz={[[[-44, -118, 50], [-74, -78, 44], [-84, -22, 34]]]} schnitte={[[[-28, -118, 66], [-60, -76, 66], [-78, -10, 40], [-80, 60, 34]], [[-46, -134, 20], [-84, -84, 20], [-92, -10, 14]]]} glanzC={WEISS} />
    <Haar d={R} c={C} b={b} k={k + 'r'} schatten={[[[60, -160, 0], [66, -96, 40], [62, -40, 70], [74, 20, 50], [74, 116, 40], [130, 116, 0], [130, -160, 0], [60, -160, 0]]]} glanz={[[[-6, -120, 60], [32, -108, 66], [58, -80, 60]], [[4, -100, 82], [30, -88, 82], [50, -66, 78]]]} schnitte={[[[-24, -124, 60], [16, -98, 82], [52, -56, 78]], [[-22, -138, 30], [40, -120, 46], [80, -66, 36], [88, 0, 24]], [[84, 20, 26], [88 + h, 62, 26], [80 + h, 96, 26]], [[-24, -108, 80], [2, -88, 92], [28, -66, 92]]]} glanzC={WEISS} /></>} />; };

// ---------- junge Nebenfiguren: Kopfbedeckung oder Locken als Schicht ----------
export const jungKopfP = (Oben: React.FC<{w: Blickwinkel; schwung: number; k: string}>, o: Bau = {}): React.FC<KopfDuProps> => (p) => { const w = blickW(p), b = bau(w); return <Gesicht {...p} o={{kiefer: 0.96, nase: 1, braue: 1.2, jung: true, ...o}} w={w} danach={<><Seiten b={b} c="#3B342C" /><Oben w={w} schwung={p.schwung ?? 0} k={p.k + 'ob'} /></>} />; };
