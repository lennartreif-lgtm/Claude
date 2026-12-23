import React from 'react';
import {Composition, registerRoot, AbsoluteFill} from 'remotion';
import {Kopf34, Fahrer, HaendeAmSteuer, Unfallfahrer, Ausdruck} from '../components/AutoFiguren';
import {AutoInnen, Krankenzimmer, LENKRAD, bettAnker} from '../components/AutoWelt';

// Übungsblätter des Zeichners. Nur Standbilder, gehört nicht ins Video.
const Blatt: React.FC<{children: React.ReactNode; vb?: string}> = ({children, vb = '0 0 1080 1920'}) => (
  <AbsoluteFill style={{background: '#F3EEE4'}}><svg width="100%" height="100%" viewBox={vb}>{children}</svg></AbsoluteFill>
);
const A: Ausdruck[] = ['gelassen', 'abgelenkt', 'genervt', 'erschrocken', 'stolz', 'ertappt'];
const Koepfe: React.FC = () => (
  <Blatt>
    {A.map((a, i) => <g key={a} transform={`translate(${290 + (i % 2) * 500} ${270 + Math.floor(i / 2) * 420}) scale(1.35)`}><Kopf34 ausdruck={a} blick={a === 'abgelenkt' ? [0.3, 1] : a === 'ertappt' ? [-0.9, 0] : [0.3, 0]} k={a} /></g>)}
    <g transform="translate(290 1560) scale(1.35)"><Kopf34 typ="unfall" ausdruck="stolz" blick={[0.2, 0]} k="u1" /></g>
    <g transform="translate(790 1560) scale(1.35)"><Kopf34 typ="unfall" ausdruck="genervt" blick={[0.6, 0]} k="u2" /></g>
  </Blatt>
);
const FahrerA: React.FC = () => <Blatt><Fahrer x={380} y={640} s={1.12} f={10} blick={1} ausdruck="abgelenkt" /></Blatt>;
const FahrerB: React.FC = () => (
  <Blatt>
    <Fahrer x={170} y={150} s={0.6} f={10} blick={0} ausdruck="genervt" sprich={0.4} handy={0} />
    <Fahrer x={690} y={150} s={0.6} f={10} blick={0} ausdruck="erschrocken" ruck={0.2} handy={0.5} />
    <Fahrer x={170} y={780} s={0.6} f={10} blick={0} lenken={-18} handy={0.7} />
    <Fahrer x={690} y={780} s={0.6} f={10} blick={1} ausdruck="abgelenkt" tippen={0.25} />
  </Blatt>
);
const HaendeB: React.FC = () => <Blatt><HaendeAmSteuer x={630} y={980} f={36} flip klopf={0.6} lenken={-6} /></Blatt>;
const Paar: React.FC = () => <Blatt><Fahrer x={330} y={330} s={0.8} f={10} blick={1} ausdruck="abgelenkt" pulli="grau" /><Fahrer x={330} y={1230} s={0.8} f={10} blick={1} ausdruck="abgelenkt" /></Blatt>;
const Haende: React.FC = () => <Blatt><HaendeAmSteuer x={450} y={980} f={3} /></Blatt>;
const Unfall: React.FC = () => <Blatt><Unfallfahrer x={450} y={1130} s={0.68} f={20} /></Blatt>;
const UnfallNah: React.FC = () => <Blatt><Unfallfahrer x={560} y={1250} s={0.95} f={20} /></Blatt>;
// Probe mit den Kulissen des Illustrators: Hände am Lenkrad aus AutoWelt, Unfallfahrer im Bett aus AutoWelt
const Ebene: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill><svg width={1080} height={1920} viewBox="0 0 1080 1920">{children}</svg></AbsoluteFill>;
const HAND_S = (LENKRAD.rx + LENKRAD.ry) / 2 / 430;
const ImAuto: React.FC = () => (
  <AbsoluteFill style={{background: '#F3EEE4'}}><AutoInnen weg={6} /><Ebene><HaendeAmSteuer x={LENKRAD.x} y={LENKRAD.y} s={HAND_S} f={3} lenkrad={false} /></Ebene></AbsoluteFill>
);
const B = bettAnker(40);
const ImBett: React.FC = () => (
  <AbsoluteFill style={{background: '#F3EEE4'}}>
    <Krankenzimmer ebene="hinten" lehne={40} />
    <Ebene><Unfallfahrer x={B.huefte[0]} y={B.huefte[1]} s={B.massstab / 1090} f={20} lehne={40} decke={false} /></Ebene>
    <Krankenzimmer ebene="vorne" lehne={40} />
  </AbsoluteFill>
);
const Wurzel: React.FC = () => (
  <>
    <Composition id="Koepfe" component={Koepfe} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="FahrerA" component={FahrerA} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="FahrerB" component={FahrerB} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="Haende" component={Haende} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="Unfall" component={Unfall} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="UnfallNah" component={UnfallNah} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="HaendeB" component={HaendeB} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="Paar" component={Paar} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="ImAuto" component={ImAuto} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="ImBett" component={ImBett} width={1080} height={1920} fps={30} durationInFrames={60} />
  </>
);
registerRoot(Wurzel);
