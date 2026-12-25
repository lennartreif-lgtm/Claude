import rough from 'roughjs';
import {DOODLES} from '../assets/doodles/doodles';
import React from 'react';
import {AbsoluteFill, interpolate, spring, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, F} from '../theme';

// Baukasten für den Kanalstil (seit Paket 28). Bausteine aus Paket 26 plus die festen Stilmittel:
// Gold-Klammer beim Punch-in, handgeschriebene Randnotiz mit Kritzelpfeil, Linien-Boil (siehe Boil),
// Taube als wiederkehrende Figur.

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const lerp = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, Math.max(b, a + 0.01)], [from, to], {...clamp, easing: e});
export const sp = (t: number, at: number, cfg = {damping: 13, stiffness: 190, mass: 0.8}) =>
  spring({frame: Math.round((t - at) * 30), fps: 30, config: cfg});

export const Txt: React.FC<{size: number; color?: string; serif?: boolean; hand?: boolean; weight?: number; style?: React.CSSProperties; children: React.ReactNode}> =
  ({size, color = C.white, serif, hand, weight = 850, style, children}) => (
    <div style={{fontFamily: hand ? F.hand : serif ? F.serif : F.sans, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif || hand ? 700 : weight, fontSize: size,
      lineHeight: 1.04, color, textAlign: 'center', letterSpacing: serif || hand ? 0 : -1.5, textShadow: '0 6px 34px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,0.9)', ...style}}>{children}</div>
  );
export const Abs: React.FC<{x?: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = 540, y, w = 980, children, style}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>{children}</div>
);
export const Slam: React.FC<{lt: number; at: number; from?: number; children: React.ReactNode}> = ({lt, at, from = 2.2, children}) => {
  if (lt < at - 0.02) return null;
  const p = sp(lt, at, {damping: 12, stiffness: 230, mass: 0.7});
  return <div style={{transform: `scale(${interpolate(p, [0, 1], [from, 1])})`, opacity: interpolate(p, [0, 0.25], [0, 1], clamp),
    filter: `blur(${Math.max(0, (1 - p) * 14)}px)`}}>{children}</div>;
};
export const Rise: React.FC<{lt: number; at: number; children: React.ReactNode}> = ({lt, at, children}) => {
  if (lt < at - 0.02) return null;
  const p = sp(lt, at, {damping: 16, stiffness: 150, mass: 0.9});
  return <div style={{transform: `translateY(${(1 - p) * 70}px)`, opacity: interpolate(p, [0, 0.4], [0, 1], clamp), filter: `blur(${(1 - p) * 9}px)`}}>{children}</div>;
};
export const Pop: React.FC<{lt: number; at: number; children: React.ReactNode}> = ({lt, at, children}) => {
  if (lt < at - 0.02) return null;
  const p = sp(lt, at, {damping: 9, stiffness: 260, mass: 0.6});
  return <div style={{transform: `scale(${p})`, opacity: Math.min(1, p * 3)}}>{children}</div>;
};
// Text fährt aus einer unsichtbaren Kante hoch
export const Reveal: React.FC<{lt: number; at: number; children: React.ReactNode}> = ({lt, at, children}) => {
  if (lt < at - 0.02) return null;
  const p = Easing.out(Easing.exp)(Math.min(1, Math.max(0, (lt - at) / 0.45)));
  return <div style={{overflow: 'hidden', paddingBottom: 12}}><div style={{transform: `translateY(${(1 - p) * 110}%)`}}>{children}</div></div>;
};
// Textmarker wischt hinter ein Wort
export const Marker: React.FC<{lt: number; at: number; color?: string; ink?: string; children: React.ReactNode}> = ({lt, at, color = C.gold, ink = C.bg, children}) => {
  const p = lerp(lt, at, at + 0.3, 0, 1, Easing.out(Easing.cubic));
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '0 14px', whiteSpace: 'nowrap'}}>
      <span>{children}</span>
      <span style={{position: 'absolute', inset: 0, padding: '0 14px', background: color, color: ink, borderRadius: 8, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, textShadow: 'none'}}>{children}</span>
    </span>
  );
};
// Buchstaben zittern einzeln
export const Stutter: React.FC<{text: string; lt: number; size: number; color?: string; amp?: number}> = ({text, lt, size, color = C.white, amp = 10}) => (
  <div style={{display: 'flex', justifyContent: 'center'}}>
    {text.split('').map((ch, k) => (
      <span key={k} style={{fontFamily: F.sans, fontWeight: 900, fontSize: size, color, display: 'inline-block', whiteSpace: 'pre',
        transform: `translate(${noise2D('sx' + k, lt * 9, k) * amp}px, ${noise2D('sy' + k, k, lt * 9) * amp}px) rotate(${noise2D('sr' + k, lt * 5, k) * amp * 0.6}deg)`,
        textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{ch}</span>
    ))}
  </div>
);
export const Glow: React.FC<{x: number; y: number; r: number; color?: string; o?: number}> = ({x, y, r, color = C.gold, o = 0.16}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r,
    background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, opacity: o}} />
);
export const Floor: React.FC<{y?: number; o?: number}> = ({y = 1420, o = 0.35}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 4, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, opacity: o}} />
);
export const TopFade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0.9) 0%, rgba(14,14,17,0) 30%)'}} />;
export const Layer: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <AbsoluteFill style={{background: C.bg, ...style}}>{children}</AbsoluteFill>
);
export const DrawOn: React.FC<{d: string; p: number; color?: string; w?: number; len?: number; fill?: string}> = ({d, p, color = C.gold, w = 6, len = 3000, fill = 'none'}) => (
  <path d={d} fill={fill} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
);

// ---------- Signatur 1: Gold-Klammer. Vier Ecken schnappen um einen Begriff ----------
export const Klammer: React.FC<{lt: number; at: number; color?: string; pad?: number; children: React.ReactNode}> = ({lt, at, color = C.gold, pad = 26, children}) => {
  const p = lt < at ? 0 : sp(lt, at, {damping: 11, stiffness: 320, mass: 0.5});
  const off = (1 - p) * 70;
  const corner = (k: number): React.CSSProperties => {
    const r = k % 2 === 1, b = k > 1;
    return {position: 'absolute', width: 54, height: 54, opacity: Math.min(1, p * 2),
      [r ? 'right' : 'left']: -pad - off, [b ? 'bottom' : 'top']: -pad * 0.6 - off,
      [`border${b ? 'Bottom' : 'Top'}`]: `9px solid ${color}`, [`border${r ? 'Right' : 'Left'}`]: `9px solid ${color}`,
      [`border${b ? 'Bottom' : 'Top'}${r ? 'Right' : 'Left'}Radius`]: 6, filter: `drop-shadow(0 0 12px ${color})`};
  };
  return (
    <div style={{position: 'relative', display: 'inline-block'}}>
      {children}
      {[0, 1, 2, 3].map((k) => <div key={k} style={corner(k)} />)}
    </div>
  );
};

// ---------- Signatur 2: Randnotiz in Handschrift mit Kritzelpfeil ----------
// Pfeil zeigt von (x, y) nach (tx, ty), Text steht am Pfeilanfang
export const Notiz: React.FC<{lt: number; at: number; x: number; y: number; tx: number; ty: number; text: string; color?: string; size?: number; rot?: number; anchor?: 'l' | 'r' | 'c'}> =
  ({lt, at, x, y, tx, ty, text, color = C.red, size = 66, rot = -6, anchor = 'c'}) => {
    if (lt < at - 0.02) return null;
    const pa = lerp(lt, at + 0.12, at + 0.45, 0, 1, Easing.out(Easing.cubic));
    const pt = lerp(lt, at, at + 0.25, 0, 1, Easing.out(Easing.cubic));
    // leicht gebogener Pfeil, Biegung je nach Richtung
    const mx = (x + tx) / 2 + (ty - y) * 0.25, my = (y + ty) / 2 - (tx - x) * 0.25;
    const ang = Math.atan2(ty - my, tx - mx);
    const hl = 34;
    const h1 = `M${tx - hl * Math.cos(ang - 0.5)} ${ty - hl * Math.sin(ang - 0.5)} L${tx} ${ty} L${tx - hl * Math.cos(ang + 0.5)} ${ty - hl * Math.sin(ang + 0.5)}`;
    const shift = anchor === 'l' ? '0%' : anchor === 'r' ? '-100%' : '-50%';
    return (
      <>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}} width={1080} height={1920}>
          <DrawOn d={`M${x} ${y} Q${mx} ${my} ${tx} ${ty}`} p={pa} color={color} w={7} len={1400} />
          {pa > 0.95 && <path d={h1} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
        <div style={{position: 'absolute', left: x, top: y, transform: `translate(${shift}, -105%) rotate(${rot}deg)`, clipPath: `inset(-20% ${(1 - pt) * 100}% -20% -5%)`,
          fontFamily: F.hand, fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap', textShadow: '0 3px 14px rgba(0,0,0,0.9)'}}>{text}</div>
      </>
    );
  };

// ---------- Figuren ----------
export type Face = 'none' | 'smile' | 'flat' | 'sad' | 'scared' | 'happy' | 'closed';
export const FACES: Record<Face, string> = {
  none: '', smile: 'M80 72 Q100 90 120 72', happy: 'M78 68 Q100 98 122 68 Z', flat: 'M84 78 L116 78',
  sad: 'M82 86 Q100 68 118 86', scared: 'M88 82 Q100 70 112 82 Q100 92 88 82', closed: 'M82 76 Q100 86 118 76',
};
export type Arm = 'down' | 'point' | 'up' | 'phone' | 'phone2' | 'walk' | 'wave' | 'tap';
export const ARMS: Record<Arm, string> = {
  down: 'M100 140 L58 235 M100 140 L142 235',
  point: 'M100 140 L58 235 M100 140 L196 118',
  up: 'M100 140 L45 55 M100 140 L155 55',
  phone: 'M100 140 L58 235 M100 140 L150 160 L158 86',
  phone2: 'M100 140 L130 190 L150 150 M100 140 L150 160 L158 96',
  walk: 'M100 140 L70 230 M100 140 L135 225',
  wave: 'M100 140 L58 235 M100 140 L170 90 L190 20',
  tap: 'M100 140 L58 235 M100 140 L160 175 L176 128',
};
// Strichfigur, Füße bei (x, y), Höhe 400 * s. taube = Taubenkopf statt Kopf.
export const Fig: React.FC<{x: number; y: number; s?: number; color?: string; arm?: Arm; flip?: boolean; rot?: number; o?: number; step?: number; face?: Face;
  sit?: boolean; glow?: number; taube?: number; style?: React.CSSProperties}> =
  ({x, y, s = 1, color = C.white, arm = 'down', flip, rot = 0, o = 1, step, face = 'none', sit, glow = 0, taube = 0, style}) => {
    const k = step === undefined ? 0 : Math.sin(step) * 24;
    const legs = sit ? 'M100 260 L165 262 L165 385 M100 260 L150 280 L150 385' : `M100 260 L${62 + k} 385 M100 260 L${138 - k} 385`;
    const phoneArm = arm === 'phone' || arm === 'phone2' || arm === 'tap';
    return (
      <svg style={{position: 'absolute', left: x - 100 * s, top: y - 400 * s, overflow: 'visible', opacity: o,
        transform: `scaleX(${flip ? -1 : 1}) rotate(${rot}deg)`, transformOrigin: '50% 100%', ...style}} width={200 * s} height={400 * s} viewBox="0 0 200 400">
        {glow > 0 && <circle cx={130} cy={80} r={110} fill="url(#kitPhoneGlow)" opacity={glow} />}
        <g fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
          {taube < 1 && <circle cx={100} cy={60} r={42} opacity={1 - taube} />}
          <path d={`M100 102 L100 260 ${legs} ${ARMS[arm]}`} />
        </g>
        {phoneArm && <rect x={arm === 'tap' ? 160 : 140} y={arm === 'tap' ? 96 : arm === 'phone2' ? 44 : 34} width={36} height={60} rx={7} fill={glow > 0 ? '#BFD7FF' : C.bg} stroke={color} strokeWidth={6}
          transform={arm === 'tap' ? 'rotate(20 178 126)' : undefined} />}
        {face !== 'none' && taube < 1 && (
          <g fill={face === 'happy' ? color : 'none'} stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={1 - taube}>
            {face === 'closed' ? <path d="M78 54 q8 6 16 0 M106 54 q8 6 16 0" /> : <>
              <circle cx={86} cy={54} r={face === 'scared' ? 6 : 4} fill={color} />
              <circle cx={114} cy={54} r={face === 'scared' ? 6 : 4} fill={color} /></>}
            <path d={FACES[face]} />
          </g>
        )}
        {taube > 0 && (
          <g transform={`translate(100 66) scale(${0.6 + 0.4 * taube}) translate(-100 -66)`} opacity={taube}>
            <TaubenKopf cx={100} cy={60} />
          </g>
        )}
      </svg>
    );
  };

// Taubenkopf (Blick nach rechts), Mitte (cx, cy)
const TaubenKopf: React.FC<{cx: number; cy: number; puff?: number}> = ({cx, cy, puff = 0}) => (
  <g>
    <path d={`M${cx - 30} ${cy + 70} Q${cx - 44} ${cy + 20} ${cx - 26} ${cy - 10} L${cx + 22} ${cy - 10} Q${cx + 36} ${cy + 30} ${cx + 18} ${cy + 72}`}
      fill="#30303A" stroke={C.white} strokeWidth={9} strokeLinejoin="round" />
    <path d={`M${cx - 34} ${cy + 40 - puff * 4} Q${cx - 4} ${cy + 58 + puff * 8} ${cx + 30} ${cy + 36 - puff * 4}`} fill="none" stroke="#4FB89A" strokeWidth={12 + puff * 6} strokeLinecap="round" opacity={0.85} />
    <path d={`M${cx - 30} ${cy + 54} Q${cx} ${cy + 70 + puff * 8} ${cx + 26} ${cy + 52}`} fill="none" stroke="#9A6FD0" strokeWidth={9 + puff * 4} strokeLinecap="round" opacity={0.8} />
    <circle cx={cx} cy={cy - 6} r={34} fill="#3A3A45" stroke={C.white} strokeWidth={9} />
    <path d={`M${cx + 30} ${cy - 10} L${cx + 62} ${cy - 2} L${cx + 30} ${cy + 6} Z`} fill="#E8C9A0" stroke={C.white} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={cx + 30} cy={cy - 10} r={5} fill={C.white} />
    <circle cx={cx + 10} cy={cy - 14} r={10} fill={C.bg} stroke="#E8823A" strokeWidth={5} />
    <circle cx={cx + 12} cy={cy - 15} r={3} fill={C.white} />
  </g>
);

// ---------- Signatur 3: die Taube. Füße bei (x, y), Blick nach rechts, Höhe etwa 300 * s ----------
// bob: Kopfnicken nach vorn (0..1), peck: Kopf zum Boden (0..1), walk: Schrittphase, puff: aufgeplusterter Hals
export const Taube: React.FC<{x: number; y: number; s?: number; flip?: boolean; bob?: number; peck?: number; walk?: number; puff?: number; o?: number}> =
  ({x, y, s = 1, flip, bob = 0, peck = 0, walk, puff = 0, o = 1}) => {
    const k = walk === undefined ? 0 : Math.sin(walk) * 16;
    const hx = 150 + bob * 26 + peck * 40, hy = 70 + peck * 120;
    return (
      <svg style={{position: 'absolute', left: x - 130 * s, top: y - 300 * s, overflow: 'visible', opacity: o, transform: `scaleX(${flip ? -1 : 1})`}}
        width={260 * s} height={300 * s} viewBox="0 0 260 300">
        <g stroke="#E8823A" strokeWidth={8} strokeLinecap="round" fill="none">
          <path d={`M110 235 L${104 + k} 296 M${92 + k} 296 L${118 + k} 296`} />
          <path d={`M140 235 L${146 - k} 296 M${134 - k} 296 L${160 - k} 296`} />
        </g>
        <path d="M30 170 L-30 200 L-24 160 L40 140 Z" fill="#2A2A33" stroke={C.white} strokeWidth={8} strokeLinejoin="round" />
        <ellipse cx={120} cy={175} rx={92} ry={66} fill="#3A3A45" stroke={C.white} strokeWidth={9} />
        <path d="M60 160 Q120 120 175 168 Q130 210 60 160 Z" fill="#2C2C36" stroke={C.white} strokeWidth={7} strokeLinejoin="round" />
        <path d="M80 175 L150 172 M86 190 L145 188" stroke="rgba(245,242,234,0.5)" strokeWidth={6} strokeLinecap="round" />
        <path d={`M150 140 Q${hx - 20} ${hy + 60} ${hx - 8} ${hy + 30}`} fill="none" stroke="#3A3A45" strokeWidth={46} strokeLinecap="round" />
        <path d={`M150 140 Q${hx - 20} ${hy + 60} ${hx - 8} ${hy + 30}`} fill="none" stroke="#4FB89A" strokeWidth={18 + puff * 10} strokeLinecap="round" opacity={0.7} />
        <g transform={`rotate(${peck * 50} ${hx} ${hy})`}><TaubenKopf cx={hx} cy={hy} puff={puff} /></g>
      </svg>
    );
  };

export const Bubble: React.FC<{x: number; y: number; text: string; color?: string; ink?: string; s?: number; size?: number; tail?: 'l' | 'r'; rot?: number; o?: number}> =
  ({x, y, text, color = C.white, ink = C.bg, s = 1, size = 50, tail = 'l', rot = 0, o = 1}) => (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) rotate(${rot}deg) scale(${s})`, transformOrigin: tail === 'l' ? '20% 100%' : '80% 100%', opacity: o}}>
      <div style={{position: 'relative', fontFamily: F.sans, fontWeight: 850, fontSize: size, color: ink, background: color, padding: `${size * 0.28}px ${size * 0.6}px`, borderRadius: size * 0.8,
        whiteSpace: 'nowrap', boxShadow: '0 12px 34px rgba(0,0,0,0.6)'}}>
        {text}
        <div style={{position: 'absolute', [tail === 'l' ? 'left' : 'right']: size * 0.6, bottom: -size * 0.42, width: 0, height: 0,
          borderLeft: `${size * 0.3}px solid transparent`, borderRight: `${size * 0.3}px solid transparent`, borderTop: `${size * 0.5}px solid ${color}`}} />
      </div>
    </div>
  );
export const Phone: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode; rot?: number; glow?: number; style?: React.CSSProperties}> = ({x, y, w, h, children, rot = 0, glow = 0, style}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: w * 0.12, background: '#0A0A0D', border: `${w * 0.025}px solid #2A2A31`,
    transform: `rotate(${rot}deg)`, boxShadow: `0 40px 120px rgba(0,0,0,0.8), 0 0 ${80 * glow}px rgba(160,200,255,${0.35 * glow})`, overflow: 'hidden', ...style}}>
    <div style={{position: 'absolute', left: '50%', top: w * 0.03, width: w * 0.28, height: w * 0.06, borderRadius: w * 0.03, background: '#000', transform: 'translateX(-50%)', zIndex: 3}} />
    {children}
  </div>
);

// ---------- Signatur 4: Linien-Boil. Leichtes Zittern auf Zweierschritten wie bei Handzeichnung ----------
// <BoilDefs f={frame} /> einmal einbinden, dann style={{filter: 'url(#boil)'}} auf die Zeichenebene.
export const BoilDefs: React.FC<{f: number; scale?: number}> = ({f, scale = 3.2}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <radialGradient id="kitPhoneGlow"><stop offset="0%" stopColor="#9EC2FF" stopOpacity={0.55} /><stop offset="100%" stopColor="#9EC2FF" stopOpacity={0} /></radialGradient>
      <filter id="boil" x="-2%" y="-2%" width="104%" height="104%">
        <feTurbulence type="fractalNoise" baseFrequency={0.018} numOctaves={2} seed={Math.floor(f / 2) % 6} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

// ---------- Ab Paket 28/30 s: handgezeichnete Symbole und Rough.js ----------
// Doodle: Symbol aus oreo-design/doodle-icons (MIT), zeichnet sich selbst (p = 0..1), wackelt leicht mit dem Boil-Takt
export const Doodle: React.FC<{name: string; x: number; y: number; size?: number; color?: string; p?: number; rot?: number; o?: number; w?: number}> =
  ({name, x, y, size = 160, color = C.white, p = 1, rot = 0, o = 1, w = 3.4}) => {
    const ds = DOODLES[name] ?? [];
    const n = ds.length;
    return (
      <svg style={{position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', opacity: o, transform: `rotate(${rot}deg)`}} width={size} height={size} viewBox="0 0 48 48">
        {ds.map((d, k) => {
          const q = Math.max(0, Math.min(1, p * n - k));
          return <path key={k} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - q} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
        })}
      </svg>
    );
  };

// Rough: Rough.js-Formen als SVG-Pfade; seed wechselt alle 3 Frames, dadurch "lebt" der Strich wie gezeichnet
type RoughShape = {kind: 'rect'; x: number; y: number; w: number; h: number} | {kind: 'ellipse'; x: number; y: number; w: number; h: number}
  | {kind: 'line'; x1: number; y1: number; x2: number; y2: number} | {kind: 'path'; d: string};
const gen = rough.generator();
export const Rough: React.FC<{shape: RoughShape; f: number; color?: string; width?: number; rough?: number; fill?: string; fillStyle?: string; p?: number; o?: number; bow?: number}> =
  ({shape, f, color = C.red, width = 6, rough: r = 1.6, fill, fillStyle = 'hachure', p = 1, o = 1, bow = 1.2}) => {
    const seed = 1 + (Math.floor(f / 3) % 7);
    const opt = {seed, stroke: color, strokeWidth: width, roughness: r, bowing: bow, fill, fillStyle, fillWeight: width * 0.5, hachureGap: width * 2.4};
    const dr = shape.kind === 'rect' ? gen.rectangle(shape.x, shape.y, shape.w, shape.h, opt)
      : shape.kind === 'ellipse' ? gen.ellipse(shape.x, shape.y, shape.w, shape.h, opt)
      : shape.kind === 'line' ? gen.line(shape.x1, shape.y1, shape.x2, shape.y2, opt) : gen.path(shape.d, opt);
    const ps = gen.toPaths(dr);
    return (
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o, pointerEvents: 'none'}} width={1080} height={1920}>
        {ps.map((q, k) => <path key={k} d={q.d} stroke={q.stroke} strokeWidth={q.strokeWidth} fill={q.fill ?? 'none'} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.max(0, Math.min(1, p))} strokeLinecap="round" />)}
      </svg>
    );
  };

// ---------- Serie und Maskottchen (seit Paket 28, Punkt 6 der Marketing-Liste) ----------
// Jede Folge trägt im Hook dasselbe Abzeichen. Name und Nummer kommen aus SERIE, damit eine Änderung überall greift.
export const SERIE = {name: 'PSYCHO-FALLE'};
export const TaubenIcon: React.FC<{size: number; puff?: number}> = ({size, puff = 0}) => (
  <svg width={size} height={size} viewBox="-50 -50 120 130" style={{overflow: 'visible'}}><TaubenKopf cx={0} cy={0} puff={puff} /></svg>
);
export const SeriesBadge: React.FC<{nr: number; y: number; lt?: number; o?: number; s?: number}> = ({nr, y, lt = 1, o = 1, s = 1}) => {
  const k = sp(lt, 0);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o * Math.min(1, k * 1.4),
      transform: `scale(${s * (0.85 + k * 0.15)})`, transformOrigin: '50% 50%'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '10px 34px 10px 18px', borderRadius: 60,
        background: 'rgba(14,14,17,0.82)', border: `4px solid ${C.gold}`, boxShadow: '0 10px 40px rgba(0,0,0,0.5)'}}>
        {/* Ab Paket 32: roter Rotstift-Strich statt Taube (CI.md) */}
        <svg width={70} height={40} viewBox="0 0 70 40"><path d="M 4 28 C 20 18, 40 14, 66 10" stroke={C.red} strokeWidth={9} strokeLinecap="round" fill="none" /></svg>
        <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 50, letterSpacing: 4, color: C.white}}>{SERIE.name}</span>
        <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 62, color: C.gold, marginLeft: 4}}>#{nr}</span>
      </div>
    </div>
  );
};
// Cameo der Taube: schiebt sich vom linken Rand ins Bild, nickt, sagt „gurr“ und zieht sich zurück.
// Linker Rand auf Bildmitte, weil TikTok rechts die Leiste und unten den Text darüberlegt.
export const Maskottchen: React.FC<{lt: number; at: number; dur?: number; y?: number; text?: string}> = ({lt, at, dur = 1.6, y = 1130, text = 'gurr.'}) => {
  const l = lt - at;
  if (l < 0 || l > dur + 0.5) return null;
  const inn = sp(l, 0, {damping: 14, stiffness: 160, mass: 0.9});
  const out = l > dur ? Easing.in(Easing.cubic)(Math.min(1, (l - dur) / 0.45)) : 0;
  const x = -170 + (inn - out) * 260;
  const bob = Math.max(0, Math.sin((l - 0.35) * 9)) * (l > 0.35 && l < dur ? 1 : 0);
  return (
    <>
      <Taube x={x} y={y} s={1.05} bob={bob} puff={bob * 0.5} />
      {l > 0.45 && l < dur && <Bubble x={x + 190} y={y - 310} text={text} size={50} s={0.9} tail="l" rot={-4} o={Math.min(1, (l - 0.45) / 0.15)} />}
    </>
  );
};
