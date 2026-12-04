import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {noise2D} from '@remotion/noise';
import {Backdrop} from './components/Backdrop';
import {Captions} from './components/Captions';
import {Stick} from './components/Stick';
import {C, F, Word} from './theme';
import tl from '../public/ep-mitlaeufer/timeline.json';

const E = tl.ev as Record<string, number>;
const WORDS = tl.words as Word[];
export const MITLAEUFER_DURATION = Math.ceil(tl.duration * 30);

// Untertitel-Gruppen je Sprechabschnitt, Schlüsselwörter golden
const ACCENT = new Set(['Seite', 'eigenen', 'dafür.', 'Mitläufer.', 'Inhalt']);
const RED = new Set(['dagegen.', 'anderen:', 'Egal,']);
const GROUPS: Word[][] = (tl.segs as [number, number, string][]).flatMap(([a, b]) => {
  const ws = WORDS.filter((w) => w.start >= a - 0.01 && w.end <= b + 0.01).map((w) => ({...w, accent: ACCENT.has(w.text)}));
  const out: Word[][] = [];
  for (let i = 0; i < ws.length; i += 4) out.push(ws.slice(i, i + 4));
  return out;
});

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {f, fps, t: f / fps, fr: (s: number) => Math.round(s * fps)};
};
const useSp = () => {
  const {f, fps} = useT();
  return (atSec: number, cfg: Parameters<typeof spring>[0]['config'] = {damping: 14, stiffness: 160}, dur?: number) =>
    spring({frame: f - Math.round(atSec * fps), fps, config: cfg, durationInFrames: dur});
};

// Kamerawackler bei Treffern
const IMPACTS = [0, E.buttons, E.egal, E.unddu, E.stamp];
const useShake = () => {
  const {t, f} = useT();
  let amp = 0;
  for (const i of IMPACTS) {
    const d = t - i;
    if (d >= 0 && d < 0.5) amp += (i === E.stamp ? 34 : 20) * Math.exp(-d * 9);
  }
  return {x: noise2D('sx', f / 1.3, 0) * amp, y: noise2D('sy', 0, f / 1.3) * amp, r: noise2D('sr', f / 2, 1) * amp * 0.03};
};

const Slam: React.FC<{text: string; at: number; size: number; color?: string; serif?: boolean; from?: number; style?: React.CSSProperties}> = ({
  text, at, size, color = C.white, serif, from = 2.2, style,
}) => {
  const sp = useSp();
  const p = sp(at, {damping: 13, stiffness: 210, mass: 0.8});
  const {t} = useT();
  if (t < at - 0.02) return null;
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: serif ? F.serif : F.sans,
        fontStyle: serif ? 'italic' : 'normal',
        fontWeight: serif ? 700 : 900,
        fontSize: size,
        letterSpacing: serif ? 0 : -size * 0.04,
        lineHeight: 1,
        color,
        transform: `scale(${interpolate(p, [0, 1], [from, 1])})`,
        opacity: interpolate(p, [0, 0.35], [0, 1], clamp),
        filter: `blur(${Math.max(0, (1 - p) * 16)}px)`,
        textShadow: `0 0 ${40 * p}px ${color === C.white ? 'rgba(245,242,234,0.25)' : color + '88'}`,
        ...style,
      }}
    >
      {text}
    </span>
  );
};

// ---------- Szene A: Frage und Festlegen ----------
const Choice: React.FC<{label: string; color: string; side: -1 | 1; at: number; litPhase: number}> = ({label, color, side, at, litPhase}) => {
  const sp = useSp();
  const p = sp(at + (side === 1 ? 0.06 : 0), {damping: 12, stiffness: 190});
  const lit = 0.35 + 0.65 * Math.max(0, Math.sin(litPhase));
  return (
    <div
      style={{
        width: 400,
        height: 210,
        borderRadius: 34,
        border: `5px solid ${color}`,
        background: `linear-gradient(180deg, ${color}${Math.round(lit * 70).toString(16).padStart(2, '0')}, ${color}10)`,
        boxShadow: `0 0 ${60 * lit}px ${color}${Math.round(lit * 150).toString(16).padStart(2, '0')}, inset 0 0 40px rgba(0,0,0,0.4)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: F.sans,
        fontWeight: 900,
        fontSize: 72,
        letterSpacing: -2,
        color: C.white,
        transform: `translateX(${(1 - p) * side * 700}px) rotate(${(1 - p) * side * 12}deg)`,
      }}
    >
      {label}
    </div>
  );
};

const Countdown: React.FC<{from: number; to: number}> = ({from, to}) => {
  const {t} = useT();
  const sp = useSp();
  if (t < from - 0.1 || t > to + 0.3) return null;
  const p = interpolate(t, [from, to], [0, 1], clamp);
  const n = Math.max(1, 3 - Math.floor(p * 3));
  const step = from + Math.floor(p * 3) * ((to - from) / 3);
  const tick = sp(step, {damping: 9, stiffness: 260});
  const appear = sp(from - 0.1);
  const out = interpolate(t, [to, to + 0.25], [1, 0], clamp);
  const r = 118, circ = 2 * Math.PI * r;
  return (
    <div style={{position: 'relative', width: 290, height: 290, opacity: appear * out, transform: `scale(${0.6 + 0.4 * appear})`}}>
      <svg width={290} height={290} style={{position: 'absolute', transform: 'rotate(-90deg)'}}>
        <circle cx={145} cy={145} r={r} stroke="rgba(245,242,234,0.12)" strokeWidth={14} fill="none" />
        <circle cx={145} cy={145} r={r} stroke={C.gold} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={circ}
          strokeDashoffset={circ * p} style={{filter: `drop-shadow(0 0 16px ${C.gold})`}} />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans,
        fontWeight: 900, fontSize: 150, color: C.white, transform: `scale(${0.75 + tick * 0.25})`}}>{n}</div>
    </div>
  );
};

const SceneA: React.FC = () => {
  const {t} = useT();
  const sp = useSp();
  const up = sp(E.buttons - 0.1, {damping: 18, stiffness: 120});
  const beat = ((t - E.buttons) * 92) / 60;
  const sub = WORDS.slice(2, 7);
  const merkIn = sp(E.merk);
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: interpolate(up, [0, 1], [560, 300]), width: '100%', textAlign: 'center',
        transform: `scale(${interpolate(up, [0, 1], [1, 0.72])})`}}>
        <div><Slam text="Bürgergeld" at={WORDS[0].start} size={150} /></div>
        <div style={{marginTop: 6}}><Slam text="kürzen?" at={WORDS[1].start} size={170} color={C.red} serif from={2.8} /></div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 16, marginTop: 34, flexWrap: 'wrap', padding: '0 120px'}}>
          {sub.map((w, i) => {
            const p = sp(w.start, {damping: 16, stiffness: 200});
            return (
              <span key={i} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, color: C.white, opacity: p * 0.8,
                transform: `translateY(${(1 - p) * 30}px)`, display: 'inline-block'}}>
                {w.text.replace('?', '')}
              </span>
            );
          })}
        </div>
      </div>
      {t >= E.buttons - 0.1 && (
        <div style={{position: 'absolute', top: 820, display: 'flex', gap: 40}}>
          <Choice label="DAFÜR" color={C.gold} side={-1} at={E.buttons} litPhase={beat * Math.PI} />
          <Choice label="DAGEGEN" color={C.red} side={1} at={E.buttons} litPhase={beat * Math.PI + Math.PI / 2} />
        </div>
      )}
      <div style={{position: 'absolute', top: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Countdown from={E.merk + 0.3} to={E.countEnd} />
      </div>
      {t >= E.merk && (
        <div style={{position: 'absolute', top: 1400, fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 92,
          color: C.gold, opacity: merkIn, transform: `translateY(${(1 - merkIn) * 40}px)`}}>Merk's dir.</div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Szene B: Experiment ----------
const Paper: React.FC<{tag?: string; tagColor?: string; tagAt?: number; mark?: 'yes' | 'no'; markAt?: number; scramble: number}> = ({
  tag, tagColor = C.gold, tagAt = 0, mark, markAt = 0, scramble,
}) => {
  const {f} = useT();
  const sp = useSp();
  const tg = sp(tagAt, {damping: 8, stiffness: 120});
  const mk = sp(markAt, {damping: 200}, 14);
  const markPath = mark === 'yes' ? 'M 70 190 L 150 270 L 300 90' : 'M 90 90 L 280 280 M 280 90 L 90 280';
  const ev = evolvePath(mk, markPath);
  const lines = [0.92, 0.78, 0.86, 0.6, 0.82, 0.7, 0.9, 0.5];
  return (
    <div style={{position: 'relative', width: 380, height: 500}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(170deg, #F5F2EA, #DCD6C8)',
        boxShadow: '0 50px 90px rgba(0,0,0,0.6)', padding: '46px 40px', overflow: 'hidden'}}>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 34, color: C.bg, letterSpacing: 4}}>VORSCHLAG</div>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 25, color: '#3a3a40', marginTop: 10, lineHeight: 1.25}}>
          Bürgergeld kürzen bei Ablehnung eines Jobs
        </div>
        {lines.map((w, i) => {
          const jx = scramble * noise2D('px' + i, f / 3, i) * 120;
          return (
            <div key={i} style={{height: 14, width: `${w * 100}%`, background: scramble > 0.1 && i % 2 ? C.red : '#9b968a', opacity: 0.55,
              borderRadius: 7, marginTop: 20, transform: `translateX(${jx}px) skewX(${scramble * noise2D('k' + i, f / 4, 3) * 30}deg)`,
              filter: `blur(${scramble * 3}px)`}} />
          );
        })}
      </div>
      {mark && (
        <svg viewBox="0 0 380 380" style={{position: 'absolute', left: 0, top: 70, width: 380, overflow: 'visible'}}>
          <path d={markPath} fill="none" stroke={mark === 'yes' ? C.gold : C.red} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round"
            {...ev} style={{filter: `drop-shadow(0 0 18px ${mark === 'yes' ? C.gold : C.red})`}} />
        </svg>
      )}
      {tag && (
        <div style={{position: 'absolute', top: -58, left: '50%', transformOrigin: '50% -40px',
          transform: `translateX(-50%) rotate(${(1 - tg) * 40}deg) scale(${tg})`, opacity: Math.min(1, tg * 2),
          background: tagColor, color: C.bg, fontFamily: F.sans, fontWeight: 900, fontSize: 34, letterSpacing: 2,
          padding: '12px 22px', borderRadius: 12, whiteSpace: 'nowrap', boxShadow: `0 0 30px ${tagColor}88`}}>{tag}</div>
      )}
    </div>
  );
};

const SceneB: React.FC = () => {
  const {t, f, fr} = useT();
  const sp = useSp();
  const flip = sp(E.paper, {damping: 15, stiffness: 90});
  const split = sp(E.dup, {damping: 16, stiffness: 110});
  const scramble = interpolate(t, [E.egal - 0.05, E.egal + 0.25, E.sagten - 0.3, E.sagten], [0, 1, 1, 0.25], clamp);
  // Kamera: Zoom auf linke Figur bei "sagten", Rückzug bei "Mitläufer"
  const zIn = sp(E.sagten - 0.1, {damping: 20, stiffness: 70});
  const zOut = sp(E.crowd - 0.15, {damping: 22, stiffness: 90});
  const zoom = interpolate(zIn, [0, 1], [1, 1.9]) * interpolate(zOut, [0, 1], [1, 0.42]);
  const camX = interpolate(zIn, [0, 1], [0, 420]) * (1 - zOut);
  const camY = interpolate(zIn, [0, 1], [0, -380]) * (1 - zOut);
  const egal = sp(E.egal, {damping: 11, stiffness: 230});
  const egalOut = interpolate(t, [E.sagten - 0.3, E.sagten], [1, 0], clamp);
  const bubble = sp(E.bubble - 0.05, {damping: 12, stiffness: 180});
  const bubbleText = 'Mich hat nur der Inhalt überzeugt.';
  const typed = Math.floor(interpolate(t, [E.bubble, E.bubble + 1.6], [0, bubbleText.length], clamp));
  const crowdIn = sp(E.crowd, {damping: 20, stiffness: 80});
  const march = (t - E.crowd) * 9;
  const arrow = sp(E.crowd + 0.6, {damping: 200}, 16);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(${camX}px, ${camY}px) scale(${zoom})`, transformOrigin: '50% 45%'}}>
        {/* Papiere */}
        <div style={{position: 'absolute', top: 360, left: 0, width: '100%', display: 'flex', justifyContent: 'center',
          perspective: 1400, opacity: (1 - crowdIn) * interpolate(zIn, [0, 1], [1, 0])}}>
          <div style={{transform: `translateX(${-split * 220}px) rotateX(${(1 - flip) * 75}deg) scale(${interpolate(split, [0, 1], [1, 0.82])})`,
            opacity: flip, position: 'absolute'}}>
            <Paper tag={t >= E.tags ? 'EIGENE SEITE' : undefined} tagColor={C.gold} tagAt={E.tags} mark={t >= E.yes ? 'yes' : undefined}
              markAt={E.yes} scramble={scramble} />
          </div>
          <div style={{transform: `translateX(${split * 220}px) rotateX(${(1 - flip) * 75}deg) scale(${interpolate(split, [0, 1], [1, 0.82])})`,
            opacity: split, position: 'absolute'}}>
            <Paper tag={t >= E.tags + 0.25 ? 'ANDERE SEITE' : undefined} tagColor={C.red} tagAt={E.tags + 0.25} mark={t >= E.no ? 'no' : undefined}
              markAt={E.no} scramble={scramble} />
          </div>
        </div>
        {/* Figuren unter den Papieren */}
        {t >= E.dup && (
          <div style={{position: 'absolute', top: 900, width: '100%', display: 'flex', justifyContent: 'center', gap: 190, opacity: 1 - crowdIn}}>
            <div style={{position: 'relative'}}>
              <Stick drawAt={fr(E.dup + 0.15)} color={C.gold} size={250} pose={t >= E.bubble ? 'smug' : 'yes'} poseAt={fr(t >= E.bubble ? E.bubble : E.yes)} glow={t >= E.yes} />
              {false && (
                <div style={{position: 'absolute', left: 150, top: -150, width: 420, transform: `scale(${bubble})`, transformOrigin: '0% 100%',
                  background: C.white, color: C.bg, borderRadius: 30, padding: '22px 26px', fontFamily: F.sans, fontWeight: 800, fontSize: 40,
                  lineHeight: 1.15, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
                  {bubbleText.slice(0, typed)}
                  <span style={{opacity: f % 16 < 8 ? 1 : 0}}>|</span>
                </div>
              )}
            </div>
            <div style={{opacity: interpolate(zIn, [0, 1], [1, 0.15])}}>
              <Stick drawAt={fr(E.dup + 0.3)} color={C.red} size={250} pose={t >= E.no ? 'no' : 'neutral'} poseAt={fr(E.no)} glow={t >= E.no} />
            </div>
          </div>
        )}
      </AbsoluteFill>

      {t >= E.bubble - 0.1 && t < E.crowd + 0.1 && (
        <div style={{position: 'absolute', top: 400, left: 110, width: 860, transform: `scale(${bubble}) rotate(${(1 - bubble) * -6}deg)`,
          transformOrigin: '30% 100%', opacity: interpolate(zOut, [0, 0.5], [1, 0], clamp), background: C.white, color: C.bg, borderRadius: 40,
          padding: '34px 44px', fontFamily: F.sans, fontWeight: 800, fontSize: 70, lineHeight: 1.12, boxShadow: '0 40px 80px rgba(0,0,0,0.6)'}}>
          {bubbleText.slice(0, typed)}
          <span style={{opacity: f % 16 < 8 ? 1 : 0}}>|</span>
          <div style={{position: 'absolute', left: 230, bottom: -46, width: 0, height: 0, borderLeft: '30px solid transparent',
            borderRight: '30px solid transparent', borderTop: `50px solid ${C.white}`}} />
        </div>
      )}

      {/* EGAL */}
      {t >= E.egal - 0.02 && egalOut > 0 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: egalOut}}>
          <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 300, letterSpacing: -14, color: C.white,
            transform: `scale(${interpolate(egal, [0, 1], [3, 1])}) rotate(-6deg)`, opacity: Math.min(1, egal * 3),
            textShadow: `-8px 0 0 ${C.red}, 8px 0 0 rgba(80,160,255,0.6), 0 0 60px rgba(0,0,0,0.9)`}}>EGAL.</div>
        </AbsoluteFill>
      )}

      {/* Mitläufer-Reihe */}
      {t >= E.crowd - 0.1 && (
        <AbsoluteFill style={{opacity: crowdIn}}>
          <div style={{position: 'absolute', top: 700, left: 0, width: '100%', height: 640, overflow: 'hidden'}}>
            {Array.from({length: 11}).map((_, i) => {
              const spacing = 200;
              const x = ((i * spacing - march * 6) % (11 * spacing) + 11 * spacing) % (11 * spacing) - 300;
              const isMe = i === 5;
              return (
                <div key={i} style={{position: 'absolute', left: x, top: isMe ? 0 : 50, opacity: isMe ? 1 : 0.45}}>
                  <Stick drawAt={-100} color={isMe ? C.gold : C.white} size={isMe ? 280 : 230} pose="walk" walkPhase={march + (isMe ? 0 : 0)} glow={isMe} />
                </div>
              );
            })}
          </div>
          <div style={{position: 'absolute', top: 420, width: '100%', textAlign: 'center'}}>
            <Slam text="Mitläufer?" at={E.crowd + 0.55} size={130} color={C.gold} serif />
          </div>
        </AbsoluteFill>
      )}
      {t >= E.crowd + 0.6 && (
        <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
          <path d="M 640 600 C 780 650, 730 720, 610 745" fill="none" stroke={C.gold} strokeWidth={9} strokeLinecap="round" {...evolvePath(arrow, 'M 640 600 C 780 650, 730 720, 610 745')} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

// ---------- Szene C: Konfrontation ----------
const SceneC: React.FC = () => {
  const {t} = useT();
  const sp = useSp();
  const push = interpolate(t, [E.unddu, E.q1], [1, 1.12], {...clamp, easing: Easing.out(Easing.cubic)});
  const beat = 1 + 0.03 * Math.max(0, Math.sin(((t - E.unddu) * 92) / 60 * Math.PI * 2)) ** 8;
  const unddu = sp(E.unddu, {damping: 200}, 10);
  const uOut = sp(E.q1 - 0.1, {damping: 200}, 10);
  const q1 = sp(E.q1);
  const q2 = sp(E.q2);
  const q2up = sp(E.q3 - 0.05, {damping: 20, stiffness: 120});
  const beam = sp(E.q3 + 0.2, {damping: 200}, 14);
  const meinung = WORDS.find((w) => w.text === 'Meinung' && w.start > E.q3)?.start ?? E.q3;
  const seite = WORDS.find((w) => w.text === 'Seite?' && w.start > E.q3)?.start ?? E.q3 + 1;
  const tilt = interpolate(t, [seite, seite + 0.6], [0, 14], {...clamp, easing: Easing.out(Easing.back(2))});
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      {t < E.q1 + 0.3 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: 1 - uOut}}>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 230, color: C.white,
            transform: `scale(${push * beat * interpolate(unddu, [0, 1], [1.4, 1])})`, opacity: unddu, filter: `blur(${(1 - unddu) * 20}px)`}}>
            Und du?
          </div>
        </AbsoluteFill>
      )}
      {t >= E.q1 - 0.05 && (
        <div style={{position: 'absolute', top: interpolate(q2up, [0, 1], [520, 300]), width: '100%', textAlign: 'center',
          transform: `scale(${interpolate(q2up, [0, 1], [1, 0.62])})`}}>
          <div style={{opacity: interpolate(q2, [0, 1], [1, 0.35]) * q1, transform: `translateY(${(1 - q1) * 60}px)`}}>
            <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 70, color: C.white}}>Prüfst du,</div>
            <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 150, color: C.gold, letterSpacing: -5, lineHeight: 1.05}}>WAS</div>
            <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 70, color: C.white}}>gesagt wird?</div>
          </div>
          {t >= E.q2 - 0.05 && (
            <div style={{marginTop: 70, opacity: q2, transform: `scale(${interpolate(q2, [0, 1], [1.6, 1])})`}}>
              <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 70, color: C.white}}>Oder</div>
              <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 190, color: C.red, letterSpacing: -6, lineHeight: 1.0,
                textShadow: `0 0 50px ${C.red}88`}}>WER</div>
              <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 70, color: C.white}}>es sagt?</div>
            </div>
          )}
        </div>
      )}
      {t >= E.q3 && (
        <div style={{position: 'absolute', top: 1080, width: 860, height: 420, opacity: beam}}>
          <svg viewBox="0 0 860 420" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <path d="M 430 250 L 380 400 L 480 400 Z" fill="rgba(245,242,234,0.25)" />
          </svg>
          <div style={{position: 'absolute', left: 0, top: 210, width: 860, height: 12, background: C.white, borderRadius: 6,
            transform: `rotate(${tilt}deg) scaleX(${beam})`, transformOrigin: '50% 50%'}}>
            {[
              {txt: 'MEINUNG', x: 40, at: meinung, col: C.gold},
              {txt: 'SEITE', x: 600, at: seite, col: C.red},
            ].map((b) => {
              const p = sp(b.at, {damping: 12, stiffness: 200});
              return (
                <div key={b.txt} style={{position: 'absolute', left: b.x, bottom: 18, width: 220, textAlign: 'center', fontFamily: F.sans,
                  fontWeight: 900, fontSize: b.txt === 'SEITE' ? 76 : 62, color: b.col, opacity: p, transform: `translateY(${(1 - p) * -120}px) rotate(${-tilt}deg)`,
                  textShadow: `0 0 30px ${b.col}88`}}>{b.txt}</div>
              );
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Szene D: Pointe und Stempel ----------
const SceneD: React.FC = () => {
  const {t} = useT();
  const sp = useSp();
  const ws = WORDS.filter((w) => w.start >= E.dachtest - 0.05 && w.start < E.stamp - 0.05);
  const st = sp(E.stamp, {damping: 10, stiffness: 260, mass: 0.9});
  const dim = interpolate(t, [E.stamp, E.stamp + 0.2], [1, 0.12], clamp);
  const flash = interpolate(t, [E.stamp, E.stamp + 0.04, E.stamp + 0.3], [0, 0.85, 0], clamp);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 28px', padding: '0 110px', opacity: dim, marginTop: -160}}>
        {ws.map((w, i) => {
          const p = sp(w.start, {damping: 15, stiffness: 170});
          const key = w.text.startsWith('selbst');
          return (
            <span key={i} style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: key ? 150 : 110, color: key ? C.gold : C.white,
              opacity: p, transform: `translateY(${(1 - p) * 50}px)`, filter: `blur(${(1 - p) * 12}px)`, lineHeight: 1.15, display: 'inline-block'}}>
              {w.text}
            </span>
          );
        })}
      </div>
      {t >= E.stamp - 0.02 && (
        <div style={{position: 'absolute', top: 760, transform: `scale(${interpolate(st, [0, 1], [3.2, 1])}) rotate(-9deg)`, opacity: Math.min(1, st * 4),
          border: `14px solid ${C.red}`, borderRadius: 24, padding: '14px 40px', color: C.red, fontFamily: F.sans, fontWeight: 900, fontSize: 150,
          letterSpacing: 4, boxShadow: `0 0 80px ${C.red}66, inset 0 0 40px ${C.red}44`, textShadow: `0 0 40px ${C.red}88`,
          maskImage: 'radial-gradient(circle at 30% 40%, black 60%, rgba(0,0,0,0.75) 100%)'}}>
          ERTAPPT
        </div>
      )}
      <AbsoluteFill style={{background: C.white, opacity: flash, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

// Loop-Schluss: zurück zur Frage
const LoopEnd: React.FC = () => {
  const sp = useSp();
  const {t} = useT();
  const at = E.end - 0.75;
  if (t < at) return null;
  const p = sp(at, {damping: 200}, 6);
  return (
    <AbsoluteFill style={{background: C.bg, opacity: p, justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 96, color: C.white, textAlign: 'center', lineHeight: 1.1}}>
        Dafür oder<br /><span style={{color: C.red}}>dagegen?</span>
      </div>
      <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 64, color: C.gold, marginTop: 40}}>Diesmal ehrlich.</div>
    </AbsoluteFill>
  );
};

// Szenenwechsel mit Zoom-Unschärfe
const Phase: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const {t} = useT();
  if (t < from - 0.2 || t > to + 0.2) return null;
  const inP = interpolate(t, [from - 0.2, from + 0.12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const outP = interpolate(t, [to - 0.12, to + 0.2], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  return (
    <AbsoluteFill style={{opacity: Math.min(inP, 1 - outP), transform: `scale(${interpolate(inP, [0, 1], [0.86, 1]) * interpolate(outP, [0, 1], [1, 1.35])})`,
      filter: `blur(${(1 - inP) * 24 + outP * 28}px)`}}>
      {children}
    </AbsoluteFill>
  );
};

export const Mitlaeufer: React.FC = () => {
  const {t, f} = useT();
  const sh = useShake();
  const inC = t >= E.unddu && t < E.dachtest;
  const glow = inC ? 0.25 : t >= E.dachtest ? 0.7 : 1;
  const drift = interpolate(f, [0, MITLAEUFER_DURATION], [1, 1.05]);
  const showCaps = t >= E.paper - 0.05 && t < E.unddu - 0.05 && !(t >= E.bubble - 0.1 && t < E.crowd - 0.05);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Audio src={staticFile('ep-mitlaeufer/mix.wav')} />
      <Backdrop glow={glow} />
      <AbsoluteFill style={{transform: `translate(${sh.x}px, ${sh.y}px) rotate(${sh.r}deg) scale(${drift})`}}>
        <Phase from={0} to={E.paper}><SceneA /></Phase>
        <Phase from={E.paper} to={E.unddu}><SceneB /></Phase>
        <Phase from={E.unddu} to={E.dachtest}><SceneC /></Phase>
        <Phase from={E.dachtest} to={E.end + 1}><SceneD /></Phase>
      </AbsoluteFill>
      {showCaps && <Captions words={WORDS} groups={GROUPS} bottom={470} hold={0.6} />}
      {/* Signatur und Kennzeichnung, außerhalb der TikTok-Bedienelemente */}
      <div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700,
        fontSize: 46, color: C.gold, opacity: t < E.stamp ? 0.9 : 0}}>Rate mal</div>
      {t >= E.dup && t < E.unddu && (
        <div style={{position: 'absolute', top: 214, width: '100%', textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 24,
          letterSpacing: 5, color: C.dim}}>FIGUREN AUSGEDACHT</div>
      )}
      <LoopEnd />
    </AbsoluteFill>
  );
};
