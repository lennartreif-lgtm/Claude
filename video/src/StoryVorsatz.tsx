// Story-Bild zu #18 (31.12.2026): Vorsätze-Zettel, drei scheitern, der vierte (Folgen) dauert eine Sekunde. Der rote Stift hakt ab und kringelt den echten Folgen-Knopf ein (Mitte x 863, y 121).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {passt} from './components/Wortbild';
import {Svg, Korn} from './components/Wortbuehne';
const {papier: P, tusche: K} = SW, ROT = '#E5483B', TINTE = '#C8372D';
const T: React.FC<{y: number; gr: number; x?: number; s?: boolean; c?: string; children: React.ReactNode}> = ({y, gr, x = 440, s, c = P, children}) => <text x={x} y={y} textAnchor="middle" fontFamily={s ? 'Playfair Display' : F.sans} fontStyle={s ? 'italic' : undefined} fontWeight={s ? 800 : 850} fontSize={gr} letterSpacing={s ? -2 : -gr * 0.022} fill={c}>{children}</text>;
const H: React.FC<{x: number; y: number; gr: number; c?: string; a?: 'start' | 'end'; children: React.ReactNode}> = ({x, y, gr, c = K, a = 'start', children}) => <text x={x} y={y} textAnchor={a} fontFamily="Caveat" fontWeight={700} fontSize={gr} fill={c}>{children}</text>;
const PUNKTE: [string, string, number][] = [['Mehr Sport', 'bis 9. Januar', 318], ['Weniger Handy', 'bis 0:04 Uhr', 412], ['Ex nicht schreiben', 'bis 3:12 Uhr', 520]];
export const StoryVorsatz: React.FC = () => <AbsoluteFill style={{background: K}}><Svg>
  <T y={400} gr={passt('DEINE VORSÄTZE', 'g', 640)}>DEINE VORSÄTZE</T>
  <T s y={500} gr={passt('halten eh nicht.', 's', 560)} c={ROT}>halten eh nicht.</T>
  <g transform="translate(100 570) rotate(-2.5 340 450)">
    <path d="M 14 18 H 694 V 918 H 14 Z" fill="#000" opacity={0.45} />
    <path d="M 0 0 H 680 V 900 L 640 888 L 596 902 L 548 890 L 500 903 L 452 889 L 404 902 L 356 890 L 308 903 L 260 889 L 212 902 L 164 890 L 116 903 L 68 889 L 0 900 Z" fill="#FFFDF7" />
    {[156, 342, 528, 714].map((y) => <path key={y} d={`M 40 ${y} H 640`} stroke="#DDD3C0" strokeWidth={3} />)}
    <path d="M 270 -34 L 412 -26 L 408 28 L 266 20 Z" fill="#D9CDB6" opacity={0.95} />
    <H x={48} y={122} gr={104}>2027</H>
    {PUNKTE.map(([a, b, w], i) => <g key={a}>
      <H x={48} y={238 + i * 186} gr={82}>{a}</H>
      <path d={`M 38 ${216 + i * 186} C ${w * 0.35} ${204 + i * 186}, ${w * 0.7} ${228 + i * 186}, ${w + 60} ${208 + i * 186}`} fill="none" stroke={K} strokeWidth={6} strokeLinecap="round" />
      <H x={636} y={318 + i * 186} gr={74} a="end" c="#8B8375">{b}</H></g>)}
    <H x={134} y={802} gr={92} c={TINTE}>Hier folgen</H>
    <H x={636} y={872} gr={66} a="end" c={TINTE}>1 Sekunde</H>
    <path d="M 48 776 L 76 806 L 122 730" fill="none" stroke={TINTE} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
  </g>
  <T y={1612} gr={passt('DEN SCHAFFST', 'g', 560)}>DEN SCHAFFST</T><T s y={1730} gr={passt('sogar du.', 's', 470)} c={ROT}>sogar du.</T>
  <g fill="none" stroke={ROT} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round"><path d="M 690 1700 C 900 1650, 1000 1200, 965 760 C 945 520, 910 350, 874 232" /><path d="M 834 276 L 872 226 L 920 260" /><ellipse cx={863} cy={121} rx={132} ry={68} transform="rotate(-4 863 121)" strokeWidth={11} /></g>
</Svg><Korn /></AbsoluteFill>;
