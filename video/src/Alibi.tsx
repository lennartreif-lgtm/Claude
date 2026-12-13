import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {Backdrop} from './components/Backdrop';
import {C, F} from './theme';
import tl from '../public/ep-alibi/timeline.json';

// "Du bist nicht faul. Du baust dir ein Alibi." Self-Handicapping, Berglas & Jones 1978
const E = tl.ev as Record<string, number>;
export const ALIBI_DURATION = Math.ceil(tl.duration * 30);
const END = tl.duration;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {f, fps, t: f / fps};
};
const useSp = () => {
  const {f, fps} = useT();
  return (at: number, cfg: Parameters<typeof spring>[0]['config'] = {damping: 14, stiffness: 160}) =>
    spring({frame: f - Math.round(at * fps), fps, config: cfg});
};
const ease = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], {...clamp, easing: e});

// ---------- Kamera: Wackler bei Treffern, langsamer Push-in ----------
const IMPACTS: [number, number][] = [[0.03, 26], [E.alibi, 14], [E.laut, 34], [E.term + 0.1, 24], [E.ausrede + 0.55, 30]];
const useCam = () => {
  const {t, f} = useT();
  let amp = 0;
  for (const [i, a] of IMPACTS) {
    const d = t - i;
    if (d >= 0 && d < 0.6) amp += a * Math.exp(-d * 8);
  }
  return {x: noise2D('cx', f / 1.4, 0) * amp, y: noise2D('cy', 0, f / 1.4) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.025};
};

// ---------- Bausteine ----------
const Serif: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({children, size, color = C.white, style}) => (
  <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: size, lineHeight: 1.05, color, textAlign: 'center',
    textShadow: '0 8px 40px rgba(0,0,0,0.85)', ...style}}>{children}</div>
);
const Gold: React.FC<{children: React.ReactNode; glow?: number}> = ({children, glow = 1}) => (
  <span style={{color: C.gold, textShadow: `0 0 ${50 * glow}px rgba(217,168,78,0.55)`}}>{children}</span>
);

// Textzeile, die mit Unschärfe und Federung einschlägt
const Slam: React.FC<{at: number; children: React.ReactNode; from?: number; style?: React.CSSProperties}> = ({at, children, from = 1.8, style}) => {
  const sp = useSp();
  const {t} = useT();
  if (t < at - 0.03) return null;
  const p = sp(at, {damping: 13, stiffness: 220, mass: 0.7});
  return (
    <div style={{transform: `scale(${interpolate(p, [0, 1], [from, 1])})`, opacity: interpolate(p, [0, 0.3], [0, 1], clamp),
      filter: `blur(${Math.max(0, (1 - p) * 18)}px)`, ...style}}>{children}</div>
  );
};

// RGB-Versatz für Glitch-Momente
const Glitch: React.FC<{at: number; dur?: number; children: React.ReactNode}> = ({at, dur = 0.25, children}) => {
  const {t, f} = useT();
  const on = t >= at && t < at + dur;
  const k = on ? (1 - (t - at) / dur) : 0;
  const dx = on ? noise2D('gl', f * 0.9, 1) * 26 * k : 0;
  const slice = on ? Math.abs(noise2D('gs', f, 2)) * 1920 : 0;
  return (
    <div style={{position: 'relative'}}>
      {on && <div style={{position: 'absolute', inset: 0, transform: `translateX(${dx}px)`, mixBlendMode: 'screen', opacity: 0.8,
        filter: 'drop-shadow(0 0 0 #f00) hue-rotate(-40deg) saturate(3)'}}>{children}</div>}
      {on && <div style={{position: 'absolute', inset: 0, transform: `translateX(${-dx}px)`, mixBlendMode: 'screen', opacity: 0.8,
        filter: 'hue-rotate(160deg) saturate(3)'}}>{children}</div>}
      <div style={{transform: on ? `translateX(${dx * 0.3}px)` : undefined, clipPath: on && k > 0.5 ? `inset(${slice * 0.2}px 0 0 0)` : undefined}}>{children}</div>
    </div>
  );
};

// Übergänge: jede Szene kommt anders herein
type Kind = 'snap' | 'glitch' | 'whipL' | 'whipR' | 'zoom' | 'flash' | 'drop' | 'iris' | 'rise' | 'cut';
const Phase: React.FC<{from: number; to: number; kind?: Kind; out?: Kind; children: React.ReactNode}> = ({from, to, kind = 'zoom', out = 'zoom', children}) => {
  const {t, f} = useT();
  const pre = kind === 'cut' || kind === 'snap' ? 0.0 : 0.16;
  if (t < from - pre || t > to + 0.16) return null;
  const i = ease(t, from - pre, from + 0.14, 0, 1, Easing.out(Easing.cubic));
  const o = ease(t, to - 0.08, to + 0.16, 0, 1, Easing.in(Easing.cubic));
  let tf = '', op = 1, blur = 0, clip: string | undefined;
  const inA = 1 - i;
  switch (kind) {
    case 'whipL': tf += `translateX(${inA * 1300}px) skewX(${inA * -12}deg)`; blur += inA * 40; break;
    case 'whipR': tf += `translateX(${-inA * 1300}px) skewX(${inA * 12}deg)`; blur += inA * 40; break;
    case 'zoom': tf += `scale(${0.82 + 0.18 * i})`; blur += inA * 26; op = i; break;
    case 'drop': tf += `translateY(${-inA * 1100}px)`; blur += inA * 30; break;
    case 'rise': tf += `translateY(${inA * 900}px) scale(${1.1 - 0.1 * i})`; op = i; break;
    case 'iris': clip = `circle(${i * 120}% at 50% 45%)`; break;
    case 'glitch': tf += `translateX(${inA * noise2D('pg', f, 0) * 120}px)`; op = i > 0.1 ? 1 : 0; break;
    case 'flash': op = i; tf += `scale(${1.15 - 0.15 * i})`; break;
    default: break;
  }
  switch (out) {
    case 'whipL': tf += ` translateX(${-o * 1300}px) skewX(${o * 12}deg)`; blur += o * 40; break;
    case 'whipR': tf += ` translateX(${o * 1300}px) skewX(${-o * 12}deg)`; blur += o * 40; break;
    case 'drop': tf += ` translateY(${o * 1200}px)`; blur += o * 30; break;
    case 'cut': op = t > to ? 0 : op; break;
    default: tf += ` scale(${1 + o * 0.4})`; blur += o * 30; op *= 1 - o; break;
  }
  return <AbsoluteFill style={{transform: tf, opacity: op, filter: blur > 0.5 ? `blur(${blur}px)` : undefined, clipPath: clip}}>{children}</AbsoluteFill>;
};

// Lichtkegel (warmes Praktikallicht)
const Pool: React.FC<{x: number; y: number; r: number; a?: number; color?: string}> = ({x, y, r, a = 0.35, color = '217,168,78'}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%',
    background: `radial-gradient(circle, rgba(${color},${a}) 0%, rgba(${color},0) 70%)`}} />
);

// Wanduhr, zeigt 3:47 (taucht in Szene 1, 4 und 6 auf)
const Clock: React.FC<{x: number; y: number; s?: number; spin?: number; color?: string}> = ({x, y, s = 1, spin = 0, color = C.white}) => (
  <svg style={{position: 'absolute', left: x - 90 * s, top: y - 90 * s}} width={180 * s} height={180 * s} viewBox="-90 -90 180 180">
    <circle r="80" fill="rgba(0,0,0,0.4)" stroke={color} strokeOpacity={0.55} strokeWidth="5" />
    {Array.from({length: 12}).map((_, i) => (
      <line key={i} x1="0" y1="-70" x2="0" y2={i % 3 ? -64 : -58} stroke={color} strokeOpacity={0.6} strokeWidth="4" transform={`rotate(${i * 30})`} />
    ))}
    <line x1="0" y1="8" x2="0" y2="-40" stroke={color} strokeWidth="7" strokeLinecap="round" transform={`rotate(${113.5 + spin / 12})`} />
    <line x1="0" y1="10" x2="0" y2="-62" stroke={C.gold} strokeWidth="4" strokeLinecap="round" transform={`rotate(${282 + spin})`} />
    <circle r="6" fill={C.gold} />
  </svg>
);

// Silhouette eines Kopfes mit Schultern, von hinten oder seitlich
const Head: React.FC<{x: number; y: number; s?: number; rim?: string; flip?: boolean; op?: number}> = ({x, y, s = 1, rim = C.gold, flip, op = 1}) => (
  <svg style={{position: 'absolute', left: x - 200 * s, top: y - 240 * s, opacity: op, transform: flip ? 'scaleX(-1)' : undefined}} width={400 * s} height={520 * s} viewBox="-200 -240 400 520">
    <defs>
      <linearGradient id="rim" x1="0" x2="1">
        <stop offset="0" stopColor="#000" />
        <stop offset="0.82" stopColor="#0b0b0d" />
        <stop offset="1" stopColor={rim} stopOpacity="0.9" />
      </linearGradient>
    </defs>
    <path d="M -10 -230 C 70 -232 112 -170 110 -100 C 108 -60 96 -36 86 -10 C 80 6 92 20 104 30 C 104 52 90 64 70 70 L 68 110
      C 150 128 196 180 200 280 L -200 280 C -196 180 -150 128 -80 112 L -84 60 C -120 30 -128 -40 -124 -100 C -118 -186 -76 -228 -10 -230 Z"
      fill="url(#rim)" stroke={rim} strokeOpacity="0.35" strokeWidth="2" />
  </svg>
);

// ---------- Szene 1: Hook, Zimmer um 3:47 ----------
const S1: React.FC<{loopT?: number}> = ({loopT}) => {
  const {t: rt} = useT();
  const t = loopT ?? rt;
  const zoom = 1.12 - 0.12 * ease(t, 0, 0.22, 0, 1, Easing.out(Easing.exp)) + t * 0.03;
  return (
    <AbsoluteFill style={{transform: `scale(${zoom})`}}>
      {/* Laptop-Licht von unten */}
      <Pool x={540} y={1500} r={900} a={0.42} color="190,205,235" />
      <Pool x={540} y={1250} r={520} a={0.25} />
      <Clock x={850} y={330} s={0.9} />
      <Head x={540} y={1330} s={1.55} rim="#cfd8ea" />
      {/* Laptop-Kante */}
      <div style={{position: 'absolute', left: 140, right: 140, top: 1690, height: 18, borderRadius: 9, background: 'linear-gradient(90deg,#222,#9aa6bd,#222)'}} />
      <div style={{position: 'absolute', left: 170, right: 170, top: 1708, height: 260, background: 'linear-gradient(#d8e2f5 0%, rgba(216,226,245,0.05) 100%)', opacity: 0.35}} />
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 560}}>
        <Serif size={150}>Du bist<br />nicht <Gold>faul.</Gold></Serif>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Szene 2: Alibi, Ziegel stapeln sich ----------
const Bricks: React.FC<{at: number; rows: number; y0: number; every?: number; width?: number}> = ({at, rows, y0, every = 0.07, width = 820}) => {
  const sp = useSp();
  const bw = 200, bh = 86;
  const cols = Math.round(width / bw);
  const els: React.ReactNode[] = [];
  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols + (r % 2); c++) {
      const p = sp(at + n * every, {damping: 11, stiffness: 260, mass: 0.6});
      n++;
      const x = 540 - (cols * bw) / 2 + c * bw - (r % 2 ? bw / 2 : 0);
      const y = y0 - r * bh;
      els.push(
        <div key={`${r}-${c}`} style={{position: 'absolute', left: x + 4, top: y - (1 - p) * 700, width: bw - 8, height: bh - 8, opacity: p > 0.02 ? 1 : 0,
          background: 'linear-gradient(160deg,#5a3a26 0%,#3a2418 55%,#24160f 100%)', borderTop: '2px solid rgba(217,168,78,0.45)',
          boxShadow: 'inset 0 -8px 16px rgba(0,0,0,0.5), 0 10px 20px rgba(0,0,0,0.6)', borderRadius: 4}} />,
      );
    }
  }
  return <>{els}</>;
};
const S2: React.FC = () => {
  const {t} = useT();
  return (
    <AbsoluteFill style={{transform: `scale(${1.25 - 0.2 * ease(t, E.alibi, E.alibi + 1.6)})`}}>
      <Pool x={540} y={1250} r={760} a={0.3} />
      <Bricks at={E.alibi + 0.35} rows={4} y0={1560} every={0.05} />
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 420}}>
        <Serif size={84} style={{opacity: 0.85}}>Du baust dir ein</Serif>
        <Glitch at={E.alibi + 0.55} dur={0.3}>
          <Slam at={E.alibi + 0.5} from={2.4}><Serif size={260}><Gold>ALIBI.</Gold></Serif></Slam>
        </Glitch>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Szene 3: Prüfung, Skript noch eingeschweißt ----------
const Quote: React.FC<{at: number; children: React.ReactNode; top?: number}> = ({at, children, top = 300}) => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: top}}>
    <Slam at={at} from={1.3}>
      <Serif size={96} style={{padding: '0 70px'}}>{children}</Serif>
    </Slam>
  </AbsoluteFill>
);
const Label: React.FC<{children: React.ReactNode; top: number; at?: number}> = ({children, top, at = 0}) => {
  const sp = useSp();
  const p = sp(at, {damping: 18, stiffness: 140});
  return (
    <div style={{position: 'absolute', top, width: '100%', textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 34, letterSpacing: 10,
      color: C.gold, opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>{children}</div>
  );
};
const S3: React.FC = () => {
  const {t, f} = useT();
  const lt = t - E.pruef;
  const shine = ((f * 9) % 900) - 200;
  return (
    <AbsoluteFill>
      {/* Parallax: Hintergrund Flur, Mitte Buch, Vordergrund Schulter */}
      <AbsoluteFill style={{transform: `translateX(${-lt * 14}px)`}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', left: 60 + i * 300, top: 760, width: 140, height: 560, background: 'linear-gradient(#2a2520,#141210)',
            boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8)', opacity: 0.7}} />
        ))}
        <Pool x={540} y={700} r={700} a={0.22} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 300, top: 1040, width: 480, height: 640, transform: `translateX(${-lt * 30}px) rotate(-6deg)`,
        background: 'linear-gradient(150deg,#e9e2d2,#b9ae98)', borderRadius: 10, boxShadow: '0 40px 80px rgba(0,0,0,0.8)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 70, color: '#2a211a'}}>Skript</div>
        <div style={{position: 'absolute', top: 160, width: '100%', textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: '#5a4c3e'}}>KLAUSUR · MONTAG</div>
        {/* Folie: Glanzstreifen */}
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${shine / 9}%, rgba(255,255,255,0.55) ${shine / 9 + 6}%, rgba(255,255,255,0) ${shine / 9 + 12}%)`}} />
        <div style={{position: 'absolute', inset: 10, border: '2px solid rgba(255,255,255,0.35)', borderRadius: 8}} />
        <div style={{position: 'absolute', bottom: 40, right: 30, fontFamily: F.sans, fontSize: 22, fontWeight: 700, color: '#7a2a22', transform: 'rotate(-8deg)'}}>NOCH VERSCHWEISST</div>
      </div>
      <div style={{transform: `translateX(${-lt * 70}px)`}}><Head x={1000} y={1600} s={1.4} /></div>
      <Label top={220} at={E.pruef}>VOR DER PRÜFUNG</Label>
      <Quote at={E.pruef + 0.85}>„Ich hab eh <Gold>nichts</Gold> gelernt.“</Quote>
    </AbsoluteFill>
  );
};

// ---------- Szene 4: Präsentation, Beamerkegel ----------
const S4: React.FC = () => {
  const {t} = useT();
  const lt = t - E.praes;
  return (
    <AbsoluteFill style={{transform: `scale(${1 + lt * 0.02})`}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920,
        background: 'conic-gradient(from 160deg at 50% 100%, rgba(0,0,0,0) 0deg, rgba(220,225,240,0.10) 18deg, rgba(220,225,240,0.16) 20deg, rgba(220,225,240,0.10) 22deg, rgba(0,0,0,0) 40deg)'}} />
      {/* Leinwand mit Folie */}
      <div style={{position: 'absolute', left: 140, top: 760, width: 800, height: 470, background: 'linear-gradient(#e8ecf4,#c7cedd)', borderRadius: 6,
        boxShadow: '0 0 120px rgba(200,210,235,0.25)'}}>
        <div style={{position: 'absolute', left: 50, top: 40, fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: '#1b2030'}}>Q4 Ergebnisse</div>
        {[0.45, 0.7, 0.35, 0.9].map((h, i) => {
          const g = ease(t, E.praes + 0.3 + i * 0.12, E.praes + 0.8 + i * 0.12);
          return <div key={i} style={{position: 'absolute', left: 90 + i * 160, bottom: 70, width: 100, height: 260 * h * g, background: i === 3 ? C.gold : '#5b6478'}} />;
        })}
        <div style={{position: 'absolute', right: 30, bottom: 20, fontFamily: F.sans, fontSize: 20, color: '#69708a'}}>zuletzt bearbeitet 03:47</div>
      </div>
      <Head x={260} y={1700} s={1.2} rim="#cfd8ea" />
      <Head x={860} y={1760} s={1.05} rim="#cfd8ea" flip />
      <Label top={220} at={E.praes}>VOR DER PRÄSENTATION</Label>
      <Quote at={E.praes + 0.95} top={330}>„Heute Nacht schnell <Gold>zusammen&shy;geschustert</Gold>.“</Quote>
    </AbsoluteFill>
  );
};

// ---------- Szene 5: Immer vorher. LAUT. Alle hören. ----------
const S5: React.FC = () => {
  const {t} = useT();
  const sp = useSp();
  const lautP = sp(E.laut, {damping: 9, stiffness: 240, mass: 0.6});
  const showLaut = t >= E.laut - 0.02;
  const ears = t >= E.alle - 0.1;
  return (
    <AbsoluteFill>
      {!showLaut && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <Slam at={E.vorher + 0.9}><Serif size={110}>Immer</Serif></Slam>
          <Slam at={E.vorher + 1.2} from={2.6}><Serif size={230}><Gold>vorher.</Gold></Serif></Slam>
        </AbsoluteFill>
      )}
      {showLaut && !ears && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: t < E.laut + 0.06 ? C.white : undefined}}>
          {[0, 1, 2, 3].map((i) => {
            const k = ((t - E.laut) * 1.4 + i * 0.25) % 1;
            return <div key={i} style={{position: 'absolute', width: 300 + k * 1500, height: 300 + k * 1500, borderRadius: '50%', border: `${6 - k * 5}px solid ${C.gold}`, opacity: (1 - k) * 0.6}} />;
          })}
          <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 300, letterSpacing: -12, color: C.white, transform: `scale(${interpolate(lautP, [0, 1], [3, 1])})`,
            textShadow: '0 0 80px rgba(245,242,234,0.4)'}}>LAUT.</div>
        </AbsoluteFill>
      )}
      {ears && (
        <AbsoluteFill>
          {[0, 1, 2, 3, 4].map((i) => {
            const p = sp(E.alle + i * 0.12, {damping: 15, stiffness: 150});
            const x = 140 + i * 200;
            return <div key={i} style={{transform: `translateY(${(1 - p) * 500}px)`, opacity: p}}><Head x={x} y={1500 - (i % 2) * 90} s={0.75} flip={i > 2} /></div>;
          })}
          <AbsoluteFill style={{alignItems: 'center', paddingTop: 520}}>
            <Slam at={E.alle + 0.1}><Serif size={120}>Damit es<br /><Gold>alle</Gold> hören.</Serif></Slam>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- Szene 6: Split-Screen Scheitern | Erfolg ----------
const S6: React.FC = () => {
  const {t, f} = useT();
  const sp = useSp();
  const leftP = sp(E.schief, {damping: 16, stiffness: 140});
  const rightP = sp(E.klappt - 0.1, {damping: 16, stiffness: 140});
  const fall = ease(t, E.schief + 0.4, E.schief + 1.6, 0, 1, Easing.in(Easing.quad));
  const spin = (t - E.schief) * 900;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: 0, width: 540, height: 1920, overflow: 'hidden', transform: `translateX(${(1 - leftP) * -540}px)`,
        background: 'linear-gradient(180deg,#1a0d0c,#0E0E11)'}}>
        <Pool x={270} y={700} r={420} a={0.28} color="208,69,58" />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080}}><Clock x={270} y={700} s={1.4} spin={spin} color={C.white} /></div>
        <div style={{position: 'absolute', top: 1040, width: 540, textAlign: 'center', transform: `translateY(${fall * 120}px) rotate(${fall * -8}deg)`}}>
          <Serif size={58} style={{opacity: 0.7}}>schiefgegangen?</Serif>
          <Serif size={88}>lag an der<br /><span style={{color: C.red}}>Zeit.</span></Serif>
        </div>
      </div>
      <div style={{position: 'absolute', left: 540, top: 0, width: 540, height: 1920, overflow: 'hidden', transform: `translateX(${(1 - rightP) * 540}px)`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 540, height: 1920, background: 'conic-gradient(from 165deg at 50% 0%, rgba(0,0,0,0) 0deg, rgba(217,168,78,0.32) 15deg, rgba(0,0,0,0) 30deg)'}} />
        {Array.from({length: 26}).map((_, i) => {
          const life = ((t - E.klappt) * 0.8 + i / 26) % 1;
          if (t < E.klappt) return null;
          return <div key={i} style={{position: 'absolute', left: 270 + noise2D('px', i, 0) * 240, top: 1400 - life * 1200, width: 8, height: 8, borderRadius: 4,
            background: C.gold, opacity: (1 - life) * 0.8}} />;
        })}
        <Head x={270} y={1520} s={1.0} />
        <div style={{position: 'absolute', top: 640, width: 540, textAlign: 'center', transform: `scale(${1 + Math.sin(f / 8) * 0.01})`}}>
          <Serif size={58} style={{opacity: 0.7}}>geklappt?</Serif>
          <Serif size={84}><Gold>Natur&shy;talent.</Gold></Serif>
        </div>
      </div>
      <div style={{position: 'absolute', left: 538, top: 0, width: 4, height: 1920 * Math.min(leftP, 1), background: C.gold, opacity: 0.8}} />
    </AbsoluteFill>
  );
};

// ---------- Szene 7: Der Begriff ----------
const S7: React.FC = () => {
  const {t} = useT();
  const sp = useSp();
  const at = E.term + 0.6;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + (t - E.term) * 0.025})`}}>
      <Pool x={540} y={960} r={700} a={0.25} />
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 40, letterSpacing: 8, color: C.dim, marginBottom: 30, opacity: ease(t, E.term, E.term + 0.4)}}>PSYCHOLOGEN NENNEN DAS</div>
      {['SELF-', 'HANDICAPPING'].map((w, wi) => (
        <div key={wi} style={{display: 'flex', justifyContent: 'center'}}>
          {w.split('').map((ch, j) => {
            const i = wi * 5 + j;
            const p = sp(at + i * 0.035, {damping: 10, stiffness: 200, mass: 0.5});
            return <span key={j} style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: wi ? 122 : 150, color: C.gold, display: 'inline-block', lineHeight: 1.05,
              transform: `translateY(${(1 - p) * -260}px) rotate(${(1 - p) * (i % 2 ? 20 : -20)}deg)`, opacity: p, textShadow: '0 0 40px rgba(217,168,78,0.5)'}}>{ch}</span>;
          })}
        </div>
      ))}
      <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 64, color: C.white, marginTop: 40, opacity: ease(t, at + 0.9, at + 1.3)}}>Selbstbehinderung</div>
    </AbsoluteFill>
  );
};

// ---------- Szene 8: Schnürsenkel an der Startlinie, Zeitlupe ----------
const Shoe: React.FC<{x: number; y: number; flip?: boolean}> = ({x, y, flip}) => (
  <svg style={{position: 'absolute', left: x, top: y, transform: flip ? 'scaleX(-1)' : undefined}} width="380" height="220" viewBox="0 0 380 220">
    <path d="M20 150 C 20 90 60 40 120 40 L 180 40 C 210 70 250 100 320 110 C 360 116 372 140 370 170 L 360 190 L 26 190 Z" fill="#1c1a19" stroke={C.gold} strokeOpacity="0.5" strokeWidth="3" />
    <path d="M26 190 L 360 190 L 366 205 L 22 205 Z" fill="#e9e2d2" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={130 + i * 22} y1={62 + i * 10} x2={170 + i * 22} y2={52 + i * 10} stroke={C.white} strokeWidth="5" />)}
  </svg>
);
const S8: React.FC = () => {
  const {t} = useT();
  const lt = t - E.sabo;
  const knot = ease(t, E.sabo + 0.6, E.sabo + 2.4);
  return (
    <AbsoluteFill style={{transform: `scale(${1.05 + lt * 0.035})`}}>
      <Pool x={540} y={300} r={900} a={0.2} color="230,230,240" />
      {/* Laufbahn */}
      {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: -100, right: -100, top: 1100 + i * 260, height: 6, background: 'rgba(245,242,234,0.25)', transform: `perspective(800px) rotateX(55deg)`}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1420, height: 22, background: C.white, opacity: 0.85}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1200, height: 900, background: 'linear-gradient(#5a2a20,#2a1410)', zIndex: -1}} />
      <Shoe x={140} y={1230} />
      <Shoe x={560} y={1230} flip />
      {/* Schnürsenkel, die sich verknoten */}
      <svg style={{position: 'absolute', left: 0, top: 0}} width="1080" height="1920">
        <path d={`M 330 1290 C ${430 - 60 * knot} ${1360 + 120 * knot}, ${650 + 60 * knot} ${1360 + 120 * knot}, 750 1290`} stroke={C.gold} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d={`M 330 1300 C ${470} ${1240 - 80 * knot}, ${610} ${1240 - 80 * knot}, 750 1300`} stroke={C.gold} strokeWidth="9" fill="none" strokeLinecap="round" opacity={knot} />
        <circle cx="540" cy={1300 + 40 * knot} r={18 * knot} fill={C.gold} />
      </svg>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 380}}>
        <Slam at={E.sabo + 0.2}><Serif size={120}>Du <Gold>sabotierst</Gold><br />dich selbst,</Serif></Slam>
        <div style={{height: 40}} />
        <Slam at={E.sabo + 1.9} from={1.2}><Serif size={66} style={{opacity: 0.85, padding: '0 80px'}}>bevor jemand messen kann,<br />was du wirklich kannst.</Serif></Slam>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Szene 9: 1978, zwei Pillen ----------
const Pill: React.FC<{x: number; y: number; dark?: boolean; lift?: number; label: string}> = ({x, y, dark, lift = 0, label}) => (
  <div style={{position: 'absolute', left: x, top: y - lift * 260, transform: `rotate(${-20 + lift * 30}deg) scale(${1 + lift * 0.25})`}}>
    <div style={{width: 300, height: 120, borderRadius: 60, overflow: 'hidden', display: 'flex', boxShadow: `0 ${30 + lift * 80}px 60px rgba(0,0,0,0.8)`}}>
      <div style={{flex: 1, background: dark ? 'linear-gradient(#3a3a40,#09090b)' : 'linear-gradient(#ffffff,#cfc9bc)'}} />
      <div style={{flex: 1, background: dark ? 'linear-gradient(#6b2620,#2a0d0a)' : 'linear-gradient(#f3e3bd,#c4a15c)'}} />
    </div>
    <div style={{marginTop: 30 + lift * 40, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: dark ? C.red : C.dim}}>{label}</div>
  </div>
);
const S9: React.FC = () => {
  const {t} = useT();
  const lt = t - E.y1978;
  const focus = ease(t, E.pille, E.pille + 0.8);
  const lift = ease(t, E.verschl + 0.3, E.verschl + 1.6, 0, 1, Easing.inOut(Easing.cubic));
  const yearP = ease(t, E.y1978, E.y1978 + 0.5, 0, 1, Easing.out(Easing.back(1.6)));
  return (
    <AbsoluteFill style={{transform: `translateX(${interpolate(lt, [0, 8], [40, -40], clamp)}px) scale(${1.06 + lt * 0.01})`}}>
      {/* Holztisch */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1060, bottom: 0, background: 'repeating-linear-gradient(178deg,#2a1b12 0px,#24170f 18px,#2f1e14 34px)',
        transform: 'perspective(900px) rotateX(35deg)', transformOrigin: 'top', boxShadow: 'inset 0 80px 120px rgba(0,0,0,0.85)'}} />
      <Pool x={540} y={1250} r={560} a={0.3} />
      <div style={{filter: `blur(${focus * 6}px)`, opacity: 1 - focus * 0.35}}><Pill x={110} y={1240} label="LEISTUNG +" /></div>
      <div style={{filter: `blur(${(1 - focus) * 6}px)`}}><Pill x={630} y={1260} dark lift={lift} label="LEISTUNG −" /></div>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 260, color: C.gold, lineHeight: 1, transform: `scale(${yearP})`,
          textShadow: '0 0 60px rgba(217,168,78,0.5)'}}>1978</div>
        <div style={{marginTop: 30, opacity: ease(t, E.y1978 + 1.2, E.y1978 + 1.8)}}>
          <Serif size={66} style={{padding: '0 90px'}}>Wer an seinem Erfolg <Gold>zweifelte</Gold>,<br />griff lieber zur Pille,</Serif>
        </div>
        <div style={{marginTop: 24, opacity: ease(t, E.verschl, E.verschl + 0.4)}}>
          <Serif size={66} style={{padding: '0 90px'}}>die <span style={{color: C.red}}>angeblich</span> schlechter macht.</Serif>
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', bottom: 250, width: '100%', textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: 26, letterSpacing: 2, color: C.dim,
        opacity: ease(t, E.y1978 + 0.8, E.y1978 + 1.4)}}>Berglas & Jones, 1978 · beide Pillen waren Placebos</div>
    </AbsoluteFill>
  );
};

// ---------- Szene 10: Ruf und Ausrede, die Mauer von oben ----------
const S10: React.FC = () => {
  const {t} = useT();
  const crane = ease(t, E.ausrede - 0.2, E.ausrede + 1.4);
  const rufOff = t >= E.ausrede - 0.1;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translateY(${-crane * 260}px) scale(${1 + crane * 0.12})`}}>
        <Pool x={540} y={1500} r={700} a={0.28} />
        <div style={{position: 'absolute', top: 1720, left: 0, right: 0, height: 400, background: 'linear-gradient(#1a1410,#0E0E11)'}} />
        <Bricks at={E.ruf + 0.1} rows={7} y0={1640} every={0.025} width={1000} />
        {/* kleine Figur hinter der Mauer, nur von oben sichtbar */}
        <div style={{opacity: crane}}><Head x={540} y={1150} s={0.4} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
        <div style={{position: 'relative'}}>
          <Serif size={96} style={{opacity: rufOff ? 0.35 : 1}}>Du schützt nicht<br />deinen <Gold>Ruf.</Gold></Serif>
          {rufOff && <div style={{position: 'absolute', left: -20, right: -20, top: '58%', height: 10, background: C.red, transform: `scaleX(${ease(t, E.ausrede - 0.1, E.ausrede + 0.2)})`, transformOrigin: 'left'}} />}
        </div>
        <div style={{height: 50}} />
        <Glitch at={E.ausrede + 0.55} dur={0.3}>
          <Slam at={E.ausrede + 0.5} from={2.6}><Serif size={150}>deine<br /><Gold>AUSREDE.</Gold></Serif></Slam>
        </Glitch>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Szene 11: Die Frage, Auge mit Laptop-Spiegelung ----------
const S11: React.FC = () => {
  const {t} = useT();
  const lt = t - E.frage;
  const zoom = 1 + lt * 0.06;
  const blink = Math.max(0, 1 - Math.abs(t - (E.sondern - 0.25)) * 8);
  return (
    <AbsoluteFill style={{transform: `scale(${zoom})`}}>
      <svg style={{position: 'absolute', left: 0, top: 860}} width="1080" height="560" viewBox="0 0 1080 560">
        <defs>
          <radialGradient id="iris" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.38" stopColor="#000" />
            <stop offset="0.42" stopColor="#6a4520" />
            <stop offset="0.85" stopColor="#2a180c" />
            <stop offset="1" stopColor="#000" />
          </radialGradient>
        </defs>
        <path d="M 60 280 C 300 40, 780 40, 1020 280 C 780 520, 300 520, 60 280 Z" fill="#cbbfae" opacity="0.18" />
        <g transform={`translate(540 280) scale(1 ${1 - blink})`}>
          <circle r="190" fill="url(#iris)" />
          {/* Spiegelung: Laptop */}
          <rect x="-40" y="-110" width="120" height="76" rx="6" fill="#d8e2f5" opacity="0.75" transform="skewX(-8)" />
          <circle cx="70" cy="40" r="10" fill="#fff" opacity="0.5" />
        </g>
        <path d="M 60 280 C 300 40, 780 40, 1020 280" stroke={C.gold} strokeOpacity="0.4" strokeWidth="4" fill="none" />
      </svg>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 320}}>
        <Slam at={E.frage + 0.05} from={1.2}><Serif size={84}>Die Frage ist nicht,<br />wie <Gold>gut</Gold> du bist.</Serif></Slam>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 1500}}>
        <Slam at={E.sondern + 0.1} from={1.3}><Serif size={84}>Sondern warum du es<br />nie <Gold>rausfinden</Gold> willst.</Serif></Slam>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Szene 12: "Also nochmal, ganz langsam:" zieht zurück zum ersten Bild ----------
const S12: React.FC = () => {
  const {t} = useT();
  const back = ease(t, E.nochmal, END, 0, 1, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: back, filter: `blur(${(1 - back) * 20}px)`}}><S1 loopT={0} /></AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - back}}>
        <Serif size={96}>Also nochmal.<br /><span style={{opacity: 0.7}}>Ganz langsam.</span></Serif>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Alibi: React.FC = () => {
  const {t, f} = useT();
  const cam = useCam();
  const flash = (at: number, d = 0.12) => Math.max(0, 1 - Math.abs(t - at) / d);
  const white = Math.max(flash(E.term + 0.1, 0.1) * 0.8, flash(E.ausrede + 0.55, 0.08) * 0.5);
  const glow = t >= E.term && t < E.sabo ? 1.4 : t >= E.frage ? 0.5 : 1;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Audio src={staticFile('ep-alibi/mix.wav')} />
      <Backdrop glow={glow} />
      <AbsoluteFill style={{transform: `translate(${cam.x}px, ${cam.y}px) rotate(${cam.r}deg)`}}>
        <Phase from={0} to={E.alibi} kind="cut" out="cut"><S1 /></Phase>
        <Phase from={E.alibi} to={E.pruef} kind="glitch" out="whipL"><S2 /></Phase>
        <Phase from={E.pruef} to={E.praes} kind="whipL" out="whipL"><S3 /></Phase>
        <Phase from={E.praes} to={E.vorher} kind="whipL" out="zoom"><S4 /></Phase>
        <Phase from={E.vorher} to={E.schief} kind="zoom" out="drop"><S5 /></Phase>
        <Phase from={E.schief} to={E.term} kind="cut" out="zoom"><S6 /></Phase>
        <Phase from={E.term} to={E.sabo} kind="flash" out="whipR"><S7 /></Phase>
        <Phase from={E.sabo} to={E.y1978} kind="whipR" out="zoom"><S8 /></Phase>
        <Phase from={E.y1978} to={E.ruf} kind="iris" out="drop"><S9 /></Phase>
        <Phase from={E.ruf} to={E.frage} kind="drop" out="zoom"><S10 /></Phase>
        <Phase from={E.frage} to={E.nochmal} kind="zoom" out="zoom"><S11 /></Phase>
        <Phase from={E.nochmal} to={END + 1} kind="rise" out="cut"><S12 /></Phase>
      </AbsoluteFill>
      {white > 0 && <AbsoluteFill style={{background: C.white, opacity: white}} />}
      {/* Signatur */}
      <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 38,
        color: C.gold, opacity: t > 0.8 && t < E.nochmal ? 0.75 : 0}}>Geschichten zum Denken</div>
    </AbsoluteFill>
  );
};
