// Paket 36 "Ich bin ein guter Autofahrer" (Cutter, 23.12.2026) nach public/ep-auto/storyboard.md (Fassung 2) und ci/CI.md (CI 2.0).
// Bauweise wie Tiere35.tsx: virtuelle Kamera (Kamera.tsx), echte App-Oberflächen (AppEcht), Übergänge (Uebergaenge.tsx),
// Figuren aus AutoFiguren.tsx (Zeichner), Orte und Gegenstände aus AutoWelt.tsx (Illustrator).
// Leitmotiv Lenkrad und Handy: Frame 0 = letzter Frame. Musterbruch Umkehrung in Zeile 7. Folgen auf "Folg mir".
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import tl from '../public/ep-auto/timeline.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW} from './components/SchonWelt';
import {TikTokKommentare, tiktokFeldBox, textBreite, TtKommentar, KANAL, vorschlagPunkt, TASTATUR_H, WhatsAppChat, AppUmschalter} from './components/AppEcht';
import {PovHandyLinks, POV_LINKS, DuVonHinten} from './components/Erwachsene';
import {FOLGEN_TON} from './components/Folgen';
import {Forscherin} from './components/TiereFiguren';
import {Fahrer, Unfallfahrer, LenkHand, HupenHand, SpiegelKopf, SpiegelAugen, LENKRAD_SEITE} from './components/AutoFiguren';
import {
  AutoInnenG, AutoHeckG, HECK, HECK_SCHEIBE, LENKRAD, kanteWelt, METER_PRO_SEK_100, Schild50G, SCHILD50_GROSS, schildFlug, schildRing, schildStrich,
  KrankenzimmerG, bettAnker, BETT, raum, StrasseNachtG, nachtWeg, AutoRueckbankG, GluecksSchildG, glueckPendel, InnenspiegelG,
} from './components/AutoWelt';
import {Weichzug, Strich, biege, Versinken, Umblaettern, Tuscheflaeche, Vollbild} from './components/Uebergaenge';
import {Kam, Pt, RUHE, Kamera, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag, umPunkt, insBild, zoomUm, drift} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
const E = tl.ev as Record<string, number>;
type Wd = {text: string; start: number; end: number; line: number};
const WORDS = tl.words as Wd[];
const FPS = 30;
// Loop: höchstens 0,28 s nach dem letzten Wort, der Rest der Tonspur wird abgeschnitten
export const AUTO_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LOOP = AUTO_FRAMES - 1; // dieser Frame ist Frame 0
const LT = LOOP / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS;
// Bildtreffer auf den Frame genau: der Frame, in dem das Geräusch einsetzt, zeigt schon den Treffer
const hit = (s: number) => Math.floor(s * FPS) / FPS - 0.5 / FPS;
const lin = (x: number) => cl(x);
type Box = {x: number; y: number; w: number; h: number};
const kamMix = (a: Kam, b: Kam, u: number): Kam => ({cx: mix(a.cx, b.cx, u), cy: mix(a.cy, b.cy, u), z: mixZ(a.z, b.z, u)});
// Lidschlag über 6 Frames
const lid = (t: number, ...ab: number[]) => ab.reduce((m, a) => Math.max(m, Math.sin(Math.PI * cl((t - a) / 0.2))), 0);

// ---------- Zeitplan (Wortanfänge aus timeline.json, geschätzte Zeiten an der Wellenform geprüft) ----------
const FRESSE0 = E.fresse0;
const T1A = fr(E.guter0), T1E = T1A + 18 / FPS; // Rückfahrt, das Auto fährt los
const APPA = fr(E.sagst1 - 0.06), APPB = APPA + 13 / FPS; // App-Wechsel
const TIPPST = E.tippst1;
const TACHOA = fr(E.tempo1 ?? 4.13) - 1 / FPS, TACHOE = TACHOA + 15 / FPS;
const T2A = fr(E.den2 - 0.04), T2E = T2A + 16 / FPS; // Handy fällt, dahinter der Trödler
const HUPST = E.hupst2;
const T3A = fr(E.forscher3 - 0.16), T3E = T3A + 16 / FPS; // Schild wird Zahl
const T4A = fr(E.unfallfahrer3 - 0.03); // Ring reißt auf
const T4M = T4A + 12 / FPS, T4O = T4M + 4 / FPS, T4E = T4M + 20 / FPS;
const WIE3 = E.wie3, SELBST = E.selbst4, EHER = E.eher4, PROFIS = E.profis4;
const T5A = fr(E.schaut5 - 0.09), T5E = T5A + 16 / FPS; // Regler wird Lenkrad
const HANDY5 = E.handy5 ?? 14.41, IDIOT = E.idiot5;
const T6A = fr(E.schaust5 + 0.02), T6E = T6A + 16 / FPS; // Umblättern
const WICHTIG = E.wichtig5;
const T7A = fr(E.warum6 - 0.06), T7E = T7A + 13 / FPS; // Rückseite wird Display
const ANGST7 = E.angst7, BLICK7 = E.ein7;
const T8A = fr(BLICK7 + 0.12), T8E = T8A + 13 / FPS; // Tusche läuft über das Bild
const JEMAND = E.jemand7, STIRBT = E.stirbt7;
const T9A = fr(E.mit8 - 0.1), T9E = T9A + 19 / FPS; // Schwarz schrumpft zur Angst
const T9S = T9A + 2 / FPS; // ab hier schrumpft das Schwarz, das Kreuz ist dann schon weg
const NICHT8 = E.nicht8, TUER = Math.ceil(E.ein8 * FPS) / FPS; // Frame, in dem die Tür ins Schloss fällt
const T10A = fr(E.also9 - 0.1), T10E = T10A + 18 / FPS; // durch die Heckscheibe
const GLUECK9 = 25.64, EINFACH = E.einfach9, KOENNEN = E.koennen9;
const TSA = fr(E.ehrlich10 - 0.1), TSE = TSA + 16 / FPS; // Kamera auf den Spiegel
const T11A = fr(E.aufs10 ?? 29.08) - 1 / FPS, T11E = T11A + 16 / FPS; // Spiegel wird Handy
const KOMM_T = [29.6, 29.76, 29.92];
const KREIS = hit(E.nein10 - 0.03);
const wortZeit = (li: number, w: string) => WORDS.find((x) => x.line === li && x.text.toLowerCase().startsWith(w))!.start;
const ZUA = fr(E.folg11 - 0.14), ZUE = ZUA + 9 / FPS; // Kommentare gleiten nach unten
const TAP = fr(wortZeit(11, 'mir') + 0.01); // Berührung auf "Folg mir"
const RUECKA = fr(E.warum11 - 0.12), RUECKE = RUECKA + 22 / FPS;
const WAS = fr(E.was11);
// Weichzug nur, solange sich viel bewegt: [von, bis, Bilder]
const BLUR: [number, number, number][] = [
  [T1A + 0.1, T1E - 0.1, 16], [TACHOA + 0.08, TACHOE - 0.08, 16], [T2A + 0.1, T2E, 16], [T3A + 0.1, T3E - 0.06, 16],
  [T7A + 0.1, T7E - 0.06, 16], [T9S, T9E - 0.12, 16], [T10A + 0.1, T10E - 0.1, 16], [TSA + 0.12, TSE - 0.1, 16], [T11A + 0.1, T11A + 12.5 / FPS, 16], [ZUA + 0.12, TAP - 0.12, 16],
];

// ---------- kleine Bausteine ----------
const Svg: React.FC<{children: React.ReactNode; o?: number}> = ({children, o = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>{children}</svg>
);
const Rot: React.FC<{d: string; p: number; size?: number; seed: string; o?: number}> = ({d, p, size = 16, seed, o = 1}) =>
  p <= 0 || o <= 0 ? null : <Svg o={o}><Ink d={d} p={p} size={size} color={R} seed={seed} /></Svg>;
const knall = (t: number, a: number) => (t < a ? {o: 0, s: 1.3} : {o: cl((t - a) * 15), s: mix(1.3, 1, federSchwing(t - a, 13, 22))});
const Wort: React.FC<{t: number; a: number; size: number; ls?: number; children: React.ReactNode; last?: boolean}> = ({t, a, size, ls = -2, children, last}) => {
  const k = knall(t, a);
  return <span style={{display: 'inline-block', fontSize: size, letterSpacing: ls, color: K, opacity: k.o, transform: `scale(${k.s})`, transformOrigin: '50% 70%', marginRight: last ? 0 : size * 0.24}}>{children}</span>;
};
const Zeile: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <div style={{position: 'absolute', left: 100, top: y, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>{children}</div>
);
// Unterkante aller Innenbilder: Bild endet gerade über den Untertiteln
const KANTE = 1236;

// =====================================================================================================
// TIKTOK UND WHATSAPP IM HANDY
// =====================================================================================================
const SC = POV_LINKS.screen;
const HS = 1.34;
const HANDY: Pt = [540, 900];
const SO: Pt = [HANDY[0] - (SC.w * HS) / 2, HANDY[1] - (SC.h * HS) / 2];
const KPT = SC.w / 390;
const H_PT = SC.h / KPT;
const imHandy = (b: Box): Box => ({x: SO[0] + b.x * HS, y: SO[1] + b.y * HS, w: b.w * HS, h: b.h * HS});
// Atem der Hand: ganze Perioden über die Gesamtlänge, damit Frame 0 und der letzte Frame gleich atmen
const fAtem = (f: number) => (f * 8 * 138) / LOOP;
const KOMM: TtKommentar[] = [
  {name: 'mara.k', avatar: 'lena', text: 'Ja. Jeden Tag.', zeit: 'vor 3 Min.', likes: 412},
  {name: 'deniz_', avatar: 'tom', text: 'Nein. Nie.', zeit: 'vor 6 Min.', likes: 236},
  {name: 'jule.r', avatar: 'aylin', text: 'Ja. Hat gekracht.', zeit: 'vor 8 Min.', likes: 188},
];
const BESCHREIBUNG = 'Glück oder Können? #psychofalle';
// Display-Video: Tuschegrund, Papierlinien, Lenkrad und davor ein Handy (Leitmotiv, App-Zeichen bleiben lesbar)
// eng 0..1: bei offener Tastatur ist oben weniger Platz (HOCH), das Lenkrad wird kleiner und bleibt ganz unter der Statusleiste
const HOCH = 44;
const videoBild = (eng: number) => (bw: number, bh: number) => {
  const s = bw / 390;
  return (
    <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: K}}>
      <svg width={bw} height={bh} viewBox={`0 0 ${bw} ${bh}`} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`translate(${bw * 0.5} ${bh * 0.56 + eng * 33 * s}) scale(${s * Math.min(1, bh / (300 * s)) * (1 - 0.3 * eng)})`} fill="none" stroke={P} strokeLinecap="round" strokeLinejoin="round">
          <ellipse rx={122} ry={112} strokeWidth={13} />
          <path d="M -114 6 C -70 -8 -44 -8 -30 -6 M 114 6 C 70 -8 44 -8 30 -6 M -12 30 C -14 60 -14 84 -10 108 M 12 30 C 14 60 14 84 10 108" strokeWidth={5} />
          <path d="M -34 -8 C -34 -24 34 -24 34 -8 C 34 22 20 32 0 32 C -20 32 -34 22 -34 -8 Z" strokeWidth={5} />
          <g transform="translate(66 34) rotate(9)"><rect x={-33} y={-62} width={66} height={128} rx={12} fill={K} strokeWidth={5} /><rect x={-22} y={-38} width={34} height={17} rx={6} fill={P} stroke="none" /><rect x={-10} y={-12} width={32} height={17} rx={6} strokeWidth={3} /></g>
        </g>
      </svg>
    </div>
  );
};
const SATZ = ['Ich', 'bin', 'ein', 'guter', 'Autofahrer'];
const VORSCHLAG: {v: string[]; i: number}[] = [
  {v: ['Ich', 'Das', 'Die'], i: 0}, {v: ['hab', 'bin', 'war'], i: 1}, {v: ['ein', 'nur', 'so'], i: 0}, {v: ['Mensch', 'guter', 'Freund'], i: 1}, {v: ['Autofahrer', 'Typ', 'Freund'], i: 0},
];
const KB_TOP = H_PT - TASTATUR_H;
const vorschlagZiel = (i: number): Pt => { const p = vorschlagPunkt(i); return [p.x * KPT, (KB_TOP + p.y) * KPT]; };
const TIPP_T = SATZ.map((_, i) => mix(wortZeit(12, 'du') + 0.027, LT - 0.1, i / (SATZ.length - 1)));
const FELD_TIPP = E.und12 - 0.085;
const KB = (t: number) => seg(t, FELD_TIPP + 0.02, FELD_TIPP + 0.34, aus);
const daumen = (tz: number): {tipp: number; ziel: Pt} => {
  if (tz > FELD_TIPP - 0.22 && tz < FELD_TIPP + 0.25) {
    const fb = tiktokFeldBox(SC.w, SC.h, 1, false, '');
    const u = tz < FELD_TIPP ? 0.5 * seg(tz, FELD_TIPP - 0.22, FELD_TIPP, lin) : 0.5 + 0.5 * seg(tz, FELD_TIPP, FELD_TIPP + 0.25, lin);
    return {tipp: u, ziel: [fb.x + fb.w * 0.3, fb.y + fb.h / 2]};
  }
  const t0 = TIPP_T[0];
  if (tz < t0 - 0.3) return {tipp: 0, ziel: vorschlagZiel(VORSCHLAG[0].i)};
  if (tz < t0 - 0.08) return {tipp: 0.4 * seg(tz, t0 - 0.3, t0 - 0.08, lin), ziel: vorschlagZiel(VORSCHLAG[0].i)};
  for (let i = 0; i < TIPP_T.length; i++) {
    const a = TIPP_T[i] - 0.07, b = TIPP_T[i] + 0.07;
    const z = vorschlagZiel(VORSCHLAG[i].i);
    if (tz < a) {
      const za = i > 0 ? vorschlagZiel(VORSCHLAG[i - 1].i) : z;
      return {tipp: 0.4, ziel: mixP(za, z, seg(tz, TIPP_T[i - 1] + 0.07, a, io))};
    }
    if (tz <= b) return {tipp: 0.4 + 0.2 * (tz - a) / (b - a), ziel: z};
    if (i === TIPP_T.length - 1) return {tipp: tz < b + 0.36 ? 0.6 + 0.4 * (tz - b) / 0.36 : 0, ziel: z};
  }
  return {tipp: 0, ziel: vorschlagZiel(0)};
};
// tz = Zeit am Ende des Videos (im Hook t + LT). stufe: 0 = die drei Kommentare sind noch draußen, sonst Zeit für das Einrücken
const TikTok: React.FC<{tz: number; offen?: number; folgen?: number; w?: number; h?: number}> = ({tz, offen = 1, folgen, w = SC.w, h = SC.h}) => {
  const n = TIPP_T.filter((x) => tz >= x).length, text = SATZ.slice(0, n).join(' ');
  const vs = VORSCHLAG[Math.max(0, n - 1)], nach = tz - (n > 0 ? TIPP_T[n - 1] : -9);
  const zeigt = n > 0 && (nach < 0.1 || n === SATZ.length) ? vs : VORSCHLAG[Math.min(VORSCHLAG.length - 1, n)];
  const tippP = n > 0 && nach < 0.3 ? 1 - seg(nach, 0.05, 0.3, io) : 0;
  const tp = KB(tz);
  // Mit Tastatur wird das Bild HOCH pt höher gebaut und nach oben geschoben: Feld und Tasten bleiben stehen, die Liste gewinnt
  // Platz und der dritte Kommentar steht ganz da. Die Statusleiste liegt als eigener Streifen darüber.
  const hoch = HOCH * tp * (w / 390);
  const roh = (k: TtKommentar[], hh: number, video: (bw: number, bh: number) => React.ReactNode) => (
    <TikTokKommentare w={w} h={hh} offen={offen} tastaturP={tp} thema="dunkel" eingabe={text} cursor={tp > 0} vorschlaege={zeigt.v} tipp={tippP > 0 ? zeigt.i : undefined} tippP={tippP}
      kommentare={k} anzahl="2.318 Kommentare" insel={false} eigen folgen={folgen} kanal={KANAL.name} beschreibung={BESCHREIBUNG} video={video} />
  );
  const blatt = (k: TtKommentar[]) => tp <= 0 ? roh(k, h, videoBild(0)) : (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: -hoch, width: w, height: h + hoch}}>{roh(k, h + hoch, videoBild(tp))}</div>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: 42 * (w / 390), overflow: 'hidden'}}>{roh([], h, (bw, bh) => <div style={{width: bw, height: bh, background: K}} />)}</div>
    </div>
  );
  const rein = KOMM_T.map((a) => seg(tz, a, a + 0.3, aus));
  if (rein[2] >= 1) return blatt(KOMM);
  // Einrücken: jede Zeile liegt als eigener Streifen darüber und gleitet von rechts herein (Grund ist gleich, die Naht unsichtbar)
  const k = w / 390, oben = (h / k) * 0.33 + 54;
  return (
    <>
      {blatt([])}
      {KOMM.map((_, i) => rein[i] > 0 && (
        <div key={i} style={{position: 'absolute', left: 0, top: Math.round((oben + i * 96 - 6) * k), width: w, height: Math.round(94 * k), overflow: 'hidden', background: '#1C1C1E'}}>
          <div style={{position: 'absolute', left: 0, top: -Math.round((oben + i * 96 - 6) * k), width: w, height: h, clipPath: `inset(0px 0px 0px ${rein[i] < 1 ? 8 : 0}px)`, transform: `translateX(${((1 - rein[i]) * w).toFixed(1)}px)`}}>{blatt(KOMM)}</div>
        </div>
      ))}
    </>
  );
};
// Nachricht am Steuer: drei Klicks auf "tippst", im Tachobild tippt der Daumen weiter
const WA_T = [TIPPST - 0.01, TIPPST + 0.14, TIPPST + 0.29, 4.95];
const WA_TEXT = ['', 'Bin', 'Bin gleich', 'Bin gleich d', 'Bin gleich da'];
const WA_VOR = [['Bin', 'Ich', 'Komme'], ['ich', 'gleich', 'im'], ['da', 'zu', 'bei'], ['da', 'dort', 'daheim'], ['und', 'Schatz', 'dann']];
const taste = (x: number, y: number): Pt => [x * KPT, (KB_TOP + y) * KPT];
const WA_ZIEL: Pt[] = [vorschlagZiel(0), vorschlagZiel(1), taste(90, 119), vorschlagZiel(0)];
const waStand = (t: number) => WA_T.filter((x) => t >= x).length;
const Whats: React.FC<{t: number; w?: number; h?: number}> = ({t, w = SC.w, h = SC.h}) => {
  const n = waStand(t);
  return <WhatsAppChat w={w} h={h} name="Schatz" avatar="schatz" status="online" uhr="18:12" nachrichten={[{von: 'du', text: 'Wo bleibst du?', zeit: '18:11'}]} eingabe={WA_TEXT[n]} cursor tastatur gross vorschlaege={WA_VOR[n]} insel={false} />;
};
const waDaumen = (t: number): {tipp: number; ziel: Pt} => {
  const t0 = WA_T[0];
  if (t < t0 - 0.28) return {tipp: 0, ziel: WA_ZIEL[0]};
  if (t < t0 - 0.06) return {tipp: 0.4 * seg(t, t0 - 0.28, t0 - 0.06, lin), ziel: WA_ZIEL[0]};
  for (let i = 0; i < WA_T.length; i++) {
    const a = WA_T[i] - 0.06, b = WA_T[i] + 0.06;
    if (t < a) return {tipp: 0.4, ziel: mixP(WA_ZIEL[i - 1], WA_ZIEL[i], seg(t, WA_T[i - 1] + 0.06, i === 3 ? 4.6 : a, io))};
    if (t <= b) return {tipp: 0.4 + 0.2 * (t - a) / (b - a), ziel: WA_ZIEL[i]};
  }
  return {tipp: Math.min(0.999, 0.6 + 0.4 * (t - WA_T[3] - 0.06) / 0.36), ziel: WA_ZIEL[3]};
};

// =====================================================================================================
// S1 UND S2 AM STEUER: Innenraum hinten, Handy davor. Eine Kamera für die Welt, eine für die Hand.
// =====================================================================================================
const KH0: Kam = umPunkt(HANDY, HANDY, 0.86); // Handy in Frame 0, Ende S8 und S9
const KW0: Kam = umPunkt([540, 940], [540, 1000], 1.7); // Welt in Frame 0
const KH_S2: Kam = umPunkt(HANDY, [500, 560], 1.1 / HS), KH_S2B: Kam = umPunkt(HANDY, [560, -60], 1.1 / HS);
const KW_A: Kam = umPunkt([540, 520], [540, 520], 1.4), KW_B: Kam = umPunkt([540, 804], [540, 930], 2.2), KW_C: Kam = umPunkt([540, 520], [540, 460], 1.3);
// Weg der Straße in Metern: steht bis "guter", fährt weich an, Tempo 100, bremst hinter dem Trödler
const TEMPO_K = (t: number) => {
  const v = METER_PRO_SEK_100;
  if (t < T1A) return 0;
  if (t < T2A) return v * seg(t, T1A, T1A + 0.9, io);
  return mix(v, 4.6, seg(t, T2A, T2E, aus));
};
const WEG: number[] = (() => { const w = [0]; for (let i = 1; i <= AUTO_FRAMES; i++) w.push(w[i - 1] + TEMPO_K((i - 0.5) / FPS) / FPS); return w; })();
const wegBei = (t: number) => { const x = cl((t * FPS) / AUTO_FRAMES) * AUTO_FRAMES, i = Math.min(AUTO_FRAMES - 1, Math.floor(x)); return mix(WEG[i], WEG[i + 1], x - i); };
const S50 = {x: 870, y: 480, r: 54, pfosten: 150}; // weiter rechts als SCHILD50_S2: frei neben dem Trödler
const SCHILD_Z0 = 12; // hier steht S50
const schildWelt = (t: number) => { // steht fest am Straßenrand und kommt näher
  const k = SCHILD_Z0 / (SCHILD_Z0 + wegBei(T3A) - wegBei(Math.min(t, T3A)));
  return {k, x: 540 + (S50.x - 540) * k, y: 520 + (S50.y - 520) * k, r: S50.r * k, pfosten: S50.pfosten * k};
};
const HUP = hit(HUPST);
// Der Trödler: du fährst immer dichter auf. Der Abstand folgt dem Schild, damit es im Bild stets frei neben dem Auto steht.
const troedler = (t: number) => { const nenner = 276 * schildWelt(t).k - 34; return nenner < 1449 / 40 ? 40 : 1449 / nenner; };
const druckBei = (t: number) => seg(t, HUP - 2 / FPS, HUP + 1 / FPS, aus) * (1 - seg(t, HUP + 0.36, HUP + 0.5, io));
const FELD_TT = imHandy(tiktokFeldBox(SC.w, SC.h, 1, true, SATZ.join(' ')));
const FELD_M: Pt = insBild(KH0, [FELD_TT.x + FELD_TT.w / 2, FELD_TT.y + FELD_TT.h / 2]);
const FM: Pt = [540, FELD_M[1]];
const schubHook = (t: number) => mix(1, 1.25, seg(t, 0.5, 1.5, sanft)) * schlag(t, hit(FRESSE0), 0.035);
const PL: Box = {x: 120, y: 508, w: 840, h: 334};
const FRESSE_PX = 180;
const FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 5 * 6;
const innenKamera = (t: number): Kam => {
  const a = zoomUm(KW0, FM, Math.pow(schubHook(Math.min(t, T1A)), 0.55));
  if (t < TACHOA) return kamMix(a, KW_A, seg(t, T1A, T1E + 0.12, (u) => 0.4 * io(u) + 0.6 * sanft(u)));
  if (t < T2A) return zoomUm(kamMix(KW_A, KW_B, seg(t, TACHOA, TACHOE, sanft)), [540, 930], mix(1, 1.035, seg(t, TACHOE - 0.1, T2A, lin)));
  const c = kamMix(zoomUm(KW_B, [540, 930], 1.035), KW_C, seg(t, T2A, T2E, (u) => 0.5 * io(u) + 0.5 * aus(u)));
  return zoomUm(c, [540, 460], schlag(t, HUP, 0.03));
};
const Steuer: React.FC<{t: number; f: number}> = ({t, f}) => {
  const tz = t + LT;
  const kw = innenKamera(t);
  const hand = (t < TACHOA) ? kamMix(zoomUm(KH0, FM, schubHook(Math.min(t, T1A))), KH_S2, seg(t, T1A, T1E, io)) : kamMix(KH_S2, KH_S2B, seg(t, TACHOA, TACHOE, sanft));
  // T2: Handy fällt links unten aus dem Bild (erst zögern, dann Schwerkraft), Drehung nach links
  const fall = seg(t, T2A, T2A + 0.5, lin), fx = -1250 * Math.pow(fall, 1.35), fy = 2650 * Math.pow(fall, 1.9) - 60 * Math.sin(Math.PI * cl(fall * 3));
  // Im Tachobild kippt die Hand mit dem Handy nach links weg, damit Tacho und Untertitel frei bleiben
  const kippB = 17 * seg(t, TACHOA, TACHOE, sanft), hm = insBild(hand, HANDY);
  const kanteY = mix(2060, KANTE, seg(t, T1A, T1E, io));
  const kante = kanteY < 2050 ? {kante: kw.cy + (kanteY - 960) / kw.z, kanteStrich: 6 / kw.z} : {};
  const abstand = t < TACHOE ? null : troedler(t) - 0.28 * Math.exp(-5 * Math.max(0, t - HUP)) * Math.sin(Math.max(0, t - HUP) * 21);
  const tempo = t < T1A ? 0 : t < T2A ? 100 * seg(t, T1A, 3.1, aus) + noise2D('nd', f * 0.45, 0) * 0.45 : mix(100, 50, seg(t, T2A, HUP - 1 / FPS, io));
  const lenk = 1.6 * Math.sin(t * 1.9) * seg(t, T1A, T1E) * (1 - seg(t, T2A, T2E));
  const s50 = schildWelt(t), druck = druckBei(t);
  const rein = seg(t, HUP - 11 / FPS, HUP - 2 / FPS, lin) * (1 - seg(t, HUP + 0.52, HUP + 0.84, lin));
  const links = seg(t, T2E - 0.08, T2E + 0.24, aus);
  const u3 = seg(t, T3A, T3E, (u) => 0.7 * io(u) + 0.3 * ein(u)); // T3: die Welt fährt links hinaus
  const p3 = seg(t, T3A, T3E, lin);
  const strich = seg(t, hit(FRESSE0) + 0.05, hit(FRESSE0) + 0.36, aus);
  const plWeg = seg(t, T1A - 0.02, T1A + 0.34, ein);
  const d = t < APPA + 0.2 ? daumen(tz) : waDaumen(t);
  let inhalt: React.ReactNode;
  if (t < APPA) inhalt = <TikTok tz={tz} />;
  else if (t < APPB) {
    const pos = seg(t, APPA + 0.08, APPB - 0.08, io);
    inhalt = <AppUmschalter w={SC.w} h={SC.h} pos={pos} oeffnen={pos < 0.5 ? 1 - seg(t, APPA, APPA + 0.16, io) : seg(t, APPB - 0.16, APPB, io)} uhr="18:12" karten={[
      {app: 'tiktok', name: 'TikTok', inhalt: (w, h) => <TikTok tz={tz} w={w} h={h} />}, {app: 'whatsapp', name: 'WhatsApp', inhalt: (w, h) => <Whats t={t} w={w} h={h} />},
    ]} />;
  } else inhalt = <Whats t={t} />;
  const wisch = t > APPA - 0.05 && t < APPB + 0.05 ? cl((t - APPA + 0.05) / (APPB - APPA + 0.1)) : 0;
  return (
    <AbsoluteFill style={{background: P}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${Math.round(-1160 * u3)}px)`}}>
        <Kamera k={kw}><Svg>
          <AutoInnenG weg={wegBei(t)} tempo={tempo} lenk={lenk} abstand={abstand} bremse={t < TACHOE ? 0 : 1} hupe={druck} {...kante}
            draussen={t > T2A - 10 / FPS && <Schild50G x={s50.x} y={s50.y} r={s50.r} pfosten={s50.pfosten} scheibe={t < T3A} ziffern={t < T3A} ringP={t < T3A ? 1 : 0} />} />
          {links > 0 && <g clipPath="url(#s2kante)"><clipPath id="s2kante"><rect x={-600} y={-600} width={2400} height={600 + (kw.cy + (KANTE - 3 - 960) / kw.z)} /></clipPath>
            <g transform={`translate(${-420 * (1 - links)} ${520 * (1 - links)})`}><LenkHand x={LENKRAD.x} y={LENKRAD.y} f={f} lenk={lenk} klopf={0.5 + 0.5 * Math.sin(t * 9)} /></g>
            {[0, 1, 2].map((i) => { // drei Schallbögen laufen links von der Nabe weg, jeder 4 Frames nach dem vorigen, solange die Hand drückt
              const a = t - HUP - (i * 4) / FPS, p = cl(a / 0.42), r0 = 112 + 82 * (0.5 * p + 0.5 * aus(p)), w = 0.5 + 0.08 * p, zu = 1 - seg(p, 0.7, 1, io);
              const q = (g: number) => `${(LENKRAD.x + Math.cos(g) * r0).toFixed(1)} ${(LENKRAD.y + 14 + Math.sin(g) * r0).toFixed(1)}`;
              const d = `M ${q(Math.PI + w)} A ${r0.toFixed(1)} ${r0.toFixed(1)} 0 0 0 ${q(Math.PI - w)}`;
              return a >= 0 && p < 1 && <g key={i} fill="none" strokeLinecap="round"><path d={d} stroke={P} strokeWidth={(9 + 9.5) * zu} /><path d={d} stroke={K} strokeWidth={9 * zu} /></g>;
            })}
            {rein > 0 && <HupenHand x={LENKRAD.x} y={LENKRAD.y} f={f} rein={rein} druck={druck} />}</g>}
        </Svg></Kamera>
        {u3 > 0 && <div style={{position: 'absolute', left: 1077, top: 0, width: 7, height: KANTE + 3, background: K}} />}
      </div>
      {t >= T3A && <Svg><Schild50G {...schildFlug(p3, {x: insBild(KW_C, [S50.x, 0])[0], y: insBild(KW_C, [0, S50.y])[1], r: S50.r * KW_C.z})} /></Svg>}
      {fall < 1 && <div style={{position: 'absolute', inset: 0, transformOrigin: `${hm[0].toFixed(1)}px ${hm[1].toFixed(1)}px`, transform: `translate(${fx.toFixed(1)}px, ${fy.toFixed(1)}px) rotate(${(-34 * Math.pow(fall, 1.4) + kippB).toFixed(2)}deg)`}}>
        <Kamera k={hand}>
          <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={fAtem(f)} insel wisch={wisch < 1 ? wisch : 0} tipp={wisch > 0 && wisch < 1 ? 0 : d.tipp > 0 && d.tipp < 1 ? d.tipp : 0} ziel={d.ziel}>{inhalt}</PovHandyLinks>
        </Kamera>
      </div>}
      {f >= 1 && plWeg < 1 && <Kamera k={zoomUm(RUHE, [540, 680], schlag(t, hit(FRESSE0), 0.04))}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(-980 * plWeg).toFixed(1)}px)`}}>
          <div style={{position: 'absolute', left: PL.x, top: PL.y, width: PL.w, height: PL.h, background: P, borderRadius: 18}} />
          <Zeile y={PL.y + 26}><Wort t={t} a={1 / FPS} size={92}>HALT</Wort><Wort t={t} a={FRESSE0 - 0.16} size={92} last>DEINE</Wort></Zeile>
          <Zeile y={PL.y + 116}><Wort t={t} a={hit(FRESSE0)} size={FRESSE_PX} ls={-6} last>FRESSE</Wort></Zeile>
          <Rot d={rotStrichPfad({x: 540 - FRESSE_W / 2, y: PL.y + 116 + 0.865 * FRESSE_PX + 4, w: FRESSE_W, h: 36}, 'hk', 0.03)} p={strich} size={18} seed="hk" />
        </div>
      </Kamera>}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S3 KRANKENHAUS: 50 im Ring, Ring wird Herzlinie (T4), Zimmer, Push auf den Fahrer, Fragebogen
// =====================================================================================================
const [MOX, MOY] = raum(-0.2, 1.8, BETT.wand - 0.25); // Mitte des Monitors
const EKG: Pt[] = [[-46, 0], [-26, 0], [-20, -7], [-14, 0], [-8, 4], [-2, -24], [5, 15], [11, 0], [22, -6], [30, 0], [46, 0]];
const LINIE_Y = 872, ZM = 6.4;
const KM: Kam = umPunkt([MOX, MOY - 6], [540, LINIE_Y], ZM);
const EKG_BILD = 'M ' + EKG.map(([x, y]) => `${(540 + x * ZM).toFixed(1)} ${(LINIE_Y + y * ZM).toFixed(1)}`).join(' L ');
const R50 = 1.035; // die 50 wächst ganz langsam weiter, solange sie steht
const RING = schildRing(SCHILD50_GROSS.x, SCHILD50_GROSS.y, SCHILD50_GROSS.r * R50);
const LEHNE = 40;
const BA = bettAnker(LEHNE);
const PS = BA.massstab / 1090;
const KN: Kam = umPunkt([430, 780], [540, 800], 2.05);
const PULS = 1.25;
const Zimmer: React.FC<{t: number; f: number; forscherin?: number}> = ({t, f, forscherin = 0}) => {
  const red = seg(t, WIE3 - 0.1, WIE3 + 0.1, lin) * (1 - seg(t, 10.9, 11.05, lin));
  const stolz = seg(t, EHER - 0.1, EHER + 0.3, lin), daumenP = seg(t, PROFIS - 0.14, PROFIS + 0.16, lin);
  const pu = t < T4E + 0.3 ? 1 : ((t - T4E - 0.3) % PULS) / PULS;
  const fs = (BA.forscherin.massstab * 1.72) / 1010;
  const bettKante = raum(0, BETT.matratze + 0.16, BETT.hinten)[1];
  return (<>
    <Svg><KrankenzimmerG ebene="hinten" lehne={LEHNE} puls={pu} tropfen={(t * 0.8) % 1} /></Svg>
    {forscherin < 1 && <div style={{position: 'absolute', left: 0, top: 0, width: 2200, height: 1920, clipPath: `inset(0px 0px ${(1920 - bettKante).toFixed(1)}px 0px)`}}>
      <Forscherin x={BA.forscherin.fuss[0] + 700 * forscherin} y={BA.forscherin.fuss[1]} s={fs} f={f} spricht={red} flip /></div>}
    <Svg>
      <Unfallfahrer x={BA.huefte[0]} y={BA.huefte[1]} s={PS} f={f} lehne={LEHNE} decke={false} ausdruck="gelassen" nach="stolz" uebergang={stolz} stolz={stolz} daumen={daumenP}
        blick={[mix(0.75, 0.2, stolz), mix(-0.15, 0, stolz)]} />
      <KrankenzimmerG ebene="vorne" lehne={LEHNE} />
    </Svg>
  </>);
};
const BOGEN = {x: 140, y: 960, w: 740, h: 230, linie: 1050, l: 180, r: 840};
const REGLER0 = mix(BOGEN.l, BOGEN.r, 0.5), REGLER1 = mix(BOGEN.l, BOGEN.r, 0.8); // gleitet auf 80 %, nicht ans Ende
const reglerX = (t: number) => mix(REGLER0, REGLER1, seg(t, EHER - 0.02, PROFIS + 0.1, (u) => 0.5 * io(u) + 0.5 * sanft(u)));
const Fragebogen: React.FC<{t: number; regler?: boolean}> = ({t, regler = true}) => {
  const {x, y, w, h, linie, l, r} = BOGEN;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill={P} stroke={K} strokeWidth={6} />
      <path d={`M ${l} ${linie} L ${r} ${linie}`} stroke={K} strokeWidth={6} strokeLinecap="round" />
      {[0, 0.25, 0.5, 0.75, 1].map((q) => <path key={q} d={`M ${mix(l, r, q)} ${linie - 13} L ${mix(l, r, q)} ${linie + 13}`} stroke={K} strokeWidth={4} strokeLinecap="round" />)}
      <text x={l - 10} y={1148} fontFamily={F.sans} fontWeight={700} fontSize={44} letterSpacing={-0.5} fill={K}>SEHR SCHLECHT</text>
      <text x={r + 10} y={1148} textAnchor="end" fontFamily={F.sans} fontWeight={700} fontSize={44} letterSpacing={-0.5} fill={K}>PROFI</text>
      {regler && <circle cx={reglerX(t)} cy={linie} r={27} fill={P} stroke={K} strokeWidth={14} />}
    </g>
  );
};
const Quelle: React.FC<{t: number}> = ({t}) => {
  const o = seg(t, T4E, T4E + 0.2, lin) * (1 - seg(t, T5A, T5A + 0.15, lin));
  return o <= 0 ? null : <div style={{position: 'absolute', left: 100, top: 1484, width: 780, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 32, color: G, opacity: o}}>Preston &amp; Harris 1965</div>;
};
const zimmerKamera = (t: number): Kam => {
  if (t < T4E + 0.02) return kamMix(KM, RUHE, seg(t, T4O - 2 / FPS, T4E, (u) => 0.5 * io(u) + 0.5 * sanft(u)));
  const nah = seg(t, WIE3 - 0.12, WIE3 + 0.62, sanft);
  const k = nah < 1 ? kamMix(RUHE, KN, nah) : KN;
  return zoomUm(k, [540, 800], mix(1, 1.03, seg(t, WIE3 + 0.5, T5A, lin)));
};
const imRahmen = (kinder: React.ReactNode, y = KANTE, strich = true) => (
  <>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: y, overflow: 'hidden'}}>{kinder}</div>
    {strich && <div style={{position: 'absolute', left: 0, top: y - 3, width: 1080, height: 6, background: K}} />}
  </>
);
const Krankenhaus: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t < T4A) {
    const s = mix(1, R50, seg(t, T3E, T4A, sanft));
    return <AbsoluteFill style={{background: P}}><Svg><Schild50G {...SCHILD50_GROSS} r={SCHILD50_GROSS.r * s} /></Svg></AbsoluteFill>;
  }
  const u = seg(t, T4A + 0.03, T4M, io);
  const auf = seg(t, T4M - 1 / FPS, T4O, aus); // Monitor geht an: aus der Linie öffnet sich das schwarze Bild
  const k = zimmerKamera(t);
  const kreis = seg(t, T4O - 2 / FPS, T4E - 0.1, ein) * 2300;
  const [mx, my] = insBild(k, [MOX, MOY]);
  const raus = seg(t, WIE3 - 0.1, WIE3 + 0.5, ein);
  const hoch = seg(t, SELBST - 0.08, SELBST + 0.3, (v) => aus(v));
  if (t < T4O - 1.5 / FPS) return (
    <AbsoluteFill style={{background: P}}>
      <Versinken z={1 - seg(t, T4A, T4A + 0.3, ein)} y={LINIE_Y + 4} hoehe={330}><Svg>
        <text x={540 - 270 * R50 * 0.012} y={760 + 270 * R50 * 0.402} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={270 * R50 * 1.111} letterSpacing={-270 * R50 * 0.045} fill={K}>50</text></Svg></Versinken>
      <Svg>
        <circle cx={540} cy={760} r={270 * R50 - 2.5} fill="none" stroke={K} strokeWidth={5} pathLength={1} transform="rotate(90 540 760)" strokeDasharray={`${Math.max(0, 1 - seg(t, T4A, T4A + 0.2, io))} 2`} />
        <Strich d={biege(RING, EKG_BILD, u, 160, Math.pow(u, 1.5))} s={mix(schildStrich(270 * R50), 3.5 * ZM, u)} />
        {auf > 0 && <><rect x={540 - 66 * ZM} y={LINIE_Y + 6 * ZM - 46 * ZM * auf} width={132 * ZM} height={92 * ZM * auf} rx={10 * ZM} fill={K} /><Strich d={EKG_BILD} s={3.5 * ZM} c={P} z={1} /></>}
      </Svg>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{background: P}}>
      {imRahmen(<>
        <div style={{position: 'absolute', inset: 0, height: 1920, clipPath: t < T4E ? `circle(${Math.max(1, kreis).toFixed(0)}px at ${mx.toFixed(1)}px ${my.toFixed(1)}px)` : undefined}}><Kamera k={k}><Zimmer t={t} f={f} forscherin={raus} /></Kamera></div>
        {t < T4E && <Svg><g transform={`translate(${mx.toFixed(2)} ${my.toFixed(2)}) scale(${k.z.toFixed(4)})`}><rect x={-66} y={-46} width={132} height={92} rx={10} fill={K} />
          <path d={'M ' + EKG.map(([x, y]) => `${x} ${y - 6}`).join(' L ')} fill="none" stroke={P} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" /></g></Svg>}
        {hoch > 0 && <Svg><g transform={`translate(0 ${((1 - hoch) * 300).toFixed(1)})`}><Fragebogen t={t} /></g></Svg>}
      </>, KANTE, false)}
      <div style={{position: 'absolute', left: 540 - 540 * seg(t, T4O, T4E, io), width: 1080 * seg(t, T4O, T4E, io), top: KANTE - 3, height: 6, background: K}} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S4 GLEICHE ZEICHNUNG: Fahrer grau, Umblättern, Fahrer rot. T5 davor (Regler wird Lenkrad), T7 danach (Rückseite wird Display).
// =====================================================================================================
const FA = {x: 424, y: 529, s: 0.85};
const FK = 1207; // gerade Unterkante der Figur
const LR = {x: FA.x + LENKRAD_SEITE.mitte[0] * FA.s, y: FA.y + LENKRAD_SEITE.mitte[1] * FA.s, rx: LENKRAD_SEITE.rx * FA.s, ry: LENKRAD_SEITE.ry * FA.s, w: LENKRAD_SEITE.dicke * FA.s};
const Stempel: React.FC<{t: number; a: number; text: string}> = ({t, a, text}) => {
  if (t < a) return null;
  const s = mix(1.5, 1, federSchwing(t - a, 16, 24)), w = textBreite(text, 110, 800) + 76;
  return (
    <Svg o={cl((t - a) * 22)}><g transform={`translate(540 276) rotate(-4) translate(0 74) scale(${s.toFixed(4)}) translate(0 -74)`}>
      <rect x={-w / 2} y={-74} width={w} height={148} rx={16} fill={P} stroke={K} strokeWidth={10} /><rect x={-w / 2 + 13} y={-61} width={w - 26} height={122} rx={8} fill="none" stroke={K} strokeWidth={3} />
      <text x={0} y={40} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={110} letterSpacing={0} fill={K}>{text}</text>
    </g></Svg>
  );
};
const FahrerBild: React.FC<{t: number; f: number; du?: boolean; k?: Kam; stempel?: boolean}> = ({t, f, du, k = RUHE, stempel = true}) => {
  const blick = seg(t, HANDY5 - 0.42, HANDY5 + 0.02, lin);
  const fig = <Fahrer x={FA.x} y={FA.y} s={FA.s} f={f} blick={blick} ausdruck="gelassen" nach="abgelenkt" uebergang={blick} lenken={2.4 * Math.sin(t * 2.3)} tippen={blick >= 1 ? t * 2.6 : 0} pulli={du ? 'rot' : 'grau'} />;
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}>{imRahmen(<Svg>{fig}</Svg>, FK)}{stempel && <Stempel t={t} a={hit(du ? WICHTIG : IDIOT)} text={du ? 'WICHTIG' : 'IDIOT'} />}</Kamera>
    </AbsoluteFill>
  );
};
const kreisPfad = (x: number, y: number, rx: number, ry: number, rot = 0) => {
  const a = (rot * Math.PI) / 180, q = (i: number) => { const w = (i / 48) * 2 * Math.PI, px = Math.cos(w) * rx, py = Math.sin(w) * ry; return `${(x + px * Math.cos(a) - py * Math.sin(a)).toFixed(1)} ${(y + px * Math.sin(a) + py * Math.cos(a)).toFixed(1)}`; };
  return 'M ' + Array.from({length: 48}, (_, i) => q(i)).join(' L ') + ' Z';
};
const T5: React.FC<{t: number; f: number}> = ({t, f}) => {
  const p = seg(t, T5A, T5E, lin);
  const u = seg(p, 0.04, 0.72, io), runter = seg(p, 0, 0.55, ein) * 1300, auf = seg(p, 0.42, 1, (v) => cl(v) * cl(v)) * 1350;
  const m: Pt = [mix(reglerX(T5A), LR.x, u), mix(BOGEN.linie, LR.y, u) - 60 * Math.sin(Math.PI * u)];
  const kf = u < 1 ? 1 + 0.14 * Math.sin(Math.PI * u) : 1;
  return (
    <AbsoluteFill style={{background: P}}>
      {p < 0.6 && imRahmen(<div style={{position: 'absolute', inset: 0, height: 1920, transform: `translateY(${runter.toFixed(1)}px)`}}>
        <Kamera k={zimmerKamera(t)}><Zimmer t={t} f={f} forscherin={1} /></Kamera><Svg><Fragebogen t={t} regler={false} /></Svg></div>, KANTE, false)}
      <div style={{position: 'absolute', left: 0, top: mix(KANTE, FK, seg(p, 0.3, 0.8, io)) - 3, width: 1080, height: 6, background: K}} />
      <Svg><path d={kreisPfad(m[0], m[1], mix(27, LR.rx, u) * kf, mix(27, LR.ry, u) * kf, LENKRAD_SEITE.kipp * u)} fill={u < 0.35 ? P : 'none'} stroke={K} strokeWidth={mix(14, LR.w, u)} strokeLinejoin="round" /></Svg>
      {auf > 0 && <Vollbild clip={`circle(${auf.toFixed(0)}px at ${LR.x}px ${LR.y}px)`}><FahrerBild t={t} f={f} /></Vollbild>}
    </AbsoluteFill>
  );
};
const T7: React.FC<{t: number; f: number}> = ({t, f}) => {
  const p = seg(t, T7A, T7E, lin), u = 0.55 * io(p) + 0.45 * sanft(p);
  // Rückseite des Handys im Fahrerbild: Mitte (196, 418), 84 x 172, Drehung 11 Grad
  const a = (11 * Math.PI) / 180, m0: Pt = [FA.x + (196 + 8 * Math.sin(a)) * FA.s, FA.y + (418 - 8 * Math.cos(a)) * FA.s];
  const w = mixZ(84 * FA.s, 520, u), h = mixZ(172 * FA.s, 1000, u), m = mixP(m0, [540, 720], u);
  const k: Kam = {...umPunkt(m0, m, w / (84 * FA.s))};
  const deck = seg(p, 0.04, 0.42, io); // schwarze Fläche läuft von oben über die Finger, solange die Fahrt schnell ist
  const rot = 11 * (1 - io(cl(p * 1.15)));
  const weg = seg(p, 0.5, 1, ein), frei = 1500 * seg(p, 0.5, 0.97, (v) => Math.pow(cl(v), 1.7)); // Hand und Fahrer fahren an den Rändern hinaus, dahinter ist Papier
  // Die Bildkante wandert mit bis KANTE und bleibt dort: darunter ist immer Papier, der Untertitel steht frei
  const gr = 1 + 1.3 * weg, yk = Math.min(KANTE, m[1] + (insBild(k, [0, FK])[1] - m[1]) * gr), lb = 1080 * (1 - seg(p, 0.55, 0.95, io));
  return (
    <AbsoluteFill style={{background: P}}>
      {imRahmen(<>{frei < 1100 && <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${m[0]}px ${m[1]}px`, transform: `scale(${(1 + 1.3 * weg).toFixed(3)})`}}><FahrerBild t={T7A} f={T7A * FPS} du k={k} /></div>}
      {frei > 0 && frei < 1100 && <Svg><circle cx={m[0]} cy={m[1]} r={frei} fill={P} /></Svg>}</>, yk, false)}
      {lb > 160 && <div style={{position: 'absolute', left: 540 - lb / 2, width: lb, top: yk - 3, height: 6, background: K}} />}
      <div style={{position: 'absolute', left: m[0] - w / 2, top: m[1] - h / 2, width: w, height: h, transform: `rotate(${rot.toFixed(2)}deg)`, clipPath: `inset(0px 0px ${((1 - deck) * 100).toFixed(1)}% 0px)`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: mix(15 * FA.s, 67, u), background: K}} />
      </div>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S5 SCHWARZER SPIEGEL und Umkehrung: Gesicht im Display, Tusche läuft über, Straße bei Nacht, Kreuz
// =====================================================================================================
const Spiegel: React.FC<{t: number; f: number}> = ({t, f}) => {
  const da = seg(t, T7E - 1 / FPS, T7E + 0.24, io);
  const weit = seg(t, ANGST7 - 0.02, ANGST7 + 0.18, io), runter = seg(t, BLICK7 - 0.03, BLICK7 + 0.24, lin);
  const s = mix(1, 1.045, seg(t, T7E, T8A, sanft));
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={zoomUm(zoomUm(RUHE, [540, 720], s), [540, 720], schlag(t, hit(BLICK7), 0.05))}>
        <div style={{position: 'absolute', left: 280, top: 220, width: 520, height: 1000, borderRadius: 67, background: K, overflow: 'hidden'}}>
          <svg width={520} height={1000} viewBox="280 220 520 1000" style={{position: 'absolute', left: 0, top: 0}}>
            <g opacity={da}><rect x={292} y={232} width={496} height={976} rx={56} fill="none" stroke={G} strokeWidth={2.5} />
            <rect x={478} y={254} width={124} height={34} rx={17} fill={K} stroke={G} strokeWidth={2} /></g>
            <g opacity={da}><SpiegelKopf x={545} y={740} s={2} f={f} weit={weit} runter={runter} blink={lid(t, E.warum6 + 0.62)} /></g>
          </svg>
        </div>
      </Kamera>
    </AbsoluteFill>
  );
};
const STOPP = JEMAND - T8A - 0.12;
// Vor T9 ziehen sich beide Linien des Kreuzes in ihren Schnittpunkt zurück, erst danach schrumpft das Schwarz
const KX: Pt = [529, 669];
const Nacht: React.FC<{t: number}> = ({t}) => {
  const u = seg(t, T9A - 3 / FPS, T9S, io);
  return (
    <Svg>
      <rect width={1080} height={1920} fill={K} />
      {u > 0 && <clipPath id="kzw"><rect x={KX[0] - 40} y={mix(500, KX[1], u)} width={80} height={mix(990, KX[1], u) - mix(500, KX[1], u)} /><rect x={mix(370, KX[0], u)} y={KX[1] - 30} width={mix(690, KX[0], u) - mix(370, KX[0], u)} height={60} /></clipPath>}
      {u < 1 && <g clipPath={u > 0 ? 'url(#kzw)' : undefined}><StrasseNachtG weg={nachtWeg(t - T8A, STOPP, 0.42)} kreuz={seg(t, STIRBT, STIRBT + 0.55, lin)} /></g>}
    </Svg>
  );
};

// =====================================================================================================
// S6 DIE HECKSCHEIBE IST DERSELBE SCHWARZE SPIEGEL. T9: das Schwarz schrumpft auf die Scheibe, darin gehen zwei Augen auf.
// T10: Augen zu, das Schwarz sinkt wie eine Scheibe weg, Fahrt hinein.
// =====================================================================================================
const AU = {x: 600, y: 1130, s: 2.1};
const GLAS_M: Pt = [AU.x, AU.y - 228 * AU.s];
// Die Angst: zwei große Augen in der ganz schwarzen Heckscheibe, sonst nichts. Kein Gesicht, sonst liest man einen fremden Mitfahrer.
// Einheiten wie AutoHeckG. Die Augen öffnen sich aus einer Linie, folgen dir und schließen sich vor T10.
const ScheibenAuge: React.FC<{sei: 1 | -1; auf: number; bx: number; by: number}> = ({sei, auf, bx, by}) => {
  // lokal liegt die Nase links, sei = -1 spiegelt. Oberlid flach und nach innen gesenkt: starrer Blick
  const o = (y: number) => (6 + (y - 6) * auf).toFixed(2), u = (y: number) => (6 + (y - 6) * (0.25 + 0.75 * auf)).toFixed(2);
  const lid = `M -36 9 C -26 ${o(-13)} -8 ${o(-24)} 10 ${o(-23)} C 24 ${o(-22)} 34 ${o(-10)} 39 2`;
  const auge = `${lid} C 28 ${u(17)} 12 ${u(23)} -6 ${u(22)} C -20 ${u(21)} -30 ${u(16)} -36 9 Z`;
  const ix = 2 + sei * bx, iy = 0 + by, id = `sa36${sei}`;
  return (
    <g transform={`translate(${sei * 49} -226) scale(${sei} 1)`}>
      <clipPath id={id}><path d={auge} /></clipPath>
      {auf > 0.05 && <g clipPath={`url(#${id})`}>
        <rect x={-45} y={-32} width={92} height={62} fill={P} />
        <circle cx={ix} cy={iy} r={15.5} fill={K} /><circle cx={ix} cy={iy} r={13.2} fill={G} />
        <path d={Array.from({length: 22}, (_, i) => { const w = (i / 22) * Math.PI * 2, r1 = 13 - (i % 2) * 2.2; return `M ${(ix + Math.cos(w) * 7).toFixed(1)} ${(iy + Math.sin(w) * 7).toFixed(1)} L ${(ix + Math.cos(w) * r1).toFixed(1)} ${(iy + Math.sin(w) * r1).toFixed(1)}`; }).join(' ')} stroke={K} strokeWidth={0.9} fill="none" />
        <circle cx={ix} cy={iy} r={6.4} fill={K} /><circle cx={ix + sei * 4} cy={iy - 5} r={2.6} fill={P} />
        <path d={Array.from({length: 13}, (_, i) => { const x = -28 + i * 5, y = -23 + Math.pow((x - 8) / 38, 2) * 17; return `M ${x} ${o(y - 2)} L ${x - 1.5} ${(Number(o(y)) + 5 + (i % 3) * 1.4).toFixed(1)}`; }).join(' ')} stroke={K} strokeWidth={0.9} fill="none" />
      </g>}
      <path d={lid} stroke={P} strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d={`M -24 ${o(-22)} C -10 ${o(-32)} 14 ${o(-33)} 30 ${o(-22)}`} stroke={P} strokeWidth={1.4} strokeLinecap="round" fill="none" opacity={cl(auf * 3)} />
    </g>
  );
};
const HeckSpiegel: React.FC<{t: number; f: number}> = ({t}) => {
  if (t < T9E - 1 / FPS) return null;
  const auf = seg(t, T9E, T9E + 0.3, aus) * (1 - seg(t, T10A - 6 / FPS, T10A - 1 / FPS, io)) * (1 - lid(t, (E.nicht8 ?? wortZeit(8, 'nicht')) + 0.32));
  // Blick geht erst geradeaus, dann hinunter zu dir und bleibt dort, mit winzigem Zittern
  const hin = seg(t, T9E + 0.32, T9E + 0.5, io), zit = Math.sin(t * 23) * 0.35;
  return (
    <g>
      <ScheibenAuge sei={-1} auf={auf} bx={-7 * hin + zit} by={6 * hin} />
      <ScheibenAuge sei={1} auf={auf} bx={-7 * hin + zit} by={6 * hin} />
      <path d="M 100 -262 L 92 -240 M 108 -238 L 101 -219" stroke={G} strokeWidth={1.6} strokeLinecap="round" fill="none" />
    </g>
  );
};
const HeckAuto: React.FC<{t: number; f: number; spiegel?: boolean; du?: boolean}> = ({t, f, spiegel = true, du = true}) => {
  const zu = seg(t, TUER - 6 / FPS, TUER, (v) => Math.pow(cl(v), 2.2)); // langsam los, schnell ins Schloss
  const n = (t - TUER) * FPS, wipp = n > 0 && n < 16 ? 4.6 * Math.exp(-0.25 * n) * Math.sin((2 * Math.PI * n) / 8) : 0; // federt 6 px nach
  const komm = seg(t, T9A + 0.3, T9E + 0.12, aus), zur = seg(t, NICHT8 - 0.03, NICHT8 + 0.25, aus);
  return (
    <>
      <Svg><AutoHeckG x={AU.x} y={AU.y} s={AU.s} tuer={zu} wippen={wipp} fenster="dunkel" glanz={false} wischer={false} kennzeichen="DU">
        {spiegel && <HeckSpiegel t={t} f={f} />}
      </AutoHeckG></Svg>
      {du && <DuVonHinten x={150 - 620 * (1 - komm) - 40 * zur} y={1990 + 260 * (1 - komm) + 40 * zur} s={0.75} f={f} blick={0.35} neig={-2.5 * zur} />}
    </>
  );
};
const S_VOLL = 32; // so groß deckt die Scheibenform das ganze Bild
const T9: React.FC<{t: number; f: number}> = ({t, f}) => {
  if (t < T9S) return <Nacht t={t} />;
  const p = seg(t, T9S - 0.5 / FPS, T9E, lin), u = 1 - Math.pow(1 - p, 1.7); // gleichmäßig schrumpfen, sonst springt Schwarz in einem Bild auf Papier
  const s = mixZ(S_VOLL, AU.s, u), auf = seg(p, 0.6, 0.92, (v) => Math.pow(cl(v), 1.2)) * 1250;
  return (
    <AbsoluteFill style={{background: P}}>
      {auf > 0 && <Vollbild clip={`circle(${auf.toFixed(0)}px at ${GLAS_M[0]}px ${GLAS_M[1]}px)`}><HeckAuto t={t} f={f} spiegel={false} du={false} /></Vollbild>}
      <AngstDu t={t} f={f} />
      <Svg><path d={HECK_SCHEIBE} fill={K} transform={`translate(${GLAS_M[0]} ${GLAS_M[1]}) scale(${s.toFixed(4)}) translate(0 228)`} /></Svg>
    </AbsoluteFill>
  );
};
const AngstDu: React.FC<{t: number; f: number}> = ({t, f}) => {
  const komm = seg(t, T9A + 0.3, T9E + 0.12, aus);
  return komm <= 0 ? null : <DuVonHinten x={150 - 620 * (1 - komm)} y={1990 + 260 * (1 - komm)} s={0.75} f={f} blick={0.35} />;
};
const T10: React.FC<{t: number; f: number}> = ({t, f}) => {
  const p = seg(t, T10A, T10E, lin), u = 0.5 * ein(p) + 0.5 * io(p), v = 0.5 * io(p) + 0.5 * sanft(p);
  const z = mixZ(1, 26, u), ps = mixP(GLAS_M, [540, 700], io(p));
  const ks = umPunkt(GLAS_M, ps, z);
  // Der Innenraum liegt weiter weg als die Scheibe, darum wächst er langsamer (Tiefe statt Ausschnitt)
  const q = 0.5 * z, si = p <= 0 ? 0.5 : q / Math.pow(1 + Math.pow(q, 10), 0.1), ki = umPunkt([540, 560], mixP(ps, [540, 560], v), si);
  const clip = `translate(${ps[0]} ${ps[1]}) scale(${z * AU.s}) translate(0 228)`;
  const links = 620 * ein(cl(p * 1.5)), sink = seg(p, 0.02, 0.46, (v) => Math.pow(cl(v), 1.5)), lb = 1080 * seg(p, 0.16, 0.44, aus);
  return (
    <AbsoluteFill style={{background: P}}>
      {imRahmen(<><div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>{p < 0.97 && <Kamera k={ks}><HeckAuto t={T10A} f={f} spiegel={false} du={false} /></Kamera>}
      <Svg><defs><clipPath id="gl10"><path d={HECK_SCHEIBE} transform={clip} /></clipPath></defs></Svg>
      <div style={{position: 'absolute', inset: 0, clipPath: p < 0.97 ? 'url(#gl10)' : undefined}}><AbsoluteFill style={{background: P}} /><Kamera k={ki}><Rueckbank t={t} f={f} kanteY={KANTE} /></Kamera></div>
      {/* Das Schwarz sinkt weg wie eine Scheibe und gibt den Innenraum frei */}
      {sink < 1 && <Svg><g clipPath="url(#gl10)"><g transform={`${clip} translate(0 ${(108 * sink).toFixed(2)})`}><path d={HECK_SCHEIBE} fill={K} stroke={K} strokeWidth={2} /><clipPath id="sk10"><path d={HECK_SCHEIBE} /></clipPath><g clipPath="url(#sk10)" opacity={1 - seg(p, 0.02, 0.2, lin)}><HeckSpiegel t={T10A} f={f} /></g></g></g></Svg>}</div></>, KANTE, false)}
      {lb > 160 && <div style={{position: 'absolute', left: 540 - lb / 2, width: lb, top: KANTE - 3, height: 6, background: K}} />}
      {links < 620 && <DuVonHinten x={110 - links * 1.4} y={2030 + links} s={0.75 * mixZ(1, 1.6, cl(p * 1.5))} f={f} blick={0.35} neig={-2.5} />}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S7 GLÜCKSBRINGER und S8 SPIEGEL
// =====================================================================================================
const augenBlick = (t: number): Pt => { const u = seg(t, 27.72, 27.88, io); return [mix(-0.75, 0, u), mix(0.35, 0, u)]; };
const Augen: React.FC<{t: number; f: number; zu?: number}> = ({t, f, zu = 0}) => (
  <SpiegelAugen x={0} y={0} b={728} h={198} f={f} blick={augenBlick(t)} blink={Math.max(zu, lid(t, 27.68, 28.72))} weit={0.12 * seg(t, E.steuer10, E.steuer10 + 0.2)} />
);
const Rueckbank: React.FC<{t: number; f: number; kanteY: number; strich?: number}> = ({t, f, kanteY, strich = 6}) => {
  const pendel = glueckPendel(t - T10E + 0.12, 8) * (1 - seg(t, EINFACH, EINFACH + 0.3, io));
  const ruck = t > EINFACH ? 1.4 * Math.exp(-7 * (t - EINFACH)) * Math.sin((t - EINFACH) * 24) : 0;
  const faellt = 900 * seg(t, TSA, TSA + 0.4, ein);
  return (
    <Svg>
      <AutoRueckbankG abstand={null} tempo={0} kante={kanteY} kanteStrich={strich} spiegel={<Augen t={t} f={f} />} />
      {faellt < 900 && <g clipPath="url(#rbk)"><clipPath id="rbk"><rect x={-900} y={-900} width={2900} height={900 + kanteY - strich / 2} /></clipPath>
        <GluecksSchildG y={412 + faellt} schwingen={pendel + ruck} glueck={seg(t, GLUECK9 - 0.04, GLUECK9 + 0.14, io)} koennen={seg(t, hit(KOENNEN), hit(KOENNEN) + 0.18, io)} strich={seg(t, hit(EINFACH), hit(EINFACH) + 0.26, aus)} /></g>}
    </Svg>
  );
};
const KS: Kam = umPunkt([540, 389], [540, 640], 5);
const Gluecksbringer: React.FC<{t: number; f: number}> = ({t, f}) => {
  const ruhig = zoomUm(RUHE, [540, 640], mix(1, 1.035, seg(t, T10E, TSA, sanft))); // ganz leichte Fahrt, das Bild steht nie tot
  const k = kamMix(ruhig, KS, seg(t, TSA, TSE, (u) => 0.5 * io(u) + 0.5 * sanft(u)));
  const kk = t < TSE ? k : zoomUm(KS, [540, 640], mix(1, 1.02, seg(t, TSE, T11A, lin)));
  return <AbsoluteFill style={{background: P}}><Kamera k={kk}><Rueckbank t={t} f={f} kanteY={kk.cy + (KANTE - 960) / kk.z} strich={6 / kk.z} /></Kamera></AbsoluteFill>;
};
// Der Spiegel selbst fliegt nach vorn, im Hintergrund bleibt an seiner Stelle Papier
const SPIEGEL_LOCH = "path(evenodd, 'M 0 0 H 1080 V 1920 H 0 Z M 90 470 H 990 V 850 H 90 Z')";
// T11: der Spiegel dreht sich zum Handy, die Kamera senkt sich dabei von der Scheibe auf das Lenkrad
const T11: React.FC<{t: number; f: number}> = ({t, f}) => {
  const p = seg(t, T11A, T11E, lin), u = 0.5 * io(p) + 0.5 * sanft(p);
  const s = SC.w * HS * 0.86;
  const augenZu = seg(t, T11A - 1 / FPS, T11A + 5 / FPS, io); // Augen zu, dann füllt sich das Glas von unten mit Schwarz, zuletzt geht das Display an
  const schwarz = seg(t, T11A + 4.5 / FPS, T11A + 9 / FPS, lin), an = seg(t, T11A + 12.5 / FPS, T11E - 0.5 / FPS, lin);
  return (
    <AbsoluteFill style={{background: P}}>
      {imRahmen(<><div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${Math.round(-1920 * u)}px)`, clipPath: p > 0 ? SPIEGEL_LOCH : undefined}}>
        <Kamera k={zoomUm(KS, [540, 640], 1.02)}><Svg><AutoRueckbankG abstand={null} tempo={0} spiegel={<Augen t={t} f={f} />} /></Svg></Kamera></div>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${1920 - Math.round(1920 * u)}px)`}}><Kamera k={KW0}><Svg><AutoInnenG weg={0} tempo={0} abstand={null} /></Svg></Kamera></div></>, mix(KANTE, 1940, seg(p, 0, 0.5, io)))}
      <Svg><InnenspiegelG s={1.02} morph={p} glas={schwarz <= 0}>
        {schwarz < 1 && <Augen t={t} f={f} zu={augenZu} />}
        {schwarz > 0 && <rect x={-900} y={mix(460, -900, schwarz)} width={1800} height={1900} fill={K} />}
        {an > 0 && <g transform={`scale(${s / SC.w})`} opacity={an}><foreignObject x={-SC.w / 2} y={-SC.h / 2} width={SC.w} height={SC.h}><TikTok tz={t} /></foreignObject></g>}
      </InnenspiegelG></Svg>
      <Kamera k={KH0}><PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={fAtem(f)} geraet={false} greif={seg(p, 0.45, 1, lin) * 0.62} /></Kamera>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S8 (Kommentare), S9 FOLGEN und LOOP: Ich-Sicht am Lenkrad wie in Frame 0
// =====================================================================================================
const KN_BILD: Pt = [SO[0] + 358 * KPT * HS, SO[1] + (H_PT - 330 + 22) * KPT * HS];
const K_KNOPF: Kam = umPunkt(KN_BILD, [690, 900], 1.8); // Lage der Folgen-Szene ab t 0,45
const FELD_LEER = imHandy(tiktokFeldBox(SC.w, SC.h, 1, false, ''));
const Ende: React.FC<{t: number; f: number}> = ({t, f}) => {
  const hin = seg(t, ZUA + 0.04, TAP - 0.04, io), zur = seg(t, RUECKA, RUECKE, sanft), n = hin * (1 - zur);
  const atmen = mix(1, 1.02, seg(t, TAP, RUECKA, lin)); // steht nie ganz still
  const kh = zoomUm(kamMix(KH0, K_KNOPF, n), [690, 900], mix(1, atmen, n));
  const kw = zoomUm(KW0, [540, 1000], mixZ(1, 1.35, n));
  const kwv: Kam = {...kw, cx: mix(kw.cx, kw.cx + 110, n)};
  const offen = 1 - seg(t, ZUA, ZUE, io) + seg(t, WAS - 0.06, WAS + 0.3, aus);
  const kreis = seg(t, KREIS, KREIS + 0.34, aus), kreisWeg = 1 - seg(t, ZUA - 0.03, ZUA + 0.1, io);
  const dt = t - TAP;
  const punkt = dt > -0.08 && dt < 0.4 ? {r: 30 + 22 * seg(dt, 0, 0.4, io), o: 0.38 * (dt < 0 ? (dt + 0.08) / 0.08 : 1 - seg(dt, 0.05, 0.4, io))} : null;
  const d = daumen(t);
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={kwv}><Svg><AutoInnenG weg={0} tempo={0} abstand={null} /></Svg></Kamera>
      <Kamera k={kh}>
        <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={fAtem(f)} insel greif={mix(0.62, 1, seg(t, T11E, T11E + 0.14, aus))} tipp={d.tipp > 0 && d.tipp < 1 ? d.tipp : 0} ziel={d.ziel}>
          <TikTok tz={t} offen={offen} folgen={dt >= 0 ? dt : undefined} />
        </PovHandyLinks>
        <Rot d={rotKreisPfad(FELD_LEER, 'tk', 22)} p={kreis} size={15} seed="tk" o={kreisWeg} />
        {punkt && <div style={{position: 'absolute', left: KN_BILD[0] - punkt.r, top: KN_BILD[1] - punkt.r, width: punkt.r * 2, height: punkt.r * 2, borderRadius: '50%', background: '#FFFFFF', opacity: punkt.o}} />}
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
  if (t < T3E) return <Steuer t={t} f={f} />;
  if (t < T5A) return <Krankenhaus t={t} f={f} />;
  if (t < T5E) return <T5 t={t} f={f} />;
  if (t < T6A) return <FahrerBild t={t} f={f} />;
  if (t < T6E) return <Umblaettern p={(t - T6A) / (T6E - T6A)} alt={<FahrerBild t={t} f={f} />} neu={<FahrerBild t={t} f={f} du />} />;
  if (t < T7A) return <FahrerBild t={t} f={f} du />;
  if (t < T7E) return <T7 t={t} f={f} />;
  if (t < T8A) return <Spiegel t={t} f={f} />;
  if (t < T8E) return <Tuscheflaeche p={(t - T8A) / (T8E - T8A)} alt={<Spiegel t={t} f={f} />} neu={<Nacht t={t} />} von={[540, 720]} start={200} />;
  if (t < T9A) return <Nacht t={t} />;
  if (t < T9E) return <T9 t={t} f={f} />;
  if (t < T10A) return <AbsoluteFill style={{background: P}}><HeckAuto t={t} f={f} /></AbsoluteFill>;
  if (t < T10E) return <T10 t={t} f={f} />;
  if (t < T11A) return <Gluecksbringer t={t} f={f} />;
  if (t < T11E) return <T11 t={t} f={f} />;
  return <Ende t={t} f={f} />;
};

// ---------- Untertitel nach CI 2.0: y 1250 bis 1420, x 100 bis 880, Inter Tight 600, gesprochenes Wort Tusche, kommende Grau ----------
const NO_CAP = new Set([0]);
const wortNorm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
// Bildwörter stehen groß im Bild und fehlen im Untertitel
const imBildwort = (w: Wd) => (w.line === 5 && ['idiot', 'wichtig'].includes(wortNorm(w.text))) || (w.line === 9 && ['glück', 'einfach', 'können'].includes(wortNorm(w.text)));
const PLAKETTE = new Set([10, 11, 12]);
const SCHMAL = new Set([11, 12]);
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
// Zwei Zeilen möglichst gleich lang, nie ein einzelnes kurzes Wort in der zweiten
// Lage der Zeile (x, Breite): am Steuer und auf dem Handy rechts neben Ärmel und Daumen, in der Folgen-Szene links neben der App-Leiste
const lage = (c: {li: number; ws: Wd[]}): [number, number] => {
  if (c.li === 1) return [455, 425];
  if (c.li === 10 && c.ws[0].start > T11A - 0.1) return [250, 630];
  if (c.li === 11) return c.ws[0].start < RUECKA ? [100, 540] : c.ws[0].start < E.was11 - 0.05 ? [200, 500] : [430, 450];
  return c.li === 12 ? [460, 420] : [100, 780];
};
const umbruch2 = (ws: Wd[], max: number): (Wd | null)[] => {
  const b = (a: Wd[]) => textBreite(a.map((w) => w.text).join(' '), 56, 600);
  if (b(ws) <= max) return ws;
  let best = 1, bs = 1e9;
  for (let k = 1; k < ws.length; k++) { const m = Math.max(b(ws.slice(0, k)), b(ws.slice(k))) - (/[.,:!?]$/.test(ws[k - 1].text) ? 60 : 0); if (m < bs) { bs = m; best = k; } }
  return [...ws.slice(0, best), null, ...ws.slice(best)];
};
// Ein ausgelassenes Bildwort trennt die Sätze, sonst liefen sie im Untertitel ineinander
const saetze = (ws: Wd[]): Wd[][] => ws.reduce<Wd[][]>((a, w) => { if (imBildwort(w)) a.push([]); else a[a.length - 1].push(w); return a; }, [[]]).filter((q) => q.length > 0);
const LINES = [...new Set(WORDS.map((w) => w.line))];
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : saetze(WORDS.filter((w) => w.line === li)).flatMap((q) => li === 12 ? [q.slice(0, 3), q.slice(3, 5), q.slice(5)] : chunk(q, SCHMAL.has(li) ? 16 : 40)).map((ws) => ({li, ws}))));
const ZEILE_BIS: Record<number, number> = {9: GLUECK9, 12: LT - 0.25};
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => (c.li === 8 ? T9A + 0.2 : c.ws[0].start - 0.08); // Zeile 8 wartet, bis das Schwarz weg ist
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1];
  const weiter = next && next.li === c.li && next.ws[0].start - c.ws[c.ws.length - 1].end < 0.5;
  const ende = c.li === 10 && !weiter ? E.folg11 - 0.1 : Math.min(c.ws[c.ws.length - 1].end + 0.32, ZEILE_BIS[c.li] ?? 99); // Die Frage bleibt stehen bis zum Folgen
  if (!weiter && t > ende) return null;
  const [lx, lw] = lage(c);
  const plakette = PLAKETTE.has(c.li) && t >= T11A;
  const nacht = c.li === 7 && t >= T8A + 0.22; // Umkehrung: Papier auf Tusche
  const o = plakette && c.li > 10 ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  return (
    <div style={{position: 'absolute', left: lx, width: lw, top: c.li === 11 && c.ws[0].start > E.was11 - 0.05 ? 1345 : 1250, height: 170, display: 'flex', justifyContent: 'center', alignItems: c.li >= 11 ? 'flex-start' : 'center', opacity: o}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, rowGap: 0, maxWidth: lw, padding: plakette ? '10px 24px' : '10px 0px', boxSizing: 'border-box', background: plakette ? P : undefined, borderRadius: 24}}>
        {umbruch2(c.ws, lw - 48).map((w, k) => w === null ? <span key={k} style={{flexBasis: '100%', height: 0}} /> : <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? (nacht ? P : K) : G}}>{w.text}</span>)}
      </div>
    </div>
  );
};

export const Auto36: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const blur = BLUR.find(([a, b]) => t >= a && t < b);
  const [dx, dy] = drift(Math.min(f, LOOP), LOOP);
  return (
    <AbsoluteFill style={{background: P}}>
      <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(1.01)`}}>
        <Weichzug an={!!blur} n={blur?.[2]}><Welt /></Weichzug>
      </AbsoluteFill>
      <Quelle t={t} />
      <Untertitel t={t} />
      {/* Papierstruktur, fest, 6 % */}
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.06, mixBlendMode: 'multiply'}}>
        <svg width={1080} height={1920}><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#papier)" /></svg>
      </AbsoluteFill>
      {!tl.platzhalter && <Audio src={staticFile('ep-auto/mix.wav')} />}
    </AbsoluteFill>
  );
};
// Zeitpunkte für sfx.json und Kontaktbögen
export const AUTO_ZEITEN = {T1A, T1E, APPA, APPB, TACHOA, TACHOE, T2A, T2E, HUP, T3A, T3E, T4A, T4E, T5A, T5E, T6A, T6E, T7A, T7E, T8A, T8E, T9A, T9E, T10A, T10E, TSA, TSE, T11A, T11E, ZUA, TAP, RUECKA, RUECKE, WAS, FELD_TIPP, TIPP_T, WA_T, LT};
void FOLGEN_TON;
