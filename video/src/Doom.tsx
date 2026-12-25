import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate, Easing, random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, F} from './theme';
import {clamp, lerp, sp, Txt, Abs, Slam, Rise, Pop, Reveal, Marker, Stutter, Glow, Floor, TopFade, Layer, DrawOn, Klammer, Notiz, Fig, Taube, Bubble, Phone, BoilDefs} from './components/Kit';
import tl from '../public/ep-doom/timeline.json';

// Paket 28 "Doomscrolling". Belege: Allcott, Braghieri, Eichmeyer & Gentzkow 2020 (AER 110, Experiment 2018),
// Hunt, Marx, Lipson & Young 2018 (J. Social and Clinical Psychology 37), Ferster & Skinner 1957.
// Erstes Video mit dem Kanal-Baukasten (components/Kit.tsx): Gold-Klammer, Randnotizen in Handschrift, Linien-Boil,
// Taube als Figur mit Vorbereitung (Szene 3, Fenster in Szene 5, Handy in Szene 3) und Auflösung (Szene 18),
// Rückgriff: der Abspielbalken aus der Brücke (Szene 2) läuft in Szene 14 ans Ende.
// Übergänge neu: Feed-Wisch, Papierriss, Fallkarte, Licht aus, Drehung, Teilung, Tintenfleck, Lichtleck, Bandspulen.
// Alles gezeichnet, keine Fotos, keine Musik (der Nutzer legt "Dreamers" in TikTok darunter).
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const DOOM_DURATION = Math.round(END * 30);

// ---------- Szenenplan ----------
const SCENE_LINE = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 17, 18, 19, 21, 22, 23, 24, 25, 27, 28, 30];
const LEAD = 0.2;
const FROM = SCENE_LINE.map((l, i) => (i === 0 ? 0 : Math.max(SEGS[l].start - LEAD, SEGS[SCENE_LINE[i - 1]].start + 0.4)));
FROM[1] = SEGS[2].start - 0.05; // Rückzug beginnt genau mit "Dabei"
FROM[24] = SEGS[30].start - 0.05;
const TO = FROM.map((_, i) => (i < FROM.length - 1 ? FROM[i + 1] : END));
const sceneAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < FROM.length; i++) if (t >= FROM[i]) k = i;
  return k;
};
const at = (key: number, scene: number) => key - FROM[scene];

// ---------- wiederkehrende Bilder ----------
export const HookText: React.FC<{s?: number; o?: number; y?: number}> = ({s = 1, o = 1, y = 140}) => (
  <Abs y={y} style={{opacity: o, transform: `scale(${s})`, transformOrigin: '50% 0%'}}>
    <Txt size={170} weight={900} style={{letterSpacing: -4}}>HALT DEINE</Txt>
    <Txt size={210} weight={900} color={C.red} style={{letterSpacing: -5}}>FRESSE.</Txt>
  </Abs>
);
export const CARD = ['#2B2B36', '#3A2E2A', '#243139', '#38263A', '#2E3527'];
// Endlos-Feed aus Karten, die nach oben rauschen
export const FeedWall: React.FC<{t: number; speed?: number; o?: number; blur?: number}> = ({t, speed = 1400, o = 1, blur = 0}) => (
  <AbsoluteFill style={{opacity: o, filter: blur ? `blur(${blur}px)` : undefined}}>
    {[0, 1, 2].map((c) => {
      const off = ((t * speed * (1 + c * 0.18) + c * 300) % 520);
      return Array.from({length: 6}).map((_, r) => {
        const y = r * 520 - off - 60;
        const kind = Math.floor(random(`fw${c}-${Math.floor((t * speed * (1 + c * 0.18) + c * 300) / 520) + r}`) * 4);
        return (
          <div key={`${c}-${r}`} style={{position: 'absolute', left: 24 + c * 352, top: y, width: 328, height: 490, borderRadius: 34,
            background: CARD[(r + c * 2 + Math.floor(t * 3)) % CARD.length], border: '3px solid rgba(245,242,234,0.12)', overflow: 'hidden'}}>
            <svg width={328} height={490} style={{position: 'absolute', left: 0, top: 0}}>
              {kind === 0 && <path d="M134 200 L134 290 L208 245 Z" fill="rgba(245,242,234,0.55)" />}
              {kind === 1 && <path d="M164 300 C110 260 100 210 136 200 C152 196 162 208 164 218 C166 208 176 196 192 200 C228 210 218 260 164 300 Z" fill={C.red} opacity={0.8} />}
              {kind === 2 && <g stroke="rgba(245,242,234,0.6)" strokeWidth={9} fill="none" strokeLinecap="round"><circle cx={164} cy={190} r={36} /><path d="M164 226 L164 320 M164 250 L120 300 M164 250 L208 300" /></g>}
              {kind === 3 && <g><circle cx={164} cy={230} r={60} fill={C.gold} opacity={0.7} /><path d="M70 330 Q164 270 258 330" stroke="rgba(245,242,234,0.5)" strokeWidth={10} fill="none" /></g>}
              <rect x={24} y={400} width={200} height={18} rx={9} fill="rgba(245,242,234,0.25)" />
              <rect x={24} y={430} width={130} height={14} rx={7} fill="rgba(245,242,234,0.15)" />
            </svg>
          </div>
        );
      });
    })}
  </AbsoluteFill>
);
// Sofa in Nahaufnahme, Figur liegt mit Handy. Kein Hintergrund: der Raum drumherum ist dieselbe Farbe.
export const Sofa: React.FC<{x?: number; y?: number; s?: number}> = ({x = 540, y = 1420, s = 1}) => (
  <svg style={{position: 'absolute', left: x - 470 * s, top: y - 260 * s, overflow: 'visible'}} width={940 * s} height={400 * s} viewBox="0 0 940 400">
    <rect x={20} y={40} width={900} height={190} rx={70} fill="#4A3426" stroke={C.white} strokeWidth={8} />
    <rect x={0} y={170} width={940} height={150} rx={60} fill="#5A3E2C" stroke={C.white} strokeWidth={8} />
    <rect x={-20} y={110} width={120} height={220} rx={50} fill="#5A3E2C" stroke={C.white} strokeWidth={8} />
    <rect x={840} y={110} width={120} height={220} rx={50} fill="#5A3E2C" stroke={C.white} strokeWidth={8} />
    <path d="M90 320 L80 390 M850 320 L860 390" stroke={C.white} strokeWidth={10} strokeLinecap="round" />
  </svg>
);
export const Lieger: React.FC<{lt: number; x?: number; y?: number; s?: number; face?: 'closed' | 'flat'; glow?: number}> = ({lt, x = 760, y = 1300, s = 1.1, face = 'flat', glow = 1}) => (
  <Fig x={x} y={y} s={s} rot={-90} arm="phone2" face={face} glow={glow * (0.85 + 0.15 * Math.sin(lt * 7))} />
);
export const Kerze: React.FC<{x: number; y: number; lt: number; k: number}> = ({x, y, lt, k}) => (
  <svg style={{position: 'absolute', left: x - 30, top: y - 160, overflow: 'visible'}} width={60} height={160}>
    <circle cx={30} cy={40} r={60} fill="url(#kitPhoneGlow)" opacity={0} />
    <ellipse cx={30 + noise2D('kx' + k, lt * 3, 0) * 4} cy={44} rx={12 + noise2D('kr' + k, lt * 4, 0) * 2} ry={26} fill={C.gold} opacity={0.95} />
    <ellipse cx={30} cy={52} rx={5} ry={12} fill="#FFF3D6" />
    <rect x={14} y={70} width={32} height={90} rx={6} fill={C.white} />
  </svg>
);
// Wellness-Nahaufnahme für "Entspannung"
export const SofaClose: React.FC<{lt: number}> = ({lt}) => (
  <>
    <Glow x={540} y={1250} r={700} color={C.gold} o={0.13} />
    <Glow x={430} y={1080} r={300} color="#7FA8FF" o={0.22 + 0.04 * Math.sin(lt * 7)} />
    <Sofa />
    <Lieger lt={lt} face="closed" />
    {[0, 1, 2].map((k) => <Kerze key={k} x={180 + k * 70} y={1740 - (k % 2) * 30} lt={lt} k={k} />)}
    {[0, 1, 2, 3, 4].map((k) => {
      const tw = (Math.sin(lt * 4 + k * 1.7) + 1) / 2;
      return <svg key={k} style={{position: 'absolute', left: 200 + k * 170, top: 760 + (k % 2) * 120, overflow: 'visible', opacity: 0.3 + 0.7 * tw}} width={40} height={40}>
        <path d="M20 0 L24 16 L40 20 L24 24 L20 40 L16 24 L0 20 L16 16 Z" fill={C.gold} transform={`scale(${0.6 + 0.6 * tw})`} transform-origin="20 20" />
      </svg>;
    })}
  </>
);
// Weit draußen: Fenster, in denen Menschen zusammen sind (Koordinaten des Sofa-Bildes, nur beim Rückzug sichtbar)
export const FERNE: [number, number, number][] = [[-1900, 400, 2], [-1500, 1700, 3], [-2400, 2600, 2], [2300, 300, 3], [2700, 1500, 2], [1900, 2900, 2], [-300, -1600, 3], [600, 3600, 2], [-1200, -900, 2], [1500, -1300, 2]];
export const Ferne: React.FC<{lt: number; o: number}> = ({lt, o}) => (
  <>
    {FERNE.map(([x, y, n], k) => (
      <div key={k} style={{position: 'absolute', left: x * 1.5 - 260, top: y * 1.4 - 330, width: 520, height: 560, opacity: o, transform: 'scale(2.6)'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(180deg, #4A3A22, #2B2216)', border: `10px solid ${C.gold}`, boxShadow: `0 0 160px rgba(217,168,78,0.45)`}} />
        {Array.from({length: n}).map((_, j) => <Fig key={j} x={140 + j * (260 / Math.max(1, n - 1)) * (n > 1 ? 1 : 0)} y={530} s={0.95} face="happy" color={C.white}
          arm={j % 2 ? 'up' : 'wave'} flip={j % 2 === 1} step={lt * 6 + j} />)}
      </div>
    ))}
  </>
);
export const ZoomOut: React.FC<{z: number; lt: number}> = ({z, lt}) => (
  <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 1150px'}}>
    <Ferne lt={lt} o={interpolate(z, [0.25, 0.55], [1, 0], clamp)} />
    <SofaClose lt={lt} />
  </AbsoluteFill>
);

type HookK = {ent: number};
const HookScene: React.FC<{lt: number; k: HookK}> = ({lt, k}) => {
  const cut = Math.min(k.ent - 0.06, 1.4);
  if (lt < cut) {
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <FeedWall t={lt + 0.4} speed={1500} blur={2} o={0.85} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 60%, rgba(14,14,17,0.25) 0%, rgba(14,14,17,0.85) 75%)'}} />
        <Glow x={540} y={1250} r={520} color="#7FA8FF" o={0.2} />
        <TopFade />
        <HookText y={250} s={0.97 - Math.min(lt, 0.25) * 0.12} />
      </AbsoluteFill>
    );
  }
  const l2 = lt - cut;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{transform: `scale(${1.08 - Math.min(l2, 2) * 0.04})`, transformOrigin: '540px 1150px'}}>
        <SofaClose lt={lt} />
      </AbsoluteFill>
      <Abs y={300}><Reveal lt={l2} at={0}><Txt size={96} weight={700} color={C.dim}>Du nennst es</Txt></Reveal></Abs>
      <Abs y={410}><Slam lt={lt} at={Math.max(cut, k.ent - 0.05)} from={1.4}><Txt size={140} serif color={C.gold}>Entspannung.</Txt></Slam></Abs>
    </AbsoluteFill>
  );
};
const PullScene: React.FC<{lt: number; d: number; ein: number; dabei: number}> = ({lt, ein}) => {
  const z = lerp(lt, 0.05, ein + 0.15, 1, 0.13, Easing.inOut(Easing.exp));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <ZoomOut z={z} lt={lt} />
      <Abs y={300}><Reveal lt={lt} at={0.05}><Txt size={70} weight={700}>Dabei macht dein Handy dich</Txt></Reveal></Abs>
      <Abs y={430}><Slam lt={lt} at={ein - 0.04} from={2.4}><Klammer lt={lt} at={ein + 0.08} color={C.red}><Txt size={190} weight={900} color={C.red} style={{letterSpacing: -5}}>EINSAM.</Txt></Klammer></Slam></Abs>
      <Notiz lt={lt} at={ein + 0.45} x={300} y={1450} tx={505} ty={1300} text="das bist du" anchor="c" />
    </AbsoluteFill>
  );
};
// Abspielbalken: Brücke (Szene 2) und Rückgriff (Szene 14)
export const Scrubber: React.FC<{y: number; head: number; pin: number; open?: number; w?: number}> = ({y, head, pin, open = 0, w = 900}) => {
  const x0 = 540 - w / 2;
  return (
    <div style={{position: 'absolute', left: x0, top: y, width: w, height: 16}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 8, background: 'rgba(245,242,234,0.2)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${head * 100}%`, borderRadius: 8, background: C.red, boxShadow: `0 0 18px ${C.red}`}} />
      <div style={{position: 'absolute', left: `${head * 100}%`, top: -14, width: 44, height: 44, borderRadius: 22, background: C.white, transform: 'translateX(-50%)', boxShadow: '0 4px 20px rgba(0,0,0,0.7)'}} />
      {pin > 0 && (
        <div style={{position: 'absolute', left: '100%', top: -130 - (1 - pin) * 300, transform: `translateX(-50%) scale(${1 + open * 0.4})`, opacity: Math.min(1, pin * 2), transformOrigin: '50% 100%'}}>
          <div style={{background: open > 0 ? C.white : C.gold, color: C.bg, fontFamily: F.sans, fontWeight: 900, fontSize: 40, padding: '10px 22px', borderRadius: 16, whiteSpace: 'nowrap', transform: 'translateX(-30%)',
            boxShadow: `0 0 ${30 + open * 120}px ${C.gold}`}}>ANTWORT</div>
          <div style={{width: 6, height: 70, background: C.gold, margin: '0 auto', transform: 'translateX(-30%)'}} />
        </div>
      )}
    </div>
  );
};
// kleine Bildschirm-Welten: Strand, Party, Paar
export const ScreenLife: React.FC<{k: number; lt: number; w?: number; h?: number}> = ({k, lt, w = 300, h = 300}) => (
  <svg width={w} height={h} viewBox="0 0 300 300" style={{position: 'absolute', left: 0, top: 0}}>
    {k % 3 === 0 && <g>
      <rect width={300} height={300} fill="#2F6E8E" /><rect y={190} width={300} height={110} fill="#E2C48A" />
      <circle cx={220} cy={80} r={40} fill={C.gold} /><path d={`M0 ${180 + Math.sin(lt * 3) * 6} Q75 ${165} 150 ${180} T300 ${178}`} stroke={C.white} strokeWidth={8} fill="none" />
      <g stroke={C.bg} strokeWidth={7} fill="none" strokeLinecap="round"><circle cx={110} cy={170} r={14} /><path d="M110 184 L110 230 M110 196 L88 174 M110 196 L132 174 M110 230 L96 258 M110 230 L124 258" /></g>
    </g>}
    {k % 3 === 1 && <g>
      <rect width={300} height={300} fill="#2A1E3A" />
      {[0, 1, 2, 3].map((j) => <circle key={j} cx={40 + j * 75} cy={40} r={14} fill={[C.gold, C.red, '#4FB89A', C.white][j]} opacity={0.5 + 0.5 * Math.abs(Math.sin(lt * 5 + j))} />)}
      {[0, 1, 2].map((j) => <g key={j} stroke={C.white} strokeWidth={7} fill="none" strokeLinecap="round" transform={`translate(${60 + j * 90} ${150 + Math.abs(Math.sin(lt * 8 + j)) * -14})`}>
        <circle cy={0} r={16} /><path d="M0 16 L0 70 M0 30 L-24 4 M0 30 L24 4 M0 70 L-16 104 M0 70 L16 104" /></g>)}
    </g>}
    {k % 3 === 2 && <g>
      <rect width={300} height={300} fill="#5A3A2E" /><circle cx={150} cy={110} r={70} fill="#E8823A" opacity={0.6} />
      <g stroke={C.white} strokeWidth={7} fill="none" strokeLinecap="round"><circle cx={115} cy={150} r={16} /><circle cx={185} cy={150} r={16} />
        <path d="M115 166 L115 230 M185 166 L185 230 M115 186 L150 200 L185 186 M115 230 L100 270 M115 230 L130 270 M185 230 L170 270 M185 230 L200 270" /></g>
      <path d="M150 112 C135 100 132 86 142 83 C147 82 150 86 150 89 C150 86 153 82 158 83 C168 86 165 100 150 112 Z" fill={C.red} />
    </g>}
  </svg>
);

// ---------- Szenen ----------
type SceneFC = React.FC<{lt: number; d: number}>;
const K0: HookK = {ent: E.entspannung};
const scenes: SceneFC[] = [
  // 0 Halt deine Fresse. Du nennst es Entspannung.
  ({lt}) => <HookScene lt={lt} k={K0} />,
  // 1 Dabei macht dein Handy dich einsam. Rückzug ins Leere
  ({lt, d}) => <PullScene lt={lt} d={d} ein={at(E.einsam, 1)} dabei={at(E.dabei, 1)} />,
  // 2 Brücke: Warum du nicht aufhören kannst? Sag ich dir am Ende. Gummiband-Handy, Abspielbalken mit Antwort am Ende
  ({lt}) => {
    const au = at(E.aufhoeren, 2), sa = at(E.sag, 2), en = at(E.ende, 2);
    const throwT = au + 0.3;
    const out = lt < throwT ? 0 : lt < throwT + 0.22 ? Easing.out(Easing.cubic)((lt - throwT) / 0.22) : 1 - sp(lt, throwT + 0.22, {damping: 7, stiffness: 160, mass: 0.6});
    const px = 600 + out * 330, py = 870 - out * 260, rot = out * 40;
    const jump = lt < en + 0.25 ? 0 : lt < en + 0.55 ? Easing.out(Easing.cubic)((lt - en - 0.25) / 0.3) : Math.max(0, 1 - sp(lt, en + 0.55, {damping: 9, stiffness: 200, mass: 0.6}));
    const head = 0.06 + jump * 0.3;
    const pin = lt < en ? 0 : sp(lt, en, {damping: 10, stiffness: 240, mass: 0.6});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1050} r={560} color="#7FA8FF" o={0.12} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <path d="M-60 1330 L360 1110" stroke={C.white} strokeWidth={70} strokeLinecap="round" />
          <circle cx={410} cy={1080} r={70} fill={C.bg} stroke={C.white} strokeWidth={11} />
          <path d={`M440 1050 Q${(440 + px) / 2 + 30} ${(1050 + py) / 2 + 80 - out * 60} ${px - 60} ${py + 120}`} stroke={C.gold} strokeWidth={6 + (1 - out) * 4} fill="none" opacity={0.9} />
        </svg>
        <Phone x={px} y={py} w={250} h={460} rot={-8 + rot} glow={0.9}>
          <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}><div style={{transform: 'scale(0.23)', transformOrigin: '0 0', width: 1080, height: 1920, position: 'absolute'}}><FeedWall t={lt} speed={900} /></div></div>
        </Phone>
        <Abs y={200}><Reveal lt={lt} at={0.02}><Txt size={92}>Warum du trotzdem</Txt></Reveal></Abs>
        <Abs y={315}><Reveal lt={lt} at={au - 0.45}><Txt size={92}><Marker lt={lt} at={au - 0.1} color={C.red} ink={C.white}>nicht aufhören</Marker> kannst?</Txt></Reveal></Abs>
        <Abs y={1430}><Rise lt={lt} at={sa - 0.1}><Txt size={76} serif color={C.gold}>Sag ich dir am Ende.</Txt></Rise></Abs>
        <Scrubber y={1620} head={head} pin={pin} />
        <Notiz lt={lt} at={en + 0.85} x={380} y={1790} tx={300} ty={1660} text="nicht vorspulen!" size={58} rot={-3} />
      </AbsoluteFill>
    );
  },
  // 3 Es hat mit Tauben zu tun. Taube spaziert rein, pickt auf ein Handy
  ({lt}) => {
    const ta = at(E.tauben, 3);
    const arrive = lerp(lt, 0, 0.9, 0, 1, Easing.out(Easing.quad));
    const x = 1300 - arrive * 820;
    const walking = arrive < 0.999;
    const peckT = Math.max(0, lt - (ta + 0.5));
    const peck = peckT > 0 && peckT < 0.51 ? Math.max(0, Math.sin((peckT / 0.17) * Math.PI)) : 0;
    const puff = lerp(lt, ta - 0.35, ta - 0.05) * (1 - lerp(lt, ta + 0.3, ta + 0.5));
    const lit = peckT > 0.05 && Math.floor(peckT / 0.17) % 2 === 0 ? 1 : 0.4;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={560} y={1350} r={520} color={C.gold} o={0.13} />
        <Floor y={1560} o={0.3} />
        <Phone x={780} y={1530} w={150} h={70} glow={lit * (peckT > 0 ? 1 : 0)} style={{borderRadius: 14}}>
          <div style={{position: 'absolute', inset: 0, background: peckT > 0 ? `rgba(127,168,255,${0.3 + 0.5 * lit})` : '#111'}} />
        </Phone>
        <Taube x={x} y={1560} s={1.25} walk={walking ? lt * 14 : undefined} bob={walking ? (Math.sin(lt * 14) + 1) / 2 : 0} peck={peck} puff={puff} />
        <Abs y={250}><Reveal lt={lt} at={0.02}><Txt size={96} weight={700} color={C.dim}>Es hat mit</Txt></Reveal></Abs>
        <Abs y={370}><Slam lt={lt} at={ta - 0.05} from={2}><Klammer lt={lt} at={ta + 0.1}><Txt size={200} weight={900} color={C.gold} style={{letterSpacing: -5}}>TAUBEN</Txt></Klammer></Slam></Abs>
        <Abs y={610}><Rise lt={lt} at={ta + 0.3}><Txt size={80} weight={700}>zu tun.</Txt></Rise></Abs>
        <Notiz lt={lt} at={ta + 0.9} x={300} y={1180} tx={440} ty={1260} text="wirklich." size={60} />
      </AbsoluteFill>
    );
  },
  // 4 Du wolltest lernen. Drei Stunden später: Videos über Produktivität
  ({lt}) => {
    const le = at(E.lernen, 4), dr = at(E.drei5, 4), pr = at(E.produktiv, 4);
    const spin = lerp(lt, dr - 0.1, dr + 1.1, 0, 1, Easing.inOut(Easing.quad));
    const dust = lerp(lt, dr + 0.2, dr + 1.0);
    const ph = lt < pr - 0.15 ? 0 : sp(lt, pr - 0.15, {damping: 11, stiffness: 200, mass: 0.7});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={650} y={1150} r={460} color={C.gold} o={0.16} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <path d="M60 1380 L1020 1380 M140 1380 L140 1700 M940 1380 L940 1700" stroke={C.white} strokeWidth={10} strokeLinecap="round" />
          {/* Lampe */}
          <path d="M880 1380 L860 1110 L760 1060" stroke={C.white} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M700 1040 L800 1000 L820 1080 Z" fill={C.gold} stroke={C.white} strokeWidth={6} strokeLinejoin="round" />
          {/* Buch */}
          <path d="M520 1370 L660 1330 L800 1370 L800 1380 L520 1380 Z" fill={C.white} stroke={C.white} strokeWidth={4} />
          <path d="M660 1330 L660 1376" stroke={C.bg} strokeWidth={4} />
          {dust > 0 && Array.from({length: 26}).map((_, k) => <circle key={k} cx={530 + random(`d${k}`) * 260} cy={1340 + random(`e${k}`) * 30 - (1 - dust) * 120} r={3 + random(`f${k}`) * 4}
            fill="rgba(160,150,140,0.9)" opacity={dust} />)}
          <DrawOn p={lerp(lt, dr + 0.6, dr + 1.4)} d="M800 1380 L860 1300 M800 1380 L880 1350 M800 1380 L840 1270 M820 1350 Q835 1330 850 1340 M835 1310 Q850 1300 868 1322" color="rgba(245,242,234,0.7)" w={3} len={400} />
          {/* Uhr */}
          <circle cx={820} cy={700} r={120} fill={C.bg} stroke={C.white} strokeWidth={10} />
          {Array.from({length: 12}).map((_, k) => <path key={k} d={`M${820 + Math.sin(k * Math.PI / 6) * 100} ${700 - Math.cos(k * Math.PI / 6) * 100} L${820 + Math.sin(k * Math.PI / 6) * 110} ${700 - Math.cos(k * Math.PI / 6) * 110}`} stroke={C.dim} strokeWidth={5} />)}
          <path d={`M820 700 L${820 + Math.sin(spin * Math.PI * 2 * 6) * 92} ${700 - Math.cos(spin * Math.PI * 2 * 6) * 92}`} stroke={C.gold} strokeWidth={8} strokeLinecap="round" />
          <path d={`M820 700 L${820 + Math.sin(Math.PI * 0.5 + spin * Math.PI) * 60} ${700 - Math.cos(Math.PI * 0.5 + spin * Math.PI) * 60}`} stroke={C.white} strokeWidth={11} strokeLinecap="round" />
        </svg>
        <Fig x={330} y={1700} s={0.95} sit arm="phone2" face="flat" glow={1} />
        <Pop lt={lt} at={dr - 0.05}><div style={{position: 'absolute', left: 250, top: 880, whiteSpace: 'nowrap', fontFamily: 'monospace', fontWeight: 700, fontSize: 46, color: C.white, background: 'rgba(14,14,17,0.8)',
          border: `3px solid ${C.white}`, padding: '6px 18px', transform: `skewX(-8deg) translateX(${noise2D('vh', lt * 20, 0) * 4}px)`}}>▶▶ 3 STUNDEN SPÄTER</div></Pop>
        {ph > 0 && (
          <Phone x={300} y={1000} w={360} h={620} rot={-6} glow={1} style={{transform: `rotate(-6deg) scale(${ph})`}}>
            <div style={{position: 'absolute', inset: 0, background: '#14141A'}}>
              <div style={{position: 'absolute', left: 20, right: 20, top: 120, height: 230, borderRadius: 18, background: '#2F3A52', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width={80} height={80}><path d="M20 10 L20 70 L70 40 Z" fill={C.white} /></svg>
              </div>
              <div style={{position: 'absolute', left: 24, right: 20, top: 372, fontFamily: F.sans, fontWeight: 900, fontSize: 38, color: C.white, lineHeight: 1.05}}>10 Hacks für mehr Produktivität</div>
              <div style={{position: 'absolute', left: 24, right: 24, top: 500, height: 8, borderRadius: 4, background: 'rgba(245,242,234,0.2)'}}>
                <div style={{width: `${lerp(lt, pr, pr + 2) * 70}%`, height: '100%', background: C.red, borderRadius: 4}} /></div>
            </div>
          </Phone>
        )}
        <Abs y={210}><Reveal lt={lt} at={0.02}><Txt size={100}>Du wolltest <Marker lt={lt} at={le - 0.05}>lernen.</Marker></Txt></Reveal></Abs>
        <Notiz lt={lt} at={pr + 0.55} x={720} y={1640} tx={480} ty={1240} text="Ironie." size={70} anchor="l" rot={-4} />
      </AbsoluteFill>
    );
  },
  // 5 Feierabend. Sofa, im Handy die Leben der anderen, Taube am Fenster
  ({lt}) => {
    const fe = at(E.feierabend, 5), fr = at(E.fremden, 5), le = at(E.leben6, 5);
    const k = Math.floor(Math.max(0, lt - fr + 0.3) / 0.55);
    const lens = lt < fr - 0.3 ? 0 : sp(lt, fr - 0.3, {damping: 12, stiffness: 200, mass: 0.6});
    return (
      <AbsoluteFill style={{background: '#101018'}}>
        {/* Fenster mit Abendhimmel und Taube */}
        <div style={{position: 'absolute', left: 70, top: 560, width: 330, height: 430, borderRadius: 12, background: 'linear-gradient(180deg, #2B3A66, #C46A4A)', border: `10px solid ${C.white}`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 10, background: C.white}} />
          <Taube x={180} y={420} s={0.55} bob={(Math.sin(lt * 3) + 1) / 2 * 0.6} />
        </div>
        <Glow x={560} y={1350} r={520} color="#7FA8FF" o={0.18} />
        <Sofa x={560} y={1560} s={0.95} />
        <Lieger lt={lt} x={820} y={1440} s={1.0} />
        {lens > 0 && (
          <>
            <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
              <path d={`M440 1180 L${640} ${1010}`} stroke={C.gold} strokeWidth={5} strokeDasharray="12 10" opacity={lens} />
            </svg>
            <div style={{position: 'absolute', left: 560, top: 620, width: 400, height: 400, borderRadius: 200, overflow: 'hidden', border: `10px solid ${C.gold}`, transform: `scale(${lens})`,
              boxShadow: '0 30px 90px rgba(0,0,0,0.8)'}}>
              <div style={{transform: 'scale(1.34)', transformOrigin: '0 0'}}><ScreenLife k={k} lt={lt} /></div>
            </div>
          </>
        )}
        <Abs y={200}><Slam lt={lt} at={fe - 0.05} from={1.6}><Txt size={120} serif color={C.gold}>Feierabend.</Txt></Slam></Abs>
        <Abs y={1100}><Reveal lt={lt} at={fr - 0.4}><Txt size={64} weight={700}>fremden Leuten <Marker lt={lt} at={le - 0.1}>beim Leben</Marker> zu.</Txt></Reveal></Abs>
      </AbsoluteFill>
    );
  },
  // 6 Dein Kind erzählt dir was. Ja, gleich. Und wischst weiter.
  ({lt}) => {
    const ki = at(E.kind, 6), ja = at(E.ja7, 6), wi = at(E.wischst, 6);
    const fade = lerp(lt, ja + 0.4, wi + 0.2);
    const turn = lt > wi + 0.25;
    const says = ['Guck mal!', 'Weißt du was?', 'Hörst du mir zu?'];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={760} y={1250} r={420} color="#7FA8FF" o={0.2} />
        <Glow x={280} y={1400} r={360} color={C.gold} o={0.12 * (1 - fade)} />
        <Floor y={1660} o={0.25} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <path d="M620 1420 L880 1420 M640 1420 L640 1660 M860 1420 L860 1660 M860 1420 L880 1140" stroke={C.white} strokeWidth={10} strokeLinecap="round" fill="none" />
        </svg>
        <Fig x={750} y={1660} s={0.95} sit flip arm="tap" face="flat" glow={1} />
        <Fig x={300} y={1660} s={0.55} arm={turn ? 'down' : 'wave'} face={fade > 0.5 ? 'sad' : 'happy'} flip={turn} o={1 - fade * 0.45} />
        {says.map((s, j) => {
          const tj = ki + 0.15 + j * 0.42;
          if (lt < tj) return null;
          return <div key={j} style={{opacity: 1 - fade * 0.75, transform: `translateY(${fade * (60 + j * 30)}px)`}}>
            <Bubble x={330} y={1310 - j * 130} text={s} size={40} s={sp(lt, tj, {damping: 9, stiffness: 280, mass: 0.55})} color={fade > 0.3 ? 'rgba(245,242,234,0.5)' : C.white} />
          </div>;
        })}
        {lt > ja - 0.05 && <Bubble x={760} y={1030} text="Ja, gleich." size={50} tail="r" color={C.gold} s={sp(lt, ja - 0.05, {damping: 9, stiffness: 280, mass: 0.6})} />}
        {lt > wi + 0.4 && <Bubble x={290} y={1430} text="…schon gut." size={34} color="rgba(245,242,234,0.45)" s={sp(lt, wi + 0.4, {damping: 14, stiffness: 160, mass: 0.7})} />}
        <Abs y={220}><Reveal lt={lt} at={0.02}><Txt size={100}>Dein Kind</Txt></Reveal></Abs>
        <Abs y={330}><Reveal lt={lt} at={ki + 0.2}><Txt size={88} weight={700} color={C.dim}>erzählt dir was.</Txt></Reveal></Abs>
        <Abs y={470}><Rise lt={lt} at={wi - 0.15}><Txt size={96} serif color={C.red}>Und wischst weiter.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 7 Ein Uhr nachts. Die Augen brennen. Noch ein Video.
  ({lt, d}) => {
    const au = at(E.augen, 7), br = at(E.brennen, 7), no = at(E.noch8, 7);
    const mins = Math.floor(Math.max(0, lt) * 7);
    const red = lerp(lt, br - 0.1, br + 0.8);
    const lid = 0.25 + 0.2 * lerp(lt, 0, d) + (Math.abs(Math.sin(lt * 1.7)) > 0.985 ? 0.5 : 0);
    const Eye: React.FC<{cx: number}> = ({cx}) => (
      <g>
        <clipPath id={`eye${cx}`}><path d={`M${cx - 190} 1000 Q${cx} ${820} ${cx + 190} 1000 Q${cx} ${1160} ${cx - 190} 1000 Z`} /></clipPath>
        <g clipPath={`url(#eye${cx})`}>
          <rect x={cx - 200} y={800} width={400} height={400} fill={`rgb(${237}, ${230 - red * 50}, ${218 - red * 70})`} />
          {[0, 1, 2, 3, 4, 5].map((k) => <DrawOn key={k} p={red} d={`M${cx + (k % 2 ? 190 : -190)} ${940 + k * 22} q${(k % 2 ? -1 : 1) * 50} ${-12 + k * 4} ${(k % 2 ? -1 : 1) * 95} ${8 - k * 3} t${(k % 2 ? -1 : 1) * 40} ${10}`} color={C.red} w={4} len={300} />)}
          <circle cx={cx + noise2D('ex', lt * 1.2, 0) * 12} cy={1000} r={78} fill="#4A3020" />
          <circle cx={cx + noise2D('ex', lt * 1.2, 0) * 12} cy={1000} r={36} fill="#050507" />
          <rect x={cx - 8 + noise2D('ex', lt * 1.2, 0) * 12} y={968} width={26} height={40} rx={4} fill="#BFD7FF" opacity={0.9} />
          <rect x={cx - 200} y={800} width={400} height={400 * lid * 0.55} fill="#2A2026" />
        </g>
        <path d={`M${cx - 190} 1000 Q${cx} ${820} ${cx + 190} 1000 Q${cx} ${1160} ${cx - 190} 1000 Z`} fill="none" stroke={C.white} strokeWidth={9} />
      </g>
    );
    return (
      <AbsoluteFill style={{background: '#07070C'}}>
        <Glow x={540} y={1000} r={620} color="#7FA8FF" o={0.16} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}><Eye cx={300} /><Eye cx={780} /></svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: 'monospace', fontWeight: 700, fontSize: 170, color: C.red,
          textShadow: `0 0 30px ${C.red}`, letterSpacing: 6}}>{`01:${String(Math.min(59, mins)).padStart(2, '0')}`}</div>
        <Abs y={440}><Reveal lt={lt} at={0.02}><Txt size={64} weight={700} color={C.dim}>Ein Uhr nachts.</Txt></Reveal></Abs>
        <Abs y={1260}><Rise lt={lt} at={br - 0.2}><Txt size={100} weight={900} color={C.red}>Die Augen brennen.</Txt></Rise></Abs>
        {lt > no - 0.05 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 1440, height: 380, overflow: 'hidden', maskImage: 'linear-gradient(180deg, black 40%, transparent)'}}>
            {[0, 1, 2, 3, 4].map((k) => {
              const tk = no + k * 0.2;
              const y = (k - lerp(lt, no, no + 1.2, 0, 2.2, Easing.out(Easing.quad))) * 110;
              return lt > tk - 0.05 ? <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 30 + y + 110 * 0, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700,
                fontSize: 84, color: k ? `rgba(245,242,234,${0.8 - k * 0.14})` : C.gold, transform: `translateY(${k * 110}px)`}}>Noch ein Video.</div> : null;
            })}
          </div>
        )}
      </AbsoluteFill>
    );
  },
  // 8 USA, 2018. Flagge aus Strichen
  ({lt}) => {
    const j = at(E.jahr, 8);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1150} r={620} o={0.12} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          {Array.from({length: 13}).map((_, k) => {
            const y = 900 + k * 42;
            const wv = (x: number) => Math.sin(x / 140 - lt * 4) * 18 * (x / 900);
            const dpath = `M140 ${y + wv(0)} ` + Array.from({length: 9}).map((__, s) => `L${140 + (s + 1) * 100} ${y + wv((s + 1) * 100)}`).join(' ');
            return <DrawOn key={k} p={lerp(lt, k * 0.04, 0.5 + k * 0.04)} d={dpath} color={k % 2 ? C.white : C.red} w={22} len={1100} />;
          })}
          <rect x={140} y={880} width={380} height={300} fill={C.bg} opacity={lerp(lt, 0.4, 0.7)} />
          {Array.from({length: 20}).map((_, k) => <circle key={k} cx={180 + (k % 5) * 75} cy={920 + Math.floor(k / 5) * 66} r={9} fill={C.white} opacity={lerp(lt, 0.5 + k * 0.02, 0.6 + k * 0.02)} />)}
          <path d="M140 860 L140 1700" stroke={C.white} strokeWidth={12} strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 280, display: 'flex', justifyContent: 'center', gap: 20}}>
          {'USA'.split('').map((c, k) => {
            const p = sp(lt, 0.02 + k * 0.07, {damping: 12, stiffness: 240, mass: 0.6});
            return <span key={k} style={{fontFamily: F.sans, fontWeight: 900, fontSize: 150, color: C.white, display: 'inline-block', transform: `translateY(${(1 - p) * -140}px)`, opacity: Math.min(1, p * 2)}}>{c}</span>;
          })}
        </div>
        <Abs y={470}><Slam lt={lt} at={j - 0.05} from={1.8}><Txt size={230} weight={900} color={C.gold} style={{letterSpacing: -8}}>2018</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 9 Forscher bezahlen Menschen dafür, Facebook vier Wochen lang abzuschalten
  ({lt}) => {
    const be = at(E.bezahlen, 9), fb = at(E.facebook, 9), vi = at(E.vier, 9), ab = at(E.abzuschalten, 9);
    const off = lerp(lt, ab, ab + 0.2, 0, 1, Easing.out(Easing.back(1.5)));
    const days = Math.floor(lerp(lt, vi, ab + 0.9, 0, 28, Easing.linear));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1000} r={520} color={off > 0.5 ? C.red : '#4A6FD0'} o={0.18} />
        {lt > be - 0.1 && Array.from({length: 9}).map((_, k) => {
          const tk = be - 0.1 + k * 0.08;
          const y = (lt - tk) * 1500 - 200;
          if (lt < tk || y > 2000) return null;
          return <div key={k} style={{position: 'absolute', left: 60 + random(`m${k}`) * 900, top: y, width: 170, height: 86, borderRadius: 8, background: '#3D8B5A', border: '4px solid #CDE7C8',
            transform: `rotate(${(random(`r${k}`) - 0.5) * 80 + (lt - tk) * 120}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 48, color: '#CDE7C8'}}>$</div>;
        })}
        <div style={{position: 'absolute', left: 390, top: 760, width: 300, height: 300, borderRadius: 70, background: '#3B5BCC', filter: `grayscale(${off})`, opacity: 1 - off * 0.4,
          transform: `scale(${sp(lt, fb - 0.1, {damping: 10, stiffness: 220, mass: 0.6})})`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}>
          <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 290, color: C.white, lineHeight: 0.8, transform: 'translate(30px, 20px)'}}>f</div>
        </div>
        {/* Schalter */}
        <div style={{position: 'absolute', left: 440, top: 1110, width: 200, height: 100, borderRadius: 50, background: off > 0.5 ? '#3A3A44' : '#4FB89A', border: `5px solid ${C.white}`}}>
          <div style={{position: 'absolute', top: 8, left: 8 + (1 - off) * 100, width: 74, height: 74, borderRadius: 37, background: C.white}} />
        </div>
        {off > 0.2 && <div style={{position: 'absolute', left: 540, top: 900, transform: `translate(-50%, -50%) rotate(-14deg) scale(${interpolate(off, [0, 1], [2.4, 1])})`, fontFamily: F.sans, fontWeight: 900, fontSize: 110,
          color: C.red, border: `10px solid ${C.red}`, borderRadius: 18, padding: '0 26px', background: 'rgba(14,14,17,0.6)'}}>AUS</div>}
        <div style={{position: 'absolute', left: 190, top: 1300, width: 700, display: 'flex', flexWrap: 'wrap', gap: 12, opacity: lt > vi - 0.2 ? 1 : 0}}>
          {Array.from({length: 28}).map((_, k) => (
            <div key={k} style={{width: 88, height: 60, borderRadius: 10, border: '3px solid rgba(245,242,234,0.35)', position: 'relative'}}>
              {k < days && <svg width={88} height={60} style={{position: 'absolute'}}><path d="M14 12 L74 48 M74 12 L14 48" stroke={C.gold} strokeWidth={7} strokeLinecap="round" /></svg>}
            </div>
          ))}
        </div>
        <Abs y={220}><Reveal lt={lt} at={0.02}><Txt size={70} weight={700}>Forscher bezahlen Menschen,</Txt></Reveal></Abs>
        <Abs y={330}><Reveal lt={lt} at={fb - 0.3}><Txt size={96}>damit sie <Marker lt={lt} at={ab - 0.05} color={C.red} ink={C.white}>abschalten.</Marker></Txt></Reveal></Abs>
        <Abs y={1660}><Rise lt={lt} at={vi - 0.1}><Txt size={80} weight={900} color={C.gold}>4 WOCHEN</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 10 Rate mal, wie viel freie Zeit sie plötzlich hatten. Sanduhr mit Herzschlag
  ({lt}) => {
    const r = at(E.rate, 10);
    const beat = Math.max(0, Math.sin((lt - 0.2) * (2 * Math.PI / 0.78))) ** 8;
    const sand = lerp(lt, 0, 3, 0, 1, Easing.linear);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1100} r={640} color={C.gold} o={0.1 + beat * 0.16} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transform: `scale(${1 + beat * 0.06})`, transformOrigin: '540px 1100px'}} width={1080} height={1920}>
          <path d="M360 760 L720 760 L720 790 Q720 980 560 1100 Q720 1220 720 1410 L720 1440 L360 1440 L360 1410 Q360 1220 520 1100 Q360 980 360 790 Z" fill="none" stroke={C.white} strokeWidth={11} strokeLinejoin="round" />
          <path d={`M${400 + sand * 70} ${820 + sand * 230} L${680 - sand * 70} ${820 + sand * 230} Q640 1000 540 1090 Q440 1000 ${400 + sand * 70} ${820 + sand * 230} Z`} fill={C.gold} opacity={0.9} />
          <path d={`M400 1420 Q540 ${1420 - sand * 220} 680 1420 Z`} fill={C.gold} opacity={0.9} />
          <path d="M540 1100 L540 1420" stroke={C.gold} strokeWidth={6} strokeDasharray="14 12" strokeDashoffset={-lt * 200} />
          <path d="M330 760 L750 760 M330 1440 L750 1440" stroke={C.white} strokeWidth={16} strokeLinecap="round" />
        </svg>
        <Abs y={210}><Slam lt={lt} at={r - 0.05} from={2}><Txt size={170} weight={900} style={{letterSpacing: -4}}>RATE MAL.</Txt></Slam></Abs>
        <Abs y={420}><Rise lt={lt} at={r + 0.35}><Txt size={78} weight={700} color={C.dim}>Wie viel freie Zeit?</Txt></Rise></Abs>
        <Abs y={1540}><Rise lt={lt} at={r + 0.8}><Txt size={64} weight={700}>nur durch Abschalten</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 11 Eine Stunde. Jeden Tag.
  ({lt}) => {
    const a = at(E.aha, 11), je = at(E.jeden, 11);
    const sweep = lerp(lt, a, a + 0.65, 0, 1, Easing.out(Easing.cubic));
    const R = 290, c = 2 * Math.PI * R;
    const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1060} r={700} color={C.gold} o={0.28} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <circle cx={540} cy={1060} r={R} fill="none" stroke="rgba(245,242,234,0.12)" strokeWidth={54} />
          <circle cx={540} cy={1060} r={R} fill="none" stroke={C.gold} strokeWidth={54} strokeDasharray={`${c * sweep} ${c}`} transform="rotate(-90 540 1060)" style={{filter: `drop-shadow(0 0 20px ${C.gold})`}} />
          <path d={`M540 1060 L${540 + Math.sin(sweep * Math.PI * 2) * 220} ${1060 - Math.cos(sweep * Math.PI * 2) * 220}`} stroke={C.white} strokeWidth={12} strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 930, display: 'flex', justifyContent: 'center'}}>
          <Slam lt={lt} at={a + 0.05} from={1.6}><Txt size={200} weight={900} color={C.white}>+1h</Txt></Slam>
        </div>
        <Abs y={230}><Slam lt={lt} at={a - 0.04} from={2.4}><Klammer lt={lt} at={a + 0.15}><Txt size={150} weight={900} color={C.gold} style={{letterSpacing: -4}}>Eine Stunde.</Txt></Klammer></Slam></Abs>
        <div style={{position: 'absolute', left: 60, right: 60, top: 1500, display: 'flex', justifyContent: 'space-between'}}>
          {DAYS.map((dname, k) => {
            const tk = je + k * 0.09;
            const on = lt > tk;
            return <div key={k} style={{width: 120, height: 150, borderRadius: 16, border: `4px solid ${on ? C.gold : 'rgba(245,242,234,0.3)'}`, background: on ? 'rgba(217,168,78,0.18)' : 'transparent',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 0.9 + 0.1 * sp(lt, tk, {damping: 8, stiffness: 300, mass: 0.5}) : 0.9})`}}>
              <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: C.dim}}>{dname}</div>
              <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 44, color: on ? C.gold : 'transparent'}}>+1h</div>
            </div>;
          })}
        </div>
        <Abs y={1700}><Rise lt={lt} at={je - 0.1}><Txt size={90} serif color={C.white}>Jeden Tag.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 12 Mehr offline, mehr mit Freunden und Familie. Und sie fühlten sich besser.
  ({lt}) => {
    const of = at(E.offline, 12), fr = at(E.freunden, 12), fa = at(E.familie, 12), be = at(E.besser, 12);
    const walk = lerp(lt, of, of + 1.1, 0, 1, Easing.inOut(Easing.quad));
    const happy = lt > be;
    const warm = lerp(lt, be - 0.2, be + 0.6);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={560} y={1350} r={620 + warm * 200} color={C.gold} o={0.2 + warm * 0.2} />
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <path d="M-20 780 Q270 900 540 800 T1100 810" fill="none" stroke="rgba(245,242,234,0.3)" strokeWidth={3} />
          {Array.from({length: 11}).map((_, k) => <circle key={k} cx={-20 + k * 112} cy={800 + Math.sin((k / 10) * Math.PI * 2) * 40 + 30} r={10} fill={k % 2 ? C.gold : C.white}
            opacity={0.5 + 0.5 * Math.abs(Math.sin(lt * 3 + k))} />)}
          <path d="M300 1420 L800 1420" stroke={C.gold} strokeWidth={18} strokeLinecap="round" />
          <path d="M340 1430 L320 1660 M760 1430 L780 1660" stroke={C.gold} strokeWidth={10} />
          {/* Handy liegt umgedreht */}
          <rect x={500} y={1396} width={90} height={22} rx={6} fill="#22222A" stroke={C.white} strokeWidth={4} />
        </svg>
        {lt > fr - 0.2 && <Fig x={420} y={1660} s={0.62} face={happy ? 'happy' : 'smile'} arm="up" o={Math.min(1, (lt - fr + 0.2) * 4)} />}
        {lt > fr && <Fig x={660} y={1660} s={0.66} flip face={happy ? 'happy' : 'smile'} arm="down" o={Math.min(1, (lt - fr) * 4)} />}
        {lt > fa - 0.2 && <Fig x={830} y={1660} s={0.75} flip face={happy ? 'happy' : 'smile'} arm="wave" o={Math.min(1, (lt - fa + 0.2) * 4)} />}
        {lt > fa && <Fig x={250} y={1660} s={0.45} face={happy ? 'happy' : 'smile'} arm="up" o={Math.min(1, (lt - fa) * 4)} />}
        <Fig x={-80 + walk * 230} y={1660} s={0.72} face={happy ? 'happy' : 'smile'} color={C.gold} step={walk < 1 ? lt * 12 : undefined} arm={walk < 1 ? 'walk' : 'down'} />
        <Abs y={200}><Reveal lt={lt} at={0.02}><Txt size={110}>Mehr <Marker lt={lt} at={of - 0.05}>offline.</Marker></Txt></Reveal></Abs>
        <Abs y={330}><Reveal lt={lt} at={fr - 0.3}><Txt size={64} weight={700} color={C.dim}>Mehr mit Freunden und Familie.</Txt></Reveal></Abs>
        <Abs y={470}><Slam lt={lt} at={be - 0.05} from={1.6}><Txt size={110} serif color={C.gold}>Und besser drauf.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 13 Andere Studie: dreißig Minuten am Tag. Nach drei Wochen weniger einsam, weniger niedergeschlagen
  ({lt}) => {
    const dr = at(E.dreissig, 13), wo = at(E.wochen16, 13), ei = at(E.einsam16, 13), ni = at(E.nieder, 13);
    const h1 = lerp(lt, ei, ei + 0.7, 1, 0.55, Easing.out(Easing.cubic));
    const h2 = lerp(lt, ni, ni + 0.7, 1, 0.6, Easing.out(Easing.cubic));
    const wk = Math.floor(lerp(lt, wo - 0.1, wo + 0.6, 0, 3, Easing.linear));
    const Bar: React.FC<{x: number; h: number; label: string}> = ({x, h, label}) => (
      <div style={{position: 'absolute', left: x, top: 1000, width: 240, height: 520}}>
        <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 520 * h * sp(lt, 0.2, {damping: 14, stiffness: 120, mass: 0.8}), borderRadius: '18px 18px 0 0',
          background: `linear-gradient(180deg, ${C.red}, #7A2A24)`, boxShadow: `0 0 30px rgba(208,69,58,0.4)`}} />
        <div style={{position: 'absolute', top: 540, left: -40, right: -40, textAlign: 'center', fontFamily: F.hand, fontWeight: 700, fontSize: 58, color: C.white}}>{label}</div>
      </div>
    );
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1250} r={600} color={C.red} o={0.1} />
        <div style={{position: 'absolute', left: 120, top: 1520, width: 840, height: 6, background: 'rgba(245,242,234,0.4)'}} />
        <Bar x={230} h={h1} label="einsam" />
        <Bar x={610} h={h2} label="niedergeschlagen" />
        <div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', gap: 26}}>
          {[1, 2, 3].map((k) => <div key={k} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 40, padding: '8px 22px', borderRadius: 30, color: k <= wk ? C.bg : C.dim,
            background: k <= wk ? C.gold : 'transparent', border: `3px solid ${k <= wk ? C.gold : 'rgba(245,242,234,0.3)'}`}}>Woche {k}</div>)}
        </div>
        <Abs y={200}><Reveal lt={lt} at={0.02}><Txt size={70} weight={700} color={C.dim}>Andere Studie:</Txt></Reveal></Abs>
        <Abs y={300}><Slam lt={lt} at={dr - 0.05} from={1.8}><Txt size={130} weight={900} color={C.gold}>30 Min. am Tag</Txt></Slam></Abs>
        <Notiz lt={lt} at={ni + 0.5} x={840} y={900} tx={760} ty={1180} text="runter!" size={64} anchor="l" />
      </AbsoluteFill>
    );
  },
  // 14 Und jetzt das Warum. Der Abspielbalken aus der Brücke läuft ans Ende
  ({lt}) => {
    const wa = at(E.warum17, 14);
    const run = lerp(lt, 0, 0.55, 0, 1, Easing.in(Easing.cubic));
    const open = lerp(lt, 0.55, 0.9, 0, 1, Easing.out(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={990} y={1000} r={200 + open * 600} color={C.gold} o={0.15 + open * 0.3} />
        {Array.from({length: 8}).map((_, k) => run < 1 && run > 0.05 && <div key={k} style={{position: 'absolute', left: 90 + run * 900 - 300 - k * 40, top: 1010 + (k % 3 - 1) * 26, width: 260, height: 6, borderRadius: 3,
          background: C.white, opacity: 0.4 - k * 0.04}} />)}
        <div style={{transform: 'scale(1.0)'}}><Scrubber y={1010} head={0.06 + run * 0.94} pin={1} open={open} /></div>
        <Abs y={330}><Reveal lt={lt} at={0.02}><Txt size={100} weight={700} color={C.dim}>Und jetzt</Txt></Reveal></Abs>
        <Abs y={450}><Slam lt={lt} at={Math.max(0.2, wa + 0.35)} from={2}><Klammer lt={lt} at={Math.max(0.35, wa + 0.5)}><Txt size={170} serif color={C.gold}>das Warum.</Txt></Klammer></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 15 Skinner, Tauben, Taste, Futter
  ({lt}) => {
    const sk = at(E.skinner, 15), ta = at(E.taste18, 15), fu = at(E.futter18, 15);
    const peckT = lt - (ta - 0.05);
    const peck = peckT > 0 && peckT < 0.3 ? Math.sin((peckT / 0.3) * Math.PI) : 0;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <SkinnerBox lt={lt} peck={peck} lean={peck} keyLit={peck > 0.5} food={fu} count={null} />
        <Abs y={210}><Reveal lt={lt} at={0.02}><Txt size={80} weight={700} color={C.dim}>Der Forscher</Txt></Reveal></Abs>
        <Abs y={310}><Slam lt={lt} at={sk - 0.05} from={1.7}><Txt size={140} weight={900}>Skinner</Txt></Slam></Abs>
        <Abs y={1710}><Rise lt={lt} at={fu - 0.15}><Txt size={72} weight={800}>Taste picken <span style={{color: C.gold}}>→ Futter</span></Txt></Rise></Abs>
        <Notiz lt={lt} at={sk + 0.6} x={830} y={660} tx={760} ty={800} text="Skinner-Box" size={58} anchor="r" rot={4} />
      </AbsoluteFill>
    );
  },
  // 16 Am hartnäckigsten, wenn das Futter unberechenbar kam. Mal beim dritten, mal beim zwanzigsten
  ({lt}) => {
    const ha = at(E.hart, 16), un = at(E.unberechenbar, 16), d3 = at(E.dritten, 16), z20 = at(E.zwanzig, 16);
    const rate = lt > z20 - 0.7 && lt < z20 ? 0.08 : 0.17;
    const ph = lt < ha ? 0 : ((lt - ha) % rate) / rate;
    const pecking = lt > ha && !(lt > d3 + 0.05 && lt < d3 + 0.4) && lt < z20 + 0.1;
    const peck = pecking ? Math.sin(ph * Math.PI) : 0;
    const n = lt < ha ? 0 : lt < d3 + 0.05 ? Math.min(3, Math.floor(3 * (lt - ha) / Math.max(0.3, d3 - ha)) + 1) : lt < d3 + 0.4 ? 3 : Math.min(20, Math.floor(20 * (lt - d3 - 0.4) / Math.max(0.3, z20 - d3 - 0.4)) + 1);
    const food = lt > d3 && lt < d3 + 0.8 ? d3 : lt > z20 ? z20 : -10;
    const big = lt > z20 ? '20.' : lt > d3 ? '3.' : '';
    const bigAt = lt > z20 ? z20 : d3;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: 'scale(1.06)', transformOrigin: '540px 1150px'}}>
          <SkinnerBox lt={lt} peck={peck} lean={pecking ? 1 : 0} keyLit={peck > 0.6} food={food} count={n} slot={lt > un - 0.1 && lt < d3} />
        </AbsoluteFill>
        <Abs y={190}><Reveal lt={lt} at={0.02}><Txt size={86} weight={800}>Am hartnäckigsten,</Txt></Reveal></Abs>
        <Abs y={300}><Rise lt={lt} at={un - 0.25}><Txt size={64} weight={700} color={C.dim}>wenn das Futter</Txt></Rise></Abs>
        {lt > un - 0.1 && <div style={{position: 'absolute', left: 0, right: 0, top: 380}}><Stutter text="unberechenbar" lt={lt} size={104} color={C.red} amp={lt < d3 ? 9 : 3} /></div>}
        {big && <Abs y={1585}><Slam lt={lt} at={bigAt} from={2}><Klammer lt={lt} at={bigAt + 0.1}><Txt size={120} weight={900} color={C.gold}>{`Mal beim ${big}`}</Txt></Klammer></Slam></Abs>}
      </AbsoluteFill>
    );
  },
  // 17 Dein Feed ist dieselbe Taste. Das nächste Video könnte das gute sein. Match-Cut: Taste wird Bildschirm
  ({lt}) => {
    const fe = at(E.feed, 17), ta = at(E.taste21, 17), na = at(E.naechste, 17), gu = at(E.gute, 17);
    const m = lerp(lt, 0.0, 0.55, 0, 1, Easing.inOut(Easing.cubic));
    const w = 330 + m * 230, h = 330 + m * 650, r = 165 - m * 105;
    const swipes = [fe + 0.1, na - 0.05, na + 0.45, gu - 0.25];
    let idx = 0, prog = 1;
    for (const s of swipes) if (lt > s) { idx++; prog = Math.min(1, (lt - s) / 0.25); }
    const golden = lt > gu - 0.25;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1050} r={560} color={golden ? C.gold : C.red} o={0.2} />
        <div style={{position: 'absolute', left: 540 - w / 2 - 14 * m, top: 1060 - h / 2 - 14 * m, width: w + 28 * m, height: h + 28 * m, borderRadius: r + 10 * m, background: '#0A0A0D',
          border: `${7 * m}px solid #2A2A31`, opacity: m}} />
        <div style={{position: 'absolute', left: 540 - w / 2, top: 1060 - h / 2, width: w, height: h, borderRadius: r, overflow: 'hidden',
          background: interpolate(m, [0, 1], [0, 1]) < 0.5 ? C.red : '#15151B', boxShadow: m < 0.5 ? `0 0 60px ${C.red}` : 'none'}}>
          {m > 0.5 && [idx - 1, idx].map((j) => {
            if (j < 0) return null;
            const y = j === idx ? (1 - Easing.out(Easing.cubic)(prog)) * h : -Easing.out(Easing.cubic)(prog) * h;
            const g = golden && j === idx;
            return (
              <div key={j} style={{position: 'absolute', left: 16, right: 16, top: 16 + y, height: h - 32, borderRadius: 30, background: g ? 'linear-gradient(160deg, #F2D28A, #B9852E)' : CARD[j % CARD.length],
                display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: g ? `0 0 60px ${C.gold}` : undefined}}>
                <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 260, color: g ? C.bg : 'rgba(245,242,234,0.35)'}}>?</div>
              </div>
            );
          })}
        </div>
                <Abs y={200}><Reveal lt={lt} at={0.05}><Txt size={100}>Dein Feed ist</Txt></Reveal></Abs>
        <Abs y={320}><Slam lt={lt} at={ta - 0.25} from={1.8}><Klammer lt={lt} at={ta + 0.1}><Txt size={130} serif color={C.gold}>dieselbe Taste.</Txt></Klammer></Slam></Abs>
        <Abs y={1620}><Rise lt={lt} at={na - 0.1}><Txt size={58} weight={800}>Das nächste könnte das gute sein.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 18 Du bist die Taube. Geteiltes Bild, dann bekommt der Mensch den Taubenkopf
  ({lt}) => {
    const du = at(E.du22, 18), tb = at(E.taube, 18);
    const beat = Math.max(0, Math.sin(lt * Math.PI * 2 * 2.6));
    const merge = lerp(lt, tb, tb + 0.45, 0, 1, Easing.inOut(Easing.cubic));
    const head = lt < tb ? 0 : sp(lt, tb, {damping: 9, stiffness: 240, mass: 0.6});
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: -merge * 960, height: 960, overflow: 'hidden', borderBottom: `6px solid ${C.gold}`}}>
          <div style={{position: 'absolute', left: 0, top: -600, width: 1080, height: 1920, transform: 'scale(0.62)', transformOrigin: '540px 1520px'}}>
            <SkinnerBox lt={lt} peck={beat} lean={1} keyLit={beat > 0.6} food={-10} count={null} />
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 960 - merge * 960, height: 960 + merge * 960, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, top: -420 + merge * 420, width: 1080, height: 1920}}>
            <Glow x={560} y={900} r={420} color="#7FA8FF" o={0.22} />
            <Fig x={480} y={1200 + merge * 120} s={1.05 + merge * 0.5} arm="tap" face="flat" glow={1} taube={head}
              style={{transform: `translateY(${beat * 10}px)`}} />
          </div>
        </div>
        <Abs y={180}><Slam lt={lt} at={du - 0.04} from={1.8}><Txt size={150} weight={900}>DU BIST</Txt></Slam></Abs>
        <Abs y={360}><Slam lt={lt} at={tb - 0.03} from={2.4}><Klammer lt={lt} at={tb + 0.12} color={C.red}><Txt size={170} weight={900} color={C.red} style={{letterSpacing: -4}}>DIE TAUBE.</Txt></Klammer></Slam></Abs>
        <Notiz lt={lt} at={tb + 0.55} x={860} y={1200} tx={700} ty={1050} text="gurr." size={80} anchor="c" />
      </AbsoluteFill>
    );
  },
  // 19 Denkzettel: Du schaust dir das Leben der anderen an, statt dein eigenes zu leben.
  ({lt, d}) => {
    const an = at(E.anderen, 19), ei = at(E.eigenes, 19);
    const push = lerp(lt, 0, d, 1, 1.12, Easing.linear);
    const k = Math.floor(lt / 0.7);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 1300px'}}>
          <div style={{position: 'absolute', left: 540 - 230, top: 640, width: 460, height: 820, borderRadius: 54, border: '12px solid #2A2A31', overflow: 'hidden', background: '#000',
            boxShadow: '0 0 160px rgba(217,168,78,0.35)'}}>
            <div style={{transform: 'scale(2.74)', transformOrigin: '0 0', width: 168}}><ScreenLife k={k} lt={lt} w={168} h={300} /></div>
          </div>
        </AbsoluteFill>
        <Abs y={180}><Reveal lt={lt} at={0.02}><Txt size={76} weight={700}>Du schaust dir das Leben</Txt></Reveal></Abs>
        <Abs y={280}><Reveal lt={lt} at={an - 0.3}><Txt size={76} weight={700}>der anderen an,</Txt></Reveal></Abs>
        <Abs y={1540}><Slam lt={lt} at={ei - 0.35} from={1.5}><Txt size={88} serif color={C.gold}>statt dein eigenes zu leben.</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 20 Folg mir, wenn du dein Leben zurückwillst
  ({lt}) => {
    const fo = at(E.folg, 20), zu = at(E.zurueck, 20);
    const pressed = lt > fo + 0.12;
    const tap = lerp(lt, fo - 0.2, fo + 0.12, 0, 1, Easing.in(Easing.cubic));
    const color = lerp(lt, zu - 0.3, zu + 0.5);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={1100} r={500 + color * 400} color={C.gold} o={0.12 + color * 0.25} />
        <div style={{position: 'absolute', left: 540, top: 860, transform: `translate(-50%, -50%) scale(${pressed ? 0.92 + 0.08 * sp(lt, fo + 0.12, {damping: 8, stiffness: 300, mass: 0.5}) : 1})`,
          background: pressed ? C.gold : C.red, borderRadius: 70, padding: '28px 70px', fontFamily: F.sans, fontWeight: 900, fontSize: 90, color: pressed ? C.bg : C.white, whiteSpace: 'nowrap',
          boxShadow: `0 20px 60px rgba(0,0,0,0.6), 0 0 ${pressed ? 80 : 30}px ${pressed ? C.gold : C.red}`}}>{pressed ? 'Gefolgt ✓' : '+ Folgen'}</div>
        {pressed && Array.from({length: 16}).map((_, k) => {
          const a = (k / 16) * Math.PI * 2, rr = sp(lt, fo + 0.12, {damping: 20, stiffness: 90, mass: 0.6}) * (220 + (k % 3) * 60);
          return <div key={k} style={{position: 'absolute', left: 540 + Math.cos(a) * rr * 1.6, top: 860 + Math.sin(a) * rr, width: 18, height: 18, borderRadius: 4,
            background: [C.gold, C.white, C.red][k % 3], transform: `rotate(${k * 40 + lt * 300}deg)`, opacity: Math.max(0, 1 - (lt - fo - 0.12) * 1.2)}} />;
        })}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <path d={`M${900 - tap * 230} ${1500 - tap * 520} L1080 1920`} stroke={C.white} strokeWidth={70} strokeLinecap="round" opacity={1 - lerp(lt, fo + 0.2, fo + 0.45)} transform={`translate(${lerp(lt, fo + 0.2, fo + 0.5) * 500} ${lerp(lt, fo + 0.2, fo + 0.5) * 600})`} />
        </svg>
        <Fig x={300} y={1700} s={0.7} sit={lt < zu} arm={lt < zu ? 'phone2' : 'up'} face={lt < zu ? 'flat' : 'happy'} color={lt < zu ? 'rgba(245,242,234,0.6)' : C.gold} />
        <Abs y={210}><Slam lt={lt} at={fo - 0.05} from={1.8}><Txt size={150} weight={900}>Folg mir,</Txt></Slam></Abs>
        <Abs y={1100}><Rise lt={lt} at={fo + 0.4}><Txt size={76} weight={700}>wenn du dein Leben</Txt></Rise></Abs>
        <Abs y={1200}><Rise lt={lt} at={zu - 0.3}><Txt size={110} serif color={C.gold}>zurückwillst.</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 21 Und jetzt schau auf deine Bildschirmzeit. Wie viele Stunden? Schreib die Zahl in die Kommentare.
  ({lt}) => {
    const bi = at(E.bildschirm, 21), st = at(E.stunden26, 21), za = at(E.zahl, 21), ko = at(E.kommentare, 21);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Glow x={540} y={950} r={560} color="#7FA8FF" o={0.16} />
        <ScreenWidget lt={lt} y={620} num="?" pulse />
        {lt > za - 0.3 && (
          <div style={{position: 'absolute', left: 80, right: 80, top: 1430, height: 120, borderRadius: 60, background: '#1E1E25', border: `4px solid ${C.gold}`, display: 'flex', alignItems: 'center', padding: '0 40px',
            transform: `scale(${sp(lt, za - 0.3, {damping: 11, stiffness: 220, mass: 0.6})})`, fontFamily: F.sans, fontWeight: 700, fontSize: 50, color: C.white}}>
            <span style={{color: C.dim}}>{lt < ko ? 'Schreib die Zahl …' : ''}</span>
            {lt > ko && <span style={{fontWeight: 900, fontSize: 64, color: C.gold}}>{Math.floor(lt * 4) % 2 ? '?' : ''}</span>}
            <span style={{width: 4, height: 60, background: C.gold, marginLeft: 6, opacity: Math.floor(lt * 3) % 2 ? 1 : 0}} />
            <span style={{marginLeft: 'auto', fontSize: 60}}>💬</span>
          </div>
        )}
        <Abs y={150}><Reveal lt={lt} at={0.02}><Txt size={74} weight={700} color={C.dim}>Und jetzt schau auf deine</Txt></Reveal></Abs>
        <Abs y={260}><Slam lt={lt} at={bi - 0.04} from={1.7}><Klammer lt={lt} at={bi + 0.15}><Txt size={140} weight={900} color={C.white}>Bildschirmzeit.</Txt></Klammer></Slam></Abs>
        <Abs y={1620}><Rise lt={lt} at={st - 0.1}><Txt size={72} weight={800}>Wie viele Stunden <span style={{color: C.gold}}>heute?</span></Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 22 Und wenn es mehr als drei sind: Zahl rollt über drei, alles wird rot
  ({lt}) => {
    const me = at(E.mehr27, 22), dr = at(E.drei27, 22);
    const roll = lerp(lt, me - 0.2, dr + 0.15, 0, 4.2, Easing.out(Easing.cubic));
    const over = lt > dr + 0.1;
    const siren = over ? (Math.sin(lt * 14) + 1) / 2 : 0;
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <AbsoluteFill style={{background: `radial-gradient(circle at ${50 + Math.sin(lt * 9) * 40}% 20%, rgba(208,69,58,${0.45 * siren}), transparent 60%)`}} />
        <ScreenWidget lt={lt + 2} y={620} num={over ? '3+' : lt < me - 0.2 ? '?' : String(Math.floor(roll))} red={over} />
        <Abs y={200}><Reveal lt={lt} at={0.02}><Txt size={96} weight={700}>Und wenn es</Txt></Reveal></Abs>
        <Abs y={1500}><Slam lt={lt} at={me - 0.05} from={1.8}><Txt size={120} weight={900} color={C.red}>mehr als drei sind:</Txt></Slam></Abs>
      </AbsoluteFill>
    );
  },
  // 23 Loop: Halt deine Fresse. Du nennst es Entspannung.
  ({lt}) => <HookScene lt={lt} k={{ent: at(E.entspannung2, 23)}} />,
  // 24 Loop: Dabei macht dein Handy dich einsam. Am Ende wieder genau Frame 1
  ({lt, d}) => {
    const back = lerp(lt, d - 0.42, d - 0.03);
    return (
      <AbsoluteFill>
        <PullScene lt={lt} d={d} ein={at(E.einsam2, 24)} dabei={at(E.dabei2, 24)} />
        <AbsoluteFill style={{opacity: back, transform: `scale(${1.6 - back * 0.6})`}}><HookScene lt={0} k={K0} /></AbsoluteFill>
      </AbsoluteFill>
    );
  },
];

// Skinner-Box: Käfig mit Taste und Futterschale, Taube davor
export function SkinnerBox({lt, peck, lean, keyLit, food, count, slot}: {lt: number; peck: number; lean: number; keyLit: boolean; food: number; count: number | null; slot?: boolean}) {
  const fallen = lt - food;
  return (
    <>
      <Glow x={560} y={1150} r={520} color={C.gold} o={0.12} />
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
        <rect x={130} y={760} width={820} height={760} rx={20} fill="rgba(245,242,234,0.03)" stroke={C.white} strokeWidth={10} />
        {Array.from({length: 9}).map((_, k) => <path key={k} d={`M${130 + (k + 1) * 82} 760 L${130 + (k + 1) * 82} 800`} stroke={C.dim} strokeWidth={5} />)}
        <path d="M800 760 L800 1520" stroke="rgba(245,242,234,0.25)" strokeWidth={6} />
        <circle cx={870} cy={1020} r={48} fill={keyLit ? '#FF6A5E' : C.red} stroke={C.white} strokeWidth={8} style={{filter: keyLit ? `drop-shadow(0 0 30px ${C.red})` : undefined}} />
        <rect x={820} y={1240} width={110} height={70} rx={10} fill="#22222A" stroke={C.white} strokeWidth={7} />
        {fallen > 0 && fallen < 2 && Array.from({length: 10}).map((_, k) => (
          <ellipse key={k} cx={850 + (k % 5) * 14 - Math.min(1, fallen * 2) * 0} cy={Math.min(1330 + (k % 3) * 8, 1250 + fallen * 600 + k * 6)} rx={7} ry={5} fill={C.gold} />
        ))}
        {slot && <g>
          <rect x={815} y={1120} width={120} height={70} rx={10} fill={C.bg} stroke={C.gold} strokeWidth={5} />
          <text x={875} y={1172} textAnchor="middle" fontFamily="Inter Tight" fontWeight={900} fontSize={52} fill={C.gold}>{['?', '·', '?', '★'][Math.floor(lt * 14) % 4]}</text>
        </g>}
      </svg>
      <Taube x={560 + lean * 50} y={1515} s={1.15} peck={peck * 0.55} bob={peck * 0.8} />
      {count !== null && (
        <div style={{position: 'absolute', left: 170, top: 820, fontFamily: 'monospace', fontWeight: 700, fontSize: 52, color: C.white, background: 'rgba(14,14,17,0.75)', padding: '6px 18px', borderRadius: 10,
          border: '3px solid rgba(245,242,234,0.35)'}}>PICKEN: <span style={{color: C.gold}}>{count}</span></div>
      )}
    </>
  );
}
// Bildschirmzeit-Karte mit Wochenbalken
export function ScreenWidget({lt, y, num, pulse, red}: {lt: number; y: number; num: string; pulse?: boolean; red?: boolean}) {
  const DAYS = ['M', 'D', 'M', 'D', 'F', 'S', 'S'];
  const HS = [0.55, 0.7, 0.62, 0.8, 0.66, 0.95, 0.88];
  const grow = sp(lt, 0.1, {damping: 16, stiffness: 120, mass: 0.8});
  const pz = pulse ? 1 + 0.06 * Math.max(0, Math.sin(lt * 6)) : 1;
  return (
    <div style={{position: 'absolute', left: 90, top: y, width: 900, height: 720, borderRadius: 50, background: '#18181F', border: `4px solid ${red ? C.red : 'rgba(245,242,234,0.18)'}`,
      boxShadow: `0 40px 120px rgba(0,0,0,0.7)${red ? `, 0 0 80px ${C.red}` : ''}`}}>
      <div style={{position: 'absolute', left: 50, top: 40, fontFamily: F.sans, fontWeight: 800, fontSize: 40, color: C.dim}}>Bildschirmzeit · Heute</div>
      <div style={{position: 'absolute', left: 50, top: 100, fontFamily: F.sans, fontWeight: 900, fontSize: 180, color: red ? C.red : C.white, transform: `scale(${pz})`, transformOrigin: '0 50%'}}>
        {num}<span style={{fontSize: 90, color: C.dim}}> Std.</span></div>
      <div style={{position: 'absolute', left: 50, right: 50, bottom: 50, height: 280, display: 'flex', alignItems: 'flex-end', gap: 30}}>
        {HS.map((h, k) => (
          <div key={k} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
            <div style={{width: '100%', height: 220 * h * grow, borderRadius: 12, background: k === 6 ? (red ? C.red : C.gold) : 'rgba(127,168,255,0.7)'}} />
            <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 30, color: C.dim}}>{DAYS[k]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Kamera: Wackler auf Schlägen, Punch-in auf Schlüsselwörter ----------
const IMPACTS: [number, number][] = [[E.fresse, 26], [E.einsam, 34], [E.ende + 0.25, 12], [E.tauben, 20], [E.jahr, 12], [E.abzuschalten, 16], [E.aha, 46],
  [E.warum17 + 0.35, 22], [E.taste18, 10], [E.dritten, 16], [E.zwanzig, 18], [E.du22, 22], [E.taube, 34], [E.folg + 0.12, 14], [E.drei27 + 0.1, 24], [E.fresse2, 26], [E.einsam2, 34]];
const PUNCH: [number, number, number, number][] = [[E.einsam, 540, 520, 0.07], [E.tauben, 540, 480, 0.08], [E.aha, 540, 300, 0.1], [E.taste21, 540, 380, 0.06],
  [E.taube, 540, 430, 0.12], [E.eigenes, 540, 1580, 0.07], [E.bildschirm, 540, 330, 0.07], [E.einsam2, 540, 520, 0.07]];
const useCam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) {
    const d = t - i;
    if (d >= 0 && d < 0.7) amp += a * Math.exp(-d * 7);
  }
  let ps = 0, px = 540, py = 960;
  for (const [i, x, y, a] of PUNCH) {
    const d = t - i;
    if (d >= -0.02 && d < 1.2) {
      const e = d < 0.08 ? Easing.out(Easing.cubic)(Math.max(0, d) / 0.08) : Math.exp(-(d - 0.08) * 3.2);
      if (a * e > ps) { ps = a * e; px = x; py = y; }
    }
  }
  const drift = 1 + 0.012 * Math.sin((t / END) * Math.PI * 2 * 6);
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03, s: drift, amp, ps, px, py};
};

// ---------- Übergänge: alle neu gegenüber Paket 26 ----------
type Tr = 'cut' | 'flash' | 'feed' | 'tear' | 'drop' | 'lightsout' | 'spin' | 'split' | 'ink' | 'lightleak' | 'scrub';
const TRANS: Tr[] = ['cut', 'cut', 'tear', 'drop', 'feed', 'feed', 'feed', 'lightsout', 'spin', 'split', 'ink', 'flash', 'lightleak', 'spin', 'scrub', 'tear', 'cut', 'cut',
  'flash', 'lightleak', 'ink', 'drop', 'split', 'scrub', 'cut'];
const TRDUR: Partial<Record<Tr, number>> = {feed: 0.42, tear: 0.5, drop: 0.5, lightsout: 0.5, spin: 0.4, split: 0.45, ink: 0.5, lightleak: 0.6, scrub: 0.45};
const FOCUS: [number, number][] = FROM.map(() => [540, 1000]);
const TEAR = Array.from({length: 26}).map((_, k) => [540 + (random(`tear${k}`) - 0.5) * 70, (k / 25) * 1920]);
const NO_CAP = new Set([0, 1, 2, 3, 4, 12, 17, 22, 23, 25, 27, 28, 29, 30]);
const Captions: React.FC<{t: number}> = ({t}) => {
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.15 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.15));
  if (li < 0 || NO_CAP.has(li) || t > SEGS[li].end + 0.5) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1800, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 16px'}}>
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

export const Doom: React.FC = () => {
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
  const inTr = i > 0 && p < 1 && kind !== 'cut' && kind !== 'flash';
  const Prev = i > 0 ? scenes[i - 1] : null;
  const prev = Prev && inTr ? <Prev lt={t - FROM[i - 1]} d={TO[i - 1] - FROM[i - 1]} /> : null;
  const cur = <Sc lt={lt} d={TO[i] - FROM[i]} />;
  const [fx, fy] = FOCUS[i];
  let body: React.ReactNode = <Layer>{cur}</Layer>;
  let overlay: React.ReactNode = null;
  if (inTr) {
    if (kind === 'feed') {
      // wie ein Wisch im Feed: Karten mit Abstand, die neue federt ein, Daumen wischt mit
      const q = Easing.out(Easing.cubic)(p);
      const bounce = Easing.out(Easing.back(1.4))(p);
      const card = 0.9 + 0.1 * interpolate(p, [0.6, 1], [0, 1], clamp);
      body = (
        <AbsoluteFill style={{background: '#000'}}>
          <Layer style={{transform: `translateY(${-q * 2050}px) scale(${card})`, borderRadius: 50, overflow: 'hidden'}}>{prev}</Layer>
          <Layer style={{transform: `translateY(${(1 - bounce) * 2050}px) scale(${card})`, borderRadius: 50 * (1 - interpolate(p, [0.7, 1], [0, 1], clamp)), overflow: 'hidden'}}>{cur}</Layer>
        </AbsoluteFill>
      );
      overlay = (
        <svg style={{position: 'absolute', left: 0, top: 0, opacity: Math.sin(p * Math.PI)}} width={1080} height={1920}>
          <ellipse cx={760} cy={1500 - q * 700} rx={70} ry={95} fill="rgba(245,242,234,0.85)" />
          <path d={`M760 ${1600 - q * 700} L760 ${1820 - q * 500}`} stroke="rgba(245,242,234,0.85)" strokeWidth={120} strokeLinecap="round" />
        </svg>
      );
    } else if (kind === 'tear') {
      // Papierriss: das alte Bild reißt in der Mitte und klappt zur Seite
      const q = Easing.in(Easing.cubic)(p);
      const left = `polygon(0 0, ${TEAR.map(([x, y]) => `${x}px ${y}px`).join(', ')}, 0 1920px)`;
      const right = `polygon(1080px 0, ${TEAR.map(([x, y]) => `${x}px ${y}px`).join(', ')}, 1080px 1920px)`;
      body = (
        <>
          <Layer>{cur}</Layer>
          <AbsoluteFill style={{clipPath: left, transform: `translateX(${-q * 700}px) rotate(${-q * 9}deg)`, transformOrigin: '0 100%', filter: `drop-shadow(10px 0 0 ${C.white})`}}><Layer>{prev}</Layer></AbsoluteFill>
          <AbsoluteFill style={{clipPath: right, transform: `translateX(${q * 700}px) rotate(${q * 9}deg)`, transformOrigin: '100% 100%', filter: `drop-shadow(-10px 0 0 ${C.white})`}}><Layer>{prev}</Layer></AbsoluteFill>
        </>
      );
    } else if (kind === 'drop') {
      // neue Karte fällt von oben und springt auf
      const b = Easing.bounce(p);
      body = (
        <>
          <Layer style={{filter: `brightness(${1 - p * 0.6})`, transform: `scale(${1 - p * 0.05})`}}>{prev}</Layer>
          <Layer style={{transform: `translateY(${(b - 1) * 1920}px)`, boxShadow: '0 30px 80px rgba(0,0,0,0.8)'}}>{cur}</Layer>
        </>
      );
    } else if (kind === 'lightsout') {
      // Licht aus: Schalterklick, kurz schwarz, dann flackert das neue Bild an
      const dark = p < 0.25 ? 1 - p / 0.25 : 0;
      const on = p < 0.35 ? 0 : (p - 0.35) / 0.65;
      const flick = on > 0 && on < 0.5 && Math.floor(on * 20) % 3 === 0 ? 0.3 : 1;
      body = p < 0.25 ? <Layer style={{filter: `brightness(${dark})`}}>{prev}</Layer> : <Layer style={{opacity: on * flick, background: '#000'}}>{cur}</Layer>;
    } else if (kind === 'spin') {
      body = (
        <>
          {p < 0.5 && <Layer style={{transform: `rotate(${e * 180}deg) scale(${1 + e * 1.2})`, filter: `blur(${e * 30}px)`}}>{prev}</Layer>}
          {p >= 0.5 && <Layer style={{transform: `rotate(${(e - 1) * 180}deg) scale(${1 + (1 - e) * 1.2})`, filter: `blur(${(1 - e) * 30}px)`}}>{cur}</Layer>}
        </>
      );
    } else if (kind === 'split') {
      // altes Bild teilt sich waagrecht, obere Hälfte nach links, untere nach rechts
      const q = Easing.inOut(Easing.cubic)(p);
      body = (
        <>
          <Layer style={{transform: `scale(${1.08 - q * 0.08})`}}>{cur}</Layer>
          <AbsoluteFill style={{clipPath: 'inset(0 0 50% 0)', transform: `translateX(${-q * 1100}px)`}}><Layer>{prev}</Layer></AbsoluteFill>
          <AbsoluteFill style={{clipPath: 'inset(50% 0 0 0)', transform: `translateX(${q * 1100}px)`}}><Layer>{prev}</Layer></AbsoluteFill>
          <div style={{position: 'absolute', left: 0, right: 0, top: 957, height: 6, background: C.gold, opacity: Math.sin(p * Math.PI), boxShadow: `0 0 30px ${C.gold}`}} />
        </>
      );
    } else if (kind === 'ink') {
      // Tintenfleck mit unruhigem Rand wächst aus dem Brennpunkt
      const R = Easing.in(Easing.cubic)(p) * 2400;
      const pts = Array.from({length: 40}).map((_, k) => {
        const a = (k / 40) * Math.PI * 2;
        const r = R * (1 + 0.16 * noise2D('ink', Math.cos(a) * 2, Math.sin(a) * 2 + p * 3));
        return `${fx + Math.cos(a) * r}px ${fy + Math.sin(a) * r}px`;
      }).join(', ');
      body = (
        <>
          <Layer>{prev}</Layer>
          <AbsoluteFill style={{clipPath: `polygon(${pts})`, filter: `drop-shadow(0 0 0 ${C.gold})`}}><Layer>{cur}</Layer></AbsoluteFill>
        </>
      );
    } else if (kind === 'lightleak') {
      // warmes Lichtleck wie bei analogem Film
      const q = Math.sin(p * Math.PI);
      body = (
        <>
          <Layer>{p < 0.5 ? prev : cur}</Layer>
          <AbsoluteFill style={{background: `radial-gradient(ellipse at ${20 + p * 70}% ${40 + p * 20}%, rgba(255,190,110,${0.95 * q}) 0%, rgba(217,120,60,${0.6 * q}) 30%, transparent 70%)`, mixBlendMode: 'screen'}} />
          <AbsoluteFill style={{background: '#FFF1D8', opacity: q * 0.55}} />
        </>
      );
    } else if (kind === 'scrub') {
      // Bandspulen: Bild zerläuft in Streifen, Spulsymbol oben links
      const bands = 7;
      body = (
        <>
          {Array.from({length: bands}).map((_, k) => (
            <AbsoluteFill key={k} style={{clipPath: `inset(${(k / bands) * 100}% 0 ${100 - ((k + 1) / bands) * 100}% 0)`,
              transform: `translateX(${Math.sin(k * 2.3 + p * 20) * 140 * Math.sin(p * Math.PI)}px)`}}>
              <Layer>{p < 0.5 ? prev : cur}</Layer>
            </AbsoluteFill>
          ))}
          {Array.from({length: 40}).map((_, k) => <div key={k} style={{position: 'absolute', left: 0, right: 0, top: k * 48, height: 2, background: 'rgba(245,242,234,0.12)'}} />)}
          <div style={{position: 'absolute', left: 60, top: 90, fontFamily: 'monospace', fontWeight: 700, fontSize: 64, color: C.white, opacity: Math.sin(p * Math.PI)}}>▶▶</div>
        </>
      );
    }
  }
  const flash = Math.max(
    kind === 'flash' && t >= FROM[i] ? Math.exp(-lt * 9) : 0,
    t >= E.aha ? Math.exp(-(t - E.aha) * 8) * 0.8 : 0,
    t >= E.taube ? Math.exp(-(t - E.taube) * 10) * 0.35 : 0,
  );
  const rgb = Math.min(22, cam.amp * 0.5);
  const pz = 1 + cam.ps;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      {!tl.platzhalter && <Audio src={staticFile('ep-doom/mix.wav')} />}
      <BoilDefs f={f} />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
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
        <AbsoluteFill style={{transform: `translate(${cam.px}px, ${cam.py}px) scale(${pz}) translate(${-cam.px}px, ${-cam.py}px)`}}>
          <AbsoluteFill style={{filter: 'url(#boil)'}}>{body}</AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
      {overlay}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: C.white, opacity: flash * 0.85, pointerEvents: 'none'}} />
      <svg style={{position: 'absolute', inset: 0, opacity: 0.08, mixBlendMode: 'overlay', pointerEvents: 'none'}} width={1080} height={1920}><rect width={1080} height={1920} filter="url(#grain)" /></svg>
      <Captions t={t} />
    </AbsoluteFill>
  );
};
