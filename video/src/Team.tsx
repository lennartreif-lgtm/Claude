// Teamübersicht als Einzelbild: wer macht was, wer gibt an wen weiter (Stil CI 2.0, Tusche auf Papier)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F} from './theme';

const P = '#F3EEE4', K = '#1B1916', G = '#8E877C', R = '#C8372D';
export const TEAM_W = 1080, TEAM_H = 2280;
const st = {stroke: K, strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

type Kopf = {pulli?: string; hinten?: React.ReactNode; haar?: React.ReactNode; vorn?: React.ReactNode; mund?: string; brauen?: string};
// Brustbild, Ursprung oben Mitte, 190 hoch, Kopfmitte (0, 72)
const Bust: React.FC<Kopf & {x: number; y: number}> = ({x, y, pulli = P, hinten, haar, vorn, mund = 'M -13 94 Q 0 103 13 94', brauen}) => (
  <g transform={`translate(${x} ${y})`} fill="none" {...st}>
    {hinten}
    <path d="M -84 190 C -84 146 -52 130 -16 126 L 16 126 C 52 130 84 146 84 190 Z" fill={pulli} />
    <path d="M -15 112 L -15 130 Q 0 142 15 130 L 15 112" fill={P} />
    <ellipse cx={0} cy={72} rx={43} ry={48} fill={P} />
    <circle cx={-16} cy={74} r={4.5} fill={K} stroke="none" />
    <circle cx={16} cy={74} r={4.5} fill={K} stroke="none" />
    {brauen && <path d={brauen} strokeWidth={5} />}
    <path d={mund} strokeWidth={5} />
    {haar}
    {vorn}
  </g>
);
const Blatt: React.FC<{x: number; y: number; r?: number; children?: React.ReactNode}> = ({x, y, r = 0, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-30} y={-38} width={60} height={76} rx={4} fill={P} strokeWidth={5} />{children}</g>
);
const KURZ = <path d="M -44 66 C -50 30 -28 14 2 14 C 34 14 50 34 44 66 C 38 50 30 42 14 40 C -6 46 -30 42 -44 66 Z" fill={K} />;

const LEUTE: Record<string, Kopf> = {
  du: {pulli: R, haar: KURZ, vorn: <g><rect x={48} y={118} width={38} height={66} rx={8} fill={P} strokeWidth={5} /><path d="M 60 174 L 74 174" strokeWidth={4} /></g>},
  produzent: {
    haar: <><path d="M -43 62 C -44 28 -20 18 0 18 C 24 18 44 30 43 62 C 30 40 -10 48 -20 34 C -26 50 -38 50 -43 62 Z" fill={P} /><path d="M -48 70 C -52 4 52 4 48 70" /><rect x={-56} y={62} width={16} height={30} rx={7} fill={K} /><path d="M -48 92 Q -44 112 -20 106" strokeWidth={4} /></>,
    vorn: <Blatt x={60} y={146} r={8}><path d="M -16 -16 l 5 6 l 9 -11 M 6 -14 L 18 -14 M -16 8 l 5 6 l 9 -11 M 6 10 L 18 10" strokeWidth={4} /></Blatt>,
  },
  autor: {
    pulli: K,
    haar: <><path d="M -46 70 C -62 46 -48 38 -50 24 C -36 28 -36 8 -20 14 C -10 0 4 12 12 6 C 22 6 28 18 38 16 C 40 28 56 34 48 48 C 52 56 48 64 45 70 C 40 52 34 46 22 46 C 4 54 -30 42 -46 70 Z" fill={K} /><g transform="translate(60 52) rotate(52)"><path d="M -7 -30 H 7 V 22 L 0 36 L -7 22 Z" fill={P} strokeWidth={5} /><path d="M -7 -18 H 7" strokeWidth={4} /></g></>,
    vorn: <Blatt x={-58} y={150} r={-9}><path d="M -18 -20 H 16 M -18 -6 H 18 M -18 8 H 10 M -18 22 H 2" strokeWidth={4} /></Blatt>,
  },
  denker: {
    haar: <><path d="M -43 66 C -46 90 -34 128 0 130 C 34 128 46 90 43 66 C 38 84 26 84 0 84 C -26 84 -38 84 -43 66 Z" fill={G} /><path d="M -12 100 Q 0 106 12 100" stroke={P} strokeWidth={5} /><circle cx={-17} cy={70} r={15} fill={P} strokeWidth={5} /><circle cx={17} cy={70} r={15} fill={P} strokeWidth={5} /><path d="M -2 70 H 2" strokeWidth={5} /><circle cx={-16} cy={71} r={4.5} fill={K} stroke="none" /><circle cx={16} cy={71} r={4.5} fill={K} stroke="none" /></>,
    mund: 'M 0 0', brauen: 'M -28 44 Q -18 38 -8 44 M 8 44 Q 18 38 28 44',
    vorn: <><path d="M 74 166 L 88 188" strokeWidth={10} /><circle cx={60} cy={144} r={26} fill={P} /></>,
  },
  planer: {
    hinten: <circle cx={0} cy={14} r={20} fill={K} />,
    haar: <path d="M -45 72 C -50 34 -26 20 0 20 C 26 20 50 34 45 72 C 42 50 22 44 0 34 C -22 44 -42 50 -45 72 Z" fill={K} />,
    vorn: <g transform="translate(0 162)"><rect x={-62} y={-24} width={124} height={50} rx={4} fill={P} strokeWidth={5} /><path d="M -20 -24 V 26 M 21 -24 V 26" strokeWidth={5} /><circle cx={-41} cy={0} r={8} strokeWidth={4} /><path d="M -10 10 L 0 -8 L 11 10 Z M 31 8 H 52 M 45 1 L 52 8 L 45 15" strokeWidth={4} /></g>,
  },
  zeichner: {
    haar: <><path d="M -42 62 C -46 74 -46 82 -42 92 M 42 62 C 46 74 46 82 42 92" strokeWidth={8} /><path d="M -56 44 C -66 6 -10 -6 24 2 C 60 10 64 36 48 46 C 20 36 -26 36 -56 44 Z" fill={K} /><path d="M 2 0 L 6 -12" /></>,
    mund: 'M -12 96 Q 0 104 14 92',
    vorn: <g transform="translate(62 138) rotate(28)"><path d="M -9 -52 H 9 V 26 L 0 46 L -9 26 Z" fill={P} strokeWidth={5} /><path d="M -9 -38 H 9 M -9 26 H 9" strokeWidth={4} /><path d="M -3 38 L 0 46 L 3 38 Z" fill={K} strokeWidth={3} /></g>,
  },
  illustrator: {
    hinten: <path d="M -54 116 C -66 40 -44 14 0 14 C 44 14 66 40 54 116 Z" fill={K} />,
    haar: <path d="M -43 60 C -40 34 -22 24 0 24 C 22 24 40 34 43 60 C 20 50 -20 50 -43 60 Z" fill={K} />,
    vorn: <g transform="translate(-56 150)"><path d="M -34 4 C -36 -24 -6 -34 16 -26 C 40 -16 38 14 18 14 C 6 14 8 26 -4 28 C -22 30 -34 20 -34 4 Z" fill={P} strokeWidth={5} /><circle cx={-16} cy={-4} r={5} fill={K} stroke="none" /><circle cx={2} cy={-12} r={5} fill={G} stroke="none" /><circle cx={18} cy={-6} r={5} fill={R} stroke="none" /></g>,
  },
  cutter: {
    haar: <><path d="M -42 58 C -40 30 -22 22 0 22 C 22 22 40 30 42 58 C 26 44 -26 44 -42 58 Z" fill={G} /><path d="M -50 68 C -56 -2 56 -2 50 68" strokeWidth={9} /><rect x={-62} y={54} width={22} height={42} rx={10} fill={K} /><rect x={40} y={54} width={22} height={42} rx={10} fill={K} /></>,
    mund: 'M -11 96 H 11',
    vorn: <path d="M -54 162 V 172 M -40 152 V 182 M -26 160 V 174 M -12 146 V 186 M 2 156 V 178 M 16 142 V 188 M 30 158 V 176 M 44 152 V 182 M 58 164 V 170" strokeWidth={6} />,
  },
  regisseur: {
    pulli: K,
    haar: <><path d="M -45 52 C -48 14 -24 6 0 6 C 24 6 48 14 45 52 Z" fill={P} /><path d="M -46 52 C -20 42 30 42 74 58 C 60 64 20 54 -46 56 Z" fill={K} /></>,
    mund: 'M -12 98 Q 0 91 12 98', brauen: 'M -26 66 L -8 68 M 8 68 L 26 64',
    vorn: <g transform="translate(-52 142) rotate(8)"><path d="M 18 -9 L -36 -30 V 30 L 18 9 Z" fill={P} strokeWidth={5} /><rect x={18} y={-11} width={18} height={22} rx={4} fill={P} strokeWidth={5} /></g>,
  },
};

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
  {k: 'denker', x: 540, y: 640, name: 'Denker', text: 'prüft Studien\nund Zahlen'},
  {k: 'planer', x: 370, y: 1040, name: 'Planer', text: 'macht aus dem Text\neinen Szenenplan'},
  {k: 'zeichner', x: 200, y: 1440, name: 'Zeichner', text: 'Figuren, Gesichter,\nBewegungen'},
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
      {TEAM.map((p) => <Bust key={p.k} x={p.x} y={p.y} {...LEUTE[p.k]} />)}
    </svg>
    {TEAM.map((p) => <Person key={p.k} {...p} />)}
    <Marke x={850} y={690} al="right">Abnahme 1: Text</Marke>
    <Marke x={735} y={1092} al="right">Abnahme 2: Plan</Marke>
    <Marke x={842} y={1900} al="right">Abnahme 3: Video</Marke>
    <Marke x={1010} y={250} al="right">fertiges Video</Marke>
    <Marke x={388} y={966} al="left" c={R}>du gibst frei</Marke>
    <Marke x={510} y={2190} al="center">durchgezogen: gibt weiter     gepunktet: nimmt ab</Marke>
  </AbsoluteFill>
);
