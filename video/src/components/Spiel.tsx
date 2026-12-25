// SPIEL (25.12.2026): Schauspiel für DuTisch-Figuren statt Pose zu Pose.
// Jede Spur (Hand, Ellbogen, Rumpf, Kopf, Blick) ist eine Summe gedämpfter Federn: Bewegungen laufen ineinander, holen vorher aus und schwingen nach.
// Reihenfolge wie im Trickfilm: Ellbogen führt, Handgelenk folgt, Finger zuletzt. Kopf folgt dem Blick, Haare und Kordeln folgen dem Kopf.
import React from 'react';
import {noise2D} from '@remotion/noise';
import {HAND_POSEN, mischPose} from './Realfiguren';
import type {HandPose, Miene, AusdruckReal} from './Realfiguren';
import type {ArmZiel, DuTischProps} from './FamilieFiguren';
type Pt = [number, number]; type V = [number, number, number];
const cl = (x: number) => Math.max(0, Math.min(1, x)), mix = (a: number, b: number, u: number) => a + (b - a) * u, smooth = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
/** Sprungantwort einer Feder: hz Tempo, z Dämpfung (unter 1 schwingt sie über) */
export const feder = (dt: number, hz = 2, z = 0.62) => { if (dt <= 0) return 0; const w = 2 * Math.PI * hz, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * dt) * (Math.cos(d * dt) + ((z * w) / d) * Math.sin(d * dt)); };
const ausholen = (dt: number, st = 0.1) => (dt > -0.15 && dt < 0.05 ? -st * Math.sin((Math.PI * (dt + 0.15)) / 0.2) : 0);
export type Kn = [number, number, number?, number?]; // Zeit, Wert, Tempo, Dämpfung
export const spur = (ks: Kn[], t: number, hz = 1.7, z = 0.6) => ks.reduce((s, k, i) => (i === 0 ? k[1] : s + (k[1] - ks[i - 1][1]) * (feder(t - k[0], k[2] ?? hz, k[3] ?? z) + ausholen(t - k[0], 0.08))), 0);

// ---------- Armposen, alle für die rechte Bildseite (x > 0), vom Punkt auf der Tischkante aus. li() spiegelt ----------
const HP = HAND_POSEN;
export const UMFASST: HandPose = {finger: [[52, 62, 34], [56, 66, 36], [60, 68, 36], [62, 64, 34]], spreiz: [2, 0, -1, -4], daumen: [[46, 52, -28], [44, 78, -46], [36, 98, -62]]};
const FLACH: HandPose = {...HP.offen, finger: [[12, 16, 8], [14, 18, 10], [16, 20, 12], [20, 22, 12]], spreiz: [3, 0, -3, -7], daumen: [[50, 48, -14], [58, 78, -20], [56, 106, -24]]};
export const SPITZ: HandPose = {finger: [[34, 46, 22], [48, 60, 34], [56, 64, 36], [60, 62, 36]], spreiz: [2, 0, -2, -4], daumen: [[44, 56, -30], [36, 84, -48], [24, 106, -54]]};
const arm = (e: Pt, h: Pt, pose: HandPose, v: V, n: V): ArmZiel => ({e, h, pose, v, n});
export const ARM = {
  liegt: arm([258, -20], [122, 34], HP.locker, [-0.93, 0.12, 0.3], [-0.1, -0.72, 0.68]),
  flach: arm([272, -30], [214, 48], FLACH, [-0.3, 0.6, 0.72], [0.06, -0.72, 0.7]),
  klatsch: arm([290, -120], [270, -230], FLACH, [0.1, -0.8, 0.5], [0.1, 0.5, 0.85]),
  herz: arm([262, 6], [66, -96], HP.locker, [-0.97, -0.16, 0.16], [0.05, -0.2, 0.97]),
  brust: arm([266, -10], [92, -128], FLACH, [-0.94, -0.3, 0.12], [0.05, -0.2, 0.97]),
  winkt: arm([290, -50], [286, -236], HP.offen, [0.14, -0.97, 0.16], [0.06, 0.05, -0.98]),
  abwehr: arm([284, -60], [196, -214], HP.offen, [-0.2, -0.95, 0.2], [0.1, 0.05, -0.98]),
  weg: arm([300, -60], [360, -170], HP.offen, [0.72, -0.62, 0.2], [0.2, 0.1, -0.96]),
  schulterz: arm([274, -16], [318, -128], HP.offen, [0.78, -0.5, 0.34], [0.36, 0.86, -0.34]),
  offen: arm([276, -10], [236, -110], HP.offen, [0.42, -0.62, 0.62], [0.2, 0.74, -0.62]),
  schreck: arm([286, -40], [284, -230], HP.offen, [0.16, -0.97, 0.16], [0.06, 0.05, 0.98]),
  finger: arm([286, -30], [262, -214], HP.zeigt, [-0.06, -0.98, 0.14], [0.1, 0.05, 0.98]),
  dich: arm([280, -20], [176, -120], HP.zeigt, [-0.34, 0.16, 0.92], [0.05, -0.96, 0.2]),
  rechts: arm([286, -70], [372, -190], HP.zeigt, [0.95, -0.26, 0.16], [0.2, 0.75, 0.62]),
  kopf: arm([310, -190], [246, -392], HP.zeigt, [-0.86, -0.46, 0.18], [0.3, -0.5, 0.8]),
  stirn: arm([306, -230], [150, -452], HP.locker, [-0.92, -0.3, 0.2], [0.1, -0.5, 0.86]),
  mund: arm([262, -20], [96, -270], HP.locker, [-0.6, -0.78, 0.2], [0.3, -0.1, 0.95]),
  fluester: arm([282, -90], [168, -300], FLACH, [-0.2, -0.96, 0.16], [0.72, -0.1, 0.68]),
  stemmt: arm([330, -330], [236, -560], HP.offen, [-0.1, -0.86, -0.5], [0.05, -0.5, 0.86]),
  schild: arm([300, -200], [206, -372], HP.offen, [-0.3, -0.9, 0.3], [0.1, 0.2, -0.97]),
  glas: arm([276, 0], [218, -84], UMFASST, [-0.86, -0.3, 0.42], [0.3, 0.1, 0.94]),
  prost: arm([296, -60], [300, -210], UMFASST, [-0.8, -0.44, 0.42], [0.4, 0.1, 0.9]),
  trinkt: arm([290, -110], [150, -246], UMFASST, [-0.86, -0.36, 0.36], [0.3, 0.1, 0.94]),
  gabel: arm([274, -10], [196, -40], SPITZ, [-0.7, -0.4, 0.58], [0.2, -0.6, 0.78]),
  isst: arm([296, -80], [150, -250], SPITZ, [-0.86, -0.34, 0.36], [0.3, -0.5, 0.8]),
  steuer: arm([254, -126], [205, -290], UMFASST, [0.1, -0.62, 0.78], [0.88, -0.22, 0.3]),
  reibt: arm([266, 0], [52, -110], FLACH, [-0.62, -0.74, 0.2], [0.8, -0.3, 0.5]),
  pickt: arm([290, -100], [160, -190], SPITZ, [-0.8, -0.1, 0.58], [0.2, -0.8, 0.56]),
  wirft: arm([296, -70], [226, -226], HP.offen, [-0.2, -0.86, 0.46], [0.2, 0.62, -0.75]),
  gitter: arm([284, -10], [150, -120], UMFASST, [-0.1, -0.7, 0.7], [0.2, -0.6, 0.76]),
  tuete: arm([276, 40], [196, 10], HP.haelt, [-0.2, -0.93, 0.1], [0.25, 0.02, 0.96]),
  poke: arm([330, -90], [120, -60], HP.halbfaust, [-0.97, 0.05, 0.2], [0.1, -0.6, 0.8]),
} as const;
export type ArmName = keyof typeof ARM;
const li = (a: ArmZiel): ArmZiel => ({pose: a.pose, e: [-a.e[0], a.e[1]], h: [-a.h[0], a.h[1]], v: [-a.v[0], a.v[1], a.v[2]], n: [-a.n[0], a.n[1], a.n[2]]});
export type ArmKey = {t: number; a: ArmName | ArmZiel; hz?: number; z?: number; dx?: number; dy?: number}; // dx, dy verschieben die Hand
const holen = (k: ArmKey, links: boolean): ArmZiel => { const a = typeof k.a === 'string' ? ARM[k.a] : k.a, q: ArmZiel = {...a, h: [a.h[0] + (k.dx ?? 0), a.h[1] + (k.dy ?? 0)], e: [a.e[0] + (k.dx ?? 0) * 0.4, a.e[1] + (k.dy ?? 0) * 0.4]}; return links ? li(q) : q; };
const plusV = (a: V, b: V, u: number): V => [a[0] + b[0] * u, a[1] + b[1] * u, a[2] + b[2] * u], minusV = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const roh = (ks: ArmKey[], t: number, links: boolean): ArmZiel => {
  let v = holen(ks[0], links), e: Pt = [...v.e], h: Pt = [...v.h], vv: V = [...v.v], nn: V = [...v.n], pose = v.pose;
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i], dt = t - k.t; if (dt < -0.16) break;
    const n = holen(k, links), hz = k.hz ?? 1.9, z = k.z ?? 0.64, au = ausholen(dt, 0.1), d = Math.hypot(n.h[0] - v.h[0], n.h[1] - v.h[1]);
    const uE = feder(dt + 0.03, hz * 1.05, 0.72) + au * 0.6, uX = feder(dt, hz, z) + au, uY = feder(dt - 0.015, hz * 1.22, z) + au, uD = feder(dt - 0.04, hz * 1.1, 0.8), bog = 0.11 * d * Math.sin(Math.PI * cl(feder(dt, hz * 0.8, 0.95)));
    e = [e[0] + (n.e[0] - v.e[0]) * uE, e[1] + (n.e[1] - v.e[1]) * uE];
    h = [h[0] + (n.h[0] - v.h[0]) * uX + (links ? -1 : 1) * bog, h[1] + (n.h[1] - v.h[1]) * uY];
    vv = plusV(vv, minusV(n.v, v.v), uD); nn = plusV(nn, minusV(n.n, v.n), uD); pose = mischPose(pose, n.pose, cl(feder(dt - 0.05, hz * 1.2, 0.9))); v = n;
  }
  return {e, h, v: vv, n: nn, pose};
};
/** Arm zur Zeit t: Weg mit Bogen, Handgelenk schleppt nach, gehaltene Hand lebt weiter */
export const armBei = (ks: ArmKey[], t: number, w: number, links: boolean, lebt = 1, takt = 0, k = 0): ArmZiel => {
  const a = roh(ks, t, links), b = roh(ks, t - 1 / 30, links), vx = (a.h[0] - b.h[0]) * 30, vy = (a.h[1] - b.h[1]) * 30, hoch = cl((-a.h[1] - 30) / 120), s = links ? 1 : 2;
  const nx = noise2D('sx' + k, w * 0.9, s) * (3 + 11 * hoch) * lebt, ny = noise2D('sy' + k, w * 1.05, s) * (2 + 12 * hoch) * lebt - takt * 34 * hoch;
  const z = (x: number, g: number) => Math.max(-0.7, Math.min(0.7, x / g));
  return {...a, e: [a.e[0] + nx * 0.35, a.e[1] + ny * 0.3], h: [a.h[0] + nx, a.h[1] + ny], v: [a.v[0] - z(vx, 2100) + nx * 0.006, a.v[1] - z(vy, 2600), a.v[2] + takt * 0.25 * hoch]};
};

// ---------- Rolle: alles, was eine Figur im Video tut ----------
export type Mimik = {t: number; a: AusdruckReal; d?: number};
export type Rolle = {l: ArmKey[]; r: ArmKey[]; lehn?: Kn[]; hub?: Kn[]; dreh?: Kn[]; nick?: Kn[]; roll?: Kn[]; ach?: Kn[]; schau?: Kn[]; hoch?: Kn[]; lach?: Kn[]; mimik: Mimik[]; k: number; lebt?: number};
const mimikBei = (gs: Mimik[], t: number) => { let i = 0; while (i < gs.length - 1 && t >= gs[i + 1].t) i++; const g = gs[i], v = gs[Math.max(0, i - 1)]; return {ausdruck: v.a, nach: g.a, uebergang: i ? cl((t - g.t) / (g.d ?? 0.24)) : 1}; };
/** t Zeit der Handlung, w Zeit für Atem und Unruhe (loopt mit), mund 0..1, fest 0..1 zieht die Figur in die Ruhelage (für Fahrten ins Auge) */
export const spiele = (o: Rolle, t: number, w: number, {mund = 0, fest = 0, drehFest = 4}: {mund?: number; fest?: number; drehFest?: number} = {}): Partial<DuTischProps> => {
  const los = 1 - fest, L = Math.max(0, spur(o.lach ?? [[0, 0]], t, 3, 0.9)) * los, ha = Math.sin(w * 2 * Math.PI * 4.4 + o.k), hb = Math.sin(w * 2 * Math.PI * 4.4 + o.k + 0.9), un = (o.lebt ?? 1) * los, N = (s: string, v: number) => noise2D(s + o.k, w * v, 0);
  const kopf = (q: number) => spur(o.dreh ?? [[0, 0]], q, 2, 0.66), rl = (q: number) => spur(o.roll ?? [[0, 0]], q, 1.6, 0.55) + spur(o.lehn ?? [[0, 0]], q) * 0.5;
  const dD = (kopf(t) - kopf(t - 0.05)) * 20 + (rl(t - 0.04) - rl(t - 0.09)) * 34; // Kopfgeschwindigkeit, Grad je Sekunde
  const lehn = (spur(o.lehn ?? [[0, 0]], t) + 1.3 * N('le', 0.42)) * los + L * 1.4 * hb;
  return {...mimikBei(o.mimik, t), haltung: 'ruht', neigung: 0, lehn, hub: (spur(o.hub ?? [[0, 0]], t, 2, 0.55) + 2.5 * N('hu', 0.5)) * los + L * 9 * ha,
    achsel: [spur(o.ach ?? [[0, 0]], t, 2.2, 0.6) * los + L * 0.55 * (0.5 + 0.5 * ha), spur(o.ach ?? [[0, 0]], t - 0.03, 2.2, 0.6) * los + L * 0.55 * (0.5 + 0.5 * hb)],
    dreh: mix(kopf(t) + 3.4 * un * N('dr', 0.6) + L * 2 * hb, drehFest, fest), rumpfDreh: (kopf(t - 0.09) * 0.42 + 1.5 * lehn) * los, nick: (spur(o.nick ?? [[0, 0]], t, 2.2, 0.58) + 2.2 * un * N('ni', 0.7) + mund * 6) * los + L * 3.5 * ha,
    kopfRoll: (spur(o.roll ?? [[0, 0]], t, 1.6, 0.55) + 1.6 * un * N('ro', 0.5)) * los, blick: [Math.max(-1, Math.min(1, spur(o.schau ?? [[0, 0]], t, 5, 0.9))) * los, Math.max(-1, Math.min(1, spur(o.hoch ?? [[0, 0.02]], t, 5, 0.9))) * los],
    wehen: Math.max(-9, Math.min(9, -dD * 0.05)) * los, mikro: {bm: -7 * mund * los, bi: -4 * mund * los},
    arme: {l: armBei(o.l, t, w, true, un, mund, o.k), r: armBei(o.r, t, w, false, un, mund, o.k)}};
};

// ---------- Dinge in der Hand. Ursprung = Mitte der Handfläche ----------
const TU = '#1B1916', PA = '#F3EEE4';
export const Weinglas: React.FC<{kipp?: number; schwapp?: number; voll?: number; s?: number}> = ({kipp = 0, schwapp = 0, voll = 1, s = 1}) => { const y = mix(-62, -98, voll), k = Math.max(-15, Math.min(15, schwapp * 0.4)); return <g transform={`rotate(${kipp.toFixed(2)}) scale(${s})`} stroke={TU} strokeLinejoin="round" strokeLinecap="round">
  <path d="M -44 -176 C -52 -104 -40 -62 -6 -54 V 52 H 6 V -54 C 40 -62 52 -104 44 -176 Z" fill="#FFFDF7" strokeWidth={6} />
  <path d={`M -45 ${y + k} Q 0 ${y - k * 0.3} 45 ${y - k} C 42 -82 28 -64 0 -62 C -28 -64 -42 -82 -45 ${y + k} Z`} fill="#8E877C" strokeWidth={3.4} /><ellipse cy={-176} rx={44} ry={8} fill="#FFFDF7" strokeWidth={5} /><path d="M -36 54 Q 0 40 36 54 Q 0 66 -36 54 Z" fill="#FFFDF7" strokeWidth={5} /><path d="M -28 -160 C -32 -130 -30 -112 -26 -104" fill="none" strokeWidth={3} opacity={0.6} /></g>; };
export const Gabel: React.FC<{r?: number; kloss?: boolean; s?: number}> = ({r = 0, kloss, s = 1}) => <g transform={`rotate(${r}) scale(${s})`} stroke={TU} strokeLinejoin="round" strokeLinecap="round"><path d="M -6 92 L -5 -44 H 5 L 6 92 Q 0 102 -6 92 Z" fill={PA} strokeWidth={5} /><path d="M -20 -112 V -72 Q -20 -44 0 -42 Q 20 -44 20 -72 V -112 M -7 -112 V -74 M 7 -112 V -74" fill="none" strokeWidth={6} />{kloss && <g><circle cy={-112} r={38} fill={PA} strokeWidth={6} /><path d="M -14 -128 q 8 -8 18 -4 M 8 -100 q 10 0 12 -10" fill="none" strokeWidth={3} /></g>}</g>;
export type {Miene};
void smooth;
