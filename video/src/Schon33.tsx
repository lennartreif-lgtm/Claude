// Paket 33 "Das war schon immer so", erste Komposition nach CI 2.0 "Tusche auf Papier" (video/ci/CI.md).
// Vier Farben, nur Inter Tight, harte Schnitte auf den Zeilenanfang, je Szene ein langsamer Push, keine Effekte.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Easing, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-schon/timeline.json';
import {F} from './theme';

const P = '#F3EEE4', K = '#1B1916', G = '#8E877C', R = '#C8372D';
const E = tl.ev as Record<string, number>;
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const SEGS = tl.segs as {text: string; start: number; end: number}[];
export const SCHON_FRAMES = Math.round(tl.duration * 30);
const z = (i: number) => E[`z${i}`];

const cl = (x: number) => Math.min(1, Math.max(0, x));
const io = Easing.inOut(Easing.cubic);
const ein = (t: number, a: number, d = 0.5) => io(cl((t - a) / d));

// Strich mit Zeichnen-Animation (pathLength normiert)
const Strich: React.FC<{d: string; p?: number; c?: string; w?: number; fill?: string}> = ({d, p = 1, c = K, w = 7, fill = 'none'}) => (
  <path d={d} pathLength={1} stroke={c} strokeWidth={w} fill={fill} strokeLinecap="round" strokeLinejoin="round"
    strokeDasharray={1} strokeDashoffset={1 - cl(p)} />
);
const Leinwand: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{children}</svg>
);
const Txt: React.FC<{x?: number; y: number; w?: number; s: number; wt?: number; c?: string; o?: number; ls?: number; children: React.ReactNode; al?: 'center' | 'left'}> =
  ({x = 100, y, w = 880, s, wt = 800, c = K, o = 1, ls = -1, children, al = 'center'}) => (
    <div style={{position: 'absolute', left: x, top: y, width: w - x + 100 > 0 ? w : w, textAlign: al, fontFamily: F.sans, fontWeight: wt, fontSize: s,
      lineHeight: 1.04, letterSpacing: ls, color: c, opacity: o}}>{children}</div>
  );
// Rotstift-Unterstreichung (leicht ansteigend, wie von Hand)
const RotUnter: React.FC<{x: number; y: number; w: number; p: number; dicke?: number}> = ({x, y, w, p, dicke = 12}) => (
  <Leinwand><Strich d={`M ${x} ${y + 6} C ${x + w * 0.35} ${y}, ${x + w * 0.7} ${y - 2}, ${x + w} ${y - 8}`} p={p} c={R} w={dicke} /></Leinwand>
);

// ---------- Szenen ----------
const Zitat: React.FC<{t: number; strich: boolean}> = ({t, strich}) => {
  const p = strich ? ein(t, E.fresse0 - 0.05, 0.45) : 0;
  const q = strich ? ein(t, E.schon0 - 0.05, 0.6) : 0;
  return (
    <>
      <Txt y={420} s={54} wt={800} ls={2}>HALT DEINE FRESSE MIT</Txt>
      <RotUnter x={548} y={486} w={292} p={p} dicke={10} />
      <Txt y={610} s={150} ls={-4}>„Das war<br />schon immer<br />so.“</Txt>
      <Leinwand><Strich d="M 150 860 C 380 830, 640 800, 950 760" p={q} c={R} w={18} /></Leinwand>
    </>
  );
};

const Haken: React.FC<{t: number}> = ({t}) => {
  const d = ein(t, z(1), 0.6), papa = ein(t, E.papa1 - 0.1, 0.3), leer = ein(t, E.kocht1 - 0.15, 0.4);
  return (
    <>
      <Leinwand>
        <Strich d="M 120 470 L 960 470" p={d} w={5} c={G} />
        <Strich d="M 330 470 L 330 520 Q 330 550 300 550" p={d} w={9} />
        <Strich d="M 750 470 L 750 520 Q 750 550 720 550" p={d} w={9} />
        {/* Schürze am linken Haken */}
        <Strich d="M 300 550 L 250 610 L 230 640 L 250 1000 L 410 1000 L 430 640 L 410 610 L 360 550" p={ein(t, z(1) + 0.15, 0.8)} w={8} />
        <Strich d="M 230 700 L 170 690 M 430 700 L 490 690" p={ein(t, z(1) + 0.5, 0.5)} w={7} />
        <Strich d="M 280 780 L 380 780 L 380 860 L 280 860 Z" p={ein(t, z(1) + 0.6, 0.5)} w={6} />
        {/* leerer Haken: gestrichelter Umriss, wo nie etwas hängt */}
        <path d="M 690 560 L 650 640 L 670 1000 L 830 1000 L 850 640 L 810 560" fill="none" stroke={G} strokeWidth={5} strokeDasharray="14 16" opacity={leer} />
      </Leinwand>
      <Txt y={1050} x={160} w={340} s={56}>Mama</Txt>
      <Txt y={1050} x={580} w={340} s={56} c={G} o={papa}>Papa</Txt>
    </>
  );
};

const Lohn: React.FC<{t: number}> = ({t}) => {
  const d = ein(t, z(2), 0.5), v = ein(t, E.verdient2 - 0.2, 0.9);
  const zettel = (x: number, h: number, wer: string, o: number) => (
    <>
      <Strich d={`M ${x} 400 L ${x + 330} 400 L ${x + 330} 1080 L ${x} 1080 Z`} p={d} w={7} />
      {[470, 520, 570].map((y, k) => <Strich key={k} d={`M ${x + 40} ${y} L ${x + 290 - k * 50} ${y}`} p={ein(t, z(2) + 0.2 + k * 0.08, 0.4)} w={5} c={G} />)}
      <rect x={x + 85} y={1040 - h * v} width={160} height={h * v} fill={K} />
      <text x={x + 165} y={1150} textAnchor="middle" fontFamily="Inter Tight" fontWeight={800} fontSize={58} fill={K} opacity={o}>{wer}</text>
    </>
  );
  return <Leinwand>{zettel(140, 420, 'Er', d)}{zettel(610, 300, 'Sie', d)}</Leinwand>;
};

const Chat: React.FC<{t: number}> = ({t}) => {
  const a = ein(t, E.partner3 - 0.1, 0.35), b = ein(t, E.halt3 - 0.25, 0.35);
  const y1 = 560 - 16 * (1 - a), y2 = 800 - 16 * (1 - b);
  return (
    <>
      <Leinwand>
        <Strich d="M 250 300 L 830 300 Q 870 300 870 340 L 870 1160 Q 870 1200 830 1200 L 250 1200 Q 210 1200 210 1160 L 210 340 Q 210 300 250 300 Z" p={ein(t, z(3), 0.6)} w={8} />
        <g opacity={a}><Strich d={`M 520 ${y1} L 800 ${y1} Q 820 ${y1} 820 ${y1 + 20} L 820 ${y1 + 100} Q 820 ${y1 + 120} 800 ${y1 + 120} L 540 ${y1 + 120} Q 520 ${y1 + 120} 520 ${y1 + 100} Z`} w={7} c={R} /></g>
        <g opacity={b}><Strich d={`M 280 ${y2} L 700 ${y2} Q 720 ${y2} 720 ${y2 + 20} L 720 ${y2 + 100} Q 720 ${y2 + 120} 700 ${y2 + 120} L 300 ${y2 + 120} Q 280 ${y2 + 120} 260 ${y2 + 140} L 280 ${y2 + 100} Z`} w={7} c={G} /></g>
      </Leinwand>
      <Txt y={y1 + 26} x={520} w={300} s={58} o={a} c={R}>?</Txt>
      <Txt y={y2 + 32} x={280} w={440} s={46} wt={700} o={b}>„Ich bin halt so.“</Txt>
    </>
  );
};

const Buehnen: React.FC<{t: number}> = ({t}) => {
  const rows = [
    {y: 430, s: 66, txt: '„Das war schon immer so.“', wer: 'Familie', a: z(4) - 0.05},
    {y: 700, s: 50, txt: '„Das war schon immer so.“', wer: 'Job', a: z(4) + 0.25},
    {y: 930, s: 38, txt: '„Ich bin halt so.“', wer: 'Beziehung', a: E.kleinere4 - 0.1},
  ];
  return (
    <>
      {rows.map((r, k) => {
        const o = ein(t, r.a, 0.3), w = 760 - k * 200;
        return (
          <React.Fragment key={k}>
            <Txt y={r.y} s={r.s} o={o}>{r.txt}</Txt>
            <Leinwand><Strich d={`M ${540 - w / 2} ${r.y + r.s * 1.5} L ${540 + w / 2} ${r.y + r.s * 1.5}`} p={o} w={8 - k * 2} /></Leinwand>
            <Txt y={r.y + r.s * 1.5 + 18} s={28} wt={600} c={G} ls={3} o={o}>{r.wer.toUpperCase()}</Txt>
          </React.Fragment>
        );
      })}
    </>
  );
};

const Loeffel: React.FC<{t: number}> = ({t}) => {
  const d = ein(t, z(5), 0.8);
  const zuck = Math.exp(-Math.max(0, t - E.schlagen5) * 9) * (t > E.schlagen5 ? 1 : 0);
  const rot = -32 + 4 * Math.sin((t - E.schlagen5) * 40) * zuck;
  return (
    <Leinwand>
      <circle cx={540} cy={330} r={9} fill={K} />
      <g transform={`rotate(${rot + 32} 540 330)`}>
        <Strich d="M 540 330 L 540 360" p={d} w={5} />
        <Strich d="M 528 380 Q 540 360 552 380 L 556 880 L 524 880 Z" p={d} w={8} />
        <Strich d="M 540 880 C 610 890, 640 960, 640 1030 C 640 1120, 590 1170, 540 1170 C 490 1170, 440 1120, 440 1030 C 440 960, 470 890, 540 880 Z" p={ein(t, z(5) + 0.3, 0.8)} w={8} />
        <Strich d="M 500 1000 Q 520 980 540 985" p={ein(t, z(5) + 0.9, 0.4)} w={5} c={G} />
      </g>
    </Leinwand>
  );
};

// Zeitleiste über Zeile 6 bis 8: 1950 bis heute, 2000 und 1997 markiert, links davon "schon immer so"
const X = (j: number) => 140 + (j - 1950) / (2026 - 1950) * 800;
const Zeitleiste: React.FC<{t: number}> = ({t}) => {
  const d = ein(t, z(6), 0.7);
  const n2000 = ein(t, E.zweitausend6 - 0.15, 0.35);
  const n1997 = ein(t, E.neunzehn7 - 0.1, 0.35);
  const weg2000 = ein(t, E.neunzehn7 - 0.25, 0.3);
  const schatten = ein(t, E.auch8 - 0.1, 1.0);
  const Y = 900;
  const zahl = (s: string, o: number, dy: number) => (
    <div style={{position: 'absolute', left: 0, width: 1080, top: 330 + dy, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 300, letterSpacing: -10, color: K, opacity: o, lineHeight: 1}}>{s}</div>
  );
  return (
    <>
      {zahl('2000', n2000 * (1 - weg2000), -20 * (1 - n2000) + 30 * weg2000)}
      {zahl('1997', n1997, -20 * (1 - n1997))}
      <Txt y={660} s={34} wt={600} c={G} ls={1} o={n2000 * (1 - weg2000)}>§ 1631 BGB · gewaltfreie Erziehung</Txt>
      <Txt y={660} s={34} wt={600} c={G} ls={1} o={n1997 * (1 - schatten)}>§ 177 StGB · Ehe</Txt>
      <Leinwand>
        <rect x={X(1950)} y={Y - 70} width={(X(1997) - X(1950)) * schatten} height={70} fill={G} opacity={0.35} />
        <Strich d={`M ${X(1950)} ${Y} L ${X(2026)} ${Y}`} p={d} w={7} />
        {[1950, 1975, 2000, 2026].map((j) => <Strich key={j} d={`M ${X(j)} ${Y - 18} L ${X(j)} ${Y + 18}`} p={d} w={5} />)}
        <circle cx={X(2000)} cy={Y} r={16 * n2000} fill={K} />
        <circle cx={X(1997)} cy={Y} r={16 * n1997} fill={K} />
      </Leinwand>
      {[1950, 1975, 2000].map((j) => <Txt key={j} x={X(j) - 100} w={200} y={Y + 40} s={34} wt={600} c={G} o={d}>{j}</Txt>)}
      <Txt x={X(2026) - 100} w={200} y={Y + 40} s={34} wt={800} c={R} o={d}>heute</Txt>
      <Txt x={X(1950) - 20} w={X(1997) - X(1950) + 40} y={Y - 140} s={46} wt={800} o={schatten}>schon immer so</Txt>
    </>
  );
};

const Stille: React.FC<{t: number}> = ({t}) => {
  const ws = WORDS.filter((w) => w.line === 9);
  const kn = ws.findIndex((w) => /^Keiner/.test(w.text));
  const a = ws.slice(0, kn), b = ws.slice(kn);
  const wo = (w: (typeof ws)[number]) => ein(t, w.start - 0.05, 0.3);
  return (
    <AbsoluteFill style={{background: K}}>
      <div style={{position: 'absolute', top: 560, width: 1080, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 52, color: G}}>
        {a.map((w, k) => <span key={k} style={{opacity: wo(w), marginRight: 14}}>{w.text}</span>)}
      </div>
      <div style={{position: 'absolute', top: 700, left: 100, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 116, lineHeight: 1.06, letterSpacing: -3, color: P}}>
        {b.map((w, k) => <span key={k} style={{opacity: wo(w), marginRight: 26, display: 'inline-block'}}>{w.text}</span>)}
      </div>
    </AbsoluteFill>
  );
};

const Kommentar: React.FC<{t: number}> = ({t}) => {
  const d = ein(t, z(10), 0.6), kreis = ein(t, E.zahl11 - 0.1, 0.7), zahl = ein(t, E.ersten10, 0.3);
  return (
    <>
      <Txt y={480} s={64} o={d}>Wie alt warst du?</Txt>
      <Leinwand>
        <Strich d="M 150 760 L 930 760 Q 960 760 960 790 L 960 880 Q 960 910 930 910 L 150 910 Q 120 910 120 880 L 120 790 Q 120 760 150 760 Z" p={d} w={7} />
        <Strich d="M 190 835 L 690 835" p={d} w={5} c={G} />
        <Strich d="M 735 790 L 905 790 L 905 880 L 735 880 Z" p={zahl} w={6} />
        <Strich d="M 820 715 C 960 712, 1000 800, 985 850 C 965 935, 760 950, 700 905 C 650 865, 670 760, 790 735" p={kreis} c={R} w={12} />
      </Leinwand>
      <Txt x={735} w={170} y={800} s={60} c={G} o={zahl}>__</Txt>
    </>
  );
};

// ---------- Untertitel nach CI 2.0: Inter Tight 600, Tusche, kommende Wörter grau, x 100 bis 880 ----------
type Wd = (typeof WORDS)[number];
const OHNE = new Set([0, 9]);
const chunk = (ws: Wd[], max: number): Wd[][] => {
  const len = (a: Wd[]) => a.map((w) => w.text).join(' ').length;
  if (len(ws) <= max || ws.length < 2) return [ws];
  let best = 1, bs = 1e9;
  for (let k = 1; k < ws.length; k++) {
    const sc = Math.max(len(ws.slice(0, k)), len(ws.slice(k))) - (/[.,:!?“]$/.test(ws[k - 1].text) ? 12 : 0);
    if (sc < bs) { bs = sc; best = k; }
  }
  return [...chunk(ws.slice(0, best), max), ...chunk(ws.slice(best), max)];
};
const CHUNKS = SEGS.flatMap((s, li) => (OHNE.has(li) ? [] : chunk(WORDS.filter((w) => w.line === li), 40).map((ws) => ({li, ws}))));
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const idx = CHUNKS.reduce((m, c, k) => (t >= c.ws[0].start - 0.08 ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1];
  const ende = c.ws[c.ws.length - 1].end;
  if (!(next && next.li === c.li) && t > ende + 0.35) return null;
  const o = ein(t, c.ws[0].start - 0.1, 0.12);
  return (
    <div style={{position: 'absolute', left: 100, width: 780, top: 1250, height: 170, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', gap: '0 14px', opacity: o}}>
      {c.ws.map((w, k) => (
        <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 54, lineHeight: 1.2, color: t >= w.start - 0.04 ? K : G}}>{w.text}</span>
      ))}
    </div>
  );
};

// ---------- Ablauf ----------
const SZ: {von: number; C: React.FC<{t: number}>}[] = [
  {von: 0, C: ({t}) => <Zitat t={t} strich />},
  {von: 1, C: Haken}, {von: 2, C: Lohn}, {von: 3, C: Chat}, {von: 4, C: Buehnen}, {von: 5, C: Loeffel},
  {von: 6, C: Zeitleiste}, {von: 9, C: Stille}, {von: 10, C: Kommentar},
  {von: 12, C: () => <Zitat t={0} strich={false} />},
];
export const Schon33: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const i = SZ.reduce((m, s, k) => (t >= (s.von === 0 ? 0 : z(s.von) - 0.04) ? k : m), 0);
  const S = SZ[i];
  const a = S.von === 0 ? 0 : z(S.von) - 0.04;
  const b = i + 1 < SZ.length ? z(SZ[i + 1].von) - 0.04 : tl.duration;
  // je Szene ein langsamer Push 100 auf 104 %, Anfang und Ende des Loops ohne Push
  // Push 100 auf 104 %; Anfang 100 auf 102 %, Ende 102 auf 100 %, damit der Loop nahtlos auf Frame 0 trifft
  const ex = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)} as const;
  const push = S.von === 0 ? interpolate(t, [0, b], [1, 1.02], ex) : S.von === 12 ? interpolate(t, [a, tl.duration - 1 / 30], [1.02, 1], ex) : interpolate(t, [a, b], [1, 1.04], ex);
  return (
    <AbsoluteFill style={{background: P}}>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 800px'}}><S.C t={t} /></AbsoluteFill>
      <Untertitel t={t} />
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.06, mixBlendMode: 'multiply'}}>
        <svg width={1080} height={1920}><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#papier)" /></svg>
      </AbsoluteFill>
      {!tl.platzhalter && <Audio src={staticFile('ep-schon/mix.wav')} />}
    </AbsoluteFill>
  );
};

// ---------- Cover nach CI 2.0, Variante B Papier (Entscheidung 18.12.2026) ----------
export const CoverSchon: React.FC = () => (
  <AbsoluteFill style={{background: P}}>
    <Txt y={420} s={34} wt={600} c={G} ls={10}>PSYCHO-FALLE #6</Txt>
    <Txt y={560} s={176} ls={-6}>SCHON<br /><span style={{color: R}}>IMMER</span><br />SO.</Txt>
    <Leinwand>
      <g transform="translate(560 1200) rotate(-28) scale(0.42) translate(-540 -330)">
        <Strich d="M 528 380 Q 540 360 552 380 L 556 880 L 524 880 Z" w={16} />
        <Strich d="M 540 880 C 610 890, 640 960, 640 1030 C 640 1120, 590 1170, 540 1170 C 490 1170, 440 1120, 440 1030 C 440 960, 470 890, 540 880 Z" w={16} />
      </g>
    </Leinwand>
  </AbsoluteFill>
);
