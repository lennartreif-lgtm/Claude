import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, spring, Easing, random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, F} from './theme';
import tl from '../public/ep-zuschauer/timeline.json';

// Paket 25 "Zuschauer" (Verantwortungsdiffusion). Belege: Darley & Latané 1968 (JPSP 8), Philpot u. a. 2020
// (American Psychologist 75). Bildidee: Kreis aus Handys um einen Menschen am Boden, Standbild mit rotem Kreis um "Du".
// Schnitt-Technik neu in diesem Video: Freeze-Frame mit Callout, Echo-Spuren, Zug als Objekt-Wischer, Tachorolle
// für die Jahreszahl, VHS-Rücklauf, Bandstopp, Würfel-Dreh, Streifen-Übergang, Röhren-Einschalten,
// Bewegungsunschärfe und RGB-Versatz per SVG-Filter, Filmkorn. Alles gezeichnet, keine Fotos.
// Keine Musik im Video: Der Nutzer legt "Dreamers" in TikTok darunter.
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const ZUSCHAUER_DURATION = Math.round(END * 30);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, Math.max(b, a + 0.01)], [from, to], {...clamp, easing: e});
const sp = (t: number, at: number, cfg = {damping: 13, stiffness: 190, mass: 0.8}) =>
  spring({frame: Math.round((t - at) * 30), fps: 30, config: cfg});

// ---------- Szenenplan: Szene i beginnt kurz vor ihrer ersten Zeile ----------
const SCENE_LINE = [0, 2, 3, 5, 6, 7, 8, 9, 11, 12, 14, 16, 17, 19, 20, 21, 23, 25, 26, 28, 29];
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
const Lying: React.FC<{x: number; y: number; s?: number; color?: string; o?: number; twitch?: number}> = ({x, y, s = 1, color = C.red, o = 1, twitch = 0}) => (
  <svg style={{position: 'absolute', left: x - 200 * s, top: y - 100 * s, overflow: 'visible', opacity: o}} width={400 * s} height={110 * s} viewBox="0 0 400 110">
    <ellipse cx={210} cy={104} rx={200} ry={12} fill="rgba(0,0,0,0.5)" />
    <g fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={48} cy={62 + twitch} r={38} />
      <path d={`M86 70 L250 74 L380 56 M250 74 L374 96 M150 72 L196 ${28 + twitch * 2} M150 72 L214 100`} />
    </g>
  </svg>
);
const HookText: React.FC<{s?: number; o?: number; y?: number}> = ({s = 1, o = 1, y = 140}) => (
  <Abs y={y} style={{opacity: o, transform: `scale(${s})`, transformOrigin: '50% 0%'}}>
    <Txt size={170} weight={900} style={{letterSpacing: -4}}>HALT DEINE</Txt>
    <Txt size={210} weight={900} color={C.red} style={{letterSpacing: -5}}>FRESSE.</Txt>
  </Abs>
);

// ---------- Kamera-Wackler auf den Schlägen ----------
const IMPACTS: [number, number][] = [[0, 30], [E.fresse, 26], [E.du1 - 0.08, 18], [E.zuge, 16], [E.boden, 14], [E.jahr + 0.2, 16], [E.ploetzlich, 40],
  [E.stottert, 18], [E.luft, 18], [E.hilfe, 30], [E.sprang, 20], [E.aha, 46], [E.verantwortung, 34], [E.fuenf, 22], [E.ausrede, 24],
  [E.dazwischen, 20], [E.du25, 28], [E.fresse2, 26], [E.du2 - 0.08, 18]];
const useCam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) {
    const d = t - i;
    if (d >= 0 && d < 0.7) amp += a * Math.exp(-d * 7);
  }
  // Stottern: Dauerzittern zwischen "stottert" und "Tonband"
  if (t > E.stottert && t < E.nie) amp += 6;
  const drift = 1 + 0.012 * Math.sin(t * 0.7);
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03, s: drift, amp};
};

// ---------- Szene 0 und Loop: Kreis aus Handys, dann Standbild mit "DU" ----------
const CROWD: {x: number; y: number; s: number; flip?: boolean; you?: boolean}[] = [
  {x: 180, y: 1250, s: 0.55}, {x: 380, y: 1215, s: 0.5}, {x: 700, y: 1215, s: 0.5, flip: true}, {x: 900, y: 1250, s: 0.55, flip: true},
  {x: 110, y: 1560, s: 0.78}, {x: 330, y: 1650, s: 0.86}, {x: 760, y: 1660, s: 0.86, flip: true, you: true}, {x: 975, y: 1570, s: 0.78, flip: true},
];
const YOU = CROWD[6];
const Crowd: React.FC<{t: number; youColor?: string; others?: string}> = ({t, youColor = C.white, others = 'rgba(245,242,234,0.78)'}) => (
  <>
    <Glow x={540} y={1400} r={520} color={C.red} o={0.32} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1330, bottom: 0, background: 'linear-gradient(180deg, rgba(245,242,234,0.04), rgba(245,242,234,0))'}} />
    <Floor y={1330} o={0.25} />
    {CROWD.slice(0, 4).map((c, k) => (
      <Fig key={k} x={c.x} y={c.y} s={c.s} flip={c.flip} arm="phone" color={others} flashOn={random(`fl${k}-${Math.floor(t * 7)}`) > 0.72} />
    ))}
    <Lying x={545} y={1420} s={0.95} twitch={Math.sin(t * 9) * 2} />
    {CROWD.slice(4).map((c, k) => (
      <Fig key={k} x={c.x} y={c.y} s={c.s} flip={c.flip} arm="phone" color={c.you ? youColor : others} flashOn={random(`fr${k}-${Math.floor(t * 6)}`) > 0.7} />
    ))}
  </>
);
type HookK = {du: number; zuge: number};
const HookScene: React.FC<{lt: number; k: HookK}> = ({lt, k}) => {
  const cut = Math.min(k.du - 0.06, 1.4);
  if (lt < cut) {
    const push = 1.06 + lt * 0.09;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: `scale(${push}) rotate(${-1.2 + lt * 0.8}deg)`, transformOrigin: '52% 74%'}}>
          <Crowd t={lt + 0.5} />
        </AbsoluteFill>
        <TopFade />
        <HookText s={0.97 - Math.min(lt, 0.25) * 0.12} />
      </AbsoluteFill>
    );
  }
  // Standbild: Bild friert ein, Kamera ruckt auf dich, roter Kreis wird gezogen
  const l2 = lt - cut;
  const zoom = lerp(l2, 0, 0.32, 0, 1, Easing.out(Easing.exp));
  const ring = lerp(l2, 0.08, 0.45, 0, 1, Easing.out(Easing.cubic));
  const sc = 1.0 + zoom * 0.42;
  const ox = YOU.x, oy = YOU.y - 200;
  const frozen = cut + 0.5;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{transform: `scale(${sc})`, transformOrigin: `${ox}px ${oy}px`, filter: `grayscale(${0.55 * zoom}) contrast(${1 + 0.25 * zoom})`}}>
        <AbsoluteFill style={{transform: `scale(${1.06 + cut * 0.09})`, transformOrigin: '52% 74%'}}>
          <Crowd t={frozen} youColor={C.gold} />
        </AbsoluteFill>
        {/* roter Kreis um dich */}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <ellipse cx={ox + 4} cy={oy - 10} rx={190} ry={260} fill="none" stroke={C.red} strokeWidth={14} strokeLinecap="round"
            strokeDasharray={1500} strokeDashoffset={1500 * (1 - ring)} transform={`rotate(-12 ${ox} ${oy})`} />
        </svg>
      </AbsoluteFill>
      {/* Pfeil und Label */}
      <div style={{position: 'absolute', left: 300, top: 1010, opacity: ring, transform: `scale(${0.6 + 0.4 * sp(lt, cut + 0.1)}) rotate(-6deg)`}}>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 150, color: C.red, letterSpacing: -4, textShadow: '0 8px 40px rgba(0,0,0,0.9)'}}>DU.</div>
      </div>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ring}} width={1080} height={1920}>
        <path d={`M470 1170 Q${560} ${1230} ${600 + 20 * ring} ${1270}`} fill="none" stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        <path d="M575 1250 L612 1282 L566 1290" fill="none" stroke={C.red} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* Standbild-Rahmen */}
      <div style={{position: 'absolute', inset: 28, border: `4px solid rgba(245,242,234,${0.35 * zoom})`, borderRadius: 10}} />
      <div style={{position: 'absolute', left: 60, top: 1830, fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: C.dim, opacity: zoom}}>❚❚ STANDBILD</div>
      <TopFade />
      <HookText s={0.72} y={60} />
      <Abs y={470}><Rise lt={lt} at={cut + 0.05}><Txt size={86} weight={800}>hättest auch nur</Txt></Rise></Abs>
      <Abs y={575}><Slam lt={lt} at={Math.max(cut + 0.15, k.zuge - 0.05)} from={1.8}><Txt size={128} serif color={C.gold}>zugeschaut.</Txt></Slam></Abs>
    </AbsoluteFill>
  );
};

// ---------- Weitere Bausteine ----------
const Stopwatch: React.FC<{x: number; y: number; r: number; a: number; fill: number}> = ({x, y, r, a, fill}) => (
  <svg style={{position: 'absolute', left: x - r, top: y - r - 40, overflow: 'visible'}} width={2 * r} height={2 * r + 40} viewBox={`${-r} ${-r - 40} ${2 * r} ${2 * r + 40}`}>
    <rect x={-22} y={-r - 40} width={44} height={34} rx={8} fill={C.gold} />
    <circle cx={0} cy={0} r={r - 8} fill="rgba(245,242,234,0.04)" stroke={C.white} strokeWidth={14} />
    <path d={`M0 0 L0 ${-(r - 26)} A${r - 26} ${r - 26} 0 ${fill > 0.5 ? 1 : 0} 1 ${(r - 26) * Math.sin(fill * 2 * Math.PI)} ${-(r - 26) * Math.cos(fill * 2 * Math.PI)} Z`}
      fill={C.red} opacity={fill > 0.001 ? 0.55 : 0} />
    <line x1={0} y1={0} x2={(r - 30) * Math.sin(a)} y2={-(r - 30) * Math.cos(a)} stroke={C.white} strokeWidth={10} strokeLinecap="round" />
    <circle cx={0} cy={0} r={14} fill={C.white} />
  </svg>
);
// Bahnsteig mit Parallax (Wand, Gleis, Kante)
const Platform: React.FC<{t: number; push?: number}> = ({t, push = 0}) => (
  <>
    <AbsoluteFill style={{transform: `translateX(${-push * 40}px) scale(${1 + push * 0.03})`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 500, height: 640, background: 'repeating-linear-gradient(90deg, rgba(245,242,234,0.05) 0 118px, rgba(245,242,234,0.09) 118px 122px), repeating-linear-gradient(180deg, transparent 0 58px, rgba(245,242,234,0.06) 58px 62px)'}} />
      <div style={{position: 'absolute', left: 560, top: 660, width: 360, height: 120, borderRadius: 14, background: '#1C1C22', border: `5px solid ${C.gold}`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', boxSizing: 'border-box'}}>
        <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: C.gold}}>2</span>
        <span style={{fontFamily: F.sans, fontWeight: 700, fontSize: 44, color: C.white}}>{`0${Math.floor(t) % 10 < 5 ? '1' : '2'} Min`}</span>
      </div>
      {/* Lampen mit Flackern */}
      {[180, 540, 900].map((x, k) => (
        <div key={k} style={{position: 'absolute', left: x - 120, top: 500, width: 240, height: 16, borderRadius: 8, background: C.white,
          opacity: k === 1 && random(`lamp${Math.floor(t * 12)}`) > 0.85 ? 0.25 : 0.85, boxShadow: '0 0 60px rgba(245,242,234,0.6)'}} />
      ))}
    </AbsoluteFill>
    <AbsoluteFill style={{transform: `translateX(${-push * 90}px)`}}>
      {/* Gleisbett */}
      <div style={{position: 'absolute', left: -200, right: -200, top: 1140, height: 120, background: '#08080A'}} />
      <div style={{position: 'absolute', left: -200, right: -200, top: 1175, height: 8, background: 'rgba(245,242,234,0.3)'}} />
      <div style={{position: 'absolute', left: -200, right: -200, top: 1222, height: 8, background: 'rgba(245,242,234,0.3)'}} />
      {/* Bahnsteigkante mit Leitstreifen */}
      <div style={{position: 'absolute', left: -200, right: -200, top: 1260, bottom: 0, background: 'linear-gradient(180deg, #1A1A20, #121216)'}} />
      <div style={{position: 'absolute', left: -200, right: -200, top: 1260, height: 18, background: C.gold}} />
      <div style={{position: 'absolute', left: -200, right: -200, top: 1300, height: 26, background: 'repeating-linear-gradient(90deg, rgba(245,242,234,0.35) 0 20px, transparent 20px 40px)'}} />
    </AbsoluteFill>
  </>
);
// Zug als Objekt-Wischer: fährt von rechts nach links durchs Bild, p 0..1
const Train: React.FC<{p: number}> = ({p}) => {
  const x = interpolate(p, [0, 1], [1200, -3400]);
  return (
    <div style={{position: 'absolute', left: x, top: -40, width: 3300, height: 2000}}>
      <div style={{position: 'absolute', inset: 0, background: '#1B1B21', borderRadius: '260px 0 0 260px', borderLeft: `26px solid ${C.gold}`}} />
      {Array.from({length: 9}).map((_, k) => (
        <div key={k} style={{position: 'absolute', left: 300 + k * 330, top: 560, width: 230, height: 420, borderRadius: 26, background: 'rgba(245,242,234,0.75)'}} />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1100, height: 40, background: C.red}} />
      <div style={{position: 'absolute', left: 60, top: 1250, width: 110, height: 110, borderRadius: 55, background: C.white, boxShadow: '0 0 160px 60px rgba(245,242,234,0.6)'}} />
    </div>
  );
};
// Tachorolle für Zahlen: jede Stelle rollt
const Odo: React.FC<{n: number; digits: number; size: number; color?: string}> = ({n, digits, size, color = C.white}) => {
  const h = size * 1.05;
  return (
    <div style={{display: 'flex', gap: size * 0.02}}>
      {Array.from({length: digits}).map((_, k) => {
        const p = 10 ** (digits - 1 - k);
        // echte Tachorolle: eine Stelle dreht nur, während die Stelle darunter von 9 auf 0 geht
        const v = p === 1 ? n % 10 : (Math.floor(n / p) % 10) + Math.max(0, (n % p) - (p - 1));
        return (
          <div key={k} style={{height: h, overflow: 'hidden', width: size * 0.62}}>
            <div style={{transform: `translateY(${-v * h}px)`}}>
              {Array.from({length: 11}).map((_, d) => (
                <div key={d} style={{height: h, fontFamily: F.sans, fontWeight: 900, fontSize: size, lineHeight: `${h}px`, color, textAlign: 'center'}}>{d % 10}</div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
// Kabine von vorn, Figur sitzt mit Lautsprecher
const Cabin: React.FC<{x: number; y: number; s?: number; lt: number; color?: string; up?: number; door?: number; speakers?: number; litSpeakers?: number}> =
  ({x, y, s = 1, lt, color = C.white, up = 0, door = 0, speakers = 1, litSpeakers = 0}) => (
    <div style={{position: 'absolute', left: x - 200 * s, top: y - 300 * s, width: 400 * s, height: 600 * s}}>
      <div style={{position: 'absolute', inset: 0, border: `${8 * s}px solid rgba(245,242,234,0.55)`, borderRadius: 16 * s, background: 'rgba(245,242,234,0.03)'}} />
      {/* Tür */}
      <div style={{position: 'absolute', right: 0, top: 80 * s, width: 110 * s, height: 512 * s, transformOrigin: '100% 50%', transform: `perspective(${800 * s}px) rotateY(${door * 70}deg)`,
        background: door > 0.05 ? 'rgba(245,242,234,0.12)' : 'transparent', borderLeft: `${6 * s}px solid rgba(245,242,234,0.4)`}} />
      {door > 0.05 && <div style={{position: 'absolute', right: 0, top: 80 * s, width: 110 * s * door, height: 512 * s, background: `linear-gradient(90deg, rgba(245,242,234,0.0), rgba(245,242,234,${0.6 * door}))`}} />}
      {/* Stuhl */}
      {up < 0.5 && <div style={{position: 'absolute', left: 150 * s, top: 440 * s, width: 120 * s, height: 10 * s, background: 'rgba(245,242,234,0.5)'}} />}
      <Fig x={160 * s} y={590 * s - up * 60 * s} s={0.85 * s} sit={up < 0.5} arm={up > 0.5 ? 'up' : 'down'} color={color} face={up > 0.5 ? 'scared' : 'flat'} />
      {/* Lautsprecher */}
      {Array.from({length: speakers}).map((_, k) => {
        const lit = k < litSpeakers;
        const sx = speakers === 1 ? 300 : 70 + k * 90;
        return (
          <div key={k} style={{position: 'absolute', left: sx * s - 32 * s, top: 34 * s, width: 64 * s, height: 64 * s, borderRadius: 32 * s,
            background: lit ? C.gold : 'rgba(245,242,234,0.2)', border: `${5 * s}px solid ${lit ? C.gold : 'rgba(245,242,234,0.6)'}`,
            boxShadow: lit ? `0 0 ${40 * s}px ${C.gold}` : 'none', transform: `scale(${lit ? 1 + 0.08 * Math.sin(lt * 14 + k) : 1})`}} />
        );
      })}
    </div>
  );
// 10 x 10 Punkte, n davon gefüllt
const Dots: React.FC<{x: number; y: number; cell: number; n: number; color: string; pulse?: number}> = ({x, y, cell, n, color, pulse = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: cell * 10, height: cell * 10, display: 'flex', flexWrap: 'wrap'}}>
    {Array.from({length: 100}).map((_, k) => {
      const on = k < n;
      const part = on && k === Math.floor(n) ? 1 : 0;
      return (
        <div key={k} style={{width: cell, height: cell, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: cell * 0.72, height: cell * 0.72, borderRadius: cell, background: on ? color : 'rgba(245,242,234,0.12)',
            transform: `scale(${(on ? 1 : 0.85) + pulse * 0.08 + part * 0.2})`, boxShadow: on ? `0 0 ${cell * 0.4}px ${color}` : 'none'}} />
        </div>
      );
    })}
  </div>
);
// Überwachungskamera-Bild: Rangelei, optional geht jemand dazwischen (help 0..1)
const Feed: React.FC<{x: number; y: number; w: number; h: number; t: number; cam: string; label?: string; labelAt?: number; help?: number; gold?: boolean; seed?: number}> =
  ({x, y, w, h, t, cam, label, labelAt = 99, help = 0, gold, seed = 0}) => {
    const s = h / 700;
    const ink = gold ? C.gold : 'rgba(198,226,190,0.85)';
    const shove = Math.sin(t * 6 + seed) * 10;
    const sec = 7 + Math.floor(t + seed * 3);
    return (
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', borderRadius: 10, background: gold ? '#1C1710' : '#0F140E',
        border: `4px solid ${gold ? C.gold : 'rgba(198,226,190,0.35)'}`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: h * 0.72, height: 3, background: 'rgba(198,226,190,0.25)'}} />
        <Fig x={w * 0.36 + shove * s} y={h * 0.86} s={0.5 * s * 1.6} color={ink} arm="push" />
        <Fig x={w * 0.62 - shove * s * 0.5} y={h * 0.86} s={0.5 * s * 1.6} color={ink} arm="push" flip />
        {[0.1, 0.9].map((fx, k) => <Fig key={k} x={w * fx} y={h * 0.8} s={0.32 * s * 1.6} color="rgba(198,226,190,0.45)" />)}
        {help > 0 && <Fig x={interpolate(help, [0, 1], [w * 1.1, w * 0.49])} y={h * 0.88} s={0.55 * s * 1.6} color={C.gold} arm="block" step={help < 1 ? t * 12 : undefined} />}
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(180deg, rgba(0,0,0,0.28) 0 3px, transparent 3px 6px)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: ((t * 220 + seed * 300) % (h + 120)) - 60, height: 40, background: 'rgba(198,226,190,0.07)'}} />
        <div style={{position: 'absolute', left: 14, top: 10, fontFamily: 'monospace', fontWeight: 700, fontSize: 30 * s * 1.6, color: 'rgba(245,242,234,0.85)'}}>{cam}</div>
        <div style={{position: 'absolute', right: 14, top: 10, display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'monospace', fontWeight: 700, fontSize: 30 * s * 1.6, color: C.red}}>
          <div style={{width: 18 * s * 1.6, height: 18 * s * 1.6, borderRadius: 20, background: C.red, opacity: Math.floor(t * 2) % 2 ? 1 : 0.2}} />REC
        </div>
        <div style={{position: 'absolute', left: 14, bottom: 10, fontFamily: 'monospace', fontSize: 26 * s * 1.6, color: 'rgba(245,242,234,0.7)'}}>{`23:14:${String(sec % 60).padStart(2, '0')}`}</div>
        {label && t > labelAt - 0.02 && (
          <div style={{position: 'absolute', left: '50%', top: h * 0.12, transform: `translateX(-50%) scale(${sp(t, labelAt)})`, background: C.gold, color: C.bg,
            fontFamily: F.sans, fontWeight: 900, fontSize: 46 * s * 1.6, padding: '6px 22px', borderRadius: 30, whiteSpace: 'nowrap'}}>{label}</div>
        )}
      </div>
    );
  };
// Gedankenblase
const Thought: React.FC<{x: number; y: number; s: number; text: string; o?: number}> = ({x, y, s, text, o = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: '50% 100%', opacity: o}}>
    <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: C.bg, background: C.white, padding: '14px 26px', borderRadius: 40, whiteSpace: 'nowrap',
      boxShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>{text}</div>
    <div style={{position: 'absolute', left: '46%', bottom: -26, width: 22, height: 22, borderRadius: 11, background: C.white}} />
    <div style={{position: 'absolute', left: '42%', bottom: -48, width: 12, height: 12, borderRadius: 6, background: C.white}} />
  </div>
);

// ---------- Szenen ----------
type SceneFC = React.FC<{lt: number; d: number}>;
const K0: HookK = {du: E.du1, zuge: E.zuge};
const scenes: SceneFC[] = [
  // 0 Hook
  ({lt}) => <HookScene lt={lt} k={K0} />,
  // 1 Je mehr Leute danebenstehen, desto länger wartest du.
  ({lt}) => {
    const m = at(E.mehr, 1), l = at(E.laenger, 1), w = at(E.wartest, 1);
    const n = Math.floor(lerp(lt, m - 0.1, l + 0.2, 0, 12, Easing.out(Easing.quad)));
    const fill = lerp(lt, l - 0.1, w + 0.5, 0.05, 0.85, Easing.in(Easing.quad));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1150} r={600} color={C.red} o={0.12 + fill * 0.12} />
        <Floor y={1700} />
        {Array.from({length: n}).map((_, k) => {
          const p = sp(lt, m - 0.1 + k * 0.09, {damping: 11, stiffness: 240, mass: 0.6});
          return <Fig key={k} x={90 + (k % 6) * 180 + (k >= 6 ? 90 : 0)} y={k >= 6 ? 1700 : 1560} s={(k >= 6 ? 0.42 : 0.34) * p} color={k >= 6 ? C.white : C.dim} />;
        })}
        <Stopwatch x={540} y={1040} r={190} a={lt * (2 + fill * 18)} fill={fill} />
        <Abs y={190}><Rise lt={lt} at={0.04}><Txt size={110}>Je mehr Leute</Txt></Rise></Abs>
        <Abs y={330}><Slam lt={lt} at={l - 0.05} from={1.7}><Txt size={120} color={C.gold}>desto länger</Txt></Slam></Abs>
        <Abs y={470}><Slam lt={lt} at={w - 0.05} from={1.5}><Txt size={130} serif color={C.red}>wartest du.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 2 Du kennst das. Am Bahnsteig liegt einer auf dem Boden.
  ({lt, d}) => {
    const b = at(E.bahnsteig, 2), bo = at(E.boden, 2);
    const push = lerp(lt, 0, d, 0, 1, Easing.linear);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Platform t={lt} push={push} />
        <AbsoluteFill style={{transform: `translateX(${-push * 90}px) scale(${1 + push * 0.06})`, transformOrigin: '50% 75%'}}>
          <Glow x={560} y={1420} r={380} color={C.red} o={lerp(lt, bo - 0.2, bo + 0.3, 0, 0.4)} />
          <Lying x={580} y={1450} s={1.05} o={lerp(lt, bo - 0.3, bo, 0.35, 1)} />
        </AbsoluteFill>
        <TopFade />
        <Abs y={150}><Rise lt={lt} at={0.04}><Txt size={110}>Du kennst das.</Txt></Rise></Abs>
        <Abs y={1560}><Rise lt={lt} at={b - 0.1}><Txt size={80} weight={700} color={C.dim}>Am Bahnsteig</Txt></Rise></Abs>
        <Abs y={1650}><Slam lt={lt} at={bo - 0.15} from={1.6}><Txt size={104} color={C.red}>liegt einer.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 3 Zwanzig Leute laufen vorbei. Zeitraffer mit Echo-Spuren
  ({lt, d}) => {
    const z = at(E.zwanzig, 3);
    const count = Math.min(20, Math.max(0, Math.floor(lerp(lt, z, d - 0.1, 0, 20.9, Easing.linear))));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Platform t={lt + 3} push={1} />
        <AbsoluteFill style={{transform: 'translateX(-90px) scale(1.06)', transformOrigin: '50% 75%'}}>
          <Glow x={560} y={1420} r={380} color={C.red} o={0.4} />
          <Lying x={580} y={1450} s={1.05} />
        </AbsoluteFill>
        {Array.from({length: 14}).map((_, k) => {
          const dir = k % 2 ? 1 : -1;
          const depth = k % 3;
          const speed = 900 + depth * 350 + (k * 97) % 300;
          const yy = [1360, 1560, 1760][depth];
          const s = [0.5, 0.62, 0.78][depth];
          const t0 = (k * 0.29) % 2.2;
          return [0.09, 0.05, 0].map((lag, e) => {
            const tt = lt - t0 - lag;
            const xx = dir > 0 ? -200 + tt * speed : 1280 - tt * speed;
            if (xx < -300 || xx > 1400 || tt < 0) return null;
            return <Fig key={`${k}-${e}`} x={xx} y={yy} s={s} flip={dir < 0} arm="walk" step={tt * 14} o={e === 2 ? 0.9 : 0.22 + e * 0.1}
              color={e === 2 ? 'rgba(245,242,234,0.85)' : C.gold} />;
          });
        })}
        <TopFade />
        <div style={{position: 'absolute', right: 70, top: 470, fontFamily: F.sans, fontWeight: 900, fontSize: 120, color: C.gold, textShadow: '0 6px 30px rgba(0,0,0,0.9)'}}>{count}</div>
        <div style={{position: 'absolute', right: 70, top: 600, fontFamily: F.sans, fontWeight: 700, fontSize: 40, color: C.dim}}>vorbei</div>
        <div style={{position: 'absolute', left: 60, top: 480, fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: C.white, opacity: 0.8}}>▶▶ ×8</div>
        <Abs y={160}><Rise lt={lt} at={0.04}><Txt size={120}>Zwanzig Leute</Txt></Rise></Abs>
        <Abs y={300}><Slam lt={lt} at={at(E.vorbei, 3) - 0.1} from={1.6}><Txt size={110} serif color={C.gold}>laufen vorbei.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 4 Und jeder denkt: Da kümmert sich bestimmt schon wer. Gedanken vermehren sich
  ({lt}) => {
    const j = at(E.jeder, 4), k1 = at(E.kuemmert, 4);
    const pull = lerp(lt, k1 - 0.2, k1 + 1.2, 1, 0.82, Easing.inOut(Easing.cubic));
    const POS = [[140, 1360, 0.5], [330, 1560, 0.62], [930, 1360, 0.5], [760, 1760, 0.78], [220, 1760, 0.78], [990, 1560, 0.62], [520, 1700, 0.62], [640, 1330, 0.5], [60, 1560, 0.5]];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: `scale(${pull})`, transformOrigin: '50% 70%'}}>
          <Platform t={lt + 5} push={1} />
          <AbsoluteFill style={{transform: 'translateX(-90px) scale(1.06)', transformOrigin: '50% 75%'}}>
            <Glow x={560} y={1420} r={380} color={C.red} o={0.4} />
            <Lying x={580} y={1450} s={1.05} />
          </AbsoluteFill>
          {POS.map(([x, y, s], k) => (
            <Fig key={k} x={x} y={y} s={s} flip={k % 2 === 1} arm="walk" step={1.2} color="rgba(245,242,234,0.7)" />
          ))}
          {POS.map(([x, y, s], k) => {
            const tk = j + 0.15 + k * 0.17;
            if (lt < tk) return null;
            return <Thought key={k} x={x} y={y - 400 * s - 20} s={sp(lt, tk, {damping: 10, stiffness: 240, mass: 0.6}) * (0.6 + s * 0.5)} text={k % 3 === 0 ? 'Macht schon wer.' : k % 3 === 1 ? 'Nicht mein Ding.' : 'Hilft bestimmt wer.'} />;
          })}
        </AbsoluteFill>
        <TopFade />
        <Abs y={150}><Rise lt={lt} at={0.04}><Txt size={104}>Und jeder denkt:</Txt></Rise></Abs>
        <Abs y={290}><Slam lt={lt} at={k1 - 0.2} from={1.5}><Txt size={92} serif color={C.gold}>„Da kümmert sich</Txt><Txt size={92} serif color={C.gold}>bestimmt schon wer.“</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 5 New York, 1968. Tachorolle von 2026 zurück, VHS-Optik
  ({lt}) => {
    const y = at(E.jahr, 5);
    const n = lerp(lt, 0, y + 0.7, 2026, 1968, Easing.out(Easing.cubic));
    const rew = lt < y + 0.6;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={900} r={620} o={0.18} />
        {/* Skyline */}
        <svg style={{position: 'absolute', left: 0, top: 1150, overflow: 'visible'}} width={1080} height={770}>
          {[[40, 300], [150, 420], [250, 260], [330, 560], [430, 380], [520, 640], [600, 330], [690, 470], [790, 290], [880, 520], [980, 360]].map(([x, h], k) => (
            <g key={k}>
              <rect x={x} y={520 - h} width={90} height={h + 260} fill="#15151A" stroke="rgba(217,168,78,0.55)" strokeWidth={4} />
              {Array.from({length: Math.floor(h / 60)}).map((_, r) => (
                <rect key={r} x={x + 18} y={540 - h + r * 60} width={18} height={26} fill={random(`w${k}-${r}`) > 0.5 ? 'rgba(217,168,78,0.6)' : 'rgba(245,242,234,0.08)'} />
              ))}
            </g>
          ))}
          <path d="M520 -120 L520 -10 M505 -60 L535 -60" stroke="rgba(217,168,78,0.55)" strokeWidth={5} />
        </svg>
        <Abs y={300}><Rise lt={lt} at={0.04}><Txt size={96} weight={800} style={{letterSpacing: 24}}>NEW YORK</Txt></Rise></Abs>
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', filter: rew ? `blur(${Math.max(0, 3 - lt * 3)}px)` : undefined}}>
          <Odo n={n} digits={4} size={300} color={lt > y + 0.6 ? C.gold : C.white} />
        </div>
        {/* VHS: Spurfehler, Zeilen, Anzeige */}
        <AbsoluteFill style={{background: 'repeating-linear-gradient(180deg, rgba(0,0,0,0.22) 0 2px, transparent 2px 5px)'}} />
        {rew && <div style={{position: 'absolute', left: 0, right: 0, top: ((lt * 1900) % 2100) - 100, height: 70, background: 'rgba(245,242,234,0.12)', filter: 'blur(4px)'}} />}
        <div style={{position: 'absolute', left: 60, top: 70, fontFamily: 'monospace', fontWeight: 700, fontSize: 48, color: C.white, opacity: 0.85}}>{rew ? '◀◀ REW' : '▶ PLAY'}</div>
        <div style={{position: 'absolute', right: 60, top: 70, fontFamily: 'monospace', fontWeight: 700, fontSize: 48, color: C.white, opacity: 0.85}}>{`JAN 1 ${Math.round(n)}`}</div>
      </AbsoluteFill>
    );
  },
  // 6 Studenten sitzen allein in einer Kabine, Sprechanlage mit anderen
  ({lt}) => {
    const al = at(E.allein, 6), sa = at(E.sprech, 6), an = at(E.anderen8, 6);
    const out = lerp(lt, sa - 0.3, sa + 0.5, 0, 1, Easing.inOut(Easing.cubic));
    const sc = interpolate(out, [0, 1], [2.1, 1]);
    const CAB = [[270, 900], [810, 900], [270, 1520], [810, 1520]];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1200} r={640} o={0.12} />
        <AbsoluteFill style={{transform: `translate(${270 * (1 - out)}px, ${260 * (1 - out)}px) scale(${sc})`, transformOrigin: '270px 900px'}}>
          {/* Leitungen zur Sprechanlage */}
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: out}} width={1080} height={1920}>
            {CAB.map(([x, y], k) => (
              <path key={k} d={`M${x + (k % 2 ? -150 : 150)} ${y - 250} L540 1210`} stroke={C.gold} strokeWidth={6} strokeDasharray="18 16" strokeDashoffset={-lt * 120} fill="none" opacity={0.7} />
            ))}
            <circle cx={540} cy={1210} r={70} fill={C.bg} stroke={C.gold} strokeWidth={10} />
            {[0, 1, 2].map((r) => <circle key={r} cx={540} cy={1210} r={90 + ((lt * 90 + r * 40) % 120)} fill="none" stroke={C.gold} strokeWidth={4} opacity={0.5 - ((lt * 90 + r * 40) % 120) / 260} />)}
          </svg>
          {CAB.map(([x, y], k) => <Cabin key={k} x={x} y={y} s={0.85} lt={lt} color={k === 0 ? C.gold : C.white} />)}
        </AbsoluteFill>
        <TopFade />
        <Abs y={150}><Rise lt={lt} at={0.04}><Txt size={96}>Studenten.</Txt></Rise></Abs>
        <Abs y={270}><Slam lt={lt} at={al - 0.05} from={1.6}><Txt size={110} serif color={C.gold}>Allein in einer Kabine.</Txt></Slam></Abs>
        <Abs y={1780}><Rise lt={lt} at={Math.max(sa - 0.1, an - 0.4)}><Txt size={64} weight={700} color={C.white}>Sprechanlage mit anderen</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 7 Plötzlich: Anfall. Er stottert, ringt nach Luft, bittet um Hilfe. Ein Wort nach dem anderen
  ({lt}) => {
    const an = at(E.anfall9, 7), st = at(E.stottert, 7), lu = at(E.luft, 7), hi = at(E.hilfe, 7);
    const wave = Array.from({length: 60}).map((_, k) => {
      const x = k * 18.3;
      const amp = (lt > an - 0.2 ? 260 : 60) * (0.4 + Math.abs(noise2D('wv', k / 6, lt * 6)));
      return `${k ? 'L' : 'M'}${x} ${1180 + noise2D('wy', k / 2, lt * 10) * amp}`;
    }).join(' ');
    const word = lt < an - 0.05 ? 'PLÖTZLICH' : lt < st - 0.05 ? 'ANFALL' : lt < lu - 0.25 ? 's-s-stottert' : lt < hi - 0.05 ? 'ringt nach Luft' : 'HILFE!';
    const wAt = lt < an - 0.05 ? 0 : lt < st - 0.05 ? an : lt < lu - 0.25 ? st : lt < hi - 0.05 ? lu - 0.25 : hi;
    const p = sp(lt, wAt, {damping: 10, stiffness: 300, mass: 0.6});
    const red = word === 'ANFALL' || word === 'HILFE!';
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1180} r={700} color={C.red} o={0.18 + (red ? 0.15 : 0)} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <path d={wave} stroke={C.red} strokeWidth={10} fill="none" strokeLinejoin="round" />
          <path d={wave} stroke={C.white} strokeWidth={3} fill="none" opacity={0.6} transform="translate(0 8)" />
        </svg>
        {/* Lautsprecher */}
        <div style={{position: 'absolute', left: 340, top: 1450, width: 400, height: 400, borderRadius: 200, border: `14px solid ${C.white}`, background: '#16161B',
          transform: `scale(${1 + 0.05 * Math.abs(noise2D('sp', lt * 12, 0))})`,
          backgroundImage: 'radial-gradient(circle, rgba(245,242,234,0.35) 3px, transparent 4px)', backgroundSize: '34px 34px'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center', transform: `scale(${interpolate(p, [0, 1], [1.8, 1])})`, opacity: Math.min(1, p * 4)}}>
          {word === 's-s-stottert' ? <Stutter text="s-s-stottert" lt={lt} size={150} amp={14} /> : (
            <Txt size={word.length > 10 ? 130 : 200} weight={900} color={red ? C.red : C.white} serif={word === 'ringt nach Luft'} style={{letterSpacing: -4}}>{word}</Txt>
          )}
        </div>
        <Abs y={180}><Rise lt={lt} at={0.04}><Txt size={64} weight={700} color={C.dim}>Einer der anderen</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 8 Den Anfall gab es nie. Es war ein Tonband. Bandstopp, dann Spulen
  ({lt}) => {
    const n = at(E.nie, 8), tb = at(E.tonband, 8);
    const speed = lt < n ? 6 : lt < tb - 0.1 ? Math.max(0, 6 * (1 - (lt - n) / 0.7)) : 3;
    const ang = (lt < n ? lt * 6 : n * 6 + Math.min(lt - n, 0.7) * 6 * (1 - Math.min(lt - n, 0.7) / 1.4) + Math.max(0, lt - tb + 0.1) * 3) * 60;
    const rev = sp(lt, tb - 0.15, {damping: 14, stiffness: 160, mass: 0.9});
    const Reel: React.FC<{x: number}> = ({x}) => (
      <svg style={{position: 'absolute', left: x - 170, top: 900, overflow: 'visible'}} width={340} height={340} viewBox="-170 -170 340 340">
        <circle r={160} fill="#1C1C22" stroke={C.gold} strokeWidth={10} />
        <circle r={100} fill="#2A2018" />
        <g transform={`rotate(${ang})`}>
          {[0, 120, 240].map((a) => <circle key={a} cx={95 * Math.cos((a * Math.PI) / 180)} cy={95 * Math.sin((a * Math.PI) / 180)} r={38} fill={C.bg} />)}
          <circle r={22} fill={C.gold} />
        </g>
      </svg>
    );
    return (
      <AbsoluteFill style={{background: C.bg, filter: lt > n && lt < tb ? `grayscale(1) brightness(${1 - Math.min(0.4, (lt - n) * 0.6)})` : undefined}}>
        <Glow x={540} y={1100} r={600} o={0.16} />
        <div style={{position: 'absolute', left: 150, top: 820, width: 780, height: 560, borderRadius: 30, background: '#121216', border: '6px solid rgba(245,242,234,0.3)',
          transform: `scale(${0.85 + rev * 0.15})`, opacity: 0.4 + rev * 0.6}} />
        <div style={{transform: `scale(${0.85 + rev * 0.15})`, transformOrigin: '540px 1100px', position: 'absolute', inset: 0, opacity: 0.4 + rev * 0.6}}>
          <Reel x={340} />
          <Reel x={740} />
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
            <path d="M200 1080 L240 1300 L840 1300 L880 1080" stroke="#6B4E2A" strokeWidth={10} fill="none" />
            <rect x={490} y={1270} width={100} height={50} rx={8} fill={C.white} />
          </svg>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1440, display: 'flex', justifyContent: 'center', gap: 14, opacity: speed > 0.2 ? 1 : 0.3}}>
          {Array.from({length: 22}).map((_, k) => <div key={k} style={{width: 12, height: 20 + Math.abs(noise2D('tb', k / 3, lt * speed)) * 120, borderRadius: 6, background: C.gold}} />)}
        </div>
        <Abs y={200}><Rise lt={lt} at={0.04}><Txt size={100}>Den Anfall gab es</Txt></Rise></Abs>
        <Abs y={330}><Slam lt={lt} at={n - 0.05} from={2}><Txt size={200} weight={900} color={C.red}>nie.</Txt></Slam></Abs>
        <Abs y={1640}><Slam lt={lt} at={tb - 0.2} from={1.5}><Txt size={104} serif color={C.gold}>Es war ein Tonband.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 9 Wer glaubte, er hört das als Einziger, sprang auf. 85 von 100.
  ({lt}) => {
    const ei = at(E.einziger, 9), sp_ = at(E.sprang, 9), f = at(E.fuenfund, 9);
    const up = sp(lt, sp_ - 0.05, {damping: 8, stiffness: 200, mass: 0.6});
    const door = lerp(lt, sp_, sp_ + 0.35, 0, 1, Easing.out(Easing.back(1.4)));
    const move = lerp(lt, f - 0.35, f + 0.1, 0, 1, Easing.inOut(Easing.cubic));
    const n = lerp(lt, f, f + 0.9, 0, 85, Easing.out(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={900} r={560} color={C.gold} o={0.12 + door * 0.12} />
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${-move * 330}px) scale(${1 - move * 0.35})`, transformOrigin: '540px 900px', opacity: 1 - move * 0.85}}>
          <Cabin x={540} y={950} s={1.05} lt={lt} color={C.gold} up={Math.min(1, up)} door={door} speakers={1} litSpeakers={1} />
        </div>
        {move > 0 && (
          <div style={{opacity: move}}>
            <Dots x={240} y={1060} cell={60} n={n} color={C.gold} />
            <Abs y={1690}><Txt size={64} weight={700} color={C.dim}>von 100, noch während des Anfalls</Txt></Abs>
          </div>
        )}
        {move > 0.5 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', justifyContent: 'center'}}>
            <Txt size={250} weight={900} color={C.gold} style={{letterSpacing: -8}}>{Math.round(n)}</Txt>
          </div>
        )}
        <Abs y={150}><Rise lt={lt} at={0.04}><Txt size={88} weight={700} color={C.white}>Glaubte er, er hört</Txt></Rise></Abs>
        <Abs y={260}><Slam lt={lt} at={ei - 0.1} from={1.6}><Txt size={110} serif color={C.gold}>es als Einziger:</Txt></Slam></Abs>
        <Abs y={400}><Pop lt={lt} at={sp_ - 0.05}><Txt size={110} color={C.white} style={{opacity: 1 - move}}>sprang auf.</Txt></Pop></Abs>
      </AbsoluteFill>
    );
  },
  // 10 Und wer glaubte, vier andere hören mit? Rate mal.
  ({lt}) => {
    const v = at(E.vier, 10), r = at(E.rate, 10);
    const lit = Math.min(4, Math.max(0, Math.floor((lt - v + 0.12) / 0.12) + (lt >= v - 0.12 ? 0 : -9)));
    const beat = Math.max(0, Math.sin((lt - r - 0.25) * (2 * Math.PI / 0.78))) ** 8;
    const toCab = lerp(lt, r - 0.2, r + 0.4, 0, 1);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1100} r={640} color={C.red} o={0.1 + beat * 0.12} />
        <div style={{position: 'absolute', inset: 0, transform: `scale(${1 - toCab * 0.4}) translateY(${-toCab * 520}px)`, transformOrigin: '540px 950px', opacity: 1 - toCab * 0.4}}>
          <Cabin x={540} y={1000} s={1.05} lt={lt} speakers={5} litSpeakers={1 + Math.max(0, lit)} />
          {Array.from({length: Math.max(0, lit)}).map((_, k) => (
            <Pop key={k} lt={lt} at={v - 0.12 + k * 0.12}>
              <Fig x={[160, 920, 140, 940][k]} y={[900, 900, 1420, 1420][k]} s={0.42} color={C.dim} />
            </Pop>
          ))}
        </div>
        {toCab > 0 && (
          <div style={{opacity: toCab}}>
            <Dots x={240} y={940} cell={60} n={0} color={C.red} pulse={beat} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', justifyContent: 'center', transform: `scale(${1 + beat * 0.12})`}}>
              <Txt size={360} weight={900} color={C.red}>?</Txt>
            </div>
          </div>
        )}
        <Abs y={150}><Rise lt={lt} at={0.04}><Txt size={96}>Und wenn er glaubt,</Txt></Rise></Abs>
        <Abs y={270}><Slam lt={lt} at={v - 0.1} from={1.5}><Txt size={110} serif color={C.gold}>vier hören mit?</Txt></Slam></Abs>
        <Abs y={1640}><Slam lt={lt} at={r - 0.05} from={2}><Txt size={170} weight={900} color={C.white} style={{letterSpacing: -4}}>RATE MAL.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 11 Einunddreißig. Aufschlag
  ({lt, d}) => {
    const a = at(E.aha, 11);
    const n = lerp(lt, a, a + 0.5, 0, 31, Easing.out(Easing.cubic));
    const bars = lerp(lt, a + 0.5, a + 1.1);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={900} r={700} color={C.red} o={0.3} />
        <Dots x={240} y={1060} cell={60} n={n} color={C.red} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center'}}>
          <Slam lt={lt} at={a - 0.03} from={3}><Txt size={460} weight={900} color={C.red} style={{letterSpacing: -16}}>31</Txt></Slam>
        </div>
        <Abs y={790}><Rise lt={lt} at={a + 0.25}><Txt size={70} weight={700} color={C.white}>von 100</Txt></Rise></Abs>
        {/* Vergleich */}
        <div style={{position: 'absolute', left: 120, top: 1720, opacity: bars, display: 'flex', flexDirection: 'column', gap: 18}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{width: 840 * 0.85 * bars, height: 44, borderRadius: 22, background: C.gold}} />
            <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 44, color: C.gold}}>85</span>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{width: 840 * 0.31 * bars, height: 44, borderRadius: 22, background: C.red}} />
            <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 44, color: C.red}}>31</span>
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: C.gold, width: `${lerp(lt, 0, d) * 100}%`, opacity: 0}} />
      </AbsoluteFill>
    );
  },
  // 12 Die anderen blieben sitzen, mit nassen Händen ... Kalt war keiner.
  ({lt}) => {
    const si = at(E.sitzen, 12), ha = at(E.haenden, 12), ge = at(E.geht, 12), ka = at(E.kalt, 12), ke = at(E.keiner, 12);
    const beat = Math.max(0, Math.sin(lt * (2 * Math.PI / 0.85))) ** 10;
    const look = Math.sin(lt * 2.4) > 0.3 ? 1 : Math.sin(lt * 2.4) < -0.3 ? -1 : 0;
    const shake = noise2D('hd', lt * 20, 0) * 8;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{boxShadow: `inset 0 0 ${200 + beat * 160}px rgba(208,69,58,${0.25 + beat * 0.3})`}} />
        {/* großes Gesicht */}
        <svg style={{position: 'absolute', left: 190, top: 560, overflow: 'visible', transform: `scale(${1 + beat * 0.02})`, transformOrigin: '350px 350px'}} width={700} height={700} viewBox="-100 -100 200 200">
          <g fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round">
            <circle r={92} fill="#141418" />
            <circle cx={-32 + look * 12} cy={-8} r={9} fill={C.white} />
            <circle cx={32 + look * 12} cy={-8} r={9} fill={C.white} />
            <path d="M-50 -34 Q-32 -46 -14 -36 M14 -36 Q32 -46 50 -34" />
            <path d="M-30 44 Q-15 36 0 44 Q15 52 30 44" />
          </g>
          {[0, 1, 2].map((k) => {
            const yy = -60 + ((lt * 60 + k * 45) % 140);
            return <path key={k} d={`M${70 + k * 8} ${yy} q8 14 0 20 q-8 -6 0 -20`} fill="#8FB7D9" opacity={1 - (yy + 60) / 140} />;
          })}
        </svg>
        {/* Hände */}
        {[300, 780].map((x, k) => (
          <div key={k} style={{position: 'absolute', left: x - 90 + shake * (k ? -1 : 1), top: 1400, opacity: 1 - lerp(lt, ka - 0.35, ka - 0.1), width: 180, height: 140, borderRadius: '90px 90px 50px 50px', border: `10px solid ${C.white}`, background: '#141418'}}>
            {lt > ha - 0.1 && [0, 1].map((dd) => <div key={dd} style={{position: 'absolute', left: 40 + dd * 70, top: 130 + ((lt * 300 + dd * 90) % 200), width: 16, height: 24, borderRadius: 10, background: '#8FB7D9'}} />)}
          </div>
        ))}
        {/* Tür am Rand, auf die er schaut */}
        <div style={{position: 'absolute', left: look > 0 ? 1000 : -10, top: 520, width: 90, height: 720, border: '6px solid rgba(245,242,234,0.3)', opacity: look !== 0 ? 0.8 : 0}} />
        <TopFade />
        <Abs y={140}><Rise lt={lt} at={0.04}><Txt size={96}>Die anderen</Txt></Rise></Abs>
        <Abs y={250}><Slam lt={lt} at={si - 0.1} from={1.5}><Txt size={110} color={C.gold}>blieben sitzen.</Txt></Slam></Abs>
        {lt < ka - 0.2 ? (
          <>
            <Abs y={1600}><Rise lt={lt} at={ha - 0.2}><Txt size={76} weight={700} color={C.white}>Nasse Hände.</Txt></Rise></Abs>
            <Abs y={1700}><Rise lt={lt} at={ge - 0.6}><Txt size={64} serif color={C.dim}>Warten, dass ein anderer geht.</Txt></Rise></Abs>
          </>
        ) : (
          <Abs y={1440}><Slam lt={lt} at={ka - 0.15} from={1.7}><Txt size={150} serif color={C.gold}>Kalt war</Txt></Slam><Slam lt={lt} at={ke - 0.05} from={2}><Txt size={170} weight={900} color={C.red}>keiner.</Txt></Slam></Abs>
        )}
      </AbsoluteFill>
    );
  },
  // 13 Verantwortung durch fünf: Block fällt, zerspringt in fünf Teile, deiner schrumpft
  ({lt}) => {
    const v = at(E.verantwortung, 13), f = at(E.fuenf, 13), ni = at(E.nichts, 13);
    const drop = lerp(lt, v - 0.35, v, -900, 0, Easing.in(Easing.quad));
    const split = lerp(lt, f - 0.05, f + 0.45, 0, 1, Easing.out(Easing.cubic));
    const shrink = lerp(lt, ni - 0.4, ni + 0.2, 1, 0.18, Easing.inOut(Easing.cubic));
    const X = [140, 340, 540, 740, 940];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={640} o={0.18} />
        <Floor y={1640} />
        {X.map((x, k) => <Fig key={k} x={x} y={1640} s={0.42} color={k === 2 ? C.gold : 'rgba(245,242,234,0.75)'} arm="up" />)}
        {split < 0.01 ? (
          <div style={{position: 'absolute', left: 140, top: 760 + drop, width: 800, height: 220, borderRadius: 18, background: C.gold, boxShadow: `0 30px 80px rgba(217,168,78,0.35)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 92, color: C.bg, letterSpacing: -2}}>VERANTWORTUNG</div>
        ) : (
          X.map((x, k) => {
            const sx = 140 + k * 160;
            const cx = interpolate(split, [0, 1], [sx, x - 70]);
            const cy = interpolate(split, [0, 1], [760, 1250]) - Math.sin(split * Math.PI) * 220;
            const s = k === 2 ? shrink : 1;
            return (
              <div key={k} style={{position: 'absolute', left: cx, top: cy, width: 140, height: 140 * (1 - split * 0.3), borderRadius: 14, background: C.gold,
                transform: `rotate(${(1 - split) * (k - 2) * 25}deg) scale(${s})`, boxShadow: k === 2 && shrink < 0.9 ? `0 0 40px ${C.red}` : 'none'}} />
            );
          })
        )}
        <Abs y={150}><Rise lt={lt} at={0.04}><Txt size={72} weight={700} color={C.dim}>Die Forscher erklären es so:</Txt></Rise></Abs>
        <Abs y={260}><Rise lt={lt} at={v - 0.3}><Txt size={96}>Verantwortung</Txt></Rise></Abs>
        <Abs y={370}><Slam lt={lt} at={f - 0.08} from={2.4}><Txt size={190} weight={900} color={C.red}>÷ 5</Txt></Slam></Abs>
        {lt > ni - 0.3 && <Abs x={540} y={1060}><Pop lt={lt} at={ni - 0.2}><Txt size={64} serif color={C.red}>für dich: fast nichts</Txt></Pop></Abs>}
        <Quelle lt={lt} at={0.5} y={590}>Darley & Latané, 1968</Quelle>
      </AbsoluteFill>
    );
  },
  // 14 Und jetzt nehm ich dir die letzte Ausrede. Schild zerreißt
  ({lt}) => {
    const a = at(E.ausrede, 14);
    const tear = lerp(lt, a - 0.05, a + 0.45, 0, 1, Easing.out(Easing.cubic));
    const Half: React.FC<{side: -1 | 1}> = ({side}) => (
      <div style={{position: 'absolute', left: 140, top: 760, width: 800, height: 420, clipPath: side < 0 ? 'polygon(0 0, 52% 0, 46% 30%, 54% 55%, 47% 80%, 52% 100%, 0 100%)' : 'polygon(52% 0, 100% 0, 100% 100%, 52% 100%, 47% 80%, 54% 55%, 46% 30%)',
        transform: `translate(${side * tear * 520}px, ${tear * tear * 600}px) rotate(${side * tear * 28}deg)`, opacity: 1 - tear * 0.3}}>
        <div style={{position: 'absolute', inset: 0, background: '#F2EEE4', borderRadius: 16, border: `8px solid ${C.gold}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 84, color: C.red, letterSpacing: 6}}>AUSREDE</div>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 62, color: C.bg, marginTop: 10}}>„Es waren doch genug da.“</div>
        </div>
      </div>
    );
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={980} r={560} color={C.red} o={0.16 + tear * 0.1} />
        <Half side={-1} />
        <Half side={1} />
        <Abs y={190}><Rise lt={lt} at={0.04}><Txt size={96}>Und jetzt nehm ich dir</Txt></Rise></Abs>
        <Abs y={310}><Slam lt={lt} at={a - 0.3} from={1.5}><Txt size={120} serif color={C.gold}>die letzte Ausrede.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 15 219 echte Streits auf Überwachungsvideos. Lancaster, Amsterdam, Kapstadt
  ({lt}) => {
    const z = at(E.zweihundert, 15);
    const n = lerp(lt, z - 0.1, z + 0.9, 0, 219, Easing.out(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Feed x={40} y={620} w={490} h={420} t={lt} cam="CAM 01" label="Lancaster" labelAt={at(E.lancaster, 15)} seed={1} />
        <Feed x={550} y={620} w={490} h={420} t={lt} cam="CAM 02" label="Amsterdam" labelAt={at(E.amsterdam, 15)} seed={2} />
        <Feed x={40} y={1060} w={490} h={420} t={lt} cam="CAM 03" label="Kapstadt" labelAt={at(E.kapstadt, 15)} seed={3} />
        <Feed x={550} y={1060} w={490} h={420} t={lt} cam="CAM 04" seed={4} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center'}}>
          <Odo n={n} digits={3} size={240} color={C.gold} />
        </div>
        <Abs y={420}><Rise lt={lt} at={z + 0.2}><Txt size={70} weight={800}>echte Streits und Schlägereien</Txt></Rise></Abs>
        <Abs y={1530}><Rise lt={lt} at={at(E.ueberwachung, 15) - 0.2}><Txt size={70} weight={700} color={C.white}>auf Überwachungsvideos</Txt></Rise></Abs>
        <Quelle lt={lt} at={0.6} y={1640}>Philpot u. a., 2020</Quelle>
      </AbsoluteFill>
    );
  },
  // 16 In neun von zehn Fällen ging jemand dazwischen. Irgendwer hilft fast immer.
  ({lt}) => {
    const n9 = at(E.neun, 16), dz = at(E.dazwischen, 16), ir = at(E.irgendwer24, 16);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={640} o={0.16} />
        {Array.from({length: 10}).map((_, k) => {
          const col = k % 2, row = Math.floor(k / 2);
          const ok = k !== 7;
          const tk = n9 + k * 0.07;
          const help = ok ? lerp(lt, tk, tk + 0.6, 0, 1, Easing.out(Easing.cubic)) : 0;
          return <Feed key={k} x={60 + col * 490} y={560 + row * 230} w={470} h={210} t={lt + k} cam={`CAM ${String(k + 1).padStart(2, '0')}`} help={help} gold={ok && help > 0.98} seed={k} />;
        })}
        <Abs y={150}><Slam lt={lt} at={n9 - 0.1} from={1.8}><Txt size={150} weight={900} color={C.gold}>9 von 10</Txt></Slam></Abs>
        <Abs y={330}><Rise lt={lt} at={dz - 0.4}><Txt size={80} weight={700}>ging jemand dazwischen.</Txt></Rise></Abs>
        {lt > ir - 0.2 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 1720}}>
            <Abs y={0}><Slam lt={lt} at={ir - 0.1} from={1.5}><Txt size={86} serif color={C.gold}>Irgendwer hilft fast immer.</Txt></Slam></Abs>
          </div>
        )}
      </AbsoluteFill>
    );
  },
  // 17 Die Frage ist nur, ob du dieser Irgendwer bist. Suchscheinwerfer
  ({lt}) => {
    const du = at(E.du25, 17), ir = at(E.irgendwer25, 17);
    const POS: [number, number, number][] = [[140, 1350, 0.5], [330, 1330, 0.48], [540, 1360, 0.5], [750, 1330, 0.48], [940, 1350, 0.5],
      [230, 1640, 0.7], [540, 1680, 0.74], [850, 1640, 0.7]];
    const target = POS[7];
    const sweepX = lt < du - 0.05 ? 540 + Math.sin(lt * 3.2) * 420 : interpolate(sp(lt, du - 0.05, {damping: 14, stiffness: 200, mass: 0.7}), [0, 1], [540 + Math.sin((du - 0.05) * 3.2) * 420, target[0]]);
    const sweepY = lt < du - 0.05 ? 1300 + Math.cos(lt * 2.1) * 140 : interpolate(sp(lt, du - 0.05), [0, 1], [1300 + Math.cos((du - 0.05) * 2.1) * 140, target[1] - 150]);
    const locked = lt > du;
    const ring = lerp(lt, du, du + 0.35, 0, 1, Easing.out(Easing.cubic));
    return (
      <AbsoluteFill style={{background: '#07070A'}}>
        {POS.map(([x, y, s], k) => <Fig key={k} x={x} y={y} s={s} flip={k % 2 === 0} color={k === 7 && locked ? C.gold : 'rgba(245,242,234,0.32)'} />)}
        <AbsoluteFill style={{background: `radial-gradient(circle 230px at ${sweepX}px ${sweepY}px, rgba(245,242,234,0.0) 0%, rgba(245,242,234,0.0) 60%, rgba(7,7,10,0.78) 100%)`}} />
        <AbsoluteFill style={{background: `radial-gradient(circle 230px at ${sweepX}px ${sweepY}px, rgba(255,240,210,0.22), transparent 70%)`, mixBlendMode: 'screen'}} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <path d={`M540 -40 L${sweepX - 200} ${sweepY} L${sweepX + 200} ${sweepY} Z`} fill="rgba(255,240,210,0.06)" />
          {locked && <ellipse cx={target[0] + 4} cy={target[1] - 150} rx={160} ry={200} fill="none" stroke={C.red} strokeWidth={14}
            strokeDasharray={1200} strokeDashoffset={1200 * (1 - ring)} transform={`rotate(-12 ${target[0]} ${target[1] - 150})`} />}
        </svg>
        {locked && <div style={{position: 'absolute', left: 620, top: 1150, fontFamily: F.sans, fontWeight: 900, fontSize: 120, color: C.red, transform: `scale(${sp(lt, du + 0.05)}) rotate(-6deg)`}}>DU?</div>}
        <Abs y={160}><Rise lt={lt} at={0.04}><Txt size={96}>Die Frage ist nur,</Txt></Rise></Abs>
        <Abs y={290}><Slam lt={lt} at={ir - 0.3} from={1.5}><Txt size={104} serif color={C.gold}>ob du dieser</Txt><Txt size={104} serif color={C.gold}>Irgendwer bist.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 18 Sei ehrlich: Gehst du als Erster hin? Ja oder nein. Kommentare.
  ({lt, d}) => {
    const er = at(E.erster, 18), ja = at(E.ja27, 18), ne = at(E.nein, 18), ko = at(E.kommentare, 18);
    const pa = 1 + 0.08 * Math.max(0, Math.sin(lt * 6)) ** 4, pb = 1 + 0.08 * Math.max(0, Math.sin(lt * 6 + Math.PI)) ** 4;
    const Btn: React.FC<{x: number; l: string; color: string; s: number}> = ({x, l, color, s}) => (
      <div style={{position: 'absolute', left: x - 200, top: 860, width: 400, height: 400, borderRadius: 200, border: `14px solid ${color}`, transform: `scale(${s})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.03)'}}>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: l.length > 2 ? 120 : 170, color, letterSpacing: -3}}>{l}</div>
      </div>
    );
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1050} r={620} o={0.15} />
        <Abs y={150}><Rise lt={lt} at={0.04}><Txt size={86} weight={700} color={C.dim}>Sei ehrlich:</Txt></Rise></Abs>
        <Abs y={260}><Slam lt={lt} at={er - 0.3} from={1.5}><Txt size={88} color={C.white}>Gehst du als Erster hin,</Txt></Slam></Abs>
        <Abs y={380}><Rise lt={lt} at={at(E.zwanzig26, 18) - 0.2}><Txt size={76} serif color={C.gold}>wenn zwanzig zuschauen?</Txt></Rise></Abs>
        {lt > ja - 0.07 && <Btn x={290} l="JA" color={C.gold} s={pa * sp(lt, ja - 0.05, {damping: 9, stiffness: 260, mass: 0.6})} />}
        {lt > ne - 0.07 && <Btn x={790} l="NEIN" color={C.red} s={pb * sp(lt, ne - 0.05, {damping: 9, stiffness: 260, mass: 0.6})} />}
        <div style={{position: 'absolute', left: 340, top: 1380, width: 400, height: 170, borderRadius: 40, background: C.white, opacity: lt > ko - 0.4 ? 1 : 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, transform: `scale(${sp(lt, ko - 0.4)})`}}>
          {[0, 1, 2].map((k) => <div key={k} style={{width: 34, height: 34, borderRadius: 17, background: C.bg, transform: `translateY(${Math.sin(lt * 9 - k) * 10}px)`}} />)}
        </div>
        <Abs y={1620}><Rise lt={lt} at={Math.min(ko - 0.3, d * 0.7)}><Txt size={76} color={C.gold}>Schreib es in die Kommentare.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 19 Und bis du ehrlich Ja sagen kannst: Zoom in das JA
  ({lt, d}) => {
    const ja = at(E.ja28, 19);
    const zoom = lerp(lt, ja, d, 1, 5, Easing.in(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '540px 1000px'}}>
          <Glow x={540} y={1000} r={520} o={0.2} />
          <div style={{position: 'absolute', left: 340, top: 800, width: 400, height: 400, borderRadius: 200, border: `14px solid ${C.gold}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sp(lt, ja - 0.1)})`}}>
            <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 170, color: C.gold}}>JA</div>
          </div>
        </AbsoluteFill>
        <Abs y={250}><Rise lt={lt} at={0.04}><Txt size={100}>Und bis du ehrlich</Txt></Rise></Abs>
        <Abs y={1350}><Rise lt={lt} at={ja + 0.1}><Txt size={100} serif color={C.gold}>sagen kannst:</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 20 Loop: der Einstieg noch einmal, am Ende genau Frame 1
  ({lt, d}) => {
    const k: HookK = {du: at(E.du2, 20), zuge: at(E.zuge2, 20)};
    const back = lerp(lt, d - 0.4, d - 0.03);
    return (
      <AbsoluteFill>
        <HookScene lt={lt} k={k} />
        <AbsoluteFill style={{opacity: back}}><HookScene lt={0} k={K0} /></AbsoluteFill>
      </AbsoluteFill>
    );
  },
];

// ---------- Übergänge ----------
type Tr = 'cut' | 'slices' | 'train' | 'whip' | 'punch' | 'rewind' | 'zoom' | 'glitch' | 'tapestop' | 'cube' | 'iris' | 'flash' | 'drop' | 'slide' | 'spin' | 'tvon' | 'split' | 'flip';
const TRANS: Tr[] = ['cut', 'slices', 'train', 'whip', 'punch', 'rewind', 'zoom', 'glitch', 'tapestop', 'cube', 'iris', 'flash', 'drop', 'slide', 'spin', 'tvon', 'split', 'zoom', 'flip', 'punch', 'flash'];
const TRDUR: Partial<Record<Tr, number>> = {train: 0.5, rewind: 0.45, tapestop: 0.3, cube: 0.42, tvon: 0.4, slices: 0.4};
const FOCUS: [number, number][] = FROM.map(() => [540, 960]);
FOCUS[6] = [540, 720];
FOCUS[10] = [540, 900];
FOCUS[17] = [800, 1300];
const Layer: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <AbsoluteFill style={{background: C.bg, ...style}}>{children}</AbsoluteFill>
);
// Untertitel: ganze Zeile, gesprochenes Wort in Gold
const NO_CAP = new Set([0, 1, 15, 16, 24, 28, 29, 30]);
const Captions: React.FC<{t: number}> = ({t}) => {
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.15 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.15));
  if (li < 0 || NO_CAP.has(li) || t > SEGS[li].end + 0.5) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1795, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 16px'}}>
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

export const Zuschauer: React.FC = () => {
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
  const inTr = i > 0 && p < 1 && kind !== 'cut';
  const Prev = i > 0 ? scenes[i - 1] : null;
  const prev = Prev && inTr ? <Prev lt={t - FROM[i - 1]} d={TO[i - 1] - FROM[i - 1]} /> : null;
  const cur = <Sc lt={lt} d={TO[i] - FROM[i]} />;
  const [fx, fy] = FOCUS[i];
  let mb1 = 0, mb2 = 0; // Bewegungsunschärfe (horizontal) für alte und neue Szene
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
          <AbsoluteFill style={{background: `radial-gradient(circle at ${fx}px ${fy}px, rgba(255,235,205,${burst}) 0%, rgba(217,168,78,${burst * 0.6}) 35%, rgba(14,14,17,0) 75%)`}} />
        </>
      );
    } else if (kind === 'whip') {
      mb1 = e * 60;
      mb2 = (1 - e) * 60;
      body = (
        <>
          <Layer style={{transform: `translateX(${-e * 1080}px)`, filter: 'url(#mb1)'}}>{prev}</Layer>
          <Layer style={{transform: `translateX(${(1 - e) * 1080}px)`, filter: 'url(#mb2)'}}>{cur}</Layer>
        </>
      );
    } else if (kind === 'train') {
      // Zug fährt durch, hinter ihm steht die neue Szene
      const q = Easing.inOut(Easing.quad)(p);
      const edge = interpolate(q, [0, 1], [1200, -3400]) + 3300; // rechte Kante des Zugs
      mb1 = 40;
      body = (
        <>
          <Layer>{prev}</Layer>
          <Layer style={{clipPath: `inset(0 0 0 ${Math.max(0, Math.min(1080, edge))}px)`}}>{cur}</Layer>
          <AbsoluteFill style={{filter: 'url(#mb1)'}}><Train p={q} /></AbsoluteFill>
        </>
      );
    } else if (kind === 'slices') {
      const N = 6;
      body = (
        <>
          <Layer>{cur}</Layer>
          {Array.from({length: N}).map((_, k) => {
            const q = Easing.in(Easing.cubic)(interpolate(p, [k * 0.07, k * 0.07 + 0.6], [0, 1], clamp));
            return (
              <Layer key={k} style={{clipPath: `inset(${(k * 100) / N}% 0 ${100 - ((k + 1) * 100) / N}% 0)`, transform: `translateX(${(k % 2 ? 1 : -1) * q * 1150}px)`, background: 'transparent'}}>{prev}</Layer>
            );
          })}
        </>
      );
    } else if (kind === 'rewind') {
      const j = noise2D('rw', lt * 40, 0) * 40 * (1 - p);
      body = (
        <>
          <Layer style={{transform: `translateX(${j}px) scaleY(${1 + (1 - p) * 0.04})`, opacity: p < 0.45 ? 0 : 1}}>{cur}</Layer>
          {p < 0.45 && <Layer style={{transform: `translateY(${-(lt * 5000) % 1920}px)`, filter: 'contrast(1.4) saturate(0.4) blur(2px)'}}>{prev}</Layer>}
          {p < 0.45 && <Layer style={{transform: `translateY(${1920 - (lt * 5000) % 1920}px)`, filter: 'contrast(1.4) saturate(0.4) blur(2px)'}}>{prev}</Layer>}
          <AbsoluteFill style={{background: 'repeating-linear-gradient(180deg, rgba(245,242,234,0.10) 0 3px, transparent 3px 9px)', opacity: 1 - p}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: ((lt * 4000) % 2100) - 100, height: 140, background: 'rgba(245,242,234,0.25)', filter: 'blur(6px)', opacity: 1 - p}} />
        </>
      );
    } else if (kind === 'tapestop') {
      // altes Bild sackt ab und wird grau, harter Schnitt
      body = p < 0.75 ? (
        <Layer style={{transform: `translateY(${e * 80}px) scale(${1 - e * 0.05})`, filter: `grayscale(${e}) brightness(${1 - e * 0.5})`}}>{prev}</Layer>
      ) : <Layer>{cur}</Layer>;
    } else if (kind === 'cube') {
      const a = e * 90;
      body = (
        <AbsoluteFill style={{perspective: 2200, background: '#000'}}>
          <Layer style={{transformOrigin: '100% 50%', transform: `translateX(${-e * 1080}px) rotateY(${-a}deg)`, filter: `brightness(${1 - e * 0.6})`}}>{prev}</Layer>
          <Layer style={{transformOrigin: '0% 50%', transform: `translateX(${(1 - e) * 1080}px) rotateY(${90 - a}deg)`, filter: `brightness(${0.4 + e * 0.6})`}}>{cur}</Layer>
        </AbsoluteFill>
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
    } else if (kind === 'flash') {
      body = <Layer>{cur}</Layer>;
    } else if (kind === 'drop') {
      body = (
        <>
          <Layer style={{filter: `brightness(${1 - e * 0.7})`, transform: `scale(${1 - e * 0.08})`}}>{prev}</Layer>
          <Layer style={{transform: `translateY(${-(1 - Easing.out(Easing.back(1.2))(p)) * 1920}px)`, filter: `blur(${(1 - e) * 24}px)`}}>{cur}</Layer>
        </>
      );
    } else if (kind === 'slide') {
      body = (
        <>
          <Layer style={{transform: `translateY(${-e * 1920}px) scale(${1 - e * 0.15})`, filter: `blur(${e * 20}px)`}}>{prev}</Layer>
          <Layer style={{transform: `translateY(${(1 - e) * 1920}px)`, filter: `blur(${(1 - e) * 20}px)`}}>{cur}</Layer>
        </>
      );
    } else if (kind === 'tvon') {
      // Röhre schaltet ein: erst ein Strich, dann geht das Bild auf
      const h = interpolate(p, [0, 0.45, 1], [0.004, 0.004, 1], {...clamp, easing: Easing.out(Easing.cubic)});
      const w = interpolate(p, [0, 0.45], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
      body = (
        <AbsoluteFill style={{background: '#000'}}>
          <Layer style={{transform: `scale(${w}, ${h})`, filter: `brightness(${1 + (1 - p) * 3})`}}>{cur}</Layer>
        </AbsoluteFill>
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
          <Layer style={{transform: `rotateX(${a}deg)`}}>{p < 0.5 ? prev : cur}</Layer>
        </AbsoluteFill>
      );
    }
  }
  const flash = Math.max(
    kind === 'flash' && t >= FROM[i] ? Math.exp(-lt * 9) : 0,
    t >= E.aha ? Math.exp(-(t - E.aha) * 8) * 0.8 : 0,
    t >= E.ploetzlich ? Math.exp(-(t - E.ploetzlich) * 10) * 0.5 : 0,
    t >= E.du25 ? Math.exp(-(t - E.du25) * 10) * 0.25 : 0,
    // Handy-Blitze im Einstieg und im Loop
    t < 0.9 || (t > E.fresse2 - 0.2 && t < E.du2) ? (random(`hf${Math.floor(t * 8)}`) > 0.8 ? 0.12 : 0) : 0,
  );
  // RGB-Versatz auf den Schlägen
  const rgb = Math.min(22, cam.amp * 0.5);
  // Lichtleck bei einigen Übergängen
  const leak = inTr && (kind === 'zoom' || kind === 'cube' || kind === 'flip') ? Math.sin(p * Math.PI) : 0;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Audio src={staticFile('ep-zuschauer/mix.wav')} />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="phoneflash"><stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} /><stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient>
          <filter id="mb1" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${mb1} 0`} /></filter>
          <filter id="mb2" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${mb2} 0`} /></filter>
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
      {leak > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse at ${20 + p * 60}% 30%, rgba(255,170,90,${0.45 * leak}) 0%, rgba(217,168,78,${0.2 * leak}) 30%, transparent 65%)`, mixBlendMode: 'screen'}} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: C.white, opacity: flash * 0.85, pointerEvents: 'none'}} />
      <svg style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none'}} width={1080} height={1920}><rect width={1080} height={1920} filter="url(#grain)" /></svg>
      <Captions t={t} />
    </AbsoluteFill>
  );
};
