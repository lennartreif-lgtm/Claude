// Alle Personen im Stil "Klare Form" auf einen Blick, zum Prüfen von Köpfen, Händen und Posen.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Figur, TYPEN, spiel, POSE, MIENE} from './components/Figuren2D';
import type {Wer, PoseName, Rolle} from './components/Figuren2D';
import {Weinglas} from './components/Spiel';
const NAMEN = Object.keys(TYPEN) as Wer[], POSEN = Object.keys(POSE) as PoseName[], MIEN = Object.keys(MIENE) as (keyof typeof MIENE)[];
export const Figurentafel: React.FC<{art: 'leute' | 'posen'}> = ({art}) => { const t = useCurrentFrame() / 30, n = art === 'leute' ? NAMEN.length : POSEN.length, sp = art === 'leute' ? 4 : 5, b = 1080 / sp;
  return <AbsoluteFill style={{background: '#F3EEE4'}}><svg width={1080} height={1920}>{Array.from({length: n}, (_, i) => { const a = art === 'leute' ? 'ruhe' : POSEN[i], r: Rolle = {k: i, l: [{t: -9, a}], r: [{t: -9, a}], miene: [[-9, MIEN[i % MIEN.length]]], x: [[-9, art === 'leute' ? ((i % 3) - 1) * 0.6 : 0]]}, hat = POSE[a].hand === 'griff'; return <g key={i}><Figur wer={art === 'leute' ? NAMEN[i] : 'du'} x={b * ((i % sp) + 0.5)} y={art === 'leute' ? 400 + 450 * Math.floor(i / sp) : 340 + 360 * Math.floor(i / sp)} s={art === 'leute' ? 0.68 : 0.42} q={spiel(r, t, t)} halt={hat ? {l: <g transform="translate(24 -24)"><Weinglas s={0.86} /></g>} : undefined} /><text x={b * ((i % sp) + 0.5)} y={(art === 'leute' ? 430 : 366) + (art === 'leute' ? 450 : 360) * Math.floor(i / sp)} fontSize={22} textAnchor="middle" fontFamily="Inter Tight">{art === 'leute' ? NAMEN[i] + ' ' + MIEN[i % MIEN.length] : a}</text></g>; })}</svg></AbsoluteFill>; };
