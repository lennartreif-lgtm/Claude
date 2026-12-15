import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from './theme';
import {Txt, Abs, Glow, BoilDefs, SeriesBadge, Taube} from './components/Kit';
import {FeedWall} from './Doom';

// Titelbild für das Profilraster. TikTok zeigt dort nur die Mitte (etwa y 240 bis 1680), also steht alles Wichtige dazwischen.
export const Cover: React.FC<{nr: number; thema: string; zeile1: string; zeile2: string}> = ({nr, thema, zeile1, zeile2}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <BoilDefs f={0} />
    <FeedWall t={1.3} speed={1700} blur={6} o={0.5} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(14,14,17,0.55) 0%, rgba(14,14,17,0.95) 70%)'}} />
    <Glow x={540} y={1180} r={520} color={C.gold} o={0.16} />
    <SeriesBadge nr={nr} y={330} s={1.15} />
    <Abs y={520}><Txt size={64} weight={700} color={C.dim} style={{letterSpacing: 6}}>{thema.toUpperCase()}</Txt></Abs>
    <Abs y={640}><Txt size={150} weight={900} style={{letterSpacing: -4}}>{zeile1}</Txt></Abs>
    <Abs y={810}><Txt size={170} serif color={C.gold}>{zeile2}</Txt></Abs>
    <Taube x={560} y={1560} s={1.7} bob={0.4} puff={0.6} />
  </AbsoluteFill>
);
export const CoverDoom: React.FC = () => <Cover nr={1} thema="Doomscrolling" zeile1="DU BIST" zeile2="die Taube." />;
