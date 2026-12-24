// Teamübersicht als Einzelbild: wer macht was, wer gibt an wen weiter (Stil CI 2.0, Tusche auf Papier)
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {F} from './theme';

const P = '#F3EEE4', K = '#1B1916', G = '#8E877C', R = '#C8372D';
export const TEAM_W = 1080, TEAM_H = 2280;

// Porträts aus tools/strich (Handzeichnung), je 480 x 480, Unterkante des Brustbilds = Bildunterkante
const Bild: React.FC<{k: string; x: number; y: number}> = ({k, x, y}) => <Img src={staticFile(`team/${k}.png`)} style={{position: 'absolute', left: x - 101, top: y - 9, width: 202, height: 202, mixBlendMode: 'darken'}} />;

const Person: React.FC<{k: string; x: number; y: number; name: string; text: string; rot?: boolean; w?: number}> = ({x, y, name, text, rot, w = 310}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y + 200, width: w, textAlign: 'center', fontFamily: F.sans, color: K}}>
    <div style={{fontSize: 42, fontWeight: 800, letterSpacing: -1.2, lineHeight: 1.1, color: rot ? R : K}}>{name}</div>
    <div style={{fontSize: 28, fontWeight: 500, lineHeight: 1.22, marginTop: 4, whiteSpace: 'pre-line'}}>{text}</div>
  </div>
);
const TEAM = [
  {k: 'du', x: 200, y: 200, name: 'Du', text: 'gibst den Auftrag und\ngibst den Text frei', rot: true},
  {k: 'produzent', x: 540, y: 200, name: 'Produzent', text: 'Claude: verteilt die\nArbeit, prüft, liefert'},
  {k: 'autor', x: 200, y: 640, name: 'Autor', text: 'sucht das Thema,\nschreibt den Text'},
  {k: 'denker', x: 540, y: 640, name: 'Denker', text: 'prüft Studien, sucht\ndas wahre Motiv'},
  {k: 'planer', x: 370, y: 1040, name: 'Planer', text: 'macht aus dem Text\neinen Szenenplan'},
  {k: 'zeichner', x: 200, y: 1440, name: 'Zeichner', text: 'zeichnet Menschen\nin Bewegung'},
  {k: 'illustrator', x: 540, y: 1440, name: 'Illustrator', text: 'Orte, Gegenstände,\nTitelbild'},
  {k: 'cutter', x: 370, y: 1850, name: 'Cutter', text: 'Stimme, Ton, Schnitt,\nLoop, fertiges Video'},
  {k: 'regisseur', x: 860, y: 1040, name: 'Regisseur', text: 'prüft dreimal, schickt\nSchwaches zurück'},
];
const Pfeil: React.FC<{d: string; ende: [number, number, number]; c?: string; dash?: boolean; start?: [number, number, number]}> = ({d, ende, c = K, dash, start}) => (
  <g fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} strokeDasharray={dash ? '3 13' : undefined} />
    {[ende, start].map((e, i) => e && <path key={i} d="M -14 -11 L 0 0 L -14 11" transform={`translate(${e[0]} ${e[1]}) rotate(${e[2]})`} />)}
  </g>
);
const Marke: React.FC<{x: number; y: number; children: React.ReactNode; al?: 'left' | 'center' | 'right'; c?: string}> = ({x, y, children, al = 'center', c = '#6B655C'}) => (
  <div style={{position: 'absolute', left: al === 'left' ? x : al === 'right' ? x - 400 : x - 200, top: y, width: 400, textAlign: al, fontFamily: F.sans, fontWeight: 600, fontSize: 26, lineHeight: 1.2, color: c, whiteSpace: 'pre-line'}}>{children}</div>
);

export const Team: React.FC = () => (
  <AbsoluteFill style={{background: P}}>
    <div style={{position: 'absolute', left: 70, top: 62, fontFamily: F.sans, fontWeight: 900, fontSize: 84, letterSpacing: -4, lineHeight: 1, color: K}}>Unser Team</div>
    <svg width={TEAM_W} height={TEAM_H} style={{position: 'absolute', left: 0, top: 0}}>
      <Pfeil d="M 310 310 H 428" ende={[428, 310, 0]} start={[310, 310, 180]} />
      <Pfeil d="M 540 522 V 566 Q 540 582 524 582 H 216 Q 200 582 200 598 V 622" ende={[200, 622, 90]} />
      <Pfeil d="M 310 750 H 428" ende={[428, 750, 0]} start={[310, 750, 180]} />
      <Pfeil d="M 370 800 V 1008" ende={[370, 1008, 90]} />
      <Pfeil d="M 370 1364 V 1380 M 200 1420 V 1396 Q 200 1380 216 1380 H 524 Q 540 1380 540 1396 V 1420" ende={[540, 1422, 90]} start={[200, 1422, 90]} />
      <Pfeil d="M 200 1764 V 1780 Q 200 1796 216 1796 H 524 Q 540 1796 540 1780 V 1764 M 370 1796 V 1832" ende={[370, 1832, 90]} />
      <Pfeil d="M 860 1012 V 766 Q 860 750 844 750 H 664" ende={[664, 750, 180]} c={G} dash />
      <Pfeil d="M 752 1150 H 480" ende={[480, 1150, 180]} c={G} dash />
      <Pfeil d="M 860 1372 V 1944 Q 860 1960 844 1960 H 486" ende={[486, 1960, 180]} c={G} dash />
      <Pfeil d="M 486 2030 H 1014 Q 1030 2030 1030 2014 V 326 Q 1030 310 1014 310 H 652" ende={[652, 310, 180]} />
    </svg>
    {TEAM.map((p) => <Bild key={p.k} k={p.k} x={p.x} y={p.y} />)}
    {TEAM.map((p) => <Person key={p.k} {...p} />)}
    <Marke x={850} y={690} al="right">Abnahme 1: Text</Marke>
    <Marke x={735} y={1092} al="right">Abnahme 2: Plan</Marke>
    <Marke x={842} y={1900} al="right">Abnahme 3: Video</Marke>
    <Marke x={1010} y={250} al="right">fertiges Video</Marke>
    <Marke x={388} y={966} al="left" c={R}>du gibst frei</Marke>
    <Marke x={510} y={2190} al="center">durchgezogen: gibt weiter     gepunktet: nimmt ab</Marke>
  </AbsoluteFill>
);
