import React from 'react';
import {Img, staticFile} from 'remotion';
import {getStroke} from 'perfect-freehand';
import {getLength, getPointAtLength} from '@remotion/paths';
import {interpolate as flubber} from 'flubber';
import {noise2D} from '@remotion/noise';
import {C} from '../theme';
import {ARMS, FACES, Arm, Face} from './Kit';

// "Zeichner"-Baukasten (16.12.2026). Fremdpakete fest gepinnt, ohne Installationsskripte installiert:
//   perfect-freehand 1.2.3 (MIT): Tuschestrich mit Druck, dick in der Mitte, spitz an den Enden
//   flubber 0.4.2 (MIT): weiche Verwandlung einer Form in eine andere (Handy -> Haus)
//   simple-icons 16.41.0 (CC0): echte App-Zeichen und Markenfarben; Marken bleiben geschützt, nur als Bild im Video nutzen
//   Fluent Emoji 3D (MIT, public/assets/fluent3d, siehe SOURCE.txt): einzelne Gegenstände als Sticker
// Außerdem installiert, aber ohne eigenen Baustein: @remotion/lottie + lottie-web (fertige Animationen aus .json, Lizenz der Datei prüfen),
// @remotion/three + three + @react-three/fiber + @react-three/postprocessing (2,5D-Szenen mit Tiefenunschärfe und Lichtschein).

// ---------- Tusche: SVG-Pfad -> gefüllte Strichform wie mit Pinselstift ----------
const outline = (pts: number[][]) => {
  if (pts.length < 2) return '';
  const out: (string | number)[] = ['M', pts[0][0], pts[0][1], 'Q'];
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    out.push(x0.toFixed(1), y0.toFixed(1), ((x0 + x1) / 2).toFixed(1), ((y0 + y1) / 2).toFixed(1));
  }
  out.push('Z');
  return out.join(' ');
};
const SAMPLES = new Map<string, number[][]>();
// Punkte entlang des Pfads, mit "Druck": an den Enden leicht, in der Mitte voll, dazu ruhige Schwankung wie bei einer Hand
const sample = (d: string, seed: string) => {
  const key = d + seed;
  const hit = SAMPLES.get(key);
  if (hit) return hit;
  const L = getLength(d);
  const n = Math.max(3, Math.ceil(L / 5));
  const pts: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p = getPointAtLength(d, u * L);
    if (!p) continue;
    const press = 0.35 + 0.55 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 0.6) + 0.1 * noise2D(seed, u * 3, 0);
    pts.push([p.x, p.y, Math.max(0.15, Math.min(1, press))]);
  }
  SAMPLES.set(key, pts);
  return pts;
};
const subpaths = (d: string) => d.split(/(?=[Mm])/).map((s) => s.trim()).filter((s) => s.length > 2);

// Ein oder mehrere Teilpfade als Tuschestrich. p = 0..1 zeichnet sich selbst (Teilpfade nacheinander).
// wobble: Linie zittert leicht auf Zweierschritten wie beim Linien-Boil (Frame übergeben).
export const Ink: React.FC<{d: string; size?: number; color?: string; p?: number; seed?: string; f?: number; wobble?: number}> =
  ({d, size = 10, color = C.white, p = 1, seed = 'ink', f = 0, wobble = 0}) => {
    const parts = subpaths(d);
    const lens = parts.map((s) => getLength(s));
    const total = lens.reduce((a, b) => a + b, 0) || 1;
    let left = p * total;
    const tick = Math.floor(f / 2);
    return (
      <g fill={color}>
        {parts.map((s, k) => {
          if (left <= 0) return null;
          const frac = Math.min(1, left / lens[k]);
          left -= lens[k];
          let pts = sample(s, seed + k);
          if (frac < 1) pts = pts.slice(0, Math.max(2, Math.ceil(pts.length * frac)));
          if (wobble) pts = pts.map(([x, y, q], i) => [x + noise2D(seed + 'wx' + k, i * 0.07, tick) * wobble, y + noise2D(seed + 'wy' + k, tick, i * 0.07) * wobble, q]);
          const st = getStroke(pts, {size, thinning: 0.45, smoothing: 0.55, streamline: 0.3, simulatePressure: false,
            start: {taper: size * 0.5, cap: true}, end: {taper: frac < 1 ? 0 : size * 0.9, cap: true}, last: frac >= 1});
          return <path key={k} d={outline(st)} />;
        })}
      </g>
    );
  };

// Strichfigur mit Tusche statt gleich dicker Linie. Gleiche Haltungen und Gesichter wie Fig in Kit.tsx, Füße bei (x, y).
// Kopf beginnt und endet am Hals, dort verdeckt der Körper die Strichenden
const HEAD = 'M 100 102 C 77 102, 58 83, 58 60 C 58 37, 77 18, 100 18 C 123 18, 142 37, 142 60 C 142 83, 123 102, 101 102';
export const InkFig: React.FC<{x: number; y: number; s?: number; color?: string; arm?: Arm; face?: Face; flip?: boolean; o?: number; step?: number; sit?: boolean; p?: number; f?: number; seed?: string}> =
  ({x, y, s = 1, color = C.white, arm = 'down', face = 'none', flip, o = 1, step, sit, p = 1, f = 0, seed = 'fig'}) => {
    const k = step === undefined ? 0 : Math.sin(step) * 24;
    const legs = sit ? 'M100 260 L165 262 L165 385 M100 260 L150 280 L150 385' : `M100 260 L${62 + k} 385 M100 260 L${138 - k} 385`;
    const body = `${HEAD} M100 102 L100 260 ${legs} ${ARMS[arm]}`;
    return (
      <svg style={{position: 'absolute', left: x - 100 * s, top: y - 400 * s, overflow: 'visible', opacity: o, transform: `scaleX(${flip ? -1 : 1})`}}
        width={200 * s} height={400 * s} viewBox="0 0 200 400">
        <Ink d={body} size={12} color={color} p={p} seed={seed} f={f} wobble={0.8} />
        {(arm === 'phone' || arm === 'phone2' || arm === 'tap') && p >= 1 && <rect x={arm === 'tap' ? 160 : 140} y={arm === 'tap' ? 96 : arm === 'phone2' ? 44 : 34} width={36} height={60} rx={7}
          fill={C.bg} stroke={color} strokeWidth={6} transform={arm === 'tap' ? 'rotate(20 178 126)' : undefined} />}
        {face !== 'none' && p >= 1 && (face === 'closed'
          ? <Ink d="M78 54 Q86 60 94 54 M106 54 Q114 60 122 54" size={7} color={color} seed={seed + 'e'} />
          : <><circle cx={86} cy={54} r={face === 'scared' ? 6 : 4.5} fill={color} /><circle cx={114} cy={54} r={face === 'scared' ? 6 : 4.5} fill={color} /></>)}
        {face !== 'none' && face !== 'closed' && p >= 1 && <Ink d={FACES[face].replace(/ Z$/, '')} size={7} color={color} seed={seed + 'm'} />}
      </svg>
    );
  };

// ---------- Formwandlung (flubber): from -> to bei t = 0..1 ----------
const MORPHS = new Map<string, (t: number) => string>();
export const morphPath = (from: string, to: string, t: number) => {
  const key = from + '|' + to;
  let fn = MORPHS.get(key);
  if (!fn) { fn = flubber(from, to, {maxSegmentLength: 6}); MORPHS.set(key, fn); }
  return fn(Math.max(0, Math.min(1, t)));
};

// ---------- Echtes App-Zeichen (simple-icons): import {siWhatsapp} from 'simple-icons' und als icon übergeben ----------
export const Brand: React.FC<{icon: {path: string; hex: string; title: string}; x: number; y: number; size?: number; tile?: boolean; o?: number}> =
  ({icon, x, y, size = 120, tile = true, o = 1}) => (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o, borderRadius: size * 0.23,
      background: tile ? `#${icon.hex}` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: tile ? '0 10px 30px rgba(0,0,0,0.45)' : 'none'}}>
      <svg width={size * (tile ? 0.6 : 1)} height={size * (tile ? 0.6 : 1)} viewBox="0 0 24 24"><path d={icon.path} fill={tile ? '#FFFFFF' : `#${icon.hex}`} /></svg>
    </div>
  );

// ---------- 3D-Gegenstand als Sticker mit weißem Rand, damit er in die gezeichnete Welt passt ----------
// name = Dateiname ohne .png aus public/assets/fluent3d (z. B. 'mobile_phone', 'birthday_cake', 'cigarette')
export const Prop3D: React.FC<{name: string; x: number; y: number; size?: number; rot?: number; o?: number; sticker?: boolean; float?: number; lt?: number}> =
  ({name, x, y, size = 220, rot = 0, o = 1, sticker = true, float = 1, lt = 0}) => {
    const b = Math.max(3, size / 45);
    const edge = sticker ? [[b, 0], [-b, 0], [0, b], [0, -b]].map(([dx, dy]) => `drop-shadow(${dx}px ${dy}px 0 ${C.white})`).join(' ') : '';
    return (
      <Img src={staticFile(`assets/fluent3d/${name}.png`)} style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + Math.sin(lt * 1.6) * 8 * float, width: size, height: size,
        opacity: o, transform: `rotate(${rot + Math.sin(lt * 1.1) * 2 * float}deg)`, filter: `${edge} drop-shadow(0 18px 24px rgba(0,0,0,0.55))`}} />
    );
  };
