import React from 'react';
import {AbsoluteFill} from 'remotion';
import {getLength, getPointAtLength} from '@remotion/paths';
import {F} from '../theme';
import {Ink} from './Zeichner';
import {SW, Schraffur, strichMorph} from './SchonWelt';
import {rotFlutKreis} from './StartWelt';

// Paket 35 "Ich liebe Tiere" (Illustrator, 22.12.2026). Stil wie StartWelt.tsx (CI 2.0, video/ci/CI.md), Storyboard public/ep-tiere/storyboard.md.
// Orte (Sofa, Labortisch, Deutschlandkarte) grau mit höchstens 4 px, Schlüsselgegenstände in Tusche 6 px mit Papierfüllung.
// Linien boilen nicht. Die Tiere selbst (Tier mit art hund/schwein/kuh) baut der Zeichner in TiereFiguren.tsx.

const P = SW.papier, K = SW.tusche, G = SW.grau, R = SW.rot;
export type Box = {x: number; y: number; w: number; h: number};
export type Pt = [number, number];
const n1 = (v: number) => Number(v.toFixed(1));
const cl = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rect = (x: number, y: number, w: number, h: number) => `M ${n1(x)} ${n1(y)} L ${n1(x + w)} ${n1(y)} L ${n1(x + w)} ${n1(y + h)} L ${n1(x)} ${n1(y + h)} Z`;
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${n1(x + r)} ${n1(y)} L ${n1(x + w - r)} ${n1(y)} Q ${n1(x + w)} ${n1(y)} ${n1(x + w)} ${n1(y + r)} L ${n1(x + w)} ${n1(y + h - r)} Q ${n1(x + w)} ${n1(y + h)} ${n1(x + w - r)} ${n1(y + h)} L ${n1(x + r)} ${n1(y + h)} Q ${n1(x)} ${n1(y + h)} ${n1(x)} ${n1(y + h - r)} L ${n1(x)} ${n1(y + r)} Q ${n1(x)} ${n1(y)} ${n1(x + r)} ${n1(y)} Z`;
const kreis = (cx: number, cy: number, r: number) => `M ${n1(cx - r)} ${n1(cy)} A ${n1(r)} ${n1(r)} 0 1 0 ${n1(cx + r)} ${n1(cy)} A ${n1(r)} ${n1(r)} 0 1 0 ${n1(cx - r)} ${n1(cy)} Z`;
const linie = (...p: number[]) => {
  let d = `M ${n1(p[0])} ${n1(p[1])}`;
  for (let i = 2; i < p.length; i += 2) d += ` L ${n1(p[i])} ${n1(p[i + 1])}`;
  return d;
};
const L = React.memo<{d: string; s?: number; c?: string; p?: number; seed?: string}>(({d, s = 6, c = K, p = 1, seed}) =>
  <Ink d={d} size={s} color={c} p={p} seed={seed ?? 'tw' + (d.length % 79)} />);
const Gl: React.FC<{d: string; w?: number; c?: string; o?: number; dash?: string}> = ({d, w = 4, c = G, o = 1, dash}) =>
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} strokeDasharray={dash} />;
const Vollbild: React.FC<{children: React.ReactNode; w?: number; h?: number}> = ({children, w = 1080, h = 1920}) => (
  <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
);
// Ort: Fläche Papier, Kontur grau 4 px (ton 'grau') oder Tusche 6 px (ton 'tusche')
const Ort: React.FC<{d: string; ton: 'grau' | 'tusche'; p?: number; seed?: string; fill?: boolean; sk?: number}> = ({d, ton, p = 1, seed, fill = true, sk = 1}) => (
  <>{fill && p >= 1 && <path d={d} fill={P} />}<L d={d} s={(ton === 'grau' ? 4 : 6) / sk} c={ton === 'grau' ? G : K} p={p} seed={seed} /></>
);

// Pfade nach Bogenlänge abtasten (für den ausgerichteten Morph der Rotfläche)
const ABT = new Map<string, Pt[]>();
const abtasten = (d: string, n: number): Pt[] => {
  const key = d + '|' + n;
  const hit = ABT.get(key);
  if (hit) return hit;
  const lg = getLength(d);
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) { const q = getPointAtLength(d, (lg * i) / n); if (q) pts.push([q.x, q.y]); }
  ABT.set(key, pts);
  return pts;
};
const flaeche = (pts: Pt[]) => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

// =====================================================================================================
// 1. SOFA (S2, S8, T8). Zweisitzer frontal, x = Mitte, y = Boden (Fußpunkt der Figuren). s = Maßstab der Figuren
//    (Erwachsene.tsx, Figurhöhe 980 bei s = 1, Halbtotale 0,7). zeichnen 0..1 zeichnet die Striche (T2 zurückziehen, T8 darum zeichnen).
//    ton 'grau' (Standard, Ort tritt zurück) oder 'tusche'. sofaAnker liefert Sitzfläche und die zwei Plätze (links "du", rechts Schwein).
// =====================================================================================================
export const SOFA = {breite: 1000, sitz: 440, sitzVorne: 300, lehne: 880, armlehne: 560, armB: 110, fuss: 60, boden: 1400};
export const sofaAnker = (x: number, y: number, s = 0.7) => ({
  sitzY: y - SOFA.sitz * s, // Oberkante Sitzkissen (Gesäß der Figuren)
  kanteY: y - SOFA.sitzVorne * s, // Vorderkante, hier hängen die Unterschenkel herab
  lehneY: y - SOFA.lehne * s,
  links: x - 195 * s, rechts: x + 195 * s,
  armlehneY: y - SOFA.armlehne * s,
});
export const SofaG: React.FC<{x: number; y: number; s?: number; zeichnen?: number; ton?: 'grau' | 'tusche'; boden?: boolean}> =
  ({x, y, s = 0.7, zeichnen = 1, ton = 'grau', boden = true}) => {
    const p = cl(zeichnen);
    if (p <= 0) return null;
    const hb = SOFA.breite / 2, ia = hb - SOFA.armB;
    const lehne = rr(-ia, -SOFA.lehne, ia * 2, SOFA.lehne - SOFA.sitz + 20, 46);
    const kissenH = [-1, 1].map((sei) => rr(sei < 0 ? -ia + 12 : 8, -SOFA.lehne + 34, ia - 20, SOFA.lehne - SOFA.sitz - 20, 40));
    const sockel = rect(-ia, -SOFA.sitzVorne, ia * 2, SOFA.sitzVorne - SOFA.fuss);
    const kissenS = [-1, 1].map((sei) => rr(sei < 0 ? -ia : 0, -SOFA.sitz - 4, ia, SOFA.sitz - SOFA.sitzVorne + 24, 24));
    const arm = [-1, 1].map((sei) => {
      const x0 = sei < 0 ? -hb : ia;
      return `M ${x0} ${-SOFA.fuss} L ${x0} ${-SOFA.armlehne + 50} Q ${x0} ${-SOFA.armlehne} ${x0 + SOFA.armB / 2} ${-SOFA.armlehne} Q ${x0 + SOFA.armB} ${-SOFA.armlehne} ${x0 + SOFA.armB} ${-SOFA.armlehne + 50} L ${x0 + SOFA.armB} ${-SOFA.fuss} Z`;
    });
    const fuesse = [-1, 1].map((sei) => `M ${sei * (hb - 40) - 14} ${-SOFA.fuss} L ${sei * (hb - 40) - 8} 0 L ${sei * (hb - 40) + 8} 0 L ${sei * (hb - 40) + 14} ${-SOFA.fuss}`);
    const lw = ton === 'grau' ? 4 : 6;
    return (
      <g>
        {boden && <Gl d={linie(x - (hb + 260) * s, y, x + (hb + 260) * s, y)} w={4} o={p} />}
        <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
          <g>
            <Ort d={lehne} ton={ton} p={p} seed="sl" sk={s} />
            {kissenH.map((d, i) => <Ort key={i} d={d} ton={ton} p={p} seed={'sk' + i} sk={s} />)}
            <Ort d={sockel} ton={ton} p={p} seed="ss" sk={s} />
            {/* Schattenseite unter dem Sitz: graue Schraffur */}
            {p >= 1 && <Schraffur box={{x: -ia, y: -SOFA.sitzVorne, w: ia * 2, h: 70}} abstand={16} c={G} w={2 / s} />}
            {kissenS.map((d, i) => <Ort key={i} d={d} ton={ton} p={p} seed={'sz' + i} sk={s} />)}
            {arm.map((d, i) => <Ort key={i} d={d} ton={ton} p={p} seed={'sa' + i} sk={s} />)}
            {fuesse.map((d, i) => <L key={i} d={d} s={lw / s} c={ton === 'grau' ? G : K} p={p} seed={'sf' + i} />)}
            {/* Nähte der Armlehnen */}
            {p >= 1 && [-1, 1].map((sei) => <Gl key={sei} d={linie(sei * (hb - SOFA.armB / 2), -SOFA.armlehne + 70, sei * (hb - SOFA.armB / 2), -SOFA.fuss - 30)} w={2 / s} dash={`${10 / s} ${10 / s}`} />)}
          </g>
        </g>
      </g>
    );
  };
export const Sofa: React.FC<React.ComponentProps<typeof SofaG>> = (p) => <Vollbild><SofaG {...p} /></Vollbild>;

// =====================================================================================================
// 2. BRATWURST im Brötchen mit Bissstelle, Morph zum Schwein (T2). Um (0, 0) = Mitte der Wurst gebaut, Länge 230 bei s = 1.
//    biss 0 (ganz) bis 1 (Hälfte weg), Bissrand gezackt. morph 0..1: Brötchen und Grillstreifen gehen, der Wurstumriss wird
//    per strichMorph zum sitzenden Schwein (SCHWEIN_UMRISS, Mitte (0, 0), Füße bei SCHWEIN_FUSS, 400 hoch). Wer den echten
//    Umriss des Zeichner-Schweins hat, gibt ihn als ziel mit (gleiche Mitte), dann sitzt der letzte Morph-Frame genau darauf.
//    Ab morph 1 übernimmt Tier art "schwein" des Zeichners im selben Frame.
// =====================================================================================================
export const BRATWURST = {laenge: 230, dicke: 34};
// Neu gezeichnet (Cutter, 22.12.2026, Abnahme 3 Punkt 1): deutlich gebogene Wurst, glatte graue Haut, Enden abgebunden,
// ragt je etwa 25 % über das Brötchen, drei schräge Grillstreifen, Bissstelle als Bogen am rechten Ende.
const wurstMitte = (x: number) => 26 * (x / 115) ** 2 - 16; // Bogen nach oben
const WURST_N = 24;
const wurstSeite = (sgn: 1 | -1, bis = 115): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i <= WURST_N; i++) {
    const x = -115 + ((bis + 115) * i) / WURST_N;
    const dy = (52 * x) / (115 * 115); // Steigung
    const l = Math.hypot(1, dy);
    pts.push([x - (sgn * 17 * -dy) / l, wurstMitte(x) + (sgn * 17) / l]);
  }
  return pts;
};
const pp = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
const wurstPfad = (bx = 115) => {
  const oben = wurstSeite(-1, bx), unten = wurstSeite(1, bx).reverse();
  const r = bx >= 115
    ? `Q ${pp([131, wurstMitte(115)])} ${pp(unten[0])}` // runde Kappe
    : `Q ${pp([bx - 22, wurstMitte(bx)])} ${pp(unten[0])}`; // Bissbogen nach innen
  return `M ${pp(oben[0])} ` + oben.slice(1).map((q) => `L ${pp(q)}`).join(' ') + ` ${r} ` + unten.slice(1).map((q) => `L ${pp(q)}`).join(' ') + ` Q ${pp([-131, wurstMitte(-115)])} ${pp(oben[0])} Z`;
};
export const BRATWURST_UMRISS = wurstPfad();
const knoten = (x: number, sgn: 1 | -1) => {
  const y = wurstMitte(x);
  return `M ${n1(x + sgn * 13)} ${n1(y - 5)} L ${n1(x + sgn * 22)} ${n1(y - 10)} M ${n1(x + sgn * 13)} ${n1(y + 5)} L ${n1(x + sgn * 22)} ${n1(y + 10)}`;
};
// sitzendes Schwein im Profil nach rechts (Rumpf links, Schnauze rechts), Mitte (0, 0), Füße bei y = +200
export const SCHWEIN_FUSS = 200;
export const SCHWEIN_UMRISS = 'M -40 200 L -140 200 C -192 200 -192 92 -150 30 C -122 -16 -82 -66 -40 -100 L -12 -196 L 34 -130 C 70 -138 108 -124 130 -102 L 158 -102 Q 172 -80 158 -56 L 128 -56 C 110 -40 92 -30 78 -20 C 70 10 66 60 70 196 L 34 200 L 34 84 C 18 116 0 164 -40 200 Z';
const SCHWEIN_DETAIL = 'M 100 -100 L 100 -100 M 150 -88 L 150 -72 M 160 -88 L 160 -72 M -6 -150 L 20 -136 M -176 120 C -206 108 -206 144 -188 140 C -174 136 -182 120 -194 128';
export const BratwurstG: React.FC<{x: number; y: number; s?: number; rot?: number; biss?: number; morph?: number; ziel?: string; bissLinks?: boolean}> =
  ({x, y, s = 1, rot = 0, biss = 0, morph = 0, ziel = SCHWEIN_UMRISS, bissLinks = false}) => {
    const id = 'bw' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
    const m = cl(morph);
    const bx = 115 - 115 * cl(biss);
    const gebissen = biss > 0.02 && m <= 0;
    const brot = 1 - cl(m * 3);
    const wurst = m <= 0 ? wurstPfad(gebissen ? bx : 115) : m >= 1 ? ziel : strichMorph(BRATWURST_UMRISS, ziel, ease(m), 180);
    const hinten = 'M -70 4 C -76 -30 -52 -44 -30 -44 L 30 -44 C 52 -44 76 -30 70 4 Z';
    const vorne = 'M -74 -2 C -78 30 -56 40 -36 40 L 36 40 C 56 40 78 30 74 -2 C 40 16 -40 16 -74 -2 Z';
    // Biss geht auch durchs Brötchen: Klammer rechts der Bisskante
    const clip = `M -200 -90 L ${n1(bx)} -90 L ${n1(bx)} ${n1(wurstMitte(bx) - 17)} Q ${n1(bx - 22)} ${n1(wurstMitte(bx))} ${n1(bx)} ${n1(wurstMitte(bx) + 17)} L ${n1(bx)} 90 L -200 90 Z`;
    const streifen = [-58, -14, 30].filter((gx) => !gebissen || gx + 18 < bx - 20);
    return (
      <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s}) rotate(${n1(rot * (1 - m))})`}><g transform={gebissen && bissLinks ? 'scale(-1 1)' : undefined}>
        {gebissen && <clipPath id={id}><path d={clip} /></clipPath>}
        {brot > 0 && <g opacity={brot} transform={`translate(0 ${n1(m * 60)})`} clipPath={gebissen ? `url(#${id})` : undefined}>
          <path d={hinten} fill={P} /><L d={hinten} s={5} seed="bh" />
        </g>}
        <path d={wurst} fill={m < 0.5 ? G : P} />
        <L d={wurst} s={6} seed="bw" />
        {brot > 0 && <g opacity={brot}>
          {streifen.map((gx) => <Gl key={gx} d={linie(gx, wurstMitte(gx) - 9, gx + 16, wurstMitte(gx + 16) + 9)} w={4} c={K} />)}
          <L d={knoten(-115, -1)} s={4} seed="k1" />
          {!gebissen && <L d={knoten(115, 1)} s={4} seed="k2" />}
          <g transform={`translate(0 ${n1(m * 60)})`} clipPath={gebissen ? `url(#${id})` : undefined}>
            <path d={vorne} fill={P} />
            <L d={vorne} s={6} seed="bb" />
          </g>
        </g>}
        {m > 0.8 && <g opacity={(m - 0.8) / 0.2}>
          <path d={SCHWEIN_DETAIL} fill="none" stroke={K} strokeWidth={7} strokeLinecap="round" />
        </g>}
      </g></g>
    );
  };
export const Bratwurst: React.FC<React.ComponentProps<typeof BratwurstG>> = (p) => <Vollbild><BratwurstG {...p} /></Vollbild>;

// =====================================================================================================
// 3. NAMENSSCHILD rund am Halsband-Ring. x, y = Ring am Halsband (Aufhängepunkt), r = Radius des Schilds, pendel = Winkel in Grad.
//    text 'BELLO' oder '' (leer). farbe 'tusche' oder 'papier' (auf Rot). schildPendel(sek) liefert eine gedämpfte Schwingung
//    (für "Schild schwingt"/"klimpert"). schildMitte rechnet den Kreismittelpunkt aus (für T9).
//    T9: FOLGEN_AVATAR = Lage und Radius von KanalAvatar in FolgenSzene bei t = 0 (Bildpixel). schildZuAvatar(start, t) mischt dorthin.
// =====================================================================================================
export const schildPendel = (sek: number, amp = 16) => (sek <= 0 ? 0 : amp * Math.exp(-3.2 * sek) * Math.sin(10 * sek));
export const schildMitte = (x: number, y: number, r: number, pendel = 0): Pt => {
  const a = (pendel * Math.PI) / 180, l = r + r * 0.36;
  return [x - Math.sin(a) * l, y + Math.cos(a) * l];
};
// HANDY (540, 900), s 1.34, Display 568 breit bei 390 pt, Avatar bei (358, H - 330) mit r 21 pt
export const FOLGEN_AVATAR = (() => {
  const k = 568 / 390, hs = 1.34, sh = 1208;
  const px = 358 * k, py = (sh / k - 330) * k;
  return {x: 540 + (px - 568 / 2) * hs, y: 900 + (py - sh / 2) * hs, r: 21 * k * hs};
})();
export const schildZuAvatar = (start: {x: number; y: number; r: number}, t: number) => {
  const u = ease(cl(t));
  return {x: mix(start.x, FOLGEN_AVATAR.x, u), y: mix(start.y, FOLGEN_AVATAR.y, u), r: mix(start.r, FOLGEN_AVATAR.r, u)};
};
// nur die Scheibe (für T9 und das Cover): cx, cy = Mitte
export const SchildScheibe: React.FC<{cx: number; cy: number; r: number; text?: string; farbe?: 'tusche' | 'papier'; lw?: number; loch?: boolean}> =
  ({cx, cy, r, text = '', farbe = 'tusche', lw = 6, loch = true}) => {
    const ink = farbe === 'tusche' ? K : P, fill = farbe === 'tusche' ? P : R;
    const fs = text.length > 0 ? Math.min(r * 0.62, (r * 1.55) / (text.length * 0.6)) : 0;
    return (
      <g>
        <path d={kreis(cx, cy, r)} fill={fill} />
        <L d={kreis(cx, cy, r)} s={lw} c={ink} seed={'ns' + Math.round(r)} />
        {loch && <circle cx={cx} cy={cy - r * 0.74} r={Math.max(2.5, r * 0.09)} fill={ink} />}
        {text && <text x={cx} y={cy + fs * 0.36} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={n1(fs)} letterSpacing={n1(fs * 0.04)} fill={ink}>{text}</text>}
      </g>
    );
  };
export const NamensschildG: React.FC<{x: number; y: number; r?: number; text?: string; pendel?: number; farbe?: 'tusche' | 'papier'; lw?: number}> =
  ({x, y, r = 44, text = 'BELLO', pendel = 0, farbe = 'tusche', lw}) => {
    const ink = farbe === 'tusche' ? K : P;
    const ring = r * 0.36;
    const w = lw ?? Math.max(3, Math.min(6, r * 0.13));
    return (
      <g transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1(pendel)})`}>
        {/* Spaltring durch das Loch */}
        <circle cx={0} cy={ring * 0.5} r={ring * 0.62} fill="none" stroke={ink} strokeWidth={w * 0.7} />
        <SchildScheibe cx={0} cy={ring + r} r={r} text={text} farbe={farbe} lw={w} />
      </g>
    );
  };
export const Namensschild: React.FC<React.ComponentProps<typeof NamensschildG>> = (p) => <Vollbild><NamensschildG {...p} /></Vollbild>;

// =====================================================================================================
// 4. SPEISEGLOCKE und LABORTISCH (T3, S4). Glocke: x, y = Mitte Unterkante (Tischfläche), s, deckel = Hub der Haube in px
//    (13,6 s "klonkt kurz auf"), teller false beim Fall über das Schwein. Breite 340 bei s = 1.
//    Labortisch: x, y = Mitte der Tischfläche, breite, hoehe (bis Boden), zeichnen 0..1 (T3: zeichnet sich unter der Glocke).
// =====================================================================================================
export const GLOCKE = {breite: 340, hoehe: 270};
export const SpeiseglockeG: React.FC<{x: number; y: number; s?: number; deckel?: number; teller?: boolean; rot?: number; farbe?: 'tusche' | 'papier'}> =
  ({x, y, s = 1, deckel = 0, teller = true, rot = 0, farbe = 'tusche'}) => {
    const ink = farbe === 'tusche' ? K : P, fill = farbe === 'tusche' ? P : R;
    const haube = 'M -160 -16 C -160 -150 -92 -232 0 -232 C 92 -232 160 -150 160 -16 Z';
    const rand = rr(-170, -22, 340, 14, 7);
    const knauf = `${kreis(0, -258, 17)}`;
    const tel = 'M -200 0 Q -190 -12 -150 -12 L 150 -12 Q 190 -12 200 0 Z';
    return (
      <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s}) rotate(${n1(rot)})`}>
        {teller && <><path d={tel} fill={fill} /><L d={tel} s={5} c={ink} seed="gt" /></>}
        <g transform={`translate(0 ${n1(-deckel)})`}>
          <path d={haube} fill={fill} />
          <L d={haube} s={6} c={ink} seed="gh" />
          {/* Spiegelung als einzelne graue Linie, kein Verlauf */}
          <Gl d="M -112 -70 C -110 -130 -76 -178 -34 -196" w={5} c={farbe === 'tusche' ? G : P} />
          <path d={rand} fill={fill} />
          <L d={rand} s={5} c={ink} seed="gr" />
          <L d="M 0 -232 L 0 -242" s={8} c={ink} seed="gs" />
          <path d={knauf} fill={fill} />
          <L d={knauf} s={5} c={ink} seed="gk" />
        </g>
      </g>
    );
  };
export const Speiseglocke: React.FC<React.ComponentProps<typeof SpeiseglockeG>> = (p) => <Vollbild><SpeiseglockeG {...p} /></Vollbild>;

export const LabortischG: React.FC<{x: number; y: number; breite?: number; hoehe?: number; zeichnen?: number; ton?: 'grau' | 'tusche'}> =
  ({x, y, breite = 820, hoehe = 400, zeichnen = 1, ton = 'grau'}) => {
    const p = cl(zeichnen);
    if (p <= 0) return null;
    const hb = breite / 2;
    const platte = rect(x - hb, y, breite, 26);
    const beine = linie(x - hb + 40, y + 26, x - hb + 40, y + hoehe) + ' ' + linie(x + hb - 40, y + 26, x + hb - 40, y + hoehe);
    const zarge = linie(x - hb + 40, y + 70, x + hb - 40, y + 70);
    return (
      <g>
        <Ort d={platte} ton={ton} p={p} seed="lt" />
        <L d={beine} s={ton === 'grau' ? 4 : 6} c={ton === 'grau' ? G : K} p={p} seed="lb" />
        {p >= 1 && <Gl d={zarge} w={3} />}
        {p >= 1 && <Gl d={linie(x - hb - 120, y + hoehe, x + hb + 120, y + hoehe)} w={4} />}
      </g>
    );
  };
export const Labortisch: React.FC<React.ComponentProps<typeof LabortischG>> = (p) => <Vollbild><LabortischG {...p} /></Vollbild>;

// =====================================================================================================
// 5. FRAGEBOGEN (S5, Vollbild nach T4). Blatt 920 x 1340, x, y = Blattmitte (Standard 540, 930 = y 260 bis 1600), s für T4
//    (das Blatt liegt erst klein auf dem Klemmbrett). Frage oben, links der Platz für die Kuh (FRAGEBOGEN.kuh, Bildpixel bei
//    Standardlage), rechts zwei senkrechte Regler mit Skala 1 bis 7: grau mit Apfel (ohne Fleisch), Tusche mit Glocke (Fleisch).
//    apfel, fleisch = Reglerwert 1..7 (Kommawert), apfelEin, fleischEin 0..1 blenden die Regler ein.
//    Untertitelzone y 1250 bis 1420 bleibt auf dem Blatt frei. fragebogenLuecke(apfel, fleisch) = Box zwischen den Knöpfen
//    in der rechten Spalte (Rotstift-Schraffur), reglerKnopf(spalte, wert) = Knopfmitte.
// =====================================================================================================
export const FRAGEBOGEN = {
  blatt: {x: 80, y: 260, w: 920, h: 1340} as Box,
  kuh: {x: 120, y: 470, w: 430, h: 640} as Box,
  frage: {x: 540, y: 400},
  spalten: [650, 800], oben: 520, unten: 1080, knopf: 30,
};
export const reglerKnopf = (spalte: 0 | 1, wert: number): Pt => {
  const {spalten, oben, unten} = FRAGEBOGEN;
  return [spalten[spalte], mix(unten, oben, (Math.max(1, Math.min(7, wert)) - 1) / 6)];
};
export const fragebogenLuecke = (apfel: number, fleisch: number): Box => {
  const a = reglerKnopf(1, apfel)[1], b = reglerKnopf(1, fleisch)[1];
  const k = FRAGEBOGEN.knopf;
  return {x: FRAGEBOGEN.spalten[1] - k - 6, y: Math.min(a, b), w: 2 * k + 12, h: Math.abs(b - a)};
};
export const ApfelPikto: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = G}) => (
  <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
    <path d="M 0 -14 C -8 -22 -26 -20 -26 2 C -26 20 -12 30 0 24 C 12 30 26 20 26 2 C 26 -20 8 -22 0 -14 Z" fill={c} />
    <path d="M 0 -14 C 0 -22 3 -28 7 -32" fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" />
    <path d="M 4 -24 C 10 -34 20 -34 24 -30 C 18 -24 10 -22 4 -24 Z" fill={c} />
  </g>
);
export const GlockePikto: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = K}) => (
  <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
    <path d="M -26 14 C -26 -8 -14 -22 0 -22 C 14 -22 26 -8 26 14 Z" fill={c} />
    <circle cx={0} cy={-27} r={5} fill={c} />
    <rect x={-32} y={16} width={64} height={6} rx={3} fill={c} />
  </g>
);
const Regler: React.FC<{spalte: 0 | 1; wert: number; ein: number}> = ({spalte, wert, ein}) => {
  if (ein <= 0) return null;
  const {spalten, oben, unten, knopf} = FRAGEBOGEN;
  const x = spalten[spalte], c = spalte === 0 ? G : K;
  const [, ky] = reglerKnopf(spalte, wert);
  return (
    <g opacity={cl(ein * 2)}>
      <path d={rr(x - 9, oben - 20, 18, unten - oben + 40, 9)} fill="none" stroke={c} strokeWidth={4} />
      {/* Füllung des Reglers bis zum Knopf (flach, kein Verlauf) */}
      <path d={rr(x - 9, ky, 18, unten + 20 - ky, 9)} fill={c} />
      <g transform={`translate(${x} ${n1(ky)}) scale(${n1(0.6 + 0.4 * ease(cl(ein)))})`}>
        <circle cx={0} cy={0} r={knopf} fill={P} stroke={c} strokeWidth={6} />
        <path d="M -10 -6 L 10 -6 M -10 6 L 10 6" stroke={c} strokeWidth={3} strokeLinecap="round" />
      </g>
      {spalte === 0 ? <ApfelPikto x={x} y={unten + 92} s={1.3} /> : <GlockePikto x={x} y={unten + 92} s={1.3} />}
    </g>
  );
};
export const FragebogenG: React.FC<{x?: number; y?: number; s?: number; rot?: number; apfel?: number; fleisch?: number; apfelEin?: number; fleischEin?: number; frage?: string; skala?: boolean}> =
  ({x = 540, y = 930, s = 1, rot = 0, apfel = 5.5, fleisch = 5.5, apfelEin = 1, fleischEin = 1, frage = 'WAS FÜHLT EINE KUH?', skala = true}) => {
    const {blatt, spalten, oben, unten} = FRAGEBOGEN;
    const cx = blatt.x + blatt.w / 2, cy = blatt.y + blatt.h / 2;
    const rand = `M ${blatt.x} ${blatt.y} L ${blatt.x + blatt.w - 70} ${blatt.y} L ${blatt.x + blatt.w} ${blatt.y + 70} L ${blatt.x + blatt.w} ${blatt.y + blatt.h} L ${blatt.x} ${blatt.y + blatt.h} Z`;
    const ecke = `M ${blatt.x + blatt.w - 70} ${blatt.y} L ${blatt.x + blatt.w - 70} ${blatt.y + 70} L ${blatt.x + blatt.w} ${blatt.y + 70}`;
    const sx = spalten[0] - 76;
    return (
      <g transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${s}) translate(${-cx} ${-cy})`}>
        <path d={rand} fill={P} />
        <L d={rand} s={6} seed="fb" />
        <L d={ecke} s={4} seed="fe" />
        <text x={FRAGEBOGEN.frage.x} y={FRAGEBOGEN.frage.y} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={72} letterSpacing={-1.5} fill={K}>{frage}</text>
        {/* Rahmen um den Platz der Kuh, dünn grau */}
        <path d={rr(FRAGEBOGEN.kuh.x, FRAGEBOGEN.kuh.y, FRAGEBOGEN.kuh.w, FRAGEBOGEN.kuh.h, 18)} fill="none" stroke={G} strokeWidth={3} />
        {skala && <g>
          {[1, 2, 3, 4, 5, 6, 7].map((v) => {
            const yy = mix(unten, oben, (v - 1) / 6);
            return <g key={v}>
              <text x={sx} y={yy + 15} textAnchor="end" fontFamily={F.sans} fontWeight={600} fontSize={42} fill={G}>{v}</text>
              <Gl d={linie(sx + 16, yy, spalten[1] + 50, yy)} w={2} dash="4 10" />
            </g>;
          })}
          <Regler spalte={0} wert={apfel} ein={apfelEin} />
          <Regler spalte={1} wert={fleisch} ein={fleischEin} />
        </g>}
        {/* Schreiblinien unten, ruhig und grau, Untertitelzone bleibt frei */}
        <Gl d={linie(blatt.x + 60, 1500, blatt.x + 520, 1500)} w={2} />
        <Gl d={linie(blatt.x + 60, 1550, blatt.x + 380, 1550)} w={2} />
      </g>
    );
  };
export const Fragebogen: React.FC<React.ComponentProps<typeof FragebogenG>> = (p) => <Vollbild><FragebogenG {...p} /></Vollbild>;

// =====================================================================================================
// 6. RADIERER ohne Hand (S6, 22,0 s). x, y = Spitze (Kontaktpunkt), s, rot (Grad, Standard -32: Spitze zeigt nach links unten).
//    wisch 0..1 schiebt ihn dreimal vor und zurück (entlang der Längsachse und quer), kruemel 0..1 lässt graue Krümel liegen.
// =====================================================================================================
export const RadiererG: React.FC<{x: number; y: number; s?: number; rot?: number; wisch?: number; kruemel?: number}> =
  ({x, y, s = 1, rot = -32, wisch = 0, kruemel = 0}) => {
    const w = cl(wisch);
    const hin = w > 0 && w < 1 ? Math.sin(w * Math.PI * 6) : 0;
    const dx = hin * 22 * s, dy = hin * 10 * s;
    const koerper = 'M 8 -76 L 200 -76 L 200 0 L 22 0 Q 0 0 0 -22 L 0 -60 Q 0 -76 8 -76 Z';
    const huelle = rect(96, -84, 132, 92);
    const kr = Array.from({length: 7}).map((_, i) => ({x: -30 - i * 9 + (i % 2) * 14, y: 18 + (i % 3) * 9, r: 3 + (i % 2) * 1.6, ab: i / 7}));
    return (
      <g>
        {kruemel > 0 && kr.filter((k) => k.ab < kruemel).map((k, i) => (
          <path key={i} d={`M ${n1(x + k.x * s)} ${n1(y + k.y * s)} q ${n1(4 * s)} ${n1(-5 * s)} ${n1(9 * s)} 0`} stroke={G} strokeWidth={3} fill="none" strokeLinecap="round" />
        ))}
        <g transform={`translate(${n1(x + dx)} ${n1(y + dy)}) rotate(${n1(rot)}) scale(${s})`}>
          <path d={koerper} fill={P} />
          <L d={koerper} s={6} seed="rk" />
          {/* abgenutzte Kante */}
          <Gl d="M 4 -44 Q 14 -30 32 -6" w={3} />
          <path d={huelle} fill={G} />
          <L d={huelle} s={5} seed="rh" />
          <path d={linie(112, -60, 210, -60) + ' ' + linie(112, -42, 180, -42)} stroke={P} strokeWidth={5} strokeLinecap="round" />
        </g>
      </g>
    );
  };
export const Radierer: React.FC<React.ComponentProps<typeof RadiererG>> = (p) => <Vollbild><RadiererG {...p} /></Vollbild>;

// =====================================================================================================
// 7. DEUTSCHLANDKARTE mit Schwein-Piktogrammen (S7, T6, T7). Umriss grau 4 px. x = Mitte, y = Oberkante, hoehe in px.
//    anteil 0..1 füllt Reihe für Reihe von unten (jede Reihe läuft als Welle von links nach rechts ein),
//    leer 0..1 macht die Piktogramme nacheinander zu leeren Umrissen ("geschlachtet"),
//    strom 0..1 lässt sie (zuerst die nächsten) in den Punkt ziel strömen und dort verschwinden (Zählwerk-Mitte).
//    abstand = Rasterweite. SCHWEIN_PIKTO ist das Piktogramm (Mitte 0, 0, 24 breit) für T6 (Kuh-Piktogramm morpht dorthin).
//    karteInfo(x, y, hoehe) liefert Box und Zahl der Piktogramme.
// =====================================================================================================
export const SCHWEIN_PIKTO = 'M -9 -1 C -9 -6 -5 -8 0 -8 L 4 -8 L 6 -11 L 7.5 -7 C 8.5 -6.2 9 -5.3 9.3 -4.3 L 11.5 -4.6 L 11.8 -0.8 L 9.4 -0.4 C 8.8 2 7.3 3.4 5.2 4 L 5.2 7 L 2.8 7 L 2.8 4.4 L -3.2 4.4 L -3.2 7 L -5.6 7 L -5.6 3.8 C -7.8 2.8 -9 1.2 -9 -1 Z';
const DE: Pt[] = [
  [8.66, 54.91], [9.42, 54.83], [9.9, 54.78], [10.03, 54.55], [10.9, 54.37], [11.25, 54.45], [11.05, 54.2], [10.85, 53.98], [11.45, 53.95],
  [12.1, 54.18], [12.5, 54.45], [13.0, 54.45], [13.15, 54.6], [13.45, 54.65], [13.7, 54.3], [14.2, 53.95], [14.4, 53.3], [14.15, 52.85],
  [14.6, 52.55], [14.7, 52.1], [14.75, 51.6], [15.03, 51.25], [14.82, 50.87], [14.3, 51.05], [13.55, 50.7], [12.95, 50.45], [12.33, 50.25],
  [12.1, 50.3], [12.5, 49.95], [12.45, 49.75], [12.85, 49.35], [13.4, 49.05], [13.85, 48.75], [13.45, 48.55], [12.8, 48.2], [12.95, 47.95],
  [13.05, 47.5], [12.75, 47.65], [12.2, 47.7], [11.6, 47.6], [11.1, 47.4], [10.45, 47.55], [10.2, 47.3], [9.95, 47.55], [9.55, 47.55],
  [9.15, 47.65], [8.6, 47.67], [8.45, 47.57], [7.6, 47.57], [7.55, 47.9], [7.95, 48.6], [8.2, 48.97], [7.45, 49.17], [6.75, 49.17],
  [6.4, 49.47], [6.5, 49.8], [6.1, 50.15], [6.4, 50.33], [6.0, 50.75], [5.9, 51.05], [6.17, 51.2], [6.1, 51.45], [5.95, 51.8], [6.8, 51.93],
  [6.75, 52.1], [7.05, 52.25], [6.7, 52.5], [7.05, 52.65], [7.2, 53.25], [7.0, 53.35], [7.2, 53.6], [8.0, 53.7], [8.3, 53.5], [8.55, 53.6],
  [8.65, 53.88], [9.0, 53.88], [8.85, 54.05], [8.6, 54.3], [8.95, 54.5], [8.65, 54.9],
];
const DE_LAT = [47.3, 54.91], DE_LON0 = 10.45, DE_KX = 0.628;
const karteProj = (x: number, y: number, hoehe: number) => {
  const k = hoehe / (DE_LAT[1] - DE_LAT[0]);
  return DE.map(([lo, la]) => [x + (lo - DE_LON0) * DE_KX * k, y + (DE_LAT[1] - la) * k] as Pt);
};
const innen = (pt: Pt, poly: Pt[]) => {
  let drin = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) drin = !drin;
  }
  return drin;
};
type Zelle = {x: number; y: number; reihe: number; reihen: number; q: number; r: number};
const RASTER = new Map<string, {poly: Pt[]; zellen: Zelle[]; box: Box}>();
export const karteInfo = (x: number, y: number, hoehe: number, abstand = 19) => {
  const key = [x, y, hoehe, abstand].join('|');
  const hit = RASTER.get(key);
  if (hit) return hit;
  const poly = karteProj(x, y, hoehe);
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const box = {x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys)};
  const zellen: Zelle[] = [];
  const reihen = Math.ceil(box.h / abstand);
  for (let r = 0; r < reihen; r++) {
    const yy = box.y + abstand * (r + 0.5);
    const versatz = r % 2 ? abstand / 2 : 0;
    for (let xx = box.x + abstand / 2 + versatz; xx < box.x + box.w; xx += abstand) {
      const pt: Pt = [xx, yy];
      // ganz drin: Mitte und die vier Ecken der kleinen Figur
      if (![pt, [xx - 8, yy], [xx + 8, yy], [xx, yy - 6], [xx, yy + 6]].every((p) => innen(p as Pt, poly))) continue;
      zellen.push({x: xx, y: yy, reihe: reihen - 1 - r, reihen, q: (xx - box.x) / box.w, r: (Math.sin(xx * 12.9898 + yy * 78.233) * 43758.5453) % 1});
    }
  }
  const res = {poly, zellen, box};
  RASTER.set(key, res);
  return res;
};
export const DKARTE = {x: 540, y: 300, hoehe: 760};
export const DeutschlandKarteG: React.FC<{x?: number; y?: number; hoehe?: number; abstand?: number; anteil?: number; leer?: number; strom?: number; ziel?: Pt; umriss?: number; farbe?: 'tusche' | 'papier'; pikto?: number}> =
  ({x = DKARTE.x, y = DKARTE.y, hoehe = DKARTE.hoehe, abstand = 19, anteil = 1, leer = 0, strom = 0, ziel = [540, 960], umriss = 1, farbe = 'tusche', pikto = 1}) => {
    const {poly, zellen} = karteInfo(x, y, hoehe, abstand);
    const ink = farbe === 'tusche' ? K : P, fill = farbe === 'tusche' ? P : R;
    const d = 'M ' + poly.map((p) => `${n1(p[0])} ${n1(p[1])}`).join(' L ') + ' Z';
    const k = (abstand / 22) * pikto; // pikto < 1: lichteres Raster (Abnahme 22.12.2026)
    const maxD = Math.max(...zellen.map((z) => Math.hypot(z.x - ziel[0], z.y - ziel[1])));
    return (
      <g>
        {umriss > 0 && <L d={d} s={4} c={farbe === 'tusche' ? G : P} p={cl(umriss)} seed="de" />}
        {zellen.map((z, i) => {
          const reihen = z.reihen;
          const start = (z.reihe / reihen) * 0.85 + z.q * 0.12;
          const pop = cl((anteil - start) / 0.06);
          if (pop <= 0) return null;
          const pk = pop < 1 ? Math.min(1.3, 1.4 * Math.sin((pop * Math.PI) / 1.6)) : 1;
          const istLeer = leer > 0 && leer >= 0.05 + (1 - z.reihe / reihen) * 0.6 + Math.abs(z.r) * 0.3;
          let px = z.x, py = z.y, sk = pk;
          if (strom > 0) {
            const dist = Math.hypot(z.x - ziel[0], z.y - ziel[1]);
            const st = (dist / maxD) * 0.6 + Math.abs(z.r) * 0.1;
            const u = cl((strom - st) / 0.3);
            if (u >= 1) return null;
            const e = ease(u);
            px = mix(z.x, ziel[0], e); py = mix(z.y, ziel[1], e) - Math.sin(u * Math.PI) * 40; sk = pk * (1 - 0.6 * e);
          }
          return <path key={i} d={SCHWEIN_PIKTO} transform={`translate(${n1(px)} ${n1(py)}) scale(${n1(k * sk)})`}
            fill={istLeer ? fill : ink} stroke={istLeer ? ink : 'none'} strokeWidth={istLeer ? 1.6 / k : 0} strokeLinejoin="round" />;
        })}
      </g>
    );
  };
export const DeutschlandKarte: React.FC<React.ComponentProps<typeof DeutschlandKarteG>> = (p) => <Vollbild><DeutschlandKarteG {...p} /></Vollbild>;

// =====================================================================================================
// 8. KALENDERBLATT zum Abreißen (S7 Rot, 30,0 s "jeden Tag"). x, y = Mitte des Blocks, s, farbe 'papier' (Papierlinien auf Rot)
//    oder 'tusche'. tag, wochentag, monat; darunter liegt schon das nächste Blatt (tag + 1). abreissen 0..1: das obere Blatt
//    reißt an der Bindung (gezackte Kante) und fällt gedreht nach unten aus dem Bild. Block 320 x 380 bei s = 1.
// =====================================================================================================
const WT = ['MONTAG', 'DIENSTAG', 'MITTWOCH', 'DONNERSTAG', 'FREITAG', 'SAMSTAG', 'SONNTAG'];
export const KALENDER = {w: 320, h: 380, bindung: 40};
const Blatt: React.FC<{tag: number; wochentag: string; monat: string; ink: string; fill: string; riss?: boolean}> = ({tag, wochentag, monat, ink, fill, riss}) => {
  const {w, h, bindung} = KALENDER;
  const top = -h / 2 + bindung;
  let oben = `M ${-w / 2} ${top}`;
  if (riss) for (let i = 1; i <= 16; i++) oben += ` L ${n1(-w / 2 + (w * i) / 16)} ${n1(top + (i % 2 ? 7 : -1))}`;
  else oben += ` L ${w / 2} ${top}`;
  const rand = `${oben} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z`;
  return (
    <g>
      <path d={rand} fill={fill} />
      <L d={rand} s={5} c={ink} seed={'kb' + (riss ? 1 : 0)} />
      <text x={0} y={top + 56} textAnchor="middle" fontFamily={F.sans} fontWeight={700} fontSize={34} letterSpacing={4} fill={ink}>{monat}</text>
      <L d={linie(-w / 2 + 24, top + 78, w / 2 - 24, top + 78)} s={3} c={ink} seed="kl" />
      <text x={0} y={top + 238} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={170} letterSpacing={-6} fill={ink}>{tag}</text>
      <text x={0} y={h / 2 - 26} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={30} letterSpacing={3} fill={ink}>{wochentag}</text>
    </g>
  );
};
export const KalenderblattG: React.FC<{x: number; y: number; s?: number; tag?: number; wochentag?: string; monat?: string; abreissen?: number; farbe?: 'tusche' | 'papier'}> =
  ({x, y, s = 1, tag = 22, wochentag = 'DIENSTAG', monat = 'DEZEMBER', abreissen = 0, farbe = 'papier'}) => {
    const ink = farbe === 'tusche' ? K : P, fill = farbe === 'tusche' ? P : R;
    const {w, h, bindung} = KALENDER;
    const a = cl(abreissen);
    const wi = WT.indexOf(wochentag);
    const naechsterWt = wi >= 0 ? WT[(wi + 1) % 7] : wochentag;
    // Fall: erst kurz anheben und an der rechten Ecke lösen, dann mit Schwerkraft nach unten
    const los = cl(a / 0.25), fall = cl((a - 0.2) / 0.8);
    const drehung = 8 * ease(los) + 34 * fall * fall;
    const fy = -14 * ease(los) + 1500 * fall * fall, fx = 120 * fall;
    const bind = rect(-w / 2 - 8, -h / 2, w + 16, bindung);
    return (
      <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
        {/* darunter liegendes Blatt (nächster Tag), leicht versetzt als Blockkante */}
        <path d={rect(-w / 2 + 6, -h / 2 + bindung, w, h - bindung + 8)} fill={fill} />
        <L d={linie(-w / 2 + 6, h / 2 + 8, w / 2 + 6, h / 2 + 8, w / 2 + 6, -h / 2 + bindung)} s={4} c={ink} seed="kk" />
        {a > 0 && <Blatt tag={tag + 1} wochentag={naechsterWt} monat={monat} ink={ink} fill={fill} />}
        <g transform={`translate(${n1(-w / 2 + fx)} ${n1(-h / 2 + bindung + fy)}) rotate(${n1(drehung)}) translate(${w / 2} ${h / 2 - bindung})`}>
          {a < 1 && <Blatt tag={tag} wochentag={wochentag} monat={monat} ink={ink} fill={fill} riss={a > 0.05} />}
        </g>
        <path d={bind} fill={ink} />
        {[-1, 1].map((sei) => <circle key={sei} cx={sei * w * 0.28} cy={-h / 2 + bindung / 2} r={9} fill={fill} />)}
      </g>
    );
  };
export const Kalenderblatt: React.FC<React.ComponentProps<typeof KalenderblattG>> = (p) => <Vollbild><KalenderblattG {...p} /></Vollbild>;

// =====================================================================================================
// 9. ROTFLUT mit Rückweg in den Pullover (T7, T8). Harte Kante, kein Verlauf, Farbe #C8372D.
//    T7: flut 0..1 = Kreis wächst aus zentrum (Zählwerk-Mitte) bis über das ganze Bild (wie RotFlut in StartWelt.tsx).
//    T8: zurueck 0..1 = die Fläche zieht sich vom Bildrand aus in den Umriss pulli (geschlossener Pfad in Bildpixeln, ein Teilpfad,
//        Pullover von "du" aus TiereFiguren.tsx). Ausgerichteter Strich-Morph (gleiche Drehrichtung, kürzester Weg je Punkt).
//        Bei zurueck 1 bleibt pulli rot gefüllt liegen; der Zeichner zeichnet die Figur darüber.
//    kinder werden über der Fläche gezeichnet (Zählwerk und Kalender in Papier).
// =====================================================================================================
const MORPH = new Map<string, {A: Pt[]; B: Pt[]}>();
const ausgerichtet = (a: string, b: string, n = 240) => {
  const key = a + '|' + b + '|' + n;
  const hit = MORPH.get(key);
  if (hit) return hit;
  const A = abtasten(a, n);
  let B = abtasten(b, n);
  if (Math.sign(flaeche(A)) !== Math.sign(flaeche(B))) B = [...B].reverse();
  let best = 0, bestV = Infinity;
  for (let k = 0; k < n; k += 2) {
    let v = 0;
    for (let i = 0; i < n; i += 4) { const p = A[i], q = B[(i + k) % n]; v += (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; }
    if (v < bestV) { bestV = v; best = k; }
  }
  const res = {A, B: A.map((_, i) => B[(i + best) % n])};
  MORPH.set(key, res);
  return res;
};
export const rotZurueckPfad = (pulli: string, zurueck: number, rahmen: string = rect(-30, -30, 1140, 1980)) => {
  const {A, B} = ausgerichtet(rahmen, pulli);
  const u = ease(cl(zurueck));
  return 'M ' + A.map((p, i) => `${n1(mix(p[0], B[i][0], u))} ${n1(mix(p[1], B[i][1], u))}`).join(' L ') + ' Z';
};
export const RotFlutPulli: React.FC<{zentrum: Pt; flut?: number; zurueck?: number; pulli?: string; children?: React.ReactNode}> =
  ({zentrum, flut = 0, zurueck = 0, pulli, children}) => {
    let form: React.ReactNode = null;
    if (zurueck > 0 && pulli) form = <path d={zurueck >= 1 ? pulli : rotZurueckPfad(pulli, zurueck)} fill={R} />;
    else if (flut > 0) {
      const {cx, cy, r} = rotFlutKreis(zentrum, flut, 0, zentrum, 0);
      form = flut >= 1 ? <rect x={-30} y={-30} width={1140} height={1980} fill={R} /> : <circle cx={n1(cx)} cy={n1(cy)} r={n1(r)} fill={R} />;
    }
    return (
      <AbsoluteFill>
        <Vollbild>{form}</Vollbild>
        {children}
      </AbsoluteFill>
    );
  };

// =====================================================================================================
// 10. COVER B Papier "DU / LIEBST NUR / NAMEN." (Psycho-Falle #8). Registriert als Komposition CoverTiere.
//     Zeichnung: Halsband mit Ring und leerem rundem Namensschild, Linie 11 px.
// =====================================================================================================
export const CoverTiere: React.FC = () => {
  const zeile: React.CSSProperties = {fontFamily: F.sans, fontWeight: 800, fontSize: 164, lineHeight: 1.02, letterSpacing: -5, color: K, textAlign: 'center'};
  // Halsband als Bogen (vorderer Teil eines Rings), Schnalle links, Löcher rechts; Schild hängt am D-Ring in der Mitte
  const mx = 540, by = 1150, tief = 120, hb = 290, band = 42;
  const bogen = (dy: number) => `M ${mx - hb} ${by + dy} Q ${mx} ${by + tief * 2 + dy} ${mx + hb} ${by + dy}`;
  const bandFl = `${bogen(0)} L ${mx + hb} ${by + band} Q ${mx} ${by + tief * 2 + band} ${mx - hb} ${by + band} Z`;
  const unten = by + tief + band; // tiefster Punkt der Bandunterkante
  const sr = 108, ringY = unten + 20;
  const sy = ringY + 30 + sr;
  // Punkte auf der Bandmitte (quadratische Kurve)
  const qb = (t: number): Pt => {
    const x0 = mx - hb, x2 = mx + hb, y0 = by + band / 2, y1 = by + tief * 2 + band / 2;
    return [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y0];
  };
  const schnalle = qb(0.2), loecher = [0.72, 0.79, 0.86].map(qb);
  return (
    <AbsoluteFill style={{background: P}}>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 380, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 34, letterSpacing: 10, color: G}}>PSYCHO-FALLE #8</div>
      <div style={{position: 'absolute', left: 40, width: 1000, top: 470}}>
        <div style={{...zeile, color: R, marginBottom: 34}}>DU</div>
        <div style={zeile}>LIEBST NUR</div>
        <div style={zeile}>NAMEN.</div>
      </div>
      <Vollbild>
        <Ink d="M 428 650 C 480 644 560 642 652 638" size={20} color={R} seed="cvt" />
        <path d={bandFl} fill={P} />
        <L d={bandFl} s={11} seed="cb" />
        <g transform={`translate(${n1(schnalle[0])} ${n1(schnalle[1])}) rotate(-24)`}>
          <path d={rr(-30, -40, 60, 80, 12)} fill={P} />
          <L d={rr(-30, -40, 60, 80, 12)} s={9} seed="cs" />
          <L d="M 0 -26 L 0 26" s={8} seed="cd" />
        </g>
        {loecher.map((p, i) => <circle key={i} cx={n1(p[0])} cy={n1(p[1])} r={8} fill={K} />)}
        {/* D-Ring und Spaltring */}
        <L d={`M ${mx - 26} ${unten - 8} Q ${mx - 30} ${ringY + 26} ${mx} ${ringY + 28} Q ${mx + 30} ${ringY + 26} ${mx + 26} ${unten - 8}`} s={10} seed="cr" />
        <circle cx={mx} cy={sy - sr * 0.74 - 4} r={20} fill="none" stroke={K} strokeWidth={8} />
        <SchildScheibe cx={mx} cy={sy} r={sr} lw={11} />
      </Vollbild>
    </AbsoluteFill>
  );
};
