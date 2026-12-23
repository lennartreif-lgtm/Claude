import React from 'react';
import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import * as A from '../components/AutoWelt';

const Blatt: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#F3EEE4', overflow: 'hidden'}}>{children}</AbsoluteFill>;
// Kamera wie im Storyboard: Welt (zx, zy) liegt auf Bild (bx, by), Zoom z
const Kam: React.FC<{zx: number; zy: number; bx: number; by: number; z: number; children: React.ReactNode}> = ({zx, zy, bx, by, z, children}) =>
  <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${bx - zx * z}px, ${by - zy * z}px) scale(${z})`}}>{children}</AbsoluteFill>;
const Ut: React.FC<{t: string}> = ({t}) => <div style={{position: 'absolute', left: 100, width: 780, top: 1290, textAlign: 'center', fontFamily: 'Inter Tight', fontWeight: 600, fontSize: 58, color: '#1B1916'}}>{t}</div>;
// Zwischenstände nebeneinander, je 1080 x 1920 verkleinert
const Reihe: React.FC<{b: React.ReactNode[]; dunkel?: boolean}> = ({b, dunkel}) => <AbsoluteFill style={{background: dunkel ? '#8E877C' : '#fff'}}>
  {b.map((c, i) => <div key={i} style={{position: 'absolute', left: (i % 3) * 362, top: Math.floor(i / 3) * 650, width: 1080, height: 1920, transform: 'scale(0.332)', transformOrigin: '0 0', overflow: 'hidden', background: '#F3EEE4'}}>{c}</div>)}</AbsoluteFill>;
const S: Record<string, React.FC> = {
  Heck: () => <Blatt><A.Landstrasse weg={6} /><A.AutoHeck {...A.heckLage(9)} /><A.AutoHeck x={540} y={1500} s={2.3} /></Blatt>,
  Innen: () => <Blatt><A.AutoInnen weg={6} /></Blatt>,
  Tacho: () => <Blatt><A.Tacho x={540} y={760} r={380} /></Blatt>,
  Rueck: () => <Blatt><A.AutoRueckbank weg={6} /></Blatt>,
  Handy: () => <Blatt><A.HandyNachricht x={500} y={560} s={1.1} /></Blatt>,
  Klinik: () => <Blatt><A.Krankenzimmer /></Blatt>,
  Klinik0: () => <Blatt><A.Krankenzimmer lehne={0} decke={false} /></Blatt>,
  CoverAuto: A.CoverAuto,
  S2b: () => <Blatt><Kam zx={540} zy={804} bx={540} by={930} z={2.2}><A.AutoInnen weg={6} kante={A.kanteWelt(1236, 804, 930, 2.2)} kanteStrich={3} /></Kam><Ut t="bei Tempo hundert" /></Blatt>,
  S2c: () => <Blatt><Kam zx={540} zy={520} bx={540} by={460} z={1.3}><A.AutoInnen weg={6} abstand={5.5} bremse={1} hupe={1} draussen={<A.Schild50G {...A.SCHILD50_S2} />} kante={A.kanteWelt(1236, 520, 460, 1.3)} kanteStrich={5} /></Kam><Ut t="hupst du an." /></Blatt>,
  Tuer: () => <Reihe b={[0, 0.25, 0.5, 0.75, 0.95, 1].map((t, i) => <A.AutoHeck key={i} x={600} y={1130} s={2.1} tuer={t} fenster="offen" glanz={false} kennzeichen="DU" />)} />,
  S6: () => <Blatt><A.AutoHeck x={600} y={1130} s={2.1} tuer={0} fenster="offen" glanz={false} kennzeichen="DU" /></Blatt>,
  Schild: () => <Reihe b={[0, 0.25, 0.5, 0.75, 1, 1].map((t, i) => <A.Schild50 key={i} {...A.schildFlug(t, {x: 930, y: 400, r: 80})} ringP={i === 5 ? 0.6 : 1} ziffern={i < 5} />)} />,
  Glueck: () => <Blatt><A.AutoRueckbank abstand={null} /><A.GluecksSchild koennen={1} strich={1} /></Blatt>,
  GlueckR: () => <Reihe b={[[0, 0.5, 0, 0], [0.36, 1, 0, 0], [0.7, 1, 0, 0.5], [1.1, 1, 0.4, 1], [3, 1, 1, 1]].map(([t, g, k, r], i) => <React.Fragment key={i}><A.AutoRueckbank abstand={null} /><A.GluecksSchild schwingen={A.glueckPendel(t)} glueck={g} koennen={k} strich={r} /></React.Fragment>)} />,
  Spiegel: () => <Reihe b={[0, 0.2, 0.4, 0.6, 0.8, 1].map((t, i) => <A.Innenspiegel key={i} morph={t} inhalt={<rect x={-300} y={-600} width={600} height={300} fill="#8E877C" />}><circle cx={-150} r={60} fill="#1B1916" /><circle cx={150} r={60} fill="#1B1916" /></A.Innenspiegel>)} />,
  SpiegelZoom: () => <Blatt><Kam zx={540} zy={389} bx={540} by={640} z={5}><A.AutoRueckbank abstand={null} kante={A.kanteWelt(1236, 389, 640, 5)} kanteStrich={1.2} /></Kam><Ut t="Hast du am Steuer" /></Blatt>,
  Nacht: () => <Reihe b={[A.nachtWeg(0.4, 1), A.nachtWeg(0.43, 1), A.nachtWeg(1.3, 1), A.nachtWeg(1.6, 1)].map((w, i) => <A.StrasseNacht key={i} weg={w} />)} />,
  Kreuz: () => <Reihe b={[0.15, 0.35, 0.5, 0.65, 0.8, 1].map((k, i) => <A.StrasseNacht key={i} weg={A.nachtWeg(3, 1)} kreuz={k} />)} />,
};
registerRoot(() => <>{Object.entries(S).map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={1} fps={30} width={1080} height={1920} />)}</>);
