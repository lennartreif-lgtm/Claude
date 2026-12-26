// Requisiten für Paket 44 "Nicht alle Männer.": Straße bei Nacht, Laterne, Oma mit Rollator, Schlüssel, weiße Fahne, Dampf. Stil Klare Form.
import React from 'react';
import {F} from '../theme';
import {TU, PA, GR, HELLW, Figur, spiel} from './Figuren2D';
import {cl, mix} from './Kamera';
const n = (v: number) => +v.toFixed(1);
export const NACHT = '#1B1916', HAUS = '#26231E', FERN = '#5F584C';
/** Häuserzeile, x läuft mit der Kamera langsamer mit */
export const Haeuser: React.FC<{dx?: number; y?: number}> = ({dx = 0, y = 1500}) => <g transform={`translate(${n(dx)} 0)`}>{([[-420, 300, 520], [-110, 260, 660], [160, 320, 470], [490, 250, 590], [750, 330, 700], [1090, 280, 500], [1380, 320, 640], [1710, 300, 520], [2020, 340, 680]] as const).map(([x, b, h], i) => <g key={i}>
  <path d={`M ${x} ${y} V ${y - h} L ${x + b / 2} ${y - h - 90} L ${x + b} ${y - h} V ${y} Z`} fill={HAUS} />{[0, 1, 2].flatMap((r) => [0, 1].map((s) => <rect key={`${r}${s}`} x={x + b * (0.2 + 0.38 * s)} y={y - h + 60 + r * 150} width={b * 0.2} height={76} rx={5} fill={(i * 7 + r * 5 + s * 3) % 11 === 0 ? '#6E6553' : '#312D27'} />))}</g>)}
  <rect x={-900} y={y} width={3600} height={900} fill="#211E1A" /></g>;
export const Laterne: React.FC<{x: number; y: number; h: number; an: number}> = ({x, y, h, an}) => <g transform={`translate(${n(x)} ${n(y)})`}>
  {an > 0 && <><path d={`M 62 ${-h + 46} L 250 10 Q 90 44 -120 10 Z`} fill="#F3EEE4" opacity={0.2 * an} /><ellipse cx={66} cy={8} rx={186} ry={26} fill="#F3EEE4" opacity={0.24 * an} /></>}
  <path d={`M 0 0 V ${-h + 60} Q 0 ${-h} 62 ${-h}`} fill="none" stroke="#5A5348" strokeWidth={13} strokeLinecap="round" /><path d={`M 24 ${-h + 40} L 38 ${-h - 4} H 88 L 102 ${-h + 40} Z`} fill={an > 0.5 ? HELLW : '#3B352D'} stroke="#5A5348" strokeWidth={7} strokeLinejoin="round" /><path d="M -20 0 H 20" stroke="#5A5348" strokeWidth={16} strokeLinecap="round" /></g>;
/** Oma, Füße auf y. Höhe etwa 760 mal s */
export const Oma: React.FC<{x: number; y: number; s: number; t: number; an: number}> = ({x, y, s, t, an}) => { const q = spiel({k: 3, l: [{t: -9, a: 'tisch'}], r: [{t: -9, a: 'tisch'}], x: [[-9, 0.4]], miene: [[-9, 'froh']]}, t, t), w = 2 * Math.sin(t * 2.2);
  return <g transform={`translate(${n(x)} ${n(y)}) scale(${s})`} style={an < 1 ? {filter: `brightness(${n(mix(0.16, 1, an))})`} : undefined}>
    {[-1, 1].map((g) => <g key={g} strokeLinecap="round" fill="none"><path d={`M ${g * 46} -170 V -26`} stroke={TU} strokeWidth={43} /><path d={`M ${g * 46} -170 V -26`} stroke="#CFC7B8" strokeWidth={32} /><path d={`M ${g * 40} -16 H ${g * 40 + 40}`} stroke={TU} strokeWidth={40} /></g>)}
    <g transform={`translate(0 -262) rotate(${n(w * 0.3)})`}><Figur wer="tante" x={0} y={0} q={q} offen /><path d="M -146 -20 C -158 60 -168 110 -172 146 C -60 168 60 168 172 146 C 168 110 158 60 146 -20 Z" fill="#A79F92" stroke={TU} strokeWidth={5.5} strokeLinejoin="round" /><path d="M -143 -18 C -60 -6 60 -6 143 -18" stroke="#A79F92" strokeWidth={9} /></g>
    <g fill="none" stroke={TU} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round"><path d="M -196 -292 H -150 L -170 -40 M 196 -292 H 150 L 170 -40 M -160 -170 H 160" /><path d="M -132 -172 H 132 L 112 -76 H -112 Z" fill={HELLW} strokeWidth={8} /><path d="M -120 -124 H 120 M -66 -170 L -58 -78 M 0 -170 V -78 M 66 -170 L 58 -78" strokeWidth={5} /></g>
    {[-1, 1].map((g) => <circle key={g} cx={g * 172} cy={-24} r={25} fill={GR} stroke={TU} strokeWidth={9} />)}</g>; };
/** Schlüssel, der zwischen den Fingern heraussteht. Ursprung: Handgelenk in Figurkoordinaten, zeigt nach links */
export const Schluessel: React.FC<{t: number}> = ({t}) => { const p = 9 * Math.sin(t * 5.2); return <g strokeLinejoin="round" strokeLinecap="round">
  <g transform={`translate(-14 26) rotate(${n(p)})`}><circle cx={0} cy={20} r={15} fill="none" stroke={TU} strokeWidth={7} /><g transform="translate(6 34) rotate(8)"><path d="M -5 34 V 92 H 5 V 84 H 15 V 75 H 5 V 68 H 13 V 59 H 5 V 34 Z" fill={GR} stroke={TU} strokeWidth={4.5} /><circle cx={0} cy={18} r={18} fill={GR} stroke={TU} strokeWidth={5} /><circle cx={0} cy={12} r={5.5} fill={PA} stroke={TU} strokeWidth={4} /></g></g>
  <path d="M -26 -8 H -108 L -118 1 L -108 9 H -104 V 25 H -91 V 9 H -80 V 20 H -67 V 9 H -26 Z" fill="#A79F92" stroke={TU} strokeWidth={5} /><path d="M -34 0 H -100" stroke={TU} strokeWidth={3} /></g>; };
/** Weiße Fahne am Stock, Ursprung: Stockspitze. b, h: Tuch */
export const Fahne: React.FC<{t: number; b?: number; h?: number; children?: React.ReactNode}> = ({t, b = 720, h = 440, children}) => { const r = (u: number, v: number) => [u * b, v * h + 17 * u * Math.sin(t * 4.2 - u * 5) + 10 * u], kante = (v: number, zur: boolean) => Array.from({length: 13}, (_, i) => r(zur ? 1 - i / 12 : i / 12, v)).map((p) => `${n(p[0])} ${n(p[1])}`).join(' L ');
  return <g strokeLinejoin="round" strokeLinecap="round"><path d="M 0 -26 V 1900" stroke={TU} strokeWidth={26} /><path d="M 0 -26 V 1900" stroke="#CFC6B5" strokeWidth={14} /><circle cx={0} cy={-34} r={17} fill={HELLW} stroke={TU} strokeWidth={6} /><path d={`M ${kante(0, false)} L ${kante(1, true)} Z`} fill={HELLW} stroke={TU} strokeWidth={7} />
    <g transform={`translate(0 ${n(7 * Math.sin(t * 4.2 - 2.6))}) rotate(${n(0.7 * Math.sin(t * 4.2 - 2.4))})`}>{children}</g></g>; };
/** Dampf aus dem Ohr, sd: Seite */
export const Dampf: React.FC<{x: number; y: number; sd: 1 | -1; dt: number; c?: string}> = ({x, y, sd, dt, c = HELLW}) => dt <= 0 ? null : <g>{[0, 1, 2, 3, 4].map((i) => { const u = ((dt - i * 0.17) / 0.85); if (u <= 0 || dt - i * 0.17 > 3) return null; const v = u % 1, r = mix(20, 74, v); return <circle key={i} cx={n(x + sd * (8 + 175 * v))} cy={n(y - 150 * v * v - 12 * Math.sin(i * 2 + v * 4))} r={n(r)} fill={c} stroke={TU} strokeWidth={5.5} opacity={cl((1 - v) * 3)} />; })}</g>;
export const SCHRIFT = F, PAPIER = PA;
