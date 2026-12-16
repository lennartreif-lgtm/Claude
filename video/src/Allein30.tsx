import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, Easing, random, interpolate} from 'remotion';
import {noise2D} from '@remotion/noise';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {LightLeak} from '@remotion/light-leaks';
import {C, F} from './theme';
import {lerp, sp, Txt, Abs, Slam, Rise, Pop, Reveal, Glow, Layer, Notiz, Fig, Bubble, BoilDefs, Doodle, Rough, SeriesBadge, Maskottchen, Phone, Marker, clamp} from './components/Kit';
import {HookText, Scrubber} from './Doom';
import tl from '../public/ep-allein/timeline.json';

// Paket 30 "Einsamkeit", Psycho-Falle #3 (16.12.2026). Wunsch des Nutzers: "perfekt entspannt", ein Zuschauer soll denken
// "wow, wie toll ist das geschnitten". Darum: eine ruhige Nachtwelt, weiche Übergänge, wenige Schläge (nur "Fresse", "feige", "null"),
// und Anschlussschnitte, bei denen ein Ding im Bild zum nächsten wird:
//   "300" Kontakte -> die Uhr "3:00" auf dem Sperrbildschirm, das Handy -> ein Fenster im Haus, die "0" am Ende -> zurück in den Anfang.
// Belege: Holt-Lunstad, Smith & Layton 2010 (PLoS Medicine), Warum als Erklärungsmodell nach Cacioppo & Hawkley 2009.
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const ALLEIN30_DURATION = Math.round(END * 30);

const SCENE_LINE = [0, 2, 3, 6, 8, 10, 13, 16];
const LEADS = [0, 0.3, 0.28, 0.4, 0.32, 0.04, 0.3, 0.32];
const FROM = SCENE_LINE.map((l, i) => (i === 0 ? 0 : SEGS[l].start - LEADS[i]));
const TO = FROM.map((_, i) => (i < FROM.length - 1 ? FROM[i + 1] : END));
const sceneAt = (t: number) => FROM.reduce((k, v, i) => (t >= v ? i : k), 0);
const at = (key: number, scene: number) => key - FROM[scene];
const ease = Easing.inOut(Easing.cubic);
const soft = Easing.out(Easing.cubic);

type SceneFC = React.FC<{lt: number; d: number; f: number}>;

// ---------- Nachtwelt: tiefes Blau, langsam treibende Sterne, ein warmer Lichtkegel ----------
const Night: React.FC<{lt: number; glow?: number; stars?: number}> = ({lt, glow = 1, stars = 1}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 80% at 50% 30%, #171B2A 0%, #101219 55%, #0B0B0E 100%)'}}>
    {stars > 0 && Array.from({length: 46}).map((_, k) => {
      const x = random(`sx${k}`) * 1080, y = random(`sy${k}`) * 1300;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(lt * (0.6 + random(`st${k}`)) + k));
      return <div key={k} style={{position: 'absolute', left: x + lt * 6 * (0.5 + random(`sv${k}`)), top: y, width: 4, height: 4, borderRadius: 2, background: C.white, opacity: 0.4 * tw * stars}} />;
    })}
    <Glow x={540} y={1250} r={700} color="#3A4C7A" o={0.18 * glow} />
  </AbsoluteFill>
);
// Lichtkegel von oben auf eine Stelle am Boden
const Spot: React.FC<{x: number; y: number; w?: number; o?: number}> = ({x, y, w = 420, o = 1}) => (
  <>
    <div style={{position: 'absolute', left: x - w, top: -100, width: 2 * w, height: y + 100, opacity: 0.22 * o,
      background: 'linear-gradient(180deg, rgba(255,226,160,0) 0%, rgba(255,226,160,0.55) 100%)', clipPath: `polygon(${50 - 9}% 0, ${50 + 9}% 0, 100% 100%, 0 100%)`}} />
    <div style={{position: 'absolute', left: x - w * 0.9, top: y - 70, width: w * 1.8, height: 140, borderRadius: '50%', opacity: 0.5 * o,
      background: 'radial-gradient(ellipse, rgba(255,226,160,0.65) 0%, rgba(255,226,160,0) 70%)'}} />
  </>
);

// ---------- Szene 0: Hook ----------
const HookScene: React.FC<{lt: number; f: number}> = ({lt, f}) => {
  const cut = 1.25;
  if (lt < cut) {
    return (
      <AbsoluteFill>
        <Night lt={lt + 3} glow={0.6} />
        <Spot x={540} y={1560} w={380} o={0.8} />
        <Fig x={540} y={1560} s={0.62} sit face="flat" arm="phone" glow={0.8} />
        <Glow x={540} y={520} r={520} color={C.red} o={0.1} />
        <HookText y={250} s={0.97 - Math.min(lt, 0.3) * 0.1} />
        <SeriesBadge nr={3} y={660} lt={lt - 0.05} />
      </AbsoluteFill>
    );
  }
  // eine durchgehende Rückfahrt: erst nah an der Figur, dann weit, bis nur noch eine Insel aus Licht bleibt
  const l2 = lt - cut;
  const back = ease(Math.min(1, Math.max(0, (lt - at(E.einsam, 0) + 0.3) / 1.9)));
  const s = 1.9 - back * 1.15;
  const ich = at(E.ich0, 0);
  return (
    <AbsoluteFill>
      <Night lt={lt + 3} />
      <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: '540px 1450px'}}>
        <Spot x={540} y={1560} w={380} />
        {[-1, 1].map((side) => Array.from({length: 7}).map((_, k) => (
          <Fig key={`${side}${k}`} x={540 + side * (520 + k * 150)} y={1560 - k * 20} s={0.5} o={0.18 * back} color="#8A93B8" flip={side > 0} />
        )))}
        <Fig x={540} y={1560} s={0.62} sit face="flat" arm="phone" glow={0.8} />
      </AbsoluteFill>
      <Bubble x={640} y={1060 - back * 200} text="ich brauch niemanden." size={52} tail="l" rot={-3} s={1 - back * 0.25}
        o={lerp(l2, ich - cut - 0.1, ich - cut + 0.1) * (1 - lerp(lt, at(E.freiheit, 0) - 0.2, at(E.freiheit, 0) + 0.2))} />
      <Abs y={330}><Reveal lt={lt} at={at(E.einsam, 0) - 0.08}><Txt size={120} weight={900}>Du bist <span style={{color: C.dim}}>einsam</span></Txt></Reveal></Abs>
      <Abs y={480}><Slam lt={lt} at={at(E.freiheit, 0) - 0.06} from={1.35}><Txt size={150} serif color={C.gold}>„Freiheit.“</Txt></Slam></Abs>
      <Rough f={f} shape={{kind: 'path', d: 'M 250 680 Q 540 720 830 670'}} color={C.red} width={6} p={lerp(lt, at(E.freiheit, 0) + 0.3, at(E.freiheit, 0) + 0.6)} />
    </AbsoluteFill>
  );
};

// ---------- Handy-Bausteine ----------
const PW = 640, PH = 1240, PY = 1060; // Handy in Szene 2 (Mitte 540/PY)
const NAMES = ['Aaron', 'Alina', 'Ben', 'Carla', 'Chris', 'Dana', 'David', 'Elif', 'Emma', 'Felix', 'Finn', 'Hannah', 'Jana', 'Jonas', 'Julia', 'Kai', 'Lara', 'Lea', 'Leon',
  'Luca', 'Marie', 'Max', 'Mia', 'Nico', 'Nina', 'Noah', 'Paul', 'Sarah', 'Sophie', 'Tim', 'Tom', 'Yara'];
const SURN = ['B.', 'Fitness', 'Uni', 'Arbeit', 'K.', 'WG', 'Schule', 'M.', 'Handball', 'S.', 'Nachbar', 'Party'];
const ContactList: React.FC<{scroll: number; dim?: number}> = ({scroll, dim = 0}) => (
  <div style={{position: 'absolute', inset: 0, background: '#000', color: '#F2F2F2', fontFamily: F.sans}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, transform: `translateY(${-scroll}px)`}}>
      {Array.from({length: 60}).map((_, k) => {
        const n = NAMES[k % NAMES.length], s = SURN[Math.floor(random(`sn${k}`) * SURN.length)];
        return (
          <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 190 + k * 92, height: 92, display: 'flex', alignItems: 'center', gap: 22, padding: '0 36px', borderBottom: '1px solid #222'}}>
            <div style={{width: 58, height: 58, borderRadius: 29, background: ['#3A4A6B', '#5B4A3A', '#3A5B4F', '#5B3A52'][k % 4], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700}}>{n[0]}</div>
            <div style={{fontSize: 36}}><b>{n}</b> <span style={{opacity: 0.6}}>{s}</span></div>
          </div>
        );
      })}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 180, background: 'linear-gradient(#000 70%, rgba(0,0,0,0))', padding: '86px 36px 0', fontSize: 52, fontWeight: 800}}>Kontakte</div>
    <AbsoluteFill style={{background: '#000', opacity: dim}} />
  </div>
);
// Sperrbildschirm mit Uhr; clock = 0..1 blendet die Uhr ein (die "300" fliegt von außen hinein)
const Lock: React.FC<{lt: number; clock?: number; wake?: number; date?: string; children?: React.ReactNode}> = ({lt, clock = 1, wake = 1, date = 'Donnerstag, 17. Dezember', children}) => (
  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #14213D 0%, #0B1020 60%, #05060A 100%)', color: '#FFF', fontFamily: F.sans}}>
    <Doodle name="moon-stars" x={PW / 2} y={880} size={300} color="rgba(255,255,255,0.22)" p={1} w={2.4} rot={Math.sin(lt * 0.6) * 3} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontSize: 34, fontWeight: 600, opacity: 0.85 * clock}}>{date}</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', fontSize: 190, fontWeight: 300, letterSpacing: -4, opacity: clock}}>3:00</div>
    {children}
    <div style={{position: 'absolute', left: '50%', bottom: 22, width: 220, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.7)', transform: 'translateX(-50%)'}} />
    <AbsoluteFill style={{background: '#000', opacity: 1 - wake}} />
  </div>
);
const Banner: React.FC<{p: number; title: string; text: React.ReactNode; icon: React.ReactNode; y?: number}> = ({p, title, text, icon, y = 470}) => (
  <div style={{position: 'absolute', left: 22, right: 22, top: y, transform: `translateY(${(1 - p) * -520}px) scale(${0.92 + 0.08 * p})`, opacity: Math.min(1, p * 1.6),
    background: 'rgba(60,60,72,0.88)', borderRadius: 34, padding: '24px 26px', display: 'flex', gap: 20, alignItems: 'center', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', fontFamily: F.sans, color: '#FFF'}}>
    <div style={{width: 76, height: 76, borderRadius: 18, flexShrink: 0, overflow: 'hidden'}}>{icon}</div>
    <div style={{flex: 1}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 28, opacity: 0.75}}><span style={{fontWeight: 700}}>{title}</span><span>jetzt</span></div>
      <div style={{fontSize: 33, lineHeight: 1.25, marginTop: 4}}>{text}</div>
    </div>
  </div>
);
const KasseIcon: React.FC = () => (
  <div style={{width: '100%', height: '100%', background: '#1F8A70', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{position: 'relative', width: 44, height: 44}}>
      <div style={{position: 'absolute', left: 15, top: 0, width: 14, height: 44, background: '#FFF', borderRadius: 3}} />
      <div style={{position: 'absolute', left: 0, top: 15, width: 44, height: 14, background: '#FFF', borderRadius: 3}} />
    </div>
  </div>
);

// ---------- Haus bei Nacht (Szene 3). Das Fenster oben links ist das Handy aus Szene 2 ----------
const WIN = [[372, 770], [600, 770], [372, 1000], [600, 1000]];
const House: React.FC<{f: number; lights: number[]; o?: number}> = ({f, lights, o = 1}) => (
  <div style={{position: 'absolute', inset: 0, opacity: o}}>
    <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920}>
      <rect x={300} y={640} width={480} height={560} fill="#161925" />
      <path d="M270 650 L540 430 L810 650 Z" fill="#1B1F2E" />
    </svg>
    <Rough f={f} shape={{kind: 'path', d: 'M270 650 L540 430 L810 650'}} color="rgba(245,242,234,0.8)" width={5} rough={1.2} />
    <Rough f={f} shape={{kind: 'rect', x: 300, y: 640, w: 480, h: 560}} color="rgba(245,242,234,0.8)" width={5} rough={1.2} />
    {WIN.map(([x, y], k) => (
      <div key={k} style={{position: 'absolute', left: x, top: y, width: 108, height: 150, borderRadius: 6, border: '5px solid rgba(245,242,234,0.75)',
        background: `rgba(255,214,140,${0.08 + 0.75 * lights[k]})`, boxShadow: `0 0 ${70 * lights[k]}px rgba(255,200,120,${0.55 * lights[k]})`}}>
        <div style={{position: 'absolute', left: 49, top: 0, bottom: 0, width: 5, background: 'rgba(245,242,234,0.6)'}} />
        <div style={{position: 'absolute', top: 70, left: 0, right: 0, height: 5, background: 'rgba(245,242,234,0.6)'}} />
      </div>
    ))}
    <div style={{position: 'absolute', left: 498, top: 1070, width: 84, height: 130, borderRadius: '42px 42px 0 0', border: '5px solid rgba(245,242,234,0.75)', background: '#0F1118'}} />
  </div>
);

// ---------- Zigarette, die bricht ----------
const Cigarette: React.FC<{lt: number; brk: number}> = ({lt, brk}) => {
  const b = brk < 0 ? 0 : sp(brk, 0, {damping: 9, stiffness: 160, mass: 0.8});
  const half = (side: number) => (
    <div style={{position: 'absolute', left: 540 + side * (10 + b * 60) - (side < 0 ? 330 : 0), top: 1060, width: 330, height: 64,
      transform: `rotate(${side * b * 18}deg)`, transformOrigin: side < 0 ? '100% 50%' : '0% 50%'}}>
      {side < 0 ? (
        <div style={{position: 'absolute', inset: 0, display: 'flex'}}>
          <div style={{width: 140, background: '#D88A4A', borderRadius: '10px 0 0 10px'}} />
          <div style={{flex: 1, background: '#F1EDE4'}} />
        </div>
      ) : (
        <div style={{position: 'absolute', inset: 0, display: 'flex'}}>
          <div style={{flex: 1, background: '#F1EDE4'}} />
          <div style={{width: 26, background: '#3A3A3A', borderRadius: '0 10px 10px 0', boxShadow: `0 0 ${30 + Math.sin(lt * 9) * 10}px #FF6A2A`}} />
        </div>
      )}
    </div>
  );
  return (
    <>
      {half(-1)}
      {half(1)}
      {Array.from({length: 5}).map((_, k) => {
        const ph = (lt * 0.5 + k / 5) % 1;
        return <div key={k} style={{position: 'absolute', left: 890 + b * 60 + noise2D('sm', ph * 3, k) * 40, top: 1080 - ph * 380, width: 60 + ph * 120, height: 60 + ph * 120,
          borderRadius: '50%', background: 'rgba(200,200,210,0.6)', filter: 'blur(26px)', opacity: (1 - ph) * 0.5 * (1 - b * 0.7), transform: 'translate(-50%, -50%)'}} />;
      })}
    </>
  );
};

// ---------- Netz aus Menschen: Punkte, die sich verbinden ----------
const NODES = Array.from({length: 11}).map((_, k) => {
  const a = (k / 11) * Math.PI * 2 + 0.3;
  const r = 260 + random(`nr${k}`) * 110;
  return [540 + Math.cos(a) * r, 1020 + Math.sin(a) * r * 0.82];
});
const Net: React.FC<{lt: number; p: number}> = ({lt, p}) => (
  <>
    <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920}>
      {NODES.map(([x, y], k) => {
        const q = Math.max(0, Math.min(1, p * 1.6 - k * 0.06));
        const n2 = NODES[(k + 3) % NODES.length];
        return (
          <g key={k}>
            <line x1={540} y1={1020} x2={540 + (x - 540) * q} y2={1020 + (y - 1020) * q} stroke={C.gold} strokeWidth={4} opacity={0.75} />
            <line x1={x} y1={y} x2={x + (n2[0] - x) * q} y2={y + (n2[1] - y) * q} stroke="rgba(217,168,78,0.35)" strokeWidth={3} />
          </g>
        );
      })}
    </svg>
    {NODES.map(([x, y], k) => (
      <div key={k} style={{position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, background: '#262A3A', border: `5px solid ${C.white}`,
        transform: `scale(${Math.min(1, sp(lt, 0.05 + k * 0.04))}) translateY(${Math.sin(lt * 1.6 + k) * 6}px)`}} />
    ))}
    <div style={{position: 'absolute', left: 540 - 70, top: 1020 - 70, width: 140, height: 140, borderRadius: 70, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: F.sans, fontWeight: 900, fontSize: 52, color: C.bg, boxShadow: `0 0 ${60 + 40 * p}px rgba(217,168,78,0.6)`}}>DU</div>
  </>
);

// ---------- Kopf im Profil, Blick huscht hin und her ----------
const Head: React.FC<{lt: number; o?: number; y?: number}> = ({lt, o = 1, y = 0}) => {
  const look = noise2D('look', lt * 1.4, 0) * 26;
  return (
    <svg style={{position: 'absolute', left: 190, top: 520 + y, overflow: 'visible', opacity: o}} width={700} height={900} viewBox="0 0 700 900">
      <path d="M470 840 L470 700 Q600 690 600 600 L640 560 L600 520 Q630 300 470 180 Q300 80 170 220 Q60 350 130 520 Q170 600 210 650 L210 840"
        fill="#12141C" stroke={C.white} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
      <ellipse cx={520} cy={400} rx={44} ry={30} fill={C.white} />
      <circle cx={522 + look} cy={402} r={16} fill={C.bg} />
      <path d="M470 340 Q520 320 570 350" stroke={C.white} strokeWidth={10} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------- Chat am Handy (Szene 6) ----------
const MSG = 'Hey, lange nicht gehört. Lust auf ein Bier?';
const Typing: React.FC<{lt: number; t0: number; del: number}> = ({lt, t0, del}) => {
  const typed = Math.max(0, Math.min(MSG.length, Math.floor((lt - t0) * 30)));
  const gone = lt < del ? 0 : Math.min(MSG.length, Math.floor((lt - del) * 40));
  const shown = MSG.slice(0, Math.max(0, typed - gone));
  const caret = Math.floor(lt * 2.4) % 2 === 0;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#0B141A', fontFamily: F.sans, color: '#E9EDEF'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 170, background: '#1F2C34', display: 'flex', alignItems: 'flex-end', gap: 20, padding: '0 30px 26px'}}>
        <div style={{width: 74, height: 74, borderRadius: 37, background: '#3A5B4F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 700}}>J</div>
        <div><div style={{fontSize: 38, fontWeight: 700}}>Jonas</div><div style={{fontSize: 26, opacity: 0.6}}>zuletzt online vor 3 Monaten</div></div>
      </div>
      <div style={{position: 'absolute', left: 30, top: 230, padding: '16px 24px', borderRadius: 20, background: '#202C33', fontSize: 32, maxWidth: 480}}>
        Alles gut bei dir?<div style={{fontSize: 22, opacity: 0.55, textAlign: 'right'}}>14. März</div>
      </div>
      <div style={{position: 'absolute', left: 20, right: 20, bottom: 40, minHeight: 90, borderRadius: 45, background: '#2A3942', padding: '22px 30px', fontSize: 34, lineHeight: 1.3}}>
        {shown}{caret && <span style={{display: 'inline-block', width: 3, height: 38, background: '#00A884', verticalAlign: 'middle', marginLeft: 2}} />}
        {!shown && <span style={{opacity: 0.45}}>Nachricht</span>}
      </div>
    </div>
  );
};

// ---------- Ziffer, die rattert und auf einer Zahl einrastet ----------
const Digit: React.FC<{lt: number; stop: number; size: number; color?: string}> = ({lt, stop, size, color = C.gold}) => {
  const spin = lt < stop;
  const v = spin ? Math.floor(lt * 14) % 10 : 0;
  const k = spin ? 1 - (lt * 14 % 1) : sp(lt, stop, {damping: 8, stiffness: 260, mass: 0.6});
  return (
    <div style={{height: size * 1.05, overflow: 'hidden', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: size, color, lineHeight: 1.05,
      textShadow: `0 0 60px rgba(217,168,78,0.5)`}}>
      <div style={{transform: `translateY(${spin ? (k - 1) * 40 : (1 - k) * -30}px)`, filter: spin ? 'blur(6px)' : 'none'}}>{spin ? v : '0'}</div>
    </div>
  );
};

const scenes: SceneFC[] = [
  // 0 Hook: Halt deine Fresse mit "ich brauch niemanden". Du bist einsam und nennst es Freiheit.
  ({lt, f}) => <HookScene lt={lt} f={f} />,

  // 1 Brücke: Warum? Kommt am Ende. Fortschrittsbalken springt ans Ende, Taube schaut kurz rein.
  ({lt}) => {
    const en = at(E.ende, 1);
    const head = 0.08 + 0.9 * lerp(lt, en - 0.35, en + 0.2, 0, 1, ease);
    return (
      <AbsoluteFill>
        <Night lt={lt + 6} />
        <Doodle name="circle-question-mark" x={540} y={850} size={360} color={C.gold} p={lerp(lt, 0.05, 0.6)} rot={noise2D('q', lt * 1.2, 0) * 5} o={0.9} />
        <Abs y={300}><Reveal lt={lt} at={0.2}><Txt size={150} weight={900}>Warum?</Txt></Reveal></Abs>
        <Scrubber y={1260} head={head} pin={lerp(lt, en - 0.3, en + 0.1)} open={0} />
        <Abs y={1400}><Rise lt={lt} at={at(E.ende, 1) - 0.35}><Txt size={96} serif color={C.gold}>Kommt am Ende.</Txt></Rise></Abs>
        <Maskottchen lt={lt} at={en + 0.1} dur={1.0} />
      </AbsoluteFill>
    );
  },

  // 2 Handy: 300 Kontakte -> 3:00 Uhr nachts -> Geburtstag, nur die Krankenkasse
  ({lt, f}) => {
    const dh = at(E.dreihundert, 2), dr = at(E.drei4, 2), ke = at(E.keinen, 2), da = at(E.davon, 2);
    const gb = at(E.geburtstag, 2), kk = at(E.krankenkasse, 2), nu = at(E.nur5, 2);
    const count = Math.round(300 * lerp(lt, dh - 0.05, dh + 0.75, 0, 1, soft));
    const scroll = 2600 * Easing.out(Easing.quad)(Math.min(1, Math.max(0, (lt - 0.1) / (dr + 0.3))));
    // die große "300" fliegt in die Uhr des Sperrbildschirms und wird zu "3:00"
    const m = lerp(lt, dr - 0.15, dr + 0.55, 0, 1, ease);
    const lock = lerp(lt, dr - 0.05, dr + 0.3);
    const colon = lerp(lt, dr + 0.05, dr + 0.35, 0, 1, soft);
    const phoneTop = PY - PH / 2;
    const numY = interpolate(m, [0, 1], [150, phoneTop + 190 + 12]);
    const numS = interpolate(m, [0, 1], [1.45, 1]);
    const wake = 1 - 0.75 * lerp(lt, da + 0.1, da + 0.5) + 0.75 * lerp(lt, gb - 0.25, gb);
    const ban = lt < gb - 0.05 ? 0 : sp(lt, gb - 0.05, {damping: 15, stiffness: 160, mass: 0.9});
    const fav = lt < ke - 0.5 ? 0 : lt < da + 0.25 ? sp(lt, ke - 0.5, {damping: 16, stiffness: 170, mass: 0.9}) : 1 - lerp(lt, da + 0.25, da + 0.6, 0, 1, ease);
    const tilt = noise2D('ph', lt * 0.4, 0) * 2;
    return (
      <AbsoluteFill>
        <Night lt={lt + 9} stars={0.5} />
        <Glow x={540} y={PY} r={720} color="#7FA6FF" o={0.1 + 0.08 * wake} />
        <Phone x={540} y={PY} w={PW} h={PH} rot={tilt} glow={0.6 * wake}>
          {lock < 1 && <div style={{position: 'absolute', inset: 0, opacity: 1 - lock}}><ContactList scroll={scroll} /></div>}
          {lock > 0 && (
            <div style={{position: 'absolute', inset: 0, opacity: lock}}>
              <Lock lt={lt} clock={m >= 1 ? 1 : 0} wake={wake} date={lt > gb - 0.3 ? 'Dein Geburtstag' : 'Donnerstag, 17. Dezember'}>
                {fav > 0 && (
                  <div style={{position: 'absolute', left: 22, right: 22, top: 520, borderRadius: 34, background: 'rgba(40,40,50,0.9)', padding: '18px 0', transform: `translateY(${(1 - fav) * 900}px)`,
                    fontFamily: F.sans}}>
                    {['Mama', 'Jonas', 'Sarah', 'Chef'].map((n, k) => (
                      <div key={n} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 30px', fontSize: 36, borderTop: k ? '1px solid #3A3A44' : 'none'}}>
                        <span>{n}</span>
                        <div style={{width: 64, height: 64, borderRadius: 32, background: '#2BB24C', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.35}}>
                          <Doodle name="call" x={32} y={32} size={46} color="#FFF" p={1} w={3.6} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {ban > 0 && (
                  <Banner p={ban} title="DEINE KRANKENKASSE" icon={<KasseIcon />} text={<>Alles Gute zum Geburtstag! Ihre Gesundheit liegt uns am Herzen.</>} />
                )}
                {lt > gb && <Doodle name="birthday-candle" x={PW / 2} y={1050} size={180} color={C.gold} p={lerp(lt, gb, gb + 0.6)} w={3} />}
              </Lock>
            </div>
          )}
        </Phone>
        {m < 1 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: numY, display: 'flex', justifyContent: 'center', transform: `scale(${numS})`, transformOrigin: '50% 0%',
            fontFamily: F.sans, fontWeight: interpolate(m, [0, 1], [900, 300]), fontSize: 190, color: C.white, letterSpacing: -4, textShadow: '0 8px 40px rgba(0,0,0,0.9)', opacity: lt < dh - 0.1 ? 0 : 1}}>
            <span>{m > 0 ? 3 : String(count).padStart(1, '0')[0]}</span>
            {m > 0 && <span style={{display: 'inline-block', width: `${colon * 0.32}em`, overflow: 'hidden', opacity: colon}}>:</span>}
            <span>{m > 0 ? '00' : String(count).slice(1)}</span>
          </div>
        )}
        {lt > dr && lt < gb - 0.3 && <Abs y={150}><Reveal lt={lt} at={at(E.nachts, 2) - 0.05}><Txt size={80} weight={800} color={C.dim}>nachts.</Txt></Reveal></Abs>}
        {lt > ke - 0.1 && lt < gb - 0.3 && <Notiz lt={lt} at={ke + 0.05} x={800} y={1770} tx={720} ty={1520} text="0 Anrufe" size={64} />}
        {lt > gb - 0.3 && <Abs y={150}><Rise lt={lt} at={gb - 0.25}><Txt size={86} weight={850}>Geburtstag.</Txt></Rise></Abs>}
        {lt > kk && <Notiz lt={lt} at={nu + 0.25} x={40} y={400} tx={250} ty={880} text="die einzige." size={60} rot={-8} anchor="l" />}
      </AbsoluteFill>
    );
  },

  // 3 Mit vierzig: Haus, Kind, Kollegen. Und keiner weiß, wie es dir wirklich geht.
  ({lt, f}) => {
    const ha = at(E.haus, 3), ki = at(E.kind, 3), ko = at(E.kollegen, 3), kw = at(E.keiner7, 3), wi = at(E.wirklich, 3);
    const off = (k: number) => 1 - lerp(lt, kw + 0.1 + k * 0.18, kw + 0.4 + k * 0.18);
    const lights = [1, off(0), off(1), off(2)].map((v, k) => (k === 0 ? 1 : Math.max(0, v) * lerp(lt, 0.2, 0.8)));
    const fade = lerp(lt, kw, kw + 0.8);
    const zoomIn = lerp(lt, kw + 0.3, kw + 2.2, 0, 1, ease);
    return (
      <AbsoluteFill>
        <Night lt={lt + 12} />
        <AbsoluteFill style={{transform: `scale(${1 + zoomIn * 0.18})`, transformOrigin: '540px 1250px'}}>
          <House f={f} lights={lights} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1200, height: 4, background: 'linear-gradient(90deg, transparent, rgba(245,242,234,0.5), transparent)'}} />
          <Fig x={540} y={1560} s={0.78} face={lt > kw ? 'flat' : 'smile'} />
          {lt > ki - 0.05 && <Fig x={380} y={1560} s={0.46} face="happy" arm="up" o={(1 - fade * 0.8) * Math.min(1, sp(lt, ki - 0.05))} />}
          {lt > ko - 0.05 && [0, 1].map((k) => (
            <Fig key={k} x={760 + k * 130} y={1560} s={0.66} arm={k ? 'phone' : 'down'} face="smile" flip={fade > 0.4} o={(1 - fade * 0.8) * Math.min(1, sp(lt, ko - 0.05 + k * 0.08))} />
          ))}
        </AbsoluteFill>
        {lt < kw && <Abs y={190}><Reveal lt={lt} at={at(E.vierzig, 3) - 0.1}><Txt size={110} weight={900} style={{opacity: 1 - lerp(lt, kw - 0.25, kw)}}>Mit vierzig.</Txt></Reveal></Abs>}
        <Label3 lt={lt} at={ha} x={150} y={520} tx={330} ty={640} text="HAUS" o={1 - fade} />
        <Label3 lt={lt} at={ki} x={140} y={1180} tx={360} ty={1330} text="KIND" o={1 - fade} />
        <Label3 lt={lt} at={ko} x={930} y={1120} tx={820} ty={1300} text="KOLLEGEN" align="r" o={1 - fade} />
        {lt > kw && <Bubble x={640} y={1180} text="passt schon." size={50} tail="l" rot={-3} o={lerp(lt, kw + 0.3, kw + 0.5)} />}
        {lt > kw - 0.05 && <Abs y={190}><Reveal lt={lt} at={kw}><Txt size={104} weight={900}>Keiner weiß,</Txt></Reveal></Abs>}
        {lt > wi - 0.1 && <Abs y={330}><Rise lt={lt} at={wi - 0.08}><Txt size={80} serif color={C.white} style={{whiteSpace: 'nowrap'}}>wie es dir <Marker lt={lt} at={wi}>wirklich</Marker> geht.</Txt></Rise></Abs>}
      </AbsoluteFill>
    );
  },

  // 4 "Ich bin halt introvertiert." Nein. Du bist feige.
  ({lt, f}) => {
    const ne = at(E.nein, 4), fe = at(E.feige, 4);
    const st = lt < fe - 0.04 ? 0 : sp(lt, fe - 0.04, {damping: 11, stiffness: 300, mass: 0.7});
    return (
      <AbsoluteFill>
        <Night lt={lt + 15} stars={0.4} />
        <Glow x={540} y={1300} r={520} color="#7FA6FF" o={0.16} />
        <div style={{position: 'absolute', left: 230, top: 1310, width: 620, height: 170, borderRadius: 40, background: '#262A3A', border: '5px solid rgba(245,242,234,0.5)'}} />
        <div style={{position: 'absolute', left: 260, top: 1220, width: 560, height: 130, borderRadius: 36, background: '#2E3346', border: '5px solid rgba(245,242,234,0.5)'}} />
        <Fig x={500} y={1560} s={0.66} sit arm="phone" face="closed" glow={0.6} />
        <svg style={{position: 'absolute', left: 430, top: 1130, overflow: 'visible'}} width={140} height={120}>
          <path d="M14 80 Q70 -10 126 80" stroke={C.gold} strokeWidth={10} fill="none" strokeLinecap="round" />
          <rect x={0} y={66} width={30} height={46} rx={10} fill={C.gold} /><rect x={110} y={66} width={30} height={46} rx={10} fill={C.gold} />
        </svg>
        <Doodle name="moon-stars" x={800} y={1080} size={140} color={C.dim} p={lerp(lt, 0.2, 0.8)} />
        <Abs y={300}><Reveal lt={lt} at={0.18}><Txt size={118} serif color={C.white} style={{opacity: 1 - 0.5 * st}}>„Ich bin halt</Txt></Reveal></Abs>
        <Abs y={450}><Reveal lt={lt} at={0.45}><Txt size={124} serif color={C.white} style={{opacity: 1 - 0.5 * st}}>introvertiert.“</Txt></Reveal></Abs>
        <Rough f={f} shape={{kind: 'line', x1: 150, y1: 540, x2: 930, y2: 520}} color={C.red} width={10} p={lerp(lt, ne - 0.05, ne + 0.25)} />
        {st > 0 && (
          <div style={{position: 'absolute', left: 540, top: 820, transform: `translate(-50%, -50%) rotate(${-9 + (1 - st) * 14}deg) scale(${interpolate(st, [0, 1], [2.6, 1])})`, opacity: Math.min(1, st * 3)}}>
            <div style={{border: `14px solid ${C.red}`, borderRadius: 26, padding: '6px 48px', fontFamily: F.sans, fontWeight: 900, fontSize: 160, letterSpacing: 4, color: C.red,
              boxShadow: `0 0 60px rgba(208,69,58,0.35)`, maskImage: 'radial-gradient(circle at 30% 40%, #000 60%, rgba(0,0,0,0.75) 100%)'}}>FEIGE.</div>
          </div>
        )}
      </AbsoluteFill>
    );
  },

  // 5 148 Studien: wer gut eingebunden ist, +50 % Überlebenschance. So stark wie Rauchen aufhören.
  ({lt, f}) => {
    const hu = at(E.hundert, 5), ei = at(E.eingebunden, 5), fu = at(E.fuenfzig, 5), ue = at(E.ueberleben, 5), so = at(E.stark, 5) - 0.35, ra = at(E.rauchen, 5);
    const n = Math.round(148 * lerp(lt, hu, hu + 1.0, 0, 1, soft));
    const papers = lerp(lt, ei - 0.4, ei, 0, 1, ease);
    const net = lerp(lt, ei - 0.1, ei + 1.0, 0, 1, soft);
    const third = lerp(lt, so - 0.1, so + 0.35, 0, 1, ease);
    return (
      <AbsoluteFill>
        <Night lt={lt + 18} stars={0.3} />
        <AbsoluteFill style={{opacity: 1 - papers, transform: `translateY(${-papers * 200}px)`}}>
          {Array.from({length: 16}).map((_, k) => {
            const t0 = hu - 0.25 + k * 0.06;
            const d = lt < t0 ? 0 : Math.min(1, sp(lt, t0, {damping: 14, stiffness: 120, mass: 0.8}));
            return (
              <div key={k} style={{position: 'absolute', left: 330 + (random(`px${k}`) - 0.5) * 60, top: 1380 - k * 26 - (1 - d) * 900, width: 420, height: 120, borderRadius: 8,
                background: '#ECE7DB', border: '3px solid #BDB6A6', transform: `rotate(${(random(`pr${k}`) - 0.5) * 10 + (1 - d) * 30}deg)`, opacity: d > 0 ? 1 : 0, boxShadow: '0 6px 14px rgba(0,0,0,0.35)'}}>
                <div style={{margin: '24px 30px', height: 12, width: 260, background: '#9A9384', borderRadius: 6}} />
                <div style={{margin: '0 30px', height: 10, width: 200, background: '#B9B2A2', borderRadius: 5}} />
              </div>
            );
          })}
          <Abs y={330}><Txt size={250} weight={900} color={C.white}>{n}</Txt></Abs>
          <Abs y={600}><Reveal lt={lt} at={at(E.studien, 5) - 0.05}><Txt size={96} weight={800} color={C.dim}>Studien</Txt></Reveal></Abs>
        </AbsoluteFill>
        {lt > ei - 0.2 && (
          <AbsoluteFill style={{opacity: (1 - third) * Math.min(1, (lt - ei + 0.2) * 4), transform: `scale(${1 - third * 0.15})`}}>
            <Net lt={lt - ei + 0.2} p={net} />
            <Abs y={240}><Reveal lt={lt} at={ei - 0.05}><Txt size={92} weight={850}>gut eingebunden</Txt></Reveal></Abs>
            <Abs y={1460}><Slam lt={lt} at={fu - 0.05} from={1.6}><Txt size={190} serif color={C.gold}>+50 %</Txt></Slam></Abs>
            <Abs y={1690}><Reveal lt={lt} at={ue - 0.05}><Txt size={44} weight={700} color={C.white} style={{letterSpacing: 6}}>ÜBERLEBENSCHANCE</Txt></Reveal></Abs>
          </AbsoluteFill>
        )}
        {third > 0 && (
          <AbsoluteFill style={{opacity: third, transform: `scale(${1.1 - third * 0.1})`}}>
            <Abs y={300}><Txt size={110} serif color={C.gold}>so stark wie</Txt></Abs>
            <Cigarette lt={lt} brk={lt - ra - 0.2} />
            <Abs y={1300}><Reveal lt={lt} at={ra + 0.15}><Txt size={96} weight={900}>Rauchen aufhören.</Txt></Reveal></Abs>
          </AbsoluteFill>
        )}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1770, textAlign: 'center', fontFamily: F.sans, fontSize: 30, color: 'rgba(245,242,234,0.55)', letterSpacing: 2,
          opacity: lerp(lt, ei, ei + 0.4)}}>Holt-Lunstad u. a. 2010, PLoS Medicine</div>
      </AbsoluteFill>
    );
  },

  // 6 Und jetzt das Warum. Einsamkeit macht misstrauisch. Dein Kopf erwartet Ablehnung, also meldest du dich gar nicht erst.
  ({lt, f}) => {
    const ei = at(E.einsamkeit, 6), mi = at(E.misstrauisch, 6), ko = at(E.kopf, 6), ab = at(E.ablehnung, 6), me = at(E.meldest, 6);
    const up = lerp(lt, ko - 0.25, ko + 0.5, 0, 1, ease);
    const red = lerp(lt, mi - 0.1, mi + 0.4);
    return (
      <AbsoluteFill>
        <Night lt={lt + 21} stars={0.4} />
        <Glow x={700} y={900} r={600} color={C.red} o={0.06 + 0.16 * red * (1 - up)} />
        <AbsoluteFill style={{opacity: 1 - up, transform: `translateY(${-up * 260}px) scale(${1 - up * 0.25})`, transformOrigin: '540px 600px'}}>
          {lt < ei - 0.05 && <Scrubber y={1100} head={0.98} pin={1} open={lerp(lt, 0.3, 0.6)} />}
          <Abs y={300}><Reveal lt={lt} at={0.25}><Txt size={110} weight={900} style={{opacity: 1 - lerp(lt, ei - 0.3, ei)}}>Das Warum.</Txt></Reveal></Abs>
          {lt > ei - 0.3 && <Head lt={lt} o={lerp(lt, ei - 0.3, ei + 0.1)} />}
          {lt > ei - 0.1 && <Abs y={260}><Reveal lt={lt} at={ei - 0.05}><Txt size={96} weight={850}>Einsamkeit macht</Txt></Reveal></Abs>}
          {lt > mi - 0.1 && <Abs y={390}><Slam lt={lt} at={mi - 0.05} from={1.4}><Txt size={130} serif color={C.red}>misstrauisch.</Txt></Slam></Abs>}
        </AbsoluteFill>
        {up > 0 && (
          <Phone x={540} y={1230 + (1 - up) * 900} w={600} h={1000} rot={-2 + up * 2}>
            <Typing lt={lt} t0={ko + 0.1} del={me - 0.05} />
          </Phone>
        )}
        {lt > ab - 0.1 && <Abs y={150}><Reveal lt={lt} at={ab - 0.05}><Txt size={86} weight={850} style={{opacity: 1 - lerp(lt, me - 0.2, me)}}>Ablehnung?</Txt></Reveal></Abs>}
        {lt > me && <Abs y={150}><Rise lt={lt} at={me}><Txt size={86} serif color={C.gold}>Lieber nicht.</Txt></Rise></Abs>}
        {lt > me + 0.4 && <Notiz lt={lt} at={me + 0.45} x={760} y={1830} tx={700} ty={1700} text="nicht gesendet" size={58} rot={-4} />}
      </AbsoluteFill>
    );
  },

  // 7 Wie viele Leute kannst du nachts um drei anrufen? Und wenn es null sind: (zurück zum Anfang)
  ({lt}) => {
    const vi = at(E.viele, 7), nu = at(E.null, 7), an = at(E.anrufen, 7);
    return (
      <AbsoluteFill>
        <Night lt={lt + 24} stars={0.6} />
        <Glow x={540} y={1100} r={700} color="#7FA6FF" o={0.12} />
        <Phone x={540} y={1250} w={540} h={1000} rot={noise2D('p7', lt * 0.4, 0) * 2} glow={0.5}>
          <Lock lt={lt} date="Freitag, 18. Dezember" />
        </Phone>
        <Abs y={150}><Reveal lt={lt} at={vi - 0.1}><Txt size={110} weight={900}>Wie viele?</Txt></Reveal></Abs>
        <Abs y={330}><Pop lt={lt} at={at(E.leute, 7)}><Digit lt={lt} stop={nu} size={300} /></Pop></Abs>
        {lt > an && <Notiz lt={lt} at={an + 0.1} x={190} y={790} tx={400} ty={620} text="Zahl in die Kommentare" size={56} rot={-3} anchor="l" />}
      </AbsoluteFill>
    );
  },
];

// Beschriftung mit feiner Linie (wie in Lisa30), mit Deckkraft
const Label3: React.FC<{lt: number; at: number; x: number; y: number; tx: number; ty: number; text: string; align?: 'l' | 'r'; o?: number}> =
  ({lt, at: a, x, y, tx, ty, text, align = 'l', o = 1}) => {
    if (lt < a - 0.05) return null;
    const pl = lerp(lt, a - 0.05, a + 0.3, 0, 1, soft);
    const pt = lerp(lt, a + 0.05, a + 0.4, 0, 1, soft);
    const col = 'rgba(245,242,234,0.9)';
    return (
      <div style={{position: 'absolute', inset: 0, opacity: o}}>
        <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={1080} height={1920}>
          <line x1={x} y1={y} x2={x + (tx - x) * pl} y2={y + (ty - y) * pl} stroke={col} strokeWidth={3} />
          {pl > 0.95 && <circle cx={tx} cy={ty} r={9} fill={C.gold} stroke={col} strokeWidth={3} />}
        </svg>
        <div style={{position: 'absolute', left: x, top: y, transform: `translate(${align === 'r' ? '-100%' : '0'}, -125%)`, fontFamily: F.sans, fontWeight: 800, fontSize: 46,
          letterSpacing: 6, color: C.gold, whiteSpace: 'nowrap', opacity: pt, clipPath: `inset(-20% ${(1 - pt) * 100}% -20% 0)`}}>{text}</div>
      </div>
    );
  };

// Kamera: ruhig. Nur drei Schläge, Punch-ins mit weichem Anlauf, ein langsamer Atem über das ganze Video (periodisch, damit der Loop sitzt)
const IMPACTS: [number, number][] = [[E.fresse, 7], [E.feige - 0.02, 18], [E.null, 8]];
const PUNCH: [number, number, number, number][] = [
  [E.dreihundert, 540, 330, 0.05], [E.krankenkasse, 540, 700, 0.06], [E.wirklich, 540, 400, 0.04], [E.feige, 540, 820, 0.07],
  [E.fuenfzig, 540, 1500, 0.06], [E.misstrauisch, 540, 450, 0.05], [E.null, 540, 480, 0.06],
];
const cam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) { const d = t - i; if (d >= 0 && d < 0.9) amp += a * Math.exp(-d * 5.5); }
  let ps = 0, px = 540, py = 960;
  for (const [i, x, y, a] of PUNCH) {
    const d = t - i;
    if (d >= -0.2 && d < 2.4) {
      const e = d < 0.18 ? Easing.inOut(Easing.sin)(Math.max(0, d + 0.2) / 0.38) : Math.exp(-(d - 0.18) * 1.2);
      if (a * e > ps) { ps = a * e; px = x; py = y; }
    }
  }
  const ph = (t / END) * Math.PI * 2;
  return {x: noise2D('cx', f / 1.3, 0) * amp + Math.sin(ph * 2) * 6, y: noise2D('cy', 0, f / 1.3) * amp + Math.sin(ph * 3) * 5,
    r: noise2D('cr', f / 2, 3) * amp * 0.03 + Math.sin(ph * 2) * 0.25, s: 1 + 0.01 * Math.sin(ph * 3), amp, ps, px, py};
};

type Tr = 'cut' | 'soft' | 'zoom' | 'pull' | 'flash' | 'rise';
const TRANS: Tr[] = ['cut', 'soft', 'zoom', 'pull', 'soft', 'flash', 'rise', 'soft'];
// zoom: in den Fragezeichen-Kreis hinein aufs Handy. pull: das Handy schrumpft zum Fenster oben links im Haus
const ZO: Record<number, [number, number]> = {2: [540, 850]};
const TRDUR: Partial<Record<Tr, number>> = {soft: 0.6, zoom: 0.6, pull: 0.75, rise: 0.6};
const NO_CAP = new Set([0, 2, 3, 6, 8, 9, 10, 12, 13, 17]);

const Captions: React.FC<{t: number}> = ({t}) => {
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.1 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.1));
  if (li < 0 || NO_CAP.has(li) || t > SEGS[li].end + 0.3) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  const o = lerp(t, SEGS[li].start - 0.1, SEGS[li].start + 0.1) * (1 - lerp(t, SEGS[li].end + 0.1, SEGS[li].end + 0.3));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1790, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 16px', opacity: o}}>
      {ws.map((w, k) => (
        <span key={k} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: k === cur ? C.gold : k < cur ? C.white : 'rgba(245,242,234,0.4)',
          display: 'inline-block', textShadow: '0 4px 18px #000, 0 0 4px #000'}}>{w.text}</span>
      ))}
    </div>
  );
};

const Body: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const c = cam(t, f);
  // Rückkehr zum Anfang: aus der Ziffer "0" wächst der erste Frame
  const loopStart = E.null + 0.45;
  const back = t > loopStart ? ease(Math.min(1, (t - loopStart) / (END - loopStart))) : 0;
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
    return <AbsoluteFill style={{transform: `scale(${1 + 0.04 * Easing.inOut(Easing.sin)(u)})`}}>{el}</AbsoluteFill>;
  };
  const prev = inTr ? push(i - 1, <Prev lt={t - FROM[i - 1]} d={TO[i - 1] - FROM[i - 1]} f={f} />) : null;
  const cur = push(i, <Sc lt={lt} d={TO[i] - FROM[i]} f={f} />);
  const q = ease(p);
  let body: React.ReactNode;
  if (inTr && kind === 'soft') {
    body = (
      <>
        <Layer style={{opacity: 1 - q, transform: `scale(${1 + q * 0.06})`, filter: `blur(${q * 16}px)`}}>{prev}</Layer>
        <Layer style={{opacity: q, transform: `scale(${1.05 - q * 0.05})`, filter: `blur(${(1 - q) * 16}px)`, background: 'transparent'}}>{cur}</Layer>
      </>
    );
  } else if (inTr && kind === 'zoom') {
    const [ox, oy] = ZO[i] ?? [540, 960];
    body = (
      <AbsoluteFill style={{background: C.bg}}>
        <Layer style={{transform: `scale(${1 + q * q * 5})`, transformOrigin: `${ox}px ${oy}px`, opacity: 1 - Math.max(0, q - 0.4) / 0.6, filter: `blur(${q * 12}px)`}}>{prev}</Layer>
        <Layer style={{transform: `scale(${0.3 + 0.7 * q})`, transformOrigin: `${ox}px ${oy}px`, opacity: Math.min(1, Math.max(0, q - 0.2) / 0.4), filter: `blur(${(1 - q) * 10}px)`, background: 'transparent'}}>{cur}</Layer>
      </AbsoluteFill>
    );
  } else if (inTr && kind === 'pull') {
    // Handy (Mitte 540/PY, 640 breit) schrumpft genau auf das Fenster oben links (Mitte 426/845, 108 breit), dahinter wächst das Haus
    const sc = interpolate(q, [0, 1], [1, 108 / PW]);
    const dx = interpolate(q, [0, 1], [0, 426 - 540]), dy = interpolate(q, [0, 1], [0, 845 - PY]);
    const hs = interpolate(q, [0, 1], [PW / 108, 1]);
    body = (
      <AbsoluteFill style={{background: C.bg}}>
        <Layer style={{transform: `translate(${(1 - q) * (540 - 426)}px, ${(1 - q) * (PY - 845)}px) scale(${hs})`, transformOrigin: '426px 845px', filter: `blur(${(1 - q) * 6}px)`}}>{cur}</Layer>
        <Layer style={{transform: `translate(${dx}px, ${dy}px) scale(${sc})`, transformOrigin: `540px ${PY}px`, opacity: 1 - Math.max(0, q - 0.55) / 0.45, background: 'transparent',
          clipPath: `inset(${(PY - PH / 2) * Math.min(1, q * 3)}px ${(540 - PW / 2) * Math.min(1, q * 3)}px ${(1920 - PY - PH / 2) * Math.min(1, q * 3)}px ${(540 - PW / 2) * Math.min(1, q * 3)}px round ${70 * Math.min(1, q * 3)}px)`}}>{prev}</Layer>
      </AbsoluteFill>
    );
  } else if (inTr && kind === 'rise') {
    // neue Welt steigt von unten wie ein Vorhang, alte sinkt weich zurück
    body = (
      <AbsoluteFill style={{background: C.bg}}>
        <Layer style={{transform: `scale(${1 - q * 0.08})`, opacity: 1 - q * 0.7, filter: `blur(${q * 10}px)`}}>{prev}</Layer>
        <Layer style={{transform: `translateY(${(1 - q) * 1920}px)`, borderRadius: (1 - q) * 80, overflow: 'hidden', boxShadow: '0 -40px 100px rgba(0,0,0,0.7)'}}>{cur}</Layer>
      </AbsoluteFill>
    );
  } else {
    body = <Layer>{cur}</Layer>;
  }
  return (
    <AbsoluteFill style={{transform: `translate(${c.x * (1 - back)}px, ${c.y * (1 - back)}px) rotate(${c.r * (1 - back)}deg) scale(${1 + (1.03 * c.s - 1) * (1 - back) + 0.03 * back})`}}>
      <AbsoluteFill style={{transform: `translate(${c.px}px, ${c.py}px) scale(${1 + c.ps * (1 - back)}) translate(${-c.px}px, ${-c.py}px)`}}>
        <AbsoluteFill style={{filter: 'url(#boil)'}}>
          {back > 0 ? (
            <AbsoluteFill style={{background: C.bg}}>
              <Layer style={{transform: `scale(${1 + back * back * 7})`, transformOrigin: '540px 490px', opacity: 1 - back, filter: `blur(${back * 10}px)`}}>{body}</Layer>
              <Layer style={{opacity: Math.min(1, back * 1.6), transform: `scale(${0.35 + 0.65 * back})`, transformOrigin: '540px 490px', filter: `blur(${(1 - back) * 8}px)`, background: 'transparent'}}>
                <HookScene lt={0} f={0} />
              </Layer>
            </AbsoluteFill>
          ) : body}
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const FAST: [number, number][] = [
  ...FROM.slice(1).map((s, k) => [s, s + (TRDUR[TRANS[k + 1]] ?? 0.12)] as [number, number]),
  [E.feige - 0.06, E.feige + 0.2],
  [E.null + 0.45, END - 0.2],
];

export const Allein30: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const i = sceneAt(t);
  const lt = t - FROM[i];
  const blur = FAST.some(([a, b]) => t >= a && t <= b);
  const flash = Math.max(TRANS[i] === 'flash' ? Math.exp(-lt * 8) * 0.25 : 0, t >= E.feige - 0.03 ? Math.exp(-(t - E.feige + 0.03) * 7) * 0.3 : 0);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      {!tl.platzhalter && <Audio src={staticFile('ep-allein/mix.wav')} />}
      <BoilDefs f={f} scale={2.4} />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="grain30"><feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={f % 12} /><feColorMatrix type="saturate" values="0" /></filter>
        </defs>
      </svg>
      {blur ? <CameraMotionBlur shutterAngle={200} samples={8}><Body /></CameraMotionBlur> : <Body />}
      <LightLeak from={Math.round((E.dreihundert - 0.2) * 30)} durationInFrames={30} seed={3} hueShift={200} style={{mixBlendMode: 'screen', opacity: 0.35}} />
      <LightLeak from={Math.round((E.stark - 0.5) * 30)} durationInFrames={30} seed={7} hueShift={20} style={{mixBlendMode: 'screen', opacity: 0.4}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: C.white, opacity: flash}} />
      <svg style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay'}} width={1080} height={1920}><rect width={1080} height={1920} filter="url(#grain30)" /></svg>
      <Captions t={t} />
    </AbsoluteFill>
  );
};
