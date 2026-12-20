// Paket 33 "Das war schon immer so" (Neubau des Cutters, 19.12.2026) nach public/ep-schon/storyboard.md und ci/CI.md (CI 2.0).
// Eine virtuelle Kamera (components/Kamera.tsx) fährt durch gezeichnete Welten (SchonWelt, Erwachsene) und echte App-Oberflächen (AppEcht).
// Roter Faden: die Ausredeblase "SCHON IMMER SO." Übergänge T1 bis T9 und App-Wechsel je einmal, Loop: letzter Frame = Frame 0.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-schon/timeline.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {
  SW, PANO, KuecheWohnzimmerBuero, SchreibtischOben, Gehaltszettel, ZETTEL, Ausredeblase, Buehne, buehnenBoden,
  Flurwand, GesetzSeite, GESETZ, VorhangPaar, vorhangBox, vorhangStrich, Eheringe, Zaehlwerk, zaehlwerkBox,
} from './components/SchonWelt';
import {WhatsAppChat, WaNachricht, waLayout, waBlasePfad, textBreite, TikTokKommentare, tiktokFeldBox, AppUmschalter} from './components/AppEcht';
import {MutterHerd, VaterSofa, ChefStuhl, DuVonHinten, PovHandyLinks, POV_LINKS} from './components/Erwachsene';
import {
  Kam, Pt, RUHE, Kamera, Unschaerfe, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federWeich, federSchwing, schlag,
  umPunkt, insBild, zoomUm, drift,
} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
const E = tl.ev as Record<string, number>;
const WORDS = tl.words as {text: string; start: number; end: number; line: number}[];
export const SCHON_FRAMES = Math.round(tl.duration * 30);
const LOOP = SCHON_FRAMES - 1; // dieser Frame ist Frame 0
const FPS = 30;

// ---------- feste Lagen ----------
const SC = POV_LINKS.screen; // 568 x 1208 bei Maßstab 1
const HS = 1.34; // Handy-Maßstab: Display 761 px breit (Abnahme 3, Punkt 1: mindestens 760)
const HANDY: Pt = [540, 900]; // Ärmel sichtbar (Zeichner: y + 720 s < 1900)
const SO: Pt = [HANDY[0] - (SC.w * HS) / 2, HANDY[1] - (SC.h * HS) / 2]; // Bildschirm-Ecke oben links im Bild
// Box aus Bildschirmkoordinaten (Maßstab 1) ins Bild
const imBild = (b: {x: number; y: number; w: number; h: number}) => ({x: SO[0] + b.x * HS, y: SO[1] + b.y * HS, w: b.w * HS, h: b.h * HS});
const POP0 = LOOP / FPS - 35.1; // Federphase der Mama-Antwort im Frame 0 (= letzter Frame)

// Schnitte (Sekunden, auf Frames gerundet, Szenenwechsel auf dem Wortanfang)
const fr = (s: number) => Math.round(s * FPS) / FPS;
// Bildtreffer auf den Frame genau: der Frame, in dem das Geräusch einsetzt, zeigt schon den Treffer
const hit = (s: number) => Math.floor(s * FPS) / FPS - 0.5 / FPS;
const C1 = fr(E.z1); // Hook -> Küche (T1)
const C3a = fr(E.kollegin2); // Büro -> Schreibtisch von oben
const C3b = fr(8.45); // Zettel ist Handy (T3), Hand ab 8,40 s
const C5 = fr(E.z5); // Bühne -> Flur (T5)
const C6 = fr(E.z6); // Flur -> Gesetz (T6)
const C8 = fr(E.z9); // Umkehrung (T8)
const C9 = fr(E.z10); // Bild wird Display (T9)

// Zeitfenster mit Bewegungsunschärfe: nur schnelle Zoom-, Schwenk- und Wischbewegungen
const BLUR: [number, number, number][] = [
  [1.78, 2.6, 8], [4.98, 5.38, 8], [6.98, 7.13, 4], [8.27, C3b, 8], [11.6, 11.84, 8], [13.05, C5, 8], [14.86, 15.36, 8], [C9, 29.42, 8], [33.36, 33.92, 8],
];

// ---------- kleine Bausteine ----------
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
);
const Rot: React.FC<{d: string; p: number; size?: number; seed: string; o?: number}> = ({d, p, size = 16, seed, o = 1}) =>
  p <= 0 ? null : <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}><Ink d={d} p={p} size={size} color={R} seed={seed} /></svg>;
type Box = {x: number; y: number; w: number; h: number};
const boxMix = (a: Box, b: Box, u: number): Box => ({x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), w: mix(a.w, b.w, u), h: mix(a.h, b.h, u)});
const boxBild = (k: Kam, b: Box): Box => { const p = insBild(k, [b.x, b.y]); return {x: p[0], y: p[1], w: b.w * k.z, h: b.h * k.z}; };
const mitte = (b: Box): Pt => [b.x + b.w / 2, b.y + b.h / 2];
// Wort knallt ins Bild (kurze Feder, 2 Frames Deckkraft)
const knall = (t: number, a: number) => (t < a ? {o: 0, s: 1.3} : {o: cl((t - a) * 15), s: mix(1.3, 1, federSchwing(t - a, 13, 22))});
const Wort: React.FC<{t: number; a: number; size: number; c?: string; ls?: number; children: React.ReactNode; weg?: number; last?: boolean}> = ({t, a, size, c = K, ls = -2, children, weg = 0, last}) => {
  const k = knall(t, a);
  return <span style={{display: 'inline-block', fontSize: size, letterSpacing: ls, color: c, opacity: k.o * (1 - weg), transform: `scale(${k.s})`, transformOrigin: '50% 70%', marginRight: last ? 0 : size * 0.24}}>{children}</span>;
};

// Hand mit Handy (linke Hand, Ich-Sicht)
const Pov: React.FC<{f: number; children: React.ReactNode; wisch?: number; tipp?: number; ziel?: Pt; greif?: number}> = ({f, children, ...r}) => (
  <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={f} insel {...r}>{children}</PovHandyLinks>
);

// ---------- WhatsApp Mama (Anfang und Ende, identisch für den Loop) ----------
const mama = (pop: number | undefined): WaNachricht[] => {
  const m: WaNachricht[] = [{von: 'ich', text: 'Warum kocht Papa eigentlich nie?', zeit: '21:46'}];
  if (pop !== undefined) m.push({von: 'du', text: 'Das war schon immer so.', zeit: '21:47', pop});
  return m;
};
const MAMA_LAY = waLayout(SC.w, SC.h, mama(1), false);
const MAMA_BOX: Box = imBild(MAMA_LAY[1]);
// Tastatur zu (Abnahme 3, Punkt 1): Nachrichten stehen groß unten im Display
const MamaChat: React.FC<{pop?: number; status?: string; ohne?: number}> = ({pop, status = 'online', ohne}) => (
  <WhatsAppChat w={SC.w} h={SC.h} name="Mama" avatar="mama" status={status} nachrichten={mama(pop)} insel={false} ohne={ohne} />
);

// WhatsApp-Blase als eigene Ebene (für T1 und T4): gleiche Zeichnung wie in AppEcht, in eine Bildbox gelegt.
// Text bleibt unverzerrt (Maßstab nach Breite), die Blase dehnt sich auf die Box.
const WA_GROSS = {text: 28, zeile: 34, padX: 14, padY: 10, zeit: 13, r: 14};
const WaBlaseFrei: React.FC<{box: Box; zeilen: string[]; zeit: string; dunkel?: boolean; o: number; ptW: number}> = ({box, zeilen, zeit, dunkel, o, ptW}) => {
  if (o <= 0) return null;
  const s = box.w / ptW; // Pixel je Punkt
  const hPt = box.h / s;
  const W = WA_GROSS;
  const y0 = hPt / 2 - (zeilen.length * W.zeile) / 2 + W.zeile * 0.74;
  return (
    <svg style={{position: 'absolute', left: box.x, top: box.y, overflow: 'visible', opacity: o}} width={box.w} height={box.h} viewBox={`0 0 ${ptW} ${hPt}`}>
      <path d={waBlasePfad(ptW, hPt, 'links', true, W.r)} fill={dunkel ? '#202C33' : '#FFFFFF'} />
      {zeilen.map((z, j) => <text key={j} x={W.padX} y={y0 + j * W.zeile} fontFamily={F.sans} fontWeight={400} fontSize={W.text} letterSpacing={0.1} fill={dunkel ? '#E9EDEF' : '#111B21'}>{z}</text>)}
      <text x={ptW - W.padX} y={hPt - W.padY - 1.5} textAnchor="end" fontFamily={F.sans} fontWeight={400} fontSize={W.zeit} fill={dunkel ? '#8696A0' : '#667781'}>{zeit}</text>
    </svg>
  );
};

// =====================================================================================================
// S1 HOOK (0 bis C1) mit T1: Kamera taucht in Mamas Antwort, die Blase wird Papier und "SCHON IMMER SO."
// =====================================================================================================
const T1A = E.schon0; // 1,46
const BLASE_T1: Pt = [540, 900];
const BLASE_T1_S = 1.25;
const BC0 = mitte(MAMA_BOX); // Push hält Mamas Antwort an ihrem Platz
// Hook: zentriert über der leeren Chat-Tapete, FRESSE 180 px, Rotstrich 10 bis 14 px unter der Grundlinie
const HOOK_Y1 = 500, HOOK_Y2 = 600, FRESSE_PX = 180;
const FRESSE_BASIS = HOOK_Y2 + 0.865 * FRESSE_PX; // Grundlinie bei line-height 1 (Inter Tight)
const FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 5 * 6;
const hookKamera = (t: number): Kam => {
  const bc = mitte(MAMA_BOX);
  const push = mix(1, 1.08, seg(t, 0, 1.4, sanft));
  let k = umPunkt(bc, bc, push);
  k = zoomUm(k, [540, 700], schlag(t, hit(E.fresse0)));
  if (t > T1A) k = umPunkt(bc, mixP(BC0, BLASE_T1, seg(t, T1A, C1, io)), mixZ(1.08, 3.0, seg(t, T1A, C1, ein)));
  return k;
};
const Hook: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = hookKamera(t);
  const z0 = 1.08;
  const bc = mitte(MAMA_BOX);
  // Hooktext: steht, bekommt den Schlag, fliegt in T1 mit der Kamera aus dem Bild
  const hk: Kam = t > T1A ? umPunkt(BC0, insBild(k, bc), k.z / z0) : zoomUm(RUHE, [540, 700], schlag(t, hit(E.fresse0)));
  const strich = seg(t, hit(E.fresse0), hit(E.fresse0) + 0.34, aus);
  // Blase löst sich: weiße WhatsApp-Blase -> Papierblase, Text wechselt, "so." bleibt
  const wa = boxBild(k, MAMA_BOX);
  const ziel: Box = {x: BLASE_T1[0] - 390 * BLASE_T1_S, y: BLASE_T1[1] - 165 * BLASE_T1_S, w: 780 * BLASE_T1_S, h: 330 * BLASE_T1_S};
  const g = seg(t, T1A + 0.08, C1, io);
  const box = boxMix(wa, ziel, g);
  const weiss = t < T1A ? 0 : 1 - seg(t, T1A + 0.22, T1A + 0.46, io);
  const papier = seg(t, T1A + 0.1, T1A + 0.34, io);
  const hB = Math.max(200, (780 * box.h) / box.w);
  const zeile = (y: number, children: React.ReactNode) => (
    <div style={{position: 'absolute', left: 100, top: y, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>{children}</div>
  );
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}>
        <Pov f={f}><MamaChat pop={t + POP0} ohne={t > T1A + 0.03 ? 1 : undefined} /></Pov>
      </Kamera>
      <Kamera k={hk}>
        {zeile(HOOK_Y1, <><Wort t={t} a={2 / FPS} size={96}>HALT</Wort><Wort t={t} a={E.fresse0 - 0.14} size={96} last>DEINE</Wort></>)}
        {zeile(HOOK_Y2, <Wort t={t} a={hit(E.fresse0)} size={FRESSE_PX} ls={-6} last>FRESSE</Wort>)}
        <Rot d={rotStrichPfad({x: 540 - FRESSE_W / 2, y: FRESSE_BASIS + 7, w: FRESSE_W, h: 40}, 'hk', 0.03)} p={strich} size={18} seed="hk" />
      </Kamera>
      {t > T1A && <>
        {papier > 0 && <Ausredeblase x={box.x + box.w / 2} y={box.y + box.h / 2} s={box.w / 780} h={hB} o={papier} ohneSpitze
          text={'SCHON\nIMMER SO.'} wechsel={{alt: 'Das war\nschon immer so.', t: seg(t, T1A + 0.38, C1 - 0.04, io)}} />}
        <WaBlaseFrei box={box} zeilen={MAMA_LAY[1].zeilen} zeit="21:47" o={weiss} ptW={MAMA_LAY[1].pt.w} />
      </>}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S2 + S3 PANORAMA Küche | Wohnzimmer | Büro (C1 bis C3a): Zoom-out aus der Blase, Fahrt zu Papa, Reißschwenk ins Büro,
// Kamera kippt auf den Schreibtisch.
// =====================================================================================================
const PANO_CY = 1000; // Welt 40 px höher, Boden über der Untertitelzone
const kx = (t: number) => mix(0, 900, seg(t, E.papa1, E.papa1 + 0.68, io)) + mix(0, 1620, seg(t, 4.98, 5.34, io));
const DESK: Pt = [3100, 1012];
const BUERO_TIEF = 170;
const CHEF_MUND: Pt = [3150, 470]; // Weltpunkt knapp vor dem Mund (am Standbild gemessen)
const panoKamera = (t: number) => {
  const x = kx(t);
  // im Büro steht die Welt 170 px tiefer: Blase frei über Kopf und Ellbogen des Chefs (Abnahme 3, Punkt 5)
  let k: Kam = {cx: x + 540, cy: PANO_CY - mix(0, BUERO_TIEF, seg(t, 4.98, 5.34, io)), z: 1};
  const anker: Pt = [640, 660];
  const zo = mixZ(1.35, 1, federWeich(t - C1, 6.5));
  k = zoomUm(k, anker, zo);
  // Büro: langsamer Push auf den Chef
  const push = mix(1, 1.03, seg(t, 5.4, 6.8, sanft));
  k = zoomUm(k, [610, 640], push);
  // Kamera kippt auf den Tisch und taucht hinein
  const u = seg(t, 6.84, C3a, (x) => x);
  let du: Kam = umPunkt(anker, anker, zo);
  if (u > 0) {
    const d0 = insBild(k, DESK);
    const s = mixP(d0, [540, 700], io(u));
    const z = mixZ(1, 2.9, ein(u));
    k = umPunkt(DESK, s, k.z * z);
    du = umPunkt(d0, s, z);
  }
  return {k, du};
};
const Panorama: React.FC<{t: number; f: number}> = ({t, f}) => {
  const {k, du} = panoKamera(t);
  const x = kx(t);
  // Blase: aus der Bildmitte nach oben, Spitze zeigt auf Mama, schwingt im Reißschwenk auf den Chef
  const a = federWeich(t - C1, 7.5);
  const bx = 540, by = mix(BLASE_T1[1], 372, a) + mix(0, -560, seg(t, 6.84, C3a, ein));
  const bs = mix(BLASE_T1_S, 0.82, a);
  const mamaKopf = insBild(k, [PANO.mutter.x + 20, 640]);
  const chefKopf = insBild(k, CHEF_MUND);
  const unten: Pt = [bx, by + 165 * bs + 20]; // noch keine Spitze: wächst nach dem Schnitt aus der Blase
  const zielMama = mixP(unten, mamaKopf, seg(t, C1 + 0.15, C1 + 0.7, io));
  const spitze = mixP(zielMama, chefKopf, cl(federSchwing(t - 5.08, 6, 11)));
  const heben = cl((t - (E.kocht1 - 0.2)) / 0.6);
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}>
        <div style={{position: 'absolute', left: 0, top: 0, width: PANO.w, height: PANO.h}}>
          <KuecheWohnzimmerBuero ebene="hinten" lt={t} />
          <MutterHerd x={PANO.mutter.x} y={PANO.mutter.y} s={PANO.mutter.s} f={f} />
          <VaterSofa x={PANO.vater.x} y={PANO.vater.y} s={PANO.vater.s} f={f} heben={heben} />
          <ChefStuhl x={PANO.chef.x} y={PANO.chef.y} s={PANO.chef.s} f={f} />
          <KuecheWohnzimmerBuero ebene="vorne" lt={t} />
        </div>
      </Kamera>
      {x >= 0 && <Ausredeblase x={bx} y={by} s={bs} spitze={spitze} />}
      <Kamera k={du}><DuVonHinten x={150} y={1990} s={0.75} f={f} /></Kamera>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S3b SCHREIBTISCH VON OBEN (C3a bis C3b): Er / Sie, Rotstift in die Lücke. T3: Zettel "Sie" wird zum Handy.
// =====================================================================================================
const ZER: Pt = [320, 900], ZSIE: Pt = [760, 900];
const T3A = 8.25; // Zettel richtet sich auf
// "Netto" auf dem Zettel abdecken (Entscheidung Regisseur): gleiche Lage wie im Gehaltszettel, Papierfläche über dem Wort
const OhneNetto: React.FC<{x: number; y: number; s: number; rot: number; handy?: number}> = ({x, y, s, rot, handy = 0}) => {
  const t = cl(handy);
  if (1 - cl(t * 2.2) <= 0) return null;
  const w = mix(ZETTEL.w, 300, t), h = mix(ZETTEL.h, 640, t);
  const fill = t > 0 ? `rgb(${[0xF3, 0xEE, 0xE4].map((v, i) => Math.round(mix(v, [0x0B, 0x14, 0x1A][i], cl(t * 1.4)))).join(',')})` : P;
  return (
    <svg style={{position: 'absolute', left: x - 300, top: y - 400, overflow: 'visible', transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: '300px 400px'}} width={600} height={800}>
      <g transform={`translate(${300 - w / 2} ${400 - h / 2})`}><rect x={34} y={472} width={124} height={46} fill={fill} /></g>
    </svg>
  );
};
const deskKamera = (t: number): Kam => {
  let k = zoomUm(RUHE, [540, 760], mixZ(1.6, 1, seg(t, C3a, C3a + 0.6, aus)));
  k = zoomUm(k, ZSIE, mix(1, 1.04, seg(t, C3a + 0.6, T3A, sanft)));
  return k;
};
const Schreibtisch: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k0 = deskKamera(Math.min(t, T3A));
  const u = seg(t, T3A, C3b, io);
  const k: Kam = {...k0, cy: k0.cy - mix(0, 1900, seg(t, T3A, C3b, ein)) / k0.z};
  const lp = seg(t, E.verdient2, E.verdient2 + 0.45, aus);
  // Zettel "Sie": steigt aus dem Tisch auf, wird Handy
  const p0 = insBild(k0, ZSIE);
  const sp = mixP(p0, [HANDY[0], HANDY[1] + TIEF4], u);
  const ss = mix(0.95 * k0.z, (POV_LINKS.h * HS) / 640, u);
  const sr = mix(3, 0, u);
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}>
        <SchreibtischOben />
        <Gehaltszettel x={ZER[0]} y={ZER[1]} s={0.95} rot={-4} kopf="Er" netto={0.82} />
        <OhneNetto x={ZER[0]} y={ZER[1]} s={0.95} rot={-4} />
      </Kamera>
      <Gehaltszettel x={sp[0]} y={sp[1]} s={ss} rot={sr} kopf="Sie" netto={0.58} luecke={0.82} lueckeP={lp} handy={u} />
      <OhneNetto x={sp[0]} y={sp[1]} s={ss} rot={sr} handy={u} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S4 NACHT-CHAT + S5 BÜHNE (C3b bis C5). Welt übereinander: Handy unten (y 0..1920), Bühne darüber (y -1920..0).
// T4: "Ich bin halt so." verlässt das Display, wird Papierblase, Kamera fährt mit ihr nach oben an die Bühne.
// T5: Vorhang zu, Kamera fährt hinein.
// =====================================================================================================
const TIPP_A = 8.7, SENDEN = 9.3; // Tastatur nur beim Tippen offen (Abnahme 3, Punkt 1)
const SCHATZ_TEXT = 'Du hast es schon wieder vergessen.';
const SCHATZ = (t: number): WaNachricht[] => {
  const halt = t - hit(E.halt3);
  const m: WaNachricht[] = [];
  if (t >= SENDEN) m.push({von: 'ich', text: SCHATZ_TEXT, zeit: '23:10', pop: t - SENDEN});
  if (halt >= 0) m.push({von: 'du', text: 'Ich bin halt so.', zeit: '23:12', pop: halt});
  return m;
};
const SCHATZ_LAY = waLayout(SC.w, SC.h, SCHATZ(11), false);
const SCHATZ_BOX: Box = imBild(SCHATZ_LAY[1]);
const BY = -1920; // Bühne liegt über dem Handy
const BM: Pt = [540, BY + 930];
// T4: 0,25 s scharf aus dem Display steigen, 0,35 s scharf stehen und Wörter tauschen, dann Aufwärtsfahrt mit Unschärfe
const T4A = fr(E.gleiche4), T4L = T4A + 0.25, T4W = T4L + 0.35, T4B = T4W + 0.26;
const LIFT: Box = {x: 540 - 330, y: 700 - 140, w: 660, h: 279}; // stehende Blase im Bild (s 0,85)
const buehnenKamera = umPunkt(BM, [540, 850], 0.88);
const groesse = (t: number) => mix(1, 0.42, seg(t, E.kleinere4, E.kleinere4 + 0.5, io));
const T5A = 13.0; // KLEINERE BÜHNE. bleibt bis hier scharf stehen
const T5Z = 7.5;
// Nacht-Chat: Handy 145 px tiefer, damit beide Nachrichten unter der einzeiligen Untertitel-Plakette stehen
const TIEF4 = 145;
const CHAT0: Kam = {cx: 540, cy: 960 - TIEF4, z: 1};
const chatKamera = (t: number): Kam => {
  const fb = insBild(CHAT0, mitte(SCHATZ_BOX));
  let k = zoomUm(CHAT0, fb, mix(1, 1.06, seg(t, 9.6, 10.9, sanft)));
  const u = seg(t, T4W, T4B, io);
  if (u > 0) k = {cx: mix(k.cx, buehnenKamera.cx, u), cy: mix(k.cy, buehnenKamera.cy, u), z: mixZ(k.z, buehnenKamera.z, u)};
  const v = seg(t, T5A, C5, ein);
  if (v > 0) {
    const s0 = insBild(buehnenKamera, BM);
    k = umPunkt(BM, mixP(s0, [540, 960], io(v)), mixZ(0.88, T5Z, v));
  }
  return k;
};
// Kamera im letzten Bühnenbild vor dem Schnitt: der große Vorhang über dem Flur liegt genau darauf
const VORHANG_ENDE = (() => {
  const k = chatKamera(C5);
  const b = vorhangBox(0.42);
  const p = insBild(k, [b.x, BY + b.y]);
  return {x: p[0], y: p[1], w: b.w * k.z};
})();
// Seile in Grau mit Papierkontur, damit sie auch auf dem dunklen Display zu sehen sind
const Seile: React.FC<{x: number; y: number; s: number; oben: number; rot: number}> = ({x, y, s, oben, rot}) => {
  const top = y - 165 * s + 4;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g transform={`rotate(${rot} ${x} ${y})`}>
        {[-1, 1].map((sg) => {
          const sx = x + sg * 234 * s;
          return <g key={sg}>
            <path d={`M ${sx} ${top} L ${sx} ${oben}`} stroke={P} strokeWidth={8} />
            <path d={`M ${sx} ${top} L ${sx} ${oben}`} stroke={G} strokeWidth={4} />
          </g>;
        })}
      </g>
    </svg>
  );
};
const ChatBuehne: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = chatKamera(t);
  const an = seg(t, 8.5, 8.55, (x) => x); // Display zeigt ab 8,55 s WhatsApp
  // Hand: ab 8,40 s unterwegs, liegt ab 8,45 s am Gerät (greif 0,4), schließt sich bis 8,70 s
  const greif = t < 8.45 ? 0.4 * cl((t - 8.4) / 0.05) : mix(0.4, 1, cl((t - 8.45) / 0.25));
  const g = groesse(t);
  const tippt = t >= 8.5 && t < SENDEN;
  const eingabe = t < TIPP_A ? '' : SCHATZ_TEXT.slice(0, Math.round(SCHATZ_TEXT.length * cl((t - TIPP_A) / (SENDEN - 0.05 - TIPP_A))));
  const tippP = t >= TIPP_A && t < SENDEN ? ((t - TIPP_A) / 0.2) % 1 : 0;
  const tasten: Pt[] = [[150, 900], [330, 965], [220, 1030]];
  const ziel = tasten[Math.max(0, Math.floor((t - TIPP_A) / 0.2)) % 3];
  // Blase: steigt aus dem Display, steht, fährt dann mit der Kamera auf die Bühne (Bahn im Bild, in Welt zurückgerechnet)
  const hang = mix(BY + 880, BY + 548, seg(t, E.kleinere4, E.kleinere4 + 0.5, io));
  const ziel4: Box = {x: 540 - 390 * 0.78, y: hang - 165 * 0.78, w: 780 * 0.78, h: 330 * 0.78};
  const inWelt = (b: Box): Box => ({x: k.cx + (b.x - 540) / k.z, y: k.cy + (b.y - 960) / k.z, w: b.w / k.z, h: b.h / k.z});
  let box: Box;
  if (t < T4W) box = inWelt(boxMix(boxBild(k, SCHATZ_BOX), LIFT, seg(t, T4A, T4L, io)));
  else if (t < T4B) box = inWelt(boxMix(LIFT, boxBild(chatKamera(T4B), ziel4), seg(t, T4W, T4B, io)));
  else box = ziel4;
  const dunkel = 1 - seg(t, T4A + 0.06, T4L, io);
  const papier = seg(t, T4A, T4A + 0.12, io);
  const hB = Math.max(200, (780 * box.h) / box.w);
  const bs = box.w / 780, bx = box.x + box.w / 2, by = box.y + box.h / 2;
  const oben = k.cy - 960 / k.z - 60; // Seil hängt aus dem Bild
  const nach = (a: number) => Math.max(0, t - a);
  const pendel = 2.6 * Math.exp(-2.6 * nach(T4B)) * Math.sin(5.5 * nach(T4B)) + (t > E.kleinere4 + 0.5 ? 1.6 * Math.exp(-3 * nach(E.kleinere4 + 0.5)) * Math.sin(6 * nach(E.kleinere4 + 0.5)) : 0);
  const zu = seg(t, T5A, C5 - 0.02, io);
  const bb = buehnenBoden(g);
  const kleinerT = t >= E.kleinere4 - 0.06;
  const ankunft = T4B - 0.12; // GLEICHE AUSREDE. erscheint, wenn die Bühne im Bild ist
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}>
        {/* Bühne */}
        <div style={{position: 'absolute', left: 0, top: BY, width: 1080, height: 1920}}>
          <Buehne groesse={g} offen={1 - zu} licht={1} />
          <Rot d={rotStrichPfad({x: bb.x, y: bb.y, w: bb.w, h: bb.h}, 'bb', 0.03)} p={seg(t, E.buehne4, E.buehne4 + 0.35, aus)} size={14 / 0.88} seed="bb" o={1 - seg(t, T5A, T5A + 0.06, io)} />
          <div style={{position: 'absolute', left: 60, top: 1500, width: 960, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>
            {!kleinerT ? <>
              <Wort t={t} a={ankunft} size={104}>GLEICHE</Wort><Wort t={t} a={ankunft + 0.12} size={104} last>AUSREDE.</Wort>
            </> : <>
              <Wort t={t} a={E.kleinere4} size={104}>KLEINERE</Wort><Wort t={t} a={E.buehne4} size={104} last>BÜHNE.</Wort>
            </>}
          </div>
        </div>
        {/* Handy */}
        {t < T4B + 0.1 && <Pov f={f} greif={greif} tipp={tippP} ziel={ziel}>
          <div style={{position: 'absolute', inset: 0, background: '#0B141A'}} />
          <div style={{position: 'absolute', inset: 0, opacity: an}}>
            <WhatsAppChat w={SC.w} h={SC.h} thema="dunkel" name="Schatz" herz avatar="schatz" uhr="23:12" datum="Heute" tastatur={tippt}
              status={t >= 9.5 && t < hit(E.halt3) ? 'schreibt' : 'online'} nachrichten={SCHATZ(t)} insel={false} ohne={t >= T4A ? 1 : undefined}
              eingabe={tippt ? eingabe : ''} cursor={tippt && Math.floor(t * 4) % 2 === 0} />
          </div>
        </Pov>}
        {/* Blase */}
        {t >= T4A && <>
          {t >= T4L - 0.05 && <Seile x={bx} y={by} s={bs} oben={oben} rot={pendel} />}
          {papier > 0 && <Ausredeblase x={bx} y={by} s={bs} h={hB} o={papier} rot={pendel} ohneSpitze
            text={'SCHON\nIMMER SO.'} wechsel={{alt: 'Ich bin\nhalt so.', t: seg(t, T4L, T4W, io)}} />}
          <WaBlaseFrei box={box} zeilen={SCHATZ_LAY[1].zeilen} zeit="23:12" dunkel o={dunkel} ptW={SCHATZ_LAY[1].pt.w} />
        </>}
      </Kamera>
    </AbsoluteFill>
  );
};

// Großer Vorhang über dem Flur: dieselbe Komponente und Strichstärke wie im letzten Bühnenbild, öffnet sich zur Seite
const VorhangAuf: React.FC<{offen: number}> = ({offen}) =>
  offen >= 1 ? null : <VorhangPaar box={VORHANG_ENDE} offen={offen} strich={vorhangStrich(0.42)} />;

// =====================================================================================================
// S6 FLUR (C5 bis C6): Klopfer pendelt, T6 windet er sich zum "§".
// =====================================================================================================
const KL_MITTE: Pt = [420, 1000]; // "§" in Flurkoordinaten
const FLUR_Z = 1.8;
const Flur: React.FC<{t: number}> = ({t}) => {
  const u = t - E.schlagen5;
  const winkel = u > 0 ? 11 * Math.exp(-1.7 * u) * Math.sin(5.6 * u) : 0;
  const morph = seg(t, 14.6, 14.98, io);
  const v = seg(t, 14.68, C6, ein);
  const k = umPunkt(KL_MITTE, mixP(KL_MITTE, [540, 900], io(v)), mixZ(1, FLUR_Z, v));
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}><Flurwand winkel={winkel} morph={morph} /></Kamera>
      <VorhangAuf offen={seg(t, C5, C5 + 0.42, io)} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S6b GESETZ + S7 EHE (C6 bis C8): aus dem "§" herausziehen, Stempel 2000, Rotstift, Umblättern, Zählwerk 1997, Blase senkt sich.
// =====================================================================================================
const PG: Pt = [GESETZ.paragraf.x, GESETZ.paragraf.y];
const KLAR: Pt = [GESETZ.klar.x + GESETZ.klar.w / 2, GESETZ.klar.y + GESETZ.klar.h / 2];
const ZW: Pt = [540, 786];
const ZW_SIZE = 310; // Seite 920 breit: etwa 49 px Rand links und rechts
const zwWert = (t: number) => {
  const a = 20.95, b = hit(E.neunzehn7);
  if (t < a) return 2000;
  if (t < b) return 2000 - 3 * ein((t - a) / (b - a));
  const u = t - b;
  return 1997 - 0.22 * Math.exp(-8 * u) * Math.sin(16 * u);
};
const Ehe: React.FC<{t: number}> = ({t}) => {
  const zb = zaehlwerkBox(ZW[0], ZW[1], ZW_SIZE);
  const ab = federSchwing(t - E.auch8, 5.5, 8);
  return (
    <>
      <Svg><Eheringe x={540} y={1112} s={0.8} /></Svg>
      <Zaehlwerk x={ZW[0]} y={ZW[1]} wert={zwWert(t)} size={ZW_SIZE} />
      <Rot d={rotStrichPfad({x: zb.x + 10, y: zb.y + zb.h - 10, w: zb.w - 20, h: 56}, 'zw', 0.02)} p={seg(t, hit(E.strafbar7), hit(E.strafbar7) + 0.4, aus)} size={16} seed="zw" />
      {/* Ruhepunkt: 50 px unter der Seitenoberkante, 50 px über dem Zählwerk, Größe wie in Küche und Büro */}
      {t > E.auch8 - 0.05 && <Ausredeblase x={540} y={mix(-260, GESETZ.seite.y + 50 + 165 * 0.75, ab)} s={0.75} seil={-80} rot={2.5 * Math.exp(-3 * (t - E.auch8)) * Math.sin(7 * (t - E.auch8))} />}
    </>
  );
};
const seiteKamera = (t: number): Kam => {
  const u = seg(t, C6, C6 + 0.62, aus);
  const z0 = (FLUR_Z * 520) / GESETZ.paragraf.hoehe;
  let k = umPunkt(PG, mixP([540, 900], PG, u), mixZ(z0, 1, u));
  k = zoomUm(k, insBild(k, KLAR), mix(1, 1.06, seg(t, 15.85, 19.6, sanft)) / mix(1, 1.06, seg(t, 19.6, 20.15, io)));
  k = zoomUm(k, ZW, schlag(t, hit(E.neunzehn7), 0.1));
  k = zoomUm(k, [540, 760], mix(1, 1.05, seg(t, 21.6, E.auch8, sanft)) / mix(1, 1.05, seg(t, E.auch8, 26.1, sanft)));
  return k;
};
const Seite: React.FC<{t: number}> = ({t}) => {
  const k = seiteKamera(t);
  const blatt = seg(t, 19.68, 20.12, io);
  const stempel = t >= hit(E.zweitausend6) - 0.14 ? t - hit(E.zweitausend6) : undefined;
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}>
        <GesetzSeite stempel={stempel} blatt={blatt} naechste={<Ehe t={t} />} />
        {blatt < 1 && (() => {
          // Rotstrich liegt auf der alten Seite: nur dort sichtbar, wo sie noch nicht umgeschlagen ist
          const s = GESETZ.seite, knick = s.x + s.w * (1 - blatt), frei = blatt > 0 ? Math.min(knick, 2 * knick - (s.x + s.w)) : 1080;
          return <div style={{position: 'absolute', inset: 0, clipPath: `polygon(0 0, ${frei}px 0, ${frei}px 1920px, 0 1920px)`}}>
            <Rot d={rotStrichPfad(GESETZ.unterstrich, 'gz', 0.03)} p={seg(t, hit(E.recht6), hit(E.recht6) + 0.5, aus)} size={14} seed="gz" />
          </div>;
        })()}
      </Kamera>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S8 UMKEHRUNG (C8 bis C9): Tusche, Buchstaben fallen aus der Blase, dann KEINER.
// =====================================================================================================
const FALL0 = 26.42, FALLK = 3.2; // alle Buchstaben vor 26,9 s unter y 1240
const KEINER_T = hit(E.keiner9);
const UmkehrBild: React.FC<{t: number; statisch?: boolean}> = ({t, statisch}) => {
  const fall = t > FALL0 ? (t - FALL0) * FALLK : undefined;
  const kn = statisch ? {o: 1, s: 1} : knall(t, KEINER_T);
  return (
    <AbsoluteFill style={{background: K}}>
      {/* Buchstaben verschwinden an y 1240 und kreuzen die Untertitelzone nie */}
      <AbsoluteFill style={{clipPath: 'polygon(0 0, 1080px 0, 1080px 1240px, 0 1240px)'}}>
        <Ausredeblase x={540} y={660} s={0.9} invers fall={statisch ? undefined : fall} leer={statisch} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 60, top: 965, width: 960, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 190, lineHeight: 1, letterSpacing: -6, color: P, opacity: kn.o, transform: `scale(${kn.s})`}}>KEINER.</div>
    </AbsoluteFill>
  );
};
const Umkehrung: React.FC<{t: number}> = ({t}) => (
  <Kamera k={zoomUm(RUHE, [540, 800], schlag(t, C8, 0.1))} hg={K}><UmkehrBild t={t} /></Kamera>
);

// =====================================================================================================
// S9 KOMMENTARE + App-Wechsel + Ende (C9 bis Schluss). T9: das schwarze Bild schrumpft ins TikTok-Display.
// =====================================================================================================
const FELD = tiktokFeldBox(SC.w, SC.h, 1, false);
const FELD_BILD: Box = imBild(FELD);
// Handy in S9 so hoch im Bild, dass Feld und Rotkreis über der Untertitelzone liegen (auch nach dem Push 1,05)
const HOCH = Math.max(0, FELD_BILD.y + FELD_BILD.h + 48 - 1215);
const T9Z0 = 1080 / (SC.w * HS); // Zoom, bei dem das Display genau die Bildbreite füllt
const T9M0 = 1 / (Math.max(SC.w / 1080, SC.h / 1920) * HS * T9Z0); // Inhaltsfaktor: Vollbild läuft beim Schnitt 1:1 weiter
const appA = 33.36, appB = 33.94;
const endKamera = (t: number): Kam => {
  const u = seg(t, C9, C9 + 0.5, aus);
  let k = umPunkt(HANDY, mixP([540, 960], [540, HANDY[1] - HOCH], u), mixZ(T9Z0, 1, u));
  k = zoomUm(k, insBild(k, mitte(FELD_BILD)), mix(1, 1.05, seg(t, 30.0, 33.25, sanft)));
  const r = seg(t, 33.3, 34.3, io);
  if (r > 0) {
    const a = endKamera(33.3);
    k = {cx: mix(a.cx, RUHE.cx, r), cy: mix(a.cy, RUHE.cy, r), z: mixZ(a.z, 1, r)};
  }
  return k;
};
const TikTok: React.FC<{t: number; w: number; h: number; offen: number; cursor: boolean}> = ({t, w, h, offen, cursor}) => {
  const m = mixZ(T9M0, 1, seg(t, C9, C9 + 0.5, aus));
  return (
    <TikTokKommentare w={w} h={h} offen={offen} cursor={cursor} insel={false} video={(bw, bh) => {
      const s = Math.max(bw / 1080, bh / 1920) * m;
      return (
        <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: K}}>
          <div style={{position: 'absolute', left: bw / 2 - 540 * s, top: bh / 2 - 960 * s, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: '0 0'}}>
            <UmkehrBild t={0} statisch />
          </div>
        </div>
      );
    }} />
  );
};
const Ende: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = endKamera(t);
  const offen = seg(t, 29.62, 30.0, aus);
  const cursor = t > E.ersten10 && Math.floor((t - E.ersten10) * 2) % 2 === 0;
  const tipp = cl((t - 29.4) / 0.36);
  const wisch = cl((t - 33.22) / 0.58);
  const fEnde = t >= appB ? f - LOOP : f; // am Ende läuft der Atem auf Frame 0 zu
  const kreis = seg(t, hit(E.zahl11), hit(E.zahl11) + 0.55, aus);
  const kreisWeg = 1 - seg(t, 33.28, 33.42, io);
  const status = t >= E.naechste12 && t < 35.1 ? 'schreibt' : 'online';
  const pop = t >= 35.1 ? t - 35.1 : undefined;
  const tt = (w: number, h: number) => <TikTok t={t} w={w} h={h} offen={offen} cursor={false} />;
  const wa = (w: number, h: number) => <WhatsAppChat w={w} h={h} name="Mama" avatar="mama" status={status} nachrichten={mama(pop)} insel={false} />;
  let inhalt: React.ReactNode;
  if (t < appA) inhalt = <TikTok t={t} w={SC.w} h={SC.h} offen={offen} cursor={cursor} />;
  else if (t < appB) {
    const zu = 1 - seg(t, appA, appA + 0.2, io);
    const pos = seg(t, appA + 0.12, appA + 0.42, io);
    const auf = seg(t, appA + 0.38, appB, io);
    inhalt = <AppUmschalter w={SC.w} h={SC.h} pos={pos} oeffnen={pos < 0.5 ? zu : auf} karten={[
      {app: 'tiktok', name: 'TikTok', inhalt: tt},
      {app: 'whatsapp', name: 'WhatsApp', inhalt: wa},
    ]} />;
  } else inhalt = <MamaChat pop={pop} status={status} />;
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}>
        <Pov f={fEnde} tipp={tipp > 0 && tipp < 1 ? tipp : 0} ziel={[521, 911]} wisch={wisch > 0 && wisch < 1 ? wisch : 0}>{inhalt}</Pov>
        <Rot d={rotKreisPfad(FELD_BILD, 'tk', 24)} p={kreis} size={14} seed="tk" o={kreisWeg} />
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
  if (t < C3a) return <Panorama t={t} f={f} />;
  if (t < C3b) return <Schreibtisch t={t} f={f} />;
  if (t < C5) return <ChatBuehne t={t} f={f} />;
  if (t < C6) return <Flur t={t} />;
  if (t < C8) return <Seite t={t} />;
  if (t < C9) return <Umkehrung t={t} />;
  return <Ende t={t} f={f} />;
};

// ---------- Untertitel nach CI 2.0: y 1250 bis 1420, x 100 bis 880, Inter Tight 600, gesprochenes Wort Tusche, kommende Grau ----------
type Wd = (typeof WORDS)[number];
const NO_CAP = new Set([0, 4, 8]);
const PLAKETTE = new Set([1, 2, 3, 5, 6, 7, 10, 11, 12]); // Bodenlinie im Zoom, Zettel, Ich-Sicht, Flurleiste, Gesetzeszeilen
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
const EINZEILIG = new Set([3, 10, 11, 12]); // Ich-Sicht: eine Zeile oben in der Zone, darunter bleibt der Chat frei
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : chunk(WORDS.filter((w) => w.line === li), EINZEILIG.has(li) ? 24 : 40).map((ws) => ({li, ws}))));
// Beginn je Zeile (Zeile 3 erst, wenn das Display hell ist) und Ende (Zeile 12 vor Mamas Antwort weg)
const ZEILE_AB: Record<number, number> = {3: 8.55};
const ZEILE_BIS: Record<number, number> = {12: 35.08};
// Plakette über die ganze Gesetzesseite (minus 24 px je Seite), damit keine Zeilenstümpfe herausragen
const seitenPlakette = (t: number) => {
  const k = seiteKamera(t);
  const a = insBild(k, [GESETZ.seite.x, 0])[0] + 24, b = insBild(k, [GESETZ.seite.x + GESETZ.seite.w, 0])[0] - 24;
  return {l: Math.max(30, a), r: Math.min(1050, b)};
};
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => Math.max(c.ws[0].start - 0.08, ZEILE_AB[c.li] ?? 0);
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1];
  const weiter = next && next.li === c.li;
  const ende = Math.min(c.ws[c.ws.length - 1].end + 0.32, ZEILE_BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const invers = c.li === 9;
  const plakette = PLAKETTE.has(c.li) || invers; // invers: Tuscheplakette
  // Plakette steht sofort voll da (nie grau auf grau), freier Text blendet 3 Frames ein und aus
  const o = plakette ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  const seite = c.li === 6 || c.li === 7 ? seitenPlakette(t) : undefined;
  const woerter = c.ws.flatMap((w) => (w.text.length > 24 && /hundert/.test(w.text)
    ? [{...w, text: w.text.replace(/(hundert)/, '$1-'), umbruch: true}, {...w, text: w.text.split('hundert')[1], umbruch: false}].map((x, k) => ({...x, text: k === 0 ? x.text.split('-')[0] + '-' : x.text}))
    : [{...w, umbruch: false}]));
  return (
    <div style={{position: 'absolute', left: seite ? seite.l : 100, width: seite ? seite.r - seite.l : 780, top: 1250, height: 170, display: 'flex', justifyContent: 'center', alignItems: EINZEILIG.has(c.li) ? 'flex-start' : 'center', opacity: o}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 14px', width: seite ? '100%' : undefined, maxWidth: seite ? undefined : 780,
        padding: plakette ? '12px 26px' : 0, boxSizing: 'border-box', background: plakette ? (invers ? K : P) : undefined, borderRadius: 18}}>
        {woerter.map((w, k) => (
          <React.Fragment key={k}>
            <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? (invers ? P : K) : G}}>{w.text}</span>
            {w.umbruch && <span style={{flexBasis: '100%', height: 0}} />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export const Schon33: React.FC = () => {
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
      {!tl.platzhalter && <Audio src={staticFile('ep-schon/mix.wav')} />}
    </AbsoluteFill>
  );
};

// ---------- Cover nach CI 2.0, Variante B Papier (Entscheidung 18.12.2026), unverändert ----------
const Strich: React.FC<{d: string; c?: string; w?: number}> = ({d, c = K, w = 7}) => (
  <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);
const Txt: React.FC<{y: number; s: number; wt?: number; c?: string; ls?: number; children: React.ReactNode}> = ({y, s, wt = 800, c = K, ls = -1, children}) => (
  <div style={{position: 'absolute', left: 100, top: y, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: wt, fontSize: s, lineHeight: 1.04, letterSpacing: ls, color: c}}>{children}</div>
);
export const CoverSchon: React.FC = () => (
  <AbsoluteFill style={{background: P}}>
    <Txt y={420} s={34} wt={600} c={G} ls={10}>PSYCHO-FALLE #6</Txt>
    <Txt y={560} s={176} ls={-6}>SCHON<br /><span style={{color: R}}>IMMER</span><br />SO.</Txt>
    <Svg>
      <g transform="translate(560 1200) rotate(-28) scale(0.42) translate(-540 -330)">
        <Strich d="M 528 380 Q 540 360 552 380 L 556 880 L 524 880 Z" w={16} />
        <Strich d="M 540 880 C 610 890, 640 960, 640 1030 C 640 1120, 590 1170, 540 1170 C 490 1170, 440 1120, 440 1030 C 440 960, 470 890, 540 880 Z" w={16} />
      </g>
    </Svg>
  </AbsoluteFill>
);

// Titelbilder B Papier für die angepinnten älteren Videos (Nutzerwunsch 20.12.2026), gleicher Aufbau wie CoverSchon.
export const CoverLuegner: React.FC = () => (
  <AbsoluteFill style={{background: P}}>
    <Txt y={420} s={34} wt={600} c={G} ls={10}>LÜGEN</Txt>
    <Txt y={560} s={176} ls={-6}><span style={{color: R}}>DU</span><br />LÜGST<br />AUCH.</Txt>
    <Svg>
      <g transform="translate(540 1330) rotate(-4)">
        <Strich d="M -230 -62 Q -230 -92 -200 -92 L 200 -92 Q 230 -92 230 -62 L 230 22 Q 230 52 200 52 L -40 52 L -92 104 L -84 52 L -200 52 Q -230 52 -230 22 Z" w={7} />
      </g>
    </Svg>
    <div style={{position: 'absolute', left: 0, top: 1274, width: 1080, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 52, color: K, transform: 'rotate(-4deg)'}}>Mir geht's gut.</div>
  </AbsoluteFill>
);
export const CoverWegschauen: React.FC = () => (
  <AbsoluteFill style={{background: P}}>
    <Txt y={420} s={34} wt={600} c={G} ls={10}>WEGSCHAUEN</Txt>
    <Txt y={560} s={176} ls={-6}><span style={{color: R}}>DU</span><br />FILMST<br />NUR.</Txt>
    <Svg>
      <g transform="translate(540 1360) rotate(-12)">
        <Strich d="M -72 -130 Q -72 -150 -52 -150 L 52 -150 Q 72 -150 72 -130 L 72 130 Q 72 150 52 150 L -52 150 Q -72 150 -72 130 Z" w={7} />
        <Strich d="M -20 -132 L 20 -132" w={6} />
        <circle cx={0} cy={112} r={14} fill="none" stroke={G} strokeWidth={6} />
      </g>
    </Svg>
  </AbsoluteFill>
);
