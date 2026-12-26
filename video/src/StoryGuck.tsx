// Story-Bild "Ich guck nur." (26.12.2026): für alle, die nach einem Video das Profil öffnen. Schlüsselloch, dahinter zwei Augen, die zum Folgen-Knopf schielen, Pfeil auf den echten Folgen-Knopf (Mitte x 863, y 121).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel, HELLW} from './components/Figuren2D';
import {passt} from './components/Wortbild';
import {Svg, Korn} from './components/Wortbuehne';
const {papier: P, tusche: K, rot: R} = SW, DR = '#A92C24', MESSING = '#E8A33D';
const T: React.FC<{y: number; gr: number; x?: number; s?: boolean; c?: string; fett?: number; children: React.ReactNode}> = ({y, gr, x = 490, s, c = P, fett = 850, children}) => <text x={x} y={y} textAnchor="middle" fontFamily={s ? 'Playfair Display' : F.sans} fontStyle={s ? 'italic' : undefined} fontWeight={s ? 800 : fett} fontSize={gr} letterSpacing={s ? -2 : -gr * 0.022} fill={c}>{children}</text>;
const LOCH = 'M 368 1168 A 172 172 0 1 1 612 1168 L 634 1408 Q 638 1430 616 1430 L 364 1430 Q 342 1430 346 1408 Z';
export const StoryGuck: React.FC = () => <Edel.Provider value><AbsoluteFill style={{background: R}}><Svg>
  <rect width={1080} height={1920} fill={R} />
  <g fill="none" stroke={DR} strokeWidth={9}><rect x={46} y={232} width={988} height={1470} rx={26} /><rect x={70} y={256} width={940} height={1422} rx={14} opacity={0.55} /></g>
  <T y={400} gr={passt('HALT DEINE FRESSE MIT', 'g', 745)}>HALT DEINE FRESSE MIT</T>
  <T s y={590} gr={passt('„Ich guck nur.“', 's', 800)}>„Ich guck nur.“</T>
  <T y={696} gr={55} fett={750}>Du bist längst auf meinem Profil.</T>
  <g transform="translate(0 -34)"><rect x={252} y={800} width={476} height={722} rx={238} fill="#8F5E17" transform="translate(12 16)" opacity={0.45} /><rect x={252} y={800} width={476} height={722} rx={238} fill={MESSING} stroke={K} strokeWidth={11} />
  <path d={LOCH} fill={K} stroke={K} strokeWidth={13} strokeLinejoin="round" />
  {[414, 566].map((x, i) => <g key={x}><ellipse cx={x} cy={1054} rx={63} ry={82} fill={HELLW} /><circle cx={x + 21} cy={1022} r={37} fill={K} /><circle cx={x + 34} cy={1008} r={11} fill={HELLW} /><path d={i ? 'M 518 938 Q 558 902 602 930' : 'M 362 950 Q 408 908 460 938'} fill="none" stroke={HELLW} strokeWidth={15} strokeLinecap="round" /></g>)}
  {[850, 1476].map((y) => <g key={y}><circle cx={490} cy={y} r={17} fill="#C98728" stroke={K} strokeWidth={6} /><path d={`M 480 ${y - 7} L 500 ${y + 7}`} stroke={K} strokeWidth={5} /></g>)}</g>
  <T s y={1622} gr={112}>Dann folg auch.</T>
  <g fill="none" stroke={P} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round"><path d="M 885 1560 C 1010 1420, 1010 900, 975 640 C 952 470, 905 350, 872 232" /><path d="M 832 276 L 870 226 L 918 260" /><ellipse cx={863} cy={121} rx={132} ry={68} transform="rotate(-4 863 121)" strokeWidth={11} /></g>
</Svg><Korn /></AbsoluteFill></Edel.Provider>;
