import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, spring, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, F} from './theme';
import tl from '../public/ep-optimist/timeline.json';

// Paket 23 "Halt deine Fresse" (Optimisten, Manifestieren). Erstes Video mit dem festen Einstieg
// "Halt deine Fresse." (Entscheidung des Nutzers 10.12.2026), ohne Signaturwort danach.
// Belege: Seligman & Schulman 1986 (JPSP), Lee u. a. 2019 (PNAS), Pham & Taylor 1999 (PSPB).
// Bildidee: Der Schwarzseher ist ein Kopf, aus dem Miesmacher-Sprüche quellen. Der Mund wird zugezippt,
// aus der schwarzen Wolke wird am Ende eine goldene Sonne. Alles gezeichnet, keine echten Bilder.
// Keine Musik im Video: Der Nutzer legt "Dreamers" in TikTok darunter.
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const OPTIMIST_DURATION = Math.round(END * 30);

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

// ---------- Kamera-Wackler auf den Schlägen ----------
const IMPACTS: [number, number][] = [[0, 30], [E.fresse, 26], [E.recht, 22], [E.aufgibt, 26], [E.aha, 44], [E.elf, 26], [E.macht, 30], [E.glaubt, 20], [E.denkzettel, 28], [E.fresse2, 26]];
const useCam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) {
    const d = t - i;
    if (d >= 0 && d < 0.7) amp += a * Math.exp(-d * 7);
  }
  const drift = 1 + 0.012 * Math.sin(t * 0.7);
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03, s: drift};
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

// Strichfigur. Füße bei (x, y), Höhe 400 * s.
type Arm = 'down' | 'point' | 'up' | 'hips' | 'walk' | 'cross';
const ARMS: Record<Arm, string> = {
  down: 'M100 140 L58 235 M100 140 L142 235',
  point: 'M100 140 L58 235 M100 140 L196 118',
  up: 'M100 140 L45 55 M100 140 L155 55',
  hips: 'M100 140 L62 190 L92 222 M100 140 L138 190 L108 222',
  walk: 'M100 140 L70 230 M100 140 L135 225',
  cross: 'M100 140 L65 185 L140 175 M100 140 L135 185 L60 175',
};
const Fig: React.FC<{x: number; y: number; s?: number; color?: string; arm?: Arm; flip?: boolean; rot?: number; o?: number; step?: number; brief?: boolean}> = ({x, y, s = 1, color = C.white, arm = 'down', flip, rot = 0, o = 1, step, brief}) => {
  const k = step === undefined ? 0 : Math.sin(step) * 24;
  const legs = `M100 260 L${62 + k} 385 M100 260 L${138 - k} 385`;
  return (
    <svg style={{position: 'absolute', left: x - 100 * s, top: y - 400 * s, overflow: 'visible', opacity: o,
      transform: `scaleX(${flip ? -1 : 1}) rotate(${rot}deg)`, transformOrigin: '50% 100%'}} width={200 * s} height={400 * s} viewBox="0 0 200 400">
      <g fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={100} cy={60} r={42} />
        <path d={`M100 102 L100 260 ${legs} ${ARMS[arm]}`} />
      </g>
      {brief && <rect x={128} y={225} width={50} height={38} rx={6} fill={C.gold} />}
    </svg>
  );
};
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

// Schwarze Wolke mit Regen (Schwarzseher) und goldene Sonne (Optimist)
const Wolke: React.FC<{x: number; y: number; s?: number; t: number; o?: number; rain?: number}> = ({x, y, s = 1, t, o = 1, rain = 1}) => (
  <svg style={{position: 'absolute', left: x - 170 * s, top: y - 100 * s, overflow: 'visible', opacity: o}} width={340 * s} height={200 * s} viewBox="0 0 340 200">
    {rain > 0 && Array.from({length: 9}).map((_, k) => {
      const u = ((t * 2.2 + k * 0.37) % 1);
      const xx = 60 + k * 28;
      return <line key={k} x1={xx} y1={130 + u * 160} x2={xx - 10} y2={160 + u * 160} stroke="#7C8796" strokeWidth={6} strokeLinecap="round" opacity={rain * (1 - u)} />;
    })}
    <path d="M70 140 Q20 140 30 100 Q35 65 80 70 Q90 20 150 25 Q205 15 220 60 Q275 45 295 90 Q330 140 270 145 Z" fill="#2A2C33" stroke="#4A4E58" strokeWidth={6} />
  </svg>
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

// Der Kopf des Schwarzsehers: Mund offen mit Sprüchen, oder zugezippt
const SPRUECHE = ['Klappt eh nicht.', 'Bringt nix.', 'Träum weiter.', 'Wird eh nix.'];
const Kopf: React.FC<{t: number; zip: number; sun?: number; spr?: number}> = ({t, zip, sun = 0, spr = 1}) => {
  const talk = (1 - zip) * (0.55 + 0.45 * Math.abs(Math.sin(t * 13)));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Glow x={540} y={1150} r={680} color={sun > 0.5 ? C.gold : C.red} o={0.22 + sun * 0.1} />
      <Wolke x={540} y={720} s={1.5} t={t} o={1 - sun} rain={1 - sun} />
      <Sonne x={540} y={720} s={1.1 * sun} t={t} o={sun} />
      <svg style={{position: 'absolute', left: 290, top: 860, overflow: 'visible'}} width={500} height={560} viewBox="0 0 500 560">
        <g fill="none" stroke={C.white} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round">
          <circle cx={250} cy={230} r={200} />
          <path d={sun > 0.5 ? 'M150 175 Q175 150 200 175 M300 175 Q325 150 350 175' : 'M150 165 L205 185 M350 165 L295 185'} />
          <path d="M250 430 L250 560" />
        </g>
        {/* Mund */}
        <ellipse cx={250} cy={320} rx={90} ry={8 + 55 * talk} fill="#05050A" stroke={C.white} strokeWidth={12} />
        {zip > 0 && (
          <g>
            <line x1={150} y1={320} x2={150 + 200 * zip} y2={320} stroke={C.red} strokeWidth={16} strokeLinecap="round" />
            {Array.from({length: 11}).map((_, k) => (k / 10 <= zip ? <line key={k} x1={155 + k * 19} y1={304} x2={155 + k * 19} y2={336} stroke={C.red} strokeWidth={7} strokeLinecap="round" /> : null))}
            <rect x={140 + 200 * zip} y={300} width={22} height={40} rx={5} fill={C.gold} />
          </g>
        )}
      </svg>
      {SPRUECHE.map((b, k) => {
        const u = (((t * 0.5 + k / SPRUECHE.length) % 1) + 1) % 1;
        const side = k % 2 ? 1 : -1;
        const x = 540 + side * interpolate(u, [0, 1], [60, 330]);
        const y = 1180 - interpolate(u, [0, 1], [0, 420]) + k * 10;
        const o = spr * (1 - zip) * interpolate(u, [0, 0.12, 0.75, 1], [0, 1, 1, 0]);
        return <Bubble key={k} x={x} y={y} text={b} color={C.red} ink={C.white} s={interpolate(u, [0, 0.15, 1], [0.4, 1, 0.85])} o={o} size={46} rot={side * 4} />;
      })}
    </AbsoluteFill>
  );
};
const HookText: React.FC<{o?: number}> = ({o = 1}) => (
  <Abs y={150} style={{opacity: o}}>
    <Txt size={170} weight={900} style={{letterSpacing: -4}}>HALT DEINE</Txt>
    <Txt size={210} weight={900} color={C.red} style={{letterSpacing: -5}}>FRESSE.</Txt>
  </Abs>
);

// Kleine Zeichnungen
const Koffer: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg style={{position: 'absolute', left: x - 110 * s, top: y - 90 * s, overflow: 'visible'}} width={220 * s} height={180 * s} viewBox="0 0 220 180">
    <path d="M80 40 L80 20 Q80 8 92 8 L128 8 Q140 8 140 20 L140 40" fill="none" stroke={C.gold} strokeWidth={12} />
    <rect x={10} y={40} width={200} height={130} rx={16} fill="none" stroke={C.gold} strokeWidth={12} />
    <line x1={10} y1={95} x2={210} y2={95} stroke={C.gold} strokeWidth={8} />
  </svg>
);
const Muenzen: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <svg style={{position: 'absolute', left: x - 110 * s, top: y - 110 * s, overflow: 'visible'}} width={220 * s} height={220 * s} viewBox="0 0 220 220">
    {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={95} cy={180 - k * 30} rx={80} ry={24} fill={C.bg} stroke={C.gold} strokeWidth={10} />)}
    <circle cx={160} cy={70} r={48} fill={C.gold} />
    <text x={160} y={88} textAnchor="middle" fontFamily="Inter Tight" fontWeight={900} fontSize={54} fill={C.bg}>€</text>
  </svg>
);
const Familie: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <div style={{position: 'absolute', left: 0, top: 0}}>
    <Fig x={x - 70 * s} y={y} s={0.5 * s} color={C.gold} />
    <Fig x={x + 70 * s} y={y} s={0.5 * s} color={C.gold} />
    <Fig x={x} y={y} s={0.3 * s} color={C.gold} />
  </div>
);
const Gedankenwolke: React.FC<{x: number; y: number; s: number; o?: number}> = ({x, y, s, o = 1}) => (
  <svg style={{position: 'absolute', left: x - 400 * s, top: y - 260 * s, overflow: 'visible', opacity: o}} width={800 * s} height={600 * s} viewBox="0 0 800 600">
    <path d="M150 420 Q40 420 60 320 Q40 210 170 200 Q190 90 330 100 Q420 20 520 90 Q660 70 680 190 Q780 230 740 330 Q760 440 630 430 Q560 500 420 460 Q290 510 150 420 Z"
      fill="rgba(217,168,78,0.07)" stroke={C.gold} strokeWidth={10} strokeLinejoin="round" />
    <circle cx={190} cy={500} r={26} fill="none" stroke={C.gold} strokeWidth={8} />
    <circle cx={140} cy={560} r={14} fill="none" stroke={C.gold} strokeWidth={6} />
  </svg>
);
const Funken: React.FC<{t: number; x: number; y: number; r: number; o?: number}> = ({t, x, y, r, o = 1}) => (
  <>
    {Array.from({length: 14}).map((_, k) => {
      const a = k * 2.4 + t * 0.6;
      const d = r * (0.5 + 0.5 * ((k * 0.37 + t * 0.35) % 1));
      const tw = 0.5 + 0.5 * Math.sin(t * 6 + k);
      return <div key={k} style={{position: 'absolute', left: x + Math.cos(a) * d - 8, top: y + Math.sin(a) * d * 0.7 - 8, width: 16, height: 16,
        background: C.gold, transform: 'rotate(45deg)', opacity: o * tw, boxShadow: `0 0 18px ${C.gold}`}} />;
    })}
  </>
);
const Balken: React.FC<{x: number; base: number; h: number; color: string; label: string; w?: number}> = ({x, base, h, color, label, w = 170}) => (
  <>
    <div style={{position: 'absolute', left: x - w / 2, top: base - h, width: w, height: h, background: color, borderRadius: '14px 14px 0 0'}} />
    <div style={{position: 'absolute', left: x - 160, top: base + 20, width: 320, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 44, color}}>{label}</div>
  </>
);

// ---------- Szenen (lt = Zeit seit Szenenbeginn, d = Szenendauer) ----------
type SP = {lt: number; d: number};
const ZIP0 = SEGS[0].end - 0.05;
const scenes: React.FC<SP>[] = [
  // 0 Halt deine Fresse. Frame 1: Sprüche fliegen schon, Text steht groß.
  ({lt}) => (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${1 + lt * 0.06})`, transformOrigin: '50% 60%'}}>
        <Kopf t={lt + 0.6} zip={lerp(lt, ZIP0, ZIP0 + 0.3, 0, 1, Easing.out(Easing.cubic))} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0.85) 0%, rgba(14,14,17,0) 30%)'}} />
      <HookText />
    </AbsoluteFill>
  ),
  // 1 Wer immer schwarzsieht, behält am Ende recht.
  ({lt}) => (
    <AbsoluteFill style={{background: C.bg}}>
      <Glow x={540} y={1100} r={500} color={C.red} o={0.12} />
      <Floor y={1430} />
      <Wolke x={540} y={760} s={1.25} t={lt} />
      <Fig x={540} y={1420} s={1.05} arm="cross" />
      <Abs y={220}><Rise lt={lt} at={0.12}><Txt size={92} weight={700} color={C.dim}>Wer immer</Txt></Rise></Abs>
      <Abs y={320}><Slam lt={lt} at={at(E.schwarz, 1)}><Txt size={128}>schwarzsieht,</Txt></Slam></Abs>
      <Abs y={480}><Slam lt={lt} at={at(E.recht, 1) - 0.3}><Txt size={120} serif color={C.red}>behält recht.</Txt></Slam></Abs>
    </AbsoluteFill>
  ),
  // 2 Weil er aufgibt, bevor es klappen kann: Treppe zur goldenen Fahne, Umkehr eine Stufe davor
  ({lt, d}) => {
    const steps = 7;
    const give = at(E.aufgibt, 2);
    const up = lerp(lt, 0, give, 0, steps - 1.2, Easing.inOut(Easing.quad));
    const back = lerp(lt, give + 0.1, d, 0, 2.5, Easing.in(Easing.quad));
    const pos = Math.max(0, up - back);
    const sx = (k: number) => 130 + k * 115;
    const sy = (k: number) => 1430 - k * 95;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={sx(steps)} y={sy(steps) - 120} r={300} o={0.25} />
        {Array.from({length: steps}).map((_, k) => (
          <div key={k} style={{position: 'absolute', left: sx(k), top: sy(k), width: 115, height: 1430 - sy(k) + 20, borderTop: `8px solid ${C.gold}`, borderRight: `4px solid rgba(217,168,78,0.4)`, background: 'rgba(217,168,78,0.05)'}} />
        ))}
        <svg style={{position: 'absolute', left: sx(steps) - 30, top: sy(steps) - 250}} width={160} height={260}>
          <line x1={20} y1={10} x2={20} y2={250} stroke={C.gold} strokeWidth={10} strokeLinecap="round" />
          <path d={`M20 14 L${130 + Math.sin(lt * 6) * 10} ${45} L20 80 Z`} fill={C.gold} />
        </svg>
        <Fig x={sx(pos) + 57} y={sy(pos)} s={0.55} arm={lt > give ? 'down' : 'walk'} step={lt * 9} flip={lt > give + 0.05} color={lt > give ? C.red : C.white} />
        <Abs y={230}><Rise lt={lt} at={0.05}><Txt size={110}>Er gibt auf,</Txt></Rise></Abs>
        <Abs y={370}><Slam lt={lt} at={at(E.klappen, 2) - 0.3}><Txt size={92} serif color={C.red}>kurz bevor es klappt.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 3 Seligman testet Versicherungsvertreter: Optimist oder Pessimist?
  ({lt, d}) => {
    const o1 = at(E.optimist, 3), p1 = at(E.pessimist, 3);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Abs y={200}><Rise lt={lt} at={0.05}><Txt size={60} weight={700} color={C.dim}>Psychologe Martin Seligman</Txt></Rise></Abs>
        <Abs y={290}><Rise lt={lt} at={0.3}><Txt size={96}>testet Versicherungs-</Txt><Txt size={96}>vertreter</Txt></Rise></Abs>
        <Floor y={1300} />
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const x = 120 + k * 168;
          const opt = k % 2 === 0;
          const show = opt ? o1 : p1;
          const s = sp(lt, show + k * 0.04, {damping: 9, stiffness: 240, mass: 0.6});
          return (
            <React.Fragment key={k}>
              <Fig x={x} y={1290} s={0.62} brief />
              {lt > show + k * 0.04 - 0.02 && (opt
                ? <Sonne x={x} y={890} s={0.32 * s} t={lt} />
                : <Wolke x={x} y={890} s={0.42 * s} t={lt} />)}
            </React.Fragment>
          );
        })}
        <Abs x={290} y={1380} w={480}><Pop lt={lt} at={o1}><Txt size={80} color={C.gold}>Optimist</Txt></Pop></Abs>
        <Abs x={790} y={1380} w={480}><Pop lt={lt} at={p1}><Txt size={80} color={C.red}>Pessimist</Txt></Pop></Abs>
        <Quelle lt={lt} at={d * 0.3} y={1500}>Seligman & Schulman, 1986</Quelle>
      </AbsoluteFill>
    );
  },
  // 4 Rate mal: Wer war nach einem Jahr noch dabei?
  ({lt, d}) => {
    const beat = 1 + 0.07 * Math.max(0, Math.sin(lt * Math.PI * 2 / 0.78)) ** 6;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Abs y={210}><Slam lt={lt} at={0.04}><Txt size={150} serif color={C.gold}>Rate mal.</Txt></Slam></Abs>
        <Abs y={420}><Rise lt={lt} at={0.35}><Txt size={80}>Wer war nach</Txt><Txt size={80}>einem Jahr noch dabei?</Txt></Rise></Abs>
        <div style={{transform: `scale(${beat})`, transformOrigin: '50% 60%', position: 'absolute', inset: 0}}>
          <Letter x={290} y={760} l="A" />
          <Sonne x={290} y={1080} s={0.7} t={lt} />
          <Letter x={790} y={760} l="B" color={C.red} />
          <Wolke x={790} y={1060} s={0.9} t={lt} />
        </div>
        <Abs x={290} y={1280} w={460}><Rise lt={lt} at={d * 0.3}><Txt size={64} color={C.gold}>Optimisten</Txt></Rise></Abs>
        <Abs x={790} y={1280} w={460}><Rise lt={lt} at={d * 0.45}><Txt size={64} color={C.red}>Pessimisten</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 5 Auflösung: Die Optimisten. Mehr verkauft, Pessimisten haben öfter hingeschmissen.
  ({lt, d}) => {
    const v = at(E.verkauft, 5), h = at(E.hingeschmissen, 5);
    const g1 = lerp(lt, v - 0.3, v + 0.4, 0, 1, Easing.out(Easing.back(1.4)));
    const walk = lerp(lt, h - 0.2, d, 0, 1, Easing.in(Easing.quad));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={500} r={600} o={0.22} />
        <Sonne x={540} y={330} s={0.8} t={lt} />
        <Abs y={500}><Slam lt={lt} at={0.02}><Txt size={124} serif color={C.gold}>Die Optimisten.</Txt></Slam></Abs>
        <Balken x={300} base={1250} h={420 * g1} color={C.gold} label="verkauft" />
        <Balken x={520} base={1250} h={260 * g1} color={C.red} label="" w={120} />
        <div style={{position: 'absolute', left: 660, top: 1270, width: 4, height: 0}} />
        <Floor y={1250} />
        <Fig x={830 + walk * 420} y={1245} s={0.6} color={C.red} arm="walk" step={lt * 10} o={lt > h - 0.3 ? 1 : 0.35} />
        <Abs x={810} y={1290} w={460}><Rise lt={lt} at={h}><Txt size={56} color={C.red}>öfter hingeschmissen</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 6 Und Optimisten leben länger: goldene Herzlinie
  ({lt}) => {
    const p = lerp(lt, 0, 1.8, 0, 1, Easing.linear);
    const pts: string[] = [];
    for (let k = 0; k <= 120; k++) {
      const x = 40 + k * 8.4;
      if (k / 120 > p) break;
      const ph = k % 30;
      const y = 1050 + (ph === 14 ? -160 : ph === 15 ? 140 : ph === 16 ? -60 : 0);
      pts.push(`${x} ${y}`);
    }
    const last = pts[pts.length - 1]?.split(' ').map(Number) ?? [40, 1050];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={last[0]} y={last[1]} r={140} o={0.6} />
        <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
          <path d={'M' + pts.join(' L')} fill="none" stroke={C.gold} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <Abs y={330}><Rise lt={lt} at={0.05}><Txt size={110}>Optimisten</Txt></Rise></Abs>
        <Abs y={470}><Slam lt={lt} at={at(E.laenger, 6) - 0.25}><Txt size={140} serif color={C.gold}>leben länger.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 7 US-Studie, über 70.000 Menschen, 11 bis 15 Prozent mehr Lebenszeit
  ({lt, d}) => {
    const s0 = at(E.siebzig, 7);
    const n = Math.round(lerp(lt, s0 - 0.3, s0 + 0.9, 0, 70000, Easing.out(Easing.cubic)));
    const dots = Math.round(lerp(lt, s0 - 0.3, s0 + 0.9, 0, 168, Easing.out(Easing.cubic)));
    const e = at(E.elf, 7);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Abs y={190}><Txt size={64} weight={700} color={C.dim}>US-Studie</Txt></Abs>
        <Abs y={280}><Txt size={150} color={C.white}>{n.toLocaleString('de-DE')}</Txt><Txt size={64}>Menschen</Txt></Abs>
        <div style={{position: 'absolute', left: 120, top: 640, width: 840, display: 'flex', flexWrap: 'wrap', gap: 10}}>
          {Array.from({length: 168}).map((_, k) => (
            <div key={k} style={{width: 30, height: 30, borderRadius: 15, background: k < dots ? (lt > e && k % 7 === 0 ? C.gold : 'rgba(245,242,234,0.55)') : 'transparent'}} />
          ))}
        </div>
        <Abs y={1030}><Slam lt={lt} at={e}><Txt size={150} color={C.gold}>+11 bis 15 %</Txt><Txt size={80}>mehr Lebenszeit</Txt></Slam></Abs>
        <Quelle lt={lt} at={d * 0.4} y={1460}>Lee u. a., 2019 · PNAS</Quelle>
      </AbsoluteFill>
    );
  },
  // 8 Und jetzt zum Manifestieren: Gedankenwolke wächst, Funken
  ({lt}) => {
    const g = sp(lt, 0.05, {damping: 14, stiffness: 120, mass: 1});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={900} r={650} o={0.18} />
        <Gedankenwolke x={540} y={900} s={1.15 * g} />
        <Funken t={lt} x={540} y={900} r={460} o={g} />
        <Abs y={250}><Rise lt={lt} at={0.05}><Txt size={80} weight={700} color={C.dim}>Und jetzt zum</Txt></Rise></Abs>
        <Abs y={830}><Slam lt={lt} at={at(E.manifest, 8) - 0.1}><Txt size={118} serif color={C.gold}>Manifestieren.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 9 Job, Geld, Familie poppen in der Gedankenwolke auf
  ({lt}) => (
    <AbsoluteFill style={{background: C.bg}}>
      <Glow x={540} y={900} r={650} o={0.16} />
      <Gedankenwolke x={540} y={900} s={1.15} />
      <Funken t={lt + 3} x={540} y={900} r={460} o={0.5} />
      <Abs y={220}><Rise lt={lt} at={0.05}><Txt size={96}>Stell dir vor:</Txt></Rise></Abs>
      <Pop lt={lt} at={at(E.job, 9)}><Koffer x={300} y={820} s={1} /><Abs x={300} y={930} w={300}><Txt size={56} color={C.gold}>Job</Txt></Abs></Pop>
      <Pop lt={lt} at={at(E.geld, 9)}><Muenzen x={560} y={760} s={1} /><Abs x={560} y={900} w={300}><Txt size={56} color={C.gold}>Geld</Txt></Abs></Pop>
      <Pop lt={lt} at={at(E.familie, 9)}><Familie x={790} y={960} s={1} /><Abs x={790} y={980} w={320}><Txt size={56} color={C.gold}>Familie</Txt></Abs></Pop>
    </AbsoluteFill>
  ),
  // 10 Und dann jeden Schritt dahin: Stufen leuchten nacheinander, Figur steigt zur Wolke
  ({lt, d}) => {
    const steps = 6;
    const sx = (k: number) => 110 + k * 120;
    const sy = (k: number) => 1440 - k * 110;
    const p = lerp(lt, 0.15, d, 0, steps - 1, Easing.inOut(Easing.quad));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: 'scale(0.55) translate(330px, -560px)', transformOrigin: '50% 50%', opacity: 0.8}}>
          <Gedankenwolke x={540} y={900} s={1.15} />
          <Koffer x={300} y={820} /><Muenzen x={560} y={760} /><Familie x={790} y={960} />
        </AbsoluteFill>
        {Array.from({length: steps}).map((_, k) => {
          const on = p >= k - 0.3;
          return <div key={k} style={{position: 'absolute', left: sx(k), top: sy(k), width: 120, height: 1440 - sy(k) + 20,
            borderTop: `10px solid ${on ? C.gold : 'rgba(217,168,78,0.25)'}`, background: on ? 'rgba(217,168,78,0.12)' : 'transparent', boxShadow: on ? `0 -8px 30px rgba(217,168,78,0.35)` : 'none'}} />;
        })}
        <Fig x={sx(p) + 60} y={sy(p)} s={0.55} arm="walk" step={lt * 10} color={C.white} />
        <Abs y={250}><Rise lt={lt} at={0.05}><Txt size={96}>Und dann</Txt></Rise></Abs>
        <Abs y={370}><Slam lt={lt} at={at(E.schritt, 10) - 0.2}><Txt size={120} serif color={C.gold}>jeden Schritt.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 11 Studenten: nur die Note vorstellen gegen den Weg vorstellen
  ({lt, d}) => {
    const g = lerp(lt, d * 0.45, at(E.noten, 11) + 0.3, 0, 1, Easing.out(Easing.back(1.3)));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Abs y={190}><Rise lt={lt} at={0.05}><Txt size={96}>Studenten vor der Prüfung</Txt></Rise></Abs>
        <div style={{position: 'absolute', left: 540, top: 420, width: 4, height: 900, background: C.dim, opacity: 0.4}} />
        <Abs x={290} y={420} w={480}><Rise lt={lt} at={0.3}><Txt size={54} weight={700} color={C.dim}>stellen sich nur</Txt><Txt size={64} color={C.white}>die Note vor</Txt></Rise></Abs>
        <Abs x={790} y={420} w={480}><Rise lt={lt} at={0.55}><Txt size={54} weight={700} color={C.dim}>stellen sich</Txt><Txt size={64} color={C.gold}>den Weg vor</Txt></Rise></Abs>
        <Bubble x={290} y={700} text="1,0" color={C.white} size={80} s={1} />
        <Bubble x={790} y={700} text="Mo Di Mi Do" color={C.gold} size={54} s={1} />
        <Balken x={210} base={1300} h={180 * g} color="rgba(245,242,234,0.6)" label="" w={110} />
        <Balken x={370} base={1300} h={150 * g} color="rgba(245,242,234,0.6)" label="" w={110} />
        <Balken x={710} base={1300} h={330 * g} color={C.gold} label="" w={110} />
        <Balken x={870} base={1300} h={300 * g} color={C.gold} label="" w={110} />
        <Floor y={1300} />
        <Abs x={290} y={1320} w={480}><Txt size={44} weight={700} color={C.dim}>gelernt · Note</Txt></Abs>
        <Abs x={790} y={1320} w={480}><Rise lt={lt} at={at(E.noten, 11) - 0.2}><Txt size={40} weight={800} color={C.gold}>mehr gelernt · bessere Note</Txt></Rise></Abs>
        <Quelle lt={lt} at={d * 0.3} y={1440}>Pham & Taylor, 1999</Quelle>
      </AbsoluteFill>
    );
  },
  // 12 Gedanken sind Macht, wenn sie dir zeigen, was du morgen tust: Kopf leuchtet, Zettel "Morgen" wird abgehakt
  ({lt, d}) => {
    const m = at(E.morgen, 12);
    const tick = lerp(lt, m, m + 0.35, 0, 1, Easing.out(Easing.cubic));
    const pulse = 0.5 + 0.5 * Math.sin(lt * 5);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={820} r={420 + pulse * 40} o={0.25} />
        <svg style={{position: 'absolute', left: 340, top: 620, overflow: 'visible'}} width={400} height={400} viewBox="0 0 400 400">
          <circle cx={200} cy={200} r={170} fill="none" stroke={C.white} strokeWidth={14} />
          <path d="M215 70 L150 215 L210 215 L175 335 L270 175 L205 175 L245 70 Z" fill={C.gold} />
        </svg>
        <Abs y={210}><Slam lt={lt} at={at(E.macht, 12) - 0.35}><Txt size={120} serif color={C.gold}>Gedanken sind Macht,</Txt></Slam></Abs>
        <Abs y={1090}><Rise lt={lt} at={d * 0.4}>
          <div style={{background: '#F2EEE4', padding: '30px 50px', borderRadius: 18, transform: 'rotate(-3deg)', boxShadow: '0 30px 80px rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', gap: 30}}>
            <div style={{width: 74, height: 74, border: `8px solid ${C.bg}`, borderRadius: 12, position: 'relative'}}>
              <svg style={{position: 'absolute', left: -6, top: -20, overflow: 'visible'}} width={90} height={90}>
                <path d="M8 50 L34 76 L86 8" fill="none" stroke={C.red} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={140} strokeDashoffset={140 * (1 - tick)} />
              </svg>
            </div>
            <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: C.bg}}>Morgen: erster Schritt</div>
          </div>
        </Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 13 Glas halb voll heißt: Du gehst los, auch wenn's wackelt
  ({lt}) => {
    const w = at(E.wackelt, 13);
    const wob = lt > w - 0.2 ? Math.sin(lt * 18) * Math.exp(-(lt - w + 0.2) * 2.5) * 9 : Math.sin(lt * 3) * 1.5;
    const go = lerp(lt, at(E.los, 13) - 0.1, at(E.los, 13) + 1.6, 0, 1, Easing.inOut(Easing.quad));
    const lvl = 620 + Math.sin(lt * 4) * wob * 2;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Floor y={1440} />
        <svg style={{position: 'absolute', left: 290, top: 560, overflow: 'visible', transform: `rotate(${wob}deg)`, transformOrigin: '50% 100%'}} width={500} height={700} viewBox="0 0 500 700">
          <defs><clipPath id="glas"><path d="M60 20 L440 20 L390 680 L110 680 Z" /></clipPath></defs>
          <g clipPath="url(#glas)">
            <path d={`M0 ${lvl - 260} Q125 ${lvl - 260 - wob * 4} 250 ${lvl - 260} T500 ${lvl - 260} L500 700 L0 700 Z`} fill={C.gold} opacity={0.85} />
          </g>
          <path d="M60 20 L440 20 L390 680 L110 680 Z" fill="none" stroke={C.white} strokeWidth={14} strokeLinejoin="round" />
        </svg>
        <Fig x={180 + go * 820} y={1430} s={0.6} arm="walk" step={lt * 10} color={C.gold} o={go > 0 ? 1 : 0.0} />
        <Abs y={200}><Rise lt={lt} at={0.05}><Txt size={96}>Glas halb voll heißt:</Txt></Rise></Abs>
        <Abs y={340}><Slam lt={lt} at={at(E.los, 13) - 0.3}><Txt size={130} serif color={C.gold}>Du gehst los.</Txt></Slam></Abs>
        <Abs y={1460}><Rise lt={lt} at={w - 0.3}><Txt size={64} color={C.dim}>auch wenn's wackelt</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 14 Und wenn du nicht an dich glaubst, glaubt keiner an dich: Scheinwerfer, die Menge dreht sich weg
  ({lt, d}) => {
    const g = at(E.glaubt, 14);
    const away = lerp(lt, g - 0.1, g + 0.4);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <div style={{position: 'absolute', left: 240, top: 500, width: 600, height: 950, background: 'linear-gradient(180deg, rgba(245,242,234,0.0), rgba(245,242,234,0.10))', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)'}} />
        <Floor y={1440} />
        <Fig x={540} y={1430} s={0.85} arm="down" />
        {[110, 250, 830, 970].map((x, k) => <Fig key={k} x={x} y={1440} s={0.6} flip={(k < 2) !== (away > 0.5)} o={0.55 - away * 0.3} arm="cross" />)}
        <Abs y={210}><Rise lt={lt} at={0.05}><Txt size={86}>Wenn du nicht</Txt><Txt size={86}>an dich glaubst,</Txt></Rise></Abs>
        <Abs y={450}><Slam lt={lt} at={g - 0.2}><Txt size={92} serif color={C.red}>glaubt keiner an dich.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 15 Kommentarfrage: Quatsch oder funktioniert es bei dir?
  ({lt, d}) => (
    <AbsoluteFill style={{background: C.bg}}>
      <Funken t={lt} x={540} y={700} r={480} o={0.35} />
      <Abs y={300}><Slam lt={lt} at={0.05}><Txt size={140} serif color={C.gold}>Manifestieren:</Txt></Slam></Abs>
      <Abs x={290} y={640} w={480}><Pop lt={lt} at={at(E.quatsch, 15)}><div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 76, color: C.white, background: C.red, padding: '22px 40px', borderRadius: 24}}>Quatsch</div></Pop></Abs>
      <Abs x={790} y={640} w={480}><Pop lt={lt} at={at(E.funktioniert, 15)}><div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: C.bg, background: C.gold, padding: '26px 34px', borderRadius: 24}}>funktioniert</div></Pop></Abs>
      <Abs y={880}><Rise lt={lt} at={d * 0.55}>
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 56, color: C.white, border: `5px solid ${C.white}`, borderRadius: 40, padding: '18px 40px'}}>Schreib's in die Kommentare</div>
      </Rise></Abs>
    </AbsoluteFill>
  ),
  // 16 Schick das dem, der immer alles schlechtredet: goldener Papierflieger fliegt zum Schwarzseher
  ({lt, d}) => {
    const p = lerp(lt, 0.1, d * 0.85, 0, 1, Easing.inOut(Easing.quad));
    const x = interpolate(p, [0, 1], [150, 760]);
    const y = interpolate(p, [0, 0.5, 1], [1250, 880, 1000]);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={790} y={1150} r={380} color={C.red} o={0.15} />
        <Floor y={1440} />
        <Wolke x={790} y={880} s={0.9} t={lt} />
        <Fig x={790} y={1430} s={0.75} arm="cross" />
        <Bubble x={640} y={1060} text="Bringt nix." color={C.red} ink={C.white} size={44} o={1 - p * 0.7} />
        <svg style={{position: 'absolute', left: x - 70, top: y - 50, overflow: 'visible', transform: `rotate(${interpolate(p, [0, 0.5, 1], [-25, -5, 12])}deg)`}} width={140} height={100} viewBox="0 0 140 100">
          <path d="M0 50 L140 0 L95 100 L70 62 Z" fill={C.gold} />
          <path d="M140 0 L70 62" stroke={C.bg} strokeWidth={6} />
        </svg>
        <Abs y={220}><Rise lt={lt} at={0.05}><Txt size={110}>Schick das dem,</Txt></Rise></Abs>
        <Abs y={360}><Rise lt={lt} at={d * 0.3}><Txt size={86} color={C.red}>der alles schlechtredet.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 17 Dein Denkzettel: Zettel knallt ins Bild
  ({lt}) => {
    const p = sp(lt, 0.02, {damping: 12, stiffness: 200, mass: 0.8});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={900} r={600} o={0.2} />
        <div style={{position: 'absolute', left: 140, top: 560, width: 800, height: 640, background: '#F2EEE4', borderRadius: 10, border: `6px solid ${C.gold}`,
          transform: `rotate(${interpolate(p, [0, 1], [14, -4])}deg) scale(${interpolate(p, [0, 1], [2.2, 1])})`, boxShadow: '0 40px 120px rgba(0,0,0,0.8)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 78px, rgba(14,14,17,0.12) 78px 82px)'}}>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 130, color: C.bg}}>Dein</div>
          <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 128, color: C.red, letterSpacing: 2}}>DENKZETTEL</div>
        </div>
      </AbsoluteFill>
    );
  },
  // 18 Halt deine Fresse und stell dir vor, wie es klappt. Wolke wird Sonne, am Ende zurück zu Frame 1 (Loop).
  ({lt, d}) => {
    const zt = at(E.fresse2, 18) + 0.25;
    const zip = lerp(lt, zt, zt + 0.3, 0, 1, Easing.out(Easing.cubic));
    const sun = lerp(lt, at(E.klappt, 18) - 0.6, at(E.klappt, 18) + 0.1);
    const back = lerp(lt, d - 0.5, d - 0.03);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{transform: `scale(${1 + (1 - back) * 0.04})`, transformOrigin: '50% 60%'}}>
          <Kopf t={lt} zip={back > 0.5 ? 0 : zip} sun={sun * (1 - back)} spr={back} />
        </AbsoluteFill>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0.85) 0%, rgba(14,14,17,0) 30%)'}} />
        <div style={{opacity: 1 - back}}>
          <Abs y={150}><Txt size={150} weight={900} style={{letterSpacing: -4}}>HALT DEINE</Txt><Txt size={150} weight={900} color={C.red} style={{letterSpacing: -4}}>FRESSE</Txt></Abs>
          <Abs y={1470}><Rise lt={lt} at={at(E.klappt, 18) - 0.9}><Txt size={86} serif color={C.gold}>und stell dir vor,</Txt><Txt size={86} serif color={C.gold}>wie es klappt.</Txt></Rise></Abs>
        </div>
        <HookText o={back} />
      </AbsoluteFill>
    );
  },
];

// ---------- Übergänge: neun Arten, nie zweimal hintereinander gleich ----------
type Tr = 'cut' | 'zoom' | 'whip' | 'glitch' | 'iris' | 'punch' | 'drop' | 'spin' | 'slide' | 'flash';
const TRANS: Tr[] = ['cut', 'zoom', 'whip', 'glitch', 'iris', 'punch', 'drop', 'zoom', 'spin', 'iris', 'whip', 'slide', 'zoom', 'glitch', 'drop', 'punch', 'whip', 'flash', 'zoom'];
// Brennpunkt im Bild der alten Szene, durch den die Kamera in die neue fliegt (zoom) oder aus dem sie aufgeht (iris)
const FOCUS: [number, number][] = [[540, 960], [540, 1180], [540, 960], [540, 960], [540, 1000], [540, 960], [540, 960], [400, 1050],
  [540, 960], [540, 900], [540, 960], [540, 960], [790, 700], [540, 960], [540, 960], [540, 960], [540, 960], [540, 960], [540, 880]];

const Layer: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <AbsoluteFill style={{background: C.bg, ...style}}>{children}</AbsoluteFill>
);

// Untertitel: ganze Zeile, gesprochenes Wort in Gold
const Captions: React.FC<{t: number}> = ({t}) => {
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.15 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.15));
  if (li <= 0 || li >= 17 || t > SEGS[li].end + 0.5) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1610, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 20px'}}>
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

export const Optimist: React.FC = () => {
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
      // Durchflug: die alte Szene rast auf den Brennpunkt zu, ein Lichtblitz verdeckt den Wechsel, die neue kommt von leicht klein nach vorn
      const so = Math.exp(Math.log(6) * Easing.in(Easing.cubic)(p));
      const si = interpolate(p, [0.35, 1], [0.72, 1], {...clamp, easing: Easing.out(Easing.cubic)});
      const burst = interpolate(p, [0.25, 0.45, 0.75], [0, 1, 0], clamp);
      body = (
        <>
          <Layer style={{transform: `scale(${so})`, transformOrigin: `${fx}px ${fy}px`, filter: `blur(${p * 16}px)`}}>{prev}</Layer>
          <Layer style={{transform: `scale(${si})`, transformOrigin: `${fx}px ${fy}px`, filter: `blur(${interpolate(p, [0.35, 1], [14, 0], clamp)}px)`, opacity: interpolate(p, [0.35, 0.55], [0, 1], clamp)}}>{cur}</Layer>
          <AbsoluteFill style={{background: `radial-gradient(circle at ${fx}px ${fy}px, rgba(255,240,205,${burst}) 0%, rgba(217,168,78,${burst * 0.7}) 35%, rgba(14,14,17,0) 75%)`}} />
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
      body = <Layer style={{transform: `rotate(${(1 - e) * -16}deg) scale(${1 + (1 - e) * 0.6})`, filter: `blur(${(1 - e) * 22}px)`}}>{cur}</Layer>;
    } else if (kind === 'glitch') {
      const j = lt < 0.2 ? (Math.floor(lt * 60) % 2 ? 26 : -20) : 0;
      body = (
        <Layer style={{transform: `translateX(${j}px)`,
          filter: lt < 0.22 ? `drop-shadow(16px 0 0 rgba(208,69,58,0.85)) drop-shadow(-16px 0 0 rgba(217,168,78,0.85))` : undefined}}>{cur}</Layer>
      );
    }
  }
  const flash = Math.max(
    kind === 'flash' && t >= FROM[i] ? Math.exp(-lt * 9) : 0,
    t >= E.aha ? Math.exp(-(t - E.aha) * 8) * 0.8 : 0,
    t >= E.macht ? Math.exp(-(t - E.macht) * 10) * 0.35 : 0,
  );
  const capT = i === SEGS.length - 1 && t > END - 0.25 ? 0 : t;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Audio src={staticFile('ep-optimist/mix.wav')} />
      <AbsoluteFill style={{transform: `translate(${cam.x}px, ${cam.y}px) rotate(${cam.r}deg) scale(${1.03 * cam.s})`}}>
        {body}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: C.white, opacity: flash * 0.85, pointerEvents: 'none'}} />
      <Captions t={capT} />
    </AbsoluteFill>
  );
};
