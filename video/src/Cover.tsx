import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from './theme';
import {Txt, Abs, Glow, BoilDefs, SeriesBadge, Taube} from './components/Kit';
import {FeedWall} from './Doom';
import {Lisa, Pin} from './Lisa30';

// Titelbild für das Profilraster. TikTok zeigt dort nur die Mitte (etwa y 240 bis 1680), also steht alles Wichtige dazwischen.
export const Cover: React.FC<{nr: number; thema: string; zeile1: string; zeile2: string; size2?: number; figur?: React.ReactNode}> = ({nr, thema, zeile1, zeile2, size2 = 170, figur}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <BoilDefs f={0} />
    <FeedWall t={1.3} speed={1700} blur={6} o={0.5} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(14,14,17,0.55) 0%, rgba(14,14,17,0.95) 70%)'}} />
    <Glow x={540} y={1180} r={520} color={C.gold} o={0.16} />
    <SeriesBadge nr={nr} y={330} s={1.15} />
    <Abs y={520}><Txt size={64} weight={700} color={C.dim} style={{letterSpacing: 6}}>{thema.toUpperCase()}</Txt></Abs>
    <Abs y={640}><Txt size={150} weight={900} style={{letterSpacing: -4}}>{zeile1}</Txt></Abs>
    <Abs y={810}><Txt size={size2} serif color={C.gold}>{zeile2}</Txt></Abs>
    {figur ?? <Taube x={560} y={1560} s={1.7} bob={0.4} puff={0.6} />}
  </AbsoluteFill>
);
export const CoverDoom: React.FC = () => <Cover nr={1} thema="Doomscrolling" zeile1="DU BIST" zeile2="die Taube." />;
export const CoverLisa: React.FC = () => (
  <Cover nr={2} thema="Auslandsjahr" zeile1="DENGLISCH" zeile2="ist ein Abzeichen." size2={112}
    figur={<><Lisa x={540} y={1640} s={1.3} arm="wave" /><Pin x={505} y={1300} icon="flag" color="#E7B66B" p={1} size={78} rot={-10} /><Pin x={578} y={1335} icon="sun" color="#F2C14E" p={1} size={78} rot={8} /><Pin x={520} y={1392} icon="globe" color="#4FA3D9" p={1} size={78} /><Taube x={850} y={1640} s={0.8} bob={0.4} /></>} />
);
