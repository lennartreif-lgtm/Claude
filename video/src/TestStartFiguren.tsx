import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {DuGanz, ERW, Generationen, HaltendeHaende, Kassiererin, PapaHand, TypOhneAusbildung, leiterMassBei} from './components/Erwachsene';
import {LeiterG as LeiterGruppe} from './components/StartWelt';
const LeiterG: React.FC<React.ComponentProps<typeof LeiterGruppe>> = (p) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}><LeiterGruppe {...p} /></svg>
);

// Probebogen Paket 34 (Zeichner). Abschnitte je 120 Frames:
// 0 Übersicht, 1 Gleichtakt-Klettern, 2 Sprung ins Leere, 3 Generationen, 4 Papier auf Rot.
// Leitern aus StartWelt (Illustrator), Figuren mit leiterMassBei(s) auf denselben Maßstab.
export const TestStartFiguren: React.FC = () => {
  const f = useCurrentFrame();
  const teil = Math.floor(f / 120);
  const lf = f % 120;
  const g = leiterMassBei(0.52), g1 = leiterMassBei(0.42), g2 = leiterMassBei(0.62), g3 = leiterMassBei(0.4), gr = leiterMassBei(1.4);
  return (
    <AbsoluteFill style={{background: teil === 4 ? ERW.rot : ERW.papier}}>
      {teil === 0 && (
        <>
          <LeiterG x={290} y={900} s={0.52} sprossen={9} />
          <Kassiererin x={290} y={900} f={f} stufe={-2} blickHoch={1} {...g} />
          <LeiterG x={790} y={900} s={0.52} sprossen={9} fehlend={[2]} />
          <TypOhneAusbildung x={790} y={900} f={f} {...g} />
          <LeiterG x={290} y={1700} s={0.52} sprossen={9} />
          <DuGanz x={290} y={1700} f={f} pose="steht" stufe={3} {...g} />
          <LeiterG x={790} y={1700} s={0.52} sprossen={9} />
          <DuGanz x={790} y={1700} f={f} pose="verschraenkt" stufe={3} {...g} />
        </>
      )}
      {teil === 1 && [0, 1, 2].map((i) => {
        const x = 200 + i * 340, st = -1 + lf / 30;
        return (
          <React.Fragment key={i}>
            <LeiterG x={x} y={1500} s={0.42} sprossen={14} fehlend={i === 1 ? [2] : []} />
            {i === 0 && <Kassiererin x={x} y={1500} f={f} stufe={st} {...g1} />}
            {i === 1 && <TypOhneAusbildung x={x} y={1500} f={f} stufe={st} {...g1} />}
            {i === 2 && <DuGanz x={x} y={1500} f={f} pose="klettert" stufe={st} {...g1} />}
          </React.Fragment>
        );
      })}
      {teil === 2 && (
        <>
          <LeiterG x={540} y={1500} s={0.62} sprossen={12} fehlend={[2, 3]} />
          <TypOhneAusbildung x={540} y={1500} f={f} sprung={lf < 10 ? 0 : Math.min(1, (lf - 10) / 70)} mappeWeg={lf < 60 ? 0 : Math.min(1, (lf - 60) / 40)} {...g2} />
        </>
      )}
      {teil === 3 && [1, 2, 3, 4, 5, 6].map((nr) => {
        const x = 180 + ((nr - 1) % 3) * 360, y = nr <= 3 ? 860 : 1700, lin = 150 * 0.4 + 6.5 * g3.sprosse;
        return (
          <React.Fragment key={nr}>
            <LeiterG x={x} y={y} s={0.4} sprossen={nr === 6 ? 7 : 10} />
            {nr === 6 && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}><path d={`M ${x - 200} ${y - lin} L ${x + 200} ${y - lin}`} stroke={ERW.grau} strokeWidth={4} strokeDasharray="14 10" /></svg>}
            <Generationen x={x} y={y} f={f} nr={nr} stufe={1.2 + (lf / 60)} ueber={nr === 6 ? lf / 110 : 0} linie={lin} {...g3} />
          </React.Fragment>
        );
      })}
      {teil === 4 && (
        <>
          <LeiterG x={300} y={1100} s={0.52} sprossen={9} farbe="papier" />
          <DuGanz x={300} y={1100} f={f} pose="verschraenkt" stufe={2} papier {...g} />
          <LeiterG x={780} y={1500} s={1.4} sprossen={4} farbe="papier" />
          <HaltendeHaende x={780} y={1500} f={f} {...gr} />
          <PapaHand x={200} y={1760} f={f} schieben={Math.min(1, lf / 60)} s={0.9} papier />
        </>
      )}
    </AbsoluteFill>
  );
};
