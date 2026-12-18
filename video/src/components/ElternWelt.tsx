import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, F} from '../theme';
import {Glow, sp} from './Kit';
import {Ink, morphPath} from './Zeichner';
import {Wohnzimmer, LampenGlow, Kamera, rrect, kreis} from './KinderWelt';

// Paket 32 "Eltern" (Illustrator, 17.12.2026). Welt nach video/ci/CI.md (Tag-Welt, Tusche + Flachfüllung, Rosé = Mama).
// Leitgegenstand: Mamas Sprachnachricht. Dazu Kassenzettel, Eltern-Wohnzimmer mit Tannenbaum und Decke,
// Mama-Chat und Kontaktkarte für Phone (Kit), Lebenslinie mit Jahreszeiten-Baum und Bank, Filter für die Stille.
// Kein Rot außer Rotstift und Zuschauer-Pulli: hier kommt Rot gar nicht vor.

export const EL = {
  papier: '#F3EAD9', papierHell: '#FBF4E6', weiss: '#FFFDF6', tusche: '#211B16', tuscheWeich: '#6E6052',
  haut: '#F2DFC8', grau: '#B9AE9C', rose: '#A8574D', roseHell: C.rose, roseDunkel: '#8A453C',
  goldDunkel: '#8A5E14', haarGrau: '#BDB7AD', pulliMutter: '#8C9A7A', mund: '#5A2620',
  tanne: '#55765A', tanneDunkel: '#3E5A45', holz: '#D8B68B', holzDunkel: '#9C7752', licht: '#FFD08A',
};
const WOB = 0.7;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const n1 = (v: number) => v.toFixed(1);
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixFarbe = (a: string, b: string, t: number) => {
  const A = rgb(a), B = rgb(b);
  return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], cl(t)))).join(',')})`;
};
const T: React.FC<{d: string; s?: number; c?: string; f?: number; seed: string; p?: number}> = ({d, s = 8, c = EL.tusche, f = 0, seed, p = 1}) => (
  <Ink d={d} size={s} color={c} f={f} wobble={WOB} seed={seed} p={p} />
);
const ell = (cx: number, cy: number, rx: number, ry = rx) => {
  const k = 0.5523;
  return `M ${n1(cx - rx)} ${n1(cy)} C ${n1(cx - rx)} ${n1(cy - ry * k)} ${n1(cx - rx * k)} ${n1(cy - ry)} ${n1(cx)} ${n1(cy - ry)} C ${n1(cx + rx * k)} ${n1(cy - ry)} ${n1(cx + rx)} ${n1(cy - ry * k)} ${n1(cx + rx)} ${n1(cy)} `
    + `C ${n1(cx + rx)} ${n1(cy + ry * k)} ${n1(cx + rx * k)} ${n1(cy + ry)} ${n1(cx)} ${n1(cy + ry)} C ${n1(cx - rx * k)} ${n1(cy + ry)} ${n1(cx - rx)} ${n1(cy + ry * k)} ${n1(cx - rx + 0.5)} ${n1(cy - 1)}`;
};
export type Box = {x: number; y: number; w: number; h: number};
const useUid = (p: string) => p + React.useId().replace(/[^a-zA-Z0-9]/g, '');

// =====================================================================================================
// MAMA-AVATAR: Kopf und Schultern im Kreis. Haare grau als Bob, Strickjacke wie HausFigur 'mutter'.
// mund 0..1 (zu..offen). In SVG einsetzen (<g>), Mitte cx/cy, Radius r.
// =====================================================================================================
const BOB_HINTEN = 'M56 99 C43 80 45 38 64 25 C80 12 120 12 136 25 C155 38 157 80 144 99 C139 104 133 102 131 97 L69 97 C67 102 61 104 56 99 Z';
const BOB_VORN = 'M60 62 C59 36 78 20 100 20 C123 20 141 36 140 60 C130 52 118 42 106 36 C98 47 80 54 60 62 Z';
const BOB_KANTE = 'M60 62 C80 54 98 47 106 36 C118 42 130 52 140 60';
const KOPF = 'M100 22 C123 22 140 40 140 62 C140 84 123 102 100 102 C77 102 60 84 60 62 C60 40 77 22 100.5 22';
export const MamaAvatar: React.FC<{cx: number; cy: number; r: number; mund?: number; f?: number; seed?: string; grund?: string; rand?: string; randStaerke?: number}> =
  ({cx, cy, r, mund = 0, f = 0, seed = 'ma', grund = '#F7E4D6', rand = EL.tusche, randStaerke = 7}) => {
    const id = useUid('mav');
    const k = r / 100;
    const m = cl(mund);
    return (
      <g>
        <clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath>
        <circle cx={cx} cy={cy} r={r} fill={grund} />
        <g clipPath={`url(#${id})`}>
          <g transform={`translate(${cx - r} ${cy - r}) scale(${k})`}>
            {/* Schultern: Strickjacke über hellem Shirt */}
            <path d="M8 215 C12 165 48 146 100 144 C152 146 188 165 192 215 Z" fill={EL.pulliMutter} />
            <path d="M80 146 L100 184 L120 146 Z" fill={EL.papierHell} />
            <Ink d="M8 215 C12 165 48 146 100 144 C152 146 188 165 192 215" size={6} color={EL.tusche} f={f} wobble={WOB} seed={seed + 's'} />
            <Ink d="M80 147 L100 186 L100 215 M120 147 L100 186" size={4.5} color={EL.tusche} f={f} wobble={WOB} seed={seed + 'j'} />
            <circle cx={109} cy={200} r={3.4} fill={EL.tusche} />
            {/* Hals */}
            <path d="M90 120 L90 150 Q100 156 110 150 L110 120 Z" fill={EL.haut} />
            {/* Kopf in HausFigur-Koordinaten (Mitte 100/62, r 40), vergrößert */}
            <g transform="translate(-15 -8) scale(1.15)">
              <path d={BOB_HINTEN} fill={EL.haarGrau} />
              <Ink d={BOB_HINTEN} size={5} color={EL.tusche} f={f} wobble={WOB} seed={seed + 'hh'} />
              <path d={KOPF} fill={EL.haut} />
              <path d={BOB_VORN} fill={EL.haarGrau} />
              <Ink d={BOB_KANTE} size={3.5} color={EL.tusche} f={f} wobble={WOB} seed={seed + 'hk'} />
              <Ink d={KOPF} size={5.5} color={EL.tusche} f={f} wobble={WOB} seed={seed + 'k'} />
              {/* Wangen, Augen, Brauen freundlich */}
              <circle cx={80} cy={73} r={6} fill={EL.roseHell} opacity={0.55} />
              <circle cx={120} cy={73} r={6} fill={EL.roseHell} opacity={0.55} />
              <ellipse cx={86} cy={61} rx={4.4} ry={4.6} fill={EL.tusche} />
              <ellipse cx={114} cy={61} rx={4.4} ry={4.6} fill={EL.tusche} />
              <Ink d="M78 50 Q85.5 45.5 93 48.5 M107 48.5 Q114.5 45.5 122 50" size={3.6} color={EL.tusche} f={f} wobble={WOB * 0.5} seed={seed + 'b'} />
              {m < 0.15
                ? <Ink d="M90 78 Q100 85 110 78" size={3.6} color={EL.tusche} f={f} wobble={WOB * 0.5} seed={seed + 'm'} />
                : <>
                  <path d={ell(100, 80 + 1.5 * m, 7, 2 + 6 * m)} fill={EL.mund} />
                  <Ink d={ell(100, 80 + 1.5 * m, 7, 2 + 6 * m)} size={2.8} color={EL.tusche} f={f} wobble={WOB * 0.3} seed={seed + 'mo'} />
                </>}
            </g>
          </g>
        </g>
        <Ink d={kreis(cx, cy, r)} size={randStaerke} color={rand} f={f} wobble={WOB} seed={seed + 'r'} />
      </g>
    );
  };

// kleines Mikrofon (Tusche) für Avatar-Abzeichen und Eingabeleiste
const Mikro: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = EL.tusche}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={c} strokeLinecap="round" strokeWidth={4.5}>
    <rect x={-7} y={-17} width={14} height={23} rx={7} fill={c} stroke="none" />
    <path d="M-12 -2 Q-12 12 0 12 Q12 12 12 -2 M0 12 L0 19" />
  </g>
);

// =====================================================================================================
// 1. SPRACHNACHRICHT (Leitgegenstand). Eigene Koordinaten: Blase von (0,0) bis (940, h), Zipfel oben links.
//    x/y = linke obere Ecke im Bild, s = Maßstab. Schriftgrößen bei s = 1: "Mama" 60, "4:00" 64, "2x"/"1x" 80 px
//    (bei s = 0,75 noch "4:00" 48 und "2x" 60 px, also nicht kleiner als 0,75 skalieren, solange die Schrift lesbar sein muss).
// =====================================================================================================
export const SPRACH = {w: 940, h: 392, hBanner: 214, balken: 60};
type Lay = {h: number; r: number; tail: number; av: [number, number, number]; name: [number, number, number]; play: [number, number, number];
  wx0: number; wx1: number; wy: number; wh: number; zeit: [number, number, number]; tempo: [number, number, number]};
const sprachLayout = (b: number): Lay => {
  const L = (a: number, z: number) => mix(a, z, cl(b));
  return {
    h: L(SPRACH.h, SPRACH.hBanner), r: L(48, 64), tail: 28 * (1 - cl(b)),
    av: [L(130, 104), L(196, 107), L(102, 74)],
    name: [L(266, 206), L(88, 76), L(60, 52)],
    play: [L(304, 206), L(200, 156), 1 - cl(b * 2.5)],
    wx0: L(352, 212), wx1: L(916, 908), wy: L(200, 156), wh: L(126, 66),
    zeit: [L(266, 760), L(284, 22), L(64, 52)],
    tempo: [L(834, 834), L(326, 326), 1 - cl(b * 2.5)],
  };
};
const blasePfad = (w: number, h: number, r: number, tail: number) => {
  if (tail < 2) return rrect(0, 0, w, h, r);
  return `M ${n1(-tail)} 0 L ${n1(w - r)} 0 Q ${w} 0 ${w} ${n1(r)} L ${w} ${n1(h - r)} Q ${w} ${n1(h)} ${n1(w - r)} ${n1(h)} L ${n1(r)} ${n1(h)} Q 0 ${n1(h)} 0 ${n1(h - r)} L 0 ${n1(tail * 1.25)} Z`;
};
// Ziel der Verwandlung (Schwelle): Papier-Sprechblase, Spitze unten links. Gleiche Koordinaten wie die Sprachnachricht.
export const PAPIERBLASE = {x: 150, y: 20, w: 640, h: 270, r: 120, spitze: [228, 410] as [number, number]};
const papierPfad = () => {
  const {x, y, w, h, r} = PAPIERBLASE;
  const [tx, ty] = PAPIERBLASE.spitze;
  return `M ${x + r} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} L ${x + w} ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} `
    + `L ${x + w * 0.36} ${y + h} L ${tx} ${ty} L ${x + w * 0.2} ${y + h} L ${x + r} ${y + h} Q ${x} ${y + h} ${x} ${y + h - r} L ${x} ${y + r} Q ${x} ${y} ${x + r + 1} ${y}`;
};
// Balkenhöhen 0..1, sprachähnlich (Silben in Gruppen). Gilt auch für Balken jenseits von 60 (laenge > 1).
const balkenHoehe = (i: number) => {
  const silbe = Math.pow(Math.sin(i * 0.52 + 0.8), 2);
  const r = random(`spr${i}`);
  return 0.18 + 0.82 * cl(0.25 + 0.75 * r) * (0.35 + 0.65 * silbe);
};
export type SprachProps = {
  x?: number; y?: number; s?: number; f?: number; lt?: number; o?: number;
  /** Abspielkopf 0..1 über die ganze Wellenform */ fortschritt?: number;
  /** Pause-Zeichen statt Play, Balken hüpfen, Mund plappert (wenn mund nicht gesetzt) */ spielt?: boolean;
  tempo?: 1 | 2; /** 0..1 Druck auf den Tempo-Knopf (Knopf sinkt ein, Ring) */ tempoDruck?: number;
  /** >= 1: Wellenform ist so viel mal länger und läuft rechts aus der Blase hinaus (draußen in Tusche) */ laenge?: number;
  /** Zeilenumbruch der langen Wellenform (eigene Koordinaten): ab x "bis" geht es bei x "ab" eine Zeile tiefer (dy) weiter, wie "links zurückkommt" */
  umbruch?: {bis: number; ab: number; dy: number; schlange?: boolean};
  /** 0..1 Puls der Laufzeit-Pille (1 -> 1,15 -> 1) */ zeitPuls?: number;
  /** 0..1 gestreckte Bannerform (Benachrichtigung oben im Handy) */ banner?: number;
  /** 0..1 Rosé-Glow für die Stille */ warm?: number;
  /** 0..1 Nachrichtenblase -> Papier-Sprechblase (Schwelle). morphText erscheint ab 0,7 */ morph?: number; morphText?: string;
  mund?: number; zeit?: string; name?: string; seed?: string;
  /** Index-Zugriff auf die 60 Balken (Cutter: Symbole überblenden) */
  balkenStil?: (i: number) => {o?: number; h?: number; farbe?: string} | undefined;
  ueberBalken?: (i: number, b: Box) => React.ReactNode;
};
export const Sprachnachricht: React.FC<SprachProps> = ({
  x = 70, y = 700, s = 1, f = 0, lt = 0, o = 1, fortschritt = 0, spielt = false, tempo = 1, tempoDruck = 0, laenge = 1, banner = 0, warm = 0,
  morph = 0, morphText, mund, zeit = '4:00', name = 'Mama', seed = 'spr', balkenStil, ueberBalken, umbruch, zeitPuls = 0,
}) => {
  const L = sprachLayout(banner);
  const W0 = SPRACH.w;
  const d0 = blasePfad(W0, L.h, L.r, L.tail);
  const mo = cl(morph);
  const d = mo > 0 ? morphPath(d0, papierPfad(), mo) : d0;
  const fuell = mo > 0 ? mixFarbe(EL.rose, EL.weiss, cl(mo * 1.6)) : EL.rose;
  const inhalt = 1 - cl(mo / 0.2);
  const step = (L.wx1 - L.wx0) / SPRACH.balken;
  const N = Math.round(SPRACH.balken * Math.max(1, laenge));
  const kopf = L.wx0 + cl(fortschritt) * N * step;
  const tmp = tempo === 2 ? 2 : 1;
  const mundAuto = spielt ? (tmp === 2 ? Math.floor(f / 2) % 2 : 0.5 + 0.5 * Math.sin(lt * 9)) : 0;
  const druck = cl(tempoDruck);
  const bars: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const cx0 = L.wx0 + (i + 0.5) * step;
    let cx = cx0, wy = L.wy, zeile = 0;
    if (umbruch && cx0 > umbruch.bis) {
      const span = umbruch.bis - umbruch.ab;
      zeile = Math.floor((cx0 - umbruch.bis) / span) + 1;
      const innen = (cx0 - umbruch.bis) - (zeile - 1) * span;
      // schlange: ungerade Zeilen laufen von rechts nach links zurück (Bogen am rechten Rand)
      cx = umbruch.schlange && zeile % 2 === 1 ? umbruch.bis - innen : umbruch.ab + innen;
      wy = L.wy + zeile * umbruch.dy;
    }
    const st = balkenStil?.(i);
    const nah = Math.exp(-Math.pow((cx0 - kopf) / (step * 5), 2));
    const huepf = spielt ? 1 + (0.16 + 0.4 * nah) * noise2D(seed + 'h', i * 0.35, lt * 3.2 * tmp) : 1;
    const hh = Math.max(8, L.wh * balkenHoehe(i) * huepf * (st?.h ?? 1));
    const draussen = zeile > 0 || cx > W0 - 26;
    const gespielt = cx0 <= kopf;
    const col = st?.farbe ?? (draussen ? EL.rose : EL.weiss);
    const op = (st?.o ?? 1) * (gespielt ? 1 : draussen ? 0.7 : 0.5);
    const bw = step * 0.6;
    bars.push(<rect key={i} x={cx - bw / 2} y={wy - hh / 2} width={bw} height={hh} rx={bw / 2} fill={col} opacity={op}
      stroke={draussen ? EL.tusche : undefined} strokeWidth={draussen ? 1.6 : undefined} />);
    if (ueberBalken && i < SPRACH.balken) bars.push(<React.Fragment key={'u' + i}>{ueberBalken(i, {x: cx - bw / 2, y: wy - hh / 2, w: bw, h: hh})}</React.Fragment>);
  }
  // Bogen am rechten Rand: Welle aus der Blase läuft in die zweite Zeile (nur mit umbruch.schlange)
  let bogen: string | null = null;
  if (umbruch?.schlange) {
    const nDraussen = N - Math.floor((umbruch.bis - L.wx0) / step);
    if (nDraussen > 0) {
      const r = umbruch.dy / 2, b0 = umbruch.bis, y0 = L.wy;
      bogen = `M ${n1(b0 - step)} ${n1(y0)} C ${n1(b0 + r * 0.9)} ${n1(y0)} ${n1(b0 + r * 0.9)} ${n1(y0 + umbruch.dy)} ${n1(b0 - step)} ${n1(y0 + umbruch.dy)}`;
    }
  }
  const [ax, ay, ar] = L.av;
  const [px, py, pv] = L.play;
  const [zx, zy, zs] = L.zeit;
  const [tx, ty, tv] = L.tempo;
  const zw = zs * 2.8, zh = zs * 1.3;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: W0, height: L.h, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o}}>
      {warm > 0 && <>
        <Glow x={W0 / 2} y={L.h / 2} r={820} color={EL.roseHell} o={0.55 * warm} />
        <Glow x={W0 / 2} y={L.h / 2} r={480} color={EL.roseHell} o={0.5 * warm} />
      </>}
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W0} height={L.h}>
        {/* flacher Schatten */}
        <path d={d} fill={EL.tusche} opacity={0.14} transform="translate(10 14)" />
        <path d={d} fill={fuell} />
        <Ink d={d} size={9} color={EL.tusche} f={f} wobble={WOB} seed={seed + 'b'} />
        {inhalt > 0 && <g opacity={inhalt}>
          <circle cx={ax} cy={ay} r={ar + 9} fill={EL.weiss} />
          <MamaAvatar cx={ax} cy={ay} r={ar} mund={mund ?? mundAuto} f={f} seed={seed + 'a'} randStaerke={6} />
          {/* Mikro-Abzeichen am Avatar (Sprachnachricht) */}
          <circle cx={ax + ar * 0.72} cy={ay + ar * 0.72} r={ar * 0.3} fill={EL.weiss} />
          <Ink d={kreis(ax + ar * 0.72, ay + ar * 0.72, ar * 0.3)} size={4.5} color={EL.tusche} f={f} wobble={WOB * 0.5} seed={seed + 'mk'} />
          <Mikro x={ax + ar * 0.72} y={ay + ar * 0.72 + 1} s={ar / 110} />
          <text x={L.name[0]} y={L.name[1]} fontFamily={F.sans} fontWeight={800} fontSize={L.name[2]} fill={EL.weiss} letterSpacing={-0.5}>{name}</text>
          {pv > 0 && <g opacity={pv}>{spielt
            ? <><rect x={px - 18} y={py - 26} width={13} height={52} rx={5} fill={EL.weiss} /><rect x={px + 5} y={py - 26} width={13} height={52} rx={5} fill={EL.weiss} /></>
            : <path d={`M ${px - 16} ${py - 28} L ${px + 24} ${py} L ${px - 16} ${py + 28} Z`} fill={EL.weiss} stroke={EL.weiss} strokeWidth={8} strokeLinejoin="round" />}</g>}
          {bogen && <>
            <path d={bogen} fill="none" stroke={EL.rose} strokeWidth={step * 1.5} strokeLinecap="round" opacity={0.85} />
            <Ink d={bogen} size={3} color={EL.tusche} f={f} wobble={WOB * 0.5} seed={seed + 'bg'} />
          </>}
          {bars}
          {/* Abspielkopf */}
          <circle cx={kopf} cy={L.wy} r={banner > 0.5 ? 12 : 17} fill={kopf > W0 - 26 ? EL.tusche : EL.weiss} />
          <circle cx={kopf} cy={L.wy} r={banner > 0.5 ? 12 : 17} fill="none" stroke={EL.tusche} strokeWidth={4} />
          {/* Laufzeit als Papier-Chip, Tusche */}
          <g transform={zeitPuls > 0 ? `translate(${n1(zx + zw / 2)} ${n1(zy + zh / 2)}) scale(${(1 + 0.15 * Math.sin(Math.PI * cl(zeitPuls))).toFixed(3)}) translate(${n1(-zx - zw / 2)} ${n1(-zy - zh / 2)})` : undefined}>
            <rect x={zx} y={zy} width={zw} height={zh} rx={zh / 2} fill={EL.weiss} />
            <text x={zx + zw / 2} y={zy + zh * 0.76} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={zs} fill={EL.tusche}>{zeit}</text>
          </g>
          {/* Tempo-Knopf */}
          {tv > 0 && <g opacity={tv} transform={`translate(${tx} ${ty}) scale(${1 - 0.12 * druck})`}>
            {druck > 0 && <circle cx={0} cy={0} r={84 + 50 * druck} fill="none" stroke={EL.weiss} strokeWidth={7} opacity={0.9 * (1 - druck)} />}
            <rect x={-80} y={-55} width={160} height={110} rx={55} fill={EL.weiss} />
            <Ink d={rrect(-80, -55, 160, 110, 55)} size={5} color={EL.tusche} f={f} wobble={WOB * 0.5} seed={seed + 't'} />
            <text x={0} y={29} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={80} fill={EL.tusche} letterSpacing={-1}>{tmp}x</text>
          </g>}
        </g>}
        {mo > 0.6 && morphText && (
          <text x={PAPIERBLASE.x + PAPIERBLASE.w / 2} y={PAPIERBLASE.y + PAPIERBLASE.h / 2 + 26} textAnchor="middle" fontFamily={F.hand} fontWeight={700} fontSize={84}
            fill={EL.tusche} opacity={cl((mo - 0.6) / 0.3)}>{morphText}</text>
        )}
      </svg>
    </div>
  );
};
// Bildkoordinaten eines Balkens (Cutter: Symbole in Balken überblenden). Höhe ohne Hüpfen.
export const sprachBalkenBox = (i: number, {x = 70, y = 700, s = 1, banner = 0} = {}): Box => {
  const L = sprachLayout(banner);
  const step = (L.wx1 - L.wx0) / SPRACH.balken;
  const bw = step * 0.6, hh = Math.max(8, L.wh * balkenHoehe(i));
  return {x: x + s * (L.wx0 + (i + 0.5) * step - bw / 2), y: y + s * (L.wy - hh / 2), w: s * bw, h: s * hh};
};
// Mittellinie der Wellenform in Bildkoordinaten: Start der Lebenslinie
export const sprachGrundlinie = ({x = 70, y = 700, s = 1, banner = 0} = {}) => {
  const L = sprachLayout(banner);
  return {y: y + s * L.wy, x1: x + s * L.wx0, x2: x + s * L.wx1};
};
// Papas Sprechblase als eigenes Teil (gleiche Lage wie Sprachnachricht mit morph = 1). Text in Caveat 700.
export const PapierBlase: React.FC<{x?: number; y?: number; s?: number; text: string; size?: number; f?: number; o?: number; seed?: string}> =
  ({x = 0, y = 0, s = 1, text, size = 84, f = 0, o = 1, seed = 'pb'}) => {
    const d = papierPfad();
    return (
      <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o, transform: `scale(${s})`, transformOrigin: '0 0'}} width={SPRACH.w} height={SPRACH.h}>
        <path d={d} fill={EL.tusche} opacity={0.14} transform="translate(10 14)" />
        <path d={d} fill={EL.weiss} />
        <Ink d={d} size={9} color={EL.tusche} f={f} wobble={WOB} seed={seed} />
        <text x={PAPIERBLASE.x + PAPIERBLASE.w / 2} y={PAPIERBLASE.y + PAPIERBLASE.h / 2 + size * 0.3} textAnchor="middle" fontFamily={F.hand} fontWeight={700} fontSize={size} fill={EL.tusche}>{text}</text>
      </svg>
    );
  };

// =====================================================================================================
// 2. KASSENZETTEL. x = Mitte, y = Oberkante. zeilen 0..30 (Kommawert: neueste Zeile druckt gerade),
//    summe 0..1 (Zählwerk 0 -> 60) oder undefined (keine Summenzeile), wackel = Sekunden seit dem Einrasten.
//    aus 0..1: Zettel kommt aus einem Schlitz bei y heraus (nach unten), Rest ist abgeschnitten.
//    Zeile 1 trägt Wörter (Baum "Weihnachten", Kuchen "Geburtstag"), Zeilen 2..30 nur Baum + Kuchen: zusammen 60 Symbole.
// =====================================================================================================
export const ZETTEL = {w: 760, kopf: 190, wort: 100, zeile: 86, fuss: 660, rand: 30};
export const zettelLaenge = (zeilen: number, mitSumme: boolean) => {
  const z = Math.max(0, zeilen);
  return ZETTEL.kopf + Math.min(1, z) * 2 * ZETTEL.wort + Math.max(0, z - 1) * ZETTEL.zeile + (mitSumme ? ZETTEL.fuss : 40) + ZETTEL.rand;
};
// Symbole (Thermodruck: Tusche-Silhouette), Mitte cx/cy, Größe g
export const MiniBaum: React.FC<{cx: number; cy: number; g?: number; c?: string; o?: number}> = ({cx, cy, g = 70, c = EL.tusche, o = 1}) => (
  <g transform={`translate(${cx - g / 2} ${cy - g / 2}) scale(${g / 100})`} opacity={o}>
    <path d="M50 2 L74 34 L62 34 L84 60 L68 60 L92 88 L8 88 L32 60 L16 60 L38 34 L26 34 Z" fill={c} stroke={c} strokeWidth={4} strokeLinejoin="round" />
    <rect x={43} y={86} width={14} height={13} fill={c} />
  </g>
);
export const MiniKuchen: React.FC<{cx: number; cy: number; g?: number; c?: string; o?: number; grund?: string}> = ({cx, cy, g = 70, c = EL.tusche, o = 1, grund = EL.weiss}) => (
  <g transform={`translate(${cx - g / 2} ${cy - g / 2}) scale(${g / 100})`} opacity={o}>
    <path d="M50 2 C42 12 44 20 50 22 C56 20 58 12 50 2 Z" fill={c} />
    <rect x={45} y={26} width={10} height={24} rx={2} fill={c} />
    <rect x={10} y={50} width={80} height={44} rx={8} fill={c} />
    <path d="M14 62 Q22 70 30 62 Q38 70 46 62 Q54 70 62 62 Q70 70 78 62 Q84 68 88 62" fill="none" stroke={grund} strokeWidth={5} strokeLinecap="round" />
    <rect x={4} y={92} width={92} height={7} rx={3} fill={c} />
  </g>
);
// Zählwerk (Anton, Gold dunkel auf Papier). wert 0..60 kontinuierlich, rollt wie ein mechanisches Zählwerk.
const Zaehlwerk: React.FC<{wert: number; size: number; farbe: string}> = ({wert, size, farbe}) => {
  const v = Math.max(0, wert);
  const einer = v % 10;
  const zehner = Math.floor(v / 10) + cl(einer - 9);
  const lh = size * 1.0;
  const Spalte: React.FC<{val: number}> = ({val}) => (
    <div style={{position: 'relative', height: lh, width: size * 0.5, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: -val * lh}}>
        {Array.from({length: 11}).map((_, k) => (
          <div key={k} style={{height: lh, lineHeight: `${lh}px`, textAlign: 'center', fontFamily: F.zahl, fontSize: size, color: farbe}}>{k % 10}</div>
        ))}
      </div>
    </div>
  );
  return <div style={{display: 'flex', justifyContent: 'center'}}><Spalte val={zehner} /><Spalte val={einer} /></div>;
};
// minLaenge: Zettel hängt schon so lang (leere gestrichelte Zeilen im Raster, Tusche 25 %), gedruckt wird von oben hinein.
export const Kassenzettel: React.FC<{x?: number; y?: number; s?: number; rot?: number; f?: number; o?: number; zeilen?: number; summe?: number; wackel?: number; aus?: number; ratter?: number; seed?: string; minLaenge?: number}> =
  ({x = 540, y = 300, s = 1, rot = 0, f = 0, o = 1, zeilen = 0, summe, wackel, aus = 1, ratter = 0, seed = 'kz', minLaenge = 0}) => {
    const {w, kopf, wort, zeile, fuss} = ZETTEL;
    const mitSumme = summe !== undefined;
    const len = Math.max(zettelLaenge(zeilen, mitSumme), minLaenge);
    const clipId = 'kzc' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
    const zack = 18;
    const unten = len - ZETTEL.rand;
    let rand = `M 0 0 L ${w} 0 L ${w} ${unten}`;
    for (let k = 0, n = Math.round(w / (zack * 2)); k < n; k++) rand += ` L ${n1(w - (k + 0.5) * (w / n))} ${n1(unten + zack)} L ${n1(w - (k + 1) * (w / n))} ${n1(unten)}`;
    rand += ' Z';
    const zitter = ratter * (Math.floor(f / 2) % 2 ? 3 : -3);
    const zMax = Math.ceil(zeilen);
    const ys = (i: number) => kopf + 2 * wort + (i - 1) * zeile; // Oberkante der Zeile i (ab 1)
    const reihen: React.ReactNode[] = [];
    // leere Zeilen (noch nicht gedruckt): gestrichelte Linie je Rasterzeile bis zur Abrisskante
    const leerBis = len - ZETTEL.rand - (mitSumme ? fuss : 40);
    const leer = (k: string, yLinie: number, op: number) => op > 0 && yLinie < leerBis
      ? <line key={k} x1={36} y1={yLinie} x2={w - 36} y2={yLinie} stroke={EL.tusche} strokeWidth={3} strokeDasharray="10 12" opacity={0.25 * op} /> : null;
    const q0 = cl(zeilen);
    reihen.push(leer('lw0', kopf + wort - 8, 1 - q0), leer('lw1', kopf + 2 * wort - 8, 1 - q0));
    for (let i = 1; ys(i) + zeile - 8 < leerBis; i++) reihen.push(leer('l' + i, ys(i) + zeile - 8, 1 - cl(zeilen - i)));
    for (let i = 1; i < Math.min(30, zMax); i++) {
      const q = cl(zeilen - i);
      const yy = ys(i) + zeile / 2;
      reihen.push(
        <g key={i} opacity={q}>
          <MiniBaum cx={92} cy={yy} g={62} />
          <MiniKuchen cx={188} cy={yy} g={62} />
          <line x1={250} y1={yy + 22} x2={w - 120} y2={yy + 22} stroke={EL.tusche} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" opacity={0.6} />
          <path d={`M ${w - 98} ${yy + 2} L ${w - 82} ${yy + 18} L ${w - 52} ${yy - 16}`} fill="none" stroke={EL.tusche} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </g>,
      );
    }
    const q1 = cl(zeilen);
    const sv = summe === undefined ? 0 : cl(summe);
    const wk = wackel === undefined || wackel < 0 ? 0 : Math.exp(-wackel * 6) * Math.sin(wackel * 34);
    const fy = unten - fuss;
    return (
      <div style={{position: 'absolute', left: x - (w / 2) * s - 40, top: y, width: w * s + 80, height: (len + 60) * s, overflow: 'hidden', opacity: o, pointerEvents: 'none'}}>
        <div style={{position: 'absolute', left: 40 + zitter, top: -(1 - cl(aus)) * len * s, width: w, height: len + 40, transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: '0 0'}}>
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={w} height={len + 40}>
            <path d={rand} fill={EL.tusche} opacity={0.12} transform="translate(12 16)" />
            <path d={rand} fill={EL.weiss} />
            <T d={rand.replace(/ Z$/, '')} s={7} f={f} seed={seed + 'r'} />
            <text x={w / 2} y={118} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={64} letterSpacing={5} fill={EL.tusche}>RECHNUNG</text>
            <line x1={36} y1={kopf - 26} x2={w - 36} y2={kopf - 26} stroke={EL.tusche} strokeWidth={4} strokeDasharray="14 10" />
            <clipPath id={clipId}><path d={rand} /></clipPath>
            {q1 > 0 && <g opacity={q1} clipPath={`url(#${clipId})`}>
              <MiniBaum cx={92} cy={kopf + wort / 2} g={72} />
              <text x={150} y={kopf + wort / 2 + 20} fontFamily={F.sans} fontWeight={700} fontSize={56} fill={EL.tusche}>Weihnachten</text>
              <MiniKuchen cx={92} cy={kopf + wort * 1.5} g={72} />
              <text x={150} y={kopf + wort * 1.5 + 20} fontFamily={F.sans} fontWeight={700} fontSize={56} fill={EL.tusche}>Geburtstag</text>
            </g>}
            <g clipPath={`url(#${clipId})`}>{reihen}</g>
            {mitSumme && <>
              <line x1={36} y1={fy + 20} x2={w - 36} y2={fy + 20} stroke={EL.tusche} strokeWidth={5} />
              <line x1={36} y1={fy + 34} x2={w - 36} y2={fy + 34} stroke={EL.tusche} strokeWidth={5} />
            </>}
          </svg>
          {mitSumme && (
            <div style={{position: 'absolute', left: 0, width: w, top: fy + 60, display: 'flex', flexDirection: 'column', alignItems: 'center',
              transform: `scale(${1 + 0.09 * wk}) rotate(${-2.5 * wk}deg)`, transformOrigin: '50% 40%'}}>
              <Zaehlwerk wert={60 * sv} size={430} farbe={EL.goldDunkel} />
              <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 90, color: EL.tusche, letterSpacing: 2, marginTop: 10, opacity: cl(sv * 3 - 2)}}>TREFFEN</div>
            </div>
          )}
        </div>
      </div>
    );
  };
// Eckversion (offene Schleife): gefalteter Zettel mit "?". x/y = Mitte. zucken 0..1 lässt ihn kurz ruckeln.
export const ZettelEcke: React.FC<{x?: number; y?: number; s?: number; f?: number; o?: number; zucken?: number; rot?: number; seed?: string}> =
  ({x = 920, y = 330, s = 1, f = 0, o = 1, zucken = 0, rot = 8, seed = 'ze'}) => {
    const r = rot + zucken * 9 * Math.sin(f * 1.9);
    const umriss = 'M -80 -104 L 80 -104 L 80 104 L -80 104 Z';
    return (
      <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o, transform: `rotate(${r}deg) scale(${s * (1 + 0.08 * zucken)})`}} width={1} height={1}>
        <path d={umriss} fill={EL.tusche} opacity={0.14} transform="translate(9 12)" />
        <path d={umriss} fill={EL.weiss} />
        {/* umgeschlagene untere Hälfte, etwas dunkler */}
        <path d="M -80 0 L 80 -8 L 80 104 L -80 104 Z" fill="#E8DEC9" />
        <line x1={-54} y1={-78} x2={54} y2={-78} stroke={EL.tusche} strokeWidth={10} />
        <line x1={-56} y1={-54} x2={56} y2={-54} stroke={EL.tusche} strokeWidth={3.5} strokeDasharray="8 6" opacity={0.7} />
        <T d={umriss.replace(/ Z$/, ' L -80 -104')} s={6} f={f} seed={seed} />
        <T d="M -80 0 L 80 -8" s={4} f={f} seed={seed + 'k'} />
        <text x={2} y={92} textAnchor="middle" fontFamily={F.hand} fontWeight={700} fontSize={150} fill={EL.tusche}>?</text>
      </svg>
    );
  };

// =====================================================================================================
// 3. ELTERN-WOHNZIMMER: Wohnzimmer (KinderWelt) + Tannenbaum + Deckenstreifen mit Deckenlampe.
//    blick 0..1 schiebt das Bild nach unten, bis die Decke im Bild ist (Augenrollen). Die Decke reicht DECKE px über den Bildrand.
// =====================================================================================================
export const DECKE = 900;
export const Tannenbaum: React.FC<{x: number; y: number; s?: number; f?: number; lt?: number; lichter?: number; seed?: string}> =
  ({x, y, s = 1, f = 0, lt = 0, lichter = 1, seed = 'tb'}) => {
    // eigene Koordinaten: Fuß bei (0, 0), Spitze bei (0, -760)
    const stufen = [[-200, -150, -40], [-165, -300, -200], [-130, -440, -350], [-95, -570, -490], [-60, -690, -620]];
    const lagen = stufen.map(([b, top, unten]) => `M ${b} ${unten} Q ${b * 0.5} ${unten + 22} 0 ${unten + 16} Q ${-b * 0.5} ${unten + 22} ${-b} ${unten} L ${-b * 0.22} ${top} Q 0 ${top - 20} ${b * 0.22} ${top} Z`);
    const birnen: [number, number][] = [];
    for (let k = 0; k < 22; k++) {
      const t = k / 21;
      const yy = -110 - t * 560;
      const breite = 175 * (1 - t * 0.72);
      birnen.push([Math.sin(k * 2.4) * breite * 0.85, yy + Math.cos(k * 1.7) * 18]);
    }
    const kugeln: [number, number, string][] = [[-90, -130, EL.weiss], [70, -250, EL.pulliMutter], [-50, -390, EL.weiss], [95, -110, EL.grau], [25, -520, EL.weiss], [-120, -260, EL.grau]];
    return (
      <>
        <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: `scale(${s})`, transformOrigin: '0 0'}} width={1} height={1}>
          {/* Ständer und Stamm */}
          <path d="M -22 -60 L 22 -60 L 26 -10 L -26 -10 Z" fill={EL.holzDunkel} />
          <path d={rrect(-70, -40, 140, 44, 10)} fill={EL.tusche} />
          <T d="M -22 -60 L -26 -10 M 22 -60 L 26 -10" s={6} f={f} seed={seed + 'st'} />
          {/* Geschenke */}
          <path d={rrect(-250, -120, 150, 122, 6)} fill={EL.weiss} />
          <path d={rrect(95, -96, 130, 98, 6)} fill={EL.grau} />
          <T d={`${rrect(-250, -120, 150, 122, 6)} ${rrect(95, -96, 130, 98, 6)}`} s={6} f={f} seed={seed + 'g'} />
          <T d="M -175 -120 L -175 0 M -250 -60 L -100 -60 M 160 -96 L 160 0 M -175 -120 Q -205 -158 -210 -128 Q -200 -112 -175 -120 Q -145 -158 -140 -128 Q -150 -112 -175 -120" s={5} f={f} seed={seed + 'gs'} />
          {/* Lagen von unten nach oben */}
          {lagen.map((d, k) => <path key={k} d={d} fill={k % 2 ? EL.tanne : EL.tanneDunkel} />)}
          {lagen.map((d, k) => <T key={'i' + k} d={d.replace(/ Z$/, '')} s={7} f={f} seed={seed + 'l' + k} />)}
          {/* Lichterkette als feiner Tuschebogen */}
          {[0, 1, 2, 3].map((k) => {
            const yy = -150 - k * 140, b = 160 * (1 - k * 0.22);
            return <T key={'k' + k} d={`M ${-b} ${yy} Q 0 ${yy + 60} ${b} ${yy - 30}`} s={3} c={EL.tuscheWeich} f={f} seed={seed + 'kk' + k} />;
          })}
          {kugeln.map(([kx, ky, c], k) => <g key={'b' + k}><circle cx={kx} cy={ky} r={17} fill={c} /><T d={kreis(kx, ky, 17)} s={4.5} f={f} seed={seed + 'ku' + k} /></g>)}
          {/* Stern aus Papier */}
          <path d="M 0 -800 L 14 -766 L 50 -764 L 22 -742 L 32 -706 L 0 -726 L -32 -706 L -22 -742 L -50 -764 L -14 -766 Z" fill={EL.weiss} />
          <T d="M 0 -800 L 14 -766 L 50 -764 L 22 -742 L 32 -706 L 0 -726 L -32 -706 L -22 -742 L -50 -764 L -14 -766 L 0 -800" s={6} f={f} seed={seed + 'sn'} />
          {birnen.map(([bx, by], k) => {
            const an = lichter * (0.6 + 0.4 * (0.5 + 0.5 * noise2D(seed + 'li', k * 0.7, lt * 1.3)));
            return <circle key={'l' + k} cx={bx} cy={by} r={8.5} fill={mixFarbe('#8A7A5A', EL.licht, an)} />;
          })}
        </svg>
        {/* warmer Schein der Birnen und des Sterns (screen) */}
        {lichter > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: 1, height: 1, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: '0 0'}}>
          {birnen.map(([bx, by], k) => {
            const an = lichter * (0.5 + 0.5 * noise2D(seed + 'li', k * 0.7, lt * 1.3));
            return <LampenGlow key={k} x={bx} y={by} r={54} o={0.75 * an} />;
          })}
          <LampenGlow x={0} y={-750} r={170} o={0.7 * lichter} />
          <LampenGlow x={0} y={-400} r={380} o={0.22 * lichter} />
        </div>}
      </>
    );
  };
const Decke: React.FC<{f: number; lampe: number; abend: number}> = ({f, lampe, abend}) => {
  const fy = DECKE; // y = 0 des Bilds in Decken-Koordinaten
  const leiste = fy - 470;
  return (
    <div style={{position: 'absolute', left: 0, top: -DECKE, width: 1080, height: DECKE + 6, overflow: 'visible'}}>
      {/* Wand: gleicher Verlauf wie Tag (fenster 180/520), damit die Naht verschwindet */}
      <div style={{position: 'absolute', inset: 0,
        background: `radial-gradient(ellipse 1026px 1344px at 180px ${DECKE + 520}px, #FBF4E6 0%, #EFE4CF 50%, #D9C6A6 100%)`}} />
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={DECKE}>
        {/* Decke, von unten gesehen */}
        <path d={`M -300 -400 L 1380 -400 L 1380 ${leiste} L -300 ${leiste} Z`} fill="#E3D4B8" />
        {[-260, 0, 260, 540, 820, 1080, 1340].map((xx, k) => (
          <T key={k} d={`M ${xx} ${leiste - 6} L ${540 + (xx - 540) * 0.55} -80`} s={3} c={EL.tuscheWeich} f={f} seed={'dl' + k} />
        ))}
        {/* Stuckleiste */}
        <path d={`M -300 ${leiste - 4} L 1380 ${leiste - 4} L 1380 ${leiste + 34} L -300 ${leiste + 34} Z`} fill="#F7EFE0" />
        <T d={`M -300 ${leiste - 4} L 1380 ${leiste - 4}`} s={8} f={f} seed="dsl1" />
        <T d={`M -300 ${leiste + 34} L 1380 ${leiste + 34}`} s={5} f={f} seed="dsl2" />
        <T d={`M -300 ${leiste + 16} L 1380 ${leiste + 16}`} s={2.5} c={EL.tuscheWeich} f={f} seed="dsl3" />
        {/* Deckenlampe an Kabel */}
        <circle cx={540} cy={-60} r={26} fill={EL.tusche} />
        <T d={`M 540 -60 L 540 ${leiste - 150}`} s={5} f={f} seed="dk" />
        <path d={`M 460 ${leiste - 40} Q 460 ${leiste - 150} 540 ${leiste - 160} Q 620 ${leiste - 150} 620 ${leiste - 40} Z`} fill={lampe > 0 ? '#FFE9BC' : '#EADCC0'} />
        <path d={`M 400 ${leiste - 40} L 680 ${leiste - 40} L 650 ${leiste - 10} L 430 ${leiste - 10} Z`} fill={lampe > 0 ? '#FFE9BC' : '#EADCC0'} />
        <T d={`M 460 ${leiste - 40} Q 460 ${leiste - 150} 540 ${leiste - 160} Q 620 ${leiste - 150} 620 ${leiste - 40} M 400 ${leiste - 40} L 680 ${leiste - 40} L 650 ${leiste - 10} L 430 ${leiste - 10} Z`} s={7} f={f} seed="dls" />
        <ellipse cx={540} cy={leiste + 8} rx={36} ry={22} fill={lampe > 0 ? '#FFF6DA' : '#E8E0CC'} />
      </svg>
      {abend > 0 && <div style={{position: 'absolute', inset: 0, background: '#1A1F33', mixBlendMode: 'multiply', opacity: 0.78 * abend}} />}
      {lampe > 0 && <>
        <LampenGlow x={540} y={leiste + 10} r={560} o={lampe} />
        <div style={{position: 'absolute', left: 140, top: leiste, width: 800, height: 900, mixBlendMode: 'screen', opacity: 0.3 * lampe,
          background: 'linear-gradient(180deg, rgba(255,200,120,0.7), rgba(255,200,120,0))', clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)'}} />
      </>}
    </div>
  );
};
export const ElternWohnzimmer: React.FC<Kamera & {f?: number; lt?: number; blick?: number; abend?: number; lampe?: number; deckenlampe?: number; lichter?: number;
  baum?: [number, number] | null; baumS?: number; children?: React.ReactNode; licht?: React.ReactNode}> =
  ({f = 0, lt = 0, blick = 0, abend = 0, lampe, deckenlampe = 1, lichter = 1, baum = [225, 1330], baumS = 1, children, licht, ...cam}) => (
    <AbsoluteFill style={{overflow: 'hidden', background: EL.papier}}>
      <AbsoluteFill style={{transform: `translateY(${blick * DECKE}px)`}}>
        <Wohnzimmer f={f} lt={lt} abend={abend} lampe={lampe} band={0} licht={licht} {...cam}>
          {baum && <Tannenbaum x={baum[0]} y={baum[1]} s={baumS} f={f} lt={lt} lichter={lichter} />}
          {children}
        </Wohnzimmer>
        <Decke f={f} lampe={deckenlampe} abend={abend} />
      </AbsoluteFill>
    </AbsoluteFill>
  );

// =====================================================================================================
// 4. MAMA-CHAT und KONTAKTKARTE: Inhalt für <Phone> aus dem Kit (w, h = Innenmaß des Phone).
//    Gezeichneter Messenger ohne echtes Logo und ohne Grün. Mama = Rosé-Blasen, Text Papier, Herz Tusche.
// =====================================================================================================
// Phone (Kit) ist border-box mit Rand 2,5 % der Breite: MamaChat und Kontaktkarte bekommen dieselben w/h wie das Phone,
// gezeichnet wird im Innenmaß iw x ih. phoneInnen/imBild rechnen Innenkoordinaten in Bildkoordinaten um.
const innen = (w: number, h: number) => ({iw: w * 0.95, ih: h - w * 0.05});
export const phoneInnen = (ph: {x: number; y: number; w: number; h: number}) => ({x: ph.x - ph.w / 2 + ph.w * 0.025, y: ph.y - ph.h / 2 + ph.w * 0.025});
export const imBild = (ph: {x: number; y: number; w: number; h: number}, b: Box): Box => {
  const o = phoneInnen(ph);
  return {x: o.x + b.x, y: o.y + b.y, w: b.w, h: b.h};
};
const Kopfleiste: React.FC<{w: number; f: number; titel?: string; mund?: number}> = ({w, f, titel = 'Mama', mund = 0}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={w} height={200}>
    <rect x={0} y={0} width={w} height={196} fill={EL.papier} />
    <T d="M 62 102 L 36 130 L 62 158" s={9} f={f} seed="zk" />
    <MamaAvatar cx={140} cy={130} r={50} mund={mund} f={f} seed="cha" randStaerke={5} />
    <text x={212} y={150} fontFamily={F.sans} fontWeight={800} fontSize={58} fill={EL.tusche}>{titel}</text>
    <T d={`M 0 196 L ${w} 196`} s={5} f={f} seed="zl" />
  </svg>
);
// Lage der Sprachnachricht im Chat (Innenkoordinaten). Für "läuft aus dem Handy" die Nachricht außerhalb des Phone an imBild-Lage zeichnen.
export const chatSprachLage = (w: number, s?: number) => {
  const sv = s ?? Math.min(1, (innen(w, 0).iw - 90) / SPRACH.w);
  return {x: 44, y: 250, s: sv};
};
export const MamaChat: React.FC<{w: number; h: number; f?: number; lt?: number; sprach?: Partial<SprachProps>; ohneSprach?: boolean; sprachS?: number;
  tippen?: number; lieb?: number; daumen?: number; scroll?: number}> =
  ({w: W1, h: H1, f = 0, lt = 0, sprach, ohneSprach, sprachS, tippen = 0, lieb = 0, daumen = 0, scroll = 0}) => {
    const {iw: w, ih: h} = innen(W1, H1);
    const sl = chatSprachLage(W1, sprachS);
    const unterSprach = sl.y + SPRACH.h * sl.s + 56;
    const lb = {x: 44, y: unterSprach, w: Math.min(w - 120, 700), h: 140};
    const pop = cl(lieb) < 1 ? sp(cl(lieb) * 0.6, 0) : 1;
    const dp = daumen > 0 ? sp(cl(daumen) * 0.6, 0, {damping: 9, stiffness: 260, mass: 0.6}) : 0;
    const blase = (bw: number, bh: number) => `M -22 0 L ${bw - 40} 0 Q ${bw} 0 ${bw} 40 L ${bw} ${bh - 40} Q ${bw} ${bh} ${bw - 40} ${bh} L 40 ${bh} Q 0 ${bh} 0 ${bh - 40} L 0 30 Z`;
    return (
      <div style={{position: 'absolute', inset: 0, background: EL.papierHell, overflow: 'hidden'}}>
        {/* zarte Tapete aus Punkten */}
        <svg style={{position: 'absolute', inset: 0}} width={w} height={h}>
          {Array.from({length: 60}).map((_, k) => <circle key={k} cx={random('cw' + k) * w} cy={random('ch' + k) * h} r={3} fill={EL.tusche} opacity={0.07} />)}
        </svg>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${-scroll}px)`}}>
          {!ohneSprach && <Sprachnachricht x={sl.x} y={sl.y} s={sl.s} f={f} lt={lt} {...sprach} />}
          {tippen > 0 && lieb <= 0 && (
            <svg style={{position: 'absolute', left: 44, top: unterSprach, overflow: 'visible', opacity: cl(tippen * 3)}} width={200} height={110}>
              <path d={blase(200, 110)} fill={EL.rose} />
              <Ink d={blase(200, 110)} size={7} color={EL.tusche} f={f} wobble={WOB} seed="tp" />
              {[0, 1, 2].map((k) => {
                const p = 0.5 + 0.5 * Math.sin(lt * 7 - k * 0.9);
                return <circle key={k} cx={58 + k * 42} cy={55 - 8 * p} r={12 + 3 * p} fill={EL.weiss} opacity={0.55 + 0.45 * p} />;
              })}
            </svg>
          )}
          {lieb > 0 && (
            <div style={{position: 'absolute', left: lb.x, top: lb.y, width: lb.w, height: lb.h, transform: `scale(${pop})`, transformOrigin: '0 0'}}>
              <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={lb.w} height={lb.h}>
                <path d={blase(lb.w, lb.h)} fill={EL.tusche} opacity={0.14} transform="translate(8 12)" />
                <path d={blase(lb.w, lb.h)} fill={EL.rose} />
                <Ink d={blase(lb.w, lb.h)} size={8} color={EL.tusche} f={f} wobble={WOB} seed="lb" />
                <text x={48} y={lb.h / 2 + 24} fontFamily={F.sans} fontWeight={700} fontSize={66} fill={EL.weiss}>Hab dich lieb.</text>
                {/* Herz als Tuschestrich mit Papierfüllung */}
                <g transform={`translate(${lb.w - 92} ${lb.h / 2 - 4})`}>
                  <path d="M 0 30 C -44 2 -40 -36 -16 -36 C -6 -36 0 -28 0 -20 C 0 -28 6 -36 16 -36 C 40 -36 44 2 0 30 Z" fill={EL.weiss} />
                  <Ink d="M 0 30 C -44 2 -40 -36 -16 -36 C -6 -36 0 -28 0 -20 C 0 -28 6 -36 16 -36 C 40 -36 44 2 0 30" size={7} color={EL.tusche} f={f} wobble={WOB * 0.6} seed="hz" />
                </g>
              </svg>
              {/* Daumen hoch als Reaktion unter der Blase */}
              {dp > 0 && (
                <svg style={{position: 'absolute', left: 30, top: lb.h - 22, overflow: 'visible', transform: `scale(${dp * 1.2})`, transformOrigin: '42px 42px'}} width={84} height={84}>
                  <circle cx={42} cy={42} r={40} fill={EL.weiss} />
                  <Ink d={kreis(42, 42, 40)} size={5} color={EL.tusche} f={f} wobble={WOB * 0.5} seed="dr" />
                  <path d="M 22 40 L 32 40 L 32 64 L 22 64 Z" fill={EL.haut} />
                  <path d="M 34 40 L 44 22 Q 50 16 52 24 L 49 36 L 62 36 Q 68 37 66 44 L 61 61 Q 59 65 54 65 L 34 65 Z" fill={EL.haut} />
                  <Ink d="M 22 40 L 32 40 L 32 64 L 22 64 Z M 34 40 L 44 22 Q 50 16 52 24 L 49 36 L 62 36 Q 68 37 66 44 L 61 61 Q 59 65 54 65 L 34 65" size={4} color={EL.tusche} f={f} wobble={WOB * 0.3} seed="dd" />
                </svg>
              )}
            </div>
          )}
        </div>
        <Kopfleiste w={w} f={f} mund={sprach?.spielt ? Math.floor(f / 3) % 2 : 0} />
        {/* Eingabeleiste mit Mikro-Knopf (Tusche statt Grün) */}
        <svg style={{position: 'absolute', left: 0, top: h - 170, overflow: 'visible'}} width={w} height={170}>
          <rect x={0} y={0} width={w} height={170} fill={EL.papier} />
          <path d={rrect(30, 40, w - 190, 92, 46)} fill={EL.weiss} />
          <T d={rrect(30, 40, w - 190, 92, 46)} s={5} f={f} seed="ein" />
          <circle cx={w - 82} cy={86} r={50} fill={EL.tusche} />
          <Mikro x={w - 82} y={88} s={1.5} c={EL.weiss} />
        </svg>
      </div>
    );
  };
// Kontaktkarte: großer Avatar, "Mama", "vor ___ Tagen", sonst nichts (Abnahme 2). Lage der Lücke über kontaktLuecke (Innenkoordinaten) bzw. imBild(phone, ...).
export const kontaktLuecke = (w: number): Box => ({x: innen(w, 0).iw / 2 - 145, y: 815, w: 210, h: 104});
export const Kontaktkarte: React.FC<{w: number; h: number; f?: number; mund?: number; luecke?: React.ReactNode}> = ({w: W1, h: H1, f = 0, mund = 0, luecke}) => {
  const {iw: w, ih: h} = innen(W1, H1);
  const b = kontaktLuecke(W1);
  return (
    <div style={{position: 'absolute', inset: 0, background: EL.papierHell}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={w} height={h}>
        <T d="M 70 112 L 40 142 L 70 172" s={10} f={f} seed="kk" />
        <circle cx={w / 2} cy={420} r={232} fill={EL.rose} />
        <MamaAvatar cx={w / 2} cy={420} r={210} mund={mund} f={f} seed="kka" randStaerke={9} />
        <text x={w / 2} y={775} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={120} fill={EL.tusche} letterSpacing={-2}>Mama</text>
        <text x={b.x - 88} y={b.y + 78} textAnchor="end" fontFamily={F.sans} fontWeight={600} fontSize={72} fill={EL.tusche}>vor</text>
        <path d={rrect(b.x, b.y, b.w, b.h, 18)} fill={EL.weiss} />
        <T d={rrect(b.x, b.y, b.w, b.h, 18)} s={5} c={EL.tuscheWeich} f={f} seed="kl" />
        <line x1={b.x + 26} y1={b.y + b.h - 24} x2={b.x + b.w - 26} y2={b.y + b.h - 24} stroke={EL.tusche} strokeWidth={5} strokeDasharray="16 12" />
        <text x={b.x + b.w + 88} y={b.y + 78} fontFamily={F.sans} fontWeight={600} fontSize={72} fill={EL.tusche}>Tagen</text>
      </svg>
      {luecke}
    </div>
  );
};

// =====================================================================================================
// 5. LEBENSLINIE: Ink-Weg, der aus der Mittellinie der Wellenform wächst (mitte = [x1, x2] aus sprachGrundlinie),
//    dehnung 0..1 bis links/rechts. Dazu Jahreszeiten-Baum (eine Form, vier Füllungen) und Bank.
// =====================================================================================================
export type Jahreszeit = 'bluete' | 'gruen' | 'herbst' | 'kahl';
const KRONE: Record<Jahreszeit, string | null> = {bluete: '#D3DCAE', gruen: '#9DB283', herbst: '#D39A57', kahl: null};
const wolke = (cx: number, cy: number, rx: number, ry: number, n: number, seed: string) => {
  const pts: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 - Math.PI / 2;
    const j = 1 + 0.06 * (random(seed + k) - 0.5);
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  let d = `M ${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let k = 1; k <= n; k++) {
    const [x1, y1] = pts[k % n];
    const [x0, y0] = pts[k - 1];
    const r = Math.hypot(x1 - x0, y1 - y0) * 0.58;
    d += ` A ${n1(r)} ${n1(r)} 0 0 1 ${n1(k === n ? x1 + 0.5 : x1)} ${n1(y1)}`;
  }
  return d;
};
// Fuß des Stamms bei (x, y), Höhe ca. 640 * s
export const JahresBaum: React.FC<{x: number; y: number; s?: number; zeit: Jahreszeit; f?: number; o?: number; seed?: string}> = ({x, y, s = 1, zeit, f = 0, o = 1, seed = 'jb'}) => {
  const krone = KRONE[zeit];
  const kd = wolke(0, -400, 230, 200, 13, seed);
  const aeste = 'M -4 -40 Q -8 -200 -6 -300 M -6 -250 Q -60 -310 -120 -390 M -4 -290 Q 50 -350 110 -430 M -6 -300 Q -10 -420 0 -520 M -80 -340 Q -110 -420 -90 -480 M 60 -380 Q 120 -420 170 -400';
  const zweige = 'M -120 -390 L -150 -430 M -120 -390 L -170 -380 M 110 -430 L 120 -480 M 110 -430 L 160 -450 M 0 -520 L -30 -570 M 0 -520 L 30 -565 M -90 -480 L -70 -530 M 170 -400 L 200 -430';
  const pkte = Array.from({length: 26}).map((_, k) => [(random(seed + 'px' + k) - 0.5) * 380, -400 + (random(seed + 'py' + k) - 0.5) * 320] as [number, number])
    .filter(([px, py]) => (px * px) / (210 * 210) + ((py + 400) * (py + 400)) / (185 * 185) < 1);
  return (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o, transform: `scale(${s})`, transformOrigin: '0 0'}} width={1} height={1}>
      <path d="M -36 0 Q -18 -120 -18 -270 L 16 -270 Q 18 -120 36 0 Z" fill={EL.holzDunkel} />
      <T d="M -36 0 Q -18 -120 -18 -270 M 36 0 Q 18 -120 16 -270" s={8} f={f} seed={seed + 's'} />
      <T d={aeste} s={zeit === 'kahl' ? 10 : 8} f={f} seed={seed + 'a'} />
      {zeit === 'kahl' && <T d={zweige} s={6} f={f} seed={seed + 'z'} />}
      {krone && <>
        <path d={kd} fill={krone} />
        <T d={kd} s={8} f={f} seed={seed + 'k'} />
      </>}
      {zeit === 'gruen' && pkte.slice(0, 12).map(([px, py], k) => <T key={k} d={`M ${px} ${py} q 10 -14 22 -6`} s={4} c={EL.tanneDunkel} f={f} seed={seed + 'g' + k} />)}
      {zeit === 'bluete' && pkte.map(([px, py], k) => <g key={k}><circle cx={px} cy={py} r={11} fill={EL.weiss} /><circle cx={px} cy={py} r={3.5} fill={EL.tuscheWeich} /></g>)}
      {zeit === 'herbst' && [[-140, -40, 20], [90, -12, -30], [160, -90, 50], [-60, -6, 10], [40, -140, -60]].map(([lx, ly, lr], k) => (
        <ellipse key={k} cx={lx} cy={ly} rx={14} ry={7} fill={KRONE.herbst!} transform={`rotate(${lr} ${lx} ${ly})`} />
      ))}
      {zeit === 'kahl' && <T d="M -160 -4 Q -80 -12 0 -6 Q 80 -12 170 -4" s={5} c={EL.tuscheWeich} f={f} seed={seed + 'sn'} />}
    </svg>
  );
};
// Bank: Mitte des Sitzes bei x, Füße bei y. Sitzhöhe BANK.sitz * s über dem Boden (für sitzende HausFigur mit ca. 380 px).
export const BANK = {sitz: 105, breite: 380};
export const Bank: React.FC<{x: number; y: number; s?: number; f?: number; o?: number; seed?: string}> = ({x, y, s = 1, f = 0, o = 1, seed = 'bk'}) => {
  const b = BANK.breite / 2, h = BANK.sitz;
  return (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o, transform: `scale(${s})`, transformOrigin: '0 0'}} width={1} height={1}>
      {/* Lehne */}
      <path d={rrect(-b, -h - 120, 2 * b, 26, 8)} fill={EL.holz} />
      <path d={rrect(-b, -h - 76, 2 * b, 26, 8)} fill={EL.holz} />
      {/* Sitz */}
      <path d={rrect(-b - 14, -h - 12, 2 * b + 28, 26, 8)} fill={EL.holz} />
      <T d={`${rrect(-b, -h - 120, 2 * b, 26, 8)} ${rrect(-b, -h - 76, 2 * b, 26, 8)} ${rrect(-b - 14, -h - 12, 2 * b + 28, 26, 8)}`} s={6} f={f} seed={seed + 'h'} />
      {/* Gestell */}
      <T d={`M ${-b + 30} 0 L ${-b + 34} ${-h + 14} M ${b - 30} 0 L ${b - 34} ${-h + 14} M ${-b + 40} ${-h - 12} L ${-b + 36} ${-h - 126} M ${b - 40} ${-h - 12} L ${b - 36} ${-h - 126}`} s={10} f={f} seed={seed + 'g'} />
    </svg>
  );
};
export const LEBEN = {baumAbstand: 760, ersterBaum: 640, zeiten: ['bluete', 'gruen', 'herbst', 'kahl'] as Jahreszeit[]};
// Feste Lage der Bäume und der Bank ab einem Startpunkt x0 (Vorschlag, Planer: Bäume fest, Figuren gehen vorbei)
export const lebenLagen = (x0: number) => ({
  baeume: LEBEN.zeiten.map((zeit, k) => ({x: x0 + LEBEN.ersterBaum + k * LEBEN.baumAbstand, zeit})),
  bank: x0 + LEBEN.ersterBaum + 4 * LEBEN.baumAbstand - 120,
});
export const Lebenslinie: React.FC<{y: number; mitte: [number, number]; links?: number; rechts?: number; dehnung?: number; f?: number; band?: number;
  baeume?: {x: number; zeit: Jahreszeit; s?: number}[]; baeumeO?: number; bank?: number | null; bankO?: number; seed?: string}> =
  ({y, mitte, links = -400, rechts = 4600, dehnung = 1, f = 0, band = 1, baeume = [], baeumeO = 1, bank = null, bankO = 1, seed = 'lw'}) => {
    const c = (mitte[0] + mitte[1]) / 2;
    const welle = (xx: number) => y + 7 * Math.sin((xx - c) / 260) * Math.min(1, Math.abs(xx - c) / 400);
    const pfad = (von: number, bis: number) => {
      const n = Math.max(2, Math.ceil(Math.abs(bis - von) / 80));
      let d = `M ${n1(von)} ${n1(welle(von))}`;
      for (let k = 1; k <= n; k++) { const xx = von + ((bis - von) * k) / n; d += ` L ${n1(xx)} ${n1(welle(xx))}`; }
      return d;
    };
    const pr = (mitte[1] - c) / Math.max(1, rechts - c), pl = (c - mitte[0]) / Math.max(1, c - links);
    const e = cl(dehnung);
    const sichtbarL = c - (c - links) * mix(pl, 1, e), sichtbarR = c + (rechts - c) * mix(pr, 1, e);
    return (
      <>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
          {/* Wegband unter der Linie (hellere Erde), wächst mit */}
          {band > 0 && <path d={`M ${sichtbarL} ${y + 4} L ${sichtbarR} ${y + 4} L ${sichtbarR + 40} ${y + 70} L ${sichtbarL - 40} ${y + 70} Z`} fill="#E4D3B4" opacity={band} />}
          {band > 0 && Array.from({length: Math.ceil((rechts - links) / 170)}).map((_, k) => {
            const xx = links + k * 170 + 60 * random(seed + 'g' + k);
            if (xx < sichtbarL || xx > sichtbarR) return null;
            return <T key={k} d={`M ${xx} ${y + 30} q 6 -12 14 -2 M ${xx + 40} ${y + 52} q 6 -12 14 -2`} s={3.5} c={EL.tuscheWeich} f={f} seed={seed + 'gt' + k} />;
          })}
          <T d={pfad(c, rechts)} s={11} f={f} seed={seed + 'r'} p={mix(pr, 1, e)} />
          <T d={pfad(c, links)} s={11} f={f} seed={seed + 'l'} p={mix(pl, 1, e)} />
        </svg>
        {baeume.map((b, k) => <JahresBaum key={k} x={b.x} y={welle(b.x) + 2} s={b.s ?? 1} zeit={b.zeit} f={f} o={baeumeO} seed={seed + 'b' + k} />)}
        {bank !== null && <Bank x={bank} y={welle(bank) + 2} f={f} o={bankO} seed={seed + 'bank'} />}
      </>
    );
  };

// =====================================================================================================
// 6. STILLE (Signatur 3): Szene entsättigt + dunkel + Vignette, warm (z. B. die Sprachnachricht mit warm = 1) liegt ungefiltert darüber.
//    Kamera-Transform außen um StilleFilter legen, dann bleibt die warme Kopie deckungsgleich.
//    welle 0..1: Farbe läuft kreisförmig von zentrum aus zurück (rendert die Szene dafür ein zweites Mal).
// =====================================================================================================
export const StilleFilter: React.FC<{an: number; welle?: number; zentrum?: [number, number]; warm?: React.ReactNode; children: React.ReactNode}> =
  ({an, welle = 0, zentrum = [540, 1000], warm, children}) => {
    const a = cl(an);
    const R = cl(welle) * 2400;
    const maske = `radial-gradient(circle ${R}px at ${zentrum[0]}px ${zentrum[1]}px, #000 78%, rgba(0,0,0,0) 100%)`;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{filter: a > 0 ? `saturate(${1 - 0.83 * a}) brightness(${1 - 0.65 * a})` : undefined}}>{children}</AbsoluteFill>
        {a > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 62% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,${0.6 * a}) 100%)`}} />}
        {welle > 0 && <AbsoluteFill style={{WebkitMaskImage: maske, maskImage: maske}}>{children}</AbsoluteFill>}
        {a > 0 && warm}
      </AbsoluteFill>
    );
  };
