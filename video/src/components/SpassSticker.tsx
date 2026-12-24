// Sticker aus Köpfen. Rotstift = was "du" dazugemalt hast. Wird einmal als Bild gerechnet (Komposition StickerBild) und liegt dann in public/ep-spass/st
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {KopfAllein} from './SpassFiguren';
import {F} from '../theme';
const R = '#C8372D', PAP = '#F3EEE4';
type Deko = 'ohne' | 'clown' | 'esel' | 'teufel' | 'heul' | 'lol';
const strich = {fill: 'none', stroke: R, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const DEKO: Record<Deko, React.ReactNode> = {
  ohne: null,
  clown: <g><circle cx={4} cy={40} r={25} fill={R} /><circle cx={-4} cy={32} r={6} fill={PAP} /><path d="M -62 52 a 15 15 0 1 0 1 0 M 66 50 a 15 15 0 1 0 1 0" {...strich} strokeWidth={6} /><path d="M -46 72 C -40 116 46 118 52 70" {...strich} strokeWidth={8} /></g>,
  esel: <g><path d="M -58 -128 C -104 -176 -112 -226 -90 -244 C -60 -236 -40 -190 -34 -142 M -66 -150 C -82 -182 -86 -206 -80 -220" {...strich} /><path d="M 58 -128 C 104 -176 112 -226 90 -244 C 60 -236 40 -190 34 -142 M 66 -150 C 82 -182 86 -206 80 -220" {...strich} /></g>,
  teufel: <g><path d="M -64 -118 C -96 -140 -104 -176 -92 -206 C -78 -176 -60 -160 -34 -146" {...strich} fill={R} fillOpacity={0.25} /><path d="M 64 -118 C 96 -140 104 -176 92 -206 C 78 -176 60 -160 34 -146" {...strich} fill={R} fillOpacity={0.25} /><path d="M 0 66 C -16 54 -34 56 -46 68 C -54 76 -64 74 -68 64 M 0 66 C 16 54 34 56 46 68 C 54 76 64 74 68 64" {...strich} strokeWidth={8} /></g>,
  heul: <g><path d="M -40 26 C -52 50 -50 66 -38 68 C -26 66 -28 48 -40 26 Z M 42 26 C 30 50 32 66 44 68 C 56 66 54 48 42 26 Z M -52 82 C -62 102 -60 114 -50 116 C -40 114 -42 100 -52 82 Z M 54 82 C 44 102 46 114 56 116 C 66 114 64 100 54 82 Z" fill={R} /><text x={0} y={174} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={50} letterSpacing={-1} fill={R} transform="rotate(-4 0 160)">HEUL DOCH</text></g>,
  lol: <g><path d="M -76 4 h 62 M -45 -26 v 60 M 16 4 h 62 M 46 -26 v 60" {...strich} strokeWidth={11} transform="rotate(45 0 0) scale(0)" /><path d="M -62 -22 l 44 44 m 0 -44 l -44 44 M 20 -22 l 44 44 m 0 -44 l -44 44" {...strich} strokeWidth={12} /><path d="M -14 92 C -20 128 20 130 18 92" {...strich} fill={R} /></g>,
};
export const STICKER = {
  er0: {wer: 'er', a: 'schnappschuss', d: 'ohne', dreh: 10, blink: 0, r: -7}, er1: {wer: 'er', a: 'schnappschuss', d: 'clown', dreh: 4, blink: 0, r: 4}, er2: {wer: 'er', a: 'schnappschuss', d: 'esel', dreh: 4, blink: 0, r: -4},
  er3: {wer: 'er', a: 'schnappschuss', d: 'teufel', dreh: 4, blink: 0, r: 6}, er4: {wer: 'er', a: 'leer', d: 'heul', dreh: 4, blink: 0, r: 0}, er5: {wer: 'er', a: 'schnappschuss', d: 'lol', dreh: 4, blink: 0, r: -9},
  du0: {wer: 'du', a: 'schnappschuss', d: 'ohne', dreh: 10, blink: 0, r: -7}, du1: {wer: 'du', a: 'schnappschuss', d: 'clown', dreh: 4, blink: 0, r: 4}, du2: {wer: 'du', a: 'schnappschuss', d: 'esel', dreh: 4, blink: 0, r: -4}, du4: {wer: 'du', a: 'leer', d: 'heul', dreh: 4, blink: 0, r: 0},
} as const;
export type StickerName = keyof typeof STICKER;
export const STICKER_PFAD = (n: StickerName) => staticFile(`ep-spass/st/${n}.webp`);
// Weicher weißer Rand mit feiner Kante. Als Filter auf jede Gruppe legbar
export const StickerFilter: React.FC<{id: string; rand?: number; kante?: string}> = ({id, rand = 9, kante = '#CFC7B9'}) => (
  <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation={rand} result="b" />
    <feComponentTransfer in="b" result="m"><feFuncA type="linear" slope={26} intercept={-2} /></feComponentTransfer>
    <feComponentTransfer in="b" result="m2"><feFuncA type="linear" slope={26} intercept={-0.9} /></feComponentTransfer>
    <feFlood floodColor="#FFFFFF" /><feComposite in2="m" operator="in" result="weiss" />
    <feFlood floodColor={kante} /><feComposite in2="m2" operator="in" result="rand" />
    <feMerge><feMergeNode in="rand" /><feMergeNode in="weiss" /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
);
// Lebender Stickerkopf im Ursprung (Augenmitte), ohne Bilddatei
export const StickerKopf: React.FC<{n: StickerName; ohneRand?: boolean; dekoP?: number}> = ({n, ohneRand}) => { const q = STICKER[n], id = 'sf' + n; return <g>
  <StickerFilter id={id} /><g filter={ohneRand ? undefined : `url(#${id})`}><g transform={`rotate(${q.r})`}><KopfAllein wer={q.wer} ausdruck={q.a} dreh={q.dreh} blink={q.blink} blick={[0.25, 0.1]} k={n} />{DEKO[q.d]}</g></g></g>; };
export const StickerBild: React.FC = () => { const n = (Object.keys(STICKER) as StickerName[])[useCurrentFrame()]; return <AbsoluteFill><svg width={720} height={720} viewBox="-222 -270 460 460"><StickerKopf n={n} /></svg></AbsoluteFill>; };
// Fertiges Bild in 100 x 100 (für den Chat) oder frei
export const StickerG: React.FC<{n: StickerName; x?: number; y?: number; b?: number; r?: number}> = ({n, x = 0, y = 0, b = 100, r = 0}) => <image href={STICKER_PFAD(n)} x={0} y={0} width={b} height={b} transform={`translate(${x} ${y}) rotate(${r} ${b / 2} ${b / 2})`} />;
