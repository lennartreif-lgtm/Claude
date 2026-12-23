import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {F} from '../theme';
import {Ink} from './Zeichner';
import {SW, glatt} from './SchonWelt';
import {AvatarArt, WaNachricht, WhatsAppChat} from './AppEcht';

// Paket 36 "Ich bin ein guter Autofahrer" (Illustrator, 23.12.2026). CI 2.0, Regeln in .claude/skills/videoteam/wissen/ILLUSTRATOR.md.
// Licht immer von links oben. Linien: 8 Kontur, 5 Bauteil, 3 Detail, 2 Ferne und Schraffur. Draußen grau, im Auto Tusche.
// Alles, was Tiefe hat, läuft über eine Projektion (strasse, raum), nie nach Augenmaß.
// Figuren baut der Zeichner (AutoFiguren.tsx). Ankerpunkte: LENKRAD, lenkradPunkt, RUECKSPIEGEL, SITZ, BETT, HANDY_MASS.
// Endung G = reine SVG-Gruppe für eigene <svg>, ohne G = ganzes Bild 1080 x 1920.
//
// KURZ FÜR DEN CUTTER (Paket 36, Storyboard Fassung 2). Alle Verläufe 0..1 linear übergeben, das Easing steckt innen, wo "weich" steht.
// S1, S9  AutoInnen weg={0} abstand={null}. Fahrt: weg += METER_PRO_SEK_100 / 30 je Frame.
// S2 a    WhatsAppChat gross vorschlaege={['da', 'dort', 'daheim']} eingabe="Bin gleich d" tastatur (in PovHandyLinks), waLayout(..., true, true).
// S2 b    AutoInnen kante={kanteWelt(1236, 804, 930, 2.2)} kanteStrich={6 / 2.2}: Bild endet gerade über den Untertiteln. Bei Kamerafahrt je Frame neu rechnen.
// S2 c    AutoInnen abstand={5.5} bremse hupe kante={kanteWelt(1236, 520, 460, 1.3)} draussen={<Schild50G {...SCHILD50_S2} />}. Hupenhand auf LENKRAD (540, 940).
// T3      Schild50G {...schildFlug(p, SCHILD50_S2 in Bildpunkten)} (weich) bis SCHILD50_GROSS. T4: schildRing(540, 760, 270) ist der offene Pfad, Stärke schildStrich(270).
// S3      Krankenzimmer lehne ebene 'hinten' / Figur / ebene 'vorne'. Monitorlinie über puls. Anker bettAnker(lehne).
// S5      StrasseNacht weg={nachtWeg(sek, stoppAb)} (bremst 0,6 s ab stoppAb), danach kreuz 0..1 (weich, 0,5 bis 0,7 s). Lage in KREUZ.
// S6      AutoHeck x=600 y=1130 s=2.1 tuer={0 offen .. 1 zu} fenster="offen" kennzeichen="DU", Angst als children bei HECK.fahrerKopf (im Glas beschnitten).
// S7      AutoRueckbank abstand={null} + GluecksSchild schwingen={glueckPendel(sek)} glueck koennen strich.
// S8      Kamera-Zoom 5 auf (540, 389) geht nahtlos in Innenspiegel (540, 640) über, Augen als children um (0, 0), Glas 728 x 198.
//         Dabei AutoRueckbank kante={kanteWelt(1236, 389, 640, 5)} kanteStrich={1.2}, sonst liegt der Untertitel auf der grauen Straße.
// T11     Innenspiegel morph (weich): dreht 90 Grad, liegt bei 1 genau auf dem Handy von Frame 0 (HANDY_FRAME0). inhalt = Display um (0, 0).

const P = SW.papier, K = SW.tusche, G = SW.grau, R = SW.rot;
type Pt = [number, number];
const n1 = (v: number) => Number(v.toFixed(1));
const cl = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const useUid = (p: string) => p + React.useId().replace(/[^a-zA-Z0-9]/g, '');
const pp = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
const poly = (...p: Pt[]) => 'M ' + p.map(pp).join(' L ') + ' Z';
const zug = (...p: Pt[]) => 'M ' + p.map(pp).join(' L ');
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${n1(x + r)} ${n1(y)} L ${n1(x + w - r)} ${n1(y)} Q ${n1(x + w)} ${n1(y)} ${n1(x + w)} ${n1(y + r)} L ${n1(x + w)} ${n1(y + h - r)} Q ${n1(x + w)} ${n1(y + h)} ${n1(x + w - r)} ${n1(y + h)} L ${n1(x + r)} ${n1(y + h)} Q ${n1(x)} ${n1(y + h)} ${n1(x)} ${n1(y + h - r)} L ${n1(x)} ${n1(y + r)} Q ${n1(x)} ${n1(y)} ${n1(x + r)} ${n1(y)} Z`;
const ell = (cx: number, cy: number, rx: number, ry = rx) =>
  `M ${n1(cx - rx)} ${n1(cy)} A ${n1(rx)} ${n1(ry)} 0 1 1 ${n1(cx + rx)} ${n1(cy)} A ${n1(rx)} ${n1(ry)} 0 1 1 ${n1(cx - rx)} ${n1(cy)} Z`;

// Geschlossene Formen bekommen unter der Tusche eine dünne durchgehende Linie, sonst klafft die Naht am Pfadanfang
const L = React.memo<{d: string; s?: number; c?: string; seed?: string}>(({d, s = 5, c = K, seed}) => <>
  {d.trimEnd().endsWith('Z') && <path d={d} fill="none" stroke={c} strokeWidth={s * 0.55} strokeLinejoin="round" />}
  <Ink d={d} size={s} color={c} seed={seed ?? 'aw' + (d.length % 83)} />
</>);
const Gl: React.FC<{d: string; w?: number; c?: string; o?: number}> = ({d, w = 3, c = K, o = 1}) =>
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
// Fläche mit Tuschekontur
const Fl: React.FC<{d: string; s?: number; fill?: string; c?: string; seed?: string}> = ({d, s = 5, fill = P, c = K, seed}) => <><path d={d} fill={fill} /><L d={d} s={s} c={c} seed={seed} /></>;
const Voll: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
);

// ---------- Federschraffur: jeder Strich läuft spitz aus, Abstand und Länge leicht unregelmäßig ----------
// box = Bereich, clip = Form, winkel in Grad (0 = waagerecht, 90 = senkrecht), locker 0..1 = wie stark die Strichenden ausfransen
export const Feder: React.FC<{box: [number, number, number, number]; clip?: string; winkel?: number; abstand?: number; w?: number; c?: string; locker?: number; seed?: string}> =
  React.memo(({box, clip, winkel = 55, abstand = 9, w = 2, c = K, locker = 0, seed = 'f'}) => {
    const id = useUid('fd');
    const [x, y, bw, bh] = box;
    const a = (winkel * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), cx = x + bw / 2, cy = y + bh / 2;
    const halbL = (Math.abs(bw * dx) + Math.abs(bh * dy)) / 2, halbB = (Math.abs(bw * dy) + Math.abs(bh * dx)) / 2;
    let d = '';
    for (let q = -halbB, i = 0; q <= halbB; q += abstand, i++) {
      const v = q + (random(seed + 'q' + i) - 0.5) * abstand * 0.3;
      const u0 = -halbL, u1 = halbL * (1 - 2 * locker * random(seed + 'u' + i));
      const ax = cx + dx * u0 - dy * v, ay = cy + dy * u0 + dx * v, bx = cx + dx * u1 - dy * v, by = cy + dy * u1 + dx * v;
      const h = w / 2, e = locker > 0 ? 0.2 : h * 0.7;
      d += `M ${n1(ax - dy * h)} ${n1(ay + dx * h)} L ${n1(bx - dy * e)} ${n1(by + dx * e)} L ${n1(bx + dy * e)} ${n1(by - dx * e)} L ${n1(ax + dy * h)} ${n1(ay - dx * h)} Z `;
    }
    return (
      <g>
        <clipPath id={id}><path d={clip ?? `M ${x} ${y} h ${bw} v ${bh} h ${-bw} Z`} /></clipPath>
        <path d={d} fill={c} clipPath={`url(#${id})`} />
      </g>
    );
  });

// =====================================================================================================
// 1. LANDSTRASSE. Kamera = Auge des Fahrers, 1,2 m über der Straße, linkes Lenkrad, rechte Spur.
//    strasse(X, H, Z): X Meter rechts vom Auge, H Meter über der Straße, Z Meter voraus -> Bildpunkt.
//    weg = gefahrene Meter. Für Tempo 100: weg = sekunden * METER_PRO_SEK_100. Alles läuft endlos ohne Sprung.
// =====================================================================================================
export const METER_PRO_SEK_100 = 100 / 3.6;
export const STRASSE = {vx: 540, hy: 520, f: 1150, auge: 1.2, links: -4.55, mitte: -1.3, rechts: 1.95, spur: 0.33};
export const strasse = (X: number, H: number, Z: number): Pt => [STRASSE.vx + (STRASSE.f * X) / Z, STRASSE.hy + (STRASSE.f * (STRASSE.auge - H)) / Z];

// Baumkronen: fünf feste Formen aus Laubballen (Einheit: Baumhöhe 1, Fuß bei 0,0), Schattenseite rechts unten schraffiert
const KRONEN = [0, 1, 2, 3, 4].map((v) => {
  const cy = -0.64, N = 11 + (v % 3);
  const z = (i: number, a: string) => random('kr' + v + a + (i % N));
  const eck = (i: number): Pt => { // Kerben zwischen den Ballen
    const th = -Math.PI / 2 + ((i + 0.5 * (z(i, 't') - 0.5)) / N) * Math.PI * 2, r = 0.235 + 0.035 * z(i, 'r');
    return [r * Math.cos(th) * 1.02, cy + r * Math.sin(th) * 1.28];
  };
  let form = '';
  const rand: Pt[] = [];
  for (let i = 0; i < N; i++) {
    const p = eck(i), q = eck(i + 1), m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const nx = m[0], ny = (m[1] - cy) * 0.8, l = Math.hypot(nx, ny), aus = 0.075 + 0.03 * z(i, 'b');
    const c1: Pt = [p[0] + (nx / l) * aus, p[1] + (ny / l) * aus], c2: Pt = [q[0] + (nx / l) * aus, q[1] + (ny / l) * aus];
    if (!i) form = `M ${p[0].toFixed(3)} ${p[1].toFixed(3)}`;
    form += ` C ${c1.map((k) => k.toFixed(3)).join(' ')} ${c2.map((k) => k.toFixed(3)).join(' ')} ${q.map((k) => k.toFixed(3)).join(' ')}`;
    for (let u = 0; u < 1; u += 0.2) { const w = 1 - u; rand.push([0, 1].map((k) => w ** 3 * p[k] + 3 * w * w * u * c1[k] + 3 * w * u * u * c2[k] + u ** 3 * q[k]) as Pt); }
  }
  const drin = (x: number, y: number) => {
    let c = false;
    for (let i = 0, j = rand.length - 1; i < rand.length; j = i++) { const [xi, yi] = rand[i], [xj, yj] = rand[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; }
    return c;
  };
  let hatch = '';
  for (let k = 0; k < 40; k++) {
    let von: Pt | null = null, bis: Pt | null = null;
    for (let t = 0; t <= 80; t++) {
      const x = 0.4 - t * 0.009, y = cy - 0.36 + k * 0.021 + t * 0.0075;
      // Schattenkante wellig wie Laubballen
      const schatten = x * 0.8 + (y - cy) * 0.55 > 0.075 + 0.028 * Math.sin((x - y) * 26 + v) + 0.03 * random('ks' + v + k);
      if (drin(x, y) && drin(x + 0.012, y + 0.008) && schatten) { if (!von) von = [x, y]; bis = [x, y]; } else if (von) break;
    }
    if (von && bis && von[0] - bis[0] > 0.02) hatch += `M ${von[0].toFixed(3)} ${von[1].toFixed(3)} L ${bis[0].toFixed(3)} ${bis[1].toFixed(3)} `;
  }
  // Laubbögen im Licht, als Doppelbogen
  const laub = [[-0.13, -0.78], [-0.01, -0.87], [-0.17, -0.58], [-0.02, -0.7], [0.07, -0.79], [-0.09, -0.48]].map(([x, y], i) => {
    const b = 0.03 + 0.014 * random('lb' + v + i), xx = x + 0.03 * (random('lx' + v + i) - 0.5);
    return `M ${(xx - b).toFixed(3)} ${(y + 0.008).toFixed(3)} q ${(b * 0.4).toFixed(3)} -0.034 ${b.toFixed(3)} -0.012 q ${(b * 0.6).toFixed(3)} -0.022 ${(b * 1.1).toFixed(3)} 0.012`;
  }).join(' ');
  return {form: form + ' Z', hatch, laub};
});
const Baum: React.FC<{x: number; y: number; h: number; art: number}> = ({x, y, h, art}) => {
  const k = KRONEN[art % 5];
  const lw = Math.max(1.3, Math.min(3.5, h / 120)) / h;
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${n1(h)})`} fill="none" stroke={G} strokeLinecap="round" strokeLinejoin="round">
      {/* Schatten am Boden nach rechts */}
      {h > 60 && <path d="M 0 0.004 L 0.17 0.004 M 0.01 0.014 L 0.21 0.014 M 0.03 0.024 L 0.16 0.024" strokeWidth={lw * 0.75} />}
      <path d="M -0.034 0.008 C -0.02 -0.03 -0.017 -0.2 -0.024 -0.36 L -0.07 -0.46 L 0 -0.4 L 0.07 -0.48 L 0.026 -0.35 C 0.017 -0.2 0.02 -0.03 0.036 0.008 Z" fill={G} stroke="none" />
      <path d={k.form} fill={P} strokeWidth={lw} />
      {h > 45 && <path d={k.hatch} strokeWidth={lw * 0.7} />}
      {h > 110 && <path d={k.laub} strokeWidth={lw * 0.8} />}
      {h > 110 && <path d="M -0.012 -0.05 C -0.004 -0.14 -0.006 -0.2 -0.008 -0.3" stroke={P} strokeWidth={lw} />}
    </g>
  );
};
// Leitpfosten: 1 m hoch, schwarze schräge Kappe mit Rückstrahler
const Leitpfosten: React.FC<{X: number; Z: number}> = ({X, Z}) => {
  const [x, y] = strasse(X, 0, Z), m = STRASSE.f / Z, b = 0.07 * m;
  return (
    <g>
      <path d={poly([x - b, y], [x - b, y - 0.93 * m], [x + b, y - m], [x + b, y])} fill={P} stroke={K} strokeWidth={n1(Math.max(1.2, 0.025 * m))} strokeLinejoin="round" />
      <path d={poly([x - b, y - 0.62 * m], [x - b, y - 0.82 * m], [x + b, y - 0.89 * m], [x + b, y - 0.69 * m])} fill={K} />
      <rect x={n1(x - b * 0.35)} y={n1(y - 0.8 * m)} width={n1(b * 0.7)} height={n1(0.12 * m)} fill={P} />
    </g>
  );
};
const HUEGEL_L = glatt([[-60, 508], [80, 488], [210, 494], [330, 506], [430, 516], [540, 520]]);
const HUEGEL_R = glatt([[540, 520], [640, 508], [760, 496], [880, 500], [1000, 482], [1140, 490]]);

// zNah = nächste sichtbare Entfernung in Metern (darunter deckt die Haube ab)
export const LandstrasseG: React.FC<{weg?: number; zNah?: number; baeume?: boolean}> = ({weg = 0, zNah = 4, baeume = true}) => {
  const {links, mitte, rechts} = STRASSE;
  const fern = 600;
  const band = (x0: number, x1: number, z0: number, z1: number) => poly(strasse(x0, 0, z0), strasse(x1, 0, z0), strasse(x1, 0, z1), strasse(x0, 0, z1));
  // Leitlinie: 4 m Strich, 8 m Lücke (Entwurfswert)
  const striche: string[] = [];
  for (let k = -1; k < 40; k++) {
    const z0 = Math.max(zNah, k * 12 - (weg % 12)), z1 = k * 12 - (weg % 12) + 4;
    if (z1 > zNah && z0 < 420) striche.push(band(mitte - 0.07, mitte + 0.07, z0, z1));
  }
  // Seitenobjekte mit fester Identität, damit sich Formen beim Fahren nicht ändern
  type Ding = {z: number; art: 'baum' | 'pfosten'; X: number; i: number};
  const dinge: Ding[] = [];
  if (baeume) for (const seite of [-1, 1]) {
    const T = 17, ver = seite < 0 ? 0 : 8, b = Math.floor((weg + ver) / T);
    for (let k = 0; k < 15; k++) {
      const i = b + k, z = i * T - weg - ver + 4;
      if (z > 3.6) dinge.push({z, art: 'baum', X: seite < 0 ? links - 3.6 - random('bl' + i) : rechts + 3.6 + random('br' + i), i: i * 2 + (seite < 0 ? 0 : 1)});
    }
  }
  const pb = Math.floor(weg / 50);
  for (let k = 0; k < 5; k++) { const z = (pb + k) * 50 - weg + 13; if (z > 5) dinge.push({z, art: 'pfosten', X: rechts + 0.75, i: 0}, {z, art: 'pfosten', X: links - 0.75, i: 0}); }
  dinge.sort((a, b) => b.z - a.z);
  // Ackerfurchen laufen in den Fluchtpunkt
  const furchen = [-46, -34, -26, -20, -15.5, -12, 10, 13.5, 18, 24, 32, 44].map((X) => zug(strasse(X, 0, 5), strasse(X, 0, X < 0 ? 70 : 60))).join(' ');
  return (
    <g>
      <Gl d={HUEGEL_L} w={2} c={G} /><Gl d={HUEGEL_R} w={2} c={G} />
      <Gl d="M -60 520 L 1140 520" w={2.5} c={G} />
      <Gl d={furchen} w={2} c={G} o={0.55} />
      {/* Bankett und Fahrbahn */}
      <path d={band(links, rechts, zNah, fern)} fill={G} />
      <path d={band(links + 0.12, links + 0.26, zNah, fern)} fill={P} />
      <path d={band(rechts - 0.26, rechts - 0.12, zNah, fern)} fill={P} />
      <path d={striche.join(' ')} fill={P} />
      <Gl d={zug(strasse(links, 0, zNah), strasse(links, 0, fern))} w={3} /><Gl d={zug(strasse(rechts, 0, zNah), strasse(rechts, 0, fern))} w={3} />
      {dinge.map((o) => o.art === 'baum'
        ? (() => { const [x, y] = strasse(o.X, 0, o.z); return <Baum key={'b' + o.i} x={x} y={y} h={(8.2 + 1.8 * random('h' + o.i)) * STRASSE.f / o.z} art={Math.floor(random('a' + o.i) * 5)} />; })()
        : <Leitpfosten key={'p' + o.X + Math.round((o.z + weg) / 50)} X={o.X} Z={o.z} />)}
    </g>
  );
};
export const Landstrasse: React.FC<React.ComponentProps<typeof LandstrasseG>> = (p) => <Voll><LandstrasseG {...p} /></Voll>;

// =====================================================================================================
// 2. AUTO von hinten (Trödler, S6 dein Auto). tuer 0 offen bis 1 zu = Fahrertür links, ohne tuer keine Tür. (x, y) = Mitte auf der Straße unter dem Auto. s = 1 ergibt 350 px Breite (200 px je Meter).
//    heckLage(z) stellt es z Meter vor dich in deine Spur, passend zu LandstrasseG. bremse 0..1 = Bremslichter in Tusche mit Strahlen (Rot bleibt "du").
//    fenster 'dunkel' oder 'offen' (Papier, children = Kopf des Fahrers bei HECK.fahrerKopf). glanz = Spiegelung an oder aus (S6: aus). HECK_SCHEIBE = Pfad für Masken.
// =====================================================================================================
export const HECK = {breite: 350, hoehe: 300, fenster: {x: -118, y: -272, w: 236, h: 96}, fahrerKopf: [-52, -205] as Pt};
export const HECK_SCHEIBE = 'M -122 -182 L -104 -258 C -101 -270 -94 -274 -82 -275 C -30 -279 30 -279 82 -275 C 94 -274 101 -270 104 -258 L 122 -182 C 80 -175 -80 -175 -122 -182 Z';
export const heckLage = (z: number) => { const [x, y] = strasse(STRASSE.spur, 0, z); return {x, y, s: STRASSE.f / z / 200}; };
// Fahrertür (links, vorn angeschlagen, von hinten gesehen): eine Form aus Rahmen, Scheibe und Verkleidung. auf 1 = offen, 0 = zu (liegt hinter dem Blech)
const TUER_B = 104;
const TuerG: React.FC<{auf: number; lw: (v: number) => number}> = ({auf, lw}) => {
  const b = TUER_B * auf, h = Math.min(1, auf * 3); // Hinterkante kommt beim Öffnen auf uns zu und wird etwas höher
  const xu = -158 - b, xg = -163 - b, xo = -124 - b * 1.02; // Hinterkante: unten, Gürtellinie, Dach
  const yo = -266 - 16 * h, yg = -172 - 4 * h, yu = -62 + 10 * h;
  const aussen = `M -140 -64 L ${n1(xu + 10)} ${n1(yu)} Q ${n1(xu)} ${n1(yu)} ${n1(xu - 2)} ${n1(yu - 12)} C ${n1(xg - 9)} -100 ${n1(xg - 8)} -140 ${n1(xg)} ${n1(yg)} L ${n1(xo - 4)} ${n1(yo + 12)} Q ${n1(xo)} ${n1(yo)} ${n1(xo + 10)} ${n1(yo)} L ${n1(mix(xo, -118, 0.42))} ${n1(yo + 3)} C ${n1(mix(xo, -118, 0.62))} ${n1(yo + 5)} -138 -206 -136 -172 Z`;
  const glas = `M ${n1(xg + 13 * auf)} ${n1(yg - 7)} L ${n1(xo + 11 * auf)} ${n1(yo + 13)} L ${n1(mix(xo, -118, 0.4))} ${n1(yo + 14)} C ${n1(mix(xo, -118, 0.6))} ${n1(yo + 18)} -150 -204 -146 -180 Z`;
  const u = (k: number) => mix(xu, -146, k); // waagerecht auf der Verkleidung
  return (
    <g>
      <path d={aussen} fill={P} />
      <path d={glas} fill={P} /><Gl d={glas} w={lw(3.4)} />
      {auf > 0.25 && <>
        <Gl d={`M ${n1(mix(xo, -118, 0.16))} ${n1(yo + 26)} L ${n1(mix(xg, -140, 0.12))} ${n1(yg - 26)} M ${n1(mix(xo, -118, 0.3))} ${n1(yo + 24)} L ${n1(mix(xg, -140, 0.24))} ${n1(yg - 18)}`} w={lw(2)} c={G} />
        {/* Verkleidung: Fuge, Griffmulde, Armlehne, Lautsprecher, Ablage */}
        <Gl d={`M ${n1(u(0.02))} ${n1(yg + 14)} L ${n1(u(1))} -160`} w={lw(2.4)} />
        <path d={`M ${n1(u(0.1))} -132 L ${n1(u(0.86))} -128 L ${n1(u(0.86))} -116 L ${n1(u(0.1))} -117 Z`} fill={K} />
        <path d={`M ${n1(u(0.56))} -149 L ${n1(u(0.8))} -147 L ${n1(u(0.8))} -140 L ${n1(u(0.56))} -141 Z`} fill={K} />
        <ellipse cx={n1(u(0.72))} cy={-91} rx={n1(Math.abs(u(0.16) - u(0)))} ry={15} fill={P} stroke={K} strokeWidth={lw(3)} />
        <Feder box={[u(0.72) - 20, -106, 40, 30]} clip={ell(u(0.72), -91, Math.abs(u(0.16) - u(0)), 15)} winkel={0} abstand={lw(5)} w={lw(1.8)} seed="tls2" />
        <Gl d={`M ${n1(u(0.08))} -98 L ${n1(u(0.48))} -96 L ${n1(u(0.46))} -76`} w={lw(2.4)} />
        {/* Eigenschatten unten und an der Scharnierseite */}
        <Feder box={[xg - 10, -84, b + 40, 34]} clip={aussen} winkel={4} abstand={lw(5)} w={lw(1.8)} locker={0.5} seed="tsu" />
      </>}
      <L d={aussen} s={lw(7)} seed="tuer" />
    </g>
  );
};
export const AutoHeckG: React.FC<{x: number; y: number; s?: number; tuer?: number; bremse?: number; blinker?: number; fenster?: 'dunkel' | 'offen'; glanz?: boolean; kennzeichen?: string; wippen?: number; wischer?: boolean; children?: React.ReactNode}> =
  ({x, y, s = 1, tuer, bremse = 0, blinker = 0, fenster = 'dunkel', glanz = true, kennzeichen = 'LAHM 0', wippen = 0, wischer = true, children}) => {
    // Linienstärke wächst langsamer als das Auto: klein nicht unsichtbar, groß nicht klobig
    const lw = (v: number) => (v * Math.pow(s, 0.4)) / s;
    const id = useUid('hk'), sid = useUid('hs');
    const auf = tuer === undefined ? 0 : 1 - cl(tuer);
    const koerper = 'M -166 -58 C -174 -92 -174 -128 -163 -152 C -158 -164 -150 -170 -144 -176 L -122 -262 C -116 -284 -102 -292 -82 -294 C -30 -299 30 -299 82 -294 C 102 -292 116 -284 122 -262 L 144 -176 C 150 -170 158 -164 163 -152 C 174 -128 174 -92 166 -58 C 164 -48 156 -44 146 -44 L -146 -44 C -156 -44 -164 -48 -166 -58 Z';
    const scheibe = HECK_SCHEIBE;
    const licht = (sei: number) => `M ${sei * 163} -152 C ${sei * 170} -138 ${sei * 172} -122 ${sei * 171} -106 L ${sei * 128} -104 C ${sei * 124} -120 ${sei * 124} -138 ${sei * 130} -154 C ${sei * 142} -160 ${sei * 154} -160 ${sei * 163} -152 Z`;
    const stoss = 'M -170 -82 C -110 -74 110 -74 170 -82 C 172 -66 170 -54 162 -46 C 100 -36 -100 -36 -162 -46 C -170 -54 -172 -66 -170 -82 Z';
    return (
      <g transform={`translate(${n1(x)} ${n1(y)}) scale(${Number(s.toFixed(4))})`}>
        {/* Schlagschatten nach rechts, Kern schwarz unter dem Wagen */}
        <Feder box={[-170, -12, 400, 30]} clip="M -160 -4 L 214 -4 L 232 14 L -120 16 Z" winkel={0} abstand={6} w={lw(3)} seed="hs" />
        <path d="M -150 -50 L 150 -50 L 150 -20 C 100 -14 -100 -14 -150 -20 Z" fill={K} />
        {[-1, 1].map((sei) => <path key={sei} d={rr(sei < 0 ? -158 : 112, -58, 46, 62, 9)} fill={K} />)}
        {[-1, 1].map((sei) => <Gl key={sei} d={`M ${sei * 135 - 12} -30 L ${sei * 135 - 12} -4 M ${sei * 135} -30 L ${sei * 135} -4 M ${sei * 135 + 12} -30 L ${sei * 135 + 12} -4`} w={lw(2)} c={G} />)}
        <g transform={`translate(0 ${n1(wippen)})`}>
          {/* Außenspiegel */}
          {[-1, 1].map((sei) => <Fl key={sei} d={`M ${sei * 142} -190 L ${sei * 176} -196 Q ${sei * 186} -196 ${sei * 185} -184 L ${sei * 182} -170 Q ${sei * 180} -164 ${sei * 170} -166 L ${sei * 148} -174 Z`} s={lw(5)} fill={sei > 0 ? G : P} seed="hm" />)}
          {auf > 0.01 && <TuerG auf={auf} lw={lw} />}
          <path d={koerper} fill={P} />
          {/* Schattenseite rechts, folgt der Karosserie */}
          <clipPath id={id}><path d={koerper} /></clipPath>
          <g clipPath={`url(#${id})`}><Feder box={[70, -180, 106, 140]} clip="M 180 -178 L 180 -40 L 92 -40 C 126 -74 138 -120 116 -178 Z" winkel={118} abstand={lw(6.5)} w={lw(2)} seed="hk" /></g>
          <L d={koerper} s={lw(8)} seed="hb" />
          {/* Dachkante, Zusatzleuchte */}
          <Gl d="M -96 -284 C -30 -289 30 -289 96 -284" w={lw(2.4)} />
          <path d={scheibe} fill={fenster === 'dunkel' ? K : P} />
          <clipPath id={sid}><path d={scheibe} /></clipPath>
          <g clipPath={`url(#${sid})`}>
            {/* Blick durch die helle Scheibe: Frontscheibe, Beifahrersitz, Rückbank in Grau */}
            {fenster === 'offen' && <>
              <Gl d="M -92 -190 L -76 -262 C -40 -266 40 -266 76 -262 L 92 -190" w={lw(2)} c={G} />
              <path d={rr(-12, -266, 34, 11, 4)} fill={G} />
              <path d="M 30 -170 L 32 -206 C 34 -214 42 -216 60 -216 C 78 -216 86 -214 88 -206 L 90 -170 Z M 38 -222 C 36 -240 44 -244 60 -244 C 76 -244 84 -240 82 -222 C 80 -217 40 -217 38 -222 Z" fill={P} stroke={G} strokeWidth={lw(3)} strokeLinejoin="round" />
            </>}
            {children}
            {fenster === 'offen' && <path d="M -124 -174 L -120 -189 C -60 -194 60 -194 120 -189 L 124 -174 Z" fill={P} stroke={G} strokeWidth={lw(3)} />}
          </g>
          {fenster === 'dunkel' && glanz && <>
            <path d="M -70 -274 L -34 -276 L -74 -179 L -110 -181 Z" fill={P} />
            <path d="M -22 -277 L -12 -277 L -50 -178 L -61 -179 Z" fill={P} />
          </>}
          <L d={scheibe} s={lw(5)} seed="hf" />
          {/* Heckwischer */}
          {wischer && <><Gl d="M 8 -181 L 74 -199" w={lw(4)} c={fenster === 'dunkel' ? P : K} /><circle cx={8} cy={-180} r={5} fill={K} /></>}
          {/* Klappe: Fugen, Griffmulde, Kennzeichen */}
          <Gl d="M -122 -172 C -118 -140 -122 -110 -118 -82 M 122 -172 C 118 -140 122 -110 118 -82" w={lw(2.4)} />
          <Gl d="M -122 -158 C -60 -150 60 -150 122 -158" w={lw(2.4)} />
          <Fl d={rr(-66, -140, 132, 34, 5)} s={lw(4)} seed="hn" />
          <rect x={-62} y={-136} width={13} height={26} rx={2} fill={K} />
          <text x={8} y={-115} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={22} letterSpacing={0.5} fill={K}>{kennzeichen}</text>
          <path d="M -30 -148 L 30 -148 L 26 -142 L -26 -142 Z" fill={K} />
          {/* Rückleuchten: Kammern, bei bremse rot */}
          {[-1, 1].map((sei) => (
            <g key={sei}>
              <path d={licht(sei)} fill={G} />
              {bremse > 0.05 && <path d={licht(sei)} fill={P} />}
              <L d={licht(sei)} s={lw(5)} seed="hl" />
              <Gl d={`M ${sei * 127} -136 L ${sei * 169} -136 M ${sei * 127} -120 L ${sei * 171} -120`} w={lw(2.4)} />
              <path d={`M ${sei * 128} -134 L ${sei * 168} -134 L ${sei * 170} -122 L ${sei * 127} -122 Z`} fill={sei > 0 && blinker > 0.5 ? K : P} />
              {/* Strahlen wachsen mit bremse, wechselnd lang */}
              {bremse > 0.05 && [-58, -34, -10, 14, 38].map((g, i) => { const a = (g * Math.PI) / 180, r0 = 34, r1 = r0 + (i % 2 ? 20 : 34) * cl(bremse), ox = sei * 152, oy = -128; return <Gl key={g} d={`M ${n1(ox + sei * r0 * Math.cos(a))} ${n1(oy + r0 * Math.sin(a))} L ${n1(ox + sei * r1 * Math.cos(a))} ${n1(oy + r1 * Math.sin(a))}`} w={lw(5)} />; })}
            </g>
          ))}
          {/* Stoßfänger */}
          <Fl d={stoss} s={lw(6)} seed="ho" />
          <Gl d="M -150 -64 C -80 -57 80 -57 150 -64" w={lw(2.4)} />
          <Feder box={[92, -80, 82, 42]} clip={stoss} winkel={118} abstand={lw(6.5)} w={lw(2)} seed="hp" />
          {[-1, 1].map((sei) => <rect key={sei} x={sei * 128 - 12} y={-60} width={24} height={9} rx={2} fill={K} />)}
          <path d="M -104 -40 L -78 -39 L -78 -28 L -104 -29 Z" fill={K} />
          <ellipse cx={-91} cy={-31} rx={12} ry={6} fill={P} stroke={K} strokeWidth={lw(3)} />
        </g>
      </g>
    );
  };
export const AutoHeck: React.FC<React.ComponentProps<typeof AutoHeckG>> = (p) => <Voll><AutoHeckG {...p} /></Voll>;

// =====================================================================================================
// 3. TACHO. (x, y) = Mitte, r = Radius. tempo in km/h (0 bis 200), 100 steht senkrecht oben. Vektor, darf bis bildfüllend gezoomt werden.
//    nadel 'tusche' (Standard) oder 'rot' (nur, wenn im Bild sonst kein Rot ist).
// =====================================================================================================
const tw = (v: number) => ((-120 + (v / 200) * 240 - 90) * Math.PI) / 180;
export const TachoG: React.FC<{x: number; y: number; r?: number; tempo?: number; nadel?: 'tusche' | 'rot'; ziffern?: boolean}> = ({x, y, r = 100, tempo = 100, nadel = 'tusche', ziffern = true}) => {
  const q = (v: number, k: number): Pt => [100 * k * Math.cos(tw(v)), 100 * k * Math.sin(tw(v))];
  let gross = '', klein = '';
  for (let v = 0; v <= 200; v += 10) { const d = `M ${pp(q(v, 0.9))} L ${pp(q(v, v % 20 ? 0.83 : 0.77))} `; if (v % 20) klein += d; else gross += d; }
  const c = nadel === 'rot' ? R : K, w = tw(tempo), sx = Math.cos(w), sy = Math.sin(w);
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${Number((r / 100).toFixed(4))})`}>
      <path d={ell(0, 0, 100)} fill={P} />
      <circle r={98.5} fill="none" stroke={K} strokeWidth={5} />
      <path d={`M ${pp(q(-8, 0.95))} A 95 95 0 1 1 ${pp(q(208, 0.95))}`} fill="none" stroke={K} strokeWidth={1.2} />
      <path d={gross} stroke={K} strokeWidth={3.4} strokeLinecap="butt" /><path d={klein} stroke={K} strokeWidth={1.8} />
      {ziffern && [0, 40, 80, 120, 160, 200].map((v) => { const p = q(v, v % 200 ? 0.6 : 0.64); return <text key={v} x={n1(p[0])} y={n1(p[1] + 5)} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={14} fill={K}>{v}</text>; })}
      {/* Nadel läuft spitz zu, Schatten daneben */}
      <path d={`M ${n1(-sx * 16 + sy * 4 + 3)} ${n1(-sy * 16 - sx * 4 + 3)} L ${n1(sx * 80 + 3)} ${n1(sy * 80 + 3)} L ${n1(-sx * 16 - sy * 4 + 3)} ${n1(-sy * 16 + sx * 4 + 3)} Z`} fill={G} />
      <path d={`M ${n1(-sx * 16 + sy * 4.4)} ${n1(-sy * 16 - sx * 4.4)} L ${n1(sx * 82 + sy)} ${n1(sy * 82 - sx)} L ${n1(sx * 82 - sy)} ${n1(sy * 82 + sx)} L ${n1(-sx * 16 - sy * 4.4)} ${n1(-sy * 16 + sx * 4.4)} Z`} fill={c} />
      <circle r={10} fill={K} /><circle r={3} cx={-2} cy={-2} fill={P} />
      <text x={0} y={45} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={32} letterSpacing={-1} fill={K}>{Math.round(tempo)}</text>
      <text x={0} y={58} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={11} fill={G}>km/h</text>
    </g>
  );
};
export const Tacho: React.FC<React.ComponentProps<typeof TachoG>> = (p) => <Voll><TachoG {...p} /></Voll>;

// =====================================================================================================
// 4. LENKRAD. (x, y) = Nabe, s = 1 ergibt 630 x 580 px (leicht gekippt gesehen). lenk = Einschlag in Grad, hupe 0..1 = Prallplatte gedrückt.
//    lenkradPunkt(grad) = Griffpunkt auf der Kranzmitte (0 = oben, 90 = rechts), dreht mit lenk mit. Für die Hände des Zeichners.
// =====================================================================================================
export const LENKRAD = {x: 540, y: 940, rx: 293, ry: 269, dicke: 44, links: 280, rechts: 80};
export const lenkradPunkt = (grad: number, lenk = 0, lage: {x: number; y: number; s?: number} = LENKRAD): Pt => {
  const a = ((grad + lenk - 90) * Math.PI) / 180, s = lage.s ?? 1;
  return [lage.x + LENKRAD.rx * Math.cos(a) * s, lage.y + LENKRAD.ry * Math.sin(a) * s];
};
export const LenkradG: React.FC<{x?: number; y?: number; s?: number; lenk?: number; hupe?: number; kranz?: 'schwarz' | 'papier'; mitNabe?: boolean}> =
  ({x = LENKRAD.x, y = LENKRAD.y, s = 1, lenk = 0, hupe = 0, kranz = 'schwarz', mitNabe = true}) => {
    const {rx, dicke} = LENKRAD, k = LENKRAD.ry / rx, a = rx + dicke / 2, i = rx - dicke / 2;
    const ring = `${ell(0, 0, a)} ${ell(0, 0, i)}`;
    // Speichen wachsen aus der Nabe und laufen in den Kranz aus
    const quer = (sei: number) => `M ${sei * 96} -44 C ${sei * 150} -40 ${sei * 210} -34 ${sei * (i + 8)} -52 L ${sei * (i + 6)} 26 C ${sei * 214} 20 ${sei * 160} 34 ${sei * 104} 62 Z`;
    const unten = `M -62 70 C -52 130 -44 190 -58 ${i + 4} L 58 ${i + 4} C 44 190 52 130 62 70 Z`;
    const nabe = 'M -112 -34 C -104 -60 -60 -69 0 -69 C 60 -69 104 -60 112 -34 C 118 6 104 66 72 94 C 50 110 -50 110 -72 94 C -104 66 -118 6 -112 -34 Z';
    const h = cl(hupe), w = s < 0.6 ? 1.5 : 1;
    const bogen = (r: number, g0: number, g1: number) => { const p = (g: number) => { const b = ((g - 90) * Math.PI) / 180; return `${n1(r * Math.cos(b))} ${n1(r * Math.sin(b))}`; }; return `M ${p(g0)} A ${r} ${r} 0 0 1 ${p(g1)}`; };
    return (
      <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s} ${n1(s * k * 1000) / 1000})`}>
        <g transform={`rotate(${n1(lenk)})`}>
          {mitNabe && <>
          <Fl d={unten} s={5 * w} seed="lu" />
          <Feder box={[-70, 96, 140, 110]} clip={unten} winkel={0} abstand={9} locker={0.25} seed="lus" />
          </>}
          {[-1, 1].map((sei) => <g key={sei}>
            <Fl d={quer(sei)} s={5 * w} seed={'lq' + sei} />
            <Feder box={sei < 0 ? [-290, 2, 200, 60] : [90, 2, 200, 60]} clip={quer(sei)} winkel={sei < 0 ? 0 : 0} abstand={8} locker={0.3} seed={'lh' + sei} />
            {/* Tasten ohne Beschriftung */}
            <Fl d={rr(sei < 0 ? -214 : 138, -30, 76, 34, 12)} s={3.5 * w} seed="lt" />
            <Gl d={`M ${sei * 176} -24 L ${sei * 176} -2`} w={2} />
          </g>)}
          <path d={ring} fillRule="evenodd" fill={kranz === 'schwarz' ? K : P} />
          {kranz === 'schwarz' ? <>
            {/* Glanzkante links oben, Lederfugen, Naht */}
            <path d={bogen(rx - 6, 278, 352)} fill="none" stroke={P} strokeWidth={5} strokeLinecap="round" />
            <path d={bogen(rx - 6, 358, 366)} fill="none" stroke={P} strokeWidth={5} strokeLinecap="round" />
            <path d={bogen(rx + 9, 108, 168)} fill="none" stroke={G} strokeWidth={3} strokeLinecap="round" />
            {[62, 118, 242, 298].map((g) => { const b = ((g - 90) * Math.PI) / 180; return <Gl key={g} d={`M ${n1((i + 3) * Math.cos(b))} ${n1((i + 3) * Math.sin(b))} L ${n1((a - 3) * Math.cos(b))} ${n1((a - 3) * Math.sin(b))}`} w={3} c={P} />; })}
            <path d={ell(0, 0, i + 7)} fill="none" stroke={G} strokeWidth={1.8} strokeDasharray="7 7" />
          </> : <><L d={ell(0, 0, a)} s={9} seed="la" /><L d={ell(0, 0, i)} s={7} seed="li" /></>}
          {mitNabe && <g transform={`translate(0 ${n1(h * 5)}) scale(${n1((1 - h * 0.04) * 1000) / 1000})`}>
            <Fl d={nabe} s={6 * w} seed="ln" />
            <Feder box={[10, -64, 110, 172]} clip="M 82 -58 C 112 -50 120 -30 114 6 C 106 60 92 92 60 103 L 0 106 C 66 80 96 10 82 -58 Z" winkel={118} abstand={8} seed="lns" />
            <Gl d="M -84 -40 C -40 -53 40 -53 84 -40" w={2.5} />
            {/* Hupenzeichen statt Emblem */}
            <g transform="translate(0 14)" fill={h > 0.5 ? K : 'none'} stroke={K} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
              <path d="M -34 -6 L -20 -6 L 14 -24 L 14 28 L -20 10 L -34 10 Z" />
              <path d="M 26 -12 Q 34 2 26 16 M 38 -20 Q 50 2 38 24" fill="none" />
            </g>
          </g>}
        </g>
      </g>
    );
  };
export const Lenkrad: React.FC<React.ComponentProps<typeof LenkradG>> = (p) => <Voll><LenkradG {...p} /></Voll>;

// =====================================================================================================
// 5. AUTOINNENRAUM aus Sicht des Fahrers. weg = gefahrene Meter, tempo = Tacho, lenk = Lenkeinschlag, abstand = Meter bis zum Trödler (null = leere Straße).
//    draussen = eigene Knoten auf der Straße (z. B. Fußgänger des Zeichners), werden von Scheibe und Armaturenbrett verdeckt.
//    kante = Welt-y, an der das Bild gerade endet (Linie, darunter Papier für die Untertitel). kanteWelt(1236, ...) rechnet sie aus der Kamera aus.
//    ebene 'hinten' = alles bis zum Armaturenbrett, 'vorne' = Lenkrad, 'alle' = beides. Untertitelzone y 1250 bis 1420 bleibt Papier.
// =====================================================================================================
export const RUECKSPIEGEL = {x: 806, y: 322, w: 250, h: 84};
// Ausschnitt für S2 (Storyboard): translate(x y) scale(s) rückt den Tacho nach (700, 1000), rechts neben das Handy bei (470, 820)
export const INNEN_S2 = {x: -2, y: -45, s: 1.3};
const SCHEIBE = 'M 118 246 C 380 226 720 226 1004 246 C 1024 248 1034 258 1040 276 L 1132 740 L -44 740 L 78 276 C 86 258 98 248 118 246 Z';
const INNEN = {brett: 760};
// Bildzeile -> Welt-y bei Kamera "Zielpunkt zy liegt auf Bildpunkt by, Zoom z" (Storyboard, Abschnitt 2)
export const kanteWelt = (bildY: number, zy: number, by: number, z: number) => zy + (bildY - by) / z;
export const AutoInnenG: React.FC<{weg?: number; tempo?: number; lenk?: number; hupe?: number; abstand?: number | null; bremse?: number; ebene?: 'alle' | 'hinten' | 'vorne'; draussen?: React.ReactNode; spiegel?: React.ReactNode; fussraum?: boolean; kante?: number; kanteStrich?: number}> =
  ({weg = 0, tempo = 100, lenk = 0, hupe = 0, abstand = 13, bremse = 0, ebene = 'alle', draussen, spiegel, fussraum = true, kante, kanteStrich = 6}) => {
    const id = useUid('ai'), kid = useUid('ak');
    const b = INNEN.brett;
    const hutze = `M 306 ${b + 24} C 318 716 372 690 440 686 C 500 682 580 682 640 686 C 708 690 762 716 774 ${b + 24} L 760 940 L 320 940 Z`;
    const brettOben = `M -20 ${b - 14} C 80 ${b - 34} 200 ${b - 44} 330 ${b - 40} L 750 ${b - 40} C 880 ${b - 46} 1000 ${b - 38} 1100 ${b - 22} L 1100 ${b + 26} C 960 ${b + 8} 840 ${b + 4} 750 ${b + 6} L 330 ${b + 6} C 200 ${b + 2} 90 ${b + 10} -20 ${b + 30} Z`;
    const brettVorn = `M -20 ${b + 30} C 90 ${b + 10} 200 ${b + 2} 330 ${b + 6} L 750 ${b + 6} C 840 ${b + 4} 960 ${b + 8} 1100 ${b + 26} L 1100 1150 C 980 1176 900 1184 820 1186 L 250 1186 C 150 1184 60 1172 -20 1150 Z`;
    const sp = RUECKSPIEGEL;
    return (<>
      {kante !== undefined && <clipPath id={kid}><rect x={-400} y={-400} width={1880} height={n1(kante + 400)} /></clipPath>}
      <g clipPath={kante !== undefined ? `url(#${kid})` : undefined}>
        {ebene !== 'vorne' && <>
          <clipPath id={id}><path d={SCHEIBE} /></clipPath>
          <g clipPath={`url(#${id})`}>
            <LandstrasseG weg={weg} />
            {abstand !== null && <AutoHeckG {...heckLage(abstand)} bremse={bremse} wippen={Math.sin(weg * 0.5) * 1.2} />}
            {draussen}
            {/* Motorhaube */}
            <Fl d="M -40 760 L -40 722 C 160 694 420 682 600 684 C 800 686 980 700 1140 726 L 1140 760 Z" s={6} seed="mh" />
            <Gl d="M 236 704 C 246 712 250 720 252 740 M 926 702 C 914 710 908 718 906 740" w={2.5} />
          </g>
          {/* Dach, Säulen: Schwarz rahmt den Blick */}
          <path d={`M -30 196 C 300 168 780 168 1110 196 L 1110 760 L -30 760 Z ${SCHEIBE}`} fillRule="evenodd" fill={K} />
          <Gl d="M 128 256 C 380 238 720 238 994 256" w={2.5} c={P} /><Gl d="M 86 286 L -20 700 M 1032 286 L 1112 690" w={2.5} c={P} />
          {/* Himmel mit Sonnenblenden */}
          <Fl d={rr(70, 36, 400, 112, 26)} s={5} seed="sb1" /><Fl d={rr(620, 36, 400, 112, 26)} s={5} seed="sb2" />
          <Feder box={[70, 112, 400, 40]} clip={rr(70, 36, 400, 112, 26)} winkel={0} abstand={9} locker={0.2} seed="sbh" />
          <Feder box={[620, 112, 400, 40]} clip={rr(620, 36, 400, 112, 26)} winkel={0} abstand={9} locker={0.2} seed="sbi" />
          <Gl d="M 96 58 L 444 58 M 646 58 L 994 58" w={2} c={G} />
          {/* Rückspiegel */}
          <path d={`M ${sp.x - 16} 196 L ${sp.x + 16} 196 L ${sp.x + 12} ${sp.y - 30} L ${sp.x - 12} ${sp.y - 30} Z`} fill={K} />
          <g transform={`rotate(-3 ${sp.x} ${sp.y})`}>
            <path d={rr(sp.x - sp.w / 2, sp.y - sp.h / 2, sp.w, sp.h, 30)} fill={K} stroke={P} strokeWidth={14} paintOrder="stroke" />
            <path d={rr(sp.x - sp.w / 2 + 9, sp.y - sp.h / 2 + 8, sp.w - 18, sp.h - 18, 24)} fill={P} />
            {spiegel ?? <>
              {/* Heckscheibe mit Straße dahinter */}
              <path d={rr(sp.x - 86, sp.y - 24, 172, 40, 12)} fill="none" stroke={G} strokeWidth={3} />
              <path d={`M ${sp.x - 40} ${sp.y + 15} L ${sp.x - 5} ${sp.y - 6} L ${sp.x + 5} ${sp.y - 6} L ${sp.x + 40} ${sp.y + 15} Z`} fill={G} />
              <Gl d={`M ${sp.x - 82} ${sp.y - 6} L ${sp.x + 82} ${sp.y - 6}`} w={2} c={G} />
            </>}
          </g>
          {/* Armaturenbrett: Oberseite im Schatten der Scheibe, Vorderseite im Licht */}
          <Fl d={brettOben} s={6} seed="bo" />
          <Feder box={[-20, b - 46, 340, 76]} clip={brettOben} winkel={4} abstand={7} seed="bos" />
          <Feder box={[752, b - 46, 350, 76]} clip={brettOben} winkel={-4} abstand={7} seed="bor" />
          <Fl d={brettVorn} s={6} seed="bv" />
          <Feder box={[-20, b + 4, 330, 40]} clip={brettVorn} winkel={0} abstand={8} locker={0.3} seed="bvs" />
          <Feder box={[768, b + 4, 332, 34]} clip={brettVorn} winkel={0} abstand={8} locker={0.3} seed="bvr" />
          <Gl d="M -20 1010 C 180 1026 340 1030 540 1030 C 740 1030 940 1024 1100 1008" w={3} />
          <Gl d="M -20 1024 C 180 1040 340 1044 540 1044 C 740 1044 940 1038 1100 1022" w={2} />
          <Feder box={[-20, 1110, 1120, 80]} clip={brettVorn} winkel={0} abstand={9} locker={0.12} seed="bvu" />
          {/* Lüftungsdüse links, zwei rechts */}
          {[[116, 884, 62], [872, 1088, 0], [1000, 1088, 0]].map(([x, y, r], i) => r ? (
            <g key={i}>
              <path d={ell(x, y, r)} fill={K} />
              <circle cx={x} cy={y} r={r - 10} fill={P} />
              {[-30, -15, 0, 15, 30].map((dy) => { const h = Math.sqrt((r - 13) ** 2 - dy * dy); return <Gl key={dy} d={`M ${n1(x - h)} ${y + dy} L ${n1(x + h)} ${y + dy}`} w={5} />; })}
              <rect x={x - 5} y={y - 14} width={10} height={28} rx={4} fill={P} stroke={K} strokeWidth={3} />
            </g>
          ) : null)}
          {/* Bildschirm: Schwarzfläche mit Spiegelung, darunter Regler */}
          <path d={rr(812, 812, 250, 160, 16)} fill={K} />
          <path d="M 846 822 L 896 822 L 838 962 L 822 962 L 822 880 Z" fill={P} opacity={0.16} />
          <Gl d="M 836 956 L 1038 956" w={2} c={G} />
          {[862, 937, 1012].map((x, i) => <g key={x}>
            <circle cx={x} cy={1088} r={27} fill={P} stroke={K} strokeWidth={5} />
            <Feder box={[x - 27, 1061, 54, 54]} clip={`M ${x + 6} 1061 A 27 27 0 0 1 ${x - 8} 1114 A 34 34 0 0 0 ${x + 6} 1061 Z`} winkel={118} abstand={6} seed={'rg' + i} />
            <Gl d={`M ${x} 1088 L ${n1(x + 20 * Math.sin(i * 1.1 - 0.8))} ${n1(1088 - 20 * Math.cos(i * 1.1 - 0.8))}`} w={4} />
          </g>)}
          {/* Instrumentenhutze: innen tief schwarz, Tacho hell */}
          <Fl d={hutze} s={7} seed="hz" />
          <path d={`M 344 ${b + 40} C 352 742 392 716 452 712 C 510 709 570 709 628 712 C 688 716 728 742 736 ${b + 40} L 726 930 L 354 930 Z`} fill={K} />
          <Feder box={[306, 684, 60, 260]} clip={hutze} winkel={90} abstand={7} seed="hzs" />
          <Feder box={[730, 690, 50, 250]} clip={hutze} winkel={90} abstand={6} seed="hzr" />
          <TachoG x={540} y={804} r={90} tempo={tempo} />
          {/* Nebeninstrumente: Drehzahl und Tank, nur Bögen */}
          {[-1, 1].map((sei) => <g key={sei} fill="none" stroke={P} strokeLinecap="round">
            <path d={`M ${540 + sei * 148 - 32} 846 A 38 38 0 1 1 ${540 + sei * 148 + 32} 846`} strokeWidth={3} />
            <path d={`M ${540 + sei * 148} 828 l ${sei < 0 ? 16 : -14} -22`} strokeWidth={4} />
            <circle cx={540 + sei * 148} cy={828} r={4} fill={P} stroke="none" />
          </g>)}
          {/* Knieraum, Mittelkonsole und Tür laufen in den Fluchtpunkt */}
          <Gl d="M 840 1186 L 882 1636" w={4} /><Gl d="M -20 1230 C 20 1236 40 1262 44 1300 L 66 1628" w={4} />
          {/* Schalthebel */}
          <path d="M 966 1250 L 984 1250 L 994 1400 L 956 1400 Z" fill={K} />
          <Fl d="M 938 1206 C 938 1180 954 1170 975 1170 C 996 1170 1012 1180 1012 1206 C 1012 1232 996 1258 975 1258 C 954 1258 938 1232 938 1206 Z" s={6} seed="sh" />
          <Feder box={[974, 1170, 40, 88]} clip="M 990 1172 C 1012 1182 1016 1230 984 1257 C 996 1230 998 1200 990 1172 Z" winkel={118} abstand={6} seed="shs" />
          <Fl d="M 916 1424 C 930 1398 1020 1398 1034 1424 L 1052 1500 L 900 1500 Z" s={5} seed="sm" />
          <Gl d="M 936 1430 C 950 1418 1000 1418 1016 1430 M 928 1456 C 950 1442 1004 1442 1026 1456" w={2.5} />
          {fussraum && <>
            <path d="M -20 1640 C 200 1612 640 1612 880 1640 C 960 1648 1040 1648 1100 1640 L 1100 1940 L -20 1940 Z" fill={K} />
            {/* Pedale mit Rillen */}
            {[[300, 1716, 104, 74], [470, 1716, 104, 74], [648, 1700, 70, 170]].map(([x, y, w, h], i) => <g key={i}>
              <path d={`M ${x} ${y} L ${x + w} ${y} L ${x + w + 8} ${y + h} L ${x - 8} ${y + h} Z`} fill={P} stroke={P} strokeWidth={8} strokeLinejoin="round" />
              {Array.from({length: Math.floor(h / 18)}, (_, j) => <Gl key={j} d={`M ${x + 8} ${y + 12 + j * 18} L ${x + w - 8} ${y + 12 + j * 18}`} w={5} />)}
            </g>)}
          </>}
        </>}
        {ebene !== 'hinten' && <>
          {/* Blinker- und Wischerhebel */}
          {[-1, 1].map((sei) => <path key={sei} d={`M ${540 + sei * 96} 876 L ${540 + sei * 330} 846 Q ${540 + sei * 352} 844 ${540 + sei * 354} 860 Q ${540 + sei * 354} 876 ${540 + sei * 334} 876 L ${540 + sei * 96} 900 Z`} fill={K} stroke={P} strokeWidth={3} />)}
          <LenkradG lenk={lenk} hupe={hupe} />
        </>}
      </g>
      {kante !== undefined && ebene !== 'hinten' && <Gl d={`M -400 ${n1(kante)} L 1480 ${n1(kante)}`} w={kanteStrich} />}
    </>);
  };
export const AutoInnen: React.FC<React.ComponentProps<typeof AutoInnenG>> = (p) => <Voll><AutoInnenG {...p} /></Voll>;

// =====================================================================================================
// 6. AUTO VON DER RÜCKBANK. Die Figur (du, Rücken zur Kamera) sitzt zwischen ebene 'hinten' (Straße, Armaturenbrett, Lenkrad)
//    und ebene 'vorne' (Sitzlehnen, Kopfstützen). Das Handy gehört in die Lücke zwischen den Sitzen: SITZ.handy.
// =====================================================================================================
export const SITZ = {
  fahrer: {kopf: [270, 610] as Pt, schulterLinks: [150, 830] as Pt, schulterRechts: [392, 830] as Pt, stuetze: {x: 172, y: 668, w: 196, h: 122}, lehne: {x: 78, y: 806, w: 384, h: 424}},
  beifahrer: {kopf: [810, 610] as Pt, stuetze: {x: 712, y: 668, w: 196, h: 122}, lehne: {x: 618, y: 806, w: 384, h: 424}},
  handy: [540, 930] as Pt, lenkrad: {x: 270, y: 800, s: 0.42},
};
const SCHEIBE_H = 'M 190 336 C 400 322 680 322 890 336 C 908 338 918 346 922 360 L 990 690 L 90 690 L 158 360 C 162 346 172 338 190 336 Z';
const SitzHinten: React.FC<{x: number}> = ({x}) => { // x = Mitte
  const st = `M ${x - 92} 700 C ${x - 90} 676 ${x - 74} 668 ${x} 666 C ${x + 74} 668 ${x + 90} 676 ${x + 92} 700 L ${x + 98} 764 C ${x + 98} 784 ${x + 84} 790 ${x} 792 C ${x - 84} 790 ${x - 98} 784 ${x - 98} 764 Z`;
  const l = `M ${x - 138} 846 C ${x - 130} 816 ${x - 100} 806 ${x} 804 C ${x + 100} 806 ${x + 130} 816 ${x + 138} 846 C ${x + 156} 900 ${x + 184} 960 ${x + 188} 1060 L ${x + 190} 1196 C ${x + 188} 1224 ${x + 172} 1232 ${x + 140} 1232 L ${x - 140} 1232 C ${x - 172} 1232 ${x - 188} 1224 ${x - 190} 1196 L ${x - 188} 1060 C ${x - 184} 960 ${x - 156} 900 ${x - 138} 846 Z`;
  return (
    <g>
      <path d={`M ${x - 46} 784 L ${x - 32} 784 L ${x - 32} 812 L ${x - 46} 812 Z M ${x + 32} 784 L ${x + 46} 784 L ${x + 46} 812 L ${x + 32} 812 Z`} fill={K} />
      <Fl d={st} s={7} seed="ks" />
      <Feder box={[x + 30, 664, 70, 130]} clip={st} winkel={100} abstand={7} seed="kss" />
      <Gl d={`M ${x - 80} 776 C ${x - 40} 782 ${x + 40} 782 ${x + 80} 776`} w={2.5} />
      <Fl d={l} s={8} seed="sl" />
      {/* Eigenschatten rechts, an der Wange entlang */}
      <Feder box={[x + 96, 804, 96, 430]} clip={`M ${x + 126} 818 C ${x + 156} 900 ${x + 186} 960 ${x + 188} 1060 L ${x + 188} 1230 L ${x + 132} 1230 C ${x + 146} 1100 ${x + 132} 940 ${x + 98} 808 Z`} winkel={108} abstand={7} seed="sls" />
      {/* Nähte: Mittelbahn und Wangen */}
      <Gl d={`M ${x - 98} 812 C ${x - 124} 930 ${x - 134} 1080 ${x - 126} 1228 M ${x + 98} 812 C ${x + 132} 940 ${x + 146} 1080 ${x + 132} 1228`} w={3} />
      {/* Kartentasche mit hängendem Rand */}
      <Fl d={`M ${x - 112} 1034 C ${x - 60} 1052 ${x + 60} 1052 ${x + 112} 1034 L ${x + 116} 1186 C ${x + 114} 1200 ${x + 104} 1204 ${x + 84} 1204 L ${x - 84} 1204 C ${x - 104} 1204 ${x - 114} 1200 ${x - 116} 1186 Z`} s={4} seed="kt" />
      <Gl d={`M ${x - 106} 1048 C ${x - 60} 1064 ${x + 60} 1064 ${x + 106} 1048`} w={2} />
      <Feder box={[x - 112, 1030, 226, 34]} clip={`M ${x - 112} 1034 C ${x - 60} 1052 ${x + 60} 1052 ${x + 112} 1034 L ${x + 112} 1022 C ${x + 60} 1040 ${x - 60} 1040 ${x - 112} 1022 Z`} winkel={90} abstand={6} seed="kts" />
    </g>
  );
};
// Innenspiegel der Rückbank-Ansicht: gleiche Zeichnung wie InnenspiegelG groß, nur s 0,2. Kamera-Zoom 5 auf (540, 389) zeigt ihn 800 x 270.
export const RUECK_SPIEGEL = {x: 540, y: 389, s: 0.2};
export const AutoRueckbankG: React.FC<{weg?: number; tempo?: number; lenk?: number; abstand?: number | null; bremse?: number; ebene?: 'alle' | 'hinten' | 'vorne'; draussen?: React.ReactNode; spiegel?: React.ReactNode; kante?: number; kanteStrich?: number}> =
  ({weg = 0, tempo = 100, lenk = 0, abstand = 15, bremse = 0, ebene = 'alle', draussen, spiegel, kante, kanteStrich = 6}) => {
    const id = useUid('ar'), kid = useUid('ark');
    const brett = 'M -20 742 C 40 700 150 672 300 664 L 780 664 C 930 672 1040 700 1100 742 L 1100 930 L -20 930 Z';
    return (<>
      {kante !== undefined && <clipPath id={kid}><rect x={-400} y={-400} width={1880} height={n1(kante + 400)} /></clipPath>}
      <g clipPath={kante !== undefined ? `url(#${kid})` : undefined}>
        {ebene !== 'vorne' && <>
          <clipPath id={id}><path d={SCHEIBE_H} /></clipPath>
          <g clipPath={`url(#${id})`}>
            <LandstrasseG weg={weg} />
            {abstand !== null && <AutoHeckG {...heckLage(abstand)} bremse={bremse} wippen={Math.sin(weg * 0.5) * 1.2} />}
            {draussen}
            <Fl d="M 60 700 L 60 652 C 300 630 760 630 1020 652 L 1020 700 Z" s={5} seed="rh" />
          </g>
          {/* Dach und Säulen schwarz, Seitenfenster vorn */}
          <path d={`M -20 270 C 300 250 780 250 1100 270 L 1100 800 L -20 800 Z ${SCHEIBE_H}`} fillRule="evenodd" fill={K} />
          <path d="M -20 372 L 84 366 C 98 366 102 374 100 388 L 40 676 L -20 700 Z M 1100 372 L 996 366 C 982 366 978 374 980 388 L 1040 676 L 1100 700 Z" fill={P} />
          <Gl d="M -20 560 L 62 556 M 1100 560 L 1018 556" w={2} c={G} />
          <Gl d="M 198 346 C 400 332 680 332 882 346" w={2.5} c={P} />
          {/* Himmelnaht, Leselampe */}
          <Gl d="M -20 206 C 300 186 780 186 1100 206" w={2} c={G} />
          <Fl d={rr(470, 96, 140, 62, 18)} s={4} seed="ll" /><Gl d="M 540 100 L 540 154" w={2.5} />
          {/* Rückspiegel */}
          <InnenspiegelG x={RUECK_SPIEGEL.x} y={RUECK_SPIEGEL.y} s={RUECK_SPIEGEL.s} halter={630}>{spiegel}</InnenspiegelG>
          <Fl d={brett} s={6} seed="rb" />
          <Feder box={[-20, 660, 1120, 70]} clip="M -20 742 C 40 700 150 672 300 664 L 780 664 C 930 672 1040 700 1100 742 L 1100 770 C 1040 730 930 700 780 692 L 300 692 C 150 700 40 730 -20 770 Z" winkel={0} abstand={7} seed="rbs" />
          <Gl d="M -20 790 C 160 760 920 760 1100 790" w={2.5} />
          {/* Bildschirm in der Mitte, Düsen, Mittelkonsole läuft auf uns zu */}
          <path d={rr(470, 690, 140, 96, 12)} fill={K} stroke={P} strokeWidth={6} paintOrder="stroke" />
          <path d="M 486 698 L 512 698 L 484 778 L 478 778 L 478 720 Z" fill={P} opacity={0.18} />
          {[[474, 806], [544, 806]].map(([x, y]) => <g key={x}><path d={rr(x, y, 62, 36, 8)} fill={K} />{[9, 18, 27].map((d) => <Gl key={d} d={`M ${x + 8} ${y + d} L ${x + 54} ${y + d}`} w={3} c={P} />)}</g>)}
          {/* Türen links (im Schatten) und rechts (im Licht) mit Armlehne */}
          <Fl d="M -20 742 L 66 716 C 84 716 92 730 92 750 L 74 1190 L -20 1190 Z" s={5} seed="tl" /><Fl d="M 1100 742 L 1014 716 C 996 716 988 730 988 750 L 1006 1190 L 1100 1190 Z" s={5} seed="tr" />
          <Feder box={[-20, 720, 114, 470]} clip="M -20 742 L 66 716 C 84 716 92 730 92 750 L 74 1190 L -20 1190 Z" winkel={90} abstand={8} seed="tls" />
          <Fl d="M -20 900 L 66 880 C 78 880 80 918 66 922 L -20 950 Z" s={4} seed="tal" /><Fl d="M 1100 900 L 1014 880 C 1002 880 1000 918 1014 922 L 1100 950 Z" s={4} seed="tar" />
          <Fl d="M 456 860 L 624 860 L 672 1206 L 408 1206 Z" s={5} seed="mk" />
          <Feder box={[600, 860, 80, 380]} clip="M 606 860 L 624 860 L 672 1206 L 638 1206 Z" winkel={0} abstand={8} seed="mks" />
          <path d="M 534 884 L 548 884 L 552 952 L 530 952 Z" fill={K} />
          <Fl d={ell(541, 872, 20, 23)} s={5} seed="mg" />
          <Fl d="M 508 966 C 514 946 568 946 574 966 L 582 994 L 500 994 Z" s={4} seed="mm" />
          {/* Tacho lugt am Lenkrad vorbei */}
          <path d="M 170 700 C 178 664 220 652 270 652 C 320 652 362 664 370 700 L 370 770 L 170 770 Z" fill={K} />
          <TachoG x={270} y={704} r={42} tempo={tempo} ziffern={false} />
          <LenkradG {...SITZ.lenkrad} lenk={lenk} />
        </>}
        {ebene !== 'hinten' && <>
          {/* Boden unter den Sitzen */}
          <path d="M -20 1176 L 1100 1176 L 1100 1240 C 800 1228 280 1228 -20 1240 Z" fill={K} />
          <SitzHinten x={270} /><SitzHinten x={810} />
        </>}
      </g>
      {kante !== undefined && ebene !== 'hinten' && <Gl d={`M -400 ${n1(kante)} L 1480 ${n1(kante)}`} w={kanteStrich} />}
    </>);
  };
export const AutoRueckbank: React.FC<React.ComponentProps<typeof AutoRueckbankG>> = (p) => <Voll><AutoRueckbankG {...p} /></Voll>;

// =====================================================================================================
// 7. HANDY mit angefangener Nachricht (WhatsApp hell, echte Farben nur im Display). (x, y) = Mitte, s = 1 ergibt 600 x 1240 px, rot in Grad.
//    eingabe = getippter Text, cursor = blinkender Strich, tastatur = iOS-Tastatur offen. HANDY_MASS für die Hand des Zeichners.
// =====================================================================================================
export const HANDY_MASS = {w: 600, h: 1240, r: 92, rand: 16};
export const HandyNachrichtG: React.FC<{x: number; y: number; s?: number; rot?: number; eingabe?: string; cursor?: boolean; tastatur?: boolean; name?: string; avatar?: AvatarArt; nachrichten?: WaNachricht[]; uhr?: string; schatten?: boolean; gross?: boolean; vorschlaege?: string[]}> =
  ({x, y, s = 1, rot = 0, eingabe = 'Bin gleich d', cursor = true, tastatur = true, name = 'Schatz', avatar = 'schatz', uhr = '18:12', schatten = true, gross = true, vorschlaege = ['da', 'dort', 'daheim'],
    nachrichten = [{von: 'du', text: 'Wo bleibst du?', zeit: '18:11'}]}) => {
    const id = useUid('hy');
    const {w, h, r, rand} = HANDY_MASS;
    return (
      <g transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${s})`}>
        <g transform={`translate(${-w / 2} ${-h / 2})`}>
          {schatten && <Feder box={[20, 30, w + 26, h + 6]} clip={`${rr(26, 34, w, h, r)}`} winkel={118} abstand={9} w={2.6} seed="hys" />}
          {/* Tasten am Rand */}
          <path d={`${rr(-7, 250, 14, 84, 6)} ${rr(-7, 356, 14, 84, 6)} ${rr(w - 7, 300, 14, 130, 6)}`} fill={K} />
          <path d={rr(0, 0, w, h, r)} fill={K} />
          <path d={rr(6, 6, w - 12, h - 12, r - 6)} fill="none" stroke={G} strokeWidth={2.5} />
          <clipPath id={id}><path d={rr(rand, rand, w - 2 * rand, h - 2 * rand, r - rand)} /></clipPath>
          <g clipPath={`url(#${id})`}><g transform={`translate(${rand} ${rand})`}>
            <WhatsAppChat w={w - 2 * rand} h={h - 2 * rand} name={name} avatar={avatar} status="online" nachrichten={nachrichten} uhr={uhr} eingabe={eingabe} cursor={cursor} tastatur={tastatur} gross={gross} vorschlaege={vorschlaege} />
          </g></g>
        </g>
      </g>
    );
  };
export const HandyNachricht: React.FC<React.ComponentProps<typeof HandyNachrichtG>> = (p) => <Voll><HandyNachrichtG {...p} /></Voll>;

// =====================================================================================================
// 8. KRANKENZIMMER mit Bett von der Seite. Ein Fluchtpunkt, Augenhöhe 1,45 m. raum(X, H, Z) in Metern -> Bildpunkt.
//    lehne = Winkel des Kopfteils in Grad (0 flach, 40 halb sitzend). ebene 'hinten' = Zimmer und Bett, 'vorne' = Bettdecke (über die Beine der Figur).
//    bettAnker(lehne) liefert Kopf, Schulter, Hüfte, Knie, Fuß auf der Matratzenmitte. kissen={false}, wenn die Figur ihr eigenes mitbringt. Die Forscherin steht hinter dem Bett am Fußende: bettAnker().forscherin.
//    puls 0..1 lässt den Strich auf dem Monitor laufen, tropfen 0..1 = Lage des Tropfens in der Kammer.
// =====================================================================================================
const RM = {vx: 560, hy: 650, f: 1040, auge: 1.45};
export const raum = (X: number, H: number, Z: number): Pt => [RM.vx + (RM.f * X) / Z, RM.hy + (RM.f * (RM.auge - H)) / Z];
export const BETT = {kopfX: -1.12, fussX: 0.92, huefteX: -0.32, vorn: 2.6, mitte: 3.02, hinten: 3.45, matratze: 0.64, dicke: 0.15, wand: 4.3, boden: raum(0, 0, 2.6)[1]};
const lehnePunkt = (l: number, lehne: number, hoch = 0): [number, number] => {
  const a = (lehne * Math.PI) / 180;
  return [BETT.huefteX - l * Math.cos(a) - hoch * Math.sin(a), BETT.matratze + l * Math.sin(a) + hoch * Math.cos(a)];
};
export const bettAnker = (lehne = 40) => {
  const z = BETT.mitte, a = (l: number, h: number) => { const [X, H] = lehnePunkt(l, lehne, h); return raum(X, H, z); };
  return {kopf: a(0.64, 0.18), schulter: a(0.42, 0.12), huefte: raum(BETT.huefteX + 0.04, BETT.matratze + 0.1, z), knie: raum(0.2, BETT.matratze + 0.16, z), fuss: raum(0.68, BETT.matratze + 0.12, z), massstab: RM.f / z,
    // Platz der Forscherin hinter dem Bett am Fußende: Füße (vom Bett verdeckt) und Pixel je Meter
    forscherin: {fuss: raum(0.62, 0, 3.75), massstab: RM.f / 3.75}};
};
export const KrankenzimmerG: React.FC<{lehne?: number; ebene?: 'alle' | 'hinten' | 'vorne'; decke?: boolean; kissen?: boolean; puls?: number; tropfen?: number}> = ({lehne = 40, ebene = 'alle', decke = true, kissen = true, puls = 1, tropfen = 0.5}) => {
  const id = useUid('kz');
  const {kopfX, fussX, huefteX, vorn: zv, hinten: zh, mitte: zm, matratze: hm, dicke, wand: zw} = BETT;
  const wl = -1.72, wr = 1.6, hoch = 2.62;
  const q = (X: number, H: number, Z: number) => raum(X, H, Z);
  // Quader aus Meter-Angaben: Vorderseite, Oberseite, rechte Seite
  const oben = (x0: number, x1: number, H: number, z0: number, z1: number) => poly(q(x0, H, z0), q(x1, H, z0), q(x1, H, z1), q(x0, H, z1));
  const vorne = (x0: number, x1: number, h0: number, h1: number, z: number) => poly(q(x0, h0, z), q(x1, h0, z), q(x1, h1, z), q(x0, h1, z));
  const seite = (X: number, h0: number, h1: number, z0: number, z1: number) => poly(q(X, h0, z0), q(X, h1, z0), q(X, h1, z1), q(X, h0, z1));
  const boxOf = (...p: Pt[]): [number, number, number, number] => { const xs = p.map((k) => k[0]), ys = p.map((k) => k[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };
  const LL = 0.8; // Länge Kopfteil
  const lp = (l: number, h: number, z: number) => { const [X, H] = lehnePunkt(l, lehne, h); return q(X, H, z); };
  // Fenster in der Rückwand
  const f0 = 0.6, f1 = 1.44, fh0 = 0.98, fh1 = 2.2;
  const [fx, fy] = q(f0, fh1, zw), [fx2, fy2] = q(f1, fh0, zw), fw = fx2 - fx, fh = fy2 - fy;
  // Tropfständer
  const tx = 0.36, tz = 3.75;
  const [tpx, tpo] = q(tx, 2.02, tz), tpu = q(tx, 0, tz)[1];
  // Monitor am Wandarm
  const [mx, my] = q(-0.2, 1.8, zw - 0.25);
  const lauf = cl(puls);
  const ekg = [[-46, 0], [-26, 0], [-20, -7], [-14, 0], [-8, 4], [-2, -24], [5, 15], [11, 0], [22, -6], [30, 0], [46, 0]] as Pt[];
  // Wie auf echten Monitoren: die neue Spur schiebt eine kleine Lücke vor sich her, die alte bleibt rechts davon stehen.
  // Die Kurve ist nie weg, auch nicht beim Neubeginn (Abnahme 3, Punkt 12).
  const ekgY = (x: number) => { const i = Math.max(1, ekg.findIndex((p) => p[0] >= x)); const [a, b] = [ekg[i - 1], ekg[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
  const ekgTeil = (von: number, bis: number) => (bis - von < 0.5 ? '' : 'M ' + [[von, ekgY(von)] as Pt, ...ekg.filter((p) => p[0] > von && p[0] < bis), [bis, ekgY(bis)] as Pt].map((p) => `${n1(mx + p[0])} ${n1(my - 6 + p[1])}`).join(' L '));
  const kopf = -46 + 92 * lauf, luecke = 14 * Math.min(1, lauf * 8);
  return (
    <g>
      {ebene !== 'vorne' && <>
        {/* Raum: grau, dünn, Fluchtlinien in den Punkt (560, 650) */}
        <Gl d={`${poly(q(wl, 0, zw), q(wr, 0, zw), q(wr, hoch, zw), q(wl, hoch, zw))} ${zug(q(wl, 0, zw), q(wl, 0, 2))} ${zug(q(wr, 0, zw), q(wr, 0, 2))} ${zug(q(wl, hoch, zw), q(wl, hoch, 2))} ${zug(q(wr, hoch, zw), q(wr, hoch, 2))}`} w={3} c={G} />
        <Gl d={`${zug(q(wl, 0.1, zw), q(wr, 0.1, zw))} ${zug(q(wl, 0.1, zw), q(wl, 0.1, 2))} ${zug(q(wr, 0.1, zw), q(wr, 0.1, 2))}`} w={2} c={G} />
        {/* Deckenlampe */}
        <path d={poly(q(-0.5, hoch, 3.1), q(0.6, hoch, 3.1), q(0.6, hoch, 3.8), q(-0.5, hoch, 3.8))} fill="none" stroke={G} strokeWidth={3} strokeLinejoin="round" />
        <Gl d={zug(q(0.05, hoch, 3.1), q(0.05, hoch, 3.8))} w={2} c={G} />
        {/* Fenster mit Lamellen, halb gerafft, darunter Heizkörper */}
        <path d={rr(fx, fy, fw, fh, 3)} fill={P} stroke={G} strokeWidth={4} />
        <path d={rr(fx + 9, fy + 9, fw - 18, fh - 18, 2)} fill="none" stroke={G} strokeWidth={2} />
        <Gl d={`M ${n1(fx + fw / 2)} ${n1(fy + 9)} L ${n1(fx + fw / 2)} ${n1(fy2 - 9)}`} w={4} c={G} />
        {Array.from({length: 9}, (_, i) => <Gl key={i} d={`M ${n1(fx + 9)} ${n1(fy + 20 + i * 13)} L ${n1(fx2 - 9)} ${n1(fy + 20 + i * 13)}`} w={2.2} c={G} />)}
        <Gl d={`M ${n1(fx - 12)} ${n1(fy2 + 3)} L ${n1(fx2 + 12)} ${n1(fy2 + 3)}`} w={5} c={G} />
        <Gl d={Array.from({length: 13}, (_, i) => { const x = fx + 10 + (i * (fw - 20)) / 12; return `M ${n1(x)} ${n1(fy2 + 34)} L ${n1(x)} ${n1(fy2 + 128)}`; }).join(' ')} w={2.2} c={G} />
        <path d={rr(fx + 3, fy2 + 28, fw - 6, 106, 5)} fill="none" stroke={G} strokeWidth={3} />
        {/* Medienschiene über dem Kopfende */}
        <path d={poly(q(-1.6, 1.42, zw), q(-0.2, 1.42, zw), q(-0.2, 1.56, zw), q(-1.6, 1.56, zw))} fill={P} stroke={G} strokeWidth={3} />
        {[-1.4, -1.15, -0.5].map((X) => { const [a, b] = q(X, 1.49, zw); return <circle key={X} cx={n1(a)} cy={n1(b)} r={8} fill="none" stroke={G} strokeWidth={2.2} />; })}
        {/* Monitor: dunkler Nebenfleck mit Herzkurve */}
        <Gl d={`M ${n1(mx)} ${n1(my + 40)} L ${n1(mx)} ${n1(q(0, 1.49, zw)[1])}`} w={6} />
        <path d={rr(mx - 66, my - 46, 132, 92, 10)} fill={K} />
        <path d={lauf >= 1 ? ekgTeil(-46, 46) : `${ekgTeil(-46, kopf)} ${ekgTeil(Math.min(46, kopf + luecke), 46)}`} fill="none" stroke={P} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />
        <Gl d={`M ${n1(mx - 46)} ${n1(my + 30)} L ${n1(mx - 10)} ${n1(my + 30)} M ${n1(mx + 4)} ${n1(my + 30)} L ${n1(mx + 28)} ${n1(my + 30)}`} w={4} c={G} />

        {/* Tropf: Ständer, Beutel, Kammer, Schlauch bis an die Matratze */}
        <Gl d={`M ${n1(tpx)} ${n1(tpo)} L ${n1(tpx)} ${n1(tpu - 12)}`} w={5} />
        <Gl d={`M ${n1(tpx - 34)} ${n1(tpo + 12)} Q ${n1(tpx - 36)} ${n1(tpo)} ${n1(tpx - 24)} ${n1(tpo)} L ${n1(tpx + 24)} ${n1(tpo)} Q ${n1(tpx + 36)} ${n1(tpo)} ${n1(tpx + 34)} ${n1(tpo + 12)}`} w={4} />
        <Gl d={`M ${n1(tpx)} ${n1(tpu - 14)} L ${n1(tpx - 46)} ${n1(tpu)} M ${n1(tpx)} ${n1(tpu - 14)} L ${n1(tpx + 46)} ${n1(tpu)} M ${n1(tpx)} ${n1(tpu - 14)} L ${n1(tpx + 8)} ${n1(tpu + 12)}`} w={4} />
        {(() => {
          const bx = tpx - 34, by = tpo + 14, d = `M ${n1(bx - 20)} ${n1(by + 6)} Q ${n1(bx - 20)} ${n1(by)} ${n1(bx - 13)} ${n1(by)} L ${n1(bx + 13)} ${n1(by)} Q ${n1(bx + 20)} ${n1(by)} ${n1(bx + 20)} ${n1(by + 6)} L ${n1(bx + 20)} ${n1(by + 62)} Q ${n1(bx + 18)} ${n1(by + 74)} ${n1(bx + 5)} ${n1(by + 80)} L ${n1(bx - 5)} ${n1(by + 80)} Q ${n1(bx - 18)} ${n1(by + 74)} ${n1(bx - 20)} ${n1(by + 62)} Z`;
          const hand = q(-0.12, hm + 0.12, zh);
          return <>
            <Fl d={d} s={4.5} seed="tb" />
            <Feder box={[bx - 20, by + 32, 40, 50]} clip={d} winkel={0} abstand={6} seed="tbf" />
            <path d={rr(bx - 5, by + 86, 10, 24, 4)} fill={P} stroke={K} strokeWidth={2.5} />
            <circle cx={n1(bx)} cy={n1(by + 90 + 14 * cl(tropfen))} r={2.6} fill={K} />
            <Gl d={`M ${n1(bx)} ${n1(by + 110)} C ${n1(bx - 2)} ${n1(by + 200)} ${n1(bx - 40)} ${n1(hand[1] - 90)} ${n1(hand[0])} ${n1(hand[1])}`} w={2.6} />
          </>;
        })()}

        {/* Schlagschatten unter dem Bett: Kern grau, damit das Fahrgestell lesbar bleibt, Rand Schraffur nach rechts */}
        <Feder box={boxOf(q(kopfX, 0, zv), q(fussX + 0.45, 0, zh))} clip={poly(q(kopfX + 0.06, 0, zv + 0.06), q(fussX + 0.3, 0, zv + 0.06), q(fussX + 0.42, 0, zh), q(kopfX + 0.1, 0, zh))} winkel={0} abstand={7} seed="bss" />
        <path d={poly(q(kopfX + 0.1, 0, zv + 0.22), q(fussX - 0.04, 0, zv + 0.22), q(fussX, 0, zh), q(kopfX + 0.1, 0, zh))} fill={G} />

        {/* Bettgalgen mit Haltegriff */}
        {(() => {
          const a = q(kopfX - 0.02, 0.4, zm), b = q(kopfX - 0.02, 1.88, zm), c = q(-0.62, 2.06, zm), g = q(-0.66, 1.62, zm);
          return <>
            <Gl d={`M ${pp(a)} L ${n1(b[0])} ${n1(b[1])} C ${n1(b[0])} ${n1(b[1] - 50)} ${n1(b[0] + 14)} ${n1(b[1] - 66)} ${n1(b[0] + 54)} ${n1(b[1] - 68)} L ${pp(c)}`} w={11} />
            <Gl d={`M ${n1(a[0] - 2)} ${n1(a[1])} L ${n1(b[0] - 2)} ${n1(b[1])}`} w={2.5} c={P} />
            <Gl d={`M ${n1(g[0])} ${n1(c[1] + 4)} L ${pp(g)}`} w={3} />
            <path d={`M ${pp(g)} L ${n1(g[0] + 34)} ${n1(g[1] + 50)} L ${n1(g[0] - 34)} ${n1(g[1] + 50)} Z`} fill="none" stroke={K} strokeWidth={7} strokeLinejoin="round" />
          </>;
        })()}

        {/* Kopfbrett */}
        <path d={seite(kopfX, 0.32, 1.02, zv, zh)} fill={P} stroke={K} strokeWidth={4} strokeLinejoin="round" />
        <Feder box={boxOf(q(kopfX, 0.32, zv), q(kopfX, 1.02, zv), q(kopfX, 1.02, zh))} clip={seite(kopfX, 0.32, 1.02, zv, zh)} winkel={90} abstand={6} seed="kbi" />
        <Fl d={`M ${pp(q(kopfX - 0.07, 0.3, zv))} L ${pp(q(kopfX - 0.07, 0.98, zv))} Q ${pp(q(kopfX - 0.065, 1.04, zv))} ${pp(q(kopfX - 0.03, 1.04, zv))} Q ${pp(q(kopfX, 1.04, zv))} ${pp(q(kopfX, 0.98, zv))} L ${pp(q(kopfX, 0.3, zv))} Z`} s={6} seed="kb" />

        {/* Fahrgestell: Holme, Schere, Rollen */}
        {[zh - 0.05, zv + 0.05].map((z, k) => <g key={k}>
          <Gl d={`${zug(q(-0.86, 0.36, z), q(-0.1, 0.13, z))} ${zug(q(-0.1, 0.36, z), q(-0.86, 0.13, z))} ${zug(q(0.02, 0.36, z), q(0.74, 0.13, z))} ${zug(q(0.74, 0.36, z), q(0.02, 0.13, z))}`} w={k ? 8 : 4} c={K} />
          <Gl d={zug(q(-0.98, 0.14, z), q(0.84, 0.14, z))} w={k ? 9 : 5} c={K} />
          {[-0.94, 0.8].map((X) => { const [a, b] = q(X, 0.065, z), m = (RM.f / z) * 0.065; return <g key={X}><circle cx={n1(a)} cy={n1(b)} r={n1(m)} fill={K} /><circle cx={n1(a)} cy={n1(b)} r={n1(m * 0.42)} fill={P} /><Gl d={`M ${n1(a)} ${n1(b - m)} L ${n1(a)} ${n1(b - m * 1.5)}`} w={6} /></g>; })}
        </g>)}
        {/* Liegefläche unter dem aufgestellten Kopfteil: tiefster Schatten */}
        {lehne > 3 && <path d={oben(kopfX, huefteX + 0.05, hm - dicke, zv, zh)} fill={K} />}
        <Fl d={vorne(kopfX, fussX, 0.36, hm - dicke, zv)} s={6} seed="bh" />
        <Feder box={boxOf(q(kopfX, 0.36, zv), q(fussX, hm - dicke, zv))} clip={vorne(kopfX, fussX, 0.36, hm - dicke, zv)} winkel={0} abstand={8} locker={0.1} seed="bhs" />

        {/* Matratze flach (Beinteil), dann aufgestelltes Kopfteil */}
        <path d={oben(huefteX, fussX, hm, zv, zh)} fill={P} /><Gl d={zug(q(huefteX, hm, zh), q(fussX, hm, zh))} w={4} />
        <Fl d={vorne(huefteX - 0.02, fussX, hm - dicke, hm, zv)} s={6} seed="mf" />
        {lehne > 3 && <Gl d={`${zug(lp(LL * 0.7, -dicke, zv + 0.2), q(huefteX - 0.42, hm - dicke, zv + 0.2))}`} w={10} />}
        <Fl d={poly(lp(0, 0, zv), lp(LL, 0, zv), lp(LL, 0, zh), lp(0, 0, zh))} s={4} seed="lo" />
        <Fl d={`M ${pp(lp(0, 0, zv))} L ${pp(lp(LL - 0.03, 0, zv))} Q ${pp(lp(LL, 0, zv))} ${pp(lp(LL, -0.03, zv))} L ${pp(lp(LL, -dicke + 0.03, zv))} Q ${pp(lp(LL, -dicke, zv))} ${pp(lp(LL - 0.03, -dicke, zv))} L ${pp(q(huefteX - 0.02, hm - dicke, zv))} Z`} s={6} seed="lf" />
        <Gl d={`${zug(lp(0.06, -0.03, zv), lp(LL - 0.05, -0.03, zv))} ${zug(q(huefteX + 0.03, hm - 0.03, zv), q(fussX - 0.03, hm - 0.03, zv))}`} w={2} />
        <Feder box={boxOf(lp(0, 0, zv), lp(LL, -dicke, zv), q(huefteX, hm - dicke, zv))} clip={poly(lp(0.03, -dicke * 0.62, zv), lp(LL - 0.02, -dicke * 0.62, zv), lp(LL - 0.02, -dicke + 0.01, zv), q(huefteX, hm - dicke + 0.01, zv))} winkel={90} abstand={8} seed="lfs" />

        {/* Kissen: weiche Ecken, Zug- und Schattenfalten */}
        {kissen && (() => {
          // Bauschiges Kissen in Bildkoordinaten: vier gezogene Zipfel, bauchige Kanten, Naht, Kopfdelle. Lehnt am Kopfteil und kippt mit.
          const [kx, ky] = lp(0.58, 0.175, zv + 0.28);
          const form = 'M -112 -64 C -98 -55 -84 -60 -58 -67 C -20 -77 20 -77 58 -67 C 84 -60 98 -55 112 -64 C 104 -50 108 -36 111 -18 C 114 0 114 6 111 24 C 108 40 104 52 114 68 C 98 58 84 64 58 70 C 20 78 -20 78 -58 70 C -84 64 -98 58 -114 68 C -104 52 -108 40 -111 24 C -114 6 -114 0 -111 -18 C -108 -36 -104 -50 -112 -64 Z';
          return (
            <g transform={`translate(${n1(kx)} ${n1(ky)}) rotate(${n1(lehne)})`}>
              <path d={form} fill={P} />
              {/* Schatten: rechte Wange und Unterseite, folgt der Wölbung */}
              <Feder box={[-112, 36, 226, 44]} clip="M -106 50 C -60 58 -20 62 20 60 C 60 57 88 50 106 34 L 114 68 C 60 74 20 80 -58 72 C -84 66 -98 60 -108 64 Z" winkel={62} abstand={8} seed="kis" />
              <L d={form} s={6.5} seed="ki" />
              {/* Zugfalten aus den Zipfeln */}
              <Gl d="M -98 -52 C -80 -42 -72 -34 -66 -22 M -92 -56 C -72 -52 -58 -48 -46 -40 M 98 -52 C 82 -42 76 -34 70 -20 M 90 -56 C 72 -52 60 -48 50 -42 M -100 56 C -84 44 -78 36 -72 26 M 100 56 C 86 46 80 38 76 28" w={3} />
              {/* Kopfdelle */}
              <Gl d="M -34 -8 C -20 6 18 8 36 -6 M -20 10 C -8 17 10 17 22 11" w={2.6} />
            </g>
          );
        })()}
        {/* Fußbrett */}
        <path d={poly(q(fussX, 0.3, zv), q(fussX, 0.86, zv), q(fussX, 0.86, zh), q(fussX, 0.3, zh))} fill={P} stroke={K} strokeWidth={4} strokeLinejoin="round" />
        <Fl d={`M ${pp(q(fussX, 0.3, zv))} L ${pp(q(fussX, 0.82, zv))} Q ${pp(q(fussX, 0.88, zv))} ${pp(q(fussX + 0.035, 0.88, zv))} Q ${pp(q(fussX + 0.07, 0.88, zv))} ${pp(q(fussX + 0.07, 0.82, zv))} L ${pp(q(fussX + 0.07, 0.3, zv))} Z`} s={6} seed="fb" />
        <Feder box={boxOf(q(fussX, 0.3, zv), q(fussX + 0.07, 0.88, zv))} clip={vorne(fussX + 0.03, fussX + 0.07, 0.3, 0.88, zv)} winkel={90} abstand={6} seed="fbs" />
      </>}

      {/* Bettdecke: umgeschlagener Rand, Knieberg, hängende Falten */}
      {ebene !== 'hinten' && decke && (() => {
        const x0 = huefteX + 0.06, x1 = fussX - 0.05;
        const u = q(x0, hm + 0.13, zv), k = q(0.2, hm + 0.2, zv), s2 = q(0.5, hm + 0.12, zv), fu = q(0.68, hm + 0.15, zv), e = q(x1, hm + 0.03, zv);
        const uh = q(x0 + 0.02, hm + 0.17, zh), kh = q(0.2, hm + 0.25, zh), sh = q(0.5, hm + 0.16, zh), fh2 = q(0.68, hm + 0.19, zh), eh = q(x1, hm + 0.04, zh);
        const y = (X: number, H: number) => q(X, H, zv - 0.02);
        const kante = glatt([y(x1, 0.4), y(0.7, 0.355), y(0.5, 0.385), y(0.26, 0.345), y(0.02, 0.38), y(x0, 0.35)]);
        const top = glatt([uh, kh, sh, fh2, eh]);
        const rueck = glatt([e, fu, s2, k, u]);
        const obenD = `${top} L ${pp(e)} ${rueck.replace(/^M [^C]+/, '')} Z`;
        const frontD = `${glatt([u, k, s2, fu, e])} L ${pp(y(x1, 0.4))} ${kante.replace(/^M [^C]+/, '')} Z`;
        const falte = (X: number, h0: number, h1: number, b: number) => { const a = y(X, h0), c = y(X + b, h1); return `M ${pp(a)} C ${n1(a[0] + 4)} ${n1(a[1] + (c[1] - a[1]) * 0.4)} ${n1(c[0] - 6)} ${n1(a[1] + (c[1] - a[1]) * 0.6)} ${pp(c)}`; };
        return (
          <g>
            <clipPath id={id}><path d={frontD} /></clipPath>
            <Fl d={obenD} s={5} seed="do" />
            <path d={frontD} fill={P} />
            <g clipPath={`url(#${id})`}>
              {/* Schatten fällt rechts neben Knie und Füße */}
              {[[0.24, 0.52], [0.72, 0.9]].map(([a, b], i) => <Feder key={i} box={boxOf(y(a, hm + 0.2), y(b, 0.42))} clip={`M ${pp(y(a, hm + 0.2))} L ${pp(y(b, hm + 0.16))} L ${pp(y(b - 0.03, 0.5))} L ${pp(y(a + 0.12, 0.4))} Z`} winkel={112} abstand={8} locker={0.25} seed={'ds' + i} />)}
              <Feder box={boxOf(y(x0, 0.45), y(x1, 0.34))} winkel={90} abstand={9} locker={0} clip={vorne(x0, x1, 0.33, 0.4, zv - 0.02)} seed="du" />
            </g>
            <L d={glatt([u, k, s2, fu, e])} s={5} seed="dk" />
            <L d={frontD} s={7} seed="df" />
            {[[0.02, 0.72, 0.42, 0.03], [0.16, 0.76, 0.5, -0.02], [0.42, 0.66, 0.42, 0.05], [0.6, 0.68, 0.46, 0.02], [-0.1, 0.66, 0.4, 0.04]].map(([X, a, b, c], i) => <L key={i} d={falte(X, a, b, c)} s={4} seed={'dz' + i} />)}
            {/* Umschlag am Oberkörper */}
            {(() => {
              const b = 0.13, d = `M ${pp(uh)} L ${pp(q(x0 + b + 0.02, hm + 0.2, zh))} L ${pp(q(x0 + b, hm + 0.175, zv))} L ${pp(y(x0 + b + 0.01, 0.46))} Q ${pp(y(x0 + b * 0.5, 0.43))} ${pp(y(x0 - 0.01, 0.46))} L ${pp(u)} Z`;
              return <><Fl d={d} s={5} seed="dum" /><Gl d={`${zug(q(x0 + b - 0.025, hm + 0.165, zv), y(x0 + b - 0.02, 0.47))}`} w={2} /></>;
            })()}
          </g>
        );
      })()}
    </g>
  );
};
export const Krankenzimmer: React.FC<React.ComponentProps<typeof KrankenzimmerG>> = (p) => <Voll><KrankenzimmerG {...p} /></Voll>;

// =====================================================================================================
// 9. COVER B Papier "DU HATTEST NUR GLÜCK." (Psycho-Falle #9). Rot nur auf DU. Zeichnung: Lenkrad, an dessen Nabe ein Handy sitzt.
// =====================================================================================================
// Handy in Tusche: Rahmen, Kopfzeile, zwei Nachrichten, Eingabe mit Schreibstrich, Tastatur. Nur Papier, Tusche, Grau.
const CoverHandy: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => {
  const bl = `M 42 118 L 128 118 Q 144 118 144 134 L 144 152 Q 144 168 128 168 L 42 168 C 36 172 28 176 18 176 C 24 170 26 164 26 156 L 26 134 Q 26 118 42 118 Z`;
  const reihen: [number, number, number][] = [[8, 20, 330], [7, 32, 360], [6, 44, 390]];
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={rr(0, 0, w, h, 40)} fill={P} stroke={P} strokeWidth={26} />
      <path d={`${rr(-5, 96, 9, 38, 4)} ${rr(-5, 144, 9, 38, 4)} ${rr(w - 4, 112, 9, 58, 4)}`} fill={K} />
      <path d={rr(0, 0, w, h, 40)} fill={K} />
      <path d={rr(4, 4, w - 8, h - 8, 36)} fill="none" stroke={G} strokeWidth={2} />
      <path d={rr(11, 11, w - 22, h - 22, 30)} fill={P} />
      <path d={rr(w / 2 - 30, 20, 60, 16, 8)} fill={K} />
      {/* Kopfzeile: Zurück, Bild, Name */}
      <Gl d="M 32 62 L 24 70 L 32 78" w={4} />
      <circle cx={58} cy={70} r={15} fill={P} stroke={K} strokeWidth={3} /><circle cx={58} cy={66} r={5.5} fill={K} /><path d="M 47 79 C 49 71 67 71 69 79 C 64 84 52 84 47 79 Z" fill={K} />
      <Gl d="M 84 66 L 142 66" w={6} /><Gl d="M 84 78 L 116 78" w={4} c={G} />
      <Gl d={`M 11 96 L ${w - 11} 96`} w={2.4} />
      {/* Fremde Frage */}
      <path d={bl} fill={G} /><Gl d="M 44 136 L 122 136 M 44 151 L 94 151" w={5} c={P} />
      {/* Angefangene Antwort */}
      <path d={rr(24, 246, w - 48, 58, 29)} fill={P} stroke={K} strokeWidth={5} />
      <text x={40} y={285} fontFamily={F.sans} fontWeight={600} fontSize={28} letterSpacing={-0.8} fill={K}>Bin gleich d</text>
      <path d="M 190 260 L 190 290" stroke={K} strokeWidth={5} strokeLinecap="round" />
      {/* Drei Punkte: der andere wartet */}
      {[0, 1, 2].map((i) => <circle key={i} cx={40 + i * 17} cy={212} r={5} fill={G} />)}
      {/* Tastatur */}
      <Gl d={`M 11 319 L ${w - 11} 319`} w={2.4} />
      {reihen.map(([n, x0, y0]) => { const b = (w - 2 * x0 - (n - 1) * 5) / n; return Array.from({length: n}, (_, i) => <path key={`${n}${i}`} d={rr(x0 + i * (b + 5), y0, b, 23, 4)} fill={K} />); })}
      <path d={rr(62, 419, w - 124, 15, 4)} fill={K} />
    </g>
  );
};
export const CoverAuto: React.FC = () => {
  const zeile: React.CSSProperties = {fontFamily: F.sans, fontWeight: 800, fontSize: 156, lineHeight: 1.03, letterSpacing: -6, color: K, textAlign: 'center'};
  const cx = 540, cy = 1270, w = 232, h = 452;
  return (
    <AbsoluteFill style={{background: P}}>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 330, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 10, color: G}}>PSYCHO-FALLE #9</div>
      <div style={{position: 'absolute', left: 40, width: 1000, top: 410}}>
        <div style={{...zeile, color: R, marginBottom: 26}}>DU</div>
        <div style={zeile}>HATTEST</div>
        <div style={zeile}>NUR GLÜCK.</div>
      </div>
      <Voll>
        <Ink d="M 424 580 C 480 572 580 570 664 566" size={20} color={R} seed="cva" />
        <LenkradG x={cx} y={cy} s={1.02} mitNabe={false} />
        <g transform={`rotate(-9 ${cx} ${cy})`}>
          <CoverHandy x={cx - w / 2} y={cy - h / 2} w={w} h={h} />
        </g>
      </Voll>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// 10. SCHILD 50. (x, y) = Mitte der Scheibe, r = Außenradius. Ring in Tusche. pfosten = Länge des Rohrs ab Scheibenmitte (0 = keiner).
//     schildRing(x, y, r) = Ring als EIN offener Pfad (Mittellinie), beginnt unten und läuft im Uhrzeigersinn: Beim Aufreißen (T4) klappt
//     er unten auf und wird von links nach rechts zur Linie. Strichstärke dazu: schildStrich(r). ringP 0..1 zeichnet ihn, ziffern an oder aus.
//     schildFlug(t, von, nach) = Lage für T3 (vom Straßenrand in die Mitte). Große Lage SCHILD50_GROSS: Ziffern 300 px, Ring r 270.
// =====================================================================================================
export type SchildLage = {x: number; y: number; r: number};
export const SCHILD50_S2 = {x: 848, y: 474, r: 61.5, pfosten: 170}; // Weltkoordinaten für `draussen` in AutoInnen, steht etwa 12 m voraus
export const SCHILD50_GROSS: SchildLage = {x: 540, y: 760, r: 270};
export const schildStrich = (r: number) => r * 0.15;
export const schildRing = (x: number, y: number, r: number) => {
  const m = r - schildStrich(r) / 2 - r * 0.035, k = 0.5523 * m;
  const q = (a: number, b: number) => `${n1(x + a)} ${n1(y + b)}`;
  return `M ${q(0, m)} C ${q(-k, m)} ${q(-m, k)} ${q(-m, 0)} C ${q(-m, -k)} ${q(-k, -m)} ${q(0, -m)} C ${q(k, -m)} ${q(m, -k)} ${q(m, 0)} C ${q(m, k)} ${q(k, m)} ${q(0, m)}`;
};
const weich = (t: number) => { const u = cl(t); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const schildFlug = (t: number, von: SchildLage, nach: SchildLage = SCHILD50_GROSS): SchildLage => {
  const u = weich(t);
  // Bogen: erst wächst es auf uns zu, dabei zur Mitte
  return {x: mix(von.x, nach.x, u), y: mix(von.y, nach.y, u) - Math.sin(Math.PI * u) * 40, r: von.r * Math.pow(nach.r / von.r, u)};
};
export const Schild50G: React.FC<SchildLage & {pfosten?: number; ringP?: number; ziffern?: boolean; scheibe?: boolean; zahl?: string}> = ({x, y, r, pfosten = 0, ringP = 1, ziffern = true, scheibe = true, zahl = '50'}) => {
  const b = r * 0.085, u = y + pfosten, d = schildRing(x, y, r), lk = Math.max(1.6, Math.min(5, r * 0.035));
  return (
    <g>
      {pfosten > 0 && <>
        <path d={`M ${n1(x - b)} ${n1(y)} L ${n1(x + b)} ${n1(y)} L ${n1(x + b)} ${n1(u)} L ${n1(x - b)} ${n1(u)} Z`} fill={P} stroke={K} strokeWidth={lk} />
        <Feder box={[x, y, b, pfosten]} winkel={0} abstand={5} w={1.8} seed="sp5" />
        {/* Betonfuß und Kontaktschatten nach rechts, Gras */}
        <path d={`M ${n1(x - b * 1.9)} ${n1(u)} L ${n1(x + b * 1.9)} ${n1(u)} L ${n1(x + b * 2.4)} ${n1(u + b)} L ${n1(x - b * 2.4)} ${n1(u + b)} Z`} fill={K} />
        <Gl d={`M ${n1(x + b * 2.4)} ${n1(u + b * 0.5)} L ${n1(x + r * 1.1)} ${n1(u + b * 0.5)} M ${n1(x + b * 2.4)} ${n1(u + b)} L ${n1(x + r * 0.85)} ${n1(u + b)}`} w={2} c={G} />
      </>}
      {scheibe && <>
        {/* Blechkante rechts unten gibt dem Schild Dicke */}
        <circle cx={n1(x + r * 0.03)} cy={n1(y + r * 0.03)} r={n1(r)} fill={K} />
        <circle cx={n1(x)} cy={n1(y)} r={n1(r - lk / 2)} fill={P} stroke={K} strokeWidth={lk} />
      </>}
      {ringP > 0 && <path d={d} fill="none" stroke={K} strokeWidth={n1(schildStrich(r))} strokeLinecap="butt" pathLength={ringP < 1 ? 1 : undefined} strokeDasharray={ringP < 1 ? `${ringP} 2` : undefined} />}
      {ziffern && <text x={n1(x - r * 0.012)} y={n1(y + r * 0.402)} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={n1(r * 1.111)} letterSpacing={n1(-r * 0.045)} fill={K}>{zahl}</text>}
    </g>
  );
};
export const Schild50: React.FC<React.ComponentProps<typeof Schild50G>> = (p) => <Voll><Schild50G {...p} /></Voll>;

// =====================================================================================================
// 11. GLÜCKSSCHILD am Innenspiegel. (x, y) = Aufhängepunkt (Rückbank-Spiegel 540/389 plus halbe Höhe). Schild x 220 bis 860, y 540 bis 980.
//     schwingen = Grad um den Aufhängepunkt, glueckPendel(sek) liefert ein ausklingendes Pendeln. glueck und koennen 0..1 ziehen das Wort
//     von links nach rechts auf (Kante, keine Deckkraft). strich 0..1 = Rotstift durch GLÜCK.
// =====================================================================================================
export const GLUECK = {x: 540, y: 412, w: 640, h: 440, oben: 128};
export const glueckPendel = (sek: number, amp = 7) => (sek <= 0 ? amp : amp * Math.exp(-1.5 * sek) * Math.cos(4.4 * sek));
const Kleeblatt: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => { // s = 1 ergibt etwa 110 px
  // Ein Blatt zeigt nach oben, Herzform, Spitze in der Mitte (0, 0)
  const blatt = 'M 0 -1 C -5 -14 -25 -22 -25 -39 C -25 -56 -4 -59 0 -37 C 4 -59 25 -56 25 -39 C 25 -22 5 -14 0 -1 Z';
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
      <path d="M -3 4 C -3 24 4 38 18 50 L 25 43 C 14 33 6 22 6 2 Z" fill={K} />
      {[43, 133, 223, 313].map((g) => (
        <g key={g} transform={`rotate(${g})`}>
          <path d={blatt} fill={K} stroke={P} strokeWidth={3} paintOrder="stroke" />
          {/* Blattadern in Papier, Lichtkante nur auf den oberen Blättern */}
          <path d="M 0 -8 L 0 -29" stroke={P} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        </g>
      ))}
      </g>
  );
};
export const GluecksSchildG: React.FC<{x?: number; y?: number; s?: number; schwingen?: number; glueck?: number; koennen?: number; strich?: number}> = ({x = GLUECK.x, y = GLUECK.y, s = 1, schwingen = 0, glueck = 1, koennen = 0, strich = 0}) => {
  const id = useUid('gs');
  const {w, h, oben} = GLUECK, l = -w / 2, mitte = oben + 92;
  // Karton mit abgeschrägten oberen Ecken wie ein Anhänger
  const karte = `M ${l + 74} ${oben} L ${-l - 74} ${oben} Q ${-l - 62} ${oben} ${-l - 54} ${oben + 8} L ${-l - 8} ${oben + 54} Q ${-l} ${oben + 62} ${-l} ${oben + 74} L ${-l} ${oben + h - 22} Q ${-l} ${oben + h} ${-l - 22} ${oben + h} L ${l + 22} ${oben + h} Q ${l} ${oben + h} ${l} ${oben + h - 22} L ${l} ${oben + 74} Q ${l} ${oben + 62} ${l + 8} ${oben + 54} L ${l + 54} ${oben + 8} Q ${l + 62} ${oben} ${l + 74} ${oben} Z`;
  const wort: React.CSSProperties = {fontFamily: F.sans, fontWeight: 800};
  const lo = 150; // Löcher links und rechts
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s}) rotate(${schwingen.toFixed(2)})`}>
      {/* Schnur: Schlaufe am Spiegel, Holzperle, zwei Stränge zu den Ösen */}
      <Gl d={`M -9 0 C -14 20 -6 30 0 38 C 6 30 14 20 9 0`} w={5} />
      <Gl d={`M -3 62 C -40 92 -110 112 ${-lo} ${oben + 34} M 3 62 C 40 92 110 112 ${lo} ${oben + 34}`} w={5} />
      <path d={`M 26 ${oben + 14} L ${w / 2 + 14} ${oben + 90} L ${w / 2 + 14} ${oben + h + 14} L ${l + 14} ${oben + h + 14} L ${l + 14} ${oben + h - 6} Z`} fill={K} />
      <Fl d={karte} s={8} seed="gk" />
      <Gl d={`M ${l + 78} ${oben + 16} L ${-l - 78} ${oben + 16} L ${-l - 16} ${oben + 78} L ${-l - 16} ${oben + h - 16} L ${l + 16} ${oben + h - 16} L ${l + 16} ${oben + 78} Z`} w={2.4} c={G} />
      {[-lo, lo].map((q) => <g key={q}><circle cx={q} cy={oben + 40} r={15} fill={P} stroke={K} strokeWidth={6} /><circle cx={q} cy={oben + 40} r={6} fill={K} /></g>)}
      <Gl d={`M ${-lo} ${oben + 40} C ${-lo + 6} ${oben + 22} ${-lo + 18} ${oben + 4} ${-lo + 26} ${oben - 12} M ${lo} ${oben + 40} C ${lo - 6} ${oben + 22} ${lo - 18} ${oben + 4} ${lo - 26} ${oben - 12}`} w={5} />
      <circle cx={0} cy={50} r={17} fill={P} stroke={K} strokeWidth={6} />
      <Feder box={[0, 33, 18, 34]} clip="M 4 34 A 17 17 0 0 1 4 66 A 26 26 0 0 0 4 34 Z" winkel={118} abstand={5} seed="gp" />
      <Kleeblatt x={0} y={mitte - 14} s={0.95} />
      <clipPath id={id}><path d={`M ${l} ${mitte} h ${n1(w * cl(glueck))} v 176 h ${n1(-w * cl(glueck))} Z M ${l} ${mitte + 176} h ${n1(w * cl(koennen))} v 200 h ${n1(-w * cl(koennen))} Z`} /></clipPath>
      <g clipPath={`url(#${id})`} textAnchor="middle" fontSize={130} letterSpacing={-3} fill={K}>
        <text x={0} y={mitte + 171} style={wort}>GLÜCK</text>
        <text x={0} y={mitte + 314} style={wort}>KÖNNEN</text>
      </g>
      {strich > 0 && <Ink d={`M -240 ${mitte + 164} C -120 ${mitte + 140} 80 ${mitte + 118} 244 ${mitte + 82}`} size={20} color={R} p={cl(strich)} seed="gst" />}
    </g>
  );
};
export const GluecksSchild: React.FC<React.ComponentProps<typeof GluecksSchildG>> = (p) => <Voll><GluecksSchildG {...p} /></Voll>;

// =====================================================================================================
// 12. INNENSPIEGEL groß, wird zum Handy (T11). (x, y) = Mitte, s = 1 ergibt 800 x 270. children = Augen, Koordinaten um (0, 0), im Glas beschnitten.
//     geraetPfad(g) = Rahmen als ein Pfad mit immer 73 Punkten. spiegelZuHandy(t) = Lage {x, y, w, h, r, rot, rand}: dreht 90 Grad im Uhrzeigersinn
//     und wächst auf das Handy von Frame 0 (HANDY_FRAME0). Bei t = 1 liegt der Rahmen genau auf PovHandyLinks. In InnenspiegelG als morph.
//     inhalt(g) zeichnet beim Morph das Display hinein (Koordinaten um 0/0, aufrecht), wischt von unten herein.
// =====================================================================================================
export type Geraet = {x: number; y: number; w: number; h: number; r: number; rot: number; rand: number};
export const INNENSPIEGEL = {x: 540, y: 640, w: 800, h: 270, r: 104, rand: 36};
export const HANDY_FRAME0: Geraet = {x: 540, y: 900, w: 1240 * 1.34 * 0.86, h: 600 * 1.34 * 0.86, r: 92 * 1.34 * 0.86, rot: 90, rand: 16 * 1.34 * 0.86};
export const geraetPfad = (g: {w: number; h: number; r: number}, innen = 0) => {
  // 72 Schritte: je Ecke 13 Punkte, je Kante 5 Zwischenpunkte
  const w = g.w / 2 - innen, h = g.h / 2 - innen, r = Math.min(Math.max(4, g.r - innen), w, h);
  const pts: Pt[] = [];
  const ecken: [number, number, number][] = [[w - r, -h + r, -90], [w - r, h - r, 0], [-w + r, h - r, 90], [-w + r, -h + r, 180]];
  ecken.forEach(([cx, cy, a0], e) => {
    for (let i = 0; i <= 12; i++) { const a = ((a0 + (i / 12) * 90) * Math.PI) / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    const [nx, ny, na] = ecken[(e + 1) % 4], a = (na * Math.PI) / 180, von = pts[pts.length - 1], bis: Pt = [nx + r * Math.cos(a), ny + r * Math.sin(a)];
    for (let i = 1; i <= 5; i++) pts.push([mix(von[0], bis[0], i / 6), mix(von[1], bis[1], i / 6)]);
  });
  return 'M ' + pts.map(pp).join(' L ') + ' Z';
};
export const spiegelZuHandy = (t: number, nach: Geraet = HANDY_FRAME0, von: {x: number; y: number; s: number} = {x: INNENSPIEGEL.x, y: INNENSPIEGEL.y, s: 1}): Geraet => {
  const u = weich(t), m = (a: number, b: number) => mix(a, b, u), I = INNENSPIEGEL, s = von.s;
  return {x: m(von.x, nach.x), y: m(von.y, nach.y), w: m(I.w * s, nach.w), h: m(I.h * s, nach.h), r: m(I.r * s, nach.r), rot: nach.rot * u, rand: m(I.rand * s, nach.rand)};
};
export const InnenspiegelG: React.FC<{x?: number; y?: number; s?: number; morph?: number; nach?: Geraet; halter?: number; glas?: boolean; children?: React.ReactNode; inhalt?: React.ReactNode}> =
  ({x = INNENSPIEGEL.x, y = INNENSPIEGEL.y, s = 1, morph = 0, nach = HANDY_FRAME0, halter = 700, glas = true, children, inhalt}) => {
    const id = useUid('is'), t = cl(morph);
    const g = spiegelZuHandy(t, nach, {x, y, s});
    const k = t <= 0 ? s : 1, weg = weich(t * 2.2); // Halter fährt zu Beginn nach oben aus dem Bild
    const L0 = t <= 0 ? 1 / s : 1; // beim ruhenden Spiegel wird im Maßstab s gezeichnet
    const q = {w: g.w * L0, h: g.h * L0, r: g.r * L0}, rand = g.rand * L0;
    const wisch = weich((t - 0.35) / 0.65); // Displaykante läuft von unten nach oben
    return (
      <g>
        {/* Papierrand trennt den Rahmen von der Landschaft */}
        {t < 1 && <g transform={`translate(${n1(g.x)} ${n1(g.y)}) scale(${k}) rotate(${n1(g.rot)})`}><path d={geraetPfad(q)} fill="none" stroke={P} strokeWidth={(1 - t) * 40} /></g>}
        {weg < 1 && <g transform={`translate(${n1(x)} ${n1(y - weg * 900)}) scale(${s})`}>
          {/* Halter mit Gelenk */}
          <path d={`M -34 ${-halter} L 34 ${-halter} L 24 -190 L -24 -190 Z`} fill={K} />
          <circle cx={0} cy={-170} r={46} fill={K} /><path d="M -26 -186 A 32 32 0 0 1 4 -202" fill="none" stroke={P} strokeWidth={7} strokeLinecap="round" />
          <path d="M -58 -140 L 58 -140 L 72 -110 L -72 -110 Z" fill={K} />
          {/* Abblendhebel unten */}
          <path d="M -52 124 L 52 124 L 40 184 Q 0 200 -40 184 Z" fill={K} /><Gl d="M -24 170 L 24 170" w={6} c={P} />
        </g>}
        <g transform={`translate(${n1(g.x)} ${n1(g.y)}) scale(${k}) rotate(${n1(g.rot)})`}>
          <path d={geraetPfad(q)} fill={K} />
          <path d={geraetPfad(q, rand * 0.4)} fill="none" stroke={G} strokeWidth={t <= 0 ? 4 : 3} />
          <clipPath id={id}><path d={geraetPfad(q, rand)} /></clipPath>
          <path d={geraetPfad(q, rand)} fill={P} />
          <g clipPath={`url(#${id})`}>
            {/* Spiegelbild dreht nicht mit: Augen bleiben waagerecht */}
            {wisch < 1 && <g transform={`rotate(${n1(-g.rot)})`}>{children}</g>}
            {/* Glas: zwei Lichtstreifen links oben, Schatten an der Unterkante */}
            {t < 0.5 && glas && <g>
              <Gl d="M -352 40 L -262 -96 M -322 66 L -214 -96" w={5} c={G} />
              <Feder box={[60, 74, 330, 40]} winkel={0} abstand={11} w={3} c={G} locker={0.4} seed="isg" />
            </g>}
            {wisch > 0 && inhalt && <g transform={`rotate(${n1(-g.rot)}) translate(0 ${n1((1 - wisch) * q.w)})`}>
              <rect x={-q.h / 2 - 40} y={-q.w / 2 - 40} width={q.h + 80} height={q.w + 80} fill={P} />{inhalt}
            </g>}
          </g>
        </g>
      </g>
    );
  };
export const Innenspiegel: React.FC<React.ComponentProps<typeof InnenspiegelG>> = (p) => <Voll><InnenspiegelG {...p} /></Voll>;

// =====================================================================================================
// 13. STRASSE BEI NACHT (Umkehrung, S5). Tuschegrund, fünf Mittelstriche in Papier laufen aus dem Fluchtpunkt (540, 520) rechts an der
//     Untertitelzone vorbei auf uns zu. weg in Metern. nachtWeg(sek, stoppAb) fährt mit Tempo 100 und bremst so, dass die Striche in der
//     Ruhelage stehen (nur aus ihr passt das Kreuz). kreuz 0..1: Strich 1 richtet sich auf, Strich 2 legt sich quer, die übrigen ziehen
//     sich in den Fluchtpunkt zurück. Kreuz: Mitte (540, 760), 420 px hoch, 14 px stark.
// =====================================================================================================
const NACHT = {vx: 540, hy: 520, tief: 2800, seite: 0.55, breite: 92, takt: 4, strich: 2.2, fern: 22, nah: 3.6};
export const KREUZ = {x: 540, y: 760, h: 420, quer: 250, querY: 680, stark: 14};
export const nachtWeg = (sek: number, stoppAb: number, dauer = 0.6) => {
  const ideal = METER_PRO_SEK_100 * (stoppAb + dauer / 2), ende = Math.round(ideal / NACHT.takt) * NACHT.takt, v = ende / (stoppAb + dauer / 2);
  if (sek <= stoppAb) return v * Math.max(0, sek);
  const u = Math.min(1, (sek - stoppAb) / dauer);
  return v * stoppAb + v * dauer * (u - (u * u) / 2);
};
export const StrasseNachtG: React.FC<{weg?: number; kreuz?: number; grund?: boolean}> = ({weg = 0, kreuz = 0, grund = true}) => {
  const N = NACHT, k = cl(kreuz);
  const punkt = (z: number): Pt => { const dy = N.tief / z; return [N.vx + dy * N.seite, N.hy + dy]; };
  const zN = (i: number) => N.nah + i * N.takt - (((weg % N.takt) + N.takt) % N.takt);
  // Strich als Mittelachse mit Breite an beiden Enden, senkrecht zur Achse
  const balken = (a: Pt, b: Pt, wa: number, wb: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    return poly([a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2], [b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2], [b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2], [a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2]);
  };
  const breit = (z: number) => (N.breite * N.nah) / z;
  // vom liegenden Strich zum Kreuzbalken: Mitte, Länge, Winkel, Breite
  const dreh = (a: Pt, b: Pt, wa: number, wb: number, zm: Pt, zl: number, zw: number, u: number) => {
    const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const c: Pt = [mix(m[0], zm[0], u), mix(m[1], zm[1], u)], ll = mix(l, zl, u) / 2, ww = mix(w, zw, u);
    return balken([c[0] - ll * Math.cos(ww), c[1] - ll * Math.sin(ww)], [c[0] + ll * Math.cos(ww), c[1] + ll * Math.sin(ww)], mix(wa, KREUZ.stark, u), mix(wb, KREUZ.stark, u));
  };
  const u1 = weich(k / 0.62), u2 = weich((k - 0.3) / 0.7), ur = weich(k / 0.5);
  const d: string[] = [];
  for (let i = 0; i < 7; i++) {
    const zv = zN(i), zh = Math.min(N.fern, zv + N.strich);
    if (zv >= N.fern) continue;
    const nah = Math.max(0.9, zv), a = punkt(nah), b = punkt(zh);
    if (k > 0 && i === 0) d.push(dreh(a, b, breit(nah), breit(zh), [KREUZ.x, KREUZ.y], KREUZ.h, -Math.PI / 2, u1));
    else if (k > 0 && i === 1) d.push(dreh(a, b, breit(nah), breit(zh), [KREUZ.x, KREUZ.querY], KREUZ.quer, -Math.PI, u2));
    else if (ur < 1) { const e: Pt = [mix(a[0], b[0], ur), mix(a[1], b[1], ur)]; d.push(balken(e, b, mix(breit(nah), breit(zh), ur), breit(zh))); }
  }
  return <g>{grund && <rect x={-200} y={-200} width={1480} height={2320} fill={K} />}<path d={d.join(' ')} fill={P} /></g>;
};
export const StrasseNacht: React.FC<React.ComponentProps<typeof StrasseNachtG>> = (p) => <Voll><StrasseNachtG {...p} /></Voll>;
