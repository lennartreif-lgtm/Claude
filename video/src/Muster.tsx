// Stilmuster (25.12.2026): dieselben sechs Sekunden am Tisch in drei eigenen Zeichenstilen, als Vorlage für die nächsten Videos.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Stube, Tafel, Essen} from './components/WitzWelt';
import {Weinglas} from './components/Spiel';
import {Stilfigur, armZug, zug} from './components/Stilfiguren';
import type {Stil, Haltung, Zug} from './components/Stilfiguren';
const TH = 1040, LANG = 7.6;
export const MUSTER_FRAMES = Math.round(LANG * 30);
const lid = (t: number, ...ts: number[]) => ts.reduce((m, a) => Math.max(m, t > a && t < a + 0.24 ? Math.sin((Math.PI * (t - a)) / 0.24) ** 0.6 : 0), 0);
const reden = (t: number, a: number, e: number) => (t < a || t > e ? 0 : Math.max(0, 0.55 + 0.45 * Math.sin(t * 17)) * Math.max(0.15, 0.5 + 0.5 * Math.sin(t * 6.3 + 1)) * Math.min(1, (t - a) / 0.15, (e - t) / 0.2));
const duBei = (t: number): Haltung => { const z = (k: Zug[]) => zug(k, t); return {biegen: z([[0, 0], [0.7, -1.6, 0.6], [1.2, 1.6, 1], [3.9, 0, 1.1], [4.9, 2.4, 1.2], [6.5, 0, 1]]), atem: Math.sin(t * 1.65), wackel: 5 * Math.sin(t * 1.65 - 0.6) + z([[0, 0], [1.3, 6, 0.8], [2.2, 0, 1]]),
  kopf: {x: z([[0, 0], [1.1, -0.25, 0.8], [4.3, 0.95, 0.8], [6.4, 0, 0.9]]), y: z([[0, 0], [0.8, -0.3, 0.5], [1.4, 0.15, 0.8], [3.4, 0, 0.8]]), roll: z([[0, 0], [1.3, -6, 1], [3.6, 0, 1], [4.4, 4, 0.9], [6.4, 0, 1]]), braue: z([[0, 0], [0.8, 1, 0.5], [2.9, 0.1, 0.8], [4.6, 1.1, 0.6], [6.3, 0, 0.8]]), schraeg: z([[0, 0], [1, -0.9, 0.6], [3.2, 0, 0.8], [4.6, 0.45, 0.6], [6.3, 0, 0.8]]), lid: lid(t, 0.45, 3.1, 4.35, 6.45), mund: z([[0, 0.55], [1.1, 0.8, 0.6], [4.5, -0.35, 0.6], [6.3, 0.55, 0.8]]), auf: reden(t, 1.5, 3.05), breit: z([[0, 0.9], [1.2, 1.05, 0.5], [4.5, 0.62, 0.6], [6.3, 0.9, 0.8]])},
  l: armZug([{t: 0, h: [-64, 78], w: 14, hand: 'locker'}], t), r: armZug([{t: 0, h: [66, 78], w: 168, hand: 'locker'}, {t: 0.85, h: [58, -118], w: 196, hand: 'herz', d: 1.05, bogen: -46}, {t: 5.0, h: [66, 78], w: 168, hand: 'locker', d: 1.15, bogen: 40}], t)}; };
const onBei = (t: number): Haltung => { const z = (k: Zug[]) => zug(k, t), la = z([[0, 0], [4.9, 1, 0.5], [6.1, 0, 0.7]]) * Math.sin(t * 11); return {biegen: z([[0, 0], [2.7, -2.2, 1.1], [4.6, 1.6, 1.1], [6.5, 0, 1]]), atem: Math.sin(t * 1.5 + 2) + la * 0.9, wackel: 7 * Math.sin(t * 1.5 + 1) + z([[0, 0], [2.6, -8, 0.8], [3.6, 0, 1.1]]),
  kopf: {x: z([[0, -0.1], [2.5, -0.95, 0.85], [4.8, -0.1, 0.9]]), y: z([[0, 0], [4.8, -0.35, 0.7], [6.3, 0, 0.8]]) + la * 0.06, roll: z([[0, 0], [2.6, -4, 1], [4.7, 5, 1], [6.4, 0, 1]]), braue: z([[0, 0], [2.9, 0.9, 0.5], [6.3, 0, 0.8]]), schraeg: z([[0, 0.3], [4.8, -0.5, 0.6], [6.3, 0.3, 0.8]]), lid: Math.max(lid(t, 1.2, 2.55), z([[0, 0], [4.95, 0.95, 0.35], [6.1, 0, 0.4]])), mund: z([[0, 0.3], [2.9, 0.75, 0.6], [4.8, 1.2, 0.5], [6.3, 0.3, 0.8]]), auf: z([[0, 0], [4.85, 0.72, 0.4], [6.05, 0, 0.5]]) + la * 0.1, breit: 1},
  l: armZug([{t: 0, h: [-92, -46], w: -40, hand: 'griff'}, {t: 3.15, h: [-160, -112], w: -62, hand: 'griff', d: 1.1, bogen: 24}, {t: 5.6, h: [-92, -46], w: -40, hand: 'griff', d: 1.2, bogen: -20}], t), r: armZug([{t: 0, h: [84, 84], w: 170, hand: 'locker'}], t),
  ding: <g transform="translate(26 -26)"><Weinglas s={0.86} kipp={-3 + 3 * Math.sin(t * 1.6) + z([[0, 0], [3.15, 7, 1], [4.4, 0, 0.8]])} schwapp={10 * Math.sin(t * 3.1)} voll={0.9} /></g>}; };
const NAME: Record<Stil, string> = {form: 'Muster 1: Klare Form', papier: 'Muster 2: Papierfigur', flaeche: 'Muster 3: Ohne Kontur'};
export const Muster: React.FC<{stil: Stil}> = ({stil}) => { const t = useCurrentFrame() / 30, z = 1.2 + 0.03 * Math.sin((t / LANG) * Math.PI);
  return <AbsoluteFill style={{background: PAPIER}}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><g transform={`translate(540 1010) scale(${z.toFixed(4)}) translate(-640 -880)`}>
    <g opacity={stil === 'form' ? 0.42 : 1}><Stube t={t} /></g><Stilfigur wer="onkel" stil={stil} x={892} y={TH} q={onBei(t)} t={t} haelt="l" /><Stilfigur wer="du" stil={stil} x={420} y={TH} q={duBei(t)} t={t} />
    <Tafel t={t} /><Essen t={t} ohne={['glas760', 'glas20']} /></g></svg>
    <div style={{position: 'absolute', left: 0, width: 1080, textAlign: 'center', top: 1500, fontFamily: 'Inter Tight, sans-serif', fontWeight: 700, fontSize: 52, color: '#1B1916'}}>{NAME[stil]}</div></AbsoluteFill>; };
const PAPIER = '#F3EEE4';
