// Versuch 31.12.2026: Figuren und Straße als durchsichtige Ebenen für den Testfilm mit Cinetic (Leonxlnx/cinetic @07e41b2, läuft außerhalb des Repos).
import React from 'react';
import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import '../theme';
import {Edel} from '../components/Figuren2D';
import type {Rolle} from '../components/Figuren2D';
import {Haeuser} from '../components/HeimwegWelt';
import {Feuerzeug, Knaller} from '../components/KartenWelt';
import {Svg, Grund, FigH} from '../components/Wortbuehne';

const X = 380, Y = 2010, S = 1.5, FZ = {a: 'krugRaus' as const, dx: -40, dy: -56};
const DU0: Rolle = {k: 2, l: [{t: -9, ...FZ}], r: [{t: -9, a: 'schildHoch', dx: 14, dy: 4}, {t: 0.42, a: 'schildHoch', dx: 14, dy: 40, d: 0.12}, {t: 0.9, a: 'schildHoch', dx: 14, dy: 4, d: 0.45}], x: [[-9, 0.2], [0.42, 0, 0.12], [1.35, 0.55, 0.45], [2.1, 0.8, 0.35]], y: [[-9, -0.5], [0.42, -0.95, 0.12], [1.35, -0.6, 0.45], [2.2, -0.1, 0.3]], duck: [[-9, 0], [0.42, 34, 0.1], [0.9, 0, 0.45]], miene: [[-9, 'stolz'], [0.42, 'ertappt', 0.1], [1.2, 'stolz', 0.4], [2.36, 'ertappt', 0.14]]};
const DU1: Rolle = {k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'schildHoch', dx: 14, dy: 4}], x: [[-9, 0.75]], y: [[-9, -0.35]], miene: [[-9, 'grinst'], [4.98, 'ertappt', 0.28], [5.54, 'heult', 0.16]], heult: [[-9, 0], [5.6, 1, 0.25]]};
const A: React.FC = () => { const t = useCurrentFrame() / 60; return <Edel.Provider value><Svg><FigH wer="du" o={DU0} t={t} x={X} y={Y} s={S} halt={{l: <Feuerzeug t={t} an={1} />, r: <g transform="translate(-20 44) rotate(7) scale(1.12)"><clipPath id="kn"><rect x={-60} y={-230} width={120} height={226} /></clipPath><g clipPath="url(#kn)"><Knaller x={0} y={0} t={t} funke={false} rest /></g></g>}} /></Svg></Edel.Provider>; };
const B: React.FC = () => { const t = 4.6 + useCurrentFrame() / 60; return <Edel.Provider value><Svg><FigH wer="du" o={DU1} t={t} x={X} y={Y} s={S} /></Svg></Edel.Provider>; };
const Str: React.FC = () => <Edel.Provider value><Svg><g transform="translate(-30 0)"><Haeuser tag y={1500} /></g></Svg></Edel.Provider>;
const Gr: React.FC = () => <Svg><Grund c={useCurrentFrame() ? '#DDD5C6' : '#EFE8DB'} /></Svg>;
const c = {fps: 60, width: 1080, height: 1920};
registerRoot(() => <><Composition id="A" component={A} durationInFrames={166} {...c} /><Composition id="B" component={B} durationInFrames={126} {...c} /><Composition id="Str" component={Str} durationInFrames={1} {...c} /><Composition id="Gr" component={Gr} durationInFrames={2} {...c} /></>);
