import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Jung, KopfAllein} from './components/SpassFiguren';
export const TestSpass: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#F3EEE4'}}><svg width={1080} height={1920}>
    {f < 30 && <>
      <Jung wer="du" x={280} y={620} s={0.8} f={f} ausdruck="lacht" haltung="zeigtrechts" dreh={12} k="a" /><Jung wer="er" x={800} y={620} s={0.8} f={f} ausdruck="gequaelt" haltung="ruht" dreh={-12} k="b" />
      <Jung wer="can" x={280} y={1240} s={0.8} f={f} ausdruck="lacht" haltung="handy" handy dreh={20} k="c" /><Jung wer="mia" x={800} y={1240} s={0.8} f={f} ausdruck="lacht" haltung="mundzu" dreh={-16} k="d" />
      <Jung wer="du" x={280} y={1860} s={0.8} f={f} ausdruck="feige" haltung="ruht" dreh={-6} blick={[0.8, 0]} k="e" /><Jung wer="er" x={800} y={1860} s={0.8} f={f} ausdruck="leer" haltung="handy" handy dreh={14} blick={[0.3, 0.6]} k="f" />
    </>}
    {f >= 30 && (['du', 'er', 'can', 'mia'] as const).map((w, i) => [-26, 0, 26].map((d, j) => <g key={w + j} transform={`translate(${200 + j * 340} ${280 + i * 460}) scale(1.25)`}><KopfAllein wer={w} ausdruck={(['laechelt', 'lacht', 'neutral'] as const)[j]} dreh={d} blick={[d / 45, 0]} k={'t' + i + j} /></g>))}
  </svg></AbsoluteFill>;
};
