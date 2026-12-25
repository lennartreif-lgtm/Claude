import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {F} from './theme';
import {lerp, sp, Layer, BoilDefs, DrawOn} from './components/Kit';
import {interpolateColors} from 'remotion';
import {Ink} from './components/Zeichner';
import {federEase, GriffHaende} from './components/KinderFiguren';
import {Tag, Kacheln, Bildschirmlicht, rrect} from './components/KinderWelt';
import {HAUS, HausFigur, Eingehakt, PovHandy, Rotstift, RotKreis, rotKreisPfad, stiftSpitze, zugP, Hand, Box} from './components/Haus';
import {EL, Sprachnachricht, SprachProps, PapierBlase, Kassenzettel, ZettelEcke, zettelLaenge, ZETTEL, MiniBaum, MiniKuchen, ElternWohnzimmer, DECKE,
  MamaChat, Kontaktkarte, kontaktLuecke, Lebenslinie, LEBEN, Bank, sprachBalkenBox, sprachGrundlinie, chatSprachLage, StilleFilter, SPRACH, MamaAvatar, mixFarbe} from './components/ElternWelt';
import tl from '../public/ep-eltern/timeline.json';

// Paket 32 "Eltern", Psycho-Falle #5 (17.12.2026). Grundlage: abnahme2.md (geht vor) > storyboard.md, CI.md.
// Leitgegenstand: Mamas Sprachnachricht, in der Ich-Sicht größer als das Handy (sie springt aus dem Bildschirm).
// Anschlüsse: Blase -> Banner (Match-Schnitt 1,3 s), Sprachnachricht -> Papas Sprechblase (Schwelle), Blick senkt sich ins Handy,
//   Grundlinie -> Lebensweg, Eckzettel -> Rechnung in deinen Händen, 60 Symbole -> 60 Balken (Stille), Farb-Welle -> Kontaktkarte, Zoom -> Frame 1 (Loop).
const E = tl.ev as Record<string, number>;
const SEGS = tl.segs as {art: string; text: string; start: number; end: number}[];
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
const END = tl.duration;
export const ELTERN32_DURATION = Math.round(END * 30);
const TLAST = (ELTERN32_DURATION - 1) / 30;
const ease = Easing.inOut(Easing.cubic);
const soft = Easing.out(Easing.cubic);
const lin = (x: number) => x;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
type Pt = [number, number];
type Ph = {x: number; y: number; s: number; rot?: number};
type SceneFC = React.FC<{t: number; f: number}>;
const TUSCHE = EL.tusche;
const ROT = HAUS.rotTag;
const HALO = '0 0 20px rgba(251,244,230,0.95), 0 0 7px rgba(251,244,230,0.92), 0 0 2px rgba(251,244,230,0.9)';

// ---------- Handy in der Ich-Sicht: Chat-Bauteile sind für 980 px gebaut und werden ins Handy (Innenmaß 380 x 800) verkleinert ----------
const CK = 380 / 931;
const imPhone = (ph: Ph, [cx, cy]: Pt): Pt => [ph.x + ph.s * (-190 + CK * cx), ph.y + ph.s * (-400 + CK * cy)];
const InPhone: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 931, height: 1960, transform: `scale(${CK})`, transformOrigin: '0 0', overflow: 'hidden', ...style}}>{children}</div>
);
const Chat: React.FC<{f: number; lt: number; sprach?: Partial<SprachProps>; ohneSprach?: boolean; tippen?: number; lieb?: number; daumen?: number}> = (p) => (
  <InPhone><MamaChat w={980} h={2009} f={p.f} lt={p.lt} sprach={p.sprach} ohneSprach={p.ohneSprach} tippen={p.tippen} lieb={p.lieb} daumen={p.daumen} /></InPhone>
);

// ---------- Frame 1: Ich-Sicht, Handy in den roten Ärmeln, Mamas Sprachnachricht springt groß aus dem Bildschirm ----------
const PH0: Ph = {x: 540, y: 990, s: 1.3};
const SP0 = {x: 70, y: 640, s: 0.85};
const f1Fort = (lt: number) => 0.14 + 0.05 * lt;
const STRICH = 'M 150 420 C 360 394, 640 332, 932 262';
const STIFT = {s: 0.9, rot: -24};
const Frame1Bild: React.FC<{f: number; lt: number; screen?: React.ReactNode; tipp?: number; sprach?: Partial<SprachProps> | null}> = ({f, lt, screen, tipp = 0, sprach}) => (
  <Tag fenster={[540, 200]} band={0}>
    <PovHandy x={PH0.x} y={PH0.y} s={PH0.s} nacht={false} f={f} tipp={tipp} glow={0.7}>
      {screen ?? <Chat f={f} lt={lt} ohneSprach sprach={{spielt: true}} />}
    </PovHandy>
    {sprach !== null && <Sprachnachricht {...SP0} f={f} lt={lt} spielt tempo={2} fortschritt={f1Fort(lt)} {...sprach} />}
  </Tag>
);
const Ausrede: React.FC<{o?: number}> = ({o = 1}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top: 238, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 104,
    lineHeight: 1.0, color: TUSCHE, opacity: o, textShadow: HALO}}>„Keine Zeit für<br />meine Eltern.“</div>
);
const StriftStrich: React.FC<{p: number; f: number; o?: number}> = ({p, f, o = 1}) => (p <= 0 ? null : (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}} width={1080} height={1920}>
    <Ink d={STRICH} p={p} size={22} color={ROT} f={f} wobble={1.2} seed="fresse" />
  </svg>
));
const STIFT0 = stiftSpitze(STRICH, 0);

// ---------- Konter: Sofa am Abend, Decke über den Beinen, Fenster oben ----------
const FENSTER_DUNKEL: [number, number][] = [[2.86, 3.2], [3.66, 3.84], [4.27, 4.44]];
const KonterWelt: React.FC<{f: number; dunkel?: boolean; blur?: number; children?: React.ReactNode}> = ({f, dunkel = false, blur = 0, children}) => (
  <AbsoluteFill style={{filter: blur ? `blur(${blur}px)` : undefined}}>
    <Tag fenster={null} band={0} abdunkeln={0.42} grund="#E8DBC3"
      hinten={<svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
        <path d={rrect(300, 80, 480, 520, 12)} fill={dunkel ? '#1F2340' : '#E39C72'} />
        {!dunkel && <path d="M 306 86 L 774 86 L 774 300 L 306 300 Z" fill="#B97C93" />}
        {dunkel && [[400, 170], [650, 240], [520, 330], [700, 150]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={5} fill="#F5F2EA" opacity={0.8} />)}
        <Ink d={rrect(300, 80, 480, 520, 12)} size={10} color={TUSCHE} f={f} wobble={0.7} seed="kf1" />
        <Ink d="M 540 86 L 540 594 M 306 340 L 774 340" size={7} color={TUSCHE} f={f} wobble={0.7} seed="kf2" />
        <path d="M 200 40 Q 250 300 215 650 L 120 650 Q 150 300 110 40 Z" fill="#CDBDA4" />
        <path d="M 880 40 Q 830 300 865 650 L 960 650 Q 930 300 970 40 Z" fill="#CDBDA4" />
        <Ink d="M 200 40 Q 250 300 215 650 M 880 40 Q 830 300 865 650 M 60 36 L 1020 36" size={7} color={TUSCHE} f={f} wobble={0.7} seed="kf3" />
      </svg>}
      licht={<Bildschirmlicht x={540} y={1250} r={760} o={0.9} modus="hell" />}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
        <path d="M -60 1400 C 120 1330, 260 1260, 380 1300 C 470 1330, 560 1330, 660 1270 C 780 1210, 950 1300, 1140 1350 L 1140 1980 L -60 1980 Z" fill="#C2B39C" />
        <Ink d="M -60 1400 C 120 1330, 260 1260, 380 1300 C 470 1330, 560 1330, 660 1270 C 780 1210, 950 1300, 1140 1350" size={10} color={TUSCHE} f={f} wobble={0.7} seed="kd1" />
        <Ink d="M 380 1300 Q 420 1500 360 1760 M 660 1270 Q 720 1480 700 1800 M 150 1420 Q 190 1600 140 1900 M 930 1330 Q 900 1560 960 1880" size={5} color={EL.tuscheWeich} f={f} wobble={0.7} seed="kd2" />
      </svg>
      {children}
    </Tag>
  </AbsoluteFill>
);
// Daumen wischt den Feed (und Mamas Banner) weg
const FLICKS = [1.84, 2.6, 3.44, 4.08, 4.68, 5.22];
const flick = (t: number) => {
  let k = -1;
  FLICKS.forEach((v, i) => { if (t >= v) k = i; });
  if (k < 0) return {feed: 0, ph: 0};
  const ph = Math.min(0.999, (t - FLICKS[k]) / 0.6);
  return {feed: k + ph, ph};
};
const ZYKLEN: [number, number][] = [[3.2, 3.44], [3.84, 4.08], [4.44, 4.68]];
// Banner-Lage (oberer Rand) im Konter, null = weg
const bannerY = (t: number): number | null => {
  const raus = (tf: number) => SP0.y - 1000 * Easing.in(Easing.quad)(cl((t - tf - 0.06) / 0.26));
  if (t < 3.0) return t < FLICKS[0] + 0.34 ? raus(FLICKS[0]) : null;
  for (const [c, w] of ZYKLEN) {
    if (t >= c - 0.01 && t < w + 0.34) return t < w ? -240 + (SP0.y + 240) * soft(cl((t - c) / 0.16)) : raus(w);
  }
  return null;
};
// Abnahme 3 R2: 3,3 bis 5,2 s Kacheln nur in der Untertitelzone (Bild-y 1230 bis 1440, 80 px weiche Kante) auf 55 % Sättigung, 85 % Helligkeit
const daempf = (t: number) => cl((t - 3.15) / 0.15) * (1 - cl((t - 5.2) / 0.15));
const KachelDaempfer: React.FC<{t: number; k: number; feed: number}> = ({t, k, feed}) => {
  const z = zA(t);
  const lokal = (Y: number) => (ZF[1] + (Y - ZF[1]) / z - (PH0.y - 400 * PH0.s)) / PH0.s;
  const a = lokal(1230 - 80), b = lokal(1230), c = lokal(1440), d = lokal(1440 + 80);
  const mask = `linear-gradient(to bottom, transparent ${a}px, black ${b}px, black ${c}px, transparent ${d}px)`;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: k, filter: 'saturate(0.55) brightness(0.85)', WebkitMaskImage: mask, maskImage: mask}}>
      <Kacheln lt={feed} w={380} h={800} wisch={1} unschaerfe={3} spalten={2} seed="ttk" />
    </div>
  );
};
const KonterHandy: React.FC<{t: number; f: number; screen?: React.ReactNode; tipp?: number}> = ({t, f, screen, tipp}) => {
  const fl = flick(t);
  return (
    <div style={{position: 'absolute', inset: 0, filter: 'brightness(0.93)'}}>
      <PovHandy x={PH0.x} y={PH0.y} s={PH0.s} nacht={false} f={f} wisch={fl.ph} tipp={tipp} glow={1.6}>
        {screen ?? <>
          <Kacheln lt={fl.feed} w={380} h={800} wisch={1} unschaerfe={3} spalten={2} seed="ttk" />
          {daempf(t) > 0 && <KachelDaempfer t={t} k={daempf(t)} feed={fl.feed} />}
        </>}
      </PovHandy>
    </div>
  );
};

// Zoom für S0 bis S3 (ein durchgehender Wert, damit es an den Szenengrenzen nicht springt)
const CUT0 = 1.3;
const ZF: Pt = [540, 1000];
const zA = (t: number) => {
  if (t < CUT0) return 1 + 0.02 * ease(t / CUT0);
  if (t < 4.97) return 1 + 0.015 * (t - CUT0) / (4.97 - CUT0);
  if (t < 6.4) return 1.015 + 0.085 * ease(cl((t - 4.97) / 0.65));
  if (t < 10.47) return 1.1 + 0.03 * (t - 6.4) / 4.07;
  if (t < 10.92) return 1.13 - 0.13 * ease((t - 10.47) / 0.45);
  return 1 + 0.025 * cl((t - 10.92) / 3.6);
};
const Zoom: React.FC<{z: number; at?: Pt; children: React.ReactNode}> = ({z, at = ZF, children}) => (
  <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${at[0]}px ${at[1]}px`}}>{children}</AbsoluteFill>
);

// =====================================================================================================
// S0: Frame 1 (Strich bei "Fresse"), Match-Schnitt bei 1,3 s auf den Konter. Z1: Zeitraffer, Banner kommt und wird weggewischt.
// =====================================================================================================
const S0: SceneFC = ({t, f}) => {
  if (t < CUT0) {
    return (
      <Zoom z={zA(t)}>
        <Frame1Bild f={f} lt={t} sprach={{banner: Easing.in(Easing.quad)(cl((t - 1.14) / 0.16))}} />
      </Zoom>
    );
  }
  const by = bannerY(t);
  const dunkel = FENSTER_DUNKEL.some(([a, b]) => t >= a && t < b);
  return (
    <Zoom z={zA(t)}>
      <KonterWelt f={f} dunkel={dunkel} />
      <KonterHandy t={t} f={f} />
      {by !== null && <Sprachnachricht x={SP0.x} y={by} s={SP0.s} f={f} lt={t} banner={1} fortschritt={0} o={by < 0 ? cl(1 + by / 400) : 1} />}
    </Zoom>
  );
};

// =====================================================================================================
// S1: Ranfahrt. Aus dem Handy rattert der Kassenzettel "RECHNUNG" nach oben, bei [Ende] faltet er sich und fliegt in die Ecke.
// =====================================================================================================
const SLOT = 585;
const ZET_AUS = [E.rechnung2 - 0.04, E.rechnung2 + 0.36];
const ZET_FLUG = [E.ende2 - 0.02, E.ende2 + 0.33];
const S1: SceneFC = ({t, f}) => {
  const aus = lerp(t, ZET_AUS[0], ZET_AUS[1], 0, 1, lin);
  const len0 = zettelLaenge(0, false);
  const schlitz = lerp(t, ZET_AUS[0] - 0.15, ZET_AUS[0]);
  return (
    <Zoom z={zA(t)}>
      <KonterWelt f={f} />
      <KonterHandy t={t} f={f} />
      {schlitz > 0 && t < ZET_FLUG[0] + 0.2 && (
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: schlitz * (1 - lerp(t, ZET_FLUG[0], ZET_FLUG[0] + 0.2))}} width={1080} height={1920}>
          <path d={rrect(310, SLOT - 9, 460, 18, 9)} fill="#0A0A0D" />
        </svg>
      )}
      {aus > 0 && t < ZET_FLUG[0] && (
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SLOT, overflow: 'hidden'}}>
          <Kassenzettel x={540} y={SLOT - len0 * aus} s={1} f={f} zeilen={0} ratter={aus < 1 ? 1 : 0} />
        </div>
      )}
    </Zoom>
  );
};
// Mitte des aufgestiegenen Zettels in Bildpunkten (nach dem Zoom), Start des Flugs in die Ecke
const ZET_START = (() => {
  const z = zA(ZET_FLUG[0]);
  const len0 = zettelLaenge(0, false);
  return {x: 540, y: ZF[1] + (SLOT - len0 / 2 - ZF[1]) * z, s: z};
})();
const ECKE: Pt = [920, 330];
// S6: Zettel landet hier in deinen Händen
const RY0 = 430;
const ZET_LAND = [22.88, 23.3];
// S6-Maßstab (Abnahme 3): Hände und Zettel 1,35-fach, Zettelkopf bei y 300. Bild = C6 + K6 * Welt (x um 540)
const K6 = 1.35;
const C6 = 300 - K6 * RY0;
// Zettel-Ebene über den Szenen: Flug in die Ecke, wartet dort (offene Schleife), Flug in die Hände
const ZettelEbene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const len0 = zettelLaenge(0, false);
  if (t >= ZET_FLUG[0] && t < ZET_FLUG[1]) {
    const p = (t - ZET_FLUG[0]) / (ZET_FLUG[1] - ZET_FLUG[0]);
    const q = ease(p);
    const x = mix(ZET_START.x, ECKE[0], q), y = mix(ZET_START.y, ECKE[1], q) - 140 * Math.sin(Math.PI * p);
    if (p < 0.5) {
      const s = ZET_START.s * (1 - 1.1 * p);
      return <div style={{position: 'absolute', inset: 0, transform: `rotate(${28 * p}deg)`, transformOrigin: `${x}px ${y}px`}}>
        <Kassenzettel x={x} y={y - (len0 / 2) * s} s={s} f={f} zeilen={0} /></div>;
    }
    return <ZettelEcke x={x} y={y} s={1.45 - 0.9 * (p - 0.5)} rot={22 - 28 * (p - 0.5)} f={f} />;
  }
  if (t >= ZET_FLUG[1] && t < ZET_LAND[0]) {
    const z = t > E.z8 - 0.02 && t < E.z8 + 0.34 ? 1 : 0;
    return <ZettelEcke x={ECKE[0]} y={ECKE[1]} f={f} zucken={z} />;
  }
  if (t >= ZET_LAND[0] && t < ZET_LAND[1]) {
    const p = (t - ZET_LAND[0]) / (ZET_LAND[1] - ZET_LAND[0]);
    const q = ease(p);
    const ziel: Pt = [540 + K6 * ZET_DX, C6 + K6 * (RY0 + len0 / 2)];
    const x = mix(ECKE[0], ziel[0], q), y = mix(ECKE[1], ziel[1], q) - 160 * Math.sin(Math.PI * p);
    if (p < 0.45) return <ZettelEcke x={x} y={y} s={1 + 1.6 * p} rot={8 - 50 * p} f={f} />;
    const s = mix(0.55, K6, ease((p - 0.45) / 0.55));
    return <div style={{position: 'absolute', inset: 0, transform: `rotate(${-14 * (1 - ease((p - 0.45) / 0.55))}deg)`, transformOrigin: `${x}px ${y}px`}}>
      <Kassenzettel x={x} y={y - (len0 / 2) * s} s={s} f={f} zeilen={0} /></div>;
  }
  return null;
};

// =====================================================================================================
// S2: App-Wisch auf den Chat mit Mama. Neue Sprachnachricht "4:00", die Wellenform läuft aus dem Handy hinaus. Bei [doppelter] 2x.
// =====================================================================================================
const APP = [6.4, 6.72];
const POP = E.mama3 - 0.02;
const LANG = [E.minuten3 - 0.1, E.sprach3 + 0.6];
const ZURUECK = [10.12, 10.42];
const TEMPO = E.doppelt4 + 0.02;
const laengeAt = (t: number) => {
  const a = 1 + 2.5 * federEase(cl((t - LANG[0]) / (LANG[1] - LANG[0])), 0.12);
  return t < ZURUECK[0] ? a : mix(a, 1, Easing.in(Easing.cubic)(cl((t - ZURUECK[0]) / (ZURUECK[1] - ZURUECK[0]))));
};
const fortAt = (t: number) => {
  const a = 0.004 + 0.012 * Math.max(0, t - POP);
  return t < TEMPO ? a : 0.004 + 0.012 * (TEMPO - POP) + 0.26 * (t - TEMPO);
};
const UMBRUCH = {bis: (960 - SP0.x) / SP0.s, ab: (40 - SP0.x) / SP0.s, dy: 250 / SP0.s, schlange: true};
// Der rechte Daumen fährt 0,2 s vor [doppelter] zum Tempo-Knopf der Blase, Auftreffen = Umschalten, dann zurück
const DAUMEN_ZIEL: Pt = [262, -372];
const daumenAt = (t: number): Pt | undefined => {
  const hin = cl((t - (TEMPO - 0.2)) / 0.2), rueck = cl((t - (TEMPO + 0.08)) / 0.28);
  if (hin <= 0 || rueck >= 1) return undefined;
  const k = Easing.out(Easing.cubic)(hin) * (1 - Easing.inOut(Easing.cubic)(rueck));
  return [DAUMEN_ZIEL[0] * k, DAUMEN_ZIEL[1] * k];
};
const S2Handy: React.FC<{t: number; f: number}> = ({t, f}) => {
  const a = cl((t - APP[0]) / (APP[1] - APP[0]));
  const e = Easing.bezier(0.55, 0, 0.25, 1)(a);
  const fl = flick(Math.min(t, APP[0] - 0.01));
  const d = daumenAt(t);
  return (
    <div style={{position: 'absolute', inset: 0, filter: 'brightness(0.93)'}}>
      <PovHandy x={PH0.x} y={PH0.y} s={PH0.s} nacht={false} f={f} wisch={a < 1 ? 0.12 + 0.4 * a : 0} glow={1.6} daumen={d}>
        {a < 1 && <div style={{position: 'absolute', inset: 0, transform: `translateY(${-800 * e}px)`}}><Kacheln lt={fl.feed} w={380} h={800} wisch={1} unschaerfe={3} spalten={2} seed="ttk" /></div>}
        {a > 0 && <div style={{position: 'absolute', inset: 0, transform: `translateY(${800 * (1 - e)}px)`}}><Chat f={f} lt={t} ohneSprach sprach={{spielt: t > POP}} /></div>}
      </PovHandy>
    </div>
  );
};
const S2Sprach = (t: number) => {
  const pp = t < POP ? 0 : sp(t, POP, {damping: 12, stiffness: 210, mass: 0.6});
  const k = 0.3 + 0.7 * pp;
  const s = SP0.s * k;
  const C0: Pt = [SP0.x + (SPRACH.w * SP0.s) / 2, SP0.y + (SPRACH.h * SP0.s) / 2];
  const cx = mix(540, C0[0], pp), cy = mix(760, C0[1], pp);
  return {x: cx - (SPRACH.w / 2) * s, y: cy - (SPRACH.h / 2) * s, s, o: Math.min(1, pp * 3)};
};
const S2: SceneFC = ({t, f}) => {
  const g = S2Sprach(t);
  const tempo = t < TEMPO ? 1 : 2;
  return (
    <Zoom z={zA(t)}>
      <KonterWelt f={f} />
      <S2Handy t={t} f={f} />
      {t >= POP && <Sprachnachricht x={g.x} y={g.y} s={g.s} o={g.o} f={f} lt={t} spielt tempo={tempo} tempoDruck={cl((t - TEMPO + 0.04) / 0.32)}
        fortschritt={fortAt(t)} laenge={laengeAt(t)} umbruch={UMBRUCH} zeitPuls={cl((t - E.vier3 + 0.02) / 0.25)} />}
      {daumenAt(t) && <div style={{position: 'absolute', inset: 0, filter: 'brightness(0.93)'}}>
        <PovHandy x={PH0.x} y={PH0.y} s={PH0.s} nacht={false} f={f} glow={0} daumen={daumenAt(t)} nurRechts /></div>}
    </Zoom>
  );
};

// =====================================================================================================
// S3: Schwelle. Die Sprachnachricht hebt ab und wird Papas Sprechblase "WLAN?", das Handy sinkt, das Wohnzimmer der Eltern erscheint.
// Zählung 1-2-3 mit den Blasen, Schlag bei [dritten]. Augenrollen bei [verdrehst] mit Lid-Schatten, Papas Brauen sinken.
// =====================================================================================================
const PH3: Ph = {x: 290, y: 1395, s: 0.78, rot: -7};
const PAPA = {x: 500, y: 1650, s: 2.5};
const MAIN = {x: 190, y: 352, s: 0.86};
const OLD_TOP = {x: -30, y: 150, s: 0.5};
const OLD_MID = {x: -50, y: 372, s: 0.5};
const MORPH = [10.5, 10.86];
const HEBT = [10.47, 10.9];
const B2 = 11.2, B3 = E.dritten5;
const ROLL = [13.22, 13.48, 13.56, 13.86];
const blickAt = (t: number) => (t < ROLL[0] ? 0 : t < ROLL[1] ? ease((t - ROLL[0]) / (ROLL[1] - ROLL[0])) : t < ROLL[2] ? 1 : t < ROLL[3] ? 1 - ease((t - ROLL[2]) / (ROLL[3] - ROLL[2])) : 0);
const Blasen: React.FC<{t: number; f: number}> = ({t, f}) => {
  const out: React.ReactNode[] = [];
  const zu = (a: typeof MAIN, b: typeof MAIN, u: number) => ({x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), s: mix(a.s, b.s, u)});
  // 1: aus der Verwandlung, rückt nach oben weg
  const u1 = ease(cl((t - B2) / 0.2));
  const l1 = zu(MAIN, OLD_TOP, u1);
  out.push(<PapierBlase key="b1" {...l1} text="WLAN?" f={f} o={1 - 0.6 * u1} seed="pb1" />);
  // 2
  if (t >= B2) {
    const pp = sp(t, B2, {damping: 11, stiffness: 240, mass: 0.6});
    const u2 = ease(cl((t - (B3 - 0.18)) / 0.18));
    const l2 = zu(MAIN, OLD_MID, u2);
    out.unshift(<div key="b2" style={{position: 'absolute', inset: 0, opacity: Math.min(1, pp * 2) * (1 - 0.6 * u2)}}>
      <PapierBlase x={l2.x + (1 - pp) * 200} y={l2.y + (1 - pp) * 120} s={l2.s * (0.5 + 0.5 * pp)} text="WLAN?" f={f} seed="pb2" /></div>);
  }
  // 3: knallt (Slam aus 2,2-fach in 6 Frames)
  if (t >= B3 - 0.02) {
    const p = sp(t, B3, {damping: 12, stiffness: 230, mass: 0.7});
    const k = mix(2.2, 1, p);
    const cx = MAIN.x + 470 * MAIN.s, cy = MAIN.y + 155 * MAIN.s;
    out.push(<div key="b3" style={{position: 'absolute', inset: 0, opacity: cl(p * 4), transform: `scale(${k})`, transformOrigin: `${cx}px ${cy}px`, filter: `blur(${Math.max(0, (1 - p) * 10)}px)`}}>
      <PapierBlase {...MAIN} text="WLAN?" f={f} seed="pb3" /></div>);
  }
  return <>{out}</>;
};
const TRAURIG = ROLL[1] - 0.04;
const S3Papa: React.FC<{t: number; f: number}> = ({t, f}) => {
  const mt = cl((t - TRAURIG) / 0.3);
  return (
    <HausFigur x={PAPA.x} y={PAPA.y} s={PAPA.s} nacht={false} variante="vater" f={f} seed="papa"
      arme={t < TRAURIG + 0.06 ? 'handy' : 'locker'} armeVon={t < TRAURIG + 0.06 ? undefined : 'handy'} armeT={cl((t - TRAURIG - 0.06) / 0.5)}
      mimik={t < TRAURIG ? 'laecheln' : 'traurig'} mimikVon={t < TRAURIG ? undefined : 'laecheln'} mt={mt} licht={0} />
  );
};
const LidSchatten: React.FC<{k: number}> = ({k}) => (k <= 0 ? null : (
  <>
    <div style={{position: 'absolute', left: -80, right: -80, top: -60, height: 330 * k + 60,
      background: 'radial-gradient(ellipse 110% 100% at 50% 0%, rgba(22,16,12,0.96) 0%, rgba(22,16,12,0.82) 38%, rgba(22,16,12,0.35) 70%, rgba(22,16,12,0) 100%)'}} />
    <div style={{position: 'absolute', left: -80, right: -80, bottom: -60, height: 330 * k + 60,
      background: 'radial-gradient(ellipse 110% 100% at 50% 100%, rgba(22,16,12,0.96) 0%, rgba(22,16,12,0.82) 38%, rgba(22,16,12,0.35) 70%, rgba(22,16,12,0) 100%)'}} />
  </>
));
const S3: SceneFC = ({t, f}) => {
  const rev = lerp(t, MORPH[0], HEBT[1], 0, 1, ease);
  const lift = lerp(t, HEBT[0], HEBT[1], 0, 1, ease);
  const mo = lerp(t, MORPH[0], MORPH[1], 0, 1, ease);
  const bl = blickAt(t);
  const ph: Ph = {x: mix(PH0.x, PH3.x, lift), y: mix(PH0.y, PH3.y, lift), s: mix(PH0.s, PH3.s, lift), rot: mix(0, PH3.rot!, lift)};
  // Sprachnachricht (Lage S2 am Ende) -> Papas Blase
  const g0 = {x: SP0.x, y: SP0.y, s: SP0.s};
  const gl = {x: mix(g0.x, MAIN.x, lift), y: mix(g0.y, MAIN.y, lift) - 80 * Math.sin(Math.PI * lift), s: mix(g0.s, MAIN.s, lift)};
  const dy = bl * DECKE;
  return (
    <Zoom z={zA(t)}>
      {rev < 1 && <KonterWelt f={f} />}
      {rev > 0 && (
        <AbsoluteFill style={{opacity: rev, filter: rev < 1 ? `blur(${(1 - rev) * 14}px)` : undefined}}>
          <ElternWohnzimmer f={f} lt={t} blick={bl} baum={[205, 1330]}>
            <S3Papa t={t} f={f} />
          </ElternWohnzimmer>
        </AbsoluteFill>
      )}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${dy}px)`}}>
        <div style={{position: 'absolute', inset: 0, filter: rev < 0.5 ? 'brightness(0.93)' : undefined}}>
          <PovHandy x={ph.x} y={ph.y} s={ph.s} rot={ph.rot} nacht={false} f={f} glow={1.2 * (1 - rev) + 0.4}>
            <Chat f={f} lt={t} ohneSprach={t < 10.6} sprach={{fortschritt: 0.3, tempo: 2}} />
          </PovHandy>
        </div>
        {t < MORPH[1] + 0.02
          ? <Sprachnachricht {...gl} f={f} lt={t} spielt={mo < 0.3} tempo={2} fortschritt={fortAt(t)} morph={mo} morphText="WLAN?" />
          : <div style={{position: 'absolute', inset: 0, opacity: 1 - bl}}><Blasen t={t} f={f} /></div>}
      </div>
      <LidSchatten k={Math.sin(Math.PI * cl((t - ROLL[0] + 0.05) / (ROLL[3] - ROLL[0] + 0.1)))} />
    </Zoom>
  );
};

// =====================================================================================================
// S4: wieder bei dir, Abend, ganz nah. Mama tippt lange, "Hab dich lieb." Du schickst einen Daumen.
// =====================================================================================================
const PH4: Ph = {x: 540, y: 1060, s: 2.2};
const LIEB = E.lieb6 - 0.5;
const DAUMEN = E.daumen6 - 0.04;
const FROM4 = 14.42;
const FROM5 = 17.1;
const S4: SceneFC = ({t, f}) => {
  const u = cl((t - FROM4) / (FROM5 - FROM4));
  const z = 1 + 0.025 * Math.sin(Math.PI * u);
  const tipp = cl((t - (DAUMEN - 0.2)) / 0.3);
  return (
    <Zoom z={z} at={[540, 820]}>
      <KonterWelt f={f} blur={9} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 40%, rgba(12,14,26,0) 40%, rgba(12,14,26,0.55) 100%)'}} />
      <Bildschirmlicht x={540} y={1500} r={900} o={0.8} lt={t} modus="dunkel" />
      <PovHandy x={PH4.x} y={PH4.y} s={PH4.s} nacht={false} f={f} tipp={tipp > 0 && tipp < 1 ? tipp : 0} glow={1.2}>
        <Chat f={f} lt={t} sprach={{fortschritt: 0.0, tempo: 2}} tippen={t > E.schreibt6 - 0.05 ? 1 : 0} lieb={(t - LIEB) / 0.6} daumen={(t - DAUMEN) / 0.6} />
      </PovHandy>
    </Zoom>
  );
};
// Grundlinie der Sprachnachricht im Chat von S4, in Bildpunkten: Start des Lebenswegs
const GL4 = (() => {
  const l = chatSprachLage(980);
  const g = sprachGrundlinie({x: l.x, y: l.y, s: l.s});
  const a = imPhone(PH4, [g.x1, g.y]), b = imPhone(PH4, [g.x2, g.y]);
  return {y: a[1], x1: a[0], x2: b[0]};
})();

// =====================================================================================================
// S5: Lebensweg. Die Grundlinie dehnt sich zum Weg. Ein Paar eingehakt, eine Figur allein. Bäume stehen fest (Blüte, Grün, Herbst, kahl),
// beim Vorbeigehen altern die Figuren (Haare grau, Rücken krumm, Stock). [Am Ende]: das Paar umarmt sich, die Figur allein setzt sich grau auf die Bank.
// =====================================================================================================
const PY = 1150, FS = 1.45;
const EIN0 = 17.42, EIN1 = 17.95, HALT = 20.62;
const WEG = 2600;
const camX5 = (t: number) => (WEG * (1 - Math.cos(Math.PI * cl((t - EIN1) / (HALT - EIN1))))) / 2;
const PAAR_X = 290, ALLEIN_X = 740;
const einS = (t: number) => -640 * (1 - soft(cl((t - EIN0) / (EIN1 - EIN0))));
const PASS = [18.28, 18.84, 19.38, 19.9];
const BAUM_X = PASS.map((p) => camX5(p) + ALLEIN_X);
const BANK_X = WEG + ALLEIN_X;
const STUFE = [0.05, 0.45, 0.3, 0.2];
const alterBei = (wx: number) => BAUM_X.reduce((a, bx, k) => a + STUFE[k] * cl((wx - bx + 30) / 140), 0);
const LNotiz: React.FC<{t: number; at: number; x: number; y: number; tx: number; ty: number; text: string; color?: string; size?: number; rot?: number}> =
  ({t, at, x, y, tx, ty, text, color = TUSCHE, size = 64, rot = -4}) => {
    if (t < at - 0.02) return null;
    const pa = lerp(t, at + 0.12, at + 0.42, 0, 1, soft);
    const pt = lerp(t, at, at + 0.28, 0, 1, soft);
    const mx = (x + tx) / 2 + (ty - y) * 0.22, my = (y + ty) / 2 - (tx - x) * 0.22;
    const ang = Math.atan2(ty - my, tx - mx);
    const hl = 28;
    const h1 = `M${tx - hl * Math.cos(ang - 0.5)} ${ty - hl * Math.sin(ang - 0.5)} L${tx} ${ty} L${tx - hl * Math.cos(ang + 0.5)} ${ty - hl * Math.sin(ang + 0.5)}`;
    return (
      <div style={{position: 'absolute', inset: 0}}>
        <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
          <DrawOn d={`M${x} ${y} Q${mx} ${my} ${tx} ${ty}`} p={pa} color={color} w={7} len={1400} />
          {pa > 0.95 && <path d={h1} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
        <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -104%) rotate(${rot}deg)`, clipPath: `inset(-30% ${(1 - pt) * 100}% -30% -5%)`,
          fontFamily: F.hand, fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap', textShadow: HALO}}>{text}</div>
      </div>
    );
  };
const S5: SceneFC = ({t, f}) => {
  const cam = camX5(t);
  const bg = lerp(t, FROM5, FROM5 + 0.35, 0, 1, lin);
  const dehn = lerp(t, FROM5, FROM5 + 0.3, 0, 1, ease);
  const ly = lerp(t, FROM5 + 0.2, FROM5 + 0.52, GL4.y, PY, ease);
  const bO = lerp(t, FROM5 + 0.4, FROM5 + 0.7);
  const t2 = (Math.floor((t * 30) / 2) * 2) / 30;
  const laeuft = t < HALT - 0.04;
  const ein = einS(t);
  const xA = ALLEIN_X + ein, xP = PAAR_X + ein;
  const aA = alterBei(xA + cam), aP = alterBei(xP + cam);
  const sitzt = federEase(cl((t - (HALT + 0.18)) / 0.5));
  const figO = lerp(t, EIN0, EIN0 + 0.2);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: bg}}>
        <Tag fenster={[700, 120]} band={0} grund="radial-gradient(ellipse 95% 70% at 60% 25%, #FBF6EC 0%, #F1E8D6 55%, #DCCDB2 100%)" />
      </AbsoluteFill>
      <Zoom z={1 + 0.1 * ease(cl((t - 17.45) / 0.6))} at={[540, PY]}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${-cam}px)`}}>
        <Lebenslinie y={ly} mitte={[GL4.x1, GL4.x2]} links={-500} rechts={WEG + 1500} dehnung={dehn} f={f} band={bg}
          baeume={BAUM_X.map((x, k) => ({x, zeit: LEBEN.zeiten[k], s: 0.95}))} baeumeO={bO} bank={null} />
        <div style={{position: 'absolute', inset: 0, transform: 'scaleX(0.66)', transformOrigin: `${BANK_X}px 0px`}}><Bank x={BANK_X} y={PY + 2} s={FS * 104 / 105} f={f} o={bO} /></div>
      </div>
      {figO > 0 && <div style={{position: 'absolute', inset: 0, opacity: figO}}>
        <Eingehakt x={xP} y={PY} s={FS} alter={aP} geht={laeuft ? t2 * 1.7 : undefined} p={(t - (HALT + 0.08)) / 0.7} f={f} seed="paar" />
        <HausFigur x={xA} y={PY} s={FS} nacht={false} variante="zuschauer" pulli={HAUS.grauTag} alter={aA} stock={aA > 0.92 && sitzt < 0.5}
          geht={laeuft ? t2 * 1.5 + 0.3 : undefined} sitzt={sitzt} mimik={t < HALT + 0.3 ? 'neutral' : 'traurig'} mimikVon={t < HALT + 0.3 ? undefined : 'neutral'}
          mt={(t - (HALT + 0.3)) / 0.35} grau={lerp(t, HALT + 0.25, HALT + 1.1, 0, 1, lin)} f={f} seed="allein" />
      </div>}
      <LNotiz t={t} at={21.42} x={560} y={540} tx={600} ty={975} text="allein" size={66} />
      </Zoom>
      {t > E.harvard7 - 0.05 && <div style={{position: 'absolute', left: 0, right: 0, top: 1178, textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: 26,
        color: EL.goldDunkel, opacity: 0.6 * lerp(t, E.harvard7 - 0.05, E.harvard7 + 0.3)}}>Harvard Study of Adult Development</div>}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S6: Rechnung in deinen roten Händen. Erste Zeile mit Wörtern, dann 30 Zeilen, der Zettel rutscht durch die Finger,
// die Kamera kippt nach unten, Zählwerk 0 -> 60, Einrasten (Schlag 3).
// =====================================================================================================
const RY1 = RY0 + 510;
const ZEILE1 = ZET_LAND[1] + 0.18;
const RATTER = [E.z10, 26.45];
const SUM = [E.sechzig11 - 0.6, E.sechzig11 + 0.04];
const zeilenAt = (t: number) => (t < ZEILE1 ? 0 : t < RATTER[0] ? lerp(t, ZEILE1, ZEILE1 + 0.34, 0, 1, lin) : 1 + 29 * lerp(t, RATTER[0], RATTER[1], 0, 1, lin));
const RYat = (t: number) => RY0 + (RY1 - RY0) * lerp(t, RATTER[0] + 0.1, RATTER[1] + 0.1, 0, 1, ease);
const SUM_FY = zettelLaenge(30, true) - ZETTEL.rand - ZETTEL.fuss;
const SUM_BILD_Y = 520; // Lage der Summenzeile im Bild am Ende der Kippfahrt
const CAMY_END = RY1 + SUM_FY + 60 - (SUM_BILD_Y - C6) / K6;
// Abnahme 3 R2: der Zettel hängt ab der Landung schon lang (bis Bild-y ca. 1650), leere Zeilen füllen sich beim Drucken
const ZLANG = (1650 - 300) / K6;
const minLAt = (t: number) => mix(zettelLaenge(0, false), ZLANG, Easing.out(Easing.cubic)(cl((t - ZET_LAND[1]) / 0.3)));
const camY6raw = (t: number) => Math.max(0, RYat(t) + Math.max(zettelLaenge(zeilenAt(t), false), minLAt(t)) - 1480);
const camY6 = (t: number) => (t < RATTER[1] ? camY6raw(t) : mix(camY6raw(RATTER[1]), CAMY_END, ease(cl((t - RATTER[1]) / 0.5))));
// Hände der Ich-Sicht wie PovHandy (GriffHaende + rote Ärmel), das Handy ist unsichtbar und hält stattdessen den Zettel
const AERMEL = 'M -132 182 C -96 196 40 204 112 192 C 108 260 100 330 92 430 C 84 560 74 900 58 1760 L -260 1760 C -220 1000 -196 640 -176 440 C -160 320 -144 250 -132 182 Z';
const BUENDCHEN = 'M -136 214 C -96 228 40 236 108 224';
const FALTEN = 'M -60 300 Q -40 340 -52 400 M 40 330 Q 56 380 44 440 M -120 520 Q -100 560 -110 620';
const GS = 0.9, GW = 810 / GS, GH = 450 / GS;
const ZET_DX = 15;
const ZettelGriff: React.FC<{x: number; y: number; f: number; children?: React.ReactNode}> = ({x, y, f, children}) => {
  const cls = 'zg' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const fG = Math.floor(f / 2) * 3;
  const wob = 2.2 / GS;
  const aermel = (sx: number, k: string) => (
    <g transform={`translate(${(sx * -GW) / 2} ${GH / 2}) scale(${sx} 1)`}>
      <path d={AERMEL} fill={ROT} />
      <Ink d={AERMEL.replace(/ L -260 1760 .*$/, '')} size={12 / GS} color={TUSCHE} f={f} wobble={wob} seed={'zga' + k} />
      <Ink d="M -176 440 C -196 640 -220 1000 -260 1760" size={12 / GS} color={TUSCHE} f={f} wobble={wob} seed={'zgb' + k} />
      <Ink d={BUENDCHEN} size={6 / GS} color={TUSCHE} f={f} wobble={wob} seed={'zgc' + k} />
      <Ink d={FALTEN} size={5 / GS} color={TUSCHE} f={f} wobble={wob} seed={'zgd' + k} />
    </g>
  );
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
      <style>{`.${cls} > div > div { border-width: 0 !important; box-shadow: none !important; overflow: visible !important; background: transparent !important; } .${cls} > div > div > div:first-child { display: none !important; }`}</style>
      <div className={cls} style={{position: 'absolute', inset: 0}}>
        <GriffHaende x={x} y={y} s={GS} w={GW} h={GH} objekt="handy" groesse="erwachsen" spreiz={40} armLaenge={1200} seed="zgh" ink={TUSCHE} haut={HAUS.haut} f={fG} glow={0}>
          {children}
        </GriffHaende>
      </div>
      <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `scale(${GS})`}}>
        <svg style={{position: 'absolute', left: -800, top: -800, overflow: 'visible'}} width={1600} height={1600} viewBox="-800 -800 1600 1600">{aermel(1, 'L')}{aermel(-1, 'R')}</svg>
      </div>
    </div>
  );
};
const S6Welt: React.FC<{t: number; f: number; aus?: number; grundAus?: number}> = ({t, f, aus = 0, grundAus = 0}) => {
  const camY = camY6(t);
  const z = zeilenAt(t);
  const mitSumme = t >= RATTER[1];
  const sv = lerp(t, SUM[0], SUM[1], 0, 1, Easing.inOut(Easing.quad));
  const hand = lerp(t, ZET_LAND[0] + 0.02, ZET_LAND[1] + 0.05, 0, 1, soft);
  return (
    <AbsoluteFill style={{opacity: 1 - grundAus}}>
    <Tag fenster={[540, 160]} band={0} abdunkeln={0.1 + 0.4 * lerp(t, RATTER[0], 26.9)}>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - aus, transform: `translate(0px, ${C6}px) scale(${K6})`, transformOrigin: '540px 0px'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-camY + (1 - hand) * 700}px)`}}>
        <ZettelGriff x={540} y={RY0 + (GH * GS) / 2} f={f}>
          {t >= ZET_LAND[1] && <Kassenzettel x={GW / 2 + ZET_DX / GS} y={(RYat(t) - RY0) / GS - (1 - hand) * 700 / GS} s={1 / GS} f={f} zeilen={z} summe={mitSumme ? sv : undefined} wackel={t - SUM[1]} minLaenge={minLAt(t)}
            ratter={z > 1 && z < 30 ? 1 : 0} />}
        </ZettelGriff>
      </div>
      </div>
    </Tag>
    </AbsoluteFill>
  );
};
const S6: SceneFC = ({t, f}) => <S6Welt t={t} f={f} />;

// =====================================================================================================
// S7: Die 60 Symbole werden die 60 Balken von Mamas Sprachnachricht (Lage Frame 1). Stille: entsättigt, nur sie bleibt warm, "1x".
// =====================================================================================================
const FROM7 = 27.95;
const STILL0 = 28.62;
const SYM = (() => {
  const {kopf, wort, zeile} = ZETTEL;
  const out: {lx: number; ly: number; g: number; baum: boolean}[] = [{lx: 92, ly: kopf + wort / 2, g: 72, baum: true}, {lx: 92, ly: kopf + wort * 1.5, g: 72, baum: false}];
  for (let i = 1; i < 30; i++) {
    const yy = kopf + 2 * wort + (i - 1) * zeile + zeile / 2;
    out.push({lx: 92, ly: yy, g: 62, baum: true}, {lx: 188, ly: yy, g: 62, baum: false});
  }
  return out.map((o, k) => {
    const b = sprachBalkenBox(k, SP0);
    const start = FROM7 + 0.16 * (1 - k / 59);
    return {...o, g: o.g * K6, sx: 540 + K6 * (ZET_DX - ZETTEL.w / 2 + o.lx), sy: C6 + K6 * (RY1 - CAMY_END + o.ly), dx: b.x + b.w / 2, dy: b.y + b.h / 2, start, an: start + 0.36};
  });
})();
const barO = (i: number, t: number) => cl((t - SYM[i].an + 0.04) / 0.16);
const stilleFort = (t: number) => 0.22 + 0.012 * Math.max(0, t - FROM7);
const StillSprach = (t: number, f: number, warm: number, o: number): Partial<SprachProps> => ({
  tempo: 1, fortschritt: stilleFort(t), warm, o, balkenStil: (i: number) => ({o: barO(i, t)}), spielt: true, lt: t * 0.5, f,
});
const Symbole: React.FC<{t: number}> = ({t}) => {
  if (t > SYM[0].an + 0.2) return null;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
      {SYM.map((s, k) => {
        const u = cl((t - s.start) / 0.36);
        const q = Easing.inOut(Easing.cubic)(u);
        const o = 1 - cl((t - s.an + 0.04) / 0.16);
        if (o <= 0) return null;
        const x = mix(s.sx, s.dx, q) + Math.sin(Math.PI * q) * 60 * (s.baum ? -1 : 1);
        const y = mix(s.sy, s.dy, q) - Math.sin(Math.PI * q) * 90;
        const g = mix(s.g, 26, q);
        const c = interpolateColors(t, [FROM7 + 0.02, FROM7 + 0.12], [TUSCHE, '#FBE1D8']);
        return s.baum ? <MiniBaum key={k} cx={x} cy={y} g={g} c={c} o={o} /> : <MiniKuchen key={k} cx={x} cy={y} g={g} c={c} o={o} grund={interpolateColors(t, [FROM7 + 0.02, FROM7 + 0.12], [EL.weiss, '#5A4A44'])} />;
      })}
    </svg>
  );
};
const S7: SceneFC = ({t, f}) => {
  // Abnahme 3: keine Doppelbelichtung. Erst Zahl und Zettel raus, dann der Grund, dann das Frame-1-Bild auf dunklem Grund rein.
  const rein = lerp(t, FROM7 + 0.2, FROM7 + 0.5, 0, 1, lin);
  const so = lerp(t, FROM7 + 0.2, FROM7 + 0.45);
  const warm = lerp(t, FROM7 + 0.25, STILL0 + 0.1);
  return (
    <AbsoluteFill style={{background: '#17130F'}}>
      {t < FROM7 + 0.15 && <S6Welt t={t} f={f} aus={lerp(t, FROM7, FROM7 + 0.09)} grundAus={lerp(t, FROM7 + 0.05, FROM7 + 0.15)} />}
      <AbsoluteFill style={{opacity: rein}}>
        <StilleFilter an={1} warm={<>
          <AbsoluteFill style={{opacity: warm * 0.9, background: `radial-gradient(ellipse 60% 15% at ${SP0.x + 470 * SP0.s}px ${SP0.y + 200 * SP0.s}px, rgba(233,167,155,0.42) 0%, rgba(233,167,155,0.14) 55%, rgba(233,167,155,0) 100%)`}} />
          <Sprachnachricht {...SP0} {...StillSprach(t, f, warm, so)} />
        </>}>
          <Frame1Bild f={f} lt={t} sprach={null} screen={<Chat f={f} lt={t} ohneSprach />} />
          <Sprachnachricht {...SP0} {...StillSprach(t, f, 0, so)} />
        </StilleFilter>
      </AbsoluteFill>
      <Symbole t={t} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S8: Farb-Welle aus der Wellenform, Tipp auf Mamas Avatar, Kontaktkarte "vor ___ Tagen", Rotstift kreist die Lücke ein,
// schwebt nach oben zur Ausrede. Zurück-Tipp, die Sprachnachricht springt wieder heraus = Frame 1.
// =====================================================================================================
const FROM8 = 32.55;
const WELLE = [32.55, 33.08];
const AV_TIPP = 32.96;
const TAP = AV_TIPP + 0.04; // Auftreffen: Blase hart weg, Avatar wächst auf die Kontaktkarte
const AV_FLUG = [TAP, TAP + 0.25];
const KARTE = [AV_FLUG[1] - 0.02, AV_FLUG[1] + 0.2];
const Z8 = {zu: [33.1, 33.6], auf: [37.3, 37.95], k: 0.32};
const KREIS0 = E.tagen13 - 0.24; // [vielen]
const HOCH = [37.2, 38.3];
const ZURUECK_TIPP = 37.12;
const RAUS = [37.38, 37.92];
const AUSREDE_IN = [E.sagst15 + 0.02, E.sagst15 + 0.38];
const LUECKE: Box = (() => {
  const b = kontaktLuecke(980);
  const [x, y] = imPhone(PH0, [b.x, b.y]);
  return {x, y, w: b.w * CK * PH0.s, h: b.h * CK * PH0.s};
})();
const Z8F: Pt = [LUECKE.x + LUECKE.w / 2, LUECKE.y + LUECKE.h / 2 - 40];
const AVATAR: Pt = [SP0.x + 130 * SP0.s, SP0.y + 196 * SP0.s];
const AV_R0 = 102 * SP0.s;
const KK_AV: Pt = imPhone(PH0, [kontaktLuecke(980).x + 145, 420]);
const KK_R = 210 * CK * PH0.s;
const AvatarFlug: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t < TAP || t >= KARTE[1]) return null;
  const u = Easing.inOut(Easing.cubic)(cl((t - AV_FLUG[0]) / (AV_FLUG[1] - AV_FLUG[0])));
  const cx = mix(AVATAR[0], KK_AV[0], u), cy = mix(AVATAR[1], KK_AV[1], u), r = mix(AV_R0, KK_R, u);
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
      <circle cx={cx} cy={cy} r={r + mix(9 * SP0.s, 22 * CK * PH0.s, u)} fill={mixFarbe(EL.weiss, EL.rose, u)} />
      <MamaAvatar cx={cx} cy={cy} r={r} f={f} seed="kka" randStaerke={mix(6, 9, u)} />
    </svg>
  );
};
const CHATLAGE = (() => {
  const l = chatSprachLage(980);
  const [x, y] = imPhone(PH0, [l.x, l.y]);
  return {x, y, s: l.s * CK * PH0.s};
})();
const KREIS_D = rotKreisPfad(LUECKE, 'luecke', 14);
const HOVER_ROT = 22;
const KREIS_ROT = 140; // Schaft beim Kreisen ca. 50° nach rechts unten, nie über "Mama"
const stiftS8 = (t: number): {x: number; y: number; schwebt: number; rot: number} => {
  const k0 = stiftSpitze(KREIS_D, 0), k1 = stiftSpitze(KREIS_D, 1);
  const H: Pt = [LUECKE.x + LUECKE.w + 190, LUECKE.y + 24];
  if (t < KREIS0) {
    const u = ease(cl((t - (KREIS0 - 0.42)) / 0.42));
    return {x: mix(1000, k0.x, u), y: mix(1150, k0.y, u), schwebt: 1 - u, rot: KREIS_ROT};
  }
  if (t < KREIS0 + 0.42) return {...stiftSpitze(KREIS_D, zugP(t, KREIS0, 0.4)), schwebt: 0, rot: KREIS_ROT};
  if (t < HOCH[0]) {
    const u = ease(cl((t - KREIS0 - 0.42) / 0.36));
    return {x: mix(k1.x, H[0], u), y: mix(k1.y, H[1], u), schwebt: u, rot: mix(KREIS_ROT, HOVER_ROT, u)};
  }
  const u = Easing.inOut(Easing.sin)(cl((t - HOCH[0]) / (HOCH[1] - HOCH[0])));
  return {x: mix(H[0], STIFT0.x, u), y: mix(H[1], STIFT0.y, u) - 120 * Math.sin(Math.PI * u), schwebt: 1, rot: mix(HOVER_ROT, STIFT.rot, u)};
};
const S8: SceneFC = ({t, f}) => {
  const fL = f - (ELTERN32_DURATION - 1);
  const lt = t - TLAST;
  const welle = t >= WELLE[1] ? 1 : lerp(t, WELLE[0], WELLE[1], 0, 1, Easing.in(Easing.quad));
  const z = 1 + Z8.k * (ease(cl((t - Z8.zu[0]) / (Z8.zu[1] - Z8.zu[0]))) - ease(cl((t - Z8.auf[0]) / (Z8.auf[1] - Z8.auf[0]))));
  const karte = lerp(t, KARTE[0], KARTE[1], 0, 1, Easing.out(Easing.quad));
  const zurueck = lerp(t, ZURUECK_TIPP + 0.08, ZURUECK_TIPP + 0.34, 0, 1, ease);
  const tipp1 = cl((t - (AV_TIPP - 0.1)) / 0.3), tipp2 = cl((t - (ZURUECK_TIPP - 0.1)) / 0.3);
  const tipp = tipp1 > 0 && tipp1 < 1 ? tipp1 : tipp2 > 0 && tipp2 < 1 ? tipp2 : 0;
  // Sprachnachricht: schrumpft in den Avatar (Tipp), später springt sie aus dem Chat wieder heraus
  let sprach: Partial<SprachProps> | null = null;
  if (t < TAP) {
    sprach = {...StillSprach(t, fL, 0, 1), x: SP0.x, y: SP0.y, s: SP0.s};
  } else if (t >= RAUS[0]) {
    const u = t >= RAUS[1] ? 1 : federEase(cl((t - RAUS[0]) / (RAUS[1] - RAUS[0])), 0.06);
    sprach = {x: mix(CHATLAGE.x, SP0.x, u), y: mix(CHATLAGE.y, SP0.y, u), s: mix(CHATLAGE.s, SP0.s, u), spielt: true, tempo: 2, fortschritt: f1Fort(lt)};
  }
  const chatO = t > ZURUECK_TIPP && t < RAUS[0];
  const screen = (
    <>
      {(karte < 1 || zurueck > 0) && <div style={{position: 'absolute', inset: 0, transform: `translateX(${-380 * (1 - zurueck) * (karte >= 1 ? 1 : 0)}px)`}}>
        <Chat f={fL} lt={lt} ohneSprach={!chatO} sprach={{spielt: true, tempo: 2, fortschritt: f1Fort(lt)}} />
      </div>}
      {karte > 0 && zurueck < 1 && (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${380 * zurueck}px)`,
          clipPath: karte < 1 ? `circle(${karte * 900}px at ${(KK_AV[0] - PH0.x) / PH0.s + 190}px ${(KK_AV[1] - PH0.y) / PH0.s + 400}px)` : undefined}}>
          <InPhone><Kontaktkarte w={980} h={2009} f={fL} /></InPhone>
        </div>
      )}
    </>
  );
  const st = stiftS8(t);
  const kreisP = zugP(t, KREIS0, 0.4);
  const ring = cl((t - AV_TIPP) / 0.4);
  const bild = (
    <Frame1Bild f={fL} lt={lt} tipp={tipp} screen={screen} sprach={sprach && {...sprach, f: fL}} />
  );
  return (
    <Zoom z={z} at={Z8F}>
      <StilleFilter an={welle < 1 ? 1 : 0} welle={welle < 1 ? welle : 0} zentrum={[SP0.x + 470 * SP0.s, SP0.y + 200 * SP0.s]}
        warm={t < TAP ? <Sprachnachricht {...SP0} {...StillSprach(t, fL, 1 - welle, 1)} /> : undefined}>
        {bild}
      </StilleFilter>
      <AvatarFlug t={t} f={fL} />
      {ring > 0 && ring < 1 && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
        <circle cx={AVATAR[0]} cy={AVATAR[1]} r={50 + 80 * ring} fill="none" stroke={EL.weiss} strokeWidth={8 * (1 - ring)} opacity={1 - ring} />
      </svg>}
      <RotKreis box={LUECKE} p={kreisP} pad={14} f={fL} seed="luecke" dicke={14} o={1 - lerp(t, ZURUECK_TIPP + 0.05, ZURUECK_TIPP + 0.25)} />
      <Ausrede o={lerp(t, AUSREDE_IN[0], AUSREDE_IN[1], 0, 1, soft)} />
      {t > KREIS0 - 0.45 && <Rotstift x={st.x} y={st.y} s={STIFT.s} rot={st.rot} lt={lt} schwebt={st.schwebt} f={fL} />}
    </Zoom>
  );
};

const scenes: SceneFC[] = [S0, S1, S2, S3, S4, S5, S6, S7, S8];
const FROM = [0, 4.97, APP[0], HEBT[0], FROM4, FROM5, ZET_LAND[0], FROM7, FROM8];
type Tr = 'cut' | 'senkt' | 'linie' | 'zettel';
const TRANS: Tr[] = ['cut', 'cut', 'cut', 'cut', 'senkt', 'linie', 'zettel', 'cut', 'cut'];
const TRDUR: Record<Tr, number> = {cut: 0, senkt: 0.44, linie: 0.6, zettel: 0.42};
const sceneAt = (t: number) => FROM.reduce((k, v, i) => (t >= v ? i : k), 0);

// Ausrede, Strich und Stift in Frame 1 (über dem Konter blendet die Ausrede aus)
const HookOben: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t > 1.95) return null;
  const p = zugP(t, E.fresse0 + 0.03, 0.3);
  const o = 1 - lerp(t, CUT0 + 0.1, 1.9);
  let st = {...STIFT0, schwebt: 1};
  if (t >= E.fresse0 + 0.03 && t < E.fresse0 + 0.36) st = {...stiftSpitze(STRICH, p), schwebt: 0};
  else if (t >= E.fresse0 + 0.36) {
    const e = stiftSpitze(STRICH, 1), u = ease(cl((t - E.fresse0 - 0.36) / 0.4));
    st = {x: e.x + 40 * u, y: e.y - 40 * u, schwebt: u};
  }
  const z = zA(t);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o, transform: `scale(${z})`, transformOrigin: `${ZF[0]}px ${ZF[1]}px`}}>
      <Ausrede />
      <StriftStrich p={p} f={f} />
      {t < CUT0 && <Rotstift x={st.x} y={st.y} s={STIFT.s} rot={STIFT.rot} lt={t} schwebt={st.schwebt} f={f} />}
    </div>
  );
};

// ---------- Kamera: drei Schläge ([Fresse], [dritten], Einrasten der 60), Atem periodisch über die Gesamtlänge, steht in der Stille ----------
const IMPACTS: [number, number][] = [[E.fresse0 + 0.05, 12], [E.dritten5, 12], [SUM[1], 12]];
const PUNCH: [number, number, number, number][] = [[E.fresse0 + 0.05, 540, 330, 0.03], [E.dritten5, 600, 450, 0.04], [SUM[1], 540, 880, 0.05]];
const stillK = (t: number) => 1 - lerp(t, FROM7 + 0.2, STILL0, 0, 1, ease) * (1 - lerp(t, FROM8, FROM8 + 0.6, 0, 1, ease));
const cam = (t: number, f: number) => {
  let amp = 0;
  for (const [i, a] of IMPACTS) { const d = t - i; if (d >= 0 && d < 0.9) amp += a * Math.exp(-d * 5.5); }
  let ps = 0, px = 540, py = 960;
  for (const [i, x, y, a] of PUNCH) {
    const d = t - i;
    if (d >= -0.15 && d < 2) {
      const e = d < 0.12 ? Easing.inOut(Easing.sin)(Math.max(0, d + 0.15) / 0.27) : Math.exp(-(d - 0.12) * 1.6);
      if (a * e > ps) { ps = a * e; px = x; py = y; }
    }
  }
  const ph = (t / TLAST) * Math.PI * 2;
  const k = stillK(t);
  return {x: noise2D('cx', f / 1.3, 0) * amp + k * Math.sin(ph * 2) * 6, y: noise2D('cy', 0, f / 1.3) * amp + k * Math.sin(ph * 3) * 5,
    r: noise2D('cr', f / 2, 3) * amp * 0.03 + k * Math.sin(ph * 2) * 0.2, s: 1 + 0.01 * k * Math.sin(ph * 3), ps, px, py};
};

// ---------- Untertitel nach CI: Inter Tight 800, 54 px, y 1250 bis 1420, Box x 90 bis 900, aktives Wort Gold dunkel ----------
const NO_CAP = new Set([0, 11]);
const GEFUEHL = 12;
type Wd = (typeof WORDS)[number];
const chunk = (ws: Wd[], max: number): Wd[][] => {
  const len = (a: Wd[]) => a.map((w) => w.text).join(' ').length;
  if (len(ws) <= max || ws.length < 2) return [ws];
  let best = 1, bs = 1e9;
  for (let k = 1; k < ws.length; k++) {
    const a = ws.slice(0, k), b = ws.slice(k);
    const sc = Math.max(len(a), len(b)) - (/[.,:!?“]$/.test(ws[k - 1].text) ? 9 : 0);
    if (sc < bs) { bs = sc; best = k; }
  }
  return [...chunk(ws.slice(0, best), max), ...chunk(ws.slice(best), max)];
};
const BRUCH: Record<number, string> = {[GEFUEHL]: 'das', 3: 'vier', 7: 'Menschen'};
const CHUNKS = SEGS.flatMap((s, li) => {
  if (NO_CAP.has(li)) return [];
  const ws = WORDS.filter((w) => w.line === li);
  const b = BRUCH[li] ? ws.findIndex((w) => w.text === BRUCH[li]) : -1;
  const teile = b > 0 ? [ws.slice(0, b), ws.slice(b)] : chunk(ws, 44);
  return teile.map((x) => ({li, ws: x}));
});
const GOLD_BLEIBT = new Set(['enge', 'Beziehungen.']);
const Captions: React.FC<{t: number}> = ({t}) => {
  const vor = (c: (typeof CHUNKS)[number]) => (c.li === GEFUEHL && c.ws[0].text === BRUCH[GEFUEHL] ? 0.02 : 0.1);
  const idx = CHUNKS.reduce((m, c, k) => (t >= c.ws[0].start - vor(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx];
  const next = CHUNKS[idx + 1];
  const segEnd = SEGS[c.li].end;
  const sameNext = next && next.li === c.li;
  if (!sameNext && t > segEnd + 0.32) return null;
  if (next && t >= next.ws[0].start - vor(next)) return null;
  const o = lerp(t, c.ws[0].start - 0.1, c.ws[0].start + 0.06) * (sameNext ? 1 : 1 - lerp(t, segEnd + 0.12, segEnd + 0.32));
  const gef = c.li === GEFUEHL;
  return (
    <div style={{position: 'absolute', left: 90, width: 810, top: 1250, height: 170, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center',
      gap: gef ? '2px 18px' : '0px 14px', opacity: o}}>
      {c.ws.map((w, k) => {
        if (gef) {
          const a = cl((t - w.start + 0.02) / 0.3);
          return <span key={k} style={{fontFamily: F.sans, fontWeight: 400, fontSize: 72, lineHeight: 1.18, color: '#E9A79B', opacity: a,
            textShadow: '0 0 22px rgba(14,14,17,0.85), 0 0 6px rgba(14,14,17,0.7)'}}>{w.text}</span>;
        }
        const aktiv = t >= w.start - 0.04 && (k === c.ws.length - 1 || t < c.ws[k + 1].start - 0.04);
        const gesagt = t >= w.start - 0.04;
        const gold = aktiv || (gesagt && GOLD_BLEIBT.has(w.text));
        return <span key={k} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 54, lineHeight: 1.16, letterSpacing: -0.5, color: gold ? EL.goldDunkel : TUSCHE,
          opacity: gesagt ? 1 : 0.45, textShadow: HALO}}>{w.text}</span>;
      })}
    </div>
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
  const cur = <Sc t={t} f={f} />;
  const q = ease(p);
  let body: React.ReactNode;
  if (inTr && kind === 'senkt') {
    // Blick senkt sich: Fahrt ins eigene Handy unten, aus dem Raum wird Unschärfe und Abendlicht
    const k = PH4.s / PH3.s;
    const zin = Easing.in(Easing.cubic)(Math.min(1, p / 0.75));
    body = (
      <AbsoluteFill style={{background: '#14141A'}}>
        {p < 0.8 && <Layer style={{transform: `translate(${(PH4.x - PH3.x) * zin}px, ${(PH4.y - PH3.y) * zin}px) scale(${1 + (k - 1) * zin})`,
          transformOrigin: `${PH3.x}px ${PH3.y}px`, filter: `blur(${zin * 10}px) brightness(${1 - 0.35 * zin})`}}><Prev t={t} f={f} /></Layer>}
        <Layer style={{opacity: cl((p - 0.35) / 0.45), transform: `scale(${1.08 - 0.08 * ease(cl((p - 0.35) / 0.65))})`}}>{cur}</Layer>
      </AbsoluteFill>
    );
  } else if (inTr && kind === 'linie') {
    body = <AbsoluteFill><Layer>{<Prev t={t} f={f} />}</Layer><Layer style={{background: 'transparent'}}>{cur}</Layer></AbsoluteFill>;
  } else if (inTr && kind === 'zettel') {
    body = (
      <AbsoluteFill>
        <Layer style={{filter: `blur(${q * 12}px)`}}><Prev t={t} f={f} /></Layer>
        <Layer style={{opacity: q, background: 'transparent'}}>{cur}</Layer>
      </AbsoluteFill>
    );
  } else {
    body = <Layer>{cur}</Layer>;
  }
  return (
    <AbsoluteFill style={{transform: `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) scale(${1.03 * c.s})`}}>
      <AbsoluteFill style={{transform: `translate(${c.px}px, ${c.py}px) scale(${1 + c.ps}) translate(${-c.px}px, ${-c.py}px)`}}>
        <AbsoluteFill style={{filter: 'url(#boil)'}}>
          {body}
          <ZettelEbene t={t} f={f} />
          <HookOben t={t} f={f} />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const FAST: [number, number][] = [
  [FLICKS[0], FLICKS[0] + 0.32], ...ZYKLEN.map(([a, b]): [number, number] => [b, b + 0.3]), [ZET_FLUG[0], ZET_FLUG[1]], [APP[0], APP[1]],
  [ZURUECK[0], HEBT[1]], [ROLL[0], ROLL[3]], [FROM4, FROM4 + TRDUR.senkt], [EIN1 + 0.4, HALT - 0.3], [ZET_LAND[0], ZET_LAND[1]],
  [RATTER[0] + 0.2, RATTER[1] + 0.5], [FROM7, FROM7 + 0.5], [ZURUECK_TIPP, RAUS[1]], [TEMPO - 0.2, TEMPO + 0.36],
];

export const Eltern32: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const blur = FAST.some(([a, b]) => t >= a && t <= b);
  const fb = f >= ELTERN32_DURATION - 1 ? 0 : f;
  return (
    <AbsoluteFill style={{backgroundColor: EL.papier}}>
      {!tl.platzhalter && <Audio src={staticFile('ep-eltern/mix.wav')} />}
      <BoilDefs f={fb} scale={2.2} />
      {blur ? <CameraMotionBlur shutterAngle={180} samples={14}><Body /></CameraMotionBlur> : <Body />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 62%, rgba(40,28,16,0.22) 100%)', pointerEvents: 'none'}} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
