// Profilbild und Banner für TikTok mit den Figuren aus den Videos. Aufruf: bash tools/profil_bilder.sh <zielordner>
import React from 'react';
import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import {F} from '../theme';
import {Edel, Figur, spiel} from '../components/Figuren2D';
import type {MieneKey, Wer} from '../components/Figuren2D';
const TU = '#1B1916', PA = '#F3EEE4', GOLD = '#D9B45B';
/** Reißverschluss als Mund, Mitte 0, 0, in Kopfmaßen */
const Zip: React.FC = () => <g transform="translate(-1 21) scale(.94)" strokeLinejoin="round" strokeLinecap="round"><path d="M -40 2 Q 0 3 38 2" fill="none" stroke={TU} strokeWidth={21} />
  {Array.from({length: 9}, (_, i) => { const x = -37 + i * 8.3, y = 2.4; return <rect key={i} x={x - 2.2} y={y - 7 + (i % 2 ? 2.2 : -2.2)} width={4.4} height={14} rx={1.6} fill={PA} />; })}
  <g transform="translate(41 2) rotate(-4)" stroke={TU} strokeWidth={4.5}><path d="M -9 -11.5 H 9 L 11 8 Q 0 15 -11 8 Z" fill={GOLD} /><rect x={-5} y={3} width={10} height={31} rx={5} fill={GOLD} /></g></g>;
const GRUND: [string, string][] = [['#E4D9C5', '#C9B99D'], ['#D9A48F', '#B9705B'], ['#A9B0A2', '#7C8578']];
const Bild: React.FC = () => { const [a, b] = GRUND[useCurrentFrame()]; const s = 3.25;
  const q = spiel({ruhig: true, miene: [[-9, 'ruhig']], x: [[-9, 0]], roll: [[-9, -3]]}, 0, 1); Object.assign(q.m, {lid: 0.3, breit: 0.1, mund: 0, auf: 0, braue: 0.1, schraeg: 0.25}); q.atem = 0;
  return <svg width={1080} height={1080} viewBox="0 0 1080 1080"><defs><radialGradient id="g" cx=".5" cy=".38" r=".75"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient></defs><rect width={1080} height={1080} fill="url(#g)" />
    <Edel.Provider value><Figur wer="du" x={556} y={558 + 372 * s} s={s} q={q} lippe={<Zip />} /></Edel.Provider></svg>; };
// Die Menge im Banner schaut auf das Profilbild unten rechts. Nur graue Figuren, das Rot gehört dem Profilbild
const MENGE: [Wer, number, number, MieneKey[1]][] = [
  ['nachbar', -20, 0, 'ernst'], ['gastC', 190, 0, 'genervt'], ['er', 395, 0, 'ernst'], ['gastB', 610, 0, 'empoert'], ['prof', 810, 0, 'genervt'], ['schueler', 1020, 0, 'ertappt'], ['tante', 1225, 0, 'empoert'], ['finn', 1440, 0, 'ernst'], ['cousine', 1650, 0, 'genervt'], ['bruder', 1850, 0, 'ernst'],
  ['cousine', 80, 1, 'ertappt'], ['lehrer', 290, 1, 'empoert'], ['schatz', 500, 1, 'genervt'], ['kumpel', 715, 1, 'ernst'], ['fremd', 920, 1, 'ertappt'], ['tim', 1130, 1, 'genervt'], ['gastC', 1335, 1, 'ernst'], ['opa', 1550, 1, 'empoert'], ['gastB', 1765, 1, 'genervt'],
  ['gastA', -15, 2, 'genervt'], ['tante', 160, 2, 'ernst'], ['schueler', 1250, 2, 'ernst'], ['cousine', 1455, 2, 'empoert'], ['nachbar', 1670, 2, 'genervt'], ['gastA', 1870, 2, 'ernst']];
/** Schild, das die zweite Reihe hält: liegt in der freien Fläche zwischen den Knöpfen der App */
const Finger: React.FC<{x: number}> = ({x}) => <g transform={`translate(${x} 0)`} fill={PA} stroke={TU} strokeWidth={6}>{[0, 1, 2, 3].map((i) => <rect key={i} x={-38 + i * 19} y={-20 + [5, 0, 1, 7][i]} width={19} height={46} rx={9.5} />)}</g>;
const Schild: React.FC = () => <g transform="translate(722 386) rotate(-1.2)"><rect x={-432} y={-100} width={880} height={210} rx={10} fill={TU} opacity={0.28} /><rect x={-440} y={-108} width={880} height={210} rx={10} fill="#FFFDF7" stroke={TU} strokeWidth={9} />
  <text x={0} y={22} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={87} letterSpacing={-2} fill={TU}>HALT DEINE <tspan fontFamily={F.serif} fontStyle="italic" fontWeight={700} fontSize={100} letterSpacing={0} fill="#C8372D">Fresse.</tspan></text>
  <text x={9} y={74} textAnchor="middle" fontFamily={F.sans} fontWeight={700} fontSize={36} letterSpacing={18} fill="#6E675C">PSYCHOLOGIE</text>
  <g transform="translate(0 -106)">{[-312, -132, 108, 288].map((x) => <Finger key={x} x={x} />)}</g></g>;
const Menge: React.FC = () => <svg width={1840} height={734} viewBox="0 0 1840 734"><defs>
  <linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={TU} stopOpacity=".74" /><stop offset=".26" stopColor={TU} stopOpacity=".4" /><stop offset=".55" stopColor={TU} stopOpacity="0" /></linearGradient>
  <linearGradient id="u" x1="0" y1="0" x2="0" y2="1"><stop offset=".52" stopColor={PA} stopOpacity="0" /><stop offset=".74" stopColor={PA} stopOpacity=".9" /><stop offset=".86" stopColor={PA} /><stop offset="1" stopColor={PA} /></linearGradient></defs>
  <rect width={1840} height={734} fill="#CFC2AB" /><Edel.Provider value>{MENGE.map(([wer, x, r, m], i) => { const s = [1.12, 1.2, 1.28][r], y = [62, 222, 388][r] + ((i * 37) % 5) * 7 - 14, c = (v: number) => Math.max(-1, Math.min(1, v));
    const q = spiel({ruhig: true, k: i, miene: [[-9, m]], x: [[-9, c((1548 - x) / 420)]], y: [[-9, 0.9]], roll: [[-9, c((1548 - x) / 700) * 5]]}, 0, 1); q.atem = 0; q.m.lid = Math.min(q.m.lid, 0.3);
    return <React.Fragment key={i}><Figur wer={wer} x={x} y={y + 378 * s} s={s} q={q} />{i === 9 || i === 18 ? <rect width={1840} height={734} fill="#CFC2AB" opacity={0.2} /> : null}</React.Fragment>; })}</Edel.Provider>
  <rect width={1840} height={734} fill="url(#o)" /><rect width={1840} height={734} fill="url(#u)" /><Schild /></svg>;
registerRoot(() => <><Composition id="Bild" component={Bild} durationInFrames={3} fps={30} width={1080} height={1080} /><Composition id="Menge" component={Menge} durationInFrames={1} fps={30} width={1840} height={734} /></>);
