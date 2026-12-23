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
// 2. AUTO DES TRÖDLERS von hinten. (x, y) = Mitte auf der Straße unter dem Auto. s = 1 ergibt 350 px Breite (200 px je Meter).
//    heckLage(z) stellt es z Meter vor dich in deine Spur, passend zu LandstrasseG. bremse 0..1 = Bremslichter in Tusche mit Strahlen (Rot bleibt "du").
//    fenster 'dunkel' oder 'offen' (Papier, children = Kopf des Fahrers bei HECK.fahrerKopf). glanz = Spiegelung an oder aus (S6: aus). HECK_SCHEIBE = Pfad für Masken.
// =====================================================================================================
export const HECK = {breite: 350, hoehe: 300, fenster: {x: -118, y: -272, w: 236, h: 96}, fahrerKopf: [-52, -205] as Pt};
export const HECK_SCHEIBE = 'M -122 -182 L -104 -258 C -101 -270 -94 -274 -82 -275 C -30 -279 30 -279 82 -275 C 94 -274 101 -270 104 -258 L 122 -182 C 80 -175 -80 -175 -122 -182 Z';
export const heckLage = (z: number) => { const [x, y] = strasse(STRASSE.spur, 0, z); return {x, y, s: STRASSE.f / z / 200}; };
export const AutoHeckG: React.FC<{x: number; y: number; s?: number; bremse?: number; blinker?: number; fenster?: 'dunkel' | 'offen'; glanz?: boolean; kennzeichen?: string; wippen?: number; children?: React.ReactNode}> =
  ({x, y, s = 1, bremse = 0, blinker = 0, fenster = 'dunkel', glanz = true, kennzeichen = 'LA HM 0', wippen = 0, children}) => {
    // Linienstärke wächst langsamer als das Auto: klein nicht unsichtbar, groß nicht klobig
    const lw = (v: number) => (v * Math.pow(s, 0.4)) / s;
    const id = useUid('hk');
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
          <path d={koerper} fill={P} />
          {/* Schattenseite rechts, folgt der Karosserie */}
          <clipPath id={id}><path d={koerper} /></clipPath>
          <g clipPath={`url(#${id})`}><Feder box={[70, -180, 106, 140]} clip="M 180 -178 L 180 -40 L 92 -40 C 126 -74 138 -120 116 -178 Z" winkel={118} abstand={lw(6.5)} w={lw(2)} seed="hk" /></g>
          <L d={koerper} s={lw(8)} seed="hb" />
          {/* Dachkante, Zusatzleuchte */}
          <Gl d="M -96 -284 C -30 -289 30 -289 96 -284" w={lw(2.4)} />
          <path d={scheibe} fill={fenster === 'dunkel' ? K : P} />
          {children}
          {fenster === 'dunkel' && glanz && <>
            <path d="M -70 -274 L -34 -276 L -74 -179 L -110 -181 Z" fill={P} />
            <path d="M -22 -277 L -12 -277 L -50 -178 L -61 -179 Z" fill={P} />
          </>}
          <L d={scheibe} s={lw(5)} seed="hf" />
          {/* Heckwischer */}
          <Gl d="M 8 -181 L 74 -199" w={lw(4)} c={fenster === 'dunkel' ? P : K} /><circle cx={8} cy={-180} r={5} fill={K} />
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
          <Fl d={unten} s={5 * w} seed="lu" />
          <Feder box={[-70, 96, 140, 110]} clip={unten} winkel={0} abstand={9} locker={0.25} seed="lus" />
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
//    ebene 'hinten' = alles bis zum Armaturenbrett, 'vorne' = Lenkrad, 'alle' = beides. Untertitelzone y 1250 bis 1420 bleibt Papier.
// =====================================================================================================
export const RUECKSPIEGEL = {x: 806, y: 322, w: 250, h: 84};
// Ausschnitt für S2 (Storyboard): translate(x y) scale(s) rückt den Tacho nach (700, 1000), rechts neben das Handy bei (470, 820)
export const INNEN_S2 = {x: -2, y: -45, s: 1.3};
const SCHEIBE = 'M 118 246 C 380 226 720 226 1004 246 C 1024 248 1034 258 1040 276 L 1132 740 L -44 740 L 78 276 C 86 258 98 248 118 246 Z';
const INNEN = {brett: 760};
export const AutoInnenG: React.FC<{weg?: number; tempo?: number; lenk?: number; hupe?: number; abstand?: number | null; bremse?: number; ebene?: 'alle' | 'hinten' | 'vorne'; draussen?: React.ReactNode; spiegel?: React.ReactNode; fussraum?: boolean}> =
  ({weg = 0, tempo = 100, lenk = 0, hupe = 0, abstand = 13, bremse = 0, ebene = 'alle', draussen, spiegel, fussraum = true}) => {
    const id = useUid('ai');
    const b = INNEN.brett;
    const hutze = `M 306 ${b + 24} C 318 716 372 690 440 686 C 500 682 580 682 640 686 C 708 690 762 716 774 ${b + 24} L 760 940 L 320 940 Z`;
    const brettOben = `M -20 ${b - 14} C 80 ${b - 34} 200 ${b - 44} 330 ${b - 40} L 750 ${b - 40} C 880 ${b - 46} 1000 ${b - 38} 1100 ${b - 22} L 1100 ${b + 26} C 960 ${b + 8} 840 ${b + 4} 750 ${b + 6} L 330 ${b + 6} C 200 ${b + 2} 90 ${b + 10} -20 ${b + 30} Z`;
    const brettVorn = `M -20 ${b + 30} C 90 ${b + 10} 200 ${b + 2} 330 ${b + 6} L 750 ${b + 6} C 840 ${b + 4} 960 ${b + 8} 1100 ${b + 26} L 1100 1150 C 980 1176 900 1184 820 1186 L 250 1186 C 150 1184 60 1172 -20 1150 Z`;
    const sp = RUECKSPIEGEL;
    return (
      <g>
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
    );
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
export const AutoRueckbankG: React.FC<{weg?: number; tempo?: number; lenk?: number; abstand?: number | null; bremse?: number; ebene?: 'alle' | 'hinten' | 'vorne'; draussen?: React.ReactNode}> =
  ({weg = 0, tempo = 100, lenk = 0, abstand = 15, bremse = 0, ebene = 'alle', draussen}) => {
    const id = useUid('ar');
    const brett = 'M -20 742 C 40 700 150 672 300 664 L 780 664 C 930 672 1040 700 1100 742 L 1100 930 L -20 930 Z';
    return (
      <g>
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
          <path d="M 530 262 L 550 262 L 548 366 L 532 366 Z" fill={K} />
          <path d={rr(460, 362, 160, 54, 20)} fill={K} stroke={P} strokeWidth={10} paintOrder="stroke" /><path d={rr(467, 368, 146, 41, 15)} fill={P} />
          <Feder box={[467, 368, 146, 42]} clip={rr(467, 368, 146, 41, 15)} winkel={118} abstand={11} c={G} seed="rsp" />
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
    );
  };
export const AutoRueckbank: React.FC<React.ComponentProps<typeof AutoRueckbankG>> = (p) => <Voll><AutoRueckbankG {...p} /></Voll>;

// =====================================================================================================
// 7. HANDY mit angefangener Nachricht (WhatsApp hell, echte Farben nur im Display). (x, y) = Mitte, s = 1 ergibt 600 x 1240 px, rot in Grad.
//    eingabe = getippter Text, cursor = blinkender Strich, tastatur = iOS-Tastatur offen. HANDY_MASS für die Hand des Zeichners.
// =====================================================================================================
export const HANDY_MASS = {w: 600, h: 1240, r: 92, rand: 16};
export const HandyNachrichtG: React.FC<{x: number; y: number; s?: number; rot?: number; eingabe?: string; cursor?: boolean; tastatur?: boolean; name?: string; avatar?: AvatarArt; nachrichten?: WaNachricht[]; uhr?: string; schatten?: boolean}> =
  ({x, y, s = 1, rot = 0, eingabe = 'Bin gleich d', cursor = true, tastatur = true, name = 'Schatz', avatar = 'schatz', uhr = '18:12', schatten = true,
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
            <WhatsAppChat w={w - 2 * rand} h={h - 2 * rand} name={name} avatar={avatar} status="online" nachrichten={nachrichten} uhr={uhr} eingabe={eingabe} cursor={cursor} tastatur={tastatur} />
          </g></g>
        </g>
      </g>
    );
  };
export const HandyNachricht: React.FC<React.ComponentProps<typeof HandyNachrichtG>> = (p) => <Voll><HandyNachrichtG {...p} /></Voll>;

// =====================================================================================================
// 8. KRANKENZIMMER mit Bett von der Seite. Ein Fluchtpunkt, Augenhöhe 1,45 m. raum(X, H, Z) in Metern -> Bildpunkt.
//    lehne = Winkel des Kopfteils in Grad (0 flach, 40 halb sitzend). ebene 'hinten' = Zimmer und Bett, 'vorne' = Bettdecke (über die Beine der Figur).
//    bettAnker(lehne) liefert Kopf, Schulter, Hüfte, Knie, Fuß auf der Matratzenmitte. Die Forscherin steht hinter dem Bett am Fußende: bettAnker().forscherin.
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
export const KrankenzimmerG: React.FC<{lehne?: number; ebene?: 'alle' | 'hinten' | 'vorne'; decke?: boolean; puls?: number; tropfen?: number}> = ({lehne = 40, ebene = 'alle', decke = true, puls = 1, tropfen = 0.5}) => {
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
  const ekgL = ekg.filter((p) => p[0] <= -46 + 92 * lauf);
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
        <path d={'M ' + ekgL.map((p) => `${n1(mx + p[0])} ${n1(my - 6 + p[1])}`).join(' L ')} fill="none" stroke={P} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />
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
        {(() => {
          // Umriss über Länge l, Höhe h, Tiefe z: Ecken spitz gezogen, Kanten bauchig
          const E = [lp(0.44, 0.03, zv + 0.14), lp(0.83, 0.03, zv + 0.1), lp(0.84, 0.05, zh - 0.06), lp(0.44, 0.05, zh - 0.1)];
          const B = [lp(0.64, -0.02, zv + 0.04), lp(0.93, 0.1, zm), lp(0.64, 0.19, zh - 0.06), lp(0.36, 0.09, zm)];
          const f = `M ${pp(E[0])} ` + E.map((_, i) => `Q ${pp(B[i])} ${pp(E[(i + 1) % 4])}`).join(' ') + ' Z';
          const m = (u: Pt, v: Pt, t: number): Pt => [mix(u[0], v[0], t), mix(u[1], v[1], t)];
          const mitte = lp(0.64, 0.13, zm);
          return <>
            <Fl d={f} s={5} seed="ki" />
            {/* Schatten an der Unterseite, Zugfalten aus den Ecken, Delle für den Kopf */}
            <Feder box={boxOf(...E)} clip={`M ${pp(E[0])} Q ${pp(B[0])} ${pp(E[1])} Q ${pp(m(B[0], mitte, 0.42))} ${pp(E[0])} Z`} winkel={90} abstand={7} seed="kis" />
            <Gl d={E.map((e, i) => `M ${pp(m(e, mitte, 0.12))} Q ${pp(m(m(e, mitte, 0.3), B[i], 0.12))} ${pp(m(e, mitte, 0.5))}`).join(' ')} w={2.5} />
          </>;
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
export const CoverAuto: React.FC = () => {
  const zeile: React.CSSProperties = {fontFamily: F.sans, fontWeight: 800, fontSize: 156, lineHeight: 1.03, letterSpacing: -6, color: K, textAlign: 'center'};
  const cx = 540, cy = 1270, w = 210, h = 396;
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
          <path d={rr(cx - w / 2, cy - h / 2, w, h, 34)} fill={K} stroke={P} strokeWidth={22} paintOrder="stroke" />
          <path d={rr(cx - w / 2 + 11, cy - h / 2 + 11, w - 22, h - 22, 24)} fill={P} />
          <path d={rr(cx - 26, cy - h / 2 + 22, 52, 14, 7)} fill={K} />
          {/* Fremde Nachricht oben, eigene angefangene unten mit Schreibstrich */}
          <path d={rr(cx - 78, cy - 118, 108, 54, 18)} fill={G} />
          <path d={rr(cx - 46, cy - 40, 124, 74, 20)} fill="none" stroke={K} strokeWidth={8} />
          <path d={`M ${cx - 24} ${cy - 3} L ${cx + 22} ${cy - 3}`} stroke={K} strokeWidth={11} strokeLinecap="round" />
          <path d={`M ${cx + 42} ${cy - 22} L ${cx + 42} ${cy + 16}`} stroke={K} strokeWidth={7} strokeLinecap="round" />
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <path key={`${r}${c}`} d={rr(cx - 80 + c * 41, cy + 66 + r * 36, 34, 27, 6)} fill={K} />))}
        </g>
      </Voll>
    </AbsoluteFill>
  );
};
