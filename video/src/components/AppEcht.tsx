import React from 'react';
import {siTiktok, siWhatsapp, siInstagram, siSnapchat, siTinder} from 'simple-icons';
import {F} from '../theme';

// Paket 33 (Illustrator, 19.12.2026): echte App-Oberflächen für Ich-Sicht-Szenen nach CI 2.0 (video/ci/CI.md):
// Markenfarben nur innerhalb des Displays. Alles wird in iOS-Punkten gebaut (Breite 390 pt wie iPhone 15) und auf w x h Pixel skaliert,
// damit Abstände, Schriftgrößen, Statusleiste und Home-Leiste echte Maße haben. Inhalt in PovHandy: w 390, h 800 (ungefähr Innenmaß).
// Schrift: Inter Tight (die einzige Schrift der CI) statt SF Pro.

const n1 = (v: number) => Number.isFinite(v) ? Number(v.toFixed(2)) : 0;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const useUid = (p: string) => p + React.useId().replace(/[^a-zA-Z0-9]/g, '');
export type Box = {x: number; y: number; w: number; h: number};

// Gedämpfte Feder ohne Frame-Rundung: 0 -> 1 mit kleinem Überschwingen. sek = Sekunden seit Start.
export const feder = (sek: number, daempf = 9, freq = 17) => (sek <= 0 ? 0 : 1 - Math.exp(-daempf * sek) * Math.cos(freq * sek));

// ---------- Textbreite für Inter Tight (geschätzt, ±4 %), damit Blasen und Rückgabe-Boxen ohne DOM-Messung stimmen ----------
const SCHMAL = "iljtfrI.,:;!'|()[]\u201E\u201C\u2019";
export const textBreite = (s: string, size: number, gewicht = 400) => {
  let w = 0;
  for (const ch of s) {
    if (/\p{Extended_Pictographic}/u.test(ch)) w += 1.32; // Emoji sind breiter als Buchstaben
    else if (ch === ' ') w += 0.25;
    else if (SCHMAL.includes(ch)) w += 0.27;
    else if ('mwMW'.includes(ch)) w += 0.8;
    else if (/[A-ZÄÖÜ]/.test(ch)) w += 0.64;
    else if (/[0-9]/.test(ch)) w += 0.56;
    else if (ch === '\u2026') w += 0.8;
    else w += 0.52;
  }
  return w * size * (gewicht >= 600 ? 1.05 : 1);
};
const umbruch = (text: string, size: number, maxW: number) => {
  const zeilen: string[] = [];
  let z = '';
  for (const wort of text.split(' ')) {
    const t = z ? z + ' ' + wort : wort;
    if (z && textBreite(t, size) > maxW) { zeilen.push(z); z = wort; } else z = t;
  }
  if (z) zeilen.push(z);
  return zeilen;
};

// =====================================================================================================
// iOS-Rahmen: Statusleiste mit Dynamic Island, Home-Leiste
// =====================================================================================================
const StatusLeiste: React.FC<{uhr: string; hell: boolean; breite?: number; akku?: number; insel?: boolean}> = ({uhr, hell, breite = 390, akku = 0.72, insel = true}) => {
  const c = hell ? '#000000' : '#FFFFFF';
  const r = breite - 30;
  return (
    <g>
      <text x={52} y={32} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={16.5} letterSpacing={-0.2} fill={c}>{uhr}</text>
      {insel && <rect x={breite / 2 - 62} y={11} width={124} height={36} rx={18} fill="#000000" />}
      {/* Netz: vier Balken */}
      {[0, 1, 2, 3].map((k) => <rect key={k} x={r - 64 + k * 4.6} y={31 - (4 + k * 2.4)} width={3.2} height={4 + k * 2.4} rx={0.8} fill={c} />)}
      {/* WLAN: drei Bögen und Punkt */}
      <g transform={`translate(${r - 33} 30)`} fill="none" stroke={c} strokeWidth={2.1} strokeLinecap="round">
        <path d="M -7.2 -6.8 A 10.4 10.4 0 0 1 7.2 -6.8" />
        <path d="M -4.4 -3.9 A 6.3 6.3 0 0 1 4.4 -3.9" />
        <circle cx={0} cy={-0.6} r={1.5} fill={c} stroke="none" />
      </g>
      {/* Akku */}
      <rect x={r - 19} y={20.5} width={24} height={12} rx={3.6} fill="none" stroke={c} strokeOpacity={0.4} strokeWidth={1} />
      <rect x={r - 17} y={22.5} width={20 * akku} height={8} rx={2} fill={c} />
      <path d={`M ${r + 6.2} 24.5 a 1.6 1.6 0 0 1 0 4`} fill="none" stroke={c} strokeOpacity={0.45} strokeWidth={1.4} />
    </g>
  );
};
const HomeLeiste: React.FC<{y: number; hell: boolean; breite?: number}> = ({y, hell, breite = 390}) => (
  <rect x={breite / 2 - 67} y={y} width={134} height={5} rx={2.5} fill={hell ? '#000000' : '#FFFFFF'} />
);

// =====================================================================================================
// APP-ZEICHEN aus simple-icons, wie auf dem Homescreen. TikTok mit Cyan/Pink-Versatz, WhatsApp weiß auf Grün.
// In SVG einsetzen; (x, y) = Mitte, size = Kantenlänge in Einheiten des umgebenden SVG.
// =====================================================================================================
export type AppName = 'tiktok' | 'whatsapp' | 'instagram' | 'snapchat' | 'tinder';
const APP = {tiktok: [siTiktok, '#000000'], whatsapp: [siWhatsapp, '#25D366'], instagram: [siInstagram, 'url(#igVerlauf)'], snapchat: [siSnapchat, '#FFFC00'], tinder: [siTinder, 'url(#tiVerlauf)']} as const;
export const AppZeichen: React.FC<{app: AppName; x: number; y: number; size: number}> = ({app, x, y, size}) => {
  const k = (size * 0.6) / 24;
  const glyph = (dx: number, dy: number, fill: string) => (
    <path d={APP[app][0].path} fill={fill} transform={`translate(${n1(x - size * 0.3 + dx)} ${n1(y - size * 0.3 + dy)}) scale(${n1(k)})`} />
  );
  const d = size * 0.022;
  return (
    <g>
      {app === 'instagram' && <radialGradient id="igVerlauf" cx="0.3" cy="1.07" r="1.1"><stop offset="0" stopColor="#FDF497" /><stop offset="0.05" stopColor="#FDF497" /><stop offset="0.45" stopColor="#FD5949" /><stop offset="0.6" stopColor="#D6249F" /><stop offset="0.9" stopColor="#285AEB" /></radialGradient>}
      {app === 'tinder' && <linearGradient id="tiVerlauf" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FD267A" /><stop offset="1" stopColor="#FF6036" /></linearGradient>}
      <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={size * 0.225} fill={APP[app][1]} />
      {app === 'tiktok' ? <>{glyph(-d, -d, '#25F4EE')}{glyph(d, d, '#FE2C55')}{glyph(0, 0, '#FFFFFF')}</> : <g stroke={app === 'snapchat' ? '#000000' : undefined} strokeWidth={app === 'snapchat' ? 1.4 : undefined} paintOrder="stroke">{glyph(0, 0, '#FFFFFF')}</g>}
    </g>
  );
};

// =====================================================================================================
// PROFILBILDER als gezeichnete Porträts in gedeckten Farben (keine Fotos). In SVG einsetzen, (cx, cy) Mitte, r Radius.
// =====================================================================================================
export type AvatarArt = 'gruppe' | 'mama' | 'schatz' | 'lena' | 'tom' | 'aylin' | 'ich';
const AV: Record<AvatarArt, {grund: string; haut: string; haar: string; kleid: string; lang?: boolean; bart?: boolean; brille?: boolean; dutt?: boolean}> = {
  gruppe: {grund: '#B9BEC4', haut: '#FFFFFF', haar: '#FFFFFF', kleid: '#FFFFFF'},
  mama: {grund: '#D8CDBF', haut: '#EED6C2', haar: '#B4ADA3', kleid: '#7B8A6C', brille: true},
  schatz: {grund: '#A9BCC6', haut: '#E7C6A8', haar: '#4A3A2E', kleid: '#3F5468', bart: true},
  lena: {grund: '#E8C9B9', haut: '#F0D5C0', haar: '#7A4B2C', kleid: '#C7A27A', lang: true},
  tom: {grund: '#BFD3C1', haut: '#D9AE8A', haar: '#26211D', kleid: '#5B6B7C'},
  aylin: {grund: '#CFC3DD', haut: '#D8AF8E', haar: '#1E1A18', kleid: '#8C5A6E', dutt: true},
  ich: {grund: '#D9D9D9', haut: '#EAD0BA', haar: '#5A4636', kleid: '#C8372D'},
};
export const Avatar: React.FC<{art: AvatarArt; cx: number; cy: number; r: number}> = ({art, cx, cy, r}) => {
  const id = useUid('av');
  const a = AV[art];
  const k = r / 50;
  if (art === 'gruppe') return <g><circle cx={cx} cy={cy} r={r} fill={a.grund} /><g transform={`translate(${n1(cx - 50 * k)} ${n1(cy - 50 * k)}) scale(${n1(k * 100) / 100})`} fill="#FFFFFF"><circle cx={27} cy={42} r={8} opacity={0.8} /><path d="M 12 68 C 12 52 42 52 42 68 Z" opacity={0.8} /><circle cx={73} cy={42} r={8} opacity={0.8} /><path d="M 58 68 C 58 52 88 52 88 68 Z" opacity={0.8} /><circle cx={50} cy={38} r={11} stroke={a.grund} strokeWidth={3} /><path d="M 28 73 C 28 50 72 50 72 73 Z" stroke={a.grund} strokeWidth={3} /></g></g>;
  return (
    <g>
      <clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath>
      <circle cx={cx} cy={cy} r={r} fill={a.grund} />
      <g clipPath={`url(#${id})`}><g transform={`translate(${n1(cx - 50 * k)} ${n1(cy - 50 * k)}) scale(${n1(k)})`}>
        {a.lang && <path d="M 26 46 C 22 22 36 12 50 12 C 66 12 79 22 75 48 L 78 86 L 22 86 Z" fill={a.haar} />}
        <path d="M 6 104 C 8 80 26 70 50 69 C 74 70 92 80 94 104 Z" fill={a.kleid} />
        <path d="M 43 58 L 43 71 C 46 75 54 75 57 71 L 57 58 Z" fill={a.haut} />
        <ellipse cx={50} cy={44} rx={17} ry={20} fill={a.haut} />
        {a.bart && <path d="M 33 46 C 34 60 42 66 50 66 C 58 66 66 60 67 46 C 63 54 57 52 50 52 C 43 52 37 54 33 46 Z" fill={a.haar} />}
        {art === 'mama' && <path d="M 31 50 C 26 26 38 19 50 19 C 64 19 75 27 69 50 C 68 38 62 30 50 30 C 42 32 36 36 31 50 Z" fill={a.haar} />}
        {art !== 'mama' && !a.lang && <path d="M 32 42 C 30 24 40 18 51 18 C 63 18 71 25 68 42 C 64 32 58 29 50 29 C 42 29 36 33 32 42 Z" fill={a.haar} />}
        {a.lang && <path d="M 33 40 C 34 24 44 20 52 21 C 62 22 68 30 67 40 C 60 34 50 30 41 32 Z" fill={a.haar} />}
        {a.dutt && <circle cx={50} cy={17} r={9} fill={a.haar} />}
        <circle cx={43.5} cy={45} r={1.6} fill="#2A2420" />
        <circle cx={56.5} cy={45} r={1.6} fill="#2A2420" />
        {a.brille && <g fill="none" stroke="#5B4C40" strokeWidth={1.3}><circle cx={43.5} cy={45} r={5} /><circle cx={56.5} cy={45} r={5} /><path d="M 48.5 45 L 51.5 45" /></g>}
        {!a.bart && <path d="M 45 55.5 Q 50 58.5 55 55.5" fill="none" stroke="#9A5E50" strokeWidth={1.4} strokeLinecap="round" />}
      </g></g>
    </g>
  );
};

// Herz-Emoji wie bei Apple (rot mit hellem Glanzpunkt), in SVG, (x, y) Mitte, s Höhe
const HerzEmoji: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${n1(x)} ${n1(y)}) scale(${n1(s / 20)})`}>
    <path d="M 0 9 C -13 1 -12 -9 -6 -9.5 C -3 -9.8 -1 -8 0 -6 C 1 -8 3 -9.8 6 -9.5 C 12 -9 13 1 0 9 Z" fill="#F2343F" />
    <ellipse cx={-5.5} cy={-5} rx={2.4} ry={1.5} transform="rotate(-30 -5.5 -5)" fill="#FFFFFF" opacity={0.55} />
  </g>
);

// Doodle-Tapete wie im WhatsApp-Standardhintergrund: kleine Strichsymbole, sehr leise
const DOODLES = [
  'M 10 14 C 4 9 5 3 10 6 C 15 3 16 9 10 14 Z', // Herz
  'M 40 4 L 42.6 9.4 L 48.5 10 L 44 14 L 45.3 20 L 40 17 L 34.7 20 L 36 14 L 31.5 10 L 37.4 9.4 Z', // Stern
  'M 64 18 C 58 18 58 10 64 11 C 65 5 74 5 75 11 C 81 10 81 18 75 18 Z', // Wolke
  'M 90 6 L 102 6 L 101 18 Q 96 21 91 18 Z M 102 9 Q 107 10 102 15', // Tasse
  'M 14 40 L 14 54 M 14 40 L 24 37 L 24 50 M 14 54 a 3 2.4 0 1 1 -0.1 0 M 24 50 a 3 2.4 0 1 1 -0.1 0', // Noten
  'M 36 38 L 52 38 L 52 52 L 36 52 Z M 40 38 L 42 35 L 46 35 L 48 38 M 44 45 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0', // Kamera
  'M 70 44 m -8 0 a 8 8 0 1 0 16 0 a 8 8 0 1 0 -16 0 M 66.5 42 L 66.6 42 M 73.5 42 L 73.6 42 M 66 47 Q 70 50 74 47', // Smiley
  'M 92 54 Q 92 38 104 36 Q 104 50 92 54 Z M 92 54 L 99 44', // Blatt
  'M 6 74 Q 16 64 26 74 Z M 16 74 L 16 84 Q 16 87 13 86', // Schirm
  'M 40 66 L 52 66 Q 54 66 54 68 L 54 86 Q 54 88 52 88 L 40 88 Q 38 88 38 86 L 38 68 Q 38 66 40 66 Z M 44 85 L 48 85', // Handy
  'M 64 72 L 80 72 L 80 84 L 64 84 Z M 64 72 L 72 79 L 80 72', // Brief
  'M 96 66 L 98 72 L 104 72 L 99 76 L 101 82 L 96 78 L 91 82 L 93 76 L 88 72 L 94 72 Z', // Stern 2
  'M 12 100 a 6 6 0 1 0 0.1 0 M 12 106 L 12 114 M 20 98 L 26 104', // Lupe
  'M 38 104 Q 44 96 50 104 Q 56 112 62 104', // Welle
  'M 74 98 L 86 98 L 80 110 Z M 80 110 L 80 116', // Glas
  'M 96 100 L 108 112 M 108 100 L 96 112', // Kreuzchen
];
const Tapete: React.FC<{w: number; h: number; hell: boolean}> = ({w, h, hell}) => {
  const id = useUid('tap');
  return (
    <>
      <defs>
        <pattern id={id} width={118} height={124} patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
          <path d={DOODLES.join(' ')} fill="none" stroke={hell ? '#000000' : '#FFFFFF'} strokeOpacity={hell ? 0.055 : 0.045} strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" />
        </pattern>
      </defs>
      <rect x={0} y={0} width={w} height={h} fill={hell ? '#EFEAE2' : '#0B141A'} />
      <rect x={0} y={0} width={w} height={h} fill={`url(#${id})`} />
    </>
  );
};

// Kleine Symbole (Strich, iOS-Stil)
const Ico = {
  zurueck: (x: number, y: number, c: string) => <path d={`M ${x + 6} ${y - 9} L ${x - 3} ${y} L ${x + 6} ${y + 9}`} fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />,
  video: (x: number, y: number, c: string) => <g fill="none" stroke={c} strokeWidth={1.8} strokeLinejoin="round"><rect x={x - 11} y={y - 7} width={16} height={14} rx={3.5} /><path d={`M ${x + 5} ${y - 2} L ${x + 11} ${y - 6} L ${x + 11} ${y + 6} L ${x + 5} ${y + 2}`} /></g>,
  telefon: (x: number, y: number, c: string) => <path transform={`translate(${x - 10} ${y - 10}) scale(0.84)`} d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" fill="none" stroke={c} strokeWidth={1.8} strokeLinejoin="round" />,
  plus: (x: number, y: number, c: string) => <path d={`M ${x - 9} ${y} L ${x + 9} ${y} M ${x} ${y - 9} L ${x} ${y + 9}`} stroke={c} strokeWidth={2} strokeLinecap="round" />,
  kamera: (x: number, y: number, c: string) => <g fill="none" stroke={c} strokeWidth={1.8} strokeLinejoin="round"><path d={`M ${x - 12} ${y - 5} Q ${x - 12} ${y - 8} ${x - 9} ${y - 8} L ${x - 5} ${y - 8} L ${x - 3} ${y - 11} L ${x + 3} ${y - 11} L ${x + 5} ${y - 8} L ${x + 9} ${y - 8} Q ${x + 12} ${y - 8} ${x + 12} ${y - 5} L ${x + 12} ${y + 7} Q ${x + 12} ${y + 10} ${x + 9} ${y + 10} L ${x - 9} ${y + 10} Q ${x - 12} ${y + 10} ${x - 12} ${y + 7} Z`} /><circle cx={x} cy={y} r={4.6} /></g>,
  mikro: (x: number, y: number, c: string) => <g fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round"><rect x={x - 4.5} y={y - 12} width={9} height={15} rx={4.5} /><path d={`M ${x - 8} ${y - 1} Q ${x - 8} ${y + 7} ${x} ${y + 7} Q ${x + 8} ${y + 7} ${x + 8} ${y - 1} M ${x} ${y + 7} L ${x} ${y + 11}`} /></g>,
  sticker: (x: number, y: number, c: string) => <g fill="none" stroke={c} strokeWidth={1.6} strokeLinejoin="round"><path d={`M ${x - 9} ${y - 9} L ${x + 4} ${y - 9} Q ${x + 9} ${y - 9} ${x + 9} ${y - 4} L ${x + 9} ${y + 1} L ${x + 1} ${y + 9} L ${x - 4} ${y + 9} Q ${x - 9} ${y + 9} ${x - 9} ${y + 4} Z M ${x + 9} ${y + 1} L ${x + 4} ${y + 1} Q ${x + 1} ${y + 1} ${x + 1} ${y + 4} L ${x + 1} ${y + 9}`} /></g>,
  herz: (x: number, y: number, c: string, s = 1) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 7 C -10 0.5 -9.5 -7.5 -4.8 -7.8 C -2.4 -8 -0.8 -6.6 0 -5 C 0.8 -6.6 2.4 -8 4.8 -7.8 C 9.5 -7.5 10 0.5 0 7 Z" fill="none" stroke={c} strokeWidth={1.5 / s} strokeLinejoin="round" />,
};
// Doppelhaken (gelesen = blau)
const Haken: React.FC<{x: number; y: number; farbe: string}> = ({x, y, farbe}) => (
  <g fill="none" stroke={farbe} strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${x} ${y})`}>
    <path d="M 0 -0.5 L 3.4 3 L 9.6 -4.6" />
    <path d="M 5.6 2.2 L 6.4 3 L 12.6 -4.6" />
  </g>
);


// =====================================================================================================
// iOS-TASTATUR (deutsch, QWERTZ) mit Vorschlagsleiste. In SVG einsetzen, y = Oberkante in pt, Höhe TASTATUR_H.
// =====================================================================================================
export const TASTATUR_H = 300;
const REIHEN = ['qwertzuiopü', 'asdfghjklöä', 'yxcvbnm'];
// Mitte des Wortvorschlags i (0..2) relativ zur Oberkante der Tastatur, in pt. Für das Tipp-Ziel der Hand.
export const vorschlagPunkt = (i: number, breite = 390) => ({x: breite / 6 + (i * breite) / 3, y: 22});
export const IosTastatur: React.FC<{y: number; hell: boolean; vorschlaege?: string[]; breite?: number;
  /** Schriftgröße der Vorschläge in pt (iOS 16; 24 ergibt bei 761 px Displaybreite 47 px) */ vorschlagPt?: number;
  /** Index des angetippten Vorschlags, tippP 0..1 = Stärke der grauen Hinterlegung */ tipp?: number; tippP?: number}> =
  ({y, hell, vorschlaege = ['ich', 'das', 'ja'], breite = 390, vorschlagPt = 16, tipp, tippP = 1}) => {
  const bg = hell ? '#D3D5DB' : '#2C2C2E', taste = hell ? '#FFFFFF' : '#6B6B6E', sonder = hell ? '#ADB2BC' : '#47474A', schrift = hell ? '#000000' : '#FFFFFF';
  const schatten = hell ? '#898A8D' : '#000000';
  const kw = (breite - 6 - 10 * 5) / 11, kh = 42, gap = 5;
  const Taste: React.FC<{x: number; yy: number; w: number; t?: string; farbe?: string; size?: number; children?: React.ReactNode}> = ({x, yy, w, t, farbe = taste, size = 22, children}) => (
    <g>
      <rect x={x} y={yy + 1} width={w} height={kh} rx={5} fill={schatten} opacity={hell ? 1 : 0.5} />
      <rect x={x} y={yy} width={w} height={kh} rx={5} fill={farbe} />
      {t && <text x={x + w / 2} y={yy + kh / 2 + size * 0.36} textAnchor="middle" fontFamily={F.sans} fontWeight={400} fontSize={size} fill={schrift}>{t}</text>}
      {children}
    </g>
  );
  const r0 = y + 44;
  return (
    <g>
      <rect x={0} y={y} width={breite} height={TASTATUR_H + 40} fill={bg} />
      {tipp !== undefined && tippP > 0 && <rect x={(tipp * breite) / 3 + 5} y={y + 4} width={breite / 3 - 10} height={36} rx={8} fill={hell ? '#B4B8C0' : '#505055'} opacity={cl(tippP)} />}
      {vorschlaege.map((v, i) => <text key={i} x={breite / 6 + (i * breite) / 3} y={y + 22 + vorschlagPt * 0.36} textAnchor="middle" fontFamily={F.sans} fontWeight={400} fontSize={vorschlagPt} fill={schrift}>{v}</text>)}
      {[1, 2].map((i) => <rect key={i} x={(i * breite) / 3} y={y + 12} width={0.8} height={22} fill={hell ? '#AEB1B8' : '#4A4A4D'} />)}
      {REIHEN[0].split('').map((ch, i) => <Taste key={ch} x={3 + i * (kw + gap)} yy={r0} w={kw} t={ch} />)}
      {REIHEN[1].split('').map((ch, i) => <Taste key={ch} x={3 + i * (kw + gap)} yy={r0 + kh + 12} w={kw} t={ch} />)}
      <Taste x={3} yy={r0 + 2 * (kh + 12)} w={kw * 1.35} farbe={sonder}>
        <path d={`M ${3 + kw * 0.675} ${r0 + 2 * (kh + 12) + 12} l -9 10 h 5.5 v 8 h 7 v -8 h 5.5 z`} fill="none" stroke={schrift} strokeWidth={1.5} strokeLinejoin="round" />
      </Taste>
      {REIHEN[2].split('').map((ch, i) => <Taste key={ch} x={3 + kw * 1.35 + 12 + i * (kw + gap) + kw * 0.32} yy={r0 + 2 * (kh + 12)} w={kw} t={ch} />)}
      <Taste x={breite - 3 - kw * 1.35} yy={r0 + 2 * (kh + 12)} w={kw * 1.35} farbe={sonder}>
        <path d={`M ${breite - 3 - kw * 1.35 + 9} ${r0 + 2 * (kh + 12) + 21} l 7 -8 h 14 v 16 h -14 z m 11 -4 l 7 7 m 0 -7 l -7 7`} fill="none" stroke={schrift} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      </Taste>
      <Taste x={3} yy={r0 + 3 * (kh + 12)} w={kw * 1.35 + 2} t="123" farbe={sonder} size={16} />
      <Taste x={3 + kw * 1.35 + 2 + gap} yy={r0 + 3 * (kh + 12)} w={kw * 1.2} farbe={sonder}>
        {(() => { const cx = 3 + kw * 1.35 + 2 + gap + kw * 0.6, cy = r0 + 3 * (kh + 12) + kh / 2; return <g fill="none" stroke={schrift} strokeWidth={1.5}><circle cx={cx} cy={cy} r={9} /><path d={`M ${cx - 4.5} ${cy + 2.5} Q ${cx} ${cy + 7} ${cx + 4.5} ${cy + 2.5}`} strokeLinecap="round" /><circle cx={cx - 3.2} cy={cy - 2.5} r={0.9} fill={schrift} /><circle cx={cx + 3.2} cy={cy - 2.5} r={0.9} fill={schrift} /></g>; })()}
      </Taste>
      <Taste x={3 + kw * 2.55 + 2 + 2 * gap} yy={r0 + 3 * (kh + 12)} w={breite - 6 - kw * 2.55 - 2 - 2 * gap - kw * 2.2 - gap} t="Leerzeichen" size={16} />
      <Taste x={breite - 3 - kw * 2.2} yy={r0 + 3 * (kh + 12)} w={kw * 2.2} t="Return" farbe={sonder} size={16} />
      {/* Globus und Diktat unten */}
      <g fill="none" stroke={hell ? '#50555C' : '#C7C7CC'} strokeWidth={1.5}>
        <circle cx={30} cy={y + TASTATUR_H - 20} r={10} /><path d={`M 20 ${y + TASTATUR_H - 20} H 40 M 30 ${y + TASTATUR_H - 30} Q 22 ${y + TASTATUR_H - 20} 30 ${y + TASTATUR_H - 10} Q 38 ${y + TASTATUR_H - 20} 30 ${y + TASTATUR_H - 30}`} />
        <rect x={breite - 35} y={y + TASTATUR_H - 32} width={9} height={14} rx={4.5} /><path d={`M ${breite - 38} ${y + TASTATUR_H - 23} Q ${breite - 38} ${y + TASTATUR_H - 14} ${breite - 30.5} ${y + TASTATUR_H - 14} Q ${breite - 23} ${y + TASTATUR_H - 14} ${breite - 23} ${y + TASTATUR_H - 23} M ${breite - 30.5} ${y + TASTATUR_H - 14} V ${y + TASTATUR_H - 10}`} strokeLinecap="round" />
      </g>
    </g>
  );
};
// =====================================================================================================
// WHATSAPP-CHAT (iOS). Nachrichten stehen unten über der Eingabeleiste, neueste unten.
// =====================================================================================================
export type WaNachricht = {von: 'ich' | 'du'; text: string; zeit: string;
  /** Sekunden seit dem Eintreffen (Pop-Feder). undefined oder groß = steht ruhig. < 0 = noch nicht da. */
  pop?: number; gelesen?: boolean;
  /** Sticker statt Text: Inhalt in einer Fläche 100 x 100, seite in pt. wackel 0..1 */
  sticker?: React.ReactNode; seite?: number;
  /** Gruppenchat: Name über der Nachricht */
  name?: string; farbe?: string; datum?: string};
export type WaThema = 'hell' | 'dunkel';
const WA = {
  hell: {kopf: '#F6F6F6', linie: '#D1D1D6', name: '#000000', sub: '#8A8A8E', ico: '#007AFF', ich: '#D9FDD3', du: '#FFFFFF', text: '#111B21', zeit: '#667781', zeitIch: '#667781',
    leiste: '#F6F6F6', feld: '#FFFFFF', feldRand: '#DADADA', datum: '#FFFFFF', datumText: '#54656F', schatten: 0.13},
  dunkel: {kopf: '#121B22', linie: '#222E35', name: '#E9EDEF', sub: '#8696A0', ico: '#0A84FF', ich: '#005C4B', du: '#202C33', text: '#E9EDEF', zeit: '#8696A0', zeitIch: '#99BEB7',
    leiste: '#121B22', feld: '#1F2C34', feldRand: '#1F2C34', datum: '#182229', datumText: '#8696A0', schatten: 0.25},
};
// Großschrift (Abnahme 3, Punkt 1): Kernsätze 28 pt, damit sie im fertigen Bild mindestens 44 px hoch stehen
const WA_PT = {kopf: 108, leiste: 84, text: 28, zeile: 34, padX: 14, padY: 10, maxB: 344, gruppe: 3, wechsel: 12, rand: 12, zeitText: 13, r: 14};
// Lage aller Blasen in Pixeln (relativ zur linken oberen Ecke des Chats). Box gilt ohne Pop-Skalierung.
// gross (Paket 36): Nachricht 40 pt, Eingabe 28 pt, damit ein kurzer Chat im Video sofort lesbar ist
const WA_NORMAL = WA_PT;
const WA_GROSS = {...WA_PT, text: 40, zeile: 47, zeitText: 15, r: 18, rand: 14};
const waLeisteY = (H: number, tastatur: boolean, gross = false) => (tastatur ? H - TASTATUR_H - (gross ? 68 : 52) : H - WA_PT.leiste - (gross ? 16 : 0));
export const waLayout = (w: number, h: number, nachrichten: WaNachricht[], tastatur = false, gross = false) => {
  const WA_PT = gross ? WA_GROSS : WA_NORMAL;
  const k = w / 390;
  const H = h / k;
  const res: (Box & {zeilen: string[]; zeitImText: boolean; pt: Box})[] = [];
  let y = waLeisteY(H, tastatur, gross) - 10;
  for (let i = nachrichten.length - 1; i >= 0; i--) {
    const m = nachrichten[i];
    if (m.sticker) {
      const sz = m.seite ?? 170, naechste = nachrichten[i + 1];
      if (naechste) y -= (naechste.von === m.von ? WA_PT.gruppe : WA_PT.wechsel) + (naechste.datum ? 40 : 0);
      y -= sz + 4;
      const bx = m.von === 'ich' ? 390 - WA_PT.rand - sz : WA_PT.rand;
      res[i] = {x: bx * k, y: y * k, w: sz * k, h: sz * k, zeilen: [], zeitImText: false, pt: {x: bx, y, w: sz, h: sz}};
      continue;
    }
    const nh = m.name ? 24 : 0;
    const zeitW = textBreite(m.zeit, WA_PT.zeitText) + (m.von === 'ich' ? 21 : 0) + 10;
    const zeilen = umbruch(m.text, WA_PT.text, WA_PT.maxB - 2 * WA_PT.padX);
    const letzte = textBreite(zeilen[zeilen.length - 1], WA_PT.text);
    const breitest = Math.max(...zeilen.map((z) => textBreite(z, WA_PT.text)));
    const zeitImText = letzte + zeitW <= WA_PT.maxB - 2 * WA_PT.padX;
    const bw = Math.min(WA_PT.maxB, Math.max(Math.max(breitest, letzte + (zeitImText ? zeitW : 0), zeitW) + 2 * WA_PT.padX, m.name ? textBreite(m.name, 17, 600) + 2 * WA_PT.padX + 8 : 0));
    const bh = nh + zeilen.length * WA_PT.zeile + (zeitImText ? 0 : 18) + 2 * WA_PT.padY;
    const naechste = nachrichten[i + 1];
    if (naechste) y -= (naechste.von === m.von && !naechste.name ? WA_PT.gruppe : WA_PT.wechsel) + (naechste.datum ? 40 : 0);
    y -= bh;
    const bx = m.von === 'ich' ? 390 - WA_PT.rand - bw : WA_PT.rand;
    res[i] = {x: bx * k, y: y * k, w: bw * k, h: bh * k, zeilen, zeitImText, pt: {x: bx, y, w: bw, h: bh}};
  }
  return res;
};
// Blasenform iOS: runde Ecken, kleiner Schwanz unten außen, wenn letzte Nachricht der Gruppe
export const waBlasePfad = (w: number, h: number, seite: 'links' | 'rechts', schwanz: boolean, r = 9) => {
  if (seite === 'links') {
    const unten = schwanz
      ? `L 10 ${h} C 4 ${h} -2 ${h + 0.4} -6 ${h - 0.2} C -1.5 ${h - 3} 0 ${h - 7} 0 ${h - 13}`
      : `L ${r} ${h} Q 0 ${h} 0 ${h - r}`;
    return `M ${r} 0 L ${w - r} 0 Q ${w} 0 ${w} ${r} L ${w} ${h - r} Q ${w} ${h} ${w - r} ${h} ${unten} L 0 ${r} Q 0 0 ${r} 0 Z`;
  }
  const unten = schwanz
    ? `L ${w} ${h - 13} C ${w} ${h - 7} ${w + 1.5} ${h - 3} ${w + 6} ${h - 0.2} C ${w + 2} ${h + 0.4} ${w - 4} ${h} ${w - 10} ${h}`
    : `L ${w} ${h - r} Q ${w} ${h} ${w - r} ${h}`;
  return `M ${r} 0 L ${w - r} 0 Q ${w} 0 ${w} ${r} ${unten} L ${r} ${h} Q 0 ${h} 0 ${h - r} L 0 ${r} Q 0 0 ${r} 0 Z`;
};

export const WhatsAppChat: React.FC<{
  w: number; h: number; thema?: WaThema; name: string; avatar?: AvatarArt; herz?: boolean;
  /** Zeile unter dem Namen: 'online', 'schreibt' (zeigt "schreibt …") oder freier Text, '' = keine */
  status?: string; nachrichten: WaNachricht[]; uhr?: string; datum?: string; ungelesen?: number;
  /** Text im Eingabefeld (eigenes Tippen), cursor 0/1 */
  eingabe?: string; cursor?: boolean;
  /** Index einer Nachricht, die nicht gezeichnet wird (weil sie gerade als Papierblase aus dem Display fliegt) */
  ohne?: number;
  /** false, wenn das Gerät (PovHandyLinks) die Dynamic Island schon zeichnet */
  insel?: boolean;
  /** iOS-Tastatur offen: Nachrichten rutschen über die Tastatur (frei vom Daumen der linken Hand) */
  tastatur?: boolean;
  /** Große Schrift für kurze Chats (Nachricht 40 pt, Eingabe 28 pt) */
  gross?: boolean;
  /** Nachrichten um so viele pt nach unten geschoben (sanftes Nachrutschen) */
  versatz?: number;
  /** Größerer Name im Kopf, dann ohne Anrufzeichen */
  namePt?: number;
  /** Wortvorschläge der Tastatur, passend zum getippten Text */
  vorschlaege?: string[];
}> = ({w, h, thema = 'hell', name, avatar = 'mama', herz, status = 'online', nachrichten, uhr = '21:47', datum = 'Heute', ungelesen, eingabe = '', cursor, ohne, insel = true, tastatur = false, gross = false, vorschlaege, versatz = 0, namePt}) => {
  const WA_PT = gross ? WA_GROSS : WA_NORMAL;
  const eg = gross ? 28 : 16, eh = gross ? 50 : 34, em = 8 + eh / 2; // Eingabe: Schriftgröße, Feldhöhe, Mitte
  const hell = thema === 'hell';
  const c = WA[thema];
  const k = w / 390;
  const H = h / k;
  const lay = waLayout(w, h, nachrichten, tastatur, gross);
  const ly = waLeisteY(H, tastatur, gross);
  const statusText = status === 'schreibt' ? 'schreibt \u2026' : status;
  const ersteY = lay.length ? lay[0].pt.y : H - 200;
  return (
    <svg width={w} height={h} viewBox={`0 0 390 ${n1(H)}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'hidden', display: 'block'}}>
      <Tapete w={390} h={H} hell={hell} />
      <g transform={versatz ? `translate(0 ${n1(versatz)})` : undefined}>
      {/* Datums-Chip über der ersten Nachricht */}
      {datum && (() => {
        const dw = textBreite(datum, 12, 600) + 22;
        return <g>
          <rect x={195 - dw / 2} y={ersteY - 36} width={dw} height={24} rx={8} fill={c.datum} opacity={hell ? 0.92 : 1} />
          <text x={195} y={ersteY - 19.5} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={12} fill={c.datumText}>{datum}</text>
        </g>;
      })()}
      {nachrichten.map((m, i) => {
        const b = lay[i].pt;
        if ((m.pop !== undefined && m.pop < 0) || i === ohne) return null;
        const ich = m.von === 'ich';
        const schwanz = !nachrichten[i + 1] || nachrichten[i + 1].von !== m.von;
        const s = m.pop === undefined ? 1 : 0.55 + 0.45 * feder(m.pop, 10, 19);
        const o = m.pop === undefined ? 1 : cl(m.pop * 12);
        const ox = ich ? b.x + b.w : b.x, oy = b.y + b.h;
        const chip = m.datum ? (() => { const dw = textBreite(m.datum, 13, 600) + 24; return <g><rect x={195 - dw / 2} y={b.y - 34} width={dw} height={26} rx={8} fill={c.datum} opacity={hell ? 0.92 : 1} /><text x={195} y={b.y - 16.5} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={13} fill={c.datumText}>{m.datum}</text></g>; })() : null;
        if (m.sticker) return <g key={i} opacity={o}>{chip}<g transform={`translate(${n1(b.x + b.w / 2)} ${n1(b.y + b.h / 2)}) scale(${n1(s * (b.w / 100) * 100) / 100}) translate(-50 -50)`}>{m.sticker}</g>
          <g transform={`translate(${n1(ich ? b.x + b.w - 58 : b.x + b.w - 40)} ${n1(b.y + b.h - 20)})`}><rect width={ich ? 58 : 40} height={18} rx={9} fill={hell ? '#FFFFFF' : '#0B141A'} opacity={0.72} /><text x={ich ? 6 : 20} y={13} textAnchor={ich ? 'start' : 'middle'} fontFamily={F.sans} fontSize={11.5} fill={c.zeit}>{m.zeit}</text>{ich && <Haken x={43} y={9} farbe="#53BDEB" />}</g></g>;
        const d = waBlasePfad(b.w, b.h, ich ? 'rechts' : 'links', schwanz, WA_PT.r);
        const zx = b.x + b.w - WA_PT.padX;
        const zy = b.y + b.h - WA_PT.padY - 1.5;
        return (
          <g key={i} opacity={o} transform={`translate(${n1(ox)} ${n1(oy)}) scale(${n1(s)}) translate(${n1(-ox)} ${n1(-oy)})`}>
            <path d={d} transform={`translate(${b.x} ${b.y + 1})`} fill="#0B141A" opacity={c.schatten} />
            <path d={d} transform={`translate(${b.x} ${b.y})`} fill={ich ? c.ich : c.du} />
            {m.name && <text x={b.x + WA_PT.padX} y={b.y + WA_PT.padY + 14} fontFamily={F.sans} fontWeight={600} fontSize={17} fill={m.farbe ?? '#1F7AEC'}>{m.name}</text>}
            {chip}
            {lay[i].zeilen.map((z, j) => (
              <text key={j} x={b.x + WA_PT.padX} y={b.y + (m.name ? 24 : 0) + WA_PT.padY + WA_PT.text * 0.93 + j * WA_PT.zeile} fontFamily={F.sans} fontWeight={400} fontSize={WA_PT.text} letterSpacing={0.1} fill={c.text}>{z}</text>
            ))}
            <text x={ich ? zx - 21 : zx} y={zy} textAnchor="end" fontFamily={F.sans} fontWeight={400} fontSize={WA_PT.zeitText} fill={ich ? c.zeitIch : c.zeit}>{m.zeit}</text>
            {ich && <Haken x={zx - 15} y={zy - 4} farbe={m.gelesen === false ? c.zeitIch : '#53BDEB'} />}
          </g>
        );
      })}
      </g>
      {/* Kopfzeile */}
      <rect x={0} y={0} width={390} height={WA_PT.kopf} fill={c.kopf} />
      <rect x={0} y={WA_PT.kopf - 0.5} width={390} height={0.5} fill={c.linie} />
      <StatusLeiste uhr={uhr} hell={hell} insel={insel} />
      {Ico.zurueck(17, 80, c.ico)}
      {ungelesen !== undefined && <text x={28} y={86} fontFamily={F.sans} fontWeight={400} fontSize={17} fill={c.ico}>{ungelesen}</text>}
      <Avatar art={avatar} cx={ungelesen !== undefined ? 70 : 52} cy={79} r={18} />
      {(() => {
        const nx = ungelesen !== undefined ? 96 : 78;
        return <>
          <text x={nx} y={namePt ? 79 : statusText ? 75 : 84} fontFamily={F.sans} fontWeight={namePt ? 700 : 600} fontSize={namePt ?? 16.5} fill={c.name}>{name}</text>
          {herz && <HerzEmoji x={nx + textBreite(name, 16.5, 600) + 12} y={69.5} s={15} />}
          {statusText && <text x={nx} y={namePt ? 99 : 92} fontFamily={F.sans} fontWeight={400} fontSize={namePt ? 16 : 12.5} fill={c.sub}>{statusText}</text>}
        </>;
      })()}
      {!namePt && Ico.video(318, 80, c.ico)}
      {!namePt && Ico.telefon(360, 80, c.ico)}
      {/* Eingabeleiste */}
      <rect x={0} y={ly} width={390} height={H - ly} fill={c.leiste} />
      <rect x={0} y={ly} width={390} height={0.5} fill={c.linie} />
      {Ico.plus(22, ly + em, c.ico)}
      <rect x={42} y={ly + 8} width={238} height={eh} rx={eh / 2} fill={c.feld} stroke={c.feldRand} strokeWidth={0.8} />
      {eingabe && <text x={56} y={ly + em + eg * 0.345} fontFamily={F.sans} fontSize={eg} fill={c.text}>{eingabe}</text>}
      {cursor && <rect x={56 + textBreite(eingabe, eg) * (gross ? 0.965 : 1) + 1} y={ly + em - eg * 0.625} width={gross ? 2.6 : 2} height={eg * 1.25} rx={1} fill={hell ? '#25D366' : '#00A884'} />}
      {(!gross || !eingabe) && Ico.sticker(264, ly + em, c.sub)}
      {Ico.kamera(314, ly + em, c.ico)}
      {Ico.mikro(358, ly + em, c.ico)}
      {tastatur && <IosTastatur y={H - TASTATUR_H} hell={hell} vorschlaege={vorschlaege} vorschlagPt={gross ? 24 : 16} />}
      <HomeLeiste y={H - 13} hell={hell} />
    </svg>
  );
};

// =====================================================================================================
// TIKTOK: Video im Vollbild (offen 0) oder Kommentarfenster offen (offen 1, Video schrumpft nach oben).
// video(bw, bh) zeichnet den Videoinhalt in eine Fläche bw x bh Pixel.
// =====================================================================================================

// =====================================================================================================
// EIGENER KANAL (20.12.2026): echtes Profilbild von @haltdeinefresse.psyche als Zeichnung und der TikTok-Folgen-Knopf
// mit der echten Animation (rotes Plus, Druck, wird weiß mit rotem Haken, schrumpft und verschwindet).
// Beides in iOS-Punkten, (cx, cy) Mitte. Folgen-Knopf: t = Sekunden seit dem Tippen, undefined = noch nicht getippt.
// =====================================================================================================
export const KANAL = {name: 'haltdeinefresse.psyche', titel: 'Halt deine Fresse| Psychologie'};
export const TT_ROT = '#FE2C55';
export const KanalAvatar: React.FC<{cx: number; cy: number; r: number}> = ({cx, cy, r}) => {
  const id = useUid('kav');
  const strahlen = Array.from({length: 12}, (_, i) => (i * Math.PI) / 6);
  const sy = -0.42 * r, fr = 0.2 * r;
  return (
    <g transform={`translate(${n1(cx)} ${n1(cy)})`}>
      <defs>
        <radialGradient id={id + 'g'} cx="50%" cy="38%" r="65%"><stop offset="0%" stopColor="#2E2722" /><stop offset="100%" stopColor="#111010" /></radialGradient>
        <clipPath id={id + 'c'}><circle cx={0} cy={0} r={r} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <circle cx={0} cy={0} r={r} fill={`url(#${id}g)`} />
        {strahlen.map((a, i) => (
          <line key={i} x1={n1(Math.cos(a) * fr * 1.5)} y1={n1(sy + Math.sin(a) * fr * 1.5)} x2={n1(Math.cos(a) * fr * 1.9)} y2={n1(sy + Math.sin(a) * fr * 1.9)} stroke="#D9A84E" strokeWidth={n1(r * 0.03)} strokeLinecap="round" />
        ))}
        <circle cx={0} cy={n1(sy)} r={n1(fr * 1.28)} fill="none" stroke="#D9A84E" strokeWidth={n1(r * 0.008)} opacity={0.7} />
        <circle cx={0} cy={n1(sy)} r={n1(fr)} fill="#23201D" stroke="#F3EEE4" strokeWidth={n1(r * 0.03)} />
        {[-1, 1].map((sx) => <path key={sx} d={`M ${n1(sx * fr * 0.55 - fr * 0.2)} ${n1(sy - fr * 0.12)} Q ${n1(sx * fr * 0.55)} ${n1(sy - fr * 0.42)} ${n1(sx * fr * 0.55 + fr * 0.2)} ${n1(sy - fr * 0.12)}`} fill="none" stroke="#F3EEE4" strokeWidth={n1(r * 0.022)} strokeLinecap="round" />)}
        <line x1={n1(-fr * 0.62)} y1={n1(sy + fr * 0.38)} x2={n1(fr * 0.62)} y2={n1(sy + fr * 0.38)} stroke="#D9473A" strokeWidth={n1(r * 0.04)} strokeLinecap="round" />
        {Array.from({length: 9}, (_, i) => <line key={i} x1={n1(-fr * 0.5 + i * fr * 0.125)} y1={n1(sy + fr * 0.28)} x2={n1(-fr * 0.5 + i * fr * 0.125)} y2={n1(sy + fr * 0.48)} stroke="#D9473A" strokeWidth={n1(r * 0.012)} />)}
        <text x={0} y={n1(0.2 * r)} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={n1(0.25 * r)} letterSpacing={n1(-0.008 * r)} fill="#F3EEE4">HALT DEINE</text>
        <text x={0} y={n1(0.5 * r)} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={n1(0.3 * r)} letterSpacing={n1(-0.008 * r)} fill="#D9473A">FRESSE</text>
      </g>
    </g>
  );
};
const rgbMix = (a: string, b: string, u: number) => {
  const h = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * cl(u))).join(',')})`;
};
// Zeitplan des Knopfs in Sekunden ab dem Tippen
export const FOLGEN_ZEIT = {druck: 0.1, wechsel: 0.28, weg: 1.0, ende: 1.25};
export const FolgenKnopf: React.FC<{cx: number; cy: number; t?: number; r?: number}> = ({cx, cy, t, r = 9}) => {
  const Z = FOLGEN_ZEIT;
  const tt = t === undefined ? -1 : t;
  if (tt >= Z.ende) return null;
  let s = 1;
  if (tt >= 0 && tt < Z.druck) s = 1 - 0.14 * Math.sin((Math.PI * tt) / Z.druck);
  const u = tt < 0 ? 0 : cl((tt - 0.05) / (Z.wechsel - 0.05));
  if (tt >= Z.wechsel) s = 1 + 0.18 * (1 - feder(tt - Z.wechsel, 8, 22)) * Math.exp(-3 * (tt - Z.wechsel));
  let o = 1;
  if (tt >= Z.weg) { const v = cl((tt - Z.weg) / (Z.ende - Z.weg)); const e = v * v * (3 - 2 * v); s *= 1 - e; o = 1 - e; }
  const haken = cl((u - 0.35) / 0.65);
  const L = 12.6;
  const k = r / 9;
  return (
    <g transform={`translate(${n1(cx)} ${n1(cy)}) scale(${n1(Math.max(0.001, s * k))})`} opacity={n1(o)}>
      <circle cx={0} cy={0} r={9} fill={rgbMix(TT_ROT, '#FFFFFF', u)} />
      <g transform={`rotate(${n1(90 * u)})`} opacity={n1(cl(1 - u * 1.6))}>
        <path d="M -4.6 0 L 4.6 0 M 0 -4.6 L 0 4.6" stroke="#FFFFFF" strokeWidth={2.1} strokeLinecap="round" />
      </g>
      {haken > 0 && <path d="M -4.2 0.2 L -1.3 3.1 L 4.4 -2.9" fill="none" stroke={TT_ROT} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={n1(L * (1 - haken))} />}
    </g>
  );
};

export type TtKommentar = {name: string; avatar: AvatarArt; text: string; zeit: string; likes: number};
export const TT_KOMMENTARE: TtKommentar[] = [
  {name: 'lena.mnh', avatar: 'lena', text: '6', zeit: 'vor 2 Min.', likes: 214},
  {name: 'tom_k', avatar: 'tom', text: '9', zeit: 'vor 5 Min.', likes: 87},
  {name: 'aylin.y', avatar: 'aylin', text: '12', zeit: 'vor 9 Min.', likes: 41},
];
const TT_PT = {videoOffen: 0.33, sheetR: 12, titel: 46, zeile: 96, feldH: 40};
const ttVo = (tastatur: boolean) => (tastatur ? 0.235 : TT_PT.videoOffen);
const ttSheetY = (H: number, offen: number, tastatur = false) => H - (H * (1 - ttVo(tastatur))) * offen;
// Eingabefeld "Kommentar hinzufügen …" in Pixeln, relativ zur Ecke des TikTok-Bilds (für den Rotkreis)
// Getippter Text im Feld: 24 pt (bei 761 px Displaybreite 47 px), mehrzeilig, Feld wächst nach oben
const TT_EIN = {pt: 24, zeile: 30, breite: 236};
const ttFeldH = (eingabe: string) => (eingabe ? Math.max(TT_PT.feldH, umbruch(eingabe, TT_EIN.pt, TT_EIN.breite).length * TT_EIN.zeile + 14) : TT_PT.feldH);
export const tiktokFeldBox = (w: number, h: number, offen = 1, tastatur: boolean | number = false, eingabe = ''): Box => {
  const k = w / 390;
  const H = h / k;
  const fh = ttFeldH(eingabe);
  // tastatur als Zahl 0..1 (Cutter, 21.12.2026): Tastatur fährt hoch, das Feld reitet auf ihrer Oberkante
  if (typeof tastatur === 'number' && tastatur > 0 && tastatur < 1) {
    const zu = ttSheetY(H, offen) + H * (1 - TT_PT.videoOffen) - 34 - 12;
    const oben = H - TASTATUR_H + (1 - tastatur) * (TASTATUR_H + 40);
    const unten = Math.min(zu, oben - 10);
    return {x: 58 * k, y: (unten - fh) * k, w: 318 * k, h: fh * k};
  }
  const tb = typeof tastatur === 'number' ? tastatur >= 1 : tastatur;
  const unten = tb ? ttSheetY(H, offen, true) - ttSheetY(H, 1, true) + H - TASTATUR_H - 10 : ttSheetY(H, offen) + H * (1 - TT_PT.videoOffen) - 34 - 12;
  return {x: 58 * k, y: (unten - fh) * k, w: 318 * k, h: fh * k};
};
// Anteil des Videos bei offenem Fenster, mit Tastatur als Zahl 0..1 stufenlos
const ttVoP = (p: number) => TT_PT.videoOffen + (0.235 - TT_PT.videoOffen) * p;
export const tiktokVideoBox = (w: number, h: number, offen: number, tastatur: boolean | number = false): Box => {
  const k = w / 390;
  const H = h / k;
  const p = typeof tastatur === 'number' ? cl(tastatur) : tastatur ? 1 : 0;
  const vh = Math.max(H * ttVoP(p), H - H * (1 - ttVoP(p)) * offen);
  // Video füllt die ganze Breite (Abnahme 3, Punkt 18); video() schneidet selbst zu (cover)
  return {x: 0, y: 0, w: 390 * k, h: vh * k};
};
export const TikTokKommentare: React.FC<{
  w: number; h: number; offen?: number; video?: (bw: number, bh: number) => React.ReactNode;
  kommentare?: TtKommentar[]; anzahl?: string; cursor?: boolean; kanal?: string; beschreibung?: string; uhr?: string; insel?: boolean; tastatur?: boolean;
  eigen?: boolean; folgen?: number;
  /** getippter Text im Eingabefeld (24 pt, mehrzeilig); cursor steht dann am Textende */
  eingabe?: string;
  /** Oberfläche dunkel (Kommentarfenster und Tastatur) */
  thema?: 'hell' | 'dunkel';
  /** Wortvorschläge der Tastatur (dann 24 pt) und angetippter Vorschlag */
  vorschlaege?: string[]; tipp?: number; tippP?: number;
  /** Tastatur stufenlos 0..1 (überschreibt tastatur): Fenster und Feld rücken mit, die Tastatur fährt von unten ein */
  tastaturP?: number;
}> = ({w, h, offen = 1, tastatur: tastaturB = false, tastaturP, eigen = false, folgen, eingabe = '', thema = 'hell', vorschlaege, tipp, tippP, video, kommentare = TT_KOMMENTARE, anzahl = '3 Kommentare', cursor = false, kanal = 'geschichtenzumdenken', beschreibung = 'Das war schon immer so.', uhr = '21:52', insel = true}) => {
  const k = w / 390;
  const H = h / k;
  const tp = tastaturP !== undefined ? cl(tastaturP) : tastaturB ? 1 : 0;
  const tastatur = tp > 0;
  const vb = tiktokVideoBox(w, h, offen, tp);
  const sy = H - H * (1 - ttVoP(tp)) * offen;
  const zeileH = TT_PT.zeile + (74 - TT_PT.zeile) * tp;
  const ty = [14 - 2 * tp, 46 - 6 * tp, 70 - 10 * tp];
  const ui = 1 - cl(offen * 3);
  const sheetH = H * (1 - ttVoP(tp));
  const fb = tiktokFeldBox(w, h, offen, tastaturP !== undefined ? tp : tastaturB, eingabe);
  const hellT = thema === 'hell';
  const tc = hellT ? {grund: '#FFFFFF', text: '#161823', grau: '#8A8B91', feld: '#F1F1F2', linie: '#E3E3E4'} : {grund: '#1C1C1E', text: '#FFFFFF', grau: '#8A8B91', feld: '#2C2C2E', linie: '#2F2F33'};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', background: '#000000'}}>
      <div style={{position: 'absolute', left: vb.x, top: vb.y, width: vb.w, height: vb.h, overflow: 'hidden'}}>{video?.(vb.w, vb.h)}</div>
      <svg width={w} height={h} viewBox={`0 0 390 ${n1(H)}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <StatusLeiste uhr={uhr} hell={false} insel={insel} />
        {/* Vollbild-Oberfläche: oben Reiter, rechts Leiste, unten Kanal und Navigation */}
        {ui > 0 && <g opacity={ui}>
          <text x={150} y={78} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={16} fill="#FFFFFF" opacity={0.65}>Folge ich</text>
          <text x={240} y={78} textAnchor="middle" fontFamily={F.sans} fontWeight={700} fontSize={16} fill="#FFFFFF">Für dich</text>
          <rect x={226} y={86} width={28} height={2.5} rx={1.2} fill="#FFFFFF" />
          <g fill="none" stroke="#FFFFFF" strokeWidth={2.2}><circle cx={358} cy={73} r={7.5} /><path d="M 363.5 78.5 L 369 84" strokeLinecap="round" /></g>
          <g transform={`translate(358 ${H - 330})`}>
            <circle cx={0} cy={0} r={22} fill="#D9D9D9" stroke="#FFFFFF" strokeWidth={1.5} />
            {eigen ? <KanalAvatar cx={0} cy={0} r={21} /> : <Avatar art="ich" cx={0} cy={0} r={21} />}
            {eigen ? <FolgenKnopf cx={0} cy={22} t={folgen} /> : <><circle cx={0} cy={22} r={9} fill="#FE2C55" />{Ico.plus(0, 22, '#FFFFFF')}</>}
            {[['herz', '12,4K', 68], ['blase', '2.318', 126], ['merken', '1.902', 184], ['teilen', '856', 242]].map(([art, z, dy]) => (
              <g key={art as string} transform={`translate(0 ${eigen ? 62 + (Number(dy) - 68) * 0.86 : dy})`}>
                {art === 'herz' && <path d="M 0 11 C -18 0 -17 -13 -8.5 -13.6 C -4.3 -14 -1.4 -11.6 0 -8.8 C 1.4 -11.6 4.3 -14 8.5 -13.6 C 17 -13 18 0 0 11 Z" fill="#FFFFFF" />}
                {art === 'blase' && <path d="M 0 -13 C 10 -13 16 -7 16 0 C 16 7 10 13 0 13 C -3 13 -6 12.4 -8.2 11.3 L -14 13 L -12 7.6 C -14.6 5.4 -16 2.8 -16 0 C -16 -7 -10 -13 0 -13 Z" fill="#FFFFFF" />}
                {art === 'merken' && <path d="M -10 -14 L 10 -14 L 10 14 L 0 6 L -10 14 Z" fill="#FFFFFF" strokeLinejoin="round" />}
                {art === 'teilen' && <path d="M 2 -14 L 16 -1 L 2 11 L 2 4 C -8 4 -13 8 -16 13 C -15 1 -9 -6 2 -7 Z" fill="#FFFFFF" />}
                <text x={0} y={30} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={12} fill="#FFFFFF">{z as string}</text>
              </g>
            ))}
          </g>
          <text x={14} y={H - 128} fontFamily={F.sans} fontWeight={700} fontSize={16} fill="#FFFFFF">{kanal}</text>
          <text x={14} y={H - 106} fontFamily={F.sans} fontWeight={400} fontSize={14.5} fill="#FFFFFF">{beschreibung}</text>
          <rect x={0} y={H - 83} width={390} height={83} fill="#000000" />
          {['Start', 'Freunde', '', 'Postfach', 'Profil'].map((t, i) => (
            <text key={i} x={39 + i * 78} y={H - 42} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={10.5} fill="#FFFFFF" opacity={i === 0 ? 1 : 0.7}>{t}</text>
          ))}
          <g transform={`translate(195 ${H - 58})`}>
            <rect x={-22} y={-14} width={44} height={29} rx={8} fill="#25F4EE" transform="translate(-3 0)" />
            <rect x={-22} y={-14} width={44} height={29} rx={8} fill="#FE2C55" transform="translate(3 0)" />
            <rect x={-19} y={-14} width={38} height={29} rx={7} fill="#FFFFFF" />
            {Ico.plus(0, 0.5, '#000000')}
          </g>
          <HomeLeiste y={H - 13} hell={false} />
        </g>}
        {/* Kommentarfenster */}
        {offen > 0 && <g transform={`translate(0 ${n1(sy)})`}>
          <path d={`M 0 ${TT_PT.sheetR} Q 0 0 ${TT_PT.sheetR} 0 L ${390 - TT_PT.sheetR} 0 Q 390 0 390 ${TT_PT.sheetR} L 390 ${sheetH + 40} L 0 ${sheetH + 40} Z`} fill={tc.grund} />
          <text x={195} y={29} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={14} fill={tc.text}>{anzahl}</text>
          <path d="M 356 18 L 368 30 M 368 18 L 356 30" stroke={tc.text} strokeWidth={1.8} strokeLinecap="round" />
          {kommentare.map((c, i) => {
            const y = TT_PT.titel + 8 + i * zeileH;
            return (
              <g key={i}>
                <Avatar art={c.avatar} cx={32} cy={y + 18} r={18} />
                <text x={60} y={y + ty[0]} fontFamily={F.sans} fontWeight={600} fontSize={13} fill="#8A8B91">{c.name}</text>
                <text x={60} y={y + ty[1]} fontFamily={F.sans} fontWeight={700} fontSize={textBreite(c.text, 28, 700) <= 285 ? 28 : 24} fill={tc.text}>{c.text}</text>
                <text x={60} y={y + ty[2]} fontFamily={F.sans} fontWeight={400} fontSize={12.5} fill="#8A8B91">{c.zeit}</text>
                <text x={60 + textBreite(c.zeit, 12.5) + 18} y={y + ty[2]} fontFamily={F.sans} fontWeight={600} fontSize={12.5} fill="#8A8B91">Antworten</text>
                {Ico.herz(362, y + 24, '#8A8B91', 1)}
                <text x={362} y={y + 46} textAnchor="middle" fontFamily={F.sans} fontWeight={400} fontSize={11.5} fill="#8A8B91">{c.likes}</text>
              </g>
            );
          })}
          {/* Eingabe: eigenes Profilbild, Feld, @ und Smiley */}
          {(() => {
            const fy = fb.y / k - sy;
            const fh = fb.h / k;
            const zeilen = eingabe ? umbruch(eingabe, TT_EIN.pt, TT_EIN.breite) : [];
            const letzte = zeilen.length ? textBreite(zeilen[zeilen.length - 1], TT_EIN.pt) : 0;
            return <g>
              <rect x={0} y={fy - 12} width={390} height={H} fill={tc.grund} />
              <rect x={0} y={fy - 12} width={390} height={0.6} fill={tc.linie} />
              <Avatar art="ich" cx={32} cy={fy + fh - TT_PT.feldH / 2} r={16} />
              <rect x={58} y={fy} width={318} height={fh} rx={Math.min(fh / 2, 20)} fill={tc.feld} />
              {zeilen.map((z, zi) => <text key={zi} x={72} y={fy + 7 + TT_EIN.pt * 0.9 + zi * TT_EIN.zeile} fontFamily={F.sans} fontWeight={400} fontSize={TT_EIN.pt} fill={tc.text}>{z}</text>)}
              {!eingabe && <text x={78} y={fy + 25.5} fontFamily={F.sans} fontWeight={400} fontSize={15} fill={tc.grau}>Kommentar hinzufügen {'\u2026'}</text>}
              {cursor && (eingabe
                ? <rect x={72 + letzte + (zeilen.length > 1 ? 6 : 4)} y={fy + 9 + (zeilen.length - 1) * TT_EIN.zeile} width={2.4} height={27} rx={1.2} fill="#FE2C55" />
                : <rect x={73} y={fy + 10} width={2} height={20} rx={1} fill="#FE2C55" />)}
              {eingabe ? <g transform={`translate(357 ${fy + fh - 20})`}>
                <circle cx={0} cy={0} r={15} fill="#FE2C55" />
                <path d="M 0 7 L 0 -7 M -6 -1 L 0 -7 L 6 -1" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
              </g> : <>
                <text x={330} y={fy + 26} textAnchor="middle" fontFamily={F.sans} fontWeight={500} fontSize={19} fill={tc.text}>@</text>
                <g fill="none" stroke={tc.text} strokeWidth={1.7} strokeLinecap="round"><circle cx={357} cy={fy + 20} r={9} /><path d={`M 352.5 ${fy + 22.5} Q 357 ${fy + 27} 361.5 ${fy + 22.5}`} /></g>
                <circle cx={354} cy={fy + 17.5} r={1.2} fill={tc.text} /><circle cx={360} cy={fy + 17.5} r={1.2} fill={tc.text} />
              </>}
              {!tastatur && <HomeLeiste y={H - sy - 13} hell={hellT} />}
            </g>;
          })()}
        </g>}
        {tastatur && offen > 0 && <g transform={`translate(0 ${n1((1 - cl(offen)) * TASTATUR_H + (1 - tp) * (TASTATUR_H + 40))})`}><IosTastatur y={H - TASTATUR_H} hell={hellT} vorschlaege={vorschlaege} vorschlagPt={vorschlaege ? 24 : 16} tipp={tipp} tippP={tippP} /><HomeLeiste y={H - 13} hell={hellT} /></g>}
      </svg>
    </div>
  );
};

// =====================================================================================================
// APP-UMSCHALTER (iOS): Karten-Karussell, über jeder Karte App-Zeichen und Name.
// pos = Index der Karte in der Mitte (Kommawert beim Wischen), oeffnen 0..1 = die Karte bei round(pos) wächst ins Vollbild.
// inhalt(bw, bh) zeichnet die App in Kartengröße.
// =====================================================================================================
export type Karte = {app: AppName; name: string; inhalt: (bw: number, bh: number) => React.ReactNode};
export const AppUmschalter: React.FC<{w: number; h: number; karten: Karte[]; pos: number; oeffnen?: number; uhr?: string}> = ({w, h, karten, pos, oeffnen = 0, uhr = '21:52'}) => {
  const k = w / 390;
  const H = h / k;
  const kw = 390 * 0.64, kh = H * 0.64;
  const wahl = Math.round(pos);
  const o = cl(oeffnen);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', background: '#26272B'}}>
      {karten.map((c, i) => {
        const d = i - pos;
        const gewaehlt = i === wahl;
        const sk = 1 + (gewaehlt ? o * (1 / 0.64 - 1) : 0);
        const cx = 195 + d * kw * 0.86 * (gewaehlt ? 1 - o : 1 + o * 0.6);
        const cy = H * 0.5 + (gewaehlt ? 0 : 0);
        const bw = kw * sk, bh = kh * sk;
        const r = 38 * (1 - (gewaehlt ? o : 0) * 0.15);
        const zO = 1 - (gewaehlt ? o : 0);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: (cx - bw / 2) * k, top: (cy - bh / 2) * k, width: bw * k, height: bh * k, borderRadius: r * k, overflow: 'hidden', zIndex: gewaehlt ? 3 : 2 + Math.round(-Math.abs(d))}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `scale(${(bw / 390)})`, transformOrigin: '0 0'}}>{c.inhalt(w, h)}</div>
            </div>
            <svg width={w} height={h} viewBox={`0 0 390 ${n1(H)}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: zO, zIndex: 5}}>
              <AppZeichen app={c.app} x={cx - kw / 2 + 15} y={cy - kh / 2 - 26} size={30} />
              <text x={cx - kw / 2 + 38} y={cy - kh / 2 - 21} fontFamily={F.sans} fontWeight={600} fontSize={14} fill="#FFFFFF">{c.name}</text>
            </svg>
          </React.Fragment>
        );
      })}
      <svg width={w} height={h} viewBox={`0 0 390 ${n1(H)}`} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - o, zIndex: 6}}>
        <StatusLeiste uhr={uhr} hell={false} />
      </svg>
    </div>
  );
};
