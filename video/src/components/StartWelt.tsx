import React from 'react';
import {AbsoluteFill} from 'remotion';
import {F} from '../theme';
import {Ink} from './Zeichner';
import {SW, Schraffur, strichMorph} from './SchonWelt';

// Paket 34 "Jeder kann es schaffen" (Illustrator, 21.12.2026). Stil wie SchonWelt.tsx (CI 2.0, video/ci/CI.md):
// Leitmotiv Leiter, Leiterwelt mit Grube, Kautionsumschlag und Bewerbungsmappe, Versuch 79/27, Generationenleiter, RotFlut, Cover.
// Hintergrund grau mit höchstens 4 px, die Leiter (Leitmotiv) in Tusche. Linien boilen nicht.

// =====================================================================================================
// LEITER_MASS: Maße bei Maßstab s = 1, passend zu den Figuren aus Erwachsene.tsx (Figurhöhe 980 bei s = 1).
//   Alle Leitern und Figuren einer Szene mit demselben s zeichnen (Halbtotale 0,7). Sprosse i (0 = unterste) liegt
//   ersteSprosse + i * sprosse über dem Fußpunkt. breite = Holmmitte zu Holmmitte am Fuß, oben verjüngt um verjuengung.
//   Griff: Hand umschließt die Sprosse zwischen den Holmen; Fuß steht mittig auf der Sprosse (Sprossenoberkante).
// =====================================================================================================
export const LEITER_MASS = {
  sprosse: 160, // Abstand zweier Sprossen (etwa 28 cm bei 1,70 m Figur)
  ersteSprosse: 150, // Höhe der untersten Sprosse über dem Fußpunkt
  breite: 260, // Holmmitte zu Holmmitte am Fuß
  verjuengung: 0.9, // Breite oben = breite * 0.9
  holm: 22, // Holmbreite
  sprossenDicke: 18,
  ueberstand: 90, // Holm über der obersten Sprosse
  figurHoehe: 980,
  massstab: 0.7, // empfohlener Maßstab in Halbtotalen
};

const P = SW.papier, K = SW.tusche, G = SW.grau, R = SW.rot;
export type Box = {x: number; y: number; w: number; h: number};
type Pt = [number, number];
const n1 = (v: number) => Number(v.toFixed(1));
const cl = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rect = (x: number, y: number, w: number, h: number) => `M ${n1(x)} ${n1(y)} L ${n1(x + w)} ${n1(y)} L ${n1(x + w)} ${n1(y + h)} L ${n1(x)} ${n1(y + h)} Z`;
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${n1(x + r)} ${n1(y)} L ${n1(x + w - r)} ${n1(y)} Q ${n1(x + w)} ${n1(y)} ${n1(x + w)} ${n1(y + r)} L ${n1(x + w)} ${n1(y + h - r)} Q ${n1(x + w)} ${n1(y + h)} ${n1(x + w - r)} ${n1(y + h)} L ${n1(x + r)} ${n1(y + h)} Q ${n1(x)} ${n1(y + h)} ${n1(x)} ${n1(y + h - r)} L ${n1(x)} ${n1(y + r)} Q ${n1(x)} ${n1(y)} ${n1(x + r)} ${n1(y)} Z`;
const kreis = (cx: number, cy: number, r: number) => `M ${n1(cx - r)} ${n1(cy)} A ${r} ${r} 0 1 0 ${n1(cx + r)} ${n1(cy)} A ${r} ${r} 0 1 0 ${n1(cx - r)} ${n1(cy)} Z`;
const linie = (...p: number[]) => {
  let d = `M ${n1(p[0])} ${n1(p[1])}`;
  for (let i = 2; i < p.length; i += 2) d += ` L ${n1(p[i])} ${n1(p[i + 1])}`;
  return d;
};
const L = React.memo<{d: string; s?: number; c?: string; p?: number; seed?: string}>(({d, s = 6, c = K, p = 1, seed}) =>
  <Ink d={d} size={s} color={c} p={p} seed={seed ?? 'st' + (d.length % 83)} />);
const Gl: React.FC<{d: string; w?: number; c?: string; o?: number; dash?: string}> = ({d, w = 4, c = G, o = 1, dash}) =>
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} strokeDasharray={dash} />;
const Vollbild: React.FC<{children: React.ReactNode; w?: number; h?: number}> = ({children, w = 1080, h = 1920}) => (
  <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
);

// =====================================================================================================
// 1. LEITER. x = Mitte am Fuß, y = Fußpunkt (Boden). sprossen = Anzahl, fehlend = Indizes ohne Sprosse (Schraubenlöcher).
//    farbe 'tusche' (Papierfüllung) oder 'papier' (Papierlinien auf Rot). zeichnen 0..1 zeichnet die Striche,
//    wachsen 0..1 schiebt die Holme von unten nach oben, Sprossen erscheinen, sobald die Holme sie erreichen.
//    leiterSprossen() liefert die Sprossenlagen für Hände und Füße der Figuren.
// =====================================================================================================
export type Sprosse = {i: number; y: number; xl: number; xr: number; fehlt: boolean};
export const leiterLaenge = (sprossen: number, s = 1) => (LEITER_MASS.ersteSprosse + (sprossen - 1) * LEITER_MASS.sprosse + LEITER_MASS.ueberstand) * s;
const halbBreite = (hoehe: number, gesamt: number, s: number) => (LEITER_MASS.breite / 2) * s * mix(1, LEITER_MASS.verjuengung, hoehe / gesamt);
export const leiterSprossen = (x: number, y: number, s: number, sprossen: number, fehlend: number[] = []): Sprosse[] => {
  const ges = leiterLaenge(sprossen, s);
  return Array.from({length: sprossen}).map((_, i) => {
    const hh = (LEITER_MASS.ersteSprosse + i * LEITER_MASS.sprosse) * s;
    const hb = halbBreite(hh, ges, s);
    return {i, y: y - hh, xl: x - hb, xr: x + hb, fehlt: fehlend.includes(i)};
  });
};
export const LeiterG: React.FC<{x: number; y: number; s?: number; sprossen?: number; fehlend?: number[]; farbe?: 'tusche' | 'papier'; zeichnen?: number; wachsen?: number; o?: number}> =
  ({x, y, s = LEITER_MASS.massstab, sprossen = 8, fehlend = [], farbe = 'tusche', zeichnen = 1, wachsen = 1, o = 1}) => {
    const ink = farbe === 'tusche' ? K : P, fill = farbe === 'tusche' ? P : R;
    const ges = leiterLaenge(sprossen, s);
    const sicht = ges * cl(wachsen);
    if (sicht <= 1) return null;
    const hw = (LEITER_MASS.holm / 2) * s;
    const lw = Math.max(3, 6 * Math.sqrt(s));
    const holm = (seite: -1 | 1) => {
      const hb0 = halbBreite(0, ges, s) * seite, hb1 = halbBreite(sicht, ges, s) * seite;
      return `M ${n1(x + hb0 - hw)} ${n1(y)} L ${n1(x + hb1 - hw)} ${n1(y - sicht + 6 * s)} Q ${n1(x + hb1 - hw)} ${n1(y - sicht)} ${n1(x + hb1)} ${n1(y - sicht)} Q ${n1(x + hb1 + hw)} ${n1(y - sicht)} ${n1(x + hb1 + hw)} ${n1(y - sicht + 6 * s)} L ${n1(x + hb0 + hw)} ${n1(y)} Z`;
    };
    const sp = leiterSprossen(x, y, s, sprossen, fehlend).filter((q) => y - q.y < sicht - 4 * s);
    const sd = (LEITER_MASS.sprossenDicke / 2) * s;
    return (
      <g opacity={o}>
        {/* Sprossen liegen hinter den Holmen */}
        {sp.filter((q) => !q.fehlt).map((q) => {
          const d = rr(q.xl, q.y - sd, q.xr - q.xl, sd * 2, sd);
          return <g key={q.i}><path d={d} fill={fill} /><L d={d} s={lw * 0.8} c={ink} p={zeichnen} seed={'sp' + q.i} /></g>;
        })}
        {[-1, 1].map((sei) => {
          const d = holm(sei as -1 | 1);
          return <g key={sei}><path d={d} fill={fill} /><L d={d} s={lw} c={ink} p={zeichnen} seed={'ho' + sei} />
            {/* Maserung: zwei feine Striche im Holm */}
            {zeichnen >= 1 && <path d={`M ${n1(x + halbBreite(0, ges, s) * sei - hw * 0.2)} ${n1(y - 30 * s)} L ${n1(x + halbBreite(sicht * 0.45, ges, s) * sei - hw * 0.15)} ${n1(y - sicht * 0.45)} M ${n1(x + halbBreite(sicht * 0.55, ges, s) * sei + hw * 0.25)} ${n1(y - sicht * 0.55)} L ${n1(x + halbBreite(sicht * 0.85, ges, s) * sei + hw * 0.2)} ${n1(y - sicht * 0.85)}`}
              fill="none" stroke={ink} strokeWidth={Math.max(1.2, 2 * s)} strokeLinecap="round" opacity={0.55} />}
            {/* Gummifuß */}
            <path d={rect(x + halbBreite(0, ges, s) * sei - hw - 2 * s, y - 12 * s, hw * 2 + 4 * s, 12 * s)} fill={ink} opacity={zeichnen >= 1 ? 1 : 0} />
          </g>;
        })}
        {/* Schraubenköpfe an jeder Sprosse, Schraubenlöcher an fehlenden */}
        {zeichnen >= 1 && sp.map((q) => [q.xl, q.xr].map((hx, k) => q.fehlt
          ? <g key={q.i + '-' + k}><circle cx={hx} cy={q.y - 5 * s} r={4.5 * s} fill={ink} /><circle cx={hx} cy={q.y + 5 * s} r={4.5 * s} fill={ink} /></g>
          : <circle key={q.i + '-' + k} cx={hx} cy={q.y} r={3.6 * s} fill={ink} />))}
      </g>
    );
  };
export const Leiter: React.FC<React.ComponentProps<typeof LeiterG>> = (p) => <Vollbild><LeiterG {...p} /></Vollbild>;

// =====================================================================================================
// 2. LEITERWELT: Panorama 3000 x 1920. Boden bei LEITERWELT.boden, links eine Grube, Mitte freier Boden, rechts Platz für den
//    Umschlag-Sockel, oben die graue gestrichelte Ziel-Linie. glatt 0..1 (T5): die Grube füllt sich, Grubenstriche ziehen sich zurück.
//    Leitern und Figuren setzt der Cutter an LEITERWELT.leiter (Fußpunkte).
// =====================================================================================================
export const LEITERWELT = {
  // Ziel-Linie liegt über dem Bildrand der Halbtotale (erst in der Totale sichtbar); empfohlen: Leitern mit 6 Sprossen bei s 0,7
  w: 3000, boden: 1000, ziel: -150, sprossen: 6,
  grube: {x0: 300, x1: 780, tief: 1240},
  leiter: {kassiererin: {x: 560, y: 1240}, typ: {x: 1560, y: 1000}, du: {x: 2560, y: 1000}},
  kamera: {grube: 0, typ: 1020, du: 2020},
};
export const Leiterwelt: React.FC<{glatt?: number; ziel?: boolean}> = ({glatt: gl = 0, ziel = true}) => {
  const {w, boden, grube} = LEITERWELT;
  const tief = mix(grube.tief, boden, ease(cl(gl)));
  const rest = 1 - cl(gl);
  const grubePfad = `M -40 ${boden} L ${grube.x0} ${boden} L ${grube.x0 + 14} ${n1(tief)} L ${grube.x1 - 14} ${n1(tief)} L ${grube.x1} ${boden} L ${w + 40} ${boden}`;
  return (
    <Vollbild w={w}>
      <rect x={-40} y={-1400} width={w + 80} height={3320} fill={P} />
      {ziel && <>
        <Gl d={linie(-40, LEITERWELT.ziel, w + 40, LEITERWELT.ziel)} dash="18 16" />
      </>}
      {/* Erdschnitt an den Grubenwänden: kurze graue Schraffur, zieht sich mit glatt zurück */}
      {rest > 0 && <g opacity={rest}>
        <Schraffur box={{x: grube.x0 - 60, y: boden, w: 60, h: grube.tief - boden + 40}} clip={`M ${grube.x0 - 60} ${boden} L ${grube.x0} ${boden} L ${grube.x0 + 14} ${n1(tief)} L ${grube.x0 - 60} ${n1(tief + 40)} Z`} abstand={14} c={G} w={2} />
        <Schraffur box={{x: grube.x1, y: boden, w: 60, h: grube.tief - boden + 40}} clip={`M ${grube.x1} ${boden} L ${grube.x1 + 60} ${boden} L ${grube.x1 + 60} ${n1(tief + 40)} L ${grube.x1 - 14} ${n1(tief)} Z`} abstand={14} c={G} w={2} />
        <Schraffur box={{x: grube.x0, y: tief, w: grube.x1 - grube.x0, h: 40}} abstand={14} c={G} w={2} />
      </g>}
      <Gl d={grubePfad} w={4} c={G} />
      {/* leise Erdlinien unter dem Boden, Untertitelzone bleibt ruhig */}
      <Gl d={`M ${grube.x1 + 120} ${boden + 70} L ${grube.x1 + 420} ${boden + 70} M ${1300} ${boden + 50} L ${1500} ${boden + 50} M ${2100} ${boden + 80} L ${2300} ${boden + 80}`} w={2} o={0.6} />
    </Vollbild>
  );
};

// =====================================================================================================
// 3. KAUTIONSUMSCHLAG und BEWERBUNGSMAPPE (Morph-Paar). Beide um (0, 0) gebaut.
//    KautionUmschlag: x, y = Unterkante Mitte, stapelbar (UMSCHLAG.h je Stück), dicker Umschlag mit Lasche und "KAUTION".
//    MappeUmschlag: t 0 = Mappe, 1 = Umschlag (Strich-Morph der Umrisse, Details blenden über). x, y = Mitte.
// =====================================================================================================
export const UMSCHLAG = {w: 330, h: 120};
const UMSCHLAG_RAND = `M ${-UMSCHLAG.w / 2} ${-UMSCHLAG.h / 2} L ${UMSCHLAG.w / 2} ${-UMSCHLAG.h / 2} L ${UMSCHLAG.w / 2} ${UMSCHLAG.h / 2} L ${-UMSCHLAG.w / 2} ${UMSCHLAG.h / 2} Z`;
const MAPPE_RAND = 'M -120 -160 L 120 -160 L 120 160 L -120 160 Z';
const UmschlagInhalt: React.FC<{o?: number; ink?: string; fill?: string}> = ({o = 1, ink = K}) => (
  <g opacity={o}>
    <L d={`M ${-UMSCHLAG.w / 2 + 6} ${-UMSCHLAG.h / 2 + 4} L 0 ${-UMSCHLAG.h / 2 + 52} L ${UMSCHLAG.w / 2 - 6} ${-UMSCHLAG.h / 2 + 4}`} s={4} c={ink} seed="ul" />
    <text x={0} y={UMSCHLAG.h / 2 - 16} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={40} letterSpacing={1} fill={ink}>KAUTION</text>
  </g>
);
const MappeInhalt: React.FC<{o?: number}> = ({o = 1}) => (
  <g opacity={o}>
    <L d="M -120 -160 L -120 160" s={10} seed="mr" />
    <path d={rr(-70, -110, 150, 56, 6)} fill={P} />
    <L d={rr(-70, -110, 150, 56, 6)} s={4} seed="me" />
    <rect x={-52} y={-90} width={100} height={8} rx={4} fill={G} />
    <rect x={-52} y={-74} width={70} height={8} rx={4} fill={G} />
    <L d="M 70 160 L 120 110" s={3} seed="mk" />
  </g>
);
export const KautionUmschlag: React.FC<{x: number; y: number; s?: number; rot?: number; anzahl?: number; farbe?: 'tusche' | 'papier'}> = ({x, y, s = 1, rot = 0, anzahl = 1, farbe = 'tusche'}) => {
  const ink = farbe === 'tusche' ? K : P, fill = farbe === 'tusche' ? P : R;
  return (
    <Vollbild>
      <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s}) rotate(${rot})`}>
        {Array.from({length: anzahl}).map((_, i) => (
          <g key={i} transform={`translate(${(i % 2 ? 6 : -4)} ${-UMSCHLAG.h / 2 - i * UMSCHLAG.h})`}>
            <path d={UMSCHLAG_RAND} fill={fill} />
            <L d={UMSCHLAG_RAND} s={6} c={ink} seed={'u' + i} />
            <UmschlagInhalt ink={ink} />
          </g>
        ))}
      </g>
    </Vollbild>
  );
};
export const MappeUmschlag: React.FC<{x: number; y: number; t: number; s?: number; rot?: number}> = ({x, y, t, s = 1, rot = 0}) => {
  const u = cl(t);
  const d = u <= 0 ? MAPPE_RAND : u >= 1 ? UMSCHLAG_RAND : strichMorph(MAPPE_RAND, UMSCHLAG_RAND, ease(u));
  return (
    <Vollbild>
      <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s}) rotate(${rot})`}>
        <path d={d} fill={P} />
        <L d={d} s={6} seed="mu" />
        {u < 0.5 && <MappeInhalt o={1 - u * 2} />}
        {u > 0.6 && <UmschlagInhalt o={(u - 0.6) / 0.4} />}
      </g>
    </Vollbild>
  );
};
export const Bewerbungsmappe: React.FC<{x: number; y: number; s?: number; rot?: number}> = (p) => <MappeUmschlag {...p} t={0} />;

// =====================================================================================================
// 4. VERSUCH (Vollbild 1080 x 1920): zwei Leitern auf einer Linie, oben Doktorhut, je 100 Kinder als 10 x 10 Raster links am Fuß.
//    ein 0..1 ploppt die Raster ein, links/rechts = {oben: Anzahl, die ankommt, t: 0..1 Fortschritt der Kletterwellen}.
//    Angekommene sammeln sich im oberen Raster neben der Leiterspitze (gleiche Spalten), so stehen 79 und 27 als Höhe da.
//    VERSUCH liefert Lagen (Linie, Leitern, Raster, Zählwerk-Mitte, Box der Lücke für die Rotstift-Schraffur).
// =====================================================================================================
const VS = 0.55, VSP = 5;
const vTop = (lx: number) => 1230 - leiterLaenge(VSP, VS);
export const VERSUCH = {
  linie: 1230, abstand: 20, s: VS, sprossen: VSP,
  seiten: [{leiter: 360, raster: 90}, {leiter: 800, raster: 530}],
  oben: vTop(0),
  // Zählwerk (2 Stellen, size 300, Kasten 424 breit) mittig über jeder Gruppe; beide zugleich in voller Größe überlappen sich,
  // darum: das linke nach dem Einrasten auf size 200 verkleinern oder nacheinander zeigen
  zaehlwerk: [{x: 261, y: 400}, {x: 665, y: 400}],
};
// obere Rasterzeilen (Kopfmitte) zur Kinderzahl n: Box vom Boden der oberen Ablage bis zur n-ten Reihe
export const versuchHoehe = (seite: 0 | 1, n: number): Box => {
  const r = VERSUCH.seiten[seite].raster, a = VERSUCH.abstand;
  const reihen = Math.ceil(n / 10);
  return {x: r - 4, y: VERSUCH.oben - reihen * a - 4, w: 10 * a + 8, h: reihen * a + 4};
};
export const versuchLuecke = (vonN = 27, bisN = 79): Box => {
  const a = versuchHoehe(1, vonN), b = versuchHoehe(1, bisN);
  return {x: b.x, y: b.y, w: b.w, h: a.y - b.y};
};
const Kind: React.FC<{x: number; y: number; k?: number; c?: string}> = ({x, y, k = 1, c = K}) => (
  <g transform={`translate(${n1(x)} ${n1(y)}) scale(${n1(k)})`}>
    <circle cx={0} cy={-4} r={5} fill={c} />
    <path d="M -5.5 9 Q -5.5 2 0 2 Q 5.5 2 5.5 9 Z" fill={c} />
  </g>
);
export const Doktorhut: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = K}) => (
  <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
    <path d="M -46 -6 L -46 14 Q 0 30 46 14 L 46 -6" fill={P} />
    <L d="M -46 -6 L -46 14 Q 0 30 46 14 L 46 -6" s={5} c={c} seed="dh1" />
    <path d="M -96 -14 L 0 -46 L 96 -14 L 0 18 Z" fill={c} />
    <L d="M 0 -14 Q 60 -10 76 6 L 76 34" s={3.5} c={P} seed="dh2" />
    <path d="M 70 34 L 82 34 L 84 54 L 68 54 Z" fill={c} />
    <circle cx={0} cy={-14} r={5} fill={P} />
  </g>
);
export const ElternIcon: React.FC<{x: number; y: number; s?: number; doktor?: boolean; c?: string}> = ({x, y, s = 1, doktor = false, c = K}) => (
  <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
    {[-34, 34].map((dx, i) => (
      <g key={i} transform={`translate(${dx} 0)`}>
        <path d="M -30 52 Q -30 18 0 18 Q 30 18 30 52 Z" fill={P} />
        <L d="M -30 52 Q -30 18 0 18 Q 30 18 30 52 Z" s={4.5} c={c} seed={'eb' + i} />
        <path d={kreis(0, -6, 17)} fill={P} />
        <L d={kreis(0, -6, 17)} s={4.5} c={c} seed={'ek' + i} />
        {doktor && <g transform="translate(0 -24) scale(0.36)">
          <path d="M -96 -14 L 0 -46 L 96 -14 L 0 18 Z" fill={c} />
          <path d="M 60 -6 L 76 30" stroke={c} strokeWidth={8} strokeLinecap="round" />
        </g>}
      </g>
    ))}
  </g>
);
const KletterSeite: React.FC<{seite: 0 | 1; oben: number; t: number; ein: number}> = ({seite, oben, t, ein}) => {
  const {leiter: lx, raster: rx} = VERSUCH.seiten[seite];
  const a = VERSUCH.abstand, y0 = VERSUCH.linie, yt = VERSUCH.oben;
  const kinder: React.ReactNode[] = [];
  for (let k = 0; k < 100; k++) {
    const reihe = Math.floor(k / 10), spalte = k % 10;
    const unten: Pt = [rx + spalte * a + a / 2, y0 - 12 - reihe * a];
    const pop = cl((ein - (k / 100) * 0.7) / 0.3);
    if (pop <= 0) continue;
    const kp = pop < 1 ? Math.min(1.25, 1.35 * Math.sin((pop * Math.PI) / 1.6)) : 1;
    // Kletterer: die obersten Reihen zuerst (k von 99 abwärts), in Wellen zu 10
    const rang = 99 - k;
    let pos = unten;
    if (rang < oben) {
      const start = Math.floor(rang / 10) * 0.085 + (rang % 10) * 0.006;
      const u = cl((t - start) / 0.22);
      if (u > 0) {
        const ziel: Pt = [rx + (rang % 10) * a + a / 2, yt - 12 - Math.floor(rang / 10) * a];
        const fuss: Pt = [lx, y0 - 10], spitze: Pt = [lx, yt - 8];
        // Weg: zum Leiterfuß, die Leiter hoch, zur oberen Ablage
        const l1 = Math.hypot(fuss[0] - unten[0], fuss[1] - unten[1]), l2 = fuss[1] - spitze[1], l3 = Math.hypot(ziel[0] - spitze[0], ziel[1] - spitze[1]);
        let d = ease(u) * (l1 + l2 + l3);
        if (d < l1) pos = [mix(unten[0], fuss[0], d / l1), mix(unten[1], fuss[1], d / l1)];
        else if ((d -= l1) < l2) pos = [lx + Math.sin(d / 9) * 3, fuss[1] - d];
        else { d -= l2; pos = [mix(spitze[0], ziel[0], d / l3), mix(spitze[1], ziel[1], d / l3)]; }
      }
    }
    kinder.push(<Kind key={k} x={pos[0]} y={pos[1]} k={kp} />);
  }
  return <g>{kinder}</g>;
};
export const Versuch: React.FC<{ein?: number; links?: {oben: number; t: number}; rechts?: {oben: number; t: number}; leitern?: number}> =
  ({ein = 1, links = {oben: 79, t: 0}, rechts = {oben: 27, t: 0}, leitern = 1}) => {
    const yt = VERSUCH.oben;
    return (
      <Vollbild>
        <rect x={0} y={0} width={1080} height={1920} fill={P} />
        <Gl d={linie(60, VERSUCH.linie, 1020, VERSUCH.linie)} w={4} c={G} />
        {VERSUCH.seiten.map(({leiter, raster}, i) => (
          <g key={i}>
            {/* obere Ablage für die Angekommenen */}
            <Gl d={linie(raster - 6, yt, raster + 10 * VERSUCH.abstand + 6, yt)} w={3} c={G} />
            <LeiterG x={leiter} y={VERSUCH.linie} s={VS} sprossen={VSP} wachsen={leitern} />
            {leitern >= 1 && <Doktorhut x={leiter} y={yt - 30} s={0.62} />}
            <ElternIcon x={raster + 100} y={VERSUCH.linie - 10 * VERSUCH.abstand - 90} s={0.8} doktor={i === 0} />
          </g>
        ))}
        <KletterSeite seite={0} oben={links.oben} t={links.t} ein={ein} />
        <KletterSeite seite={1} oben={rechts.oben} t={rechts.t} ein={ein} />
      </Vollbild>
    );
  };

// =====================================================================================================
// 5. GENERATIONENLEITER: Basisleiter (Kassiererin, ohne Zahl) plus sechs aufgesetzte Leitern (Generation 1 bis 6) = sieben Leitern.
//    x, y = Fuß der Basisleiter. wachsen 0..7: wie viele Leitern stehen (Kommawert: die oberste wächst gerade).
//    Stoßstellen mit Laschen und zwei Schrauben. Linie DURCHSCHNITT knapp über der siebten Leiter (Grau, gestrichelt).
//    generationen() liefert die Fußpunkte aller sieben Leitern und die Lage der Linie (für Kranfahrt und Figuren).
// =====================================================================================================
export const GEN = {leitern: 7, sprossen: 8, s: 0.7};
export const generationen = (x: number, y: number, s = GEN.s, sprossen = GEN.sprossen) => {
  const l = leiterLaenge(sprossen, s) - LEITER_MASS.ueberstand * s * 0.5; // nächste Leiter steckt halb im Überstand
  const fuesse = Array.from({length: GEN.leitern}).map((_, i) => ({x, y: y - i * l, generation: i}));
  const linie = y - GEN.leitern * l + LEITER_MASS.ueberstand * s * 0.5 - 40 * s;
  return {fuesse, linie, hoehe: y - linie, leiterLaenge: l};
};
export const Generationenleiter: React.FC<{x: number; y: number; s?: number; sprossen?: number; wachsen?: number; linie?: boolean; breite?: number}> =
  ({x, y, s = GEN.s, sprossen = GEN.sprossen, wachsen = 7, linie: mitLinie = true, breite = 1080}) => {
    const g = generationen(x, y, s, sprossen);
    const hw = (LEITER_MASS.breite / 2) * s;
    return (
      <Vollbild>
        {mitLinie && <g>
          <Gl d={linie(x - breite / 2, g.linie, x + breite / 2, g.linie)} w={4} dash="20 16" />
          <text x={x - hw - 60} y={g.linie - 22} textAnchor="end" fontFamily={F.sans} fontWeight={700} fontSize={46} letterSpacing={2} fill={G}>DURCHSCHNITT</text>
        </g>}
        {g.fuesse.map((f, i) => {
          const w = cl(wachsen - i);
          if (w <= 0) return null;
          return <g key={i}>
            <LeiterG x={f.x} y={f.y} s={s} sprossen={sprossen} wachsen={w} />
            {i > 0 && w > 0.05 && [-1, 1].map((sei) => {
              const hx = f.x + sei * hw * LEITER_MASS.verjuengung;
              const d = rect(hx - 16 * s, f.y - 34 * s, 32 * s, 52 * s);
              return <g key={sei}><path d={d} fill={P} /><L d={d} s={4} seed={'la' + i + sei} />
                <circle cx={hx} cy={f.y - 22 * s} r={3.5 * s} fill={K} /><circle cx={hx} cy={f.y + 4 * s} r={3.5 * s} fill={K} /></g>;
            })}
          </g>;
        })}
      </Vollbild>
    );
  };

// =====================================================================================================
// 6. ROTFLUT (T8, T9). Fläche mit harter Kante, kein Verlauf.
//    T8: flut 0..1 = Kreis wächst aus zentrum (Pullover von "du") bis über das ganze Bild; pulli = optionaler Umriss, der sofort rot ist.
//    T9: zusammen 0..1 = Kreis schrumpft auf ziel mit Radius zielR. Farbe bleibt #C8372D, bis der Kreis ganz in display liegt,
//        dann im selben Frame hart #FE2C55 (keine Zwischentöne).
// =====================================================================================================
export const TT_PLUS = '#FE2C55';
export const rotFlutKreis = (zentrum: Pt, flut: number, zusammen: number, ziel: Pt, zielR: number) => {
  const voll = 2300;
  const r1 = mix(0, voll, ease(cl(flut)));
  const z = ease(cl(zusammen));
  return {cx: mix(zentrum[0], ziel[0], z), cy: mix(zentrum[1], ziel[1], z), r: zusammen > 0 ? mix(voll, zielR, z) : r1};
};
export const RotFlut: React.FC<{zentrum: Pt; flut?: number; zusammen?: number; ziel?: Pt; zielR?: number; display?: Box; pulli?: string}> =
  ({zentrum, flut = 0, zusammen = 0, ziel = [540, 960], zielR = 18, display, pulli}) => {
    const {cx, cy, r} = rotFlutKreis(zentrum, flut, zusammen, ziel, zielR);
    const drin = !!display && zusammen > 0 && cx - r >= display.x && cx + r <= display.x + display.w && cy - r >= display.y && cy + r <= display.y + display.h;
    const farbe = drin ? TT_PLUS : R;
    return (
      <Vollbild>
        {pulli && zusammen <= 0 && <path d={pulli} fill={R} />}
        {r > 0.5 && <circle cx={n1(cx)} cy={n1(cy)} r={n1(r)} fill={farbe} />}
      </Vollbild>
    );
  };

// =====================================================================================================
// 7. COVER B Papier "WER HIELT / DEINE / LEITER?" (Psycho-Falle #7). Registriert als Komposition CoverStart.
// =====================================================================================================
export const CoverStart: React.FC = () => {
  const zeile: React.CSSProperties = {fontFamily: F.sans, fontWeight: 800, fontSize: 164, lineHeight: 1.02, letterSpacing: -5, color: K, textAlign: 'center'};
  // Leiter mit zwei haltenden Händen, Linie 11 px
  const lx = 540, unten = 1540, oben = 1215, hb = 74;
  const handPfad = (x: number, sei: number) =>
    `M ${x - sei * 64} ${unten - 20} C ${x - sei * 60} ${unten - 70} ${x - sei * 30} ${unten - 92} ${x} ${unten - 90} C ${x + sei * 24} ${unten - 88} ${x + sei * 30} ${unten - 70} ${x + sei * 20} ${unten - 56}`;
  return (
    <AbsoluteFill style={{background: P}}>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 420, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 34, letterSpacing: 10, color: G}}>PSYCHO-FALLE #7</div>
      <div style={{position: 'absolute', left: 60, width: 960, top: 540}}>
        <div style={zeile}>WER HIELT</div>
        <div style={{...zeile, color: R}}>DEINE</div>
        <div style={zeile}>LEITER?</div>
      </div>
      <Vollbild>
        <Ink d="M 296 896 C 430 886 620 880 790 872" size={20} color={R} seed="cvr" />
        {/* Leiter */}
        <L d={`M ${lx - hb} ${unten} L ${lx - hb + 8} ${oben} M ${lx + hb} ${unten} L ${lx + hb - 8} ${oben}`} s={11} seed="cl" />
        {[0, 1, 2, 3].map((i) => {
          const y = unten - 70 - i * 78;
          const k = 8 * ((unten - y) / (unten - oben));
          return <L key={i} d={linie(lx - hb + k + 6, y, lx + hb - k - 6, y)} s={10} seed={'cs' + i} />;
        })}
        {/* zwei Hände greifen die Holme von außen: Faust mit Fingerlinien, Daumen oben, Unterarm schräg nach außen */}
        {[-1, 1].map((sei) => {
          const x = lx + sei * hb, fy = unten - 96;
          const faust = rr(x - 36, fy, 72, 64, 26);
          const arm = `M ${x + sei * 30} ${fy + 54} L ${x + sei * 150} ${unten + 56} M ${x + sei * 34} ${fy + 8} L ${x + sei * 188} ${unten + 14}`;
          return <g key={sei}>
            <path d={`M ${x + sei * 30} ${fy + 58} L ${x + sei * 150} ${unten + 60} L ${x + sei * 192} ${unten + 18} L ${x + sei * 34} ${fy + 4} Z`} fill={P} />
            <L d={arm} s={10} seed={'ca' + sei} />
            <path d={faust} fill={P} />
            <L d={faust} s={10} seed={'ch' + sei} />
            <L d={`M ${x - 22} ${fy + 22} L ${x + 22} ${fy + 22} M ${x - 22} ${fy + 40} L ${x + 22} ${fy + 40}`} s={6} seed={'cf' + sei} />
            <L d={`M ${x - sei * 20} ${fy + 4} Q ${x} ${fy - 16} ${x + sei * 24} ${fy + 2}`} s={8} seed={'cd' + sei} />
          </g>;
        })}
      </Vollbild>
    </AbsoluteFill>
  );
};
