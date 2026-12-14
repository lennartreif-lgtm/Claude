import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing, random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {LightLeak} from '@remotion/light-leaks';
import {fitText} from '@remotion/layout-utils';
import {C, F} from './theme';
import {clamp, lerp, sp, Txt, Abs, Slam, Rise, Pop, Reveal, Marker, Stutter, Glow, Floor, Layer, Klammer, Notiz, Fig, Bubble, Phone, BoilDefs, Doodle, Rough} from './components/Kit';
import {HookText, FeedWall, CARD, SofaClose, ZoomOut, Scrubber, SkinnerBox, ScreenWidget} from './Doom';
import tl from '../public/ep-doom30/timeline.json';

// Paket 28 Doomscrolling, 30-Sekunden-Fassung (14.12.2026). Belege wie Doom.tsx: Allcott u. a. 2020, Ferster & Skinner 1957.
// Regeln: jede Sekunde ein Reiz, höchstens etwa acht echte Weltwechsel (Lang u. a. 1999), sonst Reize innerhalb der Szene.
// Neu gegenüber der langen Fassung: Bewegungsunschärfe bei schnellen Bewegungen (@remotion/motion-blur), echtes Lichtleck
// (@remotion/light-leaks), Rough.js-Kritzel, Doodle-Symbole, die sich selbst zeichnen, Feed-Leiste mit Herz/Kommentar,
// solange die Ertappt-Momente als "Posts" durchgewischt werden. Loop ohne wiederholten Hook: "mehr als drei sind:" -> Bild 1.
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const DOOM30_DURATION = Math.round(END * 30);

const SCENE_LINE = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const FROM = SCENE_LINE.map((l, i) => (i === 0 ? 0 : SEGS[l].start - (i === 1 ? 0.05 : 0.15)));
const TO = FROM.map((_, i) => (i < FROM.length - 1 ? FROM[i + 1] : END));
const sceneAt = (t: number) => FROM.reduce((k, v, i) => (t >= v ? i : k), 0);
const at = (key: number, scene: number) => key - FROM[scene];

// Überschrift, die immer exakt in die Breite passt
const Fit: React.FC<{text: string; max: number; color?: string; weight?: number; serif?: boolean; w?: number; style?: React.CSSProperties}> =
  ({text, max, color = C.white, weight = 900, serif, w = 960, style}) => {
    const fam = serif ? F.serif : F.sans;
    const fs = Math.min(max, fitText({text, withinWidth: w, fontFamily: fam, fontWeight: weight}).fontSize);
    return <Txt size={fs} weight={weight} serif={serif} color={color} style={{whiteSpace: 'nowrap', ...style}}>{text}</Txt>;
  };

const HookScene: React.FC<{lt: number; ent: number}> = ({lt, ent}) => {
  const cut = Math.min(ent - 0.06, 1.3);
  if (lt < cut) {
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <FeedWall t={lt + 0.4} speed={1700} blur={2} o={0.85} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(14,14,17,0.2) 0%, rgba(14,14,17,0.85) 75%)'}} />
        <Glow x={540} y={1250} r={520} color="#7FA8FF" o={0.2} />
        <HookText y={250} s={0.97 - Math.min(lt, 0.25) * 0.12} />
      </AbsoluteFill>
    );
  }
  const l2 = lt - cut;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{transform: `scale(${1.1 - Math.min(l2, 2) * 0.05})`, transformOrigin: '540px 1150px'}}><SofaClose lt={lt} /></AbsoluteFill>
      <Abs y={300}><Reveal lt={l2} at={0}><Txt size={90} weight={700} color={C.dim}>Du nennst es</Txt></Reveal></Abs>
      <Abs y={400}><Slam lt={lt} at={Math.max(cut, ent - 0.05)} from={1.4}><Txt size={140} serif color={C.gold}>Entspannung.</Txt></Slam></Abs>
      {['star', 'sparkle-heart', 'stars'].map((n, k) => <Doodle key={n} name={n} x={230 + k * 300} y={820 + (k % 2) * 90} size={110} color={C.gold} p={lerp(l2, 0.1 + k * 0.12, 0.5 + k * 0.12)} rot={-10 + k * 10} />)}
    </AbsoluteFill>
  );
};

// Feed-Leiste rechts: die Ertappt-Momente sind Posts, durch die du wischst
const Rail: React.FC<{t: number; o: number}> = ({t, o}) => {
  const likes = Math.floor(1200 + t * 3700 + noise2D('lk', t, 0) * 200);
  const items: [string, string][] = [['heart', `${(likes / 1000).toFixed(1)}k`], ['chat', String(Math.floor(40 + t * 23))], ['bookmark', String(Math.floor(9 + t * 4))], ['share', 'Teilen']];
  return (
    <div style={{position: 'absolute', right: 26, top: 1060, width: 130, opacity: o}}>
      {items.map(([n, v], k) => (
        <div key={n} style={{height: 150, position: 'relative'}}>
          <Doodle name={n} x={65} y={45} size={92} color={k === 0 ? C.red : C.white} p={1} w={4} />
          <div style={{position: 'absolute', top: 96, left: 0, right: 0, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 30, color: C.white, textShadow: '0 2px 8px #000'}}>{v}</div>
        </div>
      ))}
    </div>
  );
};

type SceneFC = React.FC<{lt: number; d: number; f: number}>;
const scenes: SceneFC[] = [
  // 0 Halt deine Fresse. Du nennst es Entspannung.
  ({lt}) => <HookScene lt={lt} ent={E.entspannung} />,
  // 1 Dabei macht dein Handy dich einsam. Rückzug ins Leere, roter Kritzelkreis um das kleine Sofa
  ({lt, f}) => {
    const ein = at(E.einsam, 1);
    const z = lerp(lt, 0.05, ein + 0.15, 1, 0.13, Easing.inOut(Easing.exp));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <ZoomOut z={z} lt={lt} />
        <Abs y={300}><Reveal lt={lt} at={0.02}><Fit text="Dabei macht dein Handy dich" max={74} weight={700} /></Reveal></Abs>
        <Abs y={420}><Slam lt={lt} at={ein - 0.04} from={2.4}><Klammer lt={lt} at={ein + 0.08} color={C.red}><Txt size={190} weight={900} color={C.red} style={{letterSpacing: -5}}>EINSAM.</Txt></Klammer></Slam></Abs>
        <Rough f={f} shape={{kind: 'ellipse', x: 540, y: 1150, w: 330, h: 200}} p={lerp(lt, ein + 0.15, ein + 0.55)} width={7} />
        <Notiz lt={lt} at={ein + 0.4} x={300} y={1480} tx={430} ty={1240} text="das bist du" anchor="c" />
      </AbsoluteFill>
    );
  },
  // 2 Warum du nicht aufhörst? Kommt gleich. Abspielbalken springt zur Antwort und federt zurück
  ({lt, f}) => {
    const ko = at(E.kommt, 2), gl = at(E.gleich3, 2);
    const jump = lt < ko ? 0 : lt < ko + 0.25 ? Easing.out(Easing.cubic)((lt - ko) / 0.25) : Math.max(0, 1 - sp(lt, gl + 0.05, {damping: 9, stiffness: 220, mass: 0.6}));
    const pin = sp(lt, 0.15, {damping: 10, stiffness: 240, mass: 0.6});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={560} color={C.gold} o={0.12 + jump * 0.15} />
        <Doodle name="circle-question-mark" x={540} y={800} size={330} color={C.gold} p={lerp(lt, 0.05, 0.6)} rot={noise2D('q', lt * 2, 0) * 6} />
        <Abs y={230}><Reveal lt={lt} at={0.02}><Fit text="Warum du nicht" max={130} /></Reveal></Abs>
        <Abs y={380}><Reveal lt={lt} at={0.25}><Txt size={120} weight={900}><Marker lt={lt} at={0.45} color={C.red} ink={C.white}>aufhörst?</Marker></Txt></Reveal></Abs>
        <Scrubber y={1240} head={0.06 + jump * 0.94} pin={pin} open={jump > 0.9 ? 1 : 0} />
        <Abs y={1420}><Slam lt={lt} at={ko - 0.05} from={1.6}><Txt size={96} serif color={C.gold}>Kommt gleich.</Txt></Slam></Abs>
        <Rough f={f} shape={{kind: 'path', d: 'M 300 1660 Q 620 1750 930 1150'}} color={C.red} width={6} p={lerp(lt, gl + 0.1, gl + 0.45)} />
        <Notiz lt={lt} at={gl + 0.3} x={250} y={1740} tx={300} ty={1660} text="nicht vorspulen!" size={56} />
      </AbsoluteFill>
    );
  },
  // 3 Du wolltest lernen. Drei Stunden später: Videos über Produktivität.
  ({lt, f}) => {
    const le = at(E.lernen, 3), dr = at(E.drei4, 3), pr = at(E.produktiv, 3);
    const spin = lerp(lt, dr - 0.1, dr + 0.9, 0, 1, Easing.inOut(Easing.quad));
    const ph = lt < pr - 0.35 ? 0 : sp(lt, pr - 0.35, {damping: 11, stiffness: 220, mass: 0.6});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1250} r={480} color={C.gold} o={0.15} />
        <Rough f={f} shape={{kind: 'line', x1: 80, y1: 1420, x2: 880, y2: 1420}} color={C.white} width={8} rough={1} />
        <Rough f={f} shape={{kind: 'line', x1: 150, y1: 1420, x2: 150, y2: 1720}} color={C.white} width={8} rough={1} />
        <Rough f={f} shape={{kind: 'line', x1: 810, y1: 1420, x2: 810, y2: 1720}} color={C.white} width={8} rough={1} />
        <Doodle name="book-open" x={640} y={1360} size={150} color={lt > dr ? 'rgba(245,242,234,0.35)' : C.white} />
        <Fig x={330} y={1720} s={0.95} sit arm="phone2" face="flat" glow={1} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <circle cx={800} cy={760} r={110} fill={C.bg} stroke={C.white} strokeWidth={10} />
          <path d={`M800 760 L${800 + Math.sin(spin * Math.PI * 12) * 84} ${760 - Math.cos(spin * Math.PI * 12) * 84}`} stroke={C.gold} strokeWidth={8} strokeLinecap="round" />
          <path d={`M800 760 L${800 + Math.sin(1.6 + spin * Math.PI) * 55} ${760 - Math.cos(1.6 + spin * Math.PI) * 55}`} stroke={C.white} strokeWidth={11} strokeLinecap="round" />
        </svg>
        <Pop lt={lt} at={dr - 0.05}><div style={{position: 'absolute', left: 120, top: 600, whiteSpace: 'nowrap', fontFamily: 'monospace', fontWeight: 700, fontSize: 50, color: C.white,
          background: 'rgba(14,14,17,0.85)', border: `4px solid ${C.white}`, padding: '8px 20px', transform: `rotate(-4deg) translateX(${noise2D('vh', lt * 20, 0) * 4}px)`}}>▶▶ 3 STUNDEN SPÄTER</div></Pop>
        {ph > 0 && (
          <Phone x={560} y={980} w={330} h={560} rot={8} glow={1} style={{transform: `rotate(8deg) scale(${ph})`}}>
            <div style={{position: 'absolute', inset: 0, background: '#14141A'}}>
              <div style={{position: 'absolute', left: 18, right: 18, top: 100, height: 200, borderRadius: 18, background: '#2F3A52', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width={70} height={70}><path d="M18 8 L18 62 L62 35 Z" fill={C.white} /></svg></div>
              <div style={{position: 'absolute', left: 22, right: 18, top: 330, fontFamily: F.sans, fontWeight: 900, fontSize: 36, color: C.white, lineHeight: 1.05}}>10 Hacks für mehr Produktivität</div>
            </div>
          </Phone>
        )}
        <Abs y={210}><Reveal lt={lt} at={0.02}><Txt size={110}>Du wolltest <Marker lt={lt} at={le - 0.05}>lernen.</Marker></Txt></Reveal></Abs>
        <Notiz lt={lt} at={pr + 0.35} x={250} y={1150} tx={420} ty={1010} text="Ironie." size={70} rot={-5} />
      </AbsoluteFill>
    );
  },
  // 4 Dein Kind erzählt dir was. Ja, gleich.
  ({lt, f}) => {
    const ki = at(E.kind, 4), ja = at(E.ja5, 4);
    const fade = lerp(lt, ja + 0.2, ja + 0.8);
    const says = ['Guck mal!', 'Weißt du was?', 'Papa?'];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={760} y={1250} r={420} color="#7FA8FF" o={0.2} />
        <Glow x={280} y={1400} r={360} color={C.gold} o={0.14 * (1 - fade)} />
        <Floor y={1660} o={0.25} />
        <Fig x={760} y={1660} s={0.95} sit flip arm="tap" face="flat" glow={1} />
        <Fig x={290} y={1660} s={0.55} arm={fade > 0.5 ? 'down' : 'wave'} face={fade > 0.5 ? 'sad' : 'happy'} o={1 - fade * 0.45} />
        {says.map((s, j) => {
          const tj = Math.max(0.05, ki - 0.1) + j * 0.3;
          return lt < tj ? null : <Bubble key={j} x={330} y={1310 - j * 125} text={s} size={42} s={sp(lt, tj, {damping: 9, stiffness: 300, mass: 0.5})} color={fade > 0.3 ? 'rgba(245,242,234,0.45)' : C.white} o={1 - fade * 0.6} />;
        })}
        {lt > ja - 0.05 && <Bubble x={770} y={1050} text="Ja, gleich." size={54} tail="r" color={C.gold} s={sp(lt, ja - 0.05, {damping: 9, stiffness: 280, mass: 0.6})} />}
        <Doodle name="heart" x={150} y={1420} size={130} color={C.red} p={1} o={1 - fade} />
        <Rough f={f} shape={{kind: 'path', d: 'M 90 1360 L 210 1480 M 210 1360 L 90 1480'}} color={C.white} width={9} p={lerp(lt, ja + 0.3, ja + 0.6)} />
        <Abs y={230}><Reveal lt={lt} at={0.02}><Txt size={110}>Dein Kind</Txt></Reveal></Abs>
        <Abs y={360}><Reveal lt={lt} at={ki + 0.1}><Txt size={80} weight={700} color={C.dim}>erzählt dir was.</Txt></Reveal></Abs>
      </AbsoluteFill>
    );
  },
  // 5 Ein Uhr nachts. Noch ein Video.
  ({lt}) => {
    const no = at(E.noch6, 5);
    const mins = Math.min(59, Math.floor(Math.max(0, lt) * 9));
    const red = lerp(lt, 0.3, 1.2);
    const Eye: React.FC<{cx: number}> = ({cx}) => {
      const px = cx + noise2D('ex', lt * 1.4, 0) * 12;
      return (
        <g>
          <clipPath id={`e30${cx}`}><path d={`M${cx - 190} 1000 Q${cx} 820 ${cx + 190} 1000 Q${cx} 1160 ${cx - 190} 1000 Z`} /></clipPath>
          <g clipPath={`url(#e30${cx})`}>
            <rect x={cx - 200} y={800} width={400} height={400} fill={`rgb(237, ${230 - red * 50}, ${218 - red * 70})`} />
            {[0, 1, 2, 3].map((k) => <path key={k} d={`M${cx + (k % 2 ? 190 : -190)} ${950 + k * 25} q${(k % 2 ? -1 : 1) * 60} -8 ${(k % 2 ? -1 : 1) * 110} 6`} stroke={C.red} strokeWidth={4} fill="none" opacity={red} />)}
            <circle cx={px} cy={1000} r={78} fill="#4A3020" /><circle cx={px} cy={1000} r={36} fill="#050507" />
            <rect x={px - 8} y={968} width={26} height={40} rx={4} fill="#BFD7FF" opacity={0.9} />
            <rect x={cx - 200} y={800} width={400} height={95 + 40 * lerp(lt, 0, 2)} fill="#2A2026" />
          </g>
          <path d={`M${cx - 190} 1000 Q${cx} 820 ${cx + 190} 1000 Q${cx} 1160 ${cx - 190} 1000 Z`} fill="none" stroke={C.white} strokeWidth={9} />
        </g>
      );
    };
    return (
      <AbsoluteFill style={{background: '#07070C'}}>
        <Glow x={540} y={1000} r={620} color="#7FA8FF" o={0.16} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}><Eye cx={300} /><Eye cx={780} /></svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: 'monospace', fontWeight: 700, fontSize: 180, color: C.red, textShadow: `0 0 30px ${C.red}`}}>{`01:${String(mins).padStart(2, '0')}`}</div>
        <Doodle name="moon-stars" x={900} y={560} size={130} color={C.gold} p={lerp(lt, 0.1, 0.6)} />
        {lt > no - 0.05 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 1260, height: 480, overflow: 'hidden', maskImage: 'linear-gradient(180deg, black 45%, transparent)'}}>
            {[0, 1, 2, 3, 4].map((k) => {
              const y = (k - lerp(lt, no, no + 1.0, 0, 2.4, Easing.out(Easing.quad))) * 105;
              return lt > no + k * 0.16 - 0.05 ? <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 40 + y, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700,
                fontSize: 88, color: k ? `rgba(245,242,234,${0.85 - k * 0.15})` : C.gold}}>Noch ein Video.</div> : null;
            })}
          </div>
        )}
      </AbsoluteFill>
    );
  },
  // 6 Forscher bezahlten Leute, Facebook abzuschalten.
  ({lt, f}) => {
    const be = at(E.bezahlten, 6), fb = at(E.facebook, 6), ab = at(E.abschalten, 6);
    const off = lerp(lt, ab, ab + 0.18, 0, 1, Easing.out(Easing.back(1.5)));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={540} color={off > 0.5 ? C.red : '#4A6FD0'} o={0.2} />
        {Array.from({length: 12}).map((_, k) => {
          const tk = be - 0.1 + k * 0.06, y = (lt - tk) * 1700 - 200;
          return lt < tk || y > 2000 ? null : <div key={k} style={{position: 'absolute', left: 40 + random(`m30${k}`) * 900, top: y, width: 170, height: 86, borderRadius: 8, background: '#3D8B5A',
            border: '4px solid #CDE7C8', transform: `rotate(${(random(`r30${k}`) - 0.5) * 80 + (lt - tk) * 140}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 48, color: '#CDE7C8'}}>$</div>;
        })}
        <div style={{position: 'absolute', left: 390, top: 780, width: 300, height: 300, borderRadius: 70, background: '#3B5BCC', filter: `grayscale(${off})`, opacity: 1 - off * 0.4,
          transform: `scale(${sp(lt, fb - 0.15, {damping: 10, stiffness: 220, mass: 0.6})})`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}>
          <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 290, color: C.white, lineHeight: 0.8, transform: 'translate(30px, 20px)'}}>f</div>
        </div>
        <div style={{position: 'absolute', left: 440, top: 1140, width: 200, height: 100, borderRadius: 50, background: off > 0.5 ? '#3A3A44' : '#4FB89A', border: `5px solid ${C.white}`}}>
          <div style={{position: 'absolute', top: 8, left: 8 + (1 - off) * 100, width: 74, height: 74, borderRadius: 37, background: C.white}} />
        </div>
        {off > 0.2 && <div style={{position: 'absolute', left: 540, top: 930, transform: `translate(-50%, -50%) rotate(-14deg) scale(${interpolate(off, [0, 1], [2.4, 1])})`, fontFamily: F.sans, fontWeight: 900,
          fontSize: 120, color: C.red, border: `10px solid ${C.red}`, borderRadius: 18, padding: '0 26px', background: 'rgba(14,14,17,0.6)'}}>AUS</div>}
        <Rough f={f} shape={{kind: 'rect', x: 360, y: 750, w: 360, h: 520}} color={C.gold} width={5} p={lerp(lt, ab + 0.2, ab + 0.6)} />
        <Abs y={220}><Reveal lt={lt} at={0.02}><Fit text="Forscher zahlen Geld," max={110} /></Reveal></Abs>
        <Abs y={1420}><Rise lt={lt} at={fb - 0.2}><Txt size={100} weight={900}>fürs <Marker lt={lt} at={ab - 0.05} color={C.red} ink={C.white}>Abschalten.</Marker></Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 7 Eine Stunde mehr Zeit. Jeden Tag. Lichtleck auf dem Aha
  ({lt}) => {
    const a = at(E.aha, 7), je = at(E.jeden, 7);
    const sweep = lerp(lt, a, a + 0.6, 0, 1, Easing.out(Easing.cubic));
    const R = 290, c = 2 * Math.PI * R;
    const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1040} r={720} color={C.gold} o={0.3} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <circle cx={540} cy={1040} r={R} fill="none" stroke="rgba(245,242,234,0.12)" strokeWidth={54} />
          <circle cx={540} cy={1040} r={R} fill="none" stroke={C.gold} strokeWidth={54} strokeDasharray={`${c * sweep} ${c}`} transform="rotate(-90 540 1040)" style={{filter: `drop-shadow(0 0 22px ${C.gold})`}} />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 920, display: 'flex', justifyContent: 'center'}}><Slam lt={lt} at={a + 0.05} from={1.6}><Txt size={210} weight={900}>+1h</Txt></Slam></div>
        <Abs y={240}><Slam lt={lt} at={a - 0.04} from={2.4}><Klammer lt={lt} at={a + 0.15}><Txt size={150} weight={900} color={C.gold} style={{letterSpacing: -4}}>Eine Stunde.</Txt></Klammer></Slam></Abs>
        <Abs y={420}><Rise lt={lt} at={a + 0.4}><Txt size={70} weight={700} color={C.dim}>mehr Zeit</Txt></Rise></Abs>
        <div style={{position: 'absolute', left: 60, right: 60, top: 1480, display: 'flex', justifyContent: 'space-between'}}>
          {DAYS.map((dn, k) => {
            const tk = je + k * 0.07, on = lt > tk;
            return <div key={k} style={{width: 120, height: 150, borderRadius: 16, border: `4px solid ${on ? C.gold : 'rgba(245,242,234,0.3)'}`, background: on ? 'rgba(217,168,78,0.2)' : 'transparent',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 0.9 + 0.1 * sp(lt, tk, {damping: 8, stiffness: 300, mass: 0.5}) : 0.9})`}}>
              <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: C.dim}}>{dn}</div>
              <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 44, color: on ? C.gold : 'transparent'}}>+1h</div>
            </div>;
          })}
        </div>
        <Abs y={1680}><Rise lt={lt} at={je - 0.1}><Txt size={96} serif>Jeden Tag.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 8 Das Warum: Tauben picken am wildesten, wenn Futter zufällig kommt.
  ({lt}) => {
    const ta = at(E.tauben, 8), pi = at(E.picken, 8), zu = at(E.zufaellig, 8);
    const open = lerp(lt, 0, 0.35);
    const box = lerp(lt, 0.35, 0.6);
    const ph = lt < pi ? 0 : ((lt - pi) % 0.13) / 0.13;
    const peck = lt > pi ? Math.sin(ph * Math.PI) : 0;
    const n = lt < pi ? 0 : Math.min(99, Math.floor((lt - pi) / 0.13) + 1);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        {box < 1 && <AbsoluteFill style={{opacity: 1 - box}}><Glow x={990} y={1000} r={200 + open * 600} color={C.gold} o={0.2 + open * 0.3} /><Scrubber y={1010} head={0.06 + open * 0.94} pin={1} open={open} /></AbsoluteFill>}
        <AbsoluteFill style={{opacity: box, transform: `scale(${1.15 - box * 0.1})`, transformOrigin: '540px 1150px'}}>
          <SkinnerBox lt={lt} peck={peck} lean={lt > pi ? 1 : 0} keyLit={peck > 0.6} food={lt > zu + 0.3 ? zu + 0.3 : -10} count={lt > pi ? n : null} slot={lt > zu - 0.1} />
        </AbsoluteFill>
        <Abs y={200}><Slam lt={lt} at={0.02} from={1.6}><Txt size={120} serif color={C.gold}>Das Warum:</Txt></Slam></Abs>
        <Abs y={360}><Rise lt={lt} at={ta - 0.1}><Txt size={96} weight={900}>Tauben picken</Txt></Rise></Abs>
        {lt > zu - 0.1 && <div style={{position: 'absolute', left: 0, right: 0, top: 1600}}><Stutter text="zufällig" lt={lt} size={130} color={C.red} amp={7} /></div>}
      </AbsoluteFill>
    );
  },
  // 9 Dein Feed ist dieselbe Taste. Du bist die Taube. Match-Cut: rote Taste wird Bildschirm, dann der Taubenkopf
  ({lt, f}) => {
    const fe = at(E.feed, 9), ta = at(E.taste, 9), du = at(E.du10, 9), tb = at(E.taube, 9);
    const m = lerp(lt, 0, 0.45, 0, 1, Easing.inOut(Easing.cubic));
    const w = 330 + m * 230, h = 330 + m * 650, r = 165 - m * 105;
    const swipes = [fe + 0.05, ta - 0.2, ta + 0.2];
    let idx = 0, prog = 1;
    for (const s of swipes) if (lt > s) { idx++; prog = Math.min(1, (lt - s) / 0.2); }
    if (lt > du - 0.08) {
      const head = lt < tb ? 0 : sp(lt, tb, {damping: 9, stiffness: 240, mass: 0.6});
      return (
        <AbsoluteFill style={{background: C.bg}}>
          <Glow x={540} y={1000} r={460} color="#7FA8FF" o={0.24} />
          <Fig x={540} y={1500} s={1.6} arm="tap" face="flat" glow={1} taube={head} style={{transform: `translateY(${Math.abs(Math.sin(lt * 16)) * 10}px)`}} />
          <Abs y={180}><Slam lt={lt} at={du - 0.04} from={1.8}><Txt size={150} weight={900}>DU BIST</Txt></Slam></Abs>
          <Abs y={360}><Slam lt={lt} at={tb - 0.03} from={2.4}><Klammer lt={lt} at={tb + 0.12} color={C.red}><Txt size={170} weight={900} color={C.red} style={{letterSpacing: -4}}>DIE TAUBE.</Txt></Klammer></Slam></Abs>
          <Notiz lt={lt} at={tb + 0.4} x={880} y={1250} tx={700} ty={1050} text="gurr." size={84} anchor="c" />
        </AbsoluteFill>
      );
    }
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1050} r={560} color={C.red} o={0.2} />
        <div style={{position: 'absolute', left: 540 - w / 2, top: 1060 - h / 2, width: w, height: h, borderRadius: r, overflow: 'hidden', background: m < 0.5 ? C.red : '#15151B',
          boxShadow: m < 0.5 ? `0 0 60px ${C.red}` : `0 0 0 14px #2A2A31`}}>
          {m > 0.5 && [idx - 1, idx].map((j) => {
            if (j < 0) return null;
            const y = j === idx ? (1 - Easing.out(Easing.cubic)(prog)) * h : -Easing.out(Easing.cubic)(prog) * h;
            return <div key={j} style={{position: 'absolute', left: 16, right: 16, top: 16 + y, height: h - 32, borderRadius: 30, background: CARD[j % CARD.length], display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 260, color: 'rgba(245,242,234,0.35)'}}>?</div></div>;
          })}
        </div>
        <Rough f={f} shape={{kind: 'ellipse', x: 540, y: 1060, w: w + 120, h: h + 120}} color={C.gold} width={6} p={lerp(lt, ta, ta + 0.4)} />
        <Abs y={200}><Reveal lt={lt} at={0.05}><Txt size={100}>Dein Feed ist</Txt></Reveal></Abs>
        <Abs y={330}><Slam lt={lt} at={ta - 0.2} from={1.8}><Txt size={130} serif color={C.gold}>dieselbe Taste.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 10 Deine Bildschirmzeit heute? Zahl in die Kommentare. Und wenn es mehr als drei sind:
  ({lt, d}) => {
    const bi = at(E.bildschirm, 10), za = at(E.zahl, 10), me = at(E.mehr12, 10), dr = at(E.drei12, 10);
    const roll = lerp(lt, me - 0.1, dr + 0.12, 0, 4.2, Easing.out(Easing.cubic));
    const over = lt > dr + 0.08;
    const siren = over ? (Math.sin(lt * 14) + 1) / 2 : 0;
    const back = lerp(lt, d - 0.32, d - 0.02);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{background: `radial-gradient(circle at ${50 + Math.sin(lt * 9) * 40}% 20%, rgba(208,69,58,${0.5 * siren}), transparent 60%)`}} />
        <ScreenWidget lt={lt} y={560} num={over ? '3+' : lt < me - 0.1 ? '?' : String(Math.floor(roll))} pulse={!over} red={over} />
        {lt > za - 0.25 && lt < me - 0.1 && (
          <div style={{position: 'absolute', left: 80, right: 80, top: 1360, height: 120, borderRadius: 60, background: '#1E1E25', border: `4px solid ${C.gold}`, display: 'flex', alignItems: 'center', padding: '0 40px',
            transform: `scale(${sp(lt, za - 0.25, {damping: 11, stiffness: 220, mass: 0.6})})`, fontFamily: F.sans, fontWeight: 700, fontSize: 50, color: C.dim}}>
            Schreib die Zahl …<span style={{width: 4, height: 60, background: C.gold, marginLeft: 6, opacity: Math.floor(lt * 3) % 2 ? 1 : 0}} />
            <div style={{marginLeft: 'auto', position: 'relative', width: 80, height: 80}}><Doodle name="chat" x={40} y={40} size={80} color={C.gold} p={1} /></div>
          </div>
        )}
        <Abs y={190}><Slam lt={lt} at={bi - 0.04} from={1.7}><Klammer lt={lt} at={bi + 0.15}><Fit text="Bildschirmzeit?" max={140} /></Klammer></Slam></Abs>
        {lt > me - 0.1 && <Abs y={1420}><Slam lt={lt} at={me - 0.05} from={1.8}><Txt size={120} weight={900} color={C.red}>mehr als drei?</Txt></Slam></Abs>}
        {back > 0 && <AbsoluteFill style={{opacity: back, transform: `scale(${1.5 - back * 0.5})`}}><HookScene lt={0} ent={E.entspannung} /></AbsoluteFill>}
      </AbsoluteFill>
    );
  },
];

// Kamera: Wackler auf Schlägen, Punch-in auf Schlüsselwörter
const IMPACTS: [number, number][] = [[E.fresse, 26], [E.einsam, 34], [E.kommt, 10], [E.drei4, 14], [E.ja5, 12], [E.abschalten, 18], [E.aha, 44], [E.warum9, 16],
  [E.zufaellig, 14], [E.du10, 22], [E.taube, 34], [E.bildschirm, 14], [E.drei12 + 0.08, 26]];
const PUNCH: [number, number, number, number][] = [[E.einsam, 540, 520, 0.08], [E.drei4, 300, 650, 0.07], [E.ja5, 770, 1000, 0.08], [E.abschalten, 540, 930, 0.08],
  [E.aha, 540, 300, 0.1], [E.zufaellig, 540, 1650, 0.08], [E.taube, 540, 430, 0.12], [E.bildschirm, 540, 280, 0.06], [E.drei12, 540, 700, 0.09]];
const cam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) { const d = t - i; if (d >= 0 && d < 0.6) amp += a * Math.exp(-d * 8); }
  let ps = 0, px = 540, py = 960, fast = false;
  for (const [i, x, y, a] of PUNCH) {
    const d = t - i;
    if (d >= -0.02 && d < 1.0) {
      const e = d < 0.07 ? Easing.out(Easing.cubic)(Math.max(0, d) / 0.07) : Math.exp(-(d - 0.07) * 3.4);
      if (d < 0.12) fast = true;
      if (a * e > ps) { ps = a * e; px = x; py = y; }
    }
  }
  const drift = 1 + 0.012 * Math.sin((t / END) * Math.PI * 2 * 3);
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03, s: drift, amp, ps, px, py, fast};
};

type Tr = 'cut' | 'flash' | 'feed' | 'scrub' | 'lightsout' | 'drop' | 'zoom';
const TRANS: Tr[] = ['cut', 'cut', 'scrub', 'zoom', 'feed', 'feed', 'lightsout', 'flash', 'scrub', 'cut', 'drop'];
const TRDUR: Partial<Record<Tr, number>> = {feed: 0.32, scrub: 0.32, lightsout: 0.36, drop: 0.4, zoom: 0.3};
const RAIL_FROM = 3, RAIL_TO = 5;
const NO_CAP = new Set([0, 1, 2, 3, 8, 10, 11, 12]);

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

// Bildinhalt: liest die Zeit selbst, damit die Bewegungsunschärfe Zwischenbilder rendern kann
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
  const prev = inTr ? <Prev lt={t - FROM[i - 1]} d={TO[i - 1] - FROM[i - 1]} f={f} /> : null;
  const cur = <Sc lt={lt} d={TO[i] - FROM[i]} f={f} />;
  let body: React.ReactNode = <Layer>{cur}</Layer>;
  if (inTr) {
    if (kind === 'feed') {
      const q = Easing.out(Easing.cubic)(p), b = Easing.out(Easing.back(1.3))(p);
      body = (
        <AbsoluteFill style={{background: '#000'}}>
          <Layer style={{transform: `translateY(${-q * 2000}px) scale(0.94)`, borderRadius: 50, overflow: 'hidden'}}>{prev}</Layer>
          <Layer style={{transform: `translateY(${(1 - b) * 2000}px) scale(${0.94 + 0.06 * interpolate(p, [0.6, 1], [0, 1], clamp)})`, borderRadius: 50 * (1 - p), overflow: 'hidden'}}>{cur}</Layer>
        </AbsoluteFill>
      );
    } else if (kind === 'zoom') {
      const q = Easing.in(Easing.cubic)(p);
      body = p < 0.5
        ? <Layer style={{transform: `scale(${1 + q * 6})`, transformOrigin: '540px 1000px', opacity: 1 - q}}>{prev}</Layer>
        : <Layer style={{transform: `scale(${0.4 + 0.6 * Easing.out(Easing.cubic)((p - 0.5) * 2)})`, transformOrigin: '540px 1000px'}}>{cur}</Layer>;
    } else if (kind === 'lightsout') {
      const dark = p < 0.3 ? 1 - p / 0.3 : 0, on = p < 0.4 ? 0 : (p - 0.4) / 0.6;
      body = p < 0.3 ? <Layer style={{filter: `brightness(${dark})`}}>{prev}</Layer> : <Layer style={{opacity: on * (on < 0.5 && Math.floor(on * 20) % 3 === 0 ? 0.3 : 1)}}>{cur}</Layer>;
    } else if (kind === 'drop') {
      body = <><Layer style={{filter: `brightness(${1 - p * 0.6})`}}>{prev}</Layer><Layer style={{transform: `translateY(${(Easing.bounce(p) - 1) * 1920}px)`}}>{cur}</Layer></>;
    } else if (kind === 'scrub') {
      body = (
        <>
          {Array.from({length: 7}).map((_, k) => (
            <AbsoluteFill key={k} style={{clipPath: `inset(${(k / 7) * 100}% 0 ${100 - ((k + 1) / 7) * 100}% 0)`, transform: `translateX(${Math.sin(k * 2.3 + p * 20) * 150 * Math.sin(p * Math.PI)}px)`}}>
              <Layer>{p < 0.5 ? prev : cur}</Layer>
            </AbsoluteFill>
          ))}
          <div style={{position: 'absolute', left: 60, top: 90, fontFamily: 'monospace', fontWeight: 700, fontSize: 64, color: C.white, opacity: Math.sin(p * Math.PI)}}>▶▶</div>
        </>
      );
    }
  }
  const railO = i >= RAIL_FROM && i <= RAIL_TO ? Math.min(1, (t - FROM[RAIL_FROM]) / 0.3) * Math.min(1, (TO[RAIL_TO] - t) / 0.2) : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${1.03 * c.s})`}}>
      <AbsoluteFill style={{transform: `translate(${c.px}px, ${c.py}px) scale(${1 + c.ps}) translate(${-c.px}px, ${-c.py}px)`}}>
        <AbsoluteFill style={{filter: 'url(#boil)'}}>{body}</AbsoluteFill>
        {railO > 0 && <Rail t={t} o={railO} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Zeitfenster mit schneller Bewegung: dort rechnet die Kamera echte Bewegungsunschärfe
const FAST: [number, number][] = [
  ...FROM.slice(1).map((s, k) => [s, s + (TRDUR[TRANS[k + 1]] ?? 0.12)] as [number, number]),
  ...PUNCH.map(([s]) => [s - 0.02, s + 0.12] as [number, number]),
  [FROM[1] + 0.1, E.einsam + 0.2],
];

export const Doom30: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const c = cam(t, f);
  const i = sceneAt(t);
  const lt = t - FROM[i];
  const blur = FAST.some(([a, b]) => t >= a && t <= b);
  const flash = Math.max(TRANS[i] === 'flash' ? Math.exp(-lt * 9) : 0, t >= E.aha ? Math.exp(-(t - E.aha) * 8) * 0.7 : 0, t >= E.taube ? Math.exp(-(t - E.taube) * 10) * 0.35 : 0);
  const rgb = Math.min(20, c.amp * 0.5);
  const leakAt = Math.round((E.aha - 0.15) * 30);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      {!tl.platzhalter && <Audio src={staticFile('ep-doom30/mix.wav')} />}
      <BoilDefs f={f} />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="rgb30" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feOffset in="SourceGraphic" dx={rgb} result="o1" /><feColorMatrix in="o1" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feOffset in="SourceGraphic" dx={-rgb} result="o2" /><feColorMatrix in="o2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
            <feBlend in="r" in2="g" mode="screen" result="rg" /><feBlend in="rg" in2="b" mode="screen" />
          </filter>
          <filter id="grain30"><feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={f % 12} /><feColorMatrix type="saturate" values="0" /></filter>
        </defs>
      </svg>
      <AbsoluteFill style={{filter: rgb > 1.5 ? 'url(#rgb30)' : undefined}}>
        {blur ? <CameraMotionBlur shutterAngle={220} samples={8}><Body /></CameraMotionBlur> : <Body />}
      </AbsoluteFill>
      <LightLeak from={leakAt} durationInFrames={24} seed={3} hueShift={10} style={{mixBlendMode: 'screen', opacity: 0.85}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: C.white, opacity: flash * 0.85}} />
      <svg style={{position: 'absolute', inset: 0, opacity: 0.08, mixBlendMode: 'overlay'}} width={1080} height={1920}><rect width={1080} height={1920} filter="url(#grain30)" /></svg>
      <Captions t={t} />
    </AbsoluteFill>
  );
};
