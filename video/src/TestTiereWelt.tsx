// Probebilder des Illustrators für Paket 35 (TiereWelt.tsx). Je Szene 10 Frames.
// 0 Sofa + Wurst + Schild | 10 Morph Wurst->Schwein | 20 Glocke + Tisch | 30 Fragebogen Start | 40 Fragebogen Lücke rot
// 50 Radierer | 60 Karte füllt | 70 Karte leer | 80 Strom ins Zählwerk | 90 Rotflut halb | 100 Rot + Kalender reißt
// 110 Rot zieht sich in den Pullover | 120 Schild-Ziel in FolgenSzene
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Ink} from './components/Zeichner';
import {SW, Zaehlwerk, Schraffur} from './components/SchonWelt';
import {FolgenSzene} from './components/Folgen';
import {
  Sofa, sofaAnker, Bratwurst, Namensschild, Speiseglocke, Labortisch, Fragebogen, fragebogenLuecke, Radierer,
  DeutschlandKarte, DKARTE, Kalenderblatt, RotFlutPulli, FOLGEN_AVATAR,
} from './components/TiereWelt';

const BG: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: SW.papier, overflow: 'hidden'}}>{children}</AbsoluteFill>;
const SOFA_X = 540, SOFA_Y = 1200;
// Platzhalter-Pullover auf dem linken Platz (der echte Umriss kommt aus TiereFiguren.tsx)
const a = sofaAnker(SOFA_X, SOFA_Y);
const PULLI = `M ${a.links - 120} ${a.sitzY} L ${a.links - 110} ${a.sitzY - 250} Q ${a.links - 100} ${a.sitzY - 330} ${a.links - 30} ${a.sitzY - 340} L ${a.links + 30} ${a.sitzY - 340} Q ${a.links + 100} ${a.sitzY - 330} ${a.links + 110} ${a.sitzY - 250} L ${a.links + 120} ${a.sitzY} Z`;
const ZW: [number, number] = [540, 860];

export const TestTiereWelt: React.FC = () => {
  const frame = useCurrentFrame();
  const szene = Math.floor(frame / 10) * 10;
  switch (szene) {
    case 0: return <BG><Sofa x={SOFA_X} y={SOFA_Y} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}><path d={PULLI} fill={SW.rot} /></svg>
      <Bratwurst x={760} y={760} s={0.8} rot={-12} biss={0.3} />
      <Namensschild x={540} y={420} r={52} pendel={12} /></BG>;
    case 10: return <BG>
      <Bratwurst x={540} y={420} morph={0} />
      <Bratwurst x={540} y={900} morph={0.5} />
      <Bratwurst x={540} y={1400} morph={1} />
    </BG>;
    case 20: return <BG><Labortisch x={540} y={1100} /><Speiseglocke x={540} y={1100} deckel={18} />
      <Speiseglocke x={540} y={600} s={0.6} teller={false} /></BG>;
    case 30: return <BG><Fragebogen apfel={5.6} fleisch={5.6} fleischEin={0.5} /></BG>;
    case 40: {
      const b = fragebogenLuecke(5.6, 4.1);
      return <BG><Fragebogen apfel={5.6} fleisch={4.1} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}><Schraffur box={b} abstand={12} c={SW.rot} w={5} />
          <Ink d={`M ${b.x} ${b.y} L ${b.x + b.w} ${b.y} L ${b.x + b.w} ${b.y + b.h} L ${b.x} ${b.y + b.h} Z`} size={7} color={SW.rot} seed="fl" /></svg></BG>;
    }
    case 50: return <BG><svg width={1080} height={1920} style={{position: 'absolute'}}><circle cx={500} cy={800} r={60} fill="none" stroke={SW.tusche} strokeWidth={6} /></svg>
      <Radierer x={520} y={820} wisch={0.3} kruemel={1} /></BG>;
    case 60: return <BG><DeutschlandKarte anteil={0.6} /></BG>;
    case 70: return <BG><DeutschlandKarte anteil={1} leer={0.6} /></BG>;
    case 80: return <BG><DeutschlandKarte anteil={1} leer={1} strom={0.45} ziel={ZW} umriss={0.6} />
      <Zaehlwerk x={ZW[0]} y={ZW[1]} wert={87412} size={150} stellen={6} /></BG>;
    case 90: return <BG><RotFlutPulli zentrum={ZW} flut={0.45}><Zaehlwerk x={ZW[0]} y={ZW[1]} wert={118200} size={150} stellen={6} /></RotFlutPulli></BG>;
    case 100: return <BG><RotFlutPulli zentrum={ZW} flut={1}>
      <Zaehlwerk x={ZW[0]} y={ZW[1] - 120} wert={120000} size={150} stellen={6} farbe={SW.papier} trenner />
      <Kalenderblatt x={540} y={1240} s={0.9} abreissen={frame === 100 ? 0 : 0.4} />
    </RotFlutPulli></BG>;
    case 110: return <BG><Sofa x={SOFA_X} y={SOFA_Y} zeichnen={0.6} /><RotFlutPulli zentrum={ZW} flut={1} pulli={PULLI} zurueck={frame === 110 ? 0.4 : 0.8} /></BG>;
    default: return <AbsoluteFill><FolgenSzene t={0} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}><circle cx={FOLGEN_AVATAR.x} cy={FOLGEN_AVATAR.y} r={FOLGEN_AVATAR.r} fill="none" stroke="#00FF00" strokeWidth={3} /></svg></AbsoluteFill>;
  }
};
