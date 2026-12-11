import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, spring, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, F} from './theme';
import tl from '../public/ep-neid/timeline.json';

// Paket 24 "Welt A oder Welt B" (Neid aufs Gehalt). Fester Einstieg "Halt deine Fresse", hier gegen
// das geheuchelte "Ich gönn's dir". Belege: Solnick & Hemenway 1998 (JEBO), Card, Mas, Moretti & Saez 2012 (AER).
// Bildidee: Du lächelst, dein Schatten an der Wand ballt rot die Fäuste. Geld als Münztürme, immer im gleichen
// Maßstab (1000 $ = 3,2 px), damit Welt A und Welt B ehrlich vergleichbar sind. Alles gezeichnet.
// Keine Musik im Video: Der Nutzer legt "Dreamers" in TikTok darunter.
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const NEID_DURATION = Math.round(END * 30);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, Math.max(b, a + 0.01)], [from, to], {...clamp, easing: e});
const sp = (t: number, at: number, cfg = {damping: 13, stiffness: 190, mass: 0.8}) =>
  spring({frame: Math.round((t - at) * 30), fps: 30, config: cfg});

// ---------- Szenenplan: Szene i beginnt kurz vor Zeile i, der Übergang endet kurz nach dem ersten Wort ----------
const LEAD = 0.2;
const TR = 0.34;
const FROM = SEGS.map((s, i) => (i === 0 ? 0 : Math.max(s.start - LEAD, SEGS[i - 1].start + 0.4)));
const TO = SEGS.map((_, i) => (i < SEGS.length - 1 ? FROM[i + 1] : END));
const sceneAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < FROM.length; i++) if (t >= FROM[i]) k = i;
  return k;
};
const at = (key: number, scene: number) => key - FROM[scene];

// ---------- Bausteine ----------
const Txt: React.FC<{size: number; color?: string; serif?: boolean; weight?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({size, color = C.white, serif, weight = 850, style, children}) => (
  <div style={{fontFamily: serif ? F.serif : F.sans, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 700 : weight, fontSize: size,
    lineHeight: 1.04, color, textAlign: 'center', letterSpacing: serif ? 0 : -1.5, textShadow: '0 6px 34px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,0.9)', ...style}}>{children}</div>
);
const Abs: React.FC<{x?: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = 540, y, w = 980, children, style}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>{children}</div>
);
const Slam: React.FC<{lt: number; at: number; from?: number; children: React.ReactNode}> = ({lt, at, from = 2.2, children}) => {
  if (lt < at - 0.02) return null;
  const p = sp(lt, at, {damping: 12, stiffness: 230, mass: 0.7});
  return <div style={{transform: `scale(${interpolate(p, [0, 1], [from, 1])})`, opacity: interpolate(p, [0, 0.25], [0, 1], clamp),
    filter: `blur(${Math.max(0, (1 - p) * 14)}px)`}}>{children}</div>;
};
const Rise: React.FC<{lt: number; at: number; children: React.ReactNode}> = ({lt, at, children}) => {
  if (lt < at - 0.02) return null;
  const p = sp(lt, at, {damping: 16, stiffness: 150, mass: 0.9});
  return <div style={{transform: `translateY(${(1 - p) * 70}px)`, opacity: interpolate(p, [0, 0.4], [0, 1], clamp), filter: `blur(${(1 - p) * 9}px)`}}>{children}</div>;
};
const Pop: React.FC<{lt: number; at: number; children: React.ReactNode}> = ({lt, at, children}) => {
  if (lt < at - 0.02) return null;
  const p = sp(lt, at, {damping: 9, stiffness: 260, mass: 0.6});
  return <div style={{transform: `scale(${p})`, opacity: Math.min(1, p * 3)}}>{children}</div>;
};
const Glow: React.FC<{x: number; y: number; r: number; color?: string; o?: number}> = ({x, y, r, color = C.gold, o = 0.16}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r,
    background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, opacity: o}} />
);
const Floor: React.FC<{y?: number}> = ({y = 1420}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 4, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, opacity: 0.35}} />
);
const Quelle: React.FC<{lt: number; at: number; y?: number; children: React.ReactNode}> = ({lt, at, y = 1480, children}) => (
  <Abs y={y}><Rise lt={lt} at={at}><Txt size={40} weight={600} color={C.dim}>{children}</Txt></Rise></Abs>
);

const Bubble: React.FC<{x: number; y: number; text: string; color?: string; ink?: string; s?: number; o?: number; size?: number; rot?: number}> = ({x, y, text, color = C.white, ink = C.bg, s = 1, o = 1, size = 50, rot = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, opacity: o}}>
    <div style={{fontFamily: F.sans, fontWeight: 850, fontSize: size, color: ink, background: color, padding: '12px 30px', borderRadius: 36, whiteSpace: 'nowrap',
      boxShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>{text}</div>
  </div>
);
const Letter: React.FC<{x: number; y: number; l: string; color?: string}> = ({x, y, l, color = C.gold}) => (
  <div style={{position: 'absolute', left: x - 55, top: y, width: 110, height: 110, borderRadius: 55, border: `8px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: F.sans, fontWeight: 900, fontSize: 64, color}}>{l}</div>
);

const Sonne: React.FC<{x: number; y: number; s?: number; t: number; o?: number}> = ({x, y, s = 1, t, o = 1}) => (
  <svg style={{position: 'absolute', left: x - 160 * s, top: y - 160 * s, overflow: 'visible', opacity: o}} width={320 * s} height={320 * s} viewBox="0 0 320 320">
    <g transform={`rotate(${t * 25} 160 160)`}>
      {Array.from({length: 12}).map((_, k) => (
        <line key={k} x1={160} y1={30} x2={160} y2={62} stroke={C.gold} strokeWidth={12} strokeLinecap="round" transform={`rotate(${k * 30} 160 160)`} />
      ))}
    </g>
    <circle cx={160} cy={160} r={78} fill={C.gold} />
  </svg>
);


// ---------- Kamera-Wackler auf den Schlägen ----------
const IMPACTS: [number, number][] = [[0, 30], [E.fresse, 26], [E.crack, 30], [E.anderen, 22], [E.wahl, 14], [E.zweihundert, 26], [E.gleich, 14],
  [E.aha, 44], [E.halb, 24], [E.geld11, 16], [E.kostet, 30], [E.unteren, 16], [E.kriegt, 34], [E.denkzettel, 28], [E.fresse2, 26]];
const useCam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) {
    const d = t - i;
    if (d >= 0 && d < 0.7) amp += a * Math.exp(-d * 7);
  }
  const drift = 1 + 0.012 * Math.sin(t * 0.7);
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03, s: drift};
};

// ---------- Neue Bausteine ----------
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const PX = 3.2 / 1000; // Maßstab der Münztürme: Pixel je Dollar

type Face = 'none' | 'smile' | 'angry' | 'flat' | 'sad' | 'happy';
const FACES: Record<Face, string> = {
  none: '',
  smile: 'M80 72 Q100 90 120 72',
  happy: 'M78 68 Q100 98 122 68 Z',
  angry: 'M76 42 L94 52 M124 42 L106 52 M82 80 L90 74 L98 80 L106 74 L114 80 L118 76',
  flat: 'M84 78 L116 78',
  sad: 'M82 86 Q100 68 118 86',
};
type Arm = 'down' | 'point' | 'up' | 'hips' | 'walk' | 'cross' | 'fists';
const ARMS: Record<Arm, string> = {
  down: 'M100 140 L58 235 M100 140 L142 235',
  point: 'M100 140 L58 235 M100 140 L196 118',
  up: 'M100 140 L45 55 M100 140 L155 55',
  hips: 'M100 140 L62 190 L92 222 M100 140 L138 190 L108 222',
  walk: 'M100 140 L70 230 M100 140 L135 225',
  cross: 'M100 140 L65 185 L140 175 M100 140 L135 185 L60 175',
  fists: 'M100 140 L52 175 L40 120 M100 140 L148 175 L160 120',
};
// Strichfigur. Füße bei (x, y), Höhe 400 * s.
const Fig: React.FC<{x: number; y: number; s?: number; color?: string; arm?: Arm; flip?: boolean; rot?: number; o?: number; step?: number; face?: Face; style?: React.CSSProperties}> =
  ({x, y, s = 1, color = C.white, arm = 'down', flip, rot = 0, o = 1, step, face = 'none', style}) => {
    const k = step === undefined ? 0 : Math.sin(step) * 24;
    const legs = `M100 260 L${62 + k} 385 M100 260 L${138 - k} 385`;
    return (
      <svg style={{position: 'absolute', left: x - 100 * s, top: y - 400 * s, overflow: 'visible', opacity: o,
        transform: `scaleX(${flip ? -1 : 1}) rotate(${rot}deg)`, transformOrigin: '50% 100%', ...style}} width={200 * s} height={400 * s} viewBox="0 0 200 400">
        <g fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
          <circle cx={100} cy={60} r={42} />
          <path d={`M100 102 L100 260 ${legs} ${ARMS[arm]}`} />
          {(arm === 'fists') && <><circle cx={40} cy={112} r={12} fill={color} /><circle cx={160} cy={112} r={12} fill={color} /></>}
        </g>
        {face !== 'none' && (
          <g fill={face === 'happy' ? color : 'none'} stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
            {face !== 'angry' && <><circle cx={86} cy={54} r={4} fill={color} /><circle cx={114} cy={54} r={4} fill={color} /></>}
            {face === 'angry' && <><circle cx={88} cy={60} r={4} fill={color} /><circle cx={112} cy={60} r={4} fill={color} /></>}
            <path d={FACES[face]} />
          </g>
        )}
      </svg>
    );
  };

// Münze, die sich im Raum dreht
const Coin: React.FC<{x: number; y: number; r?: number; spin?: number; o?: number}> = ({x, y, r = 44, spin = 0, o = 1}) => {
  const sx = Math.cos(spin);
  return (
    <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, opacity: o,
      transform: `scaleX(${Math.abs(sx) < 0.08 ? 0.08 : sx})`,
      background: sx > 0 ? `radial-gradient(circle at 35% 30%, #F6DA9C 0%, ${C.gold} 55%, #9A7030 100%)` : '#B8873A',
      border: `${r * 0.12}px solid #8E6A2C`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: F.sans, fontWeight: 900, fontSize: r * 1.1, color: 'rgba(14,14,17,0.55)'}}>{sx > 0.3 ? '$' : ''}</div>
  );
};
// Münzregen ab Frame 1 (deterministisch)
const CoinRain: React.FC<{t: number; n?: number; o?: number; speed?: number}> = ({t, n = 16, o = 1, speed = 1}) => (
  <>
    {Array.from({length: n}).map((_, k) => {
      const v = (700 + ((k * 211) % 500)) * speed;
      const x = 40 + ((k * 397) % 1000);
      const y = ((t * v + k * 331) % 2300) - 180;
      const r = 26 + ((k * 7) % 20);
      return <Coin key={k} x={x + Math.sin(t * 2 + k) * 30} y={y} r={r} spin={t * (5 + (k % 4)) + k} o={o * (0.45 + 0.55 * (r - 26) / 20)} />;
    })}
  </>
);
// Münzturm: Füße bei base, Höhe h (px)
const Tower: React.FC<{x: number; base: number; h: number; w?: number; color?: string; dim?: boolean}> = ({x, base, h, w = 210, color = C.gold, dim}) => {
  const slice = 22;
  const n = Math.max(0, Math.round(h / slice));
  return (
    <>
      {Array.from({length: n}).map((_, k) => (
        <div key={k} style={{position: 'absolute', left: x - w / 2 + ((k * 37) % 9) - 4, top: base - (k + 1) * slice, width: w, height: slice - 3, borderRadius: 10,
          background: dim ? 'rgba(245,242,234,0.16)' : color, border: `3px solid ${dim ? 'rgba(245,242,234,0.55)' : '#8E6A2C'}`,
          boxShadow: dim ? 'none' : 'inset 0 -5px 0 rgba(0,0,0,0.18)'}} />
      ))}
    </>
  );
};
const Geldsack: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <svg style={{position: 'absolute', left: x - 110 * s, top: y - 130 * s, overflow: 'visible', transform: `rotate(${rot}deg)`}} width={220 * s} height={260 * s} viewBox="0 0 220 260">
    <path d="M80 40 Q110 70 140 40 L130 20 Q110 30 90 20 Z" fill={C.gold} />
    <path d="M82 62 Q10 120 30 200 Q45 250 110 250 Q175 250 190 200 Q210 120 138 62 Z" fill={C.gold} stroke="#8E6A2C" strokeWidth={6} />
    <rect x={78} y={52} width={64} height={16} rx={8} fill="#8E6A2C" />
    <text x={110} y={200} textAnchor="middle" fontFamily="Inter Tight" fontWeight={900} fontSize={110} fill={C.bg}>$</text>
  </svg>
);
// Großes Gesicht für die Nahaufnahme
const BigFace: React.FC<{x: number; y: number; r: number; mood: 'fake' | 'rage'; color: string; o?: number; t: number}> = ({x, y, r, mood, color, o = 1, t}) => (
  <svg style={{position: 'absolute', left: x - r, top: y - r, overflow: 'visible', opacity: o}} width={2 * r} height={2 * r} viewBox="-100 -100 200 200">
    <g fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={0} cy={0} r={92} fill={mood === 'rage' ? 'rgba(208,69,58,0.18)' : C.bg} />
      {mood === 'fake' ? (
        <>
          <path d="M-46 -22 Q-32 -32 -18 -22 M18 -22 Q32 -32 46 -22" />
          <circle cx={-32} cy={-8} r={6} fill={color} />
          <circle cx={32} cy={-8} r={6} fill={color} />
          <path d="M-50 28 Q0 70 50 28" strokeWidth={7} />
          <path d="M-42 34 L42 34" strokeWidth={3} opacity={0.7} />
          {/* Schweißtropfen */}
          <path d={`M62 ${-44 + ((t * 40) % 30)} q8 14 0 20 q-8 -6 0 -20`} fill="#8FB7D9" stroke="#8FB7D9" strokeWidth={3} />
        </>
      ) : (
        <>
          <path d="M-54 -40 L-14 -18 M54 -40 L14 -18" strokeWidth={9} />
          <circle cx={-30} cy={-6} r={7} fill={color} />
          <circle cx={30} cy={-6} r={7} fill={color} />
          <path d="M-48 40 L-34 28 L-20 40 L-6 28 L8 40 L22 28 L36 40 L48 30" strokeWidth={7} />
        </>
      )}
    </g>
  </svg>
);
const HookText: React.FC<{s?: number; o?: number; y?: number}> = ({s = 1, o = 1, y = 140}) => (
  <Abs y={y} style={{opacity: o, transform: `scale(${s})`, transformOrigin: '50% 0%'}}>
    <Txt size={170} weight={900} style={{letterSpacing: -4}}>HALT DEINE</Txt>
    <Txt size={210} weight={900} color={C.red} style={{letterSpacing: -5}}>FRESSE.</Txt>
  </Abs>
);
const TopFade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0.88) 0%, rgba(14,14,17,0) 32%)'}} />;

// ---------- Der Einstieg (auch als Loop am Ende) ----------
// Weit: Du lächelst den Kollegen mit dem Geldsack an, dein Schatten ballt die Fäuste. Schnitt spätestens bei 1,35 s
// auf die Nahaufnahme: "Ich gönn's dir!" poppt auf und reißt am Ende der Zeile.
type HookK = {mit: number; goenn: number; end: number};
const HookScene: React.FC<{lt: number; k: HookK}> = ({lt, k}) => {
  const cut = Math.min(k.mit - 0.05, 1.35);
  const tr = noise2D('sh', lt * 7, 0);
  if (lt < cut) {
    const push = 1.07 + lt * 0.08;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '45% 68%'}}>
          <Glow x={330} y={1180} r={600} color={C.red} o={0.3} />
          <Glow x={800} y={1150} r={420} color={C.gold} o={0.22} />
          <CoinRain t={lt + 0.9} />
          {/* Wand und Boden */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 1440, bottom: 0, background: 'rgba(245,242,234,0.03)'}} />
          <Floor y={1440} />
          {/* Schatten an der Wand: zittert vor Wut */}
          <Fig x={250 + tr * 10} y={1440} s={1.25} color={C.red} arm="fists" face="angry" o={0.75}
            style={{transform: 'skewX(14deg)', transformOrigin: '50% 100%', filter: 'blur(1.5px)'}} />
          <Fig x={360} y={1440} s={0.95} arm="down" face="smile" />
          <Fig x={810} y={1440} s={0.95} color={C.gold} arm="up" face="happy" />
          <Geldsack x={810} y={950 + Math.sin(lt * 9) * 12} s={0.9} rot={Math.sin(lt * 7) * 6} />
        </AbsoluteFill>
        <TopFade />
        <HookText s={0.97 - Math.min(lt, 0.25) * 0.12} />
      </AbsoluteFill>
    );
  }
  const l2 = lt - cut;
  const pop = sp(lt, k.goenn - 0.12, {damping: 9, stiffness: 260, mass: 0.6});
  const crack = lerp(lt, k.end - 0.02, k.end + 0.14, 0, 1, Easing.out(Easing.cubic));
  const rage = lerp(lt, k.end - 0.1, k.end + 0.3);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{transform: `scale(${1.02 + l2 * 0.05})`, transformOrigin: '50% 72%'}}>
        <Glow x={560} y={1300} r={760} color={C.red} o={0.3 + rage * 0.15} />
        <CoinRain t={lt + 0.9} n={8} o={0.35} speed={0.6} />
        {/* Schatten-Gesicht hinter dir, wächst mit der Wut */}
        <BigFace x={720 + tr * 16} y={1130 - rage * 40} r={300 + rage * 70} mood="rage" color={C.red} o={0.75 + rage * 0.25} t={lt} />
        <BigFace x={420} y={1380} r={280} mood="fake" color={C.white} t={lt} />
        {/* Sprechblase */}
        {(
          <div style={{position: 'absolute', left: 520, top: 760, transform: `translate(-50%, -50%) scale(${Math.min(1.04, sp(lt, cut, {damping: 12, stiffness: 240, mass: 0.6}) * 0.8 + pop * 0.2)}) rotate(${-4 + crack * 9}deg) translateX(${crack * tr * 26}px)`}}>
            <div style={{position: 'relative', fontFamily: F.sans, fontWeight: 900, fontSize: 104, color: C.bg, background: C.white, padding: '24px 48px', borderRadius: 64,
              whiteSpace: 'nowrap', boxShadow: '0 18px 60px rgba(0,0,0,0.7)', letterSpacing: -2, minWidth: 260, textAlign: 'center'}}>
              {lt < k.goenn - 0.1 ? (
                <span style={{display: 'inline-flex', gap: 18, alignItems: 'center', height: 110}}>
                  {[0, 1, 2].map((q) => <span key={q} style={{width: 26, height: 26, borderRadius: 13, background: C.bg, display: 'inline-block', transform: `translateY(${Math.sin(lt * 14 - q) * 9}px)`}} />)}
                </span>
              ) : "Ich gönn's dir!"}
              <div style={{position: 'absolute', left: 150, bottom: -46, width: 0, height: 0, borderLeft: '30px solid transparent', borderRight: '30px solid transparent', borderTop: `56px solid ${C.white}`}} />
              {crack > 0 && (
                <svg style={{position: 'absolute', left: -20, top: -30, overflow: 'visible'}} width={900} height={240} viewBox="0 0 900 240">
                  <path d={`M0 200 L${900 * crack} ${200 - 170 * crack}`} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
                  <path d="M380 20 L410 90 L370 130 L420 220" stroke={C.bg} strokeWidth={8} fill="none" opacity={crack} />
                </svg>
              )}
            </div>
          </div>
        )}
      </AbsoluteFill>
      <TopFade />
      <HookText s={0.72} y={70} />
      <Abs y={500}><Rise lt={lt} at={cut + 0.02}><Txt size={70} weight={700} color={C.dim}>mit deinem</Txt></Rise></Abs>
    </AbsoluteFill>
  );
};

// Welt-Ansicht: zwei Münztürme im festen Maßstab mit hochzählenden Beträgen
const World: React.FC<{lt: number; l: 'A' | 'B'; du: number; andere: number; tDu: number; tAndere: number}> = ({lt, l, du, andere, tDu, tAndere}) => {
  const base = 1400;
  const g1 = sp(lt, tDu, {damping: 15, stiffness: 120, mass: 1});
  const g2 = sp(lt, tAndere, {damping: 15, stiffness: 120, mass: 1});
  const n1 = du * lerp(lt, tDu, tDu + 0.7, 0, 1, Easing.out(Easing.cubic));
  const n2 = andere * lerp(lt, tAndere, tAndere + 0.7, 0, 1, Easing.out(Easing.cubic));
  const h1 = du * PX * g1, h2 = andere * PX * g2;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Glow x={540} y={1100} r={620} color={l === 'A' ? C.gold : C.white} o={0.12} />
      <Abs y={150}><Slam lt={lt} at={0.02} from={1.8}><Txt size={150} weight={900} color={l === 'A' ? C.gold : C.white} style={{letterSpacing: -3}}>WELT {l}</Txt></Slam></Abs>
      <Floor y={base} />
      <Tower x={330} base={base} h={h1} />
      <Tower x={760} base={base} h={h2} dim />
      <Fig x={330} y={base - h1} s={0.32} face={l === 'A' ? 'happy' : 'sad'} />
      {[-60, 0, 60].map((dx) => <Fig key={dx} x={760 + dx} y={base - h2} s={0.26} color="rgba(245,242,234,0.7)" />)}
      {lt > tDu - 0.02 && <Abs x={330} y={base - h1 - 230} w={480}><Txt size={76} color={C.gold}>{fmt(n1)} $</Txt></Abs>}
      {lt > tAndere - 0.02 && <Abs x={760} y={base - h2 - 210} w={480}><Txt size={64} color={C.white}>{fmt(n2)} $</Txt></Abs>}
      <Abs x={330} y={base + 26} w={420}><Txt size={64} color={C.gold}>Du</Txt></Abs>
      <Abs x={760} y={base + 26} w={460}><Txt size={64} color={C.dim}>alle anderen</Txt></Abs>
    </AbsoluteFill>
  );
};

// Gehaltsliste wie auf der Webseite (Namen unkenntlich)
const LISTE = [0.96, 0.88, 0.8, 0.74, 0.66, 0.58, 0.5, 0.42];
const Browser: React.FC<{lt: number; show: number; mark?: 'unten' | 'oben'; markT?: number}> = ({lt, show, mark, markT = 0}) => {
  const m = mark ? lerp(lt, markT, markT + 0.3) : 0;
  return (
    <div style={{position: 'absolute', left: 90, top: 620, width: 900, height: 820, borderRadius: 26, border: `5px solid rgba(245,242,234,0.5)`, background: '#16161B', overflow: 'hidden'}}>
      <div style={{height: 78, background: '#22222A', display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 30}}>
        {[C.red, C.gold, C.white].map((c) => <div key={c} style={{width: 22, height: 22, borderRadius: 11, background: c, opacity: 0.8}} />)}
        <div style={{marginLeft: 24, height: 40, width: 600, borderRadius: 20, background: '#0E0E11', fontFamily: F.sans, fontWeight: 600, fontSize: 28, color: C.dim,
          display: 'flex', alignItems: 'center', paddingLeft: 20}}>gehälter · universität</div>
      </div>
      {LISTE.map((w, k) => {
        const on = lerp(lt, show + k * 0.07, show + k * 0.07 + 0.25);
        const low = k >= 4;
        const hit = mark === 'unten' ? (low ? m : 0) : mark === 'oben' ? (low ? 0 : m) : 0;
        const col = mark === 'unten' && low ? C.red : C.gold;
        return (
          <div key={k} style={{position: 'absolute', left: 36, top: 112 + k * 86, width: 828, height: 64, display: 'flex', alignItems: 'center', gap: 22, opacity: on,
            transform: `translateX(${(1 - on) * 60}px)`}}>
            <div style={{width: 170, height: 26, borderRadius: 13, background: 'rgba(245,242,234,0.25)', filter: 'blur(3px)'}} />
            <div style={{width: 600 * w, height: 42, borderRadius: 10, background: hit > 0 ? col : 'rgba(217,168,78,0.55)', opacity: mark && hit === 0 ? 0.35 : 1,
              boxShadow: hit > 0.5 ? `0 0 30px ${col}` : 'none'}} />
          </div>
        );
      })}
      {mark && <div style={{position: 'absolute', left: 20, right: 20, top: 112 + 4 * 86 - 12, borderTop: `5px dashed ${C.white}`, opacity: 0.7}} />}
    </div>
  );
};

// ---------- Szenen (lt = Zeit seit Szenenbeginn, d = Szenendauer) ----------
type SP = {lt: number; d: number};
const lastWord = (line: number) => WORDS.filter((w) => w.line === line).slice(-1)[0].start + 0.05;
const K0: HookK = {mit: E.mit, goenn: E.goenn, end: lastWord(0)};
const scenes: React.FC<SP>[] = [
  // 0 Halt deine Fresse mit deinem "Ich gönn's dir".
  ({lt}) => <HookScene lt={lt} k={K0} />,
  // 1 Du willst nur mehr haben als die anderen.
  ({lt}) => {
    const m = at(E.mehr, 1), a = at(E.anderen, 1);
    const grow = sp(lt, m - 0.08, {damping: 11, stiffness: 170, mass: 0.8});
    const chop = lerp(lt, a, a + 0.3, 0, 1, Easing.out(Easing.cubic));
    const hDu = 330 + grow * 230;
    const hAnd = 330 - chop * 170;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1150} r={560} o={0.18} />
        <Floor y={1450} />
        <Tower x={190} base={1450} h={hAnd} w={190} dim />
        <Tower x={540} base={1450} h={hDu} w={210} />
        <Tower x={890} base={1450} h={hAnd} w={190} dim />
        {chop > 0 && [190, 890].map((x) => <div key={x} style={{position: 'absolute', left: x - 120, top: 1450 - hAnd - 14, width: 240, height: 10, background: C.red, opacity: 1 - chop * 0.4, transform: `rotate(-6deg)`}} />)}
        <Fig x={540} y={1450 - hDu} s={0.36} arm={chop > 0.5 ? 'up' : 'down'} face={chop > 0.5 ? 'happy' : 'smile'} />
        <Fig x={190} y={1450 - hAnd} s={0.3} color="rgba(245,242,234,0.7)" face={chop > 0.5 ? 'sad' : 'none'} />
        <Fig x={890} y={1450 - hAnd} s={0.3} color="rgba(245,242,234,0.7)" face={chop > 0.5 ? 'sad' : 'none'} />
        <Abs y={190}><Rise lt={lt} at={0.04}><Txt size={96}>Du willst nur</Txt></Rise></Abs>
        <Abs y={300}><Slam lt={lt} at={m - 0.1}><Txt size={190} weight={900} color={C.gold} style={{letterSpacing: -4}}>MEHR</Txt></Slam></Abs>
        <Abs y={500}><Slam lt={lt} at={a - 0.25} from={1.6}><Txt size={92} serif color={C.red}>als die anderen.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 2 Forscher in Harvard haben Leute vor eine Wahl gestellt.
  ({lt, d}) => {
    const w = at(E.wahl, 2);
    const draw = lerp(lt, 0, 0.6, 0, 1, Easing.out(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={900} r={560} o={0.14} />
        <svg style={{position: 'absolute', left: 140, top: 560, overflow: 'visible'}} width={800} height={520} viewBox="0 0 800 520">
          <g fill="none" stroke={C.gold} strokeWidth={10} strokeLinejoin="round" strokeDasharray={3000} strokeDashoffset={3000 * (1 - draw)}>
            <path d="M40 150 L400 20 L760 150 Z" />
            <path d="M60 170 L740 170 M60 470 L740 470 M30 500 L770 500" />
            {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${110 + k * 116} 190 L${110 + k * 116} 455`} />)}
          </g>
        </svg>
        <Abs y={200}><Rise lt={lt} at={0.04}><Txt size={64} weight={700} color={C.dim}>Forscher in</Txt></Rise></Abs>
        <Abs y={280}><Slam lt={lt} at={0.25} from={1.5}><Txt size={150} serif color={C.gold}>Harvard</Txt></Slam></Abs>
        <Fig x={540} y={1460} s={0.6} face="flat" arm={lt > w ? 'hips' : 'down'} />
        <div style={{position: 'absolute', left: 0, top: 1130}}>
          <Pop lt={lt} at={w}><Letter x={240} y={0} l="A" /></Pop>
        </div>
        <div style={{position: 'absolute', left: 0, top: 1130}}>
          <Pop lt={lt} at={w + 0.12}><Letter x={840} y={0} l="B" color={C.white} /></Pop>
        </div>
        <Abs y={1520}><Pop lt={lt} at={w - 0.05}><Txt size={86}>Deine Wahl:</Txt></Pop></Abs>
        <Quelle lt={lt} at={d * 0.45} y={1640}>Solnick & Hemenway, 1998</Quelle>
      </AbsoluteFill>
    );
  },
  // 3 Welt A: 50.000 gegen 25.000
  ({lt}) => <World lt={lt} l="A" du={50000} andere={25000} tDu={at(E.fuenfzig, 3) - 0.1} tAndere={at(E.fuenfundzwanzig, 3) - 0.1} />,
  // 4 Welt B: 100.000 gegen 200.000
  ({lt}) => <World lt={lt} l="B" du={100000} andere={200000} tDu={at(E.hundert, 4) - 0.1} tAndere={at(E.zweihundert, 4) - 0.1} />,
  // 5 Die Preise sind in beiden Welten gleich.
  ({lt, d}) => {
    const g = at(E.gleich, 5);
    const sw = Math.sin(lt * 4) * 8 * Math.exp(-lt * 0.6);
    const Tag: React.FC<{x: number; l: string; color: string; ph: number}> = ({x, l, color, ph}) => (
      <svg style={{position: 'absolute', left: x - 150, top: 720, overflow: 'visible', transform: `rotate(${sw * ph}deg)`, transformOrigin: '150px 0px'}} width={300} height={460} viewBox="0 0 300 460">
        <line x1={150} y1={0} x2={150} y2={90} stroke={C.dim} strokeWidth={5} />
        <path d="M150 80 L270 170 L270 440 L30 440 L30 170 Z" fill="none" stroke={color} strokeWidth={10} strokeLinejoin="round" />
        <circle cx={150} cy={150} r={18} fill="none" stroke={color} strokeWidth={8} />
        <text x={150} y={330} textAnchor="middle" fontFamily="Inter Tight" fontWeight={900} fontSize={150} fill={color}>{l}</text>
      </svg>
    );
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={500} o={0.14} />
        <Tag x={250} l="A" color={C.gold} ph={1} />
        <Tag x={830} l="B" color={C.white} ph={-1} />
        <Abs y={1020}><Slam lt={lt} at={g - 0.05} from={3}><Txt size={260} weight={900} color={C.gold}>=</Txt></Slam></Abs>
        <Abs y={220}><Rise lt={lt} at={0.04}><Txt size={96}>Die Preise:</Txt></Rise></Abs>
        <Abs y={340}><Slam lt={lt} at={g - 0.1}><Txt size={140} serif color={C.gold}>gleich.</Txt></Slam></Abs>
        <Abs y={1340}><Rise lt={lt} at={d * 0.5}><Txt size={54} weight={600} color={C.dim}>in beiden Welten</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 6 Rate mal, wie viele Welt A genommen haben.
  ({lt}) => {
    const beat = 1 + 0.07 * Math.max(0, Math.sin(lt * Math.PI * 2 / 0.78)) ** 6;
    const num = (Math.floor(lt * 14) * 37 + 13) % 97 + 1;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Abs y={190}><Slam lt={lt} at={0.04}><Txt size={150} serif color={C.gold}>Rate mal.</Txt></Slam></Abs>
        <Abs y={400}><Rise lt={lt} at={0.3}><Txt size={82}>Wie viele nehmen</Txt><Txt size={82} color={C.gold}>Welt A?</Txt></Rise></Abs>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${beat})`, transformOrigin: '50% 55%'}}>
          <div style={{position: 'absolute', left: 240, top: 720, width: 600, height: 330, borderRadius: 40, border: `8px solid ${C.gold}`, background: '#16161B',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 230, color: C.white, letterSpacing: -6}}>
            {lt > 0.2 ? `${num} %` : '? %'}
          </div>
          {Array.from({length: 10}).map((_, k) => {
            const on = Math.abs(noise2D('rf', k * 3.1, Math.floor(lt * 7) * 0.9)) > 0.35;
            return <Fig key={k} x={115 + k * 94} y={1420} s={0.36} color={on ? C.gold : 'rgba(245,242,234,0.55)'} />;
          })}
        </div>
      </AbsoluteFill>
    );
  },
  // 7 Rund die Hälfte.
  ({lt}) => {
    const h = at(E.haelfte, 7);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={300} y={1200} r={520} o={0.25} />
        <Abs y={210}><Slam lt={lt} at={0.02} from={2.6}><Txt size={120} weight={800}>RUND DIE</Txt></Slam></Abs>
        <Abs y={340}><Slam lt={lt} at={Math.max(0.08, h - 0.08)} from={2.6}><Txt size={230} weight={900} color={C.gold} style={{letterSpacing: -6}}>HÄLFTE</Txt></Slam></Abs>
        {Array.from({length: 10}).map((_, k) => {
          const a = k < 5;
          const mv = a ? sp(lt, 0.15 + k * 0.05) : 0;
          return <Fig key={k} x={115 + k * 94 - (a ? mv * 20 : 0)} y={1300 - (a ? mv * 90 : 0)} s={0.42} color={a ? C.gold : 'rgba(245,242,234,0.45)'} face={a ? 'happy' : 'none'} arm={a && mv > 0.5 ? 'up' : 'down'} />;
        })}
        <div style={{position: 'absolute', left: 0, top: 1360}}><Pop lt={lt} at={0.45}><Letter x={300} y={0} l="A" /></Pop></div>
        <div style={{position: 'absolute', left: 0, top: 1360}}><Pop lt={lt} at={0.55}><Letter x={780} y={0} l="B" color={C.dim} /></Pop></div>
      </AbsoluteFill>
    );
  },
  // 8 Halb so viel Geld. Hauptsache, mehr als die anderen.
  ({lt}) => {
    const hb = at(E.halb, 8), hs = at(E.hauptsache, 8);
    const cut = lerp(lt, hb + 0.05, hb + 0.35, 0, 1, Easing.out(Easing.cubic));
    const h = 100000 * PX * (1 - 0.5 * cut);
    const crown = sp(lt, hs + 0.1);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={400} y={1200} r={520} o={0.2} />
        <Floor y={1450} />
        <Tower x={400} base={1450} h={h} />
        {cut > 0 && cut < 1 && <div style={{position: 'absolute', left: 230, top: 1450 - 160 - 10, width: 340 * cut, height: 14, background: C.red, boxShadow: `0 0 24px ${C.red}`}} />}
        {cut > 0 && <div style={{position: 'absolute', left: 0, top: 0, opacity: 1 - cut, transform: `translate(${cut * 260}px, ${cut * 400}px) rotate(${cut * 25}deg)`}}>
          <Tower x={400} base={1450 - 160} h={160} />
        </div>}
        <Tower x={800} base={1450} h={25000 * PX} w={180} dim />
        <Tower x={1000} base={1450} h={25000 * PX} w={150} dim />
        <Fig x={400} y={1450 - h} s={0.36} face={crown > 0.5 ? 'happy' : 'flat'} arm={crown > 0.5 ? 'up' : 'down'} />
        {crown > 0.02 && (
          <svg style={{position: 'absolute', left: 400 - 55, top: 1450 - h - 200 - 60 * crown, overflow: 'visible', transform: `scale(${crown})`}} width={110} height={70} viewBox="0 0 110 70">
            <path d="M5 65 L5 15 L30 40 L55 5 L80 40 L105 15 L105 65 Z" fill={C.gold} />
          </svg>
        )}
        <Abs y={200}><Slam lt={lt} at={Math.max(0.03, hb - 0.1)}><Txt size={118}>Halb so viel Geld.</Txt></Slam></Abs>
        <Abs y={360}><Rise lt={lt} at={hs - 0.1}><Txt size={104} serif color={C.gold}>Hauptsache mehr</Txt><Txt size={104} serif color={C.gold}>als die anderen.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 9 Beim Urlaub war es umgekehrt. Das Wort steht erst kopf.
  ({lt}) => {
    const u = at(E.umgekehrt, 9);
    const flip = lerp(lt, u - 0.05, u + 0.45, 0, 1, Easing.out(Easing.back(1.6)));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={760} r={560} o={0.25} />
        <Sonne x={760} y={820} s={0.9} t={lt} />
        <svg style={{position: 'absolute', left: 120, top: 760, overflow: 'visible'}} width={400} height={700} viewBox="0 0 400 700">
          <path d="M200 690 Q170 450 230 200" fill="none" stroke={C.gold} strokeWidth={18} strokeLinecap="round" />
          {[-60, -20, 25, 70].map((r, k) => (
            <path key={k} d="M230 200 Q330 150 390 230" fill="none" stroke={C.gold} strokeWidth={14} strokeLinecap="round" transform={`rotate(${r + Math.sin(lt * 2 + k) * 4} 230 200)`} />
          ))}
        </svg>
        <svg style={{position: 'absolute', left: 0, top: 1380}} width={1080} height={300}>
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${-200 + ((lt * 90 + k * 140) % 200)} ${40 + k * 60} q50 -30 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0`}
              fill="none" stroke={C.gold} strokeWidth={8} opacity={0.6 - k * 0.15} />
          ))}
        </svg>
        <Abs y={190}><Rise lt={lt} at={0.04}><Txt size={110}>Beim Urlaub:</Txt></Rise></Abs>
        <Abs y={340}><div style={{transform: `rotate(${(1 - flip) * 180}deg)`, opacity: lt > u - 0.6 ? 1 : 0}}><Txt size={150} serif color={C.gold}>umgekehrt.</Txt></div></Abs>
      </AbsoluteFill>
    );
  },
  // 10 Mehr freie Wochen, egal, wie viele die anderen haben.
  ({lt}) => {
    const w = at(E.wochen, 10), eg = at(E.egal, 10);
    const filled = Math.floor(lerp(lt, w - 0.3, w + 0.6, 0, 9));
    const other = sp(lt, eg - 0.1);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={560} o={0.16} />
        <div style={{position: 'absolute', left: 130, top: 640, width: 560, height: 560, borderRadius: 28, border: `7px solid ${C.white}`}}>
          <div style={{height: 70, background: C.white, borderRadius: '20px 20px 0 0'}} />
          {Array.from({length: 20}).map((_, k) => (
            <div key={k} style={{position: 'absolute', left: 30 + (k % 5) * 102, top: 100 + Math.floor(k / 5) * 108, width: 84, height: 84, borderRadius: 14,
              background: k < filled ? C.gold : 'rgba(245,242,234,0.08)', border: `3px solid ${k < filled ? C.gold : 'rgba(245,242,234,0.3)'}`,
              transform: `scale(${k < filled ? 1 : 0.92})`}} />
          ))}
        </div>
        <Fig x={840} y={1300} s={0.62} face="happy" arm="walk" step={lt * 6} />
        <div style={{position: 'absolute', left: 0, top: 0, opacity: other, transform: `translateY(${(1 - other) * 60}px)`}}>
          <Fig x={960} y={900} s={0.3} color="rgba(245,242,234,0.6)" arm="cross" />
          <div style={{position: 'absolute', left: 760, top: 560, width: 300, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 40, color: C.dim}}>die anderen?</div>
        </div>
        <Abs y={200}><Rise lt={lt} at={0.04}><Txt size={104}>Mehr freie Wochen.</Txt></Rise></Abs>
        <Abs y={1380}><Slam lt={lt} at={eg - 0.1} from={1.6}><Txt size={96} serif color={C.gold}>Egal, was die</Txt><Txt size={96} serif color={C.gold}>anderen haben.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 11 Freizeit vergleicht keiner. Geld vergleicht jeder. Bild teilt sich.
  ({lt}) => {
    const g = at(E.geld11, 11);
    const wipe = lerp(lt, g - 0.25, g + 0.15, 0, 1, Easing.inOut(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        {/* links: Freizeit */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 540, height: 1920, overflow: 'hidden'}}>
          <Glow x={270} y={1050} r={360} o={0.2} />
          <Sonne x={270} y={760} s={0.5} t={lt} />
          <Fig x={300} y={1260} s={0.6} rot={-70} face="happy" />
          <div style={{position: 'absolute', left: 60, top: 1240, width: 420, height: 16, borderRadius: 8, background: C.gold}} />
          <Abs x={270} y={420} w={520}><Rise lt={lt} at={0.04}><Txt size={86}>Freizeit</Txt><Txt size={54} weight={600} color={C.dim}>vergleicht keiner</Txt></Rise></Abs>
        </div>
        {/* rechts: Geld, wischt herein */}
        <div style={{position: 'absolute', left: 540, top: 0, width: 540, height: 1920, overflow: 'hidden', clipPath: `inset(0 0 ${(1 - wipe) * 100}% 0)`, background: '#160E10'}}>
          <Glow x={270} y={1050} r={360} color={C.red} o={0.25} />
          <div style={{position: 'absolute', left: 300, top: 980, width: 240, height: 300, background: 'repeating-linear-gradient(90deg, rgba(245,242,234,0.5) 0 14px, transparent 14px 46px)'}} />
          <div style={{position: 'absolute', left: 300, top: 980, width: 240, height: 14, background: 'rgba(245,242,234,0.5)'}} />
          <Tower x={470} base={1290} h={420} w={120} />
          <Fig x={190} y={1290} s={0.62} face="angry" color={C.red} />
          <svg style={{position: 'absolute', left: 205, top: 1000, overflow: 'visible'}} width={80} height={40}>
            <circle cx={14} cy={20} r={16} fill="none" stroke={C.red} strokeWidth={7} />
            <circle cx={54} cy={20} r={16} fill="none" stroke={C.red} strokeWidth={7} />
          </svg>
          <Abs x={270} y={420} w={520}><Slam lt={lt} at={g - 0.05} from={1.7}><Txt size={86} color={C.red}>Geld</Txt><Txt size={54} weight={700} color={C.white}>vergleicht jeder</Txt></Slam></Abs>
        </div>
        <div style={{position: 'absolute', left: 536, top: 0, width: 8, height: 1920 * wipe, background: C.gold}} />
      </AbsoluteFill>
    );
  },
  // 12 Und das kostet dich was. Preisschild an dir.
  ({lt}) => {
    const k = at(E.kostet, 12);
    const p = sp(lt, k - 0.05, {damping: 6, stiffness: 160, mass: 0.7});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1100} r={600} color={C.red} o={0.2} />
        <Floor y={1460} />
        <Fig x={540} y={1460} s={1.05} face="sad" />
        <svg style={{position: 'absolute', left: 540 + 60, top: 1000, overflow: 'visible', transform: `rotate(${(1 - p) * 70 + Math.sin(lt * 5) * 5}deg)`, transformOrigin: '0px 0px', opacity: Math.min(1, p * 2)}}
          width={360} height={260} viewBox="0 0 360 260">
          <path d="M0 0 L120 80" stroke={C.dim} strokeWidth={5} />
          <path d="M110 70 L200 40 L350 120 L300 250 L150 200 Z" fill={C.red} />
          <circle cx={190} cy={70} r={14} fill={C.bg} />
          <text x={250} y={175} textAnchor="middle" fontFamily="Inter Tight" fontWeight={900} fontSize={72} fill={C.white} transform="rotate(22 250 160)">?</text>
        </svg>
        <Abs y={210}><Rise lt={lt} at={0.04}><Txt size={110}>Und das kostet</Txt></Rise></Abs>
        <Abs y={350}><Slam lt={lt} at={k + 0.1}><Txt size={150} serif color={C.red}>dich was.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 13 Kalifornien: Gehälter der Kollegen nachlesen
  ({lt, d}) => {
    const g = at(E.gehaelter, 13);
    const cx = lerp(lt, 0.2, g - 0.1, 980, 560), cy = lerp(lt, 0.2, g - 0.1, 1500, 735);
    const click = lt > g - 0.1 && lt < g + 0.1 ? 0.8 : 1;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={600} o={0.12} />
        <Abs y={170}><Rise lt={lt} at={0.04}><Txt size={64} weight={700} color={C.dim}>Kalifornien, Uni-Angestellte</Txt></Rise></Abs>
        <Abs y={270}><Slam lt={lt} at={Math.max(0.2, g - 0.2)} from={1.6}><Txt size={110}>Gehälter der</Txt><Txt size={110} color={C.gold}>Kollegen</Txt></Slam></Abs>
        <Browser lt={lt} show={g} />
        <svg style={{position: 'absolute', left: cx, top: cy, overflow: 'visible', transform: `scale(${click})`}} width={60} height={80} viewBox="0 0 60 80">
          <path d="M0 0 L0 64 L16 50 L28 76 L40 70 L28 46 L50 46 Z" fill={C.white} stroke={C.bg} strokeWidth={4} />
        </svg>
        <Quelle lt={lt} at={d * 0.4} y={1500}>Card, Mas, Moretti & Saez, 2012</Quelle>
      </AbsoluteFill>
    );
  },
  // 14 Untere Hälfte: unzufriedener, sucht neuen Job
  ({lt}) => {
    const u = at(E.unteren, 14), j = at(E.job, 14), z = at(E.unzufrieden, 14);
    const walk = lerp(lt, j - 0.2, j + 1.2, 0, 1, Easing.linear);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Browser lt={lt + 10} show={0} mark="unten" markT={u} />
        <Abs y={190}><Rise lt={lt} at={0.04}><Txt size={96} color={C.red}>Untere Hälfte:</Txt></Rise></Abs>
        <Abs y={320}><Slam lt={lt} at={z - 0.05} from={1.6}><Txt size={86}>unzufriedener</Txt></Slam></Abs>
        <Abs y={430}><Slam lt={lt} at={j - 0.3} from={1.6}><Txt size={86} serif color={C.gold}>sucht neuen Job.</Txt></Slam></Abs>
        {lt > j - 0.25 && (
          <>
            <Fig x={interpolate(walk, [0, 1], [700, 1180])} y={1700} s={0.45} color={C.red} face="sad" arm="walk" step={lt * 10} />
            <svg style={{position: 'absolute', left: interpolate(walk, [0, 1], [700, 1180]) + 40, top: 1460, overflow: 'visible'}} width={80} height={80}>
              <circle cx={30} cy={30} r={24} fill="none" stroke={C.gold} strokeWidth={8} />
              <line x1={48} y1={48} x2={72} y2={72} stroke={C.gold} strokeWidth={10} strokeLinecap="round" />
            </svg>
          </>
        )}
      </AbsoluteFill>
    );
  },
  // 15 Und wer oben lag? Kein bisschen glücklicher. Glücksmesser bleibt stehen.
  ({lt}) => {
    const o = at(E.oben, 15), kn = at(E.kein, 15);
    const up = lerp(lt, o, o + 0.5) * (1 - lerp(lt, kn - 0.05, kn + 0.25, 0, 1, Easing.out(Easing.back(2))));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <div style={{transform: 'scale(0.6)', transformOrigin: '540px 470px', position: 'absolute', inset: 0, opacity: 0.85}}>
          <Browser lt={lt + 10} show={0} mark="oben" markT={o} />
        </div>
        <svg style={{position: 'absolute', left: 240, top: 1080, overflow: 'visible'}} width={600} height={326} viewBox="0 0 700 380">
          <path d="M50 350 A300 300 0 0 1 650 350" fill="none" stroke="rgba(245,242,234,0.25)" strokeWidth={40} />
          <path d="M50 350 A300 300 0 0 1 350 50" fill="none" stroke={C.red} strokeWidth={40} opacity={0.5} />
          <path d="M350 50 A300 300 0 0 1 650 350" fill="none" stroke={C.gold} strokeWidth={40} opacity={0.5} />
          <g transform={`rotate(${up * 60} 350 350)`}>
            <line x1={350} y1={350} x2={350} y2={90} stroke={C.white} strokeWidth={14} strokeLinecap="round" />
          </g>
          <circle cx={350} cy={350} r={26} fill={C.white} />
        </svg>
        <Abs y={1430}><Txt size={44} weight={700} color={C.dim}>Zufriedenheit</Txt></Abs>
        <Abs y={170}><Rise lt={lt} at={0.04}><Txt size={96}>Und wer oben lag?</Txt></Rise></Abs>
        <Abs y={310}><Slam lt={lt} at={kn - 0.05} from={1.6}><Txt size={96} serif color={C.gold}>Kein bisschen glücklicher.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 16 Dein Gehalt war gestern noch okay. Bis du gehört hast, was dein Kollege kriegt.
  ({lt}) => {
    const ok = at(E.okay, 16), ko = at(E.kollege, 16), kr = at(E.kriegt, 16);
    const check = sp(lt, ok - 0.05);
    const bad = lerp(lt, kr - 0.05, kr + 0.15);
    const col = sp(lt, ko - 0.3, {damping: 14, stiffness: 150, mass: 0.9});
    const j = bad > 0 && bad < 1 ? noise2D('pj', lt * 30, 0) * 30 : 0;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={600} color={bad > 0.5 ? C.red : C.gold} o={0.18} />
        <div style={{position: 'absolute', left: 170, top: 640, width: 600, height: 470, borderRadius: 18, background: '#F2EEE4', transform: `rotate(-4deg) translateX(${j}px)`,
          boxShadow: '0 30px 90px rgba(0,0,0,0.7)', padding: 44, boxSizing: 'border-box'}}>
          <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: C.bg}}>Dein Gehalt</div>
          {[0.9, 0.7, 0.8, 0.5].map((w, k) => <div key={k} style={{marginTop: 30, width: `${w * 100}%`, height: 24, borderRadius: 12, background: 'rgba(14,14,17,0.18)'}} />)}
          <div style={{position: 'absolute', right: 40, bottom: 30, width: 150, height: 150, borderRadius: 75, background: bad > 0.5 ? C.red : C.gold, transform: `scale(${check})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 100, color: C.white}}>{bad > 0.5 ? '✕' : '✓'}</div>
          {bad > 0 && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={600} height={470}>
            <path d="M300 0 L270 120 L330 200 L280 330 L320 470" stroke={C.bg} strokeWidth={8} fill="none" opacity={bad} />
          </svg>}
        </div>
        <Fig x={250} y={1620} s={0.62} face={bad > 0.5 ? 'angry' : 'smile'} color={bad > 0.5 ? C.red : C.white} />
        <div style={{position: 'absolute', left: 0, top: 0, opacity: col, transform: `translateX(${(1 - col) * 400}px)`}}>
          <Fig x={850} y={1620} s={0.62} color={C.gold} face="happy" arm="hips" />
          <Bubble x={830} y={1250} text="$$$" color={C.gold} ink={C.bg} size={70} s={sp(lt, kr - 0.1)} />
        </div>
        <Abs y={180}><Rise lt={lt} at={0.04}><Txt size={86} weight={700} color={C.dim}>Gestern noch</Txt></Rise></Abs>
        <Abs y={280}><Slam lt={lt} at={ok - 0.1} from={1.6}><Txt size={130} color={bad > 0.5 ? C.dim : C.gold} style={{textDecoration: bad > 0.5 ? 'line-through' : 'none', textDecorationColor: C.red}}>okay.</Txt></Slam></Abs>
        <Abs y={430}><Rise lt={lt} at={ko - 0.5}><Txt size={72} serif color={C.red}>Bis du hörst, was</Txt><Txt size={72} serif color={C.red}>dein Kollege kriegt.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 17 Welt A oder Welt B? Schreib's in die Kommentare.
  ({lt, d}) => {
    const a = at(E.welta17, 17), b = at(E.weltb17, 17), c = at(E.kommentare, 17);
    const pa = 1 + 0.08 * Math.max(0, Math.sin(lt * 6)) ** 4, pb = 1 + 0.08 * Math.max(0, Math.sin(lt * 6 + Math.PI)) ** 4;
    const Btn: React.FC<{x: number; l: string; color: string; s: number}> = ({x, l, color, s}) => (
      <div style={{position: 'absolute', left: x - 190, top: 700, width: 380, height: 380, borderRadius: 190, border: `14px solid ${color}`, transform: `scale(${s})`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.03)'}}>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 52, color}}>WELT</div>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 190, color, lineHeight: 0.9}}>{l}</div>
      </div>
    );
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={900} r={620} o={0.15} />
        <Pop lt={lt} at={a - 0.05}><Btn x={290} l="A" color={C.gold} s={pa} /></Pop>
        <Abs y={1110}><Pop lt={lt} at={a + 0.25}><Txt size={80} serif color={C.dim}>oder</Txt></Pop></Abs>
        <Pop lt={lt} at={b - 0.05}><Btn x={790} l="B" color={C.white} s={pb} /></Pop>
        <Abs y={220}><Rise lt={lt} at={0.04}><Txt size={110}>Und du?</Txt></Rise></Abs>
        <div style={{position: 'absolute', left: 340, top: 1240, width: 400, height: 190, borderRadius: 40, background: C.white, opacity: lt > c - 0.3 ? 1 : 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, transform: `scale(${sp(lt, c - 0.3)})`}}>
          {[0, 1, 2].map((k) => <div key={k} style={{width: 34, height: 34, borderRadius: 17, background: C.bg, transform: `translateY(${Math.sin(lt * 9 - k) * 10}px)`}} />)}
        </div>
        <Abs y={1500}><Rise lt={lt} at={Math.min(c - 0.2, d * 0.6)}><Txt size={78} color={C.gold}>Schreib's in die Kommentare.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 18 Und schick das dem, der immer fragt, was du verdienst.
  ({lt, d}) => {
    const p = lerp(lt, 0.1, d * 0.75, 0, 1, Easing.inOut(Easing.quad));
    const x = interpolate(p, [0, 1], [120, 700]);
    const y = interpolate(p, [0, 0.5, 1], [1300, 900, 1020]);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={790} y={1150} r={380} color={C.gold} o={0.15} />
        <Floor y={1440} />
        <Fig x={800} y={1430} s={0.75} arm="point" flip face="smile" />
        <Bubble x={720} y={880} text="Was verdienst du?" color={C.white} ink={C.bg} size={48} o={1 - p * 0.3} s={sp(lt, at(E.verdienst18, 18) - 0.5)} />
        <svg style={{position: 'absolute', left: x - 70, top: y + 120, overflow: 'visible', transform: `rotate(${interpolate(p, [0, 0.5, 1], [-25, -5, 12])}deg)`}} width={140} height={100} viewBox="0 0 140 100">
          <path d="M0 50 L140 0 L95 100 L70 62 Z" fill={C.gold} />
          <path d="M140 0 L70 62" stroke={C.bg} strokeWidth={6} />
        </svg>
        <Abs y={220}><Rise lt={lt} at={0.05}><Txt size={110}>Schick das dem,</Txt></Rise></Abs>
        <Abs y={360}><Rise lt={lt} at={d * 0.25}><Txt size={86} color={C.gold}>der immer fragt,</Txt><Txt size={86} color={C.gold}>was du verdienst.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 19 Dein Denkzettel: Zettel fällt von oben und pendelt aus
  ({lt}) => {
    const p = sp(lt, 0.02, {damping: 7, stiffness: 140, mass: 0.8});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={900} r={600} o={0.2} />
        <CoinRain t={lt} n={10} o={0.25} speed={0.5} />
        <div style={{position: 'absolute', left: 140, top: 600, width: 800, height: 640, background: '#F2EEE4', borderRadius: 10, border: `6px solid ${C.gold}`,
          transform: `translateY(${(1 - p) * -1300}px) rotate(${(1 - p) * -18 + 3}deg)`, transformOrigin: '50% 0%', boxShadow: '0 40px 120px rgba(0,0,0,0.8)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 78px, rgba(14,14,17,0.12) 78px 82px)'}}>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 130, color: C.bg}}>Dein</div>
          <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 108, color: C.red, letterSpacing: 2}}>DENKZETTEL</div>
        </div>
      </AbsoluteFill>
    );
  },
  // 20 Loop: der Einstieg noch einmal, am Ende genau Frame 1
  ({lt, d}) => {
    const k: HookK = {mit: at(E.fresse2, 20) + 0.45, goenn: at(E.goenn2, 20), end: at(lastWord(20), 20)};
    const back = lerp(lt, d - 0.4, d - 0.03);
    return (
      <AbsoluteFill>
        <HookScene lt={lt} k={k} />
        <AbsoluteFill style={{opacity: back}}><HookScene lt={0} k={K0} /></AbsoluteFill>
      </AbsoluteFill>
    );
  },
];

// ---------- Übergänge: nie zweimal hintereinander gleich; neu: split (Bild teilt sich) und flip (Münzwurf) ----------
type Tr = 'cut' | 'zoom' | 'whip' | 'glitch' | 'iris' | 'punch' | 'drop' | 'spin' | 'slide' | 'flash' | 'split' | 'flip';
const TRANS: Tr[] = ['cut', 'zoom', 'whip', 'split', 'flip', 'punch', 'glitch', 'flash', 'drop', 'spin', 'slide', 'split', 'punch', 'iris', 'whip', 'slide', 'glitch', 'zoom', 'whip', 'flash', 'punch'];
// Brennpunkt im Bild der alten Szene (zoom) bzw. der neuen (iris)
const FOCUS: [number, number][] = [[540, 960], [650, 1240], [540, 960], [540, 960], [540, 960], [540, 960], [540, 960], [540, 960], [540, 960], [540, 960],
  [540, 960], [540, 960], [540, 960], [540, 1030], [540, 960], [540, 960], [540, 960], [690, 1040], [540, 960], [540, 960], [540, 960]];

const Layer: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <AbsoluteFill style={{background: C.bg, ...style}}>{children}</AbsoluteFill>
);

// Untertitel: ganze Zeile, gesprochenes Wort in Gold
const Captions: React.FC<{t: number}> = ({t}) => {
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.15 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.15));
  if (li <= 0 || li >= 19 || t > SEGS[li].end + 0.5) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1700, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 18px'}}>
      {ws.map((w, k) => {
        const on = k <= cur;
        const now = k === cur && t < w.end + 0.25;
        return (
          <span key={k} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 48, color: now ? C.gold : on ? C.white : 'rgba(245,242,234,0.4)',
            transform: `scale(${now ? 1.08 : 1})`, display: 'inline-block', textShadow: '0 4px 18px rgba(0,0,0,1), 0 0 4px rgba(0,0,0,1)'}}>{w.text}</span>
        );
      })}
    </div>
  );
};

export const Neid: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cam = useCam(t, f);
  const i = sceneAt(t);
  const lt = t - FROM[i];
  const Sc = scenes[i];
  const kind = TRANS[i];
  const p = Math.min(1, lt / TR);
  const e = Easing.inOut(Easing.cubic)(p);
  const inTr = i > 0 && p < 1;
  const Prev = i > 0 ? scenes[i - 1] : null;
  const prev = Prev && inTr ? <Prev lt={t - FROM[i - 1]} d={TO[i - 1] - FROM[i - 1]} /> : null;
  const cur = <Sc lt={lt} d={TO[i] - FROM[i]} />;
  const [fx, fy] = FOCUS[i];

  let body: React.ReactNode = <Layer>{cur}</Layer>;
  if (inTr) {
    if (kind === 'zoom') {
      const so = Math.exp(Math.log(6) * Easing.in(Easing.cubic)(p));
      const si = interpolate(p, [0.35, 1], [0.72, 1], {...clamp, easing: Easing.out(Easing.cubic)});
      const burst = interpolate(p, [0.25, 0.45, 0.75], [0, 1, 0], clamp);
      body = (
        <>
          <Layer style={{transform: `scale(${so})`, transformOrigin: `${fx}px ${fy}px`, filter: `blur(${p * 16}px)`}}>{prev}</Layer>
          <Layer style={{transform: `scale(${si})`, transformOrigin: `${fx}px ${fy}px`, filter: `blur(${interpolate(p, [0.35, 1], [14, 0], clamp)}px)`, opacity: interpolate(p, [0.35, 0.55], [0, 1], clamp)}}>{cur}</Layer>
          <AbsoluteFill style={{background: `radial-gradient(circle at ${fx}px ${fy}px, rgba(255,225,215,${burst}) 0%, rgba(208,69,58,${burst * 0.7}) 35%, rgba(14,14,17,0) 75%)`}} />
        </>
      );
    } else if (kind === 'whip') {
      body = (
        <>
          <Layer style={{transform: `translateX(${-e * 1080}px)`, filter: `blur(${e * 34}px)`}}>{prev}</Layer>
          <Layer style={{transform: `translateX(${(1 - e) * 1080}px)`, filter: `blur(${(1 - e) * 34}px)`}}>{cur}</Layer>
        </>
      );
    } else if (kind === 'slide') {
      body = (
        <>
          <Layer style={{transform: `translateY(${-e * 1920}px) scale(${1 - e * 0.15})`, filter: `blur(${e * 20}px)`}}>{prev}</Layer>
          <Layer style={{transform: `translateY(${(1 - e) * 1920}px)`, filter: `blur(${(1 - e) * 20}px)`}}>{cur}</Layer>
        </>
      );
    } else if (kind === 'drop') {
      body = (
        <>
          <Layer style={{filter: `brightness(${1 - e * 0.7})`, transform: `scale(${1 - e * 0.08})`}}>{prev}</Layer>
          <Layer style={{transform: `translateY(${-(1 - Easing.out(Easing.back(1.2))(p)) * 1920}px)`, filter: `blur(${(1 - e) * 24}px)`}}>{cur}</Layer>
        </>
      );
    } else if (kind === 'iris') {
      body = (
        <>
          <Layer>{prev}</Layer>
          <Layer style={{clipPath: `circle(${e * 2300}px at ${fx}px ${fy}px)`}}>{cur}</Layer>
          <div style={{position: 'absolute', left: fx - e * 2300, top: fy - e * 2300, width: e * 4600, height: e * 4600, borderRadius: '50%',
            border: `${14 * (1 - e)}px solid ${C.gold}`, opacity: 1 - e}} />
        </>
      );
    } else if (kind === 'punch') {
      body = <Layer style={{transform: `scale(${1 + (1 - e) * 0.4})`, filter: `blur(${(1 - e) * 18}px)`}}>{cur}</Layer>;
    } else if (kind === 'spin') {
      body = <Layer style={{transform: `rotate(${(1 - e) * -180}deg) scale(${1 + (1 - e) * 0.5})`, filter: `blur(${(1 - e) * 22}px)`}}>{cur}</Layer>;
    } else if (kind === 'glitch') {
      const j = lt < 0.2 ? (Math.floor(lt * 60) % 2 ? 26 : -20) : 0;
      body = (
        <Layer style={{transform: `translateX(${j}px)`,
          filter: lt < 0.22 ? `drop-shadow(16px 0 0 rgba(208,69,58,0.85)) drop-shadow(-16px 0 0 rgba(217,168,78,0.85))` : undefined}}>{cur}</Layer>
      );
    } else if (kind === 'split') {
      body = (
        <>
          <Layer>{cur}</Layer>
          <Layer style={{clipPath: 'inset(0 50% 0 0)', transform: `translateX(${-e * 560}px)`, background: 'transparent'}}>{prev}</Layer>
          <Layer style={{clipPath: 'inset(0 0 0 50%)', transform: `translateX(${e * 560}px)`, background: 'transparent'}}>{prev}</Layer>
          <div style={{position: 'absolute', left: 536, top: 0, width: 8, height: 1920, background: C.gold, opacity: 1 - e, boxShadow: `0 0 40px ${C.gold}`}} />
        </>
      );
    } else if (kind === 'flip') {
      const a = p < 0.5 ? Easing.in(Easing.cubic)(p * 2) * 90 : -(1 - Easing.out(Easing.cubic)((p - 0.5) * 2)) * 90;
      body = (
        <AbsoluteFill style={{perspective: 1800, background: C.bg}}>
          <Layer style={{transform: `rotateY(${a}deg)`}}>{p < 0.5 ? prev : cur}</Layer>
        </AbsoluteFill>
      );
    }
  }
  const flash = Math.max(
    kind === 'flash' && t >= FROM[i] ? Math.exp(-lt * 9) : 0,
    t >= E.aha ? Math.exp(-(t - E.aha) * 8) * 0.8 : 0,
    t >= E.kriegt ? Math.exp(-(t - E.kriegt) * 10) * 0.3 : 0,
  );
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Audio src={staticFile('ep-neid/mix.wav')} />
      <AbsoluteFill style={{transform: `translate(${cam.x}px, ${cam.y}px) rotate(${cam.r}deg) scale(${1.03 * cam.s})`}}>
        {body}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: C.white, opacity: flash * 0.85, pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
