import React from 'react';
import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import * as A from '../components/AutoWelt';

const Blatt: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#F3EEE4'}}>{children}</AbsoluteFill>;
const S: Record<string, React.FC> = {
  Heck: () => <Blatt><A.Landstrasse weg={6} /><A.AutoHeck {...A.heckLage(9)} /><A.AutoHeck x={540} y={1500} s={2.3} /></Blatt>,
  Innen: () => <Blatt><A.AutoInnen weg={6} /></Blatt>,
  Tacho: () => <Blatt><A.Tacho x={540} y={760} r={380} /></Blatt>,
  Rueck: () => <Blatt><A.AutoRueckbank weg={6} /></Blatt>,
  Handy: () => <Blatt><A.HandyNachricht x={540} y={880} rot={-4} /></Blatt>,
  Klinik: () => <Blatt><A.Krankenzimmer /></Blatt>,
  CoverAuto: A.CoverAuto,
  S2: () => <Blatt><div style={{transformOrigin: '0 0', transform: `translate(${A.INNEN_S2.x}px, ${A.INNEN_S2.y}px) scale(${A.INNEN_S2.s})`}}><A.AutoInnen weg={6} abstand={4.6} bremse={1} /></div></Blatt>,
  Test1: () => <Blatt><A.Krankenzimmer lehne={0} decke={false} />{Object.values(A.bettAnker(0)).slice(0, 5).map((p, i) => <div key={i} style={{position: 'absolute', left: (p as number[])[0] - 8, top: (p as number[])[1] - 8, width: 16, height: 16, borderRadius: 8, background: '#C8372D'}} />)}</Blatt>,
  Test2: () => <Blatt><A.AutoInnen weg={143.7} lenk={-18} abstand={9} tempo={63} hupe={1} />{[280, 80].map((g) => { const [x, y] = A.lenkradPunkt(g, -18); return <div key={g} style={{position: 'absolute', left: x - 12, top: y - 12, width: 24, height: 24, borderRadius: 12, background: '#C8372D'}} />; })}</Blatt>,
};
registerRoot(() => <>{Object.entries(S).map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={1} fps={30} width={1080} height={1920} />)}</>);
