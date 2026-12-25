// Story zu Paket 38 (25.12.2026): Mutter winkt im Rückspiegel, Pfeil auf den echten Folgen-Knopf der TikTok-Story (Mitte x 863, y 121)
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {F} from './theme';
import {Rueckspiegel} from './components/FamilieWelt';
import {MutterTuer} from './components/FamilieFiguren';
const P = '#F3EEE4', K = '#1B1916', R = '#C8372D';
export const STORY_W_FRAMES = 240;
const u = (t: number, a: number, d = 0.45) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.33, 0, 0.2, 1)});
const Z: React.FC<{y: number; s: number; p?: number; c?: string; wt?: number; ls?: number; children: React.ReactNode}> = ({y, s, p = 1, c = K, wt = 800, ls = -5, children}) => (
  <div style={{position: 'absolute', left: 100, top: y, width: 900, fontFamily: F.sans, fontWeight: wt, fontSize: s, lineHeight: 1, letterSpacing: ls, color: c, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 46}px)`}}>{children}</div>
);
const SCHNEE = Array.from({length: 46}, (_, i) => ({x: (i * 397) % 1080, y: (i * 613) % 1920, r: 3 + ((i * 7) % 6), v: 1 + (i % 3), w: 14 + ((i * 11) % 26)}));
export const StoryWeihnacht: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30, L = STORY_W_FRAMES / 30, puls = t > 2.6 ? 1 + 0.07 * Math.max(0, Math.sin((t - 2.6) * 5.2)) : 1, stups = t > 2.6 ? -14 * Math.max(0, Math.sin((t - 2.6) * 5.2)) : 0, kreis = u(t, 2.2, 0.4), pfeil = u(t, 1.75, 0.45);
  return <AbsoluteFill style={{background: P}}>
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{SCHNEE.map((q, i) => <circle key={i} cx={q.x + q.w * Math.sin((t / L) * 4 * Math.PI + i)} cy={(q.y + (q.v * 1960 * t) / L) % 1960 - 20} r={q.r} fill="#D8D0C1" />)}</svg>
    <Z y={440} s={64} p={u(t, 1.6)} ls={-2}>Da oben.<br />Einmal tippen.</Z>
    <Z y={700} s={132} ls={-7}>Sie winkt noch.</Z>
    <Z y={846} s={196} p={u(t, 0.9)} ls={-10}>Und <span style={{color: R}}>du</span>?</Z>
    <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 1130px', transform: `rotate(${1.1 * Math.sin((t / L) * 6 * Math.PI)}deg)`}}>
      <Rueckspiegel x={540} y={1335} s={0.96} f={f} schnee={0.7} arm={false} tuerZ={0.74} mutter={<MutterTuer x={-8} y={296} s={0.53} f={f} linie={4.4} />} /></div>
    <Z y={1590} s={42} p={u(t, 3.1)} wt={700} ls={-0.5}>Das ganze Video ist auf meinem Profil.</Z>
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(863 121) scale(${puls}) rotate(-4)`}><ellipse rx={128} ry={66} fill="none" stroke={R} strokeWidth={10} pathLength={1} strokeDasharray={`${kreis} 1`} opacity={kreis > 0 ? 1 : 0} /></g>
      <g transform={`translate(${-stups * 0.2} ${stups})`} fill="none" stroke={K} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={pfeil > 0 ? 1 : 0}>
        <path d="M 560 480 C 700 450, 820 370, 850 232" pathLength={1} strokeDasharray={`${pfeil} 1`} /><path d="M 812 265 L 852 222 L 884 272" opacity={pfeil > 0.95 ? 1 : 0} /></g>
    </svg>
  </AbsoluteFill>;
};
