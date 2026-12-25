import React from 'react';
import {random} from 'remotion';
import {getLength, getPointAtLength} from '@remotion/paths';
import {F} from '../theme';
import {Ink} from './Zeichner';

// Paket 33 "Das war schon immer so" (Illustrator, 19.12.2026). Orte und Gegenstände nach CI 2.0 "Tusche auf Papier" (video/ci/CI.md)
// und public/ep-schon/storyboard.md. Nur vier Farben, keine Verläufe, kein Glühen. Tiefe entsteht über Linienstärke
// (Hauptkontur 6 bis 7, Details 3 bis 4, Graulinien 2) und graue Schraffur auf Schattenseiten wie in einer Tuschezeichnung.
// Linien boilen nicht (CI: kein Wackeln), darum sind alle statischen Striche memoisiert und kosten pro Frame nichts.

export const SW = {papier: '#F3EEE4', tusche: '#1B1916', grau: '#8E877C', rot: '#C8372D'};
const P = SW.papier, K = SW.tusche, G = SW.grau, R = SW.rot;
export type Box = {x: number; y: number; w: number; h: number};
type Pt = [number, number];
const n1 = (v: number) => Number(v.toFixed(1));
const cl = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const useUid = (p: string) => p + React.useId().replace(/[^a-zA-Z0-9]/g, '');
const feder = (sek: number, d = 9, w = 17) => (sek <= 0 ? 0 : 1 - Math.exp(-d * sek) * Math.cos(w * sek));

// ---------- Pfad-Helfer ----------
const rect = (x: number, y: number, w: number, h: number) => `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} L ${x + w} ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} L ${x + r} ${y + h} Q ${x} ${y + h} ${x} ${y + h - r} L ${x} ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;
const ell = (cx: number, cy: number, rx: number, ry = rx) => {
  const k = 0.5523;
  return `M ${n1(cx - rx)} ${n1(cy)} C ${n1(cx - rx)} ${n1(cy - ry * k)} ${n1(cx - rx * k)} ${n1(cy - ry)} ${n1(cx)} ${n1(cy - ry)} C ${n1(cx + rx * k)} ${n1(cy - ry)} ${n1(cx + rx)} ${n1(cy - ry * k)} ${n1(cx + rx)} ${n1(cy)} `
    + `C ${n1(cx + rx)} ${n1(cy + ry * k)} ${n1(cx + rx * k)} ${n1(cy + ry)} ${n1(cx)} ${n1(cy + ry)} C ${n1(cx - rx * k)} ${n1(cy + ry)} ${n1(cx - rx)} ${n1(cy + ry * k)} ${n1(cx - rx)} ${n1(cy)} Z`;
};
const linie = (...p: number[]) => {
  let d = `M ${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length; i += 2) d += ` L ${p[i]} ${p[i + 1]}`;
  return d;
};
// Glatte Kurve durch Punkte (Catmull-Rom als kubische Bézier)
export const glatt = (pts: Pt[]) => {
  let d = `M ${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C ${n1(p1[0] + (p2[0] - p0[0]) / 6)} ${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)} ${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${n1(p2[0])} ${n1(p2[1])}`;
  }
  return d;
};

// ---------- Striche ----------
// Tuschestrich mit Druck (perfect-freehand über Ink), ohne Boil, memoisiert
// Ton: im Hintergrund werden Tuschelinien grau und höchstens 4 px stark (Abnahme 3, Punkt 3)
const Ton = React.createContext<{c: string; s: number} | null>(null);
const L = React.memo<{d: string; s?: number; c?: string; p?: number; seed?: string}>(({d, s = 6, c = K, p = 1, seed}) => {
  const t = React.useContext(Ton);
  return <Ink d={d} size={t ? Math.min(s, t.s) : s} color={t && c === K ? t.c : c} p={p} seed={seed ?? 'sw' + (d.length % 89)} />;
});
// Graue Haarlinie (Nebensachen)
const Gl: React.FC<{d: string; w?: number; c?: string; o?: number}> = ({d, w = 2.2, c = G, o = 1}) =>
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
// Fläche + Tuschekontur
const Fl: React.FC<{d: string; s?: number; fill?: string; c?: string}> = ({d, s = 6, fill = P, c = K}) => <><path d={d} fill={fill} /><L d={d} s={s} c={c} /></>;
// Schraffur: parallele Linien in box, optional auf Pfad zugeschnitten. winkel 45 = steigend.
export const Schraffur: React.FC<{box: Box; clip?: string; abstand?: number; winkel?: 45 | -45 | 0 | 90; c?: string; w?: number; o?: number}> =
  ({box, clip, abstand = 12, winkel = 45, c = G, w = 2, o = 1}) => {
    const id = useUid('sf');
    const {x, y, w: bw, h: bh} = box;
    const ton = React.useContext(Ton);
    if (ton && c === K) c = ton.c;
    let d = '';
    if (winkel === 0) for (let yy = y + abstand / 2; yy < y + bh; yy += abstand) d += ` M ${x} ${n1(yy)} L ${x + bw} ${n1(yy)}`;
    else if (winkel === 90) for (let xx = x + abstand / 2; xx < x + bw; xx += abstand) d += ` M ${n1(xx)} ${y} L ${n1(xx)} ${y + bh}`;
    else for (let k = x - bh; k < x + bw; k += abstand * 1.414) {
      d += winkel === 45 ? ` M ${n1(k)} ${y + bh} L ${n1(k + bh)} ${y}` : ` M ${n1(k)} ${y} L ${n1(k + bh)} ${y + bh}`;
    }
    return (
      <g opacity={o}>
        <clipPath id={id}><path d={clip ?? rect(x, y, bw, bh)} /></clipPath>
        <path d={d} clipPath={`url(#${id})`} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" />
      </g>
    );
  };

// ---------- Strich-Morph: Teilpfade nach Bogenlänge abtasten und Punkt für Punkt mischen ----------
const ABTAST = new Map<string, Pt[]>();
const abtasten = (d: string, n: number): Pt[] => {
  const key = d + '|' + n;
  const hit = ABTAST.get(key);
  if (hit) return hit;
  const Lg = getLength(d);
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) { const q = getPointAtLength(d, (Lg * i) / n); if (q) pts.push([q.x, q.y]); }
  ABTAST.set(key, pts);
  return pts;
};
export const strichMorph = (a: string, b: string, t: number, n = 140) => {
  const A = abtasten(a, n), B = abtasten(b, n);
  const u = cl(t);
  return 'M ' + A.map((p, i) => `${n1(mix(p[0], B[i][0], u))} ${n1(mix(p[1], B[i][1], u))}`).join(' L ');
};

// =====================================================================================================
// 1. PANORAMA Küche | Wohnzimmer | Büro als Schnitt durch ein Haus (Decke und Wände als schraffierte Schnittflächen).
//    3600 x 1920. Kamera fährt über x (Küche 0, Wohnzimmer 900, Büro 2520). ebene 'hinten' unter den Figuren,
//    'vorne' darüber (Sofawange, Schreibtisch mit allem darauf). Figuren-Ankerpunkte in PANO.
// =====================================================================================================
export const PANO = {
  w: 3600, h: 1920, decke: 226, boden: 1240,
  kamera: {kueche: 0, wohnzimmer: 900, buero: 2520},
  // Figuren aus Erwachsene.tsx, s passend zu Topf, Sitz und Tischhöhe gerechnet:
  mutter: {x: 650, y: 1240, s: 0.69}, // MutterHerd: Löffel trifft den Topfrand (MUTTER_TOPF)
  topf: {x: 790, y: 795},
  vater: {x: 1490, y: 1048, s: 0.8}, // VaterSofa (moebel=false): Fersen landen auf der Couchtisch-Platte
  tisch: {x: 1900, y: 1030}, // Oberkante Couchtisch
  chef: {x: 3130, y: 1240, s: 0.7}, // ChefStuhl hinter dem Schreibtisch (Ebene 'vorne' verdeckt Beine)
  du: {kueche: 170, wohnzimmer: 1070, buero: 2690}, // DuVonHinten im Anschnitt links, y 1920
  tuer: {x0: 1150, x1: 1210, sturz: 690},
  wand2: {x0: 2330, x1: 2390},
};
const Dampf: React.FC<{x: number; y: number; lt: number}> = ({x, y, lt}) => (
  <g>
    {[0, 1, 2].map((k) => {
      const ph = (lt * 0.55 + k / 3) % 1;
      const yy = y - ph * 120;
      const dx = (k - 1) * 34;
      const d = `M ${n1(x + dx)} ${n1(yy)} C ${n1(x + dx - 22)} ${n1(yy - 40)} ${n1(x + dx + 22)} ${n1(yy - 70)} ${n1(x + dx)} ${n1(yy - 110)} C ${n1(x + dx - 18)} ${n1(yy - 140)} ${n1(x + dx + 10)} ${n1(yy - 160)} ${n1(x + dx + 4)} ${n1(yy - 175)}`;
      const o = Math.sin(Math.PI * ph);
      return <g key={k} opacity={o}><L d={d} s={4} seed={'dpf' + k} /></g>;
    })}
  </g>
);
const Schnitt: React.FC<{d: string; box: Box}> = ({d, box}) => (
  <><path d={d} fill={P} /><Schraffur box={box} clip={d} abstand={13} c={K} w={2.4} /><L d={d} s={5} /></>
);
const Kueche: React.FC<{lt: number}> = ({lt}) => (
  <g>
    {/* Fenster mit Sprossen, Fensterbank, Topfpflanze; draußen ein Dach als Graulinie */}
    <Gl d="M 190 760 L 250 700 L 330 760 M 330 640 C 360 600 400 610 410 650" />
    <Fl d={rect(150, 470, 280, 350)} s={6} fill="none" />
    <L d={linie(290, 470, 290, 820)} s={4} />
    <L d={linie(150, 610, 430, 610)} s={4} />
    <L d={rect(166, 486, 248, 318)} s={3} />
    <Gl d="M 200 520 L 250 470 M 205 560 L 285 480" />
    <Fl d={rect(126, 820, 328, 22)} s={5} />
    {/* Fliesenspiegel */}
    <g>
      {[0, 1, 2, 3, 4].map((r) => <Gl key={'fr' + r} d={linie(600, 680 + r * 50, 1110, 680 + r * 50)} />)}
      {Array.from({length: 9}).map((_, c) => <Gl key={'fc' + c} d={linie(600 + c * 64 + (c % 2) * 0, 680, 600 + c * 64, 880)} o={0.8} />)}
    </g>
    {/* Dunstabzug */}
    <Fl d={rect(752, 226, 76, 330)} s={5} />
    <Fl d="M 728 556 L 872 556 L 886 612 L 714 612 Z" s={6} />
    <Gl d="M 728 590 L 872 590" />
    {/* Schneidebrett angelehnt, Gewürzgläser */}
    <Fl d="M 1040 760 Q 1040 746 1054 746 L 1088 746 Q 1102 746 1102 760 L 1104 880 L 1038 880 Z" s={5} />
    <L d={ell(1071, 770, 8)} s={3} />
    {[0, 1, 2].map((k) => <g key={k}><Fl d={rr(962 + k * 24, 842, 20, 38, 4)} s={3.5} /><path d={rect(962 + k * 24, 842, 20, 8)} fill={G} /></g>)}
    {/* Arbeitsplatte und Unterschränke */}
    <Fl d={rect(588, 880, 534, 24)} s={6} />
    <Fl d={rect(598, 904, 514, 322)} s={6} />
    <Schraffur box={{x: 598, y: 1226, w: 514, h: 14}} abstand={8} c={K} w={2} />
    <L d={linie(598, 1226, 1112, 1226)} s={4} />
    <L d={linie(690, 904, 690, 1226)} s={4} />
    <L d={linie(886, 904, 886, 1226)} s={4} />
    <L d={linie(1000, 904, 1000, 1226)} s={4} />
    <L d={linie(676, 960, 676, 1010)} s={5} />
    <L d={linie(902, 960, 902, 1010)} s={5} />
    <L d={linie(1016, 960, 1016, 1010)} s={5} />
    {/* Herd: Bedienleiste, Knebel, Backofentür mit Sichtfenster */}
    <L d={linie(690, 952, 886, 952)} s={4} />
    {[722, 756, 820, 854].map((x) => <g key={x}><path d={ell(x, 928, 10)} fill={P} /><L d={ell(x, 928, 10)} s={3.5} /><L d={linie(x, 921, x, 930)} s={3} /></g>)}
    <L d={rect(774, 918, 34, 18)} s={3} />
    <L d={rr(712, 1000, 152, 150, 10)} s={4} />
    <Schraffur box={{x: 712, y: 1000, w: 152, h: 150}} clip={rr(712, 1000, 152, 150, 10)} abstand={9} c={G} w={2} />
    <L d={linie(718, 976, 858, 976)} s={8} />
    {/* Geschirrtuch am Griff */}
    <Fl d="M 738 970 L 790 970 L 794 1082 L 742 1086 Z" s={4} />
    <Gl d="M 741 1050 L 793 1047 M 742 1062 L 793 1059" w={3} />
    {/* Kochfeld und Topf */}
    <L d={linie(706, 874, 874, 874)} s={3} />
    <Fl d="M 722 800 L 858 800 L 852 872 Q 790 884 728 872 Z" s={6} />
    <path d={ell(790, 800, 68, 12)} fill={P} />
    <L d={ell(790, 800, 68, 12)} s={5} />
    <L d="M 722 812 L 704 812 M 858 812 L 876 812" s={7} />
    <Gl d="M 736 828 L 846 828" />
    <Dampf x={790} y={780} lt={lt} />
  </g>
);
const Wohnzimmer: React.FC = () => (
  <g>
    {/* Bild über dem Sofa: Berglinie */}
    <Fl d={rect(1600, 610, 190, 150)} s={5} fill="none" />
    <L d={rect(1616, 626, 158, 118)} s={3} />
    <Gl d="M 1624 736 L 1672 682 L 1700 708 L 1736 664 L 1766 736" w={2.4} />
    <L d={linie(1695, 570, 1625, 610)} s={2.5} />
    <L d={linie(1695, 570, 1765, 610)} s={2.5} />
    {/* Bogenleuchte */}
    <L d="M 2190 1236 L 2190 660 C 2190 520 2080 470 1950 540" s={6} />
    <Fl d="M 1900 548 Q 1950 510 2000 548 L 2018 610 L 1882 610 Z" s={6} />
    <Fl d={ell(2190, 1232, 46, 10)} s={5} />
    {/* Rückenlehne, Sitzpolster, Kissen (Sofa im Profil, Blick nach rechts) */}
    <Fl d="M 1316 1190 L 1300 930 C 1298 892 1320 878 1350 880 L 1374 882 C 1400 886 1410 906 1408 936 L 1410 1050 Z" s={6} />
    <Fl d="M 1404 1050 C 1404 1036 1418 1030 1432 1030 L 1650 1036 C 1676 1038 1686 1052 1684 1068 L 1680 1080 L 1404 1080 Z" s={6} />
    <Fl d="M 1384 942 C 1424 920 1470 940 1468 978 C 1466 1010 1440 1032 1404 1028 Z" s={5} />
    <L d="M 1400 960 C 1418 968 1428 986 1426 1004" s={3} />
    {/* Couchtisch mit Zeitschrift und Fernbedienung */}
    <Fl d={rect(1750, 1030, 300, 22)} s={6} />
    <L d={linie(1770, 1052, 1770, 1238)} s={6} />
    <L d={linie(2030, 1052, 2030, 1238)} s={6} />
    <L d={linie(1770, 1180, 2030, 1180)} s={4} />
    <Fl d="M 1940 1016 L 2030 1012 L 2034 1030 L 1938 1030 Z" s={3.5} />
    <Fl d={rr(1960, 1002, 60, 10, 5)} s={3.5} />
  </g>
);
const SofaWange: React.FC = () => (
  <g>
    {/* Seitenteil des Sofas vor der Figur: Armlehne mit Rolle, Paspel, Füße */}
    <Fl d="M 1306 1000 C 1304 984 1316 976 1332 976 L 1660 980 C 1700 980 1716 1004 1714 1030 C 1712 1050 1700 1062 1690 1064 L 1694 1206 L 1306 1206 Z" s={7} />
    <L d="M 1690 1064 C 1668 1064 1656 1046 1660 1026 C 1664 1006 1686 1000 1700 1012" s={4} />
    <L d="M 1320 1000 L 1650 1004" s={3} />
    <L d="M 1316 1186 L 1690 1186" s={3} />
    <Schraffur box={{x: 1306, y: 1186, w: 388, h: 20}} abstand={8} c={G} w={2} />
    <L d="M 1336 1206 L 1330 1238 M 1664 1206 L 1670 1238" s={7} />
  </g>
);
const Buero: React.FC = () => (
  <g>
    {/* Glaswand mit Jalousien; mittleres Feld hochgezogen, dahinter Stadt */}
    {[[2480, 2740, 880], [2740, 3000, 820], [3000, 3260, 560], [3260, 3520, 880]].map(([x0, x1, unten]) => (
      <g key={x0}>
        {Array.from({length: Math.floor((unten - 410) / 20)}).map((_, k) => <Gl key={k} d={linie(x0 + 10, 420 + k * 20, x1 - 10, 420 + k * 20 + (k % 7 === 3 ? 3 : 0))} w={1.8} />)}
        <L d={linie(x0 + 6, unten, x1 - 6, unten)} s={4} />
        <Gl d={linie(x0 + 30, 410, x0 + 30, unten + 50)} w={1.6} />
        <path d={ell(x0 + 30, unten + 56, 4, 7)} fill={G} />
      </g>
    ))}
    <Gl d="M 3020 960 L 3020 700 L 3070 700 L 3070 640 L 3120 640 L 3120 960 M 3150 960 L 3150 760 L 3200 730 L 3240 760 L 3240 960 M 3070 680 L 3110 680 M 3080 720 L 3110 720 M 3160 800 L 3230 800 M 3160 840 L 3230 840" w={2} />
    <Gl d="M 3040 600 L 3100 560 M 3170 620 L 3230 580" w={2} />
    <L d={rect(2480, 390, 1040, 590)} s={6} />
    <L d={rect(2480, 390, 1040, 22)} s={4} />
    {[2740, 3000, 3260].map((x) => <L key={x} d={linie(x, 412, x, 980)} s={5} />)}
    <L d={linie(2480, 960, 3520, 960)} s={4} />
  </g>
);
const Schreibtisch: React.FC = () => (
  <g>
    {/* Monitor (Rückseite), Becher, Stifteköcher, Papierstapel, Telefon */}
    <Fl d={rr(2830, 806, 190, 136, 8)} s={6} />
    <Gl d="M 2848 824 L 2896 824" />
    <Fl d="M 2905 942 L 2945 942 L 2951 994 L 2899 994 Z" s={5} />
    <Fl d={ell(2925, 1000, 48, 6)} s={4} />
    <Fl d="M 3150 990 L 3270 986 L 3274 1000 L 3146 1000 Z" s={4} />
    <L d="M 3152 984 L 3266 980" s={3} />
    <Fl d="M 3300 942 L 3346 942 L 3342 998 L 3304 998 Z" s={5} />
    <L d="M 3346 956 C 3366 956 3366 984 3344 984" s={4} />
    {/* Tischplatte, Sichtblende, Wangen */}
    <Fl d={rect(2800, 1000, 600, 26)} s={7} />
    <Fl d={rect(2830, 1026, 540, 140)} s={6} />
    <Schraffur box={{x: 2830, y: 1026, w: 540, h: 22}} abstand={8} c={G} w={2} />
    <Fl d={rect(2830, 1026, 34, 212)} s={6} />
    <Fl d={rect(3336, 1026, 34, 212)} s={6} />
  </g>
);
// ton 'grau' (Standard): ganzer Hintergrund in Grau, Linien höchstens 4 px; Figuren darüber bleiben Tusche. 'tusche' = alte Fassung.
export const KuecheWohnzimmerBuero: React.FC<{ebene?: 'hinten' | 'vorne' | 'alle'; lt?: number; ton?: 'grau' | 'tusche'}> = ({ebene = 'alle', lt = 0, ton = 'grau'}) => {
  const {w, decke, boden, tuer, wand2} = PANO;
  const hinten = ebene !== 'vorne', vorne = ebene !== 'hinten';
  return (
    <Ton.Provider value={ton === 'grau' ? {c: G, s: 4} : null}>
    <svg width={w} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {hinten && <>
        <rect x={0} y={0} width={w} height={1920} fill={P} />
        {/* Decke und Boden als Schnitt, Wände dazwischen */}
        <Schnitt d={rect(-20, decke - 30, w + 40, 30)} box={{x: -20, y: decke - 30, w: w + 40, h: 30}} />
        <Schnitt d={rect(-20, boden, w + 40, 30)} box={{x: -20, y: boden, w: w + 40, h: 30}} />
        <Schnitt d={rect(tuer.x0, decke, tuer.x1 - tuer.x0, tuer.sturz - decke)} box={{x: tuer.x0, y: decke, w: 60, h: tuer.sturz - decke}} />
        <Schnitt d={rect(wand2.x0, decke, wand2.x1 - wand2.x0, boden - decke)} box={{x: wand2.x0, y: decke, w: 60, h: boden - decke}} />
        {/* Sockelleisten */}
        <Gl d={`M 0 1222 L ${tuer.x0} 1222 M ${tuer.x1} 1222 L ${wand2.x0} 1222 M ${wand2.x1} 1222 L ${w} 1222`} w={2.4} />
        {/* Boden darunter: zwei leise Dielenlinien, damit Untertitel ruhig stehen */}
        <Gl d={`M 0 1330 L ${w} 1330`} w={2} o={0.55} />
        <Gl d={`M 0 1470 L ${w} 1470`} w={2} o={0.35} />
        <Kueche lt={lt} />
        <Wohnzimmer />
        <Buero />
      </>}
      {vorne && <><SofaWange /><Schreibtisch /></>}
    </svg>
    </Ton.Provider>
  );
};

// =====================================================================================================
// 2. GEHALTSZETTEL (Draufsicht). x, y = Mitte, 460 x 620 bei s 1. netto 0..1 = Länge des Netto-Balkens.
//    luecke = Balkenlänge, bis zu der die rote Schraffur reicht (z. B. sein Netto), lueckeP 0..1 Fortschritt des Rotstifts.
//    handy 0..1: Formschnitt, Ecken runden sich, Papier wird schwarzes Display.
// =====================================================================================================
export const ZETTEL = {w: 460, h: 620, balkenX: 40, balkenY: 528, balkenW: 380, balkenH: 42};
export const gehaltLuecke = (x: number, y: number, s: number, netto: number, luecke: number): Box => {
  const {w, h, balkenX, balkenY, balkenW, balkenH} = ZETTEL;
  return {x: x + (-w / 2 + balkenX + balkenW * netto) * s, y: y + (-h / 2 + balkenY) * s, w: balkenW * (luecke - netto) * s, h: balkenH * s};
};
export const Gehaltszettel: React.FC<{x: number; y: number; s?: number; rot?: number; kopf: 'Er' | 'Sie'; netto: number; luecke?: number; lueckeP?: number; handy?: number}> =
  ({x, y, s = 1, rot = 0, kopf, netto, luecke, lueckeP = 0, handy = 0}) => {
    const {balkenX: bx, balkenY: by, balkenW: bw, balkenH: bh} = ZETTEL;
    const t = cl(handy);
    const w = mix(ZETTEL.w, 300, t), h = mix(ZETTEL.h, 640, t), r = mix(4, 46, t);
    const inhalt = 1 - cl(t * 2.2);
    const zeilen = [[190, 70], [150, 90], [220, 70], [130, 80], [200, 60], [170, 90]];
    const lx1 = bx + bw * netto, lx2 = bx + bw * (luecke ?? netto);
    return (
      <svg style={{position: 'absolute', left: x - 300, top: y - 400, overflow: 'visible', transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: '300px 400px'}} width={600} height={800}>
        <g transform={`translate(${300 - w / 2} ${400 - h / 2})`}>
          <path d={rr(0, 0, w, h, r)} fill={t > 0 ? `rgb(${[0xF3, 0xEE, 0xE4].map((v, i) => Math.round(mix(v, [0x0B, 0x14, 0x1A][i], cl(t * 1.4)))).join(',')})` : P} />
          <L d={rr(0, 0, w, h, r)} s={6} seed={'gz' + kopf} />
          {inhalt > 0 && <g opacity={inhalt}>
            <text x={40} y={138} fontFamily={F.sans} fontWeight={800} fontSize={120} letterSpacing={-3} fill={K}>{kopf}</text>
            {[0, 1, 2].map((k) => <rect key={k} x={290} y={52 + k * 26} width={130 - k * 30} height={10} rx={5} fill={G} />)}
            <L d={linie(40, 190, 420, 190)} s={4} />
            {zeilen.map(([a, b], k) => <g key={k}>
              <rect x={40} y={222 + k * 36} width={a} height={11} rx={5.5} fill={G} />
              <rect x={420 - b} y={222 + k * 36} width={b} height={11} rx={5.5} fill={G} />
            </g>)}
            <L d={linie(40, 456, 420, 456)} s={4} />
            <text x={40} y={512} fontFamily={F.sans} fontWeight={700} fontSize={36} fill={K}>Netto</text>
            <path d={rect(bx, by, bw * netto, bh)} fill={K} />
            <L d={rect(bx, by, bw, bh)} s={4} seed={'gb' + kopf} />
            {luecke !== undefined && lueckeP > 0 && lx2 > lx1 && <>
              <Schraffur box={{x: lx1, y: by, w: (lx2 - lx1) * cl(lueckeP * 1.25), h: bh}} abstand={9} c={R} w={4} />
              <Ink d={`M ${lx1 + 2} ${by - 6} L ${lx2 + 6} ${by - 8} L ${lx2 + 4} ${by + bh + 6} L ${lx1} ${by + bh + 8}`} p={lueckeP} size={8} color={R} seed={'gl' + kopf} />
            </>}
          </g>}
        </g>
      </svg>
    );
  };

// =====================================================================================================
// 3. AUSREDEBLASE. Papier, Tuscherand, Text in Inter Tight 800. x, y = Mitte (Elternkoordinaten), b x h bei s 1.
//    spitze = Zielpunkt der Spitze (Elternkoordinaten), weglassen = keine Spitze. seil = y-Wert, bis zu dem zwei Seile nach oben laufen.
//    fall = Sekunden seit Beginn des Herausfallens (Buchstaben fallen einzeln, zufällige Reihenfolge), leer = ganz ohne Text.
//    invers = Umkehrung (Tuschefläche, Papierlinie und -schrift). wechsel = alter Text wird zum neuen (t 0..1), "so." bleibt stehen.
// =====================================================================================================
export const BLASE = {b: 780, h: 330, r: 84};
const blasePfad = (b: number, h: number, r: number, ziel?: Pt) => {
  const x0 = -b / 2, x1 = b / 2, y0 = -h / 2, y1 = h / 2;
  let unten = `L ${x0 + r} ${y1}`;
  if (ziel && ziel[1] > y1 + 30) {
    const [tx0, ty0] = ziel;
    const bxm = Math.max(x0 + r + 60, Math.min(x1 - r - 60, tx0 * 0.6));
    const dx = tx0 - bxm, dy = ty0 - y1;
    const len = Math.hypot(dx, dy), maxL = 360;
    const k = len > maxL ? maxL / len : 1;
    const tx = bxm + dx * k, ty = y1 + dy * k;
    const hw = 50;
    unten = `L ${n1(bxm + hw)} ${y1} Q ${n1(bxm + hw * 0.3 + (tx - bxm) * 0.45)} ${n1(y1 + (ty - y1) * 0.5)} ${n1(tx)} ${n1(ty)} `
      + `Q ${n1(bxm - hw * 0.6 + (tx - bxm) * 0.35)} ${n1(y1 + (ty - y1) * 0.4)} ${n1(bxm - hw)} ${y1} L ${x0 + r} ${y1}`;
  }
  return `M ${x0 + r} ${y0} L ${x1 - r} ${y0} Q ${x1} ${y0} ${x1} ${y0 + r} L ${x1} ${y1 - r} Q ${x1} ${y1} ${x1 - r} ${y1} ${unten} Q ${x0} ${y1} ${x0} ${y1 - r} L ${x0} ${y0 + r} Q ${x0} ${y0} ${x0 + r} ${y0} Z`;
};
const capsBreite = (s: string) => [...s].reduce((a, ch) => a + (ch === ' ' ? 0.26 : '.,!'.includes(ch) ? 0.3 : 'MW'.includes(ch) ? 0.92 : ch === 'I' ? 0.32 : /[a-zäöü]/.test(ch) ? 0.56 : 0.7), 0);
export const Ausredeblase: React.FC<{
  x: number; y: number; s?: number; b?: number; h?: number; text?: string; spitze?: Pt; seil?: number;
  fall?: number; leer?: boolean; invers?: boolean; wechsel?: {alt: string; t: number}; o?: number; rot?: number;
  /** ohne spitze und ohne seil bekommt die Blase eine Spitze nach unten links; ohneSpitze schaltet sie ab */
  ohneSpitze?: boolean;
}> = ({x, y, s = 1, b = BLASE.b, h = BLASE.h, text = 'SCHON\nIMMER SO.', spitze, seil, fall, leer, invers, wechsel, o = 1, rot = 0, ohneSpitze = false}) => {
  const fuell = invers ? K : P, strich = invers ? P : K;
  const ziel: Pt | undefined = spitze ? [(spitze[0] - x) / s, (spitze[1] - y) / s] : seil === undefined && !ohneSpitze ? [-b * 0.22, h / 2 + 150] : undefined;
  const d = blasePfad(b, h, BLASE.r, ziel);
  const zeilen = text.split('\n');
  const fs = Math.min(150, (b - 110) / Math.max(...zeilen.map(capsBreite)), (h - 70) / (zeilen.length * 0.98));
  const ordnung = [...text.replace(/\n/g, '')].map((_, i) => i).sort((a, c) => random('af' + a) - random('af' + c));
  const rang = new Map(ordnung.map((v, k) => [v, k]));
  let idx = -1;
  const satz = (zs: string[], groesse: number, stil: (i: number, ch: string, zeile: number) => React.CSSProperties) => (
    <div style={{position: 'absolute', left: -b / 2, top: -h / 2, width: b, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      {zs.map((z, zi) => (
        <div key={zi} style={{display: 'flex', fontFamily: F.sans, fontWeight: 800, fontSize: groesse, lineHeight: 0.98, letterSpacing: -groesse * 0.02, color: strich, whiteSpace: 'pre'}}>
          {[...z].map((ch, ci) => { idx++; return <span key={ci} style={{display: 'inline-block', ...stil(idx, ch, zi)}}>{ch}</span>; })}
        </div>
      ))}
    </div>
  );
  const fallStil = (i: number, ch: string): React.CSSProperties => {
    if (fall === undefined || ch === ' ') return {};
    const t = fall - (rang.get(i) ?? 0) * 0.11;
    if (t <= 0) return {};
    return {transform: `translateY(${n1(0.5 * 2000 * t * t)}px) rotate(${n1((random('ar' + i) - 0.5) * 90 * t)}deg)`};
  };
  let inhalt: React.ReactNode = null;
  if (!leer && !wechsel) inhalt = satz(zeilen, fs, fallStil);
  if (!leer && wechsel) {
    // alt: alles außer "so." schrumpft gestaffelt weg; neu: wächst gestaffelt, "SO." blendet über das alte "so."
    const altZ = wechsel.alt.split('\n');
    const altFs = Math.min(150, (b - 110) / Math.max(...altZ.map(capsBreite)), (h - 70) / (altZ.length * 0.98));
    const n = wechsel.alt.replace(/\n/g, '').length;
    const tt = cl(wechsel.t);
    idx = -1;
    const alt = satz(altZ, altFs, (i) => {
      const bleibt = i >= n - 3;
      const q = bleibt ? cl((tt - 0.55) / 0.25) : cl((tt - (i / n) * 0.35) / 0.25);
      return {transform: `scale(${n1(1 - q)})`, opacity: bleibt ? 1 - q : 1};
    });
    const m = text.replace(/\n/g, '').length;
    idx = -1;
    const neu = satz(zeilen, fs, (i) => {
      const so = i >= m - 3;
      const q = so ? cl((tt - 0.55) / 0.25) : cl((tt - 0.3 - (i / m) * 0.35) / 0.25);
      return so ? {opacity: q} : {transform: `scale(${n1(feder(q * 0.5, 8, 16))})`};
    });
    inhalt = <>{alt}{neu}</>;
  }
  const seilX = b * 0.3;
  const seilTop = seil === undefined ? 0 : (seil - y) / s;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: o, transform: `scale(${s}) rotate(${rot}deg)`}}>
      <svg style={{position: 'absolute', left: -2000, top: -2000, overflow: 'visible'}} width={4000} height={4000} viewBox="-2000 -2000 4000 4000">
        {seil !== undefined && [-seilX, seilX].map((sx) => (
          <g key={sx}>
            <L d={`M ${sx} ${-h / 2 + 4} L ${sx} ${n1(seilTop)}`} s={4} c={strich} seed={'seil' + sx} />
            <path d={ell(sx, -h / 2 - 2, 9)} fill={fuell} />
            <L d={ell(sx, -h / 2 - 2, 9)} s={4} c={strich} />
          </g>
        ))}
        <path d={d} fill={fuell} />
        {/* durchgehender Grundstrich schließt die Naht, darüber der Tuschestrich mit Druck */}
        <path d={d} fill="none" stroke={strich} strokeWidth={5.5} strokeLinejoin="round" />
        <Ink d={d} size={8} color={strich} seed="blase" />
      </svg>
      {inhalt}
    </div>
  );
};

// =====================================================================================================
// 4. BÜHNE (Vollbild 1080 x 1920). groesse 1 = volles Portal, kleiner = Portal schrumpft wie eine Blende um BUEHNE.mitte.
//    offen 0..1 Vorhänge (1 = gerafft), licht 0..1 Lichtkegel als Linie. Seil der Blase an BUEHNE.stange.
// =====================================================================================================
export const BUEHNE = {mitte: [540, 930] as Pt, stange: 600, boden: {x: 90, y: 1300, w: 900, h: 120}};
export const buehnenBoden = (groesse: number): Box => {
  const g = groesse, [cx, cy] = BUEHNE.mitte, b = BUEHNE.boden;
  return {x: cx + (b.x - cx) * g, y: cy + (b.y + b.h - 30 - cy) * g, w: b.w * g, h: 60 * g};
};
const vorhangInnen = (y: number, offen: number, links: boolean) => {
  const u = (y - 560) / 740;
  const offenX = 330 - 130 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + (u > 0.6 ? (u - 0.6) * 160 : 0);
  const xi = mix(540, offenX, offen);
  return links ? xi : 1080 - xi;
};
const VorhangHaelfte: React.FC<{offen: number; links: boolean; strich: number}> = ({offen, links, strich}) => {
  const aussen = links ? 170 : 910;
  const ys = Array.from({length: 13}).map((_, k) => 520 + (k * 780) / 12);
  const innen = ys.map((y) => [vorhangInnen(y, offen, links), y] as Pt);
  const saum = 1300 + 8;
  const d = `M ${aussen} 520 L ${innen[0][0]} 520 ${glatt(innen).replace(/^M [^C]+/, '')} L ${innen[12][0]} ${saum} L ${aussen} ${saum} Z`;
  const falten = [0.22, 0.45, 0.68, 0.86].map((u) => glatt(ys.map((y, k) => [aussen + (innen[k][0] - aussen) * u + Math.sin(k * 1.3 + u * 9) * 6, y] as Pt)));
  const binde = ys.findIndex((y) => y >= 1000);
  return (
    <g>
      <path d={d} fill={P} />
      {falten.map((f, k) => <L key={k} d={f} s={3.5 * strich} seed={'vf' + k + links} />)}
      <L d={d} s={6 * strich} seed={'vh' + links} />
      {offen > 0.5 && <L d={`M ${aussen} ${ys[binde] - 14} Q ${(aussen + innen[binde][0]) / 2} ${ys[binde] + 10} ${innen[binde][0]} ${ys[binde] - 4}`} s={7 * strich} />}
    </g>
  );
};
// =====================================================================================================
// VORHANG für T5 (Abnahme 3, Punkt 10): beide Hälften, voll deckend, Falten an festen Stellen.
//   box = Lage der Vorhangfläche (x, y oben links, w Breite; Höhe = w * 788/740). Linien wachsen mit der Box.
//   strich = Linienfaktor. Pixelgleicher Anschluss an die Bühne: box = vorhangBox(groesse) mit derselben Kamera
//   umgerechnet, strich = vorhangStrich(groesse). Dann liegen Umriss und Falten exakt auf denen der Bühne.
// =====================================================================================================
export const VORHANG_REF = {x: 170, y: 520, w: 740, h: 788};
const bueSk = (g: number) => Math.pow(Math.max(0.2, g), 0.6);
export const vorhangStrich = (groesse: number) => 1 / bueSk(groesse);
export const vorhangBox = (groesse: number): Box => {
  const [cx, cy] = BUEHNE.mitte;
  const r = VORHANG_REF;
  return {x: cx + (r.x - cx) * groesse, y: cy + (r.y - cy) * groesse, w: r.w * groesse, h: r.h * groesse};
};
export const VorhangPaarG: React.FC<{box: {x: number; y: number; w: number}; offen?: number; strich?: number}> = ({box, offen = 0, strich = 1}) => {
  const k = box.w / VORHANG_REF.w;
  return (
    <g transform={`translate(${n1(box.x)} ${n1(box.y)}) scale(${k}) translate(${-VORHANG_REF.x} ${-VORHANG_REF.y})`}>
      <VorhangHaelfte offen={offen} links strich={strich} />
      <VorhangHaelfte offen={offen} links={false} strich={strich} />
    </g>
  );
};
export const VorhangPaar: React.FC<{box: {x: number; y: number; w: number}; offen?: number; strich?: number}> = (p) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><VorhangPaarG {...p} /></svg>
);
export const Buehne: React.FC<{groesse?: number; offen?: number; licht?: number}> = ({groesse = 1, offen = 1, licht = 1}) => {
  const g = groesse;
  const [cx, cy] = BUEHNE.mitte;
  const sk = bueSk(g);
  const sockel = (x: number) => <g key={x}>
    <Fl d={rect(x, 470, 100, 860)} s={7 / sk} />
    {[25, 50, 75].map((dx) => <L key={dx} d={linie(x + dx, 520, x + dx, 1280)} s={3 / sk} />)}
    <Fl d={rect(x - 10, 470, 120, 40)} s={5 / sk} />
    <Fl d={rect(x - 10, 1290, 120, 40)} s={5 / sk} />
  </g>;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`translate(${cx} ${cy}) scale(${g}) translate(${-cx} ${-cy})`}>
        {/* Hinterbühne: Rückwand mit leisen Brettern */}
        <path d={rect(170, 470, 740, 830)} fill={P} />
        {[300, 430, 560, 690, 820].map((x) => <Gl key={x} d={linie(x, 560, x, 1296)} w={2 / sk} o={0.6} />)}
        {/* Lichtkegel als Linie auf den Boden */}
        {licht > 0 && <g opacity={licht}>
          <L d="M 512 600 L 330 1318 M 568 600 L 750 1318" s={3 / sk} />
          <L d={ell(540, 1330, 212, 28)} s={3 / sk} />
        </g>}
        {/* Bühnenboden mit Dielen in Perspektive, Vorderkante */}
        <Fl d="M 170 1300 L 910 1300 L 990 1420 L 90 1420 Z" s={6 / sk} />
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => <Gl key={k} d={linie(540 + k * 105, 1300, 540 + k * 128, 1420)} w={2 / sk} />)}
        <Fl d={rect(90, 1420, 900, 70)} s={6 / sk} />
        {[0, 1, 2, 3, 4].map((k) => <g key={k}><path d={`M ${210 + k * 165} 1420 a 22 16 0 0 1 44 0 Z`} fill={K} /></g>)}
        {/* Vorhänge, Stange, Soffitte */}
        <VorhangPaarG box={VORHANG_REF} offen={offen} strich={1 / sk} />
        <L d={linie(170, BUEHNE.stange, 910, BUEHNE.stange)} s={6 / sk} />
        <Fl d={`M 170 470 L 910 470 L 910 548 ${[0, 1, 2, 3, 4].map((k) => `Q ${910 - k * 148 - 74} 600 ${910 - (k + 1) * 148} 548`).join(' ')} Z`} s={6 / sk} />
        {[0, 1, 2, 3].map((k) => <L key={k} d={`M ${318 + k * 148} 548 L ${318 + k * 148} 586`} s={5 / sk} />)}
        {/* Portal: Pfeiler mit Kanneluren, Gebälk mit Zahnschnitt und Kartusche */}
        {sockel(70)}
        {sockel(910)}
        <Fl d={rect(50, 330, 980, 140)} s={7 / sk} />
        {Array.from({length: 24}).map((_, k) => <path key={k} d={rect(66 + k * 40, 440, 20, 18)} fill={K} />)}
        <Fl d={ell(540, 392, 90, 44)} s={5 / sk} />
        <L d={ell(540, 392, 62, 26)} s={3 / sk} />
        <L d="M 200 392 C 280 360 360 420 440 392 M 880 392 C 800 360 720 420 640 392" s={3 / sk} />
      </g>
    </svg>
  );
};

// =====================================================================================================
// 5. FLURWAND (80er) mit TEPPICHKLOPFER und Türrahmen mit Größenkerben. Vollbild 1080 x 1920.
//    Klopfer hängt am Nagel FLUR.nagel. winkel = Pendelausschlag in Grad, morph 0..1 = Klopfer windet sich zum "§".
// =====================================================================================================
export const FLUR = {nagel: [420, 400] as Pt, kerben: [{y: 840, t: '8'}, {y: 905, t: '7'}, {y: 965, t: '6'}]};
// Klopfer in Ortskoordinaten (Nagel bei 0,0): Schlaufe, Stiel, Geflecht. Stiel und Geflecht morphen zu den beiden S-Bögen des "§".
const KL_SCHLAUFE = 'M 0 0 C -20 12 -18 44 0 54 C 18 44 20 12 0 0';
const KL_STIEL = glatt([[0, 54], [2, 160], [0, 270], [0, 400]]);
// Kopf als Kleeblatt-Schlinge (Projektion eines Kleeblattknotens), obere Schlaufe nimmt den Stiel auf
const KL_GEFLECHT = glatt(Array.from({length: 73}).map((_, i) => {
  const t = Math.PI + (i / 72) * 2 * Math.PI;
  return [n1(85 * (Math.sin(t) + 2 * Math.sin(2 * t)) * 1.05), n1(655 + 85 * (Math.cos(t) - 2 * Math.cos(2 * t)))] as Pt;
}));
const KL_WICKEL = Array.from({length: 7}).map((_, k) => `M -12 ${70 + k * 14} L 12 ${80 + k * 14}`).join(' ') + ' '
  + Array.from({length: 5}).map((_, k) => `M -12 ${320 + k * 14} L 12 ${330 + k * 14}`).join(' ');
// "§" in denselben Ortskoordinaten, Mitte (0, 600), Höhe 520: oberer und unterer S-Bogen
const PG_A: Pt[] = [[78, 402], [40, 352], [-24, 344], [-80, 380], [-86, 440], [-40, 490], [52, 530], [96, 582], [90, 642], [40, 680], [-30, 682], [-78, 650]];
const PG_B: Pt[] = PG_A.map(([px, py]) => [-px, 1200 - py] as Pt);
export const PARAGRAF_A = glatt(PG_A);
export const PARAGRAF_B = glatt(PG_B);
const Rattan: React.FC<{d: string; s?: number; seed: string}> = ({d, s = 1, seed}) => (
  <><Ink d={d} size={22 * s} color={K} seed={seed} /><Ink d={d} size={8.5 * s} color={P} seed={seed + 'i'} /></>
);
export const Teppichklopfer: React.FC<{x: number; y: number; s?: number; winkel?: number; morph?: number}> = ({x, y, s = 1, winkel = 0, morph = 0}) => {
  const t = cl(morph);
  const stiel = t > 0 ? strichMorph(KL_STIEL, PARAGRAF_A, t) : KL_STIEL;
  const geflecht = t > 0 ? strichMorph(KL_GEFLECHT, PARAGRAF_B, t, 220) : KL_GEFLECHT;
  return (
    <svg style={{position: 'absolute', left: x - 400, top: y - 100, overflow: 'visible'}} width={800} height={1100} viewBox="-400 -100 800 1100">
      <g transform={`scale(${s}) rotate(${n1(winkel * (1 - t))})`}>
        <g opacity={1 - cl(t * 3)}>
          <L d={KL_SCHLAUFE} s={4} />
          <path d={ell(0, -2, 9)} fill={K} />
        </g>
        <Rattan d={stiel} seed="kls" />
        <Rattan d={geflecht} seed="klg" />
        {t < 0.35 && <g opacity={1 - t / 0.35}><L d={KL_WICKEL} s={3.5} seed="klw" /></g>}
      </g>
    </svg>
  );
};
// Das "§" allein, gleicher Rattan-Strich. x, y = Mitte, hoehe in Bildpunkten. In SVG einsetzen.
export const Paragraf: React.FC<{x: number; y: number; hoehe: number}> = ({x, y, hoehe}) => {
  const k = hoehe / 520;
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${n1(k)}) translate(0 -600)`}>
      <Rattan d={PARAGRAF_A} seed="kls" />
      <Rattan d={PARAGRAF_B} seed="klg" />
    </g>
  );
};
export const Flurwand: React.FC<{winkel?: number; morph?: number}> = ({winkel = 0, morph = 0}) => {
  const [nx, ny] = FLUR.nagel;
  const motiv = (x: number, y: number) => `M ${x} ${y - 14} L ${x + 9} ${y} L ${x} ${y + 14} L ${x - 9} ${y} Z M ${x} ${y - 26} L ${x} ${y - 18} M ${x} ${y + 18} L ${x} ${y + 26}`;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={0} y={0} width={1080} height={1920} fill={P} />
        {/* Tapete: Doppelstreifen und Rautenmotiv, nur Grau */}
        {Array.from({length: 9}).map((_, k) => <Gl key={'s' + k} d={`M ${10 + k * 96} 0 L ${10 + k * 96} 1320 M ${20 + k * 96} 0 L ${20 + k * 96} 1320`} w={2} o={0.75} />)}
        {Array.from({length: 8}).map((_, c) => Array.from({length: 14}).map((__, r) => <Gl key={c + '-' + r} d={motiv(63 + c * 96, 50 + r * 96 + (c % 2) * 48)} w={2} o={0.75} />))}
        {/* Holzvertäfelung unten mit Abschlussleiste */}
        <path d={rect(0, 1330, 1080, 270)} fill={P} />
        <Fl d={rect(-10, 1320, 1100, 24)} s={6} />
        {Array.from({length: 14}).map((_, k) => <Gl key={'v' + k} d={linie(40 + k * 76, 1344, 40 + k * 76, 1596)} w={2.2} />)}
        <Fl d={rect(-10, 1596, 1100, 30)} s={6} />
        {/* Lichtschalter */}
        <Fl d={rr(690, 960, 70, 70, 10)} s={5} />
        <L d={rr(708, 978, 34, 34, 6)} s={3.5} />
        {/* Türrahmen rechts mit Bleistift-Kerben */}
        <Fl d={rect(800, 300, 70, 1296)} s={6} />
        <L d={linie(818, 300, 818, 1596)} s={3} />
        <Fl d={rect(870, 300, 260, 1296)} s={6} fill={P} />
        <Schraffur box={{x: 870, y: 300, w: 220, h: 1296}} abstand={14} c={G} w={2} />
        {FLUR.kerben.map(({y, t}) => <g key={t}>
          <L d={linie(800, y, 858, y - 2)} s={4} seed={'kb' + t} />
          <text x={790} y={y + 12} textAnchor="end" fontFamily={F.sans} fontWeight={600} fontSize={38} fill={K}>{t}</text>
        </g>)}
        {/* Nagel mit Schatten-Kerbe */}
        <path d={ell(nx, ny - 2, 9)} fill={K} />
      </svg>
      <Teppichklopfer x={nx} y={ny} winkel={winkel} morph={morph} />
    </>
  );
};

// =====================================================================================================
// 6. GESETZESSEITE "§ 1631 BGB" (Vollbild). Grautext unlesbar, eine Klarzeile "gewaltfreie Erziehung" (GESETZ.klar für den Rotstift).
//    stempel = Sekunden seit dem Aufschlag des Stempels "2000" (undefined = noch keiner). blatt 0..1 schlägt die Seite nach links um,
//    darunter liegt naechste (Vollbild-Inhalt, wird auf die Seite zugeschnitten).
// =====================================================================================================
export const GESETZ = {seite: {x: 80, y: 290, w: 920, h: 1300}, paragraf: {x: 222, y: 470, hoehe: 150}, klar: {x: 180, y: 893, w: 560, h: 66} as Box, stempel: {x: 715, y: 600},
  /** Box für rotStrichPfad: Unterstreichung unter der Klarzeile (nicht durch sie hindurch) */
  unterstrich: {x: 180, y: 948, w: 600, h: 36} as Box};
const Stempel: React.FC<{x: number; y: number; sek: number}> = ({x, y, sek}) => {
  const id = useUid('st');
  const k = sek < 0 ? 1 + 0.9 * cl(-sek / 0.14) : 1 + 0.05 * Math.exp(-sek * 14) * Math.cos(sek * 40);
  const o = sek < 0 ? 1 - cl(-sek / 0.14) : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(-11) scale(${n1(k)})`} opacity={o}>
      <mask id={id}>
        <rect x={-200} y={-100} width={400} height={200} fill="#fff" />
        {Array.from({length: 70}).map((_, i) => <circle key={i} cx={(random('sx' + i) - 0.5) * 340} cy={(random('sy' + i) - 0.5) * 160} r={1.5 + random('sr' + i) * 3.5} fill="#000" />)}
      </mask>
      <g mask={`url(#${id})`}>
        <path d={rr(-170, -82, 340, 164, 14)} fill="none" stroke={K} strokeWidth={9} />
        <path d={rr(-154, -66, 308, 132, 8)} fill="none" stroke={K} strokeWidth={3} />
        <text x={0} y={46} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={132} letterSpacing={-2} fill={K}>2000</text>
      </g>
    </g>
  );
};
const SeiteInhalt: React.FC<{stempel?: number}> = ({stempel}) => {
  const {seite: s, paragraf: pg, klar} = GESETZ;
  const absatz = (y0: number, n: number, seed: string, einzug = true) => Array.from({length: n}).map((_, k) => {
    const x0 = s.x + 70 + (einzug && k === 0 ? 50 : 0);
    const ende = k === n - 1 ? 0.35 + random(seed + k) * 0.4 : 1;
    return <rect key={seed + k} x={x0} y={y0 + k * 40} width={(s.x + s.w - 70 - x0) * ende} height={12} rx={6} fill={G} />;
  });
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={rect(s.x, s.y, s.w, s.h)} fill={P} />
        <Schraffur box={{x: s.x, y: s.y, w: 34, h: s.h}} abstand={7} winkel={90} c={G} w={1.6} />
        <L d={rect(s.x, s.y, s.w, s.h)} s={6} />
        <Gl d={`M ${s.x + s.w + 10} ${s.y + 12} L ${s.x + s.w + 10} ${s.y + s.h + 10} L ${s.x + 12} ${s.y + s.h + 10} M ${s.x + s.w + 20} ${s.y + 24} L ${s.x + s.w + 20} ${s.y + s.h + 20} L ${s.x + 24} ${s.y + s.h + 20}`} w={2.4} />
        {/* Kolumnentitel und Seitenzahl als Graubalken */}
        <rect x={s.x + 70} y={s.y + 60} width={190} height={10} rx={5} fill={G} />
        <rect x={s.x + s.w - 130} y={s.y + 60} width={60} height={10} rx={5} fill={G} />
        <L d={linie(s.x + 70, s.y + 92, s.x + s.w - 70, s.y + 92)} s={3} />
        <Paragraf x={pg.x} y={pg.y} hoehe={pg.hoehe} />
        <text x={pg.x + 70} y={pg.y + 46} fontFamily={F.sans} fontWeight={800} fontSize={118} letterSpacing={-3} fill={K}>1631</text>
        <text x={pg.x + 70} y={pg.y + 112} fontFamily={F.sans} fontWeight={600} fontSize={46} fill={K}>BGB</text>
        <rect x={s.x + 70} y={pg.y + 160} width={420} height={16} rx={8} fill={G} />
        {/* (1) Absatz grau, (2) mit Klarzeile, (3) grau */}
        <text x={s.x + 70} y={762} fontFamily={F.sans} fontWeight={600} fontSize={30} fill={G}>(1)</text>
        {absatz(750, 3, 'a1')}
        <text x={s.x + 70} y={882} fontFamily={F.sans} fontWeight={600} fontSize={30} fill={G}>(2)</text>
        <text x={klar.x} y={klar.y + 52} fontFamily={F.sans} fontWeight={700} fontSize={60} letterSpacing={-1} fill={K}>gewaltfreie Erziehung</text>
        {absatz(990, 5, 'a2', false)}
        <text x={s.x + 70} y={1230} fontFamily={F.sans} fontWeight={600} fontSize={30} fill={G}>(3)</text>
        {absatz(1220, 6, 'a3')}
        {stempel !== undefined && <Stempel x={GESETZ.stempel.x} y={GESETZ.stempel.y} sek={stempel} />}
      </svg>
    </>
  );
};
export const GesetzSeite: React.FC<{stempel?: number; blatt?: number; naechste?: React.ReactNode}> = ({stempel, blatt = 0, naechste}) => {
  const s = GESETZ.seite;
  const t = cl(blatt);
  const knick = s.x + s.w * (1 - t); // Faltlinie wandert von rechts nach links
  const lappenL = Math.max(s.x - s.w * 0.15, 2 * knick - (s.x + s.w));
  return (
    <>
      {t > 0 && <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${knick}px 0, 1080px 0, 1080px 1920px, ${knick}px 1920px)`}}>
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={rect(s.x, s.y, s.w, s.h)} fill={P} />
          <Gl d={`M ${s.x + s.w + 10} ${s.y + 12} L ${s.x + s.w + 10} ${s.y + s.h + 10} L ${s.x + 12} ${s.y + s.h + 10}`} w={2.4} />
        </svg>
        {naechste}
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}><L d={rect(s.x, s.y, s.w, s.h)} s={6} /></svg>
      </div>}
      <div style={{position: 'absolute', inset: 0, clipPath: t > 0 ? `polygon(0 0, ${knick}px 0, ${knick}px 1920px, 0 1920px)` : undefined}}>
        <SeiteInhalt stempel={stempel} />
      </div>
      {t > 0 && t < 1 && (
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {/* Rückseite des umgeschlagenen Blatts: Papier mit Tuschelinie, oben leicht vorgewölbt */}
          <path d={`M ${knick} ${s.y} L ${lappenL} ${s.y - 30 * Math.sin(Math.PI * t)} L ${lappenL} ${s.y + s.h + 30 * Math.sin(Math.PI * t)} L ${knick} ${s.y + s.h} Z`} fill={P} />
          <L d={`M ${knick} ${s.y} L ${n1(lappenL)} ${n1(s.y - 30 * Math.sin(Math.PI * t))} L ${n1(lappenL)} ${n1(s.y + s.h + 30 * Math.sin(Math.PI * t))} L ${knick} ${s.y + s.h}`} s={6} seed="blatt" />
          <L d={linie(knick, s.y, knick, s.y + s.h)} s={4} seed="knick" />
        </svg>
      )}
    </>
  );
};

// =====================================================================================================
// 7. EHERINGE: ein liegender Ring, ein schräg stehender, der durch ihn hindurchgeht. In SVG einsetzen, (x, y) = Mitte, s Maßstab.
// =====================================================================================================
const ringBand = (cx: number, cy: number, rx: number, ry: number, d: number) => `${ell(cx, cy, rx, ry)} ${ell(cx, cy + d * 0.15, rx - d, ry - d * 0.8)}`;
export const Eheringe: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const clipV = useUid('rv');
  const liegend = ringBand(0, 60, 190, 66, 30);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* liegender Ring, hintere Hälfte */}
      <path d={liegend} fill={P} fillRule="evenodd" />
      <Schraffur box={{x: -170, y: 60, w: 340, h: 40}} clip={`M -160 64 C -150 96 150 96 160 64 C 150 84 -150 84 -160 64 Z`} abstand={8} c={G} w={2} />
      <L d={ell(0, 60, 190, 66)} s={6} />
      <L d={ell(0, 64.5, 160, 42)} s={4} />
      {/* stehender Ring, schräg */}
      <g transform="translate(40 -40) rotate(-16)">
        <path d={`${ell(0, 0, 128, 168)} ${ell(6, 0, 98, 140)}`} fill={P} fillRule="evenodd" />
        <Schraffur box={{x: 70, y: -120, w: 40, h: 240}} clip={`M 104 -100 C 124 -40 124 40 104 100 C 112 40 112 -40 104 -100 Z`} abstand={7} c={G} w={2} />
        <L d={ell(0, 0, 128, 168)} s={6} />
        <L d={ell(6, 0, 98, 140)} s={4} />
        <path d="M -100 -96 C -112 -60 -116 -20 -112 18" fill="none" stroke={P} strokeWidth={6} strokeLinecap="round" />
      </g>
      {/* vordere Hälfte des liegenden Rings über dem stehenden */}
      <clipPath id={clipV}><path d="M -220 60 L 220 60 L 220 160 L -220 160 Z" /></clipPath>
      <g clipPath={`url(#${clipV})`}>
        <path d={liegend} fill={P} fillRule="evenodd" />
        <L d={ell(0, 60, 190, 66)} s={6} />
        <L d={ell(0, 64.5, 160, 42)} s={4} />
      </g>
      <path d="M -120 112 C -60 124 20 124 80 116" fill="none" stroke={P} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

// =====================================================================================================
// 8. ZÄHLWERK: rollende Ziffern wie ein mechanisches Zählwerk. wert als Kommazahl (2000 -> 1997, Überschwingen erlaubt).
//    x, y = Mitte, size = Schriftgröße (CI: 300 oder mehr, Inter Tight 800, Tusche). Rückgabe-Box: zaehlwerkBox.
// =====================================================================================================
// Gesamtbreite mit Gehäuse = box.w + 52. Auf der Gesetzesseite (920 breit, Mitte 540) mit 36 px Rand: size bis 316.
export const zaehlwerkBox = (x: number, y: number, size = 340, stellen = 4): Box => {
  const zw = size * 0.62, zh = size * 0.92;
  return {x: x - (zw * stellen) / 2, y: y - zh / 2, w: zw * stellen, h: zh};
};
export const Zaehlwerk: React.FC<{x: number; y: number; wert: number; size?: number; stellen?: number; gehaeuse?: boolean; trenner?: boolean; farbe?: string}> = ({x, y, wert, size = 340, stellen = 4, gehaeuse = true, trenner = false, farbe = K}) => {
  const box = zaehlwerkBox(x, y, size, stellen);
  const zw = box.w / stellen, zh = box.h;
  const spalten = Array.from({length: stellen}).map((_, i) => {
    const k = stellen - 1 - i;
    const q = wert / Math.pow(10, k);
    const ziffer = ((Math.floor(q) % 10) + 10) % 10;
    const rest = wert - Math.floor(wert / Math.pow(10, k)) * Math.pow(10, k);
    const frac = k === 0 ? wert - Math.floor(wert) : rest >= Math.pow(10, k) - 1 ? wert - Math.floor(wert) : 0;
    return {ziffer, frac};
  });
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h}}>
      {spalten.map(({ziffer, frac}, i) => (
        <div key={i} style={{position: 'absolute', left: i * zw, top: 0, width: zw, height: zh, overflow: 'hidden'}}>
          {[0, 1].map((j) => (
            <div key={j} style={{position: 'absolute', left: 0, width: zw, top: (j - frac) * zh, height: zh, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: F.sans, fontWeight: 800, fontSize: size, lineHeight: 1, color: farbe, letterSpacing: -size * 0.02}}>{(ziffer + j) % 10}</div>
          ))}
        </div>
      ))}
      {gehaeuse && <svg style={{position: 'absolute', left: -30, top: -30, overflow: 'visible'}} width={box.w + 60} height={box.h + 60}>
        <L d={rr(4, 4, box.w + 52, box.h + 52, 22)} s={farbe === K ? 7 : 4} c={farbe} seed="zwg" />
        {trenner && spalten.slice(1).map((_, i) => <Gl key={i} d={linie(30 + (i + 1) * zw, 34, 30 + (i + 1) * zw, box.h + 26)} w={2.4} />)}
      </svg>}
    </div>
  );
};

// =====================================================================================================
// 9. SCHREIBTISCH VON OBEN (Vollbild) als Grund für die Gehaltszettel: Maserung grau, Kuli unten links, Becher oben rechts.
//    Mitte (x 100 bis 980, y 560 bis 1360) bleibt frei.
// =====================================================================================================
export const SchreibtischOben: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    <rect x={0} y={0} width={1080} height={1920} fill={P} />
    {Array.from({length: 16}).map((_, k) => {
      const y = 80 + k * 118 + random('mg' + k) * 30;
      return <Gl key={k} d={`M -20 ${n1(y)} C 300 ${n1(y - 18 + random('ma' + k) * 36)} 700 ${n1(y + 20 - random('mb' + k) * 40)} 1100 ${n1(y + random('mc' + k) * 14)}`} w={2} o={0.45} />;
    })}
    <Gl d="M 640 1540 C 700 1520 760 1560 820 1530 C 860 1510 900 1530 930 1520 M 660 1570 C 720 1556 800 1580 860 1560" w={2} o={0.45} />
    {/* Becher von oben */}
    <path d={ell(880, 360, 86)} fill={P} />
    <Schraffur box={{x: 808, y: 288, w: 144, h: 144}} clip={ell(880, 360, 68)} abstand={8} c={K} w={2.4} />
    <L d={ell(880, 360, 86)} s={6} />
    <L d={ell(880, 360, 68)} s={4} />
    <L d="M 966 340 C 1010 336 1012 384 966 380" s={6} />
    {/* Kuli */}
    <g transform="translate(220 1560) rotate(-28)">
      <Fl d="M -170 -12 L 130 -12 L 170 0 L 130 12 L -170 12 Q -182 12 -182 0 Q -182 -12 -170 -12 Z" s={5} />
      <L d="M -120 -12 L -120 12 M 100 -12 L 100 12" s={3} />
      <L d="M -110 -22 L 20 -22 L 20 -12" s={4} />
    </g>
  </svg>
);
