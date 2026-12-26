// WORTBILD (Paket 44): gesprochene Wörter groß im Bild statt Untertitelbalken. Zwei Schriften: 'g' fette Grotesk, 's' kursive Serifen für das Reizwort, 'k' klein.
// Jedes Wort kommt genau zu seiner Zeit, wird nie breiter als sein Platz (x 100 bis 880) und geht als ganze Zeile.
import React from 'react';
import B from './breiten.json';
import {F} from '../theme';
import {cl, mix, aus, ein} from './Kamera';
export type Stil = 'g' | 's' | 'k';
export type Wort = [text: string, ab: number, st?: Stil, farbe?: string];
const ENG = {g: -0.035, k: -0.02, s: -0.02};
const zb = (s: string, st: Stil) => [...s].reduce((a, c) => a + ((B as Record<string, Record<string, number>>)[st === 's' ? 's' : 'g'][c] ?? 0.6) * (st === 'k' ? 0.97 : 1) + ENG[st], 0);
/** Schriftgröße, die s auf die Breite b bringt */
export const passt = (s: string, st: Stil, b: number) => b / zb(s, st);
export type ZeileP = {t: number; y: number; w: Wort[]; gr: number; x?: number; max?: number; c: string; bis?: number; spalt?: number; faktor?: number};
/** Lage der Wörter: linke Kante, Breite, Größe. Reizwörter dürfen über faktor größer sein als der Rest der Zeile */
export const setze = ({w, gr, x = 490, max = 780, spalt = 0.26, faktor = 1}: Pick<ZeileP, 'w' | 'gr' | 'x' | 'max' | 'spalt' | 'faktor'>) => {
  const roh = w.map(([s, , st = 'g']) => zb(s, st) * gr * (st === 's' ? faktor : 1)), voll = roh.reduce((a, b) => a + b, 0) + (w.length - 1) * spalt * gr, k = Math.min(1, max / voll);
  let l = x - (voll * k) / 2; return w.map((q, i) => { const o = {l, b: roh[i] * k, gr: gr * k * (q[2] === 's' ? faktor : 1)}; l += o.b + spalt * gr * k; return o; });
};
/** Mitte und Radius des Schlusspunkts der letzten Schrift in der Zeile */
export const punkt = (z: Pick<ZeileP, 'w' | 'gr' | 'x' | 'max' | 'spalt' | 'faktor' | 'y'>): [number, number, number] => { const q = setze(z), e = q[q.length - 1]; return [e.l + e.b - 0.12 * e.gr, z.y - 0.055 * e.gr, 0.075 * e.gr]; };
export const Zeile: React.FC<ZeileP> = (p) => {
  const {t, y, w, c, bis = 99} = p, lg = setze(p), o = cl((t - bis + 0.1) / 0.14);
  if (o >= 1) return null;
  return <g transform={`translate(0 ${(-34 * ein(o)).toFixed(1)})`} opacity={1 - o}>{w.map(([s, ab, st = 'g', fa], i) => {
    const d = st === 's' ? 0.3 : 0.2, u = (t - ab + 0.05) / d; if (u <= 0) return null;
    const v = aus(cl(u)), {l, b, gr} = lg[i], mx = l + b / 2, my = y - gr * 0.33, sk = mix(st === 's' ? 0.72 : 0.84, 1, v), un = (st === 's' ? 16 : 10) * (1 - v) + 8 * o;
    return <g key={i} transform={`translate(${mx.toFixed(1)} ${(my + (st === 's' ? 46 : 26) * (1 - v)).toFixed(1)}) rotate(${(st === 's' ? -4 * (1 - v) : 0).toFixed(2)}) scale(${sk.toFixed(4)})`} opacity={cl(u * 3)} style={un > 0.4 ? {filter: `blur(${un.toFixed(1)}px)`} : undefined}>
      <text x={-b / 2} y={gr * 0.33} fontFamily={st === 's' ? F.serif : F.sans} fontStyle={st === 's' ? 'italic' : undefined} fontWeight={st === 's' ? 700 : st === 'k' ? 650 : 800} fontSize={gr} letterSpacing={ENG[st] * gr} fill={fa ?? c}>{s}</text></g>; })}</g>;
};
