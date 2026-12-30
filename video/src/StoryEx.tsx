// Story-Bild zu #16 (30.12.2026): nachts betrunken der Ex schreiben. Drück lieber auf Folgen. Pfeil auf den echten Folgen-Knopf (Mitte x 863, y 121).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel} from './components/Figuren2D';
import {WhatsAppChat} from './components/AppEcht';
import {passt} from './components/Wortbild';
import {Svg, Korn} from './components/Wortbuehne';
const {papier: P, tusche: K} = SW, ROT = '#E5483B';
const T: React.FC<{y: number; gr: number; x?: number; s?: boolean; c?: string; children: React.ReactNode}> = ({y, gr, x = 470, s, c = P, children}) => <text x={x} y={y} textAnchor="middle" fontFamily={s ? 'Playfair Display' : F.sans} fontStyle={s ? 'italic' : undefined} fontWeight={s ? 800 : 850} fontSize={gr} letterSpacing={s ? -2 : -gr * 0.022} fill={c}>{children}</text>;
export const StoryEx: React.FC = () => <Edel.Provider value><AbsoluteFill style={{background: K}}><Svg>
  <T y={392} gr={passt('BESOFFEN?', 'g', 640)}>BESOFFEN?</T>
  <T s y={520} gr={passt('Finger weg von der Ex.', 's', 690)} c={ROT}>Finger weg von der Ex.</T>
</Svg>
  <div style={{position: 'absolute', left: 160, top: 590, width: 640, height: 900, borderRadius: 84, background: '#050504', border: `8px solid ${P}`, boxSizing: 'border-box', transform: 'rotate(-3deg)', overflow: 'hidden'}}><div style={{position: 'absolute', inset: 14, borderRadius: 64, overflow: 'hidden'}}>
    <WhatsAppChat w={596} h={856} name="Ex (NICHT SCHREIBEN)" avatar="aylin" status="online" uhr="03:12" datum="" gross namePt={19} insel={false} versatz={-22} eingabe="ich vermis dihc" cursor nachrichten={[{von: 'ich', text: 'Bin über dich weg.', zeit: '21:04', gelesen: true}, {von: 'ich', text: 'schläfst du', zeit: '03:09', gelesen: true}, {von: 'ich', text: 'war nich ich war mein kumpel', zeit: '03:11', gelesen: true}]} /></div></div>
  <Svg>
    <T y={1618} gr={passt('DRÜCK LIEBER', 'g', 600)}>DRÜCK LIEBER</T><T s y={1732} gr={passt('auf Folgen.', 's', 560)} c={ROT}>auf Folgen.</T>
    <g fill="none" stroke={P} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round"><path d="M 800 1690 C 1000 1600, 1016 940, 985 660 C 962 470, 910 350, 874 232" /><path d="M 834 276 L 872 226 L 920 260" /><ellipse cx={863} cy={121} rx={132} ry={68} transform="rotate(-4 863 121)" strokeWidth={11} /></g>
  </Svg><Korn /></AbsoluteFill></Edel.Provider>;
