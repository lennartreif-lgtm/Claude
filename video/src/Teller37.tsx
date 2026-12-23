// Paket 37 "Ich mach hier alles allein", Psycho-Falle #10 (Cutter, 23.12.2026) nach public/ep-teller/storyboard.md (Fassung 2) und ci/CI.md (CI 2.0).
// Bauweise wie Auto36.tsx: virtuelle Kamera, Übergänge aus Uebergaenge.tsx, Figuren aus TellerFiguren.tsx, Orte und Teller aus TellerWelt.tsx.
// Leitmotiv Teller: Frame 0 = letzter Frame = Aufprall. Musterbruch Auflösen in Zeile 7, danach kein Rot bis "Sieh mich". Folgen auf "Folg mir".
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-teller/timeline.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW, Ausredeblase} from './components/SchonWelt';
import {TikTokKommentare, tiktokFeldBox, textBreite, TtKommentar, KANAL} from './components/AppEcht';
import {PovHandyLinks, POV_LINKS} from './components/Erwachsene';
import {Feder} from './components/AutoWelt';
import {DuTeller, duTellerHand, schlagLauf, Andere, andereUmriss, TellerHand} from './components/TellerFiguren';
import {TellerG, TellerStapelG, stapelOben, KUECHE, KuecheTellerG, FlurG, FLUR_TUER, WandStueck, WAND_BREITE, WAND_NAHT, SchrankWand} from './components/TellerWelt';
import {Weichzug, Strich, InOeffnung, zoomKamera, Vorbeifahrt} from './components/Uebergaenge';
import {Kam, Pt, RUHE, Kamera, cl, mix, mixP, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag, umPunkt, insBild, zoomUm, drift} from './components/Kamera';

const {papier: P, tusche: K, grau: G, rot: R} = SW;
const E = tl.ev as Record<string, number>;
type Wd = {text: string; start: number; end: number; line: number};
// Whisper setzt "Ja" vor die Pause, an der Wellenform beginnt es bei 33,32
const WORDS = (tl.words as Wd[]).map((w) => (w.line === 11 && w.text.startsWith('Ja') ? {...w, start: 33.32} : w));
const FPS = 30;
export const TELLER_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LOOP = TELLER_FRAMES - 1; // dieser Frame ist Frame 0
const LT = LOOP / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS;
const bild = (s: number) => Math.floor(s * FPS); // Frame, in dem ein Geräusch bei s einsetzt
const lin = (x: number) => cl(x);
const kamMix = (a: Kam, b: Kam, u: number): Kam => ({cx: mix(a.cx, b.cx, u), cy: mix(a.cy, b.cy, u), z: mixZ(a.z, b.z, u)});
const lid = (t: number, ...ab: number[]) => ab.reduce((m, a) => Math.max(m, Math.sin(Math.PI * cl((t - a) / 0.2))), 0);
const wortZeit = (li: number, w: string) => WORDS.find((x) => x.line === li && x.text.toLowerCase().replace(/[^a-zäöüß]/g, '').startsWith(w))!.start;

// ---------- Zeitplan ----------
const H_FRESSE = bild(E.fresse0), H_KLAPP = bild(E.klapperst1), H_LAUT = bild(E.laut1);
const ICH = E.ich0, ALLES = E.alles0, ALLEIN = E.allein0;
const ZOOMA = fr(E.sagst1 - 0.04), ZOOME = ZOOMA + 15 / FPS;
const TELLERN = E.tellern1, RUHIG = E.ruhig2, HOEREN = E.hoeren2;
const T1A = fr(E.forscher3 - 0.04), T1E = T1A + 18 / FPS; // Stapel bleibt
const WAND = (bild(E.einzeln3 + 0.12)) / FPS; // Trennwand schlägt auf
const WIE = E.wie3, MACHST = E.machst3, DAHEIM = E.daheim3;
const T2A = fr(E.zusammengezaehlt4), T2E = T2A + 15 / FPS; // Trennwand wird Schrank
const MEHR = E.mehr4;
const T3A = fr(E.deine5 - 0.04), T3E = T3A + 16 / FPS; // Schrank zieht sich zurück
const ZAEHLST = E.zaehlst5;
const T4A = fr(E.warum6 - 0.15), T4E = T4A + 15 / FPS; // Kamera hebt sich
const TUST6 = wortZeit(6, 'tust'), UNS = E.unsichtbar7;
const UNSE = UNS + 0.7;
const RUECK8 = E.keiner8, DARAUS = E.daraus8, KEINER2 = E.daraus8 + 0.84, HILFT = E.hilft8;
const T5A = fr(E.dabei9), T5E = T5A + 15 / FPS; // Wand fährt vorbei
const GENAUSO = E.genauso9;
const T6A = fr(E.dein10 - 0.02), T6E = T6A + 18 / FPS; // durch die Küchentür
const HILF = E.hilf10, MIR10 = wortZeit(10, 'mir'), SIEH = E.sieh10, MICH = E.mich10;
const T7E = fr(SIEH), T7A = T7E - 11 / FPS; // Teller dreht sich
const FARBE = MICH, FARBE_E = MICH + 0.36;
const T8A = fr(E.ehrlich11 + 0.09), T8E = T8A + 21 / FPS; // Teller wird Handy
const KOMM_T = [E.extra11, E.laut11, E.geklappert11];
const KREIS = bild(E.nein11) / FPS;
const ZUA = fr(E.folg12 - 0.1), ZUE = ZUA + 9 / FPS;
const TAP = fr(E.mir12 + 0.01);
const RUECKA = fr(wortZeit(12, 'wissen')), RUECKE = RUECKA + 26 / FPS; // Rückfahrt schon auf "wissen"
const WAS = E.was12;
const T9A = fr(E.und13), T9E = T9A + 18 / FPS; // Video öffnet sich
const NAECHST = E.naechste13;
const BLUR: [number, number, number][] = [
  [ZOOMA + 0.1, ZOOME - 0.08, 16], [T1A + 0.1, T1E - 0.1, 16], [T4A + 0.06, T4E - 0.06, 16], [T5A, T5E, 16], [T6A + 0.12, T6E - 0.1, 16],
  [T8A + 0.12, T8E - 0.12, 16], [ZUA + 0.12, TAP - 0.12, 16],
];

// ---------- kleine Bausteine ----------
const KANTE = 1236;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
);
const KamG: React.FC<{k: Kam; children: React.ReactNode}> = ({k, children}) => <g transform={`translate(540 960) scale(${k.z.toFixed(5)}) translate(${(-k.cx).toFixed(2)} ${(-k.cy).toFixed(2)})`}>{children}</g>;
// Papier unter dem Bild und die gerade Unterkante. breite: Linie wächst oder schrumpft, unter 160 nie als loser Strich
const Rahmen: React.FC<{y?: number; breite?: number}> = ({y = KANTE, breite = 1080}) => <>
  <rect x={-20} y={y} width={1120} height={1960 - y} fill={P} />
  {breite > 160 && <rect x={540 - breite / 2 - (breite >= 1080 ? 20 : 0)} y={y - 3} width={breite + (breite >= 1080 ? 40 : 0)} height={6} fill={K} />}
</>;
const Rot: React.FC<{d: string; p: number; size?: number; seed: string; o?: number}> = ({d, p, size = 16, seed, o = 1}) =>
  p <= 0 || o <= 0 ? null : <Svg><g opacity={o}><Ink d={d} p={p} size={size} color={R} seed={seed} /></g></Svg>;
const knall = (t: number, a: number) => (t < a ? {o: 0, s: 1.3} : {o: cl((t - a) * 15), s: mix(1.3, 1, federSchwing(t - a, 13, 22))});
const Wort: React.FC<{t: number; a: number; size: number; ls?: number; children: React.ReactNode; last?: boolean}> = ({t, a, size, ls = -2, children, last}) => {
  const k = knall(t, a);
  return <span style={{display: 'inline-block', fontSize: size, letterSpacing: ls, color: K, opacity: k.o, transform: `scale(${k.s})`, transformOrigin: '50% 70%', marginRight: last ? 0 : size * 0.24}}>{children}</span>;
};
const Zeile: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <div style={{position: 'absolute', left: 70, top: y, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>{children}</div>
);
// Atem: ganze Perioden über die Gesamtlänge, damit Frame 0 und der letzte Frame gleich atmen
const fDu = (F: number) => (F * 9 * 4.2 * FPS) / LOOP;
const fAnd = (F: number) => (F * 9 * 4.4 * FPS) / LOOP;

// =====================================================================================================
// KÜCHE: eine Welt für S1, S2, S4, S5, das Video im Display und den Loop
// =====================================================================================================
const DX = -15; // du und der Stapel etwas nach links: der hüpfende Teller stößt sonst an den Arm des anderen
const DU: Pt = [KUECHE.du.x + DX, KUECHE.du.y];
const ST = {x: KUECHE.stapel.x + DX, y: KUECHE.stapel.y, b: KUECHE.stapel.b, n: KUECHE.stapel.n};
const AN = {x: 862, y: 875, s: 0.34};
const RUHT = 0.3; // so hoch hält er den Teller, wenn nichts passiert
const HITS = [{f: 0, k: 1}, {f: H_FRESSE, k: 1}, {f: H_KLAPP, k: 1.05}, {f: H_LAUT, k: 1.4}, {f: LOOP, k: 1}];
const letzter = (F: number) => HITS.reduce((v, h) => (h.f <= F + 0.5 ? h : v), HITS[0]);
// Schlagfolge bis "Tellern": Ausholen passt sich der Lücke zwischen zwei Treffern an
const schlaege = (F: number) => {
  const v = letzter(F), n = HITS.find((h) => h.f > F + 0.5);
  const danach = schlagLauf(Math.max(0, F - v.f));
  if (!n || n.f === LOOP) return danach;
  const l = n.f - v.f, pre = Math.min(16, l - 2);
  if (F < n.f - pre) return danach;
  const s = schlagLauf(F >= n.f - 3 ? Math.min(0, F - n.f) : -16 + ((F - (n.f - pre)) / (pre - 3)) * 13, l < 13 ? 0.6 : l < 16 ? 0.8 : 1);
  const r = 1 - seg(F, n.f - pre, n.f - pre + 4, lin);
  return {heben: s.heben + danach.heben * r, nach: s.nach + danach.nach * r};
};
const TUER_B: Pt = [0.9, 0], UNS_B: Pt = [-0.7, 0], TELL_B: Pt = [0.75, 0.5];
const blickBei = (t: number): Pt => {
  if (t < 0.7) return mixP(TUER_B, UNS_B, seg(t, 0.24, 0.36, io)); // von der Plakette erwischt
  if (t < ALLEIN - 0.1) return mixP(UNS_B, [0.3, 0.05], seg(t, ICH - 0.02, ICH + 0.14, io));
  if (t < TUST6) return mixP([0.3, 0.05], TUER_B, seg(t, ALLEIN - 0.03, ALLEIN + 0.08, io)); // "allein": mit dem Kopf zur Tür
  if (t < E.folg12 - 1) return mixP(TUER_B, UNS_B, seg(t, TUST6 - 0.02, TUST6 + 0.14, io));
  return t < NAECHST ? mixP(TUER_B, TELL_B, seg(t, E.warum12 - 0.04, E.warum12 + 0.12, io)) : mixP(TELL_B, TUER_B, seg(t, NAECHST - 0.02, NAECHST + 0.14, io));
};
const duHaltung = (t: number): {heben: number; nach: number} => {
  const Fr = t * FPS;
  if (t < TELLERN) { const s = schlaege(Fr); return {heben: s.heben, nach: s.nach + 0.95 * seg(t, ALLEIN - 0.04, ALLEIN + 0.12, io) * (1 - seg(t, ZOOMA, ZOOMA + 0.3, io))}; }
  if (t < T1E + 0.2) { const s = schlaege(Fr), u = seg(t, TELLERN - 0.02, TELLERN + 0.36, sanft); return {heben: mix(s.heben, RUHT, u), nach: s.nach * (1 - u)}; }
  if (t < T5E + 0.2) return {heben: 0.6, nach: 0};
  if (Fr >= LOOP - 5) return schlagLauf(Math.min(0, Fr - LOOP));
  // Folgen-Szene: du holst aus, zögerst, und setzt den Teller bei "warum du tust" langsam wieder ab
  if (t < T9A) { const u = 0.75 * seg(t, ZUA - 0.02, TAP, sanft) + 0.25 * seg(t, TAP - 0.1, RUECKA + 0.4, io), z = seg(t, E.warum12 - 0.1, WAS + 0.5, sanft); return {heben: mix(RUHT, 1, u * (1 - z)), nach: 0}; }
  return {heben: mix(RUHT, 1, seg(t, NAECHST, NAECHST + 0.42, sanft)), nach: -0.3 * Math.sin(Math.PI * seg(t, NAECHST, NAECHST + 0.42, lin))};
};
// Fünf Schlagstriche am Stapel: im Aufprall voll, danach laufen sie nach außen weg
const STRICHE: [number, number][] = [[-138, 52], [-113, 62], [-88, 70], [-63, 62], [-39, 50]];
const Schlagstriche: React.FC<{alter: number; k: number}> = ({alter, k}) => {
  if (alter < 0 || alter >= 6) return null;
  const u = alter / 6, y0 = ST.y - stapelOben(ST.n, ST.b) - 8;
  return <g fill="none" strokeLinecap="round">{[P, K].map((c) => STRICHE.map(([w, l], i) => {
    const a = (w * Math.PI) / 180, r = 1 / Math.hypot(Math.cos(a) / 136, Math.sin(a) / 84), L = l * k, r0 = r + (L * 0.9 + 12) * ein(u ** 0.7), e = r + L + 14 * aus(u);
    if (e - r0 < 5) return null;
    return <path key={c + i} d={`M ${(ST.x + Math.cos(a) * r0).toFixed(1)} ${(y0 + Math.sin(a) * r0).toFixed(1)} L ${(ST.x + Math.cos(a) * e).toFixed(1)} ${(y0 + Math.sin(a) * e).toFixed(1)}`} stroke={c} strokeWidth={c === P ? 18 : 8} />;
  }))}</g>;
};
type KuecheOpt = {duX?: number | null; auf?: number; schweb?: number; f?: number; zeichnen?: number; stapel?: boolean; nurVorn?: boolean; andX?: number; tuerZu?: number; extra?: React.ReactNode};
const KuecheWelt: React.FC<{t: number} & KuecheOpt> = ({t, duX = 0, auf = 0, schweb = 0, zeichnen = 1, stapel = true, nurVorn, extra}) => {
  const Fr = t * FPS, v = letzter(Fr), alter = Math.max(0, Fr - v.f);
  const h = duHaltung(t), hand = duTellerHand('schlag', h.heben);
  const imS5 = t > T4A - 0.1 && t < T5E + 0.3;
  const still = Math.min(t, UNS) * FPS; // ab "unsichtbar" atmet der Umriss nicht mehr
  const duP = {x: DU[0] + (duX ?? 0), y: DU[1], s: 1, f: fDu(imS5 ? still : Fr), pose: 'schlag' as const, heben: h.heben, nach: h.nach, blick: blickBei(t),
    ausdruck: 'genervt' as const, zu: 'ertappt' as const, uebergang: imS5 ? seg(t, TUST6 - 0.04, TUST6 + 0.18, io) : t < 2 ? seg(t, 0.22, 0.32, io) * (1 - seg(t, ICH - 0.04, ICH + 0.12, io)) : 0, // von der Plakette erwischt
    blink: lid(t, 1.4, 5.2, TUST6 + 0.46, NAECHST - 0.02), sprich: t > ICH && t < 2.3 ? 0.55 * Math.abs(Math.sin((t - ICH) * 13)) * (1 - seg(t, 2.2, 2.3, lin)) : 0, aufloesen: auf};
  const hu = (alter + 2.6) / 17;
  // "hören": Schultern hoch, Kopf dazwischen, der Müllbeutel pendelt nach
  const zuck = 1.9 * seg(t, HOEREN - 0.02, HOEREN + 0.1, io) * (1 - seg(t, HOEREN + 0.34, HOEREN + 0.56, io)), pz = t - HOEREN - 0.06;
  const pendel = pz > 0 && pz < 1.3 ? 17 * Math.sin(pz * 13.5) * Math.exp(-pz * 2.9) * (1 - seg(pz, 0.8, 1.3, lin)) : 0;
  const hoch = t > HILFT - 0.1 && t < T5E + 0.3 ? seg(t, HILFT, HILFT + 0.35, lin) : 0;
  const tellerUndHand = duX !== null && <><TellerG x={duP.x + hand[0]} y={DU[1] + hand[1] + schweb} b={230} seed="te" /><DuTeller {...duP} ebene="vorne" /></>;
  if (nurVorn) return <g>{tellerUndHand}</g>;
  return (
    <g>
      <KuecheTellerG ebene="hinten" tassen={false} unten={2240} kanteStrich={0} zeichnen={zeichnen} inTuer={zeichnen > 0.3 && <g transform={`translate(${(290 * (1 - seg(zeichnen, 0.3, 1, aus))).toFixed(1)} 0)`}>
        <Andere x={AN.x} y={AN.y} s={AN.s} f={fAnd(Fr)} kopf={0.5} schreck={zuck} ducken={zuck * 26} pendel={pendel} beutel={1} beutelHoch={hoch} /></g>} />
      {duX !== null && <DuTeller {...duP} />}
      <KuecheTellerG ebene="vorne" unten={2240} kanteStrich={0} zeichnen={zeichnen} />
      {stapel && <TellerStapelG x={ST.x} y={ST.y} b={ST.b} anzahl={ST.n} huepf={hu < 1 ? hu : 0} staerke={v.k} kreisel={t < 6 ? seg(t, TELLERN + 0.04, TELLERN + 0.8, lin) : 0} seed="st" />}
      {extra}
      {tellerUndHand}
      <Schlagstriche alter={alter} k={v.k > 1.2 ? 1.25 : 1} />
    </g>
  );
};

// =====================================================================================================
// S1 HOOK, S2 KRACH
// =====================================================================================================
const KS2N = umPunkt([ST.x, 1000], [404, 800], 1.9), KS2Z = umPunkt([560, 830], [540, 740], 1.12);
const kamS12 = (t: number): Kam => {
  const a = kamMix(zoomUm(RUHE, [620, 850], mix(1, 1.06, seg(t, 33 / FPS, ZOOMA + 0.1, (v) => 0.75 * cl(v) + 0.25 * io(v)))), KS2N, seg(t, ZOOMA, ZOOME, sanft));
  const b = kamMix(a, KS2Z, seg(t, TELLERN, TELLERN + 0.5, sanft));
  return zoomUm(zoomUm(zoomUm(b, [540, 960], schlag(t, H_FRESSE / FPS, 0.025)), [540, 800], schlag(t, H_KLAPP / FPS, 0.03)), [540, 800], schlag(t, H_LAUT / FPS, 0.05));
};
// Die Blase steht ab Frame 0 (Nachtrag nach den Zahlen von Paket 36). "deine": die Plakette fällt auf sie und drückt sie platt.
// "Ich": die Plakette springt weg, die Blase federt wieder auf. Zeile 13: sie wächst aus dem Mund, letzter Frame gleich Frame 0
const MUND: Pt = [435, 850]; // Spitze endet neben dem Mund, mit Abstand zur Gesichtslinie
const BL = {x: 510, y: 410, b: 760, h: 270, fs: 99};
const PLK = {x: 510, y0: 262, h: 276, b: 728};
const FRESSE_PX = 150, FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 5 * 6;
const LANDE = 8 / FPS; // Plakette trifft die Blase auf "deine"
const huepf = (t: number, a: number) => 1 + 0.07 * Math.sin(Math.PI * cl((t - a) / 0.2));
// Blase in jeder Höhe. Der Zipfel setzt rechts der Stirn an, läuft im Bogen an den Mund und zieht sich mit zip 0 ganz ein
const trotzPfad = (unten: number, h: number, zip: number, sp: Pt) => {
  const l = BL.x - BL.b / 2, re = BL.x + BL.b / 2, r = Math.min(84, h / 2), o = unten - h, mx = 566, hw = 46;
  const tx = mix(mx, sp[0], zip), ty = mix(unten, sp[1], zip), dy = ty - unten;
  const zipfel = zip < 0.06 ? '' : `H ${mx + hw} Q ${(mx + hw - 22 * zip).toFixed(1)} ${(unten + dy * 0.6).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q ${(mx - hw + 6 * zip).toFixed(1)} ${(unten + dy * 0.52).toFixed(1)} ${mx - hw} ${unten.toFixed(1)} `;
  return `M ${l + r} ${o.toFixed(1)} H ${re - r} Q ${re} ${o.toFixed(1)} ${re} ${(o + r).toFixed(1)} V ${(unten - r).toFixed(1)} Q ${re} ${unten.toFixed(1)} ${re - r} ${unten.toFixed(1)} ${zipfel}H ${l + r} Q ${l} ${unten.toFixed(1)} ${l} ${(unten - r).toFixed(1)} V ${(o + r).toFixed(1)} Q ${l} ${o.toFixed(1)} ${l + r} ${o.toFixed(1)} Z`;
};
const Trotzblase: React.FC<{t?: number; h?: number; s?: number; zip?: number; sp?: Pt}> = ({t = -1, h = BL.h, s = 1, zip = 1, sp = MUND}) => {
  const u = h / BL.h, unten = BL.y + BL.h / 2 + 26 * (1 - Math.min(1, u)); // platt liegt sie knapp unter der Plakette
  const pf = trotzPfad(unten, h, zip, sp);
  const W: React.FC<{a: number; last?: boolean; children: React.ReactNode}> = ({a, last, children}) =>
    <span style={{display: 'inline-block', fontSize: BL.fs, letterSpacing: -3, color: K, marginRight: last ? 0 : BL.fs * 0.22, transform: `scale(${huepf(t, a).toFixed(4)})`, transformOrigin: '50% 60%'}}>{children}</span>;
  return <div style={{position: 'absolute', inset: 0, transformOrigin: `${sp[0].toFixed(1)}px ${sp[1].toFixed(1)}px`, transform: `scale(${s.toFixed(4)})`}}>
    <Svg><path d={pf} fill={P} stroke={K} strokeWidth={6} strokeLinejoin="round" /><Ink d={pf} size={8} color={K} seed="blase" /></Svg>
    {u > 0.24 && <div style={{position: 'absolute', inset: 0, transformOrigin: `${BL.x}px ${unten}px`, transform: `translateY(0px) scaleY(${u.toFixed(4)})`}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(unten - BL.y - BL.h / 2).toFixed(1)}px)`}}>
        <Zeile y={BL.y - 108}><W a={ICH}>ICH</W><W a={E.ich0 + 0.28}>MACH</W><W a={E.ich0 + 0.48} last>HIER</W></Zeile>
        <Zeile y={BL.y + 4}><W a={ALLES}>ALLES</W><W a={ALLEIN} last>ALLEIN.</W></Zeile>
      </div>
    </div>}
  </div>;
};
const Hook: React.FC<{t: number}> = ({t}) => {
  const strich = seg(t, H_FRESSE / FPS, H_FRESSE / FPS + 0.32, aus);
  const fall = seg(t, 3 / FPS, LANDE, ein), weg = seg(t, ICH - 0.12, ICH + 0.08, ein), AUFA = ICH - 0.06;
  const zu = seg(t, ZOOMA - 0.18, ZOOMA + 0.05, ein);
  const h = t < AUFA ? Math.max(40, Math.min(BL.h, BL.y + BL.h / 2 + 10 - (PLK.y0 + PLK.h - 620 * (1 - fall)))) - 8 * Math.sin(Math.PI * cl((t - LANDE) / 0.2)) - 8 * Math.sin(Math.PI * cl((t - H_FRESSE / FPS) / 0.2)) // die Plakette schiebt den Rand vor sich her
   
    : Math.max(34, mix(40, BL.h, federSchwing(t - AUFA, 9, 17)));
  const stoss = (a: number, k: number) => (t < a ? 0 : k * Math.sin(Math.PI * cl((t - a) / 0.14)) - 0.4 * k * Math.sin(Math.PI * cl((t - a - 0.14) / 0.14)));
  const zuck = 1 + 0.035 * Math.sin(Math.PI * cl(t / 0.17)) + stoss(ALLES, 0.045) + stoss(ALLEIN, 0.065);
  // Auf "deine" verschwindet auch der Zipfel, sonst sagt "du" den Satz der Plakette. Er kommt erst mit der Blase zurück
  const zip = t < AUFA ? 1 - seg(t, 5 / FPS, LANDE, io) : seg(t, AUFA + 0.04, AUFA + 0.24, aus), k = kamS12(t);
  return <>
    {zu < 1 && <Trotzblase t={t} h={h} s={zu > 0 ? 1 - zu : zuck} zip={zip} sp={insBild(k, MUND)} />}
    {fall > 0 && weg < 1 && <Kamera k={zoomUm(RUHE, [510, 440], schlag(t, H_FRESSE / FPS, 0.04))}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '510px 400px', transform: `translateY(${(-620 * (1 - fall) - 680 * weg).toFixed(1)}px) rotate(${(-1.4 + 2.6 * (1 - fall) + 5 * weg).toFixed(2)}deg)`}}>
        <Svg><rect x={PLK.x - PLK.b / 2} y={PLK.y0} width={PLK.b} height={PLK.h} rx={22} fill={P} stroke={K} strokeWidth={9} /></Svg>
        <Zeile y={PLK.y0 + 20}><span style={{fontSize: 86, letterSpacing: -2, color: K}}>HALT DEINE</span></Zeile>
        <Zeile y={PLK.y0 + 96}>{t >= H_FRESSE / FPS && <span style={{display: 'inline-block', fontSize: FRESSE_PX, letterSpacing: -6, color: K, transform: `scale(${knall(t, (H_FRESSE - 1.5) / FPS).s})`, transformOrigin: '50% 70%'}}>FRESSE</span>}</Zeile>
        <Rot d={rotStrichPfad({x: 510 - FRESSE_W / 2, y: PLK.y0 + 96 + 0.865 * FRESSE_PX + 2, w: FRESSE_W, h: 30}, 'hk', 0.03)} p={strich} size={17} seed="hk" />
      </div>
    </Kamera>}
    {duHaltung(t).heben > 0.12 && t > 0.05 && t < ZOOMA + 0.05 && <Svg><KamG k={k}><KuecheWelt t={t} nurVorn /></KamG><Rahmen /></Svg>}
  </>;
};
// Zeile 13: aus dem Mund, steht vor dem Knall ruhig
const LoopBlase: React.FC<{t: number}> = ({t}) => {
  const dt = t - NAECHST;
  if (dt <= 0) return null;
  const g = t > LT - 0.1 ? 1 : mix(cl(dt / 0.3), 1, seg(dt, 0.1, 0.3, lin)) * mix(federSchwing(dt, 9, 13), 1, seg(t, LT - 0.35, LT - 0.12, io));
  // Hand und Teller liegen vor dem Zipfel
  return <><Trotzblase s={Math.max(0.02, g)} />{duHaltung(t).heben > 0.12 && <Svg><KuecheWelt t={t} nurVorn /></Svg>}</>;
};
const S12: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: P}}>
    <Svg><KamG k={kamS12(t)}><KuecheWelt t={t} /></KamG><Rahmen /></Svg>
    {t < ZOOME && <Hook t={t} />}
  </AbsoluteFill>
);

// =====================================================================================================
// S3 DER VERSUCH (T1 Stapel bleibt, T2 Trennwand wird Schrank) und S4 BUCHHALTUNG (T3 Schrank zieht sich zurück)
// =====================================================================================================
const TISCH = 1150, SB = 300, XL = 260, XR = 720;
const Tisch: React.FC<{z?: number}> = ({z = 1}) => z <= 0 ? null : <g>
  <clipPath id="tiz"><rect x={-20} y={TISCH - 10} width={1120 * z} height={80} /></clipPath>
  <g clipPath={z < 1 ? 'url(#tiz)' : undefined}>
    <Strich d={`M -20 ${TISCH + 32} H 1100`} s={6} /><Strich d={`M -20 ${TISCH} H 1100`} s={6} />
    <path d="M 60 1161 C 180 1164 260 1160 380 1163 M 560 1170 C 700 1173 820 1168 1010 1171 M 120 1173 H 210 M 880 1160 H 960" stroke={G} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    <Feder box={[-20, TISCH + 35, 1120, 20]} winkel={118} abstand={13} w={2.6} c={G} seed="ti" />
  </g>
</g>;
// Stapel mit Maßstab: b bestimmt die Zeichnung, sc nur die Größe. So springen die Strichstärken beim Szenenwechsel nicht
const StapelBild: React.FC<{x: number; y: number; sc?: number} & Omit<React.ComponentProps<typeof TellerStapelG>, 'x' | 'y'>> = ({x, y, sc = 1, ...r}) =>
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(4)})`}><TellerStapelG x={0} y={0} {...r} /></g>;
const HL = stapelOben(7, SB); // Höhe eines Stapels
const rechtsWeg = (t: number): Pt => [mix(XR, 490, seg(t, E.beide4 - 0.08, MEHR + 0.12, io)), TISCH - HL * seg(t, E.beide4 - 0.02, MEHR + 0.17, io)];
const K4 = umPunkt([755, ST.y], [540, 1120], 1.5);
const pushS3 = (t: number) => { const p1 = seg(t, T1A, T1E, lin); return mix(mix(1, 1.12, 0.5 * io(p1) + 0.5 * sanft(p1)), 1.16, seg(t, T1E - 0.1, T3A, (v) => 0.85 * cl(v) + 0.15 * io(v))); };
const PUSHP: Pt = [490, TISCH];
const S3: React.FC<{t: number}> = ({t}) => {
  const p1 = seg(t, T1A, T1E, lin), u = 0.5 * io(p1) + 0.5 * sanft(p1);
  const kippT1 = -2.2 * Math.sin(Math.PI * p1) ** 2 + (p1 > 0.7 && p1 < 1 ? 0.8 * Math.sin((Math.PI * (p1 - 0.7)) / 0.3) : 0);
  const a = insBild(KS2Z, [ST.x, ST.y]);
  const fall = seg(t, WAND - 0.26, WAND, (v) => cl(v) ** 2), nachWand = t - WAND;
  const wandY = -1240 * (1 - fall) - 9 * Math.abs(Math.sin(nachWand * 24)) * Math.exp(-nachWand * 11) * (nachWand > 0 ? 1 : 0);
  const hupW = seg(t, WAND, WAND + 0.45, lin);
  const auf = seg(t, WIE - 0.05, WIE + 0.2, lin), schild = auf <= 0 ? 0 : federSchwing(auf * 0.5, 9, 15);
  const spalt = seg(t, T2A, T2E, lin);
  const lx = mix(XL, 490, seg(t, E.haben4 ?? wortZeit(4, 'haben'), wortZeit(4, 'haben') + 0.4, io)), [rx, ry] = rechtsWeg(t);
  const oben = ry - HL, ueber = cl((742 - oben) / 68), nachM = t - MEHR - 0.17;
  const wackel = nachM > 0 ? 1 + 0.1 * Math.exp(-nachM * 7) * Math.sin(nachM * 26) : ueber;
  const schief = ueber <= 0 ? 0 : nachM <= 0 ? -5.5 * Math.sin(Math.PI * Math.min(1, ueber * 0.62)) : -1.3 - 3.6 * Math.exp(-nachM * 3.2) * Math.cos(nachM * 15);
  // Hände: kommen auf "machst", stecken auf "daheim", gehen wieder
  const hx = 640 * (1 - seg(t, MACHST - 0.22, MACHST + 0.12, aus)) + 700 * seg(t, DAHEIM + 0.42, DAHEIM + 0.8, ein);
  const legen = 0.6 * seg(t, DAHEIM - 0.22, DAHEIM + 0.1, lin) + 0.4 * seg(t, DAHEIM + 0.12, DAHEIM + 0.42, lin);
  const fa = (legen < 0.6 ? 0 : cl(0.45 + (legen - 0.6) * 1.4)) * (1 - seg(t, T2A - 0.14, T2A + 0.2, lin));
  const hy = TISCH - HL - 62;
  return (
    <AbsoluteFill style={{background: P}}>
      <Svg>
        {p1 < 1 && <g transform={`translate(${Math.round(-1080 * u)} 0)`}><clipPath id="t1k"><rect x={-20} y={-20} width={1100} height={1960} /></clipPath><g clipPath="url(#t1k)"><KamG k={KS2Z}><KuecheWelt t={t} stapel={false} /></KamG></g></g>}
        <KamG k={zoomUm(RUHE, PUSHP, pushS3(t))}>
          <g transform={`translate(${p1 < 1 ? 1080 - Math.round(1080 * u) : 0} 0)`}>
            {p1 < 1 && <><rect x={0} y={-20} width={1100} height={1960} fill={P} /><path d={`M 0 -20 V ${TISCH}`} stroke={G} strokeWidth={5} /></>}
            <Tisch />
          </g>
          {t > WAND - 0.3 && <g transform={`translate(0 ${wandY.toFixed(1)})`}><SchrankWand ebene="hinten" spalt={spalt} schildAuf={schild} /></g>}
          <g transform={p1 < 1 ? `rotate(${kippT1.toFixed(2)} ${mix(a[0], XL, u).toFixed(1)} ${mix(a[1], TISCH, u).toFixed(1)})` : undefined}>
            <StapelBild x={p1 < 1 ? mix(a[0], XL, u) : lx} y={mix(a[1], TISCH, u)} b={mix(ST.b, SB, u)} sc={mix(KS2Z.z, 1, u)} anzahl={7} seed="st" huepf={hupW} staerke={0.18} faehnchen="ICH" faehnchenP={fa} /></g>
          <g transform={`translate(${p1 < 1 ? 1080 - Math.round(1080 * u) : 0} 0)`}><TellerStapelG x={rx} y={ry} b={SB} anzahl={7} seed="st2" huepf={hupW} staerke={0.18} faehnchen="ICH" faehnchenP={fa} schatten={ry > TISCH - 4} /></g>
          {t > WAND - 0.3 && schild > 0.02 && <SchrankWand ebene="vorne" spalt={spalt} deckel={wackel} schief={schief} schildAuf={schild} />}
          {hx < 630 && t > MACHST - 0.3 && t < T2A && <>
            <TellerHand x={XR - 61 + hx} y={hy} f={fAnd(t * FPS)} legen={legen} aermel="grau" />
            <TellerHand x={XL - 61 - hx} y={hy} f={fDu(t * FPS)} legen={legen} aermel="papier" flip /></>}
        </KamG>
        <Rahmen />
      </Svg>
    </AbsoluteFill>
  );
};
// Strichliste: vier Striche, Querstrich, zwei Striche. Weltkoordinaten der Küche (Bild geteilt durch 1,5)
const LISTE: string[] = (() => {
  const b = ([x, y]: Pt): string => { const q: Pt = [K4.cx + (x - 540) / K4.z, K4.cy + (y - 960) / K4.z]; return `${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
  const y0 = 418, h = 118, s = (x: number, j: number) => `M ${b([x + j, y0 + j])} Q ${b([x + 5 - j, y0 + h * 0.5])} ${b([x - 2, y0 + h - j])}`;
  return [s(216, 2), s(250, -3), s(285, 3), s(319, -2), `M ${b([190, y0 + 92])} Q ${b([270, y0 + 60])} ${b([346, y0 + 20])}`, s(398, 2), s(433, -3)];
})();
const LISTE_T = LISTE.map((_, i) => ZAEHLST - 0.02 + i * 0.105);
const XA = 885; // Platz des schmutzigen Stapels in der Welt
// "sauberen": die oberen sieben gleiten nach rechts, danach wird nur dein Stapel gezählt. Versatz in Welteinheiten
const GLEIT = wortZeit(5, 'sauberen'), GLEIT_E = GLEIT + 0.46, SCHMUTZ = wortZeit(5, 'anderen');
const rueber = (t: number): Pt => { const v = seg(t, GLEIT - 0.02, GLEIT + 0.4, lin); return [(XA - ST.x) * (0.35 * v + 0.65 * io(v)), stapelOben(7, ST.b) * seg(t, GLEIT + 0.2, GLEIT_E, (q) => cl(q) ** 2)]; };
const S4Extra: React.FC<{t: number}> = ({t}) => {
  const r = rueber(t), x = ST.x + r[0] + 190 * seg(t, T4A, T4E, ein), y = ST.y - stapelOben(7, ST.b) + r[1];
  const zurueck = 1 - seg(t, T4A - 0.06, T4A + 0.14, io);
  return <g>
    {t < T4E && <TellerStapelG x={x} y={y} b={ST.b} anzahl={7} seed="st2" huepf={seg(t, GLEIT_E, GLEIT_E + 0.5, lin)} staerke={0.3} schmutz={seg(t, SCHMUTZ, SCHMUTZ + 0.77, lin)} schatten={y > ST.y - 2} />}
    {LISTE.map((d, i) => { const p = seg(t, LISTE_T[i], LISTE_T[i] + 0.1, aus) * zurueck; return p > (zurueck < 1 ? 0.2 : 0) && <Ink key={i} d={d} p={p} size={9} color={R} seed={'li' + i} />; })}
  </g>;
};
const T3: React.FC<{t: number}> = ({t}) => {
  const p = seg(t, T3A, T3E, lin), u = 0.5 * io(p) + 0.5 * sanft(p), k = zoomUm(RUHE, PUSHP, 1.16);
  const a = insBild(k, [490, TISCH]), x = mix(a[0], 345, u), y = mix(a[1], 1120, u), b = mix(SB, ST.b, u), sc = mix(1.16, 1.5, u);
  const zieh = 1 - seg(p, 0.04, 0.5, lin), klapp = 1 - seg(p, 0, 0.36, io), nachM = t - MEHR - 0.17;
  return (
    <AbsoluteFill style={{background: P}}>
      <Svg>
        <KamG k={K4}><KuecheWelt t={t} duX={null} stapel={false} zeichnen={seg(p, 0.3, 1, lin)} /></KamG>
        <KamG k={k}><Tisch z={1 - seg(p, 0, 0.45, io)} /></KamG>
        {/* Der Deckel klappt samt Schrift auf seine Unterkante zu, dann läuft der Schrank als Linie ein */}
        {zieh > 0 && <KamG k={k}><SchrankWand ebene="hinten" spalt={1} zeichnen={zieh} /></KamG>}
        <StapelBild x={x} y={y} sc={sc} b={b} anzahl={7} seed="st" />
        <StapelBild x={x + rueber(t)[0] * sc} y={y - stapelOben(7, b) * sc + rueber(t)[1] * sc} sc={sc} b={b} anzahl={7} seed="st2" schatten={false} />
        {zieh > 0 && klapp > 0.02 && <KamG k={k}><SchrankWand ebene="vorne" spalt={1} deckel={1 + 0.1 * Math.exp(-nachM * 7) * Math.sin(nachM * 26)} schief={-1.3 - 3.6 * Math.exp(-nachM * 3.2) * Math.cos(nachM * 15)} schildAuf={klapp} /></KamG>}
        <Rahmen />
      </Svg>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S4 bis S5: Kamera hebt sich, Unsichtbar, Keiner hilft. Eine Welt.
// =====================================================================================================
const K5 = umPunkt([400 + DX, 800], [540, 700], 1.3);
const kamS45 = (t: number): Kam => t < RUECK8 ? kamMix(K4, K5, seg(t, T4A, T4E, (v) => 0.5 * io(v) + 0.5 * sanft(v))) : kamMix(K5, RUHE, seg(t, RUECK8, RUECK8 + 0.5, sanft));
const S45: React.FC<{t: number}> = ({t}) => {
  const auf = seg(t, UNS, UNSE, (v) => 0.6 * cl(v) + 0.4 * sanft(v));
  const schweb = 4.5 * Math.sin((t - UNSE) * 1.9) * seg(t, UNSE, UNSE + 0.6, io);
  const spitze = insBild(kamS45(t), [DU[0] + 22, 606]), gr = federSchwing(t - RUECK8 - 0.02, 14, 13);
  const m: Pt = [510 + 0.6 * (spitze[0] - DU[0] - 22), 400 + spitze[1] - 606]; // die Blase bleibt am Kopf, während die Kamera zurückgeht
  const weg = seg(t, DARAUS, DARAUS + 0.2, ein); // "daraus": SAGT DANKE klappt weg, KEINER bleibt
  return (
    <AbsoluteFill style={{background: P}}>
      <Svg><KamG k={kamS45(t)}><KuecheWelt t={t} duX={t < T4A ? null : -430 * (1 - seg(t, T4A, T4E, aus))} auf={auf} schweb={schweb} extra={t < T4E + 0.1 ? <S4Extra t={t} /> : null} /></KamG><Rahmen /></Svg>
      {t > RUECK8 + 0.02 && <div style={{position: 'absolute', inset: 0, transformOrigin: `${spitze[0]}px ${spitze[1]}px`, transform: `scale(${Math.max(0.02, gr).toFixed(4)})`}}>
        <Ausredeblase x={m[0]} y={m[1]} b={740} h={270} leer spitze={spitze} />
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(m[0] - 510).toFixed(1)}px)`}}>
        <Zeile y={m[1] - 118}><span style={{display: 'inline-block', fontSize: 118, letterSpacing: -4, color: K, transform: `scale(${huepf(t, KEINER2 - 0.03).toFixed(4)})`, transformOrigin: '50% 60%'}}>KEINER</span></Zeile>
        {weg < 1 && <div style={{position: 'absolute', inset: 0, transformOrigin: `510px ${m[1] + 14}px`, transform: weg > 0 ? `scaleY(${Math.cos((Math.PI / 2) * weg).toFixed(4)})` : undefined}}><Zeile y={m[1] + 10}><span style={{fontSize: 102, letterSpacing: -4, color: K}}>SAGT DANKE</span></Zeile></div>}
        <Zeile y={m[1] + 2}><Wort t={t} a={HILFT} size={118} ls={-4} last>HILFT</Wort></Zeile>
        </div>
      </div>}
    </AbsoluteFill>
  );
};

// =====================================================================================================
// S6 FLUR und S7 ZWEI SEITEN
// =====================================================================================================
const K7 = umPunkt([186, 1120], [600, 1120], 1);
const DU7 = {x: 600, y: 510, s: 1.15}, TE7: Pt = [600, 930];
const A6 = {x: 320, y: 992, s: 0.8}, A7 = {x: 215, y: 1235, s: 0.66};
const Hintergrund7: React.FC = React.memo(() => <KamG k={K7}><KuecheTellerG ebene="hinten" tassen={false} unten={2240} kanteStrich={0} /></KamG>);
const Theke7: React.FC = React.memo(() => <KamG k={K7}><KuecheTellerG ebene="vorne" becken={false} unten={2240} kanteStrich={0} /></KamG>);
const schweb7 = (t: number) => 4.5 * Math.sin((t - T6E) * 1.9) * (1 - seg(t, HILF - 0.3, HILF, io));
const S7G: React.FC<{t: number; strichMass?: number; aussparen?: string; teller?: boolean}> = ({t, strichMass = 1, aussparen, teller = true}) => {
  const fu = seg(t, FARBE, FARBE_E, lin);
  const p = {...DU7, f: fDu(UNS * FPS), pose: 'halten' as const, ausdruck: 'gelassen' as const, blick: [0.8, 0.6] as Pt, blink: 0, aufloesen: fu >= 1 ? 0 : 1, fuellen: fu >= 1 ? 0 : fu, strichMass};
  // "du" ist um die Tellerachse gespiegelt und sieht nach links unten zum anderen. Teller und Schrift bleiben, wie sie sind
  const id = 's7' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), frei = fu < 1 && aussparen;
  const spiegel = (k: React.ReactNode) => <g clipPath={frei ? `url(#${id})` : undefined}><g transform={`translate(${2 * TE7[0]} 0) scale(-1 1)`}>{k}</g></g>;
  const w = (txt: string, a: number, i: number) => { const k = knall(t, a); return k.o > 0 && t < T7A && <g opacity={k.o} transform={`translate(${TE7[0]} ${(TE7[1] + (i - 0.5) * 101.2 + schweb7(t)).toFixed(1)}) scale(${k.s.toFixed(4)})`}>
    <text x={0} y={39.6} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={110} letterSpacing={-2.2} fill={K}>{txt}</text></g>; };
  return <g>
    {frei && <clipPath id={id}><path clipRule="evenodd" d={`M -4000 -4000 H 6000 V 6000 H -4000 Z ${aussparen}`} /></clipPath>}
    <Hintergrund7 />
    {spiegel(<DuTeller {...p} />)}
    <Theke7 />
    {teller && <TellerG ansicht="vorn" x={TE7[0]} y={TE7[1] + schweb7(t)} b={440} text={t >= T7A ? 'HILF/MIR' : undefined} textHinten="SIEH/MICH" drehung={seg(t, T7A, T7E, (v) => 0.6 * io(v) + 0.4 * sanft(v))} seed="tz" />}
    {w('HILF', HILF, 0)}{w('MIR', MIR10, 1)}
    {spiegel(<DuTeller {...p} ebene="vorne" />)}
  </g>;
};
const anderer = (t: number) => {
  const u = seg(t, T6A, T6E, (v) => 0.5 * io(v) + 0.5 * sanft(v)), fu = seg(t, FARBE, FARBE_E, lin);
  const auf = seg(t, GENAUSO, GENAUSO + 0.6, (v) => 0.6 * cl(v) + 0.4 * sanft(v));
  return {x: mix(A6.x, A7.x, u), y: mix(A6.y, A7.y, u), s: mix(A6.s, A7.s, u), f: fAnd(Math.min(t, GENAUSO) * FPS), kopf: seg(t, SIEH, SIEH + 0.25, io), beutel: 1, aufloesen: fu >= 1 ? 0 : auf, fuellen: fu >= 1 ? 0 : fu, fuellVon: [(TE7[0] - A7.x) / A7.s, (TE7[1] - A7.y) / A7.s] as Pt};
};
const FlurAnd: React.FC<{t: number}> = ({t}) => {
  const p = seg(t, T6A, T6E, lin), k = zoomKamera(FLUR_TUER, p), a = anderer(t);
  // Der andere in den Koordinaten des Türbilds, damit deine Linien auch in der Fahrt nicht durch ihn laufen
  const m = FLUR_TUER.w / 1080, q = m * k.z, [ox, oy] = insBild(k, [FLUR_TUER.x - 540 * m, FLUR_TUER.y - 960 * m]);
  const aussparen = p > 0.35 ? andereUmriss({...a, x: (a.x - ox) / q, y: (a.y - oy) / q, s: a.s / q}) : undefined;
  return (
    <AbsoluteFill style={{background: P}}>
      <Kamera k={k}>
        <Svg><FlurG unten={2240} kanteStrich={0} /></Svg>
        <InOeffnung o={FLUR_TUER}><Svg><S7G t={t} strichMass={mixZ(2.4, 1, seg(p, 0.1, 1, io))} aussparen={aussparen} /></Svg></InOeffnung>
      </Kamera>
      <Svg><Andere {...a} /><Rahmen /></Svg>
    </AbsoluteFill>
  );
};
const S7: React.FC<{t: number}> = ({t}) => {
  const a = anderer(t);
  return <AbsoluteFill style={{background: P}}><Svg><S7G t={t} aussparen={andereUmriss(a)} /><Andere {...a} /><Rahmen /></Svg></AbsoluteFill>;
};

// =====================================================================================================
// HANDY: T8 Teller wird Handy, S8 Frage, S9 Folgen, T9 Video öffnet sich zur Küche
// =====================================================================================================
const SC = POV_LINKS.screen, HS = 1.34, HANDY: Pt = [540, 900];
const SO: Pt = [HANDY[0] - (SC.w * HS) / 2, HANDY[1] - (SC.h * HS) / 2];
const KPT = SC.w / 390, H_PT = SC.h / KPT;
const KOMM: TtKommentar[] = [
  {name: 'mara.k', avatar: 'lena', text: 'Ja. Mit Töpfen.', zeit: 'vor 3 Min.', likes: 412},
  {name: 'deniz_', avatar: 'tom', text: 'Nein. Ich seufze.', zeit: 'vor 6 Min.', likes: 236},
  {name: 'jule.r', avatar: 'aylin', text: 'Ja. Gestern.', zeit: 'vor 8 Min.', likes: 188},
];
// Das Küchenbild y 318 bis 1236 als Band auf Schwarz. Im Display und beim Öffnen (T9) dieselbe Welt mit derselben Haltung
const BAND = {y0: 318, y1: KANTE, oben: 145};
const bandVideo = (t: number) => (bw: number, bh: number) => {
  const k = bw / 1080, o = (BAND.oben / SC.w) * bw;
  return <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: K}}>
    <svg width={bw} height={(BAND.y1 - BAND.y0) * k} viewBox={`0 ${BAND.y0} 1080 ${BAND.y1 - BAND.y0}`} style={{position: 'absolute', left: 0, top: o}}><rect x={0} y={BAND.y0} width={1080} height={BAND.y1} fill={P} /><KuecheWelt t={t} /></svg>
  </div>;
};
// Atem der Hand so gestreckt, dass sie auf "Und" in Mittellage ist und dort stehen bleibt
const RUHF = ((): number => { const ziel = T9A * FPS; const k = Math.round((ziel / FPS + 0.7) / 2.3); return (k * 2.3 - 0.7) * FPS; })();
const fHand = (t: number) => (Math.min(t, T9A) / T9A) * RUHF;
const TikTok: React.FC<{t: number; offen: number; folgen?: number}> = ({t, offen, folgen}) => {
  const w = SC.w, h = SC.h, k = w / 390;
  const blatt = (kk: TtKommentar[]) => <TikTokKommentare w={w} h={h} offen={offen} tastaturP={0} thema="dunkel" eingabe="" kommentare={kk} anzahl="2.318 Kommentare" insel={false} eigen folgen={folgen} kanal={KANAL.name} beschreibung="Klapperst du auch? #psychofalle" video={bandVideo(t)} />;
  const rein = KOMM_T.map((a) => seg(t, a - 0.02, a + 0.28, aus));
  if (rein[2] >= 1) return blatt(KOMM);
  const oben = (h / k) * 0.33 + 54;
  return <>
    {blatt([])}
    {KOMM.map((_, i) => rein[i] > 0 && (
      <div key={i} style={{position: 'absolute', left: 0, top: Math.round((oben + i * 96 - 6) * k), width: w, height: Math.round(94 * k), overflow: 'hidden', background: '#1C1C1E'}}>
        <div style={{position: 'absolute', left: 0, top: -Math.round((oben + i * 96 - 6) * k), width: w, height: h, clipPath: `inset(0px 0px 0px ${rein[i] < 1 ? 8 : 0}px)`, transform: `translateX(${((1 - rein[i]) * w).toFixed(1)}px)`}}>{blatt(KOMM)}</div>
      </div>
    ))}
  </>;
};
const KN_BILD: Pt = [SO[0] + 358 * KPT * HS, SO[1] + (H_PT - 330 + 22) * KPT * HS];
const K_KNOPF: Kam = umPunkt(KN_BILD, [690, 900], 1.36);
const fb = tiktokFeldBox(SC.w, SC.h, 1, false, '');
const FELD_LEER = {x: SO[0] + fb.x * HS, y: SO[1] + fb.y * HS, w: fb.w * HS, h: fb.h * HS};
// Der Teller dreht sich zur Kante, ab dort ist es das Handy mit Hand. Es sinkt schon beim Drehen an seinen Platz, so liegt die Plakette auf dem Display und nicht auf dem Ärmel
const T8: React.FC<{t: number}> = ({t}) => {
  const p = seg(t, T8A, T8E, lin), q = seg(p, 0, 0.78, lin), u = 0.5 * io(q) + 0.5 * sanft(q), a = anderer(t);
  const PW = POV_LINKS.w * HS, PH = POV_LINKS.h * HS, unten = mix(TE7[1] + 220, KANTE - 26, seg(q, 0, 0.6, io));
  const hoehe = mix(440, PH, u), fallen = seg(p, 0.33, 0.84, (v) => 0.5 * io(v) + 0.5 * sanft(v)), yu = mix(unten, HANDY[1] + PH / 2, fallen);
  const m: Pt = [mix(TE7[0], HANDY[0], u), yu - hoehe / 2];
  const dick = 0.13 * 440, dreh = -Math.cos(Math.PI * u); // -1 Teller von hinten, 0 Kante, 1 Handy von vorn
  const kante = u >= 0.5, bw = Math.max(dick * (hoehe / 440), PW * dreh), weg = seg(p, 0, 0.42, ein);
  return (
    <AbsoluteFill style={{background: P}}>
      <Svg>
        {weg < 1 && <g transform={`translate(0 ${(1250 * weg).toFixed(1)})`}><S7G t={T8A} teller={false} /><Andere {...a} f={fAnd(T8A * FPS)} /></g>}
        <Rahmen breite={1080 * (1 - seg(p, 0.24, 0.5, io))} />
        {!kante && <g transform={`translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) scale(${(hoehe / 440).toFixed(4)})`}>
          <TellerG ansicht="vorn" b={440} drehung={1 + u} textHinten="SIEH/MICH" seed="tz" />
          {u > 0.4 && <><clipPath id="t8k"><rect x={-dick * 0.5} y={-220} width={dick} height={440} rx={26} /></clipPath><rect x={-60} y={mix(230, -230, seg(u, 0.4, 0.5, lin))} width={120} height={460} fill={K} clipPath="url(#t8k)" /></>}
        </g>}
      </Svg>
      {/* Ab der Kante ist es das fertige Handy: Display an, Hand und Ärmel drehen als ein Teil mit */}
      {kante && <div style={{position: 'absolute', inset: 0, clipPath: p < 0.62 ? `inset(-600px -600px ${(1920 - yu - mix(30, 900, seg(p, 0.48, 0.62, ein))).toFixed(1)}px -600px)` : undefined}}><div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${m[0].toFixed(1)}px, ${m[1].toFixed(1)}px) scale(${(bw / PW).toFixed(4)}, ${(hoehe / PH).toFixed(4)})`}}>
        <PovHandyLinks x={0} y={0} s={HS} f={fHand(t)} insel greif={0.62}><TikTok t={t} offen={1} /></PovHandyLinks>
      </div></div>}
    </AbsoluteFill>
  );
};
const Ende: React.FC<{t: number}> = ({t}) => {
  const hin = seg(t, ZUA + 0.04, TAP - 0.04, io), zur = seg(t, RUECKA, RUECKE, sanft), n = hin * (1 - zur);
  const kh = zoomUm(kamMix(RUHE, K_KNOPF, n), [690, 900], mix(1, mix(1, 1.02, seg(t, TAP, RUECKA, lin)), n));
  const offen = 1 - seg(t, ZUA, ZUE, io);
  const kreis = seg(t, KREIS, KREIS + 0.23, aus), kreisWeg = 1 - seg(t, ZUA - 0.01, ZUA + 0.09, lin);
  const dt = t - TAP;
  const punkt = dt > -0.08 && dt < 0.4 ? {r: 30 + 22 * seg(dt, 0, 0.4, io), o: 0.38 * (dt < 0 ? (dt + 0.08) / 0.08 : 1 - seg(dt, 0.05, 0.4, io))} : null;
  // T9: das Band wächst auf volle Größe, sein Ausschnitt läuft nach allen Seiten hinaus
  const p9 = seg(t, T9A, T9E, lin), u9 = 0.5 * io(p9) + 0.5 * sanft(p9), s9 = mix((SC.w * HS) / 1080, 1, u9), y9 = mix(SO[1] + BAND.oben * HS, BAND.y0, u9);
  const c9 = {l: mix(SO[0], -20, u9), o: mix(SO[1] + BAND.oben * HS, -20, u9), r: mix(SO[0] + SC.w * HS, 1100, u9), u: mix(SO[1] + BAND.oben * HS + (BAND.y1 - BAND.y0) * ((SC.w * HS) / 1080), 1940, u9)};
  return (
    <AbsoluteFill style={{background: P}}>
      {t < T9E && <Kamera k={kh}>
        <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={fHand(t)} insel greif={mix(0.62, 1, seg(t, T8E, T8E + 0.14, aus))}>
          <TikTok t={t} offen={offen} folgen={dt >= 0 ? dt : undefined} />
        </PovHandyLinks>
        <Rot d={rotKreisPfad(FELD_LEER, 'tk', 22)} p={kreis * kreisWeg} size={15} seed="tk" />
        {punkt && <div style={{position: 'absolute', left: KN_BILD[0] - punkt.r, top: KN_BILD[1] - punkt.r, width: punkt.r * 2, height: punkt.r * 2, borderRadius: '50%', background: '#FFFFFF', opacity: punkt.o}} />}
      </Kamera>}
      {t >= T9A && <Svg>
        <clipPath id="t9c"><rect x={c9.l} y={c9.o} width={c9.r - c9.l} height={c9.u - c9.o} /></clipPath>
        <g clipPath={t < T9E ? 'url(#t9c)' : undefined}><rect x={-20} y={-20} width={1120} height={1960} fill={P} />
          <g transform={t < T9E ? `translate(${(540 - 540 * s9).toFixed(2)} ${(y9 - BAND.y0 * s9).toFixed(2)}) scale(${s9.toFixed(5)})` : undefined}><KuecheWelt t={t} /><rect x={-600} y={KANTE} width={2300} height={1500} fill={P} /><rect x={-600} y={KANTE - 3} width={2300} height={6} fill={K} /></g></g>
        {t < T9E && <rect x={c9.l} y={c9.o} width={c9.r - c9.l} height={c9.u - c9.o} fill="none" stroke={K} strokeWidth={6 * seg(p9, 0.02, 0.2, lin)} />}
      </Svg>}
      <LoopBlase t={t} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// Ablauf
// =====================================================================================================
const Welt: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < T1A) return <S12 t={t} />;
  if (t < T3A) return <S3 t={t} />;
  if (t < T3E) return <T3 t={t} />;
  if (t < T5A) return <S45 t={t} />;
  if (t < T5E) {
    const p = (t - T5A) / (T5E - T5A), v = 0.7 * p + 0.3 * io(p); // Hinter der Wand rückt das Bild etwas mit, so wird aus dem Wischer eine Kamerafahrt
    const rueck = (x: number, k: React.ReactNode) => <AbsoluteFill style={{transform: `translateX(${x.toFixed(1)}px)`}}>{k}</AbsoluteFill>;
    return <Vorbeifahrt p={p} richtung={-1} breite={WAND_BREITE} naht={WAND_NAHT} gegenstand={<WandStueck />} alt={rueck(-190 * v, <S45 t={t} />)} neu={rueck(190 * (1 - v) ** 1.4, <FlurAnd t={t} />)} />;
  }
  if (t < T6E) return <FlurAnd t={t} />;
  if (t < T8A) return <S7 t={t} />;
  if (t < T8E) return <T8 t={t} />;
  return <Ende t={t} />;
};
const Quelle: React.FC<{t: number}> = ({t}) => {
  const o = seg(t, T1E, T1E + 0.2, lin) * (1 - seg(t, T3A - 0.15, T3A, lin));
  return o <= 0 ? null : <div style={{position: 'absolute', left: 100, top: 1484, width: 780, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 32, color: G, opacity: o}}>Ross &amp; Sicoly 1979</div>;
};

// ---------- Untertitel nach CI 2.0 wie in Auto36 ----------
const NO_CAP = new Set([0]);
const wortNorm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
const imBildwort = (w: Wd) => (w.line === 8 && (w.start > KEINER2 - 0.2 || w.start < wortZeit(8, 'also'))) || (w.line === 10 && ['hilf', 'mir', 'sieh', 'mich'].includes(wortNorm(w.text)));
const SCHMAL = new Set([12]);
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
const lage = (c: {li: number; ws: Wd[]}): [number, number] => {
  if (c.li === 11 && c.ws[0].start > T8A - 0.1) return [250, 630];
  if (c.li === 12) return [110, 540];
  return c.li === 13 ? [195, 600] : [100, 780];
};
const umbruch2 = (ws: Wd[], max: number): (Wd | null)[] => {
  const b = (a: Wd[]) => textBreite(a.map((w) => w.text).join(' '), 56, 600);
  if (b(ws) <= max) return ws;
  let best = 1, bs = 1e9;
  for (let k = 1; k < ws.length; k++) { const m = Math.max(b(ws.slice(0, k)), b(ws.slice(k))) - (/[.,:!?]$/.test(ws[k - 1].text) ? 60 : 0); if (m < bs) { bs = m; best = k; } }
  return [...ws.slice(0, best), null, ...ws.slice(best)];
};
const saetze = (ws: Wd[]): Wd[][] => ws.reduce<Wd[][]>((a, w) => { if (imBildwort(w)) a.push([]); else a[a.length - 1].push(w); return a; }, [[]]).filter((q) => q.length > 0);
const LINES = [...new Set(WORDS.map((w) => w.line))];
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : saetze(WORDS.filter((w) => w.line === li)).flatMap((q) => chunk(q, SCHMAL.has(li) ? 16 : 40)).map((ws) => ({li, ws}))));
const ZEILE_BIS: Record<number, number> = {8: KEINER2 - 0.06, 13: LT - 0.25};
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => c.ws[0].start - 0.08;
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1];
  const weiter = next && next.li === c.li && next.ws[0].start - c.ws[c.ws.length - 1].end < 0.5;
  const ende = c.li === 11 && !weiter ? E.folg12 - 0.1 : Math.min(c.ws[c.ws.length - 1].end + 0.32, ZEILE_BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const [lx, lw] = lage(c);
  const plakette = c.li === 11 || c.li === 12 || (c.li === 13 && t < T9E);
  // Folgeteile einer Plakette stehen sofort (sonst flackert der Grund), der erste Teil einer Zeile blendet über 3 Frames ein
  const folgeteil = idx > 0 && CHUNKS[idx - 1].li === c.li;
  const o = plakette && folgeteil && weiter ? 1 : (plakette && folgeteil ? 1 : cl((t - ab(c)) / 0.1)) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  // "Folg mir" schiebt sich deckend auf, sonst stünde es halb durchsichtig über dem letzten Kommentar
  const auf = c.li === 12 && !folgeteil ? seg(t, 1050 / FPS, 1053 / FPS, aus) : 1;
  return (
    <div style={{position: 'absolute', left: lx, width: lw, top: c.li === 11 ? 1280 : 1250, height: 170, display: 'flex', justifyContent: 'center', alignItems: c.li >= 11 ? 'flex-start' : 'center', opacity: auf < 1 ? (auf > 0 ? 1 : 0) : c.li === 12 && !folgeteil && weiter ? 1 : o}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, rowGap: 0, maxWidth: lw, padding: plakette ? '10px 24px' : '10px 0px', boxSizing: 'border-box', background: plakette ? P : undefined, borderRadius: 24, clipPath: auf < 1 ? `inset(0 ${(1 - auf) * 100}% 0 0 round 24px)` : undefined}}>
        {umbruch2(c.ws, lw - 48).map((w, k) => w === null ? <span key={k} style={{flexBasis: '100%', height: 0}} /> : <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? K : G}}>{w.text}</span>)}
      </div>
    </div>
  );
};

export const Teller37: React.FC = () => {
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
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.06, mixBlendMode: 'multiply'}}>
        <svg width={1080} height={1920}><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#papier)" /></svg>
      </AbsoluteFill>
      <Audio src={staticFile('ep-teller/mix.wav')} />
    </AbsoluteFill>
  );
};
// Zeitpunkte für sfx.json und Kontaktbögen
export const TELLER_ZEITEN = {H_FRESSE, H_KLAPP, H_LAUT, ZOOMA, ZOOME, T1A, T1E, WAND, T2A, T2E, T3A, T3E, LISTE_T, T4A, T4E, UNS, UNSE, T5A, T5E, T6A, T6E, T7A, T7E, FARBE, FARBE_E, T8A, T8E, KREIS, ZUA, TAP, RUECKA, RUECKE, T9A, T9E, LT};
