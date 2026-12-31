// #21 "Für meine Freunde würd ich sterben." (01.01.2027): Titelbild und Story-Bild. Der Film selbst entsteht in filme/freunde21.py.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel} from './components/Figuren2D';
import {WhatsAppChat} from './components/AppEcht';
import {Zeile, passt} from './components/Wortbild';
import {Svg, Grund, FigH, Korn} from './components/Wortbuehne';
const {papier: P, tusche: K, rot: R} = SW, ROT = '#E5483B';
export const CoverFreunde21: React.FC = () => <Edel.Provider value><AbsoluteFill><Svg><Grund c={P} /><text x={540} y={318} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={36} letterSpacing={10} fill="#8E877C">PSYCHO-FALLE #21</text>
  <Zeile t={9} x={540} y={530} gr={215} max={840} c={K} w={[['DU', 0, 'g', R], ['BIST', 0]]} /><path d="M 150 566 C 224 552 300 552 372 558" fill="none" stroke={R} strokeWidth={14} strokeLinecap="round" /><Zeile t={9} x={540} y={742} gr={185} max={840} c={K} w={[['kein', 0, 's']]} /><Zeile t={9} x={540} y={945} gr={passt('Freund.', 's', 700)} max={860} c={K} w={[['Freund.', 0, 's']]} />
  <circle cx={540} cy={1420} r={430} fill="#E6DECF" />
  <FigH wer="schatz" o={{k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.8]], roll: [[-9, 11]], miene: [[-9, 'zu']]}} t={1.1} x={310} y={1985} s={1.55} /><FigH wer="du" o={{k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0.5]], roll: [[-9, -4]], miene: [[-9, 'ertappt']]}} t={1.1} x={640} y={1990} s={1.66} /></Svg></AbsoluteFill></Edel.Provider>;
const T: React.FC<{y: number; gr: number; x?: number; s?: boolean; c?: string; children: React.ReactNode}> = ({y, gr, x = 460, s, c = P, children}) => <text x={x} y={y} textAnchor="middle" fontFamily={s ? 'Playfair Display' : F.sans} fontStyle={s ? 'italic' : undefined} fontWeight={s ? 800 : 850} fontSize={gr} letterSpacing={s ? -2 : -gr * 0.022} fill={c}>{children}</text>;
/** Story: Ben schreibt um 0:01, die Antwort kommt um 14:37. Pfeil auf den echten Folgen-Knopf (Mitte x 863, y 121) */
export const StoryNeujahr: React.FC = () => <Edel.Provider value><AbsoluteFill style={{background: K}}><Svg>
  <T y={392} gr={passt('FROHES NEUES?', 'g', 660)}>FROHES NEUES?</T><T s y={512} gr={passt('Du bist so ein Freund.', 's', 690)} c={ROT}>Du bist so ein Freund.</T></Svg>
  <div style={{position: 'absolute', left: 150, top: 590, width: 640, height: 900, borderRadius: 84, background: '#050504', border: `8px solid ${P}`, boxSizing: 'border-box', transform: 'rotate(-3deg)', overflow: 'hidden'}}><div style={{position: 'absolute', inset: 14, borderRadius: 64, overflow: 'hidden'}}>
    <WhatsAppChat w={596} h={856} name="Ben (bester Freund)" avatar="tom" status="online" uhr="14:37" datum="" gross namePt={19} insel={false} versatz={-22} eingabe="" nachrichten={[{von: 'du', text: 'Frohes Neues, Bruder! Vermiss dich.', zeit: '00:01'}, {von: 'du', text: 'Lebst du noch?', zeit: '11:20'}, {von: 'ich', text: 'euch auch', zeit: '14:37', gelesen: true}]} /></div></div>
  <Svg>
    <T y={1618} gr={passt('WIR MELDEN UNS', 'g', 640)}>WIR MELDEN UNS</T><T s y={1732} gr={passt('jeden Tag.', 's', 540)} c={ROT}>jeden Tag.</T>
    <g fill="none" stroke={P} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round"><path d="M 800 1690 C 1000 1600, 1016 940, 985 660 C 962 470, 910 350, 874 232" /><path d="M 834 276 L 872 226 L 920 260" /><ellipse cx={863} cy={121} rx={132} ry={68} transform="rotate(-4 863 121)" strokeWidth={11} /></g>
  </Svg><Korn /></AbsoluteFill></Edel.Provider>;
