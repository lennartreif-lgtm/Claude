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
  RadiererG, DeutschlandKarteG, DKARTE, karteInfo, SCHWEIN_PIKTO, KalenderblattG, RotFlutPulli, FOLGEN_AVATAR, SchildScheibe,
} from './components/TiereWelt';
import {
  Kam, Pt, RUHE, Kamera, Unschaerfe, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag,
  umPunkt, insBild, zoomUm, drift,
} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
const E = tl.ev as Record<string, number>;
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
export const TIERE_FRAMES = Math.round(tl.duration * 30);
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
const BLATT = [12.5, 13.0];
const T4A = fr(E.z5 - 0.1), T4E = T4A + 13 / FPS; // Zoom ins Blatt
const KUH5 = E.kuh5, FUEHLT5 = wa('fühlt', 5);
const WER6 = E.z6, FLEISCH6 = E.fleisch6, PLOETZ6 = wa('plötzlich', 6), WENIGER6 = E.weniger6;
const T5A = fr(E.z7 - 0.2), T5E = T5A + 14 / FPS; // Kuh gleitet in den Kopf
const MACHT7 = wa('macht', 7), DUMM7 = E.dumm7, SCHMECKT7 = E.schmeckt7;
const T6A = fr(E.z8 - 0.18), T6E = T6A + 14 / FPS; // Vervielfachung
const FUENF8 = wa('fünfundvierzig', 8), GESCHL8 = E.geschlachtet8;
const Z9 = E.z9, HZT9 = E.hundertzwanzigtausend9, JEDEN9 = wa('jeden', 9), TAG9 = E.tag9;
const T8A = fr(29.0), T8E = T8A + 13 / FPS; // Rot zieht sich in den Pullover
const LIEBST10 = E.liebst10, ABER10 = E.aber10, NAMEN10 = E.namen10;
const T9A = fr(E.z11 - 0.44), T9B = fr(E.z11); // Schild wird Profilbild
const BLUR: [number, number, number][] = [[T1A + 1 / FPS, T1E - 2 / FPS, 8], [T4A + 2 / FPS, T4E - 1 / FPS, 8]];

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
const VK: Kam = {cx: 535, cy: 960, z: 1.18};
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
// Wurst in der Hand (Illustrator-Wurst, folgt der Hand des Zeichners): Mitte 93 vor dem Griff entlang der Wurstachse
const WURST_S = (186 / 230) * 1.2 * DS;
const wurstLage = (biss: number) => {
  const w = duSofaWurst(biss);
  const a = (w.rot * Math.PI) / 180;
  const g = duL([w.x, w.y]);
  const c: Pt = [g[0] + Math.cos(a) * 93 * 1.2 * DS, g[1] + Math.sin(a) * 93 * 1.2 * DS];
  return {c, rot: w.rot};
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
  ({f, zeichnen = 1, duO = 1, tier = {}, kraulen = 0, biss = 0, mimik = 'zufrieden', blick = [0, 0], handy = true, wurst = 0.22, schwein = null, schweinO = 1, schweinDx = 0}) => {
    const wl = wurstLage(biss);
    return (
      <>
        <Svg><SofaG x={SOFA_X} y={DU[1]} s={SOFA_S} zeichnen={zeichnen} /></Svg>
        {schwein && schweinO > 0 && <Tier x={SCHWEIN8[0] + schweinDx} y={SCHWEIN8[1]} s={SCHWEIN8_S} f={f} art="schwein" o={schweinO} {...schwein} />}
        {duO > 0 && <DuSofa x={DU[0]} y={DU[1]} s={DS} f={f} kraulen={kraulen} biss={biss} mimik={mimik} blick={blick} tier={tier} wurst={false} handy={handy} o={duO} />}
        {duO > 0 && wurst !== null && <Svg o={duO}><BratwurstG x={wl.c[0]} y={wl.c[1]} s={WURST_S} rot={wl.rot} biss={wurst} /></Svg>}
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
  const wurst = biss >= 0.47 ? 0.48 : 0.22;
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
          ? <BratwurstG x={pos[0]} y={pos[1]} s={sc} rot={wl.rot} biss={m > 0 ? 0 : 0.48} morph={m} ziel={SCHWEIN_ZIEL} />
          : <g transform={`translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)}) scale(${sc}) rotate(${(wl.rot * (1 - m)).toFixed(2)})`}>
            <path d={strichMorph(BRATWURST_UMRISS, SCHWEIN_ZIEL, io(m), 180)} fill={P} />
            <Ink d={strichMorph(BRATWURST_UMRISS, SCHWEIN_ZIEL, io(m), 180)} size={6 / sc * TS} color={K} seed="bw" />
          </g>}
      </Svg>}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S3 GLEICHE ZEICHNUNG (T2E bis T3) und T3: Speiseglocke fällt über das Schwein, Kamera zieht ins Labor zurück.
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
const KW4: Kam = {cx: B3[0] + (540 - B4[0]) * MG, cy: B3[1] + (960 - B4[1]) * MG, z: 1 / MG}; // Weltkamera, wenn das Labor ruht
const t3Kamera = (t: number): Kam => kamMix(RUHE, KW4, seg(t, T3L, T3E, io));
const glockeFall = (t: number) => {
  // Fall mit Erdbeschleunigung, kleiner Rückprall, Weg in Labor-Einheiten
  const u = cl((t - T3A) / (T3L - T3A));
  const fall = (1 - u * u) * 900;
  const prall = t > T3L ? 10 * Math.exp(-14 * (t - T3L)) * Math.abs(Math.sin(22 * (t - T3L))) : 0;
  return fall + prall;
};
const BLASE4: Pt = [560, 470];
const forscherinMund: Pt = [FO[0] - 40, L_BODEN - 905 * L_S];
const LaborWelt: React.FC<{t: number; f: number; ein: number; tisch: number; blatt?: number}> = ({t, f, ein: e, tisch, blatt = 0}) => {
  const deckel = 16 * bump(t, hit(FLEISCH4), 0.3);
  const fall = t < T3L + 0.4 ? glockeFall(t) / MG : 0;
  return (
    <>
      <Svg><LabortischG x={B4[0] - 10} y={TISCH_Y} breite={720} hoehe={L_BODEN - TISCH_Y} zeichnen={tisch} /></Svg>
      {e > 0 && <Versuchsperson x={VP[0]} y={VP[1]} s={L_S} f={f} aufsetzen={seg(t, GLEICH4, GLEICH4 + 0.5, (x) => x)} blick={t > GLEICH4 ? [1, 0.6] : [0.6, 0.4]} o={e} />}
      {e > 0 && <Forscherin x={FO[0]} y={FO[1]} s={L_S} f={f} spricht={t > GLEICH4 - 0.05 && t < E.z5 - 0.25 ? 1 : 0} blattHin={blatt} o={e} />}
      <Svg><SpeiseglockeG x={B4[0]} y={B4[1] - fall} s={GL4} teller={false} deckel={deckel} /></Svg>
    </>
  );
};
const Tierszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const fallend = t >= T3A;
  const kw = fallend ? t3Kamera(t) : RUHE;
  const belloO = 1 - seg(t, T3A + 0.05, T3L + 0.05, io);
  const pose = s3Pose(t);
  const metzger = seg(t, hit(SCHWEIN2) + 0.05, hit(SCHWEIN2) + 0.6, (x) => x);
  const zeigeSchwein = !fallend || t < T3L + 1 / FPS;
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={kw}>
        <ZweiTiere f={f} bello={{...pose, blick: [0.4, 0]}} schwein={{...pose, metzger}} belloO={belloO} schweinO={zeigeSchwein ? 1 : 0} />
      </Kamera>
      {fallend && <Kamera k={k4aus(kw)}>
        <LaborWelt t={t} f={f} ein={seg(t, T3L + 0.08, T3E + 0.1, io)} tisch={seg(t, T3L, T3E, io)} />
      </Kamera>}
      {!fallend && <Metzgerton t={t} />}
    </AbsoluteFill>
  );
};
const Metzgerton: React.FC<{t: number}> = () => null;
const blattHin = (t: number) => seg(t, BLATT[0], BLATT[1], (x) => x);
const BLATT4 = forscherinBlatt(FO[0], FO[1], L_S, 1);
const Laborszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const tz = t < T4A ? 0 : seg(t, T4A, T4E, (x) => x);
  const blattP: Pt = [BLATT4.x, BLATT4.y - 4];
  // T4: Kamera taucht ins Blatt; der Fragebogen wächst aus dem gelegten Blatt
  const zEnd = 1 / FB_S0;
  const z = mixZ(1, zEnd, ein(tz) * 0.5 + 0.5 * io(tz));
  const k = umPunkt(blattP, mixP(blattP, [540, 930], io(tz)), z);
  const blase = 0.6 * pop(t, hit(GLEICH4)) * (1 - seg(t, BLATT[0] - 0.1, BLATT[0] + 0.15, ein));
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}><LaborWelt t={t} f={f} ein={1} tisch={1} blatt={blattHin(t)} /></Kamera>
      {blase > 0.01 && <Ausredeblase x={BLASE4[0]} y={BLASE4[1]} s={blase} text={'GLEICH GIBT\nES FLEISCH.'} spitze={forscherinMund} />}
      <Quelle text="Bastian u. a. 2012" y={1462} o={1 - seg(t, T4A, T4A + 0.15, io)} />
      {tz > 0 && <Svg><FragebogenG x={insBild(k, blattP)[0]} y={insBild(k, blattP)[1]} s={FB_S0 * k.z} rot={0} apfelEin={0} fleischEin={0} /></Svg>}
    </AbsoluteFill>
  );
};
const FB_S0 = 0.075; // Fragebogen auf dem Tisch (Blattgröße der Forscherin)

// =====================================================================================================
// S5 FRAGEBOGEN (T4E bis T5) und S6 KOPF in einer Welt: Fragebogen bei (540, 930), "du" im Profil rechts daneben.
// =====================================================================================================
const KUH: Pt = [335, 1086], KUH_S = 0.78;
const DPX = 1700, DP: Pt = [DPX + 430 - 540, 1640], DP_S = 1.25;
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
        {t >= T5A - 0.4 && <DuProfil x={DP[0]} y={DP[1]} s={DP_S} f={f} biss={biss} mimik={t > MACHT7 ? 'zufrieden' : 'neutral'} fensterAuf={seg(t, T5A + 0.2, T5E, io)} o={1 - seg(t6, 0, 0.5, io)}
          fenster={imKopf && t6 < 0.2 ? <g transform="translate(-6 62) scale(0.22)"><TierG art="kuh" f={f} {...kuhPose} /></g> : undefined} />}
        {!imKopf && <Tier x={kuhAt[0]} y={kuhAt[1]} s={kuhS} f={f} art="kuh" {...kuhPose} />}
        {imKopf && radO > 0 && t6 <= 0 && <Svg o={radO}><RadiererG x={auge[0]} y={auge[1]} s={0.55} wisch={wisch} kruemel={seg(t, MACHT7 + 0.2, MACHT7 + 0.6, io)} /></Svg>}
      </Kamera>
      {t >= hit(DUMM7) && t6 < 0.3 && <div style={{opacity: 1 - seg(t6, 0, 0.3, io)}}><Zeile y={300}><Wort t={t} a={hit(DUMM7)} size={230} ls={-8} last>DUMM</Wort></Zeile></div>}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// T6 + S7 ZAHL: das Piktogramm springt aus dem Kopf und kopiert sich in Wellen über Deutschland. Dann strömen alle ins Zählwerk.
// =====================================================================================================
const KI = karteInfo(DKARTE.x, DKARTE.y, DKARTE.hoehe, 19);
const ERSTE = KI.zellen.reduce((b, z) => ((z.reihe / z.reihen) * 0.85 + z.q * 0.12 < (b.reihe / b.reihen) * 0.85 + b.q * 0.12 ? z : b), KI.zellen[0]);
const ZW: Pt = [540, 700], ZW_S = 188;
const anteil = (t: number) => seg(t, T6A + 0.22, FUENF8 + 0.5, (x) => Math.pow(x, 0.85));
// echte Rate: 123.000 am Tag = 1,42 pro Sekunde. Jede Stufe rollt in 0,1 s weiter (die Ziffer steht sonst ruhig).
const stufen = (dt: number) => {
  const p = 1 / 1.42, n = Math.floor(Math.max(0, dt) / p);
  return n + io(cl((dt - n * p - (p - 0.1)) / 0.1));
};
const zaehler = (t: number) => {
  if (t < HZT9) return 120000 * Math.pow(seg(t, Z9 + 0.1, hit(HZT9), (x) => x), 1.6);
  if (t < TAG9 + 0.05) return 120000 + stufen(t - HZT9); // über 120.000: die letzte Stelle zählt leise weiter
  return stufen(t - TAG9 - 0.05); // neuer Tag: von vorn
};
// T6: Kamera zieht weit zurück (Kopf schrumpft weg, die Karte kommt aus der Nähe), danach läuft die Rückfahrt aus
const s7Kamera = (t: number): Kam => zoomUm(RUHE, [540, 700], t < T6E ? mixZ(1.6, 1.07, io(seg(t, T6A, T6E, (x) => x))) : mix(1.07, 1, seg(t, T6E, Z9, sanft)));
const FENSTER_BILD = insBild(S6K, FENSTER);
const Zahlszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const t6 = seg(t, T6A, T6E, (x) => x);
  const k = s7Kamera(t);
  // Piktogramm aus dem Kopf: Kopf-Fenster (Bild) -> erste Zelle der Karte
  const vonKopf = insBild(kopfKamera(T6A), FENSTER);
  const ziel = insBild(k, [ERSTE.x, ERSTE.y]);
  const pk = mixP(vonKopf, ziel, io(t6));
  const pkS = mixZ(6, (19 / 22) * k.z, io(t6));
  const strom = seg(t, Z9, HZT9 - 0.05, (x) => x);
  const flut = seg(t, hit(HZT9), hit(HZT9) + 0.32, io);
  const zwO = pop(t, Z9 + 0.05);
  const z = zaehler(t);
  const kal = seg(t, JEDEN9 - 0.05, JEDEN9 + 0.6, (x) => x);
  const jeden = knall(t, hit(JEDEN9));
  const rotWelt = (
    <>
      <ZaehlerMitPunkt wert={z} farbe={P} s={zwO} />
      <div style={{position: 'absolute', left: 100, top: ZW[1] + 130, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 104, letterSpacing: -3, lineHeight: 1, color: P, opacity: jeden.o, transform: `scale(${jeden.s})`}}>JEDEN TAG</div>
      {t >= JEDEN9 - 0.1 && <Svg o={jeden.o}><KalenderblattG x={540} y={1100} s={0.62} abreissen={kal} farbe="papier" /></Svg>}
    </>
  );
  return (
    <AbsoluteFill style={{background: P}}>
      {t < T6E && <div style={{position: 'absolute', inset: 0, transformOrigin: `${FENSTER_BILD[0]}px ${FENSTER_BILD[1]}px`, transform: `scale(${mixZ(1, 0.3, aus(t6))})`}}><Kopfszene t={t} f={f} /></div>}
      <Kamera k={k}>
        <Svg><DeutschlandKarteG anteil={anteil(t)} leer={seg(t, GESCHL8, GESCHL8 + 0.8, (x) => x)} strom={strom} ziel={ZW} umriss={seg(t, T6A + 0.04, T6A + 0.42, io) * (1 - seg(t, Z9, Z9 + 0.5, io))} /></Svg>
      </Kamera>
      {t < T6E && <Svg><path d={SCHWEIN_PIKTO} transform={`translate(${pk[0].toFixed(1)} ${pk[1].toFixed(1)}) scale(${pkS.toFixed(3)})`} fill={K} opacity={seg(t6, 0, 0.15, (x) => x)} /></Svg>}
      {t >= hit(FUENF8) && t < Z9 + 0.3 && <div style={{opacity: 1 - seg(t, Z9, Z9 + 0.3, io)}}>
        <Zeile y={1078}><Wort t={t} a={hit(FUENF8)} size={150} ls={-5} last>45 MIO.</Wort></Zeile>
        <Quelle text="Destatis 2025" y={1446} />
      </div>}
      {zwO > 0 && flut < 1 && <ZaehlerMitPunkt wert={z} farbe={K} s={zwO} />}
      {flut > 0 && <AbsoluteFill style={{clipPath: flut < 1 ? `circle(${mix(0, 1300, flut).toFixed(1)}px at ${ZW[0]}px ${ZW[1]}px)` : undefined, background: R}}>{rotWelt}</AbsoluteFill>}
    </AbsoluteFill>
  );
};
// Zählwerk "120.000": zwei Dreiergruppen mit Punkt dazwischen, ein Gehäuse. Die linke Gruppe rollt nur, wenn rechts 999 überläuft.
const ZW_GAP = 46;
const ZaehlerMitPunkt: React.FC<{wert: number; farbe: string; s: number}> = ({wert, farbe, s}) => {
  const hi = Math.floor(wert / 1000), lo = wert - hi * 1000;
  const hiW = hi + Math.max(0, lo - 999);
  const gw = 3 * 0.62 * ZW_S, gh = 0.92 * ZW_S;
  const xl = ZW[0] - ZW_GAP / 2 - gw / 2, xr = ZW[0] + ZW_GAP / 2 + gw / 2;
  const box = {x: ZW[0] - gw - ZW_GAP / 2 - 26, y: ZW[1] - gh / 2 - 26, w: 2 * gw + ZW_GAP + 52, h: gh + 52};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: `${ZW[0]}px ${ZW[1]}px`}}>
      <Zaehlwerk x={xl} y={ZW[1]} wert={hiW} size={ZW_S} stellen={3} farbe={farbe} gehaeuse={false} />
      <Zaehlwerk x={xr} y={ZW[1]} wert={lo} size={ZW_S} stellen={3} farbe={farbe} gehaeuse={false} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={24} fill="none" stroke={farbe} strokeWidth={farbe === K ? 7 : 5} />
        <circle cx={ZW[0]} cy={ZW[1] + gh * 0.36} r={ZW_S * 0.052} fill={farbe} />
      </svg>
    </div>
  );
};

// =====================================================================================================
// T8 + S8 NAMEN: Rot zieht sich in den Pullover, Sofa zeichnet sich darum. Seitfahrt zum Schwein mit leerem Schild.
// T9: das leere Schild wird das Profilbild in der Folgen-Szene.
// =====================================================================================================
const S8K: Kam = S2K;
const S8K2: Kam = {cx: SOFA_X + 10, cy: 1000, z: 0.9};
const s8Kamera = (t: number): Kam => kamMix(S8K, S8K2, seg(t, ABER10, ABER10 + 0.7, io));
const PULLI8 = pulliPfad(S8K);
// Pointe wie Paket 34 ("GLEICHER WILLE." / "ANDERER STARTPLATZ."): erst klein DU LIEBST TIERE., dann groß NUR / MIT NAMEN.
const NUR10 = wa('nur', 10), MIT10 = wa('mit', 10), DU10 = wa('du', 10), TIERE10 = E.tiere10;
const NAMEN_PX = Math.min(150, Math.floor(770 / (textBreite('MIT NAMEN.', 100, 800) / 100)));
const NAMEN_Y = 262;
const Pointe: React.FC<{t: number}> = ({t}) => {
  const weg1 = seg(t, ABER10 - 0.04, ABER10 + 0.08, io);
  return (
    <>
      {weg1 < 1 && <Zeile y={430}><Wort t={t} a={hit(DU10)} size={68}>DU</Wort><Wort t={t} a={hit(LIEBST10)} size={68}>LIEBST</Wort><Wort t={t} a={hit(TIERE10)} size={68} weg={weg1} last>TIERE.</Wort></Zeile>}
      {t >= hit(NUR10) && <>
        <Zeile y={NAMEN_Y}><Wort t={t} a={hit(NUR10)} size={NAMEN_PX} ls={-5} last>NUR</Wort></Zeile>
        <Zeile y={NAMEN_Y + NAMEN_PX * 1.02}><Wort t={t} a={hit(MIT10)} size={NAMEN_PX} ls={-5}>MIT</Wort><Wort t={t} a={hit(NAMEN10)} size={NAMEN_PX} ls={-5} last>NAMEN.</Wort></Zeile>
      </>}
    </>
  );
};
// Auflösung: Rotkreis um das leere Schild des Schweins (in Weltkoordinaten, zoomt in T9 mit)
const SchildKreis: React.FC<{p: number}> = ({p}) => (
  <Rot d={rotKreisPfad({x: SCHILD8.x - SCHILD8.r, y: SCHILD8.y - SCHILD8.r, w: 2 * SCHILD8.r, h: 2 * SCHILD8.r}, 'sk', 16)} p={p} size={12} seed="sk" />
);
const SCHWEIN8_POSE: Partial<TierPose> = {schild: 'leer', schwing: 0, blick: [-0.4, 0]};
const SCHILD8 = (() => { const p = tierSchildPunkt({art: 'schwein', ...SCHWEIN8_POSE} as TierPose, 0); return {x: SCHWEIN8[0] + p.x * SCHWEIN8_S, y: SCHWEIN8[1] + p.y * SCHWEIN8_S, r: p.r * SCHWEIN8_S}; })();
const s8Pose = (t: number) => {
  const kr = seg(t, LIEBST10 - 0.1, LIEBST10 + 0.25, io) * (1 - seg(t, ABER10 + 0.2, ABER10 + 0.6, io));
  const dt = Math.max(0, t - LIEBST10);
  return {kraulen: kr, schwing: t > LIEBST10 ? 16 * Math.exp(-2.6 * dt) * Math.sin(11 * dt) : 0};
};
const Namenszene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const zur = seg(t, T8A, T8E, (x) => x);
  const k = s8Kamera(t);
  const ps = s8Pose(t);
  const duO = seg(zur, 0.5, 1, io);
  const nachRot = t >= T8E;
  const strich = seg(t, hit(NAMEN10) + 0.08, hit(NAMEN10) + 0.42, aus);
  return (
    <AbsoluteFill style={{background: P}}>
      {!nachRot && <RotFlutPulli zentrum={ZW} zurueck={zur} pulli={PULLI8} />}
      {!nachRot && zur < 0.3 && <div style={{opacity: 1 - seg(zur, 0, 0.3, io)}}>
        <ZaehlerMitPunkt wert={zaehler(t)} farbe={P} s={1} />
        <div style={{position: 'absolute', left: 100, top: ZW[1] + 130, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 104, letterSpacing: -3, lineHeight: 1, color: P}}>JEDEN TAG</div>
      </div>}
      <Kamera k={k}>
        <SofaWelt f={f} zeichnen={nachRot ? 1 : seg(zur, 0.2, 1, io)} duO={duO} kraulen={ps.kraulen} mimik="liebevoll" wurst={0.48}
          tier={{kopf: 0.3, zu: ps.kraulen > 0.5 ? 1 : 0, schwing: ps.schwing, blick: [0.5, -0.3]}}
          schwein={SCHWEIN8_POSE} schweinO={seg(t, ABER10 - 0.12, ABER10 + 0.2, io)} schweinDx={420 * (1 - seg(t, ABER10 - 0.12, ABER10 + 0.62, io))} />
        <SchildKreis p={strich} />
      </Kamera>
      {nachRot && <Pointe t={t} />}
    </AbsoluteFill>
  );
};
const Formschnitt: React.FC<{t: number; f: number}> = ({t, f}) => {
  const u = seg(t, T9A, T9B, io);
  const k0 = s8Kamera(T9A);
  const s0 = insBild(k0, [SCHILD8.x, SCHILD8.y]);
  const r0 = SCHILD8.r * k0.z;
  const zEnd = k0.z * (FOLGEN_AVATAR.r / r0);
  const k = umPunkt([SCHILD8.x, SCHILD8.y], mixP(s0, [FOLGEN_AVATAR.x, FOLGEN_AVATAR.y], u), mixZ(k0.z, zEnd, u));
  const c = insBild(k, [SCHILD8.x, SCHILD8.y]);
  const rs = FOLGEN_AVATAR.r * (k.z / zEnd);
  const r = Math.max(rs + 1, mixZ(1500, FOLGEN_AVATAR.r + 1, u));
  const ps = s8Pose(t);
  return (
    <AbsoluteFill style={{background: P}}>
      <FolgenSzene t={0} f={fAtem(f)} video={VideoBild} beschreibung={BESCHREIBUNG} />
      <AbsoluteFill style={{clipPath: `circle(${r.toFixed(2)}px at ${c[0].toFixed(2)}px ${c[1].toFixed(2)}px)`, opacity: 1 - seg(u, 0.85, 1, (x) => x)}}>
        <AbsoluteFill style={{background: P}} />
        <Kamera k={k}>
          <SofaWelt f={f} kraulen={0} mimik="liebevoll" wurst={0.48} tier={{kopf: 0.3, schwing: ps.schwing, blick: [0.5, -0.3]}} schwein={SCHWEIN8_POSE} />
          <SchildKreis p={1} />
        </Kamera>
        <div style={{opacity: 1 - seg(u, 0, 0.3, io)}}><Pointe t={t} /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S9 FOLGEN + KOMMENTARE + LOOP (T9B bis Ende)
// =====================================================================================================
const KOMM_A = T9B + FOLGEN_DAUER;
const FELD0 = imBild(tiktokFeldBox(SC.w, SC.h, 1, false, ''));
const HOCH = 130;
const KREIS_T = hit(E.ja11);
const endKamera = (t: number): Kam => {
  const hoch = HOCH * seg(t, KOMM_A, KOMM_A + 0.4, io);
  return kamMix({cx: 540, cy: 960 + hoch, z: 1}, K0, seg(t, FELD_TIPP - 0.5, LT, io));
};
const Ende: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t < KOMM_A) return <FolgenSzene t={t - T9B} f={fAtem(f)} video={VideoBild} beschreibung={BESCHREIBUNG} />;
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
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : chunk(WORDS.filter((w) => w.line === li), EINZEILIG.has(li) ? 24 : 40).map((ws) => ({li, ws}))));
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
    <div style={{position: 'absolute', left: 100, width: 780, top: 1250, height: 170, display: 'flex', justifyContent: 'center', alignItems: EINZEILIG.has(c.li) ? 'flex-start' : 'center', opacity: o}}>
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
