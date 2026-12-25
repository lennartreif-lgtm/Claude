// STILFIGUREN (25.12.2026): eigene, einfache Figuren statt halb realistischer Menschen. Ein Gerüst, drei Zeichenstile.
// Regeln: runde Grundform, Arme als Schlauch gleicher Dicke, Gesicht aus wenigen Zeichen, keine Falten, keine Anatomie.
// Bewegung: immer nur eine Handlung zugleich, 0,7 bis 1,1 s je Weg, weich an und aus, kein Überschwingen. Der Körper biegt sich, er kippt nicht.
import React from 'react';
type Pt = [number, number];
export type Stil = 'form' | 'papier' | 'flaeche';
const TU = '#1B1916', PA = '#F3EEE4', GR = '#8E877C', ROT = '#C8372D', KRAFT = '#E6D9C1', SCH = '#C9B797'; // SCH: Schattenton der Haut
const DUNKEL: Record<string, string> = {[ROT]: '#9F2A21', '#6E675C': '#4F493F'};
const haut = (s: Stil) => (s === 'form' ? PA : KRAFT);
const n1 = (v: number) => +v.toFixed(2), c01 = (x: number) => Math.max(0, Math.min(1, x)), mix = (a: number, b: number, u: number) => a + (b - a) * u, mixP = (a: Pt, b: Pt, u: number): Pt => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const P = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`;
/** weicher Weg ohne Ruck: Geschwindigkeit und Beschleunigung sind an beiden Enden null */
export const weg = (u: number) => { const x = c01(u); return x * x * x * (x * (x * 6 - 15) + 10); };
export type Zug = [number, number, number?]; // Beginn, Zielwert, Dauer
export const zug = (ks: Zug[], t: number) => ks.reduce((v, [a, z, d = 0.9]) => mix(v, z, weg((t - a) / d)), ks[0][1]);
export type HandArt = 'locker' | 'herz' | 'offen' | 'griff';
export type ArmPose = {h: Pt; w: number; hand: HandArt; knick?: number}; // Handgelenk, Winkel der Finger in Grad, Ellbogen: 1 nach außen, -1 nach innen
export type ArmZug = {t: number; d?: number; bogen?: number} & ArmPose;
export const armZug = (ks: ArmZug[], t: number): ArmPose & {alt: HandArt; u: number} => { let h = ks[0].h, w = ks[0].w, kn = ks[0].knick ?? 1, hand = ks[0].hand, alt = hand, um = 1;
  for (const k of ks.slice(1)) { const d = k.d ?? 0.9, u = weg((t - k.t) / d), v = weg((t - k.t - 0.07) / d); if (t <= k.t) break; const b = (k.bogen ?? 0) * Math.sin(Math.PI * u), dx = k.h[0] - h[0], dy = k.h[1] - h[1], l = Math.hypot(dx, dy) || 1; h = [mix(h[0], k.h[0], u) - (dy / l) * b, mix(h[1], k.h[1], u) + (dx / l) * b]; w = mix(w, k.w, v); kn = mix(kn, k.knick ?? 1, u); alt = hand; hand = k.hand; um = u; }
  return {h, w, hand, knick: kn, alt, u: um}; };
export type Gesicht = {x: number; y: number; roll: number; braue: number; schraeg: number; lid: number; mund: number; auf: number; breit: number}; // x, y Blickrichtung -1..1: das Gesicht wandert flach über den Kopf
export type Haltung = {biegen: number; atem: number; kopf: Gesicht; l: ReturnType<typeof armZug>; r: ReturnType<typeof armZug>; ding?: React.ReactNode; wackel: number};

type Bau = {sb: number; sy: number; hb: number; bb: number; ab: number; o: number; u: number; hals: number; ky: number; kb: number; farbe: string};
const BAU: Record<'du' | 'onkel', Bau> = {du: {sb: 118, sy: -178, hb: 40, bb: 142, ab: 82, o: 170, u: 158, hals: 30, ky: -372, kb: 1, farbe: ROT}, onkel: {sb: 158, sy: -184, hb: 52, bb: 214, ab: 96, o: 196, u: 178, hals: 42, ky: -378, kb: 1.12, farbe: '#6E675C'}};
const biege = (b: number) => (p: Pt): Pt => { const h = Math.max(0, -p[1]) / 380; return [p[0] + b * 5.4 * h * h, p[1] + Math.abs(b) * 0.25 * h * Math.sign(p[0] * b)]; };
const gelenk = (s: Pt, h: Pt, a0: number, b0: number, sd: number, kn: number): Pt => { const k = Math.max(0.7, Math.min(1, Math.hypot(h[0] - s[0], h[1] - s[1]) / (0.62 * (a0 + b0)))), a = a0 * k, b = b0 * k, dx = h[0] - s[0], dy = h[1] - s[1], d = Math.min(a + b - 1, Math.max(40, Math.hypot(dx, dy))), l = Math.hypot(dx, dy) || 1, x = (a * a - b * b + d * d) / (2 * d), y = Math.sqrt(Math.max(0, a * a - x * x)), m: Pt = [s[0] + (dx / l) * x, s[1] + (dy / l) * x], q: Pt = [-dy / l, dx / l], r = (q[0] * sd * 0.6 + q[1] >= 0 ? 1 : -1) * kn; return [m[0] + q[0] * y * r, m[1] + q[1] * y * r]; };
const rund = (s: Pt, e: Pt, h: Pt, k = 0.55) => `M ${P(s)} L ${P(mixP(e, s, k))} Q ${P(e)} ${P(mixP(e, h, k))} L ${P(h)}`;

// ---------- Hand: eine Handfläche, vier Finger, ein Daumen, alles runde Striche ----------
const FINGER: Record<HandArt, {f: [number, number, number][]; d: [number, number, number]}> = { // je Finger: Ansatz quer, Winkel, Länge
  locker: {f: [[-21, -4, 34], [-7, -1, 40], [7, 2, 39], [20, 6, 32]], d: [-22, -38, 32]},
  herz: {f: [[-22, -7, 48], [-7, -2, 56], [8, 3, 54], [22, 9, 44]], d: [-24, -58, 40]},
  offen: {f: [[-22, -24, 46], [-8, -7, 56], [8, 8, 54], [21, 24, 44]], d: [-22, -72, 42]},
  griff: {f: [[-22, 0, 20], [-7, 0, 23], [8, 0, 22], [22, 0, 18]], d: [-14, -40, 26]}};
const Hand: React.FC<{a: ReturnType<typeof armZug>; sd: 1 | -1; stil: Stil; haut: string; gr: number; halt?: React.ReactNode}> = ({a, sd, stil, haut, gr, halt}) => { const v = FINGER[a.alt], n = FINGER[a.hand], u = a.u, fz = n.f.map((f, i) => f.map((q, j) => mix(v.f[i][j], q, u)) as [number, number, number]), dz = n.d.map((q, j) => mix(v.d[j], q, u)), R = Math.PI / 180;
  const fi = (o: number) => fz.map(([y, w, l]) => `M ${26 + o} ${n1(y)} L ${n1(26 + o + l * Math.cos(w * R))} ${n1(y + l * Math.sin(w * R))}`).join(' '), da = `M 8 ${n1(dz[0])} Q ${n1(8 + dz[2] * 0.3)} ${n1(dz[0] - 16)} ${n1(8 + dz[2] * Math.cos(dz[1] * R))} ${n1(dz[0] + dz[2] * Math.sin(dz[1] * R))}`, fl = 'M 10 -14 L 10 14';
  const lage = `translate(${P(a.h)}) rotate(${n1(a.w)}) scale(${gr} ${gr * -sd})`, L = 5, li = stil === 'flaeche' ? SCH : TU, dicke = (o: number) => <><path d={fl} strokeWidth={44 + o} /><path d={fi(0)} strokeWidth={17 + o} /><path d={da} strokeWidth={18 + o} /></>;
  return <g transform={lage} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {stil === 'papier' ? <><g stroke="#000" opacity={0.2} transform="translate(5 8)">{dicke(12)}</g><g stroke="#FFFDF7">{dicke(12)}</g></> : stil === 'form' ? <g stroke={TU}>{dicke(L * 2)}</g> : null}
    <g stroke={haut}>{dicke(0)}</g>
    {stil !== 'papier' && a.hand !== 'offen' && <path d={fz.slice(0, 3).map(([y, , l], i) => { const w = (fz[i][1] + fz[i + 1][1]) / 2 * R, yy = (y + fz[i + 1][0]) / 2; return `M 30 ${n1(yy)} L ${n1(30 + l * 0.72 * Math.cos(w))} ${n1(yy + l * 0.72 * Math.sin(w))}`; }).join(' ')} stroke={li} strokeWidth={4.5} />}
    {halt && <g transform={`scale(${1 / gr} ${-sd / gr}) rotate(${n1(-a.w)})`}>{halt}</g>}
    {halt && (() => { const f = 'M 30 -20 h 2 M 32 -6 h 2 M 32 8 h 2 M 30 21 h 2'; return <g transform="translate(6 0)"><path d={f} stroke={stil === 'papier' ? '#FFFDF7' : li} strokeWidth={17 + (stil === 'papier' ? 8 : stil === 'form' ? L * 2 : 6)} /><path d={f} stroke={haut} strokeWidth={17} /></g>; })()}</g>; };

// ---------- Kopf ----------
type KopfP = {k: Gesicht; stil: Stil; wer: 'du' | 'onkel'; wackel: number};
const Form: React.FC<{d: string; c: string; stil: Stil; lw?: number}> = ({d, c, stil, lw = 5.5}) => stil === 'papier'
  ? <g strokeLinejoin="round"><path d={d} fill="#000" stroke="#000" strokeWidth={11} opacity={0.2} transform="translate(6 9)" /><path d={d} fill="#FFFDF7" stroke="#FFFDF7" strokeWidth={12} /><path d={d} fill={c} /></g>
  : stil === 'flaeche' ? <path d={d} fill={c} /> : <path d={d} fill={c} stroke={TU} strokeWidth={lw} strokeLinejoin="round" strokeLinecap="round" />;
const GesichtZ: React.FC<KopfP> = ({k, stil, wer}) => { const on = wer === 'onkel', dx = k.x * 24, dy = k.y * 14, ab = on ? 35 : 31, r = (s: number) => 1 - 0.13 * Math.max(0, k.x * s), S = (d: string, w: number, i: number) => <path key={i} d={d} fill="none" stroke={TU} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  const mb = (on ? 26 : 27) * k.breit, my = on ? 52 : 57, kr = k.mund * 15, of = Math.max(0, k.auf) * 30, br = on ? 13 : 9.5, nx = k.x * 9;
  const mund = of > 1.5 ? <path d={`M ${n1(-mb)} ${n1(my - kr * 0.5)} Q 0 ${n1(my + kr * 0.5)} ${n1(mb)} ${n1(my - kr * 0.5)} Q ${n1(mb * 0.8)} ${n1(my + of + kr * 0.4)} 0 ${n1(my + of + kr * 0.6)} Q ${n1(-mb * 0.8)} ${n1(my + of + kr * 0.4)} ${n1(-mb)} ${n1(my - kr * 0.5)} Z`} fill={TU} stroke={TU} strokeWidth={7} strokeLinejoin="round" /> : S(`M ${n1(-mb)} ${n1(my - kr * 0.55)} Q 0 ${n1(my + kr * 1.1)} ${n1(mb)} ${n1(my - kr * 0.55)}`, 8, 1);
  return <g transform={`translate(${n1(dx)} ${n1(dy)})`}>
    {[-1, 1].map((s) => { const x = s * ab * r(s); return <g key={s}>{k.lid > 0.82 ? S(`M ${n1(x - 11)} 1 Q ${n1(x)} 8 ${n1(x + 11)} 1`, 7, 0) : <ellipse cx={n1(x)} cy={0} rx={on ? 7.5 : 8.5} ry={n1((on ? 10 : 12.5) * (1 - k.lid))} fill={TU} />}
      <path d={`M ${n1(x - 17)} ${n1((on ? -19 : -24) - k.braue * 9 + s * k.schraeg * 5)} Q ${n1(x)} ${n1((on ? -27 : -32) - k.braue * 10)} ${n1(x + 17)} ${n1((on ? -19 : -24) - k.braue * 9 - s * k.schraeg * 5)}`} fill="none" stroke={on ? '#5A5348' : TU} strokeWidth={br} strokeLinecap="round" /></g>; })}
    {on ? <g transform={`translate(${n1(nx)} 0)`}>{stil === 'papier' ? <Form stil={stil} c="#D9C4A4" d="M -19 26 C -19 8 19 8 19 26 C 19 40 -19 40 -19 26 Z" /> : stil === 'flaeche' ? <ellipse cx={0} cy={25} rx={20} ry={15} fill={SCH} /> : <path d="M -14 14 C -22 22 -20 38 -4 38 C 12 40 22 34 18 22 C 16 16 12 13 8 12" fill={PA} stroke={TU} strokeWidth={7} strokeLinecap="round" />}</g>
      : stil === 'flaeche' ? <path d={`M ${n1(nx * 0.6 - 5)} 4 Q ${n1(nx * 0.6)} 0 ${n1(nx * 0.6 + 4)} 5 L ${n1(nx + (k.x < -0.15 ? -9 : 11))} 28 Q ${n1(nx)} 36 ${n1(nx - 8)} 30 Z`} fill={SCH} /> : stil === 'papier' ? <g transform={`translate(${n1(nx)} 0) scale(${k.x < 0 ? -1 : 1} 1)`}><Form stil={stil} c="#D9C4A4" d="M -3 4 L 15 32 L -5 33 Z" /></g> : S(`M ${n1(nx * 0.6)} 6 Q ${n1(nx + mix(10, 15, Math.abs(k.x)) * (k.x < -0.15 ? -1 : 1))} 27 ${n1(nx * 0.7 - 2)} 31`, 7, 3)}
    <g transform={`translate(${n1(nx * 0.5)} 0)`}>{mund}
      {on && (() => { const q = -k.mund * 5; return <Form stil={stil} c={stil === 'form' ? '#CFC7B8' : '#8E877C'} d={`M 0 38 C 14 32 34 38 ${50} ${n1(58 + q)} C 36 ${n1(62 + q * 0.4)} 14 62 0 52 C -14 62 -36 ${n1(62 + q * 0.4)} -50 ${n1(58 + q)} C -34 38 -14 32 0 38 Z`} />; })()}</g>
  </g>; };
const Kopf: React.FC<KopfP> = (p) => { const {k, stil, wer, wackel} = p, on = wer === 'onkel', ha = haut(stil), hx = k.x * 8, haarC = stil === 'papier' ? '#3A342C' : stil === 'form' ? GR : TU;
  const eck = stil === 'papier', schaedel = on ? (eck ? 'M -84 -40 L -88 30 L -66 84 L -20 102 L 24 102 L 68 82 L 88 28 L 84 -40 Z' : 'M -84 -50 C -90 10 -92 56 -62 86 C -36 108 36 108 62 86 C 92 56 90 10 84 -50 Z') : (eck ? 'M -76 -50 L -78 20 L -56 78 L -14 104 L 16 104 L 58 76 L 78 18 L 76 -50 Z' : 'M -76 -46 C -80 14 -76 52 -48 84 C -26 106 26 106 48 84 C 76 52 80 14 76 -46 C 70 -100 -70 -100 -76 -46 Z');
  const ohr = (s: number) => <Form key={s} stil={stil} c={ha} d={`M ${s * 74 - k.x * 7} -10 C ${s * 98 - k.x * 7} -24 ${s * 102 - k.x * 7} 26 ${s * 74 - k.x * 7} 24 Z`} />;
  const w = wackel, haar = eck ? `M -86 6 L -94 -60 L -66 -116 L -8 -134 L 14 -122 L 52 -130 L 88 -84 L 88 6 L 72 -34 L ${44 + hx} -52 L ${26 + hx} -34 L ${-2 + hx} -56 L ${-26 + hx} -30 L ${-48 + hx} -48 L -72 -26 Z`
    : `M -84 10 C -104 -56 -86 -118 -22 -130 C -14 -146 ${8 + w} -156 ${26 + w} -148 C ${16 + w} -142 12 -136 14 -130 C 72 -128 104 -78 84 10 C 80 -8 76 -28 69 -46 C ${58 + hx} -50 ${48 + hx} -60 ${42 + hx} -74 C ${30 + hx} -54 ${4 + hx} -47 ${-14 + hx} -47 C ${-10 + hx} -54 ${-6 + hx} -62 ${-6 + hx} -70 C ${-26 + hx} -52 -52 -44 -69 -44 C -76 -28 -80 -8 -84 10 Z`;
  return <g>{ohr(-1)}{ohr(1)}
    <Form stil={stil} c={ha} d={schaedel} />
    <GesichtZ {...p} />
    {on ? <g>
      <Form stil={stil} c={stil === 'papier' ? '#8E877C' : GR} d={`M -88 -52 C -84 -128 -40 -176 16 -172 C 78 -168 ${126 + w} -122 ${130 + w * 2} -36 L ${100 + w} -36 L 88 -52 Z`} />
      <Form stil={stil} c={stil === 'papier' ? '#F6F1E6' : '#FFFDF7'} d={eck ? 'M -100 -76 L 98 -80 L 102 -40 L -102 -36 Z' : 'M -88 -80 C -40 -92 40 -92 88 -80 C 108 -76 108 -42 88 -40 C 40 -48 -40 -48 -88 -40 C -108 -42 -108 -76 -88 -80 Z'} />
      <Form stil={stil} c={stil === 'papier' ? '#F6F1E6' : '#FFFDF7'} d={`M ${90 + w * 2} -34 a 24 24 0 1 1 48 0 a 24 24 0 1 1 -48 0 Z`} />
      </g>
      : <g><Form stil={stil} c={haarC} d={haar} />{stil === 'form' && <path d="M -58 -74 C -52 -98 -36 -112 -14 -116 M 40 -112 C 58 -104 68 -90 72 -72" fill="none" stroke={TU} strokeWidth={4} strokeLinecap="round" />}</g>}
  </g>; };

// ---------- Figur am Tisch. Ursprung: Mitte der Tischkante ----------
export const Stilfigur: React.FC<{wer: 'du' | 'onkel'; stil: Stil; x: number; y: number; s?: number; q: Haltung; t: number; haelt?: 'l' | 'r'}> = ({wer, stil, x, y, s = 1, q, t, haelt}) => {
  const B = BAU[wer], on = wer === 'onkel', W = biege(q.biegen), at = q.atem * 5, Y = (v: number) => v - at * c01(-v / 200), pt = (a: number, b: number): Pt => W([a, Y(b)]), id = 'sf' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), ha = haut(stil), fl = stil === 'flaeche', L = 5.5;
  const r = B.ab / 2, sl: Pt = pt(-B.sb, B.sy), sr: Pt = pt(B.sb, B.sy), oben = B.sy - r;
  // Rumpf: eine Glocke. Schulterrundung passt genau auf den Ärmel, darum bleibt an der Schulter keine Kante
  const eck = stil === 'papier';
  const rumpf = eck ? `M ${P(pt(-B.hb, oben - 26))} L ${P(pt(-B.sb - 12, oben + 8))} L ${P(pt(-B.sb - r + 6, B.sy + 14))} L ${P(pt(-B.bb, -40))} L ${-B.bb - 6} 60 L ${B.bb + 6} 60 L ${P(pt(B.bb, -40))} L ${P(pt(B.sb + r - 6, B.sy + 14))} L ${P(pt(B.sb + 12, oben + 8))} L ${P(pt(B.hb, oben - 26))} Z`
    : `M ${P(pt(-B.hb, oben - 24))} C ${P(pt(-B.hb - 24, oben - 6))} ${P(pt(-B.sb - r * 0.7, oben - 4))} ${P(pt(-B.sb - r, B.sy + 6))} C ${P(pt(-B.sb - r - 4, B.sy + 60))} ${P(pt(-B.bb, -80))} ${-B.bb} 60 L ${B.bb} 60 C ${P(pt(B.bb, -80))} ${P(pt(B.sb + r + 4, B.sy + 60))} ${P(pt(B.sb + r, B.sy + 6))} C ${P(pt(B.sb + r * 0.7, oben - 4))} ${P(pt(B.hb + 24, oben - 6))} ${P(pt(B.hb, oben - 24))} Z`;
  const hp = pt(0, B.ky), kopfW = q.biegen * 1.25 + q.kopf.roll, halsU = pt(0, oben + (on ? -14 : 6)), halsO: Pt = [hp[0] - Math.sin((kopfW * Math.PI) / 180) * 60, hp[1] + 60];
  const kapuze = !on, col = B.farbe;
  const Arm = (a: Haltung['l'], sd: 1 | -1) => { const S0 = sd < 0 ? sl : sr, e = gelenk(S0, a.h, B.o, B.u, sd, a.knick ?? 1), dir = Math.atan2(a.h[1] - e[1], a.h[0] - e[0]), hE: Pt = [a.h[0] - Math.cos(dir) * 26, a.h[1] - Math.sin(dir) * 26], bund: Pt = [a.h[0] - Math.cos(dir) * 12, a.h[1] - Math.sin(dir) * 12];
    const H = <Hand key={'h' + sd} a={a} sd={sd} stil={stil} haut={ha} gr={on ? 1.12 : 1} halt={(haelt === 'l') === (sd < 0) && haelt ? q.ding : undefined} />, d = rund(S0, e, hE, eck ? 0.2 : 0.86), quer: Pt = [-Math.sin(dir) * B.ab * 0.33, Math.cos(dir) * B.ab * 0.33], bd = `M ${P([bund[0] - quer[0], bund[1] - quer[1]])} L ${P([bund[0] + quer[0], bund[1] + quer[1]])}`;
    if (stil === 'papier') { const st = (A: Pt, C: Pt, w1: number, w2: number) => { const v = Math.atan2(C[1] - A[1], C[0] - A[0]), n: Pt = [-Math.sin(v), Math.cos(v)], u: Pt = [Math.cos(v), Math.sin(v)], p = (b: Pt, l: number, k: number): Pt => [b[0] + u[0] * l + n[0] * k, b[1] + u[1] * l + n[1] * k]; return `M ${P(p(A, -w1 * 0.42, -w1 * 0.3))} L ${P(p(A, 0, -w1 / 2))} L ${P(p(C, 0, -w2 / 2))} L ${P(p(C, w2 * 0.4, -w2 * 0.28))} L ${P(p(C, w2 * 0.4, w2 * 0.28))} L ${P(p(C, 0, w2 / 2))} L ${P(p(A, 0, w1 / 2))} L ${P(p(A, -w1 * 0.42, w1 * 0.3))} Z`; };
      const niet = (p: Pt) => <g><circle cx={n1(p[0] + 2)} cy={n1(p[1] + 3)} r={11} fill="#000" opacity={0.25} /><circle cx={n1(p[0])} cy={n1(p[1])} r={10} fill="#D8B66A" stroke={TU} strokeWidth={3} /><circle cx={n1(p[0] - 3)} cy={n1(p[1] - 3)} r={2.6} fill="#FFF6DC" /></g>;
      return [<g key={'a' + sd}><Form stil={stil} c={col} d={st(e, hE, B.ab * 0.84, B.ab * 0.7)} /><Form stil={stil} c={col} d={st(S0, e, B.ab, B.ab * 0.86)} />{niet(S0)}{niet(e)}</g>, H]; }
    const li = fl ? DUNKEL[col] : TU, inn = on ? 60 : 30, oberK = `M ${n1(S0[0] + sd * 110)} ${n1(S0[1] - 120)} h ${-sd * (110 + inn)} v 128 h ${sd * (110 + inn)} Z`, cid = `${id}s${sd > 0 ? 'r' : 'l'}`;
    return [<g key={'a' + sd} fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke={li} strokeWidth={B.ab + (fl ? 5 : L)} /><path d={d} stroke={col} strokeWidth={B.ab - (fl ? 4 : L)} />
      <clipPath id={cid}><path d={oberK} /></clipPath><g clipPath={`url(#${cid})`}><g clipPath={`url(#${id}k)`}><path d={rumpf} fill={col} /></g>{!fl && <g clipPath={`url(#${cid}i)`}><path d={rumpf} stroke={TU} strokeWidth={L} /></g>}</g><clipPath id={cid + 'i'}><path d={`M ${n1(S0[0])} ${n1(S0[1] - 120)} h ${-sd * inn} v 110 h ${sd * inn} Z`} /></clipPath></g>, <g key={'h' + sd} fill="none" strokeLinecap="round">{H}<path d={bd} stroke={fl ? DUNKEL[col] : TU} strokeWidth={34} />{!fl && <path d={bd} stroke={on ? '#5A5348' : '#A92C24'} strokeWidth={34 - L * 1.9} />}</g>]; };
  const al = Arm(q.l, -1), ar = Arm(q.r, 1);
  return <g transform={`translate(${n1(x)} ${n1(y)}) scale(${s})`}>
    <clipPath id={id + 'k'}><path d={`M ${P(pt(-B.sb - r - 20, oben - 40))} L ${P(pt(-B.hb - 50, oben - 40))} V 40 H ${-B.bb - 60} Z M ${P(pt(B.sb + r + 20, oben - 40))} L ${P(pt(B.hb + 50, oben - 40))} V 40 H ${B.bb + 60} Z`} /></clipPath><clipPath id={id + 't'}><path d="M -900 -1200 H 900 V 0 H -900 Z" /></clipPath>
    <g clipPath={`url(#${id}t)`}>
      {kapuze && <><Form stil={stil} c="#A92C24" d={eck ? `M ${P(pt(-86, oben + 6))} L ${P(pt(-80, oben - 52))} L ${P(pt(0, oben - 74))} L ${P(pt(80, oben - 52))} L ${P(pt(86, oben + 6))} Z` : `M ${P(pt(-94, oben + 14))} C ${P(pt(-112, oben - 54))} ${P(pt(-50, oben - 74))} ${P(pt(0, oben - 74))} C ${P(pt(50, oben - 74))} ${P(pt(112, oben - 54))} ${P(pt(94, oben + 14))} Z`} /></>}
      <Form stil={stil} c={col} d={rumpf} />{al[0]}{ar[0]}
      {/* Hals und Kragen */}
      <g strokeLinecap={on ? 'butt' : 'round'} fill="none">{stil === 'papier' ? <><path d={`M ${P(halsU)} L ${P(halsO)}`} stroke="#FFFDF7" strokeWidth={B.hals * 2 + 10} /><path d={`M ${P(halsU)} L ${P(halsO)}`} stroke="#D5C4A6" strokeWidth={B.hals * 2} /></> : <><path d={`M ${P(halsU)} L ${P(halsO)}`} stroke={fl ? SCH : TU} strokeWidth={B.hals * 2 + (fl ? 0 : L)} /><path d={`M ${P(halsU)} L ${P(halsO)}`} stroke={fl ? SCH : ha} strokeWidth={B.hals * 2 - L} /></>}</g>
      {kapuze ? <><Form stil={stil} c={fl ? '#B7322A' : col} d={eck ? `M ${P(pt(-88, oben - 22))} L ${P(pt(-34, oben - 12))} L ${P(pt(0, oben + 34))} L ${P(pt(34, oben - 12))} L ${P(pt(88, oben - 22))} L ${P(pt(70, oben + 34))} L ${P(pt(0, oben + 78))} L ${P(pt(-70, oben + 34))} Z` : `M ${P(pt(-94, oben - 10))} C ${P(pt(-80, oben - 40))} ${P(pt(-46, oben - 34))} ${P(pt(-36, oben - 14))} C ${P(pt(-24, oben + 16))} ${P(pt(24, oben + 16))} ${P(pt(36, oben - 14))} C ${P(pt(46, oben - 34))} ${P(pt(80, oben - 40))} ${P(pt(94, oben - 10))} C ${P(pt(92, oben + 40))} ${P(pt(40, oben + 66))} ${P(pt(0, oben + 66))} C ${P(pt(-40, oben + 66))} ${P(pt(-92, oben + 40))} ${P(pt(-94, oben - 10))} Z`} />
        
        {[-1, 1].map((sd) => { const a = pt(sd * 24, oben + 40), b = pt(sd * 27 + q.wackel * 0.5, oben + 118 + sd * 5); return <g key={sd} strokeLinecap="round" fill="none"><path d={`M ${P(a)} Q ${P([a[0], (a[1] + b[1]) / 2])} ${P(b)}`} stroke={fl ? '#FFFDF7' : TU} strokeWidth={stil === 'form' ? 15 : 8} />{<path d={`M ${P(a)} Q ${P([a[0], (a[1] + b[1]) / 2])} ${P(b)}`} stroke="#FFFDF7" strokeWidth={stil === 'form' ? 6 : 5} />}</g>; })}</>
        : <Form stil={stil} c="#5A5348" d={`M ${P(pt(-56, oben - 34))} Q ${P(pt(0, oben + 6))} ${P(pt(56, oben - 34))} L ${P(pt(60, oben - 8))} Q ${P(pt(0, oben + 36))} ${P(pt(-60, oben - 8))} Z`} />}
      <g transform={`translate(${P(hp)}) rotate(${n1(kopfW)}) scale(${B.kb})`}><Kopf k={q.kopf} stil={stil} wer={wer} wackel={q.wackel} /></g>
    </g>
    {al[1]}{ar[1]}
  </g>;
};
