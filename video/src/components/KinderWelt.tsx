import React from 'react';
import {AbsoluteFill, random, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, F, W, H} from '../theme';
import {Phone} from './Kit';
import {Ink} from './Zeichner';

// Paket 31 "Kinder machen nur nach" (Illustrator, 17.12.2026): helle Tageswelt mit dunkler Tusche.
// Gegenstück zur Nachtwelt aus Allein30. Alle Orte haben drei Ebenen (hinten unscharf, Mitte, vorne angeschnitten),
// die bei push (Zoom-Anteil, 0.05 = 5 %) und drift (px seitlich) / driftY (px senkrecht) verschieden schnell wandern.

// ---------- Farben der Tageswelt ----------
export const TAG = {
  papier: '#EFE4CF', papierHell: '#FBF4E6', papierDunkel: '#D9C6A6',
  tusche: '#211B16', tuscheWeich: '#6E6052',
  blau: '#5B95FF', blauHell: '#CFE0FF', warm: '#FFD08A',
  sofa: '#BFA488', sofaDunkel: '#A0876D', boden: '#E2CFAF', teppich: '#D3AE86',
  holz: '#D8B68B', holzDunkel: '#B38C60', gras: '#D9D6AE', blatt: '#9DB283', blattDunkel: '#3E5A45',
  rutsche: '#D86F4E', laborWand: '#ECEAE4', plastik: '#F8F6F1', polster: '#CFE1D6',
};

// ---------- Helfer ----------
const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}} width={W} height={H}>{children}</svg>
);
// Tuschestrich in der Tageswelt (zittert leicht im Boil-Takt)
const T: React.FC<{d: string; s?: number; c?: string; f?: number; seed: string; p?: number}> = ({d, s = 8, c = TAG.tusche, f = 0, seed, p = 1}) => (
  <Ink d={d} size={s} color={c} f={f} wobble={0.7} seed={seed} p={p} />
);
export const kreis = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r + 0.5} ${cy - 1}`;
export const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} L${x + w - r} ${y} Q${x + w} ${y} ${x + w} ${y + r} L${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} L${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} L${x} ${y + r} Q${x} ${y} ${x + r + 1} ${y}`;
const ease = Easing.inOut(Easing.cubic);
const cl = (v: number) => Math.max(0, Math.min(1, v));

// ---------- 1. Tageswelt ----------
// Hintergrund + drei Ebenen + Licht + Papierkorn + dunkles Band unten (weiße Untertitel ab y 1700 bleiben lesbar).
// fokus: Punkt, auf den push zoomt. abdunkeln 0..1 legt einen kalten Abendton über alles außer dem licht-Slot.
export type Kamera = {push?: number; drift?: number; driftY?: number; fokus?: [number, number]};
export const Tag: React.FC<Kamera & {
  hinten?: React.ReactNode; children?: React.ReactNode; vorne?: React.ReactNode; licht?: React.ReactNode;
  grund?: string; fenster?: [number, number] | null; abdunkeln?: number; band?: number; korn?: number;
}> = ({push = 0, drift = 0, driftY = 0, fokus = [540, 960], hinten, children, vorne, licht, grund, fenster = [180, 420], abdunkeln = 0, band = 1, korn = 1}) => {
  const ebene = (k: number, blur = 0): React.CSSProperties => ({
    transform: `translate(${drift * k}px, ${driftY * k}px) scale(${1 + push * k})`, transformOrigin: `${fokus[0]}px ${fokus[1]}px`,
    filter: blur ? `blur(${blur}px)` : undefined,
  });
  const [fx, fy] = fenster ?? [540, 300];
  return (
    <AbsoluteFill style={{overflow: 'hidden', isolation: 'isolate',
      background: grund ?? `radial-gradient(ellipse 95% 70% at ${(fx / W) * 100}% ${(fy / H) * 100}%, ${TAG.papierHell} 0%, ${TAG.papier} 50%, ${TAG.papierDunkel} 100%)`}}>
      {hinten && <AbsoluteFill style={ebene(0.35, 2.6)}>{hinten}</AbsoluteFill>}
      {fenster && (
        // weiches Fensterlicht, schräg von oben
        <AbsoluteFill style={{...ebene(0.5), mixBlendMode: 'soft-light', opacity: 0.9,
          background: `linear-gradient(118deg, rgba(255,246,225,0) ${(fx / W) * 40}%, rgba(255,246,225,0.95) ${(fx / W) * 40 + 14}%, rgba(255,246,225,0.35) ${(fx / W) * 40 + 38}%, rgba(255,246,225,0) ${(fx / W) * 40 + 60}%)`}} />
      )}
      <AbsoluteFill style={ebene(1)}>{children}</AbsoluteFill>
      {vorne && <AbsoluteFill style={ebene(1.7, 5)}>{vorne}</AbsoluteFill>}
      {abdunkeln > 0 && <AbsoluteFill style={{background: '#1A1F33', mixBlendMode: 'multiply', opacity: 0.78 * abdunkeln}} />}
      {licht && <AbsoluteFill style={ebene(1)}>{licht}</AbsoluteFill>}
      {korn > 0 && <PapierKorn o={0.22 * korn} />}
      {band > 0 && <UntenBand o={band} />}
    </AbsoluteFill>
  );
};
// Papierfaser, still (keine Flimmerunruhe)
export const PapierKorn: React.FC<{o?: number}> = ({o = 0.2}) => (
  <svg style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: o, pointerEvents: 'none'}} width={W} height={H}>
    <filter id="kwPapier"><feTurbulence type="fractalNoise" baseFrequency={0.55} numOctaves={3} seed={4} /><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.3  0 0 0 -1.4 1.1" /></filter>
    <rect width={W} height={H} filter="url(#kwPapier)" />
  </svg>
);
// Dunkles Band hinter den Untertiteln: weicher Verlauf ab y 1620, voll ab 1740
export const UntenBand: React.FC<{o?: number; ab?: number}> = ({o = 1, ab = 1620}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: ab, bottom: 0, opacity: o, pointerEvents: 'none',
    background: 'linear-gradient(180deg, rgba(14,14,17,0) 0%, rgba(14,14,17,0.55) 26%, rgba(14,14,17,0.86) 45%, rgba(14,14,17,0.92) 100%)'}} />
);

// ---------- 2. Blaues Bildschirmlicht ----------
// Kalter Schein einer Bildschirm-Lichtquelle. Auf Hell: multiply färbt das Papier blau und dunkelt leicht ab,
// ein kleiner Kern mit screen leuchtet. modus 'dunkel' nur screen (für Abend- oder Nachtbilder).
export const Bildschirmlicht: React.FC<{x: number; y: number; r: number; o?: number; lt?: number; flimmern?: number; modus?: 'hell' | 'dunkel'; farbe?: string}> =
  ({x, y, r, o = 1, lt = 0, flimmern = 1, modus = 'hell', farbe = TAG.blau}) => {
    const k = o * (1 - 0.1 * flimmern * (0.5 + 0.5 * noise2D('bl', lt * 3, x * 0.01)));
    return (
      <>
        {modus === 'hell' && <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', mixBlendMode: 'multiply', opacity: 0.85 * k,
          background: `radial-gradient(circle, ${farbe} 0%, rgba(120,165,255,0.55) 30%, rgba(160,195,255,0.18) 58%, rgba(255,255,255,0) 72%)`}} />}
        <div style={{position: 'absolute', left: x - r * 0.55, top: y - r * 0.55, width: 1.1 * r, height: 1.1 * r, borderRadius: '50%', mixBlendMode: 'screen', opacity: (modus === 'hell' ? 0.7 : 1) * k,
          background: `radial-gradient(circle, rgba(190,215,255,0.95) 0%, rgba(120,165,255,0.45) 35%, rgba(60,100,200,0) 70%)`}} />
      </>
    );
  };
// Warmer Lampenschein (für Abend, Esstisch)
export const LampenGlow: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', mixBlendMode: 'screen', opacity: o,
    background: 'radial-gradient(circle, rgba(255,214,140,0.95) 0%, rgba(255,190,110,0.45) 25%, rgba(255,170,90,0.12) 52%, rgba(255,170,90,0) 70%)'}} />
);

// ---------- 3. Wohnzimmer mit Sofa ----------
// Sitzfläche: Füße einer sitzenden Figur (InkFig sit, s = 1) bei y WOHN.boden, Hüfte dann bei 1190.
// Breiter als das Bild (x -300 bis 1380) für Seitfahrten. abend 0..1: abdunkeln + Stehlampe leuchtet.
export const WOHN = {boden: 1330, sitzLinks: 380, sitzRechts: 700, lampe: [1000, 585] as [number, number]};
export const Wohnzimmer: React.FC<Kamera & {f?: number; lt?: number; abend?: number; lampe?: number; children?: React.ReactNode; licht?: React.ReactNode; band?: number}> =
  ({f = 0, lt = 0, abend = 0, lampe, children, licht, band = 1, ...cam}) => {
    const lamp = lampe ?? abend;
    const B = WOHN.boden;
    return (
      <Tag {...cam} fenster={[180, 520]} abdunkeln={abend} band={band}
        hinten={<Svg>
          {/* Boden */}
          <rect x={-400} y={B} width={1900} height={700} fill={TAG.boden} />
          {[-200, 40, 300, 560, 820, 1080, 1340].map((x, k) => <T key={k} d={`M${x} ${B + 8} L${x - 260 + k * 40} 1950`} s={3} c={TAG.tuscheWeich} f={f} seed={`wb${k}`} />)}
          {/* Fenster links */}
          <path d={rrect(20, 330, 320, 560, 10)} fill="#FFF9EC" />
          <T d={rrect(20, 330, 320, 560, 10)} s={9} f={f} seed="wf1" />
          <T d="M180 336 L180 884 M26 610 L334 610" s={6} f={f} seed="wf2" />
          <T d="M-60 300 Q-40 600 -70 940 M380 300 Q350 520 372 760 Q384 860 360 940" s={6} c={TAG.tuscheWeich} f={f} seed="wf3" />
          <T d="M-90 296 L420 296" s={7} f={f} seed="wf4" />
          {/* Bild über dem Sofa */}
          <path d={rrect(445, 560, 210, 160, 6)} fill="#F6EBD6" />
          <T d={rrect(445, 560, 210, 160, 6)} s={8} f={f} seed="wp1" />
          <T d="M470 695 L520 630 L555 668 L585 620 L632 695" s={5} c={TAG.tuscheWeich} f={f} seed="wp2" />
          <circle cx={610} cy={600} r={13} fill={TAG.warm} />
          {/* Fußleiste */}
          <T d={`M-400 ${B} L1500 ${B}`} s={8} f={f} seed="wfl" />
          <T d={`M-400 ${B - 22} L1500 ${B - 22}`} s={4} c={TAG.tuscheWeich} f={f} seed="wfl2" />
        </Svg>}
        vorne={<Svg>
          {/* angeschnittene Zimmerpflanze links unten */}
          {[[-30, 1420, -35], [70, 1360, -12], [160, 1450, 18], [-80, 1560, -60], [210, 1580, 40]].map(([x, y, r], k) => (
            <ellipse key={k} cx={x} cy={y} rx={70} ry={170} fill={TAG.blattDunkel} transform={`rotate(${r} ${x} ${y + 150})`} />
          ))}
          <path d="M-80 1680 L260 1680 L230 1960 L-60 1960 Z" fill="#8A4E36" />
        </Svg>}
        licht={<>
          {lamp > 0 && <>
            <LampenGlow x={WOHN.lampe[0]} y={WOHN.lampe[1] + 30} r={560} o={lamp} />
            <div style={{position: 'absolute', left: WOHN.lampe[0] - 420, top: WOHN.lampe[1] + 40, width: 840, height: 800, mixBlendMode: 'screen', opacity: 0.35 * lamp,
              background: 'linear-gradient(180deg, rgba(255,200,120,0.7), rgba(255,200,120,0))', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)'}} />
          </>}
          {licht}
        </>}>
        <Svg>
          {/* Teppich */}
          <ellipse cx={540} cy={B + 150} rx={500} ry={95} fill={TAG.teppich} />
          <T d={`M40 ${B + 150} A500 95 0 1 0 1040 ${B + 150} A500 95 0 1 0 41 ${B + 148}`} s={7} f={f} seed="wt" />
          {/* Stehlampe rechts */}
          <ellipse cx={WOHN.lampe[0]} cy={B} rx={60} ry={12} fill={TAG.tusche} />
          <T d={`M${WOHN.lampe[0]} ${B} L${WOHN.lampe[0]} ${WOHN.lampe[1] + 50}`} s={9} f={f} seed="wl1" />
          <path d={`M${WOHN.lampe[0] - 60} ${WOHN.lampe[1] - 60} L${WOHN.lampe[0] + 60} ${WOHN.lampe[1] - 60} L${WOHN.lampe[0] + 95} ${WOHN.lampe[1] + 55} L${WOHN.lampe[0] - 95} ${WOHN.lampe[1] + 55} Z`}
            fill={lamp > 0 ? '#FFE6B0' : '#EADCC0'} />
          <T d={`M${WOHN.lampe[0] - 60} ${WOHN.lampe[1] - 60} L${WOHN.lampe[0] + 60} ${WOHN.lampe[1] - 60} L${WOHN.lampe[0] + 95} ${WOHN.lampe[1] + 55} L${WOHN.lampe[0] - 95} ${WOHN.lampe[1] + 55} Z`} s={8} f={f} seed="wl2" />
          {/* Sofa */}
          <path d={rrect(150, 880, 780, 330, 70)} fill={TAG.sofaDunkel} />
          <T d={rrect(150, 880, 780, 330, 70)} s={9} f={f} seed="ws1" />
          <path d={rrect(205, 935, 335, 230, 40)} fill={TAG.sofa} />
          <path d={rrect(540, 935, 335, 230, 40)} fill={TAG.sofa} />
          <T d={`${rrect(205, 935, 335, 230, 40)} ${rrect(540, 935, 335, 230, 40)}`} s={6} f={f} seed="ws2" />
          <path d={rrect(190, 1140, 700, 100, 28)} fill={TAG.sofa} />
          <T d={`${rrect(190, 1140, 350, 100, 28)} ${rrect(540, 1140, 350, 100, 28)}`} s={7} f={f} seed="ws3" />
          <path d={rrect(150, 1225, 780, 70, 20)} fill={TAG.sofaDunkel} />
          <T d={rrect(150, 1225, 780, 70, 20)} s={8} f={f} seed="ws4" />
          <path d={rrect(100, 1010, 140, 280, 55)} fill={TAG.sofa} />
          <path d={rrect(840, 1010, 140, 280, 55)} fill={TAG.sofa} />
          <T d={`${rrect(100, 1010, 140, 280, 55)} ${rrect(840, 1010, 140, 280, 55)}`} s={9} f={f} seed="ws5" />
          <T d={`M190 1295 L180 ${B} M890 1295 L900 ${B}`} s={11} f={f} seed="ws6" />
          {/* Schattierung in Schraffur am rechten Polster */}
          <T d="M880 1060 L930 1030 M880 1100 L930 1070 M880 1140 L930 1110 M880 1180 L930 1150" s={3} c={TAG.tusche} f={f} seed="ws7" />
        </Svg>
        {children}
      </Tag>
    );
  };

// ---------- 4. Tablet mit unscharfen Kacheln ----------
const KCOL = ['#FF5C8A', '#FFC43D', '#2EC4B6', '#7B61FF', '#FF8C42', '#3DA5FF', '#9BE564', '#FF4D6D', '#F15BB5'];
// Kacheln, die im Wisch-Takt nach oben ziehen (auch für die Pupille nutzbar). wisch: Sekunden pro Wisch.
export const Kacheln: React.FC<{lt: number; w: number; h: number; tempo?: number; wisch?: number; unschaerfe?: number; spalten?: number; seed?: string; o?: number}> =
  ({lt, w, h, tempo = 1, wisch = 0.75, unschaerfe = 8, spalten = 3, seed = 'k', o = 1}) => {
    const gap = w * 0.035;
    const cw = (w - gap * (spalten + 1)) / spalten;
    const ch = cw * 1.3;
    const rowH = ch + gap;
    const u = Math.max(0, lt * tempo / wisch);
    const step = Math.floor(u) + Easing.out(Easing.cubic)(cl((u % 1) * 1.8));
    const off = step * h * 0.62;
    const first = Math.floor(off / rowH) - 1;
    const rows = Math.ceil(h / rowH) + 3;
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#14121C', opacity: o}}>
        <div style={{position: 'absolute', inset: 0, filter: `blur(${unschaerfe}px)`}}>
          {Array.from({length: rows}).map((_, r) => {
            const idx = first + r;
            const y = gap + idx * rowH - off;
            return Array.from({length: spalten}).map((__, c) => {
              const col = KCOL[Math.floor(random(`${seed}${idx}_${c}`) * KCOL.length)];
              const col2 = KCOL[Math.floor(random(`${seed}b${idx}_${c}`) * KCOL.length)];
              return (
                <div key={`${r}_${c}`} style={{position: 'absolute', left: gap + c * (cw + gap), top: y, width: cw, height: ch, borderRadius: cw * 0.12, background: `linear-gradient(160deg, ${col}, ${col2})`}}>
                  <div style={{position: 'absolute', left: '22%', top: '24%', width: '56%', height: '40%', borderRadius: '50%', background: 'rgba(255,255,255,0.55)'}} />
                </div>
              );
            });
          })}
        </div>
      </div>
    );
  };
// Tablet: Phone aus Kit im breiten Format. quer = Landschaft. leuchten 0..1 steuert den Schein nach außen.
export const Tablet: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; lt?: number; tempo?: number; unschaerfe?: number; leuchten?: number; an?: number; style?: React.CSSProperties}> =
  ({x, y, w = 760, h = 540, rot = 0, lt = 0, tempo = 1, unschaerfe = 8, leuchten = 1, an = 1, style}) => (
    <Phone x={x} y={y} w={w} h={h} rot={rot} glow={leuchten * an} style={{borderRadius: Math.min(w, h) * 0.08, border: `${Math.min(w, h) * 0.045}px solid #1E1E24`, ...style}}>
      {/* deckt die Handy-Kerbe aus Phone ab, Tablets haben nur eine Kamera im Rand */}
      <div style={{position: 'absolute', inset: 0, zIndex: 4, background: '#0A0A0D'}}>
        {an > 0 && <Kacheln lt={lt} w={w - Math.min(w, h) * 0.09} h={h - Math.min(w, h) * 0.09} tempo={tempo} unschaerfe={unschaerfe} o={an} />}
      </div>
    </Phone>
  );

// ---------- 5. Spielplatz (Hochformat, für den senkrechten Schwenk) ----------
// Welt ist SPIEL.hoehe hoch. schwenk 0 = oben (Kind auf der Rutsche), 1 = unten (Mutter auf der Bank).
// Positionen gelten in Weltkoordinaten; auf dem Bild liegen sie um schwenk * SPIEL.weg höher.
export const SPIEL = {hoehe: 2640, weg: 720, kind: [445, 785] as [number, number], bank: [770, 2290] as [number, number], bankSitz: 2165, boden: 1445};
export const Spielplatz: React.FC<Omit<Kamera, 'driftY'> & {f?: number; lt?: number; schwenk?: number; children?: React.ReactNode; licht?: React.ReactNode; band?: number}> =
  ({f = 0, lt = 0, schwenk = 0, children, licht, band = 1, ...cam}) => {
    const G = SPIEL.boden;
    const [bx, by] = SPIEL.bank;
    const bs = SPIEL.bankSitz;
    return (
      <Tag {...cam} driftY={-SPIEL.weg * schwenk} fenster={[900, 120]} band={band} licht={licht}
        hinten={<Svg>
          {/* Wolken und Hecke weit hinten */}
          <T d="M120 300 Q150 250 200 270 Q240 220 300 260 Q350 250 340 300 Z" s={5} c={TAG.tuscheWeich} f={f} seed="sw1" />
          <T d="M640 190 Q670 150 720 165 Q760 125 815 160 Q860 160 850 200 Z" s={5} c={TAG.tuscheWeich} f={f} seed="sw2" />
          <path d={`M-200 ${G + 60} L-200 ${G - 90} Q-120 ${G - 160} -40 ${G - 110} Q40 ${G - 190} 140 ${G - 120} Q240 ${G - 170} 330 ${G - 110} Q440 ${G - 180} 560 ${G - 115} Q680 ${G - 175} 790 ${G - 105} Q900 ${G - 170} 1010 ${G - 110} Q1120 ${G - 160} 1280 ${G - 100} L1280 ${G + 60} Z`}
            fill="#C4C59C" />
          <rect x={-300} y={G - 10} width={1700} height={2400} fill={TAG.gras} />
        </Svg>}
        vorne={<Svg>
          {/* Gras ganz vorn, erscheint erst beim Schwenk nach unten */}
          {Array.from({length: 12}).map((_, k) => {
            const x = (k < 8 ? -40 + k * 44 : 1000 + (k - 8) * 40) + random(`sg${k}`) * 20, y = 3000, hgt = 160 + random(`sh${k}`) * 260;
            return <path key={k} d={`M${x - 14} ${y} Q${x + 10} ${y - hgt * 0.6} ${x + 30 * (random(`sr${k}`) - 0.3)} ${y - hgt} Q${x + 6} ${y - hgt * 0.5} ${x + 14} ${y} Z`} fill={TAG.blattDunkel} />;
          })}
          {/* Zweig oben links, ganz nah */}
          {[[-20, 40, 30], [90, 10, 60], [40, 130, 10], [170, 70, 80]].map(([x, y, r], k) => (
            <ellipse key={k} cx={x} cy={y} rx={46} ry={110} fill={TAG.blattDunkel} transform={`rotate(${r} ${x} ${y})`} />
          ))}
        </Svg>}>
        <Svg>
          {/* Baum rechts hinter der Rutsche */}
          <path d={`M935 ${G + 5} L948 880 L978 880 L992 ${G + 5} Z`} fill="#8C6A4C" />
          <T d={`M935 ${G + 5} L948 880 M992 ${G + 5} L978 880 M962 960 L1040 870`} s={8} f={f} seed="sb1" />
          <path d="M760 760 Q720 620 820 560 Q840 440 960 450 Q1060 400 1120 500 Q1210 540 1180 660 Q1220 780 1110 830 Q1030 910 920 860 Q800 880 760 760 Z" fill={TAG.blatt} />
          <T d="M760 760 Q720 620 820 560 Q840 440 960 450 Q1060 400 1120 500 Q1210 540 1180 660 Q1220 780 1110 830 Q1030 910 920 860 Q800 880 761 758" s={8} f={f} seed="sb2" />
          <T d="M850 640 q20 -14 40 0 M980 560 q20 -14 40 0 M1040 720 q20 -14 40 0 M900 780 q20 -14 40 0" s={4} c={TAG.tuscheWeich} f={f} seed="sb3" />
          {/* Rutsche: Leiter, Podest, Bahn */}
          <T d={`M300 ${G} L350 790 M395 ${G} L445 790`} s={10} f={f} seed="sr1" />
          <T d={Array.from({length: 8}).map((_, k) => {
            const y = G - 70 - k * 80, t0 = (G - y) / (G - 790);
            return `M${300 + 50 * t0} ${y} L${395 + 50 * t0} ${y}`;
          }).join(' ')} s={6} f={f} seed="sr2" />
          <T d={`M545 ${G} L545 800`} s={10} f={f} seed="sr3" />
          <path d={rrect(335, 785, 220, 26, 6)} fill={TAG.holz} />
          <T d={rrect(335, 785, 220, 26, 6)} s={7} f={f} seed="sr4" />
          <T d="M340 785 L340 690 M550 785 L550 690 M335 692 L555 692" s={8} f={f} seed="sr5" />
          <path d="M545 790 C700 810 790 1330 990 1385 L1000 1440 C760 1410 690 880 545 850 Z" fill={TAG.rutsche} />
          <T d="M545 790 C700 810 790 1330 990 1385 L1000 1440 C760 1410 690 880 545 850" s={8} f={f} seed="sr6" />
          <T d="M560 815 C700 840 770 1340 985 1405" s={4} c="#F6C2A8" f={f} seed="sr7" />
          <T d={`M980 1430 L980 ${G}`} s={9} f={f} seed="sr8" />
          {/* Bank vorn (näher, größer) */}
          <ellipse cx={bx} cy={by + 8} rx={300} ry={26} fill="rgba(60,50,30,0.18)" />
          <path d={rrect(bx - 280, bs - 150, 560, 46, 8)} fill={TAG.holz} />
          <path d={rrect(bx - 280, bs - 92, 560, 46, 8)} fill={TAG.holz} />
          <T d={`${rrect(bx - 280, bs - 150, 560, 46, 8)} ${rrect(bx - 280, bs - 92, 560, 46, 8)}`} s={7} f={f} seed="sk1" />
          <path d={rrect(bx - 300, bs, 600, 40, 8)} fill={TAG.holzDunkel} />
          <T d={rrect(bx - 300, bs, 600, 40, 8)} s={8} f={f} seed="sk2" />
          <T d={`M${bx - 240} ${bs - 150} L${bx - 250} ${by} M${bx + 240} ${bs - 150} L${bx + 250} ${by} M${bx - 250} ${by} L${bx - 200} ${by} M${bx + 250} ${by} L${bx + 200} ${by}`} s={12} f={f} seed="sk3" />
          {/* Grasbüschel in der Mitte */}
          {Array.from({length: 9}).map((_, k) => {
            const x = 60 + random(`gx${k}`) * 960, y = G + 120 + random(`gy${k}`) * 900;
            return <T key={k} d={`M${x - 16} ${y} L${x - 8} ${y - 26} M${x} ${y} L${x + 2} ${y - 34} M${x + 14} ${y} L${x + 20} ${y - 24}`} s={4} c={TAG.tuscheWeich} f={f} seed={`gb${k}`} />;
          })}
        </Svg>
        {children}
      </Tag>
    );
  };

// ---------- 6. Esstisch in Draufsicht ----------
export type Teller = {x: number; y: number; r: number; essen: 'nudeln' | 'erbsen' | 'beides'};
export const ESSTISCH = {
  teller: [{x: 255, y: 1360, r: 200, essen: 'nudeln'}, {x: 650, y: 560, r: 165, essen: 'beides'}] as Teller[],
  handy: [540, 1100] as [number, number],
};
const Nudeln: React.FC<{x: number; y: number; r: number; seed: string}> = ({x, y, r, seed}) => (
  <g strokeLinecap="round" fill="none">
    {Array.from({length: 16}).map((_, k) => {
      const a = random(`${seed}a${k}`) * Math.PI * 2, d = Math.sqrt(random(`${seed}d${k}`)) * r * 0.45;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, b = random(`${seed}b${k}`) * Math.PI;
      const dx = Math.cos(b) * r * 0.16, dy = Math.sin(b) * r * 0.16;
      const p = `M${px - dx} ${py - dy} Q${px + dy * 0.8} ${py - dx * 0.8} ${px + dx} ${py + dy}`;
      return <g key={k}><path d={p} stroke="#B98A2E" strokeWidth={r * 0.085} /><path d={p} stroke="#F0CC6C" strokeWidth={r * 0.05} /></g>;
    })}
  </g>
);
const Erbsen: React.FC<{x: number; y: number; r: number; seed: string; n?: number}> = ({x, y, r, seed, n = 11}) => (
  <g>
    {Array.from({length: n}).map((_, k) => {
      const a = random(`${seed}e${k}`) * Math.PI * 2, d = Math.sqrt(random(`${seed}f${k}`)) * r * 0.4;
      return <Erbse key={k} x={x + Math.cos(a) * d} y={y + Math.sin(a) * d} r={r * 0.075} />;
    })}
  </g>
);
const Erbse: React.FC<{x: number; y: number; r: number; dreh?: number}> = ({x, y, r, dreh = 0}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#7FAE4F" stroke={TAG.tusche} strokeWidth={Math.max(2, r * 0.22)} />
    <circle cx={x - r * 0.35 * Math.cos(dreh)} cy={y - r * 0.35 * Math.sin(dreh + 0.8)} r={r * 0.28} fill="#C9E39A" />
  </g>
);
// handyAn 0..1 Bildschirm leuchtet, vibriert 0..1 Zittern mit Strichen, erbse 0..1 rollende Erbse (null = keine)
export const Esstisch: React.FC<Kamera & {f?: number; lt?: number; teller?: Teller[]; handy?: [number, number] | null; handyRot?: number; handyAn?: number; vibriert?: number; erbse?: number | null; children?: React.ReactNode; band?: number}> =
  ({f = 0, lt = 0, teller = ESSTISCH.teller, handy = ESSTISCH.handy, handyRot = -6, handyAn = 1, vibriert = 0, erbse = null, children, band = 1, ...cam}) => {
    const jx = vibriert * noise2D('vx', lt * 40, 0) * 7, jy = vibriert * noise2D('vy', 0, lt * 40) * 5;
    const ep = erbse ?? 0;
    const ex = 760 + 190 * ep, ey = 690 + 470 * Easing.out(Easing.quad)(ep);
    return (
      <Tag {...cam} fenster={null} korn={0.8} band={band}
        grund={`linear-gradient(90deg, ${TAG.holz} 0%, #DDBD93 50%, ${TAG.holz} 100%)`}
        hinten={<Svg>
          {Array.from({length: 8}).map((_, k) => (
            <T key={k} d={`M${-60 + k * 175} -40 Q${-40 + k * 175} 900 ${-70 + k * 175} 1960`} s={4} c={TAG.holzDunkel} f={f} seed={`eh${k}`} />
          ))}
          {Array.from({length: 10}).map((_, k) => {
            const x = random(`em${k}`) * 1080, y = random(`en${k}`) * 1800;
            return <T key={k} d={`M${x} ${y} q12 60 0 120 q-10 40 4 80`} s={3} c={TAG.holzDunkel} f={f} seed={`eg${k}`} />;
          })}
        </Svg>}
        licht={<>
          {/* Lichtkreis der Hängelampe, außen dunkler */}
          <AbsoluteFill style={{mixBlendMode: 'multiply', background: 'radial-gradient(circle 760px at 540px 980px, rgba(255,255,255,0) 40%, rgba(70,40,20,0.55) 100%)'}} />
          <LampenGlow x={540} y={980} r={720} o={0.35} />
          {handy && handyAn > 0 && <Bildschirmlicht x={handy[0] + jx} y={handy[1] + jy} r={330} o={handyAn} lt={lt} />}
        </>}>
        <Svg>
          {teller.map((t, k) => (
            <g key={k}>
              <circle cx={t.x + 14} cy={t.y + 18} r={t.r} fill="rgba(60,35,15,0.25)" />
              <circle cx={t.x} cy={t.y} r={t.r} fill="#FBF7EF" />
              <T d={kreis(t.x, t.y, t.r)} s={8} f={f} seed={`et${k}`} />
              <T d={kreis(t.x, t.y, t.r * 0.72)} s={3.5} c={TAG.tuscheWeich} f={f} seed={`eu${k}`} />
              {(t.essen === 'nudeln' || t.essen === 'beides') && <Nudeln x={t.x - (t.essen === 'beides' ? t.r * 0.12 : 0)} y={t.y} r={t.r} seed={`n${k}`} />}
              {(t.essen === 'erbsen' || t.essen === 'beides') && <Erbsen x={t.x + (t.essen === 'beides' ? t.r * 0.22 : 0)} y={t.y + (t.essen === 'beides' ? t.r * 0.15 : 0)} r={t.r} seed={`e${k}`} n={t.essen === 'beides' ? 7 : 12} />}
              {/* Gabel rechts neben dem Teller */}
              <g transform={`translate(${t.x + (k ? 1 : -1) * (t.r + 40)} ${t.y}) rotate(${k ? 8 : -6})`}>
                <path d={`M-7 ${-t.r * 0.15} L-7 ${t.r * 0.8} Q0 ${t.r * 0.9} 7 ${t.r * 0.8} L7 ${-t.r * 0.15} Z`} fill="#CFCBC3" />
                <path d={`M-16 ${-t.r * 0.62} L-16 ${-t.r * 0.32} Q0 ${-t.r * 0.1} 16 ${-t.r * 0.32} L16 ${-t.r * 0.62}`} fill="#CFCBC3" />
                <T d={`M-7 ${-t.r * 0.15} L-7 ${t.r * 0.8} Q0 ${t.r * 0.9} 7 ${t.r * 0.8} L7 ${-t.r * 0.15} M-16 ${-t.r * 0.62} L-16 ${-t.r * 0.32} Q0 ${-t.r * 0.1} 16 ${-t.r * 0.32} L16 ${-t.r * 0.62} M-5 ${-t.r * 0.62} L-5 ${-t.r * 0.3} M5 ${-t.r * 0.62} L5 ${-t.r * 0.3}`} s={4} f={f} seed={`ef${k}`} />
              </g>
            </g>
          ))}
          {handy && (
            <g transform={`translate(${handy[0] + jx} ${handy[1] + jy}) rotate(${handyRot})`}>
              <rect x={-68} y={-128} width={150} height={290} rx={24} fill="rgba(40,20,10,0.35)" />
              <rect x={-75} y={-145} width={150} height={290} rx={24} fill="#1B1B20" />
              <rect x={-64} y={-134} width={128} height={268} rx={16} fill={handyAn > 0 ? '#9CC2FF' : '#0E0E12'} />
              {handyAn > 0 && <g opacity={handyAn}>
                <rect x={-64} y={-134} width={128} height={268} rx={16} fill="url(#kwScreen)" />
                <rect x={-50} y={-60} width={100} height={34} rx={9} fill="rgba(255,255,255,0.9)" />
                <rect x={-50} y={-16} width={70} height={10} rx={5} fill="rgba(255,255,255,0.6)" />
              </g>}
              {vibriert > 0.05 && <g opacity={vibriert}>
                <T d="M-100 -60 q-14 30 0 60 M-122 -80 q-22 50 0 100 M100 -60 q14 30 0 60 M122 -80 q22 50 0 100" s={6} f={f} seed="ev" />
              </g>}
            </g>
          )}
          <defs><linearGradient id="kwScreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7FB0FF" /><stop offset="100%" stopColor="#3F6FD8" /></linearGradient></defs>
          {erbse !== null && <g>
            <circle cx={ex + 6} cy={ey + 8} r={14} fill="rgba(60,35,15,0.3)" />
            <Erbse x={ex} y={ey} r={14} dreh={ep * 14} />
          </g>}
        </Svg>
        {children}
      </Tag>
    );
  };

// ---------- 7. Labor: helle Wand, Kante eines Hochstuhls ----------
// Hochstuhl frontal; y = Oberkante des Tabletts. teil 'hinten' (Lehne) kommt vor das Baby, 'vorne' (Tablett, Beine) danach.
export const Hochstuhl: React.FC<{x?: number; y?: number; s?: number; teil: 'hinten' | 'vorne'; f?: number}> = ({x = 540, y = 1220, s = 1, teil, f = 0}) => (
  <Svg>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {teil === 'hinten' ? <>
        <path d={rrect(-215, -640, 430, 660, 150)} fill={TAG.plastik} />
        <T d={rrect(-215, -640, 430, 660, 150)} s={9} f={f} seed="hh1" />
        <path d={rrect(-170, -590, 340, 600, 120)} fill={TAG.polster} />
        <T d={rrect(-170, -590, 340, 600, 120)} s={4} c={TAG.tuscheWeich} f={f} seed="hh2" />
      </> : <>
        <T d="M-250 60 L-390 760 M250 60 L390 760 M-180 60 L-240 760 M180 60 L240 760" s={12} f={f} seed="hv1" />
        <path d={rrect(-340, -20, 680, 84, 34)} fill={TAG.plastik} />
        <T d={rrect(-340, -20, 680, 84, 34)} s={10} f={f} seed="hv2" />
        <T d="M-300 8 L300 8" s={4} c={TAG.tuscheWeich} f={f} seed="hv3" />
      </>}
    </g>
  </Svg>
);
export const Labor: React.FC<Kamera & {f?: number; lt?: number; stuhl?: {x?: number; y?: number; s?: number} | null; baby?: React.ReactNode; children?: React.ReactNode; licht?: React.ReactNode; band?: number}> =
  ({f = 0, stuhl = {}, baby, children, licht, band = 1, ...cam}) => (
    <Tag {...cam} fenster={[540, 200]} band={band} licht={licht}
      grund={`radial-gradient(ellipse 90% 60% at 50% 30%, #F7F6F2 0%, ${TAG.laborWand} 55%, #D8D5CD 100%)`}
      hinten={<Svg>
        {/* Raumecke rechts, Fußleiste, Steckdose: mehr steht nicht im Raum */}
        <T d="M880 -40 L880 1470" s={5} c={TAG.tuscheWeich} f={f} seed="lw1" />
        <path d="M-300 1480 L880 1480 L1400 1620 L1400 2100 L-300 2100 Z" fill="#DCD8CE" />
        <T d="M-300 1480 L880 1480 L1400 1620" s={8} f={f} seed="lw2" />
        <T d="M-300 1450 L880 1450 L1400 1588" s={4} c={TAG.tuscheWeich} f={f} seed="lw3" />
        <path d={rrect(150, 1330, 70, 70, 10)} fill="#F8F7F3" />
        <T d={`${rrect(150, 1330, 70, 70, 10)} M175 1355 L175 1372 M195 1355 L195 1372`} s={4} c={TAG.tuscheWeich} f={f} seed="lw4" />
      </Svg>}>
      {stuhl && <Hochstuhl {...stuhl} teil="hinten" f={f} />}
      {baby}
      {stuhl && <Hochstuhl {...stuhl} teil="vorne" f={f} />}
      {children}
    </Tag>
  );

// Kamerasucher: Ecken (enden oberhalb y 1700), blinkender REC-Punkt, Laufzeit. zeit in Sekunden (Standard lt).
export const Sucher: React.FC<{lt: number; zeit?: number; o?: number; farbe?: string; oben?: number; unten?: number; rand?: number}> =
  ({lt, zeit, o = 1, farbe = C.white, oben = 200, unten = 1680, rand = 64}) => {
    const z = Math.max(0, zeit ?? lt);
    const mm = Math.floor(z / 60), ss = Math.floor(z % 60), fr = Math.floor((z % 1) * 30);
    const tc = `00:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
    const an = Math.floor(lt * 1.6) % 2 === 0;
    const L = 120, s = 10;
    const x0 = rand, x1 = W - rand;
    const sh = 'drop-shadow(0 0 3px rgba(0,0,0,0.75)) drop-shadow(0 2px 10px rgba(0,0,0,0.35))';
    return (
      <AbsoluteFill style={{opacity: o, pointerEvents: 'none'}}>
        <svg style={{position: 'absolute', inset: 0, filter: sh}} width={W} height={H}>
          <path d={`M${x0} ${oben + L} L${x0} ${oben} L${x0 + L} ${oben} M${x1 - L} ${oben} L${x1} ${oben} L${x1} ${oben + L} M${x0} ${unten - L} L${x0} ${unten} L${x0 + L} ${unten} M${x1 - L} ${unten} L${x1} ${unten} L${x1} ${unten - L}`}
            fill="none" stroke={farbe} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M540 ${(oben + unten) / 2 - 26} L540 ${(oben + unten) / 2 + 26} M514 ${(oben + unten) / 2} L566 ${(oben + unten) / 2}`} stroke={farbe} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
          {/* Akku unten rechts */}
          <rect x={x1 - 150} y={unten - 74} width={74} height={34} rx={6} fill="none" stroke={farbe} strokeWidth={4} />
          <rect x={x1 - 76} y={unten - 64} width={7} height={14} rx={2} fill={farbe} />
          <rect x={x1 - 144} y={unten - 68} width={46} height={22} rx={3} fill={farbe} />
        </svg>
        <div style={{position: 'absolute', left: x0 + 44, top: oben + 40, display: 'flex', alignItems: 'center', gap: 16, filter: sh}}>
          <div style={{width: 34, height: 34, borderRadius: 17, background: C.red, opacity: an ? 1 : 0.15, boxShadow: an ? `0 0 18px ${C.red}` : 'none'}} />
          <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 46, color: farbe, letterSpacing: 2}}>REC</span>
        </div>
        <div style={{position: 'absolute', left: x0 + 44, top: oben + 100, fontFamily: F.sans, fontWeight: 700, fontSize: 36, color: farbe, fontVariantNumeric: 'tabular-nums', letterSpacing: 1, filter: sh}}>{tc}</div>
      </AbsoluteFill>
    );
  };

// ---------- 8. Stoppuhr in Tusche ----------
// fortschritt 0 = 2:00, 1 = 0:00. klick 0..1 drückt den Knopf. Mitte (x, y), size = Breite.
export const Stoppuhr: React.FC<{x?: number; y?: number; size?: number; fortschritt: number; dauer?: number; klick?: number; f?: number; farbe?: string; o?: number}> =
  ({x = 820, y = 380, size = 250, fortschritt, dauer = 120, klick = 0, f = 0, farbe = C.red, o = 1}) => {
    const p = cl(fortschritt);
    const rest = Math.ceil(dauer * (1 - p) - 1e-6);
    const txt = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`;
    const R = 70, U = 2 * Math.PI * R;
    const k = klick * 7;
    return (
      <svg style={{position: 'absolute', left: x - size / 2, top: y - size * 0.6, overflow: 'visible', opacity: o}} width={size} height={size * 1.15} viewBox="0 0 200 230">
        <g style={{filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.35))'}}>
          {/* Krone mit Knopf */}
          <rect x={84} y={12 + k} width={32} height={18} rx={5} fill={TAG.papierHell} />
          <rect x={92} y={28} width={16} height={16} fill={TAG.papierHell} />
          <T d={`M84 ${30 + k} L84 ${12 + k} L116 ${12 + k} L116 ${30 + k} M92 44 L92 30 M108 30 L108 44`} s={6} f={f} seed="su1" />
          <g transform="rotate(42 100 135)"><rect x={92} y={34} width={16} height={18} rx={4} fill={TAG.papierHell} /><T d="M92 52 L92 34 L108 34 L108 52" s={5} f={f} seed="su2" /></g>
          <circle cx={100} cy={135} r={88} fill={TAG.papierHell} />
          <T d={kreis(100, 135, 88)} s={10} f={f} seed="su3" />
          {/* Ring: Spur und Rest */}
          <circle cx={100} cy={135} r={R} fill="none" stroke="rgba(33,27,22,0.12)" strokeWidth={14} />
          <circle cx={100} cy={135} r={R} fill="none" stroke={farbe} strokeWidth={14} strokeLinecap="round"
            strokeDasharray={`${U * (1 - p)} ${U}`} transform="rotate(-90 100 135)" opacity={p >= 1 ? 0 : 1} />
          {Array.from({length: 12}).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1={100 + Math.sin(a) * 79} y1={135 - Math.cos(a) * 79} x2={100 + Math.sin(a) * (i % 3 === 0 ? 85 : 83)} y2={135 - Math.cos(a) * (i % 3 === 0 ? 85 : 83)} stroke={TAG.tusche} strokeWidth={i % 3 === 0 ? 4 : 2} strokeLinecap="round" />;
          })}
          <text x={100} y={151} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={44} fill={TAG.tusche} style={{fontVariantNumeric: 'tabular-nums'}} letterSpacing={-1}>{txt}</text>
        </g>
      </svg>
    );
  };

// ---------- 9. Bildschirmzeit-Anzeige (gezeichnet, kein Nachbau einer Systemoberfläche) ----------
// fortschritt 0..1: Balken "Gestern" wächst (bis 0.6), das Zählwerk rollt und landet bei 1 auf "?:??".
const Walze: React.FC<{p: number; n: number; size: number; end?: string}> = ({p, n, size, end = '?'}) => {
  const lh = size * 1.0;
  const chars = Array.from({length: n}).map((_, i) => String(i % 10)).concat(end);
  const pos = ease(cl(p)) * n;
  const speed = Math.abs(Math.sin(Math.PI * cl(p)));
  return (
    <div style={{height: lh, overflow: 'hidden', display: 'inline-block', width: size * 0.6, position: 'relative'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: -pos * lh, filter: `blur(${speed * size * 0.025}px)`}}>
        {chars.map((c, i) => <div key={i} style={{height: lh, lineHeight: `${lh}px`, textAlign: 'center'}}>{c}</div>)}
      </div>
    </div>
  );
};
export const BildschirmzeitAnzeige: React.FC<{fortschritt: number; w?: number; h?: number; balken?: number[]; gestern?: number; akzent?: string}> =
  ({fortschritt, w = 560, h = 1100, balken = [0.42, 0.6, 0.36, 0.7, 0.52, 1.18, 0.22], gestern = 5, akzent = C.red}) => {
    const k = w / 560;
    const p = cl(fortschritt);
    const tage = ['M', 'D', 'M', 'D', 'F', 'S', 'S'];
    const top = 520 * k, ch = 300 * k, bw = 46 * k, gap = (460 * k - 7 * bw) / 6;
    const num = 190 * k;
    return (
      <div style={{position: 'absolute', inset: 0, background: '#F5F3EE', fontFamily: F.sans, color: TAG.tusche}}>
        <div style={{position: 'absolute', left: 50 * k, top: 90 * k, fontSize: 46 * k, fontWeight: 850, letterSpacing: -1}}>Bildschirmzeit</div>
        <div style={{position: 'absolute', left: 50 * k, top: 170 * k, fontSize: 36 * k, fontWeight: 800, color: akzent}}>Gestern</div>
        <div style={{position: 'absolute', left: 40 * k, top: 215 * k, fontSize: num, fontWeight: 900, letterSpacing: -4 * k, display: 'flex', fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>
          <Walze p={p / 0.75} n={13} size={num} />
          <div style={{width: num * 0.28, textAlign: 'center', lineHeight: `${num}px`}}>:</div>
          <Walze p={(p - 0.05) / 0.85} n={21} size={num} />
          <Walze p={(p - 0.1) / 0.9} n={31} size={num} />
        </div>
        {/* Wochenbalken */}
        <svg style={{position: 'absolute', left: 50 * k, top: top, overflow: 'visible'}} width={460 * k} height={ch + 60 * k}>
          {[0, 0.5, 1].map((g) => <line key={g} x1={0} x2={460 * k} y1={ch * (1 - g)} y2={ch * (1 - g)} stroke="rgba(33,27,22,0.15)" strokeWidth={2 * k} strokeDasharray={g === 0 ? undefined : `${8 * k} ${8 * k}`} />)}
          {balken.map((v, i) => {
            const g = i === gestern;
            const val = g ? v * ease(cl(p / 0.6)) : v;
            const bh = Math.max(4 * k, ch * val);
            return (
              <g key={i}>
                <rect x={i * (bw + gap)} y={ch - bh} width={bw} height={bh} rx={8 * k} fill={g ? akzent : i === 6 ? '#C9C3B8' : '#6E9BE8'} />
                <text x={i * (bw + gap) + bw / 2} y={ch + 44 * k} textAnchor="middle" fontSize={30 * k} fontWeight={g ? 900 : 600} fill={g ? akzent : '#8A8178'} fontFamily={F.sans}>{tage[i]}</text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };
// Fertig im Handy (Phone aus Kit)
export const BildschirmzeitHandy: React.FC<{x?: number; y?: number; w?: number; h?: number; rot?: number; fortschritt: number; glow?: number}> =
  ({x = 540, y = 900, w = 560, h = 1100, rot = 0, fortschritt, glow = 0.6}) => (
    <Phone x={x} y={y} w={w} h={h} rot={rot} glow={glow}>
      <BildschirmzeitAnzeige fortschritt={fortschritt} w={w * 0.95} h={h * 0.95} />
    </Phone>
  );
