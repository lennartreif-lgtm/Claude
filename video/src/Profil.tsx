import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from './theme';

// Profilbild und Profil-Hintergrund für den TikTok-Kanal, im Look des Einstiegs "Halt deine Fresse." (ab 10.12.2026).
// Motiv: der Kopf aus den Videos mit zugezipptem Mund, dahinter die goldene Sonne (aus Schwarzsehen wird Zuversicht).

export const KopfZu: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 600 600" style={{overflow: 'visible'}}>
    <g transform="translate(300 300)">
      {Array.from({length: 16}).map((_, k) => (
        <line key={k} x1={0} y1={-262} x2={0} y2={-298} stroke={C.gold} strokeWidth={16} strokeLinecap="round" transform={`rotate(${k * 22.5})`} />
      ))}
      <circle r={232} fill="none" stroke={C.gold} strokeWidth={6} opacity={0.5} />
      <circle r={200} fill="#15151A" stroke={C.white} strokeWidth={18} />
      <path d="M-105 -55 Q-75 -85 -45 -55 M45 -55 Q75 -85 105 -55" fill="none" stroke={C.white} strokeWidth={16} strokeLinecap="round" />
      <line x1={-110} y1={70} x2={110} y2={70} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
      {Array.from({length: 12}).map((_, k) => (
        <line key={k} x1={-100 + k * 18} y1={50} x2={-100 + k * 18} y2={90} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
      ))}
      <rect x={104} y={46} width={30} height={50} rx={7} fill={C.gold} />
      <rect x={112} y={92} width={14} height={30} rx={5} fill={C.gold} />
    </g>
  </svg>
);

// Ab 11.12.2026: Name "Halt deine Fresse. Psychologie", Schriftzug steht im Vordergrund.
// Profilbild: TikTok schneidet rund zu, darum bleibt alles im Kreis mit Radius 440 um die Mitte.
export const Avatar: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 34%, #3A2A12 0%, ${C.bg} 60%)`, alignItems: 'center'}}>
    <div style={{position: 'absolute', top: 120}}><KopfZu size={400} /></div>
    <div style={{position: 'absolute', top: 600, width: '100%', textAlign: 'center', fontFamily: F.sans, fontWeight: 900, lineHeight: 0.92, letterSpacing: -4}}>
      <div style={{fontSize: 150, color: C.white}}>HALT DEINE</div>
      <div style={{fontSize: 190, color: C.red}}>FRESSE.</div>
    </div>
  </AbsoluteFill>
);

export const Banner: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, #2E2210 0%, ${C.bg} 70%)`, alignItems: 'center', justifyContent: 'center'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 60}}>
      <KopfZu size={360} />
      <div style={{fontFamily: F.sans, fontWeight: 900, lineHeight: 0.98, letterSpacing: -3}}>
        <div style={{fontSize: 120, color: C.white}}>HALT DEINE</div>
        <div style={{fontSize: 150, color: C.red}}>FRESSE.</div>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 56, color: C.gold, letterSpacing: 0, marginTop: 14, lineHeight: 1.15}}>Du bist gemeint.<br />Psychologie mit echten Studien.</div>
      </div>
    </div>
  </AbsoluteFill>
);
