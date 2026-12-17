import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, Easing, random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, F} from './theme';
import {lerp, sp, Txt, Abs, Reveal, Rise, Layer, Bubble, BoilDefs, Rough, DrawOn} from './components/Kit';
import {Ink} from './components/Zeichner';
import {Gebeugt, gebeugtGelenke, KindWinkt, Baby, BabyAusdruck, babyTraene, Traene, PovHaende, HaendeGleichtakt, KinderAuge, ArmSchiebtTablet, KinderHaendeLoeffel,
  TUSCHE, wischKurve} from './components/KinderFiguren';
import {TAG, Tag, Kamera, PapierKorn, UntenBand, Bildschirmlicht, Wohnzimmer, Kacheln, Spielplatz, Esstisch, Teller, Labor, Sucher, Stoppuhr,
  BildschirmzeitAnzeige} from './components/KinderWelt';
import tl from '../public/ep-kinder/timeline.json';

// Paket 31 "Kinder machen nur nach", Psycho-Falle #4 (17.12.2026). Grundlage: storyboard.md plus abnahme2.md (geht vor).
// Eine Familie, eine helle Tuschewelt; jeder Bildschirm ist kaltes Licht. Anschlüsse:
//   Kinderauge mit Kacheln -> Sofa (harter Schnitt), Sprechblase "Warum?" wird zur Szene, Feed-Scroll auf den Spielplatz,
//   Handy in Mamas Hand -> Handy neben dem Teller (Match-Cut), Flug ins Tablet -> Sucher der Forscherkamera,
//   Ranschnitt mit fester Stoppuhr, Träne fällt und wird der Punkt von "Warum.", Lidschlag ins Auge,
//   Handy in der Pupille -> dein Handy, Rückfahrt aufs Sofa -> Kinderauge = Frame 1 (Loop).
// Beleg: Myruski u. a. 2018, Developmental Science 21(4), e12610 (Still-Face mit Handy).
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const KINDER31_DURATION = Math.round(END * 30);
const TLAST = (KINDER31_DURATION - 1) / 30;

// S0 Hook, S1 Warum-Blase, S2 Spielplatz, S3 Esstisch, S4 Studie (Totale + Ranschnitt), S5 "Warum.", S6 Gleichtakt, S7 Auge, S8 Du/Loop
const SCENE_LINE = [0, 2, 3, 4, 6, 9, 10, 11, 12];
const LEADS = [0, 0.3, 0.28, 0.05, 0.25, 0.13, 0.1, 0.3, 0.3];
const FROM = SCENE_LINE.map((l, i) => (i === 0 ? 0 : SEGS[l].start - LEADS[i]));
const TO = FROM.map((_, i) => (i < FROM.length - 1 ? FROM[i + 1] : END));
const sceneAt = (t: number) => FROM.reduce((k, v, i) => (t >= v ? i : k), 0);
const ease = Easing.inOut(Easing.cubic);
const soft = Easing.out(Easing.cubic);
const lin = (x: number) => x;
const cl = (v: number) => Math.max(0, Math.min(1, v));
type Pt = [number, number];
type SceneFC = React.FC<{t: number; f: number}>;
type Tr = 'cut' | 'blase' | 'scroll' | 'flug' | 'traene' | 'lid' | 'form';
const TRANS: Tr[] = ['cut', 'blase', 'scroll', 'cut', 'flug', 'traene', 'cut', 'lid', 'form'];
const TRDUR = {cut: 0, blase: 0.42, scroll: 0.37, flug: 0.43, traene: 0.4, lid: 0.4, form: 0.45} as const;
const PUSH_AMT = 0.03;

// Kamera auf einer Welt: Weltpunkt (tx, ty) landet bei Zoom S auf Bildpunkt (sx, sy). Passt auf die Ebenen von Tag.
type Cam = {S: number; tx: number; ty: number; sx: number; sy: number};
const camProps = (c: Cam): Kamera => ({push: c.S - 1, fokus: [c.tx, c.ty], drift: c.sx - c.tx, driftY: c.sy - c.ty});
const mixCam = (a: Cam, b: Cam, u: number): Cam => ({S: Math.exp(Math.log(a.S) + (Math.log(b.S) - Math.log(a.S)) * u),
  tx: a.tx + (b.tx - a.tx) * u, ty: a.ty + (b.ty - a.ty) * u, sx: a.sx + (b.sx - a.sx) * u, sy: a.sy + (b.sy - a.sy) * u});
const toScreen = (c: Cam, [x, y]: Pt): Pt => [c.sx + (x - c.tx) * c.S, c.sy + (y - c.ty) * c.S];

// Randnotiz in Handschrift, für helle Gründe mit weichem statt schwarzem Schatten
const LNotiz: React.FC<{t: number; at: number; x: number; y: number; tx: number; ty: number; text: string; color?: string; size?: number; rot?: number; anchor?: 'l' | 'r' | 'c'; shadow?: string; o?: number}> =
  ({t, at, x, y, tx, ty, text, color = C.gold, size = 72, rot = -5, anchor = 'c', shadow = '0 2px 12px rgba(20,14,8,0.55)', o = 1}) => {
    if (t < at - 0.02) return null;
    const pa = lerp(t, at + 0.1, at + 0.4, 0, 1, soft);
    const pt = lerp(t, at, at + 0.25, 0, 1, soft);
    const mx = (x + tx) / 2 + (ty - y) * 0.2, my = (y + ty) / 2 - (tx - x) * 0.2;
    const ang = Math.atan2(ty - my, tx - mx);
    const hl = 30;
    const h1 = `M${tx - hl * Math.cos(ang - 0.5)} ${ty - hl * Math.sin(ang - 0.5)} L${tx} ${ty} L${tx - hl * Math.cos(ang + 0.5)} ${ty - hl * Math.sin(ang + 0.5)}`;
    const shift = anchor === 'l' ? '0%' : anchor === 'r' ? '-100%' : '-50%';
    return (
      <div style={{position: 'absolute', inset: 0, opacity: o}}>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: 'drop-shadow(0 2px 6px rgba(20,14,8,0.45))'}} width={1080} height={1920}>
          <DrawOn d={`M${x} ${y} Q${mx} ${my} ${tx} ${ty}`} p={pa} color={color} w={7} len={1400} />
          {pa > 0.95 && <path d={h1} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
        <div style={{position: 'absolute', left: x, top: y, transform: `translate(${shift}, -102%) rotate(${rot}deg)`, clipPath: `inset(-30% ${(1 - pt) * 100}% -30% -5%)`,
          fontFamily: F.hand, fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap', textShadow: shadow}}>{text}</div>
      </div>
    );
  };

// =====================================================================================================
// S0: Frame 1 ist das Kinderauge mit Tablet-Kacheln in der Pupille. Dieselbe Komponente bei lt = 0 ist das letzte Bild (Loop).
// =====================================================================================================
const EYE0 = {x: 540, y: 1080, s: 1.12};
const HookEye: React.FC<{lt: number; f: number}> = ({lt, f}) => {
  const u = Math.max(0, lt);
  const blick: Pt = [6 * Math.sin(u * 2.2), 8 - 18 * wischKurve(u / 0.75)];
  return (
    <Tag fenster={[900, 260]} band={0} grund={'#F7E6D4'} push={0.05 * Math.min(1, u / 1.25)} fokus={[EYE0.x, EYE0.y]}
      licht={<>
        <Bildschirmlicht x={120} y={1820} r={760} lt={u} o={0.95} />
        <Bildschirmlicht x={560} y={2050} r={620} lt={u + 3} o={0.55} />
      </>}>
      <KinderAuge x={EYE0.x} y={EYE0.y} s={EYE0.s} ink={TUSCHE} f={f} blick={blick} wasser={0.15} spiegelO={0.95}>
        <div style={{position: 'absolute', inset: 0, transform: 'scaleX(-1) scale(1.25)'}}>
          <Kacheln lt={u} w={208} h={208} wisch={0.75} unschaerfe={3} spalten={2} seed="pu" />
        </div>
      </KinderAuge>
    </Tag>
  );
};

// ---------- Sofa: Mutter und Kind in derselben Haltung (S0, und S8 für die Rückfahrt) ----------
const MUT = {x: 318, y: 1150, s: 1.75};
const KID = {x: 724, y: 1150, s: 1.25};
const JM = gebeugtGelenke('erwachsen', MUT.x, MUT.y, MUT.s);
const jk = (h: number) => gebeugtGelenke('kind', KID.x, KID.y, KID.s, false, h);
const KETTE = ['kopf', 'nacken', 'schulter', 'ruecken', 'huefte'] as const;
const ARMK = ['schulter', 'ellbogen', 'hand', 'daumen'] as const;
type Gel = ReturnType<typeof gebeugtGelenke>;
const teil = (pts: Pt[], p: number): Pt[] => {
  if (p >= 1) return pts;
  const seg = pts.slice(1).map((q, k) => Math.hypot(q[0] - pts[k][0], q[1] - pts[k][1]));
  let left = seg.reduce((a, b) => a + b, 0) * Math.max(0, p);
  const out: Pt[] = [pts[0]];
  for (let k = 0; k < seg.length && left > 0; k++) {
    const u = Math.min(1, left / seg[k]);
    out.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u]);
    left -= seg[k];
  }
  return out;
};
const GOLD = '#E3A93A';
const Skelett: React.FC<{g: Record<string, Pt>; p?: number; o?: number}> = ({g, p = 1, o = 1}) => {
  if (o <= 0 || p <= 0) return null;
  const a = teil(KETTE.map((k) => g[k]), p), b = teil(ARMK.map((k) => g[k]), p);
  const d = (q: Pt[]) => 'M' + q.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o, filter: 'drop-shadow(0 0 8px rgba(255,190,70,0.9))'}} width={1080} height={1920}>
      {[a, b].map((q, k) => q.length > 1 && <path key={k} d={d(q)} fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 17" />)}
      {[...a, ...b].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={10} fill={GOLD} stroke="#FFF3D6" strokeWidth={3} />)}
    </svg>
  );
};
const asRec = (g: Gel) => g as unknown as Record<string, Pt>;
const SofaShot: React.FC<{t: number; f: number; cam: Cam; kopfHoch?: number; gold?: {mut: number; flug: number; glow: number}; band?: number}> =
  ({t, f, cam, kopfHoch = 0, gold, band = 1}) => {
    const wisch = t * 1.05 + 0.3;
    const gk = jk(kopfHoch);
    const flugPts = gold && gold.flug > 0 ? Object.fromEntries([...KETTE, ...ARMK].map((k) => {
      const u = ease(cl(gold.flug));
      const a = asRec(JM)[k], b = asRec(gk)[k];
      return [k, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 150 * Math.sin(Math.PI * u)] as Pt];
    })) : null;
    const glow = gold?.glow ?? 0;
    return (
      <Wohnzimmer f={f} lt={t} band={band} {...camProps(cam)}
        licht={<>
          <Bildschirmlicht x={JM.daumen[0] - 30} y={JM.daumen[1] - 20} r={300} lt={t} />
          <Bildschirmlicht x={gk.daumen[0] - 20} y={gk.daumen[1] - 20} r={270} lt={t + 2} />
        </>}>
        <AbsoluteFill>
          {glow > 0 && <div style={{position: 'absolute', inset: 0, filter: 'blur(7px)', opacity: glow}}>
            <Gebeugt x={MUT.x} y={MUT.y} s={MUT.s} groesse="erwachsen" ink={GOLD} haut={GOLD} f={f} wisch={wisch} licht={0} seed="mg" />
            <Gebeugt x={KID.x} y={KID.y} s={KID.s} groesse="kind" geraet="tablet" ink={GOLD} haut={GOLD} f={f} wisch={wisch} kopfHoch={kopfHoch} licht={0} seed="kg" />
          </div>}
          <Gebeugt x={MUT.x} y={MUT.y} s={MUT.s} groesse="erwachsen" ink={TUSCHE} f={f} wisch={wisch} seed="mu" />
          <Gebeugt x={KID.x} y={KID.y} s={KID.s} groesse="kind" geraet="tablet" ink={TUSCHE} f={f} wisch={wisch} kopfHoch={kopfHoch} seed="ki" />
          {gold && <Skelett g={asRec(JM)} p={gold.mut} o={1 - 0.45 * cl(gold.flug)} />}
          {flugPts && <Skelett g={flugPts} />}
        </AbsoluteFill>
      </Wohnzimmer>
    );
  };
// Kamera S0: eng auf dem Kind (Mutter nur als blauer Schein am linken Rand), dann Rückfahrt in die Zweiereinstellung
const CAM_ENG: Cam = {S: 1.85, tx: 852, ty: 990, sx: 540, sy: 930};
const CAM_ZWEI: Cam = {S: 1.18, tx: 615, ty: 1060, sx: 540, sy: 1040};
const CUT0 = 1.2;
const s0Cam = (t: number) => {
  const eng = {...CAM_ENG, S: CAM_ENG.S + 0.08 * cl((t - CUT0) / 2)};
  return mixCam(eng, CAM_ZWEI, lerp(t, 3.05, 4.65, 0, 1, ease));
};
const KOPFHOCH = (t: number) => lerp(t, 4.6, 4.92, 0, 1, ease);
// Ursprung des Blasen-Wipes: Mund des Kindes, nachdem es den Kopf gehoben hat
const BLASE_O: Pt = (() => {
  const g = jk(1);
  return toScreen(s0Cam(4.96), [g.kopf[0] + g.kopfRadius * 0.95, g.kopf[1] + g.kopfRadius * 0.1]);
})();

const Zitat: React.FC<{t: number; f: number}> = ({t, f}) => (
  <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.45 * lerp(t, 3.3, 3.9)}}>
    <Abs y={205}>
      <Reveal lt={t} at={0.15}>
        <Txt size={90} serif color={TUSCHE} style={{textShadow: '0 0 24px rgba(255,248,236,0.95), 0 0 6px rgba(255,248,236,0.9)'}}>„Social Media macht<br />Kinder kaputt.“</Txt>
      </Reveal>
    </Abs>
    <Rough f={f} shape={{kind: 'path', d: 'M 150 385 Q 520 330 930 245'}} color={C.red} width={13} rough={1.1} p={lerp(t, E.kaputt0 - 0.04, E.kaputt0 + 0.22, 0, 1, soft)} />
  </div>
);

const S0: SceneFC = ({t, f}) => {
  if (t < CUT0) {
    return (
      <AbsoluteFill>
        <HookEye lt={t} f={f} />
        <Zitat t={t} f={f} />
      </AbsoluteFill>
    );
  }
  const nach = WORDS.find((w) => w.line === 1 && w.text.startsWith('nach'))?.start ?? 3.72;
  const gold = {mut: lerp(t, nach - 0.02, nach + 0.32, 0, 1, soft), flug: lerp(t, nach + 0.3, E.vorleb1 - 0.02, 0, 1, lin),
    glow: lerp(t, E.vorleb1 - 0.02, E.vorleb1 + 0.12) * (1 - lerp(t, E.vorleb1 + 0.35, E.vorleb1 + 0.6))};
  return (
    <AbsoluteFill>
      <SofaShot t={t} f={f} cam={s0Cam(t)} kopfHoch={KOPFHOCH(t)} gold={t > nach - 0.05 ? gold : undefined} />
      <Zitat t={t} f={f} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S1: in der Sprechblase. "Warum?" in Kinderschrift, Pfeil nach rechts "Kommt am Ende.", unten scrollt Mama weiter.
// =====================================================================================================
const WAR = {right: 812, top: 720, size: 260}; // "Warum" endet bei x 812, das Zeichen dahinter steht ab x 812
const DOT: Pt = [843, 908];
const Papier: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 50% 45%, ${TAG.papierHell} 0%, #F6EDDC 70%, #EBDDC4 100%)`}}>
    <PapierKorn o={0.16} />
    {children}
  </AbsoluteFill>
);
const WarumWort: React.FC<{t: number; zeichen: React.ReactNode}> = ({t, zeichen}) => (
  <>
    <div style={{position: 'absolute', right: 1080 - WAR.right, top: WAR.top, fontFamily: F.hand, fontWeight: 700, fontSize: WAR.size, lineHeight: 1, color: TUSCHE,
      transform: `rotate(${-2 + noise2D('ww', t * 0.8, 0) * 0.6}deg)`, transformOrigin: '100% 80%'}}>Warum</div>
    {zeichen}
  </>
);
const Fragezeichen: React.FC<{t: number; kipp?: number}> = ({t, kipp = 0}) => {
  const k = ease(cl(kipp));
  return (
    <div style={{position: 'absolute', left: WAR.right + 4, top: WAR.top, fontFamily: F.hand, fontWeight: 700, fontSize: WAR.size, lineHeight: 1, color: TUSCHE,
      transform: `translate(${k * 120}px, ${k * k * 520}px) rotate(${noise2D('fz', t * 2.6, 0) * 7 + k * 95}deg)`, transformOrigin: '30% 85%', opacity: 1 - cl((kipp - 0.55) / 0.45)}}>?</div>
  );
};
const S1: SceneFC = ({t, f}) => {
  const en = E.ende2;
  const pa = lerp(t, en - 0.12, en + 0.3, 0, 1, soft);
  return (
    <Papier>
      <WarumWort t={t} zeichen={<Fragezeichen t={t} />} />
      <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={1080} height={1920}>
        <g style={{filter: 'drop-shadow(0 0 6px rgba(227,169,58,0.55))'}}>
          <DrawOn d="M 230 1185 C 470 1140, 760 1215, 1060 1165" p={pa} color={GOLD} w={12} len={900} />
          {pa > 0.92 && <path d="M 1010 1128 L 1062 1165 L 1012 1206" fill="none" stroke={GOLD} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />}
        </g>
      </svg>
      <Abs y={1225}><Rise lt={t} at={en - 0.18}><Txt size={96} hand color="#B97C1C" style={{textShadow: 'none'}}>Kommt am Ende.</Txt></Rise></Abs>
      <div style={{position: 'absolute', left: 250, right: 250, top: 1585, height: 8, borderRadius: 4, background: 'rgba(33,27,22,0.18)'}} />
      <Gebeugt x={470} y={1580} s={0.95} groesse="erwachsen" ink={TUSCHE} f={f} wisch={t * 1.05 + 0.3} seed="m1" />
      <Bildschirmlicht x={470 + 120} y={1580 - 90} r={200} lt={t} />
    </Papier>
  );
};

// =====================================================================================================
// S2: Spielplatz. Kind winkt oben, "Mama, guck mal!", der Arm sinkt, Schwenk runter: Mama scrollt. Push auf ihr Handy (Anschluss 1).
// =====================================================================================================
const BANK_MUT = {x: 905, y: 2152, s: 1.6};
const BANK_PHONE_W: Pt = [BANK_MUT.x - 138 * BANK_MUT.s, BANK_MUT.y - 84 * BANK_MUT.s];
const BANK_PHONE: Pt = [BANK_PHONE_W[0], BANK_PHONE_W[1] - 720];
const TISCH_PHONE: Pt = [540, 1100];
const BankMutter: React.FC<{t: number; f: number}> = ({t, f}) => (
  <Gebeugt x={BANK_MUT.x} y={BANK_MUT.y} s={BANK_MUT.s} groesse="erwachsen" ink={TUSCHE} f={f} wisch={t * 1.3} flip seed="mb" />
);
const S2: SceneFC = ({t, f}) => {
  const pan = lerp(t, 8.6, 9.02, 0, 1, ease);
  const sinkt = cl((t - 8.38) / 0.55);
  const zoom = lerp(t, 9.12, FROM[3], 0, 1, Easing.in(Easing.cubic));
  const S = 1 + 1.35 * zoom;
  const tx = (TISCH_PHONE[0] - BANK_PHONE[0]) * zoom, ty = (TISCH_PHONE[1] - BANK_PHONE[1]) * zoom;
  const bub = t < E.mama3 - 0.05 ? 0 : sp(t, E.mama3 - 0.05, {damping: 11, stiffness: 220, mass: 0.6});
  return (
    <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${S})`, transformOrigin: `${BANK_PHONE[0]}px ${BANK_PHONE[1]}px`}}>
      <Spielplatz f={f} lt={t} schwenk={pan} push={0.3 * (1 - pan)} fokus={[445, 600]} band={0}
        licht={<Bildschirmlicht x={BANK_PHONE_W[0] - 10} y={BANK_PHONE_W[1] - 30} r={300} lt={t} />}>
        <AbsoluteFill>
          <KindWinkt x={445} y={785} s={1.0} ink={TUSCHE} f={f} sinkt={sinkt} seed="kw" />
          {bub > 0 && <Bubble x={600} y={415} text="Mama, guck mal!" size={54} tail="l" rot={-4} s={bub} color="#FFFDF7" ink={TUSCHE}
            o={1 - lerp(t, 8.5, 8.75)} />}
          <BankMutter t={t} f={f} />
        </AbsoluteFill>
      </Spielplatz>
      <LNotiz t={t} at={E.scroll3} x={300} y={1150} tx={BANK_PHONE[0] - 30} ty={BANK_PHONE[1] - 40} text="scrollt." color={C.red} size={92} rot={-6}
        shadow="0 2px 10px rgba(255,250,240,0.9)" />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S3: Esstisch von oben. Handy neben dem Teller (vibriert), dann Kinderhände klopfen, Arm schiebt das Tablet, alles still.
// =====================================================================================================
const TELLER: Teller[] = [{x: 292, y: 620, r: 170, essen: 'nudeln'}, {x: 880, y: 790, r: 138, essen: 'beides'}, {x: 238, y: 1530, r: 150, essen: 'erbsen'}];
const TAB_NACH: Pt = [700, 1505];
const TAB_T0 = E.tablet5 - 0.6 * 0.85;
const TischCam = (t: number) => -270 * lerp(t, 11.55, 12.25, 0, 1, ease);
const S3: SceneFC = ({t, f}) => {
  const dy = TischCam(t);
  const vib = t > E.handy4 - 0.05 && t < E.handy4 + 0.6 ? 0.6 + 0.4 * Math.abs(Math.sin((t - E.handy4) * 26)) : 0;
  const klopfAn = t > 12.25 && t < E.tablet5 - 0.08;
  const klopf = klopfAn ? Math.abs(Math.sin((t - 12.25) * 8.5)) * lerp(t, 12.25, 12.4) : 0;
  const schub = cl((t - TAB_T0) / 0.85);
  const an = lerp(t, E.tablet5 - 0.02, E.tablet5 + 0.14);
  const er = lerp(t, E.tablet5 + 0.05, E.tablet5 + 0.9, 0, 1, soft);
  const bub = t < E.kind5 + 0.05 ? 0 : sp(t, E.kind5 + 0.05, {damping: 10, stiffness: 240, mass: 0.6});
  return (
    <Esstisch f={f} lt={t} teller={TELLER} handy={TISCH_PHONE} handyAn={0.75 + 0.25 * lerp(t, E.handy4 - 0.05, E.handy4 + 0.1)} vibriert={vib} erbse={null}
      driftY={dy} push={0.012 * lerp(t, FROM[3], 11.5)} fokus={[540, 1100]}>
      <AbsoluteFill>
        {/* eine Erbse rollt allein weiter, wenn alles still ist */}
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          {(() => {
            const x = 330 + 120 * er, y = 1640 + 150 * er + (klopf > 0.5 ? -10 * klopf : 0);
            return <g><circle cx={x + 5} cy={y + 7} r={15} fill="rgba(60,35,15,0.3)" /><circle cx={x} cy={y} r={15} fill="#7FAE4F" stroke={TAG.tusche} strokeWidth={4} />
              <circle cx={x - 5 + 4 * Math.cos(er * 12)} cy={y - 5 + 4 * Math.sin(er * 12)} r={4.5} fill="#C9E39A" /></g>;
          })()}
        </svg>
        <KinderHaendeLoeffel x={TAB_NACH[0]} y={1868} s={1} klopf={klopf} ink={TUSCHE} f={f} />
        {t > TAB_T0 - 0.05 && (
          <ArmSchiebtTablet schub={schub} von={[760, -260]} nach={TAB_NACH} schulter={[600, -980]} tw={480} th={340} ink={TUSCHE} f={f} an={an}>
            <Kacheln lt={Math.max(0, t - E.tablet5)} w={460} h={320} wisch={0.9} unschaerfe={6} spalten={4} seed="tb" />
          </ArmSchiebtTablet>
        )}
        {bub > 0 && <Bubble x={310} y={1385} text="Maaama!" size={58} tail="r" rot={4} s={bub} color="#FFFDF7" ink={TUSCHE} o={1 - lerp(t, TAB_T0 + 0.1, TAB_T0 + 0.35)} />}
      </AbsoluteFill>
    </Esstisch>
  );
};
const TAB_SCREEN: Pt = [TAB_NACH[0], TAB_NACH[1] - 270];

// =====================================================================================================
// S4: Studie. Über die Schulter der Mutter, Baby frontal im Hochstuhl, Sucher mit REC (fest, außerhalb der Szene).
// Zeile 6 Totale, Zeile 7 Ranschnitt aufs Baby (Stoppuhr bleibt stehen), Zeile 8 weint.
// =====================================================================================================
const BABY = {x: 540, y: 1185, s: 0.56};
const LAB_FOK: Pt = [540, 800];
const RAN = SEGS[7].start - 0.05;
const TDET = FROM[5]; // Träne löst sich vom Kinn
const TLAND = E.warum9;
const s4Push = (t: number) => (t < RAN ? 0.03 * lerp(t, FROM[4], RAN, 0, 1, lin) : 0.55 + 0.05 * lerp(t, RAN, TDET, 0, 1, lin));
const babyZ = (t: number): {von: BabyAusdruck; nach?: BabyAusdruck; t: number} => {
  const m = (a: BabyAusdruck, b: BabyAusdruck, at: number, d = 0.3) => (t < at - d ? {von: a, t: 0} : t < at ? {von: a, nach: b, t: (t - at + d) / d} : null);
  return m('lachen', 'zeigen', E.gezeigt7 + 0.02) ?? m('zeigen', 'rufen', E.gerufen7 + 0.02) ?? m('rufen', 'weinen', E.geweint8 + 0.02, 0.36) ?? {von: 'weinen', t: 0};
};
const UHR = (t: number) => {
  const k: [number, number][] = [[E.handy6, 0], [E.gelacht7, 20 / 120], [E.gezeigt7, 55 / 120], [E.gerufen7, 85 / 120], [E.geweint8, 116 / 120], [E.geweint8 + 0.32, 1]];
  if (t <= k[0][0]) return 0;
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
  return 1;
};
// Arm der Forscherin mit Klemmbrett, reicht das Handy nach unten zur Mutter
const ForscherArm: React.FC<{t: number; f: number}> = ({t, f}) => {
  const rein = lerp(t, E.forscher6 + 0.05, E.forscher6 + 0.55, 0, 1, soft) * (1 - lerp(t, E.zwei6 - 0.1, E.zwei6 + 0.35, 0, 1, ease));
  if (rein <= 0) return null;
  const gib = lerp(t, E.muetter6 + 0.25, E.muetter6 + 0.75, 0, 1, ease);
  const hx = 1260 - 470 * rein, hy = 1330 + 30 * (1 - rein);
  const ph: Pt = [hx - 150 - 120 * gib, hy - 60 + 620 * gib * gib];
  const sleeve = `M 1300 ${hy - 120} L ${hx + 40} ${hy - 62} L ${hx + 40} ${hy + 62} L 1300 ${hy + 150} Z`;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
      <g transform={`rotate(-10 ${hx - 120} ${hy})`}>
        <rect x={hx - 280} y={hy - 200} width={250} height={330} rx={16} fill="#B98A58" />
        <rect x={hx - 262} y={hy - 170} width={214} height={282} rx={6} fill="#FBF8F1" />
        <Ink d={`M ${hx - 280} ${hy - 184} Q ${hx - 280} ${hy - 200} ${hx - 264} ${hy - 200} L ${hx - 46} ${hy - 200} Q ${hx - 30} ${hy - 200} ${hx - 30} ${hy - 184} L ${hx - 30} ${hy + 114} Q ${hx - 30} ${hy + 130} ${hx - 46} ${hy + 130} L ${hx - 264} ${hy + 130} Q ${hx - 280} ${hy + 130} ${hx - 280} ${hy + 114} Z`}
          size={9} color={TUSCHE} f={f} wobble={0.7} seed="kb" />
        {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={hx - 240} y={hy - 120 + k * 44} width={k % 2 ? 120 : 170} height={10} rx={5} fill="#C9C1B3" />)}
        <rect x={hx - 200} y={hy - 216} width={90} height={34} rx={8} fill="#4A4A52" />
      </g>
      <path d={sleeve} fill="#FBFAF6" />
      <Ink d={`M 1300 ${hy - 120} L ${hx + 40} ${hy - 62} M ${hx + 40} ${hy + 62} L 1300 ${hy + 150}`} size={10} color={TUSCHE} f={f} wobble={0.7} seed="fs" />
      <ellipse cx={hx - 8} cy={hy} rx={66} ry={54} fill="#F7E6D4" />
      <Ink d={`M ${hx + 44} ${hy - 50} C ${hx - 10} ${hy - 70}, ${hx - 80} ${hy - 40}, ${hx - 76} ${hy + 4} C ${hx - 70} ${hy + 50}, ${hx - 10} ${hy + 64}, ${hx + 44} ${hy + 50}`}
        size={9} color={TUSCHE} f={f} wobble={0.7} seed="fh" />
      <g transform={`translate(${ph[0]} ${ph[1]}) rotate(${-14 + gib * 30})`}>
        <rect x={-40} y={-74} width={80} height={148} rx={14} fill="#16161B" stroke={TUSCHE} strokeWidth={5} />
        <rect x={-32} y={-64} width={64} height={128} rx={9} fill="#2A3550" />
      </g>
    </svg>
  );
};
// Schulter und Haarsträhne der Mutter vorn rechts (unscharf): wir sitzen auf ihrem Platz
const Schulter: React.FC = () => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: 'blur(9px)'}} width={1080} height={1920}>
    <path d="M 1180 1180 C 1040 1230, 930 1420, 900 1960 L 1200 1960 Z" fill="#3B2F28" />
    <path d="M 1110 -20 C 1060 300, 1090 700, 1010 1080 C 1000 1160, 1040 1220, 1080 1240" fill="none" stroke="#2A211C" strokeWidth={46} strokeLinecap="round" />
    <path d="M 1150 -20 C 1110 360, 1140 760, 1070 1160" fill="none" stroke="#3E3029" strokeWidth={34} strokeLinecap="round" />
  </svg>
);
const NOTE_SH = '0 0 14px rgba(25,16,6,0.95), 0 0 4px rgba(25,16,6,0.9), 0 2px 2px rgba(25,16,6,0.9)';
const S4: SceneFC = ({t, f}) => {
  const close = t >= RAN;
  const push = s4Push(t);
  const z = babyZ(t);
  const traene = lerp(t, E.geweint8 + 0.02, TDET - 0.03, 0, 1, lin);
  const hoch = lerp(t, E.handy6 - 0.25, E.handy6 + 0.3, 0, 1, soft);
  const blau = lerp(t, E.handy6 - 0.1, E.handy6 + 0.35);
  const dim = lerp(t, E.dann8, E.geweint8 + 0.15);
  const pov = close
    ? {x: 600, y: 1800, s: 0.82, blur: 7, rot: -5}
    : {x: 560, y: 1640 + (1 - hoch) * 760, s: 0.74, blur: 2.5, rot: -3};
  const stillT = t > E.handy6 ? E.handy6 : t;
  return (
    <AbsoluteFill>
      <Labor f={f} lt={t} push={push} fokus={LAB_FOK} stuhl={{x: 540, y: 1240, s: 1}}
        baby={<Baby x={BABY.x} y={BABY.y} s={BABY.s} {...z} ink={TUSCHE} f={f} klatsch={t * 2.3} traene={traene} traeneZeigen={t < TDET} />} />
      {!close && <ForscherArm t={t} f={f} />}
      {/* Vignette beim Weinen: das Licht im Raum geht runter, nur das Handy bleibt hell */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 45%, rgba(10,12,22,0.15) 30%, rgba(10,12,22,0.85) 100%)', opacity: dim}} />
      <AbsoluteFill style={{background: '#141828', mixBlendMode: 'multiply', opacity: 0.35 * dim}} />
      <Bildschirmlicht x={pov.x} y={pov.y - 120} r={close ? 520 : 460} o={blau * (close ? 0.9 : 0.75)} lt={t} modus={dim > 0.5 ? 'dunkel' : 'hell'} />
      <div style={{position: 'absolute', inset: 0, filter: `blur(${pov.blur}px)`}}>
        {(close || hoch > 0) && (
          <PovHaende x={pov.x} y={pov.y} s={pov.s} ink={TUSCHE} f={f} wisch={Math.max(0, t - E.handy6) * 1.25} rot={pov.rot} glow={blau}>
            <Kacheln lt={Math.max(0, t - stillT)} w={390} h={800} wisch={0.8} unschaerfe={10} spalten={2} seed="pv" />
          </PovHaende>
        )}
      </div>
      <Schulter />
      {close && <>
        <LNotiz t={t} at={E.gelacht7 - 0.04} x={64} y={600} tx={262} ty={640} text="lacht." size={88} rot={-7} color="#F0B84E" anchor="l" shadow={NOTE_SH} />
        <LNotiz t={t} at={E.gezeigt7 - 0.04} x={64} y={750} tx={262} ty={790} text="zeigt." size={88} rot={-4} color="#F0B84E" anchor="l" shadow={NOTE_SH} />
        <LNotiz t={t} at={E.gerufen7 - 0.04} x={64} y={900} tx={262} ty={930} text="ruft." size={88} rot={-3} color="#F0B84E" anchor="l" shadow={NOTE_SH} />
        {t > E.geweint8 - 0.05 && (
          <div style={{position: 'absolute', left: 820, top: 1250, transform: `translate(-50%, 0) rotate(4deg) scale(${0.9 + 0.1 * lerp(t, E.geweint8, E.geweint8 + 0.3, 0, 1, soft)})`,
            opacity: lerp(t, E.geweint8 - 0.05, E.geweint8 + 0.2), fontFamily: F.hand, fontWeight: 700, fontSize: 100, color: '#CFE0FF',
            textShadow: '0 3px 20px rgba(5,8,20,0.95), 0 0 6px rgba(5,8,20,0.8)'}}>weint.</div>
        )}
      </>}
    </AbsoluteFill>
  );
};
// Sucher, Stoppuhr, Quelle: fest auf dem Bild, außerhalb jeder Kamera
const StudieOverlay: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t < FROM[4] || t > FROM[5] + 0.42) return null;
  const qin = cl((t - FROM[4]) / TRDUR.flug);
  const qout = ease(cl((t - FROM[5]) / TRDUR.traene));
  const o = lerp(qin, 0.4, 0.85);
  const sc = 1.25 - 0.25 * ease(qin);
  const uhrIn = t < E.zwei6 - 0.05 ? 0 : sp(t, E.zwei6 - 0.05, {damping: 11, stiffness: 220, mass: 0.6});
  const klick = t > E.handy6 - 0.04 && t < E.handy6 + 0.14 ? 1 : 0;
  const dim = lerp(t, E.dann8, E.geweint8 + 0.15);
  return (
    <AbsoluteFill style={{opacity: o, transform: `translateY(${-1920 * qout}px) scale(${sc})`, transformOrigin: '540px 940px'}}>
      <Sucher lt={t - FROM[4]} zeit={73 + t - FROM[4]} />
      {uhrIn > 0 && <div style={{position: 'absolute', inset: 0, transform: `scale(${uhrIn})`, transformOrigin: '820px 380px'}}>
        <Stoppuhr x={820} y={380} size={250} fortschritt={UHR(t)} klick={klick} f={f} />
      </div>}
      {t > RAN && <div style={{position: 'absolute', left: 0, right: 0, top: 1740, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 34, letterSpacing: 1,
        color: `rgba(245,242,234,${0.6 + 0.25 * dim})`, opacity: lerp(t, RAN, RAN + 0.35)}}>Myruski u. a. 2018, Developmental Science</div>}
    </AbsoluteFill>
  );
};
// Lage der Träne auf dem Bild beim Ablösen (Baby in Tag mit push um LAB_FOK, dazu der Dauer-Push der Szene)
const TEAR0 = (() => {
  const b = babyTraene(BABY.x, BABY.y, BABY.s, 1);
  const S = 1 + s4Push(TDET - 0.001);
  const x = LAB_FOK[0] + (b.x - LAB_FOK[0]) * S, y = LAB_FOK[1] + (b.y - LAB_FOK[1]) * S;
  const P = 1 + PUSH_AMT;
  return {x: 540 + (x - 540) * P, y: 960 + (y - 960) * P, s: b.s * S * P};
})();
// Träne im Fall, über beiden Szenen: Kamera folgt ihr, dann landet sie als Punkt von "Warum."
const FallTraene: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t < TDET || t > TLAND + 0.02) return null;
  const t1 = TDET + TRDUR.traene;
  const x = TEAR0.x + (DOT[0] - TEAR0.x) * lerp(t, TDET, TLAND - 0.08, 0, 1, ease);
  const y = t < t1 ? TEAR0.y + (820 - TEAR0.y) * lerp(t, TDET, t1, 0, 1, ease) : 820 + (DOT[1] - 16 - 820) * Math.pow(cl((t - t1) / (TLAND - t1)), 2);
  const fall = t > t1 ? cl((t - t1) / (TLAND - t1)) : 0;
  return <Traene x={x} y={y} s={TEAR0.s * (1 + 0.25 * cl((t - TDET) / 0.3))} ink={TUSCHE} f={f} dehnung={0.2 + 0.6 * fall} />;
};

// =====================================================================================================
// S5: Rückgriff auf die Blase. Das Fragezeichen kippt weg, die Träne landet als Punkt: "Warum."
// =====================================================================================================
const S5: SceneFC = ({t}) => {
  const kipp = lerp(t, E.warum9 - 0.32, E.warum9 - 0.02, 0, 1, lin);
  const land = t >= TLAND;
  const pk = land ? sp(t, TLAND, {damping: 8, stiffness: 300, mass: 0.5}) : 0;
  const ring = cl((t - TLAND) / 0.45);
  return (
    <Papier>
      <WarumWort t={t} zeichen={<Fragezeichen t={t} kipp={kipp} />} />
      {land && <>
        <div style={{position: 'absolute', left: DOT[0] - 18, top: DOT[1] - 18, width: 36, height: 36, borderRadius: 18, background: TUSCHE,
          transform: `scale(${1.5 - 0.5 * pk}, ${0.5 + 0.5 * pk})`}} />
        <div style={{position: 'absolute', left: DOT[0] - 22 - 70 * ring, top: DOT[1] - 22 - 30 * ring, width: 44 + 140 * ring, height: 44 + 60 * ring, borderRadius: '50%',
          border: `${5 * (1 - ring)}px solid #8DB6F0`, opacity: 1 - ring}} />
      </>}
    </Papier>
  );
};

// =====================================================================================================
// S6: Hände im Gleichtakt. Oben Mama mit Handy, unten Kinderhände mit Holzklotz. Abend, Raum unscharf dahinter.
// =====================================================================================================
const S6: SceneFC = ({t, f}) => {
  const wisch = (t - E.lernt10) / 0.58 + 0.28;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, filter: 'blur(10px)'}}>
        <Wohnzimmer f={f} lt={t} abend={1} band={0} push={0.25} fokus={[540, 1100]} />
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 45%, rgba(8,8,12,0.1) 20%, rgba(8,8,12,0.6) 100%)'}} />
      <Bildschirmlicht x={540} y={560} r={520} lt={t} modus="dunkel" o={0.8} />
      <HaendeGleichtakt x={540} y={900} s={1} ink={C.white} haut="#3A302A" f={f} wisch={wisch} glow={0.9}
        handy={<Kacheln lt={Math.max(0, t - FROM[6])} w={390} h={800} wisch={0.58} unschaerfe={10} spalten={2} seed="gt" />} />
      <UntenBand o={0.9} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S7: Kinderauge im Dunkeln. In der Pupille die Tage (Bank, Tisch, Sofa), dann nur noch das Handy. "wichtiger als ich."
// =====================================================================================================
const EYE7 = {x: 540, y: 1060, s: 1.28};
const PR = 140;
const Mini: React.FC<{p: Pt; k: number; children: React.ReactNode}> = ({p, k, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${PR - p[0] * k}px, ${PR - p[1] * k}px) scale(${k})`}}>{children}</div>
);
const HandyLicht: React.FC<{o?: number}> = ({o = 1}) => (
  <div style={{position: 'absolute', inset: 0, background: '#040508', opacity: o}}>
    <div style={{position: 'absolute', left: PR - 24, top: PR - 44, width: 48, height: 88, borderRadius: 9, background: '#D6E6FF',
      boxShadow: '0 0 26px 10px rgba(130,175,255,0.75), 0 0 70px 30px rgba(80,130,255,0.35)'}} />
  </div>
);
const TAGE: [number, 'bank' | 'tisch' | 'sofa'][] = [[0, 'bank'], [E.tag11 - 0.05, 'tisch'], [E.tag11 + 0.4, 'sofa'], [E.tag11 + 0.66, 'bank'], [E.tag11 + 0.84, 'tisch'], [E.tag11 + 0.98, 'sofa']];
const Spiegel: React.FC<{t: number; f: number}> = ({t, f}) => {
  const fr = Math.min(t, E.handy11 - 0.02);
  const welcher = TAGE.reduce((k, [a, n]) => (fr >= a ? n : k), 'bank' as 'bank' | 'tisch' | 'sofa');
  const nurHandy = lerp(t, E.handy11 - 0.02, E.handy11 + 0.3, 0, 1, ease);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', isolation: 'isolate', transform: `scaleX(-1) scale(${1.08 + 0.04 * Math.sin(t * 2)})`}}>
      {nurHandy < 1 && (welcher === 'bank'
        ? <Mini p={[BANK_PHONE[0] + 40, BANK_PHONE[1] - 40]} k={0.62}><Spielplatz f={f} lt={fr} schwenk={1} band={0}
          licht={<Bildschirmlicht x={BANK_PHONE_W[0]} y={BANK_PHONE_W[1] - 20} r={300} lt={fr} />}><BankMutter t={fr} f={f} /></Spielplatz></Mini>
        : welcher === 'tisch'
          ? <Mini p={TISCH_PHONE} k={0.62}><Esstisch f={f} lt={fr} teller={TELLER} handy={TISCH_PHONE} band={0} /></Mini>
          : <Mini p={[JM.daumen[0] - 30, JM.daumen[1] - 30]} k={0.6}><SofaShot t={fr} f={f} cam={{S: 1, tx: 540, ty: 960, sx: 540, sy: 960}} band={0} /></Mini>)}
      {nurHandy > 0 && <HandyLicht o={nurHandy} />}
      {nurHandy < 1 && <div style={{position: 'absolute', left: PR - 24, top: PR - 44, width: 48, height: 88, borderRadius: 9, boxShadow: '0 0 30px 12px rgba(130,175,255,0.6)',
        opacity: 0.7 * (1 - nurHandy)}} />}
    </div>
  );
};
const KINDSCHRIFT = 'wichtiger als ich.';
const S7: SceneFC = ({t, f}) => {
  const lt = t - FROM[7];
  const lid = lt < 0.5 ? 1 - lerp(lt, 0.12, 0.45, 0, 1, ease) : 0;
  const wasser = 0.15 + 0.75 * lerp(t, E.handy11, E.ich11, 0, 1, ease);
  const blick: Pt = t < E.handy11 ? [noise2D('b7', t * 0.9, 0) * 10, noise2D('b7y', 0, t * 0.9) * 6] : [noise2D('b7', E.handy11 * 0.9, 0) * 10 * (1 - lerp(t, E.handy11, E.handy11 + 0.6)), 0];
  const wi = E.wichtiger11 - 0.04;
  return (
    <AbsoluteFill style={{background: '#0B0B0F'}}>
      <KinderAuge x={EYE7.x} y={EYE7.y} s={EYE7.s} ink={C.white} f={f} lid={lid} blick={blick} wasser={wasser} spiegelO={1} spiegelR={PR}>
        <Spiegel t={t} f={f} />
      </KinderAuge>
      <Bildschirmlicht x={EYE7.x + blick[0] * EYE7.s} y={EYE7.y + blick[1] * EYE7.s} r={330} lt={t} modus="dunkel" o={0.35 + 0.25 * lerp(t, E.handy11, E.handy11 + 0.4)} />
      {t < wi + 0.1 && <Abs y={300}><Rise lt={t} at={E.tag11 - 0.12}>
        <Txt size={92} weight={850} color={C.white} style={{opacity: 1 - lerp(t, wi - 0.2, wi)}}>jeden Tag.</Txt>
      </Rise></Abs>}
      {t > wi && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center', fontFamily: F.hand, fontWeight: 700, fontSize: 118, color: '#FFE9A8',
          textShadow: '0 4px 24px rgba(0,0,0,0.95), 0 0 4px rgba(0,0,0,0.9)', whiteSpace: 'pre'}}>
          {KINDSCHRIFT.split('').map((ch, k) => {
            const a = wi + k * 0.032;
            const p = t < a ? 0 : sp(t, a, {damping: 12, stiffness: 260, mass: 0.5});
            return <span key={k} style={{display: 'inline-block', opacity: Math.min(1, p * 2), transform: `translateY(${(random(`ky${k}`) - 0.5) * 16 + (1 - p) * 30}px) rotate(${(random(`kr${k}`) - 0.5) * 12}deg) scale(${0.6 + 0.4 * p})`}}>{ch}</span>;
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S8: Du. Dein Handy zeigt die Bildschirmzeit von gestern, "?:??". Dann Rückfahrt: es ist das Handy der Mutter auf dem Sofa,
// Push aufs Kind, Zoom ins Auge (Body) = Frame 1.
// =====================================================================================================
const POV8 = {x: 540, y: EYE7.y, s: 1.15};
const RUECK0 = SEGS[14].start - 0.1;
const RUECK1 = RUECK0 + 1.05;
const LOOP0 = TLAST - 0.42;
const CAM_MUTPHONE: Cam = {S: 4.2, tx: JM.daumen[0] - 10, ty: JM.daumen[1] - 10, sx: 540, sy: 1000};
const CAM_KIND: Cam = {S: 2.5, tx: jk(0).kopf[0] + 10, ty: jk(0).kopf[1] + 6, sx: 540, sy: 1000};
const s8Cam = (t: number) => (t < E.kinder14 - 0.1
  ? mixCam(CAM_MUTPHONE, CAM_ZWEI, lerp(t, RUECK0, RUECK1, 0, 1, ease))
  : mixCam(CAM_ZWEI, CAM_KIND, lerp(t, E.kinder14 - 0.1, LOOP0 + 0.25, 0, 1, Easing.inOut(Easing.quad))));
const S8: SceneFC = ({t, f}) => {
  const fz = lerp(t, E.stunden12 - 0.05, E.gestern12 + 0.02, 0, 1, lin);
  const pov = 1 - lerp(t, RUECK0, RUECK0 + 0.38, 0, 1, ease);
  const povS = 1 - 0.62 * lerp(t, RUECK0, RUECK0 + 0.45, 0, 1, Easing.in(Easing.quad));
  const no = 1 - lerp(t, RUECK0 - 0.35, RUECK0 - 0.05);
  return (
    <AbsoluteFill>
      {t > RUECK0 - 0.02 && <SofaShot t={t} f={f} cam={s8Cam(t)} />}
      {pov > 0 && (
        <AbsoluteFill style={{opacity: pov, transform: `scale(${povS})`, transformOrigin: `540px 1000px`}}>
          <div style={{position: 'absolute', inset: 0, filter: 'blur(9px)'}}>
            <Wohnzimmer f={f} lt={t} band={0} push={0.35} fokus={[540, 1050]} />
          </div>
          <AbsoluteFill style={{background: 'rgba(20,16,12,0.3)'}} />
          <PovHaende x={POV8.x} y={POV8.y} s={POV8.s} ink={TUSCHE} f={f} wisch={0} rot={noise2D('p8', t * 0.5, 0) * 1.5} glow={0.5}>
            <BildschirmzeitAnzeige fortschritt={fz} w={380} h={800} />
          </PovHaende>
          <UntenBand o={1} />
          <LNotiz t={t} at={E.zahl13} x={540} y={430} tx={470} ty={640} text="Zahl in die Kommentare" size={86} rot={-3} color="#F2C15E"
            shadow="0 3px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.7)" o={no} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const scenes: SceneFC[] = [S0, S1, S2, S3, S4, S5, S6, S7, S8];

// ---------- Kamera: zwei Schläge ([kaputt], [Tablet]), weiche Punch-ins, Atem periodisch über die Gesamtlänge ----------
const IMPACTS: [number, number][] = [[E.kaputt0, 7], [E.tablet5, 10]];
const PUNCH: [number, number, number, number][] = [
  [E.kaputt0, 540, 260, 0.05], [E.vorleb1, 540, 1100, 0.04], [E.tablet5, 540, 1200, 0.06], [E.geweint8, 540, 900, 0.05], [E.wichtiger11, 540, 960, 0.03],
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
    r: noise2D('cr', f / 2, 3) * amp * 0.03 + Math.sin(ph * 2) * 0.2, s: 1 + 0.01 * Math.sin(ph * 3), ps, px, py};
};

const NO_CAP = new Set([0, 2, 3, 7, 8, 9, 11, 13]);

const Captions: React.FC<{t: number}> = ({t}) => {
  const li = SEGS.findIndex((s, i) => t >= s.start - 0.1 && (i === SEGS.length - 1 || t < SEGS[i + 1].start - 0.1));
  if (li < 0 || NO_CAP.has(li) || t > SEGS[li].end + 0.3) return null;
  const ws = WORDS.filter((w) => w.line === li);
  const cur = ws.reduce((m, w, k) => (t >= w.start - 0.05 ? k : m), -1);
  const o = lerp(t, SEGS[li].start - 0.1, SEGS[li].start + 0.1) * (1 - lerp(t, SEGS[li].end + 0.1, SEGS[li].end + 0.3));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1790, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 16px', opacity: o}}>
      {ws.map((w, k) => (
        <span key={k} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: k === cur ? C.gold : k < cur ? C.white : 'rgba(245,242,234,0.45)',
          display: 'inline-block', textShadow: '0 4px 18px #000, 0 0 4px #000'}}>{w.text}</span>
      ))}
    </div>
  );
};

// Lidbögen für den Lidschlag S6 -> S7 (k = 0 offen, 1 zu)
const Lider: React.FC<{k: number}> = ({k}) => {
  const yt = -220 + 1290 * k, yb = 2140 - 1290 * k;
  return (
    <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920}>
      <path d={`M -10 -10 L 1090 -10 L 1090 ${yt} Q 540 ${yt + 200} -10 ${yt} Z`} fill="#09090B" />
      <path d={`M -10 1930 L 1090 1930 L 1090 ${yb} Q 540 ${yb - 200} -10 ${yb} Z`} fill="#09090B" />
    </svg>
  );
};

const Body: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const c = cam(t, f);
  const i = sceneAt(t);
  const Sc = scenes[i];
  const kind = TRANS[i];
  const dur = TRDUR[kind];
  const p = dur > 0 ? Math.min(1, (t - FROM[i]) / dur) : 1;
  const inTr = i > 0 && p < 1 && dur > 0;
  const Prev = scenes[Math.max(0, i - 1)];
  // langsamer Dauer-Push je Szene
  const push = (k: number, el: React.ReactNode) => {
    const u = cl((t - FROM[k]) / (TO[k] - FROM[k]));
    return <AbsoluteFill style={{transform: `scale(${1 + PUSH_AMT * Easing.inOut(Easing.sin)(u)})`}}>{el}</AbsoluteFill>;
  };
  const prev = inTr ? push(i - 1, <Prev t={t} f={f} />) : null;
  const cur = push(i, <Sc t={t} f={f} />);
  const q = ease(p);
  let body: React.ReactNode;
  if (inTr && kind === 'blase') {
    const [ox, oy] = BLASE_O;
    const cx = ox - 60 + (540 - ox + 60) * q, cy = oy - 150 + (960 - oy + 150) * q;
    const r = 26 + 1300 * Easing.in(Easing.quad)(p);
    const a = Math.atan2(oy - cy, ox - cx);
    const tail = `M ${cx + Math.cos(a - 0.32) * r * 0.96} ${cy + Math.sin(a - 0.32) * r * 0.96} L ${ox} ${oy} L ${cx + Math.cos(a + 0.32) * r * 0.96} ${cy + Math.sin(a + 0.32) * r * 0.96}`;
    body = (
      <AbsoluteFill>
        <Layer>{prev}</Layer>
        <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920}>
          <path d={tail + ' Z'} fill={TAG.papierHell} stroke={TUSCHE} strokeWidth={9} strokeLinejoin="round" opacity={1 - cl((p - 0.5) / 0.3)} />
        </svg>
        <Layer style={{clipPath: `circle(${r}px at ${cx}px ${cy}px)`, background: 'transparent'}}>{cur}</Layer>
        <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={TUSCHE} strokeWidth={10} />
        </svg>
      </AbsoluteFill>
    );
  } else if (inTr && (kind === 'scroll' || kind === 'traene')) {
    const e = kind === 'scroll' ? Easing.bezier(0.55, 0, 0.25, 1)(p) : q;
    body = (
      <AbsoluteFill style={{background: C.bg}}>
        <Layer style={{transform: `translateY(${-1920 * e}px)`}}>{prev}</Layer>
        <Layer style={{transform: `translateY(${1920 * (1 - e)}px)`, boxShadow: '0 -30px 60px rgba(0,0,0,0.35)'}}>{cur}</Layer>
      </AbsoluteFill>
    );
  } else if (inTr && kind === 'flug') {
    const [ox, oy] = [540 + (TAB_SCREEN[0] - 540) * (1 + PUSH_AMT), 960 + (TAB_SCREEN[1] - 960) * (1 + PUSH_AMT)];
    const zin = Easing.in(Easing.cubic)(Math.min(1, p / 0.6));
    const white = Math.min(cl((p - 0.15) / 0.4), 1 - cl((p - 0.6) / 0.4));
    body = (
      <AbsoluteFill style={{background: '#FFFFFF'}}>
        {p < 0.6 && <Layer style={{transform: `translate(${(540 - ox) * zin}px, ${(960 - oy) * zin}px) scale(${1 + 6 * zin})`, transformOrigin: `${ox}px ${oy}px`}}>{prev}</Layer>}
        {p >= 0.5 && <Layer style={{transform: `scale(${1.12 - 0.12 * ease(cl((p - 0.5) / 0.5))})`}}>{cur}</Layer>}
        <AbsoluteFill style={{background: '#F4F8FF', opacity: white}} />
      </AbsoluteFill>
    );
  } else if (inTr && kind === 'lid') {
    const k = p < 0.5 ? Easing.in(Easing.quad)(p / 0.5) : Easing.out(Easing.quad)((1 - p) / 0.5);
    body = (
      <AbsoluteFill style={{background: C.bg}}>
        <Layer>{p < 0.5 ? prev : cur}</Layer>
        <Lider k={k} />
      </AbsoluteFill>
    );
  } else if (inTr && kind === 'form') {
    // Handy in der Pupille bleibt stehen, das Auge löst sich drumherum auf, das Rechteck wird dein Handy
    const ox = EYE7.x, oy = EYE7.y;
    const s0 = (48 * EYE7.s * 1.08) / (400 * POV8.s);
    const g = Easing.inOut(Easing.cubic)(p);
    body = (
      <AbsoluteFill style={{background: '#0B0B0F'}}>
        <Layer style={{opacity: 1 - cl(p / 0.55), filter: `blur(${p * 18}px)`, transform: `scale(${1 + 0.25 * p})`, transformOrigin: `${ox}px ${oy}px`,
          maskImage: `radial-gradient(circle at ${ox}px ${oy}px, rgba(0,0,0,${1 - p}) ${60 + 500 * p}px, #000 ${200 + 900 * p}px)`}}>{prev}</Layer>
        <Layer style={{transform: `scale(${s0 + (1 - s0) * g})`, transformOrigin: `${ox}px ${POV8.y}px`, opacity: cl(p / 0.25), background: 'transparent',
          clipPath: `inset(${(1 - g) * 40}% round ${(1 - g) * 200}px)`}}>{cur}</Layer>
      </AbsoluteFill>
    );
  } else {
    body = <Layer>{cur}</Layer>;
  }
  // Loop: aus dem Push aufs Kind wird das Kinderauge von Frame 1 (gleiche Komponente bei lt = 0)
  const back = t > LOOP0 ? ease(cl((t - LOOP0) / (TLAST - LOOP0))) : 0;
  const KO = toScreen(CAM_KIND, [jk(0).kopf[0] + 40, jk(0).kopf[1] + 4]);
  const ko: Pt = [540 + (KO[0] - 540) * (1 + PUSH_AMT), 960 + (KO[1] - 960) * (1 + PUSH_AMT)];
  return (
    <AbsoluteFill style={{transform: `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${1.03 * c.s})`}}>
      <AbsoluteFill style={{transform: `translate(${c.px}px, ${c.py}px) scale(${1 + c.ps}) translate(${-c.px}px, ${-c.py}px)`}}>
        <AbsoluteFill style={{filter: 'url(#boil)'}}>
          {back > 0 ? (
            <AbsoluteFill style={{background: C.bg}}>
              <Layer style={{transform: `scale(${1 + back * back * 5})`, transformOrigin: `${ko[0]}px ${ko[1]}px`, filter: `blur(${back * 10}px)`}}>{body}</Layer>
              <Layer style={{opacity: Math.min(1, back * 1.4), transform: `translate(${(ko[0] - EYE0.x) * (1 - back)}px, ${(ko[1] - EYE0.y) * (1 - back)}px) scale(${0.45 + 0.55 * back})`,
                transformOrigin: `${EYE0.x}px ${EYE0.y}px`, filter: `blur(${(1 - back) * 8}px)`, background: 'transparent',
                maskImage: back >= 1 ? undefined : `radial-gradient(circle at ${EYE0.x}px ${EYE0.y}px, #000 ${150 + 1500 * back}px, rgba(0,0,0,0) ${450 + 1700 * back}px)`}}>
                <HookEye lt={t - TLAST} f={f - (KINDER31_DURATION - 1)} />
              </Layer>
            </AbsoluteFill>
          ) : body}
          <FallTraene t={t} f={f} />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const FAST: [number, number][] = [
  [FROM[2], FROM[2] + TRDUR.scroll], [8.62, 9.02], [9.4, FROM[3] - 0.01], [E.tablet5 - 0.1, E.tablet5 + 0.25], [FROM[4], FROM[4] + TRDUR.flug],
  [FROM[5], FROM[5] + TRDUR.traene], [FROM[8], FROM[8] + TRDUR.form], [RUECK0, RUECK0 + 0.4],
];

export const Kinder31: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const blur = FAST.some(([a, b]) => t >= a && t <= b);
  // Boil am letzten Bild wie am ersten, damit der Loop nahtlos ist
  const fb = f >= KINDER31_DURATION - 1 ? 0 : f;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      {!tl.platzhalter && <Audio src={staticFile('ep-kinder/mix.wav')} />}
      <BoilDefs f={fb} scale={2.2} />
      {blur ? <CameraMotionBlur shutterAngle={180} samples={6}><Body /></CameraMotionBlur> : <Body />}
      <StudieOverlay t={t} f={f} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(20,14,8,0.28) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
