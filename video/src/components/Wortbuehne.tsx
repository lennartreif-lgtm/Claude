// WORTBÜHNE (aus Paket 44 herausgezogen, 26.12.2026): was jede Folge im Schnitt "Wortbild" braucht. Bühne, Zoom um einen Punkt, Figur, Folgen-Karte, Papierkorn.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F} from '../theme';
import {SW} from './SchonWelt';
import {KANAL, KanalAvatar, TT_ROT} from './AppEcht';
import {Figur, spiel, HELLW} from './Figuren2D';
import type {Rolle, Wer} from './Figuren2D';
import {cl, mix, io, ein, aus, sanft, seg} from './Kamera';
const {papier: P, tusche: K} = SW;
export type Wd = {text: string; start: number; end: number; line: number};
export const n1 = (v: number) => +v.toFixed(2), weich = (u: number) => 0.5 * io(u) + 0.5 * sanft(u), lin = (x: number) => cl(x);
export const Svg: React.FC<{children?: React.ReactNode; clip?: string}> = ({children, clip}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'hidden', clipPath: clip}}>{children}</svg>;
export const Grund: React.FC<{c: string}> = ({c}) => <rect width={1080} height={1920} fill={c} />;
/** Zoom z um den Bildpunkt p, der dabei nach q wandert */
export const Um: React.FC<{p: [number, number]; q?: [number, number]; z: number; children: React.ReactNode}> = ({p, q = p, z, children}) => <g transform={`translate(${n1(q[0])} ${n1(q[1])}) scale(${z.toFixed(5)}) translate(${n1(-p[0])} ${n1(-p[1])})`}>{children}</g>;
/** Mundöffnung aus mund.json, nur zwischen a und e */
export const sprecher = (weg: number[], fps = 30) => (t: number, a: number, e: number) => { const i = t * fps, j = Math.floor(i), v = (q: number) => weg[q] ?? 0; return mix(v(j), v(j + 1), i - j) * seg(t, a - 0.05, a + 0.05, lin) * (1 - seg(t, e, e + 0.12, lin)); };
export const Fig: React.FC<{wer: Wer; o: Rolle; t: number; x: number; y: number; s: number; m?: number; fest?: number; w?: number; umriss?: boolean}> = ({wer, o, t, x, y, s, m = 0, fest = 0, w = t, umriss}) => { const f = <Figur wer={wer} x={x} y={y} s={s} q={spiel({ruhig: true, ...o}, t, w, {mund: m, fest})} offen />; return umriss ? <g style={{filter: 'grayscale(1) brightness(0.2) contrast(1.25)'}}>{f}</g> : f; };
/** wie Fig, dazu ein Ding in der Hand */
export const FigH: React.FC<{wer: Wer; o: Rolle; t: number; x: number; y: number; s: number; w?: number; m?: number; halt?: {l?: React.ReactNode; r?: React.ReactNode}}> = ({wer, o, t, x, y, s, w = t, m = 0, halt}) => <Figur wer={wer} x={x} y={y} s={s} q={spiel({ruhig: true, ...o}, t, w, {mund: m})} offen halt={halt} />;
/** Folgen-Karte: springt bei an auf, Tipp bei tipp, ist bei weg verschwunden */
export const FolgenKarte: React.FC<{t: number; an: number; tipp: number; weg: number; y?: number; steht?: boolean}> = ({t, an, tipp, weg, y = 1475, steht = false}) => { const u = aus((t - an) / 0.36), w = seg(t, weg - 0.24, weg, ein), g = t >= tipp, d = 1 - 0.07 * Math.sin(Math.PI * cl((t - tipp + 0.06) / 0.2)); if (u <= 0 || w >= 1) return null;
  return <g opacity={steht ? u : 1} transform={`translate(${y < 1300 ? n1(1000 * (1 - u + w)) : 0} ${n1(y - 1475 + (y < 1300 || steht ? 0 : 760 * (1 - u + w)))})`}><rect x={120} y={1392} width={740} height={166} rx={40} fill={HELLW} stroke={K} strokeWidth={6} /><KanalAvatar cx={206} cy={1475} r={58} /><text x={286} y={1465} fontFamily={F.sans} fontWeight={750} fontSize={33} letterSpacing={-1} fill={K}>{KANAL.name}</text><text x={286} y={1508} fontFamily={F.sans} fontWeight={550} fontSize={28} fill="#8E877C">Psycho-Fallen</text>
    <g transform={`translate(748 1475) scale(${d.toFixed(3)})`}><rect x={-92} y={-37} width={184} height={74} rx={18} fill={g ? '#DDD5C6' : TT_ROT} />{g ? <path d="M -24 0 L -7 18 L 26 -18" fill="none" stroke={K} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : <text y={11} textAnchor="middle" fontFamily={F.sans} fontWeight={750} fontSize={33} fill="#FFFFFF">Folgen</text>}</g></g>; };
/** Randschatten und Papierkorn über allem */
export const Korn: React.FC = () => <><AbsoluteFill style={{background: 'radial-gradient(circle at 46% 52%, rgba(27,25,22,0) 52%, rgba(27,25,22,.13) 100%)'}} />
  <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.05, mixBlendMode: 'multiply'}}><svg width={1080} height={1920}><filter id="korn"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#korn)" /></svg></AbsoluteFill></>;
export const PAP = P;
