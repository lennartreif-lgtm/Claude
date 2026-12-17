import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from './theme';
import {Txt, Abs} from './components/Kit';
import {Baby, BabyAusdruck, Gebeugt, KindWinkt, PovHaende, HaendeGleichtakt, KinderAuge, ArmSchiebtTablet, KinderHaendeLoeffel, TUSCHE, gebeugtGelenke} from './components/KinderFiguren';

// Probefläche des Zeichners für Paket 31. Abschnitte je Sekunde, siehe SEG.
const PAPIER = '#EFE7D6';
const Kacheln: React.FC<{t: number; n?: number}> = ({t, n = 6}) => (
  <div style={{position: 'absolute', inset: 0, background: '#1B2A4A'}}>
    {Array.from({length: n * 2}, (_, i) => (
      <div key={i} style={{position: 'absolute', left: `${(i % 2) * 50 + 4}%`, top: `${((Math.floor(i / 2) * 34 - t * 120) % (n * 34) + n * 34) % (n * 34) - 20}%`, width: '42%', height: '28%', borderRadius: 10,
        background: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#C77DFF', '#FF9F45'][i % 6], filter: 'blur(3px)', opacity: 0.9}} />
    ))}
  </div>
);
const babyZustand = (t: number): {von: BabyAusdruck; nach?: BabyAusdruck; t: number; traene: number} => {
  if (t < 0.8) return {von: 'lachen', t: 0, traene: 0};
  if (t < 1.1) return {von: 'lachen', nach: 'zeigen', t: (t - 0.8) / 0.3, traene: 0};
  if (t < 1.8) return {von: 'zeigen', t: 0, traene: 0};
  if (t < 2.1) return {von: 'zeigen', nach: 'rufen', t: (t - 1.8) / 0.3, traene: 0};
  if (t < 2.6) return {von: 'rufen', t: 0, traene: 0};
  if (t < 3.0) return {von: 'rufen', nach: 'weinen', t: (t - 2.6) / 0.4, traene: 0};
  return {von: 'weinen', t: 0, traene: Math.min(1, (t - 3.0) / 1.0)};
};
export const Test31Figuren: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  if (t < 4) {
    const z = babyZustand(t);
    return (
      <AbsoluteFill style={{background: PAPIER}}>
        <Baby x={540} y={1500} s={0.98} {...z} ink={TUSCHE} f={f} klatsch={t * 2.2} />
        <PovHaende x={540} y={1820} s={0.7} ink={TUSCHE} f={f} wisch={t * 0.8} rot={-4}><Kacheln t={t} /></PovHaende>
        <Abs y={120}><Txt size={44} color={TUSCHE}>{z.nach ? `${z.von} → ${z.nach}` : z.von}</Txt></Abs>
      </AbsoluteFill>
    );
  }
  if (t < 5) {
    return (
      <AbsoluteFill style={{background: C.bg}}>
        <Baby x={540} y={1450} s={0.98} von="weinen" traene={Math.min(1, (t - 4) / 0.8)} ink={C.white} f={f} />
      </AbsoluteFill>
    );
  }
  if (t < 6) {
    const hoch = Math.max(0, Math.min(1, (t - 5.4) / 0.3));
    const jE = gebeugtGelenke('erwachsen', 300, 1080, 1.7);
    const jK = gebeugtGelenke('kind', 760, 1080, 1.15);
    return (
      <AbsoluteFill style={{background: PAPIER}}>
        <KindWinkt x={540} y={560} s={1.1} ink={TUSCHE} f={f} sinkt={Math.max(0, (t - 5.5) / 0.4)} />
        <div style={{position: 'absolute', left: 60, top: 1080, width: 960, height: 12, background: TUSCHE, opacity: 0.25}} />
        <Gebeugt x={300} y={1080} s={1.7} groesse="erwachsen" ink={TUSCHE} f={f} wisch={t * 1.2} />
        <Gebeugt x={760} y={1080} s={1.15} groesse="kind" geraet="tablet" ink={TUSCHE} f={f} wisch={t * 1.2} />
        {[jE, jK].map((j, i) => [j.kopf, j.nacken, j.schulter, j.daumen].map((p, k) => <div key={i + '' + k} style={{position: 'absolute', left: p[0] - 7, top: p[1] - 7, width: 14, height: 14, borderRadius: 7, background: C.gold}} />))}
        <div style={{position: 'absolute', left: 0, top: 1300, width: 1080, height: 620, background: C.bg}} />
        <Gebeugt x={330} y={1720} s={1.5} groesse="erwachsen" ink={C.white} f={f} wisch={t * 1.2} />
        <Gebeugt x={760} y={1720} s={1.0} groesse="kind" geraet="tablet" ink={C.white} f={f} wisch={t * 1.2} flip kopfHoch={hoch} />
      </AbsoluteFill>
    );
  }
  if (t < 7) {
    const lid = t < 6.75 ? 0 : Math.sin(Math.min(1, (t - 6.75) / 0.22) * Math.PI);
    const dunkel = t >= 6.5;
    return (
      <AbsoluteFill style={{background: dunkel ? C.bg : PAPIER}}>
        <KinderAuge x={540} y={960} s={1.08} ink={dunkel ? C.white : TUSCHE} f={f} lid={lid} blick={[Math.sin(t * 3) * 10, 4]} wasser={dunkel ? 0.9 : 0.2}>
          <div style={{position: 'absolute', inset: 0, transform: 'scale(1.4)'}}><Kacheln t={t} n={3} /></div>
        </KinderAuge>
      </AbsoluteFill>
    );
  }
  if (t < 8) {
    return (
      <AbsoluteFill style={{background: PAPIER}}>
        <PovHaende x={540} y={1150} s={1} ink={TUSCHE} f={f} wisch={(t - 7) * 1.4} rot={-3}><Kacheln t={t} /></PovHaende>
      </AbsoluteFill>
    );
  }
  if (t < 9) {
    return (
      <AbsoluteFill style={{background: '#1C1712'}}>
        <HaendeGleichtakt x={540} y={900} s={1} ink={C.white} haut="#3A302A" f={f} wisch={(t - 8) * 1.4} handy={<Kacheln t={t} />} />
      </AbsoluteFill>
    );
  }
  const sch = Math.min(1, (t - 9) / 0.75);
  return (
    <AbsoluteFill style={{background: '#B98A58'}}>
      <ArmSchiebtTablet schub={sch} ink={TUSCHE} f={f} an={sch > 0.6 ? 1 : 0.1}><Kacheln t={t} n={3} /></ArmSchiebtTablet>
      <KinderHaendeLoeffel x={540} y={1640} ink={TUSCHE} f={f} klopf={t < 9.5 ? Math.abs(Math.sin(t * 9)) : 0} />
    </AbsoluteFill>
  );
};
