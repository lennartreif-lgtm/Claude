import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing, random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {LightLeak} from '@remotion/light-leaks';
import {fitText} from '@remotion/layout-utils';
import {C, F} from './theme';
import {clamp, lerp, sp, Txt, Abs, Slam, Rise, Pop, Reveal, Marker, Stutter, Glow, Floor, Layer, Klammer, Notiz, Fig, Bubble, Phone, BoilDefs, Doodle, Rough, SeriesBadge, Maskottchen} from './components/Kit';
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
const LEADS = [0, 0.05, 0.3, 0.35, 0.45, 0.45, 0.4, 0.1, 0.3, 0.12, 0.35];
const FROM = SCENE_LINE.map((l, i) => (i === 0 ? 0 : SEGS[l].start - LEADS[i]));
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
        <SeriesBadge nr={1} y={660} lt={lt - 0.05} />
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

// Echte Feed-Oberfläche: Leiste rechts, Name und Text unten, Fortschrittsbalken. Gehört zum Post und wischt mit.
const IconPath: Record<string, string> = {
  heart: 'M12 21.2s-7.6-4.6-9.7-9.3C.8 8.3 3 4.4 6.7 4.4c2.1 0 3.6 1.2 4.4 2.7.8-1.5 2.3-2.7 4.4-2.7 3.7 0 5.9 3.9 4.4 7.5-2.1 4.7-9.9 9.3-9.9 9.3z',
  chat: 'M12 3.5c5.2 0 9.4 3.5 9.4 7.9s-4.2 7.9-9.4 7.9c-1.1 0-2.1-.1-3.1-.4L4 21l1.3-4.2C3.8 15.4 2.6 13.5 2.6 11.4c0-4.4 4.2-7.9 9.4-7.9z',
  save: 'M6 3h12a1 1 0 0 1 1 1v17l-7-4.6L5 21V4a1 1 0 0 1 1-1z',
  share: 'M13.5 4.5 22 11.6l-8.5 7.2v-4.3c-5.4 0-8.9 1.6-11.5 5.6.9-6 4.4-10.6 11.5-11.4V4.5z',
};
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')}K` : String(n));
const Post: React.FC<{k: number; l: number; t: number; children: React.ReactNode}> = ({k, l, t, children}) => {
  const [line, likes, tag] = POSTS[k];
  const liked = k === 5 && l > 0.9;
  const vals = [likes + (liked ? 1 : 0), Math.floor(likes / 31), Math.floor(likes / 54), Math.floor(likes / 120)];
  const ws = WORDS.filter((w) => w.line === line);
  const cur = ws.reduce((m, w, j) => (t >= w.start - 0.05 ? j : m), -1);
  const dur = TO[k] - FROM[k];
  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 72%, rgba(0,0,0,0.75) 100%)'}} />
      <div style={{position: 'absolute', right: 28, top: 900, width: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
        <div style={{width: 104, height: 104, borderRadius: 52, background: 'linear-gradient(140deg, #3A3A44, #1C1C22)', border: '4px solid #fff', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: F.sans, fontWeight: 900, fontSize: 40, color: C.gold}}>du
          <div style={{position: 'absolute', bottom: -18, width: 40, height: 40, borderRadius: 20, background: '#FE2C55', color: '#fff', fontSize: 34, lineHeight: '38px', textAlign: 'center'}}>+</div></div>
        {(['heart', 'chat', 'save', 'share'] as const).map((n, j) => {
          const pop = n === 'heart' && liked ? 1 + 0.35 * Math.max(0, Math.sin(Math.min(1, (l - 0.9) / 0.3) * Math.PI)) : 1;
          return (
            <div key={n} style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <svg width={88} height={88} viewBox="0 0 24 24" style={{filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))', transform: `scale(${pop})`}}>
                <path d={IconPath[n]} fill={n === 'heart' && liked ? '#FE2C55' : n === 'save' && false ? C.gold : '#fff'} /></svg>
              <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 30, color: '#fff', textShadow: '0 2px 6px #000', marginTop: 4}}>{fmt(vals[j])}</div>
            </div>
          );
        })}
        <div style={{width: 92, height: 92, borderRadius: 46, background: 'radial-gradient(circle, #555 0 18%, #111 19% 100%)', border: '10px solid #222', transform: `rotate(${t * 120}deg)`}} />
      </div>
      <div style={{position: 'absolute', left: 36, right: 190, bottom: 130, fontFamily: F.sans, color: '#fff', textShadow: '0 2px 8px #000'}}>
        <div style={{fontWeight: 800, fontSize: 42}}>@du</div>
        <div style={{fontWeight: 600, fontSize: 40, lineHeight: 1.25, marginTop: 10}}>
          {ws.map((w, j) => <span key={j} style={{color: j === cur ? C.gold : j < cur ? '#fff' : 'rgba(255,255,255,0.45)'}}>{w.text} </span>)}
          <span style={{color: 'rgba(255,255,255,0.8)', fontWeight: 700}}>{tag}</span>
        </div>
        <div style={{fontWeight: 600, fontSize: 32, marginTop: 14, opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden'}}>♫ Originalton · du · Originalton · du</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, height: 6, background: 'rgba(255,255,255,0.25)'}}>
        <div style={{width: `${Math.min(100, (l / dur) * 100)}%`, height: '100%', background: '#fff'}} /></div>
    </AbsoluteFill>
  );
};
const Tabs: React.FC<{o: number}> = ({o}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 90, display: 'flex', justifyContent: 'center', gap: 46, fontFamily: F.sans, fontSize: 40, fontWeight: 700, opacity: o, textShadow: '0 2px 8px #000'}}>
    <span style={{color: 'rgba(255,255,255,0.6)'}}>Folge ich</span>
    <span style={{color: '#fff', borderBottom: '5px solid #fff', paddingBottom: 8}}>Für dich</span>
  </div>
);
// Daumen, der auf das Glas drückt (realistischer Schatten, beim Drücken leicht platt)
const Thumb: React.FC<{x: number; y: number; press: number; o: number}> = ({x, y, press, o}) => (
  <svg style={{position: 'absolute', left: x - 110, top: y - 90, overflow: 'visible', opacity: o, filter: 'drop-shadow(0 24px 30px rgba(0,0,0,0.55))'}} width={220} height={700}>
    <defs><linearGradient id="skin" x1="0" x2="1"><stop offset="0" stopColor="#E9B999" /><stop offset="0.55" stopColor="#F4CBAE" /><stop offset="1" stopColor="#D79F7E" /></linearGradient></defs>
    <path d={`M 30 ${120 + press * 6} C 30 40, 190 40, 190 ${120 + press * 6} L 205 700 L 15 700 Z`} fill="url(#skin)" transform={`scale(1 ${1 - press * 0.03})`} />
    <path d="M 62 86 C 66 46, 154 46, 158 86 C 160 116, 60 116, 62 86 Z" fill="#F8DDCB" stroke="#D9A88A" strokeWidth={3} />
  </svg>
);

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
        <Maskottchen lt={lt} at={0.3} dur={1.5} />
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
  // 6 Forscher bezahlten Leute, Facebook abzuschalten. Echtes Facebook-Blau, Finger tippt auf "Deaktivieren"
  ({lt, f}) => {
    const be = at(E.bezahlten, 6), fb = at(E.facebook, 6), ab = at(E.abschalten, 6);
    const tap = ab - 0.15;
    const press = lt > tap && lt < tap + 0.18 ? 1 : 0;
    const done = lt > tap + 0.18;
    const icon = sp(lt, Math.max(0.05, fb - 0.6), {damping: 14, stiffness: 160, mass: 0.7});
    const card = sp(lt, Math.max(0.2, fb - 0.1), {damping: 16, stiffness: 150, mass: 0.7});
    const fx = lerp(lt, tap - 0.5, tap, 1150, 560, Easing.out(Easing.cubic)), fy = lerp(lt, tap - 0.5, tap, 1900, 1335, Easing.out(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={760} r={560} color="#0866FF" o={0.28 * (done ? 0.4 : 1)} />
        {Array.from({length: 7}).map((_, k) => {
          const tk = be - 0.2 + k * 0.12, y = (lt - tk) * 900 - 160;
          return lt < tk || y > 2000 ? null : <div key={k} style={{position: 'absolute', left: 60 + random(`m31${k}`) * 880, top: y, width: 150, height: 76, borderRadius: 8, background: '#3D8B5A', opacity: 0.85,
            border: '4px solid #CDE7C8', transform: `rotate(${(random(`r31${k}`) - 0.5) * 50 + Math.sin((lt - tk) * 3 + k) * 20}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 42, color: '#CDE7C8'}}>$</div>;
        })}
        <svg style={{position: 'absolute', left: 540 - 170, top: 520, overflow: 'visible', transform: `scale(${icon})`, transformOrigin: '170px 170px', filter: done ? 'grayscale(1) brightness(0.6)' : 'drop-shadow(0 20px 50px rgba(8,102,255,0.5))'}} width={340} height={340} viewBox="0 0 100 100">
          <defs><clipPath id="fbc"><circle cx={50} cy={50} r={50} /></clipPath></defs>
          <circle cx={50} cy={50} r={50} fill="#0866FF" />
          <path clipPath="url(#fbc)" fill="#FFFFFF" d="M 57.5 100 L 57.5 63.5 L 69.5 63.5 L 71.8 49.5 L 57.5 49.5 L 57.5 41 C 57.5 37 59.4 34 65 34 L 72.2 34 L 72.2 22 C 70.9 21.8 66.6 21.2 61.7 21.2 C 51.4 21.2 43.6 27.5 43.6 39.6 L 43.6 49.5 L 31.5 49.5 L 31.5 63.5 L 43.6 63.5 L 43.6 100 Z" />
        </svg>
        <div style={{position: 'absolute', left: 110, right: 110, top: 1000, borderRadius: 34, background: '#1C1C1E', padding: '34px 40px', transform: `translateY(${(1 - card) * 120}px)`, opacity: card,
          boxShadow: '0 30px 80px rgba(0,0,0,0.6)', fontFamily: F.sans}}>
          <div style={{fontWeight: 800, fontSize: 44, color: C.white}}>Konto deaktivieren</div>
          <div style={{fontWeight: 600, fontSize: 30, color: 'rgba(245,242,234,0.55)', marginTop: 10}}>für 4 Wochen</div>
          <div style={{marginTop: 34, height: 110, borderRadius: 22, background: done ? '#2C2C2E' : '#0866FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 44,
            color: done ? 'rgba(245,242,234,0.7)' : C.white, transform: `scale(${press ? 0.96 : 1})`}}>{done ? 'Deaktiviert ✓' : 'Deaktivieren'}</div>
        </div>
        {lt > tap - 0.55 && lt < tap + 0.9 && <Thumb x={fx} y={fy} press={press} o={lt > tap + 0.4 ? 1 - (lt - tap - 0.4) * 2 : 1} />}
        <Abs y={220}><Reveal lt={lt} at={0.02}><Fit text="Forscher zahlen Geld," max={110} /></Reveal></Abs>
        <Abs y={340}><Rise lt={lt} at={fb - 0.3}><Txt size={86} weight={800} color={C.dim}>fürs Abschalten.</Txt></Rise></Abs>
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
const IMPACTS: [number, number][] = [[E.fresse, 12], [E.einsam, 18], [E.aha, 22], [E.du10, 10], [E.taube, 18], [E.drei12 + 0.08, 12]];
const PUNCH: [number, number, number, number][] = [[E.einsam, 540, 520, 0.07], [E.aha, 540, 300, 0.08], [E.zufaellig, 540, 1650, 0.06], [E.taube, 540, 430, 0.09], [E.drei12, 540, 700, 0.06]];
const cam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) { const d = t - i; if (d >= 0 && d < 0.8) amp += a * Math.exp(-d * 6); }
  let ps = 0, px = 540, py = 960, fast = false;
  for (const [i, x, y, a] of PUNCH) {
    const d = t - i;
    if (d >= -0.02 && d < 2.0) {
      const e = d < 0.18 ? Easing.inOut(Easing.sin)(Math.max(0, d) / 0.18) : Math.exp(-(d - 0.18) * 1.6);
      if (d < 0.2) fast = true;
      if (a * e > ps) { ps = a * e; px = x; py = y; }
    }
  }
  const drift = 1 + 0.012 * Math.sin((t / END) * Math.PI * 2 * 3);
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03, s: drift, amp, ps, px, py, fast};
};

type Tr = 'cut' | 'flash' | 'tiktok' | 'soft' | 'drop';
const TRANS: Tr[] = ['cut', 'cut', 'soft', 'soft', 'tiktok', 'tiktok', 'tiktok', 'flash', 'soft', 'cut', 'drop'];
const TRDUR: Partial<Record<Tr, number>> = {tiktok: 0.62, soft: 0.5, drop: 0.6};
const NO_CAP = new Set([0, 1, 2, 3, 4, 5, 6, 8, 10, 11, 12]);
// Die drei Ertappt-Momente sind Posts in deinem Feed: Szene -> [Zeile, Likes, Hashtag]
const POSTS: Record<number, [number, number, string]> = {3: [4, 18400, '#produktiv #lernen'], 4: [5, 2300, '#familie'], 5: [6, 96100, '#nurnocheins']};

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
  let body: React.ReactNode = null;
  let overlay: React.ReactNode = null;
  const wrap = (k: number, el: React.ReactNode, l: number) => (POSTS[k] ? <Post k={k} l={l} t={t}>{el}</Post> : el);
  if (inTr) {
    if (kind === 'tiktok') {
      // wie beim echten Wischen: Daumen zieht an, das Video folgt dem Finger, loslassen, es rastet weich ein
      const drag = Easing.out(Easing.quad)(Math.min(1, p / 0.3));
      const rel = p < 0.3 ? 0 : Easing.out(Easing.cubic)((p - 0.3) / 0.7);
      const off = -drag * 240 - rel * (1920 - 240);
      body = (
        <AbsoluteFill style={{background: '#000'}}>
          <Layer style={{transform: `translateY(${off}px)`}}>{wrap(i - 1, prev, t - FROM[i - 1])}</Layer>
          <Layer style={{transform: `translateY(${off + 1920}px)`}}>{wrap(i, cur, lt)}</Layer>
        </AbsoluteFill>
      );
      overlay = <Thumb x={760} y={1560 - drag * 240 - rel * 260} press={p < 0.3 ? 1 : 0} o={p < 0.3 ? Math.min(1, p / 0.1) : Math.max(0, 1 - (p - 0.3) / 0.35)} />;
    } else if (kind === 'soft') {
      const q = Easing.inOut(Easing.cubic)(p);
      body = (
        <>
          <Layer style={{opacity: 1 - q, transform: `scale(${1 + q * 0.08})`, filter: `blur(${q * 14}px)`}}>{wrap(i - 1, prev, t - FROM[i - 1])}</Layer>
          <Layer style={{opacity: q, transform: `scale(${1.06 - q * 0.06})`, filter: `blur(${(1 - q) * 14}px)`}}>{wrap(i, cur, lt)}</Layer>
        </>
      );
    } else if (kind === 'drop') {
      const b = Easing.out(Easing.back(1.1))(p);
      body = <><Layer style={{filter: `brightness(${1 - p * 0.5})`, transform: `scale(${1 - p * 0.04})`}}>{prev}</Layer><Layer style={{transform: `translateY(${(b - 1) * 1920}px)`, boxShadow: '0 -30px 80px rgba(0,0,0,0.7)'}}>{cur}</Layer></>;
    }
  } else {
    body = <Layer>{wrap(i, cur, lt)}</Layer>;
  }
  const tabsO = [3, 4, 5].includes(i) ? (i === 3 ? Math.min(1, lt / 0.4) : 1) : i === 6 && inTr ? 1 - p : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${1.03 * c.s})`}}>
      <AbsoluteFill style={{transform: `translate(${c.px}px, ${c.py}px) scale(${1 + c.ps}) translate(${-c.px}px, ${-c.py}px)`}}>
        <AbsoluteFill style={{filter: 'url(#boil)'}}>{body}</AbsoluteFill>
      </AbsoluteFill>
      {tabsO > 0 && <Tabs o={tabsO} />}
      {overlay}
    </AbsoluteFill>
  );
};

// Zeitfenster mit schneller Bewegung: dort rechnet die Kamera echte Bewegungsunschärfe
const FAST: [number, number][] = [
  ...FROM.slice(1).map((s, k) => [s, s + (TRDUR[TRANS[k + 1]] ?? 0.12)] as [number, number]),
  ...PUNCH.map(([s]) => [s - 0.02, s + 0.2] as [number, number]),
  [FROM[1] + 0.1, E.einsam + 0.2],
];

export const Doom30: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const c = cam(t, f);
  const i = sceneAt(t);
  const lt = t - FROM[i];
  const blur = FAST.some(([a, b]) => t >= a && t <= b);
  const flash = Math.max(TRANS[i] === 'flash' ? Math.exp(-lt * 7) * 0.5 : 0, t >= E.aha ? Math.exp(-(t - E.aha) * 6) * 0.35 : 0);
  const rgb = c.amp > 10 ? Math.min(8, (c.amp - 10) * 0.6) : 0;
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
