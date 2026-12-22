// Paket 35 "Ich liebe Tiere", Psycho-Falle #8 (Cutter, 22.12.2026) nach public/ep-tiere/storyboard.md und ci/CI.md (CI 2.0).
// Bauweise wie Start34.tsx: eine virtuelle Kamera (components/Kamera.tsx), echte App-Oberflächen (AppEcht, Folgen),
// Figuren aus TiereFiguren.tsx (Zeichner), Orte und Gegenstände aus TiereWelt.tsx (Illustrator).
// Leitmotiv: Hund und Schwein, gleiche Zeichnung, nur Bello hat ein Schild. Übergänge T1 bis T9 je einmal, kein harter Schnitt.
// Musterbruch Rot in Zeile 9 (Zähler 120.000). Folgen-Szene am Anfang von Zeile 11. Loop: letzter Frame = Frame 0.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-tiere/timeline.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW, Ausredeblase, Zaehlwerk, Schraffur, strichMorph, zaehlwerkBox} from './components/SchonWelt';
import {TikTokKommentare, tiktokFeldBox, tiktokVideoBox, textBreite, TtKommentar, KANAL, vorschlagPunkt, TASTATUR_H} from './components/AppEcht';
import {PovHandyLinks, POV_LINKS} from './components/Erwachsene';
import {FolgenSzene, FOLGEN_DAUER, FOLGEN_TON} from './components/Folgen';
import {Tier, TierG, DuSofa, DU_SOFA, duSofaWurst, DuProfil, DU_PROFIL, Versuchsperson, Forscherin, forscherinBlatt, tierSchildPunkt, tierUmriss, TierPose} from './components/TiereFiguren';
import {
  SofaG, sofaAnker, BratwurstG, BRATWURST_UMRISS, SpeiseglockeG, GLOCKE, LabortischG, FragebogenG, fragebogenLuecke, FRAGEBOGEN,
  RadiererG, DeutschlandKarteG, DKARTE, karteInfo, SCHWEIN_PIKTO, KalenderblattG, rotZurueckPfad, FOLGEN_AVATAR, SchildScheibe,
} from './components/TiereWelt';
import {
  Kam, Pt, RUHE, Kamera, Unschaerfe, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag,
  umPunkt, insBild, zoomUm, drift,
} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
const E = tl.ev as Record<string, number>;
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
// Loop: höchstens 0,28 s nach dem letzten Wort (Abnahme 3), der Rest der Tonspur wird abgeschnitten
export const TIERE_FRAMES = Math.round(((tl.words as {end: number}[])[tl.words.length - 1].end + 0.28) * 30);
const LOOP = TIERE_FRAMES - 1; // dieser Frame ist Frame 0
const FPS = 30;
const LT = LOOP / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS;
// Bildtreffer auf den Frame genau: der Frame, in dem das Geräusch einsetzt, zeigt schon den Treffer
const hit = (s: number) => Math.floor(s * FPS) / FPS - 0.5 / FPS;
const wa = (text: string, line: number) => WORDS.find((w) => w.line === line && w.text.toLowerCase().replace(/[^a-zäöüß]/g, '') === text)!.start;
type Box = {x: number; y: number; w: number; h: number};
const mitte = (b: Box): Pt => [b.x + b.w / 2, b.y + b.h / 2];
const kamMix = (a: Kam, b: Kam, u: number): Kam => ({cx: mix(a.cx, b.cx, u), cy: mix(a.cy, b.cy, u), z: mixZ(a.z, b.z, u)});
const bump = (t: number, a: number, d: number) => Math.sin(Math.PI * seg(t, a, a + d, (x) => x));

// ---------- Zeitplan (Wortanfänge aus timeline.json) ----------
const T1A = fr(E.liebe0), T1E = T1A + 14 / FPS; // Handy schrumpft in die Hand von "du"
const HUND1 = E.hund1, SCHOSS1 = wa('schoß', 1), WURST1 = E.bratwurst1;
const BISS1 = [WURST1 - 0.34, WURST1 + 0.56]; // Biss: Zähne treffen auf "Bratwurst"
const T2A = fr(E.z2 - 0.06), T2E = T2A + 13 / FPS; // Wurst wird Schwein
const NIE2 = E.nie2, SCHWEIN2 = E.schwein2;
const SCHMERZ3 = E.schmerz3, ANGST3 = E.angst3;
const T3A = fr(E.forscher4) - 0.3, T3L = fr(E.forscher4), T3E = T3L + 13 / FPS; // Glocke fällt, landet auf "Forscher"
const GLEICH4 = E.gleich4, FLEISCH4 = E.fleisch4;
const BLATT = [12.3, 12.78];
const T4A = fr(E.z5 - 0.25), T4E = T4A + 15 / FPS; // Blatt kommt auf die Kamera zu
const KUH5 = E.kuh5, FUEHLT5 = wa('fühlt', 5);
const WER6 = E.z6, FLEISCH6 = E.fleisch6, PLOETZ6 = wa('plötzlich', 6), WENIGER6 = E.weniger6;
const T5A = fr(E.z7 - 0.2), T5E = T5A + 14 / FPS; // Kuh gleitet in den Kopf
const MACHT7 = wa('macht', 7), DUMM7 = E.dumm7, SCHMECKT7 = E.schmeckt7;
const T6A = fr(E.z8 - 0.18), T6E = T6A + 14 / FPS; // Vervielfachung
const FUENF8 = wa('fünfundvierzig', 8), GESCHL8 = E.geschlachtet8;
const Z9 = E.z9, HZT9 = E.hundertzwanzigtausend9, JEDEN9 = wa('jeden', 9), TAG9 = E.tag9;
const T8A = fr(29.0), T8E = T8A + 17 / FPS; // Rot zieht sich in den Pullover (über 0,5 s)
const LIEBST10 = E.liebst10, ABER10 = E.aber10, NAMEN10 = E.namen10;
const T9A = fr(E.z11 - 0.15), T9M = T9A + 6 / FPS, T9B = fr(E.z11 + 0.2); // Schild wird Profilbild (Pointe steht vorher 0,8 s)
const BLUR: [number, number, number][] = [[T1A + 1 / FPS, T1E - 2 / FPS, 8]];

// ---------- kleine Bausteine ----------
const Svg: React.FC<{children: React.ReactNode; o?: number}> = ({children, o = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>{children}</svg>
);
const Rot: React.FC<{d: string; p: number; size?: number; seed: string; o?: number; c?: string}> = ({d, p, size = 16, seed, o = 1, c = R}) =>
  p <= 0 || o <= 0 ? null : <Svg o={o}><Ink d={d} p={p} size={size} color={c} seed={seed} /></Svg>;
const knall = (t: number, a: number) => (t < a ? {o: 0, s: 1.3} : {o: cl((t - a) * 15), s: mix(1.3, 1, federSchwing(t - a, 13, 22))});
const Wort: React.FC<{t: number; a: number; size: number; c?: string; ls?: number; children: React.ReactNode; weg?: number; last?: boolean}> = ({t, a, size, c = K, ls = -2, children, weg = 0, last}) => {
  const k = knall(t, a);
  return <span style={{display: 'inline-block', fontSize: size, letterSpacing: ls, color: c, opacity: k.o * (1 - weg), transform: `scale(${k.s * (1 - 0.3 * weg)})`, transformOrigin: '50% 70%', marginRight: last ? 0 : size * 0.24}}>{children}</span>;
};
const Zeile: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <div style={{position: 'absolute', left: 100, top: y, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>{children}</div>
);
const pop = (t: number, a: number) => (t < a ? 0 : federSchwing(t - a, 9, 18));
const Quelle: React.FC<{text: string; y: number; o?: number}> = ({text, y, o = 1}) => (
  <div style={{position: 'absolute', left: 100, top: y, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 30, color: G, opacity: o}}>{text}</div>
);
// Pfad verschieben (absolute Befehle mit Zahlenpaaren, wie tierUmriss)
const verschiebe = (d: string, dx: number, dy: number, k = 1) =>
  d.replace(/-?\d+(\.\d+)?\s-?\d+(\.\d+)?/g, (m) => { const [a, b] = m.split(/\s/).map(Number); return `${((a + dx) * k).toFixed(1)} ${((b + dy) * k).toFixed(1)}`; });

// =====================================================================================================
// WELT DER TIERE (S3): Bello links, Schwein rechts, gleiche Zeichnung. Auch Display-Standbild (Frame 0, Folgen, Kommentare).
// =====================================================================================================
const TS = 0.78;
const BELLO: Pt = [300, 1150], SCHWEIN: Pt = [770, 1150];
const ZweiTiere: React.FC<{f: number; bello?: Partial<TierPose>; schwein?: Partial<TierPose>; belloO?: number; schweinO?: number; belloAt?: Pt}> =
  ({f, bello = {}, schwein = {}, belloO = 1, schweinO = 1, belloAt = BELLO}) => (
    <>
      {belloO > 0 && <Tier x={belloAt[0]} y={belloAt[1]} s={TS} f={f} art="hund" schild="Bello" o={belloO} {...bello} />}
      {schweinO > 0 && <Tier x={SCHWEIN[0]} y={SCHWEIN[1]} s={TS} f={f} art="schwein" o={schweinO} {...schwein} />}
    </>
  );
// Display-Standbild: Bello und Schwein nebeneinander (gleiche Lage in Frame 0, Folgen-Szene und Kommentaren)
// Bello bei 20 %, Schwein bei 60 % der Displaybreite: im Zoom der Folgen-Szene steht das Schwein ganz, Bello gar nicht
const VK: Kam = {cx: 640, cy: 960, z: 0.8};
const VideoBild = (bw: number, bh: number) => {
  const s = bh / 1920;
  return (
    <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: '#000000'}}>
      <div style={{position: 'absolute', left: bw / 2 - 540 * s, top: 0, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: '0 0', overflow: 'hidden', background: P}}>
        <Kamera k={VK}><ZweiTiere f={0} bello={{blick: [0.4, 0], schwing: 0}} /></Kamera>
      </div>
    </div>
  );
};

// =====================================================================================================
// ICH-SICHT: Handy in der linken Hand, TikTok dunkel (Frame 0, Folgen-Szene, Kommentare, Ende)
// =====================================================================================================
const SC = POV_LINKS.screen;
const HS = 1.34;
const HANDY: Pt = [540, 900];
const SO: Pt = [HANDY[0] - (SC.w * HS) / 2, HANDY[1] - (SC.h * HS) / 2];
const KPT = SC.w / 390;
const H_PT = SC.h / KPT;
const imBild = (b: Box): Box => ({x: SO[0] + b.x * HS, y: SO[1] + b.y * HS, w: b.w * HS, h: b.h * HS});
// Atem der Hand: ganze Perioden über die Gesamtlänge, damit Frame 0 und der letzte Frame gleich atmen
const fAtem = (f: number) => (f * 8 * 138) / LOOP;
const SATZ = ['Ich', 'liebe', 'Tiere'];
const KOMM: TtKommentar[] = [
  {name: 'mara.k', avatar: 'lena', text: 'Nein. Ehrlich nicht.', zeit: 'vor 3 Min.', likes: 412},
  {name: 'deniz_', avatar: 'tom', text: 'Ja. Bin auf dem Hof groß geworden.', zeit: 'vor 6 Min.', likes: 236},
  {name: 'jule.r', avatar: 'aylin', text: 'Nein. Und ich ess es trotzdem.', zeit: 'vor 8 Min.', likes: 188},
];
const BESCHREIBUNG = 'Nur die mit Namen? #psychofalle';
const VORSCHLAG: {v: string[]; i: number}[] = [
  {v: ['Ich', 'Das', 'Die'], i: 0}, {v: ['bin', 'liebe', 'hab'], i: 1}, {v: ['dich', 'Tiere', 'es'], i: 1},
];
const KB_TOP = H_PT - TASTATUR_H;
const vorschlagZiel = (i: number): Pt => { const p = vorschlagPunkt(i); return [p.x * KPT, (KB_TOP + p.y) * KPT]; };
const TIPP_T = SATZ.map((_, i) => mix(37.3, LT - 0.1, i / (SATZ.length - 1)));
const FELD_TIPP = 36.62;
const KB = (t: number) => seg(t, FELD_TIPP + 0.02, FELD_TIPP + 0.34, aus);
const eingabe = (tz: number) => {
  const n = TIPP_T.filter((x) => tz >= x).length;
  return {n, text: SATZ.slice(0, n).join(' ')};
};
const daumen = (tz: number): {tipp: number; ziel: Pt} => {
  if (tz > FELD_TIPP - 0.22 && tz < FELD_TIPP + 0.25) {
    const fb = tiktokFeldBox(SC.w, SC.h, 1, false, '');
    const u = tz < FELD_TIPP ? 0.5 * seg(tz, FELD_TIPP - 0.22, FELD_TIPP, (x) => x) : 0.5 + 0.5 * seg(tz, FELD_TIPP, FELD_TIPP + 0.25, (x) => x);
    return {tipp: u, ziel: [fb.x + fb.w * 0.3, fb.y + fb.h / 2]};
  }
  const t0 = TIPP_T[0];
  if (tz < t0 - 0.3) return {tipp: 0, ziel: vorschlagZiel(VORSCHLAG[0].i)};
  if (tz < t0 - 0.08) return {tipp: 0.4 * seg(tz, t0 - 0.3, t0 - 0.08, (x) => x), ziel: vorschlagZiel(VORSCHLAG[0].i)};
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
};
const TikTokEnde: React.FC<{tz: number; offen: number}> = ({tz, offen}) => {
  const e = eingabe(tz);
  const vs = e.n === 0 ? VORSCHLAG[0] : VORSCHLAG[Math.min(VORSCHLAG.length - 1, e.n - 1)];
  const letzter = e.n > 0 ? TIPP_T[e.n - 1] : -9;
  const nach = tz - letzter;
  const zeigt = e.n > 0 && (nach < 0.1 || e.n === SATZ.length) ? vs : VORSCHLAG[Math.min(VORSCHLAG.length - 1, e.n)];
  const tippP = e.n > 0 && nach < 0.3 ? 1 - seg(nach, 0.05, 0.3, io) : 0;
  const tp = KB(tz);
  return (
    <TikTokKommentare w={SC.w} h={SC.h} offen={offen} tastaturP={tp} thema="dunkel" eingabe={e.text} cursor={tp > 0}
      vorschlaege={zeigt.v} tipp={tippP > 0 ? zeigt.i : undefined} tippP={tippP}
      kommentare={KOMM} anzahl="2.318 Kommentare" insel={false} eigen folgen={9} kanal={KANAL.name} beschreibung={BESCHREIBUNG} video={VideoBild} />
  );
};
const Pov: React.FC<{f: number; tz: number; children: React.ReactNode; o?: number}> = ({f, tz, children, o}) => {
  const d = daumen(tz);
  return <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={fAtem(f)} insel tipp={d.tipp > 0 && d.tipp < 1 ? d.tipp : 0} ziel={d.ziel} o={o}>{children}</PovHandyLinks>;
};

// =====================================================================================================
// SOFAWELT (S2, T8, S8): "du" auf dem linken Platz, Sofa reicht nach rechts (dort sitzt in S8 das Schwein).
// =====================================================================================================
const DS = 1.08; // Maßstab "du"
const DU: Pt = [540, 1560];
const SOFA_S = (-DU_SOFA.sitz / 440) * DS; // Sitzfläche des Illustrator-Sofas auf das Gesäß von "du"
const SOFA_X = DU[0] + 195 * SOFA_S; // "du" sitzt auf dem linken Platz
const SA = sofaAnker(SOFA_X, DU[1], SOFA_S);
const SCHWEIN8: Pt = [SA.rechts + 20, SA.sitzY + 4], SCHWEIN8_S = 0.74;
const duL = (p: Pt): Pt => [DU[0] + p[0] * DS, DU[1] + p[1] * DS];
// Wurst in der Hand: in Ruhe fast waagrecht über der Faust (Brötchen unten, sofort als Bratwurst lesbar),
// beim Biss kippt sie, bis das angebissene linke Ende am Mund ist.
const WURST_S = 1.3;
const DU_MUND0: Pt = duL([4, -784]);
const wurstLage = (biss: number) => {
  const w = duSofaWurst(biss);
  const hoch = cl((w.rot + 126) / -24);
  const g = duL([w.x, w.y]);
  const ruhe: Pt = [g[0] - 14 * DS, g[1] - 62 * DS];
  const r1 = 30, a1 = (r1 * Math.PI) / 180;
  const ende: Pt = [-112 * WURST_S, 10 * WURST_S];
  const amMund: Pt = [DU_MUND0[0] + 18 - (ende[0] * Math.cos(a1) - ende[1] * Math.sin(a1)), DU_MUND0[1] + 26 - (ende[0] * Math.sin(a1) + ende[1] * Math.cos(a1))];
  return {c: mixP(ruhe, amMund, hoch), rot: mix(-12, r1, hoch)};
};
const S2K: Kam = {cx: 560, cy: 1000, z: 1};
const s2Kamera = (t: number): Kam => zoomUm(S2K, [560, 900], mix(1, 1.05, seg(t, T1E, T2A, sanft)));
// Pullover von "du" als ein geschlossener Pfad in Bildpunkten (für T8)
const pulliPfad = (k: Kam) => {
  const sch = -700, hip = -420;
  const q = (x: number, y: number) => { const p = insBild(k, duL([x, y])); return `${p[0].toFixed(1)} ${p[1].toFixed(1)}`; };
  return `M ${q(-34, sch - 26)} Q ${q(-100, sch - 18)} ${q(-124, sch + 8)} Q ${q(-112, sch + 120)} ${q(-104, sch + 200)} Q ${q(-118, hip - 10)} ${q(-124, hip + 40)} L ${q(124, hip + 40)} Q ${q(118, hip - 10)} ${q(104, sch + 200)} Q ${q(112, sch + 120)} ${q(124, sch + 8)} Q ${q(100, sch - 18)} ${q(34, sch - 26)} Z`;
};
const SofaWelt: React.FC<{f: number; zeichnen?: number; duO?: number; tier?: Partial<TierPose>; kraulen?: number; biss?: number; mimik?: 'zufrieden' | 'liebevoll' | 'kaut' | 'ertappt' | 'ruhig';
  blick?: [number, number]; handy?: boolean; wurst?: number | null; schwein?: Partial<TierPose> | null; schweinO?: number; schweinDx?: number}> =
  ({f, zeichnen = 1, duO = 1, tier = {}, kraulen = 0, biss = 0, mimik = 'zufrieden', blick = [0, 0], handy = true, wurst = 0.15, schwein = null, schweinO = 1, schweinDx = 0}) => {
    const wl = wurstLage(biss);
    return (
      <>
        <Svg><SofaG x={SOFA_X} y={DU[1]} s={SOFA_S} zeichnen={zeichnen} /></Svg>
        {schwein && schweinO > 0 && <Tier x={SCHWEIN8[0] + schweinDx} y={SCHWEIN8[1]} s={SCHWEIN8_S} f={f} art="schwein" o={schweinO} {...schwein} />}
        {duO > 0 && <DuSofa x={DU[0]} y={DU[1]} s={DS} f={f} kraulen={kraulen} biss={biss} mimik={mimik} blick={blick} tier={tier} wurst={false} handy={handy} o={duO} />}
        {duO > 0 && wurst !== null && <Svg o={duO}><BratwurstG x={wl.c[0]} y={wl.c[1]} s={WURST_S} rot={wl.rot} biss={wurst} bissLinks /></Svg>}
      </>
    );
  };

// =====================================================================================================
// S1 HOOK und T1: fertig getippter Satz, Daumen hebt sich von "Tiere", HALT DEINE FRESSE.
// T1: die Kamera zieht aus der Ich-Sicht heraus, das Handy schrumpft in die Hand von "du" auf dem Sofa und dreht das Display weg.
// =====================================================================================================
const F0: Pt = [540, 1030], Z0 = 1.05;
const K0: Kam = umPunkt(F0, F0, Z0);
const zVor = (t: number) => Z0 * mix(1, 1.025, seg(t, 0, T1A, sanft));
const hookKamera = (t: number): Kam => zoomUm(umPunkt(F0, F0, zVor(t)), [540, 720], schlag(t, hit(E.fresse0), 0.04));
// Handy von "du" in der Sofawelt: Mitte und Höhe (Handy-Rechteck -30..30 x -104..16, Drehung -6 Grad in Ruhe)
const HANDY_W: Pt = (() => { const a = (-6 * Math.PI) / 180; const h = duL([-200, -604]); return [h[0] + 44 * Math.sin(-a) * DS, h[1] - 44 * Math.cos(a) * DS]; })();
const SIGMA = (120 * DS) / POV_LINKS.h; // Maßstab der Ich-Sicht, wenn sie genau das Handy von "du" ist
const KH = hookKamera(T1A);
const Z_T1 = (KH.z * HS) / SIGMA; // Weltzoom, bei dem das Handy von "du" so groß ist wie das Ich-Sicht-Handy
const T1_START = insBild(KH, HANDY);
const t1u = (t: number) => seg(t, T1A, T1E, (x) => x);
const t1Kamera = (t: number): Kam => {
  const u = t1u(t);
  const z = mixZ(Z_T1, S2K.z, sanft(u) * 0.35 + 0.65 * aus(u));
  const ziel = insBild(S2K, HANDY_W);
  return umPunkt(HANDY_W, mixP(T1_START, ziel, io(u)), z);
};
const PLAKETTE_H: Box = {x: 120, y: 548, w: 840, h: 334};
const FRESSE_PX = 180, FRESSE_Y = 664;
const FRESSE_BASIS = FRESSE_Y + 0.865 * FRESSE_PX;
const FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 5 * 6;
const BLASE_P: Pt = [600, 420], BLASE_S = 0.56;
const DU_MUND: Pt = duL([4, -784]);
const Hook: React.FC<{t: number; f: number}> = ({t, f}) => {
  const tz = t + LT;
  const inT1 = t >= T1A;
  // Ich-Sicht: vor T1 Hook-Kamera; in T1 eine Kamera, die HANDY genau auf das Handy von "du" legt
  const kw = inT1 ? t1Kamera(t) : null;
  const kPov: Kam = kw ? umPunkt(HANDY, insBild(kw, HANDY_W), (kw.z * SIGMA) / HS) : hookKamera(t);
  const ph = insBild(kPov, HANDY);
  const u = t1u(t);
  const kipp = seg(u, 0.25, 0.7, io); // Display dreht weg
  const dreh = -6 * seg(u, 0, 0.6, io);
  const povO = inT1 ? 1 - seg(u, 0.55, 0.7, (x) => x) : 1;
  // Plakette fliegt mit der Ich-Sicht weg
  const hk: Kam = inT1 ? umPunkt([540, 715], insBild(kPov, [KH.cx + (540 - 540) / KH.z, KH.cy + (715 - 960) / KH.z]), kPov.z / KH.z)
    : zoomUm(RUHE, [540, 720], schlag(t, hit(E.fresse0), 0.04));
  const strich = seg(t, hit(E.fresse0) + 0.05, hit(E.fresse0) + 0.36, aus);
  const weltO = inT1 ? seg(u, 0, 0.3, io) : 0;
  return (
    <AbsoluteFill style={{background: P}}>
      {inT1 && <div style={{opacity: weltO}}>
        <Kamera k={kw!}><SofaWelt f={f} handy={kipp > 0.5} tier={{kopf: 0.4, blick: [0.5, -0.3]}} /></Kamera>
      </div>}
      {povO > 0 && <div style={{position: 'absolute', inset: 0, transformOrigin: `${ph[0]}px ${ph[1]}px`, transform: `rotate(${dreh}deg) scaleX(${Math.max(0.02, Math.abs(Math.cos(Math.PI * kipp)))})`}}>
        <Kamera k={kPov}>
          {kipp < 0.5
            ? <Pov f={f} tz={tz} o={povO}><TikTokEnde tz={tz} offen={1} /></Pov>
            : <Svg o={povO}><rect x={HANDY[0] - 300 * HS} y={HANDY[1] - 620 * HS} width={600 * HS} height={1240 * HS} rx={92 * HS} fill={K} /></Svg>}
        </Kamera>
      </div>}
      {f >= 1 && u < 0.6 && <Kamera k={hk}>
        <div style={{opacity: 1 - seg(u, 0.2, 0.6, (x) => x)}}>
          <div style={{position: 'absolute', left: PLAKETTE_H.x, top: PLAKETTE_H.y, width: PLAKETTE_H.w, height: PLAKETTE_H.h, background: P, borderRadius: 18}} />
          <Zeile y={574}><Wort t={t} a={1 / FPS} size={92}>HALT</Wort><Wort t={t} a={E.fresse0 - 0.16} size={92} last>DEINE</Wort></Zeile>
          <Zeile y={FRESSE_Y}><Wort t={t} a={hit(E.fresse0)} size={FRESSE_PX} ls={-6} last>FRESSE</Wort></Zeile>
          <Rot d={rotStrichPfad({x: 540 - FRESSE_W / 2, y: FRESSE_BASIS + 4, w: FRESSE_W, h: 36}, 'hk', 0.03)} p={strich} size={18} seed="hk" />
        </div>
      </Kamera>}
      {inT1 && <Blase t={t} k={kw!} />}
    </AbsoluteFill>
  );
};
// Ausredeblase "ICH LIEBE TIERE.": fliegt in T1 aus dem Handy, steht über "du", zieht sich in T2 zurück
const Blase: React.FC<{t: number; k: Kam}> = ({t, k}) => {
  const a = T1A + 0.2;
  if (t < a || t > T2A + 0.3) return null;
  const vonHandy = insBild(k, HANDY_W);
  const flug = seg(t, a, a + 0.36, io);
  const p = mixP(vonHandy, BLASE_P, flug);
  const s = BLASE_S * mix(0.15, 1, flug) * (t < a + 0.36 ? 1 : 1) * (1 - seg(t, T2A, T2A + 0.25, ein));
  if (s <= 0.01) return null;
  const mund = insBild(k, DU_MUND);
  const d = Math.hypot(mund[0] - p[0], mund[1] - p[1]), L = Math.min(d, 260);
  const sp: Pt = d < 1 ? mund : [p[0] + ((mund[0] - p[0]) / d) * L, p[1] + ((mund[1] - p[1]) / d) * L];
  return <Ausredeblase x={p[0]} y={p[1]} s={s} text={'ICH LIEBE\nTIERE.'} spitze={sp} />;
};

// =====================================================================================================
// S2 SOFA (T1E bis T2A) und T2: Wurst steigt aus der Hand und wird zum Schwein, Bello gleitet nach links.
// =====================================================================================================
const s2Pose = (t: number) => {
  const kopf = mix(0.4, 1, seg(t, HUND1 - 0.05, HUND1 + 0.3, io));
  const kraulen = seg(t, SCHOSS1 - 0.1, SCHOSS1 + 0.2, io) * (1 - seg(t, WURST1 - 0.2, WURST1 + 0.1, io));
  const biss = seg(t, BISS1[0], BISS1[1], (x) => x);
  const blick: [number, number] = t > WURST1 - 0.3 ? [0.9, -0.9] : [0.5, -0.3];
  const wurst = biss >= 0.47 ? 0.3 : 0.16;
  return {kopf, kraulen, biss, blick, wurst, schwing: 14 * Math.exp(-3 * Math.max(0, t - HUND1)) * Math.sin(12 * Math.max(0, t - HUND1)) + 10 * Math.exp(-3 * Math.max(0, t - SCHOSS1)) * Math.sin(12 * Math.max(0, t - SCHOSS1)) * (t > SCHOSS1 ? 1 : 0)};
};
const Sofaszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = s2Kamera(t);
  const ps = s2Pose(t);
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}><SofaWelt f={f} kraulen={ps.kraulen} biss={ps.biss} blick={[0.3, 0.4]} mimik={ps.kraulen > 0.3 ? 'liebevoll' : 'zufrieden'} wurst={ps.wurst}
        tier={{kopf: ps.kopf, blick: ps.blick, schwing: ps.schwing, wedeln: seg(t, HUND1, HUND1 + 0.3, io)}} /></Kamera>
      <Blase t={t} k={k} />
    </AbsoluteFill>
  );
};
// Schwein-Umriss des Zeichners, um seine Mitte gelegt (Morph-Ziel der Wurst)
const SU_MITTE: Pt = [-10, -215];
const SCHWEIN_ZIEL = verschiebe(tierUmriss('schwein'), -SU_MITTE[0], -SU_MITTE[1]);
const Morph: React.FC<{t: number; f: number}> = ({t, f}) => {
  const u = seg(t, T2A, T2E, (x) => x);
  const kS2 = s2Kamera(T2A);
  const wl = wurstLage(1); // Hand nach dem Biss wieder unten
  const start = insBild(kS2, wl.c);
  const ende: Pt = [SCHWEIN[0] + SU_MITTE[0] * TS, SCHWEIN[1] + SU_MITTE[1] * TS];
  const m = seg(u, 0.12, 1, io);
  const hoch = Math.sin(Math.PI * seg(u, 0, 1, (x) => x)) * -120;
  const pos: Pt = [mix(start[0], ende[0], seg(u, 0, 1, io)), mix(start[1], ende[1], seg(u, 0, 1, io)) + hoch];
  const sc = mixZ(WURST_S * kS2.z, TS, seg(u, 0, 1, io));
  const sofaWeg = seg(u, 0, 0.7, io);
  // Bello: liegt auf dem Schoß, wird zum sitzenden Bello links
  const schoss = insBild(kS2, duL([DU_SOFA.schoss[0], DU_SOFA.schoss[1] + 40]));
  const bu = seg(u, 0.2, 1, io);
  const belloAt: Pt = mixP([schoss[0] - 20, schoss[1] + 160], BELLO, bu);
  const fertig = u >= 1;
  return (
    <AbsoluteFill style={{background: P}}>
      {sofaWeg < 1 && <Kamera k={kS2}><SofaWelt f={f} zeichnen={1 - sofaWeg} duO={1 - seg(u, 0, 0.55, io)} wurst={null} tier={{kopf: 1, blick: [0.9, -0.9]}} mimik="kaut" /></Kamera>}
      <Blase t={t} k={kS2} />
      <ZweiTiere f={f} belloAt={belloAt} belloO={seg(u, 0.3, 0.75, io)} schweinO={seg(u, 0.85, 1, (x) => x)} />
      {!fertig && <Svg o={1 - seg(u, 0.9, 1, (x) => x)}>
        {m < 0.79
          ? <BratwurstG x={pos[0]} y={pos[1]} s={sc} rot={wl.rot} biss={m > 0 ? 0 : 0.3} bissLinks morph={m} ziel={SCHWEIN_ZIEL} />
          : <g transform={`translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)}) scale(${sc}) rotate(${(wl.rot * (1 - m)).toFixed(2)})`}>
            <path d={strichMorph(BRATWURST_UMRISS, SCHWEIN_ZIEL, io(m), 180)} fill={P} />
            <Ink d={strichMorph(BRATWURST_UMRISS, SCHWEIN_ZIEL, io(m), 180)} size={6 / sc * TS} color={K} seed="bw" />
          </g>}
      </Svg>}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S3 GLEICHE ZEICHNUNG (T2E bis T3) und T3: Speiseglocke fällt über das Schwein, Bello zieht sich zurück (Wischmaske von oben),
// das Labor breitet sich als Kreis von der Glocke aus (Maske, keine Deckkraft), die Kamera zieht zurück.
// S4 LABOR in eigenen Koordinaten (Ruhelage = Bild), mit der Weltkamera über die Glocke verbunden.
// =====================================================================================================
const s3Pose = (t: number): Partial<TierPose> => {
  const neig = 12 * bump(t, NIE2 - 0.05, 0.7);
  const zucken = bump(t, hit(SCHMERZ3), 0.45);
  const angst = seg(t, ANGST3 - 0.05, ANGST3 + 0.15, io);
  return {neig, zucken, angst};
};
const L_BODEN = 1560, L_S = 0.92;
const VP: Pt = [250, L_BODEN], FO: Pt = [872, L_BODEN];
const TISCH_Y = L_BODEN - 480 * L_S; // Tischhöhe der Versuchsperson (tischY -480)
const B4: Pt = [548, TISCH_Y], GL4 = 0.72; // Glocke im Labor
const B3: Pt = [SCHWEIN[0] + 4, SCHWEIN[1]], GL3 = 1.7; // Glocke über dem Schwein
const MG = GL3 / GL4;
const k4aus = (kw: Kam): Kam => ({cx: B4[0] + (kw.cx - B3[0]) / MG, cy: B4[1] + (kw.cy - B3[1]) / MG, z: kw.z * MG});
const KW4: Kam = {cx: B3[0] + (540 - B4[0]) * MG, cy: B3[1] + (960 - B4[1]) * MG, z: 1 / MG};
const t3Kamera = (t: number): Kam => kamMix(RUHE, KW4, seg(t, T3L, T3E, io));
const glockeFall = (t: number) => {
  const u = cl((t - T3A) / (T3L - T3A));
  const fall = (1 - u * u) * 900;
  const prall = t > T3L ? 10 * Math.exp(-14 * (t - T3L)) * Math.abs(Math.sin(22 * (t - T3L))) : 0;
  return fall + prall;
};
const BLASE4: Pt = [560, 470];
const forscherinMund: Pt = [FO[0] - 40, L_BODEN - 905 * L_S];
const Glocke4: React.FC<{t: number}> = ({t}) => {
  const deckel = 16 * bump(t, hit(FLEISCH4), 0.3);
  const fall = t < T3L + 0.4 ? glockeFall(t) / MG : 0;
  return <Svg><SpeiseglockeG x={B4[0]} y={B4[1] - fall} s={GL4} teller={false} deckel={deckel} /></Svg>;
};
const LaborWelt: React.FC<{t: number; f: number; tisch: number; blatt?: number}> = ({t, f, tisch, blatt = 0}) => (
  <>
    <Svg><LabortischG x={B4[0] - 10} y={TISCH_Y} breite={720} hoehe={L_BODEN - TISCH_Y} zeichnen={tisch} /></Svg>
    <Versuchsperson x={VP[0]} y={VP[1]} s={L_S} f={f} aufsetzen={seg(t, GLEICH4, GLEICH4 + 0.5, (x) => x)} blick={t > GLEICH4 ? [1, 0.6] : [0.6, 0.4]} />
    <Forscherin x={FO[0]} y={FO[1]} s={L_S} f={f} spricht={t > GLEICH4 - 0.05 && t < E.z5 - 0.25 ? 1 : 0} blattHin={blatt} />
  </>
);
const Tierszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const fallend = t >= T3A;
  const kw = fallend ? t3Kamera(t) : RUHE;
  const pose = s3Pose(t);
  const metzger = seg(t, hit(SCHWEIN2) + 0.05, hit(SCHWEIN2) + 0.6, (x) => x);
  const zeigeSchwein = !fallend || t < T3L + 1 / FPS;
  // Bello zieht sich von oben nach unten zurück (Maske in Weltkoordinaten)
  const wischY = mix(BELLO[1] - 520, BELLO[1] + 10, seg(t, T3A + 0.04, T3L - 0.02, io));
  const k4 = k4aus(kw);
  const glockeMitte = insBild(k4, [B4[0], B4[1] - 110 * GL4]);
  const r = mix(GLOCKE.breite * GL4 * 0.5 * k4.z, 1700, seg(t, T3L, T3E + 0.06, ein));
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={kw}>
        <div style={{position: 'absolute', inset: 0, clipPath: fallend ? `polygon(-5000px ${wischY.toFixed(1)}px, 5000px ${wischY.toFixed(1)}px, 5000px 5000px, -5000px 5000px)` : undefined}}>
          {wischY < BELLO[1] + 5 && <Tier x={BELLO[0]} y={BELLO[1]} s={TS} f={f} art="hund" schild="Bello" {...pose} blick={[0.4, 0]} />}
        </div>
        {zeigeSchwein && <Tier x={SCHWEIN[0]} y={SCHWEIN[1]} s={TS} f={f} art="schwein" {...pose} metzger={metzger} />}
      </Kamera>
      {t >= T3L && <AbsoluteFill style={{clipPath: `circle(${r.toFixed(1)}px at ${glockeMitte[0].toFixed(1)}px ${glockeMitte[1].toFixed(1)}px)`}}>
        <Kamera k={k4}><LaborWelt t={t} f={f} tisch={seg(t, T3L, T3E, io)} /></Kamera>
      </AbsoluteFill>}
      {fallend && <Kamera k={k4}><Glocke4 t={t} /></Kamera>}
    </AbsoluteFill>
  );
};
const blattHin = (t: number) => seg(t, BLATT[0], BLATT[1], (x) => x);
const BLATT4 = forscherinBlatt(FO[0], FO[1], L_S, 1);
const FB_S0 = 0.075; // Fragebogen so groß wie das Blatt auf dem Tisch
// T4: das Blatt hebt sich vom Tisch und kommt auf die Kamera zu, bis es das Bild ist (eine Fahrt, 0,5 s, ohne Unschärfe).
// Der Fragebogen liegt auf einem Papierbogen in Bildgröße, darum bleibt am Ende genau S5 stehen; der Tisch wird nie zum Balken.
const Laborszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const tz = t < T4A ? 0 : seg(t, T4A, T4E, (x) => x);
  const blattP: Pt = [BLATT4.x, BLATT4.y - 4];
  const k = zoomUm(RUHE, blattP, mixZ(1, 1.4, io(tz)));
  const bs = insBild(k, blattP);
  const u = io(tz);
  const sc = mixZ(FB_S0 * k.z, 1, u);
  const pos = mixP(bs, [540, 930], u);
  const blase = 0.6 * pop(t, hit(GLEICH4)) * (1 - seg(t, T4A - 0.16, T4A + 0.06, ein));
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}><LaborWelt t={t} f={f} tisch={1} blatt={blattHin(t)} /><Glocke4 t={t} /></Kamera>
      {blase > 0.01 && <Ausredeblase x={BLASE4[0]} y={BLASE4[1]} s={blase} text={'GLEICH GIBT\nES FLEISCH.'} spitze={forscherinMund} />}
      {tz <= 0 && <Quelle text="Bastian u. a. 2012" y={1580} />}
      {tz > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: P, transformOrigin: '540px 930px',
        transform: `translate(${(pos[0] - 540).toFixed(2)}px, ${(pos[1] - 930).toFixed(2)}px) scale(${sc.toFixed(4)})`}}>
        <Svg><FragebogenG apfelEin={0} fleischEin={0} /></Svg>
        <Tier x={KUH[0]} y={KUH[1]} s={KUH_S} f={f} art="kuh" />
      </div>}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S5 FRAGEBOGEN (T4E bis T5) und S6 KOPF in einer Welt: Fragebogen bei (540, 930), "du" im Profil rechts daneben.
// =====================================================================================================
const KUH: Pt = [335, 1086], KUH_S = 0.78;
const DPX = 1700, DP: Pt = [DPX + 430 - 540, 1460], DP_S = 1.125;
const BUESTE_Y = 1220; // gerade Unterkante der Büste, darunter Papier (Untertitel frei)
const FENSTER: Pt = [DP[0] + (DU_PROFIL.fenster.x + DU_PROFIL.fenster.w / 2) * DP_S, DP[1] + (DU_PROFIL.fenster.y + DU_PROFIL.fenster.h / 2) * DP_S];
const KUH_IM_KOPF: Pt = [FENSTER[0] - 6 * DP_S, FENSTER[1] + 62 * DP_S], KUH_IM_KOPF_S = 0.22 * DP_S;
const S6K: Kam = {cx: DPX, cy: 960, z: 1};
const APFEL = 5.6, FLEISCH_TIEF = 4.1;
const regler = (t: number) => ({
  apfelEin: seg(t, WER6, WER6 + 0.3, io),
  fleischEin: seg(t, FLEISCH6 - 0.1, FLEISCH6 + 0.2, io),
  fleisch: mix(APFEL, FLEISCH_TIEF, seg(t, PLOETZ6, PLOETZ6 + 0.45, io)),
});
const kuhDuenn = (t: number) => 0.5 * seg(t, PLOETZ6, PLOETZ6 + 0.45, io) + 0.5 * seg(t, MACHT7 + 0.1, MACHT7 + 0.55, io);
const s5Kamera = (t: number): Kam => zoomUm(RUHE, [720, 820], mix(1, 1.06, seg(t, T4E, T5A, sanft)));
const kopfKamera = (t: number): Kam => {
  if (t < T5A) return s5Kamera(t);
  if (t < T6A) return kamMix(s5Kamera(T5A), S6K, seg(t, T5A, T5E, io));
  return S6K;
};
const Kopfszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = kopfKamera(t);
  const r = regler(t);
  const fl = t >= T5A ? seg(t, T5A, T5E, io) : 0; // Flug der Kuh
  const kuhAt = mixP(KUH, KUH_IM_KOPF, fl);
  const kuhS = mixZ(KUH_S, KUH_IM_KOPF_S, fl);
  const kuhBlink = t > FUEHLT5 && t < FUEHLT5 + 0.16 ? 1 : 0;
  const luecke = fragebogenLuecke(APFEL, r.fleisch);
  const schraff = seg(t, hit(WENIGER6), hit(WENIGER6) + 0.36, aus);
  const imKopf = t >= T5E;
  const wisch = seg(t, MACHT7, MACHT7 + 0.62, (x) => x);
  const radO = seg(t, MACHT7 - 0.15, MACHT7, io) * (1 - seg(t, MACHT7 + 0.62, MACHT7 + 0.8, io));
  const biss = seg(t, SCHMECKT7 - 0.4, SCHMECKT7 + 0.55, (x) => x);
  const duenn = kuhDuenn(t);
  const t6 = t >= T6A ? seg(t, T6A, T6E, (x) => x) : 0;
  const kuhPose: Partial<TierPose> = {ausduennen: duenn, zu: kuhBlink};
  // Auge der Kuh im Kopf (Radierer-Spitze), am Standbild gemessen
  const auge: Pt = [KUH_IM_KOPF[0] + 150 * KUH_IM_KOPF_S, KUH_IM_KOPF[1] - 392 * KUH_IM_KOPF_S];
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}>
        <Svg>
          <FragebogenG apfel={APFEL} fleisch={r.fleisch} apfelEin={r.apfelEin} fleischEin={r.fleischEin} />
          {schraff > 0 && <g>
            <clipPath id="fbl"><rect x={luecke.x - 10} y={luecke.y} width={luecke.w + 20} height={luecke.h * schraff + 2} /></clipPath>
            <g clipPath="url(#fbl)"><Schraffur box={luecke} abstand={12} c={R} w={5} /></g>
            <Ink d={`M ${luecke.x} ${luecke.y} L ${luecke.x + luecke.w} ${luecke.y} L ${luecke.x + luecke.w} ${luecke.y + luecke.h} L ${luecke.x} ${luecke.y + luecke.h} Z`} p={schraff} size={7} color={R} seed="fl" />
          </g>}
        </Svg>
        {t >= T5A - 0.4 && <div style={{position: 'absolute', inset: 0, clipPath: `polygon(-5000px -5000px, 9000px -5000px, 9000px ${BUESTE_Y}px, -5000px ${BUESTE_Y}px)`}}>
          <DuProfil x={DP[0]} y={DP[1]} s={DP_S} f={f} biss={biss} mimik={t > MACHT7 ? 'zufrieden' : 'neutral'} fensterAuf={seg(t, T5A + 0.2, T5E, io)}
            fenster={imKopf && t6 < 0.3 ? <g transform="translate(-6 62) scale(0.22)"><TierG art="kuh" f={f} {...kuhPose} /></g> : undefined} />
        </div>}
        {!imKopf && <Tier x={kuhAt[0]} y={kuhAt[1]} s={kuhS} f={f} art="kuh" {...kuhPose} />}
        {imKopf && radO > 0 && t6 <= 0 && <Svg o={radO}><RadiererG x={auge[0]} y={auge[1]} s={0.55} wisch={wisch} kruemel={seg(t, MACHT7 + 0.2, MACHT7 + 0.6, io)} /></Svg>}
      </Kamera>
      {t >= hit(DUMM7) && <Zeile y={300}><Wort t={t} a={hit(DUMM7)} size={230} ls={-8} last>DUMM</Wort></Zeile>}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// T6 + S7 ZAHL: der Kopf schrumpft in das Fenster, das Piktogramm springt heraus und kopiert sich in Wellen über Deutschland.
// Zeile 9: die ganze Karte schrumpft als Formschnitt in das Zählwerk, Rot läuft aus dem Zählwerk.
// =====================================================================================================
const KA = 30, KPIK = 0.62; // lichtes Raster: Abstand 30, Piktogramm 20 px
const KI = karteInfo(DKARTE.x, DKARTE.y, DKARTE.hoehe, KA);
const KMITTE: Pt = [KI.box.x + KI.box.w / 2, KI.box.y + KI.box.h / 2];
const ERSTE = KI.zellen.reduce((b, z) => ((z.reihe / z.reihen) * 0.85 + z.q * 0.12 < (b.reihe / b.reihen) * 0.85 + b.q * 0.12 ? z : b), KI.zellen[0]);
const ZW: Pt = [540, 700], ZW_S = 196, ZW_GAP = 40;
const anteil = (t: number) => seg(t, T6A + 0.36, FUENF8 + 0.5, (x) => Math.pow(cl(x), 0.85));
// echte Rate: 123.000 am Tag = 1,42 pro Sekunde. Jede Stufe rollt in 0,1 s weiter (die Ziffer steht sonst ruhig).
const stufen = (dt: number) => {
  const p = 1 / 1.42, n = Math.floor(Math.max(0, dt) / p);
  return n + io(cl((dt - n * p - (p - 0.1)) / 0.1));
};
const SCHRUMPF = [Z9, Z9 + 0.5];
const ZAEHL_AB = Z9 + 0.4;
const zaehler = (t: number) => {
  if (t < HZT9) return 120000 * Math.pow(seg(t, ZAEHL_AB, hit(HZT9), (x) => x), 1.6);
  return 120000 + stufen(t - HZT9); // über 120.000: zählt leise weiter, auch über "jeden Tag" hinaus
};
const s7Kamera = (t: number): Kam => zoomUm(RUHE, [540, 700], t < T6E ? mixZ(1.6, 1.07, io(seg(t, T6A, T6E, (x) => x))) : mix(1.07, 1, seg(t, T6E, Z9, sanft)));
const FENSTER_BILD = insBild(S6K, FENSTER);
const RotText: React.FC<{t: number}> = ({t}) => {
  const z = zaehler(t);
  const kal = seg(t, JEDEN9 - 0.05, JEDEN9 + 0.6, (x) => x);
  const jeden = knall(t, hit(JEDEN9));
  return (
    <>
      <ZaehlerMitPunkt wert={z} farbe={P} s={1} />
      <div style={{position: 'absolute', left: 100, top: ZW[1] + 130, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 104, letterSpacing: -3, lineHeight: 1, color: P, opacity: jeden.o, transform: `scale(${jeden.s})`}}>JEDEN TAG</div>
      {t >= JEDEN9 - 0.1 && <Svg o={jeden.o}><KalenderblattG x={540} y={1100} s={0.62} abreissen={kal} farbe="papier" /></Svg>}
    </>
  );
};
const Zahlszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const t6 = seg(t, T6A, T6E, (x) => x);
  const k = s7Kamera(t);
  const vonKopf = FENSTER_BILD;
  const ziel = insBild(k, [ERSTE.x, ERSTE.y]);
  const pu = seg(t6, 0.35, 1, io);
  const pk = mixP(vonKopf, ziel, pu);
  const pkS = mixZ(6, (KA / 22) * KPIK * k.z, pu);
  const kopfS = mixZ(1, 0.03, io(seg(t6, 0, 0.5, (x) => x)));
  const schrumpf = seg(t, SCHRUMPF[0], SCHRUMPF[1], io);
  const ks = mixZ(1, 0.03, schrumpf);
  const flut = seg(t, hit(HZT9), hit(HZT9) + 0.32, io);
  const zwO = pop(t, SCHRUMPF[1] - 0.14);
  const karteZu = `translate(${(mix(0, ZW[0] - 540, schrumpf)).toFixed(1)}px, ${(mix(0, ZW[1] - 700, schrumpf)).toFixed(1)}px) scale(${ks.toFixed(4)})`;
  return (
    <AbsoluteFill style={{background: P}}>
      {t < T6A + 0.5 * (T6E - T6A) && <div style={{position: 'absolute', inset: 0, transformOrigin: `${FENSTER_BILD[0]}px ${FENSTER_BILD[1]}px`, transform: `scale(${kopfS})`}}><Kopfszene t={t} f={f} /></div>}
      {schrumpf < 1 && <div style={{position: 'absolute', inset: 0, transformOrigin: `540px 700px`, transform: karteZu}}>
        <Kamera k={k}>
          <Svg><DeutschlandKarteG abstand={KA} pikto={KPIK} anteil={anteil(t)} leer={seg(t, GESCHL8, GESCHL8 + 0.8, (x) => x)} umriss={seg(t, T6A + 0.18, T6A + 0.55, io)} /></Svg>
        </Kamera>
        {t >= hit(FUENF8) && <>
          <Zeile y={1078}><Wort t={t} a={hit(FUENF8)} size={150} ls={-5} last>45 MIO.</Wort></Zeile>
          <Quelle text="Destatis 2025" y={1446} />
        </>}
      </div>}
      {t < T6E && t6 > 0.3 && <Svg><path d={SCHWEIN_PIKTO} transform={`translate(${pk[0].toFixed(1)} ${pk[1].toFixed(1)}) scale(${pkS.toFixed(3)})`} fill={K} /></Svg>}
      {zwO > 0 && flut < 1 && <ZaehlerMitPunkt wert={zaehler(t)} farbe={K} s={zwO} />}
      {flut > 0 && <AbsoluteFill style={{clipPath: flut < 1 ? `circle(${mix(0, 1300, flut).toFixed(1)}px at ${ZW[0]}px ${ZW[1]}px)` : undefined, background: R}}><RotText t={t} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
// Zählwerk "120.000" ohne Gehäuse: führende Nullen bleiben leer, der Punkt erscheint ab 1.000. Jede Ziffer rollt wie eine Walze.
const ZaehlerMitPunkt: React.FC<{wert: number; farbe: string; s: number}> = ({wert, farbe, s}) => {
  const zw = 0.62 * ZW_S, zh = 0.92 * ZW_S;
  const x0 = ZW[0] - 3 * zw - ZW_GAP / 2;
  const spalten = [5, 4, 3, 2, 1, 0].map((p, i) => {
    const q = wert / Math.pow(10, p);
    const ziffer = ((Math.floor(q) % 10) + 10) % 10;
    const rest = wert - Math.floor(wert / Math.pow(10, p)) * Math.pow(10, p);
    const frac = p === 0 ? wert - Math.floor(wert) : rest >= Math.pow(10, p) - 1 ? wert - Math.floor(wert) : 0;
    const leer = p > 0 && Math.ceil(wert - 1e-6) < Math.pow(10, p) && !(frac > 0 && Math.floor(wert) + 1 >= Math.pow(10, p));
    return {ziffer, frac, leer, x: x0 + i * zw + (i >= 3 ? ZW_GAP : 0)};
  });
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: `${ZW[0]}px ${ZW[1]}px`}}>
      {spalten.map(({ziffer, frac, leer, x}, i) => leer ? null : (
        <div key={i} style={{position: 'absolute', left: x, top: ZW[1] - zh / 2, width: zw, height: zh, overflow: 'hidden'}}>
          {[0, 1].map((j) => (
            <div key={j} style={{position: 'absolute', left: 0, width: zw, top: (j - frac) * zh, height: zh, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: F.sans, fontWeight: 800, fontSize: ZW_S, lineHeight: 1, color: farbe, letterSpacing: -ZW_S * 0.02}}>{(ziffer + j) % 10}</div>
          ))}
        </div>
      ))}
      {wert >= 1000 && <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}><circle cx={ZW[0]} cy={ZW[1] + zh * 0.36} r={ZW_S * 0.055} fill={farbe} /></svg>}
    </div>
  );
};

// =====================================================================================================
// T8 + S8 NAMEN: Rot (voll deckend) zieht sich als Maske in den Pullover zurück, die Welt kommt außen zum Vorschein,
// Zählwerk und Text werden von der Rotkante abgeschnitten. Zum Schluss öffnet ein Kreis den Pullover (Arme, Bello).
// Seitfahrt auf "Aber nur" zum Schwein mit leerem Schild. T9: Formschnitt Schild -> Profilbild.
// =====================================================================================================
const S8K: Kam = {cx: 470, cy: 980, z: 1.12};
const S8K2: Kam = {cx: 700, cy: 1000, z: 0.87};
const s8Kamera = (t: number): Kam => kamMix(S8K, S8K2, seg(t, ABER10, ABER10 + 0.5, io));
const PULLI8 = pulliPfad(S8K);
const PULLI8_MITTE: Pt = insBild(S8K, duL([0, -560]));
const ROT_KREIS = (() => { const r = 1500, [cx, cy] = ZW; return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`; })();
const flaeche = (d: string) => {
  const pts = (d.match(/-?\d+(\.\d+)?\s-?\d+(\.\d+)?/g) ?? []).map((m) => m.split(/\s/).map(Number));
  return pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
};
const umkehren = (d: string) => {
  const pts = (d.match(/-?\d+(\.\d+)?\s-?\d+(\.\d+)?/g) ?? []).reverse();
  return 'M ' + pts.join(' L ') + ' Z';
};
// Namen-Pointe (wie Paket 34): erst klein DU LIEBST TIERE. (DU rot), dann groß NUR / MIT NAMEN.
const NUR10 = wa('nur', 10), MIT10 = wa('mit', 10), DU10 = wa('du', 10), TIERE10 = E.tiere10;
const NAMEN_PX = Math.min(150, Math.floor(770 / (textBreite('MIT NAMEN.', 100, 800) / 100)));
const NAMEN_Y = 262;
const Pointe: React.FC<{t: number}> = ({t}) => {
  const weg1 = seg(t, ABER10 - 0.04, ABER10 + 0.08, io);
  return (
    <>
      {weg1 < 1 && <Zeile y={430}><Wort t={t} a={hit(DU10)} size={68} c={R} weg={weg1}>DU</Wort><Wort t={t} a={hit(LIEBST10)} size={68} weg={weg1}>LIEBST</Wort><Wort t={t} a={hit(TIERE10)} size={68} weg={weg1} last>TIERE.</Wort></Zeile>}
      {t >= hit(NUR10) && <>
        <Zeile y={NAMEN_Y}><Wort t={t} a={hit(NUR10)} size={NAMEN_PX} ls={-5} last>NUR</Wort></Zeile>
        <Zeile y={NAMEN_Y + NAMEN_PX * 1.02}><Wort t={t} a={hit(MIT10)} size={NAMEN_PX} ls={-5}>MIT</Wort><Wort t={t} a={hit(NAMEN10)} size={NAMEN_PX} ls={-5} last>NAMEN.</Wort></Zeile>
      </>}
    </>
  );
};
const SCHWEIN8_POSE: Partial<TierPose> = {schild: 'leer', schwing: 0, blick: [-0.4, 0]};
const SCHILD8 = (() => { const p = tierSchildPunkt({art: 'schwein', ...SCHWEIN8_POSE} as TierPose, 0); return {x: SCHWEIN8[0] + p.x * SCHWEIN8_S, y: SCHWEIN8[1] + p.y * SCHWEIN8_S, r: p.r * SCHWEIN8_S}; })();
const SchildKreis: React.FC<{p: number}> = ({p}) => (
  <Rot d={rotKreisPfad({x: SCHILD8.x - SCHILD8.r, y: SCHILD8.y - SCHILD8.r, w: 2 * SCHILD8.r, h: 2 * SCHILD8.r}, 'sk', 16)} p={p} size={12} seed="sk" />
);
const s8Pose = (t: number) => {
  const kr = seg(t, LIEBST10 - 0.1, LIEBST10 + 0.25, io) * (1 - seg(t, ABER10 + 0.2, ABER10 + 0.6, io));
  const dt = Math.max(0, t - LIEBST10);
  return {kraulen: kr, schwing: t > LIEBST10 ? 16 * Math.exp(-2.6 * dt) * Math.sin(11 * dt) : 0};
};
const S8Welt: React.FC<{t: number; f: number; zeichnen?: number}> = ({t, f, zeichnen = 1}) => {
  const ps = s8Pose(t);
  return (
    <SofaWelt f={f} zeichnen={zeichnen} kraulen={ps.kraulen} mimik="liebevoll" wurst={0.3}
      tier={{kopf: 0.3, zu: ps.kraulen > 0.5 ? 1 : 0, schwing: ps.schwing, blick: [0.5, -0.3]}} schwein={SCHWEIN8_POSE} />
  );
};
const Namenszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = s8Kamera(t);
  const strich = seg(t, hit(NAMEN10) + 0.08, hit(NAMEN10) + 0.42, aus);
  if (t >= T8E) {
    return (
      <AbsoluteFill style={{background: P}}>
        <Kamera k={k}><S8Welt t={t} f={f} /><SchildKreis p={strich} /></Kamera>
        <Pointe t={t} />
      </AbsoluteFill>
    );
  }
  const zur = seg(t, T8A, T8E, (x) => x);
  let rot = rotZurueckPfad(PULLI8, zur, ROT_KREIS);
  if (flaeche(rot) > 0) rot = umkehren(rot); // Loch gegen den Uhrzeigersinn
  const auf = Math.max(0.01, mix(0, 340, seg(zur, 0.5, 1, io)));
  const [mx, my] = PULLI8_MITTE;
  const kreis = `M ${(mx - auf).toFixed(1)} ${my.toFixed(1)} A ${auf.toFixed(1)} ${auf.toFixed(1)} 0 1 1 ${(mx + auf).toFixed(1)} ${my.toFixed(1)} A ${auf.toFixed(1)} ${auf.toFixed(1)} 0 1 1 ${(mx - auf).toFixed(1)} ${my.toFixed(1)} Z`;
  // Text im Rot wird vom Pullover aus aufgefressen, bevor sich der Pullover öffnet
  const rt = Math.max(0.01, mix(0, 620, seg(zur, 0.3, 0.8, io)));
  const kreisText = `M ${(mx - rt).toFixed(1)} ${my.toFixed(1)} A ${rt.toFixed(1)} ${rt.toFixed(1)} 0 1 1 ${(mx + rt).toFixed(1)} ${my.toFixed(1)} A ${rt.toFixed(1)} ${rt.toFixed(1)} 0 1 1 ${(mx - rt).toFixed(1)} ${my.toFixed(1)} Z`;
  const rahmen = 'M -100 -100 L 1180 -100 L 1180 2020 L -100 2020 Z';
  const rahmenUZ = flaeche(rahmen) > 0 ? rahmen : umkehren(rahmen);
  const weltMaske = `${rahmenUZ} ${rot} ${kreis}`;
  return (
    <AbsoluteFill style={{background: P}}>
      <Svg><path d={rot} fill={R} /></Svg>
      <AbsoluteFill style={{clipPath: `path(nonzero, '${weltMaske}')`}}>
        <AbsoluteFill style={{background: P}} />
        <Kamera k={k}><S8Welt t={t} f={f} zeichnen={seg(zur, 0.15, 1, io)} /></Kamera>
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: `path('${rot}')`}}><AbsoluteFill style={{clipPath: `path(evenodd, '${rahmen} ${kreisText}')`}}><RotText t={t} /></AbsoluteFill></AbsoluteFill>
    </AbsoluteFill>
  );
};
// T9 Formschnitt: Kamera fährt in den Rotkreis um das leere Schild, bis es 150 px Radius hat; im selben Frame liegt dort
// der KanalAvatar der Folgen-Szene, dann fährt die Kamera aus dem Avatar zurück in die Lage der Folgen-Szene bei t 0,45.
const FA: Pt = [FOLGEN_AVATAR.x, FOLGEN_AVATAR.y];
const KN_BILD: Pt = [SO[0] + 358 * KPT * HS, SO[1] + (H_PT - 330 + 22) * KPT * HS];
const K_FOLGEN: Kam = umPunkt(KN_BILD, [690, 900], 1.8); // FolgenSzene ab t 0,45
const AV_BILD = insBild(K_FOLGEN, FA);
const R_FORM = 150;
const Formschnitt: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t < T9M) {
    const u = seg(t, T9A, T9M, ein);
    const k0 = s8Kamera(T9A);
    const s0 = insBild(k0, [SCHILD8.x, SCHILD8.y]);
    const zEnd = R_FORM / SCHILD8.r;
    const k = umPunkt([SCHILD8.x, SCHILD8.y], mixP(s0, AV_BILD, u), mixZ(k0.z, zEnd, u));
    return (
      <AbsoluteFill style={{background: P}}>
        <Kamera k={k}><S8Welt t={t} f={f} /><SchildKreis p={1} /></Kamera>
        <div style={{opacity: 1 - seg(u, 0, 0.5, io)}}><Pointe t={t} /></div>
      </AbsoluteFill>
    );
  }
  const u = seg(t, T9M, T9B, aus);
  const k = umPunkt(FA, AV_BILD, mixZ(R_FORM / FOLGEN_AVATAR.r, 1.8, u));
  return <Kamera k={k} hg={P}><FolgenSzene t={0} f={fAtem(f)} video={VideoBild} beschreibung={BESCHREIBUNG} /></Kamera>;
};

// =====================================================================================================
// S9 FOLGEN + KOMMENTARE + LOOP (T9B bis Ende)
// =====================================================================================================
const folgenT = (t: number) => Math.max(0.45, t - T9B + 0.1); // Folgen-Szene beginnt in ihrer Zoomlage
const KOMM_A = T9B + FOLGEN_DAUER - 0.1;
const FELD0 = imBild(tiktokFeldBox(SC.w, SC.h, 1, false, ''));
const HOCH = 130;
const KREIS_T = hit(E.ja11);
const endKamera = (t: number): Kam => {
  const hoch = HOCH * seg(t, KOMM_A, KOMM_A + 0.4, io);
  return kamMix({cx: 540, cy: 960 + hoch, z: 1}, K0, seg(t, FELD_TIPP - 0.5, LT, io));
};
const Ende: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t < KOMM_A) return <FolgenSzene t={folgenT(t)} f={fAtem(f)} video={VideoBild} beschreibung={BESCHREIBUNG} />;
  const k = endKamera(t);
  const offen = seg(t, KOMM_A, KOMM_A + 0.36, aus);
  const kreis = seg(t, KREIS_T, KREIS_T + 0.45, aus);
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
  if (t < T1E) return <Hook t={t} f={f} />;
  if (t < T2A) return <Sofaszene t={t} f={f} />;
  if (t < T2E) return <Morph t={t} f={f} />;
  if (t < T3E) return <Tierszene t={t} f={f} />;
  if (t < T4E) return <Laborszene t={t} f={f} />;
  if (t < T6A) return <Kopfszene t={t} f={f} />;
  if (t < T8A) return <Zahlszene t={t} f={f} />;
  if (t < T9A) return <Namenszene t={t} f={f} />;
  if (t < T9B) return <Formschnitt t={t} f={f} />;
  return <Ende t={t} f={f} />;
};

// ---------- Untertitel nach CI 2.0: y 1250 bis 1420, x 100 bis 880, Inter Tight 600, gesprochenes Wort Tusche, kommende Grau ----------
type Wd = (typeof WORDS)[number];
const NO_CAP = new Set([0, 9, 10]); // 10: Pointe steht groß im Bild (wie Zeile 4 in Paket 34)
const PLAKETTE = new Set([11, 12]); // Ich-Sicht: Papierplakette über dem Display
const EINZEILIG = new Set([11, 12]);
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
const LINES = [...new Set(WORDS.map((w) => w.line))];
const SCHMAL = new Set([11]); // Folgen-Szene: Plakette nur x 100 bis 640, die Symbolspalte der App bleibt frei
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : chunk(WORDS.filter((w) => w.line === li), SCHMAL.has(li) ? 16 : EINZEILIG.has(li) ? 24 : 40).map((ws) => ({li, ws}))));
const ZEILE_BIS: Record<number, number> = {12: LT - 0.25};
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => c.ws[0].start - 0.08;
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1];
  const weiter = next && next.li === c.li;
  const ende = Math.min(c.ws[c.ws.length - 1].end + 0.32, ZEILE_BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const plakette = PLAKETTE.has(c.li);
  const o = plakette ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  return (
    <div style={{position: 'absolute', left: 100, width: SCHMAL.has(c.li) ? 540 : 780, top: 1250, height: 170, display: 'flex', justifyContent: 'center', alignItems: EINZEILIG.has(c.li) ? 'flex-start' : 'center', opacity: o}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 14px', maxWidth: 780,
        padding: plakette ? '12px 26px' : '10px 24px', boxSizing: 'border-box', background: P, borderRadius: 18}}>
        {c.ws.map((w, k) => (
          <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? K : G}}>{w.text}</span>
        ))}
      </div>
    </div>
  );
};

export const Tiere35: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const blur = BLUR.find(([a, b]) => t >= a && t < b);
  const [dx, dy] = drift(Math.min(f, LOOP), LOOP);
  return (
    <AbsoluteFill style={{background: P}}>
      <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(1.01)`}}>
        <Unschaerfe an={!!blur} samples={blur?.[2]}><Welt /></Unschaerfe>
      </AbsoluteFill>
      <Untertitel t={t} />
      {/* Papierstruktur, fest, 6 % */}
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.06, mixBlendMode: 'multiply'}}>
        <svg width={1080} height={1920}><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#papier)" /></svg>
      </AbsoluteFill>
      {!tl.platzhalter && <Audio src={staticFile('ep-tiere/mix.wav')} />}
    </AbsoluteFill>
  );
};
void FOLGEN_TON; void GLOCKE; void FRAGEBOGEN; void SchildScheibe; void mitte; void tiktokVideoBox; void KUH5; void BLASE_S;
