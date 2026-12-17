import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from './theme';
import {fitText} from '@remotion/layout-utils';
import {Txt, Abs, Glow, BoilDefs, SeriesBadge, Taube, Fig, Bubble, Doodle} from './components/Kit';
import {FeedWall} from './Doom';
import {Lisa, Pin} from './Lisa30';
import {KinderAuge} from './components/KinderFiguren';
import {Bildschirmlicht} from './components/KinderWelt';
import {RotKreis} from './components/Haus';

// Titelbild für das Profilraster. TikTok zeigt dort nur die Mitte (etwa y 240 bis 1680), also steht alles Wichtige dazwischen.
export const Cover: React.FC<{nr?: number; thema: string; zeile1: string; zeile2: string; size2?: number; figur?: React.ReactNode}> = ({nr, thema, zeile1, zeile2, size2 = 170, figur}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <BoilDefs f={0} />
    <FeedWall t={1.3} speed={1700} blur={6} o={0.5} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(14,14,17,0.55) 0%, rgba(14,14,17,0.95) 70%)'}} />
    <Glow x={540} y={1180} r={520} color={C.gold} o={0.16} />
    {nr !== undefined ? <SeriesBadge nr={nr} y={330} s={1.15} /> : (
      <Abs y={300}><Txt size={78} weight={900} style={{letterSpacing: -1}}>HALT DEINE <span style={{color: C.red}}>FRESSE.</span></Txt></Abs>
    )}
    <Abs y={520}><Txt size={64} weight={700} color={C.dim} style={{letterSpacing: 6}}>{thema.toUpperCase()}</Txt></Abs>
    <Abs y={640}><Txt size={Math.min(150, fitText({text: zeile1, withinWidth: 940, fontFamily: F.sans, fontWeight: 900}).fontSize)} weight={900} style={{letterSpacing: -4, whiteSpace: 'nowrap'}}>{zeile1}</Txt></Abs>
    <Abs y={810}><Txt size={Math.min(size2, fitText({text: zeile2, withinWidth: 940, fontFamily: F.serif, fontWeight: 400}).fontSize)} serif color={C.gold} style={{whiteSpace: 'nowrap'}}>{zeile2}</Txt></Abs>
    {figur ?? <Taube x={560} y={1560} s={1.7} bob={0.4} puff={0.6} />}
  </AbsoluteFill>
);
export const CoverDoom: React.FC = () => <Cover nr={1} thema="Doomscrolling" zeile1="DU BIST" zeile2="die Taube." />;
export const CoverLisa: React.FC = () => (
  <Cover nr={2} thema="Auslandsjahr" zeile1="DENGLISCH" zeile2="ist ein Abzeichen." size2={112}
    figur={<><Lisa x={540} y={1640} s={1.3} arm="wave" /><Pin x={505} y={1300} icon="flag" color="#E7B66B" p={1} size={78} rot={-10} /><Pin x={578} y={1335} icon="sun" color="#F2C14E" p={1} size={78} rot={8} /><Pin x={520} y={1392} icon="globe" color="#4FA3D9" p={1} size={78} /><Taube x={850} y={1640} s={0.8} bob={0.4} /></>} />
);
export const CoverAllein: React.FC = () => (
  <Cover nr={3} thema="Einsamkeit" zeile1="0 ANRUFE" zeile2="nachts um drei." size2={120}
    figur={<><div style={{position: 'absolute', left: 540 - 300, top: 1580, width: 600, height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,226,160,0.45) 0%, rgba(255,226,160,0) 70%)'}} />
      <Fig x={540} y={1640} s={1.3} sit arm="phone" face="flat" glow={0.9} /><Bubble x={720} y={1110} text="ich brauch niemanden." size={50} tail="l" rot={-3} /><Taube x={880} y={1640} s={0.7} bob={0.3} /></>} />
);

// Titelbilder für die Videos vor der Serie (ohne Folgennummer), 15.12.2026
const Y = 1640;
export const COVERS: Record<string, React.FC> = {
  Mitlaeufer: () => <Cover thema="Mitläufer" zeile1="WAS GESAGT WIRD" zeile2="oder wer es sagt?" size2={120}
    figur={<>{[0, 1, 2, 3, 4].map((k) => <Fig key={k} x={180 + k * 180} y={Y} s={0.9} color={k === 2 ? C.red : C.white} arm={k === 2 ? 'up' : 'up'} />)}</>} />,
  Alibi: () => <Cover thema="Selbstsabotage" zeile1="NICHT FAUL." zeile2="Du baust ein Alibi." size2={118}
    figur={<><Fig x={540} y={Y} s={1.4} arm="phone" face="flat" sit /><Bubble x={760} y={1120} text="hatte keine Zeit…" size={54} tail="l" rot={-3} /></>} />,
  Stille: () => <Cover thema="Alleinsein" zeile1="KEINE 15 MINUTEN" zeile2="hältst du dich aus." size2={118}
    figur={<><Fig x={540} y={Y} s={1.4} face="scared" sit /><Doodle name="bolt" x={800} y={1250} size={180} color={C.gold} p={1} /></>} />,
  Groesse: () => <Cover thema="Körpergröße" zeile1="DER GRÖSSTE" zeile2="wirkt wie der Chef." size2={118}
    figur={<><Fig x={400} y={Y} s={1.75} face="smile" /><Fig x={720} y={Y} s={1.05} face="flat" /></>} />,
  Raum: () => <Cover thema="Lästern" zeile1="NICHT IM RAUM" zeile2="und schon Thema." size2={124}
    figur={<><Fig x={360} y={Y} s={1.2} face="smile" arm="point" /><Fig x={620} y={Y} s={1.2} face="happy" flip /><Fig x={900} y={Y} s={1.2} color={C.red} face="sad" o={0.6} /></>} />,
  Optimist: () => <Cover thema="Schwarzsehen" zeile1="SCHWARZSEHER" zeile2="geben zu früh auf." size2={124}
    figur={<><Doodle name="rain" x={540} y={1060} size={260} color={C.dim} p={1} /><Fig x={540} y={Y} s={1.4} face="sad" /></>} />,
  Neid: () => <Cover thema="Neid" zeile1="„ICH GÖNN'S DIR“" zeile2="Du willst nur mehr." size2={124}
    figur={<><Fig x={540} y={Y} s={1.4} face="smile" /><Bubble x={720} y={1110} text="Ich gönn's dir!" size={58} tail="l" rot={-4} /></>} />,
  Zuschauer: () => <Cover thema="Zivilcourage" zeile1="DU HÄTTEST" zeile2="auch nur zugeschaut." size2={112}
    figur={<>{[0, 1, 2, 3].map((k) => <Fig key={k} x={200 + k * 230} y={Y} s={1.0} arm="phone" color={k === 1 ? C.red : C.white} />)}</>} />,
  Luegen: () => <Cover thema="Lügen" zeile1="DU LÜGST" zeile2="in fast jedem Gespräch." size2={104}
    figur={<><Fig x={540} y={Y} s={1.4} face="smile" /><Bubble x={720} y={1110} text="Mir geht's gut!" size={58} tail="l" rot={-4} /></>} />,
};

// ---------- Paket 31 "Kinder machen nur nach": Kinderauge (Zeichner) mit Handy in der Pupille (17.12.2026) ----------
// Standbild-Idee aus S7: das Auge spiegelt nur noch das leuchtende Handy. Kaltes Licht von links unten.
const HandySpiegel: React.FC = () => (
  <AbsoluteFill style={{background: '#06060A'}}>
    <div style={{position: 'absolute', left: 104 - 52, top: 112 - 84, width: 104, height: 168, borderRadius: 18, background: '#7FB0FF', filter: 'blur(16px)', opacity: 0.9}} />
    <div style={{position: 'absolute', left: 104 - 40, top: 112 - 70, width: 80, height: 140, borderRadius: 14, background: '#E4EEFF', transform: 'rotate(-6deg)'}}>
      <div style={{position: 'absolute', inset: 6, borderRadius: 8, background: 'linear-gradient(180deg, #BFD5FF, #8FB4F5)'}} />
    </div>
  </AbsoluteFill>
);
export const CoverKinder: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <BoilDefs f={0} />
    <KinderAuge x={540 - 60} y={860 - 54} s={1.2} blick={[50, 45]}><HandySpiegel /></KinderAuge>
    <Bildschirmlicht x={120} y={1180} r={720} o={0.9} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0) 0%, rgba(14,14,17,0) 58%, rgba(14,14,17,0.88) 68%, rgba(14,14,17,0.96) 100%)'}} />
    <SeriesBadge nr={4} y={260} s={1.05} />
    <Abs y={1260}><Txt size={180} weight={900} style={{letterSpacing: -6}}>WICHTIGER</Txt></Abs>
    <Abs y={1440}><Txt size={190} serif color={C.gold}>als ich.</Txt></Abs>
  </AbsoluteFill>
);

// ---------- Paket 32 "Eltern" (Psycho-Falle #5), CI ab Paket 32: Nacht, die eine Zahl in Anton Gold, Rotstift-Kreis, Siegel bei y 300 ----------
export const CoverEltern: React.FC = () => {
  const box = {x: 250, y: 610, w: 580, h: 470};
  return (
    <AbsoluteFill style={{background: '#0E0E11'}}>
      <BoilDefs f={0} />
      <Glow x={540} y={860} r={560} color="#E9A79B" o={0.16} />
      <Glow x={540} y={860} r={300} color={C.gold} o={0.12} />
      <SeriesBadge nr={5} y={300} s={1.05} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, height: 600, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: F.zahl, fontSize: 560, lineHeight: 1, color: C.gold, letterSpacing: 6}}>60</div>
      <RotKreis box={box} p={1} nacht dicke={20} pad={34} seed="cov" />
      <Abs y={1250}><Txt size={180} weight={900} style={{letterSpacing: -6}}>TREFFEN.</Txt></Abs>
      <Abs y={1450}><Txt size={112} serif color={C.rose}>Mit deinen Eltern.</Txt></Abs>
    </AbsoluteFill>
  );
};
