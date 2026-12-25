import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ChefStuhl, DuVonHinten, ERW, MutterHerd, PovHandyLinks, VaterSofa} from './components/Erwachsene';

// Probebogen für den erwachsenen Figurenstil (Paket 33). Abschnitte je 120 Frames:
// 0 Übersicht, 120 Küche (Mutter + du), 240 Vater hebt die Tasse, 360 Chef + du, 480 Ich-Sicht linke Hand.
const Bildschirm: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: '#EFEAE2'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, background: '#F7F5F3'}} />
    <div style={{position: 'absolute', left: 30, top: 300, width: 330, height: 80, borderRadius: 18, background: '#D9FDD3', marginLeft: 180}} />
    <div style={{position: 'absolute', left: 30, top: 420, width: 360, height: 80, borderRadius: 18, background: '#FFFFFF'}} />
    <div style={{position: 'absolute', left: 214, bottom: 14, width: 140, height: 8, borderRadius: 4, background: '#1B1916'}} />
  </div>
);
export const TestErwachsene: React.FC = () => {
  const f = useCurrentFrame();
  const teil = Math.floor(f / 120);
  const lf = f % 120;
  return (
    <AbsoluteFill style={{background: ERW.papier}}>
      {teil === 0 && (
        <>
          <MutterHerd x={170} y={900} s={0.72} f={f} topf />
          <VaterSofa x={700} y={700} s={0.55} f={f} heben={lf > 40 ? (lf - 40) / 50 : 0} moebel />
          <ChefStuhl x={300} y={1820} s={0.72} f={f} />
          <DuVonHinten x={820} y={1500} s={0.6} f={f} blick={0.4} />
          <div style={{position: 'absolute', left: 560, top: 1520, width: 1, height: 1}}>
            <PovHandyLinks x={250} y={140} s={0.28} f={f}><Bildschirm /></PovHandyLinks>
          </div>
        </>
      )}
      {teil === 1 && (
        <>
          <MutterHerd x={560} y={1620} s={1.05} f={f} topf spricht={lf > 30 && lf < 80 ? 1 : 0} mimik={lf > 30 ? 'bestimmt' : 'ruhig'} />
          <DuVonHinten x={150} y={1920} s={0.95} f={f} blick={0.3} />
        </>
      )}
      {teil === 2 && <VaterSofa x={560} y={1200} s={1.0} f={f} heben={lf > 20 ? (lf - 20) / 45 : 0} moebel />}
      {teil === 3 && (
        <>
          <ChefStuhl x={620} y={1560} s={1.0} f={f} spricht={lf > 30 && lf < 80 ? 1 : 0} />
          <DuVonHinten x={130} y={1920} s={0.95} f={f} blick={0.5} />
        </>
      )}
      {teil === 4 && (
        <PovHandyLinks x={540} y={1150} f={f} greif={lf < 40 ? lf / 40 : 1} wisch={lf >= 50 && lf < 80 ? (lf - 50) / 30 : 0}
          tipp={lf >= 85 && lf < 115 ? (lf - 85) / 30 : 0} ziel={[284, 604]}><Bildschirm /></PovHandyLinks>
      )}
    </AbsoluteFill>
  );
};
