// Virtuelle Kamera für Paket 33 (Cutter, 19.12.2026), nach ci/CI.md "Tusche auf Papier":
// weiche Federkurven, Zoom-Übergänge, Kamera-Schlag als eigene Funktion,
// Bewegungsunschärfe (@remotion/motion-blur) nur, solange sich die Kamera schnell bewegt.
//
// Kamera-Lage: Weltpunkt (cx, cy) liegt in der Bildmitte (540, 960), z = Zoom, r = Neigung in Grad.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';

export type Pt = [number, number];
export type Kam = {cx: number; cy: number; z: number; r?: number};
export const MITTE: Pt = [540, 960];
export const RUHE: Kam = {cx: 540, cy: 960, z: 1};

// ---------- Kurven ----------
export const cl = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const mixP = (a: Pt, b: Pt, u: number): Pt => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
// Zoom immer logarithmisch mischen, sonst wirkt die Fahrt am Ende zäh
export const mixZ = (a: number, b: number, u: number) => a * Math.pow(b / a, u);
// Ease in out (kubisch), ease in, ease out, alle 0..1
export const io = (u: number) => { const x = cl(u); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const ein = (u: number) => { const x = cl(u); return x * x * x; };
export const aus = (u: number) => { const x = cl(u); return 1 - Math.pow(1 - x, 3); };
// sanfter (quintisch) für lange Pushes, Start und Ende ohne Ruck
export const sanft = (u: number) => { const x = cl(u); return x * x * x * (x * (x * 6 - 15) + 10); };
// Fortschritt zwischen a und b (Sekunden) mit Kurve
export const seg = (t: number, a: number, b: number, k: (u: number) => number = io) => k((t - a) / (b - a));
// Kritisch gedämpfte Feder 0 -> 1 ohne Überschwingen (weiche Kamerafahrt)
export const federWeich = (sek: number, w = 11) => (sek <= 0 ? 0 : 1 - (1 + w * sek) * Math.exp(-w * sek));
// Feder mit kleinem Überschwingen (Spitze schwingt, Blase pendelt)
export const federSchwing = (sek: number, d = 7, f = 13) => (sek <= 0 ? 0 : 1 - Math.exp(-d * sek) * (Math.cos(f * sek) + (d / f) * Math.sin(f * sek)));

// ---------- Kamera-Schlag ----------
// 4 Frames hoch auf 1 + staerke, dann gedämpft zurück. Rückgabe: Zoomfaktor (1 = kein Schlag).
export const schlag = (t: number, t0: number, staerke = 0.12) => {
  const u = t - t0;
  if (u <= 0) return 1;
  const hoch = 4 / 30;
  if (u < hoch) return 1 + staerke * aus(u / hoch);
  const v = u - hoch;
  return 1 + staerke * Math.exp(-9 * v) * Math.cos(11 * v);
};

// ---------- Geometrie ----------
// Kamera, die Weltpunkt p bei Zoom z an die Bildstelle ps legt
export const umPunkt = (p: Pt, ps: Pt, z: number, r = 0): Kam => ({cx: p[0] - (ps[0] - MITTE[0]) / z, cy: p[1] - (ps[1] - MITTE[1]) / z, z, r});
// Weltpunkt -> Bildpunkt (ohne Neigung)
export const insBild = (k: Kam, p: Pt): Pt => [MITTE[0] + (p[0] - k.cx) * k.z, MITTE[1] + (p[1] - k.cy) * k.z];
export const transform = (k: Kam) => `translate(${MITTE[0]}px, ${MITTE[1]}px) rotate(${k.r ?? 0}deg) scale(${k.z}) translate(${-k.cx}px, ${-k.cy}px)`;
// Zusätzlicher Zoom um einen Bildpunkt (für Schläge und Pushes über eine bestehende Kamera)
export const zoomUm = (k: Kam, ps: Pt, f: number): Kam => {
  const p: Pt = [k.cx + (ps[0] - MITTE[0]) / k.z, k.cy + (ps[1] - MITTE[1]) / k.z];
  return umPunkt(p, ps, k.z * f, k.r);
};

// Welt unter der Kamera. Die Welt ist 1080 x 1920 groß, darf aber beliebig darüber hinaus zeichnen.
export const Kamera: React.FC<{k: Kam; children: React.ReactNode; hg?: string}> = ({k, children, hg}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: hg}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: transform(k)}}>{children}</div>
  </AbsoluteFill>
);

// Bewegungsunschärfe nur, wenn an: sonst wird das Bild genau einmal gezeichnet (stehende Bilder bleiben scharf).
export const Unschaerfe: React.FC<{an: boolean; children: React.ReactNode; samples?: number}> = ({an, children, samples = 8}) =>
  an ? <CameraMotionBlur shutterAngle={180} samples={samples}>{children}</CameraMotionBlur> : <>{children}</>;

// Langsame Drift über die Gesamtlänge (eine Periode = ganze Länge, Frame 0 und letzter Frame gleich, kein Schlag bei Frame 0)
export const drift = (frame: number, periode: number): Pt => [
  3 * Math.sin((2 * Math.PI * frame) / periode),
  2 * Math.sin((4 * Math.PI * frame) / periode),
];
