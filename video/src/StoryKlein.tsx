// Story-Bild zu #19 (28.12.2026): der Kanal als Datingprofil. Er ist 1,70 m und wird weggewischt. Pfeil auf den echten Folgen-Knopf (Mitte x 863, y 121).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel, HELLW} from './components/Figuren2D';
import type {Rolle} from './components/Figuren2D';
import {KanalAvatar} from './components/AppEcht';
import {passt} from './components/Wortbild';
import {Nope} from './components/WerteWelt';
import {Svg, Korn} from './components/Wortbuehne';
import {Schwein} from './Werte50';
const {papier: P, tusche: K, rot: R} = SW, G = '#8A8172';
const T: React.FC<{y: number; gr: number; x?: number; s?: boolean; c?: string; fett?: number; anker?: 'middle' | 'start' | 'end'; children: React.ReactNode}> = ({y, gr, x = 490, s, c = P, fett = 850, anker = 'middle', children}) => <text x={x} y={y} textAnchor={anker} fontFamily={s ? 'Playfair Display' : F.sans} fontStyle={s ? 'italic' : undefined} fontWeight={s ? 800 : fett} fontSize={gr} letterSpacing={s ? -2 : -gr * 0.022} fill={c}>{children}</text>;
const ER: Rolle = {l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0]], y: [[-9, 0.1]], miene: [[-9, 'traurig']]};
export const StoryKlein: React.FC = () => <Edel.Provider value><AbsoluteFill style={{background: R}}><Svg>
  <defs><clipPath id="skBild"><path d="M 190 1210 V 704 a 60 60 0 0 1 60 -60 H 730 a 60 60 0 0 1 60 60 V 1210 Z" /></clipPath></defs>
  <rect width={1080} height={1920} fill={R} />
  <T x={470} y={388} gr={passt('ZU KLEIN', 'g', 600)}>ZU KLEIN</T>
  <T s x={470} y={536} gr={passt('zum Daten.', 's', 620)}>zum Daten.</T>
  <g transform="translate(0 -28) rotate(-3 490 1060)">
    <rect x={190} y={644} width={600} height={826} rx={60} fill={K} opacity={0.35} transform="translate(12 20)" />
    <rect x={190} y={644} width={600} height={826} rx={60} fill={HELLW} />
    <g clipPath="url(#skBild)"><rect x={190} y={644} width={600} height={570} fill="#D3CAB8" /><Schwein o={ER} t={1.1} x={490} y={1440} s={1.2} ab={-9} /><path d="M 190 800 H 790" stroke={R} strokeWidth={11} strokeDasharray="30 20" /><rect x={216} y={690} width={236} height={82} rx={18} fill={R} /><T x={334} y={750} gr={54} fett={900}>AB 1,80</T></g>
    <path d="M 190 1210 H 790" stroke={K} strokeWidth={9} /><rect x={190} y={644} width={600} height={826} rx={60} fill="none" stroke={K} strokeWidth={12} />
    <T anker="start" x={232} y={1290} gr={56} c={K}>Halt deine Fresse</T><T anker="start" x={232} y={1372} gr={78} fett={900} c={R}>1,70 m</T><T anker="start" x={232} y={1432} gr={40} fett={600} c={G}>Sagt dir trotzdem die Wahrheit.</T>
    <KanalAvatar cx={722} cy={1348} r={46} />
    <Nope x={672} y={1112} s={0.92} u={1} />
  </g>
  <T y={1604} gr={passt('ZUM FOLGEN', 'g', 560)}>ZUM FOLGEN</T><T s y={1716} gr={passt('groß genug.', 's', 560)}>groß genug.</T>
  <g fill="none" stroke={P} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round"><path d="M 830 1650 C 1010 1560, 1016 940, 985 660 C 962 470, 910 350, 874 232" /><path d="M 834 276 L 872 226 L 920 260" /><ellipse cx={863} cy={121} rx={132} ry={68} transform="rotate(-4 863 121)" strokeWidth={11} /></g>
</Svg><Korn /></AbsoluteFill></Edel.Provider>;
