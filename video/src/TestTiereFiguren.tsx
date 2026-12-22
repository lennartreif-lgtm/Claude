import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ERW} from './components/Erwachsene';
import {DuProfil, DuSofa, Forscherin, Tier, TierG, Versuchsperson} from './components/TiereFiguren';

// Probebogen Paket 35 (Zeichner). Abschnitte je 90 Frames (3 s):
// 0 S3 Hund und Schwein gleich, 1 S3 neigen/zucken/Angst/Metzger, 2 S2 DuSofa (Kraulen ab 0,5 s, Biss ab 1,5 s),
// 3 Kuh dünnt aus (0 / 0,35 / 0,65 / 1), 4 S6 DuProfil mit Kuh im Fenster und Biss, 5 S4 Labor, 6 S8 Sofa mit Schwein ohne Namen.
export const TEST_TIERE_FRAMES = 7 * 90;
const env = (lf: number, a: number, b: number) => Math.max(0, Math.min(1, (lf - a) / (b - a)));
export const TestTiereFiguren: React.FC = () => {
  const f = useCurrentFrame();
  const teil = Math.floor(f / 90);
  const lf = f % 90;
  return (
    <AbsoluteFill style={{background: ERW.papier}}>
      {teil === 0 && <>
        <Tier x={300} y={1180} s={0.78} f={f} art="hund" schild="Bello" />
        <Tier x={760} y={1180} s={0.78} f={f} art="schwein" />
      </>}
      {teil === 1 && (() => {
        const neig = lf < 30 ? 14 * Math.sin(Math.PI * env(lf, 0, 30)) : 0;
        const z = lf >= 30 && lf < 50 ? Math.sin(Math.PI * env(lf, 30, 50)) : 0;
        const an = env(lf, 50, 62);
        const pose = {neig, zucken: z, angst: an};
        return <>
          <Tier x={300} y={1180} s={0.78} f={f} art="hund" schild="Bello" {...pose} />
          <Tier x={760} y={1180} s={0.78} f={f} art="schwein" metzger={env(lf, 0, 40)} {...pose} />
        </>;
      })()}
      {teil === 2 && (
        <DuSofa x={540} y={1560} s={1.08} f={f} kraulen={lf >= 15 && lf < 45 ? 1 : 0} biss={env(lf, 45, 89)}
          tier={{kopf: 1, blick: lf >= 45 ? [0.8, -0.8] : [0.6, -0.4]}} moebel />
      )}
      {teil === 3 && [0, 0.35, 0.65, 1].map((a, i) => (
        <Tier key={i} x={280 + (i % 2) * 460} y={820 + Math.floor(i / 2) * 640} s={0.62} f={f} art="kuh" ausduennen={a} />
      ))}
      {teil === 4 && (
        <DuProfil x={460} y={1640} s={1.25} f={f} biss={env(lf, 45, 89)}
          fenster={<g transform="translate(-6 62) scale(0.22)"><TierG art="kuh" f={f} ausduennen={lf < 20 ? 0 : 1} /></g>} />
      )}
      {teil === 5 && <>
        <Versuchsperson x={260} y={1400} s={0.95} f={f} aufsetzen={env(lf, 20, 60)} />
        <Forscherin x={860} y={1400} s={0.95} f={f} spricht={lf > 10 && lf < 50 ? 1 : 0} blattHin={env(lf, 55, 89)} />
      </>}
      {teil === 6 && <>
        <DuSofa x={420} y={1560} s={0.95} f={f} kraulen={1} mimik="liebevoll" tier={{kopf: 0, zu: 1, schwing: 10 * Math.sin(f / 6)}} moebel />
        <Tier x={830} y={1180} s={0.66} f={f} art="schwein" schild="leer" />
      </>}
    </AbsoluteFill>
  );
};
