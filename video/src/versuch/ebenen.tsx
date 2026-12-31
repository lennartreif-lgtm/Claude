// Ebenen für den Baukasten: Gegenstände und Personen als durchsichtige Bilder. Aufruf über baukasten/ebenen.sh
import React from 'react';
import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import '../theme';
import {Edel} from '../components/Figuren2D';
import type {Rolle, Wer} from '../components/Figuren2D';
import {UTENSILIEN} from '../components/Utensilien';
import {Svg, FigH} from '../components/Wortbuehne';
const NAMEN = Object.keys(UTENSILIEN);
/** Ein Bild je Gegenstand, 600 x 600, Ursprung in der Mitte, Maßstab 1,5 */
const Ding: React.FC = () => <svg width={600} height={600} viewBox="-200 -200 400 400">{UTENSILIEN[NAMEN[useCurrentFrame()]]}</svg>;
export type FigurProps = {wer: Wer; rolle: Rolle; ab: number; x: number; y: number; s: number; links?: string; rechts?: string; sl?: number; sr?: number; dl?: [number, number, number]; dr?: [number, number, number]; mund?: number[]}; // mund: Öffnung je 1/30 s ab Bild 0, für gesprochene Zitate
/** Person mit Rolle. links und rechts: Name eines Gegenstands in der Hand, dl und dr: Versatz x, y und Drehung */
const Person: React.FC<FigurProps> = ({wer, rolle, ab, x, y, s, links, rechts, sl = 0.6, sr = 0.6, dl = [0, 0, 0], dr = [0, 0, 0], mund}) => { const f = useCurrentFrame(), t = ab + f / 60, m = mund?.[Math.floor(f / 2)] ?? 0, H = (n: string | undefined, k: number, d: [number, number, number]) => n ? <g transform={`translate(${d[0]} ${d[1]}) rotate(${d[2]}) scale(${k})`}>{UTENSILIEN[n]}</g> : undefined;
  return <Edel.Provider value><Svg><FigH wer={wer} o={rolle} t={t} m={m} x={x} y={y} s={s} halt={{l: H(links, sl, dl), r: H(rechts, sr, dr)}} /></Svg></Edel.Provider>; };
const STD: FigurProps = {wer: 'du', rolle: {ruhig: true, miene: [[-9, 'ruhig']]}, ab: 0, x: 490, y: 1900, s: 1.5};
registerRoot(() => <><Composition id="Dinge" component={Ding} durationInFrames={NAMEN.length} fps={60} width={600} height={600} /><Composition id="Person" component={Person} defaultProps={STD} durationInFrames={60} fps={60} width={1080} height={1920} calculateMetadata={({props}) => ({durationInFrames: Math.max(1, Math.round(((props as unknown as {dauer?: number}).dauer ?? 1) * 60))})} /></>);
