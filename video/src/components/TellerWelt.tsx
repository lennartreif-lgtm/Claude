import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {F} from '../theme';
import {Ink} from './Zeichner';
import {SW} from './SchonWelt';
import {Feder} from './AutoWelt';

// Paket 37 "Ich mach hier alles allein" (Illustrator, 23.12.2026), Storyboard ep-teller Fassung 2. CI 2.0, Licht von links oben.
// Ort in Grau, Theke, Teller und Schrank in Tusche. Rot nur im Titelbild. Figuren: TellerFiguren.tsx (Zeichner).
// Endung G = SVG-Gruppe für eigene <svg>, ohne G = ganzes Bild 1080 x 1920. Alle Verläufe 0..1 linear übergeben, das Easing steckt innen.
//
// KURZ FÜR DEN CUTTER
// Teller      TellerG x y = MITTE. ansicht 'seite' (in der Hand, neige in Grad, offen = wie weit man von oben hineinsieht) oder 'vorn'.
//             text="HILF/MIR" textHinten="SIEH/MICH" b={440}: Schrift 110. drehung 0 vorn, 0.5 Kante, 1 hinten, 1.5 wieder Kante (T8), 2 vorn. Easing hier bitte selbst.
// Stapel      TellerStapelG x y = FUSS Mitte, Oberkante y - stapelOben(anzahl, b). Küche: KUECHE.stapel (640/1134, b 230, 7 Teller).
//             huepf 0..1 über 16 bis 18 Frames je Schlag, die oberen zwei fliegen, tiefere folgen etwa einen Frame versetzt. staerke 1, auf "laut" 1.4. Höchster Punkt bei 0.31.
//             kreisel 0..1 über etwa 20 Frames: oberster Teller eiert aus. schmutz 0..1 läuft von oben nach unten. faehnchen="ICH" mit faehnchenP 0..1.
//             Gleicher seed = gleicher Stapel mit denselben Verschiebungen und Flecken. Beim Umzug zwischen Szenen seed behalten.
// Küche       KuecheTellerG ebene="hinten" inTuer={<Andere/>}, dann du, dann ebene="vorne", dann Stapel. inTuer nur SVG, wird an KUECHE.tuer beschnitten.
//             unten (oder kante) = Ausschnitt, Vorgabe 1236. Bei Kamerafahrt je Frame unten={kanteWelt(1236, zy, by, z)} kanteStrich={6 / z}.
//             ebene="vorne" deckt unter der Kante alles mit Papier ab, Untertitel darüberlegen.
//             In der Tür von S6: unten={2240} kanteStrich={0}, denn 570 hoch bei 0,24 zeigt mehr als y 0 bis 1920. zeichnen 0..1 für T3 (12 bis 15 Frames).
// Flur        FlurG, Öffnung FLUR_TUER direkt als o für ZoomDurch und InOeffnung. inTuer nur SVG.
// T5          <Vorbeifahrt richtung={-1} breite={WAND_BREITE} naht={WAND_NAHT} gegenstand={<WandStueck />} ...>
// Schrank     SchrankWand ebene="hinten", dann Stapel b 300 auf (490/1150), dann ebene="vorne" (Schild und Deckel). schildAuf 0..1 klappt WIE VIEL? auf.
//             spalt 0..1: Brett teilt sich, Schild klappt um und wird Deckel ZU TUN. deckel 0..1 hebt um 68, schief in Grad für das Wackeln (2 bis 0,6, Vorzeichen wechselt die Auflageseite).
//             zeichnen 1..0 zieht ihn als Linien ein (beide Ebenen gleich).

const P = SW.papier, K = SW.tusche, G = SW.grau, R = SW.rot;
type Pt = [number, number];
const n1 = (v: number) => Number(v.toFixed(1));
const cl = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (v: number, a: number, b: number) => cl((v - a) / (b - a));
const weich = (t: number) => { const u = cl(t); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const useUid = (p: string) => p + React.useId().replace(/[^a-zA-Z0-9]/g, '');
const pp = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
const poly = (...p: Pt[]) => 'M ' + p.map(pp).join(' L ') + ' Z';
const li = (x1: number, y1: number, x2: number, y2: number) => `M ${n1(x1)} ${n1(y1)} L ${n1(x2)} ${n1(y2)}`;
const re = (x: number, y: number, w: number, h: number) => poly([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${n1(x + r)} ${n1(y)} L ${n1(x + w - r)} ${n1(y)} Q ${n1(x + w)} ${n1(y)} ${n1(x + w)} ${n1(y + r)} L ${n1(x + w)} ${n1(y + h - r)} Q ${n1(x + w)} ${n1(y + h)} ${n1(x + w - r)} ${n1(y + h)} L ${n1(x + r)} ${n1(y + h)} Q ${n1(x)} ${n1(y + h)} ${n1(x)} ${n1(y + h - r)} L ${n1(x)} ${n1(y + r)} Q ${n1(x)} ${n1(y)} ${n1(x + r)} ${n1(y)} Z`;
const ell = (cx: number, cy: number, rx: number, ry = rx) =>
  `M ${n1(cx - rx)} ${n1(cy)} A ${n1(rx)} ${n1(ry)} 0 1 1 ${n1(cx + rx)} ${n1(cy)} A ${n1(rx)} ${n1(ry)} 0 1 1 ${n1(cx - rx)} ${n1(cy)} Z`;

// Zeichenstand der ganzen Gruppe: 1 = fertig. Jede Linie hat ihr eigenes Fenster (ab), so entsteht ein Bild nacheinander statt auf einmal
const Zug = React.createContext(1);
const useZug = (ab: number) => { const z = React.useContext(Zug); return z >= 1 ? 1 : seg(z, ab * 0.55, ab * 0.55 + 0.45); };
const LL = React.memo<{d: string; s: number; c: string; seed?: string; p: number}>(({d, s, c, seed, p}) => <>
  {d.trimEnd().endsWith('Z') && p >= 1 && <path d={d} fill="none" stroke={c} strokeWidth={s * 0.55} strokeLinejoin="round" />}
  {p > 0 && <Ink d={d} size={s} color={c} p={p} seed={seed ?? 'tw' + (d.length % 83)} />}
</>);
const L: React.FC<{d: string; s?: number; c?: string; seed?: string; ab?: number}> = ({d, s = 5, c = K, seed, ab = 0}) => <LL d={d} s={s} c={c} seed={seed} p={useZug(ab)} />;
const Gl: React.FC<{d: string; w?: number; c?: string; o?: number; ab?: number}> = ({d, w = 3, c = K, o = 1, ab = 0}) => {
  const p = useZug(ab);
  return p <= 0 ? null : <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} {...(p < 1 ? {pathLength: 1, strokeDasharray: `${p} 2`} : {})} />;
};
const Fl: React.FC<{d: string; s?: number; fill?: string; c?: string; seed?: string; ab?: number}> = ({d, s = 5, fill = P, c = K, seed, ab}) => <><path d={d} fill={fill} /><L d={d} s={s} c={c} seed={seed} ab={ab} /></>;
// Flächen und Schrift wischen beim Zeichnen von links nach rechts auf (Maskenkante, keine Deckkraft)
const Wisch: React.FC<{x: number; w: number; ab?: number; children: React.ReactNode}> = ({x, w, ab = 0.6, children}) => {
  const p = useZug(ab), id = useUid('wi');
  return p >= 1 ? <g>{children}</g> : p <= 0 ? null : <g><clipPath id={id}><rect x={x} y={-3000} width={n1(w * p)} height={9000} /></clipPath><g clipPath={`url(#${id})`}>{children}</g></g>;
};
const Voll: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
);
const Txt: React.FC<{x: number; y: number; size: number; c?: string; ls?: number; children: string}> = ({x, y, size, c = K, ls = -0.02, children}) =>
  <text x={x} y={y + size * 0.36} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={size} letterSpacing={size * ls} fill={c}>{children}</text>;

// =====================================================================================================
// 1. TELLER
// =====================================================================================================
export const TELLER_DICKE = 0.113;
export const stapelOben = (n: number, b: number) => n * TELLER_DICKE * b;
const NEST = 0.022; // so tief steht der Fußring im Teller darunter

// Seitenansicht, leicht von oben: Rand als Oval, dünne Lippe, eingezogene Unterseite, Fußring. Ursprung = Fuß Mitte, oberster Punkt genau bei -hoehe.
const FLECK = 1.4; // Soße und Krümel in der Seitenansicht (Abnahme 3, Punkt 6)
const Seite: React.FC<{b: number; hoehe: number; offen: number; oben: boolean; schmutz: number; seed: string}> = React.memo(({b, hoehe, offen, oben, schmutz, seed}) => {
  const a = b / 2, ry = offen * b, t = 0.03 * b, yr = -hoehe + ry, ai = a - 0.014 * b, af = a * 0.56, ff = ry * 0.56, fy = -ff, fh = 0.02 * b, q = Math.pow(b / 230, 0.45);
  const yu = yr + t, tief = fy - fh - yu;
  const unten = `M ${n1(-ai)} ${n1(yu)} C ${n1(-a * 0.86)} ${n1(yu + tief * 0.72)} ${n1(-a * 0.72)} ${n1(yu + tief)} ${n1(-af)} ${n1(fy - fh)} L ${n1(-af * 0.98)} ${n1(fy)} A ${n1(af)} ${n1(ff)} 0 0 0 ${n1(af * 0.98)} ${n1(fy)} L ${n1(af)} ${n1(fy - fh)} C ${n1(a * 0.72)} ${n1(yu + tief)} ${n1(a * 0.86)} ${n1(yu + tief * 0.72)} ${n1(ai)} ${n1(yu)} A ${n1(ai)} ${n1(ry)} 0 0 1 ${n1(-ai)} ${n1(yu)} Z`;
  const lippe = `M ${n1(-a)} ${n1(yr)} A ${n1(a)} ${n1(ry)} 0 0 0 ${n1(a)} ${n1(yr)} L ${n1(ai)} ${n1(yu)} A ${n1(ai)} ${n1(ry)} 0 0 1 ${n1(-ai)} ${n1(yu)} Z`;
  // Punkt auf der vorderen Randkante
  const vorn = (x: number) => yr + ry * Math.sqrt(Math.max(0, 1 - (x / a) ** 2));
  // Eine Soßenspur je Teller: breit auf der Lippe, daraus ein bis drei ungleich lange Nasen. Platz wechselt von Teller zu Teller
  const zz = (n: string) => random(seed + n), sx = (-0.66 + 1.28 * zz('sx')) * a, sw = FLECK * b * (0.07 + 0.1 * zz('sw'));
  const nasen = [[-0.72, 0.5 + 0.5 * zz('n1')], [-0.05, zz('n2') > 0.35 ? 1.15 : 0.35], [0.62, 0.25 + 0.65 * zz('n3')]].filter((_, i) => zz('nf') < 0.35 || i !== Math.floor(zz('nw') * 3)) as Pt[];
  const sosse = (p: number) => {
    const o = (x: number) => vorn(x) - 0.006 * b, u = (x: number) => vorn(x) + 0.014 * b, B = 0.026 * b * FLECK;
    let e = `M ${n1(sx - sw * p)} ${n1(o(sx - sw * p))} C ${n1(sx - sw * p)} ${n1(u(sx) )} ${n1(sx - sw * 0.95 * p)} ${n1(u(sx))} `;
    nasen.forEach(([m, l], i) => {
      const x = sx + m * sw * p, y = u(x), t = y + l * 0.075 * b * weich(seg(p, 0.15 + 0.15 * i, 1)), h = B * (0.55 + 0.4 * l) * Math.min(1, p * 1.6);
      e += `${n1(x - h)} ${n1(y)} C ${n1(x - h * 0.7)} ${n1(mix(y, t, 0.5))} ${n1(x - h * 1.1)} ${n1(t + h * 0.9)} ${n1(x)} ${n1(t + h * 0.9)} C ${n1(x + h * 1.1)} ${n1(t + h * 0.9)} ${n1(x + h * 0.7)} ${n1(mix(y, t, 0.5))} ${n1(x + h)} ${n1(y)} C ${n1(x + h * 1.5)} ${n1(y - 0.006 * b)} ${n1(x + h * 1.5)} ${n1(y - 0.006 * b)} `;
    });
    const r2 = sx + sw * p;
    return e + `${n1(r2)} ${n1(o(r2))} C ${n1(sx + sw * 0.4 * p)} ${n1(o(sx) - 0.016 * b)} ${n1(sx - sw * 0.4 * p)} ${n1(o(sx) - 0.016 * b)} ${n1(sx - sw * p)} ${n1(o(sx - sw * p))} Z`;
  };
  const sp = weich(seg(schmutz, 0, 0.8));
  return (
    <g>
      <path d={unten} fill={P} />
      <Feder box={[a * 0.1, yu - 2, a * 0.9, -yu + 4]} clip={unten} winkel={78} abstand={7 * q} w={2.4 * q} seed={seed + 'r'} />
      <L d={unten} s={3.6 * q} seed={seed + 'u'} />
      {(oben || b > 300) && <Gl d={`M ${n1(-af)} ${n1(fy - fh)} A ${n1(af)} ${n1(ff)} 0 0 0 ${n1(af)} ${n1(fy - fh)}`} w={2 * q} />}
      <path d={ell(0, yr, a, ry)} fill={P} />
      <path d={lippe} fill={P} />
      <L d={ell(0, yr, a, ry)} s={(oben ? 4 : 3) * q} seed={seed + 'o'} />
      <L d={lippe} s={4.4 * q} seed={seed + 'l'} />
      {oben && <Gl d={`M ${n1(-a * 0.74)} ${n1(yr + ry * 0.12)} A ${n1(a * 0.74)} ${n1(ry * 0.62)} 0 0 1 ${n1(a * 0.74)} ${n1(yr + ry * 0.12)}`} w={2.2 * q} c={G} />}
      {sp > 0.02 && <><path d={sosse(sp)} fill={G} stroke={K} strokeWidth={2.8 * q} strokeLinejoin="round" />
        {sp > 0.7 && b > 160 && <path d={`M ${n1(sx - sw * 0.6)} ${n1(vorn(sx - sw * 0.6) + 0.006 * b)} L ${n1(sx - sw * 0.05)} ${n1(vorn(sx - sw * 0.05) + 0.006 * b)}`} stroke={P} strokeWidth={2.4 * q} strokeLinecap="round" />}</>}
      {oben && schmutz > 0.4 && [0, 1, 2, 3, 4].filter((i) => schmutz > 0.4 + i * 0.12).map((i) => {
        const x = (-0.5 + i * 0.26) * a, s = FLECK * b * (0.014 + 0.014 * random(seed + 'k' + i)), y = yr + ry * 0.2 - s * 0.6;
        return <path key={i} d={poly([x - s, y + s * 0.5], [x - s * 0.5, y - s * 0.7], [x + s * 0.7, y - s * 0.8], [x + s, y + s * 0.4], [x, y + s])} fill={i % 2 ? K : P} stroke={K} strokeWidth={2.4 * q} strokeLinejoin="round" />;
      })}
    </g>
  );
});

// Vorderansicht als Drehkörper um die senkrechte Achse. drehung 0 = Vorderseite, 0.5 = Kante, 1 = Rückseite, 1.5 = wieder Kante, 2 = vorn.
const huelle = (pts: Pt[]) => { // konvexe Hülle (monotone Kette)
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const kr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lauf = (q: Pt[]) => { const h: Pt[] = []; for (const p of q) { while (h.length > 1 && kr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return [...lauf(s), ...lauf(s.reverse())];
};
const Vorn: React.FC<{b: number; drehung: number; text?: string; textHinten?: string; schmutz: number; seed: string}> = ({b, drehung, text, textHinten, schmutz, seed}) => {
  const r = b / 2, phi = Math.PI * drehung, co = Math.cos(phi), si = Math.sin(phi), c = Math.abs(co), D = 0.13 * b, q = Math.pow(b / 440, 0.45);
  const id = useUid('tv');
  // Ring mit Radius rho auf Tiefe z (+ = zur Vorderseite)
  const ring = (rho: number, z: number) => ell(z * si, 0, Math.max(0.5, rho * c), rho);
  const pkt = (rho: number, z: number) => Array.from({length: 40}, (_, i): Pt => { const w = (i / 40) * 2 * Math.PI; return [z * si + rho * co * Math.cos(w), rho * Math.sin(w)]; });
  const zR = D * 0.5, zL = zR - 0.03 * b; // Rand, Lippenunterkante
  const vorne = co >= 0;
  // Fußring: von der Seite schmal, auf der Rückseite weit genug für zwei Zeilen Schrift; wächst nur rund um die Kantenlage
  const fr = mix(0.6, 0.86, weich(seg(-co, -0.2, 0.3))), zFr = -D * mix(0.5, 0.36, weich(seg(-co, -0.2, 0.3)));
  const rand = huelle([...pkt(r, zR), ...pkt(r * 0.985, zL)]), koerper = huelle([...pkt(r * 0.985, zL), ...pkt(r * 0.92, zL - D * 0.22), ...pkt(r * fr, zFr)]);
  const dR = poly(...rand), dK = poly(...koerper);
  const zeilen = (vorne ? text : textHinten)?.split(/[\n/]/).map((z) => z.trim()) ?? [];
  const fs = b * 0.25, kippen = 0.12;
  const mitte = (vorne ? zR - 0.055 * b : zFr) * si;
  const kontur = (d: string, s: number) => <path d={d} fill="none" stroke={K} strokeWidth={s * q} strokeLinejoin="round" />;
  const spiegel = ring(r * 0.8, zR - 0.05 * b), fuss = ring(r * (fr - 0.06), zFr);
  return (
    <g>
      <clipPath id={id}><path d={vorne ? ring(r, zR) : fuss} /></clipPath>
      {vorne ? <>
        <path d={dK} fill={P} />{c < 0.98 && <Feder box={[-r * 1.1, -r, b * 1.1, b]} clip={dK} winkel={78} abstand={6 * q} w={2.6 * q} seed={seed} />}{kontur(dK, 6)}
        <path d={dR} fill={P} />{kontur(dR, 8)}
        <path d={ring(r, zR)} fill={P} />{kontur(ring(r, zR), c > 0.98 ? 8 : 4)}
        {c > 0.12 && <>
          <path d={ring(r * 0.945, zR)} fill="none" stroke={G} strokeWidth={2.5 * q} />
          {/* Vertiefung: Schatten oben links innen, weil das Licht von oben links kommt */}
          <g><g transform={`translate(${n1((zR - 0.05 * b) * si)} 0) scale(${co.toFixed(4)} 1)`}>
            <Feder box={[-r, -r, b, b]} winkel={135} abstand={8 * q} w={2.8 * q} c={G} seed={seed + 'm'} clip={`${ell(0, 0, r * 0.8)} ${ell(r * kippen * 0.62, r * kippen * 0.62, r * 0.8)}`} />
            <path d={ell(r * kippen * 0.62, r * kippen * 0.62, r * 0.8)} fill={P} />
          </g></g>
          {kontur(spiegel, 5)}
          {/* Glanzlicht auf dem Rand */}
          <g transform={`translate(${n1(zR * si)} 0) scale(${co.toFixed(4)} 1)`}><path d={`M ${n1(-r * 0.6)} ${n1(r * 0.64)} A ${n1(r * 0.877)} ${n1(r * 0.877)} 0 0 0 ${n1(-r * 0.2)} ${n1(r * 0.854)} M ${n1(-r * 0.1)} ${n1(r * 0.871)} L ${n1(-r * 0.04)} ${n1(r * 0.876)}`} stroke={K} strokeWidth={3 * q} strokeLinecap="round" fill="none" /></g>
        </>}
      </> : <>
        <path d={dR} fill={P} />{kontur(dR, 8)}
        <path d={dK} fill={P} />
        <Feder box={[-r * 1.1, -r, b * 1.1, b]} winkel={135} abstand={9 * q} w={2.6 * q} c={G} seed={seed + 'h'} clip={`${dK}`} />
        {c < 0.9 && kontur(dK, 3)}
        {c > 0.02 && <>
          <path d={ring(r * fr, zFr)} fill={P} />{kontur(ring(r * fr, zFr), 5)}
          <path d={fuss} fill={P} />{kontur(fuss, 3)}
        </>}
      </>}
      {c > 0.1 && zeilen.length > 0 && <g clipPath={`url(#${id})`}><g transform={`translate(${n1(mitte)} 0) scale(${c.toFixed(4)} 1)`}>
        {zeilen.map((z, i) => <Txt key={i} x={0} y={(i - (zeilen.length - 1) / 2) * fs * 0.92} size={fs}>{z}</Txt>)}
      </g></g>}
      {vorne && schmutz > 0 && c > 0.12 && <g transform={`translate(${n1((zR - 0.05 * b) * si)} 0) scale(${co.toFixed(4)} 1)`}><SosseVorn r={r} p={schmutz} seed={seed} q={q} /></g>}
    </g>
  );
};
const SosseVorn: React.FC<{r: number; p: number; seed: string; q: number}> = ({r, p, seed, q}) => {
  const k = weich(seg(p, 0, 0.6)), N = 14;
  const rand = Array.from({length: N}, (_, i): Pt => { const w = (i / N) * 2 * Math.PI, m = r * (0.34 + 0.16 * random(seed + 's' + i)) * k; return [r * 0.1 + m * 1.25 * Math.cos(w), r * 0.12 + m * 0.85 * Math.sin(w)]; });
  let d = '';
  rand.forEach((a, i) => { const b2 = rand[(i + 1) % N], m: Pt = [(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2]; if (!i) { const z = rand[N - 1]; d = `M ${pp([(z[0] + a[0]) / 2, (z[1] + a[1]) / 2])}`; } d += ` Q ${pp(a)} ${pp(m)}`; });
  return <g>
    <path d={d + ' Z'} fill={G} stroke={K} strokeWidth={4 * q} strokeLinejoin="round" />
    {/* Gabelspuren durch die Soße, daran erkennt man: hier wurde gegessen */}
    {k > 0.6 && [0, 1, 2, 3].map((i) => <path key={i} d={`M ${n1(-r * 0.36 + i * r * 0.03)} ${n1(r * (0.2 - i * 0.085))} C ${n1(-r * 0.1)} ${n1(r * (0.02 - i * 0.085))} ${n1(r * 0.2)} ${n1(r * (0.34 - i * 0.085))} ${n1(r * 0.52)} ${n1(r * (0.12 - i * 0.085))}`} stroke={P} strokeWidth={8 * q} strokeLinecap="round" fill="none" />)}
    {Array.from({length: 8}, (_, i) => i).filter((i) => p > 0.4 + i * 0.06).map((i) => { const w = 2.4 + i * 1.7, m = r * (0.6 + 0.12 * random(seed + 'c' + i)), s = r * (0.022 + 0.026 * random(seed + 'd' + i)), x = m * Math.cos(w), y = m * Math.sin(w);
      return <path key={i} d={poly([x - s, y + s * 0.5], [x - s * 0.4, y - s * 0.8], [x + s * 0.8, y - s * 0.6], [x + s, y + s * 0.5], [x, y + s])} fill={i % 3 ? K : P} stroke={K} strokeWidth={2.6 * q} strokeLinejoin="round" />; })}
  </g>;
};

export type TellerProps = {x?: number; y?: number; b?: number; ansicht?: 'seite' | 'vorn'; text?: string; textHinten?: string; drehung?: number; schmutz?: number; neige?: number; offen?: number; seed?: string};
export const TellerG: React.FC<TellerProps> = ({x = 0, y = 0, b = 230, ansicht = 'seite', text, textHinten, drehung = 0, schmutz = 0, neige = 0, offen = 0.05, seed = 'te'}) => (
  <g transform={`translate(${n1(x)} ${n1(y)}) rotate(${neige.toFixed(2)})`}>
    {ansicht === 'vorn' ? <Vorn b={b} drehung={drehung} text={text} textHinten={textHinten} schmutz={schmutz} seed={seed} />
      : <g transform={`translate(0 ${n1((TELLER_DICKE * b) / 2)})`}><Seite b={b} hoehe={(TELLER_DICKE + offen) * b} offen={offen} oben schmutz={schmutz} seed={seed} /></g>}
  </g>
);

const wurf = (t: number) => (t <= 0 || t >= 1 ? 0 : 4 * t * (1 - t));
// Sprunghöhe je Teller in Einheiten von b, k = Platz von oben (0 = oberster). Wer oben liegt, kann nie tiefer springen als der darunter.
const HUPF = [0.3, 0.17, 0.055, 0.035, 0.022, 0.012];
export const tellerHupf = (huepf: number, n: number, b: number, staerke = 1) => {
  const aus: number[] = [];
  for (let i = 0; i < n; i++) {
    const k = n - 1 - i, h = (HUPF[k] ?? 0) * b * staerke, ab = 0.05 * Math.min(k, 4), lang = 0.62 - 0.07 * Math.min(k, 4);
    const eigen = h * wurf(seg(huepf, ab, ab + lang)) + h * 0.16 * wurf(seg(huepf, ab + lang, Math.min(1, ab + lang + 0.24)));
    aus.push(Math.max(eigen, i ? aus[i - 1] : 0));
  }
  return aus;
};
export const TellerStapelG: React.FC<{x?: number; y?: number; b?: number; anzahl?: number; huepf?: number; staerke?: number; kreisel?: number; schmutz?: number; faehnchen?: string; faehnchenP?: number; schatten?: boolean; seed?: string}> =
  ({x = 0, y = 0, b = 230, anzahl = 8, huepf = 0, staerke = 1, kreisel = 0, schmutz = 0, faehnchen, faehnchenP = 1, schatten = true, seed = 'st'}) => {
    const d = TELLER_DICKE * b, hub = tellerHupf(huepf, anzahl, b, staerke), q = Math.pow(b / 230, 0.45);
    // Auskreiseln: Ausschlag fällt, Takt wird schneller (wie eine Münze auf dem Tisch)
    const kz = kreisel > 0 && kreisel < 1 ? 7 * Math.pow(1 - kreisel, 1.3) : 0, kw = 2 * Math.PI * (1.6 * kreisel + 4.2 * kreisel * kreisel);
    const oy = -stapelOben(anzahl, b) - (hub[anzahl - 1] ?? 0);
    return (
      <g transform={`translate(${n1(x)} ${n1(y)})`}>
        {schatten && anzahl > 0 && <>
          <Feder box={[b * 0.05, -0.012 * b, b * 0.62, 0.075 * b]} clip={ell(b * 0.24, 0.018 * b, b * 0.4, 0.034 * b)} winkel={160} abstand={5 * q} w={2.6 * q} seed={seed + 'sch'} />
          <path d={ell(b * 0.015, -0.004 * b, b * 0.3, 0.02 * b)} fill={K} />
        </>}
        {Array.from({length: anzahl}, (_, i) => {
          const k = anzahl - 1 - i, luft = hub[i] - (i ? hub[i - 1] : 0), dx = i ? (random(seed + 'dx' + i) - 0.5) * 0.022 * b : 0;
          const kipp = (k === 0 ? -0.55 : k === 1 ? 0.5 : 0) * (luft / (0.13 * b)) * 9 + (k === 0 ? kz * Math.cos(kw) : 0);
          const hoch = k === 0 ? Math.abs(Math.sin((kz * Math.PI) / 180)) * b * 0.24 : 0;
          const sp = cl(schmutz * (1 + 0.12 * (anzahl - 1)) - 0.12 * k); // von oben nach unten
          return <g key={i} transform={`translate(${n1(dx)} ${n1(-i * d - hub[i] - hoch + (i ? NEST * b : 0))}) rotate(${kipp.toFixed(2)})`}>
            <Seite b={b} hoehe={d + (i ? NEST * b : 0)} offen={0.024} oben={k === 0 || luft > 3 || (k === 1 && kz > 0)} schmutz={sp} seed={seed + i} /></g>;
        })}
        {faehnchen && faehnchenP > 0 && <Faehnchen y={oy + 0.02 * b} text={faehnchen} p={faehnchenP} />}
      </g>
    );
  };
// Fähnchen: Holzspieß steckt im obersten Teller, Schriftmitte 90 über dem Stapel. p 0..1: Spieß wächst, dann rollt das Tuch nach rechts aus
const Faehnchen: React.FC<{y: number; text: string; p: number}> = ({y, text, p}) => {
  const st = weich(seg(p, 0, 0.45)), tu = weich(seg(p, 0.35, 1)), id = useUid('fa'), w = 44 + text.length * 34, h = 80, o = y - 130 * st;
  const tuch = `M 0 ${n1(o + 2)} C ${n1(w * 0.3)} ${n1(o - 10)} ${n1(w * 0.6)} ${n1(o + 12)} ${n1(w)} ${n1(o)} L ${n1(w - 20)} ${n1(o + h / 2)} L ${n1(w)} ${n1(o + h)} C ${n1(w * 0.6)} ${n1(o + h + 12)} ${n1(w * 0.3)} ${n1(o + h - 10)} 0 ${n1(o + h + 2)} Z`;
  const x0 = -w * 0.42;
  return <g transform={`translate(${n1(x0)} 0)`}>
    <path d={ell(3, y, 13, 4)} fill={K} />
    {tu > 0 && <g><clipPath id={id}><rect x={-10} y={o - 30} width={n1((w + 20) * tu)} height={h + 60} /></clipPath><g clipPath={`url(#${id})`}><Fl d={tuch} s={6} /><Txt x={w * 0.46} y={o + h / 2 + 2} size={56}>{text}</Txt></g></g>}
    <path d={rr(-5, o - 10, 10, Math.max(12, y - o + 10), 4)} fill={P} stroke={K} strokeWidth={4} />
  </g>;
};

// =====================================================================================================
// 2. KÜCHE. Weltkoordinaten = Bild von Frame 0. Gezeichnet x -420 bis 1500, y -320 bis 2240, also auch für S4, T5 und die Türöffnung in S6.
// =====================================================================================================
export const KUECHE = {
  du: {x: 330, y: 760}, stapel: {x: 640, y: 1134, b: 230, n: 7}, tuer: {x: 740, y: 590, w: 240, h: 530},
  andere: {x: 860, s: 0.34}, theke: 1120, vorderkante: 1176,
};
const X0 = -420, X1 = 1500, Y0 = -320, Y1 = 2240;
type KuecheProps = {ebene?: 'hinten' | 'vorne' | 'alle'; inTuer?: React.ReactNode; kante?: number; unten?: number; kanteStrich?: number; zeichnen?: number; tassen?: boolean; becken?: boolean}; // tassen, becken: false lässt Tassen und Wasserhahn weg (Cutter)
const Kante: React.FC<{unten: number; strich: number; id: string; linie: boolean; deckt?: boolean; children: React.ReactNode}> = ({unten, strich, id, linie, deckt, children}) => {
  const p = useZug(0);
  return <g>
    <clipPath id={id}><rect x={X0} y={Y0} width={X1 - X0} height={n1(Math.max(0, unten - Y0))} /></clipPath>
    <g clipPath={`url(#${id})`}>{children}</g>
    {/* Papier unter der Kante deckt auch Figuren ab, die tiefer reichen */}
    {linie && deckt && unten < Y1 && <rect x={X0} y={n1(unten)} width={X1 - X0} height={n1(Y1 - unten)} fill={P} />}
    {linie && strich > 0 && unten < Y1 && <path d={li(X0, unten, mix(X0, X1, p), unten)} stroke={K} strokeWidth={strich} />}
  </g>;
};
const FL = {b: 116, h: 60, oben: 640}; // Fliesen im halben Verband
const Fliesen: React.FC = React.memo(() => {
  const reihen: React.ReactNode[] = [];
  const frei = KUECHE.tuer.x - 26; // endet an der Türbekleidung
  for (let i = 0, y = FL.oben; y < 1130; y += FL.h, i++) {
    let f = '';
    for (let x = X0 + (i % 2 ? FL.b / 2 : 0); x < frei; x += FL.b) f += li(x, y, x, y + FL.h) + ' ';
    reihen.push(<React.Fragment key={i}><Gl d={li(X0, y, frei, y)} w={i ? 2.2 : 3.5} c={G} o={i ? 0.6 : 1} ab={0.05 + 0.07 * i} /><Gl d={f} w={2.2} c={G} o={0.6} ab={0.12 + 0.07 * i} /></React.Fragment>);
  }
  // Glanz auf wenigen Fliesen, weit weg von Strichliste und Gesicht
  const glanz = [[-60, 1], [40, 3], [520, 6], [660, 0]].map(([x, i]) => { const y = FL.oben + i * FL.h; return `M ${x + 14} ${y + 34} L ${x + 32} ${y + 14} M ${x + 26} ${y + 38} L ${x + 40} ${y + 22}`; }).join(' ');
  return <g>{reihen}<Gl d={glanz} w={2.4} c={G} ab={0.7} /></g>;
});
const Tasse: React.FC<{x: number; y: number; m: number}> = ({x, y, m}) => (
  <g transform={`translate(${x} ${y})`}>
    <Gl d="M 0 -14 C 10 -14 10 0 0 0" w={3.5} c={G} ab={0.6} />
    <g transform="rotate(12)">
      <Gl d="M -30 16 C -48 16 -48 46 -28 46" w={4} c={G} ab={0.6} />
      <Fl d={rr(-28, 4, 54, 56, 8)} s={4} c={G} ab={0.6} />
      {m === 0 && <Gl d={li(-26, 24, 24, 24) + ' ' + li(-26, 34, 24, 34)} w={3} c={G} ab={0.7} />}
      <Wisch x={-30} w={60} ab={0.8}>{m === 1 && [[-14, 20], [2, 34], [14, 18], [-12, 44], [14, 48]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={4} fill={G} />)}
      {m === 2 && <path d="M -2 46 C -20 32 -16 18 -2 27 C 12 18 16 32 -2 46 Z" fill="none" stroke={G} strokeWidth={3.5} strokeLinejoin="round" />}</Wisch>
    </g>
  </g>
);
const Moebel: React.FC<{tassen?: boolean}> = React.memo(({tassen = true}) => (
    <g>
      {/* Hängeschränke: Unterkante y 250, Griffe, Schattenfuge, daran drei Tassen */}
      <Fl d={re(X0, Y0, 706 - X0, 250 - Y0)} s={4} c={G} ab={0.1} />
      {[-190, 34, 258, 482].map((x, i) => <React.Fragment key={x}>
        <Gl d={li(x, Y0, x, 236)} w={4} c={G} ab={0.2} />
        <Gl d={`M ${x + 24} ${Y0} L ${x + 24} 212 L ${x + 200} 212 L ${x + 200} ${Y0}`} w={2.5} c={G} ab={0.3} />
        <Gl d={i % 2 ? li(x + 14, 130, x + 14, 190) : li(x + 210, 130, x + 210, 190)} w={7} c={G} ab={0.4} />
      </React.Fragment>)}
      <Gl d={li(X0, 236, 706, 236)} w={3} c={G} ab={0.2} />
      <Wisch x={X0} w={706 - X0}><Feder box={[X0, 252, 702 - X0, 14]} winkel={118} abstand={9} w={2.4} c={G} seed="ks" /></Wisch>
      {tassen && <><Tasse x={518} y={272} m={0} /><Tasse x={600} y={272} m={1} /><Tasse x={676} y={272} m={2} /></>}
      {/* Kühlschrank rechts neben der Tür mit Zettel und Magnet */}
      <Fl d={rr(1040, 440, 420, 900, 20)} s={4} c={G} ab={0.3} />
      <Gl d={li(1040, 664, 1460, 664) + ' ' + li(1040, 676, 1460, 676)} w={3} c={G} ab={0.4} />
      <Fl d={rr(1060, 560, 13, 84, 6)} s={3.5} c={G} ab={0.45} /><Fl d={rr(1060, 700, 13, 130, 6)} s={3.5} c={G} ab={0.45} />
      <g transform="rotate(-4 1140 780)"><Fl d={re(1096, 730, 90, 112)} s={3.5} c={G} ab={0.5} /><Gl d="M 1110 764 h 60 M 1110 784 h 48 M 1110 804 h 56" w={3} c={G} ab={0.6} /><Wisch x={1120} w={40}><circle cx={1140} cy={734} r={9} fill={G} /></Wisch></g>
    </g>
));
const KuecheHinten: React.FC<{inTuer?: React.ReactNode; tassen?: boolean}> = ({inTuer, tassen}) => {
  const id = useUid('kt'), t = KUECHE.tuer, tr = t.x + t.w;
  return (
    <g>
      <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill={P} />
      <Fliesen />
      <Moebel tassen={tassen} />
      {/* Türöffnung: Flur dahinter, rechts die Laibung (Kamera steht links davon) */}
      <path d={re(t.x, t.y, t.w, 760)} fill={P} />
      <clipPath id={id}><path d={re(t.x, t.y, t.w, t.h + 60)} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <Wisch x={t.x} w={t.w}><Feder box={[t.x, t.y, t.w, 424]} winkel={62} abstand={17} w={2} c={G} seed="kf" /></Wisch>
        <Gl d={li(t.x, 1014, tr, 1014) + ' ' + li(t.x, 1030, tr, 1030)} w={3} c={G} ab={0.6} />
        <Gl d={li(790, 1030, 762, 1120) + ' ' + li(860, 1030, 856, 1120) + ' ' + li(930, 1030, 950, 1120)} w={2.4} c={G} ab={0.7} />
        {inTuer}
      </g>
      {/* Bekleidung links, oben, rechts */}
      <Fl d={poly([t.x - 26, t.y - 26], [tr + 26, t.y - 26], [tr + 26, 1300], [tr, 1300], [tr, t.y], [t.x, t.y], [t.x, 1300], [t.x - 26, 1300])} s={4} c={G} ab={0.25} />
      <Gl d={`M ${t.x - 13} 1300 L ${t.x - 13} ${t.y - 13} L ${tr + 13} ${t.y - 13} L ${tr + 13} 1300`} w={2.2} c={G} ab={0.35} />
      <Wisch x={tr} w={30}><Feder box={[tr + 27, t.y - 20, 12, 560]} winkel={62} abstand={9} w={2.2} c={G} seed="kl" /></Wisch>
    </g>
  );
};
// Theke: Platte in Aufsicht (y 1120 bis 1176), Vorderkante mit Schatten, Front mit Schranktüren bis unten, Hahn links, Geschirrtuch rechts
const KuecheVorne: React.FC<{becken?: boolean}> = React.memo(({becken = true}) => {
  const o = KUECHE.theke, v = KUECHE.vorderkante;
  const hahn = `M 62 1136 L 62 962 C 62 900 142 900 142 962 L 142 984`;
  return (
    <g>
      <path d={re(X0, o, X1 - X0, Y1 - o)} fill={P} />
      {/* Fronten zuerst, die Platte liegt darüber */}
      {[-300, 40, 380, 720, 1060].map((x, i) => <React.Fragment key={x}>
        <L d={rr(x + 8, 1252, 324, 720, 6)} s={5} ab={0.3 + 0.05 * i} />
        <Gl d={rr(x + 44, 1292, 252, 640, 4)} w={3} c={G} ab={0.4 + 0.05 * i} />
        <Fl d={i % 2 ? rr(x + 282, 1330, 16, 96, 8) : rr(x + 42, 1330, 16, 96, 8)} s={4} ab={0.5} />
      </React.Fragment>)}
      <Gl d={li(X0, 2010, X1, 2010)} w={5} ab={0.5} />
      <Wisch x={X0} w={X1 - X0}><Feder box={[X0, 2012, X1 - X0, 60]} winkel={118} abstand={10} w={2.6} seed="so" /></Wisch>
      <path d={re(X0, o, X1 - X0, v - o + 32)} fill={P} />
      <L d={li(X0, o, X1, o)} s={6} seed="th1" ab={0.05} />
      <Gl d="M -260 1150 H -60 M 214 1142 H 372 M 250 1156 H 330 M 1010 1148 H 1240" w={2.4} c={G} ab={0.5} />
      <L d={li(X0, v, X1, v)} s={6} seed="th2" ab={0.1} />
      <L d={li(X0, v + 32, X1, v + 32)} s={5} seed="th3" ab={0.15} />
      <Wisch x={X0} w={X1 - X0}><Feder box={[X0, v + 36, X1 - X0, 24]} winkel={118} abstand={9} w={2.8} locker={0.25} seed="thk" /></Wisch>
      {becken && <g transform="translate(-22 0)">
      {/* Becken und Schwanenhals */}
      <Gl d="M 20 1158 C 60 1146 150 1146 196 1158" w={3.5} ab={0.5} />
      <Gl d={hahn} w={25} ab={0.3} />
      <Wisch x={30} w={140} ab={0.45}><path d={hahn} fill="none" stroke={P} strokeWidth={15} strokeLinecap="round" /></Wisch>
      <Gl d="M 67 1112 L 67 964 C 69 926 110 914 130 936" w={2.6} c={G} ab={0.7} />
      <Fl d={rr(127, 978, 30, 14, 4)} s={4} ab={0.5} />
      <Fl d={rr(40, 1124, 46, 16, 5)} s={5} ab={0.4} />
      <Fl d={poly([78, 1040], [112, 1022], [118, 1034], [82, 1056])} s={4} ab={0.5} />
      </g>}
      {/* Geschirrtuch über der Kante */}
      <g>
        <Fl d="M 846 1166 C 880 1160 930 1160 962 1166 L 968 1330 C 940 1340 920 1326 900 1336 C 880 1344 862 1330 842 1336 Z" s={5} seed="gt" ab={0.4} />
        <Gl d="M 845 1296 C 870 1302 940 1300 967 1294 M 845 1310 C 870 1316 940 1314 967 1308" w={4} c={G} ab={0.6} />
        <Gl d="M 872 1180 C 868 1220 876 1250 870 1284 M 932 1180 C 938 1224 930 1250 936 1280" w={2.6} c={G} ab={0.6} />
        <Wisch x={900} w={70} ab={0.6}><Feder box={[942, 1170, 24, 120]} winkel={80} abstand={6} w={2.2} seed="gts" /></Wisch>
      </g>
    </g>
  );
});
export const KuecheTellerG: React.FC<KuecheProps> = ({ebene = 'alle', inTuer, kante, unten = kante ?? 1236, kanteStrich = 6, zeichnen = 1, tassen = true, becken = true}) => {
  const a = useUid('ka'), b = useUid('kb');
  return (
    <Zug.Provider value={zeichnen}>
      {ebene !== 'vorne' && <Kante id={a} unten={unten} strich={kanteStrich} linie={false}><KuecheHinten inTuer={inTuer} tassen={tassen} /></Kante>}
      {ebene !== 'hinten' && <Kante id={b} unten={unten} strich={kanteStrich} linie deckt><KuecheVorne becken={becken} /></Kante>}
    </Zug.Provider>
  );
};
// Unterkante des Bildes in Weltkoordinaten, wenn die Kamera Welt-y zy auf Bild-y by legt (Zoom z)
export const kanteWelt = (bildY: number, zy: number, by: number, z: number) => zy + (bildY - by) / z;
export const KuecheTeller: React.FC<KuecheProps> = (p) => <Voll><KuecheTellerG {...p} /></Voll>;

// =====================================================================================================
// 3. FLUR (S6) und WANDSTÜCK (T5). Gleiche Zeichenfläche wie die Küche, Boden ab y 1010.
// =====================================================================================================
export const FLUR_TUER = {x: 730, y: 725, w: 260, h: 570}; // Mitte und Maß, passt direkt als `o` in ZoomDurch und InOeffnung
const Jacke: React.FC<{x: number; art: 0 | 1}> = ({x, art}) => (
  <g transform={`translate(${x} 0)`}>
    {/* Ärmel hinter dem Körper */}
    <Fl d={`M -50 566 C -76 600 -84 700 -92 806 C -84 816 -66 816 -58 808 L -42 640 Z`} s={4} c={G} />
    <Fl d={`M 50 566 C 76 600 86 700 90 800 C 82 812 66 812 58 804 L 42 640 Z`} s={4} c={G} />
    <Fl d={`M -22 532 C -44 540 -58 556 -60 586 C -58 680 -66 780 ${art ? '-70 900 C -30 912 30 912 70 900' : '-64 850 C -30 860 30 860 64 850'} C 66 780 58 680 60 586 C 58 556 44 540 22 532 C 12 548 -12 548 -22 532 Z`} s={5} c={G} />
    {art === 0 ? <>
      <Fl d="M -30 536 C -34 566 -20 598 0 602 C 20 598 34 566 30 536 C 16 526 -16 526 -30 536 Z" s={4} c={G} />
      <Gl d="M 0 602 L 0 852 M -62 826 C -30 836 30 836 62 826 M -44 730 L -24 770 M 44 730 L 24 770 M -9 602 v 30 M 9 602 v 24" w={3} c={G} />
    </> : <>
      <Gl d="M -22 532 L -6 590 L -26 600 L 0 670 L 26 600 L 6 590 L 22 532 M 0 670 L 0 906 M -52 780 h 32 v 12 h -32 M 52 780 h -32 v 12 h 32" w={3} c={G} />
      {[700, 750, 830].map((y) => <circle key={y} cx={9} cy={y} r={5} fill={G} />)}
      <Feder box={[-70, 540, 140, 370]} winkel={62} abstand={13} w={2.2} c={G} clip="M 18 600 L 62 580 C 58 680 66 780 70 900 C 50 908 30 910 18 910 Z" seed="jk" />
    </>}
    {/* Aufhänger und Haken */}
    <Gl d="M -10 536 C -8 516 8 516 10 536" w={3.5} c={G} />
    <Gl d="M 0 498 C 0 520 -14 526 -16 512" w={7} c={G} />
  </g>
);
export const FlurG: React.FC<{inTuer?: React.ReactNode; kante?: number; unten?: number; kanteStrich?: number; jacken?: boolean}> = ({inTuer, kante, unten = kante ?? 1236, kanteStrich = 6, jacken = true}) => {
  const id = useUid('fl'), c = useUid('ft'), t = FLUR_TUER, l = t.x - t.w / 2, r = t.x + t.w / 2, o = t.y - t.h / 2, u = t.y + t.h / 2;
  return (
    <Kante id={id} unten={unten} strich={kanteStrich} linie>
      <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill={P} />
      {/* Boden: Dielen laufen auf den Fluchtpunkt (560, 640) zu */}
      <Gl d={[-900, -560, -260, 20, 270, 500, 730, 980, 1260, 1580, 1960].map((x) => { const f = (u - 640) / (1300 - 640); return li(560 + (x - 560) * f, u, x, 1300); }).join(' ')} w={3} c={G} />
      <Gl d="M 120 1100 h 74 M 900 1130 h 90 M 330 1190 h 96 M 610 1200 h 70" w={2.4} c={G} />
      <Gl d={li(X0, 966, l - 30, 966) + ' ' + li(r + 30, 966, X1, 966)} w={3} c={G} />
      <Gl d={li(X0, u, l - 30, u) + ' ' + li(r + 30, u, X1, u)} w={4} c={G} />
      {/* Bild an der Wand */}
      <g transform="rotate(-2.5 130 340)"><Fl d={re(56, 282, 148, 116)} s={4} c={G} /><Gl d="M 70 296 h 120 v 88 h -120 Z M 70 366 C 100 336 116 340 134 358 C 150 334 168 340 190 356" w={2.6} c={G} /><circle cx={162} cy={316} r={8} fill="none" stroke={G} strokeWidth={2.6} /></g>
      {/* Lichtschalter */}
      <Fl d={rr(r + 52, 700, 34, 48, 6)} s={3.5} c={G} /><Gl d={li(r + 60, 724, r + 78, 724)} w={3} c={G} />
      {/* Hakenleiste mit zwei Jacken */}
      {jacken && <g transform="translate(978 460) scale(0.8) translate(0 -498)">
        <Fl d={rr(-66, 486, 330, 26, 4)} s={5} c={G} />
        <Jacke x={118} art={1} /><Jacke x={0} art={0} />
      </g>}
      {/* Türöffnung */}
      <path d={re(l, o, t.w, t.h)} fill={P} />
      <clipPath id={c}><path d={re(l, o, t.w, t.h)} /></clipPath>
      <g clipPath={`url(#${c})`}>{inTuer}</g>
      <Fl d={poly([l - 30, o - 30], [r + 30, o - 30], [r + 30, u], [r, u], [r, o], [l, o], [l, u], [l - 30, u])} s={5} />
      <Gl d={`M ${l - 15} ${u} L ${l - 15} ${o - 15} L ${r + 15} ${o - 15} L ${r + 15} ${u}`} w={2.6} c={G} />
      <Feder box={[r + 31, o - 26, 12, t.h + 24]} winkel={62} abstand={9} w={2.4} c={G} seed="fts" />
      {/* Fußmatte auf der Schwelle */}
      <Fl d={poly([l + 6, u + 14], [r - 6, u + 14], [r + 14, u + 62], [l - 22, u + 62])} s={4} c={G} />
      <Gl d={li(l + 6, u + 26, r - 4, u + 26) + ' ' + li(l - 6, u + 50, r + 6, u + 50)} w={2.6} c={G} />
    </Kante>
  );
};
export const Flur: React.FC<React.ComponentProps<typeof FlurG>> = (p) => <Voll><FlurG {...p} /></Voll>;

// Wand im Schnitt, fährt in T5 von rechts nach links dicht vorbei: <Vorbeifahrt richtung={-1} breite={WAND_BREITE} naht={WAND_NAHT} gegenstand={<WandStueck />}>
export const WAND_BREITE = 620, WAND_NAHT = 310;
export const WandStueck: React.FC<{unten?: number}> = ({unten = 1236}) => {
  const w = WAND_BREITE;
  return (
    <svg width={w} height={1920} viewBox={`0 0 ${w} 1920`} style={{position: 'absolute', left: 0, top: 0}}>
      <rect width={w} height={1920} fill={P} />
      {/* Küchenseite: Türbekleidung mit Profil */}
      <Gl d={`M 44 -20 V ${unten} M 62 -20 V ${unten}`} w={5} c={G} />
      <Feder box={[84, -10, 32, unten + 20]} winkel={62} abstand={15} w={3.4} c={G} seed="w1" />
      {/* Schnittfläche: weit gesetzte Schraffur, ungleichmäßig, damit sie in der Fahrt nicht flimmert */}
      <path d={re(118, -20, 384, unten + 20)} fill={P} />
      <Feder box={[118, -20, 384, unten + 20]} winkel={125} abstand={34} w={6} seed="w2" />
      <Gl d={`M 118 -20 V ${unten} M 502 -20 V ${unten}`} w={11} />
      {/* Flurseite: Bekleidung */}
      <Gl d={`M 558 -20 V ${unten} M 578 -20 V ${unten}`} w={5} c={G} />
      <Gl d={`M 4 -20 V ${unten} M ${w - 4} -20 V ${unten}`} w={8} />
      {unten < 1920 && <><rect y={unten} width={w} height={1920 - unten} fill={P} /><path d={li(0, unten, w, unten)} stroke={K} strokeWidth={6} /></>}
    </svg>
  );
};

// =====================================================================================================
// 4. TRENNWAND WIRD SCHRANK (S3). Zwölf Teller zu 300 breit passen hinein, der dreizehnte und vierzehnte heben den Deckel.
// =====================================================================================================
export const SCHRANK = {x: 490, boden: 1150, innen: 330, hoch: 408, oben: 742, teller: 300, stufe: 34, hub: 68};
export const SchrankWand: React.FC<{spalt?: number; deckel?: number; schild?: string; schildAuf?: number; schief?: number; zeichnen?: number; ebene?: 'hinten' | 'vorne' | 'alle'}> =
  ({spalt = 0, deckel = 0, schild, schildAuf = 1, schief = 0, zeichnen = 1, ebene = 'alle'}) => {
    const {x, boden} = SCHRANK, w = 18, u = cl(spalt);
    const d = (SCHRANK.innen / 2) * weich(seg(u, 0.12, 0.85)), oben = mix(540, SCHRANK.oben, weich(seg(u, 0.1, 0.95)));
    const fuss = 1 - weich(seg(u, 0, 0.3)), klapp = weich(seg(u, 0.25, 0.8));
    const h = mix(120, 70, weich(u)), dreh = Math.max(0.05, Math.abs(Math.cos(Math.PI * klapp))) * schildAuf;
    const text = schild ?? (klapp < 0.5 ? 'WIE VIEL?' : 'ZU TUN'), gr = schild ? mix(72, 52, u) : klapp < 0.5 ? 72 : 60;
    const yb = oben - SCHRANK.hub * deckel, xs = x - 190, H = boden - oben;
    const innen = d > 24;
    return (
      <Zug.Provider value={zeichnen}>
        {ebene !== 'vorne' && <g>
          {fuss > 0.02 && <><Fl d={poly([x - 70 * fuss, boden], [x - 18, boden - 26 * fuss], [x + 18, boden - 26 * fuss], [x + 70 * fuss, boden])} s={5} /></>}
          {innen && <>
            {/* Innenraum: Rückwand zurückgesetzt und schraffiert, Seiten mit zwölf Kerben, eine je Teller */}
            <Wisch x={x - d} w={2 * d} ab={0.3}>
              <path d={re(x - d, oben, 2 * d, H)} fill={P} />
              <Feder box={[x - d + 16, oben + 16, 2 * d - 32, H - 16]} winkel={62} abstand={11} w={2.2} c={G} seed="sr" />
            </Wisch>
            <Gl d={`M ${n1(x - d)} ${n1(oben)} L ${n1(x - d + 16)} ${n1(oben + 16)} L ${n1(x + d - 16)} ${n1(oben + 16)} L ${n1(x + d)} ${n1(oben)} M ${n1(x - d + 16)} ${n1(oben + 16)} V ${boden} M ${n1(x + d - 16)} ${n1(oben + 16)} V ${boden}`} w={3} ab={0.4} />
            <Gl d={Array.from({length: 11}, (_, i) => { const y = boden - (H / 12) * (i + 1); return li(x - d, y, x - d + 13, y) + ' ' + li(x + d - 13, y, x + d, y); }).join(' ')} w={3.5} ab={0.5} />
          </>}
          {u <= 0.02 ? <Fl d={re(x - w, oben, 2 * w, H)} s={6} seed="br" />
            : [-1, 1].map((s) => <Fl key={s} d={re(s < 0 ? x - d - w : x + d, oben, w, H)} s={6} seed={'br' + s} ab={0.1} />)}
          {/* Maserung */}
          {[-1, 1].map((s) => <Gl key={s} d={`M ${n1(x + s * (d + 9))} ${n1(oben + 40)} V ${n1(oben + H * 0.42)} M ${n1(x + s * (d + 10))} ${n1(oben + H * 0.55)} V ${n1(boden - 40)}`} w={2.4} c={G} ab={0.3} />)}
          <Wisch x={x + d + w} w={90}><Feder box={[x + d + w, boden - 6, 90, 16]} clip={poly([x + d + w, boden], [x + d + w + 60, boden], [x + d + w + 88, boden + 9], [x + d + w, boden + 9])} winkel={165} abstand={5} w={2.4} seed="sw" /></Wisch>
        </g>}
        {ebene !== 'hinten' && schildAuf > 0.02 && <g transform={`rotate(${schief.toFixed(2)} ${schief < 0 ? x + 150 : x - 150} ${n1(yb)}) translate(0 ${n1(yb)}) scale(1 ${dreh.toFixed(4)}) translate(0 ${n1(-h)})`}>
          <Wisch x={xs - 6} w={392} ab={0.2}>
            <path d={rr(xs, 0, 380, h, 8)} fill={P} />
            <Feder box={[xs, h - 13, 380, 13]} winkel={118} abstand={8} w={2.6} seed="de" />
            <Txt x={x} y={h / 2 - 3} size={gr}>{text}</Txt>
          </Wisch>
          <L d={rr(xs, 0, 380, h, 8)} s={7} seed="dk" ab={0.05} />
          {[[xs + 18, 18], [xs + 362, 18]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={4.5} fill={zeichnen > 0.6 ? K : 'none'} />)}
        </g>}
      </Zug.Provider>
    );
  };

// =====================================================================================================
// 5. TITELBILD, Machart wie CoverAuto
// =====================================================================================================
export const CoverTeller: React.FC = () => {
  const zeile: React.CSSProperties = {fontFamily: F.sans, fontWeight: 800, fontSize: 151, lineHeight: 1.05, letterSpacing: -7, color: K, textAlign: 'center', whiteSpace: 'nowrap'};
  const cx = 540, cy = 1262; // Aufschlagpunkt
  // Schlagkeile: innen spitz, außen breit, wie von der Aufschlagstelle weggeschleudert. Rechts und links nicht gleich
  const schlag = ([[-178, 296, 126, 26], [-163, 318, 104, 19], [168, 300, 112, 21], [-2, 300, 122, 26], [-19, 322, 108, 20], [12, 300, 104, 20], [-146, 372, 92, 18], [-37, 356, 96, 18]] as number[][]).map(([w, r0, l, b], i) => {
    const k = (w * Math.PI) / 180, c = Math.cos(k), n = Math.sin(k), p = (r: number, q: number): Pt => [cx + r * c - q * n, cy + r * n * 0.86 + q * c];
    const z = r0 + l, j = 1 + 0.2 * (random('ck' + i) - 0.5);
    return `M ${pp(p(r0, 0))} Q ${pp(p(r0 + l * 0.6, b * 0.28 * j))} ${pp(p(z, b * 0.5 * j))} Q ${pp(p(z + b * 0.5, 0))} ${pp(p(z, -b * 0.5))} Q ${pp(p(r0 + l * 0.6, -b * 0.22))} ${pp(p(r0, 0))} Z`;
  });
  return (
    <AbsoluteFill style={{background: P}}>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 330, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 10, color: G}}>PSYCHO-FALLE #10</div>
      <div style={{position: 'absolute', left: 40, width: 1000, top: 410}}>
        <div style={{...zeile, color: R, marginBottom: 26}}>DU</div>
        <div style={zeile}>KLAPPERST</div>
        <div style={zeile}>EXTRA LAUT.</div>
      </div>
      <Voll>
        <Ink d="M 424 580 C 480 572 580 570 664 566" size={20} color={R} seed="cva" />
        <TellerStapelG x={cx} y={1572} b={500} anzahl={5} seed="co" />
        <TellerG x={cx + 22} y={1222} b={500} neige={7} offen={0.06} seed="c1" />
        <TellerG x={cx - 26} y={1096} b={500} neige={-13} offen={0.08} seed="c2" />
        {schlag.map((d, i) => <path key={i} d={d} fill={K} />)}
        {/* abgesprungener Splitter samt Kerbe-Schwung */}
        <Fl d={poly([806, 1010], [842, 990], [850, 1022], [822, 1034])} s={6} />
        <Gl d="M 256 1048 C 262 1020 276 998 298 982 M 226 1036 C 234 1000 254 970 284 950" w={8} />
      </Voll>
    </AbsoluteFill>
  );
};
