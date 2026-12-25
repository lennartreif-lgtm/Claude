// Figuren für Paket 40 "Ich vertraue dir.": die zweite Person (Schatz, bewusst ohne erkennbares Geschlecht) und der Finger hinter dem Glas
import React from 'react';
import {noise2D} from '@remotion/noise';
import {PAP, TU, GR, P, add, mix, smooth, RAD, K, Z, Teil, bild, FG, Zuege, Ohr, Schaedel, Hand3, UnterArm, Feder, feder, mischPose, HAND_POSEN, hexMix, ROT} from './Realfiguren';
import type {Pt, V, Blickwinkel, Miene} from './Realfiguren';
import {DuTisch, FamHaar, KIND} from './FamilieFiguren';
import type {DuTischProps, KopfDuProps} from './FamilieFiguren';
import {Muetze} from './SpassFiguren';

const k0 = KIND(0.42); // jung: runder, kleine Nase, etwa 19
const GESICHT = (v: V): V => { const [x, y, z] = k0(v); return [x * (1 - 0.03 * smooth((y - 50) / 45)), y > 0 ? y * 0.98 : y, z]; };
// Handtuch als Turban: Wulst um die Stirn, Tuch nach oben gedreht, Ende hängt zur Seite
const FROTTEE = hexMix(GR, PAP, 0.62);
const Turban: React.FC<{w: Blickwinkel; schwung: number; k: string}> = ({w, schwung, k}) => {
  const ring = (y0: number, r: number, n = 15): Pt[] => Array.from({length: n}, (_, i) => { const a = (mix(-102, 102, i / (n - 1)) - w.dreh) * RAD; return bild([88 * r * Math.sin(a), y0 + 15 * (1 - Math.cos(a)), -10 + 106 * r * Math.cos(a)], {...w, ver: undefined}); });
  const u = ring(-44, 1.03), o = ring(-88, 1.1), sp = add(bild([10, -224, -26], w), [schwung * 16, 0]), l = o[0], r = o[o.length - 1];
  const tuch = `M ${P(l)} C ${P(add(l, [-10, -52]))} ${P(add(sp, [-92, 34]))} ${P(add(sp, [-34, 4]))} C ${P(add(sp, [-14, -16]))} ${P(add(sp, [26, -18]))} ${P(add(sp, [44, 2]))} C ${P(add(sp, [92, 44]))} ${P(add(r, [14, -50]))} ${P(r)} Z`;
  const knoten = add(sp, [6, 8]);
  return <g>
    <Teil d={tuch} c={FROTTEE} lw={6} off={12} />
    <Z d={[-0.7, -0.35, 0, 0.35, 0.7].map((a) => { const p = o[Math.round(((a + 1) / 2) * 14)]; return K([p, [mix(p[0], knoten[0], 0.5) + a * 34, mix(p[1], knoten[1], 0.45)], add(knoten, [a * 20, 22])]); }).join(' ')} w={3} a={0.4} e={0.1} m={0.3} k={k + 't'} />
    <Teil d={`${K(o)} L ${K([...u].reverse()).slice(2)} Z`} c={FROTTEE} lw={5.6} off={8} />
    <Z d={o.slice(1, -1).map((p, i) => { const q = u[Math.min(14, i + 2)]; return K([add(p, [0, 6]), [mix(p[0], q[0], 0.5) + 4, mix(p[1], q[1], 0.5)], add(q, [0, -8])]); }).join(' ')} w={2.2} a={0.5} e={0.2} k={k + 'f'} />
    {(() => { const m = add(o[7], [6, 10]), a1 = add(o[1], [-4, -34]), a2 = add(o[13], [2, -38]); return <><Teil d={`M ${P(u[1])} C ${P(add(u[4], [0, 2]))} ${P(add(m, [-30, 24]))} ${P(add(m, [16, 2]))} C ${P(add(m, [26, -30]))} ${P(add(m, [6, -62]))} ${P(add(m, [-14, -70]))} C ${P(add(m, [-40, -34]))} ${P(add(a1, [22, 10]))} ${P(a1)} C ${P(add(a1, [-14, 20]))} ${P(add(u[1], [-8, -20]))} ${P(u[1])} Z`} c={FROTTEE} lw={5} off={8} />
      <Teil d={`M ${P(u[13])} C ${P(add(u[10], [0, 4]))} ${P(add(m, [34, 26]))} ${P(add(m, [-16, 0]))} C ${P(add(m, [-20, -26]))} ${P(add(m, [2, -58]))} ${P(add(m, [18, -66]))} C ${P(add(m, [44, -36]))} ${P(add(a2, [-22, 8]))} ${P(a2)} C ${P(add(a2, [14, 20]))} ${P(add(u[13], [8, -20]))} ${P(u[13])} Z`} c={FROTTEE} lw={5} off={8} />
      <Z d={`${K([add(m, [-6, -8]), add(m, [40, -18]), add(a2, [-16, 26])])} ${K([add(m, [2, -28]), add(m, [44, -34]), add(a2, [-24, 16])])}`} w={2.6} a={0.5} e={0.1} k={k + 'b2'} /></>; })()}
    <Z d={Array.from({length: 26}, (_, i) => { const p = add(mixR(o, u, (i + 0.5) / 26, 0.3 + 0.4 * ((i * 7) % 10) / 10), [0, 0]); return `M ${P(p)} L ${P(add(p, [3 + 2 * noise2D('fr', i, 0), 5]))}`; }).join(' ')} w={2} a={0.5} e={0.3} k={k + 'fr'} />
    <Teil d={K([add(r, [-10, -30]), add(r, [26 + schwung * 10, 6]), add(r, [38 + schwung * 18, 66]), add(r, [20 + schwung * 20, 96]), add(r, [-4 + schwung * 14, 70]), add(r, [-12, 10])], true)} c={FROTTEE} lw={5} off={7} />
  </g>;
};
const mixR = (o: Pt[], u: Pt[], t: number, v: number): Pt => { const i = Math.min(13, Math.floor(t * 14)), q = t * 14 - i; const a: Pt = [mix(o[i][0], o[i + 1][0], q), mix(o[i][1], o[i + 1][1], q)], b: Pt = [mix(u[i][0], u[i + 1][0], q), mix(u[i][1], u[i + 1][1], q)]; return [mix(a[0], b[0], v), mix(a[1], b[1], v)]; };
// Miene ohne Stirnfalten und mit offeneren Augen
const jungM = (g: Miene): Miene => ({...g, stirn: 0, lid: g.lid * 1.04, wange: g.wange * 0.45, zorn: g.zorn * 0.5, press: g.press * 0.5});
const DuNeuKopf: React.FC<KopfDuProps> = ({g: g0, dreh, nick, blick, blink = 0, sprich = 0, schwung = 0, detail = 0, k}) => {
  const g = jungM(g0), w: Blickwinkel = {dreh: dreh + g.dreh, nick: nick + g.nick, ver: k0}, sn = Math.sin(w.dreh * RAD);
  return <g>
    {sn > -0.3 && <Ohr s={-1} w={w} k={k + 'o1'} />}{sn < 0.3 && <Ohr s={1} w={w} k={k + 'o2'} />}
    <Schaedel F={FG} w={w} jung glatt={0.86} k={k + 'sch'} off={9} />
    <Zuege w={w} g={g} blickG={[blick[0] * 45 - w.dreh, blick[1] * 30 - w.nick]} blink={blink} sprich={sprich} jung glatt={0.8} gross={1.34} brauen={0.95} detail={detail} wimper={0.25} lippe={0.8} k={k + 'z'} />
    <FamHaar w={w} schwung={schwung} alter={0.8} farbe={GR} k={k + 'h'} />
    {sn > 0.06 && <Ohr s={-1} w={w} k={k + 'o1'} />}{sn < -0.06 && <Ohr s={1} w={w} k={k + 'o2'} />}
  </g>;
};
export const Du: React.FC<DuTischProps> = (p) => <DuTisch alter={0.42} hoodie {...p} farbe={ROT} Kopf={DuNeuKopf} k={p.k ?? 'du'} />;
// Strähnen, die unter Mütze oder Handtuch hervorfallen
const Fransen: React.FC<{w: Blickwinkel; schwung: number; k: string}> = ({w, schwung, k}) => { const b = (x: number, y: number, z: number) => bild([x, y, z], w), F = '#3B352E'; return <g>{([[-58, -52, 62, -50, -14, 72], [-40, -58, 78, -24, -20, 88], [-18, -60, 88, 6, -26, 92], [58, -52, 62, 62, -8, 60], [38, -58, 80, 44, -24, 80]] as const).map(([x, y, z, x2, y2, z2], i) => { const a = b(x, y, z), e = add(b(x2, y2, z2), [schwung * 6, 0]), br = 13; return <g key={i}><Teil d={`M ${P(add(a, [-br, -4]))} Q ${P(add(mixPt(a, e, 0.5), [-br * 0.9 - 4, 2]))} ${P(e)} Q ${P(add(mixPt(a, e, 0.5), [br * 0.9, -2]))} ${P(add(a, [br, -4]))} Z`} c={F} lw={3} off={4} /></g>; })}</g>; };
const mixPt = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const kopf = (tuch: boolean): React.FC<KopfDuProps> => ({g: g0, dreh, nick, blick, blink = 0, sprich = 0, schwung = 0, detail = 0, k}) => {
  const g = jungM(g0), w: Blickwinkel = {dreh: dreh + g.dreh, nick: nick + g.nick, ver: GESICHT}, sn = Math.sin(w.dreh * RAD);
  return <g>
    {sn > -0.3 && <Ohr s={-1} w={w} k={k + 'o1'} />}{sn < 0.3 && <Ohr s={1} w={w} k={k + 'o2'} />}
    <Schaedel F={FG} w={w} jung glatt={0.86} k={k + 'sch'} off={9} />
    <Zuege w={w} g={g} blickG={[blick[0] * 45 - w.dreh, blick[1] * 30 - w.nick]} blink={blink} sprich={sprich} jung glatt={0.8} gross={1.36} brauen={0.8} detail={detail} wimper={0.4} lippe={0.85} k={k + 'z'} />
    <Fransen w={w} schwung={schwung} k={k + 'fr'} />
    {tuch ? <Turban w={w} schwung={schwung} k={k + 'h'} /> : <Muetze w={w} schwung={schwung} k={k + 'h'} />}
  </g>;
};
const KOPF_TUCH = kopf(true), KOPF_MUETZE = kopf(false);
export const SCHATZ_FARBE = '#5A544B';
export const Schatz: React.FC<DuTischProps & {tuch?: boolean}> = ({tuch, ...p}) => <DuTisch alter={0.42} hoodie {...p} farbe={SCHATZ_FARBE} Kopf={tuch ? KOPF_TUCH : KOPF_MUETZE} k={p.k ?? 'sz'} />;

// Finger tippt von außen auf das Glas, wir sehen die Innenseite. (x, y) = Kuppe, druck 0..1, s = Pixel je mm
export const GlasFinger: React.FC<{x: number; y: number; druck?: number; s?: number; f?: number; farbe?: string; k?: string}> = ({x, y, druck = 0, s = 4.7, farbe = ROT, k = 'gf'}) => {
  const tief = 1 - druck, v: V = [-0.42, -0.84, 0.34], n: V = [-0.3, -0.24, -0.92];
  const pose = mischPose({...HAND_POSEN.zeigt, finger: [[10, 14, 6], ...HAND_POSEN.zeigt.finger.slice(1)] as never}, HAND_POSEN.zeigt, druck);
  const h: Pt = [41, 164]; // Handgelenk, Kuppe liegt dann im Ursprung
  const e: Pt = [h[0] + 190, h[1] + 330];
  const kx = 9.6, ky = 11.4;
  return <g transform={`translate(${x.toFixed(2)} ${(y + 26 * tief).toFixed(2)}) scale(${(s * (1 - 0.05 * tief)).toFixed(4)})`}><Feder.Provider value={feder(s) * 1.1}>
    <UnterArm e={e} h={h} fill={farbe} bund="strick" k={k + 'u'} />
    <g transform={`translate(${h[0]} ${h[1]})`}><Hand3 pose={pose} v={v} n={n} arm={[-0.5, -0.86, 0]} k={k} armLang={50} /></g>
    {druck > 0.02 && <g opacity={druck}><ellipse rx={kx} ry={ky} cx={-0.5} cy={3} fill="#fff" stroke={TU} strokeWidth={0.9} />{[2.6, 4.8, 7].map((r) => <path key={r} d={`M ${-r} 8 C ${-r} ${3 - r * 1.2} ${r} ${3 - r * 1.2} ${r} 8`} transform="translate(-0.5 0)" fill="none" stroke={TU} strokeWidth={0.7} opacity={0.6} />)}</g>}
  </Feder.Provider></g>;
};
