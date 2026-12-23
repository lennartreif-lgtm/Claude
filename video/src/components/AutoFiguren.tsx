import React from 'react';
import {getLength, getPointAtLength} from '@remotion/paths';
import {noise2D} from '@remotion/noise';

// =====================================================================================================
// FIGUREN FÜR PAKET 36 "ICH BIN EIN GUTER AUTOFAHRER" (Zeichner, 23.12.2026). CI 2.0 "Tusche auf Papier".
//   Fahrer          "du" am Lenkrad im Halbprofil, Blick zwischen Straße und Handy
//   HaendeAmSteuer  Ich-Sicht: linke Hand am Lenkrad, rechte tippt auf dem Handy
//   Unfallfahrer    im Krankenbett, Arm in der Schlinge, stolz
// Alle Komponenten sind <g>-Gruppen und gehören in ein <svg>. Auto, Straße und Bett kommen aus AutoWelt.tsx.
// =====================================================================================================
const PAP = '#F3EEE4', TU = '#1B1916', GR = '#8E877C', ROT = '#C8372D';
type Pt = [number, number];
const n1 = (v: number) => (Math.round(v * 10) / 10).toString();
const P = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const nrm = (a: Pt): Pt => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const perp = (a: Pt): Pt => [-a[1], a[0]];
const c01 = (t: number) => Math.max(0, Math.min(1, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixP = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const smooth = (t: number) => { const u = c01(t); return u * u * (3 - 2 * u); };
const deg = (v: Pt) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
const dreh = (p: Pt, d: number, c: Pt = [0, 0]): Pt => {
  const a = (d * Math.PI) / 180, q = sub(p, c);
  return [c[0] + q[0] * Math.cos(a) - q[1] * Math.sin(a), c[1] + q[0] * Math.sin(a) + q[1] * Math.cos(a)];
};
const atem = (f: number, periode = 4.2, versatz = 0) => Math.sin(((f / 30 + versatz) * 2 * Math.PI) / periode);
const blinzeln = (f: number, versatz = 0) => { const k = (((f + versatz) % 104) + 104) % 104; return k < 6 ? Math.sin((Math.PI * k) / 6) : 0; };

// ---------- Werkzeug ----------
// Weiche Kurve durch Punkte (Catmull-Rom als Bézier). span < 1 zieht die Kurve straffer.
const K = (pts: Pt[], zu = false, span = 1) => {
  const n = pts.length;
  const g = (i: number) => (zu ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${P(pts[0])}`;
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    d += ` C ${P(add(b, mul(sub(c, a), span / 6)))} ${P(sub(c, mul(sub(e, b), span / 6)))} ${P(c)}`;
  }
  return zu ? d + ' Z' : d;
};
// Federzug: Tuschelinie mit Druckverlauf. w = Breite an der dicksten Stelle, a und e = Anteil am Anfang und Ende, m = Lage der dicksten Stelle.
const ZUEGE = new Map<string, string>();
const federzug = (d: string, w: number, a: number, e: number, m: number, k: string) => {
  const key = [d, w.toFixed(2), a, e, m, k].join('|');
  const hit = ZUEGE.get(key);
  if (hit !== undefined) return hit;
  let out = '';
  for (const teil of d.split(/(?=M)/).map((s) => s.trim()).filter((s) => s.length > 3)) {
    const L = getLength(teil);
    if (!(L > 0.5)) continue;
    const n = Math.max(4, Math.min(160, Math.ceil(L / Math.max(2.5, w * 0.7))));
    const pt: Pt[] = [];
    for (let i = 0; i <= n; i++) { const q = getPointAtLength(teil, (i / n) * L); if (q) pt.push([q.x, q.y]); }
    const l: Pt[] = [], r: Pt[] = [];
    let wEnde = 0, wAnf = 0;
    pt.forEach((p, i) => {
      const u = i / (pt.length - 1);
      const t = nrm(sub(pt[Math.min(pt.length - 1, i + 1)], pt[Math.max(0, i - 1)]));
      const f = u < m ? mix(a, 1, Math.sin(((u / m) * Math.PI) / 2)) : mix(e, 1, Math.sin((((1 - u) / (1 - m)) * Math.PI) / 2));
      const h = Math.max(0.35, (w / 2) * f * (1 + 0.1 * noise2D(k, u * 4 + L * 0.001, 0)));
      if (i === 0) wAnf = h;
      wEnde = h;
      l.push(add(p, mul(perp(t), h))); r.push(sub(p, mul(perp(t), h)));
    });
    r.reverse();
    out += `M ${P(l[0])} ${l.slice(1).map((p) => 'L ' + P(p)).join(' ')} A ${n1(wEnde)} ${n1(wEnde)} 0 0 0 ${P(r[0])} ${r.slice(1).map((p) => 'L ' + P(p)).join(' ')} A ${n1(wAnf)} ${n1(wAnf)} 0 0 0 ${P(l[0])} Z `;
  }
  if (ZUEGE.size > 6000) ZUEGE.clear();
  ZUEGE.set(key, out);
  return out;
};
// Umriss bleibt im Bild 5 bis 10 px stark; kleine Figuren bekommen feinere Linien, damit das Gesicht nicht zuläuft
const strichMass = (s: number) => Math.min(1.25, Math.max(s, 0.6, Math.min(0.8, s * 1.6))) / Math.max(0.2, s);
const Feder = React.createContext(1); // Strichfaktor, damit die Linie bei jedem Maßstab gleich stark bleibt
const Z: React.FC<{d: string; w?: number; a?: number; e?: number; m?: number; c?: string; k?: string}> = ({d, w = 7, a = 0.45, e = 0.3, m = 0.5, c = TU, k = 'z'}) => {
  const q = React.useContext(Feder);
  return <path d={federzug(d, w * q, a, e, m, k)} fill={c} />;
};
const Fl: React.FC<{d: string; c?: string}> = ({d, c = PAP}) => <path d={d} fill={c} />;
// Schraffur, die der Form folgt: Striche zwischen zwei Leitkurven, ungleich lang
const schraff = (a: Pt[], b: Pt[], n: number, k: string) => {
  const da = K(a), db = K(b), la = getLength(da), lb = getLength(db);
  let d = '';
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const A = getPointAtLength(da, u * la), B = getPointAtLength(db, u * lb);
    if (!A || !B) continue;
    const kurz = 0.72 + 0.28 * noise2D(k, i * 0.9, 1);
    d += `M ${P([A.x, A.y])} L ${P(mixP([A.x, A.y], [B.x, B.y], kurz))} `;
  }
  return d;
};
// Zwei-Gelenk-IK, das Gelenk beugt sich zur Seite des Pols
const gelenk = (a: Pt, h: Pt, l1: number, l2: number, pol: Pt): Pt => {
  const d = Math.max(Math.abs(l1 - l2) + 1, Math.min((l1 + l2) * 0.998, len(sub(h, a))));
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const u = nrm(sub(h, a)), pr = sub(pol, a), q = nrm(sub(pr, mul(u, pr[0] * u[0] + pr[1] * u[1])));
  return add(add(a, mul(u, x)), mul(q, y));
};

// ---------- Finger: Zylinder mit Gelenken, Falten und Nagel ----------
type FingerProps = {
  p: Pt[]; w: number; spitz?: number; // Gelenkpunkte von der Wurzel zur Kuppe; Breite an der Wurzel; Anteil an der Kuppe
  falten?: number[]; faltSeite?: number; nagel?: number | null; // Gelenke mit Falten; nagel = Versatz quer (-1 bis 1), null = keiner
  lw?: number; k: string; offen?: boolean;
};
const fingerForm = (p: Pt[], w: number, spitz: number) => {
  const n = p.length - 1;
  const L: Pt[] = [], R: Pt[] = [];
  let t: Pt = [0, 1];
  for (let i = 0; i <= n; i++) {
    t = i === 0 ? nrm(sub(p[1], p[0])) : i === n ? nrm(sub(p[n], p[n - 1])) : nrm(add(nrm(sub(p[i], p[i - 1])), nrm(sub(p[i + 1], p[i]))));
    const b = (w / 2) * mix(1, spitz, i / n);
    const at = i === n ? sub(p[n], mul(t, b * 0.95)) : p[i];
    // Gelenke etwas breiter, Glieder dazwischen tailliert
    L.push(add(at, mul(perp(t), b * (i > 0 && i < n ? 1.05 : 1)))); R.push(sub(at, mul(perp(t), b * (i > 0 && i < n ? 1.05 : 1))));
    if (i < n) {
      const m = mixP(p[i], i + 1 === n ? sub(p[n], mul(nrm(sub(p[n], p[n - 1])), b)) : p[i + 1], 0.5), tt = nrm(sub(p[i + 1], p[i])), bm = (w / 2) * mix(1, spitz, (i + 0.5) / n) * 0.96;
      L.push(add(m, mul(perp(tt), bm))); R.push(sub(m, mul(perp(tt), bm)));
    }
  }
  const b = (w / 2) * spitz, tip = p[n];
  const ecke = (s: number) => add(sub(tip, mul(t, b * 0.28)), mul(perp(t), s * b * 0.72));
  return K([...L, ecke(1), tip, ecke(-1), ...R.reverse()], false, 0.95);
};
const Finger: React.FC<FingerProps> = ({p, w, spitz = 0.82, falten = [], faltSeite = 0, nagel = null, lw = 6, k}) => {
  const d = fingerForm(p, w, spitz), n = p.length - 1;
  const t = nrm(sub(p[n], p[n - 1])), q = perp(t);
  const fd = falten.map((i) => {
    const tt = nrm(sub(p[Math.min(n, i + 1)], p[i - 1])), qq = perp(tt), b = (w / 2) * mix(1, spitz, i / n);
    return [-0.09, 0.09].map((v, j) => {
      const c = add(add(p[i], mul(tt, w * v)), mul(qq, faltSeite * b * 0.3)), h = b * (j ? 0.42 : 0.6);
      return `M ${P(add(c, mul(qq, h)))} Q ${P(add(c, mul(tt, (j ? 1 : -1) * w * 0.07)))} ${P(sub(c, mul(qq, h)))}`;
    }).join(' ');
  }).join(' ');
  const nb = (w / 2) * spitz;
  let ng = '';
  let ngFl = '';
  if (nagel !== null) {
    const c = add(sub(p[n], mul(t, nb * 0.95)), mul(q, nagel * nb * 0.42)), h = nb * 0.62 * (1 - Math.abs(nagel) * 0.25), l = nb * 0.7;
    const pt = (u: number, v: number) => P(add(add(c, mul(t, u * l)), mul(q, v * h)));
    ng = `M ${pt(0.75, 1)} C ${pt(-0.2, 1.1)} ${pt(-0.95, 0.85)} ${pt(-0.95, 0)} C ${pt(-0.95, -0.85)} ${pt(-0.2, -1.1)} ${pt(0.75, -1)}`;
    ngFl = `M ${pt(0.75, 1)} C ${pt(1.15, 0.6)} ${pt(1.15, -0.6)} ${pt(0.75, -1)}`;
  }
  return (
    <g>
      <Fl d={d + ' Z'} />
      <Z d={d} w={lw} a={0.5} e={0.75} m={0.62} k={k} />
      {fd && <Z d={fd} w={lw * 0.4} a={0.2} e={0.2} k={k + 'f'} />}
      {ng && <><Z d={ng} w={lw * 0.48} a={0.4} e={0.4} k={k + 'n'} /><Z d={ngFl} w={lw * 0.4} a={0.3} e={0.3} k={k + 'm'} /></>}
    </g>
  );
};

// ---------- Ärmel: Stoffschlauch mit Zugfalten am Ellbogen und Stauchfalten am Bündchen ----------
const Aermel: React.FC<{s: Pt; e: Pt; h: Pt; w: [number, number, number]; fill: string; k: string; lw?: number; kappe?: boolean; rippen?: boolean; innenFalten?: boolean; schatten?: boolean; schulterP?: Pt; haut?: boolean}> =
  ({s, e, h, w, fill, k, lw = 8, kappe = true, rippen = true, innenFalten = true, schatten, schulterP, haut}) => {
    const u1 = nrm(sub(e, s)), u2 = nrm(sub(h, e)), q1 = perp(u1), q2 = perp(u2);
    const kreuz = u1[0] * u2[1] - u1[1] * u2[0];
    const ii = kreuz > 0 ? 1 : -1; // Innenseite der Beuge
    const beug = c01(Math.abs(Math.asin(Math.max(-1, Math.min(1, kreuz)))) / 1.2 + (u1[0] * u2[0] + u1[1] * u2[1] < 0 ? 0.5 : 0));
    const L1 = len(sub(e, s)), L2 = len(sub(h, e));
    const aus = (p: Pt, q: Pt, b: number) => add(p, mul(q, -ii * b)), inn = (p: Pt, q: Pt, b: number) => add(p, mul(q, ii * b));
    const bis = nrm(sub(u1, u2)); // zeigt zur Außenseite des Ellbogens
    const eSpitze = beug > 0.15 ? add(e, mul(bis, w[1] * 0.56)) : aus(e, q1, w[1] / 2);
    const eInnen = beug > 0.15 ? sub(e, mul(bis, w[1] * 0.42)) : inn(e, q1, w[1] / 2);
    const ha = sub(h, mul(u2, 0)), vor = haut ? add(h, mul(u2, 3)) : sub(h, mul(u2, w[2] * 0.42));
    const aussen: Pt[] = [aus(add(s, mul(u1, L1 * 0.05)), q1, w[0] / 2), aus(add(s, mul(u1, L1 * 0.5)), q1, (w[0] + w[1]) / 4 + 3), eSpitze,
      aus(add(e, mul(u2, L2 * 0.45)), q2, (w[1] + w[2]) / 4 + 5), aus(sub(vor, mul(u2, w[2] * 0.3)), q2, w[2] / 2 + (haut ? 1 : 7)), aus(vor, q2, w[2] / 2 - 2)];
    const innen: Pt[] = [inn(vor, q2, w[2] / 2 - 2), inn(sub(vor, mul(u2, w[2] * 0.3)), q2, w[2] / 2 + (haut ? 1 : 6)), inn(add(e, mul(u2, L2 * 0.5)), q2, (w[1] + w[2]) / 4 + 2), eInnen,
      inn(add(s, mul(u1, L1 * 0.5)), q1, (w[0] + w[1]) / 4), inn(add(s, mul(u1, L1 * 0.16)), q1, w[0] / 2 - 2)];
    // schulterP = höchster Punkt der Schulternaht, damit Arm und Schulter eine durchgehende Linie bilden
    if (schulterP) aussen.splice(0, 1, schulterP, add(mixP(schulterP, aussen[1], 0.34), mul(q1, -ii * w[0] * 0.13)));
    const schulter = schulterP ? add(mixP(innen[innen.length - 1], schulterP, 0.5), mul(q1, ii * w[0] * 0.26)) : sub(s, mul(u1, w[0] * 0.42));
    const dA = K(aussen), dI = K(innen);
    const flaeche = `${dA} L ${dI.slice(2)} Q ${P(schulter)} ${P(aussen[0])} Z`;
    // Bündchen
    const b0 = vor, b1 = ha, bw = w[2] / 2 - 3;
    const buend = `M ${P(add(b0, mul(q2, bw)))} L ${P(add(b1, mul(q2, bw - 2)))} Q ${P(add(b1, mul(u2, 7)))} ${P(sub(b1, mul(q2, bw - 2)))} L ${P(sub(b0, mul(q2, bw)))} Q ${P(add(b0, mul(u2, 7)))} ${P(add(b0, mul(q2, bw)))} Z`;
    const rip = Array.from({length: 7}, (_, i) => { const v = -0.78 + i * 0.26, y = 6 * (1 - v * v); return `M ${P(add(add(b0, mul(q2, v * bw)), mul(u2, y + 3)))} L ${P(add(add(b1, mul(q2, v * bw)), mul(u2, y - 3)))}`; }).join(' ');
    // Falten: strahlen vom Innenknick aus, dazu Stauchfalten über dem Bündchen
    const strahl = (von: Pt, ri: Pt, l: number, bieg: number) => { const z = add(von, mul(ri, l)); return `M ${P(von)} Q ${P(add(mixP(von, z, 0.5), mul(perp(ri), bieg)))} ${P(z)}`; };
    const nb = nrm(sub(eSpitze, eInnen));
    const fb = innenFalten && beug > 0.12
      ? [strahl(add(eInnen, mul(nb, 4)), nrm(dreh(nb, 6)), w[1] * 0.62, 9), strahl(sub(eInnen, mul(u1, 16)), nrm(sub(nb, mul(u1, 0.75))), w[1] * 0.44, -8),
        strahl(add(eInnen, mul(u2, 18)), nrm(add(nb, mul(u2, 0.8))), w[1] * 0.5, 8), strahl(sub(eInnen, mul(u1, 40)), nrm(sub(nb, mul(u1, 1.4))), w[1] * 0.28, -5)].join(' ')
      : '';
    const st = sub(vor, mul(u2, w[2] * 0.28)), st2 = sub(vor, mul(u2, w[2] * 0.62));
    const fs = `M ${P(aus(st, q2, w[2] * 0.52))} Q ${P(add(st, mul(u2, 9)))} ${P(inn(st, q2, w[2] * 0.1))} M ${P(inn(st2, q2, w[2] * 0.54))} Q ${P(add(st2, mul(u2, 11)))} ${P(aus(st2, q2, w[2] * 0.06))}`;
    return (
      <g>
        <Fl d={flaeche} c={fill} />
        <Z d={dA} w={lw} a={0.35} e={0.6} m={0.45} k={k + 'a'} />
        <Z d={dI} w={lw * 0.86} a={0.6} e={0.25} m={0.4} k={k + 'i'} />
        {kappe && <Z d={`M ${P(innen[innen.length - 1])} Q ${P(schulter)} ${P(aussen[0])}`} w={lw * 0.6} a={0.1} e={0.9} m={0.9} k={k + 's'} />}
        {schatten && <Z d={schraff([aus(add(e, mul(u2, w[1] * 0.1)), q2, w[1] * 0.47), aus(add(e, mul(u2, L2 * 0.4)), q2, (w[1] + w[2]) / 4 + 2), aus(sub(vor, mul(u2, 26)), q2, w[2] / 2 + 3)],
          [aus(add(e, mul(u2, w[1] * 0.32)), q2, w[1] * 0.2), aus(add(e, mul(u2, L2 * 0.46)), q2, w[1] * 0.17), aus(sub(vor, mul(u2, 14)), q2, w[2] * 0.22)], 15, k + 'sh')} w={lw * 0.3} a={0.8} e={0.1} k={k + 'h'} />}
        <Z d={fb} w={lw * 0.48} a={0.9} e={0.05} m={0.15} k={k + 'f'} />
        {!haut && <Z d={fs} w={lw * 0.42} a={0.8} e={0.05} m={0.2} k={k + 'g'} />}
        {!haut && <Fl d={buend} c={fill} />}
        {!haut && <Z d={buend.replace(' Z', '')} w={lw * 0.68} a={0.7} e={0.7} k={k + 'b'} />}
        {rippen && <Z d={rip} w={lw * 0.28} a={0.3} e={0.3} k={k + 'r'} />}
      </g>
    );
  };

// =====================================================================================================
// KOPF IM HALBPROFIL (Blick nach rechts). Ursprung = Höhe der Augen, Kopf 250 hoch (y -125 bis 125), Haare bis -152.
// =====================================================================================================
export type Ausdruck = 'gelassen' | 'abgelenkt' | 'genervt' | 'erschrocken' | 'stolz' | 'ertappt';
type Gesicht = {bi: number; bm: number; ba: number; auf: number; unter: number; mn: number; mf: number; kiefer: number; press: number; wange: number; zorn: number; fern: number};
// bi, bm, ba: Braue innen, Mitte, außen (minus = höher). auf: Lidöffnung. unter: Unterlid hebt sich (AU 6). mn, mf: Mundwinkel nah und fern (minus = höher).
// fern: Zusatzhöhe der fernen Braue. zorn: Stirnfalten zwischen den Brauen (AU 4).
const GES: Record<Ausdruck, Gesicht> = {
  gelassen: {bi: 0, bm: 0, ba: 0, auf: 0.82, unter: 0.1, mn: -3, mf: -2, kiefer: 0, press: 0, wange: 0.25, zorn: 0, fern: 0},
  abgelenkt: {bi: -5, bm: -8, ba: -3, auf: 0.95, unter: 0.1, mn: -7, mf: 1, kiefer: 0, press: 0, wange: 0.3, zorn: 0, fern: -3},
  genervt: {bi: 11, bm: 5, ba: -3, auf: 0.62, unter: 0.45, mn: 7, mf: 6, kiefer: 0.32, press: 0.2, wange: 0.6, zorn: 1, fern: 0},
  erschrocken: {bi: -13, bm: -15, ba: -9, auf: 1.3, unter: 0, mn: 3, mf: 2, kiefer: 0.85, press: 0, wange: 0, zorn: 0, fern: 0},
  stolz: {bi: -1, bm: -9, ba: -5, auf: 0.55, unter: 0.6, mn: -12, mf: -7, kiefer: 0, press: 0, wange: 1, zorn: 0, fern: -5},
  ertappt: {bi: -11, bm: -6, ba: 3, auf: 1.12, unter: 0, mn: 5, mf: -4, kiefer: 0, press: 0.7, wange: 0.2, zorn: 0.3, fern: 0},
};
const mischG = (a: Gesicht, b: Gesicht, t: number): Gesicht => Object.fromEntries((Object.keys(a) as (keyof Gesicht)[]).map((s) => [s, mix(a[s], b[s], t)])) as Gesicht;

export type KopfTyp = 'du' | 'unfall';
type KopfProps = {typ?: KopfTyp; ausdruck?: Ausdruck; nach?: Ausdruck; uebergang?: number; blick?: Pt; blink?: number; sprich?: number; haarSchwung?: number; k?: string};
export const Kopf34: React.FC<KopfProps> = ({typ = 'du', ausdruck = 'gelassen', nach, uebergang = 0, blick = [0, 0], blink = 0, sprich = 0, haarSchwung = 0, k = 'ko'}) => {
  const id = 'k34' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const g = nach ? mischG(GES[ausdruck], GES[nach], smooth(uebergang)) : GES[ausdruck];
  const kf = Math.max(g.kiefer, sprich), j = kf * 15;
  const [bx, by] = blick;
  // ----- Kontur -----
  const gesicht: Pt[] = [[66, -86], [78, -62], [84, -38], [80, -14], [83, 8], [89, 28 - g.wange * 2], [84, 54], [75, 78 + j * 0.3], [70, 98 + j * 0.8], [57, 117 + j], [33, 125 + j], [8, 122 + j * 0.95], [-20, 109 + j * 0.7], [-46, 86 + j * 0.3], [-56, 58], [-60, 26]];
  const kontur = K(gesicht);
  const schaedel: Pt[] = [[66, -86], [30, -120], [-20, -130], [-72, -112], [-104, -66], [-108, -10], [-92, 44], [-60, 60], [-55, 50]];
  // ----- Augen: Oberlid folgt dem Blick nach unten -----
  const ab = Math.max(0, by), senk = ab * 0.62;
  const off = Math.max(0, (g.auf - senk) * (1 - blink));
  const u = 9 - g.unter * 5 + ab * 4;
  const augeN = {oben: `M -11 4 C -4 ${n1(3 - 15 * off + ab * 4)} 18 ${n1(1 - 18 * off + ab * 5)} 33 6`, unten: `C 26 ${n1(6 + u * 0.75)} 4 ${n1(6 + u)} -11 4`};
  const augeF = {oben: `M 59 6 C 62 ${n1(2 - 16 * off + ab * 5)} 74 ${n1(2 - 14 * off + ab * 4)} 79 4`, unten: `C 76 ${n1(6 + u * 0.6)} 66 ${n1(6 + u * 0.7)} 59 6`};
  const zuN = off < 0.12;
  const irisY = 0.5 + by * 9 - (off > 1 ? 1 : 0);
  // ----- Brauen -----
  const brN = `M ${n1(38)} ${n1(-22 + g.bi)} C ${n1(26)} ${n1(-31 + g.bi * 0.6 + g.bm * 0.4)} ${n1(6)} ${n1(-36 + g.bm)} ${n1(-18)} ${n1(-23 + g.ba)}`;
  const brF = `M ${n1(58)} ${n1(-23 + g.bi + g.fern * 0.4)} C 64 ${n1(-31 + g.bm + g.fern)} 74 ${n1(-33 + g.bm + g.fern)} 83 ${n1(-24 + g.ba + g.fern)}`;
  // ----- Mund -----
  const mx0 = 20 - g.wange * 4 + kf * 5, mx1 = 69 + g.wange * 1.5 - kf * 3;
  const my = 81;
  const oben = `M ${n1(mx0)} ${n1(my + g.mn)} C ${n1(mx0 + 9)} ${n1(my + g.mn * 0.35 + 1)} 36 ${n1(my - 1 - kf * 3)} 44 ${n1(my - 1 - kf * 3)} C 47 ${n1(my - 1 - kf * 3)} 49 ${n1(my + 1 - kf * 3)} 52 ${n1(my - 1 - kf * 3)} C 58 ${n1(my - 2 - kf * 2)} 64 ${n1(my + g.mf * 0.4)} ${n1(mx1)} ${n1(my + g.mf)}`;
  const offenMund = `${oben} C ${n1(mx1 - 3)} ${n1(my + 14 * kf + 2)} 58 ${n1(my + 4 + 23 * kf)} 45 ${n1(my + 4 + 23 * kf)} C 32 ${n1(my + 4 + 23 * kf)} ${n1(mx0 + 4)} ${n1(my + 14 * kf)} ${n1(mx0)} ${n1(my + g.mn)} Z`;
  const unfall = typ === 'unfall';
  // ----- Haare -----
  const hs = haarSchwung * 5;
  const haarDu: Pt[] = [[68, -80], [90 + hs, -98], [85 + hs, -126], [50 + hs, -143], [2 + hs * 0.6, -149], [-48, -143], [-92, -119], [-116, -78], [-120, -26], [-108, 16], [-99, 40], [-88, 47]];
  const ansatzDu: Pt[] = [[68, -80], [44, -87], [20, -82], [-2, -73], [-19, -57], [-27, -38], [-32, -18], [-38, 10], [-46, 14], [-49, -8], [-60, -20], [-76, -12], [-82, 12], [-80, 36], [-88, 47]];
  const haarUn: Pt[] = [[46, -108], [44, -128], [10, -142], [-38, -141], [-84, -120], [-110, -78], [-116, -26], [-106, 18], [-99, 42], [-88, 50]];
  const ansatzUn: Pt[] = [[46, -104], [22, -104], [4, -94], [-8, -78], [-22, -54], [-28, -30], [-34, 16], [-46, 20], [-49, -8], [-60, -20], [-76, -12], [-82, 14], [-81, 38], [-88, 50]];
  const haar = unfall ? haarUn : haarDu, ansatz = unfall ? ansatzUn : ansatzDu;
  const haarFl = `${K(haar)} L ${K([...ansatz].reverse()).slice(2)} Z`;
  const strD = unfall
    ? 'M 26 -118 C 4 -130 -30 -128 -54 -112 M -6 -98 C -30 -112 -62 -100 -80 -76 M -20 -72 C -44 -88 -78 -74 -94 -44 M -26 -46 C -48 -62 -80 -48 -98 -14 M -84 -8 C -92 4 -96 20 -94 36'
    : `M 60 -85 C ${n1(69 + hs)} -106 ${n1(54 + hs)} -126 ${n1(20 + hs)} -132 M 50 -87 C ${n1(54 + hs * 0.6)} -106 34 -120 6 -124 M 38 -87 C 36 -110 10 -128 -26 -127 M 16 -81 C 6 -106 -28 -119 -60 -107 M 2 -76 C -10 -94 -28 -104 -50 -100 M -6 -71 C -22 -96 -56 -104 -86 -84 M -20 -55 C -38 -80 -72 -82 -101 -54 M -26 -42 C -38 -58 -56 -64 -74 -60 M -29 -30 C -45 -54 -79 -57 -107 -27 M -33 -10 C -40 -26 -52 -32 -66 -30 M -84 -8 C -94 2 -100 16 -98 30 M -78 -14 C -88 -14 -98 -8 -106 2 M 74 -90 C ${n1(82 + hs)} -98 ${n1(78 + hs)} -114 ${n1(66 + hs)} -123`;
  const haarFeld = unfall ? TU : GR;
  return (
    <g>
      {/* Grundflächen */}
      <Fl d={`${K(schaedel)} L ${K([...gesicht].reverse()).slice(2)} Z`} />
      {/* Haare hinten und oben */}
      <Fl d={haarFl} c={haarFeld} />
      <Z d={strD} w={3} a={0.2} e={0.15} m={0.4} c={unfall ? PAP : TU} k={k + 'str'} />
      <Z d={K(haar)} w={7.5} a={0.5} e={0.4} m={0.6} k={k + 'haar'} />
      <Z d={K(ansatz)} w={3.4} a={0.6} e={0.4} k={k + 'ans'} />
      {/* feine Härchen am Ansatz, damit die Haare wachsen statt aufzuliegen */}
      <Z d={unfall ? 'M 14 -108 L 18 -98 M 0 -96 L 6 -88 M -12 -76 L -5 -70 M -24 -46 L -17 -42 M -30 -20 L -24 -16 M -33 2 L -27 6'
        : 'M 56 -85 L 59 -77 M 47 -87 L 49 -77 M 34 -86 L 38 -77 M 22 -82 L 27 -75 M 8 -78 L 13 -70 M -6 -70 L 0 -64 M -17 -59 L -11 -54 M -25 -42 L -19 -38 M -30 -26 L -24 -22 M -34 -8 L -29 -4 M -37 4 L -32 8'} w={2.4} a={0.9} e={0.1} m={0.2} k={k + 'hh'} />
      {/* Ohr */}
      <Fl d="M -50 -6 C -56 -22 -78 -22 -80 0 C -82 18 -72 30 -68 42 C -64 54 -52 52 -50 40 Z" />
      <Z d="M -49 -4 C -54 -22 -78 -23 -80 -1 C -82 18 -72 28 -69 41 C -66 54 -53 52 -51 40" w={5} a={0.4} e={0.4} m={0.4} k={k + 'ohr'} />
      <Z d="M -56 -8 C -64 -14 -73 -8 -72 4 C -71 14 -66 18 -65 26 M -52 14 C -60 10 -64 16 -60 24 C -57 29 -58 34 -62 36" w={2.6} a={0.3} e={0.2} k={k + 'ohr2'} />
      {/* Bart des Unfallfahrers: Stoppeln entlang des Kiefers */}
      {unfall && <Stoppeln j={j} k={k} />}
      {/* Gesichtskontur: Stirn und Wange fein, Kiefer kräftig (Schattenseite unten) */}
      <Z d={K(gesicht.slice(0, 9))} w={6.6} a={0.6} e={0.85} m={0.7} k={k + 'k1'} />
      <Z d={K(gesicht.slice(8))} w={8} a={0.78} e={0.2} m={0.3} k={k + 'k2'} />
      {/* Wangenfalte (AU 6 und 12), Wangenknochen */}
      <Z d={`M ${n1(33 - g.wange * 2)} 53 C ${n1(22 - g.wange * 5)} 58 ${n1(15 - g.wange * 5)} 66 ${n1(13 - g.wange * 5)} ${n1(74 + g.mn * 0.3)}`} w={mix(1.6, 3.4, g.wange)} a={0.3} e={0.1} k={k + 'naso'} />
      <Z d="M -34 34 C -22 46 -10 50 0 48" w={2} a={0.1} e={0.1} k={k + 'wk'} />
      {/* Augen */}
      <defs><clipPath id={id + 'n'}><path d={`${augeN.oben} ${augeN.unten} Z`} /></clipPath><clipPath id={id + 'f'}><path d={`${augeF.oben} ${augeF.unten} Z`} /></clipPath></defs>
      {!zuN && <>
        <g clipPath={`url(#${id}n)`}><circle cx={12 + bx * 9} cy={irisY} r={9.2} fill={TU} /><circle cx={15.5 + bx * 9} cy={irisY - 4} r={2.3} fill={PAP} /></g>
        <g clipPath={`url(#${id}f)`}><ellipse cx={70 + bx * 4.5} cy={irisY} rx={6.2} ry={8.6} fill={TU} /><circle cx={72 + bx * 4.5} cy={irisY - 4} r={1.7} fill={PAP} /></g>
        <Z d={`M 30 ${n1(8)} C 24 ${n1(6 + u * 0.75)} 6 ${n1(6 + u)} -6 ${n1(6)}`} w={2.2} a={0.3} e={0.3} k={k + 'ul'} />
        <Z d={`M 77 7 C 74 ${n1(6 + u * 0.7)} 68 ${n1(6 + u * 0.75)} 62 8`} w={2} a={0.3} e={0.3} k={k + 'ulf'} />
      </>}
      <Z d={augeN.oben} w={5.6} a={0.5} e={0.35} m={0.45} k={k + 'ol'} />
      <Z d={augeF.oben} w={4.8} a={0.4} e={0.6} m={0.6} k={k + 'olf'} />
      <Z d={`M -12 4 L -17 ${n1(1 + g.unter * 2)}`} w={3} a={0.8} e={0.1} m={0.2} k={k + 'wim'} />
      {/* Lidfalte und Tränensack */}
      <Z d={`M -9 ${n1(-6 - 7 * off)} C 0 ${n1(-10 - 11 * off)} 18 ${n1(-10 - 12 * off)} 30 ${n1(-5 - 5 * off)}`} w={2} a={0.2} e={0.1} k={k + 'lf'} />
      <Z d={`M 2 ${n1(20 - g.unter * 3)} C 10 ${n1(23 - g.unter * 3)} 20 ${n1(22 - g.unter * 3)} 27 ${n1(17 - g.unter * 2)}`} w={1.8} a={0.1} e={0.1} k={k + 'ts'} />
      {g.unter > 0.4 && <Z d="M -20 2 L -30 -3 M -20 7 L -31 8 M -18 12 L -27 17" w={2} a={0.7} e={0.1} m={0.2} k={k + 'kf'} />}
      {/* Brauen */}
      <Z d={brN} w={unfall ? 11 : 9} a={0.75} e={0.12} m={0.35} k={k + 'brn'} />
      <Z d={brF} w={unfall ? 9 : 7.5} a={0.7} e={0.2} m={0.4} k={k + 'brf'} />
      {g.zorn > 0.2 && <Z d="M 46 -36 C 44 -30 45 -24 48 -18 M 54 -35 C 55 -30 55 -25 53 -20" w={3 * g.zorn} a={0.2} e={0.2} k={k + 'zo'} />}
      {(g.bm < -8 || g.zorn > 0.8) && <Z d="M 2 -54 C 20 -61 42 -61 60 -54 M 12 -66 C 26 -71 44 -71 58 -66" w={2.2} a={0.1} e={0.1} k={k + 'st'} />}
      {/* Nase: Rücken mit Knick, Kuppe, Flügel */}
      <Z d="M 52 -14 C 55 -4 56 6 61 16 C 66 26 74 34 75 42 C 75 50 68 54 58 54" w={5} a={0.15} e={0.6} m={0.7} k={k + 'na'} />
      <Z d="M 40 38 C 32 40 30 50 36 54 C 40 57 45 54 48 56" w={3.8} a={0.3} e={0.3} k={k + 'nf'} />
      <Z d="M 48 53 C 52 49 57 50 59 54" w={3.6} a={0.4} e={0.3} k={k + 'nl'} />
      {/* Mund */}
      <Z d="M 52 62 L 53 69" w={1.8} a={0.3} e={0.3} k={k + 'ph'} />
      {kf > 0.08 && <><Fl d={offenMund} c={TU} />
        {kf > 0.25 && <Fl d={`M ${n1(mx0 + 9)} ${n1(my + 1)} C 36 ${n1(my + 1 - kf * 3)} 58 ${n1(my + 1 - kf * 3)} ${n1(mx1 - 5)} ${n1(my + 1)} C 60 ${n1(my + 6)} 34 ${n1(my + 7)} ${n1(mx0 + 9)} ${n1(my + 1)} Z`} />}</>}
      <Z d={oben} w={5 - g.press} a={0.35} e={0.3} m={0.55} k={k + 'mu'} />
      <Z d={`M ${n1(mx0 - 3)} ${n1(my + g.mn - 4)} C ${n1(mx0 - 5)} ${n1(my + g.mn)} ${n1(mx0 - 3)} ${n1(my + g.mn + 4)} ${n1(mx0 + 1)} ${n1(my + g.mn + 5)}`} w={2.6} a={0.3} e={0.2} k={k + 'mw'} />
      {g.press < 0.5 && <Z d={`M 34 ${n1(my + 11 + kf * 22)} C 42 ${n1(my + 15 + kf * 22)} 52 ${n1(my + 15 + kf * 22)} 59 ${n1(my + 10 + kf * 21)}`} w={2.8} a={0.2} e={0.2} k={k + 'li'} />}
      <Z d={`M 38 ${n1(105 + j * 0.9)} C 44 ${n1(102 + j * 0.9)} 50 ${n1(102 + j * 0.9)} 55 ${n1(104 + j * 0.9)}`} w={2.2} a={0.2} e={0.2} k={k + 'ki'} />
      {unfall && <Verband k={k} />}
    </g>
  );
};
const Stoppeln: React.FC<{j: number; k: string}> = ({j, k}) => {
  let d = '';
  for (let i = 0; i < 150; i++) {
    const u = (i * 0.618034) % 1, v = (i * 0.381966 * 1.7) % 1;
    const x = mix(-50, 62, u), unten = 122 + j - Math.pow(Math.abs((x - 28) / 80), 2) * 66, ob = x < 8 ? mix(30, 66, (x + 50) / 58) : 96 + j * 0.8;
    const y = mix(ob + 4, unten - 5, v);
    if (y > unten - 4 || (x > 18 && x < 66 && y < 97 + j * 0.8) || (x > 34 && x < 60 && y < 108 + j)) continue;
    d += `M ${n1(x)} ${n1(y)} L ${n1(x + 1.5)} ${n1(y + 5.5)} `;
  }
  // Oberlippenbart
  for (let i = 0; i < 15; i++) d += `M ${n1(28 + i * 2.6)} ${n1(66 + (i % 3) * 2.4 + Math.abs(i - 9) * 0.35)} l 0.6 5 `;
  return <Z d={d} w={2.1} a={0.8} e={0.3} k={k + 'sto'} />;
};
const Verband: React.FC<{k: string}> = ({k}) => (
  <g>
    <Fl d="M 78 -72 C 50 -88 0 -88 -44 -70 C -76 -56 -100 -34 -117 -12 L -121 -58 C -104 -86 -78 -108 -46 -120 C 0 -134 46 -130 70 -112 Z" />
    <Z d="M 78 -72 C 50 -88 0 -88 -44 -70 C -76 -56 -100 -34 -117 -12 M 70 -112 C 46 -130 0 -134 -46 -120 C -78 -108 -104 -86 -121 -58" w={6} a={0.5} e={0.6} k={k + 'v1'} />
    <Z d="M 71 -113 C 77 -100 80 -86 78 -72 M -117 -12 C -122 -26 -123 -42 -121 -58" w={6} a={0.7} e={0.7} k={k + 'v2'} />
    <Z d="M 76 -92 C 40 -110 -10 -108 -56 -90 C -84 -78 -106 -58 -120 -38 M 74 -104 C 50 -114 24 -118 0 -116 M -60 -78 C -82 -66 -102 -46 -116 -26" w={2.6} a={0.2} e={0.2} k={k + 'v3'} />
    <Fl d="M -34 -104 L -6 -113 L 0 -90 L -28 -82 Z" />
    <Z d="M -34 -104 L -6 -113 M -6 -113 L 0 -90 M 0 -90 L -28 -82 M -28 -82 L -34 -104" w={3.2} a={0.7} e={0.7} k={k + 'v4'} />
    <Z d="M -26 -100 L -23 -91 M -18 -103 L -15 -93 M -11 -105 L -8 -96" w={2} k={k + 'v5'} />
  </g>
);

// ---------- Hand mit Handy, von der Geräterückseite gesehen (rechte Hand, Finger laufen nach rechts über das Gerät) ----------
// Lokaler Ursprung = Gerätemitte. Handgelenk bei HANDY_GELENK. tippen 0..1 drückt das Gerät leicht.
const HANDY_GELENK: Pt = [-112, 84];
const HandHandy: React.FC<{zu?: number; k: string}> = ({zu = 1, k}) => {
  const auf = (1 - zu) * 26;
  const F: [Pt, Pt, Pt, Pt, number][] = [
    [[-50, -14], [-8, -34 - auf], [24, -30 - auf * 1.4], [47, -20 - auf * 1.5], 23],
    [[-54, 10], [-6, -9 - auf * 0.7], [28, -5 - auf], [51, 5 - auf], 24],
    [[-52, 34], [-6, 16 - auf * 0.4], [27, 20 - auf * 0.6], [49, 29 - auf * 0.6], 23],
    [[-46, 56], [-6, 41], [20, 44], [38, 51], 20],
  ];
  return (
    <g>
      {/* Daumen liegt auf der Displayseite, nur die Wurzel schaut oben heraus */}
      <Finger p={[[-96, 22], [-66, -30], [-46, -62], [-24, -84]]} w={31} spitz={0.72} falten={[2]} lw={5} k={k + 'd'} />
      {/* Gerät */}
      <rect x={-42} y={-94} width={84} height={172} rx={15} fill={TU} />
      <rect x={-37.5} y={-89.5} width={75} height={163} rx={11.5} fill="none" stroke={GR} strokeWidth={1.8} />
      <rect x={-32} y={-84} width={32} height={34} rx={9} fill={TU} stroke={GR} strokeWidth={2} />
      <circle cx={-22} cy={-74} r={6} fill="none" stroke={PAP} strokeWidth={2.2} /><circle cx={-10} cy={-60} r={6} fill="none" stroke={PAP} strokeWidth={2.2} />
      {/* Handrücken als Keil, dann vier Finger, der oberste zuletzt */}
      <Fl d="M -128 66 C -112 34 -92 8 -72 -12 C -60 -26 -44 -26 -34 -14 L -30 64 C -44 76 -62 82 -78 92 C -86 98 -92 104 -98 112 Z" />
      <Z d="M -128 66 C -114 36 -94 10 -74 -10 C -64 -22 -52 -27 -42 -24" w={6} a={0.5} e={0.4} k={k + 'h1'} />
      {F.slice().reverse().map(([a, b, c, d, w], i) => <Finger key={i} p={[a, b, c, d]} w={w} spitz={0.84} falten={[1, 2]} nagel={-0.15} lw={4.6} k={k + 'f' + i} />)}
      {/* Knöchel decken die Fingerwurzeln ab */}
      <Fl d="M -126 68 C -108 38 -90 14 -74 -4 C -66 -14 -56 -20 -48 -18 C -42 -6 -46 0 -48 6 C -44 16 -46 26 -48 30 C -42 40 -42 48 -44 54 C -40 64 -46 70 -56 74 C -72 80 -86 96 -96 110 Z" />
      <Z d="M -98 112 C -88 98 -76 86 -60 78 C -50 73 -42 70 -38 64" w={6} a={0.6} e={0.4} k={k + 'h2'} />
      <Z d="M -46 -10 C -40 -4 -42 3 -48 6 M -48 14 C -41 19 -42 27 -48 30 M -46 38 C -39 43 -39 50 -45 54" w={3} a={0.3} e={0.3} k={k + 'kn'} />
      <Z d="M -60 -2 C -72 14 -84 32 -92 48 M -60 22 C -72 34 -82 46 -90 58 M -58 46 C -68 54 -76 62 -84 72" w={2} a={0.4} e={0.05} m={0.2} k={k + 'se'} />
    </g>
  );
};

// ---------- Lenkrad von vorn seitlich. Ellipse, gekippt. Export, damit der Illustrator es deckungsgleich bauen kann ----------
export const LENKRAD_SEITE = {mitte: [392, 520] as Pt, rx: 104, ry: 204, kipp: 17, dicke: 33};
const radPunkt = (grad: number, r = 1): Pt => {
  const a = (grad * Math.PI) / 180, L = LENKRAD_SEITE;
  return add(L.mitte, dreh([Math.cos(a) * L.rx * r, Math.sin(a) * L.ry * r], L.kipp));
};
const LenkradSeite: React.FC<{drehung: number; k: string}> = ({drehung, k}) => {
  const L = LENKRAD_SEITE;
  const nabe = add(L.mitte, [26, 14]);
  const sp = [8, 172, 90].map((g) => {
    const r = radPunkt(g + drehung, 0.95), q = perp(nrm(sub(r, nabe)));
    return `M ${P(add(nabe, mul(q, 26)))} Q ${P(add(mixP(nabe, r, 0.5), mul(q, 9)))} ${P(add(r, mul(q, 13)))} L ${P(sub(r, mul(q, 13)))} Q ${P(sub(mixP(nabe, r, 0.5), mul(q, 9)))} ${P(sub(nabe, mul(q, 26)))} Z`;
  });
  return (
    <g>
      {sp.map((d, i) => <g key={i}><Fl d={d} c={GR} /><Z d={d.replace(' Z', '')} w={5} a={0.6} e={0.6} k={k + i} /></g>)}
      <g transform={`rotate(${L.kipp} ${P(L.mitte)})`}>
        <ellipse cx={L.mitte[0]} cy={L.mitte[1]} rx={L.rx} ry={L.ry} fill="none" stroke={TU} strokeWidth={L.dicke} />
        <path d={`M ${L.mitte[0] - L.rx + 5} ${L.mitte[1] + 60} A ${L.rx - 5} ${L.ry - 5} 0 0 1 ${L.mitte[0] + 20} ${L.mitte[1] - L.ry + 9}`} fill="none" stroke={GR} strokeWidth={2.6} strokeLinecap="round" strokeDasharray="13 8" />
      </g>
      <g transform={`rotate(${L.kipp} ${P(nabe)})`}><ellipse cx={nabe[0]} cy={nabe[1]} rx={40} ry={62} fill={GR} stroke={TU} strokeWidth={6} /><ellipse cx={nabe[0] - 4} cy={nabe[1]} rx={23} ry={38} fill="none" stroke={TU} strokeWidth={2.6} /></g>
    </g>
  );
};

// =====================================================================================================
// FAHRER "DU" (Halbprofil nach rechts). Ursprung (x, y) = Augenhöhe, Mitte des Kopfs. Kopf 250 hoch, Figur bis y 800 (Sitzfläche etwa y 800).
//   blick 0..1: 0 = Straße (rechts, geradeaus), 1 = Handy (rechts unten). Augen gehen voraus, der Kopf folgt um ein Drittel.
//   ausdruck, nach, uebergang: Gesicht mischen. sprich 0..1: Kiefer. lenken: Grad, das Rad und die ferne Hand drehen mit.
//   handy 0..1: 0 = Hand liegt unten am Schoß, 1 = Handy neben dem Lenkrad. tippen: Zähler oder 0..1, kleiner Druck je Tipp.
//   ruck 0..1: Schreck, Oberkörper geht nach hinten und schwingt nach. lenkrad = false, wenn der Illustrator das Rad zeichnet. gurt = Sicherheitsgurt.
//   pulli 'grau' = der andere, 'rot' = du. Alles andere bleibt Strich für Strich gleich (Storyboard Zeile 5).
// =====================================================================================================
export type FahrerProps = {x: number; y: number; s?: number; f: number; blick?: number; ausdruck?: Ausdruck; nach?: Ausdruck; uebergang?: number; sprich?: number;
  lenken?: number; handy?: number; tippen?: number; ruck?: number; lenkrad?: boolean; gurt?: boolean; pulli?: 'rot' | 'grau'; flip?: boolean; o?: number};
export const Fahrer: React.FC<FahrerProps> = ({x, y, s = 1, f, blick = 0, ausdruck = 'gelassen', nach, uebergang, sprich, lenken = 0, handy = 1, tippen = 0, ruck = 0, lenkrad = true, gurt = true, pulli = 'rot', flip, o = 1}) => {
  const stoff = pulli === 'rot' ? ROT : GR;
  const br = atem(f, 4.2);
  const sw = Math.sin(c01(ruck) * Math.PI * 2.4) * Math.exp(-2.6 * c01(ruck)) * (ruck > 0 && ruck < 1 ? 1 : 0);
  const auge = smooth(blick * 1.5), kopf = smooth(blick * 1.5 - 0.4);
  const kopfRot = kopf * 15 - sw * 9 + br * 0.4, kopfV: Pt = [kopf * 6 - sw * 20, kopf * 9 - br * 1.6];
  const tp = Math.max(0, Math.sin(tippen * Math.PI * 2));
  const lenkFein = lenken + atem(f, 2.6, 0.4) * 1.1; // kleine Lenkkorrekturen, sonst wirkt das Auto geparkt
  // nahe Hand (rechts) mit Handy
  const hin = handy >= 1 ? 1 : smooth(handy);
  const hm: Pt = add(mixP([96, 680], [196, 418], hin), [-sw * 12, tp * 3 - br * 1.2]);
  const hRot = mix(48, 11, hin) + tp * 1.2;
  const gel = add(hm, dreh(HANDY_GELENK, hRot));
  const S1: Pt = [-140 - sw * 8, 282 - br * 1.5];
  const E1 = gelenk(S1, gel, 300, 262, [-160, 900]);
  // ferne Hand (links) am Rad
  const gg = -52 + lenkFein;
  const griff = radPunkt(gg), tang = nrm(sub(radPunkt(gg + 4), radPunkt(gg - 4)));
  const gRot = deg(tang) - 90;
  const gelF = add(griff, dreh([-22, 74], gRot));
  const S2: Pt = [92 - sw * 8, 296 - br * 1.5], E2 = gelenk(S2, gelF, 262, 236, [250, 900]);
  const hals = br * -1.4;
  const nack = add(dreh([-86, 34], kopfRot, [-40, 100]), kopfV); // Nackenlinie beginnt immer unter dem Haar
  // Handgelenk verbindet Bündchen und Hand hinter dem Kranz
  const uF = nrm(sub(gelF, E2)), qF = perp(uF), lok = (p: Pt) => add(griff, dreh(p, gRot));
  const hgO: Pt[] = [sub(sub(gelF, mul(qF, 25)), mul(uF, 8)), lok([-14, 30]), lok([0, -20])], hgU: Pt[] = [sub(add(gelF, mul(qF, 25)), mul(uF, 8)), lok([14, 76]), lok([40, 48])];
  const RUMPF: Pt[] = [[-92, 152], [-128, 182], [-154, 200], [-182, 258], [-186, 380], [-184, 520], [-186, 660], [-190, 800]];
  const BRUST: Pt[] = [[58, 178], [96, 206], [146, 232], [170, 290], [168, 400], [150, 520], [146, 660], [160, 800]];
  const mv = (p: Pt[]) => p.map((q, i) => [q[0] - sw * 12 * (1 - i / 9), q[1] - br * 1.4 * (1 - i / 8)] as Pt);
  const ru = mv(RUMPF), bu = mv(BRUST);
  const kragen = 'M -98 146 C -92 188 -44 224 4 226 C 34 226 56 206 64 176';
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      <Feder.Provider value={strichMass(s)}>
        {/* ferner Arm */}
        <Aermel s={S2} e={E2} h={gelF} w={[104, 88, 62]} fill={stoff} k="fa2" kappe={false} />
        {/* Rumpf */}
        <Fl d={`${K(ru)} L ${K([...bu].reverse()).slice(2)} Z`} c={stoff} />
        <Z d={K(ru)} w={8.6} a={0.3} e={0.8} k="ru1" /><Z d={K(bu)} w={7} a={0.3} e={0.6} k="ru2" />
        <Z d={schraff([[-184, 440], [-182, 560], [-186, 680], [-188, 790]], [[-150, 446], [-150, 560], [-140, 680], [-146, 790]], 24, 'rs')} w={2.6} a={0.7} e={0.1} k="rusch" />
        {/* Brustfalten: Zug von der Achsel, Stau über dem Bauch */}
        <Z d="M 132 372 C 104 396 66 408 24 406 M 140 410 C 116 440 84 456 44 460 M 146 560 C 104 590 40 602 -20 590 M 146 612 C 118 640 76 654 28 654 M -120 700 C -80 726 -30 734 18 724" w={3.6} a={0.8} e={0.05} m={0.2} k="ruf" />
        {/* Sicherheitsgurt: von der fernen Schulter zur nahen Hüfte */}
        {gurt && <g>
          <Fl d="M 104 206 C 92 330 20 520 -190 706 L -190 752 C 30 580 128 400 142 230 Z" />
          <Z d="M 98 206 C 116 212 130 220 146 233" w={6} a={0.7} e={0.7} k="gu0" /><Z d="M 104 206 C 92 330 20 520 -190 706" w={5.4} a={0.5} e={0.6} k="gu1" /><Z d="M 142 230 C 128 400 30 580 -190 752" w={6.4} a={0.5} e={0.7} k="gu2" />
          <Z d="M 112 222 C 100 340 24 526 -186 718 M 134 236 C 120 392 26 570 -186 740" w={1.8} k="gu3" />
        </g>}
        {/* Hals */}
        <g transform={`translate(${n1(-sw * 10)} ${n1(hals)})`}>
          <Fl d={`M ${P(nack)} C ${n1(nack[0] + 2)} 92 -92 130 -98 148 C -90 188 -44 222 4 224 C 34 224 54 206 62 176 C 44 160 34 140 32 112 L 10 60 Z`} />
          <Z d={schraff([[-66, 78], [-44, 106], [-14, 126], [26, 132]], [[-72, 122], [-48, 146], [-16, 164], [30, 156]], 13, 'hs')} w={2.6} a={0.7} e={0.1} k="hsch" />
          <Z d={`M ${P(nack)} C ${n1(nack[0] + 2)} 92 -92 126 -99 150`} w={6.4} a={0.4} e={0.4} k="ha1" /><Z d="M 31 122 C 34 146 44 162 60 178" w={5.6} a={0.4} e={0.5} k="ha2" />
          <Z d="M -66 96 C -50 140 -24 182 2 206 M 26 176 C 18 186 14 196 12 206 M 14 142 C 20 148 21 156 16 162" w={2.8} a={0.1} e={0.5} m={0.7} k="ha3" />
          {/* gerippter Kragen */}
          <Fl d={`${kragen} C 72 184 74 192 70 202 C 58 236 32 252 2 250 C -56 248 -108 206 -114 154 Z`} c={stoff} />
          <Z d={kragen} w={5.4} a={0.5} e={0.5} k="kr1" />
          <Z d="M -114 154 C -108 206 -56 248 2 250 C 32 252 58 236 70 202" w={4} a={0.5} e={0.5} k="kr2" />
          <Z d="M -98 168 L -106 176 M -86 186 L -95 196 M -70 201 L -78 212 M -52 212 L -58 226 M -32 220 L -36 236 M -12 225 L -14 242 M 8 226 L 9 243 M 26 222 L 31 239 M 42 212 L 51 226 M 54 198 L 65 208" w={2.3} k="kr3" />
        </g>
        {/* Kopf dreht um den Nackenansatz */}
        <g transform={`translate(${P(kopfV)}) rotate(${n1(kopfRot)} -40 100)`}>
          <Kopf34 ausdruck={ausdruck} nach={nach} uebergang={uebergang} blick={[mix(0.55, 0.25, auge) + br * 0.05, auge]} blink={Math.max(blinzeln(f, 31), blick > 0.02 && blick < 0.3 ? Math.sin((blick / 0.3) * Math.PI) * 0.7 : 0)} sprich={sprich} haarSchwung={-sw} k="fk" />
        </g>
        <Fl d={`${K(hgO)} L ${K([...hgU].reverse()).slice(2)} Z`} /><Z d={K(hgO)} w={5.6} a={0.7} e={0.6} k="hgo" /><Z d={K(hgU)} w={5.6} a={0.7} e={0.6} k="hgu" />
        {lenkrad && <LenkradSeite drehung={lenkFein} k="lr" />}
        <HandAmRad at={griff} rot={gRot} k="fr" />
        {/* naher Arm und Hand mit Handy, frei neben dem Körper */}
        <Aermel s={S1} e={E1} h={gel} w={[134, 112, 74]} fill={stoff} k="fa1" schatten schulterP={[-140 - sw * 10, 196 - br * 1.4]} />
        <g transform={`translate(${P(hm)}) rotate(${n1(hRot)})`}><HandHandy k="hh" /></g>
      </Feder.Provider>
    </g>
  );
};
// Linke Hand greift den Kranz von außen, vier Finger liegen vorn. Lokal: Kranz entlang y, Radmitte links, Handrücken rechts.
const HandAmRad: React.FC<{at: Pt; rot: number; k: string}> = ({at, rot, k}) => (
  <g transform={`translate(${P(at)}) rotate(${n1(rot)})`}>
    <Finger p={[[28, -30], [4, -56], [-16, -72], [-34, -82]]} w={27} spitz={0.74} falten={[2]} lw={4.8} k={k + 'd'} />
    <Fl d="M 10 -40 C 28 -48 46 -40 54 -24 C 62 -4 62 22 54 42 C 46 56 28 60 14 54 Z" />
    <Z d="M 14 56 C 30 60 46 56 54 42 C 62 22 62 -4 54 -24 C 46 -40 28 -48 12 -42" w={6.4} a={0.4} e={0.4} k={k + 'h1'} />
    {([[44, 21], [23, 23], [0, 25], [-24, 24]] as Pt[]).map(([yy, w], i) => (
      <Finger key={i} p={[[30, yy + 2], [10, yy - 3], [-12, yy - 1], [-30 - (i === 1 || i === 2 ? 4 : 0), yy + 4]]} w={w} spitz={0.84} falten={[1]} nagel={0.1} lw={4.6} k={k + 'f' + i} />
    ))}
    <Fl d="M 30 -36 L 44 -28 C 54 -8 54 20 48 38 L 40 48 C 36 52 32 52 28 48 C 34 42 34 36 29 33 C 35 28 35 16 29 12 C 35 6 35 -6 28 -12 C 34 -20 34 -30 30 -36 Z" />
    <Z d="M 30 -34 C 36 -28 35 -18 28 -12 M 29 -10 C 36 -4 36 6 29 12 M 29 14 C 36 19 36 28 29 33 M 29 36 C 34 40 33 46 28 50" w={3} a={0.3} e={0.3} k={k + 'kn'} />
    <Z d="M 40 -20 C 46 -16 49 -10 51 -4 M 42 3 C 47 6 50 12 51 18 M 40 26 C 45 28 47 32 47 37" w={2} a={0.5} e={0.05} m={0.2} k={k + 'se'} />
  </g>
);

// =====================================================================================================
// BEIDE HÄNDE IN NAHAUFNAHME (Ich-Sicht). Ursprung = Radnabe. Kranzradius 430, rechnet mit 1080 x 1920 bei s = 1.
//   links: Hand liegt lässig oben auf dem Kranz. rechts: Hand hält das Handy, der Daumen tippt.
//   tippt = Daumen läuft von selbst über die Tasten. ziel + druck steuern ihn von Hand (Koordinaten im Handy, Mitte = 0, 0).
//   schirm = Inhalt des Displays (HTML, 266 x 576). lenken = Grad. greif 0..1: Handy kommt von unten ins Bild.
//   flip = Handy in der linken, Steuer in der rechten Hand; das Display bleibt lesbar, ziel gilt weiter in Displayrichtung.
// =====================================================================================================
export const HANDY_NAH = {w: 290, h: 600, r: 44, rand: 12, mitte: [196, 176] as Pt, rot: 6};
const TASTEN: Pt[] = [[62, 168], [2, 202], [84, 206], [30, 168], [-14, 236], [70, 238], [100, 170], [14, 200]];
const tippLauf = (f: number): {ziel: Pt; druck: number} => {
  const takt = 8, i = Math.floor(f / takt), u = (f % takt) / takt;
  const a = TASTEN[((i % TASTEN.length) + TASTEN.length) % TASTEN.length], b = TASTEN[(((i + 1) % TASTEN.length) + TASTEN.length) % TASTEN.length];
  const pause = i % 11 > 8; // kurze Denkpause
  if (pause) return {ziel: [66, 128], druck: 0};
  return {ziel: u < 0.4 ? a : mixP(a, i % 11 === 8 ? [66, 128] : b, smooth((u - 0.4) / 0.6)), druck: u < 0.4 ? Math.sin((u / 0.4) * Math.PI) : 0};
};
const LinkeHandOben: React.FC<{k: string; klopf?: number}> = ({k, klopf = 0}) => {
  // Hand von oben gesehen: Handgelenk unten, Finger legen sich über den Kranz (Kranz läuft entlang x durch 0)
  const F: [Pt, Pt, Pt, Pt, number][] = [
    [[84, 74], [96, 14], [94, -36], [82, -74], 56],
    [[30, 58], [36, -6], [33, -56], [24, -90], 58],
    [[-26, 64], [-28, 4], [-32, -46], [-36, -80], 55],
    [[-76, 86], [-86, 34], [-90, -8], [-88, -42], 48],
  ];
  return (
    <g>
      {/* Daumen liegt innen am Kranz an */}
      <Finger p={[[52, 268], [112, 176], [168, 104], [234, 58]]} w={76} spitz={0.68} falten={[2]} faltSeite={-0.4} nagel={-0.35} lw={7.5} k={k + 'd'} />
      {F.slice().reverse().map(([a, b, c, d, w], i) => {
        const heb = klopf * (i === 3 ? 16 : i === 2 ? 7 : 0);
        return <Finger key={i} p={[a, [b[0], b[1] - heb * 0.4], [c[0], c[1] - heb], [d[0], d[1] - heb * 1.6]]} w={w} spitz={0.88} falten={[1, 2]} lw={7} k={k + 'f' + i} />;
      })}
      {/* Handrücken */}
      <Fl d="M 106 66 C 118 100 112 150 92 190 C 78 220 72 250 72 330 L -66 330 C -64 270 -72 220 -92 176 C -108 140 -112 110 -98 84 C -84 60 -66 72 -54 74 C -42 46 -14 46 2 58 C 14 38 48 40 58 62 C 70 50 96 48 106 66 Z" />
      <Fl d="M 72 330 L 20 330 L 40 200 L 92 190 L 104 236 C 88 262 76 290 72 330 Z" /><Z d="M 104 108 C 108 126 107 140 101 156 C 98 164 94 170 88 176 M 96 244 C 82 268 74 296 72 330" w={7.5} a={0.6} e={0.5} k={k + 'h1'} />
      <Z d="M -102 92 C -110 122 -106 146 -92 176 C -74 218 -64 262 -66 330" w={8.5} a={0.4} e={0.7} k={k + 'h2'} />
      {/* Knöchel als Bogen, je zwei kurze Falten */}
      <Z d="M 68 72 C 78 58 94 60 100 74 M 14 56 C 24 42 42 44 48 58 M -42 64 C -34 50 -16 50 -10 62 M -92 88 C -86 76 -70 76 -64 86" w={4} a={0.2} e={0.2} k={k + 'kn'} />
      <Z d="M 76 80 C 82 74 90 75 94 80 M 22 66 C 28 59 36 60 41 65 M -34 72 C -28 66 -20 66 -16 71" w={2.4} a={0.2} e={0.2} k={k + 'kn2'} />
      {/* Sehnen strahlen vom Handgelenk zu den Knöcheln, Adern kreuzen */}
      <Z d="M 82 98 C 70 140 48 184 34 220 M 30 86 C 26 130 18 176 14 210 M -24 92 C -20 134 -14 172 -8 206 M -74 108 C -62 146 -44 184 -30 212" w={3} a={0.7} e={0.05} m={0.25} k={k + 'se'} />
      <Z d="M 58 112 C 40 132 46 160 26 186 M -46 118 C -40 142 -52 160 -38 188" w={2} a={0.2} e={0.1} k={k + 'ad'} />
      <Z d="M -40 288 C -20 296 20 298 48 290 M 58 184 C 52 204 52 222 60 240" w={2.6} a={0.2} e={0.2} k={k + 'gl'} />
      <Z d={schraff([[-104, 120], [-90, 180], [-70, 250], [-66, 322]], [[-84, 124], [-66, 184], [-44, 254], [-38, 322]], 17, 'lhs')} w={2.4} a={0.8} e={0.1} k={k + 'sch'} />
    </g>
  );
};
const kuppeD = (y: number, h: number, w: number): Pt[] => [[-134, y - h], [-160 - w * 0.4, y - h - 1], [-176 - w, y - h * 0.4], [-177 - w, y + h * 0.45], [-162 - w * 0.4, y + h], [-138, y + h * 0.95], [-120, y + h * 0.5], [-115, y - h * 0.1], [-121, y - h * 0.72]];
const RechteHand: React.FC<{ziel: Pt; druck: number; schirm?: React.ReactNode; flip?: boolean; tief?: number; k: string}> = ({ziel, druck, schirm, flip, tief = 1, k}) => {
  const {w: W, h: H, r: R, rand: RD} = HANDY_NAH;
  const L1 = 136, L2 = 126;
  const ut = (tief - 1) * 1200;
  const zug = Math.max(0, 40 - ziel[0]) * 0.16; // Hand rückt nach, wenn der Daumen weit greift
  const MC: Pt = [220 - zug, 262 + (ziel[1] - 200) * 0.12];
  const IP = gelenk(MC, ziel, L1, L2, [330, -60]);
  const u1 = nrm(sub(IP, MC)), q1 = perp(u1), u2 = nrm(sub(ziel, IP));
  const aussen = add(MC, mul(q1, 44)), innen = sub(MC, mul(q1, 42));
  const Tip = add(ziel, mul(u2, 14));
  const FK: [number, number, number][] = [[-92, 29, 17], [-24, 32, 25], [48, 31, 20], [114, 26, 8]];
  return (
    <g>
      {/* Ärmel und Handgelenk hinter dem Gerät */}
      <Fl d="M 60 280 C 84 340 104 400 112 470 L 262 452 C 262 400 252 330 226 250 L 140 220 Z" />
      <Z d="M 72 296 C 92 344 106 400 113 470" w={7.6} a={0.3} e={0.7} k={k + 'w1'} />
      <Fl d={`M 98 452 L 270 430 C 310 640 390 900 500 1180 L ${n1(500 + ut * 0.39)} ${n1(1180 + ut)} L ${n1(150 + ut * 0.07)} ${n1(1200 + ut)} L 150 1200 C 130 920 112 660 98 452 Z`} c={ROT} />
      <Z d={`M 98 456 C 112 660 130 920 150 1200 L ${n1(150.1 + ut * 0.07)} ${n1(1200.1 + ut)}`} w={9} a={0.6} e={0.8} k={k + 'a1'} /><Z d={`M 270 432 C 310 640 390 900 500 1180 L ${n1(500.1 + ut * 0.39)} ${n1(1180.1 + ut)}`} w={8} a={0.6} e={0.8} k={k + 'a2'} />
      <Fl d="M 92 454 Q 186 470 272 428 L 284 486 Q 196 530 102 516 Z" c={ROT} />
      <Z d="M 92 454 Q 186 470 272 428 M 272 428 L 284 486 M 284 486 Q 196 530 102 516 M 102 516 L 92 454" w={6.4} a={0.6} e={0.6} k={k + 'a3'} />
      <Z d={schraff([[104, 460], [150, 464], [212, 454], [264, 434]], [[112, 516], [160, 520], [222, 506], [276, 488]], 15, 'rib')} w={2.6} a={0.5} e={0.4} k={k + 'a4'} />
      <Z d="M 112 548 C 150 570 200 566 238 548 M 290 540 C 262 566 226 580 200 580 M 128 640 C 160 668 206 672 236 662 M 334 700 C 300 730 262 744 232 742" w={4} a={0.8} e={0.05} m={0.2} k={k + 'a5'} />
      {/* Gerät */}
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={R} fill={TU} />
      <rect x={W / 2 - 2} y={-150} width={7} height={70} rx={3} fill={TU} />
      <foreignObject x={-W / 2 + RD} y={-H / 2 + RD} width={W - 2 * RD} height={H - 2 * RD}>
        <div style={{width: '100%', height: '100%', borderRadius: R - RD, overflow: 'hidden', background: '#fff', position: 'relative', transform: flip ? 'scaleX(-1)' : undefined}}>{schirm ?? <ProbeChat />}</div>
      </foreignObject>
      {/* Fingerkuppen am linken Rand: ungleich lang, Mittelfinger am weitesten vorn */}
      {FK.map(([yy, h, w], i) => {
        const nx = -143 - w * 0.25, ny = yy - 2, nh = h * 0.56;
        return (
          <g key={i} transform={`rotate(${n1(-7 + i * 4)} -130 ${yy})`}>
            <Fl d={K(kuppeD(yy, h, w), true)} /><Z d={K(kuppeD(yy, h, w), true).replace(' Z', '')} w={6.8} a={0.75} e={0.75} m={0.35} k={k + 'k' + i} />
            <Z d={`M ${n1(nx + 18)} ${n1(ny - nh)} C ${n1(nx - 6)} ${n1(ny - nh - 1)} ${n1(nx - 15)} ${n1(ny - nh * 0.6)} ${n1(nx - 15)} ${n1(ny)} C ${n1(nx - 15)} ${n1(ny + nh * 0.6)} ${n1(nx - 6)} ${n1(ny + nh + 1)} ${n1(nx + 18)} ${n1(ny + nh)} M ${n1(nx + 18)} ${n1(ny - nh)} C ${n1(nx + 25)} ${n1(ny - nh * 0.5)} ${n1(nx + 25)} ${n1(ny + nh * 0.5)} ${n1(nx + 18)} ${n1(ny + nh)}`} w={3.2} a={0.4} e={0.4} k={k + 'n' + i} />
            <Z d={`M ${n1(-168 - w * 0.9)} ${n1(yy - h * 0.4)} Q ${n1(-162 - w * 0.9)} ${yy} ${n1(-168 - w * 0.9)} ${n1(yy + h * 0.45)}`} w={2.4} a={0.2} e={0.2} k={k + 'g' + i} />
          </g>
        );
      })}
      {/* Daumenballen: läuft weich über die untere Ecke des Geräts */}
      <Fl d={`M ${P(aussen)} C 274 320 278 380 268 438 Q 200 462 118 458 C 106 420 98 392 92 366 C 112 340 140 318 ${P(innen)} Z`} />
      <Z d={`M ${P(aussen)} C ${P(add(aussen, mul(u1, -34)))} 280 372 269 438`} w={8.4} a={0.7} e={0.6} k={k + 'b1'} />
      <Z d={`M ${P(innen)} C ${P(add(innen, mul(u1, -26)))} 122 326 98 356 C 90 366 88 372 92 384`} w={5.4} a={0.6} e={0.15} m={0.3} k={k + 'b2'} />
      <Z d="M 238 352 C 226 372 206 384 184 386 M 246 378 C 232 396 214 406 196 408 M 128 408 C 150 418 180 420 204 414" w={2.6} a={0.5} e={0.05} m={0.3} k={k + 'b3'} />
      <Finger p={[add(MC, mul(u1, -8)), IP, Tip]} w={86} spitz={0.72 + druck * 0.03} falten={[1]} faltSeite={0.3} nagel={0.3} lw={7.6} k={k + 'd'} />
      <Fl d={`M ${P(add(aussen, mul(q1, -6)))} L ${P(add(innen, mul(q1, 6)))} L ${P(add(add(innen, mul(q1, 6)), mul(u1, -30)))} L ${P(add(add(aussen, mul(q1, -6)), mul(u1, -30)))} Z`} />
    </g>
  );
};
const ProbeChat: React.FC = () => (
  <svg width="100%" height="100%" viewBox="0 0 266 576">
    <rect width={266} height={576} fill={PAP} />
    <rect width={266} height={62} fill="#fff" /><circle cx={40} cy={38} r={15} fill={GR} /><rect x={64} y={32} width={84} height={11} rx={5.5} fill={TU} />
    <rect x={14} y={92} width={150} height={44} rx={13} fill="#fff" /><rect x={28} y={109} width={118} height={9} rx={4.5} fill={GR} />
    <rect x={92} y={152} width={160} height={62} rx={13} fill="#D9FDD3" /><rect x={106} y={168} width={132} height={9} rx={4.5} fill={TU} /><rect x={106} y={188} width={78} height={9} rx={4.5} fill={TU} />
    <rect x={14} y={352} width={238} height={36} rx={18} fill="#fff" stroke={GR} strokeWidth={1.5} /><rect x={32} y={365} width={104} height={9} rx={4.5} fill={TU} />
    <rect y={400} width={266} height={176} fill="#D5D2CB" />
    {[0, 1, 2].map((z) => Array.from({length: z === 2 ? 7 : 10 - z}, (_, i) => <rect key={z + '-' + i} x={(z === 0 ? 6 : z === 1 ? 19 : 44) + i * 25.6} y={410 + z * 41} width={21.5} height={33} rx={5} fill="#fff" />))}
    <rect x={66} y={534} width={134} height={31} rx={5} fill="#fff" />
  </svg>
);
export type HaendeProps = {x: number; y: number; s?: number; f: number; tippt?: boolean; ziel?: Pt; druck?: number; lenken?: number; greif?: number; klopf?: number; lenkrad?: boolean; schirm?: React.ReactNode; flip?: boolean; o?: number};
export const HaendeAmSteuer: React.FC<HaendeProps> = ({x, y, s = 1, f, tippt = true, ziel, druck = 0, lenken = 0, greif = 1, klopf = 0, lenkrad = true, schirm, flip, o = 1}) => {
  const br = atem(f, 4.4), fein = lenken + atem(f, 2.6, 0.4) * 0.9;
  const lauf = ziel ? {ziel: (flip ? [-ziel[0], ziel[1]] : ziel) as Pt, druck} : tippt ? tippLauf(f) : {ziel: [70, 128] as Pt, druck: 0};
  const R = 430, wo: Pt = dreh([0, -R], -17 + fein), handRot = -5 + fein * 0.8;
  const ein = 1 - smooth(greif) - 0.05 * Math.sin(Math.PI * c01(greif)) * (greif < 1 ? 1 : 0);
  const hp = add(HANDY_NAH.mitte, [0, ein * 1100 + lauf.druck * 5 - br * 2.5]);
  const gel = add(wo, dreh([3, 318], handRot));
  const tief = Math.max(1, 1.15 / s); // Ärmel reichen auch bei kleinem Maßstab bis unter den Bildrand
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      <Feder.Provider value={1 / Math.max(0.5, s)}>
        {lenkrad && <LenkradVorn drehung={fein} />}
        <Aermel s={add(gel, [-260 * tief, 1300 * tief])} e={add(gel, [-96, 420])} h={add(gel, [6, 40])} w={[300, 232, 158]} fill={ROT} k="lä" lw={9} kappe={false} innenFalten={false} schatten />
        <g transform={`translate(${P(wo)}) rotate(${n1(handRot)})`}><LinkeHandOben k="lh" klopf={klopf} /></g>
        <g transform={`translate(${P(hp)}) rotate(${n1(HANDY_NAH.rot + ein * 10 + lauf.druck * 0.4)})`}><RechteHand ziel={lauf.ziel} druck={lauf.druck} schirm={schirm} flip={flip} tief={tief} k="rh" /></g>
      </Feder.Provider>
    </g>
  );
};
const LenkradVorn: React.FC<{drehung: number}> = ({drehung}) => (
  <g transform={`rotate(${n1(drehung)})`}>
    <Fl d="M -396 -36 C -300 -58 -230 -96 -150 -104 L 150 -104 C 230 -96 300 -58 396 -36 L 392 44 C 310 40 250 60 176 104 L 62 156 L 48 400 L -48 400 L -62 156 L -176 104 C -250 60 -310 40 -392 44 Z" c={GR} />
    <Z d="M -396 -36 C -300 -58 -230 -96 -150 -104 L 150 -104 C 230 -96 300 -58 396 -36 M 392 44 C 310 40 250 60 176 104 L 62 156 L 48 400 M -48 400 L -62 156 L -176 104 C -250 60 -310 40 -392 44" w={7} a={0.7} e={0.7} k="lv1" />
    <Fl d="M -128 -84 C -60 -98 60 -98 128 -84 C 140 -20 116 66 84 100 C 40 118 -40 118 -84 100 C -116 66 -140 -20 -128 -84 Z" c={PAP} />
    <Z d="M -128 -84 C -60 -98 60 -98 128 -84 C 140 -20 116 66 84 100 C 40 118 -40 118 -84 100 C -116 66 -140 -20 -128 -84" w={5} a={0.7} e={0.7} k="lv2" />
    <circle r={430} fill="none" stroke={TU} strokeWidth={74} />
    <circle r={407} fill="none" stroke={GR} strokeWidth={3} strokeDasharray="17 11" strokeLinecap="round" />
  </g>
);

// =====================================================================================================
// UNFALLFAHRER IM KRANKENBETT. Halb aufgerichtet, Kopf links, Beine nach rechts unter der Decke, Blick nach rechts.
//   Ursprung (x, y) = Hüfte, 96 Einheiten über der Matratze (passt auf bettAnker(lehne).huefte aus AutoWelt, dort s = 0.316).
//   lehne = Winkel des Kopfteils in Grad wie in AutoWelt (40 liegt, 58 sitzt auf). unfallAnker(lehne) liefert Kopf, Matratze, Fuß.
//   daumen 0..1: gesunder Arm geht mit Schwung zum Daumen hoch. stolz 0..1: Brust hebt sich, Kopf geht nach hinten.
//   decke = false, wenn der Illustrator sie zeichnet.
// =====================================================================================================
const uH: Pt = [-10, 760]; // Hüfte im aufrechten Körperbau (Ursprung Kopf)
export const unfallAnker = (lehne = 52) => ({kopf: sub(dreh([0, 0], lehne - 90, uH), uH), matratze: 96, fuss: [905, -20] as Pt});
export type UnfallProps = {x: number; y: number; s?: number; f: number; lehne?: number; ausdruck?: Ausdruck; nach?: Ausdruck; uebergang?: number; blick?: Pt; sprich?: number; daumen?: number; stolz?: number; decke?: boolean; flip?: boolean; o?: number};
const schwung = (t: number) => { const u = c01(t); if (u <= 0) return 0; if (u >= 1) return 1; if (u < 0.18) return -0.05 * Math.sin((u / 0.18) * Math.PI * 0.5); const v = (u - 0.18) / 0.82; return 1 - 1.05 * Math.exp(-6.5 * v) * (Math.cos(8 * v) + 0.8 * Math.sin(8 * v)); };
const DaumenHoch: React.FC<{k: string}> = ({k}) => (
  // Linke Hand von der Handflächenseite: Handgelenk links unten, Finger eingerollt, Daumen steht nach oben
  <g>
    <Fl d="M -96 72 C -74 40 -62 4 -46 -18 L 30 -34 C 52 -20 56 20 46 60 L 4 76 C -26 82 -52 92 -72 112 Z" />
    <Z d="M -96 72 C -76 42 -66 6 -48 -22" w={6.4} a={0.6} e={0.4} k={k + '1'} /><Z d="M -72 112 C -52 92 -26 80 4 78" w={7} a={0.6} e={0.4} k={k + '2'} />
    <Finger p={[[-34, 14], [-27, -34], [-16, -76], [-22, -122]]} w={38} spitz={0.8} falten={[1, 2]} faltSeite={0.2} lw={5.6} k={k + 'd'} />
    <Fl d="M -56 20 C -50 -4 -44 -16 -36 -20 L -10 -18 L -14 30 Z" />
    <Z d="M -10 -20 C -14 2 -24 24 -44 40" w={3.6} a={0.7} e={0.1} m={0.3} k={k + 'b'} />
    {([[62, 21, 34], [40, 23, 42], [16, 24, 46], [-9, 23, 42]] as [number, number, number][]).map(([yy, h, w], i) => {
      const d = K([[-6, yy - h / 2], [w * 0.55, yy - h / 2 - 2], [w + 4, yy - h * 0.32], [w + 7, yy + h * 0.15], [w - 2, yy + h / 2], [w * 0.4, yy + h / 2 + 1], [-8, yy + h / 2], [-19, yy + h * 0.2], [-18, yy - h * 0.28]], true);
      return <g key={i}><Fl d={d} /><Z d={d.replace(' Z', '')} w={5} a={0.7} e={0.7} k={k + 'f' + i} />
        <Z d={`M ${n1(w * 0.62)} ${n1(yy - h * 0.34)} Q ${n1(w * 0.52)} ${yy} ${n1(w * 0.62)} ${n1(yy + h * 0.3)} M ${n1(w * 0.74)} ${n1(yy - h * 0.24)} Q ${n1(w * 0.68)} ${yy} ${n1(w * 0.74)} ${n1(yy + h * 0.2)}`} w={2} a={0.2} e={0.2} k={k + 'g' + i} />
        <Z d={`M ${-4} ${n1(yy - h * 0.26)} C ${-13} ${n1(yy - h * 0.24)} ${-13} ${n1(yy + h * 0.24)} ${-4} ${n1(yy + h * 0.26)}`} w={2} a={0.3} e={0.3} k={k + 'n' + i} /></g>;
    })}
  </g>
);
export const Unfallfahrer: React.FC<UnfallProps> = ({x, y, s = 1, f, lehne = 52, ausdruck = 'stolz', nach, uebergang, blick = [0.35, 0], sprich, daumen = 1, stolz = 1, decke = true, flip, o = 1}) => {
  const br = atem(f, 4.4, 0.6), st = schwung(stolz), dm = schwung(daumen);
  const id = 'uf' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const UL = 90 - lehne;
  const kipp = Math.min(34, UL - 6) - st * 6 + br * 0.4; // Kopf gleicht die Lehne fast aus, bei Stolz bleibt er weiter hinten
  const b = st * 10 + br * 2.4; // Brust weit
  const nack = dreh([-86, 34], kipp, [-40, 110]);
  const S2: Pt = [96, 292 - st * 6 - br * 2];
  const bild = (p: Pt) => add(dreh(p, UL), uH); // Bildrichtung (von der Hüfte aus) in die gekippte Zeichnung umrechnen
  const H2 = mixP(bild([236, -262]), bild([268, -560 - st * 14]), dm), hR = mix(UL + 58, UL + 3, dm);
  const g2 = add(H2, dreh([-84, 92], hR));
  const E2 = gelenk(S2, g2, 262, 236, bild([60, 300]));
  const RU: Pt[] = [[-92, 152], [-126, 180], [-140, 200], [-164, 262], [-182, 380], [-196, 520], [-200, 610], [-200, 690]];
  const BR: Pt[] = [[60, 178], [98, 206], [146, 230], [172 + b, 290], [178 + b, 390], [164 + b * 0.6, 520], [160, 620], [170, 720]];
  const hemd = `${K(RU)} L ${K([...BR].reverse()).slice(2)} Z`;
  const muster = Array.from({length: 96}, (_, i) => { const z = Math.floor(i / 8), xx = -196 + (i % 8) * 54 + (z % 2) * 27, yy = 232 + z * 48; return `M ${xx - 6} ${yy} L ${xx + 6} ${yy} M ${xx} ${yy - 6} L ${xx} ${yy + 6}`; }).join(' ');
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      <Feder.Provider value={strichMass(s)}>
        <g transform={`rotate(${n1(-UL)}) translate(${-uH[0]} ${-uH[1]})`}>
          <defs><clipPath id={id}><path d={hemd} /></clipPath></defs>
          {/* Hemd */}
          <Fl d={hemd} />
          <g clipPath={`url(#${id})`}><path d={muster} stroke={GR} strokeWidth={2.6} strokeLinecap="round" fill="none" /></g>
          <Z d={schraff([[-184, 400], [-194, 500], [-198, 590], [-200, 660]], [[-150, 410], [-154, 500], [-154, 590], [-156, 660]], 20, 'us')} w={2.4} a={0.8} e={0.1} k="ush" />
          <Z d={K(RU.slice(5))} w={8.6} a={0.6} e={0.8} k="ur1" /><Z d={K(RU.slice(0, 2))} w={7} a={0.5} e={0.7} k="ur0" /><Z d={K(BR)} w={7} a={0.3} e={0.6} k="ur2" />
          <Z d="M 150 372 C 122 392 92 402 60 402 M 158 420 C 134 446 106 460 74 466 M 150 640 C 110 668 60 678 10 670" w={3.4} a={0.8} e={0.05} m={0.2} k="uf1" />
          {/* gesunder Arm: kurzer Ärmel, freier Unterarm */}
          <Aermel s={S2} e={E2} h={g2} w={[92, 72, 50]} fill={PAP} k="ua2" kappe={false} rippen={false} innenFalten={false} haut />
          <KurzArm s={S2} e={E2} k="uk2" w={[116, 108]} />
          <g transform={`translate(${P(H2)}) rotate(${n1(hR)})`}><DaumenHoch k="ud" /></g>
          <KurzArm s={[-134, 280]} e={[-168, 520]} k="uk1" w={[132, 122]} schulterP={[-128, 184]} />
          <Gurte k="sg" br={br} />
          {/* Hals und V-Ausschnitt */}
          <Fl d={`M ${P(nack)} C ${n1(nack[0])} 92 -92 130 -98 150 L 0 286 L 64 180 C 46 162 36 142 34 112 L 10 60 Z`} />
          <Z d={schraff([[-60, 84], [-40, 112], [-12, 128], [28, 134]], [[-68, 124], [-44, 148], [-14, 166], [30, 158]], 12, 'uh')} w={2.5} a={0.7} e={0.1} k="uhs" />
          <Z d={`M ${P(nack)} C ${n1(nack[0])} 92 -92 128 -99 150`} w={6.4} a={0.4} e={0.4} k="uh1" /><Z d="M 32 122 C 36 146 46 164 62 180" w={5.6} a={0.4} e={0.5} k="uh2" />
          <Z d="M -62 100 C -46 146 -24 184 0 212 M 28 178 C 20 190 14 202 12 214 M -78 176 C -56 190 -34 206 -14 224 M 54 192 C 42 202 30 212 20 224" w={2.8} a={0.15} e={0.4} m={0.6} k="uh3" />
          <Z d="M -98 150 C -72 200 -38 250 0 290 M 64 180 C 48 222 26 260 0 290" w={6} a={0.6} e={0.6} k="uv" /><Z d="M -112 160 C -84 212 -48 266 0 312 C 32 280 60 236 78 190" w={2.8} a={0.4} e={0.4} k="uv2" />
          {/* verletzter Arm in der Schlinge */}
          <Schlinge k="sl" br={br} />
          {/* Kopf */}
          <g transform={`rotate(${n1(kipp)} -40 110) translate(${n1(-st * 4)} ${n1(-br * 1.4)})`}>
            <Kopf34 typ="unfall" ausdruck={ausdruck} nach={nach} uebergang={uebergang} blick={blick} blink={blinzeln(f, 12)} sprich={sprich} k="uko" />
          </g>
        </g>
        {decke && <Decke k="de" br={br} />}
      </Feder.Provider>
    </g>
  );
};
// Kurzer, weiter Hemdärmel, endet über dem Ellbogen
const KurzArm: React.FC<{s: Pt; e: Pt; w: [number, number]; k: string; schulterP?: Pt}> = ({s, e, w, k, schulterP}) => {
  const u = nrm(sub(e, s)), q = perp(u), l = len(sub(e, s)) * 0.7, m = add(s, mul(u, l));
  const A: Pt[] = [schulterP ?? add(s, mul(q, w[0] / 2)), add(add(s, mul(u, l * 0.45)), mul(q, w[0] / 2 + 4)), add(m, mul(q, w[1] / 2 + 8))];
  const B: Pt[] = [add(m, mul(q, -w[1] / 2 - 6)), add(add(s, mul(u, l * 0.5)), mul(q, -w[0] / 2 + 2)), add(add(s, mul(u, l * 0.2)), mul(q, -w[0] / 2 + 8))];
  const saum = `M ${P(A[2])} Q ${P(add(m, mul(u, 20)))} ${P(B[0])}`;
  const mu = [[0.35, 0.22], [0.35, -0.2], [0.62, 0], [0.62, 0.36], [0.62, -0.34]].map(([a, b]) => { const c = add(add(s, mul(u, l * a)), mul(q, w[0] * b)); return `M ${P(add(c, [-6, 0]))} L ${P(add(c, [6, 0]))} M ${P(add(c, [0, -6]))} L ${P(add(c, [0, 6]))}`; }).join(' ');
  return (
    <g>
      <Fl d={`${K(A)} Q ${P(add(m, mul(u, 20)))} ${P(B[0])} L ${K(B).slice(2)} Z`} />
      <path d={mu} stroke={GR} strokeWidth={2.6} strokeLinecap="round" />
      <Z d={K(A)} w={7.6} a={0.4} e={0.7} k={k + 'a'} /><Z d={K(B)} w={6.4} a={0.7} e={0.2} k={k + 'b'} />
      <Z d={saum} w={6} a={0.7} e={0.7} k={k + 's'} /><Z d={`M ${P(sub(A[2], mul(u, 13)))} Q ${P(add(m, mul(u, 6)))} ${P(sub(B[0], mul(u, 13)))}`} w={2.4} a={0.4} e={0.4} k={k + 's2'} />
    </g>
  );
};
const Schlinge: React.FC<{k: string; br: number}> = ({k, br}) => {
  const v = br * -1.6;
  return (
    <g transform={`translate(0 ${n1(v)})`}>
      {/* Gips an der Hand, dann Finger */}
      <Finger p={[[104, 470], [132, 446], [152, 432], [172, 424]]} w={29} spitz={0.8} falten={[2]} nagel={-0.2} lw={5} k={k + 'd'} />
      {([[546, 22, 26], [524, 24, 38], [500, 24, 42], [476, 23, 36]] as [number, number, number][]).map(([yy, w, l], i) => (
        <Finger key={i} p={[[108, yy + 4], [134, yy - 4], [134 + l * 0.6, yy + 3], [132 + l, yy + 16]]} w={w} spitz={0.84} falten={[1, 2]} nagel={-0.1} lw={4.8} k={k + 'f' + i} />
      ))}
      <Fl d="M 40 456 C 70 444 100 442 122 450 C 134 480 134 524 122 562 C 100 574 70 578 40 576 Z" />
      <Z d="M 40 456 C 70 444 100 442 122 450 C 134 480 134 524 122 562 C 100 574 70 578 40 576" w={6.4} a={0.5} e={0.6} k={k + 'gi'} />
      <Z d="M 108 449 C 119 482 119 528 108 566 M 82 450 C 92 486 92 532 82 572" w={2.4} a={0.3} e={0.3} k={k + 'gi2'} />
      {/* Tuch */}
      <Fl d="M -214 494 C -150 470 20 436 98 440 C 82 490 80 540 88 586 C 30 620 -90 664 -170 672 C -216 672 -238 640 -238 596 C -238 560 -228 522 -214 494 Z" c={GR} />
      <Z d="M -214 494 C -150 470 20 436 98 440 C 82 490 80 540 88 586" w={6.6} a={0.6} e={0.6} k={k + 't1'} />
      <Z d="M 88 586 C 30 620 -90 664 -170 672 C -216 672 -238 640 -238 596 C -238 560 -228 522 -214 494" w={9} a={0.6} e={0.5} k={k + 't2'} />
      <Z d="M -206 510 C -146 488 14 456 88 458" w={2.4} a={0.4} e={0.4} k={k + 't3'} />
      <Z d="M -232 596 C -180 590 -120 566 -74 532 M -222 634 C -160 628 -70 594 -10 548 M -180 664 C -110 650 -20 618 40 572 M -214 546 C -186 544 -160 536 -138 524 M 80 520 C 60 524 40 532 24 542" w={3.4} a={0.8} e={0.05} m={0.2} k={k + 't4'} />
    </g>
  );
};
// Decke mit umgeschlagenem Rand, Knie leicht angewinkelt
const Decke: React.FC<{k: string; br: number}> = ({k, br}) => {
  const oben: Pt[] = [[-196, 34], [-120, -96], [-30, -156 - br * 1.5], [96, -150 - br], [220, -190], [352, -250], [430, -226], [520, -150], [650, -104], [760, -104], [806, -158], [860, -168], [894, -120], [902, -30], [914, 96]];
  const flD = `${K(oben)} L -220 96 Z`;
  return (
    <g>
      <Fl d={flD} />
      <Z d={schraff([[430, -210], [520, -134], [650, -90], [750, -92]], [[404, -120], [500, -60], [640, -24], [742, -30]], 24, 'ds')} w={2.5} a={0.8} e={0.1} k={k + 's'} />
      <Z d={K(oben.slice(2))} w={8} a={0.5} e={0.8} k={k + '1'} />
      <Z d="M 350 -236 C 330 -150 270 -70 176 -10 M 372 -236 C 382 -140 350 -30 290 60 M 804 -150 C 760 -90 690 -50 610 -34 M 830 -156 C 828 -80 800 0 750 60 M 420 60 C 480 20 560 0 640 2 M 60 70 C 110 40 150 34 200 40" w={3.6} a={0.9} e={0.05} m={0.15} k={k + '2'} />
      {/* Umschlag */}
      <Fl d={`M -204 70 C -170 -40 -110 -130 -30 ${n1(-160 - br * 1.5)} C 0 -166 50 -160 74 -152 C 30 -90 -10 0 -30 96 L -214 96 Z`} />
      <Z d={`M -204 70 C -170 -40 -110 -130 -30 ${n1(-160 - br * 1.5)} C 0 -166 50 -160 74 -152`} w={7} a={0.5} e={0.6} k={k + '3'} /><Z d="M 74 -152 C 30 -90 -10 0 -30 96" w={7} a={0.6} e={0.7} k={k + '4'} />
      <Z d="M 52 -146 C 8 -86 -34 4 -52 96" w={2.4} a={0.4} e={0.4} k={k + '5'} />
      <Z d="M -30 -140 C -70 -80 -110 -10 -128 70 M 0 -130 C -36 -70 -64 -10 -78 40" w={3} a={0.7} e={0.05} m={0.2} k={k + '6'} />
    </g>
  );
};
// Schlingengurte: über die nahe Schulter und um den Hals, Kragen und Hals liegen darüber
const Gurte: React.FC<{k: string; br: number}> = ({k, br}) => (
  <g transform={`translate(0 ${n1(br * -1.6)})`}>
      {/* Gurte laufen über die nahe Schulter und um den Hals */}
      <Fl d="M 72 452 C 62 370 54 300 46 180 L 76 174 C 84 290 96 372 108 446 Z" c={GR} />
      <Z d="M 72 452 C 62 370 54 300 46 180 M 76 174 C 84 290 96 372 108 446" w={5} a={0.6} e={0.6} k={k + 'g'} />
      <Fl d="M -212 500 C -196 400 -164 280 -110 158 L -80 162 C -128 290 -154 400 -164 500 Z" c={GR} />
      <Z d="M -212 500 C -196 400 -164 280 -110 158 M -80 162 C -128 290 -154 400 -164 500" w={5} a={0.6} e={0.6} k={k + 'g2'} />
  </g>
);
