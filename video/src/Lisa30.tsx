import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, Easing, random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {LightLeak} from '@remotion/light-leaks';
import {fitText} from '@remotion/layout-utils';
import {C, F} from './theme';
import {lerp, sp, Txt, Abs, Slam, Rise, Pop, Reveal, Glow, Layer, Klammer, Notiz, Fig, Bubble, BoilDefs, Doodle, Rough, SeriesBadge, Maskottchen, DrawOn} from './components/Kit';
import {HookText, Scrubber} from './Doom';
import {DOODLES as DOODLE_PATHS} from './assets/doodles/doodles';
import tl from '../public/ep-lisa/timeline.json';

// Paket 29 "Denglisch-Lisa", Psycho-Falle #2 (15.12.2026), 30-Sekunden-Format wie Doom30.
// Belege: Zimmermann & Neyer 2013 (JPSP 105/3, Jena): wer ins Ausland geht, war vorher schon offener, das Jahr ändert wenig.
// Wicklund & Gollwitzer 1981: symbolische Selbstergänzung, wer sich unsicher ist, zeigt die Symbole.
// Bildidee: alles ist ein echtes Stück Alltag (Fallblattanzeige am Flughafen, Profilseite, Chat mit Tastatur, Fachartikel),
// gezeichnet im Kanalstil. Keine nachgebaute TikTok-Oberfläche, weil TikTok seine eigene darüberlegt.
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const LISA30_DURATION = Math.round(END * 30);

const SCENE_LINE = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const LEADS = [0, 0.05, 0.3, 0.32, 0, 0.35, 0.12, 0.3, 0.2, 0.3];
const FROM = SCENE_LINE.map((l, i) => (i === 0 ? 0 : SEGS[l].start - LEADS[i]));
const TO = FROM.map((_, i) => (i < FROM.length - 1 ? FROM[i + 1] : END));
const sceneAt = (t: number) => FROM.reduce((k, v, i) => (t >= v ? i : k), 0);
const at = (key: number, scene: number) => key - FROM[scene];

const Fit: React.FC<{text: string; max: number; color?: string; weight?: number; serif?: boolean; w?: number; style?: React.CSSProperties}> =
  ({text, max, color = C.white, weight = 900, serif, w = 960, style}) => {
    const fam = serif ? F.serif : F.sans;
    const fs = Math.min(max, fitText({text, withinWidth: w, fontFamily: fam, fontWeight: weight}).fontSize);
    return <Txt size={fs} weight={weight} serif={serif} color={color} style={{whiteSpace: 'nowrap', ...style}}>{text}</Txt>;
  };

// Auswahlrahmen wie in einem Designprogramm: dünner Rahmen, vier Anfasspunkte (Idee aus einem Referenzvideo vom 15.12.2026)
const SEL = '#8AB4FF';
const SelBox: React.FC<{lt: number; at: number; children: React.ReactNode; color?: string}> = ({lt, at: a, children, color = SEL}) => {
  const k = lt < a ? 0 : sp(lt, a, {damping: 15, stiffness: 260, mass: 0.6});
  const h = lt < a + 0.08 ? 0 : sp(lt, a + 0.08, {damping: 10, stiffness: 300, mass: 0.4});
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      {children}
      {k > 0 && <span style={{position: 'absolute', left: -14, right: -14, top: '4%', bottom: '-2%', border: `3px solid ${color}`, opacity: Math.min(1, k * 1.5),
        transform: `scale(${0.9 + 0.1 * k})`, background: 'rgba(138,180,255,0.07)'}}>
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => (
          <span key={`${x}${y}`} style={{position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: 16, height: 16, background: C.white, border: `3px solid ${color}`,
            transform: `translate(-50%, -50%) scale(${h})`}} />
        ))}
      </span>}
    </span>
  );
};
// Sachliche Beschriftung: kleine Großbuchstaben, feine Linie mit Punkt am Ziel
const Label: React.FC<{lt: number; at: number; x: number; y: number; tx: number; ty: number; text: string; color?: string; align?: 'l' | 'r'}> =
  ({lt, at: a, x, y, tx, ty, text, color = 'rgba(245,242,234,0.85)', align = 'l'}) => {
    if (lt < a) return null;
    const pl = lerp(lt, a, a + 0.3, 0, 1, Easing.out(Easing.cubic));
    const pt = lerp(lt, a + 0.15, a + 0.45, 0, 1, Easing.out(Easing.cubic));
    return (
      <>
        <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={1080} height={1920}>
          <line x1={x} y1={y} x2={x + (tx - x) * pl} y2={y + (ty - y) * pl} stroke={color} strokeWidth={2.5} />
          {pl > 0.95 && <circle cx={tx} cy={ty} r={7} fill={C.bg} stroke={color} strokeWidth={3} />}
        </svg>
        <div style={{position: 'absolute', left: x, top: y, transform: `translate(${align === 'r' ? '-100%' : '0'}, -120%)`, fontFamily: F.sans, fontWeight: 700, fontSize: 32,
          letterSpacing: 5, color, whiteSpace: 'nowrap', opacity: pt, clipPath: `inset(-20% ${(1 - pt) * 100}% -20% 0)`}}>{text}</div>
      </>
    );
  };

// ---------- Fallblattanzeige: jedes Feld klappert durch Zufallszeichen und rastet nacheinander ein ----------
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const Flap: React.FC<{text: string; prev?: string; x: number; y: number; cell?: number; lt: number; t0: number; stagger?: number; color?: string; cycle?: number}> =
  ({text, prev = '', x, y, cell = 70, lt, t0, stagger = 0.045, color = '#F3E7C9', cycle}) => {
    const n = text.length;
    const w = cell * 0.74, gap = cell * 0.07;
    return (
      <div style={{position: 'absolute', left: x - (n * (w + gap)) / 2, top: y, display: 'flex', gap}}>
        {text.split('').map((ch, i) => {
          const s0 = t0 + i * stagger, s1 = s0 + 0.28 + random(`fl${i}${text}`) * 0.12;
          const flipping = cycle !== undefined || (lt >= s0 && lt < s1);
          const k = Math.floor(lt * 30);
          let shown = lt < s0 ? (prev[i] ?? ' ') : ch;
          if (cycle !== undefined) shown = ABC[Math.floor(random(`c${i}${Math.floor(lt * cycle + i * 0.37)}${text}`) * ABC.length)];
          else if (flipping) shown = ABC[Math.floor(random(`f${i}${k}`) * ABC.length)];
          const sq = flipping ? 0.35 + 0.65 * Math.abs(Math.cos(lt * 40 + i)) : 1;
          return (
            <div key={i} style={{position: 'relative', width: w, height: cell, borderRadius: cell * 0.09, background: 'linear-gradient(180deg, #23232A 0%, #1A1A20 49%, #0F0F13 51%, #1B1B21 100%)',
              boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.06), 0 6px 14px rgba(0,0,0,0.6)', overflow: 'hidden'}}>
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 800,
                fontSize: cell * 0.72, color, transform: `scaleY(${sq})`}}>{shown === ' ' ? '' : shown}</div>
              <div style={{position: 'absolute', left: 0, right: 0, top: cell / 2 - 1.5, height: 3, background: '#060608'}} />
            </div>
          );
        })}
      </div>
    );
  };
const BOARD = [['SYDNEY', 'GELANDET'], ['BALI', 'BOARDING'], ['TORONTO', 'VERSPÄTET'], ['AUCKLAND', 'GELANDET'], ['LONDON', 'PÜNKTLICH'], ['KAPSTADT', 'BOARDING'], ['VANCOUVER', 'GELANDET']];
const Board: React.FC<{lt: number; y0?: number; o?: number; blur?: number}> = ({lt, y0 = 150, o = 1, blur = 0}) => (
  <AbsoluteFill style={{opacity: o, filter: blur ? `blur(${blur}px)` : undefined}}>
    {BOARD.map(([a, b], r) => (
      <React.Fragment key={r}>
        <Flap text={a.padEnd(9)} x={330} y={y0 + r * 240} cell={62} lt={lt} t0={-1} cycle={r % 3 === Math.floor(lt * 3) % 3 ? 18 : undefined} />
        <Flap text={b.padEnd(9)} x={790} y={y0 + r * 240} cell={50} lt={lt} t0={-1} color={b === 'BOARDING' ? '#F2C14E' : '#F3E7C9'} />
      </React.Fragment>
    ))}
  </AbsoluteFill>
);

// ---------- Lisa: Strichfigur mit Pferdeschwanz und Sonnenbrille (ausgedacht) ----------
const LisaParts: React.FC<{s: number; x: number; y: number; o?: number}> = ({s, x, y, o = 1}) => (
  <svg style={{position: 'absolute', left: x - 100 * s, top: y - 400 * s, overflow: 'visible', opacity: o}} width={200 * s} height={400 * s} viewBox="0 0 200 400">
    <path d="M62 44 Q100 -4 140 46 Q168 70 176 120 Q160 96 142 74" fill="none" stroke={C.gold} strokeWidth={11} strokeLinecap="round" />
    <path d="M66 52 L94 52 L92 66 Q80 74 68 66 Z M106 52 L134 52 L132 66 Q120 74 108 66 Z" fill="#111" stroke={C.white} strokeWidth={5} strokeLinejoin="round" />
    <path d="M94 56 L106 56" stroke={C.white} strokeWidth={5} />
    <path d="M86 84 Q100 96 114 84" fill="none" stroke={C.white} strokeWidth={6} strokeLinecap="round" />
  </svg>
);
export const Lisa: React.FC<{x: number; y: number; s?: number; arm?: 'down' | 'wave' | 'up' | 'point' | 'phone'; step?: number; o?: number; rot?: number}> =
  ({x, y, s = 1, arm = 'down', step, o = 1, rot = 0}) => (
    <div style={{position: 'absolute', inset: 0, transform: `rotate(${rot}deg)`, transformOrigin: `${x}px ${y}px`, opacity: o}}>
      <Fig x={x} y={y} s={s} arm={arm} step={step} />
      <LisaParts x={x} y={y} s={s} />
    </div>
  );
const LisaHead: React.FC<{size: number; du?: number}> = ({size, du = 0}) => (
  <svg width={size} height={size} viewBox="40 0 120 120" style={{overflow: 'visible'}}>
    <circle cx={100} cy={60} r={42} fill="none" stroke={C.white} strokeWidth={9} />
    <g opacity={1 - du}><path d="M62 44 Q100 -4 140 46 Q168 70 176 120 Q160 96 142 74" fill="none" stroke={C.gold} strokeWidth={10} strokeLinecap="round" />
      <path d="M66 52 L94 52 L92 66 Q80 74 68 66 Z M106 52 L134 52 L132 66 Q120 74 108 66 Z" fill="#111" stroke={C.white} strokeWidth={5} />
      <path d="M86 84 Q100 96 114 84" fill="none" stroke={C.white} strokeWidth={6} strokeLinecap="round" /></g>
    {du > 0 && <text x={100} y={78} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={50} fill={C.red} opacity={du}>DU</text>}
  </svg>
);

// ---------- Profilseite im Stil einer Foto-App (dunkel) ----------
const IGRING = 'conic-gradient(from 210deg, #FEDA75, #FA7E1E, #D62976, #962FBF, #4F5BD5, #FEDA75)';
const POSTBG = ['#1E6FA8', '#E7B66B', '#2F8F83', '#D9785A', '#3B4E9C', '#C9A24C'];
const POSTIC = ['sun', 'map-pin', 'camera', 'heart', 'star', 'globe'];
const Profile: React.FC<{name: string; lt: number; f: number; mini?: boolean; hue?: number}> = ({name, lt, f, mini, hue = 0}) => (
  <div style={{position: 'absolute', inset: 0, background: '#000', color: '#F5F5F5', fontFamily: F.sans, filter: hue ? `hue-rotate(${hue}deg)` : undefined}}>
    <div style={{position: 'absolute', left: 60, top: 230, fontSize: 54, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 14}}>{name}<span style={{fontSize: 34, opacity: 0.8}}>⌄</span></div>
    <div style={{position: 'absolute', left: 60, top: 340, width: 230, height: 230, borderRadius: 115, background: IGRING, padding: 8}}>
      <div style={{width: '100%', height: '100%', borderRadius: 110, background: '#000', padding: 6}}>
        <div style={{width: '100%', height: '100%', borderRadius: 105, background: '#2A2A33', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
          <LisaHead size={170} />
        </div>
      </div>
    </div>
    {[['412', 'Beiträge'], ['2.380', 'Follower'], ['1.977', 'Gefolgt']].map(([n, l], k) => (
      <div key={l} style={{position: 'absolute', left: 350 + k * 230, top: 390, width: 200, textAlign: 'center'}}>
        <div style={{fontSize: 52, fontWeight: 800}}>{n}</div><div style={{fontSize: 34, opacity: 0.85}}>{l}</div>
      </div>
    ))}
    <div style={{position: 'absolute', left: 60, top: 610, fontSize: 40, lineHeight: 1.35}}>
      <div style={{fontWeight: 800}}>Lisa</div>
      <div>Sydney ✈ Bielefeld</div>
      <div>living my best life</div>
      <div style={{opacity: 0.7}}>back in Germany (sadly)</div>
    </div>
    <div style={{position: 'absolute', left: 60, top: 840, display: 'flex', gap: 16}}>
      <div style={{width: 470, height: 84, borderRadius: 18, background: '#0095F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800}}>Folgen</div>
      <div style={{width: 470, height: 84, borderRadius: 18, background: '#262626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800}}>Nachricht</div>
    </div>
    {!mini && POSTBG.map((bg, k) => (
      <div key={k} style={{position: 'absolute', left: (k % 3) * 362, top: 980 + Math.floor(k / 3) * 362, width: 358, height: 358, background: bg, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: 'rgba(0,0,0,0.18)'}} />
        <Doodle name={POSTIC[k]} x={179} y={170} size={170} color="rgba(255,255,255,0.9)" p={lerp(lt, 0.1 + k * 0.06, 0.6 + k * 0.06)} w={3} />
      </div>
    ))}
  </div>
);
const OTHERS = ['jana.in.toronto', 'tim.goes.nz', 'lea.loves.bali', 'max.in.cali', 'lisa.down.under', 'sophie.au', 'ben.backpacking', 'nina.nyc', 'paul.capetown'];

// ---------- Chat im Stil eines Messengers (dunkel), mit Tastatur ----------
const KEYS = ['qwertzuiopü', 'asdfghjklöä', 'yxcvbnm'];
const keyPos = (ch: string): [number, number] | null => {
  const c = ch.toLowerCase();
  for (let r = 0; r < 3; r++) {
    const i = KEYS[r].indexOf(c);
    if (i >= 0) return [42 + (r === 2 ? 150 : r * 20) + i * 91 + 41, 1500 + r * 128 + 52];
  }
  return c === ' ' ? [540, 1500 + 3 * 128 + 52] : null;
};
const Keyboard: React.FC<{hit: string | null}> = ({hit}) => {
  const hp = hit ? keyPos(hit) : null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1480, bottom: 0, background: '#1C1C1E'}}>
      {KEYS.map((row, r) => row.split('').map((k, i) => (
        <div key={k} style={{position: 'absolute', left: 42 + (r === 2 ? 150 : r * 20) + i * 91, top: 20 + r * 128, width: 82, height: 104, borderRadius: 12, background: '#3A3A3C',
          color: '#FFF', fontFamily: F.sans, fontSize: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 0 #0A0A0A'}}>{k}</div>
      )))}
      <div style={{position: 'absolute', left: 250, top: 20 + 3 * 128, width: 580, height: 104, borderRadius: 12, background: '#3A3A3C', color: '#AAA', fontFamily: F.sans, fontSize: 38,
        display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Leerzeichen</div>
      {hp && hit !== ' ' && (
        <div style={{position: 'absolute', left: hp[0] - 60, top: hp[1] - 1480 - 210, width: 120, height: 170, borderRadius: 18, background: '#5A5A5E', color: '#FFF', fontFamily: F.sans,
          fontSize: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>{hit}</div>
      )}
    </div>
  );
};
const Msg: React.FC<{y: number; mine?: boolean; text: React.ReactNode; time: string; p: number; ticks?: boolean}> = ({y, mine, text, time, p, ticks}) => {
  if (p <= 0) return null;
  const k = Math.min(1, p);
  return (
    <div style={{position: 'absolute', top: y, [mine ? 'right' : 'left']: 40, maxWidth: 800, transform: `scale(${0.6 + 0.4 * k}) translateY(${(1 - k) * 30}px)`, opacity: Math.min(1, p * 2),
      transformOrigin: mine ? '100% 100%' : '0% 100%', background: mine ? '#005C4B' : '#202C33', color: '#E9EDEF', fontFamily: F.sans, fontSize: 46,
      padding: '18px 26px 14px', borderRadius: 26, [mine ? 'borderTopRightRadius' : 'borderTopLeftRadius']: 6, boxShadow: '0 3px 6px rgba(0,0,0,0.4)'}}>
      {text}
      <span style={{fontSize: 28, color: 'rgba(233,237,239,0.6)', marginLeft: 20}}>{time}{ticks && <span style={{color: '#53BDEB', marginLeft: 8}}>✓✓</span>}</span>
    </div>
  );
};

// ---------- Abzeichen (Anstecker) ----------
export const Pin: React.FC<{x: number; y: number; icon?: string; text?: string; color: string; p: number; size?: number; rot?: number}> = ({x, y, icon, text, color, p, size = 92, rot = 0}) => {
  if (p <= 0) return null;
  const k = sp(p, 0, {damping: 9, stiffness: 260, mass: 0.5});
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, background: color, border: `5px solid ${C.white}`,
      transform: `scale(${k}) rotate(${rot}deg)`, boxShadow: '0 6px 16px rgba(0,0,0,0.6), inset 0 -6px 0 rgba(0,0,0,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: F.sans, fontWeight: 900, fontSize: size * 0.24, color: C.bg, overflow: 'visible'}}>
      {icon ? <svg width={size * 0.7} height={size * 0.7} viewBox="0 0 48 48">{(DOODLE_PATHS[icon] ?? []).map((d, i) => <path key={i} d={d} fill="none" stroke={C.bg} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />)}</svg> : text}
    </div>
  );
};

type SceneFC = React.FC<{lt: number; d: number; f: number}>;

// ---------- Szene 0: Hook. Fallblattanzeige, Flug, DEUTSCH klappt zu DENGLISCH ----------
const HookScene: React.FC<{lt: number; f: number}> = ({lt, f}) => {
  const cut = Math.min(E.jahr - 0.1, 1.3);
  if (lt < cut) {
    return (
      <AbsoluteFill style={{background: '#08080A'}}>
        <Board lt={lt + 0.5} blur={3} o={0.75} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(14,14,17,0.35) 0%, rgba(14,14,17,0.9) 75%)'}} />
        <Glow x={540} y={520} r={520} color={C.gold} o={0.12} />
        <HookText y={250} s={0.97 - Math.min(lt, 0.25) * 0.12} />
        <SeriesBadge nr={2} y={660} lt={lt - 0.05} />
      </AbsoluteFill>
    );
  }
  const l2 = lt - cut;
  const pl = lt - E.ploetzlich + 0.12;
  if (pl < 0) {
    // Flug FRA -> SYD: gestrichelter Bogen, Flieger zieht mit
    const fp = Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (lt - E.jahr + 0.1) / 1.35)));
    const P0 = [210, 820], P1 = [560, 380], P2 = [880, 1260];
    const bx = (u: number) => (1 - u) ** 2 * P0[0] + 2 * (1 - u) * u * P1[0] + u * u * P2[0];
    const by = (u: number) => (1 - u) ** 2 * P0[1] + 2 * (1 - u) * u * P1[1] + u * u * P2[1];
    const ang = Math.atan2(by(fp + 0.01) - by(fp), bx(fp + 0.01) - bx(fp)) * 180 / Math.PI;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Doodle name="globe" x={540} y={850} size={880} color="rgba(245,242,234,0.10)" p={1} w={2} />
        <Glow x={bx(fp)} y={by(fp)} r={260} color={C.gold} o={0.18} />
        <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920}>
          <path d={`M${P0[0]} ${P0[1]} Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`} fill="none" stroke={C.gold} strokeWidth={7} strokeDasharray="4 22" strokeLinecap="round" opacity={0.35} />
          <DrawOn d={`M${P0[0]} ${P0[1]} Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`} p={fp} color={C.gold} w={8} len={1300} />
        </svg>
        <Doodle name="map-pin" x={P0[0]} y={P0[1] - 60} size={120} color={C.white} p={lerp(l2, 0, 0.3)} />
        <Abs x={P0[0]} y={P0[1] + 20} w={300}><Txt size={54} weight={800} color={C.dim}>FRA</Txt></Abs>
        <Doodle name="map-pin" x={P2[0]} y={P2[1] - 60} size={120} color={C.red} p={lerp(lt, E.australien - 0.1, E.australien + 0.25)} />
        <Abs x={P2[0]} y={P2[1] + 20} w={300}><Pop lt={lt} at={E.australien}><Txt size={54} weight={800} color={C.red}>SYD</Txt></Pop></Abs>
        <div style={{position: 'absolute', left: bx(fp) - 75, top: by(fp) - 75, transform: `rotate(${ang + 45}deg) scale(${1 + Math.sin(fp * Math.PI) * 0.35})`}}>
          <svg width={150} height={150} viewBox="0 0 48 48">{(DOODLE_PATHS.send ?? []).map((d, i) => <path key={i} d={d} fill={C.bg} stroke={C.white} strokeWidth={3.2} strokeLinejoin="round" strokeLinecap="round" />)}</svg>
        </div>
        <Label lt={lt} at={E.jahr + 0.1} x={70} y={1010} tx={P0[0] - 10} ty={P0[1] + 90} text="ABFLUG" />
        <Label lt={lt} at={E.australien + 0.2} x={1010} y={1420} tx={P2[0] + 10} ty={P2[1] + 90} text="ANKUNFT" align="r" />
        <Flap text="1 JAHR" x={540} y={1460} cell={110} lt={lt} t0={E.jahr - 0.05} prev="      " stagger={0.05} color="#F2C14E" />
        <Abs y={260}><Reveal lt={lt} at={E.jahr - 0.08}><Txt size={100} weight={900}>Ein Jahr</Txt></Reveal></Abs>
        <Abs y={380}><Slam lt={lt} at={E.australien - 0.05} from={1.5}><Txt size={130} serif color={C.gold}><SelBox lt={lt} at={E.australien + 0.15}>Australien.</SelBox></Txt></Slam></Abs>
      </AbsoluteFill>
    );
  }
  // "plötzlich kein Deutsch mehr?": DEUTSCH klappt um zu DENGLISCH
  return (
    <AbsoluteFill style={{background: '#08080A'}}>
      <Board lt={lt} blur={7} o={0.35} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(8,8,10,0.4) 0%, rgba(8,8,10,0.95) 70%)'}} />
      <Glow x={540} y={900} r={560} color={C.red} o={0.12 + Math.max(0, 1 - Math.abs(lt - E.deutsch - 0.5) * 2) * 0.12} />
      <Abs y={330}><Reveal lt={pl} at={0}><Txt size={96} weight={800} color={C.dim}>plötzlich kein</Txt></Reveal></Abs>
      <Flap text=" DEUTSCH " x={540} y={820} cell={112} lt={lt} t0={E.ploetzlich} prev="         " stagger={0.03} />
      {lt > E.deutsch + 0.1 && <Flap text="DENGLISCH" prev=" DEUTSCH " x={540} y={820} cell={112} lt={lt} t0={E.deutsch + 0.12} stagger={0.05} color="#F2C14E" />}
      <Abs y={1100}><Pop lt={lt} at={E.deutsch + 0.6}><Txt size={86} weight={800}>mehr?</Txt></Pop></Abs>
      <Bubble x={720} y={1460} text="sorry, wie sagt man…?" size={50} tail="l" rot={-3} o={lerp(lt, E.deutsch + 0.7, E.deutsch + 0.9)} />
      <Rough f={f} shape={{kind: 'line', x1: 140, y1: 1000, x2: 940, y2: 1000}} color={C.red} width={7} p={lerp(lt, E.deutsch + 0.12, E.deutsch + 0.45)} o={0.9} />
    </AbsoluteFill>
  );
};

const scenes: SceneFC[] = [
  // 0 Hook
  ({lt, f}) => <HookScene lt={lt} f={f} />,
  // 1 Warum Lisa so redet? Kommt gleich. (Brücke wie in jeder Folge, Taube sagt diesmal "coo.")
  ({lt, f}) => {
    const ko = at(E.kommt, 1), gl = at(E.gleich2, 1);
    const jump = lt < ko ? 0 : lt < ko + 0.25 ? Easing.out(Easing.cubic)((lt - ko) / 0.25) : Math.max(0, 1 - sp(lt, gl + 0.05, {damping: 9, stiffness: 220, mass: 0.6}));
    const pin = sp(lt, 0.15, {damping: 10, stiffness: 240, mass: 0.6});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={560} color={C.gold} o={0.12 + jump * 0.15} />
        <Doodle name="circle-question-mark" x={540} y={800} size={330} color={C.gold} p={lerp(lt, 0.05, 0.6)} rot={noise2D('q', lt * 2, 0) * 6} />
        <Abs y={230}><Reveal lt={lt} at={0.02}><Fit text="Warum Lisa" max={130} /></Reveal></Abs>
        <Abs y={380}><Reveal lt={lt} at={0.25}><Txt size={120} weight={900}><SelBox lt={lt} at={0.45}>so redet?</SelBox></Txt></Reveal></Abs>
        <Scrubber y={1240} head={0.06 + jump * 0.94} pin={pin} open={jump > 0.9 ? 1 : 0} />
        <Abs y={1420}><Slam lt={lt} at={ko - 0.05} from={1.6}><Txt size={96} serif color={C.gold}>Kommt gleich.</Txt></Slam></Abs>
        <Rough f={f} shape={{kind: 'path', d: 'M 300 1660 Q 620 1750 930 1150'}} color={C.red} width={6} p={lerp(lt, gl + 0.1, gl + 0.45)} />
        <Notiz lt={lt} at={gl + 0.3} x={250} y={1740} tx={300} ty={1660} text="nicht vorspulen!" size={56} />
        <Maskottchen lt={lt} at={0.3} dur={1.5} text="coo." />
      </AbsoluteFill>
    );
  },
  // 2 Lisa. Ausgedacht, aber du kennst sie. Profilseite, Stempel, dann Rückzug auf viele gleiche Profile
  ({lt, f}) => {
    const au = at(E.ausgedacht, 2), ke = at(E.kennst, 2) - 0.35;
    const z = ke > 0 ? Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (lt - ke) / 0.7))) : 0;
    const s = 1 - z * (1 - 0.31);
    const scroll = Math.min(lt, 1.2) * 40;
    return (
      <AbsoluteFill style={{background: '#000'}}>
        {z > 0 && OTHERS.map((n, k) => {
          if (k === 4) return null;
          const cx = (k % 3) * 360 + 180, cy = Math.floor(k / 3) * 640 + 320;
          return (
            <div key={n} style={{position: 'absolute', left: cx - 540 * 0.31, top: cy - 960 * 0.31 + 60, width: 1080, height: 1920, transform: 'scale(0.31)', transformOrigin: '0 0',
              opacity: Math.min(1, z * 1.6), borderRadius: 60, overflow: 'hidden', outline: '6px solid #222'}}>
              <Profile name={n} lt={2} f={f} hue={(k * 47) % 360} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${z * 0}px, ${z * 60}px) scale(${s})`, transformOrigin: '540px 960px',
          borderRadius: z * 60 / s, overflow: 'hidden', boxShadow: z > 0 ? `0 0 0 ${8 / s}px ${C.gold}` : undefined}}>
          <div style={{position: 'absolute', inset: 0, transform: `translateY(${-scroll}px)`}}><Profile name="lisa.down.under" lt={lt} f={f} /></div>
          {lt > au - 0.05 && (
            <div style={{position: 'absolute', left: 540, top: 760, transform: `translate(-50%, -50%) rotate(-14deg) scale(${1 + Math.max(0, 1 - sp(lt, au)) * 1.6})`, opacity: Math.min(1, (lt - au + 0.05) * 8)}}>
              <div style={{border: `12px solid ${C.red}`, borderRadius: 24, padding: '14px 40px', fontFamily: F.sans, fontWeight: 900, fontSize: 100, letterSpacing: 6, color: C.red,
                mixBlendMode: 'screen', boxShadow: `0 0 40px rgba(208,69,58,0.35)`, background: 'rgba(208,69,58,0.08)'}}>AUSGEDACHT</div>
            </div>
          )}
        </div>
        {z > 0.6 && <Abs y={1700}><Rise lt={lt} at={ke + 0.45}><span style={{background: 'rgba(14,14,17,0.88)', padding: '6px 40px', borderRadius: 30}}><Txt size={96} serif color={C.gold} style={{display: 'inline'}}>Du kennst sie.</Txt></span></Rise></Abs>}
      </AbsoluteFill>
    );
  },
  // 3 Sie ist jetzt busy. Termin heißt bei ihr Appointment. Chat mit Mama, Lisa tippt, löscht, tippt neu
  ({lt, f}) => {
    const bu = at(E.busy, 3), te = at(E.termin, 3), ap = at(E.appointment, 3);
    const t1 = 'hab da nen Termin', t2 = 'hab da nen Appointment';
    let typed = '';
    let hit: string | null = null;
    const typeA0 = te - 0.75, typeA1 = te + 0.05;           // tippt "hab da nen Termin"
    const del0 = te + 0.2, del1 = te + 0.5;                  // löscht "Termin"
    const typeB0 = ap - 0.1, typeB1 = ap + 0.45;             // tippt "Appointment"
    const send = ap + 0.52;
    if (lt >= typeA0 && lt < del0) {
      const n = Math.round(Math.min(1, (lt - typeA0) / (typeA1 - typeA0)) * t1.length);
      typed = t1.slice(0, n); hit = lt < typeA1 ? t1[Math.max(0, n - 1)] : null;
    } else if (lt >= del0 && lt < typeB0) {
      const n = Math.round(Math.min(1, (lt - del0) / (del1 - del0)) * 6);
      typed = t1.slice(0, t1.length - n);
    } else if (lt >= typeB0 && lt < send) {
      const n = Math.round(Math.min(1, (lt - typeB0) / (typeB1 - typeB0)) * 11);
      typed = 'hab da nen ' + 'Appointment'.slice(0, n); hit = lt < typeB1 ? 'Appointment'[Math.max(0, n - 1)] : null;
    }
    const sent = lt >= send;
    const status = (lt > typeA0 && !sent) || (lt > bu - 0.6 && lt < bu - 0.15) ? 'schreibt …' : 'online';
    const caret = Math.floor(lt * 2.5) % 2 === 0;
    return (
      <AbsoluteFill style={{background: '#0B141A'}}>
        <AbsoluteFill style={{opacity: 0.06}}>
          {Array.from({length: 24}).map((_, k) => <Doodle key={k} name={['sun', 'heart', 'star', 'chat', 'camera', 'map-pin'][k % 6]} x={(k % 4) * 280 + 140 + (Math.floor(k / 4) % 2) * 90} y={Math.floor(k / 4) * 260 + 300} size={90} color={C.white} p={1} w={2.5} />)}
        </AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 330, background: '#1F2C34', display: 'flex', alignItems: 'flex-end', padding: '0 0 34px 40px', gap: 26}}>
          <span style={{fontFamily: F.sans, fontSize: 60, color: '#E9EDEF'}}>‹</span>
          <div style={{width: 110, height: 110, borderRadius: 55, background: '#2A2A33', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><LisaHead size={86} /></div>
          <div style={{fontFamily: F.sans, color: '#E9EDEF'}}>
            <div style={{fontSize: 50, fontWeight: 700}}>Lisa</div>
            <div style={{fontSize: 34, color: status === 'online' ? 'rgba(233,237,239,0.6)' : '#25D366'}}>{status}</div>
          </div>
        </div>
        <Msg y={760} text="Kommst du Sonntag zum Essen? Oma kommt auch." time="18:02" p={lerp(lt, 0.05, 0.3)} />
        <Msg y={950} mine text="sorry, bin grad so busy" time="18:04" ticks p={lerp(lt, bu - 0.12, bu + 0.12)} />
        <Msg y={1110} mine time="18:04" ticks p={sent ? lerp(lt, send, send + 0.2) : 0}
          text={<>hab da nen <span style={{position: 'relative'}}>Appointment</span></>} />
        {sent && <Rough f={f} shape={{kind: 'ellipse', x: 750, y: 1156, w: 360, h: 120}} color={C.red} width={6} p={lerp(lt, send + 0.15, send + 0.45)} />}
        {sent && <Msg y={1230} text="Ein was?" time="18:05" p={lerp(lt, send + 0.35, send + 0.55)} />}
        <div style={{position: 'absolute', left: 30, right: 30, top: 1340, height: 110, borderRadius: 55, background: '#2A3942', display: 'flex', alignItems: 'center', padding: '0 40px',
          fontFamily: F.sans, fontSize: 46, color: typed ? '#E9EDEF' : 'rgba(233,237,239,0.45)'}}>
          {typed || 'Nachricht'}{typed && caret && <span style={{width: 4, height: 54, background: '#25D366', marginLeft: 3, display: 'inline-block'}} />}
        </div>
        <Keyboard hit={hit} />
        {lt > del0 - 0.02 && lt < del1 + 0.1 && <Abs x={700} y={600} w={600}><Txt size={54} hand color={C.red} style={{transform: 'rotate(-4deg)'}}>Termin? kenn ich nicht.</Txt></Abs>}
      </AbsoluteFill>
    );
  },
  // 4 Und jede Geschichte beginnt in Sydney. Runde am Tisch, Sprechblasen stapeln sich, Strichliste
  ({lt, f}) => {
    const ge = at(E.geschichte, 4), sy = at(E.sydney, 4);
    const lines = ['In Sydney ist Weihnachten im Sommer.', 'In Sydney sind alle so entspannt.', 'In Sydney gab es besseren Kaffee.', 'In Sydney …'];
    const opera = 'M150 1120 Q260 900 330 1120 M290 1120 Q420 840 520 1120 M470 1120 Q620 880 700 1120 M660 1120 Q780 960 840 1120 M110 1120 L900 1120';
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1100} r={600} color="#4FA3D9" o={0.14} />
        <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920}><g transform="translate(40 380)" opacity={0.35}><DrawOn d={opera} p={lerp(lt, sy - 0.2, sy + 0.6)} color="#7FB8E0" w={6} len={2400} /></g></svg>
        <Lisa x={300} y={1600} s={0.95} arm="wave" />
        <Fig x={700} y={1600} s={0.8} face="flat" arm="phone" />
        <Fig x={920} y={1600} s={0.8} face="closed" />
        <div style={{position: 'absolute', left: 60, right: 60, top: 1600, height: 12, borderRadius: 6, background: 'rgba(245,242,234,0.3)'}} />
        {lines.map((l, k) => {
          const t0 = k === 0 ? ge - 0.1 : sy + 0.3 + (k - 1) * 0.22;
          if (lt < t0) return null;
          const lift = lines.filter((_, j) => j > k && lt >= (j === 0 ? ge - 0.1 : sy + 0.3 + (j - 1) * 0.22)).length;
          return <Bubble key={k} x={520 + (k % 2) * 40} y={1080 - lift * 150} text={l} size={42} tail="l" rot={(k % 2 ? 2 : -2)} o={Math.min(1, (lt - t0) * 6) * (1 - lift * 0.18)} />;
        })}
        <Abs y={260}><Reveal lt={lt} at={ge - 0.05}><Txt size={88} weight={800}>Jede Geschichte</Txt></Reveal></Abs>
        <Abs y={370}><Slam lt={lt} at={sy - 0.05} from={1.5}><Txt size={140} serif color={C.gold}>in Sydney.</Txt></Slam></Abs>
        {[0, 1, 2, 3, 4].map((k) => <Rough key={k} f={f} shape={k < 4 ? {kind: 'line', x1: 880 + k * 26, y1: 560, x2: 876 + k * 26, y2: 680} : {kind: 'line', x1: 860, y1: 650, x2: 990, y2: 585}}
          color={C.red} width={6} p={lerp(lt, sy + 0.25 + k * 0.17, sy + 0.37 + k * 0.17)} />)}
        <Notiz lt={lt} at={sy + 0.5} x={790} y={820} tx={900} ty={700} text="heute schon" size={52} rot={-4} />
      </AbsoluteFill>
    );
  },
  // 5 Forscher in Jena verglichen Studenten mit und ohne Auslandsjahr. Fachartikel, dann zwei Gruppen
  ({lt}) => {
    const je = at(E.jena, 5), mi = at(E.mit6, 5), oh = at(E.ohne, 5);
    const up = lerp(lt, mi - 0.3, mi + 0.1, 0, 1, Easing.inOut(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <div style={{position: 'absolute', left: 90, top: 240 - up * 40, width: 900, padding: '50px 56px', background: '#F4EFE3', borderRadius: 10, color: '#1A1A1A',
          transform: `rotate(${-2 + up * 1}deg) scale(${1 - up * 0.32}) translateY(${(1 - sp(lt, 0)) * 600}px)`, transformOrigin: '50% 0%', boxShadow: '0 30px 80px rgba(0,0,0,0.7)'}}>
          <div style={{fontFamily: F.sans, fontSize: 30, letterSpacing: 2, color: '#7A2E2A', fontWeight: 700}}>JOURNAL OF PERSONALITY AND SOCIAL PSYCHOLOGY · 2013</div>
          <div style={{fontFamily: F.serif, fontSize: 62, lineHeight: 1.12, marginTop: 22}}>Do we become a different person when hitting the road?</div>
          <div style={{fontFamily: F.sans, fontSize: 32, marginTop: 22, color: '#555'}}>Julia Zimmermann · Franz J. Neyer · Universität Jena</div>
          {[0, 1, 2, 3].map((k) => <div key={k} style={{height: 14, background: '#D8D1C2', borderRadius: 7, marginTop: k ? 16 : 34, width: `${96 - k * 9}%`}} />)}
        </div>
        <Doodle name="map-pin" x={860} y={180 - up * 30} size={130} color={C.red} p={lerp(lt, je - 0.1, je + 0.25)} />
        <Label lt={lt} at={je + 0.25} x={1010} y={480 - up * 60} tx={860} ty={250 - up * 30} text="UNIVERSITÄT JENA" align="r" />
        {lt > je && <Abs x={860} y={240 - up * 30} w={300}><Pop lt={lt} at={je}><Txt size={56} weight={900} color={C.red}>Jena</Txt></Pop></Abs>}
        {lt > mi - 0.15 && <>
          {[0, 1, 2].map((k) => <Fig key={k} x={150 + k * 120} y={1500} s={0.5} o={lerp(lt, mi - 0.1 + k * 0.06, mi + 0.1 + k * 0.06)} arm={k === 1 ? 'wave' : 'down'} />)}
          {[0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 175 + k * 120, top: 1420, width: 56, height: 74, borderRadius: 10, background: C.gold, border: `4px solid ${C.white}`,
            opacity: lerp(lt, mi + k * 0.06, mi + 0.15 + k * 0.06)}} />)}
          <Doodle name="send" x={270} y={1180} size={130} color={C.gold} p={lerp(lt, mi, mi + 0.3)} rot={-10} />
          <Abs x={270} y={1560} w={480}><Rise lt={lt} at={mi}><Txt size={58} weight={800} color={C.gold}>mit Auslandsjahr</Txt></Rise></Abs>
        </>}
        {lt > oh - 0.15 && <>
          {[0, 1, 2].map((k) => <Fig key={k} x={690 + k * 120} y={1500} s={0.5} o={lerp(lt, oh - 0.1 + k * 0.06, oh + 0.1 + k * 0.06)} color={C.dim} />)}
          <Doodle name="home" x={810} y={1180} size={130} color={C.dim} p={lerp(lt, oh, oh + 0.3)} />
          <Abs x={810} y={1560} w={480}><Rise lt={lt} at={oh}><Txt size={58} weight={800} color={C.dim}>ohne</Txt></Rise></Abs>
        </>}
        {lt > mi && <div style={{position: 'absolute', left: 539, top: 1110, width: 3, height: 560, background: 'rgba(245,242,234,0.2)'}} />}
      </AbsoluteFill>
    );
  },
  // 6 Die waren vorher schon offener. Das Jahr änderte sie nur ein Stück. Zurückspulen, Balken, Lupe
  ({lt, f}) => {
    const vo = at(E.vorher, 6), ja = at(E.jahr7, 6), nu = at(E.nur, 6), st = at(E.stueck, 6);
    const rew = lt < vo ? Math.max(0, 1 - (vo - lt) / 0.45) : Math.max(0, 1 - (lt - vo) * 5);
    const hA = 520 * Easing.out(Easing.cubic)(Math.min(1, Math.max(0, (lt - vo + 0.05) / 0.5)));
    const hB = 330 * Easing.out(Easing.cubic)(Math.min(1, Math.max(0, (lt - vo + 0.05) / 0.5)));
    const grow = 26 * Easing.out(Easing.back(2))(Math.min(1, Math.max(0, (lt - st + 0.05) / 0.4)));
    const lens = lerp(lt, nu, st + 0.1, 0, 1, Easing.out(Easing.cubic));
    const base = 1440;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={330} y={1100} r={460} color={C.gold} o={0.14} />
        <div style={{position: 'absolute', left: 230, top: base - hA - grow, width: 200, height: hA + grow, background: C.gold, borderRadius: '18px 18px 0 0'}} />
        {grow > 1 && <div style={{position: 'absolute', left: 230, top: base - hA - grow, width: 200, height: grow, background: '#FFE29A', borderRadius: '18px 18px 0 0', boxShadow: `0 0 30px ${C.gold}`}} />}
        <div style={{position: 'absolute', left: 650, top: base - hB, width: 200, height: hB, background: 'rgba(245,242,234,0.3)', borderRadius: '18px 18px 0 0'}} />
        <div style={{position: 'absolute', left: 140, right: 140, top: base, height: 6, background: C.white}} />
        <Abs x={330} y={base + 30} w={400}><Txt size={50} weight={800} color={C.gold}>mit</Txt></Abs>
        <Abs x={750} y={base + 30} w={400}><Txt size={50} weight={800} color={C.dim}>ohne</Txt></Abs>
        <Abs y={base + 110}><Txt size={36} weight={600} color={C.dim}>vereinfacht dargestellt</Txt></Abs>
        <Label lt={lt} at={vo + 0.35} x={1010} y={base - hB - 120} tx={760} ty={base - hB + 20} text="OFFENHEIT VORHER" align="r" />
        <Abs y={250}><Slam lt={lt} at={vo - 0.04} from={1.8}><Klammer lt={lt} at={vo + 0.2}><Txt size={150} weight={900}>VORHER</Txt></Klammer></Slam></Abs>
        <Abs y={430} style={{opacity: 1 - lerp(lt, nu - 0.25, nu)}}><Reveal lt={lt} at={vo + 0.3}><Txt size={96} serif color={C.gold}>schon offener.</Txt></Reveal></Abs>
        {lt > nu - 0.1 && <>
          <div style={{position: 'absolute', left: 330 - 150, top: base - hA - grow / 2 - 150, width: 300, height: 300, borderRadius: 150, border: `14px solid ${C.white}`,
            transform: `scale(${lens})`, background: 'rgba(255,226,154,0.08)', boxShadow: '0 0 0 4px rgba(0,0,0,0.5)'}} />
          <div style={{position: 'absolute', left: 330 + 95, top: base - hA - grow / 2 + 95, width: 40, height: 170, background: C.white, borderRadius: 20, transform: `rotate(-45deg) scale(${lens})`, transformOrigin: '50% 0%'}} />
          <Abs x={540} y={440} w={900}><Pop lt={lt} at={nu}><Txt size={110} weight={900}>nur ein <span style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 400, color: C.gold}}>Stück.</span></Txt></Pop></Abs>
          <Notiz lt={lt} at={st + 0.15} x={620} y={1120} tx={445} ty={base - hA - grow + 10} text="da." size={64} />
        </>}
        {lt < ja - 0.3 && <Notiz lt={lt} at={vo + 0.55} x={560} y={700} tx={420} ty={base - hA + 30} text="noch nie weg gewesen" size={50} rot={-3} />}
        {rew > 0 && (
          <AbsoluteFill style={{opacity: rew}}>
            <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 3px, transparent 3px 7px)'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 640 + (f % 7) * 30, height: 60, background: 'rgba(255,255,255,0.12)', filter: 'blur(6px)'}} />
            <div style={{position: 'absolute', left: 70, top: 150, fontFamily: 'monospace', fontWeight: 700, fontSize: 70, color: C.white, textShadow: '3px 0 #f0f, -3px 0 #0ff'}}>◀◀ VORHER</div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    );
  },
  // 7 Das Warum: Wer unsicher ist, ob er dazugehört, zeigt seine Abzeichen am lautesten.
  ({lt, f}) => {
    const un = at(E.unsicher, 7), da = at(E.dazu, 7), ab = at(E.abzeichen, 7), la = at(E.lautesten, 7);
    const back = lt < un - 0.15;
    const pins: [number, number, string, string][] = [[470, 1264, 'flag', '#E7B66B'], [610, 1240, 'star-medal', C.gold], [540, 1324, 'map-pin', '#D9785A'], [450, 1360, 'sun', '#F2C14E'],
      [640, 1330, 'heart', '#E06C9F'], [540, 1402, 'globe', '#4FA3D9'], [620, 1408, 'camera', '#9BC27A'], [460, 1444, 'send', '#C9A24C']];
    const shake = lt > un && lt < ab ? noise2D('sh', lt * 12, 0) * 8 : 0;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        {back && <>
          <Scrubber y={980} head={Math.max(0.06, 1 - sp(lt, 0.1, {damping: 14, stiffness: 120, mass: 0.8}) * 0.94)} pin={1} open={1} />
          <Abs y={420}><Slam lt={lt} at={0.02} from={1.6}><Txt size={140} serif color={C.gold}>Das Warum:</Txt></Slam></Abs>
        </>}
        {!back && <>
          <Glow x={540} y={1150} r={520} color={C.gold} o={0.1 + Math.min(1, Math.max(0, lt - ab) * 2) * 0.12} />
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${shake}px)`}}>
            <Fig x={540} y={1700} s={1.6} face={lt > ab + 0.6 ? 'happy' : 'scared'} arm={lt > la ? 'up' : 'down'} />
          </div>
          {pins.map(([x, y, ic, col], k) => <Pin key={k} x={x + shake} y={y} icon={ic} color={col} p={lt - (ab + k * 0.12)} rot={(k % 3 - 1) * 12} />)}
          <Abs y={240}><Reveal lt={lt} at={un - 0.1}><Txt size={86} weight={800}>Wer <SelBox lt={lt} at={un}>unsicher</SelBox> ist,</Txt></Reveal></Abs>
          <Abs y={350}><Reveal lt={lt} at={da - 0.15}><Txt size={86} weight={800} color={C.dim}>ob er dazugehört,</Txt></Reveal></Abs>
          {lt > ab - 0.05 && <Abs y={470}><Slam lt={lt} at={ab - 0.05} from={1.5}><Txt size={120} serif color={C.gold}>zeigt <SelBox lt={lt} at={ab + 0.2}>Abzeichen.</SelBox></Txt></Slam></Abs>}
          <Label lt={lt} at={ab + 0.7} x={70} y={1640} tx={440} ty={1450} text="ANSTECKER" />
          <Doodle name="megaphone" x={850} y={760} size={200} color={C.red} p={lerp(lt, la - 0.1, la + 0.25)} rot={-12} />
          {lt > la && [0, 1, 2].map((k) => <Rough key={k} f={f} shape={{kind: 'path', d: `M ${930 + k * 25} ${680 - k * 30} Q ${990 + k * 30} 760 ${930 + k * 25} ${840 + k * 30}`}} color={C.red} width={5}
            p={lerp(lt, la + 0.1 + k * 0.08, la + 0.3 + k * 0.08)} />)}
          <Abs y={1680}><Txt size={34} weight={600} color={C.dim}>Symbolische Selbstergänzung · Wicklund & Gollwitzer 1981</Txt></Abs>
        </>}
      </AbsoluteFill>
    );
  },
  // 8 Lisas Denglisch ist so ein Abzeichen. Seht her, ich war weg. Wörter werden Anstecker, Leuchtschrift geht an
  ({lt, f}) => {
    const de = at(E.denglisch, 8), ab = at(E.abzeichen9, 8), se = at(E.seht, 8), we = at(E.weg, 8);
    const words: [string, number, number, number, number, string][] = [['busy', 220, 560, 470, 1100, '#E7B66B'], ['Appointment', 820, 520, 600, 1060, C.gold], ['literally', 250, 760, 470, 1230, '#E06C9F'],
      ['Sydney', 840, 760, 610, 1210, '#4FA3D9'], ['so random', 540, 420, 540, 1330, '#9BC27A']];
    const neonOn = lt > se - 0.05;
    const flick = neonOn ? (lt - se < 0.35 ? (Math.sin((lt - se) * 70) > -0.3 ? 1 : 0.15) : 1) : 0;
    const spot = lerp(lt, se - 0.1, se + 0.3);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse 380px 900px at 540px 1250px, rgba(255,240,200,${0.16 * spot}) 0%, transparent 70%)`}} />
        <AbsoluteFill style={{background: `rgba(0,0,0,${spot * 0.35})`}} />
        <Lisa x={540} y={1650} s={1.45} arm={lt > se ? 'up' : 'down'} />
        {words.map(([w, x0, y0, x1, y1, col], k) => {
          const t0 = de - 0.1 + k * 0.1, ta = ab + k * 0.07;
          if (lt < t0) return null;
          const m = Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (lt - ta) / 0.35)));
          const x = x0 + (x1 - x0) * m, y = y0 + (y1 - y0) * m;
          const sc = 1 - m * 0.55;
          return (
            <div key={w} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${sc * Math.min(1, sp(lt, t0))}) rotate(${(k % 2 ? 6 : -6) * (1 - m) + (k - 2) * 8 * m}deg)`,
              background: m > 0.6 ? col : C.white, color: C.bg, fontFamily: F.sans, fontWeight: 900, fontSize: 54, padding: m > 0.6 ? '26px 26px' : '14px 30px',
              borderRadius: m > 0.6 ? 80 : 40, border: m > 0.6 ? `6px solid ${C.white}` : undefined, boxShadow: '0 8px 24px rgba(0,0,0,0.6)', whiteSpace: 'nowrap'}}>{w}</div>
          );
        })}
        <Abs y={240}><Reveal lt={lt} at={de - 0.15}><Txt size={86} weight={800}>Denglisch ist</Txt></Reveal></Abs>
        <Abs y={340}><Slam lt={lt} at={ab - 0.05} from={1.5}><Txt size={110} serif color={C.gold}>ihr <SelBox lt={lt} at={ab + 0.15}>Abzeichen.</SelBox></Txt></Slam></Abs>
        {neonOn && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', opacity: flick}}>
            <div style={{display: 'inline-block', padding: '26px 50px', border: `6px solid #FF6B5E`, borderRadius: 40, boxShadow: `0 0 30px #FF4433, inset 0 0 30px #FF4433`,
              fontFamily: F.serif, fontStyle: 'italic', fontSize: 120, color: '#FFE3DC', textShadow: '0 0 12px #FF4433, 0 0 40px #FF4433, 0 0 80px #D0453A'}}>
              {lt > we - 0.1 ? 'Ich war weg.' : 'Seht her!'}
            </div>
          </div>
        )}
        {lt > we && <Doodle name="send" x={900} y={470} size={120} color={C.gold} p={lerp(lt, we, we + 0.3)} rot={-20} />}
        <Rough f={f} shape={{kind: 'ellipse', x: 540, y: 1200, w: 420, h: 420}} color={C.red} width={5} p={lerp(lt, ab + 0.4, ab + 0.8)} o={0.8} />
      </AbsoluteFill>
    );
  },
  // 9 Wie viele Lisas kennst du? Zahl in die Kommentare. Und wenn du selbst eine bist: Lisa wird DU, Rücksprung zum Hook
  ({lt, d, f}) => {
    const vi = at(E.viele, 9), li = at(E.lisas, 9), za = at(E.zahl, 9), du = at(E.du11, 9), se = at(E.selbst, 9);
    const N = 15;
    const coll = lerp(lt, du - 0.1, se + 0.1, 0, 1, Easing.inOut(Easing.cubic));
    const back = lerp(lt, d - 0.6, d, 0, 1, Easing.inOut(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={900} r={520} color={C.gold} o={0.12} />
        {Array.from({length: N}).map((_, k) => {
          const t0 = li - 0.2 + k * 0.07;
          if (lt < t0) return null;
          const gx = (k % 5) * 190 + 160, gy = Math.floor(k / 5) * 200 + 620;
          const x = gx + (540 - gx) * coll, y = gy + (880 - gy) * coll;
          const s = sp(lt, t0, {damping: 10, stiffness: 240, mass: 0.5});
          const mid = k === 7;
          return (
            <div key={k} style={{position: 'absolute', left: x - 80, top: y - 80, width: 160, height: 160, borderRadius: 80, background: '#23232B', border: `5px solid ${mid && coll > 0.8 ? C.red : 'rgba(245,242,234,0.5)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', transform: `scale(${s * (mid ? 1 + coll * 1.4 : 1 - coll * 0.6)})`, opacity: mid ? 1 : 1 - coll}}>
              <LisaHead size={130} du={mid ? lerp(lt, se, se + 0.2) : 0} />
            </div>
          );
        })}
        {lt < za - 0.2 && (
          <div style={{position: 'absolute', left: 140, right: 140, top: 1460, height: 104, borderRadius: 24, background: '#1E1E24', border: '2px solid rgba(245,242,234,0.15)',
            display: 'flex', alignItems: 'center', gap: 22, padding: '0 34px', opacity: Math.min(1, lt * 4) * Math.min(1, (za - 0.2 - lt) * 4),
            transform: `translateY(${(1 - sp(lt, 0.05)) * 160}px)`, boxShadow: '0 20px 50px rgba(0,0,0,0.6)'}}>
            <svg width={56} height={56} viewBox="0 0 48 48">{DOODLE_PATHS.bookmark.map((d0, i) => <path key={i} d={d0} fill={C.gold} stroke={C.gold} strokeWidth={3} strokeLinejoin="round" />)}</svg>
            <span style={{fontFamily: F.sans, fontSize: 40, color: C.white, fontWeight: 700}}>Gespeichert in <span style={{color: C.gold}}>Psycho-Fallen</span></span>
          </div>
        )}
        <Abs y={250}><Reveal lt={lt} at={vi - 0.1}><Txt size={96} weight={800}>Wie viele Lisas</Txt></Reveal></Abs>
        <Abs y={370}><Slam lt={lt} at={li + 0.25} from={1.5}><Txt size={120} serif color={C.gold}>kennst du?</Txt></Slam></Abs>
        {lt > za - 0.15 && coll < 0.5 && (
          <div style={{position: 'absolute', left: 90, right: 90, top: 1330, height: 120, borderRadius: 60, background: '#1E1E24', border: '3px solid rgba(245,242,234,0.25)', opacity: 1 - coll * 2,
            display: 'flex', alignItems: 'center', gap: 24, padding: '0 36px', transform: `translateY(${(1 - sp(lt, za - 0.15)) * 200}px)`}}>
            <svg width={70} height={70} viewBox="0 0 48 48">{DOODLE_PATHS.chat.map((p, i) => <path key={i} d={p} fill="none" stroke={C.gold} strokeWidth={3.4} strokeLinecap="round" />)}</svg>
            <span style={{fontFamily: F.sans, fontSize: 46, color: lt > za + 0.4 ? C.white : 'rgba(245,242,234,0.5)'}}>{lt > za + 0.4 ? 'Ich kenne ' : 'Kommentar hinzufügen …'}{lt > za + 0.4 && <span style={{color: C.gold, fontWeight: 900}}>?</span>}</span>
          </div>
        )}
        {lt > se - 0.1 && <Abs y={1220}><Slam lt={lt} at={se - 0.05} from={1.7}><Txt size={120} weight={900} color={C.red}>…und du?</Txt></Slam></Abs>}
        {lt > se && <Rough f={f} shape={{kind: 'ellipse', x: 540, y: 880, w: 470, h: 470}} color={C.red} width={7} p={lerp(lt, se + 0.05, se + 0.4)} />}
        {back > 0 && <AbsoluteFill style={{opacity: back, transform: `scale(${1.5 - back * 0.5})`}}><HookScene lt={0} f={f} /></AbsoluteFill>}
      </AbsoluteFill>
    );
  },
];

// Kamera: Wackler auf Schlägen, Punch-in auf Schlüsselwörter
const IMPACTS: [number, number][] = [[E.fresse, 12], [E.deutsch + 0.12, 10], [E.ausgedacht + 0.05, 16], [E.vorher, 22], [E.lautesten, 14], [E.seht, 10], [E.selbst, 12]];
const PUNCH: [number, number, number, number][] = [[E.ausgedacht, 540, 760, 0.07], [E.vorher, 540, 400, 0.08], [E.stueck, 330, 900, 0.09], [E.lautesten, 540, 1150, 0.06], [E.selbst, 540, 880, 0.07]];
const cam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) { const d = t - i; if (d >= 0 && d < 0.8) amp += a * Math.exp(-d * 6); }
  let ps = 0, px = 540, py = 960;
  for (const [i, x, y, a] of PUNCH) {
    const d = t - i;
    if (d >= -0.02 && d < 2.0) {
      const e = d < 0.18 ? Easing.inOut(Easing.sin)(Math.max(0, d) / 0.18) : Math.exp(-(d - 0.18) * 1.6);
      if (a * e > ps) { ps = a * e; px = x; py = y; }
    }
  }
  const drift = 1 + 0.012 * Math.sin((t / END) * Math.PI * 2 * 3);
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03, s: drift, amp, ps, px, py};
};

type Tr = 'cut' | 'flash' | 'soft' | 'app' | 'drop' | 'zoom';
const TRANS: Tr[] = ['cut', 'cut', 'soft', 'zoom', 'app', 'soft', 'flash', 'soft', 'cut', 'zoom'];
// Fahrt in ein Objekt: Lisas Profil in der Mitte des Rasters, die Leuchtschrift
const ZO: Record<number, [number, number]> = {3: [540, 1020], 9: [540, 610]};
const TRDUR: Partial<Record<Tr, number>> = {soft: 0.5, app: 0.6, zoom: 0.55};
const NO_CAP = new Set([0, 1, 2, 3, 4, 5, 7, 9, 10, 11]);

const Captions: React.FC<{t: number}> = ({t}) => {
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.1 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.1));
  if (li < 0 || NO_CAP.has(li) || t > SEGS[li].end + 0.3) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1790, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 16px'}}>
      {ws.map((w, k) => (
        <span key={k} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: k === cur ? C.gold : k < cur ? C.white : 'rgba(245,242,234,0.4)',
          transform: `scale(${k === cur ? 1.1 : 1})`, display: 'inline-block', textShadow: '0 4px 18px #000, 0 0 4px #000'}}>{w.text}</span>
      ))}
    </div>
  );
};

const Body: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const c = cam(t, f);
  const i = sceneAt(t);
  const lt = t - FROM[i];
  const Sc = scenes[i];
  const kind = TRANS[i];
  const p = Math.min(1, lt / (TRDUR[kind] ?? 0.3));
  const inTr = i > 0 && p < 1 && kind !== 'cut' && kind !== 'flash';
  const Prev = scenes[i - 1];
  // die Kamera schiebt in jeder Szene langsam nach vorn, wie bei einer durchgehenden Fahrt
  const push = (k: number, el: React.ReactNode) => {
    const u = Math.min(1, Math.max(0, (t - FROM[k]) / (TO[k] - FROM[k])));
    return <AbsoluteFill style={{transform: `scale(${1 + 0.035 * Easing.inOut(Easing.sin)(u)})`}}>{el}</AbsoluteFill>;
  };
  const prev = inTr ? push(i - 1, <Prev lt={t - FROM[i - 1]} d={TO[i - 1] - FROM[i - 1]} f={f} />) : null;
  const cur = push(i, <Sc lt={lt} d={TO[i] - FROM[i]} f={f} />);
  let body: React.ReactNode;
  if (inTr && kind === 'soft') {
    const q = Easing.inOut(Easing.cubic)(p);
    body = (
      <>
        <Layer style={{opacity: 1 - q, transform: `scale(${1 + q * 0.08})`, filter: `blur(${q * 14}px)`}}>{prev}</Layer>
        <Layer style={{opacity: q, transform: `scale(${1.06 - q * 0.06})`, filter: `blur(${(1 - q) * 14}px)`}}>{cur}</Layer>
      </>
    );
  } else if (inTr && kind === 'zoom') {
    const q = Easing.inOut(Easing.cubic)(p);
    const [ox, oy] = ZO[i] ?? [540, 960];
    body = (
      <AbsoluteFill style={{background: C.bg}}>
        <Layer style={{transform: `scale(${1 + q * q * 6})`, transformOrigin: `${ox}px ${oy}px`, opacity: 1 - Math.max(0, q - 0.45) / 0.55, filter: `blur(${q * 12}px)`}}>{prev}</Layer>
        <Layer style={{transform: `scale(${0.2 + 0.8 * q})`, transformOrigin: `${ox}px ${oy}px`, opacity: Math.min(1, Math.max(0, q - 0.25) / 0.4), filter: `blur(${(1 - q) * 10}px)`}}>{cur}</Layer>
      </AbsoluteFill>
    );
  } else if (inTr && kind === 'app') {
    // wie der App-Wechsel am Handy: die alte Karte schrumpft und schiebt nach links, die neue kommt von rechts
    const q = Easing.inOut(Easing.cubic)(p);
    const k = Math.sin(q * Math.PI);
    body = (
      <AbsoluteFill style={{background: '#050506'}}>
        <Layer style={{transform: `translateX(${-q * 1150}px) scale(${1 - k * 0.14})`, borderRadius: k * 60, overflow: 'hidden'}}>{prev}</Layer>
        <Layer style={{transform: `translateX(${(1 - q) * 1150}px) scale(${1 - k * 0.14})`, borderRadius: k * 60, overflow: 'hidden', boxShadow: '-30px 0 80px rgba(0,0,0,0.7)'}}>{cur}</Layer>
      </AbsoluteFill>
    );
  } else {
    body = <Layer>{cur}</Layer>;
  }
  return (
    <AbsoluteFill style={{transform: `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${1.03 * c.s})`}}>
      <AbsoluteFill style={{transform: `translate(${c.px}px, ${c.py}px) scale(${1 + c.ps}) translate(${-c.px}px, ${-c.py}px)`}}>
        <AbsoluteFill style={{filter: 'url(#boil)'}}>{body}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const FAST: [number, number][] = [
  ...FROM.slice(1).map((s, k) => [s, s + (TRDUR[TRANS[k + 1]] ?? 0.12)] as [number, number]),
  ...PUNCH.map(([s]) => [s - 0.02, s + 0.2] as [number, number]),
  [E.jahr - 0.1, E.ploetzlich - 0.1],
];

export const Lisa30: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const c = cam(t, f);
  const i = sceneAt(t);
  const lt = t - FROM[i];
  const blur = FAST.some(([a, b]) => t >= a && t <= b);
  const flash = Math.max(TRANS[i] === 'flash' ? Math.exp(-lt * 7) * 0.5 : 0, t >= E.vorher ? Math.exp(-(t - E.vorher) * 6) * 0.35 : 0);
  const rgb = c.amp > 10 ? Math.min(8, (c.amp - 10) * 0.6) : 0;
  const leakAt = Math.round((E.vorher - 0.15) * 30);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      {!tl.platzhalter && <Audio src={staticFile('ep-lisa/mix.wav')} />}
      <BoilDefs f={f} />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="rgb29" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feOffset in="SourceGraphic" dx={rgb} result="o1" /><feColorMatrix in="o1" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feOffset in="SourceGraphic" dx={-rgb} result="o2" /><feColorMatrix in="o2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
            <feBlend in="r" in2="g" mode="screen" result="rg" /><feBlend in="rg" in2="b" mode="screen" />
          </filter>
          <filter id="grain29"><feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={f % 12} /><feColorMatrix type="saturate" values="0" /></filter>
        </defs>
      </svg>
      <AbsoluteFill style={{filter: rgb > 1.5 ? 'url(#rgb29)' : undefined}}>
        {blur ? <CameraMotionBlur shutterAngle={220} samples={8}><Body /></CameraMotionBlur> : <Body />}
      </AbsoluteFill>
      <LightLeak from={leakAt} durationInFrames={24} seed={5} hueShift={20} style={{mixBlendMode: 'screen', opacity: 0.55}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: C.white, opacity: flash * 0.85}} />
      <svg style={{position: 'absolute', inset: 0, opacity: 0.08, mixBlendMode: 'overlay'}} width={1080} height={1920}><rect width={1080} height={1920} filter="url(#grain29)" /></svg>
      <Captions t={t} />
    </AbsoluteFill>
  );
};
