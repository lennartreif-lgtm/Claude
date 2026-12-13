import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {Backdrop} from './components/Backdrop';
import {C, F, W, H} from './theme';
import tl from '../public/ep-stille/timeline.json';

// Paket 19 "Lieber Schmerz als Stille". Wilson et al. 2014, Science.
// Jede Szene endet, indem die Kamera in ein Objekt hineinzoomt, aus dem die nächste Szene wächst.
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const STILLE_DURATION = Math.round(END * 30);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], {...clamp, easing: e});
const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {f, fps, t: f / fps};
};
const sp = (t: number, at: number, cfg = {damping: 13, stiffness: 190, mass: 0.8}) =>
  spring({frame: Math.round((t - at) * 30), fps: 30, config: cfg});

// ---------- Szenen-Zeitplan ----------
// Start jeder Szene = Zeilenanfang. Ausnahme: Szene 6 (Zwei von drei) kommt per hartem Schnitt.
const Z = 34; // Zoomfaktor beim Durchfliegen
const TW = 0.5; // Dauer eines Durchflugs (s)
const LEAD = 0.42; // so viel vor dem Zeilenanfang beginnt der Flug
type Scene = {from: number; to: number; focus: [number, number]; spin?: number};
const S: Scene[] = SEGS.map((s, i) => ({
  from: i === 0 ? 0 : s.start,
  to: i < SEGS.length - 1 ? SEGS[i + 1].start : END,
  focus: [540, 1000],
}));
// Brennpunkte: dort hinein fliegt die Kamera am Szenenende
S[0].focus = [540, 1215]; // Uhrmitte
S[1].focus = [540, 1040]; // Handybildschirm
S[2].focus = [540, 1338]; // roter Punkt auf dem Tisch
S[3].focus = [540, 1060]; // Knopfmitte
S[4].focus = [540, 1060]; // Münzmitte
S[5].focus = [540, 1120]; // mittlerer Mann (wird hart geschnitten)
S[6].focus = [818, 1200]; // der dritte, weiße Mann
S[7].focus = [540, 1466]; // Kopf des einsamen Mannes
S[8].focus = [540, 1150]; // Timer, fliegt in die Uhr von Szene 1 (Loop)
S[2].spin = -18;
S[4].spin = 24;
S[7].spin = -12;
const HARD_CUT = 6; // Szene, die per Schnitt beginnt

// Fortschritt eines Durchflugs, der bei Szene i endet (0 = noch nicht begonnen, 1 = fertig)
const flight = (t: number, i: number) => {
  const a = S[i].from - LEAD;
  return lerp(t, a, a + TW, 0, 1, Easing.inOut(Easing.cubic));
};

// ---------- Kamera-Wackler ----------
const IMPACTS: [number, number][] = [[0.02, 22], [E.fuenfzehn, 14], [E.strom + 0.05, 30], [E.zwei, 42], [E.drei, 18], [E.schmerz, 16]];
const useCam = () => {
  const {t, f} = useT();
  let amp = 0;
  for (const [i, a] of IMPACTS) {
    const d = t - i;
    if (d >= 0 && d < 0.7) amp += a * Math.exp(-d * 7);
  }
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03};
};

// ---------- Bausteine ----------
const Txt: React.FC<{size: number; color?: string; serif?: boolean; weight?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({size, color = C.white, serif, weight = 800, style, children}) => (
  <div style={{fontFamily: serif ? F.serif : F.sans, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 700 : weight, fontSize: size,
    lineHeight: 1.02, color, textAlign: 'center', letterSpacing: serif ? 0 : -1, textShadow: '0 8px 40px rgba(0,0,0,0.9)', ...style}}>{children}</div>
);
const Abs: React.FC<{x?: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = 540, y, w = 1000, children, style}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>{children}</div>
);
// Einschlag: kommt groß und unscharf, federt auf 1
const Slam: React.FC<{lt: number; at: number; from?: number; children: React.ReactNode}> = ({lt, at, from = 2, children}) => {
  if (lt < at - 0.02) return null;
  const p = sp(lt, at, {damping: 12, stiffness: 230, mass: 0.7});
  return <div style={{transform: `scale(${interpolate(p, [0, 1], [from, 1])})`, opacity: interpolate(p, [0, 0.25], [0, 1], clamp),
    filter: `blur(${Math.max(0, (1 - p) * 16)}px)`}}>{children}</div>;
};
// Aufsteigen mit Unschärfe
const Rise: React.FC<{lt: number; at: number; children: React.ReactNode}> = ({lt, at, children}) => {
  const p = sp(lt, at, {damping: 16, stiffness: 140, mass: 0.9});
  return <div style={{transform: `translateY(${(1 - p) * 80}px)`, opacity: lt < at ? 0 : interpolate(p, [0, 0.4], [0, 1], clamp),
    filter: `blur(${(1 - p) * 10}px)`}}>{children}</div>;
};
const Glow: React.FC<{x: number; y: number; r: number; a?: number; rgb?: string}> = ({x, y, r, a = 0.35, rgb = '217,168,78'}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%',
    background: `radial-gradient(circle, rgba(${rgb},${a}) 0%, rgba(${rgb},0) 70%)`}} />
);

// Strichmensch (lokale Zeit), sitzend oder stehend
const Man: React.FC<{x: number; y: number; s?: number; color?: string; seated?: boolean; jitter?: number; lt: number; draw?: number}> = ({x, y, s = 1, color = C.white, seated, jitter = 0, lt, draw = 1}) => {
  const jx = jitter ? noise2D('mj' + x, lt * 30, 0) * jitter : 0;
  const jy = jitter ? noise2D('mjy' + x, 0, lt * 30) * jitter : 0;
  const legs = seated ? 'M 0 40 L 50 40 L 50 105 M 0 40 L 38 46 L 38 105' : 'M 0 40 L -28 110 M 0 40 L 28 110';
  return (
    <svg style={{position: 'absolute', left: x - 90 * s + jx, top: y - 150 * s + jy, overflow: 'visible'}} width={180 * s} height={280 * s} viewBox="-90 -150 180 280">
      <g stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={draw}
        style={{filter: color === C.red ? 'drop-shadow(0 0 14px rgba(208,69,58,0.9))' : undefined}}>
        <circle cx={0} cy={-105} r={30} />
        <path d="M 0 -75 L 0 40" />
        <path d={seated ? 'M 0 -50 L 40 -10 L 70 -18' : 'M 0 -50 L -38 5 M 0 -50 L 38 5'} />
        <path d={legs} />
      </g>
    </svg>
  );
};

// Blitzstrahl zwischen zwei Punkten
const Bolt: React.FC<{x1: number; y1: number; x2: number; y2: number; seed: string; lt: number; color?: string; w?: number}> = ({x1, y1, x2, y2, seed, lt, color = '#BFE3FF', w = 5}) => {
  const n = 9;
  const f = Math.floor(lt * 24);
  const pts = Array.from({length: n + 1}, (_, i) => {
    const k = i / n;
    const off = i === 0 || i === n ? 0 : noise2D(seed, i * 3.1, f * 0.9) * 46;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    return `${x1 + dx * k + (-dy / len) * off},${y1 + dy * k + (dx / len) * off}`;
  });
  return <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round"
    style={{filter: `drop-shadow(0 0 10px ${color}) drop-shadow(0 0 24px ${color})`}} />;
};

// ---------- Szene 1: Hook mit Countdown-Uhr ----------
const Clock: React.FC<{x: number; y: number; r: number; lt: number; frozen?: boolean}> = ({x, y, r, lt, frozen}) => {
  const t = frozen ? 0 : lt;
  const sec = (t * 6) % 360; // eine Umdrehung in 60 s, sichtbar schneller
  const arc = 1 - Math.min(1, t / 40);
  const R = r - 26;
  const circ = 2 * Math.PI * R;
  return (
    <svg style={{position: 'absolute', left: x - r, top: y - r, overflow: 'visible'}} width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
      <circle r={r - 4} fill="rgba(0,0,0,0.55)" stroke={C.white} strokeOpacity={0.25} strokeWidth={4} />
      <circle r={R} fill="none" stroke={C.gold} strokeWidth={14} strokeDasharray={`${circ * arc} ${circ}`} transform="rotate(-90)"
        style={{filter: 'drop-shadow(0 0 18px rgba(217,168,78,0.7))'}} strokeLinecap="round" />
      {Array.from({length: 60}).map((_, i) => (
        <line key={i} x1={0} y1={-R + 30} x2={0} y2={-R + (i % 5 ? 42 : 58)} stroke={C.white} strokeOpacity={i % 5 ? 0.3 : 0.75}
          strokeWidth={i % 5 ? 3 : 6} transform={`rotate(${i * 6})`} />
      ))}
      <line x1={0} y1={30} x2={0} y2={-R + 70} stroke={C.red} strokeWidth={6} strokeLinecap="round" transform={`rotate(${90 + sec * 6})`} />
      <circle r={16} fill={C.gold} />
      <circle r={6} fill={C.bg} />
    </svg>
  );
};
const Scene0: React.FC<{lt: number; frozen?: boolean}> = ({lt, frozen}) => {
  // Frame 1 voll: Hook steht sofort, das gesprochene Wort leuchtet auf
  const hit = frozen ? 0 : sp(lt, E.fuenfzehn - 0.05);
  return (
    <AbsoluteFill>
      <Glow x={540} y={1215} r={520} a={0.22} />
      <Abs y={250}><Txt size={70} weight={700}>Du hältst es</Txt></Abs>
      <Abs y={345}>
        <div style={{transform: `scale(${1 + hit * 0.08 - (hit > 0.99 ? 0 : 0)})`}}>
          <Txt size={168} color={C.gold} style={{textShadow: '0 0 60px rgba(217,168,78,0.55), 0 8px 40px rgba(0,0,0,0.9)'}}>KEINE 15</Txt>
          <Txt size={168} color={C.gold} style={{textShadow: '0 0 60px rgba(217,168,78,0.55), 0 8px 40px rgba(0,0,0,0.9)'}}>MINUTEN</Txt>
        </div>
      </Abs>
      <Abs y={735}><Txt size={64} serif>mit dir selbst aus.</Txt></Abs>
      <Clock x={540} y={1215} r={300} lt={lt} frozen={frozen} />
    </AbsoluteFill>
  );
};

// ---------- Szene 2: Griff zum Handy ----------
const Phone: React.FC<{x: number; y: number; s?: number; glow?: number; children?: React.ReactNode}> = ({x, y, s = 1, glow = 1, children}) => (
  <div style={{position: 'absolute', left: x - 190 * s, top: y - 380 * s, width: 380 * s, height: 760 * s, borderRadius: 64 * s,
    border: `${10 * s}px solid ${C.white}`, background: `linear-gradient(160deg, rgba(217,168,78,${0.35 * glow}), rgba(14,14,17,0.95) 70%)`,
    boxShadow: `0 0 ${120 * glow}px rgba(217,168,78,${0.45 * glow})`, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: '50%', top: 18 * s, width: 110 * s, height: 26 * s, marginLeft: -55 * s, borderRadius: 20, background: C.bg}} />
    {children}
  </div>
);
const Bubble: React.FC<{lt: number; at: number; y: number; text: string}> = ({lt, at, y, text}) => {
  const p = sp(lt, at, {damping: 11, stiffness: 260, mass: 0.6});
  if (lt < at) return null;
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: y, padding: '18px 22px', borderRadius: 26, background: 'rgba(245,242,234,0.92)',
      color: C.bg, fontFamily: F.sans, fontWeight: 700, fontSize: 30, transform: `scale(${0.6 + 0.4 * p}) translateY(${(1 - p) * -40}px)`, opacity: p}}>{text}</div>
  );
};
const Scene1: React.FC<{lt: number; t0: number}> = ({lt, t0}) => {
    const still = E.still - t0;
  const quiet = lerp(lt, still - 0.1, still + 0.4);
  return (
    <AbsoluteFill>
      <Abs y={190}><Slam lt={lt} at={0}><Txt size={96}>SOFORT</Txt></Slam></Abs>
      <Abs y={295}><Slam lt={lt} at={E.handy - t0 - 0.05} from={1.6}><Txt size={96} color={C.gold}>ZUM HANDY.</Txt></Slam></Abs>
      <Phone x={540} y={1040} glow={1 - quiet * 0.6}>
        <Bubble lt={lt} at={0.25} y={90} text="1 neue Nachricht" />
        <Bubble lt={lt} at={0.6} y={190} text="Story ansehen?" />
        <Bubble lt={lt} at={0.95} y={290} text="Nur kurz scrollen…" />
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700,
          fontSize: 58, color: C.white, opacity: quiet}}>Stille.</div>
      </Phone>
      <Glow x={540} y={1040} r={480} a={0.18} />
    </AbsoluteFill>
  );
};

// ---------- Szene 3: Leerer Raum ----------
const Scene2: React.FC<{lt: number; t0: number}> = ({lt, t0}) => {
  const vp = {x: 540, y: 880};
  const draw = lerp(lt, 0, 0.6);
  const alone = E.allein - t0;
  const thoughts = E.gedanken - t0;
  const dot = sp(lt, S[2].to - t0 - 0.9);
  return (
    <AbsoluteFill>
      <svg style={{position: 'absolute', overflow: 'visible'}} width={W} height={H}>
        {/* Raumkanten zum Fluchtpunkt */}
        {[[0, 300], [1080, 300], [0, 1700], [1080, 1700]].map(([x, y], i) => (
          <line key={i} x1={x} y1={y} x2={x + (vp.x - x) * 0.58 * draw} y2={y + (vp.y - y) * 0.58 * draw} stroke={C.white} strokeOpacity={0.35} strokeWidth={4} />
        ))}
        <rect x={vp.x - 230} y={vp.y - 330} width={460} height={760} fill="none" stroke={C.white} strokeOpacity={0.35 * draw} strokeWidth={4} />
        {/* Tisch */}
        <line x1={380} y1={1338} x2={700} y2={1338} stroke={C.white} strokeWidth={8} strokeLinecap="round" opacity={draw} />
        <line x1={420} y1={1338} x2={420} y2={1440} stroke={C.white} strokeWidth={6} opacity={draw} />
        <line x1={660} y1={1338} x2={660} y2={1440} stroke={C.white} strokeWidth={6} opacity={draw} />
        <circle cx={540} cy={1338 - 12 * dot} r={22 * dot} fill={C.red} style={{filter: 'drop-shadow(0 0 16px rgba(208,69,58,0.9))'}} />
      </svg>
      <Glow x={540} y={1150} r={340} a={0.2} />
      <Man x={380} y={1330} s={1.25} seated lt={lt} draw={lerp(lt, alone - 0.3, alone + 0.2)} />
      {/* Gedankenblasen steigen auf */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = thoughts - 0.2 + i * 0.12;
        const p = sp(lt, a);
        const drift = Math.max(0, lt - a) * 40;
        return lt < a ? null : (
          <div key={i} style={{position: 'absolute', left: 330 + i * 70 + noise2D('tb', i, lt) * 20, top: 1080 - i * 95 - drift, width: 30 + i * 22, height: 30 + i * 22,
            borderRadius: '50%', border: `5px solid ${C.gold}`, opacity: p * 0.9, transform: `scale(${p})`}} />
        );
      })}
      <Abs y={200}><Rise lt={lt} at={0}><Txt size={44} weight={600} color={C.dim}>UNIVERSITY OF VIRGINIA · 2014</Txt></Rise></Abs>
      <Abs y={270}><Slam lt={lt} at={alone - 0.05}><Txt size={110}>ALLEIN.</Txt></Slam></Abs>
      <Abs y={395}><Rise lt={lt} at={thoughts - 0.1}><Txt size={64} serif color={C.gold}>nur mit ihren Gedanken.</Txt></Rise></Abs>
      <Abs y={1530}><Rise lt={lt} at={0.3}><Txt size={44} weight={600} color={C.dim}>6 bis 15 Minuten. Kein Handy. Kein Buch.</Txt></Rise></Abs>
    </AbsoluteFill>
  );
};

// ---------- Szene 4: Der Knopf ----------
const Scene3: React.FC<{lt: number; t0: number}> = ({lt, t0}) => {
  const strom = E.strom - t0;
  const arcs = lt > strom;
  const pulse = 1 + Math.sin(lt * 9) * 0.02;
  const zapK = arcs ? Math.exp(-(lt - strom) * 2.5) : 0;
  return (
    <AbsoluteFill>
      <Glow x={540} y={1060} r={560} a={0.35 + zapK * 0.4} rgb="208,69,58" />
      <svg style={{position: 'absolute', overflow: 'visible'}} width={W} height={H}>
        <ellipse cx={540} cy={1130} rx={300} ry={90} fill="#1b1b20" stroke={C.white} strokeOpacity={0.3} strokeWidth={4} />
        <g transform={`translate(540 1060) scale(${pulse})`}>
          <ellipse cx={0} cy={40} rx={250} ry={80} fill="#7a1f19" />
          <rect x={-250} y={-40} width={500} height={80} fill="#9c2a22" />
          <ellipse cx={0} cy={-40} rx={250} ry={80} fill={C.red} style={{filter: 'drop-shadow(0 0 40px rgba(208,69,58,0.8))'}} />
          <ellipse cx={-60} cy={-62} rx={110} ry={26} fill="rgba(255,255,255,0.25)" />
        </g>
        {arcs && [0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i / 6) * Math.PI * 2 + lt * 0.7;
          return <Bolt key={i} seed={'b' + i} lt={lt} x1={540 + Math.cos(ang) * 200} y1={1020 + Math.sin(ang) * 70} x2={540 + Math.cos(ang) * 470} y2={1020 + Math.sin(ang) * 420} w={4 + zapK * 6} />;
        })}
      </svg>
      <Abs y={230}><Slam lt={lt} at={0.05}><Txt size={110}>EIN KNOPF.</Txt></Slam></Abs>
      <Abs y={360}><Slam lt={lt} at={strom - 0.02} from={2.4}><Txt size={118} color={C.red} style={{textShadow: '0 0 50px rgba(208,69,58,0.8)'}}>STROMSCHLAG</Txt></Slam></Abs>
      {arcs && <AbsoluteFill style={{background: '#DFF1FF', opacity: zapK * 0.35}} />}
    </AbsoluteFill>
  );
};

// ---------- Szene 5: Sie würden zahlen ----------
const Scene4: React.FC<{lt: number; t0: number}> = ({lt, t0}) => {
  const geld = E.geld - t0;
  const nie = E.nie - t0;
  const spin = Math.cos(lt * 3.2);
  const pop = sp(lt, geld - 0.05);
  return (
    <AbsoluteFill>
      <Glow x={540} y={1060} r={520} a={0.3} />
      <div style={{position: 'absolute', left: 540 - 240, top: 1060 - 240, width: 480, height: 480, borderRadius: '50%',
        transform: `scaleX(${0.25 + 0.75 * Math.abs(spin)}) scale(${0.7 + 0.3 * pop})`,
        background: `radial-gradient(circle at 35% 30%, #F3D58E, ${C.gold} 45%, #8a6520 100%)`, boxShadow: '0 0 90px rgba(217,168,78,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', border: '14px solid #b8873a'}}>
        <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 260, color: '#6b4c15', opacity: spin > 0 ? 1 : 0.3}}>€</div>
      </div>
      <Abs y={210}><Rise lt={lt} at={0}><Txt size={66} weight={700} color={C.dim}>Vorher sagten sie:</Txt></Rise></Abs>
      <Abs y={300}><Slam lt={lt} at={geld - 0.05}><Txt size={104} color={C.gold}>WIR ZAHLEN,</Txt></Slam></Abs>
      <Abs y={420}><Slam lt={lt} at={nie - 0.05} from={1.5}><Txt size={70} serif>um ihn nie wieder zu spüren.</Txt></Slam></Abs>
    </AbsoluteFill>
  );
};

// ---------- Szene 6: Rate mal ----------
const Scene5: React.FC<{lt: number; t0: number; dur: number}> = ({lt, t0, dur}) => {
  const men = E.maenner - t0;
  const bar = lerp(lt, 0, dur, 0, 1, Easing.linear);
  return (
    <AbsoluteFill>
      <Abs y={180}><Slam lt={lt} at={0} from={2.6}><Txt size={190} color={C.gold} style={{textShadow: '0 0 70px rgba(217,168,78,0.6)'}}>RATE MAL.</Txt></Slam></Abs>
      <Abs y={420}><Rise lt={lt} at={men - 0.1}><Txt size={70} weight={700}>Wie viele Männer drückten?</Txt></Rise></Abs>
      {[0, 1, 2].map((i) => {
        const at = men + i * 0.12;
        const p = sp(lt, at);
        return (
          <div key={i} style={{opacity: lt < at ? 0 : 1, transform: `translateY(${(1 - p) * 120}px)`}}>
            <Man x={262 + i * 278} y={1200} s={1.5} lt={lt} />
            <div style={{position: 'absolute', left: 262 + i * 278 - 60, top: 880 + Math.sin(lt * 5 + i) * 10, width: 120, textAlign: 'center',
              fontFamily: F.sans, fontWeight: 900, fontSize: 110, color: C.gold, opacity: p}}>?</div>
          </div>
        );
      })}
      {/* Ratezeit-Balken */}
      <div style={{position: 'absolute', left: 140, right: 140, top: 1480, height: 18, borderRadius: 9, background: 'rgba(245,242,234,0.15)'}}>
        <div style={{width: `${bar * 100}%`, height: '100%', borderRadius: 9, background: C.gold, boxShadow: '0 0 24px rgba(217,168,78,0.8)'}} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- Szene 7: Zwei von drei ----------
const Scene6: React.FC<{lt: number; t0: number}> = ({lt, t0}) => {
  const drei = E.drei - t0;
  const flash = Math.exp(-lt * 9);
  return (
    <AbsoluteFill>
      <Glow x={400} y={1150} r={560} a={0.4} rgb="208,69,58" />
      <Abs y={170}>
        <Slam lt={lt} at={0} from={3}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 30}}>
            <Txt size={300} color={C.red} style={{textShadow: '0 0 80px rgba(208,69,58,0.9)'}}>2</Txt>
            <Txt size={110} serif>von</Txt>
            <Txt size={300}>3</Txt>
          </div>
        </Slam>
      </Abs>
      <Abs y={520}><Rise lt={lt} at={drei + 0.1}><Txt size={64} weight={700}>drückten trotzdem.</Txt></Rise></Abs>
      <svg style={{position: 'absolute', overflow: 'visible'}} width={W} height={H}>
        {[262, 540].map((x, i) => <Bolt key={i} seed={'m' + i} lt={lt} x1={x} y1={760} x2={x + 10} y2={1000} color={C.red} w={5} />)}
      </svg>
      <Man x={262} y={1200} s={1.5} lt={lt} color={C.red} jitter={9} />
      <Man x={540} y={1200} s={1.5} lt={lt} color={C.red} jitter={9} />
      <Man x={818} y={1200} s={1.5} lt={lt} />
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.85}} />
    </AbsoluteFill>
  );
};

// ---------- Szene 8: Lieber Schmerz als Stille ----------
const Scene7: React.FC<{lt: number; t0: number}> = ({lt, t0}) => {
  const schmerz = E.schmerz - t0;
  const stille = E.stille - t0;
  const fade = lerp(lt, stille + 0.3, stille + 1.4, 1, 0.55);
  return (
    <AbsoluteFill>
      <Abs y={430}><Rise lt={lt} at={0}><Txt size={80} serif color={C.dim}>Lieber</Txt></Rise></Abs>
      <Abs y={540}>
        <Slam lt={lt} at={schmerz - 0.03} from={2.2}>
          <div style={{transform: `translateX(${lt > schmerz && lt < schmerz + 0.3 ? noise2D('sz', lt * 40, 0) * 14 : 0}px)`}}>
            <Txt size={190} color={C.red} style={{textShadow: '0 0 70px rgba(208,69,58,0.8)'}}>SCHMERZ</Txt>
          </div>
        </Slam>
      </Abs>
      <Abs y={760}><Rise lt={lt} at={schmerz + 0.25}><Txt size={80} serif color={C.dim}>als</Txt></Rise></Abs>
      <Abs y={870}>
        <Rise lt={lt} at={stille - 0.08}>
          <Txt size={190} weight={200} style={{letterSpacing: 18, opacity: fade}}>STILLE</Txt>
        </Rise>
      </Abs>
      <Abs y={1120}><Rise lt={lt} at={stille + 0.4}><Txt size={60} serif>mit sich selbst.</Txt></Rise></Abs>
      <Man x={540} y={1560} s={0.9} lt={lt} color={C.gold} draw={lerp(lt, stille, stille + 0.6, 0, 0.9)} />
    </AbsoluteFill>
  );
};

// ---------- Szene 9: Handy weg, Timer läuft ----------
const Scene8: React.FC<{lt: number; t0: number}> = ({lt, t0}) => {
  const weg = E.weg - t0;
  const out = lerp(lt, weg - 0.1, weg + 0.25, 0, 1, Easing.in(Easing.cubic));
  const run = Math.max(0, lt - (weg + 0.3));
  const secs = Math.floor(run);
  const timerIn = sp(lt, weg + 0.3);
  return (
    <AbsoluteFill>
      <Abs y={190}><Slam lt={lt} at={0}><Txt size={104}>LEG ES WEG.</Txt></Slam></Abs>
      <div style={{transform: `translate(${out * 900}px, ${out * 700}px) rotate(${out * 70}deg)`, opacity: 1 - out}}>
        <Phone x={540} y={1100} s={0.75} glow={0.8} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150 - 130, textAlign: 'center', transform: `scale(${timerIn})`, opacity: timerIn}}>
        <Txt size={250} color={C.gold} style={{fontVariantNumeric: 'tabular-nums', textShadow: '0 0 70px rgba(217,168,78,0.6)'}}>
          00:{String(secs).padStart(2, '0')}
        </Txt>
      </div>
      <Abs y={1450}><Rise lt={lt} at={E.durch - t0 - 0.1}><Txt size={64} serif>Wie lange hältst du durch?</Txt></Rise></Abs>
    </AbsoluteFill>
  );
};

const renderScene = (i: number, lt: number, frozen = false) => {
  const t0 = S[i].from;
  switch (i) {
    case 0: return <Scene0 lt={lt} frozen={frozen} />;
    case 1: return <Scene1 lt={lt} t0={t0} />;
    case 2: return <Scene2 lt={lt} t0={t0} />;
    case 3: return <Scene3 lt={lt} t0={t0} />;
    case 4: return <Scene4 lt={lt} t0={t0} />;
    case 5: return <Scene5 lt={lt} t0={t0} dur={S[5].to - t0} />;
    case 6: return <Scene6 lt={lt} t0={t0} />;
    case 7: return <Scene7 lt={lt} t0={t0} />;
    default: return <Scene8 lt={lt} t0={t0} />;
  }
};

// ---------- Zoom-Durchflug ----------
// Ausgehende Szene: Kamera fliegt exponentiell in ihren Brennpunkt.
// Eingehende Szene: wächst aus diesem Punkt von 1/Z auf 1.
const Layer: React.FC<{children: React.ReactNode; style: React.CSSProperties}> = ({children, style}) => (
  <AbsoluteFill style={{willChange: 'transform', ...style}}>{children}</AbsoluteFill>
);
const outStyle = (p: number, focus: [number, number], spin = 0): React.CSSProperties => {
  const s = Math.pow(Z, p);
  const speed = Math.sin(p * Math.PI);
  return {transform: `rotate(${spin * p}deg) scale(${s})`, transformOrigin: `${focus[0]}px ${focus[1]}px`,
    opacity: interpolate(p, [0.55, 0.85], [1, 0], clamp), filter: speed > 0.05 ? `blur(${speed * 6}px)` : undefined};
};
const inStyle = (p: number, focus: [number, number], spin = 0): React.CSSProperties => {
  const s = Math.pow(Z, p - 1);
  const speed = Math.sin(p * Math.PI);
  const dx = (focus[0] - W / 2) * (1 - p), dy = (focus[1] - H / 2) * (1 - p);
  return {transform: `translate(${dx}px, ${dy}px) rotate(${-spin * (1 - p)}deg) scale(${s})`, transformOrigin: '50% 50%',
    opacity: interpolate(p, [0.35, 0.6], [0, 1], clamp), filter: speed > 0.05 ? `blur(${speed * 5}px)` : undefined};
};

const Stage: React.FC = () => {
  const {t} = useT();
  const layers: React.ReactNode[] = [];
  for (let i = 0; i < S.length; i++) {
    const sc = S[i];
    const isHard = i === HARD_CUT;
    const inP = i === 0 ? 1 : isHard ? (t >= sc.from ? 1 : 0) : flight(t, i);
    const nextHard = i + 1 === HARD_CUT;
    const loopP = lerp(t, END - TW, END - 1 / 30, 0, 1, Easing.inOut(Easing.cubic));
    const outP = i === S.length - 1 ? (t > END - TW ? loopP : 0) : nextHard ? (t >= S[i + 1].from ? 1 : 0) : flight(t, i + 1);
    if (inP <= 0 || outP >= 1) continue;
    const lt = Math.max(0, t - sc.from);
    const prevFocus = i > 0 ? S[i - 1].focus : sc.focus;
    let style: React.CSSProperties = {};
    if (inP < 1) style = inStyle(inP, prevFocus, S[i - 1]?.spin ?? 0);
    else if (outP > 0) style = outStyle(outP, sc.focus, sc.spin ?? 0);
    // Szene 5 bleibt bis zum harten Schnitt stehen, mit leichtem Push-in
    if (nextHard && outP === 0) style = {transform: `scale(${1 + lerp(t, sc.from, S[i + 1].from, 0, 0.08, Easing.linear)})`};
    layers.push(<Layer key={i} style={style}>{renderScene(i, lt)}</Layer>);
  }
  // Loop: in den letzten Momenten wächst Szene 1 (eingefroren auf ihren ersten Frame) aus dem Timer
  const loopA = END - TW;
  if (t > loopA) {
    const p = lerp(t, loopA, END - 1 / 30, 0, 1, Easing.inOut(Easing.cubic));
    layers.push(<Layer key="loop" style={inStyle(p, S[8].focus, 0)}>{renderScene(0, 0, true)}</Layer>);
  }
  return <>{layers}</>;
};

// Untertitel: ganze Zeile, gesprochenes Wort leuchtet
const Captions: React.FC = () => {
  const {t: tReal} = useT();
  // Im Loop-Flug zeigt die Untertitelzeile schon den Zustand von Frame 1
  const t = tReal > END - TW * 0.6 ? 0 : tReal;
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.15 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.15));
  if (li < 0 || t > SEGS[li].end + 0.6) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 1640, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 16px'}}>
      {ws.map((w, k) => {
        const on = k <= cur;
        const now = k === cur && t < w.end + 0.25;
        const p = sp(t, w.start - 0.05, {damping: 14, stiffness: 300, mass: 0.5});
        return (
          <span key={k} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 50, color: now ? C.gold : on ? C.white : 'rgba(245,242,234,0.35)',
            transform: `scale(${now ? 1 + 0.08 * p : 1})`, display: 'inline-block', margin: '0 4px', textShadow: '0 4px 18px rgba(0,0,0,0.95)'}}>{w.text}</span>
        );
      })}
    </div>
  );
};

export const Stille: React.FC = () => {
  const cam = useCam();
  const {t} = useT();
  // Weißer Blitz genau am Punkt jedes Durchflugs
  const flash = S.slice(1).reduce((m, s, k) => (k + 1 === HARD_CUT ? m : Math.max(m, Math.exp(-Math.abs(t - (s.from - LEAD + TW * 0.5)) * 30))), 0);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Audio src={staticFile('ep-stille/mix.wav')} />
      <Backdrop glow={1} />
      <AbsoluteFill style={{transform: `translate(${cam.x}px, ${cam.y}px) rotate(${cam.r}deg)`}}>
        <Stage />
      </AbsoluteFill>
      <AbsoluteFill style={{background: C.white, opacity: flash * 0.25, mixBlendMode: 'screen'}} />
      <Captions />
    </AbsoluteFill>
  );
};
