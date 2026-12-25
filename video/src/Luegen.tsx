import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, F} from './theme';
import tl from '../public/ep-luegen/timeline.json';

// Paket 26 "Lügen". Belege: Feldman, Forrest & Happ 2002 (Basic and Applied Social Psychology 24),
// DePaulo u. a. 1996 (JPSP 70). Bildidee: Party voller Sprechblasen, jede bekommt den Stempel LÜGE, Standbild auf dich.
// Schnitt-Technik neu in diesem Video: Masken-Reveal für Text, Textmarker-Wisch, mitlaufender Lügen-Zähler (HUD),
// Karten-Flip der Sprechblase, Chat mit Tastatur, Strich-Animation, Schnittspuren mit Markern, Eisberg-Kamerafahrt,
// Übergänge Stretch, 3D-Stapel, vertikaler Whip, App-Wechsler, Lamellen, Zoom-Blur, Linsen-Zoom, Kreis-Pop.
// Alles gezeichnet, keine Fotos. Keine Musik im Video: Der Nutzer legt "Dreamers" in TikTok darunter.
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const LUEGEN_DURATION = Math.round(END * 30);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, Math.max(b, a + 0.01)], [from, to], {...clamp, easing: e});
const sp = (t: number, at: number, cfg = {damping: 13, stiffness: 190, mass: 0.8}) =>
  spring({frame: Math.round((t - at) * 30), fps: 30, config: cfg});

// ---------- Szenenplan: Szene i beginnt kurz vor ihrer ersten Zeile ----------
const SCENE_LINE = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 17, 18, 19, 20, 21];
const LEAD = 0.2;
const FROM = SCENE_LINE.map((l, i) => (i === 0 ? 0 : Math.max(SEGS[l].start - LEAD, SEGS[SCENE_LINE[i - 1]].start + 0.4)));
const TO = FROM.map((_, i) => (i < FROM.length - 1 ? FROM[i + 1] : END));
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
// Text, der Buchstabe für Buchstabe zittert (Stottern)
const Stutter: React.FC<{text: string; lt: number; size: number; color?: string; amp?: number}> = ({text, lt, size, color = C.white, amp = 10}) => (
  <div style={{display: 'flex', justifyContent: 'center'}}>
    {text.split('').map((ch, k) => (
      <span key={k} style={{fontFamily: F.sans, fontWeight: 900, fontSize: size, color, display: 'inline-block', whiteSpace: 'pre',
        transform: `translate(${noise2D('sx' + k, lt * 9, k) * amp}px, ${noise2D('sy' + k, k, lt * 9) * amp}px)`,
        textShadow: '0 6px 30px rgba(0,0,0,0.95)'}}>{ch}</span>
    ))}
  </div>
);
const Glow: React.FC<{x: number; y: number; r: number; color?: string; o?: number}> = ({x, y, r, color = C.gold, o = 0.16}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r,
    background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, opacity: o}} />
);
const Floor: React.FC<{y?: number; o?: number}> = ({y = 1420, o = 0.35}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 4, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, opacity: o}} />
);
const Quelle: React.FC<{lt: number; at: number; y?: number; children: React.ReactNode}> = ({lt, at, y = 1520, children}) => (
  <Abs y={y}><Rise lt={lt} at={at}><Txt size={40} weight={600} color={C.dim}>{children}</Txt></Rise></Abs>
);
const TopFade: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0.9) 0%, rgba(14,14,17,0) 30%)'}} />;

type Face = 'none' | 'smile' | 'flat' | 'sad' | 'scared' | 'happy';
const FACES: Record<Face, string> = {
  none: '',
  smile: 'M80 72 Q100 90 120 72',
  happy: 'M78 68 Q100 98 122 68 Z',
  flat: 'M84 78 L116 78',
  sad: 'M82 86 Q100 68 118 86',
  scared: 'M88 82 Q100 70 112 82 Q100 92 88 82',
};
type Arm = 'down' | 'point' | 'up' | 'phone' | 'walk' | 'push' | 'block' | 'knees';
const ARMS: Record<Arm, string> = {
  down: 'M100 140 L58 235 M100 140 L142 235',
  point: 'M100 140 L58 235 M100 140 L196 118',
  up: 'M100 140 L45 55 M100 140 L155 55',
  phone: 'M100 140 L58 235 M100 140 L150 160 L158 86',
  walk: 'M100 140 L70 230 M100 140 L135 225',
  push: 'M100 140 L190 150 M100 140 L185 120',
  block: 'M100 140 L30 120 M100 140 L170 120',
  knees: 'M100 140 L120 200 L150 215 M100 140 L80 205 L130 220',
};
// Strichfigur. Füße bei (x, y), Höhe 400 * s.
const Fig: React.FC<{x: number; y: number; s?: number; color?: string; arm?: Arm; flip?: boolean; rot?: number; o?: number; step?: number; face?: Face;
  sit?: boolean; flashOn?: boolean; style?: React.CSSProperties}> =
  ({x, y, s = 1, color = C.white, arm = 'down', flip, rot = 0, o = 1, step, face = 'none', sit, flashOn, style}) => {
    const k = step === undefined ? 0 : Math.sin(step) * 24;
    const legs = sit ? 'M100 260 L165 262 L165 385 M100 260 L150 280 L150 385' : `M100 260 L${62 + k} 385 M100 260 L${138 - k} 385`;
    return (
      <svg style={{position: 'absolute', left: x - 100 * s, top: y - 400 * s, overflow: 'visible', opacity: o,
        transform: `scaleX(${flip ? -1 : 1}) rotate(${rot}deg)`, transformOrigin: '50% 100%', ...style}} width={200 * s} height={400 * s} viewBox="0 0 200 400">
        <g fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
          <circle cx={100} cy={60} r={42} />
          <path d={`M100 102 L100 260 ${legs} ${ARMS[arm]}`} />
        </g>
        {arm === 'phone' && (
          <g>
            {flashOn && <circle cx={158} cy={60} r={70} fill="url(#phoneflash)" />}
            <rect x={140} y={34} width={36} height={60} rx={7} fill={flashOn ? '#FFFFFF' : C.bg} stroke={color} strokeWidth={6} />
          </g>
        )}
        {face !== 'none' && (
          <g fill={face === 'happy' ? color : 'none'} stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
            <circle cx={86} cy={54} r={face === 'scared' ? 6 : 4} fill={color} />
            <circle cx={114} cy={54} r={face === 'scared' ? 6 : 4} fill={color} />
            <path d={FACES[face]} />
          </g>
        )}
      </svg>
    );
  };
// Mensch am Boden, Kopf links
const HookText: React.FC<{s?: number; o?: number; y?: number}> = ({s = 1, o = 1, y = 140}) => (
  <Abs y={y} style={{opacity: o, transform: `scale(${s})`, transformOrigin: '50% 0%'}}>
    <Txt size={170} weight={900} style={{letterSpacing: -4}}>HALT DEINE</Txt>
    <Txt size={210} weight={900} color={C.red} style={{letterSpacing: -5}}>FRESSE.</Txt>
  </Abs>
);


// ---------- Kamera-Wackler auf den Schlägen ----------
const IMPACTS: [number, number][] = [[E.fresse, 26], [E.kein1 - 0.08, 18], [E.ehrlich1, 16], [E.gut + 0.25, 16], [E.super + 0.25, 16],
  [E.gleich + 0.25, 16], [E.jahr, 12], [E.aha, 46], [E.drei, 14], [E.zehn11, 14], [E.fremden, 14], [E.mag, 22], [E.bemerkt, 30], [E.mitzaehlst, 26],
  [E.null + 0.2, 26], [E.fresse2, 26], [E.kein2 - 0.08, 18]];
const useCam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) {
    const d = t - i;
    if (d >= 0 && d < 0.7) amp += a * Math.exp(-d * 7);
  }
  const drift = 1 + 0.012 * Math.sin((t / END) * Math.PI * 2 * 6);
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03, s: drift, amp};
};

// ---------- Neue Bausteine ----------
// Text, der aus einer unsichtbaren Kante nach oben herausfährt (Masken-Reveal)
const Reveal: React.FC<{lt: number; at: number; children: React.ReactNode; dist?: number}> = ({lt, at, children, dist = 1.1}) => {
  if (lt < at - 0.02) return null;
  const p = Easing.out(Easing.exp)(Math.min(1, Math.max(0, (lt - at) / 0.45)));
  return <div style={{overflow: 'hidden', paddingBottom: 12}}><div style={{transform: `translateY(${(1 - p) * dist * 100}%)`}}>{children}</div></div>;
};
// Textmarker, der hinter ein Wort wischt
const Marker: React.FC<{lt: number; at: number; color?: string; ink?: string; children: React.ReactNode}> = ({lt, at, color = C.gold, ink = C.bg, children}) => {
  const p = lerp(lt, at, at + 0.3, 0, 1, Easing.out(Easing.cubic));
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '0 14px', whiteSpace: 'nowrap'}}>
      <span>{children}</span>
      <span style={{position: 'absolute', inset: 0, padding: '0 14px', background: color, color: ink, borderRadius: 8, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}}>{children}</span>
    </span>
  );
};
const Bubble: React.FC<{x: number; y: number; text: string; color?: string; ink?: string; s?: number; size?: number; tail?: 'l' | 'r'; rot?: number; o?: number}> =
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
// Roter Stempel "LÜGE"
const Stamp: React.FC<{x: number; y: number; lt: number; at: number; text?: string; rot?: number; size?: number}> = ({x, y, lt, at, text = 'LÜGE', rot = -12, size = 60}) => {
  if (lt < at - 0.02) return null;
  const p = sp(lt, at, {damping: 14, stiffness: 380, mass: 0.6});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${interpolate(p, [0, 1], [2.6, 1])})`, opacity: Math.min(1, p * 3)}}>
      <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: size, color: C.red, border: `${size * 0.1}px solid ${C.red}`, borderRadius: size * 0.16, padding: `${size * 0.05}px ${size * 0.3}px`,
        letterSpacing: size * 0.06, background: 'rgba(14,14,17,0.55)', whiteSpace: 'nowrap', boxShadow: `0 0 ${size * 0.5}px rgba(208,69,58,0.35)`}}>{text}</div>
    </div>
  );
};
// Zähler oben rechts: deine Lügen heute
const lieCount = (t: number) => {
  let n = 0;
  for (const k of [E.gut + 0.25, E.super + 0.25, E.gleich + 0.25, E.mag]) if (t >= k) n++;
  if (t >= E.bemerkt) n += Math.floor((t - E.bemerkt) * 14);
  return n;
};
const Hud: React.FC<{t: number}> = ({t}) => {
  if (t < E.z2 - 0.1 || t > E.z18 - 0.2) return null;
  const inn = lerp(t, E.z2 - 0.1, E.z2 + 0.3, 0, 1, Easing.out(Easing.back(1.6)));
  const out = lerp(t, E.z18 - 0.5, E.z18 - 0.2);
  const n = lieCount(t);
  const bumps = [E.gut + 0.25, E.super + 0.25, E.gleich + 0.25, E.mag];
  let bump = 0;
  for (const b of bumps) if (t >= b && t < b + 0.4) bump = Math.max(bump, Math.exp(-(t - b) * 9));
  const broken = t >= E.mitzaehlst;
  const j = broken ? noise2D('hj', t * 30, 0) * 12 : 0;
  return (
    <div style={{position: 'absolute', right: 40, top: 46, opacity: (1 - out) * Math.min(1, inn * 2), transform: `scale(${inn * (1 + bump * 0.25)}) translateX(${j}px)`, transformOrigin: '100% 0%',
      display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(14,14,17,0.82)', border: `3px solid ${bump > 0.1 || broken ? C.red : 'rgba(245,242,234,0.35)'}`, borderRadius: 40, padding: '10px 26px'}}>
      <div style={{width: 18, height: 18, borderRadius: 9, background: C.red, opacity: Math.floor(t * 2) % 2 ? 1 : 0.35}} />
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 30, color: C.dim, letterSpacing: 2}}>DEINE LÜGEN HEUTE</div>
      <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 56, color: broken ? C.red : C.white, minWidth: 70, textAlign: 'right'}}>{broken ? '???' : n}</div>
    </div>
  );
};
const Phone: React.FC<{x: number; y: number; w: number; h: number; children: React.ReactNode; rot?: number; glow?: number}> = ({x, y, w, h, children, rot = 0, glow = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: w * 0.12, background: '#0A0A0D', border: `${w * 0.025}px solid #2A2A31`,
    transform: `rotate(${rot}deg)`, boxShadow: `0 40px 120px rgba(0,0,0,0.8), 0 0 ${80 * glow}px rgba(160,200,255,${0.35 * glow})`, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: '50%', top: w * 0.03, width: w * 0.28, height: w * 0.06, borderRadius: w * 0.03, background: '#000', transform: 'translateX(-50%)', zIndex: 3}} />
    {children}
  </div>
);
const Donut: React.FC<{x: number; y: number; r: number; p: number; color: string; pulse?: number}> = ({x, y, r, p, color, pulse = 0}) => {
  const c = 2 * Math.PI * r;
  return (
    <svg style={{position: 'absolute', left: x - r - 40, top: y - r - 40, overflow: 'visible', transform: `scale(${1 + pulse * 0.05})`}} width={2 * r + 80} height={2 * r + 80} viewBox={`${-r - 40} ${-r - 40} ${2 * r + 80} ${2 * r + 80}`}>
      <circle r={r} fill="none" stroke="rgba(245,242,234,0.12)" strokeWidth={56} />
      <circle r={r} fill="none" stroke={color} strokeWidth={56} strokeDasharray={`${c * p} ${c}`} transform="rotate(-90)" strokeLinecap={p > 0.01 ? 'round' : 'butt'}
        style={{filter: `drop-shadow(0 0 18px ${color})`}} />
    </svg>
  );
};
// Gebäude, das sich selbst zeichnet (Strich-Animation)
const DrawOn: React.FC<{d: string; p: number; color?: string; w?: number; len?: number}> = ({d, p, color = C.gold, w = 6, len = 3000}) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
);

// ---------- Einstieg und Loop: Party voller Lügen, Standbild auf dich ----------
const PARTY: {x: number; y: number; s: number; flip?: boolean; you?: boolean; say: string; bx: number; by: number}[] = [
  {x: 170, y: 1330, s: 0.55, say: 'Klar, gern!', bx: 210, by: 1060},
  {x: 400, y: 1290, s: 0.52, flip: true, say: 'Lecker!', bx: 420, by: 920},
  {x: 660, y: 1290, s: 0.52, say: 'Hab ich nicht gesehen.', bx: 700, by: 1040},
  {x: 900, y: 1330, s: 0.55, flip: true, say: 'Bin gleich da!', bx: 860, by: 880},
  {x: 300, y: 1680, s: 0.85, say: 'Voll schön!', bx: 260, by: 1190},
  {x: 760, y: 1700, s: 0.88, flip: true, you: true, say: "Mir geht's gut!", bx: 760, by: 1290},
];
const YOU = PARTY[5];
const Party: React.FC<{t: number; frozen?: boolean; youColor?: string; dim?: number}> = ({t, frozen, youColor = C.white, dim = 0}) => (
  <>
    <Glow x={540} y={1250} r={620} color={C.gold} o={0.14} />
    <Glow x={760} y={1500} r={360} color={C.red} o={0.18} />
    {/* Lichterkette */}
    <svg style={{position: 'absolute', left: 0, top: 640, overflow: 'visible'}} width={1080} height={200}>
      <path d="M-20 40 Q270 160 540 60 T1100 70" fill="none" stroke="rgba(245,242,234,0.3)" strokeWidth={3} />
      {Array.from({length: 11}).map((_, k) => {
        const x = -20 + k * 112;
        const y = 40 + Math.sin((k / 10) * Math.PI * 2) * 40 + 30;
        return <circle key={k} cx={x} cy={y} r={9} fill={k % 2 ? C.gold : C.white} opacity={frozen ? 0.8 : 0.5 + 0.5 * Math.abs(Math.sin(t * 4 + k))} />;
      })}
    </svg>
    <Floor y={1340} o={0.2} />
    {PARTY.map((p, k) => (
      <Fig key={k} x={p.x} y={p.y} s={p.s} flip={p.flip} face={p.you ? 'smile' : 'smile'} arm={k % 3 === 0 ? 'up' : 'down'} color={p.you ? youColor : 'rgba(245,242,234,0.8)'} />
    ))}
    {PARTY.map((p, k) => {
      const tk = 0.04 + k * 0.17;
      if (t < tk) return null;
      const s = sp(t, tk, {damping: 10, stiffness: 280, mass: 0.55});
      return (
        <div key={k} style={{opacity: p.you ? 1 : 1 - dim * 0.92}}>
          <Bubble x={p.bx} y={p.by} text={p.say} s={s * (0.55 + p.s * 0.5)} size={46} tail={p.flip ? 'r' : 'l'} color={p.you ? C.white : 'rgba(245,242,234,0.92)'} />
          <Stamp x={p.bx + 70} y={p.by - 100} lt={t} at={tk + 0.13} size={30 + p.s * 16} rot={-14 + k * 5} />
        </div>
      );
    })}
  </>
);
type HookK = {kein: number; ehrlich: number};
const HookScene: React.FC<{lt: number; k: HookK}> = ({lt, k}) => {
  const cut = Math.min(k.kein - 0.06, 1.4);
  if (lt < cut) {
    const push = 1.05 + lt * 0.1;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: `scale(${push}) rotate(${1 - lt * 0.8}deg)`, transformOrigin: '60% 72%'}}>
          <Party t={lt + 0.35} />
        </AbsoluteFill>
        <TopFade />
        <HookText y={250} s={0.97 - Math.min(lt, 0.25) * 0.12} />
      </AbsoluteFill>
    );
  }
  const l2 = lt - cut;
  const zoom = lerp(l2, 0, 0.32, 0, 1, Easing.out(Easing.exp));
  const ring = lerp(l2, 0.08, 0.45, 0, 1, Easing.out(Easing.cubic));
  const ox = YOU.x, oy = YOU.y - 320;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{transform: `scale(${1 + zoom * 0.38})`, transformOrigin: `${ox}px ${oy}px`, filter: `grayscale(${0.6 * zoom}) contrast(${1 + 0.25 * zoom})`}}>
        <AbsoluteFill style={{transform: `scale(${1.05 + cut * 0.1}) rotate(${1 - cut * 0.8}deg)`, transformOrigin: '60% 72%'}}>
          <Party t={cut + 0.35} frozen youColor={C.gold} dim={zoom} />
        </AbsoluteFill>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <ellipse cx={ox} cy={oy + 40} rx={230} ry={330} fill="none" stroke={C.red} strokeWidth={14} strokeLinecap="round"
            strokeDasharray={1900} strokeDashoffset={1900 * (1 - ring)} transform={`rotate(10 ${ox} ${oy})`} />
        </svg>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 150, top: 1110, opacity: ring, transform: `scale(${0.6 + 0.4 * sp(lt, cut + 0.1)}) rotate(-6deg)`}}>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 150, color: C.red, letterSpacing: -4, textShadow: '0 8px 40px rgba(0,0,0,0.9)'}}>DU.</div>
      </div>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ring}} width={1080} height={1920}>
        <path d={`M380 1290 Q${450} ${1380} ${505 + 15 * ring} ${1410}`} fill="none" stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        <path d="M478 1395 L515 1414 L476 1432" fill="none" stroke={C.red} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', inset: 28, border: `4px solid rgba(245,242,234,${0.35 * zoom})`, borderRadius: 10}} />
      <div style={{position: 'absolute', left: 60, top: 1830, fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: C.dim, opacity: zoom}}>❚❚ STANDBILD</div>
      <TopFade />
      <HookText s={0.72} y={250} />
      <Abs y={600}><Rise lt={lt} at={cut + 0.05}><Txt size={90} weight={800}>bist kein</Txt></Rise></Abs>
      <Abs y={705}><Slam lt={lt} at={Math.max(cut + 0.15, k.ehrlich - 0.05)} from={1.8}><Txt size={118} serif color={C.gold}>ehrlicher Mensch.</Txt></Slam></Abs>
    </AbsoluteFill>
  );
};

// ---------- Szenen ----------
type SceneFC = React.FC<{lt: number; d: number}>;
const K0: HookK = {kein: E.kein1, ehrlich: E.ehrlich1};
const scenes: SceneFC[] = [
  // 0 Einstieg
  ({lt}) => <HookScene lt={lt} k={K0} />,
  // 1 Du lügst in fast jedem Gespräch. Und merkst es nicht mal. Gesprächs-Zeitleiste mit Lügen-Markern
  ({lt, d}) => {
    const g = at(E.gespraech, 1), m = at(E.merkst, 1);
    const ph = lerp(lt, 0, d, 120, 960, Easing.linear);
    const fade = lerp(lt, m - 0.1, m + 0.5, 1, 0.08);
    const marks = [180, 260, 340, 430, 520, 610, 700, 790, 880];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1150} r={600} o={0.12} />
        {/* zwei Spuren wie im Schnittprogramm */}
        {[0, 1].map((lane) => (
          <div key={lane} style={{position: 'absolute', left: 80, top: 1000 + lane * 190, width: 920, height: 150, borderRadius: 18, background: 'rgba(245,242,234,0.05)', border: '2px solid rgba(245,242,234,0.15)', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 16, top: 10, fontFamily: F.sans, fontWeight: 700, fontSize: 26, color: C.dim}}>{lane ? 'ER' : 'DU'}</div>
            <svg style={{position: 'absolute', left: 0, top: 0}} width={920} height={150}>
              {Array.from({length: 90}).map((_, k) => {
                const on = Math.sin(k * 0.37 + lane * 2) > -0.2;
                const h = on ? 14 + Math.abs(noise2D('wf' + lane, k / 4, 0)) * 90 : 4;
                return <rect key={k} x={10 + k * 10} y={75 - h / 2} width={6} height={h} rx={3} fill={lane ? 'rgba(245,242,234,0.45)' : C.white} opacity={10 + k * 10 < ph - 80 ? 1 : 0.3} />;
              })}
            </svg>
          </div>
        ))}
        {marks.map((x, k) => {
          const tk = 0.3 + k * 0.17;
          if (lt < tk || ph < x) return null;
          const p = sp(lt, tk, {damping: 9, stiffness: 300, mass: 0.5});
          return (
            <div key={k} style={{position: 'absolute', left: x, top: 960, opacity: fade, transform: `scale(${p})`, transformOrigin: '50% 100%'}}>
              <div style={{width: 6, height: 250, background: C.red, marginLeft: 13}} />
              <div style={{position: 'absolute', top: -34, left: 0, width: 32, height: 32, borderRadius: 6, background: C.red, transform: 'rotate(45deg)'}} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: ph, top: 940, width: 6, height: 420, background: C.gold, boxShadow: `0 0 20px ${C.gold}`}} />
        <Abs y={260}><Reveal lt={lt} at={0.02}><Txt size={110}>Du lügst in</Txt></Reveal></Abs>
        <Abs y={390}><Reveal lt={lt} at={g - 0.45}><Txt size={96}><Marker lt={lt} at={g - 0.15}>fast jedem Gespräch.</Marker></Txt></Reveal></Abs>
        <Abs y={1460}><Rise lt={lt} at={m - 0.25}><Txt size={96} serif color={C.red}>Und merkst es nicht mal.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 2 Jemand fragt, wie es dir geht. Du sagst: gut. Sprechblase dreht sich um und zeigt die Wahrheit
  ({lt}) => {
    const f = at(E.fragt, 2), g = at(E.gut, 2);
    const flip = lerp(lt, g + 0.35, g + 0.75, 0, 180, Easing.inOut(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={300} y={1300} r={420} o={0.12} />
        <Glow x={780} y={1300} r={420} color={C.red} o={0.12} />
        <Floor y={1640} />
        <Fig x={260} y={1640} s={0.95} face="smile" arm="point" />
        <Fig x={800} y={1640} s={0.95} flip face={flip > 90 ? 'sad' : 'smile'} color={C.gold} />
        <Pop lt={lt} at={f}><Bubble x={300} y={1150} text="Wie geht's?" size={56} /></Pop>
        {lt > g - 0.08 && (
          <div style={{position: 'absolute', left: 780, top: 1080, perspective: 1200, transform: `translate(-50%, -100%) scale(${sp(lt, g - 0.05, {damping: 9, stiffness: 280, mass: 0.6})})`}}>
            <div style={{transform: `rotateY(${flip}deg)`, transformStyle: 'preserve-3d', position: 'relative', width: 420, height: 170}}>
              <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: C.white, borderRadius: 80, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: F.sans, fontWeight: 900, fontSize: 96, color: C.bg}}>Gut!</div>
              <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: C.red, borderRadius: 80, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 84, color: C.white}}>Beschissen.</div>
            </div>
          </div>
        )}
        <Stamp x={820} y={760} lt={lt} at={g + 0.25} text="LÜGE #1" size={64} />
        <Abs y={250}><Reveal lt={lt} at={0.02}><Txt size={92}>Jemand fragt,</Txt></Reveal></Abs>
        <Abs y={360}><Reveal lt={lt} at={f + 0.2}><Txt size={92} color={C.dim} weight={700}>wie es dir geht.</Txt></Reveal></Abs>
        <Abs y={480}><Slam lt={lt} at={g - 0.35} from={1.5}><Txt size={110} serif color={C.gold}>Du sagst: gut.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 3 Das Essen war mies. Du sagst: super. Teller mit Fliege, Daumen hoch
  ({lt}) => {
    const mi = at(E.mies, 3), su = at(E.super, 3);
    const fx = 540 + Math.cos(lt * 5) * 180, fy = 1170 + Math.sin(lt * 9) * 70;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1250} r={520} color={C.gold} o={0.12} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <ellipse cx={540} cy={1330} rx={380} ry={120} fill="#E9E5DA" />
          <ellipse cx={540} cy={1320} rx={290} ry={84} fill="none" stroke="rgba(14,14,17,0.12)" strokeWidth={8} />
          <path d={`M400 1320 Q450 ${1240 + Math.sin(lt * 3) * 6} 540 1270 Q620 ${1230 + Math.cos(lt * 3) * 6} 680 1320 Q560 1360 400 1320 Z`} fill="#7C8A57" />
          <path d="M470 1300 q20 -16 40 0 M560 1290 q14 -12 30 0" stroke="#4D5A33" strokeWidth={6} fill="none" />
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${470 + k * 70} 1210 q${18 * Math.sin(lt * 4 + k)} -40 0 -80 q${-18 * Math.sin(lt * 4 + k)} -40 0 -80`} stroke="rgba(150,180,110,0.7)" strokeWidth={8} fill="none"
              opacity={0.4 + 0.4 * Math.sin(lt * 3 + k)} />
          ))}
          {/* Fliege */}
          <g transform={`translate(${fx} ${fy})`}>
            <ellipse rx={10} ry={8} fill={C.white} />
            <ellipse cx={-9} cy={-10} rx={10} ry={6} fill="rgba(245,242,234,0.5)" transform={`rotate(${Math.sin(lt * 80) * 30})`} />
            <ellipse cx={9} cy={-10} rx={10} ry={6} fill="rgba(245,242,234,0.5)" transform={`rotate(${-Math.sin(lt * 80) * 30})`} />
          </g>
        </svg>
        <Fig x={860} y={1720} s={0.8} flip face="smile" arm="up" color={C.gold} />
        {lt > su - 0.1 && <Bubble x={820} y={1330} text="Super!" size={70} tail="r" s={sp(lt, su - 0.08, {damping: 9, stiffness: 280, mass: 0.6})} />}
        <Stamp x={300} y={1580} lt={lt} at={su + 0.25} text="LÜGE #2" size={64} rot={8} />
        <Abs y={250}><Reveal lt={lt} at={0.02}><Txt size={110}>Das Essen war</Txt></Reveal></Abs>
        <Abs y={380}><Slam lt={lt} at={mi - 0.05} from={2}><Txt size={170} weight={900} color={C.red}>mies.</Txt></Slam></Abs>
        <Abs y={600}><Rise lt={lt} at={su - 0.45}><Txt size={96} serif color={C.gold}>Du sagst: super.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 4 Du liegst noch im Bett. Du schreibst: bin gleich da. Chat auf dem Handy
  ({lt}) => {
    const sc = at(E.schreibst, 4), da = at(E.da5, 4);
    const txt = 'Bin gleich da!';
    const typed = Math.floor(lerp(lt, sc, da - 0.05, 0, txt.length, Easing.linear));
    const sent = lerp(lt, da + 0.1, da + 0.4, 0, 1, Easing.out(Easing.back(1.4)));
    return (
      <AbsoluteFill style={{background: '#0B0B10'}}>
        {/* Bett */}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <rect x={-40} y={1380} width={1160} height={600} rx={60} fill="#1A1A22" />
          <path d={`M-40 1420 Q300 ${1330 + Math.sin(lt * 1.5) * 8} 640 1400 T1120 1390 L1120 1920 L-40 1920 Z`} fill="#24242E" />
          <ellipse cx={180} cy={1370} rx={170} ry={70} fill="#2E2E3A" />
          <circle cx={200} cy={1330} r={62} fill="none" stroke={C.white} strokeWidth={10} />
          <path d="M175 1325 l18 0 M212 1325 l18 0" stroke={C.white} strokeWidth={7} strokeLinecap="round" />
          {[0, 1, 2].map((k) => (
            <text key={k} x={280 + k * 40} y={1230 - k * 50 - ((lt * 30) % 40)} fontFamily="Inter Tight" fontWeight={900} fontSize={40 + k * 10} fill={C.dim} opacity={0.6}>z</text>
          ))}
        </svg>
        <Phone x={620} y={930} w={560} h={1000} rot={-4} glow={0.8}>
          <div style={{position: 'absolute', inset: 0, background: '#111116'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, background: '#1B1B22', display: 'flex', alignItems: 'flex-end', padding: '0 30px 20px', gap: 18}}>
              <div style={{width: 64, height: 64, borderRadius: 32, background: C.gold}} />
              <div><div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, color: C.white}}>Kumpel</div><div style={{fontFamily: F.sans, fontSize: 24, color: C.dim}}>online</div></div>
              <div style={{marginLeft: 'auto', fontFamily: F.sans, fontWeight: 700, fontSize: 28, color: C.dim}}>08:47</div>
            </div>
            <div style={{position: 'absolute', left: 30, top: 200, maxWidth: 380, background: '#2A2A33', color: C.white, fontFamily: F.sans, fontWeight: 600, fontSize: 36, padding: '18px 26px', borderRadius: 28}}>
              Wo bleibst du?? Wir warten.
            </div>
            {sent > 0 && (
              <div style={{position: 'absolute', right: 30, top: 340 + (1 - sent) * 400, background: C.gold, color: C.bg, fontFamily: F.sans, fontWeight: 800, fontSize: 40, padding: '18px 28px', borderRadius: 28, opacity: Math.min(1, sent * 2)}}>
                {txt} <span style={{fontSize: 26, opacity: 0.7}}>✓✓</span>
              </div>
            )}
            {/* Eingabe */}
            <div style={{position: 'absolute', left: 24, right: 24, bottom: 260, height: 86, borderRadius: 43, background: '#22222A', display: 'flex', alignItems: 'center', padding: '0 30px',
              fontFamily: F.sans, fontWeight: 600, fontSize: 36, color: C.white}}>
              {sent > 0 ? '' : txt.slice(0, Math.max(0, typed))}
              {sent <= 0 && lt > sc - 0.1 && <span style={{width: 3, height: 44, background: C.gold, marginLeft: 4, opacity: Math.floor(lt * 3) % 2 ? 1 : 0}} />}
            </div>
            {/* Tastatur */}
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 240, background: '#18181E', display: 'flex', flexWrap: 'wrap', padding: 14, gap: 8}}>
              {Array.from({length: 27}).map((_, k) => {
                const hit = sent <= 0 && lt > sc && lt < da && random(`k${k}-${Math.floor(lt * 12)}`) > 0.86;
                return <div key={k} style={{width: 46, height: 60, borderRadius: 10, background: hit ? C.gold : '#2C2C35'}} />;
              })}
            </div>
          </div>
        </Phone>
        <Stamp x={620} y={620} lt={lt} at={da + 0.35} text="LÜGE #3" size={70} rot={-10} />
        <Abs y={150}><Reveal lt={lt} at={0.02}><Txt size={80}>Du liegst noch im Bett.</Txt></Reveal></Abs>
      </AbsoluteFill>
    );
  },
  // 5 Massachusetts, 2002. Gebäude zeichnet sich selbst
  ({lt, d}) => {
    const j = at(E.jahr, 5);
    const draw = lerp(lt, 0, d * 0.9, 0, 1, Easing.inOut(Easing.quad));
    const letters = 'MASSACHUSETTS'.split('');
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1200} r={640} o={0.14} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transform: `translateY(${(1 - draw) * 40}px)`}} width={1080} height={1920}>
          <DrawOn p={draw} d="M140 1560 L940 1560 M180 1560 L180 1180 M900 1560 L900 1180 M140 1180 L940 1180 L540 960 Z" len={4000} w={8} />
          {[260, 380, 500, 620, 740, 860].map((x, k) => <DrawOn key={k} p={lerp(lt, 0.1 + k * 0.08, 0.9 + k * 0.08)} d={`M${x - 20} 1540 L${x - 20} 1200 M${x + 20} 1540 L${x + 20} 1200`} w={5} len={800} />)}
          <DrawOn p={lerp(lt, 0.6, 1.4)} d="M470 1100 A70 70 0 0 1 610 1100" w={6} len={400} />
          <DrawOn p={lerp(lt, 0.3, 1.6)} d="M100 1600 L980 1600 M60 1640 L1020 1640" color="rgba(245,242,234,0.5)" w={5} len={2000} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', gap: 4}}>
          {letters.map((c, k) => {
            const p = sp(lt, 0.02 + k * 0.035, {damping: 14, stiffness: 220, mass: 0.6});
            return <span key={k} style={{fontFamily: F.sans, fontWeight: 900, fontSize: 84, color: C.white, letterSpacing: 6 + draw * 8, display: 'inline-block',
              transform: `translateY(${(1 - p) * -80}px)`, opacity: Math.min(1, p * 2)}}>{c}</span>;
          })}
        </div>
        <Abs y={460}><Slam lt={lt} at={j - 0.05} from={1.8}><Txt size={250} weight={900} color={C.gold} style={{letterSpacing: -8}}>2002</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 6 Zwei Fremde, zehn Minuten, heimlich läuft eine Kamera. Sucher-Optik
  ({lt}) => {
    const fr = at(E.fremde, 6), z = at(E.zehn7, 6), k = at(E.kamera, 6);
    const rec = lt > k - 0.1;
    const sec = Math.max(0, Math.floor((lt - z) * 37));
    const rest = Math.max(0, 600 - sec);
    const push = lerp(lt, k, k + 1.2, 1, 1.12);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '880px 1080px'}}>
          <Glow x={540} y={1250} r={560} o={0.12} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
            <rect x={300} y={1380} width={480} height={20} rx={10} fill={C.gold} />
            <path d="M360 1400 L330 1640 M720 1400 L750 1640" stroke={C.gold} strokeWidth={10} />
            <rect x={440} y={1330} width={50} height={50} rx={8} fill="none" stroke={C.white} strokeWidth={6} />
            <rect x={590} y={1330} width={50} height={50} rx={8} fill="none" stroke={C.white} strokeWidth={6} />
            {/* Pflanze mit Kamera */}
            <rect x={840} y={1170} width={90} height={110} rx={10} fill="#3A2A1C" />
            {[-60, -25, 10, 45].map((a, i) => <path key={i} d={`M885 1170 q${a} -120 ${a * 1.6} -200`} stroke="#5D7A43" strokeWidth={16} fill="none" strokeLinecap="round" />)}
            <circle cx={880} cy={1080} r={30} fill="#0A0A0D" stroke={C.white} strokeWidth={6} />
            <circle cx={880} cy={1080} r={12} fill={rec ? C.red : '#334'} />
          </svg>
          <Fig x={300} y={1640} s={0.8} face="smile" arm="point" />
          <Fig x={780} y={1640} s={0.8} flip face="smile" color="rgba(245,242,234,0.75)" />
          <Pop lt={lt} at={fr + 0.2}><Bubble x={330} y={1200} text="Und du so?" size={40} /></Pop>
          <Pop lt={lt} at={fr + 0.6}><Bubble x={760} y={1150} text="Ich? Viel unterwegs." size={40} tail="r" /></Pop>
        </AbsoluteFill>
        {/* Sucher */}
        <div style={{position: 'absolute', inset: 50, opacity: rec ? 1 : 0.35}}>
          {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => (
            <div key={i} style={{position: 'absolute', [a ? 'right' : 'left']: 0, [b ? 'bottom' : 'top']: 0, width: 90, height: 90,
              [`border${b ? 'Bottom' : 'Top'}`]: `8px solid ${C.white}`, [`border${a ? 'Right' : 'Left'}`]: `8px solid ${C.white}`}} />
          ))}
          {rec && <div style={{position: 'absolute', left: 40, top: 40, display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'monospace', fontWeight: 700, fontSize: 44, color: C.red}}>
            <div style={{width: 26, height: 26, borderRadius: 13, background: C.red, opacity: Math.floor(lt * 2) % 2 ? 1 : 0.3}} />REC</div>}
        </div>
        <div style={{position: 'absolute', right: 110, top: 640, fontFamily: 'monospace', fontWeight: 700, fontSize: 64, color: z < lt ? C.gold : C.dim}}>
          {`${String(Math.floor(rest / 60)).padStart(2, '0')}:${String(rest % 60).padStart(2, '0')}`}
        </div>
        <Abs y={230}><Reveal lt={lt} at={0.02}><Txt size={110}>Zwei Fremde.</Txt></Reveal></Abs>
        <Abs y={360}><Reveal lt={lt} at={z - 0.3}><Txt size={96} color={C.gold}>Zehn Minuten.</Txt></Reveal></Abs>
        <Abs y={480}><Slam lt={lt} at={k - 0.35} from={1.6}><Txt size={72} serif color={C.red}>Heimlich läuft eine Kamera.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 7 Danach schauen sie sich das Video an. Satz für Satz. Player mit springendem Abspielkopf
  ({lt, d}) => {
    const sa = at(E.satz, 7);
    const step = lt < sa ? lt * 0.12 : 0.12 * sa + Math.floor((lt - sa) / 0.14) * 0.07;
    const pos = Math.min(0.95, step);
    const flags = [0.18, 0.41, 0.63, 0.8];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={950} r={620} o={0.12} />
        <div style={{position: 'absolute', left: 70, top: 600, width: 940, height: 640, borderRadius: 24, background: '#15151B', border: '3px solid rgba(245,242,234,0.2)', overflow: 'hidden'}}>
          <div style={{transform: 'scale(0.75)', transformOrigin: '0 0', width: 1080, position: 'absolute', left: -115, top: -760}}>
            <Fig x={540} y={1640} s={0.8} face="smile" arm="point" />
            <Fig x={1020} y={1640} s={0.8} flip face="smile" color="rgba(245,242,234,0.75)" />
            <div style={{position: 'absolute', left: 520, top: 1380, width: 520, height: 20, borderRadius: 10, background: C.gold}} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 110, background: 'linear-gradient(0deg, rgba(0,0,0,0.85), transparent)'}} />
          <div style={{position: 'absolute', left: 40, right: 40, bottom: 40, height: 10, borderRadius: 5, background: 'rgba(245,242,234,0.25)'}}>
            <div style={{width: `${pos * 100}%`, height: '100%', borderRadius: 5, background: C.gold}} />
            {flags.map((f, k) => pos > f && <div key={k} style={{position: 'absolute', left: `${f * 100}%`, top: -22, width: 14, height: 54, borderRadius: 4, background: C.red, boxShadow: `0 0 16px ${C.red}`}} />)}
            <div style={{position: 'absolute', left: `${pos * 100}%`, top: -13, width: 36, height: 36, borderRadius: 18, background: C.white, transform: 'translateX(-50%)'}} />
          </div>
          <div style={{position: 'absolute', left: 40, bottom: 70, fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.white}}>{lt < sa ? '▶' : '❚▶'}</div>
        </div>
        <Abs y={1300}><Rise lt={lt} at={sa - 0.1}><Txt size={64} weight={700} color={C.dim}>Jede Lüge wird markiert.</Txt></Rise></Abs>
        <Abs y={250}><Reveal lt={lt} at={0.02}><Txt size={104}>Danach: das Video.</Txt></Reveal></Abs>
        <Abs y={380}><Slam lt={lt} at={sa - 0.05} from={1.5}><Txt size={110} serif color={C.gold}>Satz für Satz.</Txt></Slam></Abs>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, background: C.gold, width: `${lerp(lt, 0, d) * 100}%`, opacity: 0}} />
      </AbsoluteFill>
    );
  },
  // 8 Rate mal, wie viele gelogen haben. Leerer Ring, Herzschlag
  ({lt}) => {
    const r = at(E.rate, 8);
    const beat = Math.max(0, Math.sin((lt - 0.25) * (2 * Math.PI / 0.78))) ** 8;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1060} r={640} color={C.red} o={0.1 + beat * 0.14} />
        <Donut x={540} y={1060} r={300} p={0} color={C.red} pulse={beat} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', justifyContent: 'center', transform: `scale(${1 + beat * 0.12})`}}>
          <Txt size={320} weight={900} color={C.red}>?</Txt>
        </div>
        <Abs y={230}><Slam lt={lt} at={r - 0.05} from={2}><Txt size={170} weight={900} style={{letterSpacing: -4}}>RATE MAL.</Txt></Slam></Abs>
        <Abs y={430}><Rise lt={lt} at={r + 0.3}><Txt size={78} weight={700} color={C.dim}>Wie viele haben gelogen?</Txt></Rise></Abs>
        <Abs y={1460}><Rise lt={lt} at={r + 0.6}><Txt size={64} weight={700} color={C.white}>in nur zehn Minuten</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 9 Sechzig von hundert. Ring füllt sich
  ({lt}) => {
    const a = at(E.aha, 9);
    const p = lerp(lt, a - 0.02, a + 0.7, 0, 0.6, Easing.out(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1060} r={700} color={C.red} o={0.3} />
        <Donut x={540} y={1060} r={300} p={p} color={C.red} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 900, display: 'flex', justifyContent: 'center'}}>
          <Slam lt={lt} at={a - 0.03} from={3}><Txt size={290} weight={900} color={C.white} style={{letterSpacing: -10}}>{Math.round(p * 100)}</Txt></Slam>
        </div>
        <Abs y={1460}><Rise lt={lt} at={a + 0.3}><Txt size={80} weight={800} color={C.red}>von 100 haben gelogen</Txt></Rise></Abs>
        <Abs y={260}><Rise lt={lt} at={a + 0.1}><Txt size={90} serif color={C.gold}>Sechzig von hundert.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 10 Im Schnitt fast drei Lügen. In zehn Minuten. Mit einem Fremden. Drei Schläge
  ({lt}) => {
    const b1 = at(E.drei, 10), b2 = at(E.zehn11, 10), b3 = at(E.fremden, 10);
    const phase = lt < b2 - 0.15 ? 0 : lt < b3 - 0.2 ? 1 : 2;
    const words = [['FAST 3', 'LÜGEN'], ['IN 10', 'MINUTEN'], ['MIT EINEM', 'FREMDEN']];
    const pAt = [b1 - 0.1, b2 - 0.15, b3 - 0.2][phase];
    const p = sp(lt, pAt, {damping: 11, stiffness: 300, mass: 0.6});
    const ring = lerp(lt, 0, b3 + 0.6, 0, 1, Easing.linear);
    return (
      <AbsoluteFill style={{background: phase === 1 ? '#15100F' : C.bg}}>
        <Glow x={540} y={1250} r={560} color={phase === 2 ? C.red : C.gold} o={0.16} />
        <svg style={{position: 'absolute', left: 290, top: 1000, overflow: 'visible'}} width={500} height={500} viewBox="-250 -250 500 500">
          <circle r={200} fill="none" stroke="rgba(245,242,234,0.15)" strokeWidth={22} />
          <circle r={200} fill="none" stroke={C.gold} strokeWidth={22} strokeDasharray={`${2 * Math.PI * 200 * ring} 2000`} transform="rotate(-90)" />
          {[0.25, 0.55, 0.82].map((q, k) => lt > b1 + k * 0.12 && (
            <g key={k} transform={`rotate(${q * 360 - 90})`}><rect x={180} y={-16} width={60} height={32} rx={8} fill={C.red} /></g>
          ))}
          <text x={0} y={30} textAnchor="middle" fontFamily="Inter Tight" fontWeight={900} fontSize={110} fill={C.white}>10:00</text>
        </svg>
        {lt > b1 - 0.12 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${interpolate(p, [0, 1], [1.9, 1])})`, opacity: Math.min(1, p * 3)}}>
            <Txt size={170} weight={900} color={C.white} style={{letterSpacing: -5}}>{words[phase][0]}</Txt>
            <Txt size={170} weight={900} color={phase === 2 ? C.red : C.gold} style={{letterSpacing: -5}}>{words[phase][1]}</Txt>
          </div>
        )}
        <Abs y={150}><Rise lt={lt} at={0.02}><Txt size={64} weight={700} color={C.dim}>Im Schnitt:</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 11 Überrascht, wie oft. Wer sympathisch wirken sollte, log noch mehr.
  ({lt}) => {
    const u = at(E.ueberrascht, 11), s = at(E.sympathisch, 11), m = at(E.mehr13, 11);
    const two = lt > s - 0.3;
    const g1 = lerp(lt, s, s + 0.6, 0, 1, Easing.out(Easing.cubic));
    const g2 = lerp(lt, m - 0.2, m + 0.5, 0, 1, Easing.out(Easing.back(1.3)));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1200} r={600} o={0.14} />
        {!two ? (
          <>
            <div style={{position: 'absolute', left: 300, top: 900, width: 480, height: 300, borderRadius: 18, background: '#15151B', border: `6px solid ${C.white}`,
              boxShadow: `0 0 80px rgba(217,168,78,${0.2 + 0.1 * Math.sin(lt * 9)})`}}>
              {[0.2, 0.45, 0.7].map((q, k) => <div key={k} style={{position: 'absolute', left: `${q * 100}%`, top: 120, width: 18, height: 70, background: C.red}} />)}
            </div>
            <Fig x={540} y={1700} s={0.9} face="scared" arm="up" />
            <Pop lt={lt} at={u + 0.1}><div style={{position: 'absolute', left: 640, top: 1180, fontFamily: F.sans, fontWeight: 900, fontSize: 150, color: C.gold}}>!?</div></Pop>
            <Abs y={250}><Reveal lt={lt} at={0.02}><Txt size={100}>Die meisten waren</Txt></Reveal></Abs>
            <Abs y={370}><Slam lt={lt} at={u - 0.1} from={1.6}><Txt size={120} serif color={C.gold}>überrascht.</Txt></Slam></Abs>
          </>
        ) : (
          <>
            <Floor y={1560} />
            <div style={{position: 'absolute', left: 230, top: 1560 - 380 * g1, width: 220, height: 380 * g1, borderRadius: '16px 16px 0 0', background: 'rgba(245,242,234,0.35)'}} />
            <div style={{position: 'absolute', left: 630, top: 1560 - 640 * g2, width: 220, height: 640 * g2, borderRadius: '16px 16px 0 0', background: C.red, boxShadow: `0 0 60px rgba(208,69,58,0.4)`}} />
            <Abs x={340} y={1590} w={360}><Txt size={44} weight={700} color={C.dim}>normal</Txt></Abs>
            <Abs x={740} y={1590} w={420}><Txt size={44} weight={800} color={C.red}>„wirk sympathisch“</Txt></Abs>
            {Array.from({length: 7}).map((_, k) => {
              const a = lt * 2 + k;
              return <div key={k} style={{position: 'absolute', left: 740 + Math.cos(a) * 170, top: 1560 - 640 * g2 - 60 + Math.sin(a * 1.3) * 60, fontSize: 40, color: C.gold, opacity: g2}}>✦</div>;
            })}
            <Abs y={250}><Reveal lt={lt} at={s - 0.3}><Txt size={96}>Wer sympathisch wirken sollte,</Txt></Reveal></Abs>
            <Abs y={500}><Slam lt={lt} at={m - 0.2} from={1.7}><Txt size={130} weight={900} color={C.red}>log noch mehr.</Txt></Slam></Abs>
          </>
        )}
      </AbsoluteFill>
    );
  },
  // 12 Du lügst, damit man dich mag. Likes steigen auf
  ({lt}) => {
    const dm = at(E.damit, 12), mg = at(E.mag, 12);
    const likes = Math.floor(lerp(lt, dm, mg + 0.6, 0, 999, Easing.in(Easing.quad)));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1300} r={600} color={C.red} o={0.22} />
        {Array.from({length: 22}).map((_, k) => {
          const t0 = dm - 0.2 + k * 0.08;
          if (lt < t0) return null;
          const q = lt - t0;
          const x = 540 + Math.sin(k * 1.7) * 360 + Math.sin(q * 3 + k) * 40;
          const y = 1700 - q * (500 + (k % 5) * 90);
          return <div key={k} style={{position: 'absolute', left: x, top: y, fontSize: 70 + (k % 4) * 20, color: k % 3 ? C.red : C.white, opacity: Math.max(0, 1 - q / 2.4),
            transform: `scale(${Math.min(1, q * 6)}) rotate(${Math.sin(k) * 20}deg)`}}>♥</div>;
        })}
        <Fig x={540} y={1620} s={0.95} face="smile" arm="phone" color={C.gold} flashOn={false} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20}}>
          <span style={{fontSize: 110, color: C.red}}>♥</span>
          <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 130, color: C.white}}>{likes >= 999 ? '999+' : likes}</span>
        </div>
        <Abs y={250}><Reveal lt={lt} at={0.02}><Txt size={120}>Du lügst,</Txt></Reveal></Abs>
        <Abs y={390}><Slam lt={lt} at={mg - 0.4} from={1.6}><Txt size={120} serif color={C.red}>damit man dich mag.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 13 Eine Woche Tagebuch: Striche, dann der Eisberg darunter
  ({lt}) => {
    const w = at(E.woche, 13), tg = at(E.tag, 13), bm = at(E.bemerkt, 13);
    const tilt = lerp(lt, bm - 0.6, bm + 0.3, 0, 1, Easing.inOut(Easing.cubic));
    const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
    const cnt = [2, 1, 2, 1, 2, 2, 1];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: `translateY(${-tilt * 820}px)`}}>
          {/* Notizbuch */}
          <div style={{position: 'absolute', left: 80, top: 640, width: 920, height: 560, borderRadius: 18, background: '#F2EEE4', boxShadow: '0 30px 90px rgba(0,0,0,0.7)',
            backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 62px, rgba(14,14,17,0.1) 62px 65px)'}}>
            {days.map((dname, k) => {
              const tk = w + k * 0.16;
              const on = lt > tk;
              return (
                <div key={k} style={{position: 'absolute', left: 20 + k * 128, top: 30, width: 120, height: 500, borderRight: k < 6 ? '3px solid rgba(14,14,17,0.12)' : 'none'}}>
                  <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.bg, textAlign: 'center'}}>{dname}</div>
                  {on && Array.from({length: cnt[k]}).map((_, j) => (
                    <div key={j} style={{position: 'absolute', left: 36 + j * 30, top: 120, width: 10, height: 150 * Math.min(1, (lt - tk) * 5), background: C.red, borderRadius: 5, transform: 'rotate(6deg)'}} />
                  ))}
                </div>
              );
            })}
          </div>
          {/* Wasserlinie und Eisberg */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 1300, height: 1500, background: 'linear-gradient(180deg, rgba(40,70,110,0.35), rgba(14,14,17,0.95))'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1296, height: 8, background: 'rgba(160,200,255,0.5)'}} />
          <svg style={{position: 'absolute', left: 0, top: 1300, overflow: 'visible', opacity: tilt}} width={1080} height={1400}>
            <path d="M200 0 L880 0 L1000 380 L900 900 L540 1250 L160 860 L80 380 Z" fill="rgba(245,242,234,0.06)" stroke="rgba(245,242,234,0.25)" strokeWidth={4} />
            {Array.from({length: 120}).map((_, k) => {
              const x = 180 + random(`ix${k}`) * 720;
              const y = 60 + random(`iy${k}`) * 900;
              return <rect key={k} x={x} y={y} width={8} height={70} rx={4} fill={C.red} opacity={0.25 + random(`io${k}`) * 0.35 * tilt} transform={`rotate(${6} ${x} ${y})`} />;
            })}
          </svg>
          <Abs y={1340 + 820 * 0.35}><Rise lt={lt} at={bm - 0.2}><Txt size={86} serif color={C.red}>Der Rest: nie bemerkt.</Txt></Rise></Abs>
        </AbsoluteFill>
        <div style={{opacity: 1 - tilt}}>
        <Abs y={180}><Reveal lt={lt} at={0.02}><Txt size={96}>Eine Woche lang</Txt></Reveal></Abs>
        <Abs y={300}><Reveal lt={lt} at={w - 0.2}><Txt size={96} color={C.gold}>jede Lüge notiert.</Txt></Reveal></Abs>
        <Abs y={1240 - tilt * 700}><Slam lt={lt} at={tg - 0.35} from={1.6}><Txt size={110} weight={900}><Marker lt={lt} at={tg - 0.1} color={C.red}>1 bis 2 pro Tag</Marker></Txt></Slam></Abs>
        <Quelle lt={lt} at={0.6} y={460}>DePaulo u. a., 1996</Quelle>
        </div>
      </AbsoluteFill>
    );
  },
  // 14 Du hältst dich für ehrlich, weil du nicht mitzählst. Spiegel
  ({lt}) => {
    const e = at(E.ehrlich17, 14), mz = at(E.mitzaehlst, 14);
    const crack = lerp(lt, mz - 0.05, mz + 0.2, 0, 1, Easing.out(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1150} r={560} o={0.14} />
        <div style={{position: 'absolute', left: 290, top: 720, width: 500, height: 760, borderRadius: 250, border: `16px solid ${C.gold}`, background: 'linear-gradient(160deg, #1D2230, #101014)', overflow: 'hidden'}}>
          <Fig x={250} y={700} s={1.1} face="smile" color={C.white} />
          {Array.from({length: 10}).map((_, k) => {
            const tk = mz - 0.4 + k * 0.05;
            if (lt < tk) return null;
            return <div key={k} style={{position: 'absolute', left: 30 + (k * 97) % 380, top: 60 + (k * 131) % 560, fontFamily: F.sans, fontWeight: 900, fontSize: 30, color: C.red,
              border: `3px solid ${C.red}`, borderRadius: 6, padding: '0 8px', transform: `rotate(${(k % 3 - 1) * 14}deg) scale(${sp(lt, tk)})`}}>LÜGE</div>;
          })}
          {crack > 0 && <svg style={{position: 'absolute', left: 0, top: 0}} width={500} height={760}>
            <path d="M250 330 L180 120 M250 330 L380 180 M250 330 L120 470 M250 330 L420 520 M250 330 L270 720" stroke={C.white} strokeWidth={5} strokeDasharray={900} strokeDashoffset={900 * (1 - crack)} />
          </svg>}
        </div>
        <Fig x={540} y={1760} s={0.55} face="smile" color={C.gold} />
        <Abs y={250}><Reveal lt={lt} at={0.02}><Txt size={100}>Du hältst dich für</Txt></Reveal></Abs>
        <Abs y={370}><Slam lt={lt} at={e - 0.05} from={1.6}><Txt size={140} serif color={C.gold}>ehrlich.</Txt></Slam></Abs>
        <Abs y={540}><Rise lt={lt} at={mz - 0.6}><Txt size={76} weight={800} color={C.red}>Weil du nicht mitzählst.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 15 Sei ehrlich: Wie oft heute? Zahl in die Kommentare. Kommentarfeld mit Zahlenblock
  ({lt}) => {
    const o = at(E.oft18, 15), ko = at(E.kommentare, 15);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1150} r={600} o={0.14} />
        <div style={{position: 'absolute', left: 90, top: 780, width: 900, height: 140, borderRadius: 70, background: '#1E1E25', border: `4px solid ${lt > ko - 0.3 ? C.gold : 'rgba(245,242,234,0.25)'}`,
          display: 'flex', alignItems: 'center', padding: '0 50px', fontFamily: F.sans, fontWeight: 700, fontSize: 48, color: C.dim}}>
          Kommentar hinzufügen …
          <span style={{width: 4, height: 56, background: C.gold, marginLeft: 10, opacity: Math.floor(lt * 3) % 2 ? 1 : 0}} />
        </div>
        <div style={{position: 'absolute', left: 240, top: 960, width: 600, display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'center'}}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((n, k) => {
            const hit = lt > ko - 0.4 && random(`kp${k}-${Math.floor(lt * 6)}`) > 0.8;
            return <div key={k} style={{width: 170, height: 120, borderRadius: 24, background: hit ? C.gold : '#22222A', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: hit ? C.bg : C.white, transform: `scale(${sp(lt, 0.1 + k * 0.04)})`}}>{n}</div>;
          })}
        </div>
        <Abs y={210}><Reveal lt={lt} at={0.02}><Txt size={90} weight={700} color={C.dim}>Sei ehrlich:</Txt></Reveal></Abs>
        <Abs y={330}><Slam lt={lt} at={o - 0.4} from={1.5}><Txt size={120} color={C.white}>Wie oft heute?</Txt></Slam></Abs>
        <Abs y={1560}><Rise lt={lt} at={ko - 0.5}><Txt size={70} color={C.gold}>Die Zahl in die Kommentare.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 16 Folg mir, wenn du die Wahrheit aushältst. Profilkarte mit Folgen-Knopf
  ({lt}) => {
    const f = at(E.folg, 16), w = at(E.wahrheit, 16);
    const tap = lerp(lt, f - 0.3, f, 0, 1, Easing.inOut(Easing.cubic));
    const done = lt > f + 0.05;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={620} color={C.red} o={0.16} />
        <div style={{position: 'absolute', left: 140, top: 640, width: 800, height: 760, borderRadius: 40, background: '#16161C', border: '3px solid rgba(245,242,234,0.15)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 70}}>
          <div style={{width: 230, height: 230, borderRadius: 115, background: C.bg, border: `8px solid ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: F.sans, fontWeight: 900, fontSize: 70, color: C.white, letterSpacing: -2}}>HDF</div>
          <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 52, color: C.white, marginTop: 40}}>@haltdeinefresse.psyche</div>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 36, color: C.dim, marginTop: 10}}>Psychologie mit echten Studien</div>
          <div style={{marginTop: 60, width: 520, height: 120, borderRadius: 24, background: done ? '#2A2A33' : C.red, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: F.sans, fontWeight: 900, fontSize: 56, color: C.white, transform: `scale(${done ? 1 : 1 - Math.max(0, tap - 0.85) * 0.6})`}}>{done ? 'Gefolgt ✓' : 'Folgen'}</div>
        </div>
        {/* Finger */}
        <svg style={{position: 'absolute', left: interpolate(tap, [0, 1], [900, 560]), top: interpolate(tap, [0, 1], [1700, 1240]), overflow: 'visible'}} width={80} height={120}>
          <path d="M20 0 Q40 0 40 20 L40 60 L70 64 Q80 70 76 90 L66 120 L18 120 L4 80 Q0 66 20 66 Z" fill={C.white} stroke={C.bg} strokeWidth={4} />
        </svg>
        {done && <div style={{position: 'absolute', left: 540, top: 1200, width: 0, height: 0}}>
          {[0, 1].map((r) => <div key={r} style={{position: 'absolute', left: -(lt - f) * 500 - r * 40, top: -(lt - f) * 500 - r * 40, width: ((lt - f) * 500 + r * 40) * 2, height: ((lt - f) * 500 + r * 40) * 2,
            borderRadius: '50%', border: `6px solid ${C.gold}`, opacity: Math.max(0, 1 - (lt - f) * 2)}} />)}
        </div>}
        <Abs y={230}><Reveal lt={lt} at={0.02}><Txt size={120}>Folg mir,</Txt></Reveal></Abs>
        <Abs y={370}><Rise lt={lt} at={w - 0.6}><Txt size={86} serif color={C.gold}>wenn du die Wahrheit aushältst.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 17 Und wenn du jetzt null schreibst: Die 0 wird getippt und zerspringt
  ({lt, d}) => {
    const n = at(E.null, 17);
    const typed = lt > n - 0.05;
    const zoom = lerp(lt, n + 0.25, d, 1, 6, Easing.in(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '540px 1040px'}}>
          <div style={{position: 'absolute', left: 90, top: 940, width: 900, height: 200, borderRadius: 100, background: '#1E1E25', border: `5px solid ${typed ? C.red : C.gold}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            {typed && <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 170, color: C.white, transform: `scale(${sp(lt, n - 0.05, {damping: 8, stiffness: 300, mass: 0.5})})`}}>0</div>}
          </div>
        </AbsoluteFill>
        <Abs y={300}><Reveal lt={lt} at={0.02}><Txt size={110}>Und wenn du jetzt</Txt></Reveal></Abs>
        <Abs y={440}><Slam lt={lt} at={n - 0.1} from={2}><Txt size={150} weight={900} color={C.red}>null schreibst:</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 18 Loop: Einstieg noch einmal, am Ende genau Frame 1
  ({lt, d}) => {
    const k: HookK = {kein: at(E.kein2, 18), ehrlich: at(E.ehrlich2, 18)};
    const back = lerp(lt, d - 0.4, d - 0.03);
    return (
      <AbsoluteFill>
        <HookScene lt={lt} k={k} />
        <AbsoluteFill style={{opacity: back}}><HookScene lt={0} k={K0} /></AbsoluteFill>
      </AbsoluteFill>
    );
  },
];

// ---------- Übergänge: alle neu gegenüber Paket 25 ----------
type Tr = 'cut' | 'stretch' | 'push3d' | 'whipv' | 'appswitch' | 'shutter' | 'zoomblur' | 'zoom' | 'glitch' | 'flash' | 'pop';
const TRANS: Tr[] = ['cut', 'stretch', 'push3d', 'whipv', 'appswitch', 'shutter', 'zoomblur', 'zoom', 'glitch', 'flash', 'push3d', 'whipv', 'pop', 'stretch', 'zoomblur', 'appswitch', 'pop', 'whipv', 'flash'];
const TRDUR: Partial<Record<Tr, number>> = {appswitch: 0.5, shutter: 0.42, stretch: 0.4, push3d: 0.42, pop: 0.4};
const FOCUS: [number, number][] = FROM.map(() => [540, 960]);
FOCUS[7] = [880, 1080];
FOCUS[12] = [540, 1100];
FOCUS[16] = [540, 1200];
const Layer: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <AbsoluteFill style={{background: C.bg, ...style}}>{children}</AbsoluteFill>
);
const NO_CAP = new Set([0, 1, 10, 20, 21, 22]);
const Captions: React.FC<{t: number}> = ({t}) => {
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.15 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.15));
  if (li < 0 || NO_CAP.has(li) || t > SEGS[li].end + 0.5) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1800, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 16px'}}>
      {ws.map((w, k) => {
        const on = k <= cur;
        const now = k === cur && t < w.end + 0.25;
        return (
          <span key={k} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 42, color: now ? C.gold : on ? C.white : 'rgba(245,242,234,0.4)',
            transform: `scale(${now ? 1.08 : 1})`, display: 'inline-block', textShadow: '0 4px 18px rgba(0,0,0,1), 0 0 4px rgba(0,0,0,1)'}}>{w.text}</span>
        );
      })}
    </div>
  );
};

export const Luegen: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cam = useCam(t, f);
  const i = sceneAt(t);
  const lt = t - FROM[i];
  const Sc = scenes[i];
  const kind = TRANS[i];
  const TR = TRDUR[kind] ?? 0.34;
  const p = Math.min(1, lt / TR);
  const e = Easing.inOut(Easing.cubic)(p);
  const inTr = i > 0 && p < 1 && kind !== 'cut' && kind !== 'flash';
  const Prev = i > 0 ? scenes[i - 1] : null;
  const prev = Prev && inTr ? <Prev lt={t - FROM[i - 1]} d={TO[i - 1] - FROM[i - 1]} /> : null;
  const cur = <Sc lt={lt} d={TO[i] - FROM[i]} />;
  const [fx, fy] = FOCUS[i];
  let mbv1 = 0, mbv2 = 0;
  let body: React.ReactNode = <Layer>{cur}</Layer>;
  if (inTr) {
    if (kind === 'stretch') {
      // altes Bild wird zur Linie gequetscht, neues schnellt elastisch auf
      const a = interpolate(p, [0, 0.45], [1, 0.006], {...clamp, easing: Easing.in(Easing.cubic)});
      const b = p < 0.45 ? 0 : Easing.out(Easing.back(1.8))((p - 0.45) / 0.55);
      body = (
        <AbsoluteFill style={{background: '#000'}}>
          {p < 0.45 ? <Layer style={{transform: `scale(${1 + (1 - a) * 0.15}, ${a})`, filter: `brightness(${1 + (1 - a) * 2})`}}>{prev}</Layer>
            : <Layer style={{transform: `scale(${1.15 - b * 0.15}, ${Math.max(0.006, b)})`, filter: `brightness(${1 + (1 - Math.min(1, b)) * 2})`}}>{cur}</Layer>}
          <div style={{position: 'absolute', left: 0, right: 0, top: 958, height: 4, background: C.white, boxShadow: `0 0 40px 10px ${C.gold}`, opacity: Math.sin(p * Math.PI)}} />
        </AbsoluteFill>
      );
    } else if (kind === 'push3d') {
      // Kartenstapel: alte Szene weicht nach hinten, neue schiebt sich mit Schatten darüber
      const q = Easing.out(Easing.cubic)(p);
      body = (
        <AbsoluteFill style={{background: '#000'}}>
          <Layer style={{transform: `scale(${1 - q * 0.12}) translateX(${-q * 120}px)`, filter: `brightness(${1 - q * 0.65})`, borderRadius: q * 40, overflow: 'hidden'}}>{prev}</Layer>
          <Layer style={{transform: `translateX(${(1 - q) * 1100}px)`, boxShadow: '-40px 0 80px rgba(0,0,0,0.8)', borderRadius: (1 - q) * 40, overflow: 'hidden'}}>{cur}</Layer>
        </AbsoluteFill>
      );
    } else if (kind === 'whipv') {
      mbv1 = e * 60;
      mbv2 = (1 - e) * 60;
      body = (
        <>
          <Layer style={{transform: `translateY(${-e * 1920}px)`, filter: 'url(#mbv1)'}}>{prev}</Layer>
          <Layer style={{transform: `translateY(${(1 - e) * 1920}px)`, filter: 'url(#mbv2)'}}>{cur}</Layer>
        </>
      );
    } else if (kind === 'appswitch') {
      // wie der App-Wechsler: Karte schrumpft, rutscht hoch, die nächste fährt nach und füllt den Schirm
      const a = interpolate(p, [0, 0.35], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
      const s2 = interpolate(p, [0.3, 0.75], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
      const g = interpolate(p, [0.7, 1], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
      const card = 0.78 + g * 0.22;
      body = (
        <AbsoluteFill style={{background: '#08080A'}}>
          <Layer style={{transform: `translateY(${-s2 * 1700}px) scale(${1 - a * 0.22})`, borderRadius: 60 * a, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.8)'}}>{prev}</Layer>
          <Layer style={{transform: `translateY(${(1 - s2) * 1700}px) scale(${card})`, borderRadius: 60 * (1 - g), overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.8)'}}>{cur}</Layer>
        </AbsoluteFill>
      );
    } else if (kind === 'shutter') {
      // Lamellen schließen sich abwechselnd von links und rechts, öffnen sich auf das neue Bild
      const N = 8;
      const close = interpolate(p, [0, 0.5], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
      const open = interpolate(p, [0.5, 1], [1, 0], {...clamp, easing: Easing.out(Easing.cubic)});
      const cover = p < 0.5 ? close : open;
      body = (
        <>
          <Layer>{p < 0.5 ? prev : cur}</Layer>
          {Array.from({length: N}).map((_, k) => (
            <div key={k} style={{position: 'absolute', top: (k * 1920) / N, height: 1920 / N + 1, width: 1080 * cover, [k % 2 ? 'right' : 'left']: 0, background: k % 2 ? C.gold : '#08080A'}} />
          ))}
        </>
      );
    } else if (kind === 'zoomblur') {
      body = (
        <>
          <Layer style={{transform: `scale(${1 + e * 0.6})`, filter: `blur(${e * 24}px)`, opacity: 1 - e}}>{prev}</Layer>
          <Layer style={{transform: `scale(${0.7 + e * 0.3})`, filter: `blur(${(1 - e) * 24}px)`, opacity: e}}>{cur}</Layer>
        </>
      );
    } else if (kind === 'zoom') {
      const so = Math.exp(Math.log(8) * Easing.in(Easing.cubic)(p));
      const si = interpolate(p, [0.35, 1], [0.72, 1], {...clamp, easing: Easing.out(Easing.cubic)});
      body = (
        <>
          <Layer style={{transform: `scale(${so})`, transformOrigin: `${fx}px ${fy}px`, filter: `blur(${p * 14}px)`}}>{prev}</Layer>
          <Layer style={{transform: `scale(${si})`, filter: `blur(${interpolate(p, [0.35, 1], [14, 0], clamp)}px)`, opacity: interpolate(p, [0.35, 0.55], [0, 1], clamp)}}>{cur}</Layer>
        </>
      );
    } else if (kind === 'pop') {
      const r = Easing.out(Easing.back(1.5))(p) * 2300;
      body = (
        <>
          <Layer>{prev}</Layer>
          <Layer style={{clipPath: `circle(${Math.max(0, r)}px at ${fx}px ${fy}px)`}}>{cur}</Layer>
          <div style={{position: 'absolute', left: fx - r, top: fy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: `${18 * (1 - p)}px solid ${C.red}`, opacity: 1 - p}} />
        </>
      );
    } else if (kind === 'glitch') {
      const j = lt < 0.2 ? (Math.floor(lt * 60) % 2 ? 36 : -28) : 0;
      body = (
        <>
          <Layer style={{transform: `translateX(${j}px)`}}>{cur}</Layer>
          {lt < 0.2 && [0, 1, 2].map((k) => (
            <AbsoluteFill key={k} style={{clipPath: `inset(${20 + k * 25 + random(`g${k}${Math.floor(lt * 30)}`) * 10}% 0 ${70 - k * 25}% 0)`, transform: `translateX(${(k % 2 ? 1 : -1) * 80}px)`}}>
              <Layer>{cur}</Layer>
            </AbsoluteFill>
          ))}
        </>
      );
    }
  }
  const flash = Math.max(
    kind === 'flash' && t >= FROM[i] ? Math.exp(-lt * 9) : 0,
    t >= E.aha ? Math.exp(-(t - E.aha) * 8) * 0.8 : 0,
    t >= E.bemerkt ? Math.exp(-(t - E.bemerkt) * 10) * 0.3 : 0,
  );
  const rgb = Math.min(22, cam.amp * 0.5);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Audio src={staticFile('ep-luegen/mix.wav')} />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="phoneflash"><stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} /><stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient>
          <filter id="mbv1" x="0" y="-10%" width="100%" height="120%"><feGaussianBlur stdDeviation={`0 ${mbv1}`} /></filter>
          <filter id="mbv2" x="0" y="-10%" width="100%" height="120%"><feGaussianBlur stdDeviation={`0 ${mbv2}`} /></filter>
          <filter id="rgb" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feOffset in="SourceGraphic" dx={rgb} dy={0} result="o1" />
            <feColorMatrix in="o1" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feOffset in="SourceGraphic" dx={-rgb} dy={0} result="o2" />
            <feColorMatrix in="o2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" />
          </filter>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={f % 12} /><feColorMatrix type="saturate" values="0" /></filter>
        </defs>
      </svg>
      <AbsoluteFill style={{transform: `translate(${cam.x}px, ${cam.y}px) rotate(${cam.r}deg) scale(${1.03 * cam.s})`, filter: rgb > 1.5 ? 'url(#rgb)' : undefined}}>
        {body}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: C.white, opacity: flash * 0.85, pointerEvents: 'none'}} />
      <Hud t={t} />
      <svg style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none'}} width={1080} height={1920}><rect width={1080} height={1920} filter="url(#grain)" /></svg>
      <Captions t={t} />
    </AbsoluteFill>
  );
};
