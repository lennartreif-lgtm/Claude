// Übungsszenen und Probe-Video des Cutters für components/Uebergaenge.tsx (23.12.2026). Eigene Einstiegsdatei, Root.tsx bleibt unberührt.
//   npx remotion render src/uebung/cutter.tsx Probe out/uebergaenge_probe.mp4 --concurrency=2
//   npx remotion still src/uebung/cutter.tsx Bogen <datei.png> --frame=<Nr> --props='{"ps":[0,0.2,0.4,0.5,0.6,0.8,1]}'   (Kontaktbogen)
import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {F} from '../theme';
import {Familie38, FAMILIE_FRAMES} from '../Familie38';
import {Pt, cl, io, seg, drift} from '../components/Kamera';
import {
  DAUER, FormWird, Teil, ZoomDurch, InOeffnung, Oeffnung, Vorbeifahrt, Faden, ZeichenWirdZahl, ZeichenStriche, Umblaettern, ObjektBleibt, Tuscheflaeche, Weichzug, Strich, Versinken,
} from '../components/Uebergaenge';

const P = '#F3EEE4', K = '#1B1916', G = '#8E877C', R = '#C8372D';
const Svg: React.FC<{children: React.ReactNode}> = ({children}) =>
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;
const Li: React.FC<{d: string; s?: number; c?: string; z?: number; f?: string}> = ({d, s = 6, c = K, z = 1, f}) =>
  z <= 0 ? null : <>{f && <path d={d} fill={f} opacity={z >= 1 ? 1 : 0} />}<Strich d={d} s={s} c={c} z={z} /></>;
const Grau: React.FC<{d: string; w?: number; z?: number}> = ({d, w = 3, z = 1}) =>
  z <= 0 ? null : <path d={d} pathLength={1} strokeDasharray={z < 1 ? `${z} 2` : undefined} fill="none" stroke={G} strokeWidth={w} strokeLinecap="round" />;
const Grund: React.FC<{c?: string; children?: React.ReactNode}> = ({c = P, children}) => <AbsoluteFill style={{background: c}}>{children}</AbsoluteFill>;
const n1 = (v: number) => Number(v.toFixed(1));
// Kreis ab Winkel w0 (Grad), im Uhrzeigersinn, geschlossen
const kreis = (x: number, y: number, r: number, w0 = -90) => {
  const q = (g: number, rr = r) => `${n1(x + rr * Math.cos(((w0 + g) * Math.PI) / 180))} ${n1(y + rr * Math.sin(((w0 + g) * Math.PI) / 180))}`;
  const k = r / Math.cos(Math.PI / 8);
  let d = `M ${q(0)}`;
  for (let i = 0; i < 8; i++) d += ` Q ${q(45 * i + 22.5, k)} ${q(45 * i + 45)}`;
  return d;
};
const strahl = (x: number, y: number, g: number, r0: number, r1: number) => {
  const c = Math.cos((g * Math.PI) / 180), s = Math.sin((g * Math.PI) / 180);
  return `M ${n1(x + c * r0)} ${n1(y + s * r0)} L ${n1(x + c * r1)} ${n1(y + s * r1)}`;
};
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} L ${x + w} ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} L ${x + r} ${y + h} Q ${x} ${y + h} ${x} ${y + h - r} L ${x} ${y + r} Q ${x} ${y} ${x + r} ${y}`;

// ---------- 1 Lenkrad wird Tacho ----------
const M: Pt = [540, 940];
const FrontStrasse: React.FC<{z: number}> = ({z}) => (
  <Svg>
    <Li d="M 40 560 L 1040 560" z={z} s={5} />
    <Li d="M 470 560 L 40 850" z={z} s={5} /><Li d="M 610 560 L 1040 850" z={z} s={5} />
    <Grau d="M 540 575 L 540 592" z={z} w={4} /><Grau d="M 540 606 L 540 632" z={z} w={5} />
    <Li d="M 40 850 C 260 800 820 800 1040 850" z={z} s={6} />
  </Svg>
);
const TICK = Array.from({length: 9}).map((_, i) => 150 + i * 30);
const RAD_TACHO: Teil[] = [
  {a: kreis(M[0], M[1], 350), b: kreis(M[0], M[1], 380), wa: 8, wb: 8, bis: 0.6, fuell: P, seed: 'r1'},
  {a: kreis(M[0], M[1], 292), b: kreis(M[0], M[1], 352), wa: 6, wb: 3, bis: 0.6, c: K, seed: 'r2'},
  {a: strahl(M[0], M[1], 180, 96, 290), b: strahl(M[0], M[1], 270, 40, 285), wa: 26, wb: 14, ab: 0.12, bis: 0.92, c: R, seed: 's1'},
  {a: strahl(M[0], M[1], 0, 96, 290), b: strahl(M[0], M[1], 0, 300, 345), wa: 26, wb: 9, ab: 0.08, bis: 0.7, seed: 's2'},
  {a: strahl(M[0], M[1], 90, 96, 290), b: `M ${M[0] + 60} ${M[1] + 210} L ${M[0] - 60} ${M[1] + 210}`, wa: 26, wb: 8, ab: 0.1, bis: 0.78, seed: 's3'},
  {a: kreis(M[0], M[1], 94), b: kreis(M[0], M[1], 44), wa: 7, wb: 7, ab: 0.05, bis: 0.75, fuell: K, seed: 'n'},
  ...TICK.filter((g) => g !== 360).map((g, i): Teil => ({b: strahl(M[0], M[1], g, i % 2 ? 318 : 300, 345), wb: i % 2 ? 5 : 9, ab: 0.45 + i * 0.03, bis: 0.75 + i * 0.03, seed: 't' + i})),
];
const T1: React.FC<{p: number}> = ({p}) => <Grund><FormWird p={p} teile={RAD_TACHO} hinterAlt={(z) => <FrontStrasse z={z} />} /></Grund>;

// Studie: Lenkrad wird Krankenhausbett (für Paket 36)
const BX = 200, BY = 1160;
const RAD_BETT: Teil[] = [
  {a: kreis(M[0], M[1], 350, 180), b: rr(BX, BY - 330, 60, 470, 26).replace(/^M .*? L/, `M ${BX} ${BY - 100} L ${BX} ${BY - 304} Q ${BX} ${BY - 330} ${BX + 26} ${BY - 330} L`).replace(/ L \d+ \d+ Q \d+ \d+ \d+ \d+$/, ` L ${BX} ${BY - 100}`), wa: 8, wb: 7, bis: 0.75, fuell: P, seed: 'b1'},
  {a: kreis(M[0], M[1], 292, 180), b: rr(BX + 62, BY - 86, 640, 86, 30).replace(/^M .*? L/, `M ${BX + 62} ${BY - 43} L ${BX + 62} ${BY - 56} Q ${BX + 62} ${BY - 86} ${BX + 92} ${BY - 86} L`).replace(/ L \d+ \d+ Q \d+ \d+ \d+ \d+$/, ` L ${BX + 62} ${BY - 43}`), wa: 6, wb: 6, bis: 0.85, fuell: P, seed: 'b2'},
  {a: strahl(M[0], M[1], 180, 96, 290), b: `M ${BX + 230} ${BY + 6} L ${BX + 230} ${BY + 130}`, wa: 26, wb: 12, ab: 0.1, bis: 0.95, seed: 'b3'},
  {a: strahl(M[0], M[1], 0, 96, 290), b: `M ${BX + 702} ${BY - 200} L ${BX + 702} ${BY + 130}`, wa: 26, wb: 16, ab: 0.05, bis: 0.9, seed: 'b4'},
  {a: strahl(M[0], M[1], 90, 96, 290), b: `M ${BX + 560} ${BY + 6} L ${BX + 560} ${BY + 130}`, wa: 26, wb: 12, ab: 0.1, bis: 0.95, seed: 'b5'},
  {a: kreis(M[0], M[1], 94), b: kreis(BX + 160, BY - 140, 62), wa: 7, wb: 6, ab: 0.05, bis: 0.85, fuell: P, seed: 'b6'},
];
const T1b: React.FC<{p: number}> = ({p}) => <Grund><FormWird p={p} teile={RAD_BETT} hinterAlt={(z) => <FrontStrasse z={z} />} /></Grund>;

// ---------- 2 Zoom durch die Nabe der Tachonadel ----------
const NABE: Oeffnung = {x: M[0], y: M[1], r: 44};
const S2: React.FC = () => (
  <Grund><Svg>
    <Li d="M 40 760 L 1040 760" />
    <Li d="M 470 760 L 60 1500" /><Li d="M 610 760 L 1020 1500" />
    {[[775, 795], [822, 856], [898, 960], [1016, 1130]].map(([a, b], i) => <Grau key={i} d={`M 540 ${a} L 540 ${b}`} w={5 + i * 3} />)}
    {[[190, 700], [300, 722], [860, 700]].map(([x, y], i) => <g key={i}><Li d={`M ${x} 758 L ${x} ${y}`} /><Li d={kreis(x, y - 42, 42)} f={P} /></g>)}
    <Li d="M 440 1370 L 440 1420 M 640 1370 L 640 1420" s={26} />
    <path d="M 410 1385 L 410 1270 Q 412 1240 440 1232 L 466 1160 Q 472 1146 490 1146 L 590 1146 Q 608 1146 614 1160 L 640 1232 Q 668 1240 670 1270 L 670 1385 Z" fill={R} />
    <Li d="M 410 1385 L 410 1270 Q 412 1240 440 1232 L 466 1160 Q 472 1146 490 1146 L 590 1146 Q 608 1146 614 1160 L 640 1232 Q 668 1240 670 1270 L 670 1385 Z" />
    <Li d="M 462 1228 L 484 1168 L 596 1168 L 618 1228 Z" f={P} s={5} /><Li d={rr(486, 1300, 108, 40, 6)} f={P} s={4} />
  </Svg></Grund>
);
const T2: React.FC<{p: number}> = ({p}) => <ZoomDurch p={p} alt={<T1 p={1} />} neu={<S2 />} o={NABE} />;
// Studie Display: neue Szene steht schon im Handy
const DISP: Oeffnung = {x: 540, y: 900, w: 270, h: 480, rx: 24};
const HandyG: React.FC<{y?: number; leer?: boolean}> = ({y = 900}) => <Svg><Li d={rr(540 - 152, y - 270, 304, 560, 44)} f={P} s={9} /><Li d={rr(540 - 135, y - 240, 270, 480, 24)} s={4} /></Svg>;
const DispSzene: React.FC = () => <Grund><Svg><Li d="M 40 1190 L 1040 1190" /></Svg><HandyG /><InOeffnung o={DISP}><S2 /></InOeffnung></Grund>;
const T2b: React.FC<{p: number}> = ({p}) => <ZoomDurch p={p} alt={<DispSzene />} neu={<S2 />} o={DISP} iris={false} />;

// ---------- 3 Vorbeifahrt: Rettungswagen verdeckt den Schnitt ----------
const WAGEN = 2100;
const Wagen: React.FC = () => (
  <svg width={WAGEN} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <path d="M 60 -60 L 2040 -60 L 2040 1660 L 60 1660 Z" fill={P} />
    <Li d="M 60 -60 L 60 1660 L 2040 1660 L 2040 -60" s={12} />
    <path d="M 66 1010 L 2034 1010 L 2034 1190 L 66 1190 Z" fill={R} />
    <Li d={rr(220, 300, 620, 480, 40)} s={9} /><Li d={rr(250, 330, 560, 420, 24)} s={5} />
    <Li d="M 300 720 L 560 370 M 390 720 L 610 420" s={5} c={G} />
    <Li d="M 1000 -60 L 1000 1660" s={7} /><Li d="M 1040 900 L 1120 900" s={16} />
    <text x={1540} y={760} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={210} letterSpacing={-4} fill={K}>NOTARZT</text>
    {[470, 1620].map((x) => <g key={x}><Li d={kreis(x, 1690, 215)} f={K} s={10} /><Li d={kreis(x, 1690, 105)} f={P} s={8} /></g>)}
  </svg>
);
// ---------- Szene 3: Krankenhausbett ----------
const BODEN = 'M 60 1240 L 1020 1240';
const Bett: React.FC<{z: number}> = ({z}) => (
  <Svg>
    <Li d="M 250 1230 L 250 800 Q 250 776 274 776 L 290 776 Q 312 776 312 800 L 312 1080" z={z} s={8} />
    <Li d="M 312 1080 L 860 1080 M 860 920 L 860 1230" z={z} s={8} />
    <Li d="M 318 1076 L 318 1010 Q 318 990 340 990 L 834 990 Q 854 990 854 1010 L 854 1076" z={z} />
    <Li d="M 330 988 C 320 940 350 920 400 922 C 450 924 470 950 462 988" z={z} s={5} />
    <Li d={kreis(420, 890, 58)} z={z} f={P} /><Li d="M 366 868 C 400 850 446 852 476 872 M 364 888 C 400 872 446 874 478 892" z={z} s={4} />
    <Li d="M 470 988 C 500 900 560 896 640 910 C 730 924 800 940 852 988" z={z} f={P} />
    <Li d="M 170 1230 L 170 640 M 130 640 L 210 640" z={z} s={5} /><Li d={rr(186, 650, 56, 92, 14)} z={z} s={4} />
    <Li d="M 214 742 C 214 900 300 860 330 960" z={z} s={3} c={G} />
  </Svg>
);
const S3: React.FC = () => <Grund><Bett z={1} /><Svg><Strich d={BODEN} /></Svg></Grund>;
const T3: React.FC<{p: number}> = ({p}) => <Vorbeifahrt p={p} alt={<S2 />} neu={<S3 />} gegenstand={<Wagen />} breite={WAGEN} naht={1000} />;

// ---------- 4 Faden: Boden rollt sich zum Blatt auf ----------
const BLATT = 'M 540 380 L 200 380 L 200 1240 L 880 1240 L 880 380 L 540 380';
const ZEI = {x: 540, y: 880, size: 420};
const Text: React.FC<{z: number}> = ({z}) => <Svg>{[1020, 1070, 1120].map((y, i) => <Grau key={y} d={`M 270 ${y} L ${[810, 770, 560][i]} ${y}`} w={9} z={seg(z, i * 0.2, 0.6 + i * 0.2, io)} />)}</Svg>;
const T4: React.FC<{p: number}> = ({p}) => <Grund><Faden p={p} a={BODEN} b={BLATT} fuell={P} alt={(z) => <Versinken z={z} y={1240} hoehe={620}><Bett z={1} /></Versinken>} neu={(z) => <><Text z={z} /><ZeichenStriche {...ZEI} z={z} /></>} /></Grund>;
// ---------- 5 § wird 50 ----------
const Blatt: React.FC<{children?: React.ReactNode}> = ({children}) => <Grund><Svg><Strich d={BLATT} /></Svg><Text z={1} />{children}</Grund>;
const T5: React.FC<{p: number}> = ({p}) => <Blatt><ZeichenWirdZahl p={p} zahl="50" {...ZEI} /></Blatt>;
const T5b: React.FC<{p: number}> = ({p}) => <Grund><ZeichenWirdZahl p={p} zahl="1234" x={540} y={600} size={360} /><ZeichenWirdZahl p={p} zahl="567" x={540} y={1050} size={360} /><ZeichenWirdZahl p={p} zahl="890" x={540} y={1500} size={360} /></Grund>;
// ---------- 6 Umblättern ----------
const FUSS: Pt = [540, 1190];
const HandyObj: React.FC = () => <HandyG />;
const Nachttisch: React.FC = () => (
  <Grund><Svg>
    <Li d="M 40 1190 L 1040 1190" /><Li d="M 110 1190 L 110 1560 M 970 1190 L 970 1560" /><Li d="M 110 1330 L 970 1330" s={4} /><Li d={kreis(540, 1262, 16)} s={5} />
    <Li d="M 150 1186 L 310 1186 M 230 1186 L 230 900" s={7} /><Li d="M 170 900 L 290 900 L 262 760 L 198 760 Z" f={P} />
    <Li d="M 790 1186 L 776 1010 L 914 1010 L 900 1186 Z" f={P} /><Grau d="M 782 1070 L 908 1070" />
  </Svg></Grund>
);
const S6: React.FC = () => <><Nachttisch /><HandyObj /></>;
const T6: React.FC<{p: number}> = ({p}) => <Umblaettern p={p} alt={<T5 p={1} />} neu={<S6 />} />;
// ---------- 7 Handy bleibt, Welt gleitet ----------
const Auto: React.FC = () => (
  <Grund><Svg>
    <Li d="M 40 1190 L 1040 1190" /><Li d="M 90 1190 L 210 470 Q 220 430 262 430 L 818 430 Q 860 430 870 470 L 990 1190" />
    <Li d="M 158 780 L 922 780" s={4} /><Li d="M 500 780 L 250 1186 M 580 780 L 830 1186" s={4} />
    <Li d={rr(470, 440, 140, 50, 20)} f={P} s={5} />
    <Li d="M 40 1420 C 200 1370 300 1370 420 1420" s={5} c={G} /><Li d={rr(660, 1290, 260, 120, 24)} s={5} /><Li d="M 690 1330 L 890 1330 M 690 1370 L 890 1370" s={4} />
  </Svg></Grund>
);
const S7: React.FC = () => <><Auto /><HandyObj /></>;
const T7: React.FC<{p: number}> = ({p}) => <ObjektBleibt p={p} alt={<Nachttisch />} neu={<Auto />} objekt={<HandyObj />} fuss={FUSS} />;
// ---------- 8 Tuschefläche ----------
const S8: React.FC = () => (
  <Grund c={K}><Svg>
    <Li d={kreis(540, 800, 250)} c={P} s={8} /><Li d={kreis(540, 800, 205)} c={P} /><Li d={kreis(540, 800, 66)} c={P} />
    {[0, 90, 180].map((g) => <Li key={g} d={strahl(540, 800, g, 70, 203)} c={P} s={20} />)}
    <text x={540} y={1290} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={190} letterSpacing={-6} fill={P}>GLÜCK.</text>
  </Svg></Grund>
);
const T8: React.FC<{p: number}> = ({p}) => <Tuscheflaeche p={p} alt={<S7 />} neu={<S8 />} von={[540, 900]} />;
const T8b: React.FC<{p: number}> = ({p}) => <Tuscheflaeche p={p} alt={<S7 />} neu={<S3 />} von={[540, 900]} />;

// ---------- Kontaktbogen: Frame = Nummer ----------
const STUDIEN: React.FC<{p: number}>[] = [T1, T2, T3, T4, T5, T6, T7, T8, T1b, T2b, T5b, T8b];
const Bogen: React.FC<{ps: number[]}> = ({ps}) => {
  const Z = STUDIEN[useCurrentFrame()];
  return <AbsoluteFill style={{background: G}}>{ps.map((p, i) => (
    <div key={i} style={{position: 'absolute', left: i * 274, top: 0, width: 270, height: 480, overflow: 'hidden'}}>
      <div style={{position: 'absolute', width: 1080, height: 1920, transform: 'scale(0.25)', transformOrigin: '0 0', overflow: 'hidden'}}><Z p={p} /></div>
    </div>
  ))}</AbsoluteFill>;
};

// ---------- Probe-Video ----------
const HALT = 36;
const ABLAUF: {T: React.FC<{p: number}>; n: string; d: number}[] = [
  {T: T1, n: '1  Form wird Gegenstand', d: DAUER.form}, {T: T2, n: '2  Zoom durch die Nabe', d: DAUER.zoom}, {T: T3, n: '3  Vorbeifahrt', d: DAUER.vorbei},
  {T: T4, n: '4  Faden zeichnet weiter', d: DAUER.faden}, {T: T5, n: '5  Zeichen wird Zahl', d: DAUER.zahl}, {T: T6, n: '6  Blatt umgeblättert', d: DAUER.blatt},
  {T: T7, n: '7  Handy bleibt, Welt gleitet', d: DAUER.stehen}, {T: T8, n: '8  Tuschefläche', d: DAUER.klecks},
];
const START = ABLAUF.reduce<number[]>((a, q, i) => [...a, i ? a[i - 1] + ABLAUF[i - 1].d + HALT : 24], []);
const LAENGE = START[7] + ABLAUF[7].d + 40;
const Lauf: React.FC = () => {
  const f = useCurrentFrame();
  const i = START.reduce((m, s, k) => (f >= s - HALT / 2 ? k : m), 0);
  const {T, d} = ABLAUF[i];
  return <T p={cl((f - START[i]) / d)} />;
};
const Probe: React.FC = () => {
  const f = useCurrentFrame();
  const i = START.reduce((m, s, k) => (f >= s - 8 ? k : m), 0);
  const blur = (f > START[1] + 3 && f < START[1] + ABLAUF[1].d - 1) || (f > START[2] && f < START[2] + ABLAUF[2].d);
  const [dx, dy] = drift(f, LAENGE);
  return (
    <AbsoluteFill style={{background: P}}>
      <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(1.01)`}}><Weichzug an={blur}><Lauf /></Weichzug></AbsoluteFill>
      <div style={{position: 'absolute', left: 100, width: 780, top: 1560, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 40, color: G}}>
        <span style={{background: i === 7 && f > START[7] + 6 ? K : P, padding: '6px 20px', borderRadius: 12}}>{ABLAUF[i].n}</span></div>
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.06, mixBlendMode: 'multiply'}}>
        <svg width={1080} height={1920}><filter id="papier"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter="url(#papier)" /></svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Wurzel: React.FC = () => (
  <>
    <Composition id="Probe" component={Probe} durationInFrames={LAENGE} fps={30} width={1080} height={1920} />
    <Composition id="Familie38" component={Familie38} durationInFrames={FAMILIE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Bogen" component={Bogen} durationInFrames={STUDIEN.length} fps={30} width={274 * 8 - 4} height={480} defaultProps={{ps: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1]}} />
  </>
);
registerRoot(Wurzel);
