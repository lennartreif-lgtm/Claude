import React from 'react';
import {getLength, getPointAtLength} from '@remotion/paths';
import {noise2D} from '@remotion/noise';
import {Kopf34, Ausdruck} from './AutoFiguren';

// =====================================================================================================
// FIGUREN FÜR PAKET 37 "ICH MACH HIER ALLES ALLEIN" (Zeichner, 23.12.2026). CI 2.0 "Tusche auf Papier".
// Alle drei sind <g>-Gruppen für ein <svg> mit 1080 x 1920. x, y = Ursprung im Bild, s = Maßstab, f = Frame (nur Atmen und Blinzeln).
//
// 1. DuTeller, Ursprung = Augenhöhe, Kopfmitte. Reihenfolge: <DuTeller .../>  Teller  <DuTeller ... ebene="vorne" />, beide mit denselben Props.
//    Tellermitte im Bild: q = duTellerHand(pose, heben), dann [x + q[0] * s, y + q[1] * s].
//    pose 'schlag': TellerG ansicht "seite", b = 230 * s. 'halten': ansicht "vorn", b = 382 * s (bei s 1,15 etwa 440).
//    heben 0..1 und nach -1..1 (Nachschwung von Kopf, Haar, Ärmel) kommen fertig aus schlagLauf(f - aufprall):
//      Ausholen ab -16, oben bei -5 bis -3, Aufprall genau bei 0, danach 14 Frames Ausschwingen. Für einen kurzen Schlag schlagLauf(t, 0.6).
//    kipp = Grad, dreht Hand und Tellerrand gemeinsam um die Tellermitte (gleich TellerG neige).
//    ausdruck, zu + uebergang (Gesicht mischen), blick [x, y] (Tür [0.9, 0], zu uns [-0.7, 0], Teller oben [0.8, -0.4]), blink, sprich 0..1.
//    aufloesen 0..1: Kante läuft von oben nach unten, bei 'schlag' bis hinter die Thekenplatte, y der Kante: y + duKante(pose, aufloesen) * s.
//    fuellen 0..1 (nur mit aufloesen > 0): Kreis ab Tellermitte, bei 1 ist die Figur ganz voll. Danach aufloesen 0 setzen.
//    strichMass = Faktor auf 7 px Strich, 26 Strich, 18 Lücke. s der Figur ist schon verrechnet, nur Kamera und Einbettung nicht (Flurtür: 2.4).
//    aussparen = andereUmriss({...Props von Andere}): deine Linien laufen nicht durch den anderen hindurch (S7, solange er gestrichelt ist).
//    hilfslinien={false} lässt nur den äußeren Umriss stehen (ohne Haaransatz, Kinn, Kragen, Arm). duUmriss(pose, heben) = derselbe Pfad um (0, 0).
//
// 2. Andere, von hinten. Ursprung wie DuVonHinten: Haar oben y - 690 * s, Schultern x -+ 316 * s, Hosenbeine bis y + 800 * s.
//    Tür: 860/875, s 0.34. Flur: 320/992, s 0.8. S7: 215/1235, s 0.66.
//    kopf 0 gesenkt, 1 gehoben und etwas nach rechts gedreht (7 Frames). schreck 0..1: Schultern hoch (3 Frames hin, 6 zurück).
//    beutel > 0: rechte Hand trägt den Müllbeutel. beutelHoch 0..1: hebt ihn auf die Schulter (10 bis 11 Frames, linear einspeisen). Hand: andereHand(beutelHoch).
//    aufloesen, fuellen, strichMass wie oben. Der Beutel bleibt immer voll. fuellVon = Tellermitte in Einheiten der Figur, Vorgabe passt zu S7.
//
// 3. TellerHand, kommt von rechts, flip = von links. Ursprung = Fingerspitzen am Spieß, 62 px über dem obersten Teller.
//    Spieß im TellerStapelG (b 300) sitzt bei Stapelmitte - 61: x = Mitte - 61, y = 1150 - stapelOben(7, 300) - 62.
//    legen 0..0.6: holt aus und steckt den Spieß. Ab 0.6 übernimmt das Fähnchen im Stapel: faehnchenP = 0.45 + (legen - 0.6) * 1.4.
//    legen 0.6..1: Finger öffnen sich, Hand gibt das Tuch frei. Herein und hinaus bewegt der Cutter x. lang = Ärmellänge bis zur Bildkante.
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
// Linie bleibt im Bild kräftig genug, auch wenn die Figur klein steht
const feder = (s: number) => Math.min(1.25, Math.max(s, 0.6, Math.min(0.8, s * 1.6))) / Math.max(0.2, s);
const Feder = React.createContext(1);
const Z: React.FC<{d: string; w?: number; a?: number; e?: number; m?: number; c?: string; k?: string}> = ({d, w = 7, a = 0.45, e = 0.3, m = 0.5, c = TU, k = 'z'}) => { const q = React.useContext(Feder); return <path d={federzug(d, w * q, a, e, m, k)} fill={c} />; };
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
const fingerForm = (p: Pt[], w: number, spitz: number): Pt[] => {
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
  return [...L, ecke(1), tip, ecke(-1), ...R.reverse()];
};
const Finger: React.FC<FingerProps> = ({p, w, spitz = 0.82, falten = [], faltSeite = 0, nagel = null, lw = 6, k}) => {
  const d = K(fingerForm(p, w, spitz), false, 0.95), n = p.length - 1;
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

// ---------- Ärmel: Form getrennt von der Zeichnung, damit der Umriss dieselben Punkte benutzt ----------
// sg = feste Außenseite (1 oder -1), wenn der Arm sich durch die Strecklage bewegt. Ohne Angabe ist außen, wo der Ellbogen hinzeigt.
type ArmMass = {s: Pt; e: Pt; h: Pt; w: [number, number, number]; schulterP?: Pt; sg?: 1 | -1};
const armForm = ({s, e, h, w, schulterP, sg}: ArmMass) => {
  const u1 = nrm(sub(e, s)), u2 = nrm(sub(h, e)), q1 = perp(u1), q2 = perp(u2);
  const kreuz = u1[0] * u2[1] - u1[1] * u2[0], bi = kreuz > 0 ? 1 : -1, ii = sg ? -sg : bi;
  const beug = c01(Math.abs(Math.asin(Math.max(-1, Math.min(1, kreuz)))) / 1.2 + (u1[0] * u2[0] + u1[1] * u2[1] < 0 ? 0.5 : 0));
  const L1 = len(sub(e, s)), L2 = len(sub(h, e));
  const aus = (p: Pt, q: Pt, b: number) => add(p, mul(q, -ii * b)), inn = (p: Pt, q: Pt, b: number) => add(p, mul(q, ii * b));
  const bis = nrm(sub(u1, u2)), kn = beug > 0.15;
  const spitze = add(e, mul(bis, w[1] * 0.56)), kehle = sub(e, mul(bis, w[1] * 0.42));
  const eA = kn ? (bi === ii ? spitze : kehle) : aus(e, q1, w[1] / 2), eI = kn ? (bi === ii ? kehle : spitze) : inn(e, q1, w[1] / 2);
  const vor = sub(h, mul(u2, w[2] * 0.42));
  const aussen: Pt[] = [aus(add(s, mul(u1, L1 * 0.05)), q1, w[0] / 2), aus(add(s, mul(u1, L1 * 0.5)), q1, (w[0] + w[1]) / 4 + 3), eA,
    aus(add(e, mul(u2, L2 * 0.45)), q2, (w[1] + w[2]) / 4 + 5), aus(sub(vor, mul(u2, w[2] * 0.3)), q2, w[2] / 2 + 7), aus(vor, q2, w[2] / 2 - 2)];
  const innen: Pt[] = [inn(vor, q2, w[2] / 2 - 2), inn(sub(vor, mul(u2, w[2] * 0.3)), q2, w[2] / 2 + 6), inn(add(e, mul(u2, L2 * 0.5)), q2, (w[1] + w[2]) / 4 + 2), eI,
    inn(add(s, mul(u1, L1 * 0.5)), q1, (w[0] + w[1]) / 4), inn(add(s, mul(u1, L1 * 0.16)), q1, w[0] / 2 - 2)];
  if (schulterP) aussen.splice(0, 1, schulterP, add(mixP(schulterP, aussen[1], 0.34), mul(q1, -ii * w[0] * 0.13)));
  const bw = w[2] / 2;
  const bund: Pt[] = [aus(vor, q2, bw), aus(h, q2, bw * 0.97), inn(h, q2, bw * 0.97), inn(vor, q2, bw)];
  return {u1, u2, q2, beug, L2, aus, inn, eSpitze: spitze, eInnen: kehle, vor, aussen, innen, bund, flaeche: [...aussen, ...innen]};
};
const Arm: React.FC<ArmMass & {fill: string; k: string; lw?: number; schatten?: boolean}> = ({fill, k, lw = 8, schatten, ...m}) => {
  const {e, w, schulterP} = m, {u1, u2, q2, beug, L2, aus, inn, eSpitze, eInnen, vor, aussen, innen, bund} = armForm(m);
  const dA = K(aussen), dI = K(innen), mitte = mixP(innen[innen.length - 1], aussen[0], 0.5);
  const strahl = (von: Pt, ri: Pt, l: number, bieg: number) => { const z = add(von, mul(ri, l)); return `M ${P(von)} Q ${P(add(mixP(von, z, 0.5), mul(perp(ri), bieg)))} ${P(z)}`; };
  const nb = nrm(sub(eSpitze, eInnen));
  const fb = beug > 0.12 ? [strahl(add(eInnen, mul(nb, 4)), nrm(dreh(nb, 6)), w[1] * 0.62, 9), strahl(sub(eInnen, mul(u1, 16)), nrm(sub(nb, mul(u1, 0.75))), w[1] * 0.44, -8),
    strahl(add(eInnen, mul(u2, 18)), nrm(add(nb, mul(u2, 0.8))), w[1] * 0.5, 8), strahl(sub(eInnen, mul(u1, 40)), nrm(sub(nb, mul(u1, 1.4))), w[1] * 0.28, -5)].join(' ') : '';
  const st = sub(vor, mul(u2, w[2] * 0.28)), st2 = sub(vor, mul(u2, w[2] * 0.62));
  const fs = `M ${P(aus(st, q2, w[2] * 0.52))} Q ${P(add(st, mul(u2, 9)))} ${P(inn(st, q2, w[2] * 0.1))} M ${P(inn(st2, q2, w[2] * 0.54))} Q ${P(add(st2, mul(u2, 11)))} ${P(aus(st2, q2, w[2] * 0.06))}`;
  const [a0, a1, i1, i0] = bund, kr = mul(u2, 6);
  const buend = `M ${P(a0)} L ${P(a1)} Q ${P(add(mixP(a1, i1, 0.5), kr))} ${P(i1)} L ${P(i0)} Q ${P(add(mixP(a0, i0, 0.5), kr))} ${P(a0)}`;
  const rip = Array.from({length: 7}, (_, i) => { const t = 0.11 + i * 0.13, y = 3.6 * (1 - (2 * t - 1) ** 2); return `M ${P(add(mixP(a0, i0, t), mul(u2, y + 2)))} L ${P(add(mixP(a1, i1, t), mul(u2, y - 3)))}`; }).join(' ');
  return (
    <g>
      <Fl d={`${dA} L ${dI.slice(2)} ${schulterP ? `Q ${P(add(mitte, mul(u1, -8)))}` : 'L'} ${P(aussen[0])} Z`} c={fill} />
      <Z d={dA} w={lw} a={0.35} e={0.6} m={0.45} k={k + 'a'} />
      <Z d={dI} w={lw * 0.86} a={0.6} e={0.25} m={0.4} k={k + 'i'} />
      {schatten && <Z d={schraff([aus(add(e, mul(u2, w[1] * 0.1)), q2, w[1] * 0.47), aus(add(e, mul(u2, L2 * 0.4)), q2, (w[1] + w[2]) / 4 + 2), aus(sub(vor, mul(u2, 26)), q2, w[2] / 2 + 3)],
        [aus(add(e, mul(u2, w[1] * 0.32)), q2, w[1] * 0.2), aus(add(e, mul(u2, L2 * 0.46)), q2, w[1] * 0.17), aus(sub(vor, mul(u2, 14)), q2, w[2] * 0.22)], 15, k + 'sh')} w={lw * 0.3} a={0.8} e={0.1} k={k + 'h'} />}
      <Z d={fb} w={lw * 0.48} a={0.9} e={0.05} m={0.15} k={k + 'f'} /><Z d={fs} w={lw * 0.42} a={0.8} e={0.05} m={0.2} k={k + 'g'} />
      <Fl d={buend + ' Z'} c={fill} /><Z d={buend} w={lw * 0.68} a={0.7} e={0.7} k={k + 'b'} /><Z d={rip} w={lw * 0.28} a={0.3} e={0.3} k={k + 'r'} />
    </g>
  );
};
// Arm aus zwei Gliedern: der Unterarm liegt vor dem Oberarm. Bleibt auch gefaltet sauber (Beutel über die Schulter).
const gliederForm = ({s, e, h, w, schulterP}: ArmMass) => {
  const u1 = nrm(sub(e, s)), u2 = nrm(sub(h, e)), a = mul(perp(u1), e[0] >= s[0] ? -1 : 1), b = mul(perp(u2), -1), L1 = len(sub(e, s)), L2 = len(sub(h, e)), r = w[1] / 2;
  const pt = (o: Pt, u: Pt, q: Pt, l: number, v: number) => add(add(o, mul(u, l)), mul(q, v));
  const oben: Pt[] = [schulterP ?? pt(s, u1, a, 0, w[0] / 2), pt(s, u1, a, L1 * 0.34, w[0] * 0.49), pt(s, u1, a, L1 * 0.72, r * 1.06), pt(e, u1, a, r * 0.3, r * 0.94), pt(e, u1, a, r * 0.86, r * 0.5), pt(e, u1, a, r, 0), pt(e, u1, a, r * 0.86, -r * 0.5), pt(e, u1, a, r * 0.2, -r * 0.94), pt(s, u1, a, L1 * 0.66, -r * 1.02), pt(s, u1, a, L1 * 0.2, -w[0] * 0.44)];
  const vor = sub(h, mul(u2, w[2] * 0.42)), Lv = Math.max(10, L2 - w[2] * 0.42), hb = w[2] / 2;
  const sa: Pt[] = [pt(e, u2, b, -r * 0.1, r * 0.95), pt(e, u2, b, Lv * 0.5, (r + hb) / 2 + 4), pt(e, u2, b, Lv * 0.86, hb + 6), pt(e, u2, b, Lv, hb - 2)];
  const si: Pt[] = sa.map((_, i) => pt(e, u2, b, [-r * 0.1, Lv * 0.5, Lv * 0.86, Lv][i], -[r * 0.95, (r + hb) / 2 + 2, hb + 6, hb - 2][i]));
  const kappe: Pt[] = [pt(e, u2, b, -r * 0.62, -r * 0.62), pt(e, u2, b, -r * 0.88, 0), pt(e, u2, b, -r * 0.62, r * 0.62)];
  const bund: Pt[] = [pt(vor, u2, b, 0, hb), pt(h, u2, b, 0, hb * 0.97), pt(h, u2, b, 0, -hb * 0.97), pt(vor, u2, b, 0, -hb)];
  return {u1, u2, a, b, oben, sa, si, kappe, bund, r, Lv, unten: [...sa, ...[...si].reverse(), ...kappe], pt};
};
const ArmZwei: React.FC<ArmMass & {fill: string; k: string}> = ({fill, k, ...m}) => {
  const {u2, b, oben, sa, si, bund, unten, r, Lv, pt} = gliederForm(m), [a0, a1, i1, i0] = bund, kr = mul(u2, 6), e = m.e;
  const buend = `M ${P(a0)} L ${P(a1)} Q ${P(add(mixP(a1, i1, 0.5), kr))} ${P(i1)} L ${P(i0)} Q ${P(add(mixP(a0, i0, 0.5), kr))} ${P(a0)}`;
  const rip = Array.from({length: 7}, (_, i) => { const t = 0.11 + i * 0.13; return `M ${P(add(mixP(a0, i0, t), mul(u2, 5)))} L ${P(add(mixP(a1, i1, t), mul(u2, -1)))}`; }).join(' ');
  return (
    <g>
      <Fl d={K(oben) + ' Z'} c={fill} /><Z d={K(oben)} w={7.8} a={0.4} e={0.2} m={0.5} k={k + 'o'} />
      <Fl d={K(unten, true)} c={fill} />
      <Z d={K(sa)} w={7.4} a={0.25} e={0.6} k={k + 'a'} /><Z d={K(si)} w={7.4} a={0.25} e={0.6} k={k + 'i'} />
      {Lv > 60 && <Z d={`M ${P(pt(e, u2, b, Lv * 0.7, m.w[2] * 0.52))} Q ${P(pt(e, u2, b, Lv * 0.78, 0))} ${P(pt(e, u2, b, Lv * 0.7, -m.w[2] * 0.1))} M ${P(pt(e, u2, b, r * 0.2, -r * 0.8))} Q ${P(pt(e, u2, b, r * 0.5, -r * 0.1))} ${P(pt(e, u2, b, r * 0.4, r * 0.4))}`} w={3.4} a={0.8} e={0.05} m={0.2} k={k + 'f'} />}
      <Fl d={buend + ' Z'} c={fill} /><Z d={buend} w={5.4} a={0.7} e={0.7} k={k + 'b'} /><Z d={rip} w={2.2} a={0.3} e={0.3} k={k + 'r'} />
    </g>
  );
};
const bundRing = (b: Pt[]) => b.flatMap((p, i) => [p, mixP(p, b[(i + 1) % 4], 0.34), mixP(p, b[(i + 1) % 4], 0.67)]);

// ---------- Umriss aus Teilflächen: was in einem anderen Teil liegt, fällt weg, der Rest wird zu einer Linie verkettet ----------
const dicht = (pts: Pt[], schritt = 4): Pt[] => { // geschlossene weiche Kurve als dichte Punktfolge, immer im selben Drehsinn
  const n = pts.length, g = (i: number) => pts[((i % n) + n) % n], roh: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), m = Math.max(1, Math.ceil(len(sub(p2, p1)) / schritt));
    for (let j = 0; j < m; j++) {
      const t = j / m, t2 = t * t, t3 = t2 * t;
      const h = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
      roh.push([h(p0[0], p1[0], p2[0], p3[0]), h(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  const fl = roh.reduce((s, p, i) => { const q = roh[(i + 1) % roh.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  return fl < 0 ? roh.reverse() : roh;
};
const drin = (p: Pt, poly: Pt[]) => {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) r = !r;
  }
  return r;
};
const alsD = (l: Pt[]) => 'M ' + l.map(P).join(' L ');
const umrissAus = (teile: Pt[][], unten: number): string => {
  const poly = teile.map((t) => dicht(t));
  const zuege: Pt[][] = [];
  poly.forEach((t, i) => {
    const frei = t.map((p) => p[1] <= unten && !poly.some((o, j) => j !== i && drin(p, o)));
    if (frei.every(Boolean)) { zuege.push([...t, t[0]]); return; }
    const start = frei.findIndex((v, j) => v && !frei[(j - 1 + t.length) % t.length]);
    if (start < 0) return;
    let zug: Pt[] = [];
    for (let j = 0; j < t.length; j++) {
      const q = (start + j) % t.length;
      if (frei[q]) zug.push(t[q]); else if (zug.length) { zuege.push(zug); zug = []; }
    }
    if (zug.length) zuege.push(zug);
  });
  // Verketten: Ende eines Zugs an den nächsten Anfang, Beginn unten links. Reste unter 60 fallen weg.
  zuege.sort((a, b) => (Math.round(b[0][1] / 9) - Math.round(a[0][1] / 9)) || (a[0][0] - b[0][0]));
  const ketten: Pt[][] = [];
  while (zuege.length) {
    let kette = zuege.splice(0, 1)[0];
    for (;;) {
      const e = kette[kette.length - 1];
      let best = -1, bd = 17;
      zuege.forEach((q, i) => { const d = len(sub(q[0], e)); if (d < bd) { bd = d; best = i; } });
      if (best < 0) break;
      kette = kette.concat(zuege.splice(best, 1)[0]);
    }
    let L = 0;
    for (let i = 1; i < kette.length; i++) L += len(sub(kette[i], kette[i - 1]));
    if (L > 60) ketten.push(kette);
  }
  // Nahtstellen zwischen den Teilen glätten, sonst zackt die Strichelung an Bündchen und Haarspitzen
  const glatt = (l: Pt[]) => l.map((p, i) => { const n = Math.min(4, i, l.length - 1 - i); let a: Pt = [0, 0]; for (let j = -n; j <= n; j++) a = add(a, l[i + j]); return n ? mul(a, 1 / (2 * n + 1)) : p; });
  return ketten.map((k) => alsD(glatt(glatt(k)))).join(' ');
};
// ---------- Auflösen und Füllen: eine Figur, zwei Zustände, harte Kanten ----------
// kante = y der Kante (darüber Umriss, darunter voll), null = ganz voll. kreis = Bereich, in dem die Figur wieder voll ist.
const Zustand: React.FC<{voll: React.ReactNode; umriss: string; innen?: string; kante: number | null; kreis?: {c: Pt; r: number} | null; linie: number}> = ({voll, umriss, innen, kante, kreis, linie}) => {
  const id = 'zs' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (kante === null) return <>{voll}</>;
  const W = 4000, ganz = kante > 2000;
  const kr = kreis && kreis.r > 0 ? `M ${n1(kreis.c[0] - kreis.r)} ${n1(kreis.c[1])} a ${n1(kreis.r)} ${n1(kreis.r)} 0 1 0 ${n1(2 * kreis.r)} 0 a ${n1(kreis.r)} ${n1(kreis.r)} 0 1 0 ${n1(-2 * kreis.r)} 0 Z` : '';
  return (
    <g>
      <defs>
        <clipPath id={id + 'v'}><path d={`${ganz ? '' : `M ${-W} ${n1(kante)} H ${W} V ${W} H ${-W} Z`} ${kr}`} /></clipPath>
        <clipPath id={id + 'o'}><rect x={-W} y={-W} width={2 * W} height={W + Math.min(kante, W)} /></clipPath>
        {kr && <clipPath id={id + 'k'}><path clipRule="evenodd" d={`M ${-W} ${-W} H ${W} V ${W} H ${-W} Z ${kr}`} /></clipPath>}
      </defs>
      {umriss && <g clipPath={`url(#${id}o)`}><g clipPath={kr ? `url(#${id}k)` : undefined}>
        {innen && <path d={innen} fill="none" stroke={TU} strokeWidth={n1(3.6 * linie)} strokeDasharray={`${n1(11 * linie)} ${n1(12 * linie)}`} strokeLinecap="round" strokeLinejoin="round" />}
        <path d={umriss} fill="none" stroke={TU} strokeWidth={n1(7 * linie)} strokeDasharray={`${n1(19 * linie)} ${n1(25 * linie)}`} strokeLinecap="round" strokeLinejoin="round" />
      </g></g>}
      {(!ganz || kr) && <g clipPath={`url(#${id}v)`}>{voll}</g>}
    </g>
  );
};
const SPEICHER = new Map<string, {aussen: string; innen: string}>();
const merke = (key: string, f: () => {aussen: string; innen: string}) => { const h = SPEICHER.get(key); if (h) return h; const r = f(); if (SPEICHER.size > 400) SPEICHER.clear(); SPEICHER.set(key, r); return r; };

// =====================================================================================================
// 1. DU TELLER
// =====================================================================================================
export type Pose = 'schlag' | 'halten';
export const DU_TELLER = {b: 230, dicke: 26, r: 191}; // Seitenansicht (schlag) und Vorderansicht (halten) in Einheiten der Figur
export const duTellerHand = (pose: Pose, heben = 0): Pt => (pose === 'halten' ? [0, 365] : mixP([310, 180], [295, -60], heben));
export const schlagLauf = (t: number, hoch = 1): {heben: number; nach: number} => {
  if (t <= -16) return {heben: 0, nach: 0};
  if (t < -5) { const u = (t + 16) / 11; return {heben: hoch * (u < 0.16 ? -0.03 * Math.sin((u / 0.16) * Math.PI) : smooth((u - 0.16) / 0.84)), nach: -0.35 * Math.sin(u * Math.PI)}; }
  if (t < -3) return {heben: hoch * (1 + 0.05 * Math.sin(((t + 5) / 2) * Math.PI * 0.5)), nach: 0.12};
  if (t < 0) { const u = (t + 3) / 3; return {heben: hoch * 1.05 * (1 - u * u), nach: -0.9 * u}; }
  return {heben: hoch * 0.07 * Math.max(0, Math.sin((t / 5) * Math.PI)) * Math.exp(-t / 5), nach: Math.cos((t / 7) * Math.PI) * Math.exp(-t / 7)};
};
const duMass = (pose: Pose, heben: number, br: number, nach: number, kipp: number) => {
  const T = duTellerHand(pose, heben), h1 = Math.max(0, Math.min(1.1, heben));
  const sack = nach * 7; // Körper gibt beim Aufprall nach
  if (pose === 'halten') {
    const seite = (q: 1 | -1) => {
      const W: Pt = add(T, [q * DU_TELLER.r * Math.cos(0.9), DU_TELLER.r * Math.sin(0.9)]); // Griff am unteren Rand
      return {W, gel: add(W, dreh([q * 95, 0], q * 22)), rot: q * 22};
    };
    const l = seite(-1), r = seite(1);
    return {T, sack, l, r,
      armL: {s: [-142, 284 - br * 1.5], e: [-304, 494], h: l.gel, w: [132, 112, 80], schulterP: [-138, 197 - br * 1.4]} as ArmMass,
      armR: {s: [122, 292 - br * 1.5], e: [296, 498], h: r.gel, w: [126, 110, 80], schulterP: [106, 210 - br * 1.4]} as ArmMass};
  }
  const rot = mix(5, -15, h1) + kipp - nach * 5;
  const W = add(T, dreh([-DU_TELLER.b / 2 + 3, -3], kipp)), gel = add(W, dreh([-78, 119], rot));
  const S1: Pt = [-138 + h1 * 6, 282 - h1 * 16 - br * 1.5 + sack];
  return {T, sack, W, rot,
    armL: {s: S1, e: add(gelenk(S1, gel, 262, 238, [240, 900]), [0, nach * 9]), h: gel, w: [132, 110, 74], schulterP: [-140 + h1 * 4, 196 - h1 * 14 - br * 1.4 + sack]} as ArmMass,
    armR: {s: [104, 296 - br * 1.5 + sack], e: [154, 480], h: [132, 700], w: [108, 92, 70], schulterP: [96, 208 - br * 1.4 + sack]} as ArmMass};
};
const RUMPF: Pt[] = [[-92, 152], [-128, 182], [-154, 200], [-180, 258], [-182, 380], [-178, 520], [-180, 640], [-184, 760]];
const BRUST: Pt[] = [[58, 178], [96, 206], [146, 232], [168, 290], [166, 400], [152, 520], [148, 640], [158, 760]];
// Hand am Tellerrand, Seitenansicht. Ursprung = linkes Ende des Rands, Teller läuft nach +x, Daumen oben, Finger darunter, Handgelenk (-78, 119)
const GRIFF_FINGER: [Pt[], number][] = [
  [[[-22, 24], [16, 12], [42, 16], [62, 24]], 24], [[[-24, 48], [16, 34], [44, 39], [62, 48]], 25], [[[-22, 71], [14, 57], [40, 62], [56, 70]], 24], [[[-16, 92], [12, 80], [32, 84], [46, 90]], 21]];
const GRIFF_MASSE: Pt[] = [[-30, 10], [14, -1], [46, 3], [70, 15], [76, 34], [74, 54], [68, 74], [56, 92], [34, 97], [4, 98], [-24, 104], [-40, 60]]; // vier Finger als eine Form, nur für den Umriss
const GRIFF_DAUMEN: Pt[] = [[-66, 52], [-52, 6], [-20, -20], [34, -23]];
const GRIFF_BLOCK: Pt[] = [[-96, 101], [-80, 66], [-64, 34], [-52, 12], [-26, 8], [-10, 22], [-8, 62], [-14, 98], [-34, 112], [-50, 128], [-62, 146]];
const GriffHand: React.FC<{k: string}> = ({k}) => (
  <g>
    <Finger p={GRIFF_DAUMEN} w={33} spitz={0.74} falten={[2]} nagel={-0.35} lw={5.4} k={k + 'd'} />
    <Fl d={K(GRIFF_BLOCK) + ' Z'} />
    <Z d="M -96 102 C -82 72 -72 48 -68 30" w={6.2} a={0.5} e={0.4} k={k + 'h1'} />
    {GRIFF_FINGER.slice().reverse().map(([p, w], i) => <Finger key={i} p={p} w={w} spitz={0.84} falten={[1, 2]} nagel={-0.15} lw={4.8} k={k + 'f' + i} />)}
    <Fl d="M -92 104 C -78 72 -62 46 -46 28 C -36 18 -26 14 -18 16 C -10 26 -14 32 -16 38 C -12 48 -14 58 -16 62 C -10 72 -12 80 -14 86 C -10 96 -16 104 -26 108 C -42 116 -52 130 -62 144 Z" />
    <Z d="M -63 146 C -54 132 -42 120 -28 112 C -18 106 -10 102 -8 96" w={6.4} a={0.6} e={0.4} k={k + 'h2'} />
    <Z d="M -16 22 C -10 28 -11 35 -17 38 M -17 46 C -10 51 -11 59 -17 62 M -15 70 C -8 75 -8 82 -14 86" w={3} a={0.3} e={0.3} k={k + 'kn'} />
    <Z d="M -30 32 C -42 48 -54 66 -62 82 M -30 56 C -42 68 -52 80 -60 92 M -28 80 C -38 88 -46 96 -54 106" w={2.1} a={0.4} e={0.05} m={0.2} k={k + 'se'} />
    <Z d="M -46 30 C -50 20 -48 10 -40 2" w={2.8} a={0.3} e={0.1} k={k + 'ba'} />
  </g>
);
// Hand hält den Teller von vorn. Ursprung = Randpunkt, linke Bildseite, +x zeigt zur Tellermitte. Finger dahinter, Daumen davor.
const HALT_BLOCK: Pt[] = [[-104, -35], [-66, -42], [-30, -56], [8, -60], [44, -40], [50, 6], [36, 44], [0, 54], [-40, 46], [-70, 36], [-104, 34]];
const HALT_DAUMEN: Pt[] = [[-66, -6], [-34, -34], [4, -40], [52, -26]];
const HaltHand: React.FC<{k: string; vorne?: boolean}> = ({k, vorne}) => vorne ? (
  <g>
    <Finger p={HALT_DAUMEN} w={42} spitz={0.74} falten={[2]} nagel={0.2} lw={6} k={k + 'd'} />
    <Fl d="M -78 -30 C -68 -33 -58 -36 -50 -38 C -34 -28 -24 -16 -22 0 C -34 14 -50 22 -66 24 L -80 20 Z" />
    <Z d="M -24 -8 C -28 6 -38 16 -52 22" w={3} a={0.5} e={0.05} m={0.2} k={k + 'db'} /><Z d="M -66 -20 C -62 -8 -62 6 -66 16" w={2.4} a={0.2} e={0.2} k={k + 'dg'} />
  </g>
) : (
  <g>
    <Fl d={K(HALT_BLOCK, true)} />
    <Z d={K(HALT_BLOCK.slice(0, 5))} w={6.8} a={0.5} e={0.6} k={k + 'a'} /><Z d={K(HALT_BLOCK.slice(5))} w={7} a={0.5} e={0.6} k={k + 'b'} />
    <Z d="M -36 44 C -32 34 -24 28 -14 26 M -2 52 C 0 42 6 36 14 34" w={2.8} a={0.8} e={0.05} m={0.2} k={k + 'c'} />
  </g>
);
// Kopfumriss: dieselben Punkte wie in Kopf34
const KOPF_GESICHT: Pt[] = [[66, -86], [78, -62], [84, -38], [80, -14], [83, 8], [89, 27], [84, 54], [75, 78], [70, 98], [57, 117], [33, 125], [8, 122], [-20, 109], [-46, 86], [-56, 58], [-60, 26]];
const KOPF_ANSATZ: Pt[] = [[68, -80], [44, -87], [20, -82], [-2, -73], [-19, -57], [-27, -38], [-32, -18], [-38, 10], [-46, 14], [-49, -8], [-60, -20], [-76, -12], [-82, 12], [-80, 36], [-88, 47]];
const kopfHaar = (hs: number): Pt[] => [[68, -80], [90 + hs, -98], [85 + hs, -126], [50 + hs, -143], [2 + hs * 0.6, -149], [-48, -143], [-92, -119], [-116, -78], [-120, -26], [-108, 16], [-99, 40], [-88, 47]];
type DuLage = ReturnType<typeof duMass>;
const duKopfLage = (heben: number, nach: number, br: number, pose: Pose) => ({v: [nach * 3, nach * 9 - br * 1.6 - (pose === 'schlag' ? heben * 6 : 0)] as Pt, rot: br * 0.4 + nach * 5 - (pose === 'schlag' ? heben * 2.5 : 0), haar: -nach * 0.9});
const duTeile = (m: DuLage, pose: Pose, kl: ReturnType<typeof duKopfLage>, br: number) => {
  const kp = (p: Pt) => add(dreh(p, kl.rot, [-40, 100]), kl.v), v = (p: Pt): Pt => [p[0], p[1] - br * 1.4 + (p[1] < 500 ? m.sack : 0)];
  const hand: Pt[][] = [];
  if (m.W && m.rot !== undefined) {
    const {W, rot} = m, h = (p: Pt) => add(W, dreh(p, rot));
    hand.push(GRIFF_BLOCK.map(h), fingerForm(GRIFF_DAUMEN, 33, 0.74).map(h), GRIFF_MASSE.map(h));
  } else if (m.l && m.r) {
    const {l, r} = m;
    hand.push(HALT_BLOCK.map((p) => add(l.W, dreh(p, l.rot))), HALT_BLOCK.map((p) => add(r.W, dreh([-p[0], p[1]], r.rot))));
  }
  const arme = [m.armL, m.armR].map((a) => { if (pose === 'halten') { const g = gliederForm(a); return {teile: [g.oben, g.unten], bund: g.bund}; } const g = armForm(a); return {teile: [g.flaeche], bund: g.bund}; });
  return {
    haar: kopfHaar(kl.haar * 5).map(kp), kopf: [...KOPF_GESICHT.map(kp), kp([-96, 30]), kp([-80, -60]), kp([0, -110])],
    hals: [kp([-86, 34]), v([-92, 120]), v([-100, 150]), v([-60, 232]), v([20, 236]), v([72, 196]), v([60, 176]), v([40, 150]), v([31, 122]), kp([10, 60])],
    rumpf: [...RUMPF.map(v), ...[...BRUST].reverse().map(v)], armP: arme.map((a) => a.teile[0]), armT: arme.flatMap((a) => a.teile), bund: arme.map((a) => bundRing(a.bund)), hand,
    inKopf: [K(KOPF_ANSATZ.map(kp)), K(KOPF_GESICHT.slice(8).map(kp)), K([v([-98, 156]), v([-84, 192]), v([-44, 220]), v([4, 226]), v([44, 206]), v([62, 180])])],
  };
};
const DU_UNTEN = 700;
const duLinien = (pose: Pose, heben: number, br = 0, nach = 0, kipp = 0) => merke(['du', pose, heben.toFixed(3), br.toFixed(2), nach.toFixed(3), kipp.toFixed(1)].join('|'), () => {
  const m = duMass(pose, heben, br, nach, kipp), t = duTeile(m, pose, duKopfLage(heben, nach, br, pose), br);
  const aussen = umrissAus([t.rumpf, t.haar, t.kopf, t.hals, ...t.armT, ...t.bund, ...t.hand], DU_UNTEN);
  // feine innere Linien: Haaransatz, Kinn, Kragen und der Arm vor dem Körper. Kein Gesicht.
  const rumpf = dicht(t.rumpf), hand = t.hand.map((h) => dicht(h));
  const vorKoerper = (pose === 'schlag' ? [t.armP[0]] : t.armP).map((a) => {
    const d = dicht(a);
    let lang: Pt[] = [], zug: Pt[] = [];
    const ab = () => { if (zug.length > lang.length) lang = zug; zug = []; };
    [...d, d[0]].forEach((p) => { if (drin(p, rumpf) && p[1] < DU_UNTEN && p[1] > 285 && !hand.some((h) => drin(p, h))) zug.push(p); else ab(); });
    ab();
    return lang.length > 8 ? alsD(lang) : '';
  }).join(' ');
  return {aussen, innen: [...t.inKopf, vorKoerper].join(' ')};
});
export const duUmriss = (pose: Pose, heben = 0): string => duLinien(pose, heben).aussen;
export const duKante = (pose: Pose, a: number) => (a >= 1 ? 9999 : mix(-165, pose === 'schlag' ? 400 : DU_UNTEN, a));
export type DuTellerProps = {x: number; y: number; s?: number; f: number; pose?: Pose; heben?: number; nach?: number; kipp?: number; ausdruck?: Ausdruck; zu?: Ausdruck; uebergang?: number; blick?: Pt; blink?: number; sprich?: number;
  aufloesen?: number; fuellen?: number; ebene?: 'hinten' | 'vorne'; strichMass?: number; hilfslinien?: boolean; aussparen?: string};
export const DuTeller: React.FC<DuTellerProps> = ({x, y, s = 1, f, pose = 'schlag', heben = 0, nach = 0, kipp = 0, ausdruck = 'genervt', zu, uebergang, blick = [0.4, 0.1], blink, sprich, aufloesen = 0, fuellen = 0, ebene = 'hinten', strichMass = 1, hilfslinien = true, aussparen}) => {
  const br = Math.round(atem(f, 4.2) * 50) / 50;
  const m = duMass(pose, heben, br, nach, kipp), kl = duKopfLage(heben, nach, br, pose), hinten = ebene === 'hinten';
  const kante = aufloesen <= 0 || fuellen >= 1 ? null : duKante(pose, aufloesen);
  const lin = kante !== null && hinten ? duLinien(pose, heben, br, nach, kipp) : {aussen: '', innen: ''};
  const kreis = fuellen > 0 ? {c: m.T, r: mix(DU_TELLER.r * (pose === 'halten' ? 0.96 : 0.2), 640, fuellen)} : null;
  const vy = -br * 1.4 + m.sack, mv = (p: Pt[]) => p.map((q) => [q[0], q[1] - br * 1.4 + (q[1] < 500 ? m.sack : 0)] as Pt);
  const ru = mv(RUMPF), bu = mv(BRUST), nack = sub(add(dreh([-86, 34], kl.rot, [-40, 100]), kl.v), [0, vy]);
  const kragen = 'M -98 146 C -92 188 -44 224 4 226 C 34 226 56 206 64 176';
  const haltGr = (vorne: boolean) => m.l && m.r && <>
    <g transform={`translate(${P(m.l.W)}) rotate(${m.l.rot})`}><HaltHand k="dl" vorne={vorne} /></g>
    <g transform={`translate(${P(m.r.W)}) rotate(${m.r.rot}) scale(-1 1)`}><HaltHand k="dr" vorne={vorne} /></g></>;
  const voll = !hinten
    ? (m.W && m.rot !== undefined ? <g transform={`translate(${P(m.W)}) rotate(${n1(m.rot)})`}><GriffHand k="dg" /></g> : haltGr(true))
    : <>
      {pose === 'schlag' && <Arm {...m.armR} fill={ROT} k="df" />}
      <Fl d={`${K(ru)} L ${K([...bu].reverse()).slice(2)} Z`} c={ROT} />
      <Z d={K(ru)} w={8.6} a={0.3} e={0.8} k="dr1" /><Z d={K(bu)} w={7} a={0.3} e={0.6} k="dr2" />
      <Z d="M 132 372 C 104 396 66 408 24 406 M 140 410 C 116 440 84 456 44 460 M 146 560 C 104 590 40 602 -20 590 M 146 612 C 118 640 76 654 28 654 M -100 330 C -84 372 -60 398 -30 410" w={3.6} a={0.8} e={0.05} m={0.2} k="drf" />
      <g transform={`translate(0 ${n1(vy)})`}>
        <Fl d={`M ${P(nack)} C ${n1(nack[0] + 2)} 92 -92 130 -98 148 C -90 188 -44 222 4 224 C 34 224 54 206 62 176 C 44 160 34 140 32 112 L 10 60 Z`} />
        <Z d={schraff([[-66, 78], [-44, 106], [-14, 126], [26, 132]], [[-72, 122], [-48, 146], [-16, 164], [30, 156]], 13, 'hs')} w={2.6} a={0.7} e={0.1} k="dhs" />
        <Z d={`M ${P(nack)} C ${n1(nack[0] + 2)} 92 -92 126 -99 150`} w={6.4} a={0.4} e={0.4} k="dh1" /><Z d="M 31 122 C 34 146 44 162 60 178" w={5.6} a={0.4} e={0.5} k="dh2" />
        <Z d="M -66 96 C -50 140 -24 182 2 206 M 26 176 C 18 186 14 196 12 206 M 14 142 C 20 148 21 156 16 162" w={2.8} a={0.1} e={0.5} m={0.7} k="dh3" />
        <Fl d={`${kragen} C 72 184 74 192 70 202 C 58 236 32 252 2 250 C -56 248 -108 206 -114 154 Z`} c={ROT} />
        <Z d={kragen} w={5.4} a={0.5} e={0.5} k="dk1" /><Z d="M -114 154 C -108 206 -56 248 2 250 C 32 252 58 236 70 202" w={4} a={0.5} e={0.5} k="dk2" />
        <Z d="M -98 168 L -106 176 M -86 186 L -95 196 M -70 201 L -78 212 M -52 212 L -58 226 M -32 220 L -36 236 M -12 225 L -14 242 M 8 226 L 9 243 M 26 222 L 31 239 M 42 212 L 51 226 M 54 198 L 65 208" w={2.3} k="dk3" />
      </g>
      <g transform={`translate(${P(kl.v)}) rotate(${n1(kl.rot)} -40 100)`}>
        <Kopf34 ausdruck={ausdruck} nach={zu} uebergang={uebergang} blick={blick} blink={blink ?? blinzeln(f, 31)} sprich={sprich} haarSchwung={kl.haar} k="dko" />
      </g>
      {pose === 'halten' ? <>{haltGr(false)}<ArmZwei {...m.armR} fill={ROT} k="dar" /><ArmZwei {...m.armL} fill={ROT} k="dal" /></> : <Arm {...m.armL} fill={ROT} k="dal" schatten />}
    </>;
  // Der Umriss gehört zur hinteren Ebene, vorn liegen nur die Finger
  const id = 'du' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const figur = (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
      <Zustand voll={voll} umriss={lin.aussen} innen={hilfslinien ? lin.innen : ''} kante={kante} kreis={kreis} linie={strichMass / s} />
    </g>
  );
  return aussparen ? <g><clipPath id={id}><path clipRule="evenodd" d={`M -4000 -4000 H 6000 V 6000 H -4000 Z ${aussparen}`} /></clipPath><g clipPath={`url(#${id})`}>{figur}</g></g> : figur;
};

// =====================================================================================================
// 2. DER ANDERE, von hinten
// =====================================================================================================
export const ANDERE = {haar: -690, unten: 790, schulter: 316, beutel: {w: 220, h: 226}};
const AND_ELLB = (u: number): Pt => mixP([318, -66], [352, -120], u);
export const andereHand = (hoch = 0): Pt => { const u = smooth(hoch); return [mix(275, 206, u) + Math.sin(u * Math.PI) * 16, mix(29, -368, u)]; }; // Beutel geht am Rücken hoch bis auf die Schulter
const andereMass = (kopf: number, schreck: number, hoch: number, br: number, beutel: boolean) => {
  const u = smooth(kopf), hy = -schreck * 34 - br * 2.4;
  const v = (p: Pt): Pt => { const g = c01((-40 - p[1]) / 250); return [p[0] * (1 - 0.025 * schreck * g), p[1] + hy * g]; };
  const H: Pt = beutel ? andereHand(hoch) : [288, 214], w: [number, number, number] = [126, 104, 72];
  const e: Pt = beutel ? AND_ELLB(smooth(hoch)) : [268, -62], hz = nrm(sub(H, e));
  return {hy, v, H,
    armR: {s: v([238, -300]), e: v(e), h: sub(H, mul(hz, 34)), w, schulterP: v([186, -380]), sg: -1} as ArmMass,
    armL: {s: v([-238, -300]), e: v([-268, -62]), h: [-287, 180], w, schulterP: v([-186, -380]), sg: 1} as ArmMass,
    kopfV: [u * 5, (1 - u) * 30 + hy * 0.6 + schreck * 5] as Pt, rot: mix(-4, 4, u), stau: mix(0.94, 1, u), dr: u};
};
const AND_RUMPF: Pt[] = [[-74, -406], [-122, -394], [-178, -381], [-222, -350], [-236, -280], [-216, -140], [-198, -10], [-196, 100], [-202, 186], [-100, 194], [0, 196], [100, 194], [202, 186], [196, 100], [198, -10], [216, -140], [236, -280], [222, -350], [178, -381], [122, -394], [74, -406]];
const AND_BEIN = (q: 1 | -1): Pt[] => ([[-192, 170], [-200, 290], [-192, 460], [-182, 640], [-178, 810], [-34, 810], [-26, 620], [-14, 440], [0, 330], [6, 200]] as Pt[]).map((p) => [p[0] * -q, p[1]]);
const AND_SCHAEDEL: Pt[] = [[0, -688], [-62, -672], [-104, -618], [-110, -560], [-102, -512], [-82, -470], [-60, -448], [60, -448], [82, -470], [102, -512], [110, -560], [104, -618], [62, -672]];
const AND_OHR: Pt[] = [[-100, -584], [-116, -588], [-127, -574], [-124, -552], [-117, -534], [-106, -528], [-98, -536]];
// Nackenlanges, etwas unordentliches Haar: endet über dem Kragen, Ohren halb bedeckt, Spitzen ungleich
const AND_HAAR: Pt[] = [[-4, -692], [-54, -683], [-95, -654], [-118, -610], [-121, -576], [-113, -554], [-103, -532], [-99, -502], [-90, -474], [-74, -486], [-60, -456], [-40, -470], [-14, -438], [8, -458], [33, -441], [52, -467], [73, -457], [84, -484], [98, -478], [101, -510], [105, -534], [114, -556], [122, -578], [119, -612], [98, -654], [56, -685], [24, -693]];
// Locken: je zwei Linien laufen in einer Spitze zusammen, alle fallen vom Wirbel (18, -650)
const AND_STRAEHNEN = [
  'M 12 -654 C -26 -664 -74 -640 -96 -596 C -104 -578 -106 -568 -110 -560', 'M 8 -648 C -24 -650 -62 -624 -78 -580 C -86 -546 -82 -514 -88 -482', 'M 4 -640 C -18 -634 -44 -604 -54 -566 C -62 -530 -66 -500 -84 -484',
  'M 6 -632 C -8 -612 -26 -580 -30 -546 C -36 -512 -40 -486 -56 -464', 'M 12 -628 C 8 -600 -6 -570 -8 -540 C -12 -506 -22 -482 -50 -466', 'M 20 -628 C 22 -600 14 -566 12 -536 C 10 -500 2 -470 -10 -448',
  'M 27 -632 C 40 -606 38 -572 38 -540 C 38 -506 36 -474 33 -452', 'M 32 -640 C 54 -618 62 -584 60 -550 C 60 -516 48 -480 38 -456', 'M 34 -648 C 66 -632 84 -596 84 -562 C 84 -526 80 -492 74 -466', 'M 32 -656 C 72 -656 98 -622 106 -588 C 109 -576 110 -568 110 -562',
];
const AND_FEIN = 'M -10 -674 C -46 -668 -80 -646 -100 -608 M 42 -676 C 72 -662 96 -636 108 -604 M -66 -556 C -72 -532 -74 -510 -76 -494 M 94 -548 C 96 -526 94 -506 94 -490 M -20 -540 C -22 -514 -30 -492 -38 -478 M 24 -530 C 26 -508 22 -488 16 -466 M 70 -530 C 70 -512 66 -496 60 -480';
const andKopfP = (m: ReturnType<typeof andereMass>) => (p: Pt): Pt => add(dreh([p[0], -440 + (p[1] + 440) * m.stau], m.rot, [0, -440]), m.kopfV);
const FAUST: Pt[] = [[-32, -40], [-8, -50], [18, -47], [34, -32], [38, -4], [32, 24], [10, 37], [-17, 35], [-36, 19], [-41, -10]];
const Beutel: React.FC<{k: string; schwung: number}> = ({k, schwung}) => {
  // Voller Müllbeutel, Knoten oben in der Hand, zwei Zipfel. Tusche mit Papierglanz, heller Rand trennt ihn vom Pullover.
  const q = schwung * 14;
  const form: Pt[] = [[-10, 8], [-20, 30], [-52, 54], [-90 + q * 0.3, 92], [-108 + q * 0.7, 144], [-98 + q, 194], [-60 + q, 220], [-8 + q, 226], [50 + q, 222], [96 + q, 197], [110 + q * 0.7, 148], [92 + q * 0.3, 94], [52, 52], [22, 30], [12, 8]];
  return (
    <g>
      <path d="M -6 12 C -26 0 -48 -4 -64 -26 C -42 -36 -18 -26 0 -4 C 20 -22 42 -36 62 -26 C 60 -4 34 8 12 14 Z" fill={TU} stroke={PAP} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" />
      <path d={K(form, true)} fill={TU} stroke={PAP} strokeWidth={11} paintOrder="stroke" strokeLinejoin="round" />
      <Z d="M -14 40 C -34 62 -62 82 -78 118 M -4 42 C -12 70 -34 98 -42 134 M 8 42 C 14 66 30 88 34 118 M 16 38 C 36 58 60 78 72 104" w={4.6} a={0.2} e={0.05} m={0.3} c={PAP} k={k + 'f'} />
      <Z d={`M ${n1(-91 + q * 0.6)} 140 C ${n1(-93 + q * 0.8)} 170 ${n1(-82 + q)} 194 ${n1(-58 + q)} 205`} w={7.5} a={0.1} e={0.1} c={PAP} k={k + 'g'} />
      <Z d={`M ${n1(-32 + q)} 190 C ${n1(-12 + q)} 200 ${n1(18 + q)} 200 ${n1(38 + q)} 188 M ${n1(70 + q)} 150 C ${n1(76 + q)} 166 ${n1(72 + q)} 182 ${n1(60 + q)} 192 M ${n1(-60 + q)} 150 C ${n1(-48 + q)} 162 ${n1(-34 + q)} 164 ${n1(-20 + q)} 158`} w={3.6} a={0.1} e={0.1} c={GR} k={k + 'h'} />
    </g>
  );
};
const andLinien = (m: ReturnType<typeof andereMass>, key: string, mB: boolean) => merke('an' + key, () => {
  const kp = andKopfP(m), aL = armForm(m.armL), aR = mB ? gliederForm(m.armR) : null, aR1 = armForm(m.armR), rumpf = AND_RUMPF.map(m.v);
  const hals = ([[-62, -500], [-62, -440], [-76, -400], [0, -380], [76, -400], [62, -440], [62, -500]] as Pt[]).map(m.v);
  const teile = [rumpf, AND_BEIN(1), AND_BEIN(-1), AND_SCHAEDEL.map(kp), AND_OHR.map(kp), AND_OHR.map((p) => kp([-p[0], p[1]])), AND_HAAR.map(kp), hals, aL.flaeche, bundRing(aL.bund), ...(aR ? [aR.oben, aR.unten, bundRing(aR.bund)] : [aR1.flaeche, bundRing(aR1.bund)]),
    FAUST.map((p) => add([-288, 214], [-p[0], p[1]])), FAUST.map((p) => add(m.H, p))];
  const aussen = umrissAus(teile, 780), rd = dicht(rumpf);
  const armIn = [aL.flaeche, aR ? aR.oben : aR1.flaeche].map((a) => { const z = dicht(a).filter((p) => drin(p, rd) && p[1] > -270 && p[1] < 180); return z.length > 8 ? z.reduce((d, p, i) => d + (i && len(sub(p, z[i - 1])) < 12 ? ' L ' : ' M ') + P(p), '') : ''; });
  const strang = [1, 5, 8].map((i) => { const L = getLength(AND_STRAEHNEN[i]); return K([0, 0.25, 0.5, 0.75, 1].map((t) => { const q = getPointAtLength(AND_STRAEHNEN[i], L * t) ?? {x: 0, y: 0}; return kp([q.x, q.y]); })); });
  return {aussen, innen: [K(([[-74, -404], [-36, -380], [36, -380], [74, -404]] as Pt[]).map(m.v)), ...armIn, 'M -200 190 C -100 198 100 198 200 190 M 0 214 C 2 250 2 290 0 326', ...strang].join(' ')};
});
const andAtem = (f: number) => Math.round(atem(f, 4.4, 2.3) * 50) / 50;
const andKey = (kopf: number, schreck: number, hoch: number, br: number, mitB: boolean) => [kopf.toFixed(3), schreck.toFixed(3), hoch.toFixed(3), br.toFixed(2), mitB].join('|');
export const andereUmriss = ({x, y, s = 1, f, kopf = 0.6, schreck = 0, beutel = 0, beutelHoch = 0}: Pick<AndereProps, 'x' | 'y' | 's' | 'f' | 'kopf' | 'schreck' | 'beutel' | 'beutelHoch'>): string => {
  const br = andAtem(f), hoch = c01(beutelHoch), mitB = beutel > 0;
  const d = andLinien(andereMass(c01(kopf), schreck, hoch, br, mitB), andKey(kopf, schreck, hoch, br, mitB), mitB).aussen;
  return d.split(/(?=M)/).map((t) => t.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${n1(x + Number(a) * s)} ${n1(y + Number(b) * s)}`).trim() + ' Z').join(' ');
};
export const andereKante = (a: number) => (a >= 1 ? 9999 : mix(-705, 330, a));
export type AndereProps = {x: number; y: number; s?: number; f: number; kopf?: number; schreck?: number; beutel?: number; beutelHoch?: number; aufloesen?: number; fuellen?: number; fuellVon?: Pt; strichMass?: number; hilfslinien?: boolean;
  /** ducken: Kopf sinkt zwischen die Schultern (Einheiten der Figur), pendel: Müllbeutel dreht um die Hand (Grad) */ ducken?: number; pendel?: number};
export const Andere: React.FC<AndereProps> = ({x, y, s = 1, f, ducken = 0, pendel = 0, kopf = 0.6, schreck = 0, beutel = 0, beutelHoch = 0, aufloesen = 0, fuellen = 0, fuellVon = [583, -462], strichMass = 1, hilfslinien = true}) => {
  const br = andAtem(f), hoch = c01(beutelHoch), mitB = beutel > 0;
  const m = andereMass(c01(kopf), schreck, hoch, br, mitB), v = m.v;
  const kante = aufloesen <= 0 || fuellen >= 1 ? null : andereKante(aufloesen);
  const lin = kante !== null ? andLinien(m, andKey(kopf, schreck, hoch, br, mitB), mitB) : {aussen: '', innen: ''};
  // Der Kreis kommt vom Teller: beginnt an der nächsten Stelle der Figur und endet an der fernsten
  const nah = Math.max(0, len(sub(fuellVon, [Math.max(-316, Math.min(316, fuellVon[0])), Math.max(-690, Math.min(400, fuellVon[1]))])));
  const fern = Math.max(...([[-330, -690], [330, -690], [-330, 40], [330, 40]] as Pt[]).map((q) => len(sub(q, fuellVon))));
  const kreis = fuellen > 0 ? {c: fuellVon, r: mix(nah, fern, fuellen)} : null;
  const RU = AND_RUMPF.map(v);
  const p = (t: TemplateStringsArray, ...q: Pt[]) => t.reduce((d, w, i) => d + w + (i < q.length ? P(v(q[i])) : ''), '');
  const faust = (sp: 1 | -1, k: string) => (
    <g transform={`scale(${sp} 1)`}>
      <Fl d={K(FAUST, true)} /><Z d={K(FAUST, true).replace(' Z', '')} w={6.6} a={0.6} e={0.6} k={k + 'a'} />
      <Z d="M -15 -6 C -17 6 -17 20 -13 32 M 4 -8 C 4 6 4 22 6 35 M 21 -10 C 24 2 25 15 23 28" w={3.8} a={0.5} e={0.4} k={k + 'b'} />
      <Z d="M -28 -14 C -19 -21 -10 -19 -6 -10 M -4 -14 C 2 -21 11 -19 14 -11 M 17 -16 C 24 -21 30 -16 32 -10" w={2.8} a={0.2} e={0.2} k={k + 'c'} />
    </g>
  );
  const ohr = (sp: 1 | -1) => <g transform={`scale(${sp} 1)`}><Fl d={K(AND_OHR, true)} /><Z d={K(AND_OHR)} w={5.6} a={0.6} e={0.5} k="aohr" /><Z d="M -111 -572 C -117 -568 -117 -554 -111 -544" w={2.6} a={0.3} e={0.2} k="aoh2" /></g>;
  const voll = <>
    {/* Hose */}
    {([-1, 1] as const).map((q) => <g key={q}><Fl d={K(AND_BEIN(q), true)} /><Z d={K(AND_BEIN(q).slice(0, 5))} w={7.2} a={0.6} e={0.8} k="aho1" /><Z d={K(AND_BEIN(q).slice(5, 9))} w={6} a={0.8} e={0.5} k="aho2" /></g>)}
    <Z d="M 0 206 C 3 244 3 290 0 334" w={4.4} a={0.4} e={0.6} k="aho3" />
    <Z d="M -16 352 C -48 362 -78 360 -108 348 M 16 352 C 48 364 80 362 112 350 M -178 520 C -146 538 -114 542 -84 536 M 180 540 C 150 558 118 560 90 554 M -170 566 C -146 578 -124 580 -104 576" w={3.2} a={0.7} e={0.05} m={0.25} k="aho4" />
    <Z d={schraff([[190, 300], [184, 470], [174, 640], [170, 780]], [[158, 310], [150, 470], [142, 640], [138, 780]], 26, 'ah')} w={2.6} a={0.8} e={0.1} k="aho5" />
    {/* Hals */}
    <Fl d={p`M ${[-62, -500]} L ${[62, -500]} L ${[78, -396]} L ${[-78, -396]} Z`} />
    <Z d={p`M ${[-60, -480]} C ${[-61, -444]} ${[-64, -420]} ${[-76, -402]} M ${[60, -480]} C ${[61, -444]} ${[64, -420]} ${[76, -402]}`} w={6} a={0.3} e={0.6} k="ahals" />
    <Z d={schraff(([[-58, -452], [0, -444], [58, -452]] as Pt[]).map(v), ([[-60, -424], [-4, -414], [54, -424]] as Pt[]).map(v), 15, 'an')} w={2.4} a={0.8} e={0.1} k="ans" />
    {/* Pullover */}
    <g transform="translate(-288 214)">{faust(-1, 'al')}</g>
    <Fl d={`${K(RU.slice(0, 9))} L ${K(RU.slice(8, 13)).slice(2)} L ${K(RU.slice(12)).slice(2)} C ${P(v([36, -380]))} ${P(v([-36, -380]))} ${P(RU[0])} Z`} c={GR} />
    <Z d={K(RU.slice(0, 3))} w={7.4} a={0.4} e={0.9} k="ar1" /><Z d={K([...RU.slice(18)].reverse())} w={7.4} a={0.4} e={0.9} k="ar2" />
    <Z d={K(RU.slice(5, 9))} w={6.6} a={0.3} e={0.7} k="ar6" /><Z d={K([...RU.slice(12, 16)].reverse())} w={6.6} a={0.3} e={0.7} k="ar7" />
    <Z d={K(RU.slice(8, 13))} w={6.4} a={0.7} e={0.7} k="ar3" /><Z d="M -199 158 C -100 170 100 170 199 158" w={3.2} a={0.5} e={0.5} k="ar4" />
    <Z d={Array.from({length: 21}, (_, i) => { const xx = -186 + i * 18.6; return `M ${n1(xx)} ${n1(171 - Math.abs(xx) * 0.03)} L ${n1(xx)} ${n1(188 - Math.abs(xx) * 0.03)}`; }).join(' ')} w={2.2} a={0.4} e={0.4} k="ar5" />
    <Z d={p`M ${[-76, -408]} C ${[-36, -378]} ${[36, -378]} ${[76, -408]} M ${[-94, -402]} C ${[-44, -354]} ${[44, -354]} ${[94, -402]}`} w={4.8} a={0.5} e={0.5} k="akr" />
    <Z d={Array.from({length: 11}, (_, i) => { const xx = -68 + i * 13.6, yy = -385 + (xx * xx) / 420; return `M ${P(v([xx, yy]))} L ${P(v([xx * 1.14, yy + 17]))}`; }).join(' ')} w={2.1} a={0.4} e={0.4} k="arib" />
    {/* Falten: Zug aus den Achseln, Mulde über der Wirbelsäule, Stau über dem Bund */}
    <Z d={p`M ${[-168, -258]} C ${[-136, -234]} ${[-102, -226]} ${[-64, -230]} M ${[168, -258]} C ${[136, -234]} ${[102, -226]} ${[64, -230]} M ${[-176, -186]} C ${[-150, -162]} ${[-120, -154]} ${[-90, -156]} M ${[176, -186]} C ${[150, -162]} ${[120, -154]} ${[90, -156]} M ${[2, -330]} C ${[8, -270]} ${[4, -210]} ${[-2, -150]}`} w={3.2} a={0.8} e={0.05} m={0.2} k="af1" />
    <Z d="M -184 40 C -146 66 -102 76 -52 70 M 184 24 C 154 56 114 70 68 70 M -182 104 C -140 128 -78 138 -14 130 M 184 100 C 156 122 120 132 84 132" w={3.2} a={0.8} e={0.05} m={0.2} k="af2" />
    {!mitB && <g transform={`translate(${P(m.H)})`}>{faust(1, 'ar')}</g>}
    <Arm {...m.armL} fill={GR} k="aal" schatten />{mitB ? <ArmZwei {...m.armR} fill={GR} k="aaz" /> : <Arm {...m.armR} fill={GR} k="aar" />}
    {/* Kopf: Haar hell, Strähnen fallen vom Wirbel. Dreht der Kopf, wandert der Wirbel mit */}
    <g transform={`translate(${P(add(m.kopfV, [0, ducken]))}) rotate(${n1(m.rot)} 0 -440) translate(0 ${n1(-440 * (1 - m.stau))}) scale(1 ${m.stau.toFixed(3)})`}>
      <Fl d={K(AND_SCHAEDEL, true)} /><Z d={K(AND_SCHAEDEL.slice(3, 7)) + ' ' + K(AND_SCHAEDEL.slice(7, 11))} w={5.4} a={0.6} e={0.6} k="asch" />
      {ohr(-1)}{ohr(1)}
      <Fl d={K(AND_HAAR, true)} />
      <g transform={`translate(${n1(m.dr * 8 - 4)} 0)`}>
        <Z d={AND_STRAEHNEN.join(' ')} w={3.6} a={0.25} e={0.1} m={0.4} k="ah1" />
        <Z d={AND_FEIN} w={2.8} a={0.2} e={0.1} c={GR} k="ah2" />
      </g>
      <Z d={K([...AND_HAAR.slice(13), AND_HAAR[0]])} w={7.2} a={0.5} e={0.6} m={0.6} k="ah4" /><Z d={K(AND_HAAR.slice(0, 14))} w={7.2} a={0.6} e={0.5} m={0.4} k="ah5" />
      <Z d="M 8 -692 C 14 -703 22 -708 33 -709 M -2 -692 C -5 -701 -12 -707 -21 -708" w={3.6} a={0.8} e={0.05} m={0.2} k="ah6" />
    </g>
  </>;
  const sw = -1.3 * Math.sin(smooth(hoch) * Math.PI) + atem(f, 3.1, 0.7) * 0.12;
  const huelle = (inhalt: React.ReactNode, mitLinie: boolean) => <Zustand voll={inhalt} umriss={mitLinie ? lin.aussen : ''} innen={mitLinie && hilfslinien ? lin.innen : ''} kante={kante} kreis={kreis} linie={strichMass / s} />;
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
      <Feder.Provider value={feder(s)}>
        {huelle(voll, true)}
        {mitB && <>
          <g transform={`translate(${P(add(m.H, [0, 24]))}) rotate(${n1(sw * 6 + pendel)}) scale(${(c01(beutel) * (1 + 0.18 * smooth(hoch))).toFixed(3)})`}><Beutel k="bt" schwung={sw} /></g>
          {huelle(<g transform={`translate(${P(m.H)})`}>{faust(1, 'ar')}</g>, false)}
        </>}
      </Feder.Provider>
    </g>
  );
};

// =====================================================================================================
// 3. TELLERHAND, kommt von rechts und steckt ein Fähnchen. Ursprung = Fingerspitzen
// =====================================================================================================
type HandPose = {d: Pt[]; f: Pt[][]};
const TH_ZU: HandPose = {d: [[132, 46], [104, 6], [58, -8], [-9, 5]], f: [[[92, 20], [62, -24], [26, -28], [-10, -8]], [[94, 45], [52, 24], [24, 32], [12, 50]], [[92, 69], [58, 52], [34, 60], [24, 76]], [[86, 91], [62, 80], [44, 88], [36, 100]]]};
const TH_AUF: HandPose = {d: [[132, 46], [108, 24], [70, 26], [22, 46]], f: [[[92, 20], [58, -18], [20, -36], [-20, -40]], [[94, 45], [48, 14], [10, 6], [-24, 8]], [[92, 69], [52, 46], [20, 42], [-8, 46]], [[86, 91], [56, 76], [32, 74], [10, 80]]]};
const mischH = (a: HandPose, b: HandPose, t: number): HandPose => ({d: a.d.map((p, i) => mixP(p, b.d[i], t)), f: a.f.map((q, j) => q.map((p, i) => mixP(p, b.f[j][i], t)))});
export type TellerHandProps = {x: number; y: number; s?: number; f: number; aermel?: 'grau' | 'papier'; legen?: number; stab?: boolean; flip?: boolean; lang?: number};
export const TellerHand: React.FC<TellerHandProps> = ({x, y, s = 1, f, aermel = 'grau', legen = 0, stab = true, flip, lang = 760}) => {
  const t = c01(legen), br = atem(f, 4, aermel === 'grau' ? 0 : 1.4);
  // 0 bis 0,6: ausholen und stecken (kommt schnell, gibt einmal nach). 0,6 bis 1: Finger öffnen sich, Hand geht ein Stück zurück.
  const st = c01(t / 0.6), auf = smooth((t - 0.62) / 0.38);
  const dy = st < 0.22 ? -78 - 14 * Math.sin((st / 0.22) * Math.PI * 0.5) : st < 0.8 ? mix(-92, 5, ((st - 0.22) / 0.58) ** 2) : mix(5, 0, (st - 0.8) / 0.2);
  const h = mischH(TH_ZU, TH_AUF, auf), rot = mix(-6, 0, st) + auf * 6 + br * 0.4;
  const stoff = aermel === 'grau' ? GR : PAP, L = lang, W = [24, 25, 24, 21];
  // Ärmel läuft lokal nach +x vom Handgelenk weg. Glatter Saum ohne Rippen.
  const o: Pt[] = [[-6, -50], [26, -56], [70, -53], [128, -62], [220, -60], [330, -68], [L, -74]], u: Pt[] = [[-6, 46], [30, 55], [92, 53], [160, 62], [260, 60], [380, 70], [L, 78]];
  const finger = h.f.map((p, i) => <Finger key={i} p={p} w={W[i]} spitz={0.84} falten={[1, 2]} nagel={0.15} lw={4.8} k={'tf' + i} />);
  return (
    <g transform={`translate(${n1(x)} ${n1(y + dy * s)}) scale(${flip ? -s : s} ${s})`}>
      <g transform={`rotate(${n1(rot)} 150 80) translate(${n1(auf * 196)} ${n1(auf * 26)})`}>
        <Fl d="M 170 60 C 152 30 136 14 118 6 C 104 2 90 8 80 16 L 80 98 C 100 108 122 120 138 136 L 168 130 Z" />
        <Z d="M 168 58 C 154 36 142 22 126 11 C 116 5 106 4 96 8" w={6} a={0.6} e={0.3} k="th1" />
        {finger[3]}{finger[2]}{finger[1]}{finger[0]}
        <Fl d="M 164 74 C 148 46 126 24 104 12 C 94 8 86 10 80 14 C 76 22 78 28 82 33 C 78 42 78 52 82 58 C 76 66 78 76 80 82 C 76 92 82 100 92 104 C 108 112 122 122 134 138 Z" />
        <Z d="M 136 140 C 124 124 108 112 92 106 C 82 102 76 98 74 92" w={6.2} a={0.6} e={0.4} k="th2" />
        <Z d="M 83 42 C 76 47 77 55 83 58 M 81 66 C 74 71 74 78 80 82" w={3} a={0.3} e={0.3} k="tkn" />
        <Z d="M 112 58 C 118 66 124 76 130 86 M 94 70 C 104 80 112 90 120 102" w={2.1} a={0.4} e={0.05} m={0.2} k="tse" />
      </g>
      {/* Spieß zwischen Zeigefinger und Daumen, gleiche Form wie im Fähnchen von TellerWelt */}
      {stab && t < 0.6 && <path d={`M -5 ${-72 / s} Q 0 ${-76 / s} 5 ${-72 / s} L 5 ${56 / s} L 0 ${66 / s} L -5 ${56 / s} Z`} fill={PAP} stroke={TU} strokeWidth={4 / s} strokeLinejoin="round" />}
      <g transform={`rotate(${n1(rot)} 150 80) translate(${n1(auf * 196)} ${n1(auf * 26)})`}>
        <Finger p={h.d} w={34} spitz={0.74} falten={[2]} nagel={0.25} lw={5.4} k="td" />
        <Fl d="M 158 92 C 150 62 138 40 126 28 C 112 30 104 42 106 56 C 118 66 130 82 138 100 Z" />
        <Z d="M 104 60 C 112 64 120 72 126 82" w={2.6} a={0.5} e={0.05} m={0.2} k="tba" />
        <g transform={`translate(146 92) rotate(${n1(34 - rot * 0.7)})`}>
          <Fl d={`${K(o)} L ${K([...u].reverse()).slice(2)} Q -16 0 ${P(o[0])} Z`} c={stoff} />
          <Z d={K(o)} w={7} a={0.6} e={0.8} k="to" /><Z d={K(u)} w={8.2} a={0.6} e={0.8} k="tu" />
          <Z d={`M ${P(o[0])} Q -17 -2 ${P(u[0])}`} w={6} a={0.7} e={0.7} k="ts1" /><Z d="M 14 -54 Q 3 -1 14 50" w={2.8} a={0.4} e={0.4} k="ts2" />
          <Z d="M 72 -52 C 66 -28 70 -8 88 8 M 94 52 C 84 32 84 16 92 2 M 222 -58 C 204 -30 204 -8 222 14 M 262 58 C 250 34 252 18 266 4 M 332 -66 C 318 -36 322 -14 342 6" w={4} a={0.9} e={0.05} m={0.16} k="ts3" />
          <Z d={schraff([[110, 53], [200, 58], [330, 64], [460, 70]], [[118, 28], [208, 32], [336, 36], [466, 42]], 26, 'ts')} w={2.4} a={0.8} e={0.1} k="ts4" />
        </g>
      </g>
    </g>
  );
};
