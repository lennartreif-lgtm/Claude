// Paket 34 "Jeder kann es schaffen", Psycho-Falle #7 (Cutter, 21.12.2026) nach public/ep-start/storyboard.md, abnahme2.md und ci/CI.md (CI 2.0).
// Eine virtuelle Kamera (components/Kamera.tsx) fährt durch die Leiterwelt (StartWelt, Erwachsene) und echte App-Oberflächen (AppEcht, Folgen).
// Leitmotiv Leiter. Übergänge T1 bis T9 je einmal, keine harten Schnitte. Musterbruch Rot in Zeile 9. Loop: letzter Frame = Frame 0.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-start/timeline.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW, Ausredeblase, Zaehlwerk, Schraffur} from './components/SchonWelt';
import {TikTokKommentare, tiktokFeldBox, tiktokVideoBox, textBreite, TtKommentar, KANAL, vorschlagPunkt, TASTATUR_H} from './components/AppEcht';
import {PovHandyLinks, POV_LINKS, Kassiererin, TypOhneAusbildung, DuGanz, PapaHand, HaltendeHaende, Generationen, leiterMassBei} from './components/Erwachsene';
import {Leiterwelt, LEITERWELT, LeiterG, UMSCHLAG, KautionUmschlag, Versuch, VERSUCH, versuchLuecke, Doktorhut, Generationenleiter, generationen, GEN, LEITER_MASS, leiterLaenge, TT_PLUS} from './components/StartWelt';
import {FolgenSzene, FOLGEN_DAUER, FOLGEN_TON} from './components/Folgen';
import {
  Kam, Pt, RUHE, MITTE, Kamera, Unschaerfe, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federWeich, federSchwing, schlag,
  umPunkt, insBild, zoomUm, drift,
} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
const E = tl.ev as Record<string, number>;
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
export const START_FRAMES = Math.round(tl.duration * 30);
const LOOP = START_FRAMES - 1; // dieser Frame ist Frame 0
const FPS = 30;
const LT = LOOP / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS;
// Bildtreffer auf den Frame genau: der Frame, in dem das Geräusch einsetzt, zeigt schon den Treffer
const hit = (s: number) => Math.floor(s * FPS) / FPS - 0.5 / FPS;
const wa = (text: string, line: number) => WORDS.find((w) => w.line === line && w.text.toLowerCase().replace(/[^a-zäöüß]/g, '') === text)!.start;
type Box = {x: number; y: number; w: number; h: number};
const mitte = (b: Box): Pt => [b.x + b.w / 2, b.y + b.h / 2];
const kamMix = (a: Kam, b: Kam, u: number): Kam => ({cx: mix(a.cx, b.cx, u), cy: mix(a.cy, b.cy, u), z: mixZ(a.z, b.z, u)});

// Zeitfenster mit Bewegungsunschärfe: nur die schnellen Zooms und der Reißschwenk
const T1A = 1.3; // Zoom-Durchfahrt ins Display-Video
const C1 = fr(E.schaffen0); // Video füllt das Bild
const T1E = T1A + 0.9;
const T2A = 5.2, T2B = 5.6; // Reißschwenk
const T6A = fr(E.z7), T6Z = T6A + 0.46; // Zoom in den Punkt
const BLUR: [number, number, number][] = [[T1A + 0.12, C1 + 0.2, 8], [T2A, T2B, 8], [T6A + 0.1, T6Z, 8]];

// ---------- kleine Bausteine ----------
const Svg: React.FC<{children: React.ReactNode; o?: number}> = ({children, o = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>{children}</svg>
);
const Rot: React.FC<{d: string; p: number; size?: number; seed: string; o?: number; c?: string}> = ({d, p, size = 16, seed, o = 1, c = R}) =>
  p <= 0 || o <= 0 ? null : <Svg o={o}><Ink d={d} p={p} size={size} color={c} seed={seed} /></Svg>;
// Wort knallt ins Bild (kurze Feder, 2 Frames Deckkraft)
const knall = (t: number, a: number) => (t < a ? {o: 0, s: 1.3} : {o: cl((t - a) * 15), s: mix(1.3, 1, federSchwing(t - a, 13, 22))});
const Wort: React.FC<{t: number; a: number; size: number; c?: string; ls?: number; children: React.ReactNode; weg?: number; last?: boolean}> = ({t, a, size, c = K, ls = -2, children, weg = 0, last}) => {
  const k = knall(t, a);
  return <span style={{display: 'inline-block', fontSize: size, letterSpacing: ls, color: c, opacity: k.o * (1 - weg), transform: `scale(${k.s * (1 - 0.3 * weg)})`, transformOrigin: '50% 70%', marginRight: last ? 0 : size * 0.24}}>{children}</span>;
};
const Zeile: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <div style={{position: 'absolute', left: 100, top: y, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>{children}</div>
);
// Feder auf eine Zielgröße (Pop): 0 -> 1 mit leichtem Überschwingen
const pop = (t: number, a: number) => (t < a ? 0 : federSchwing(t - a, 9, 18));

// =====================================================================================================
// ICH-SICHT: Handy in der linken Hand, TikTok dunkel (Frame 0, Folgen-Szene, Kommentare, Ende)
// =====================================================================================================
const SC = POV_LINKS.screen; // 568 x 1208 bei Maßstab 1
const HS = 1.34; // wie FolgenSzene: Display 761 px, App-Text 24 pt = 47 px (Auflage 4)
const HANDY: Pt = [540, 900];
const SO: Pt = [HANDY[0] - (SC.w * HS) / 2, HANDY[1] - (SC.h * HS) / 2];
const KPT = SC.w / 390;
const H_PT = SC.h / KPT;
const imBild = (b: Box): Box => ({x: SO[0] + b.x * HS, y: SO[1] + b.y * HS, w: b.w * HS, h: b.h * HS});
// Atem der Hand: genau acht Perioden (4,6 s) über die Gesamtlänge, damit Frame 0 und der letzte Frame gleich atmen
const fAtem = (f: number) => (f * 8 * 138) / LOOP;
const SATZ = ['Jeder', 'kann', 'es', 'schaffen,', 'wenn', 'er', 'nur', 'will'];
const KOMM: TtKommentar[] = [
  {name: 'mara.k', avatar: 'lena', text: 'Ja. Papa hat gebürgt.', zeit: 'vor 3 Min.', likes: 318},
  {name: 'deniz_', avatar: 'tom', text: 'Nein.', zeit: 'vor 6 Min.', likes: 204},
  {name: 'jule.r', avatar: 'aylin', text: 'Ja. Meine Oma.', zeit: 'vor 8 Min.', likes: 97},
];
const BESCHREIBUNG = 'Wer hielt deine Leiter? #psychofalle';
// Wortvorschläge je Schritt (iOS schlägt den Satz selbst vor) und der angetippte Platz
const VORSCHLAG: {v: string[]; i: number}[] = [
  {v: ['Ich', 'Jeder', 'Das'], i: 1}, {v: ['ist', 'kann', 'hat'], i: 1}, {v: ['es', 'das', 'man'], i: 0}, {v: ['sein', 'schaffen,', 'machen'], i: 1},
  {v: ['wenn', 'aber', 'und'], i: 0}, {v: ['man', 'er', 'du'], i: 1}, {v: ['nur', 'es', 'will'], i: 0}, {v: ['will', 'muss', 'kann'], i: 0},
];
const KB_TOP = H_PT - TASTATUR_H; // Oberkante der Tastatur in pt
const vorschlagZiel = (i: number): Pt => { const p = vorschlagPunkt(i); return [p.x * KPT, (KB_TOP + p.y) * KPT]; };
// Tipps auf die Vorschläge: der letzte ("will") drückt 0,1 s vor dem letzten Frame, in Frame 0 hebt sich der Daumen
const TIPP_T = SATZ.map((_, i) => mix(36.3, LT - 0.1, i / (SATZ.length - 1)));
const FELD_TIPP = 35.82; // Daumen tippt ins leere Feld, Tastatur fährt hoch
const KB = (t: number) => seg(t, FELD_TIPP + 0.02, FELD_TIPP + 0.34, aus);
// Zustand der Eingabe zur Zeit tz (tz läuft über das Ende hinaus: Frame 0 = LT)
const eingabe = (tz: number) => {
  const n = TIPP_T.filter((x) => tz >= x).length;
  return {n, text: SATZ.slice(0, n).join(' ')};
};
const daumen = (tz: number): {tipp: number; ziel: Pt} => {
  // Feld antippen
  if (tz > FELD_TIPP - 0.22 && tz < FELD_TIPP + 0.25) {
    const fb = tiktokFeldBox(SC.w, SC.h, 1, false, '');
    const u = tz < FELD_TIPP ? 0.5 * seg(tz, FELD_TIPP - 0.22, FELD_TIPP, (x) => x) : 0.5 + 0.5 * seg(tz, FELD_TIPP, FELD_TIPP + 0.25, (x) => x);
    return {tipp: u, ziel: [fb.x + fb.w * 0.3, fb.y + fb.h / 2]};
  }
  const t0 = TIPP_T[0], tl_ = TIPP_T[TIPP_T.length - 1];
  if (tz < t0 - 0.3) return {tipp: 0, ziel: vorschlagZiel(VORSCHLAG[0].i)};
  if (tz < t0 - 0.08) return {tipp: 0.4 * seg(tz, t0 - 0.3, t0 - 0.08, (x) => x), ziel: vorschlagZiel(VORSCHLAG[0].i)};
  // Kette: Daumen schwebt über der Leiste, drückt je Wort einmal (0,4 -> 0,6), gleitet zum nächsten Vorschlag
  for (let i = 0; i < TIPP_T.length; i++) {
    const a = TIPP_T[i] - 0.08, b = TIPP_T[i] + 0.08;
    const z = vorschlagZiel(VORSCHLAG[i].i);
    if (tz < a) {
      const za = i > 0 ? vorschlagZiel(VORSCHLAG[i - 1].i) : z;
      return {tipp: 0.4, ziel: mixP(za, z, seg(tz, TIPP_T[i - 1] + 0.08, a, io))};
    }
    if (tz <= b) return {tipp: 0.4 + 0.2 * (tz - a) / (b - a), ziel: z};
    if (i === TIPP_T.length - 1) return {tipp: tz < b + 0.36 ? 0.6 + 0.4 * (tz - b) / 0.36 : 0, ziel: z};
  }
  return {tipp: 0, ziel: vorschlagZiel(0)};
  void tl_;
};
// Video im Display: dieselbe gezeichnete Welt wie S2, als Standbild (Frame 0, Folgen-Szene, Kommentare) und live in der Durchfahrt.
// Maßstab nach der Höhe: hohe Fläche = füllt (Feed), breite Fläche = ganzes Bild mit schwarzen Rändern (Kommentare offen)
const VideoBild = (bw: number, bh: number) => {
  const s = bh / 1920;
  return (
    <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: '#000000'}}>
      <div style={{position: 'absolute', left: bw / 2 - 540 * s, top: 0, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: '0 0', overflow: 'hidden', background: P}}>
        <Kamera k={VK}><PanoWelt t={0} f={0} /></Kamera>
      </div>
    </div>
  );
};
const TikTokEnde: React.FC<{tz: number; offen: number}> = ({tz, offen}) => {
  const e = eingabe(tz);
  const step = Math.min(VORSCHLAG.length - 1, Math.max(0, e.n - (tz < TIPP_T[TIPP_T.length - 1] + 0.3 ? 1 : 0)));
  const vs = e.n === 0 ? VORSCHLAG[0] : VORSCHLAG[Math.min(VORSCHLAG.length - 1, e.n - 1)];
  // nach einem Tipp bleibt der gedrückte Vorschlag kurz hinterlegt, dann wechselt die Leiste
  const letzter = e.n > 0 ? TIPP_T[e.n - 1] : -9;
  const nach = tz - letzter;
  const zeigt = e.n > 0 && (nach < 0.1 || e.n === SATZ.length) ? vs : VORSCHLAG[Math.min(VORSCHLAG.length - 1, e.n)];
  const tippP = e.n > 0 && nach < 0.3 ? 1 - seg(nach, 0.05, 0.3, io) : 0;
  const tp = KB(tz);
  void step;
  return (
    <TikTokKommentare w={SC.w} h={SC.h} offen={offen} tastaturP={tp} thema="dunkel" eingabe={e.text} cursor={tp > 0}
      vorschlaege={zeigt.v} tipp={tippP > 0 ? zeigt.i : undefined} tippP={tippP}
      kommentare={KOMM} anzahl="2.318 Kommentare" insel={false} eigen folgen={9} kanal={KANAL.name} beschreibung={BESCHREIBUNG} video={VideoBild} />
  );
};
const Pov: React.FC<{f: number; tz: number; children: React.ReactNode}> = ({f, tz, children}) => {
  const d = daumen(tz);
  return <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={fAtem(f)} insel tipp={d.tipp > 0 && d.tipp < 1 ? d.tipp : 0} ziel={d.ziel}>{children}</PovHandyLinks>;
};

// =====================================================================================================
// S1 HOOK (0 bis C1): fertig getippter Satz, Daumen hebt sich von "will", HALT DEINE FRESSE auf Papierplakette.
// T1: Kamera taucht in das Video oben im Display, die gezeichnete Kassiererin wird die Welt.
// =====================================================================================================
const F0: Pt = [540, 1030], Z0 = 1.05;
const K0: Kam = umPunkt(F0, F0, Z0); // Kamera in Frame 0 und im letzten Frame
const VB = imBild(tiktokVideoBox(SC.w, SC.h, 1, true));
const VBC: Pt = mitte(VB);
const SV = VB.h / 1920; // Maßstab des Videos im Display
const Z_END = 1 / SV; // Zoom, bei dem das Video genau das Bild füllt
const zVor = (t: number) => Z0 * mix(1, 1.025, seg(t, 0, T1A + 0.4, sanft));
const lz = (t: number) => io(seg(t, T1A, T1E, (x) => x));
const LTOT = Math.log(Z_END / zVor(C1)) / lz(C1);
const ZP_END = zVor(T1E) * Math.exp(LTOT);
// Kamera, die das Video "filmt": so gewählt, dass die Durchfahrt bei T1E genau in der Ruhelage von S2 ankommt
const SR: Kam = {cx: 420, cy: 1000, z: 1}; // Kassiererin rechts der Mitte, links oben steht die Blase
const VK: Kam = {cx: SR.cx, cy: SR.cy, z: SR.z / (ZP_END * SV)};
const hookKamera = (t: number): Kam => {
  let k = umPunkt(F0, F0, zVor(t));
  k = zoomUm(k, [540, 720], schlag(t, hit(E.fresse0), 0.04));
  if (t > T1A) {
    const kA = hookKamera(T1A);
    const z = zVor(t) * Math.exp(LTOT * lz(t));
    const u = seg(t, T1A, C1, io);
    k = {cx: mix(kA.cx, VBC[0], u), cy: mix(kA.cy, VBC[1], u), z: z * (kA.z / zVor(T1A))};
  }
  return k;
};
// Weltkamera, die genau dem Blick der Handykamera ins Video entspricht
const ausHandy = (kp: Kam): Kam => ({cx: VK.cx - (VBC[0] - kp.cx) / (SV * VK.z), cy: VK.cy - (VBC[1] - kp.cy) / (SV * VK.z), z: kp.z * SV * VK.z});
const PLAKETTE_H: Box = {x: 120, y: 548, w: 840, h: 334};
const FRESSE_PX = 180;
const FRESSE_Y = 664;
const FRESSE_BASIS = FRESSE_Y + 0.865 * FRESSE_PX;
const FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 5 * 6;
const Hook: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = hookKamera(t);
  const tz = t + LT; // Daumen, Hinterlegung und Eingabe laufen aus dem Loop weiter
  // Hooktext: Plakette steht ab Frame 1, bekommt den Schlag, fliegt in T1 mit der Kamera aus dem Bild
  const kA = hookKamera(T1A);
  const Q: Pt = [540, 715];
  const qH: Pt = [kA.cx + (Q[0] - 540) / kA.z, kA.cy + (Q[1] - 960) / kA.z];
  const hk: Kam = t > T1A ? umPunkt(Q, insBild(k, qH), k.z / kA.z) : zoomUm(RUHE, [540, 720], schlag(t, hit(E.fresse0), 0.04));
  const strich = seg(t, hit(E.fresse0) + 0.05, hit(E.fresse0) + 0.36, aus);
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}>
        <Pov f={f} tz={tz}><TikTokEnde tz={tz} offen={1} /></Pov>
        {t > T1A && <div style={{position: 'absolute', left: VBC[0] - 540 * SV, top: VB.y, width: 1080 * SV, height: VB.h, overflow: 'hidden', background: P, opacity: seg(t, T1A, T1A + 0.2, io)}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${SV})`, transformOrigin: '0 0', overflow: 'hidden'}}>
            <Kamera k={VK}><PanoWelt t={0} f={0} /></Kamera>
          </div>
        </div>}
      </Kamera>
      {f >= 1 && <Kamera k={hk}>
        <div style={{position: 'absolute', left: PLAKETTE_H.x, top: PLAKETTE_H.y, width: PLAKETTE_H.w, height: PLAKETTE_H.h, background: P, borderRadius: 18}} />
        <Zeile y={574}><Wort t={t} a={1 / FPS} size={92}>HALT</Wort><Wort t={t} a={E.fresse0 - 0.16} size={92} last>DEINE</Wort></Zeile>
        <Zeile y={FRESSE_Y}><Wort t={t} a={hit(E.fresse0)} size={FRESSE_PX} ls={-6} last>FRESSE</Wort></Zeile>
        <Rot d={rotStrichPfad({x: 540 - FRESSE_W / 2, y: FRESSE_BASIS + 4, w: FRESSE_W, h: 36}, 'hk', 0.03)} p={strich} size={18} seed="hk" />
      </Kamera>}
    </AbsoluteFill>
  );
};
// Durchfahrt nach dem Schnitt: die Welt läuft weiter, die Kamera kommt aus dem Handy
const s2Kamera = (t: number): Kam => {
  if (t < T1E) return ausHandy(hookKamera(t));
  return zoomUm(SR, [540, 880], mix(1, 1.04, seg(t, T1E, T2A, sanft)));
};

// =====================================================================================================
// S2 bis S5 LEITERWELT (C1 bis T5): Grube, fehlende Sprossen, Kaution, Totale.
// =====================================================================================================
const LS = 0.55, LSP = 12, LM = leiterMassBei(LS);
const KASS = LEITERWELT.leiter.kassiererin, TYP = LEITERWELT.leiter.typ, DU = LEITERWELT.leiter.du;
const BODEN = LEITERWELT.boden;
const TYP_FEHLT = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // er greift bei der Sprosse 9, die es nicht gibt
const ENV_S = 0.75, ENV_W = UMSCHLAG.w * ENV_S, ENV_H = UMSCHLAG.h * ENV_S;
const T_BLASE = 2.3;
const SPRUNG_A = wa('ohne', 2), SPRUNG_B = SPRUNG_A + 0.86;
const T3A = 7.3, T3B = 7.95;
const FLUG_A = SPRUNG_A + 0.78, FLUG_B = 8.0;
const PUSH1 = [8.98, 9.2], PUSH2 = [9.4, 9.62];
const T4A = PUSH2[1], T4B = fr(E.gleicher4); // mindestens 0,5 s, weich
const T5A = fr(12.0), T5B = hit(wa('hundert', 5));
const GLEICH = [E.gleicher4, E.wille4]; // zwei Sprossen im Gleichtakt
// Hebung durch die Umschläge (Feder, landet auf genau einer Umschlaghöhe)
const hub = (t: number, a: number) => (t < a ? 0 : federSchwing(t - a, 10, 16));
const nUmschlag = (t: number) => hub(t, PUSH1[1] - 0.1) + hub(t, PUSH2[1] - 0.1);
const S3K: Kam = {cx: 1380, cy: 800, z: 0.8}; // Sprung bleibt ganz im Bild
const s4Kamera = (t: number): Kam => ({cx: 2560, cy: mix(770, 725, seg(t, 9.05, 9.75, io)), z: 1});
const TK: Kam = {cx: 1530, cy: BODEN - (1230 - 960) / 0.4, z: 0.4}; // Totale: Boden liegt bei y 1230 wie die Linie des Versuchs
const panoKamera = (t: number): Kam => {
  if (t < T2A) return s2Kamera(t);
  if (t < T3A) return kamMix(s2Kamera(T2A), S3K, seg(t, T2A, T2B, io));
  if (t < T3B) return kamMix(S3K, s4Kamera(t), seg(t, T3A, T3B, io));
  if (t < T4A) return s4Kamera(t);
  // "du" bleibt am selben Weltpunkt und gleitet stetig an seinen Platz in der Totalen
  const u = seg(t, T4A, T4B, io), a = s4Kamera(t), pd: Pt = [DU.x, BODEN - 200];
  return umPunkt(pd, mixP(insBild(a, pd), insBild(TK, pd), u), mixZ(a.z, TK.z, u));
};
// Umschlag mit Strich-Morph: u 0 = Bewerbungsmappe (flache Platte aus dem Stapel), 1 = Umschlag KAUTION
const UmschlagG: React.FC<{x: number; y: number; u?: number; rot?: number; s?: number; o?: number}> = ({x, y, u = 1, rot = 0, s = ENV_S, o = 1}) => {
  const k = sanft(u);
  const w = mix(140 * LS / s, UMSCHLAG.w, k), h = mix(28 * LS / s, UMSCHLAG.h, k);
  const d = u >= 1 ? `M ${-UMSCHLAG.w / 2} ${-UMSCHLAG.h / 2} L ${UMSCHLAG.w / 2} ${-UMSCHLAG.h / 2} L ${UMSCHLAG.w / 2} ${UMSCHLAG.h / 2} L ${-UMSCHLAG.w / 2} ${UMSCHLAG.h / 2} Z`
    : `M ${(-w / 2).toFixed(1)} ${(-h / 2).toFixed(1)} L ${(w / 2).toFixed(1)} ${(-h / 2).toFixed(1)} L ${(w / 2).toFixed(1)} ${(h / 2).toFixed(1)} L ${(-w / 2).toFixed(1)} ${(h / 2).toFixed(1)} Z`;
  const inhalt = cl((u - 0.7) / 0.3);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${s})`} opacity={o}>
      <path d={d} fill={u < 0.5 ? G : P} />
      <Ink d={d} size={mix(4.5 * LS / s, 6, k)} color={K} seed="mu" />
      {inhalt > 0 && <g opacity={inhalt}>
        <Ink d={`M ${-UMSCHLAG.w / 2 + 6} ${-UMSCHLAG.h / 2 + 4} L 0 ${-UMSCHLAG.h / 2 + 52} L ${UMSCHLAG.w / 2 - 6} ${-UMSCHLAG.h / 2 + 4}`} size={4} color={K} seed="ul" />
        <text x={0} y={UMSCHLAG.h / 2 - 16} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={40} letterSpacing={1} fill={K}>KAUTION</text>
      </g>}
    </g>
  );
};
// Papas Hand (Fingerspitzen) über die Zeit
const papaSpitze = (t: number): {p: Pt; sb: number} => {
  const fang: Pt = [DU.x + 360, BODEN - 150], unten: Pt = [DU.x + 340, BODEN - 14], unter: Pt = [DU.x + ENV_W / 2 + 6, BODEN - 14], weg: Pt = [DU.x + 860, BODEN - 14];
  if (t < FLUG_B) return {p: mixP([DU.x + 820, BODEN - 170], fang, seg(t, FLUG_B - 0.34, FLUG_B, aus)), sb: 0};
  if (t < PUSH1[0]) return {p: mixP(fang, unten, seg(t, 8.35, 8.75, io)), sb: 0.3 * seg(t, 8.35, 8.75, io)};
  if (t < PUSH1[1]) return {p: mixP(unten, unter, seg(t, PUSH1[0], PUSH1[1], io)), sb: mix(0.3, 1, seg(t, PUSH1[0], PUSH1[0] + 0.1, io))};
  if (t < PUSH2[0]) return {p: mixP(unter, weg, seg(t, PUSH1[1] + 0.02, PUSH2[0], io)), sb: 1};
  if (t < PUSH2[1]) return {p: mixP(weg, unter, seg(t, PUSH2[0], PUSH2[1], io)), sb: 1};
  return {p: mixP(unter, [DU.x + 1000, BODEN - 14], seg(t, PUSH2[1] + 0.04, PUSH2[1] + 0.34, io)), sb: 1};
};
// Fliegende Mappe: aus dem Stapel des Typen (Lage der obersten Mappe nach der Landung) in Papas Hand
const MAPPE0: Pt = [TYP.x - 151 * LS, TYP.y - 616 * LS];
const umschlag1 = (t: number): {p: Pt; u: number; rot: number} | null => {
  if (t < FLUG_A) return null;
  const halt = (sp: Pt): Pt => [sp[0] - ENV_W / 2 + 34, sp[1] - ENV_H / 2 - 4];
  if (t < FLUG_B) {
    const u = seg(t, FLUG_A, FLUG_B, (x) => x);
    const e = halt(papaSpitze(FLUG_B).p);
    const c: Pt = [e[0] + 300, -250]; // hoher Bogen: fliegt über den Kopf von "du" in Papas Hand
    const q = sanft(u * 0.85 + 0.15 * u * u);
    const p: Pt = [(1 - q) * (1 - q) * MAPPE0[0] + 2 * (1 - q) * q * c[0] + q * q * e[0], (1 - q) * (1 - q) * MAPPE0[1] + 2 * (1 - q) * q * c[1] + q * q * e[1]];
    return {p, u: seg(t, FLUG_A + 0.15, FLUG_B - 0.08, io), rot: 30 * Math.sin(Math.PI * u) * (1 - u)};
  }
  const sp = papaSpitze(t);
  if (t < PUSH1[0]) return {p: halt(sp.p), u: 1, rot: 0};
  const unten = BODEN - ENV_H / 2 - ENV_H * hub(t, PUSH2[1] - 0.1);
  if (t < PUSH1[1]) return {p: [sp.p[0] - ENV_W / 2 - 6, mix(halt(papaSpitze(PUSH1[0]).p)[1], unten, seg(t, PUSH1[0], PUSH1[0] + 0.08, io))], u: 1, rot: 0};
  return {p: [DU.x, unten], u: 1, rot: 0};
};
const umschlag2 = (t: number): Pt | null => {
  if (t < PUSH2[0] - 0.12) return null;
  const sp = papaSpitze(t);
  if (t < PUSH2[1]) return [sp.p[0] - ENV_W / 2 - 6, BODEN - ENV_H / 2];
  return [DU.x, BODEN - ENV_H / 2];
};
// Gleichtakt: alle drei greifen im selben Moment die nächste Sprosse
const takt = (t: number) => GLEICH.reduce((s, a) => s + seg(t, a, a + 0.42, io), 0);
const duPose = (t: number) => (t < T4B ? 'steht' : 'klettert') as 'steht' | 'klettert';
const PanoWelt: React.FC<{t: number; f: number; glatt?: number; rest?: number; ohneLeitern?: boolean}> = ({t, f, glatt = 0, rest = 1, ohneLeitern}) => {
  const nU = nUmschlag(t);
  const duFuss = BODEN - ENV_H * nU;
  const kSt = t < 3.55 ? -2 : t < 3.85 ? mix(-2, -1, seg(t, 3.55, 3.85, io)) : t < 9 ? mix(-1, 0, seg(t, E.kassiererin1, E.kassiererin1 + 0.5, io)) : takt(t);
  const typSt = -1 + 0.42 * GLEICH.reduce((s, a) => s + Math.sin(Math.PI * seg(t, a, a + 0.42, io)), 0);
  const sprung = seg(t, SPRUNG_A, SPRUNG_B, (x) => x);
  const typModus = t < 8.4;
  const m1 = umschlag1(t), m2 = umschlag2(t);
  const papa = papaSpitze(t);
  const duSt = duPose(t) === 'steht' ? 2 : 2 + takt(t);
  const unterstrich = seg(t, hit(E.startplatz4) + 0.04, hit(E.startplatz4) + 0.36, aus);
  return (
    <>
      <Leiterwelt glatt={glatt} ziel={t > T4A && t < T5A + 0.12} />
      {!ohneLeitern && <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <LeiterG x={KASS.x} y={KASS.y} s={LS} sprossen={LSP} />
        <LeiterG x={DU.x} y={duFuss} s={LS} sprossen={LSP} />
      </svg>}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <LeiterG x={TYP.x} y={TYP.y} s={LS} sprossen={LSP} fehlend={TYP_FEHLT} zeichnen={rest} />
      </svg>
      <Kassiererin x={KASS.x} y={KASS.y} f={f} stufe={kSt} blickHoch={seg(t, 2.4, 2.9, io)} o={rest} {...LM} />
      {typModus
        ? <TypOhneAusbildung x={TYP.x} y={TYP.y} f={f} sprung={sprung} mappeWeg={t >= FLUG_A ? 1 : 0} mappeOhne o={rest} {...LM} />
        : <TypOhneAusbildung x={TYP.x} y={TYP.y} f={f} stufe={typSt} o={rest} {...LM} />}
      <DuGanz x={DU.x} y={duFuss} f={f} pose={duPose(t)} stufe={duSt} o={rest} {...LM} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {m2 && <UmschlagG x={m2[0]} y={m2[1]} o={rest} />}
        {m1 && <UmschlagG x={m1.p[0]} y={m1.p[1]} u={m1.u} rot={m1.rot} o={rest} />}
        {unterstrich > 0 && <g opacity={rest}><Ink d={rotStrichPfad({x: DU.x - ENV_W / 2 - 10, y: BODEN + 6, w: ENV_W + 20, h: 40}, 'us', 0.04)} p={unterstrich} size={22} color={R} seed="us" /></g>}
      </svg>
      {t > FLUG_B - 0.4 && t < PUSH2[1] + 0.4 && <PapaHand x={papa.p[0]} y={papa.p[1]} f={f} schieben={papa.sb} s={0.5} />}
    </>
  );
};
// Ausredeblase "JEDER KANN ES." (S2 bis T3): steht im Bild, Spitze zeigt auf "du"; T3 schnappt sie in seinen Mund zurück
const DU_MUND = (t: number): Pt => [DU.x, BODEN - ENV_H * nUmschlag(t) - 878 * LS];
const BLASE_P: Pt = [312, 382], BLASE_S = 0.54; // links oben: frei für den Sprung des Typen
const SNAP = [7.5, 7.84];
const Blase: React.FC<{t: number}> = ({t}) => {
  if (t < T_BLASE || t > SNAP[1]) return null;
  const k = panoKamera(t - 0.07);
  const mund = insBild(k, DU_MUND(t));
  const u = seg(t, SNAP[0], SNAP[1], ein);
  const p = mixP(BLASE_P, mund, u);
  const s = BLASE_S * pop(t, T_BLASE) * (1 - u);
  if (s <= 0.002) return null;
  // Spitze zeigt zum Mund, höchstens 330 px lang (sonst ragt sie quer durchs Bild)
  const d = Math.hypot(mund[0] - p[0], mund[1] - p[1]), L = Math.min(d, 290 + 240 * u);
  const sp: Pt = d < 1 ? mund : [p[0] + ((mund[0] - p[0]) / d) * L, p[1] + ((mund[1] - p[1]) / d) * L];
  return <Ausredeblase x={p[0]} y={p[1]} s={s} text={'JEDER\nKANN ES.'} spitze={sp} />;
};
const Leiterszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = panoKamera(t);
  const fw = Math.max(0, f - Math.round(C1 * FPS));
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k} hg={P}><PanoWelt t={t} f={fw} /></Kamera>
      <Blase t={t} />
      <Startplatz t={t} />
    </AbsoluteFill>
  );
};
// Bildtext der Totale (Auflage 1): GLEICHER WILLE., dann ANDERER STARTPLATZ.
const Startplatz: React.FC<{t: number}> = ({t}) => {
  if (t < T4B - 0.05) return null;
  const weg1 = seg(t, E.anderer4 - 0.06, E.anderer4 + 0.04, io);
  const weg2 = seg(t, T5A - 0.02, T5A + 0.12, io);
  const st = 'STARTPLATZ.';
  const px = Math.min(132, Math.floor(770 / (textBreite(st, 100, 800) / 100)));
  return (
    <>
      {weg1 < 1 && <Zeile y={440}><Wort t={t} a={hit(E.gleicher4)} size={64} weg={weg1}>GLEICHER</Wort><Wort t={t} a={hit(E.wille4)} size={64} weg={weg1} last>WILLE.</Wort></Zeile>}
      {weg2 < 1 && <>
        <Zeile y={330}><Wort t={t} a={hit(E.anderer4)} size={px} ls={-4} weg={weg2} last>ANDERER</Wort></Zeile>
        <Zeile y={330 + px * 1.02}><Wort t={t} a={hit(E.startplatz4)} size={px} ls={-4} weg={weg2} last>{st}</Wort></Zeile>
      </>}
    </>
  );
};

// =====================================================================================================
// T5 + S6 VERSUCH (T5A bis T6Z): zwei Leitern bleiben stehen, alles andere zieht sich zurück. 79 und 27.
// Der Versuch ist gespiegelt und 120 px nach links gerückt: links die Kassiererin-Seite (27), rechts die von "du" (79),
// wie in der Leiterwelt; alles bleibt in x 100 bis 880.
// =====================================================================================================
const MX = (x: number) => 960 - x;
const V_LINIE = VERSUCH.linie;
const V_S = leiterLaenge(5, VERSUCH.s) / leiterLaenge(LSP, 1); // gleiche Höhe wie die Leitern des Versuchs, aber 12 Sprossen
const V_K: Pt = [MX(VERSUCH.seiten[1].leiter), V_LINIE]; // Kassiererin-Seite (27)
const V_D: Pt = [MX(VERSUCH.seiten[0].leiter), V_LINIE]; // du-Seite (79)
const V_OBEN = VERSUCH.oben;
const ZW79: Pt = [MX(VERSUCH.zaehlwerk[0].x), 400], ZW27: Pt = [MX(VERSUCH.zaehlwerk[1].x), 400];
const LUECKE = (() => { const b = versuchLuecke(); return {x: MX(b.x + b.w), y: b.y, w: b.w, h: b.h}; })();
const KLIMB79 = [wa('studieren', 5), hit(15.37)], KLIMB27 = [wa('studiert', 6), hit(18.96)];
// Ankunft je Kind wie in StartWelt.KletterSeite: Start (Welle, Platz) + 0,22
const ankunft = (oben: number, tt: number) => {
  let n = 0;
  for (let r = 0; r < oben; r++) n += cl((tt - (Math.floor(r / 10) * 0.085 + (r % 10) * 0.006) - 0.21) / 0.02);
  return n;
};
const T79 = (t: number) => 0.865 * seg(t, KLIMB79[0], KLIMB79[1], (x) => x);
const T27 = (t: number) => 0.428 * seg(t, KLIMB27[0], KLIMB27[1], (x) => x);
const Z27_AB = KLIMB27[0] + (0.16 / 0.428) * (KLIMB27[1] - KLIMB27[0]); // erstes Kind erreicht die Leiterspitze, Zählwerk startet bei 01
const KIND: Pt = [MX(VERSUCH.seiten[1].raster + 3 * VERSUCH.abstand + VERSUCH.abstand / 2), V_LINIE - 12 - 4]; // Kopf eines der 73, die unten bleiben
const P6: Pt = [540, 760];
const versuchKamera = (t: number): Kam => {
  const push = zoomUm(RUHE, [230, 1000], mix(1, 1.06, seg(t, E.z6, T6A, sanft)));
  if (t < T6A) return push;
  const u = seg(t, T6A, T6Z, ein);
  return umPunkt(KIND, mixP(insBild(push, KIND), P6, seg(t, T6A, T6Z, io)), mixZ(push.z, Z6, u));
};
const Versuchsszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t < T5B) {
    // T5 in der Totale: Leitern gleiten im Bild auf die Linie, alles andere zieht sich zurück
    const u = seg(t, T5A + 0.08, T5B, io);
    const rest = 1 - seg(t, T5A, T5A + 0.22, io);
    const kA = insBild(TK, [KASS.x, KASS.y]), dA = insBild(TK, [DU.x, BODEN - 2 * ENV_H]);
    const sA = LS * TK.z;
    return (
      <AbsoluteFill style={{background: P}}>
        <Kamera k={TK} hg={P}><PanoWelt t={t} f={f} glatt={seg(t, T5A, T5A + 0.4, io)} rest={rest} ohneLeitern /></Kamera>
        <Svg>
          <LeiterG x={mix(kA[0], V_K[0], u)} y={mix(kA[1], V_K[1], u)} s={mix(sA, V_S, u)} sprossen={LSP} />
          <LeiterG x={mix(dA[0], V_D[0], u)} y={mix(dA[1], V_D[1], u)} s={mix(sA, V_S, u)} sprossen={LSP} />
        </Svg>
        <Startplatz t={t} />
      </AbsoluteFill>
    );
  }
  const k = versuchKamera(t);
  const ein_ = seg(t, T5B, T5B + 0.62, (x) => x);
  const n79 = ankunft(79, T79(t)), n27 = ankunft(27, T27(t));
  const klein = seg(t, E.z6, E.z6 + 0.4, io);
  const schraff = seg(t, KLIMB27[1] + 0.06, KLIMB27[1] + 0.42, io);
  const vO = 1 - seg(t, T6A, T6A + 0.26, io); // T6: alles außer dem einen Kind zieht sich zurück
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k} hg={P}>
        <div style={{opacity: vO}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'translateX(960px) scaleX(-1)', transformOrigin: '0 0'}}>
          <Versuch ein={ein_} leitern={0} links={{oben: 79, t: T79(t)}} rechts={{oben: 27, t: T27(t)}} />
        </div>
        <Svg>
          <path d={`M -400 ${V_LINIE} L 1480 ${V_LINIE}`} stroke={G} strokeWidth={4} strokeLinecap="round" />
          <LeiterG x={V_K[0]} y={V_K[1]} s={V_S} sprossen={LSP} />
          <LeiterG x={V_D[0]} y={V_D[1]} s={V_S} sprossen={LSP} />
          {[V_K, V_D].map((p, i) => { const s = 0.62 * pop(t, T5B + 0.04 * i); return s > 0.01 ? <Doktorhut key={i} x={p[0]} y={V_OBEN - 30} s={s} /> : null; })}
          {schraff > 0 && <g>
            <clipPath id="lueckeClip"><rect x={LUECKE.x - 10} y={LUECKE.y + LUECKE.h * (1 - schraff)} width={LUECKE.w + 20} height={LUECKE.h * schraff + 2} /></clipPath>
            <g clipPath="url(#lueckeClip)"><Schraffur box={LUECKE} abstand={12} c={R} w={5} /></g>
            <Ink d={`M ${LUECKE.x} ${LUECKE.y} L ${LUECKE.x + LUECKE.w} ${LUECKE.y} L ${LUECKE.x + LUECKE.w} ${LUECKE.y + LUECKE.h} L ${LUECKE.x} ${LUECKE.y + LUECKE.h} Z`} p={schraff} size={8} color={R} seed="vl" />
          </g>}
        </Svg>
        {t >= KLIMB79[0] - 0.3 && <Zaehlwerk x={mix(ZW79[0], ZW79[0] + 40, klein)} y={mix(ZW79[1], ZW79[1] - 30, klein)} wert={n79} size={mix(300, 200, klein)} stellen={2} />}
        {t >= Z27_AB && <Zaehlwerk x={ZW27[0]} y={ZW27[1]} wert={Math.max(1, n27)} size={300 * pop(t, Z27_AB)} stellen={2} />}
        </div>
        {t >= T6A && <Svg><g transform={`translate(${KIND[0]} ${KIND[1] + 4})`}><circle cx={0} cy={-4} r={5} fill={K} /><path d="M -5.5 9 Q -5.5 2 0 2 Q 5.5 2 5.5 9 Z" fill={K} /></g></Svg>}
      </Kamera>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// T6 + S7 SECHS GENERATIONEN (T6A bis T8): der Punkt wird zum Kopf der Kassiererin, Kranfahrt an sieben Leitern nach oben.
// =====================================================================================================
const GS = GEN.s, GM = leiterMassBei(GS);
const GX = 540, GY = 1500;
const GI = generationen(GX, GY);
const KOPF7: Pt = [GX - 6, GY - 655]; // Kopfmitte der Kassiererin (am Standbild gemessen)
const KOPF7_R = 46; // Kopfradius in Bildpunkten
const Z6 = KOPF7_R / 5.2; // Kinderkopf (r 5) wird so groß wie ihr Kopf
const OFFEN7 = [T6Z - 0.08, T6Z + 0.34];
const WACHS = [20.25, 25.45];
const wachsen = (t: number) => 1 + 6 * seg(t, WACHS[0], WACHS[1], (x) => x);
const UEBER = [wa('ururururenkelin', 8), wa('ururururenkelin', 8) + 0.78];
const AUS7 = [E.kassiererin8 - 0.3, E.kassiererin8 + 0.16], ZURUECK7 = [27.45, 27.95], T7S = [27.95, 28.78];
const DUX = GX + 1150;
const linieY = GI.linie;
const genKamera = (t: number): Kam => {
  const k0 = umPunkt(KOPF7, P6, 1);
  const w = wachsen(t);
  const kran: Kam = {cx: GX, cy: Math.max(linieY + 430, GY - w * GI.leiterLaenge + 540), z: 0.8};
  let k = kamMix(k0, kran, seg(t, OFFEN7[1] - 0.1, WACHS[0] + 0.45, io));
  if (t > AUS7[0]) {
    const ganz: Kam = {cx: GX, cy: (linieY + GY + 40) / 2 - 60, z: 1300 / (GY + 40 - linieY)};
    const oben: Kam = {cx: GX, cy: linieY + 430, z: 0.8};
    k = kamMix(oben, ganz, seg(t, AUS7[0], AUS7[1], io));
    if (t > ZURUECK7[0]) k = kamMix(ganz, {cx: GX + 120, cy: linieY + 330, z: 0.75}, seg(t, ZURUECK7[0], ZURUECK7[1], io));
    if (t > T7S[0]) k = kamMix({cx: GX + 120, cy: linieY + 330, z: 0.75}, S8K, seg(t, T7S[0], T7S[1], io));
  }
  return k;
};
const GenWelt: React.FC<{t: number; f: number; papier?: boolean}> = ({t, f}) => {
  const w = wachsen(t);
  return (
    <>
      <Generationenleiter x={GX} y={GY} wachsen={w} breite={5200} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={`M ${GX - 700} ${GY} L ${GX + 520} ${GY}`} stroke={G} strokeWidth={4} strokeLinecap="round" />
      </svg>
      <Kassiererin x={GX} y={GY} f={f} stufe={-2} blickHoch={1} {...GM} />
      {[1, 2, 3, 4, 5, 6].map((nr) => {
        const a = nr + 0.2;
        if (w < a) return null;
        const st = -1 + 2.3 * cl((w - a) / 1.3);
        const fuss = GI.fuesse[nr];
        return <Generationen key={nr} x={fuss.x} y={fuss.y} f={f} nr={nr} stufe={st} o={cl((w - a) / 0.12)}
          ueber={nr === 6 ? seg(t, UEBER[0], UEBER[1], (x) => x) : 0} linie={fuss.y - linieY} {...GM} />;
      })}
    </>
  );
};
const Generationsszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = genKamera(t);
  const w = wachsen(t);
  const gen = Math.max(0, Math.min(6, w - 1));
  const zwO = seg(t, WACHS[0] - 0.1, WACHS[0] + 0.15, io) * (1 - seg(t, AUS7[0], AUS7[0] + 0.2, io));
  const zwWert = Math.floor(gen) + seg(gen - Math.floor(gen), 0, 0.16, io);
  const r7 = mix(0, 1300, seg(t, OFFEN7[0], OFFEN7[1], ein));
  const welt = <Kamera k={k} hg={P}><GenWelt t={t} f={f} /></Kamera>;
  return (
    <AbsoluteFill style={{background: P}}>
      {t < OFFEN7[1] && <Versuchsszene t={t} f={f} />}
      {t < OFFEN7[1] ? <AbsoluteFill style={{clipPath: `circle(${r7.toFixed(1)}px at ${P6[0]}px ${P6[1]}px)`}}>{welt}</AbsoluteFill> : welt}
      {zwO > 0 && <div style={{position: 'absolute', left: 0, top: 0, opacity: zwO}}><Zaehlwerk x={820} y={360} wert={Math.max(1, zwWert)} size={110} stellen={1} farbe={G} /></div>}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S8 ROT (T7S bis T9): "du" steht an derselben Linie auf einer kurzen Leiter. Bei "Du" läuft das Rot aus dem Pullover,
// die Kamera fährt an seiner Leiter hinab zu den Händen, die sie halten. T9: Rot zieht sich zum Folgen-Plus zusammen.
// =====================================================================================================
const RS = 0.7, RM = leiterMassBei(RS);
const DU_FUSS8 = linieY + 20 + (LEITER_MASS.ersteSprosse + 11 * LEITER_MASS.sprosse) * RS; // steht auf der obersten Sprosse
const ENV8 = 0.9;
const S8K: Kam = {cx: DUX, cy: linieY - 250, z: 0.75};
const DU_T = wa('du', 9);
const FLUT = [hit(DU_T), hit(DU_T) + 0.3];
const RUNTER = [DU_T + 0.3, E.gehalten9 - 0.02];
const RUNTER_CY = DU_FUSS8 - 200;
const T9A = 31.98, T9B = fr(E.z10);
const rotKamera = (t: number): Kam => {
  let k: Kam = {...S8K, cy: mix(S8K.cy, RUNTER_CY, seg(t, RUNTER[0], RUNTER[1], io))};
  k = zoomUm(k, [540, 860], schlag(t, hit(DU_T), 0.06));
  return k;
};
const PULLI = (k: Kam): Pt => insBild(k, [DUX, linieY + 20 - 560 * RS]);
const RotWelt: React.FC<{t: number; f: number; papier: boolean}> = ({t, f, papier}) => (
  <>
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d={`M ${DUX - 1600} ${linieY} L ${DUX + 900} ${linieY}`} stroke={papier ? P : G} strokeWidth={4} strokeDasharray="20 16" />
      <LeiterG x={DUX} y={DU_FUSS8} s={RS} sprossen={LSP} farbe={papier ? 'papier' : 'tusche'} />
      <path d={`M ${DUX - 600} ${DU_FUSS8 + 2 * UMSCHLAG.h * ENV8} L ${DUX + 600} ${DU_FUSS8 + 2 * UMSCHLAG.h * ENV8}`} stroke={papier ? P : G} strokeWidth={4} strokeLinecap="round" />
    </svg>
    <KautionUmschlag x={DUX} y={DU_FUSS8 + 2 * UMSCHLAG.h * ENV8} s={ENV8} anzahl={2} farbe={papier ? 'papier' : 'tusche'} />
    <DuGanz x={DUX} y={DU_FUSS8} f={f} pose="verschraenkt" stufe={12} papier={papier} {...RM} />
    {papier && <HaltendeHaende x={DUX} y={DU_FUSS8} f={f} papier {...RM} />}
  </>
);
const Rotszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = t < T7S[1] ? genKamera(t) : rotKamera(t);
  const flut = seg(t, FLUT[0], FLUT[1], io);
  const pulli = PULLI(k);
  const rFlut = mix(0, 1250, flut);
  const blaseS = 0.62 * pop(t, hit(E.z9)) * (1 - seg(t, DU_T - 0.2, DU_T, ein));
  const mund = insBild(k, [DUX, linieY + 20 - 860 * RS]);
  const gehalten = knall(t, hit(E.gehalten9));
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k} hg={P}>
        {t < T7S[1] + 0.2 && <GenWelt t={t} f={f} />}
        <RotWelt t={t} f={f} papier={false} />
      </Kamera>
      {blaseS > 0.005 && <Ausredeblase x={mund[0] - 60} y={mund[1] - 330} s={blaseS} text={'JEDER\nKANN ES.'} spitze={mund} />}
      {flut > 0 && (
        <AbsoluteFill style={{clipPath: flut < 1 ? `circle(${rFlut.toFixed(1)}px at ${pulli[0].toFixed(1)}px ${pulli[1].toFixed(1)}px)` : undefined}}>
          <Kamera k={k} hg={R}><RotWelt t={t} f={f} papier /></Kamera>
          {gehalten.o > 0 && <GehaltenText t={t} />}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
const GehaltenText: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', left: 100, top: 470, width: 880, display: 'flex', justifyContent: 'center'}}>
    <div style={{background: R, borderRadius: 18, padding: '0 24px', fontFamily: F.sans, fontWeight: 800, lineHeight: 1.1}}>
      <Wort t={t} a={hit(E.gehalten9)} size={Math.floor(760 / (textBreite('GEHALTEN.', 100, 800) / 100))} c={P} ls={-4} last>GEHALTEN.</Wort>
    </div>
  </div>
);
// T9: Kreis um das Folgen-Plus im Display (gleiche Lage wie in Folgen.tsx)
const KN_PT: Pt = [358, H_PT - 330 + 22];
const KN_BILD: Pt = [SO[0] + KN_PT[0] * KPT * HS, SO[1] + KN_PT[1] * KPT * HS];
const KN_R = 9 * KPT * HS;
const DISPLAY: Box = {x: SO[0], y: SO[1], w: SC.w * HS, h: SC.h * HS};
const Zusammenzug: React.FC<{t: number; f: number}> = ({t, f}) => {
  const u = seg(t, T9A, T9B, io);
  const r = mixZ(1110, KN_R, u);
  const c = mixP([540, 960], KN_BILD, u);
  const drin = c[0] - r >= DISPLAY.x && c[0] + r <= DISPLAY.x + DISPLAY.w && c[1] - r >= DISPLAY.y && c[1] + r <= DISPLAY.y + DISPLAY.h;
  const k = rotKamera(t);
  return (
    <AbsoluteFill style={{background: P}}>
      <FolgenSzene t={0} f={fAtem(f)} video={VideoBild} beschreibung={BESCHREIBUNG} />
      <AbsoluteFill style={{clipPath: `circle(${r.toFixed(2)}px at ${c[0].toFixed(2)}px ${c[1].toFixed(2)}px)`}}>
        {drin ? <AbsoluteFill style={{background: TT_PLUS}} /> : <>
          <Kamera k={k} hg={R}><RotWelt t={t} f={f} papier /></Kamera>
          <GehaltenText t={t} />
        </>}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S9 FOLGEN + KOMMENTARE + LOOP (T9B bis Ende)
// =====================================================================================================
const KOMM_A = T9B + FOLGEN_DAUER; // Kommentarfenster fährt hoch
const FELD0 = imBild(tiktokFeldBox(SC.w, SC.h, 1, false, ''));
const HOCH = 130;
const endKamera = (t: number): Kam => {
  // Kommentarfenster und Rotkreis über y 1600 (TikTok-Beschreibung), danach weich in die Lage der Zeile 11 und in K0
  const hoch = HOCH * seg(t, KOMM_A, KOMM_A + 0.4, io);
  return kamMix({cx: 540, cy: 960 + hoch, z: 1}, K0, seg(t, 35.95, LT, io));
};
const Ende: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t < KOMM_A) return <FolgenSzene t={t - T9B} f={fAtem(f)} video={VideoBild} beschreibung={BESCHREIBUNG} />;
  const k = endKamera(t);
  const offen = seg(t, KOMM_A, KOMM_A + 0.36, aus);
  const kreis = seg(t, hit(E.nein10), hit(E.nein10) + 0.45, aus);
  const kreisWeg = 1 - seg(t, FELD_TIPP - 0.12, FELD_TIPP, io);
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k} hg={P}>
        <Pov f={f} tz={t}><TikTokEnde tz={t} offen={offen} /></Pov>
        <Rot d={rotKreisPfad(FELD0, 'tk', 22)} p={kreis} size={14} seed="tk" o={kreisWeg} />
      </Kamera>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// Ablauf
// =====================================================================================================
const Welt: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (t < C1) return <Hook t={t} f={f} />;
  if (t < T5A) return <Leiterszene t={t} f={f} />;
  if (t < T6Z - 0.08) return <Versuchsszene t={t} f={f} />;
  if (t < T7S[0]) return <Generationsszene t={t} f={f} />;
  if (t < T9A) return <Rotszene t={t} f={f} />;
  if (t < T9B) return <Zusammenzug t={t} f={f} />;
  return <Ende t={t} f={f} />;
};

// ---------- Untertitel nach CI 2.0: y 1250 bis 1420, x 100 bis 880, Inter Tight 600, gesprochenes Wort Tusche, kommende Grau ----------
type Wd = (typeof WORDS)[number];
const NO_CAP = new Set([0, 4]);
const PLAKETTE = new Set([10, 11]); // Ich-Sicht: Papierplakette über dem Display
const MASKE = new Set([7, 8, 9]); // Leitern laufen durch die Zone: Fläche in Grundfarbe deckt die Striche ab
const EINZEILIG = new Set([10, 11]); // eine Zeile oben in der Zone, darunter bleibt das Display frei
const chunk = (ws: Wd[], max: number): Wd[][] => {
  const len = (a: Wd[]) => a.map((w) => w.text).join(' ').length;
  if (len(ws) <= max || ws.length < 2) return [ws];
  let best = 1, bs = 1e9;
  for (let k = 1; k < ws.length; k++) {
    const sc = Math.max(len(ws.slice(0, k)), len(ws.slice(k))) - (/[.,:!?“]$/.test(ws[k - 1].text) ? 12 : 0) - (ws[k].start === DU_T ? 40 : 0);
    if (sc < bs) { bs = sc; best = k; }
  }
  return [...chunk(ws.slice(0, best), max), ...chunk(ws.slice(best), max)];
};
const LINES = [...new Set(WORDS.map((w) => w.line))];
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : chunk(WORDS.filter((w) => w.line === li), EINZEILIG.has(li) ? 24 : 40).map((ws) => ({li, ws}))));
const ZEILE_BIS: Record<number, number> = {11: LT - 0.25};
// Rotkreis (Flut T8, Zusammenzug T9): innerhalb Papierschrift direkt auf Rot, außerhalb normal
const rotKreis = (t: number): {c: Pt; r: number} | null => {
  if (t >= FLUT[0] && t < FLUT[1]) return {c: PULLI(rotKamera(t)), r: mix(0, 1250, seg(t, FLUT[0], FLUT[1], io))};
  if (t >= T9A && t < T9B) { const u = seg(t, T9A, T9B, io); return {c: mixP([540, 960], KN_BILD, u), r: mixZ(1110, KN_R, u)}; }
  return null;
};
const UT: React.FC<{t: number}> = ({t}) => {
  const rk = rotKreis(t);
  if (!rk) return <Untertitel t={t} rot={t >= FLUT[1] && t < T9A} />;
  const [cx, cy] = rk.c, r = Math.max(0.01, rk.r);
  const aussen = `M -10 -10 H 1090 V 1930 H -10 Z M ${(cx - r).toFixed(2)} ${cy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(cx + r).toFixed(2)} ${cy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(cx - r).toFixed(2)} ${cy.toFixed(2)} Z`;
  return (
    <>
      <AbsoluteFill style={{clipPath: `path(evenodd, '${aussen}')`}}><Untertitel t={t} rot={false} /></AbsoluteFill>
      <AbsoluteFill style={{clipPath: `circle(${rk.r.toFixed(2)}px at ${rk.c[0].toFixed(2)}px ${rk.c[1].toFixed(2)}px)`}}><Untertitel t={t} rot /></AbsoluteFill>
    </>
  );
};
const Untertitel: React.FC<{t: number; rot: boolean}> = ({t, rot}) => {
  const ab = (c: (typeof CHUNKS)[number]) => c.ws[0].start - 0.08;
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1];
  const weiter = next && next.li === c.li;
  const ende = Math.min(c.ws[c.ws.length - 1].end + 0.32, ZEILE_BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const plakette = PLAKETTE.has(c.li) || MASKE.has(c.li);
  const o = plakette ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  return (
    <div style={{position: 'absolute', left: 100, width: 780, top: 1250, height: 170, display: 'flex', justifyContent: 'center', alignItems: EINZEILIG.has(c.li) ? 'flex-start' : 'center', opacity: o}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 14px', maxWidth: 780,
        padding: plakette ? (MASKE.has(c.li) ? '16px 30px' : '12px 26px') : 0, boxSizing: 'border-box', background: plakette ? (rot ? R : P) : undefined, borderRadius: 18,
        border: MASKE.has(c.li) && !rot ? `2px solid ${G}` : undefined}}>
        {c.ws.map((w, k) => (
          <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: rot ? P : t >= w.start - 0.04 ? K : G}}>{w.text}</span>
        ))}
      </div>
    </div>
  );
};

export const Start34: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const blur = BLUR.find(([a, b]) => t >= a && t < b);
  const [dx, dy] = drift(Math.min(f, LOOP), LOOP);
  return (
    <AbsoluteFill style={{background: P}}>
      <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(1.01)`}}>
        <Unschaerfe an={!!blur} samples={blur?.[2]}><Welt /></Unschaerfe>
      </AbsoluteFill>
      <UT t={t} />
      {/* Papierstruktur, fest, 6 % */}
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.06, mixBlendMode: 'multiply'}}>
        <svg width={1080} height={1920}><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#papier)" /></svg>
      </AbsoluteFill>
      {!tl.platzhalter && <Audio src={staticFile('ep-start/mix.wav')} />}
    </AbsoluteFill>
  );
};
void FOLGEN_TON; void federWeich; void MITTE;
