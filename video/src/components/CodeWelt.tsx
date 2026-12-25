// Orte und Displays für Paket 40 "Ich vertraue dir.": Schlafzimmer mit Badtür, Nachttisch von oben, das fremde Handy
import React from 'react';
import {textBreite} from './AppEcht';
import {noise2D} from '@remotion/noise';
import {SW} from './SchonWelt';
import {F} from '../theme';
import {Avatar, AvatarArt} from './AppEcht';
import {hexMix} from './Realfiguren';
const {papier: P, tusche: K, grau: G, rot: R} = SW;
const n2 = (v: number) => +v.toFixed(2);
const cl = (v: number) => Math.max(0, Math.min(1, v));
const WAND = '#DCD3C3', WAND2 = '#D2C8B6', HOLZ = '#C6BBA8', DUNKEL = '#4A453E';

// ---------- Badtür: d 0..1 = Dusche läuft (Licht an, Wasser an der Scheibe, Dampf) ----------
export const TUER = {x: 736, y: 348, b: 270, h: 760};
const STRAHL = Array.from({length: 26}, (_, i) => ({x: 10 + ((i * 53) % 178), v: 620 + ((i * 97) % 380), l: 40 + ((i * 31) % 70), ph: (i * 0.383) % 1}));
const DAMPF = Array.from({length: 15}, (_, i) => ({ph: (i * 0.271) % 1, x: ((i * 71) % 230) - 10, r: 26 + ((i * 17) % 30), oben: i % 3 !== 0}));
export const Badtuer: React.FC<{t: number; d: number; spalt?: number; innen?: React.ReactNode}> = ({t, d, spalt = 0, innen}) => { const {x, y, b, h} = TUER, sx = 36, sy = 42, sb = b - 72, sh = 430; return <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
  <path d={`M -26 ${h} V -26 H ${b + 26} V ${h}`} fill={P} stroke={K} strokeWidth={5} />
  <g>{d > 0 && <rect x={-4} y={-4} width={b + 8} height={h + 4} fill="#FFFDF6" opacity={cl(d)} />}{spalt > 1 && <><rect width={b} height={h + 8} fill="#A79F92" /><path d={`M 0 90 H ${b} M 0 180 H ${b} M 0 270 H ${b} M 0 360 H ${b} M 0 450 H ${b} M 90 0 V ${h} M 180 0 V ${h}`} stroke="#C6BBA8" strokeWidth={4} /></>}{innen}</g>
  <g transform={`translate(0 0) scale(${n2(1 - 0.3 * Math.min(1, spalt) - 0.62 * Math.max(0, spalt - 1))} 1)`}>
    <rect width={b} height={h + 8} fill={HOLZ} stroke={K} strokeWidth={5} />
    <clipPath id="scheibe"><rect x={sx} y={sy} width={sb} height={sh} rx={8} /></clipPath>
    <rect x={sx} y={sy} width={sb} height={sh} rx={8} fill={hexMix('#6B6359', '#FFFBEF', cl(d))} />
    <g clipPath="url(#scheibe)">
      {d > 0 && <g opacity={cl(d)}>{STRAHL.map((q, i) => { const yy = ((q.ph * (sh + 160) + q.v * t) % (sh + 160)) - 110; return <path key={i} d={`M ${sx + q.x} ${n2(sy + yy)} l -9 ${q.l}`} stroke="#A9B4BA" strokeWidth={5} strokeLinecap="round" opacity={0.85} />; })}
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={sx + 30 + i * 52} cy={n2(sy + sh - 46 + 16 * Math.sin(t * 2.2 + i * 2))} r={58} fill="#FFFFFF" opacity={0.75} />)}</g>}
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${sx - 60 + i * 62} ${sy + sh + 20} l 150 -${sh + 40}`} stroke="#fff" strokeWidth={i % 2 ? 4 : 14} opacity={0.16} />)}
    </g>
    <rect x={sx} y={sy} width={sb} height={sh} rx={8} fill="none" stroke={K} strokeWidth={4.5} /><rect x={sx} y={sy + sh + 46} width={sb} height={200} rx={6} fill={hexMix(HOLZ, K, 0.1)} stroke={K} strokeWidth={3.4} />
    <g transform={`translate(${b - 24} ${sy + sh + 24})`}><rect x={-9} y={-24} width={18} height={56} rx={8} fill={P} stroke={K} strokeWidth={3.4} /><path d="M 0 0 H -46" stroke={K} strokeWidth={13} strokeLinecap="round" /><path d="M 0 0 H -45" stroke={P} strokeWidth={6} strokeLinecap="round" /></g>
  </g>
  {d > 0.02 && <g opacity={n2(0.62 * cl(d))} fill="#fff">{DAMPF.map((q, i) => { const u = ((t * 0.42 + q.ph) % 1 + 1) % 1, xx = q.x + 26 * Math.sin(u * 5 + i), yy = q.oben ? -20 - 230 * u : h - 6 - 90 * u, rr = q.r * 1.5 * Math.sin(Math.PI * u); return <ellipse key={i} cx={n2(xx + (q.oben ? 0 : -60 * u))} cy={n2(yy)} rx={n2(rr * 1.25)} ry={n2(rr * 0.85)} />; })}</g>}
</g>; };

// ---------- Zimmer. tag 0..n = laufende Tage (ganzzahlig = abends), d = Dusche ----------
const FOTOS: [number, number, number, number][] = [[-34, 372, -7, 0], [66, 352, 4, 1], [172, 386, -3, 2], [10, 520, 5, 3], [124, 536, -6, 4]];
const Foto: React.FC<{x: number; y: number; r: number; i: number; t: number}> = ({x, y, r, i, t}) => <g transform={`translate(${x} ${y}) rotate(${n2(r + 1.2 * Math.sin(t * 1.4 + i * 2))} 44 0)`} stroke={K} strokeLinejoin="round">
  <rect width={92} height={112} fill={P} strokeWidth={3.4} /><rect x={8} y={8} width={76} height={74} fill={['#B9AF9E', '#CFC6B5', '#A79F92', '#C6BBA8', '#B9AF9E'][i]} strokeWidth={2} />
  <g strokeWidth={2.4}><path d={`M ${20 - i} 82 C ${20 - i} 60 ${48 - i} 60 ${48 - i} 82 Z`} fill={R} /><circle cx={34 - i} cy={48} r={12} fill={P} /><path d={`M ${46 + i} 82 C ${46 + i} 58 ${74 + i} 58 ${74 + i} 82 Z`} fill={DUNKEL} /><path d={`M ${46 + i} 74 C ${40 + i} 28 ${80 + i} 28 ${74 + i} 74 Z`} fill="#40382F" /><circle cx={60 + i} cy={46} r={10.5} fill={P} /><path d={`M ${29 - i} 50 q 5 5 10 0 M ${55 + i} 47 q 5 5 10 0`} fill="none" /></g>
  <path d="M 36 -8 h 20 v 16 h -20 Z" fill={G} strokeWidth={2} opacity={0.85} />
</g>;
const LICHTER = Array.from({length: 17}, (_, i) => { const u = i / 16; return [-150 + u * 850, 262 + 66 * Math.abs(Math.sin(u * Math.PI * 2.5))] as [number, number]; });
export const Kammer: React.FC<{t: number; d: number; tag?: number; spalt?: number; fenster?: boolean; innen?: React.ReactNode}> = ({t, d, tag = 0, spalt = 0, fenster, innen}) => {
  const q = ((tag % 1) + 1) % 1, hell = Math.max(0, Math.sin(Math.PI * q)), a = Math.PI * (1.12 - 1.24 * q * 1.0), sonne: [number, number] = [120 + 130 * Math.cos(a), 330 - 190 * Math.sin(a)];
  return <g>
    <rect x={-1300} y={-1000} width={3700} height={3200} fill={WAND} />
    {Array.from({length: 27}, (_, i) => <path key={i} d={`M ${-1290 + i * 136} -1000 V 2200`} stroke={WAND2} strokeWidth={i % 2 ? 34 : 6} />)}
    <path d="M -1300 1086 H 2400" stroke={K} strokeWidth={4} /><rect x={-1300} y={1062} width={3700} height={24} fill={P} stroke={K} strokeWidth={3} />
    {fenster ? <g transform="translate(-40 356)"><clipPath id="fen"><rect width={250} height={300} /></clipPath><rect width={250} height={300} fill={hexMix('#4A453E', '#FBF7EE', hell)} />
      <g clipPath="url(#fen)">{[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={20 + ((i * 67) % 214)} cy={20 + ((i * 47) % 170)} r={3} fill={P} opacity={n2((1 - hell) * (0.5 + 0.5 * Math.sin(t * 3 + i)))} />)}
        <circle cx={n2(sonne[0])} cy={n2(sonne[1] - 20)} r={34} fill={P} stroke={K} strokeWidth={4} opacity={hell > 0.02 ? 1 : 0} /><g opacity={n2(1 - cl(hell * 4))}><path d="M 190 44 a 30 30 0 1 0 22 48 a 36 36 0 0 1 -22 -48 Z" fill={P} /></g>
        <path d="M -10 300 V 236 H 44 V 200 H 96 V 246 H 150 V 214 H 204 V 254 H 262 V 300 Z" fill={hexMix('#26221D', '#A79F92', hell)} />{[[60, 216], [76, 232], [168, 230], [186, 246], [16, 254]].map(([x, y], i) => <rect key={i} x={x} y={y} width={9} height={10} fill={P} opacity={n2(1 - hell)} />)}</g>
      <path d="M 125 0 V 300 M 0 150 H 250" stroke={K} strokeWidth={7} /><rect x={-7} y={-7} width={264} height={314} fill="none" stroke={K} strokeWidth={9} /><rect x={-28} y={306} width={306} height={18} fill={P} stroke={K} strokeWidth={4} /></g>
      : FOTOS.map(([x, y, r, i]) => <Foto key={i} x={x} y={y} r={r} i={i} t={t} />)}
    <path d={LICHTER.map(([x, y], i) => `${i ? 'L' : 'M'} ${n2(x)} ${n2(y)}`).join(' ')} fill="none" stroke={K} strokeWidth={3} />
    {LICHTER.map(([x, y], i) => <g key={i}><circle cx={x} cy={y + 14} r={24} fill="#FFFDF6" opacity={n2(0.35 + 0.35 * Math.sin(t * 2.6 + i * 1.9))} /><path d={`M ${n2(x - 7)} ${n2(y + 4)} h 14 l 3 14 c -2 12 -18 12 -20 0 Z`} fill="#FFFDF6" stroke={K} strokeWidth={2.6} /></g>)}
    <Badtuer t={t} d={d} spalt={spalt} innen={innen} />
  </g>;
};
// Bett: Kopfteil hinter den Figuren, Decke davor (Oberkante y = 1040)
export const Kopfteil: React.FC<{cx?: number}> = ({cx = 360}) => <g stroke={K} strokeLinejoin="round"><path d={`M ${cx - 470} 1300 V 760 C ${cx - 470} 700 ${cx - 430} 690 ${cx - 390} 690 H ${cx + 300} C ${cx + 340} 690 ${cx + 362} 712 ${cx + 362} 760 V 1300 Z`} fill="#A79F92" strokeWidth={5.5} />{[-330, -150, 30, 210].map((x) => <path key={x} d={`M ${cx + x} 712 V 1300`} strokeWidth={3} />)}
  <path d={`M ${cx - 380} 1080 C ${cx - 420} 900 ${cx - 370} 838 ${cx - 270} 846 C ${cx - 190} 830 ${cx - 90} 836 ${cx - 40} 852 C ${cx} 900 ${cx} 1000 ${cx - 20} 1080 Z`} fill={P} strokeWidth={5} /><path d={`M ${cx + 10} 1080 C ${cx - 10} 940 ${cx + 10} 846 ${cx + 90} 848 C ${cx + 170} 832 ${cx + 260} 836 ${cx + 310} 856 C ${cx + 346} 910 ${cx + 340} 1000 ${cx + 320} 1080 Z`} fill={P} strokeWidth={5} /></g>;
export const Bettdecke: React.FC<{t: number; bis?: number}> = ({t, bis = 760}) => { const a = 5 * Math.sin(t * 1.5), w = (y: number) => 8 * Math.sin(t * 1.2 + y / 160), pf = `M -500 ${n2(1062 + a)} C -200 ${n2(1010 + a)} 60 ${n2(1050 + a)} 240 ${n2(1036 + a)} C 420 ${n2(1026 + a)} 600 ${n2(1016 + a)} ${bis} ${n2(1064 + a)} C ${bis + 50} 1200 ${bis + 60} 1500 ${bis + 40} 2400 H -500 Z`; return <g><clipPath id="bd"><path d={pf} /></clipPath><path d={pf} fill="#EFE8DB" /><g clipPath="url(#bd)">{Array.from({length: 10}, (_, i) => { const x = -380 + i * 128, br = (y: number) => 300 + (x - 300) * (1 + (y - 1000) / 1700) + w(y + i * 90); return <path key={i} d={`M ${n2(br(960))} 960 C ${n2(br(1250))} 1250 ${n2(br(1550))} 1550 ${n2(br(2200))} 2200`} fill="none" stroke="#D2C8B6" strokeWidth={i % 2 ? 26 : 7} />; })}{[1140, 1290, 1460, 1660, 1880].map((y, i) => <path key={y} d={`M -520 ${n2(y + 20 + w(y))} C -100 ${n2(y - 30 + w(y + 80))} 400 ${n2(y + 34 - w(y))} 900 ${n2(y - 8 + w(y))}`} fill="none" stroke="#D2C8B6" strokeWidth={i % 2 ? 26 : 7} opacity={0.85} />)}
  <path d="M 60 1130 C 120 1240 110 1420 30 1690 M 480 1110 C 420 1250 440 1480 520 1700 M 280 1280 C 320 1440 270 1600 340 1800" fill="none" stroke={K} strokeWidth={5} strokeLinecap="round" /></g><path d={pf} fill="none" stroke={K} strokeWidth={6} /></g>; };

// ---------- Nachttisch von oben ----------
export const Nachttisch: React.FC<{t: number; d: number}> = ({t, d}) => <g strokeLinejoin="round" strokeLinecap="round">
  <rect x={-400} y={-400} width={1900} height={2800} fill="#C6BBA8" />{Array.from({length: 13}, (_, i) => <path key={i} d={`M -400 ${-120 + i * 190} C 200 ${-150 + i * 190 + 30 * noise2D('h', i, 0)} 700 ${-90 + i * 190} 1500 ${-120 + i * 190}`} fill="none" stroke="#B3A793" strokeWidth={i % 3 ? 5 : 11} />)}
  <g transform="translate(170 420)"><circle r={175} fill="#B3A793" /><circle cx={-8} cy={-8} r={165} fill={P} stroke={K} strokeWidth={7} /><circle cx={-8} cy={-8} r={135} fill="#A9B4BA" stroke={K} strokeWidth={4} />{[0, 1].map((i) => { const u = ((t * 0.9 + i * 0.5) % 1); return <circle key={i} cx={-8} cy={-8} r={n2(20 + 108 * u)} fill="none" stroke="#fff" strokeWidth={5} opacity={n2(0.8 * (1 - u) * (0.25 + 0.75 * cl(d)))} />; })}<path d="M -80 -90 a 120 120 0 0 1 60 -36" stroke="#fff" strokeWidth={10} fill="none" /></g>
  <g transform="translate(905 1560) rotate(14)"><rect x={-190} y={-250} width={380} height={500} rx={10} fill={DUNKEL} stroke={K} strokeWidth={7} /><rect x={-160} y={-250} width={26} height={500} fill={P} opacity={0.4} /><path d="M -70 -120 H 130 M -70 -70 H 90" stroke={P} strokeWidth={16} /></g>
  <g transform="translate(905 340) rotate(-20)" fill="none" stroke={K}><path d="M -110 -30 C -150 60 -20 120 60 60 C 130 0 90 -110 0 -90 C -70 -70 -60 10 10 20" strokeWidth={16} /><path d="M -110 -30 C -150 60 -20 120 60 60 C 130 0 90 -110 0 -90 C -70 -70 -60 10 10 20" stroke={P} strokeWidth={8} /></g>
</g>;

// ---------- Displays (Breite 390 pt) ----------
const T: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode}> = ({x, y, s, w = 400, c = '#000', a = 'start', o = 1, children}) => <text x={x} y={y} fontFamily={F.sans} fontSize={s} fontWeight={w} fill={c} textAnchor={a} opacity={o}>{children}</text>;
export const Leiste: React.FC<{hell?: boolean; uhr: string}> = ({hell = true, uhr}) => { const c = hell ? '#000' : '#fff'; return <g><T x={64} y={38} s={17} w={600} c={c} a="middle">{uhr}</T><g transform="translate(300 25)" fill={c}><rect x={0} y={8} width={4} height={5} rx={1} /><rect x={6} y={5} width={4} height={8} rx={1} /><rect x={12} y={2} width={4} height={11} rx={1} /><rect x={30} y={1} width={26} height={13} rx={4} fill="none" stroke={c} strokeWidth={1.4} opacity={0.6} /><rect x={32} y={3} width={17} height={9} rx={2} /></g></g>; };
export type Chatzeile = {name: string; av: AvatarArt; text: string; zeit: string};
export const CHATS: Chatzeile[] = [
  {name: 'Mama', av: 'mama', text: 'Sonntag Kuchen?', zeit: '20:12'}, {name: 'Lena', av: 'lena', text: 'haha ja voll', zeit: '19:58'}, {name: 'Lerngruppe', av: 'gruppe', text: 'Wer hat Seite 3?', zeit: '18:40'}, {name: 'Tom', av: 'tom', text: 'bin da', zeit: '17:21'},
  {name: 'Aylin', av: 'aylin', text: 'Danke dir!', zeit: '16:05'}, {name: 'Schicht Samstag', av: 'gruppe', text: 'Wer tauscht?', zeit: '14:30'}, {name: 'Opa', av: 'tom', text: 'Daumen hoch', zeit: 'Gestern'}, {name: 'Paketdienst', av: 'gruppe', text: 'Heute zugestellt', zeit: 'Gestern'},
  {name: 'Nora', av: 'lena', text: 'Bis morgen', zeit: 'Gestern'}, {name: 'Fahrschule', av: 'gruppe', text: 'Dienstag 16 Uhr', zeit: 'Montag'}, {name: 'Malik', av: 'tom', text: 'alles klar', zeit: 'Montag'}, {name: 'Bio Kurs', av: 'gruppe', text: 'Referat fertig', zeit: 'Montag'}, {name: 'Tante Eva', av: 'mama', text: 'Danke fürs Foto', zeit: 'Sonntag'}, {name: 'Zahnarzt', av: 'gruppe', text: 'Termin bestätigt', zeit: 'Sonntag'}];
export const ZH = 84;
// auf = Zeilen, die schon durchsucht sind (Index -> 0..1); scroll in Zeilen
export const Chatliste: React.FC<{scroll: number; auf: (i: number) => number; uhr?: string; h: number}> = ({scroll, auf, uhr = '21:14', h}) => <g>
  <rect width={390} height={h} fill="#fff" />
  <g transform={`translate(0 ${n2(158 - scroll * ZH)})`}>{CHATS.map((c, i) => { const a = auf(i), dr = a > 0 && a < 1 ? Math.sin(Math.PI * a) : 0; return <g key={i} transform={`translate(0 ${i * ZH})`}><rect width={390} height={ZH} fill={a > 0 ? hexMix('#F1ECE2', '#CFC6B5', dr) : '#fff'} /><Avatar art={c.av} cx={44} cy={ZH / 2} r={28} />
    <T x={86} y={36} s={22} w={600}>{c.name}</T><T x={86} y={62} s={18} c="#6F6F73">{c.text}</T><T x={374} y={34} s={14} c="#8A8A8E" a="end">{c.zeit}</T>
    {a > 0.4 && <g transform={`translate(352 58) scale(${n2(Math.min(1, (a - 0.4) * 3))})`} fill="none" stroke={R} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round"><path d="M -14 0 C -7 -11 7 -11 14 0 C 7 11 -7 11 -14 0 Z" /><circle r={3.4} fill={R} /></g>}
    <path d={`M 86 ${ZH - 0.5} H 390`} stroke="#E2E2E6" strokeWidth={1} /></g>; })}</g>
  <rect width={390} height={158} fill="#fff" /><Leiste uhr={uhr} /><T x={18} y={98} s={34} w={800}>Chats</T><rect x={16} y={112} width={358} height={36} rx={10} fill="#EFEFF2" /><T x={52} y={136} s={17} c="#8A8A8E">Suchen</T><g transform="translate(34 129)" fill="none" stroke="#8A8A8E" strokeWidth={2.2}><circle r={6} /><path d="M 4.5 4.5 L 9 9" /></g>
</g>;
// Suche mit leerem Ergebnis
export const Suche: React.FC<{text: string; leer: number; cursor: boolean; t: number; uhr?: string; h: number; gross?: boolean; zuck?: number}> = ({text, leer, cursor, t, uhr = '21:16', h, gross, zuck = 0}) => { const s = gross ? 30 : 28, b = text ? textBreite(text, s, 600) : 0; return <g>
  <rect width={390} height={h} fill="#fff" /><Leiste uhr={uhr} />
  <g transform={`translate(${n2(zuck)} 0)`}><rect x={14} y={70} width={362} height={64} rx={18} fill="#EFEFF2" /><g transform="translate(42 101)" fill="none" stroke="#8A8A8E" strokeWidth={3.4}><circle r={9} /><path d="M 7 7 L 14 14" /></g><T x={70} y={112} s={s} w={600}>{text}</T>{cursor && <rect x={74 + b} y={84} width={3} height={36} rx={1.5} fill={R} />}</g>
  {leer > 0 && <g opacity={cl(leer * 2)} transform={`translate(195 ${n2(290 - 14 * (1 - leer))}) scale(${n2(0.8 + 0.2 * leer)})`}><g transform={`rotate(${n2(10 * Math.sin(t * 5))}) translate(0 -26)`} fill="none" stroke="#1B1916" strokeWidth={8} strokeLinecap="round"><circle r={42} fill="#F3EEE4" /><path d="M 30 30 L 62 62" strokeWidth={13} /><path d="M -14 -6 v 1 M 14 -6 v 1" strokeWidth={9} /><path d="M -14 18 q 14 -10 28 0" strokeWidth={5} /></g><T x={0} y={84} s={31} w={700} a="middle">Keine Ergebnisse</T></g>}
</g>; };
// Ziffernfeld auf dem Glas (Bildkoordinaten 1080 x 1920). spiegel: von innen gesehen liegt es trotzdem lesbar
export const TASTE = {r: 80, x: [276, 510, 744], y: [1226, 1412, 1598, 1784]};
export const tastePos = (z: number): [number, number] => (z === 0 ? [TASTE.x[1], TASTE.y[3]] : [TASTE.x[(z - 1) % 3], TASTE.y[Math.floor((z - 1) / 3)]]);
export const Ziffern: React.FC<{druck: (z: number) => number; auf?: number; dunkel?: boolean}> = ({druck, auf = 0}) => <g>{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((z) => { const [x, y] = tastePos(z), d = druck(z), dy = -(y - 900) * 0.0 + 900 * auf * auf + 260 * auf * ((z * 7) % 4) * 0.3; return <g key={z} transform={`translate(${x} ${n2(y + dy)}) scale(${n2(1 + 0.1 * d)})`} opacity={n2(1 - auf)}>
  <circle r={TASTE.r} fill={d > 0 ? hexMix('#8E877C', '#FFFFFF', d) : '#1B1916'} fillOpacity={0.42 + 0.5 * d} stroke="#fff" strokeOpacity={0.9} strokeWidth={4} /><text y={29} textAnchor="middle" fontFamily={F.sans} fontSize={84} fontWeight={600} fill={d > 0.5 ? K : '#fff'}>{z}</text></g>; })}</g>;
export const Punkte: React.FC<{n: number; pop: number; y?: number; wackel?: number; o?: number}> = ({n, pop, y = 1082, wackel = 0, o = 1}) => <g transform={`translate(${n2(510 + wackel)} ${y})`} opacity={o}><rect x={-170} y={-38} width={340} height={76} rx={38} fill={K} opacity={0.88} />{[0, 1, 2, 3].map((i) => <circle key={i} cx={(i - 1.5) * 74} r={n2(i === n - 1 ? 17 * (1 + 0.7 * pop) : i < n ? 17 : 15)} fill={i < n ? '#fff' : 'none'} stroke="#fff" strokeWidth={4.4} />)}</g>;
// Zwei Kiefer: zu 0..1 (offen bis geschlossen), Zähne ab
export const Kiefer: React.FC<{zu: number; t: number; farbe?: string; zahn?: string}> = ({zu, t, farbe = '#1B1916', zahn = P}) => { const y = 1120 * (1 - zu), n = 9, b = 150, z = (s: 1 | -1) => { const y0 = s > 0 ? 960 - y : 960 + y, o = s > 0 ? 0 : b / 2; return <g>
  <path d={`M -200 ${n2(y0 - s * 70)} ${Array.from({length: n}, (_, i) => `Q ${-200 + o + (i + 0.5) * b} ${n2(y0 - s * 110)} ${-200 + o + (i + 1) * b} ${n2(y0 - s * 70)}`).join(' ')} V ${n2(y0 - s * 2400)} H -200 Z`} fill={farbe} />
  {Array.from({length: n}, (_, i) => { const x = -200 + o + i * b, h = 170 + 40 * ((i * 5) % 3) / 2 + 8 * Math.sin(t * 9 + i); return <path key={i} d={`M ${x + 6} ${n2(y0 - s * 92)} Q ${x + b * 0.32} ${n2(y0 - s * 60 + s * h * 0.55)} ${x + b / 2} ${n2(y0 - s * 60 + s * h * 0.75)} Q ${x + b * 0.68} ${n2(y0 - s * 60 + s * h * 0.55)} ${x + b - 6} ${n2(y0 - s * 92)} Q ${x + b / 2} ${n2(y0 - s * 130)} ${x + 6} ${n2(y0 - s * 92)} Z`} fill={zahn} stroke={K} strokeWidth={7} strokeLinejoin="round" />; })}</g>; }; return <g>{z(1)}{z(-1)}</g>; };
