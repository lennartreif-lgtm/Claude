// Story vor Paket 35: Ausblick auf Psycho-Falle #8 und Aufruf zum Folgen (ohne Ton, Musik legt der Nutzer in TikTok darunter)
import React from 'react';
import {AbsoluteFill, interpolate, Easing, useCurrentFrame} from 'remotion';
import {F} from './theme';
import {FolgenSzene, FOLGEN_DAUER} from './components/Folgen';

const P = '#F3EEE4', K = '#1B1916', G = '#8E877C', R = '#C8372D';
const FPS = 30;
const TEXT_ENDE = 6.4;
export const STORY35_FRAMES = Math.round((TEXT_ENDE + FOLGEN_DAUER + 0.4) * FPS);

const io = Easing.bezier(0.33, 0, 0.2, 1);
const ein = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: io});

const Zeile: React.FC<{y: number; s: number; p: number; wt?: number; c?: string; ls?: number; children: React.ReactNode}> = ({y, s, p, wt = 800, c = K, ls = -4, children}) => (
  <div style={{position: 'absolute', left: 100, top: y, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: wt, fontSize: s, lineHeight: 1.04, letterSpacing: ls, color: c, opacity: p, transform: `translateY(${(1 - p) * 40}px)`}}>{children}</div>
);

// Namensschild als Leitmotiv: eins mit Namen, eins leer
const Schild: React.FC<{x: number; y: number; rot: number; name?: string; p: number}> = ({x, y, rot, name, p}) => (
  <div style={{position: 'absolute', left: x - 150, top: y - 70, width: 300, height: 140, opacity: p, transform: `rotate(${rot}deg) scale(${0.9 + 0.1 * p})`}}>
    <svg width={300} height={140} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d="M 40 10 L 280 10 Q 292 10 292 22 L 292 118 Q 292 130 280 130 L 40 130 L 8 70 Z" stroke={K} strokeWidth={7} fill="none" strokeLinejoin="round" />
      <circle cx={42} cy={70} r={10} fill="none" stroke={K} strokeWidth={6} />
    </svg>
    <div style={{position: 'absolute', left: 60, top: 0, width: 230, height: 140, lineHeight: '140px', textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 56, color: name ? K : G}}>{name ?? '???'}</div>
  </div>
);

export const Story35: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t >= TEXT_ENDE) {
    return <FolgenSzene t={t - TEXT_ENDE} beschreibung="Morgen: Psycho-Falle #8. Folg, sonst verpasst du sie." />;
  }
  const raus = 1 - ein(t, TEXT_ENDE - 0.35, 0.35);
  return (
    <AbsoluteFill style={{background: P, opacity: raus}}>
      <Zeile y={330} s={36} p={ein(t, 0.1)} wt={600} c={G} ls={10}>MORGEN · PSYCHO-FALLE #8</Zeile>
      <Zeile y={470} s={176} p={ein(t, 0.4)} ls={-6}><span style={{color: R}}>DU</span></Zeile>
      <Zeile y={653} s={176} p={ein(t, 0.75)} ls={-6}>LIEBST</Zeile>
      <Zeile y={836} s={176} p={ein(t, 1.1)} ls={-6}>TIERE?</Zeile>
      <Schild x={360} y={1200} rot={-6} name="Bello" p={ein(t, 2.0)} />
      <Schild x={720} y={1230} rot={5} p={ein(t, 2.6)} />
      <Zeile y={1420} s={58} p={ein(t, 3.6)} wt={700} ls={-1}>Morgen erwischt es fast jeden.</Zeile>
    </AbsoluteFill>
  );
};
