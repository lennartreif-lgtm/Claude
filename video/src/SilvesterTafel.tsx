// Prüfblatt für die Bauteile aus SilvesterWelt.tsx, Bild 0 bis 2. Nicht Teil eines Videos.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Figur, spiel} from './components/Figuren2D';
import type {Rolle} from './components/Figuren2D';
import {SilvesterRaum, Tisch, Krug, Wasserglas, Aufkleber, Abzieh, Schaumbart, BierInnen, KrugWand, Krugloch, TH} from './components/SilvesterWelt';
const D: Rolle = {k: 3, l: [{t: -9, a: 'wasser'}], r: [{t: -9, a: 'krug'}], miene: [[-9, 'stolz']]};
const T: Rolle = {k: 3, l: [{t: -9, a: 'klebt'}], r: [{t: -9, a: 'trinkt'}], miene: [[-9, 'zu']]};
export const SilvesterTafel: React.FC = () => { const f = useCurrentFrame(), t = 1.2, S: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#F3EEE4'}}><svg width={1080} height={1920}>{children}</svg></AbsoluteFill>;
  if (f === 1) return <S><BierInnen t={t} aus={0.5} da={1} /></S>;
  if (f === 2) return <S><KrugWand t={t} druck={<text x={540} y={1000} fontSize={250} fontWeight={800} textAnchor="middle">DROGE</text>} sticker={<g transform="translate(540 920)"><Abzieh p={0.4} wort="FEIERN" s={3} /></g>} /></S>;
  if (f === 3) return <S><Krugloch t={t} c={[500, 880]} r={330} /></S>;
  return <S><SilvesterRaum t={t} w={t} raketen={[{t: 0.6, x: 250, y: 200, r: 210}, {t: 0.2, x: 800, y: 80, r: 180}]} />
    <Figur wer="du" x={330} y={TH} s={1.1} q={spiel(D, 0, t)} lippe={<Schaumbart t={t} tropf={0.4} />} zwischen={<g transform="translate(-6 -108) rotate(-4)"><Aufkleber wort="GESELLIG" s={0.8} /></g>} halt={{l: <g transform="translate(34 6)"><Wasserglas t={t} s={0.9} /></g>, r: <g transform="translate(-163 0)"><Krug t={t} ueber={0.8} druck={<text y={40} fontSize={92} fontWeight={800} textAnchor="middle">120</text>} /></g>}} />
    <Figur wer="du" x={820} y={TH} s={0.9} q={spiel(T, 0, t)} halt={{r: <g transform="translate(-163 0)"><Krug t={t} voll={0.6} schaum={0.4} kipp={-4} /></g>}} />
    <Tisch t={t} /><g transform={`translate(180 ${TH + 20})`}><Krug t={t} voll={0.05} s={0.9} /></g><g transform={`translate(620 1500)`}><Krug t={t} voll={0.6} kipp={14} schaum={0.8} /></g><g transform="translate(300 1560) scale(1.4)"><Aufkleber wort="SÜCHTIG" /></g></S>; };
