import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, interpolate, spring, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, F} from './theme';
import tl from '../public/ep-groesse/timeline.json';

// Paket 21 "Der Größte im Raum". Judge & Cable 2004, Journal of Applied Psychology.
// Erstes Video mit festem Wiedererkennungsaufbau: Hook, "Ertappt." (Klick, Blitz, Beweisfoto "Akte 21"),
// Geschichte, Rate mal, Auflösung, Kommentarfrage, "Dein Denkzettel:", Hook als Loop.
// Neu: realistische Bilder (KI-Clip aus Canva, freie Fotos von Wikimedia Commons, siehe CREDITS.txt).
// Keine Musik im Video: Der Nutzer legt "Dreamers" in TikTok darunter.
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const GROESSE_DURATION = Math.round(END * 30);
const AKTE = 'AKTE 21';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (t: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], {...clamp, easing: e});
const sp = (t: number, at: number, cfg = {damping: 13, stiffness: 190, mass: 0.8}) =>
  spring({frame: Math.round((t - at) * 30), fps: 30, config: cfg});
const de = (n: number) => Math.round(n).toLocaleString('de-DE');

// ---------- Szenenplan: Szene i beginnt kurz vor Zeile i ----------
const LEAD = 0.08;
const FROM = SEGS.map((s, i) => (i === 0 ? 0 : s.start - LEAD));
const TO = SEGS.map((_, i) => (i < SEGS.length - 1 ? FROM[i + 1] : END));
const sceneAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < FROM.length; i++) if (t >= FROM[i]) k = i;
  return k;
};
// Erster Bildschnitt im Hook: spätestens nach 1,5 s
const HOOK_CUT = Math.min(1.4, SEGS[0].end * 0.55);

// ---------- KI-Clip als Einzelbilder (30 fps, 8 s) ----------
const ClipFrame: React.FC<{ct: number; style?: React.CSSProperties}> = ({ct, style}) => {
  const n = Math.max(1, Math.min(240, Math.floor(ct * 30) + 1));
  return <Img src={staticFile(`ep-groesse/clip/${String(n).padStart(3, '0')}.jpg`)}
    style={{position: 'absolute', width: 1080, height: 1920, objectFit: 'cover', ...style}} />;
};
// Clipzeit im Hook: Mann steht in der Tür (ab 0,9 s), Schnitt auf die Gegenseite (ab 3,2 s)
const LOOP_CT = 0.9;
const hookCt = (lt: number) => (lt < HOOK_CUT ? LOOP_CT + lt : 3.2 + (lt - HOOK_CUT));

// ---------- Kamera-Wackler ----------
const IMPACTS: [number, number][] = [[E.ertappt, 34], [E.harmlos, 20], [E.fast, 44], [E.dreitausend, 16], [E.zentimetern, 18], [E.denkzettel, 24]];
const useCam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) {
    const d = t - i;
    if (d >= 0 && d < 0.7) amp += a * Math.exp(-d * 7);
  }
  return {x: noise2D('cx', f / 1.3, 0) * amp, y: noise2D('cy', 0, f / 1.3) * amp, r: noise2D('cr', f / 2, 3) * amp * 0.03};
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
// Foto mit Kamerafahrt (Ken Burns): Zoom und Verschiebung über die Szene
const Photo: React.FC<{src: string; lt: number; dur: number; z?: [number, number]; x?: [number, number]; y?: [number, number]; pos?: string; dark?: number; gray?: number}> = ({src, lt, dur, z = [1.08, 1.22], x = [0, 0], y = [0, 0], pos = 'center', dark = 0.35, gray = 0}) => {
  const p = lerp(lt, 0, dur, 0, 1, Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Img src={staticFile(`ep-groesse/${src}.jpg`)} style={{width: 1080, height: 1920, objectFit: 'cover', objectPosition: pos,
        transform: `translate(${interpolate(p, [0, 1], x)}px, ${interpolate(p, [0, 1], y)}px) scale(${interpolate(p, [0, 1], z)})`,
        filter: `grayscale(${gray}) contrast(1.06) saturate(0.9)`}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(14,14,17,${dark + 0.25}) 0%, rgba(14,14,17,${dark * 0.5}) 35%, rgba(14,14,17,${dark * 0.6}) 60%, rgba(14,14,17,${dark + 0.45}) 100%)`}} />
    </AbsoluteFill>
  );
};
const Chip: React.FC<{lt: number; at: number; children: React.ReactNode; color?: string}> = ({lt, at, children, color = C.gold}) => (
  <Rise lt={lt} at={at}>
    <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 52, color: C.bg, background: color, padding: '14px 30px', borderRadius: 14,
      boxShadow: '0 12px 40px rgba(0,0,0,0.6)'}}>{children}</div>
  </Rise>
);
// Beobachter: feste Goldstrich-Figur mit Kamera (Kanalfigur)
const Beobachter: React.FC<{x: number; y: number; s?: number; snap?: number}> = ({x, y, s = 1, snap = 0}) => (
  <svg style={{position: 'absolute', left: x - 90 * s, top: y - 150 * s, overflow: 'visible'}} width={180 * s} height={300 * s} viewBox="0 0 180 300">
    <g fill="none" stroke={C.gold} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={70} cy={50} r={30} />
      <path d="M70 80 L70 190 M70 190 L40 280 M70 190 L100 280 M70 110 L130 100 M70 120 L125 120" />
      <rect x={118} y={86} width={52} height={40} rx={6} />
      <circle cx={144} cy={106} r={11} />
    </g>
    <circle cx={144} cy={106} r={60} fill={`rgba(255,255,255,${snap})`} />
  </svg>
);
// Beweisfoto: eingefrorenes Bild mit Goldrahmen, Aktennummer und Stempel
const Beweisfoto: React.FC<{lt: number; ct: number; stamp?: string; stampAt?: number}> = ({lt, ct, stamp = 'ERTAPPT', stampAt = 0.12}) => {
  const p = sp(lt, 0, {damping: 15, stiffness: 160, mass: 0.9});
  const st = sp(lt, stampAt, {damping: 10, stiffness: 260, mass: 0.6});
  return (
    <AbsoluteFill>
      <ClipFrame ct={ct} style={{filter: 'blur(26px) brightness(0.35)', transform: 'scale(1.15)'}} />
      <div style={{position: 'absolute', left: 540 - 380, top: 300, width: 760, height: 1100, transform: `rotate(${interpolate(p, [0, 1], [0, -4])}deg) scale(${interpolate(p, [0, 1], [1.42, 1])})`,
        background: '#F2EEE4', padding: '26px 26px 120px', boxShadow: '0 40px 120px rgba(0,0,0,0.8)', border: `6px solid ${C.gold}`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}>
          <ClipFrame ct={ct} style={{width: 708, height: 1259, left: 0, top: -150, filter: 'contrast(1.08) saturate(0.85)'}} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 28, textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 54, letterSpacing: 8, color: C.bg}}>{AKTE}</div>
      </div>
      {lt >= stampAt - 0.02 && (
        <div style={{position: 'absolute', left: 140, top: 700, width: 800, textAlign: 'center', transform: `rotate(-14deg) scale(${interpolate(st, [0, 1], [2.6, 1])})`, opacity: interpolate(st, [0, 0.2], [0, 1], clamp)}}>
          <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: stamp.length > 8 ? 112 : 150, letterSpacing: 6, color: C.red, border: `12px solid ${C.red}`, padding: '0 34px', borderRadius: 18,
            background: 'rgba(14,14,17,0.25)', textShadow: '0 4px 20px rgba(0,0,0,0.5)'}}>{stamp}</span>
        </div>
      )}
      <Beobachter x={175} y={1560} s={0.9} snap={Math.exp(-Math.max(0, lt) * 12) * 0.9} />
    </AbsoluteFill>
  );
};
const HookText: React.FC = () => (
  <Abs y={210}><Txt size={90} serif>Du hältst den Größten im Raum für den Chef.</Txt></Abs>
);

// ---------- Szenen (lt = Zeit seit Szenenbeginn, d = Szenendauer) ----------
type SP = {lt: number; d: number};
const scenes: React.FC<SP>[] = [
  // 0 Hook: Clip in Bewegung ab Frame 1, Hook ab Frame 1 im Bild, Schnitt bei 1,4 s
  ({lt}) => (
    <AbsoluteFill>
      <ClipFrame ct={hookCt(lt)} style={{transform: `scale(${1.04 + lt * 0.03})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0.75) 0%, rgba(14,14,17,0) 32%)'}} />
      <HookText />
    </AbsoluteFill>
  ),
  // 1 Ertappt: Signatur
  ({lt}) => <Beweisfoto lt={lt} ct={hookCt(FROM[1])} />,
  // 2 Er kommt rein, einen Kopf größer
  ({lt, d}) => (
    <AbsoluteFill>
      <ClipFrame ct={Math.min(7.9, 3.6 + lt * 0.8)} style={{transform: `scale(${1.1 + lt * 0.035})`, transformOrigin: '50% 30%'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0.6) 0%, rgba(14,14,17,0) 28%)'}} />
      <Abs y={250}><Rise lt={lt} at={d * 0.45}><Txt size={110}>einen Kopf</Txt><Txt size={110} color={C.gold}>größer</Txt></Rise></Abs>
    </AbsoluteFill>
  ),
  // 3 Bevor er ein Wort sagt: Krone schwebt über dem Kopf
  ({lt, d}) => {
    const p = sp(lt, d * 0.35);
    return (
      <AbsoluteFill>
        <ClipFrame ct={7.9} style={{transform: `scale(${1.35 + lt * 0.05})`, transformOrigin: '50% 22%', filter: 'saturate(0.8)'}} />
        <svg style={{position: 'absolute', left: 540 - 110, top: 150 + (1 - p) * -120, opacity: p}} width={220} height={150} viewBox="0 0 220 150">
          <path d="M15 135 L25 40 L75 90 L110 20 L145 90 L195 40 L205 135 Z" fill="none" stroke={C.gold} strokeWidth={12} strokeLinejoin="round" />
        </svg>
        <Abs y={1250}><Rise lt={lt} at={d * 0.55}><Txt size={92}>traust du ihm</Txt><Txt size={120} color={C.gold}>mehr zu</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 4 Harmlos? Harter Schnitt auf Schwarz
  ({lt}) => (
    <AbsoluteFill style={{background: C.bg}}>
      <Abs y={760}><Slam lt={lt} at={0.05}><Txt size={190} serif color={C.white}>Harmlos?</Txt></Slam></Abs>
    </AbsoluteFill>
  ),
  // 5 45 Studien: Archiv, Kacheln zählen hoch
  ({lt, d}) => {
    const n = Math.round(lerp(lt, 0.4, Math.min(d - 0.3, 2.6), 0, 45, Easing.out(Easing.cubic)));
    return (
      <AbsoluteFill>
        <Photo src="journals" lt={lt} dur={d} z={[1.05, 1.32]} dark={0.4} />
        <div style={{position: 'absolute', left: 115, top: 560, width: 850, display: 'flex', flexWrap: 'wrap', gap: 10}}>
          {Array.from({length: 45}).map((_, k) => (
            <div key={k} style={{width: 85, height: 60, borderRadius: 6, background: k < n ? C.gold : 'rgba(245,242,234,0.12)',
              opacity: k < n ? 0.92 : 1, transform: `scale(${k === n - 1 ? 1.15 : 1})`}} />
          ))}
        </div>
        <Abs y={250}><Txt size={150} color={C.gold}>{n}</Txt><Txt size={70}>Studien</Txt></Abs>
      </AbsoluteFill>
    );
  },
  // 6 Höher geschätzt, öfter Chef
  ({lt, d}) => (
    <AbsoluteFill>
      <Photo src="office" lt={lt} dur={d} z={[1.18, 1.05]} y={[30, -20]} pos="50% 30%" dark={0.25} />
      <Abs y={300}><Chip lt={lt} at={0.15}>höher geschätzt</Chip></Abs>
      <Abs y={440}><Chip lt={lt} at={(SEGS[6].text.indexOf('Und') / SEGS[6].text.length) * d}>öfter Chef</Chip></Abs>
    </AbsoluteFill>
  ),
  // 7 Über 8000 Menschen, USA und Großbritannien
  ({lt, d}) => {
    const n = lerp(lt, 0.3, d * 0.55, 0, 8590, Easing.out(Easing.cubic));
    return (
      <AbsoluteFill>
        <Photo src="crowd" lt={lt} dur={d} z={[1.0, 1.18]} x={[60, -60]} dark={0.3} />
        <Abs y={300}><Txt size={160} color={C.gold}>{de(n)}</Txt><Txt size={70}>Menschen</Txt></Abs>
        <Abs y={640}><Rise lt={lt} at={d * 0.62}><Txt size={64} weight={700}>USA · Großbritannien</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 8 Herausgerechnet: drei Merkmale werden abgehakt und fallen weg
  ({lt, d}) => (
    <AbsoluteFill>
      <Photo src="crowd" lt={lt} dur={d} z={[1.18, 1.3]} x={[-60, -90]} dark={0.55} gray={0.8} />
      {['Geschlecht', 'Gewicht', 'Alter'].map((w, k) => {
        const at = 0.1 + k * d * 0.22;
        const out = lerp(lt, d * 0.72, d * 0.95);
        return (
          <Abs key={w} y={420 + k * 170} style={{opacity: 1 - out, transform: `translateX(${out * (k % 2 ? 700 : -700)}px)`}}>
            <Rise lt={lt} at={at}>
              <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
                <Txt size={84}>{w}</Txt>
                <div style={{width: 70, height: 70, borderRadius: 35, background: lt > at + 0.25 ? C.gold : 'transparent', border: `6px solid ${C.gold}`,
                  color: C.bg, fontFamily: F.sans, fontWeight: 900, fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{lt > at + 0.25 ? '✓' : ''}</div>
              </div>
            </Rise>
          </Abs>
        );
      })}
    </AbsoluteFill>
  ),
  // 9 Rate mal: Maßband, 2,5 cm, Fragezeichen pulsiert
  ({lt, d}) => {
    const beat = 1 + 0.06 * Math.max(0, Math.sin(lt * Math.PI * 2 / 0.78)) ** 6;
    const mark = lerp(lt, d * 0.55, d * 0.85);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Img src={staticFile('ep-groesse/tape.png')} style={{position: 'absolute', left: -60, top: 820, width: 1200, transform: `rotate(-8deg) scale(${1 + lt * 0.02})`, filter: 'drop-shadow(0 30px 50px rgba(0,0,0,0.8))',
          }} />
        <div style={{position: 'absolute', left: 300, top: 980, width: 230 * mark, height: 18, background: C.red, transform: 'rotate(-8deg)', borderRadius: 9}} />
        <Abs y={180}><Txt size={110} serif color={C.gold}>Rate mal.</Txt></Abs>
        <Abs y={1250}><Rise lt={lt} at={d * 0.58}><Txt size={120}>2,5 cm</Txt></Rise></Abs>
        <Abs y={380}><div style={{transform: `scale(${beat})`}}><Txt size={260} color={C.white}>?</Txt></div></Abs>
      </AbsoluteFill>
    );
  },
  // 10 Fast achthundert Dollar
  ({lt, d}) => (
    <AbsoluteFill>
      <Photo src="dollar" lt={lt} dur={d} z={[1.5, 1.25]} dark={0.45} />
      <Abs y={520}><Slam lt={lt} at={0.04} from={3}><Txt size={250} color={C.gold}>789 $</Txt></Slam></Abs>
      <Abs y={820}><Rise lt={lt} at={d * 0.4}><Txt size={80}>mehr Gehalt</Txt></Rise></Abs>
      <Abs y={930}><Rise lt={lt} at={d * 0.7}><Txt size={80} color={C.gold}>jedes Jahr</Txt></Rise></Abs>
      <Abs y={1180}><Rise lt={lt} at={0.3}><Txt size={46} weight={600} color={C.dim}>pro Zoll (2,5 cm) · Dollar von 2004</Txt></Rise></Abs>
    </AbsoluteFill>
  ),
  // 11 Zehn Zentimeter: Lineal wächst, Zähler läuft bis 3108
  ({lt, d}) => {
    const p = lerp(lt, 0.2, d * 0.75, 0, 1, Easing.out(Easing.cubic));
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <div style={{position: 'absolute', left: 190, top: 1500 - 900 * p, width: 120, height: 900 * p, background: C.gold, borderRadius: 10}}>
          {Array.from({length: 11}).map((_, k) => (
            <div key={k} style={{position: 'absolute', right: 0, bottom: (k / 10) * 900 * p, width: k % 5 ? 40 : 80, height: 6, background: C.bg}} />
          ))}
        </div>
        <Abs x={400} y={1530} w={400}><Txt size={60}>{Math.round(p * 10)} cm</Txt></Abs>
        <Abs x={690} y={620} w={700}><Txt size={170} color={C.gold}>{de(789 + p * 2319)} $</Txt><Txt size={64}>im Jahr</Txt>
          <Rise lt={lt} at={0.4}><Txt size={44} weight={600} color={C.dim}>rechnerisch</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 12 Verkauf und Management
  ({lt, d}) => (
    <AbsoluteFill>
      <Photo src="meeting" lt={lt} dur={d} z={[1.0, 1.15]} x={[-80, 40]} dark={0.35} />
      <Abs y={330}><Chip lt={lt} at={d * 0.35}>Verkauf</Chip></Abs>
      <Abs y={470}><Chip lt={lt} at={d * 0.6}>Management</Chip></Abs>
    </AbsoluteFill>
  ),
  // 13 Niemand entscheidet das bewusst: Blicke im Clip, entsättigt
  ({lt}) => (
    <AbsoluteFill>
      <ClipFrame ct={5.2 + lt * 0.5} style={{filter: 'grayscale(0.85) brightness(0.7)', transform: `scale(${1.2 + lt * 0.04})`, transformOrigin: '30% 70%'}} />
      <Abs y={300}><Rise lt={lt} at={0.15}><Txt size={110} serif>Niemand</Txt><Txt size={80}>entscheidet das bewusst.</Txt></Rise></Abs>
    </AbsoluteFill>
  ),
  // 14 Oben wird vorne
  ({lt, d}) => {
    const p = lerp(lt, d * 0.55, d * 0.8);
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Abs y={520}><Txt size={110} weight={700} color={C.dim}>Dein Kopf verwechselt</Txt></Abs>
        <Abs y={820} style={{transform: `translateY(${p * -40}px) rotateX(${p * 90}deg)`, opacity: 1 - p}}><Txt size={220}>OBEN</Txt></Abs>
        <Abs y={820} style={{transform: `translateY(${(1 - p) * 40}px) rotateX(${(1 - p) * -90}deg)`, opacity: p}}><Txt size={220} color={C.gold}>VORNE</Txt></Abs>
      </AbsoluteFill>
    );
  },
  // 15 Ausstrahlung, gemessen in Zentimetern
  ({lt, d}) => {
    const strike = lerp(lt, d * 0.42, d * 0.55);
    return (
      <AbsoluteFill>
        <Photo src="office" lt={lt} dur={d} z={[1.3, 1.45]} y={[-40, -80]} pos="50% 25%" dark={0.45} />
        <Abs y={420}><div style={{position: 'relative'}}><Txt size={120} serif>Ausstrahlung</Txt>
          <div style={{position: 'absolute', left: -10, top: 66, height: 14, width: `${strike * 104}%`, background: C.red, borderRadius: 7}} /></div></Abs>
        <Abs y={620}><Rise lt={lt} at={d * 0.55}><Txt size={140} color={C.gold}>Zentimeter</Txt></Rise></Abs>
      </AbsoluteFill>
    );
  },
  // 16 Kommentarfrage
  ({lt, d}) => (
    <AbsoluteFill style={{background: C.bg}}>
      <Abs y={360}><Slam lt={lt} at={0.05}><Txt size={130}>Wie groß</Txt><Txt size={130}>bist du?</Txt></Slam></Abs>
      <Abs y={760}><Rise lt={lt} at={d * 0.35}><Txt size={96} color={C.gold}>Fair oder unfair?</Txt></Rise></Abs>
      <Abs y={980}><Rise lt={lt} at={d * 0.6}>
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 56, color: C.white, border: `5px solid ${C.white}`, borderRadius: 40, padding: '18px 40px'}}>Schreib es in die Kommentare</div>
      </Rise></Abs>
    </AbsoluteFill>
  ),
  // 17 Dein Denkzettel: dasselbe Beweisfoto, Stempel "DENKZETTEL"
  ({lt}) => <Beweisfoto lt={lt} ct={hookCt(FROM[1])} stamp="DENKZETTEL" stampAt={0.1} />,
  // 18 Hook als Loop: Zeitlupe vom Clipanfang bis zum Bild von Frame 1
  ({lt, d}) => (
    <AbsoluteFill>
      <ClipFrame ct={LOOP_CT * Math.min(1, lt / d)} style={{transform: `scale(${1.04 + 0.0})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,14,17,0.75) 0%, rgba(14,14,17,0) 32%)'}} />
      <HookText />
    </AbsoluteFill>
  ),
];

// Einstieg je Szene: nie zweimal hintereinander gleich
type Enter = 'cut' | 'whip' | 'punch' | 'drop' | 'flash';
const ENTER: Enter[] = ['cut', 'flash', 'whip', 'punch', 'cut', 'drop', 'whip', 'punch', 'drop', 'cut', 'flash', 'whip', 'punch', 'drop', 'cut', 'whip', 'punch', 'flash', 'drop'];
const enterStyle = (kind: Enter, lt: number): React.CSSProperties => {
  const p = lerp(lt, 0, 0.28, 0, 1, Easing.out(Easing.cubic));
  if (kind === 'whip') return {transform: `translateX(${(1 - p) * 1080}px)`, filter: `blur(${(1 - p) * 30}px)`};
  if (kind === 'punch') return {transform: `scale(${1 + (1 - p) * 0.35})`, filter: `blur(${(1 - p) * 16}px)`};
  if (kind === 'drop') return {transform: `translateY(${(1 - p) * -1920}px)`, filter: `blur(${(1 - p) * 24}px)`};
  return {};
};

// Untertitel: ganze Zeile, gesprochenes Wort in Gold
const Captions: React.FC<{t: number}> = ({t}) => {
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.15 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.15));
  if (li < 0 || t > SEGS[li].end + 0.5) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1600, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 20px'}}>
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

export const Groesse: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const cam = useCam(t, f);
  const i = sceneAt(t);
  const lt = t - FROM[i];
  const Sc = scenes[i];
  const flash = Math.max(...FROM.map((s, k) => (ENTER[k] === 'flash' ? Math.exp(-Math.max(0, t - s) * 9) * (t >= s ? 1 : 0) : 0)),
    t >= E.fast ? Math.exp(-(t - E.fast) * 8) * 0.8 : 0);
  // Im Loop-Fenster zeigen die Untertitel schon den Zustand von Frame 1
  const capT = i === SEGS.length - 1 && t > END - 0.25 ? 0 : t;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Audio src={staticFile('ep-groesse/mix.wav')} />
      <AbsoluteFill style={{transform: `translate(${cam.x}px, ${cam.y}px) rotate(${cam.r}deg) scale(1.03)`}}>
        <AbsoluteFill style={enterStyle(ENTER[i], lt)}>
          <Sc lt={lt} d={TO[i] - FROM[i]} />
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{background: C.white, opacity: flash * 0.85, pointerEvents: 'none'}} />
      <Captions t={capT} />
    </AbsoluteFill>
  );
};
