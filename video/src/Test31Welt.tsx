import React from 'react';
import {AbsoluteFill, useCurrentFrame, Easing} from 'remotion';
import {C, F} from './theme';
import {BoilDefs, Bubble} from './components/Kit';
import {InkFig} from './components/Zeichner';
import {TAG, Wohnzimmer, WOHN, Tablet, Bildschirmlicht, Spielplatz, SPIEL, Esstisch, Labor, Sucher, Stoppuhr, BildschirmzeitHandy} from './components/KinderWelt';

// Probefläche des Illustrators für Paket 31: jede Welt einmal mit Kamera, Licht und Untertitel-Attrappe
const ABS: [number, number][] = [[0, 1.4], [1.4, 2.6], [2.6, 3.6], [3.6, 5.2], [5.2, 6.6], [6.6, 8.4], [8.4, 10]];
const e = Easing.inOut(Easing.cubic);
const u = (t: number, a: number, b: number) => e(Math.max(0, Math.min(1, (t - a) / (b - a))));

const Untertitel: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 1790, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: C.white, textShadow: '0 4px 18px #000, 0 0 4px #000'}}>{text}</div>
);

export const Test31Welt: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const i = ABS.findIndex(([a, b]) => t >= a && t < b);
  const [a, b] = ABS[Math.max(0, i)];
  const lt = t - a, q = u(t, a, b);
  let sc: React.ReactNode = null;
  if (i === 0 || i === 1) {
    const abend = i === 1 ? 1 : 0;
    sc = (
      <Wohnzimmer f={f} lt={lt} abend={abend} push={0.06 * q} drift={-50 * q} fokus={[540, 1100]}
        licht={<Bildschirmlicht x={WOHN.sitzRechts + 90} y={1010} r={300} lt={lt} modus={abend ? 'dunkel' : 'hell'} />}>
        <div style={{position: 'absolute', inset: 0}}>
          <InkFig x={WOHN.sitzLinks} y={WOHN.boden} s={1} sit arm="phone" face="flat" color={TAG.tusche} f={f} seed="m" />
          <InkFig x={WOHN.sitzRechts} y={WOHN.boden} s={0.72} sit arm="phone" face="flat" color={TAG.tusche} f={f} seed="k" />
        </div>
      </Wohnzimmer>
    );
  } else if (i === 2) {
    sc = (
      <Wohnzimmer f={f} lt={lt} push={0.6 + 0.08 * q} fokus={[540, 1000]} band={1}
        licht={<Bildschirmlicht x={540} y={1000} r={620} lt={lt} />}>
        <Tablet x={540} y={1000} w={820} h={600} rot={-4} lt={lt} />
      </Wohnzimmer>
    );
  } else if (i === 3) {
    const sw = u(t, a + 0.3, b - 0.2);
    sc = (
      <Spielplatz f={f} lt={lt} schwenk={sw}
        licht={<Bildschirmlicht x={SPIEL.bank[0] + 70} y={SPIEL.bankSitz - 170} r={260} lt={lt} />}>
        <div style={{position: 'absolute', inset: 0}}>
          <InkFig x={SPIEL.kind[0]} y={SPIEL.kind[1]} s={0.7} arm="wave" face="happy" color={TAG.tusche} f={f} seed="k2" />
          <InkFig x={SPIEL.bank[0]} y={SPIEL.bank[1]} s={1.05} sit arm="phone" face="flat" color={TAG.tusche} f={f} seed="m2" />
        </div>
        {sw < 0.2 && <Bubble x={560} y={470} text="Mama, guck mal!" size={48} tail="l" rot={-3} />}
      </Spielplatz>
    );
  } else if (i === 4) {
    sc = <Esstisch f={f} lt={lt} push={0.04 * q} vibriert={lt < 0.7 ? 1 : 0} erbse={u(t, a + 0.4, b)} />;
  } else if (i === 5) {
    const blau = u(t, a + 0.8, a + 1.2);
    sc = (
      <>
        <Labor f={f} lt={lt} push={lt > 1.1 ? 0.22 : 0.02 * q} fokus={[540, 800]}
          baby={<div style={{position: 'absolute', inset: 0}}>
            <InkFig x={540} y={1330} s={0.75} face="smile" color={TAG.tusche} f={f} seed="b" />
          </div>}
          licht={<Bildschirmlicht x={540} y={1580} r={700} o={blau} lt={lt} />} />
        <Sucher lt={lt} zeit={12 + lt} />
        <Stoppuhr fortschritt={u(t, a + 0.3, b)} klick={lt < 0.3 ? 1 : 0} f={f} />
      </>
    );
  } else {
    sc = (
      <Wohnzimmer f={f} lt={lt} push={0.5} fokus={[540, 1000]}>
        <AbsoluteFill style={{background: 'rgba(0,0,0,0.25)'}} />
        <BildschirmzeitHandy x={540} y={900} fortschritt={u(t, a + 0.1, b - 0.15)} />
      </Wohnzimmer>
    );
  }
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <BoilDefs f={f} scale={2.4} />
      <AbsoluteFill style={{filter: 'url(#boil)'}}>{sc}</AbsoluteFill>
      <Untertitel text="Kinder machen nicht, was du sagst. Sie machen, was du tust." />
    </AbsoluteFill>
  );
};
