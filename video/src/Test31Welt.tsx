import React from 'react';
import {AbsoluteFill, useCurrentFrame, Easing} from 'remotion';
import {F} from './theme';
import {BoilDefs, Phone} from './components/Kit';
import {Tag, kreis} from './components/KinderWelt';
import {Ink} from './components/Zeichner';
import {
  EL, Sprachnachricht, PapierBlase, Kassenzettel, ZettelEcke, zettelLaenge, ElternWohnzimmer, MamaChat, chatSprachLage, Kontaktkarte, kontaktLuecke,
  imBild, phoneInnen, Lebenslinie, lebenLagen, sprachGrundlinie, StilleFilter,
} from './components/ElternWelt';

// Probefläche des Illustrators für Paket 32 "Eltern": jedes Bauteil einmal in Bewegung
const ABS: [number, number][] = [[0, 1.4], [1.4, 2.6], [2.6, 3.6], [3.6, 5.2], [5.2, 6.6], [6.6, 7.6], [7.6, 8.4], [8.4, 9.2], [9.2, 10]];
const e = Easing.inOut(Easing.cubic);
const u = (t: number, a: number, b: number) => e(Math.max(0, Math.min(1, (t - a) / (b - a))));

const Untertitel: React.FC<{text: string; farbe?: string}> = ({text, farbe = EL.tusche}) => (
  <div style={{position: 'absolute', left: 90, width: 810, top: 1270, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 54, lineHeight: 1.15, color: farbe,
    textShadow: farbe === EL.tusche ? '0 0 18px rgba(243,234,217,0.95), 0 0 6px rgba(243,234,217,0.9)' : '0 0 18px rgba(0,0,0,0.9)'}}>{text}</div>
);
const Ausrede: React.FC = () => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 240, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: EL.tusche}}>
    „Keine Zeit für<br />meine Eltern.“
  </div>
);
// Frame 1: Ich-Sicht aufs Handy, Mamas Sprachnachricht groß. warm/ohne für die Stille.
const PH = {x: 540, y: 1340, w: 980, h: 1560};
const SP1 = {x: 66, y: 820, s: 1};
const Frame1: React.FC<{f: number; lt: number; tempo?: 1 | 2; fortschritt: number; ausrede?: boolean}> = ({f, lt, tempo = 2, fortschritt, ausrede = true}) => (
  <Tag fenster={[540, 200]} band={0}>
    {ausrede && <Ausrede />}
    <Phone x={PH.x} y={PH.y} w={PH.w} h={PH.h}>
      <MamaChat w={PH.w} h={PH.h} f={f} lt={lt} ohneSprach sprach={{spielt: true}} />
    </Phone>
    <Sprachnachricht {...SP1} f={f} lt={lt} spielt tempo={tempo} fortschritt={fortschritt} />
  </Tag>
);

export const Test31Welt: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const i = ABS.findIndex(([a, b]) => t >= a && t < b);
  const [a, b] = ABS[Math.max(0, i)];
  const lt = t - a, q = u(t, a, b);
  let sc: React.ReactNode = null;
  let ut = 'Keine Zeit für meine Eltern.';
  if (i === 0) {
    sc = <Frame1 f={f} lt={lt} tempo={2} fortschritt={0.12 + 0.06 * lt} />;
  } else if (i === 1) {
    // Ertappt 1: 2x gedrückt, Wellenform läuft aus dem Handy hinaus
    const lage = chatSprachLage(PH.w, 1);
    const o = phoneInnen(PH);
    sc = (
      <Tag fenster={[540, 200]} band={0}>
        <Phone x={PH.x} y={PH.y} w={PH.w} h={PH.h}><MamaChat w={PH.w} h={PH.h} f={f} lt={lt} ohneSprach sprachS={1} /></Phone>
        <Sprachnachricht x={o.x + lage.x} y={o.y + lage.y} s={1} f={f} lt={lt} spielt tempo={lt > 0.3 ? 2 : 1} tempoDruck={lt > 0.3 && lt < 0.6 ? (lt - 0.3) / 0.3 : 0}
          laenge={1 + 2.6 * u(t, a + 0.1, b)} fortschritt={0.05 + 0.1 * q} umbruch={{bis: 1000 - o.x - lage.x, ab: 20 - o.x - lage.x, dy: 270}} />
      </Tag>
    );
    ut = 'Vier Minuten. Auf doppelter Geschwindigkeit.';
  } else if (i === 2) {
    // Banner (erste Hälfte), dann Verwandlung zur Papier-Sprechblase
    const m = u(t, a + 0.35, b - 0.15);
    sc = (
      <Tag fenster={[540, 200]} band={0}>
        <Sprachnachricht x={70} y={300} s={1} f={f} lt={lt} banner={1} fortschritt={0.2} />
        <Sprachnachricht x={70 + 40 * m} y={760 - 120 * m} s={1 + 0.1 * m} f={f} lt={lt} morph={m} morphText="WLAN?" fortschritt={0.3} />
        <PapierBlase x={600} y={1000} s={0.55} text="WLAN?" f={f} o={0.45} />
      </Tag>
    );
    ut = 'Banner, dann Blase wird Papas Sprechblase.';
  } else if (i === 3) {
    // Kassenzettel: druckt, rattert, Summe rastet
    const z = 30 * u(t, a + 0.1, a + 1.0);
    const sm = u(t, a + 1.0, a + 1.25);
    const len = zettelLaenge(z, true);
    const kam = Math.max(0, (len - 1500) * u(t, a + 0.2, a + 1.1));
    sc = (
      <Tag fenster={[540, 200]} band={0} abdunkeln={0.25 * q}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${-kam}px)`}}>
          <Kassenzettel x={470} y={160} f={f} zeilen={z} summe={z >= 30 ? sm : undefined} wackel={t - (a + 1.25)} ratter={z > 0 && z < 30 ? 1 : 0} />
        </div>
        <ZettelEcke x={940} y={330} f={f} zucken={lt > 0.5 && lt < 0.8 ? 1 : 0} />
      </Tag>
    );
    ut = 'Zweimal im Jahr. Weihnachten und Geburtstag.';
  } else if (i === 4) {
    const roll = Math.sin(Math.PI * u(t, a + 0.2, b - 0.1));
    sc = <ElternWohnzimmer f={f} lt={lt} blick={roll} push={0.04 * q} fokus={[540, 900]} />;
    ut = 'Du verdrehst die Augen.';
  } else if (i === 5) {
    sc = (
      <Tag fenster={[540, 200]} band={0}>
        <Phone x={PH.x} y={1040} w={PH.w} h={PH.h}>
          <MamaChat w={PH.w} h={PH.h} f={f} lt={lt} sprach={{fortschritt: 0}} tippen={lt < 0.5 ? 1 : 0} lieb={lt >= 0.5 ? (lt - 0.5) / 0.25 : 0} daumen={lt > 0.75 ? (lt - 0.75) / 0.2 : 0} />
        </Phone>
      </Tag>
    );
    ut = 'Hab dich lieb. Und du schickst einen Daumen.';
  } else if (i === 6) {
    const ph = {x: 540, y: 1040, w: PH.w, h: PH.h};
    const box = imBild(ph, kontaktLuecke(ph.w));
    const p = u(t, a + 0.2, a + 0.6);
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    sc = (
      <Tag fenster={[540, 200]} band={0}>
        <Phone x={ph.x} y={ph.y} w={ph.w} h={ph.h}><Kontaktkarte w={ph.w} h={ph.h} f={f} /></Phone>
        <svg style={{position: 'absolute', inset: 0, overflow: 'visible'}} width={1080} height={1920}>
          <Ink d={kreis(cx, cy, box.w / 2 + 40).replace(/A(\S+) (\S+)/g, `A$1 ${box.h / 2 + 34}`)} size={12} color="#B0352B" p={p} f={f} wobble={0.7} seed="rk" />
        </svg>
      </Tag>
    );
    ut = 'Wann hast du sie zuletzt gesehen?';
  } else if (i === 7) {
    // Stille: Frame 1 ohne Ausrede, entsättigt, nur die Sprachnachricht warm, 1x
    const welle = u(t, a + 0.55, b);
    sc = (
      <StilleFilter an={1} welle={welle} zentrum={[540, 820]}
        warm={<Sprachnachricht {...SP1} f={f} lt={lt} spielt tempo={1} fortschritt={0.2 + 0.03 * lt} warm={1} />}>
        <Frame1 f={f} lt={lt} tempo={1} fortschritt={0.2 + 0.03 * lt} ausrede={false} />
      </StilleFilter>
    );
    ut = '';
  } else {
    // Lebenslinie: wächst aus der Mittellinie, dann Seitfahrt an den Bäumen vorbei
    const g = sprachGrundlinie({...SP1});
    const lagen = lebenLagen(g.x1);
    const dehn = u(t, a, a + 0.35);
    const fahrt = -3150 * u(t, a + 0.3, b - 0.05);
    sc = (
      <Tag fenster={[540, 200]} band={0}>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${fahrt}px)`}}>
          <Lebenslinie y={g.y + 330 * u(t, a, a + 0.3)} mitte={[g.x1, g.x2]} dehnung={dehn} f={f} baeume={lagen.baeume.map((bb) => ({...bb, s: 0.95}))} bank={lagen.bank} rechts={4200} />
        </div>
        <div style={{position: 'absolute', left: 120, top: 1190, fontFamily: F.sans, fontWeight: 500, fontSize: 26, color: EL.goldDunkel, opacity: 0.6}}>Harvard Study of Adult Development</div>
      </Tag>
    );
    ut = 'Was uns am Ende glücklich macht.';
  }
  return (
    <AbsoluteFill style={{background: EL.papier}}>
      <BoilDefs f={f} scale={2.4} />
      <AbsoluteFill style={{filter: 'url(#boil)'}}>{sc}</AbsoluteFill>
      {ut && <Untertitel text={ut} farbe={i === 7 ? EL.roseHell : EL.tusche} />}
    </AbsoluteFill>
  );
};
