// Story-Bild zu #15 (27.12.2026): "Ich würde nie fremdgehen." auf das Folgen gedreht. Handy im Dunkeln, Nachricht vom Kanal, trauriges Herz, Pfeil auf den echten Folgen-Knopf (Mitte x 863, y 121).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel, HELLW} from './components/Figuren2D';
import {KanalAvatar} from './components/AppEcht';
import {passt} from './components/Wortbild';
import {Svg, Korn} from './components/Wortbuehne';
const {papier: P, tusche: K, rot: R} = SW, NACHT = '#1B1A17', WAND = '#D9CFBD', G = '#8A8172';
const T: React.FC<{y: number; gr: number; x?: number; s?: boolean; c?: string; fett?: number; anker?: 'middle' | 'start' | 'end'; children: React.ReactNode}> = ({y, gr, x = 490, s, c = P, fett = 850, anker = 'middle', children}) => <text x={x} y={y} textAnchor={anker} fontFamily={s ? 'Playfair Display' : F.sans} fontStyle={s ? 'italic' : undefined} fontWeight={s ? 800 : fett} fontSize={gr} letterSpacing={s ? -2 : -gr * 0.022} fill={c}>{children}</text>;
const HERZ = 'M 0 130 C -190 10 -170 -130 -78 -130 C -28 -130 0 -92 0 -66 C 0 -92 28 -130 78 -130 C 170 -130 190 10 0 130 Z';
export const StoryTreu: React.FC = () => <Edel.Provider value><AbsoluteFill style={{background: NACHT}}><Svg>
  <defs><radialGradient id="stSchein"><stop offset="0" stopColor="#6B6253" stopOpacity={0.95} /><stop offset="1" stopColor="#1B1A17" stopOpacity={0} /></radialGradient><clipPath id="stGlas"><rect x={228} y={772} width={524} height={736} rx={62} /></clipPath></defs>
  <rect width={1080} height={1920} fill={NACHT} /><ellipse cx={490} cy={1140} rx={640} ry={640} fill="url(#stSchein)" />
  <T y={386} gr={passt('HALT DEINE FRESSE MIT', 'g', 700)}>HALT DEINE FRESSE MIT</T>
  <T s y={540} gr={passt('„Ich würde nie', 's', 700)}>„Ich würde nie</T>
  <T s y={676} gr={passt('„Ich würde nie', 's', 700)} c="#E4574C">fremdgehen.“</T>
  <rect x={206} y={750} width={568} height={780} rx={84} fill="#0C0B0A" stroke="#4A443A" strokeWidth={7} /><rect x={228} y={772} width={524} height={736} rx={62} fill={WAND} />
  <g clipPath="url(#stGlas)"><g transform="translate(490 1368) scale(0.8)" strokeLinejoin="round" strokeLinecap="round"><path d={HERZ} fill={R} stroke={K} strokeWidth={11} />
    {[-50, 50].map((x, i) => <g key={x}><ellipse cx={x} cy={-34} rx={33} ry={42} fill={HELLW} stroke={K} strokeWidth={6} /><circle cx={x + 6} cy={-50} r={18} fill={K} /><circle cx={x + 12} cy={-57} r={6} fill={HELLW} /><path d={i ? 'M 28 -98 L 82 -80' : 'M -28 -98 L -82 -80'} fill="none" stroke={K} strokeWidth={11} /></g>)}
    <path d="M -24 56 Q 0 32 24 56" fill="none" stroke={K} strokeWidth={10} /><path d="M 68 14 C 52 40 54 62 68 62 C 82 62 84 40 68 14 Z" fill="#A9CBE0" stroke={K} strokeWidth={6} /></g></g>
  <rect x={420} y={792} width={140} height={38} rx={19} fill="#0C0B0A" /><T y={946} gr={118} fett={700} c={K}>00:14</T>
  <rect x={92} y={994} width={796} height={240} rx={50} fill="#000" opacity={0.35} transform="translate(8 16)" /><rect x={92} y={994} width={796} height={240} rx={50} fill={HELLW} stroke={K} strokeWidth={8} />
  <KanalAvatar cx={172} cy={1076} r={48} />
  <T anker="start" x={242} y={1062} gr={36} fett={800} c={K}>Halt deine Fresse</T><T anker="end" x={850} y={1062} gr={30} fett={500} c={G}>jetzt</T>
  <T anker="start" x={242} y={1132} gr={54} fett={700} c={K}>Du guckst meine Videos.</T><T anker="start" x={242} y={1200} gr={54} fett={700} c={K}>Und folgst anderen.</T>
  <T s y={1664} gr={passt('Bleib treu. Folg mir.', 's', 770)}>Bleib treu. Folg mir.</T>
  <g fill="none" stroke={P} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round"><path d="M 905 1590 C 1010 1450, 1008 900, 975 640 C 952 470, 905 350, 872 232" /><path d="M 832 276 L 870 226 L 918 260" /><ellipse cx={863} cy={121} rx={132} ry={68} transform="rotate(-4 863 121)" strokeWidth={11} /></g>
</Svg><Korn /></AbsoluteFill></Edel.Provider>;
