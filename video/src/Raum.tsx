import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, spring, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, F} from './theme';
import tl from '../public/ep-raum/timeline.json';

// Paket 22 "Nicht im Raum". Bosson u. a. 2006 (Personal Relationships), Mezulis u. a. 2004 (Psychological Bulletin),
// Skowronski u. a. 1998 (JPSP). Nach dem Flop mit realistischen Bildern (Paket 21) wieder komplett gezeichnet.
// Bildidee: Wer nicht im Raum ist, wird als gestrichelte rote Figur gezeichnet. Am Ende bist du die gestrichelte Figur.
// Signatur wie Paket 21: Hook, "Ertappt." (Klick, Blitz, Beweisfoto "Akte 22"), ..., "Dein Denkzettel:", Loop.
// Keine Musik im Video: Der Nutzer legt "Dreamers" in TikTok darunter.
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const RAUM_DURATION = Math.round(END * 30);
const AKTE = 'AKTE 22';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], {...clamp, easing: e});
const sp = (t: number, at: number, cfg = {damping: 13, stiffness: 190, mass: 0.8}) =>
  spring({frame: Math.round((t - at) * 30), fps: 30, config: cfg});

// ---------- Szenenplan: Szene i beginnt kurz vor Zeile i ----------
const LEAD = 0.08;
const FROM = SEGS.map((s, i) => (i === 0 ? 0 : s.start - LEAD));
const TO = SEGS.map((_, i) => (i < SEGS.length - 1 ? FROM[i + 1] : END));
const sceneAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < FROM.length; i++) if (t >= FROM[i]) k = i;
  return k;
};
// Zeitpunkt eines Worts relativ zum Szenenbeginn
const at = (key: number, scene: number) => key - FROM[scene];
const HOOK_CUT = Math.min(1.4, SEGS[0].end * 0.55);

// ---------- Kamera-Wackler ----------
const IMPACTS: [number, number][] = [[E.ertappt, 34], [E.schuld, 18], [E.frei, 16], [E.aha, 44], [E.teil, 30], [E.unzuverl, 20], [E.denkzettel, 24]];
const useCam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) {
    const d = t - i;
    if (d >= 0 && d < 0.7) amp += a * Math.exp(-d * 7);
  }
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03};
};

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
const Chip: React.FC<{lt: number; at: number; children: React.ReactNode; color?: string; ink?: string}> = ({lt, at, children, color = C.gold, ink = C.bg}) => (
  <Rise lt={lt} at={at}>
    <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 52, color: ink, background: color, padding: '14px 30px', borderRadius: 14,
      boxShadow: '0 12px 40px rgba(0,0,0,0.6)'}}>{children}</div>
  </Rise>
);
const Glow: React.FC<{x: number; y: number; r: number; color?: string; o?: number}> = ({x, y, r, color = C.gold, o = 0.16}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r,
    background: `radial-gradient(circle, ${color} 0%, transparent 70%)`, opacity: o}} />
);
const Floor: React.FC<{y?: number}> = ({y = 1420}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 4, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, opacity: 0.35}} />
);

// Strichfigur. Füße bei (x, y), Höhe 400 * s. gestrichelt = nicht im Raum.
type Arm = 'down' | 'point' | 'up' | 'hips' | 'whisper';
const ARMS: Record<Arm, string> = {
  down: 'M100 140 L58 235 M100 140 L142 235',
  point: 'M100 140 L58 235 M100 140 L196 118',
  up: 'M100 140 L45 55 M100 140 L155 55',
  hips: 'M100 140 L62 190 L92 222 M100 140 L138 190 L108 222',
  whisper: 'M100 140 L58 235 M100 140 L150 150 L128 82',
};
const Fig: React.FC<{x: number; y: number; s?: number; color?: string; dashed?: boolean; arm?: Arm; face?: 'smile' | 'zip'; flip?: boolean; rot?: number; o?: number; dash?: number}> = ({x, y, s = 1, color = C.white, dashed, arm = 'down', face, flip, rot = 0, o = 1, dash = 0}) => (
  <svg style={{position: 'absolute', left: x - 100 * s, top: y - 400 * s, overflow: 'visible', opacity: o,
    transform: `scaleX(${flip ? -1 : 1}) rotate(${rot}deg)`, transformOrigin: '50% 100%'}} width={200 * s} height={400 * s} viewBox="0 0 200 400">
    <g fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '17 15' : undefined} strokeDashoffset={dash}>
      <circle cx={100} cy={60} r={42} />
      <path d={`M100 102 L100 260 M100 260 L62 385 M100 260 L138 385 ${ARMS[arm]}`} />
    </g>
    {face === 'smile' && <path d="M78 66 Q100 92 122 66" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />}
    {face === 'zip' && <path d="M74 76 L126 76 M84 66 L84 86 M96 66 L96 86 M108 66 L108 86 M120 66 L120 86" fill="none" stroke={C.red} strokeWidth={7} strokeLinecap="round" />}
  </svg>
);
const Bubble: React.FC<{x: number; y: number; text: string; color?: string; ink?: string; s?: number; o?: number; size?: number}> = ({x, y, text, color = C.white, ink = C.bg, s = 1, o = 1, size = 50}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, opacity: o}}>
    <div style={{fontFamily: F.sans, fontWeight: 850, fontSize: size, color: ink, background: color, padding: '12px 30px', borderRadius: 36, whiteSpace: 'nowrap',
      boxShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>{text}</div>
    <div style={{position: 'absolute', left: 26, bottom: -18, width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: `22px solid ${color}`}} />
  </div>
);
const Tag: React.FC<{x: number; y: number; text: string; rot?: number; s?: number; color?: string}> = ({x, y, text, rot = 0, s = 1, color = C.red}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`,
    fontFamily: F.sans, fontWeight: 900, fontSize: 46, letterSpacing: 3, color: C.white, background: color, padding: '10px 24px', borderRadius: 10,
    boxShadow: '0 10px 30px rgba(0,0,0,0.7)', whiteSpace: 'nowrap'}}>{text}</div>
);

// ---------- Die Kaffeeküche: drei tuscheln, Lästern fliegt durch die Tür zum Abwesenden ----------
const BUBBLES = ['Jonas …', 'typisch', 'immer er'];
const Kueche: React.FC<{t: number; label?: string; labelO?: number; bub?: number}> = ({t, label = 'JONAS', labelO = 1, bub = 1}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <Glow x={330} y={1180} r={520} o={0.12} />
    <Glow x={870} y={1150} r={300} color={C.red} o={0.12} />
    <Floor />
    {/* Tür */}
    <div style={{position: 'absolute', left: 730, top: 880, width: 260, height: 540, border: `10px solid ${C.gold}`, borderBottom: 'none', borderRadius: '8px 8px 0 0', background: 'rgba(0,0,0,0.55)'}} />
    <div style={{position: 'absolute', left: 740, top: 890, width: 120, height: 530, background: '#1B1A20', transform: 'perspective(800px) rotateY(58deg)', transformOrigin: '0% 50%',
      borderRight: `6px solid ${C.gold}`}} />
    <Fig x={905} y={1405} s={0.82} color={C.red} dashed dash={-t * 40} arm="down" />
    <div style={{position: 'absolute', left: 905, top: 830, transform: 'translate(-50%, -50%)', opacity: labelO, fontFamily: F.sans, fontWeight: 900, fontSize: 48, letterSpacing: 6, color: label === 'DU' ? C.gold : C.red}}>{label}</div>
    {/* Die drei */}
    {[200, 360, 520].map((x, k) => (
      <Fig key={k} x={x} y={1405} s={0.86} arm={k === 2 ? 'whisper' : 'down'} rot={6 + Math.sin(t * 4 + k * 1.7) * 3} flip={k === 0} />
    ))}
    {/* Lästerblasen fliegen zur Tür */}
    {BUBBLES.map((b, k) => {
      const u = (((t * 0.55 + k / 3) % 1) + 1) % 1;
      const x = interpolate(u, [0, 1], [430, 880]);
      const y = interpolate(u, [0, 1], [1000 - k * 115, 1060 - k * 60]) - Math.sin(u * Math.PI) * 70;
      return <Bubble key={k} x={x} y={y} text={b} s={interpolate(u, [0, 0.12, 0.8, 1], [0.4, 1, 0.9, 0.5])} o={bub * interpolate(u, [0, 0.1, 0.8, 1], [0, 1, 1, 0])} size={46} />;
    })}
  </AbsoluteFill>
);
const HookText: React.FC = () => (
  <Abs y={200}><Txt size={92} serif>Du redest am liebsten über Leute, die gerade nicht im Raum sind.</Txt></Abs>
);

// ---------- Signatur: Beweisfoto ----------
const Beobachter: React.FC<{x: number; y: number; s?: number; snap?: number}> = ({x, y, s = 1, snap = 0}) => (
  <svg style={{position: 'absolute', left: x - 90 * s, top: y - 150 * s, overflow: 'visible'}} width={180 * s} height={300 * s} viewBox="0 0 180 300">
    <g fill="none" stroke={C.gold} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={70} cy={50} r={30} />
      <path d="M70 80 L70 190 M70 190 L40 280 M70 190 L100 280 M70 110 L130 100 M70 120 L125 120" />
      <rect x={118} y={86} width={52} height={40} rx={6} />
      <circle cx={144} cy={106} r={11} />
    </g>
    <circle cx={144} cy={106} r={60} fill={`rgba(255,255,255,${snap})`} />
  </svg>
);
const Beweisfoto: React.FC<{lt: number; tArt: number; stamp?: string; stampAt?: number}> = ({lt, tArt, stamp = 'ERTAPPT', stampAt = 0.12}) => {
  const p = sp(lt, 0, {damping: 15, stiffness: 160, mass: 0.9});
  const st = sp(lt, stampAt, {damping: 10, stiffness: 260, mass: 0.6});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: 'blur(26px) brightness(0.35)', transform: 'scale(1.15)'}}><Kueche t={tArt} /></AbsoluteFill>
      <div style={{position: 'absolute', left: 540 - 380, top: 300, width: 760, height: 1100, transform: `rotate(${interpolate(p, [0, 1], [0, -4])}deg) scale(${interpolate(p, [0, 1], [1.42, 1])})`,
        background: '#F2EEE4', padding: '26px 26px 120px', boxShadow: '0 40px 120px rgba(0,0,0,0.8)', border: `6px solid ${C.gold}`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: -186, top: -560, width: 1080, height: 1920, transform: 'scale(0.82)', transformOrigin: '50% 50%'}}>
            <Kueche t={tArt} />
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 28, textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 54, letterSpacing: 8, color: C.bg}}>{AKTE}</div>
      </div>
      {lt >= stampAt - 0.02 && (
        <div style={{position: 'absolute', left: 140, top: 700, width: 800, textAlign: 'center', transform: `rotate(-14deg) scale(${interpolate(st, [0, 1], [2.6, 1])})`, opacity: interpolate(st, [0, 0.2], [0, 1], clamp)}}>
          <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: stamp.length > 8 ? 112 : 150, letterSpacing: 6, color: C.red, border: `12px solid ${C.red}`, padding: '0 34px', borderRadius: 18,
            background: 'rgba(14,14,17,0.25)', textShadow: '0 4px 20px rgba(0,0,0,0.5)'}}>{stamp}</span>
        </div>
      )}
      <Beobachter x={175} y={1560} s={0.9} snap={Math.exp(-Math.max(0, lt) * 12) * 0.9} />
    </AbsoluteFill>
  );
};

// ---------- Kleine Zeichnungen ----------
const Mug: React.FC<{lt: number}> = ({lt}) => (
  <svg style={{position: 'absolute', left: 290, top: 700, overflow: 'visible'}} width={500} height={560} viewBox="0 0 500 560">
    {[0, 1, 2].map((k) => {
      const ph = lt * 2.2 + k * 1.3;
      return <path key={k} d={`M${150 + k * 80} 200 C ${130 + k * 80 + Math.sin(ph) * 30} 140, ${180 + k * 80 - Math.sin(ph) * 30} 90, ${150 + k * 80} 20`}
        fill="none" stroke={C.white} strokeWidth={10} strokeLinecap="round" opacity={0.25 + 0.25 * Math.sin(ph + 1)} />;
    })}
    <path d="M70 230 L430 230 L400 520 Q395 545 370 545 L130 545 Q105 545 100 520 Z" fill="none" stroke={C.gold} strokeWidth={14} strokeLinejoin="round" />
    <path d="M425 290 Q510 300 495 380 Q480 450 405 440" fill="none" stroke={C.gold} strokeWidth={14} strokeLinecap="round" />
  </svg>
);
const Chair: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg style={{position: 'absolute', left: x - 150, top: y - 420, overflow: 'visible'}} width={300} height={420} viewBox="0 0 300 420">
    <path d="M70 20 L70 250 M70 250 L250 250 M90 250 L80 410 M235 250 L245 410 M70 120 L70 20 Q70 5 85 5 L95 5" fill="none" stroke={C.gold} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Heart: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <svg style={{position: 'absolute', left: x - 60 * s, top: y - 55 * s, opacity: o}} width={120 * s} height={110 * s} viewBox="0 0 120 110">
    <path d="M60 104 C 10 70, 0 40, 12 22 C 26 0, 52 6, 60 28 C 68 6, 94 0, 108 22 C 120 40, 110 70, 60 104 Z" fill={C.gold} />
  </svg>
);
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; color?: string}> = ({x1, y1, x2, y2, p, color = C.gold}) => {
  const x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={color} strokeWidth={12} strokeLinecap="round" />
      {p > 0.05 && <path d={`M${x} ${y} L${x - 40 * Math.cos(a - 0.5)} ${y - 40 * Math.sin(a - 0.5)} M${x} ${y} L${x - 40 * Math.cos(a + 0.5)} ${y - 40 * Math.sin(a + 0.5)}`} stroke={color} strokeWidth={12} strokeLinecap="round" />}
    </svg>
  );
};
// Duell A gegen B für den Rate-Moment
const OptionA: React.FC<{x: number; y: number; s: number; o?: number; lt: number}> = ({x, y, s, o = 1, lt}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: o}}>
    <Fig x={x - 130 * s} y={y} s={0.75 * s} flip />
    <Fig x={x + 130 * s} y={y} s={0.75 * s} />
    <Heart x={x} y={y - 330 * s} s={s * (1 + 0.08 * Math.sin(lt * 7))} />
  </div>
);
const OptionB: React.FC<{x: number; y: number; s: number; o?: number; lt: number}> = ({x, y, s, o = 1, lt}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: o}}>
    <Fig x={x - 150 * s} y={y} s={0.75 * s} arm="point" />
    <Fig x={x + 150 * s} y={y} s={0.75 * s} arm="point" flip />
    <Fig x={x} y={y - 330 * s} s={0.42 * s} color={C.red} dashed dash={-lt * 40} />
  </div>
);
const Letter: React.FC<{x: number; y: number; l: string; color?: string}> = ({x, y, l, color = C.gold}) => (
  <div style={{position: 'absolute', left: x - 55, top: y, width: 110, height: 110, borderRadius: 55, border: `8px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: F.sans, fontWeight: 900, fontSize: 64, color}}>{l}</div>
);

// ---------- Szenen (lt = Zeit seit Szenenbeginn, d = Szenendauer) ----------
type SP = {lt: number; d: number};
const scenes: React.FC<SP>[] = [
  // 0 Hook: Lästerblasen fliegen ab Frame 1, Schnitt auf die Tür bei 1,4 s
  ({lt}) => {
    const close = lt >= HOOK_CUT;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{transform: close ? `scale(${1.6 + (lt - HOOK_CUT) * 0.05})` : `scale(${1 + lt * 0.05})`, transformOrigin: close ? '80% 78%' : '50% 60%'}}>
          <Kueche t={lt} />
        </AbsoluteFill>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0.85) 0%, rgba(14,14,17,0) 34%)'}} />
        <HookText />
      </AbsoluteFill>
    );
  },
  // 1 Ertappt
  ({lt}) => <Beweisfoto lt={lt} tArt={FROM[1]} />,
  // 2 Ausgedachte Kaffeeküche
  ({lt, d}) => (
    <AbsoluteFill style={{background: C.bg, transform: `scale(${1 + lt * 0.04})`}}>
      <Glow x={540} y={980} r={560} o={0.14} />
      <Mug lt={lt} />
      <Abs y={330}><Rise lt={lt} at={0.1}><Txt size={120} serif>Kaffeeküche</Txt></Rise></Abs>
      <Abs y={500}><Chip lt={lt} at={d * 0.25} color="transparent" ink={C.dim}><span style={{border: `4px solid ${C.dim}`, borderRadius: 12, padding: '6px 20px'}}>ausgedacht</span></Chip></Abs>
      <Abs y={1350}><Rise lt={lt} at={d * 0.6}><Txt size={84} color={C.gold}>aber du kennst sie</Txt></Rise></Abs>
    </AbsoluteFill>
  ),
  // 3 Projekt schiefgegangen: Kurve steigt und stürzt ab
  ({lt}) => {
    const pts = [[120, 1250], [300, 1150], [460, 1180], [620, 1000], [760, 1040], [860, 1500]];
    const p = lerp(lt, 0.05, at(E.schief, 3) + 0.15, 0, pts.length - 1, Easing.inOut(Easing.quad));
    const k = Math.floor(p);
    const fr = p - k;
    const shown = pts.slice(0, k + 1).concat(k < pts.length - 1 ? [[pts[k][0] + (pts[k + 1][0] - pts[k][0]) * fr, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * fr]] : []);
    const crash = p > pts.length - 2;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
          <path d={'M' + shown.map(([x, y]) => `${x} ${y}`).join(' L')} fill="none" stroke={crash ? C.red : C.gold} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Abs y={420}><Txt size={110}>Das Projekt</Txt></Abs>
        <Abs y={560}><Slam lt={lt} at={at(E.schief, 3)}><Txt size={96} color={C.red}>schiefgegangen</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 4 Zwei Minuten, drei Leute, Schuld ist Jonas
  ({lt, d}) => {
    const sec = Math.round(lerp(lt, 0, at(E.schuld, 4) - 0.1, 0, 120, Easing.in(Easing.quad)));
    const pointing = lt > at(E.schuld, 4) - 0.1;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Floor y={1300} />
        <Abs y={260}><Txt size={130} color={C.gold}>{`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`}</Txt><Txt size={56} weight={700} color={C.dim}>Minuten</Txt></Abs>
        {[150, 300, 450].map((x, k) => <Fig key={k} x={x} y={1290} s={0.75} arm={pointing ? 'point' : 'down'} rot={pointing ? 4 : 0} />)}
        <Fig x={860} y={1290} s={0.75} color={C.red} dashed dash={-lt * 40} />
        <div style={{position: 'absolute', left: 860, top: 920, transform: 'translate(-50%, 0)', fontFamily: F.sans, fontWeight: 900, fontSize: 50, letterSpacing: 6, color: C.red}}>JONAS</div>
        <Abs y={560}><Slam lt={lt} at={at(E.schuld, 4)}><Txt size={110}>Schuld ist</Txt><Txt size={150} color={C.red}>Jonas</Txt></Slam></Abs>
        {lt > d * 0.2 && <Abs y={1340}><Rise lt={lt} at={d * 0.2}><Txt size={60} weight={700} color={C.dim}>3 gegen 0</Txt></Rise></Abs>}
      </AbsoluteFill>
    );
  },
  // 5 Jonas hat heute frei: leerer Stuhl
  ({lt}) => (
    <AbsoluteFill style={{background: C.bg, transform: `scale(${1.1 - lt * 0.03})`}}>
      <Glow x={540} y={1150} r={420} o={0.15} />
      <Floor y={1420} />
      <Fig x={560} y={1330} s={0.7} color={C.red} dashed dash={-lt * 40} o={0.45} />
      <Chair x={540} y={1420} />
      <Abs y={430}><Txt size={110}>Jonas hat</Txt></Abs>
      <Abs y={560}><Slam lt={lt} at={at(E.frei, 5)}><Txt size={170} serif color={C.gold}>heute frei.</Txt></Slam></Abs>
    </AbsoluteFill>
  ),
  // 6 Am nächsten Morgen kommt Jonas rein: Tür auf, Jonas jetzt durchgezogen
  ({lt, d}) => {
    const open = lerp(lt, at(E.rein, 6) - 0.25, at(E.rein, 6) + 0.25);
    const walk = lerp(lt, at(E.rein, 6), d, 0, 1, Easing.out(Easing.quad));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Floor y={1420} />
        <div style={{position: 'absolute', left: 620, top: 880, width: 300, height: 540, border: `10px solid ${C.gold}`, borderBottom: 'none', background: `rgba(217,168,78,${0.12 * open})`}} />
        <div style={{position: 'absolute', left: 630, top: 890, width: 280, height: 530, background: '#26242C', transform: `perspective(900px) rotateY(${open * 75}deg)`, transformOrigin: '0% 50%',
          borderRight: `6px solid ${C.gold}`}} />
        {open > 0.3 && <Fig x={770 - walk * 300} y={1405} s={0.82} o={Math.min(1, open * 1.5)} />}
        <Abs y={330}><Rise lt={lt} at={0.05}><Txt size={86} weight={700} color={C.dim}>Am nächsten Morgen</Txt></Rise></Abs>
        <Abs y={470}><Rise lt={lt} at={at(E.rein, 6) - 0.1}><Txt size={130}>Jonas kommt rein.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 7 Alle lächeln, keiner sagt ein Wort
  ({lt, d}) => {
    const pop = lerp(lt, d * 0.45, d * 0.7);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Floor y={1420} />
        {[170, 330, 490].map((x, k) => (
          <React.Fragment key={k}>
            <Fig x={x} y={1405} s={0.8} face="smile" />
            <Bubble x={x + 30} y={930 - k * 30} text="…" s={1 - pop} o={1 - pop} size={60} />
          </React.Fragment>
        ))}
        <Fig x={860} y={1405} s={0.8} flip />
        <Abs y={300}><Rise lt={lt} at={0.05}><Txt size={110}>Alle lächeln.</Txt></Rise></Abs>
        <Abs y={450}><Rise lt={lt} at={d * 0.45}><Txt size={96} color={C.gold}>Keiner sagt ein Wort.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 8 Rate mal
  ({lt}) => {
    const beat = 1 + 0.06 * Math.max(0, Math.sin(lt * Math.PI * 2 / 0.78)) ** 6;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Abs y={300}><Slam lt={lt} at={0.04}><Txt size={140} serif color={C.gold}>Rate mal.</Txt></Slam></Abs>
        <Abs y={560}><div style={{transform: `scale(${beat})`}}><Txt size={300}>?</Txt></div></Abs>
        <Abs y={1000}><Rise lt={lt} at={0.3}><Txt size={86}>Was verbindet</Txt><Txt size={86}>zwei Fremde schneller?</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 9 Option A
  ({lt, d}) => (
    <AbsoluteFill style={{background: C.bg}}>
      <Letter x={540} y={300} l="A" />
      <OptionA x={540} y={1250} s={1.15} lt={lt} />
      <Abs y={1320}><Rise lt={lt} at={d * 0.2}><Txt size={80}>beide mögen</Txt><Txt size={80} color={C.gold}>dasselbe</Txt></Rise></Abs>
    </AbsoluteFill>
  ),
  // 10 Option B neben A
  ({lt, d}) => {
    const slide = lerp(lt, 0, 0.35);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <div style={{position: 'absolute', left: 540, top: 250, width: 4, height: 1250, background: C.dim, opacity: slide}} />
        <AbsoluteFill style={{transform: `translateX(${interpolate(slide, [0, 1], [0, -270])}px) scale(${interpolate(slide, [0, 1], [1, 0.62])})`, transformOrigin: '50% 60%'}}>
          <Letter x={540} y={300} l="A" />
          <OptionA x={540} y={1250} s={1.15} lt={lt} />
        </AbsoluteFill>
        <AbsoluteFill style={{transform: `translateX(${interpolate(slide, [0, 1], [700, 270])}px) scale(0.62)`, transformOrigin: '50% 60%'}}>
          <Letter x={540} y={300} l="B" color={C.red} />
          <OptionB x={540} y={1250} s={1.15} lt={lt} />
        </AbsoluteFill>
        <Abs y={1360}><Rise lt={lt} at={d * 0.35}><Txt size={70}>oder einer, den</Txt><Txt size={70} color={C.red}>beide nicht mögen?</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 11 Auflösung: B
  ({lt}) => {
    const p = sp(lt, 0.02, {damping: 11, stiffness: 200, mass: 0.7});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={600} color={C.red} o={0.22} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateX(-270px) scale(0.62)`, transformOrigin: '50% 60%', opacity: 0.15}}>
          <OptionA x={540} y={1250} s={1.15} lt={lt} />
        </div>
        <AbsoluteFill style={{transform: `translateX(${interpolate(p, [0, 1], [270, 0])}px) scale(${interpolate(p, [0, 1], [0.62, 1.05])})`, transformOrigin: '50% 60%'}}>
          <Letter x={540} y={300} l="B" color={C.red} />
          <OptionB x={540} y={1250} s={1.15} lt={lt} />
        </AbsoluteFill>
        <Abs y={1360}><Slam lt={lt} at={0.05}><Txt size={110} color={C.red}>B</Txt><Txt size={80}>der gemeinsame Feind</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 12 Bosson 2006: zwei Fremde rücken zusammen
  ({lt, d}) => {
    const gap = lerp(lt, 0.2, d, 300, 120, Easing.inOut(Easing.sin));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Floor y={1420} />
        <Fig x={540 - gap} y={1405} s={0.8} arm="point" />
        <Fig x={540 + gap} y={1405} s={0.8} arm="point" flip />
        <Abs y={300}><Rise lt={lt} at={0.1}><Txt size={70} weight={700} color={C.dim}>Jennifer Bosson u. a.</Txt></Rise></Abs>
        <Abs y={400}><Slam lt={lt} at={d * 0.55}><Txt size={190} color={C.gold}>2006</Txt></Slam></Abs>
        <Abs y={640}><Rise lt={lt} at={d * 0.65}><Txt size={44} weight={600} color={C.dim}>Personal Relationships</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 13 Die Befragten tippten falsch
  ({lt, d}) => {
    const x = lerp(lt, d * 0.5, d * 0.65);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Abs y={330}><Rise lt={lt} at={0.05}><Txt size={80} weight={700} color={C.dim}>Tipp der Befragten</Txt></Rise></Abs>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'translateY(-60px)'}}>
          <Letter x={540} y={560} l="A" />
          <OptionA x={540} y={1300} s={0.95} lt={lt} />
        </div>
        <svg style={{position: 'absolute', left: 290, top: 560, overflow: 'visible'}} width={500} height={700} viewBox="0 0 500 700">
          <path d={`M30 30 L${30 + 440 * x} ${30 + 640 * x}`} stroke={C.red} strokeWidth={26} strokeLinecap="round" />
          <path d={`M470 30 L${470 - 440 * x} ${30 + 640 * x}`} stroke={C.red} strokeWidth={26} strokeLinecap="round" />
        </svg>
        <Abs y={1380}><Rise lt={lt} at={d * 0.6}><Txt size={110} serif color={C.red}>falsch getippt</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 14 Jonas ist der Kleber: goldene Fäden laufen durch den Abwesenden
  ({lt, d}) => {
    const p = lerp(lt, 0.1, d * 0.6, 0, 1, Easing.out(Easing.cubic));
    const pos: [number, number][] = [[200, 1300], [540, 1480], [880, 1300]];
    const hub: [number, number] = [540, 900];
    return (
      <AbsoluteFill style={{background: C.bg, transform: `scale(${1.08 - lt * 0.025})`}}>
        <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
          {pos.map(([x, y], k) => <line key={k} x1={x} y1={y - 290} x2={x + (hub[0] - x) * p} y2={y - 290 + (hub[1] - (y - 290)) * p} stroke={C.gold} strokeWidth={10} strokeLinecap="round" />)}
          {pos.map(([x, y], k) => <line key={`b${k}`} x1={x} y1={y - 290} x2={pos[(k + 1) % 3][0] * p + x * (1 - p)} y2={(pos[(k + 1) % 3][1] - 290) * p + (y - 290) * (1 - p)} stroke={C.gold} strokeWidth={4} opacity={0.4} />)}
        </svg>
        {pos.map(([x, y], k) => <Fig key={k} x={x} y={y} s={0.7} face="smile" />)}
        <Fig x={hub[0]} y={hub[1] + 150} s={0.6} color={C.red} dashed dash={-lt * 40} />
        <Abs y={250}><Txt size={90}>Jonas ist der</Txt><Slam lt={lt} at={at(E.kleber, 14)}><Txt size={170} serif color={C.gold}>Kleber.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 15 Über 260 Studien: Erfolg zu mir, Misserfolg zu den anderen
  ({lt, d}) => {
    const n = Math.round(lerp(lt, 0.1, at(E.zwei, 15) + 0.6, 0, 266, Easing.out(Easing.cubic)));
    const a1 = lerp(lt, d * 0.35, d * 0.5);
    const a2 = lerp(lt, d * 0.65, d * 0.8);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Abs y={230}><Txt size={170} color={C.gold}>{n}</Txt><Txt size={64}>Studien</Txt></Abs>
        <Abs y={530}><Txt size={40} weight={600} color={C.dim}>Mezulis u. a., Meta-Analyse 2004</Txt></Abs>
        <Abs x={260} y={760} w={420}><Rise lt={lt} at={d * 0.32}><Txt size={76} color={C.gold}>Erfolg</Txt></Rise></Abs>
        <Arrow x1={470} y1={805} x2={680} y2={805} p={a1} />
        <Abs x={850} y={760} w={380}><Rise lt={lt} at={d * 0.48}><Txt size={76} color={C.gold}>ich</Txt></Rise></Abs>
        <Abs x={260} y={1080} w={460}><Rise lt={lt} at={d * 0.62}><Txt size={76} color={C.red}>Misserfolg</Txt></Rise></Abs>
        <Arrow x1={490} y1={1125} x2={680} y2={1125} p={a2} color={C.red} />
        <Abs x={860} y={1080} w={420}><Rise lt={lt} at={d * 0.78}><Txt size={70} color={C.red}>die anderen</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 16 Wer nicht im Raum ist, widerspricht nicht
  ({lt}) => {
    const g = lt > at(E.widerspricht, 16) && lt < at(E.widerspricht, 16) + 0.3 ? (Math.floor(lt * 30) % 2 ? 18 : -14) : 0;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1050} r={480} color={C.red} o={0.14} />
        <Fig x={540} y={1450} s={1.15} color={C.red} dashed dash={-lt * 40} face="zip" />
        <Abs y={300}><Rise lt={lt} at={0.05}><Txt size={90} weight={700} color={C.dim}>Wer nicht im Raum ist,</Txt></Rise></Abs>
        <Abs y={430} style={{transform: `translateX(${g}px)`}}><Slam lt={lt} at={at(E.widerspricht, 16)}><Txt size={120} color={C.red}>widerspricht nicht.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 17 Ins Gesicht sagt es keiner: der Zeigefinger dreht sich zum Zuschauer
  ({lt}) => {
    const tt = at(E.teil, 17);
    const turn = lerp(lt, tt - 0.9, tt - 0.4);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Floor y={1420} />
        <AbsoluteFill style={{transform: `scale(${1 + turn * 0.6})`, transformOrigin: '30% 70%'}}>
          <Fig x={320} y={1405} s={0.85} arm="point" flip={turn > 0.5} />
        </AbsoluteFill>
        <Abs y={280}><Rise lt={lt} at={0.05}><Txt size={96}>Ins Gesicht?</Txt></Rise></Abs>
        <Abs y={400}><Rise lt={lt} at={0.6}><Txt size={96} color={C.dim}>Sagt es keiner.</Txt></Rise></Abs>
        <Abs y={640}><Slam lt={lt} at={tt - 0.5}><Txt size={110} serif color={C.red}>Und was war</Txt><Txt size={150} serif color={C.red}>dein Teil?</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 18 Der Haken: das Etikett fliegt als Bumerang zurück
  ({lt, d}) => {
    const p = lerp(lt, d * 0.2, d * 0.85, 0, 1, Easing.inOut(Easing.quad));
    const x = interpolate(p, [0, 0.5, 1], [880, 760, 230]);
    const y = interpolate(p, [0, 0.5, 1], [1060, 640, 1110]);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Floor y={1420} />
        <Fig x={230} y={1405} s={0.8} arm="point" />
        <Fig x={880} y={1405} s={0.8} color={C.red} dashed dash={-lt * 40} />
        <Tag x={x} y={y} text="UNZUVERLÄSSIG" rot={interpolate(p, [0, 1], [8, 360 * 2 - 6])} s={0.9} />
        <Abs y={250}><Slam lt={lt} at={0.05}><Txt size={130} serif color={C.gold}>Der Haken:</Txt></Slam></Abs>
        <Abs y={420}><Rise lt={lt} at={d * 0.4}><Txt size={70}>Es klebt an dir.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 19 Wer Jonas unzuverlässig nennt, wirkt selbst so
  ({lt, d}) => {
    const red = lerp(lt, at(E.unzuverl, 19) - 0.1, at(E.unzuverl, 19) + 0.4);
    return (
      <AbsoluteFill style={{background: C.bg, transform: `scale(${1 + lt * 0.05})`, transformOrigin: '50% 65%'}}>
        <Glow x={540} y={1150} r={460} color={C.red} o={0.18 * red} />
        <Floor y={1420} />
        <Fig x={540} y={1405} s={0.95} color={red > 0.5 ? C.red : C.white} arm="point" />
        <Tag x={540} y={1130} text="UNZUVERLÄSSIG" rot={-6} s={0.95} />
        <Abs y={300}><Rise lt={lt} at={0.05}><Txt size={86}>Wer andere so nennt,</Txt></Rise></Abs>
        <Abs y={430}><Slam lt={lt} at={at(E.unzuverl, 19)}><Txt size={110} color={C.red}>wirkt selbst so.</Txt></Slam></Abs>
        <Abs y={600}><Rise lt={lt} at={d * 0.3}><Txt size={40} weight={600} color={C.dim}>Skowronski u. a., 1998</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 20 Kommentarfrage
  ({lt, d}) => (
    <AbsoluteFill style={{background: C.bg}}>
      <Abs y={330}><Slam lt={lt} at={0.05}><Txt size={140}>Was ist feiger?</Txt></Slam></Abs>
      <Abs x={300} y={680} w={460}><Rise lt={lt} at={d * 0.3}><div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 76, color: C.white, background: C.red, padding: '22px 36px', borderRadius: 24}}>Lästern</div></Rise></Abs>
      <Abs x={780} y={680} w={460}><Rise lt={lt} at={d * 0.55}><div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 76, color: C.bg, background: C.white, padding: '22px 36px', borderRadius: 24}}>Schweigen</div></Rise></Abs>
      <Abs y={900}><Rise lt={lt} at={d * 0.45}><Txt size={70} color={C.dim}>oder</Txt></Rise></Abs>
      <Abs y={1050}><Rise lt={lt} at={d * 0.7}>
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 56, color: C.white, border: `5px solid ${C.white}`, borderRadius: 40, padding: '18px 40px'}}>Schreib es in die Kommentare</div>
      </Rise></Abs>
    </AbsoluteFill>
  ),
  // 21 Dein Denkzettel: dasselbe Beweisfoto, Stempel DENKZETTEL
  ({lt}) => <Beweisfoto lt={lt} tArt={FROM[1]} stamp="DENKZETTEL" stampAt={0.1} />,
  // 22 Morgen bist du der, der nicht im Raum ist. Danach wird das Bild zu Frame 1 (Loop).
  ({lt, d}) => {
    const back = lerp(lt, d - 0.55, d - 0.05);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{transform: `scale(${interpolate(back, [0, 1], [1.5, 1])})`, transformOrigin: '84% 58%'}}>
          <Kueche t={lt - d} label={back < 0.5 ? 'DU' : 'JONAS'} labelO={back < 0.5 ? 1 - back * 2 : (back - 0.5) * 2} bub={back} />
        </AbsoluteFill>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0.85) 0%, rgba(14,14,17,0) 34%)', opacity: back}} />
        <div style={{opacity: 1 - back}}>
          <Abs y={260}><Rise lt={lt} at={0.05}><Txt size={96}>Morgen bist du der,</Txt></Rise></Abs>
          <Abs y={380}><Rise lt={lt} at={d * 0.35}><Txt size={110} serif color={C.gold}>der nicht im Raum ist.</Txt></Rise></Abs>
        </div>
        <div style={{opacity: back}}><HookText /></div>
      </AbsoluteFill>
    );
  },
];

// Einstieg je Szene: nie zweimal hintereinander gleich
type Enter = 'cut' | 'whip' | 'punch' | 'drop' | 'flash' | 'rise';
const ENTER: Enter[] = ['cut', 'flash', 'whip', 'punch', 'drop', 'cut', 'rise', 'whip', 'punch', 'drop', 'whip', 'flash', 'rise', 'punch', 'drop', 'whip', 'cut', 'punch', 'rise', 'drop', 'whip', 'flash', 'punch'];
const enterStyle = (kind: Enter, lt: number): React.CSSProperties => {
  const p = lerp(lt, 0, 0.28, 0, 1, Easing.out(Easing.cubic));
  if (kind === 'whip') return {transform: `translateX(${(1 - p) * 1080}px)`, filter: `blur(${(1 - p) * 30}px)`};
  if (kind === 'punch') return {transform: `scale(${1 + (1 - p) * 0.35})`, filter: `blur(${(1 - p) * 16}px)`};
  if (kind === 'drop') return {transform: `translateY(${(1 - p) * -1920}px)`, filter: `blur(${(1 - p) * 24}px)`};
  if (kind === 'rise') return {transform: `translateY(${(1 - p) * 1920}px)`, filter: `blur(${(1 - p) * 24}px)`};
  return {};
};

// Untertitel: ganze Zeile, gesprochenes Wort in Gold
const Captions: React.FC<{t: number}> = ({t}) => {
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.15 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.15));
  if (li < 0 || t > SEGS[li].end + 0.5) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1600, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 20px'}}>
      {ws.map((w, k) => {
        const on = k <= cur;
        const now = k === cur && t < w.end + 0.25;
        return (
          <span key={k} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 52, color: now ? C.gold : on ? C.white : 'rgba(245,242,234,0.4)',
            transform: `scale(${now ? 1.08 : 1})`, display: 'inline-block', textShadow: '0 4px 18px rgba(0,0,0,1), 0 0 4px rgba(0,0,0,1)'}}>{w.text}</span>
        );
      })}
    </div>
  );
};

export const Raum: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cam = useCam(t, f);
  const i = sceneAt(t);
  const lt = t - FROM[i];
  const Sc = scenes[i];
  const flash = Math.max(...FROM.map((s, k) => (ENTER[k] === 'flash' ? Math.exp(-Math.max(0, t - s) * 9) * (t >= s ? 1 : 0) : 0)),
    t >= E.aha ? Math.exp(-(t - E.aha) * 8) * 0.8 : 0);
  const capT = i === SEGS.length - 1 && t > END - 0.25 ? 0 : t;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Audio src={staticFile('ep-raum/mix.wav')} />
      <AbsoluteFill style={{transform: `translate(${cam.x}px, ${cam.y}px) rotate(${cam.r}deg) scale(1.03)`}}>
        <AbsoluteFill style={enterStyle(ENTER[i], lt)}>
          <Sc lt={lt} d={TO[i] - FROM[i]} />
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{background: C.white, opacity: flash * 0.85, pointerEvents: 'none'}} />
      <Captions t={capT} />
    </AbsoluteFill>
  );
};
