import React from 'react';
import {Composition, registerRoot, AbsoluteFill} from 'remotion';
import {Kopf34, Fahrer, HaendeAmSteuer, Unfallfahrer, LenkHand, HupenHand, SpiegelKopf, SpiegelAugen, Angst, angstUmriss, Ausdruck} from '../components/AutoFiguren';
import {AutoInnen, AutoInnenG, AutoHeckG, HECK, Krankenzimmer, LENKRAD, bettAnker} from '../components/AutoWelt';

import {DuTeller, Andere, TellerHand, duTellerHand, duUmriss, andereUmriss, schlagLauf, DU_TELLER, DuTellerProps, AndereProps, Pose} from '../components/TellerFiguren';
import {TellerG, TellerStapelG, stapelOben} from '../components/TellerWelt';

// Übungsblätter des Zeichners. Nur Standbilder, gehört nicht ins Video.
const Blatt: React.FC<{children: React.ReactNode; vb?: string}> = ({children, vb = '0 0 1080 1920'}) => (
  <AbsoluteFill style={{background: '#F3EEE4'}}><svg width="100%" height="100%" viewBox={vb}>{children}</svg></AbsoluteFill>
);
const A: Ausdruck[] = ['gelassen', 'abgelenkt', 'genervt', 'erschrocken', 'stolz', 'ertappt'];
const Koepfe: React.FC = () => (
  <Blatt>
    {A.map((a, i) => <g key={a} transform={`translate(${290 + (i % 2) * 500} ${270 + Math.floor(i / 2) * 420}) scale(1.35)`}><Kopf34 ausdruck={a} blick={a === 'abgelenkt' ? [0.3, 1] : a === 'ertappt' ? [-0.9, 0] : [0.3, 0]} k={a} /></g>)}
    <g transform="translate(290 1560) scale(1.35)"><Kopf34 typ="unfall" ausdruck="stolz" blick={[0.2, 0]} k="u1" /></g>
    <g transform="translate(790 1560) scale(1.35)"><Kopf34 typ="unfall" ausdruck="genervt" blick={[0.6, 0]} k="u2" /></g>
  </Blatt>
);
const FahrerA: React.FC = () => <Blatt><Fahrer x={380} y={640} s={1.12} f={10} blick={1} ausdruck="abgelenkt" /></Blatt>;
const FahrerB: React.FC = () => (
  <Blatt>
    <Fahrer x={170} y={150} s={0.6} f={10} blick={0} ausdruck="genervt" sprich={0.4} handy={0} />
    <Fahrer x={690} y={150} s={0.6} f={10} blick={0} ausdruck="erschrocken" ruck={0.2} handy={0.5} />
    <Fahrer x={170} y={780} s={0.6} f={10} blick={0} lenken={-18} handy={0.7} />
    <Fahrer x={690} y={780} s={0.6} f={10} blick={1} ausdruck="abgelenkt" tippen={0.25} />
  </Blatt>
);
const HaendeB: React.FC = () => <Blatt><HaendeAmSteuer x={630} y={980} f={36} flip klopf={0.6} lenken={-6} /></Blatt>;
const Paar: React.FC = () => <Blatt><Fahrer x={330} y={330} s={0.8} f={10} blick={1} ausdruck="abgelenkt" pulli="grau" /><Fahrer x={330} y={1230} s={0.8} f={10} blick={1} ausdruck="abgelenkt" /></Blatt>;
const Haende: React.FC = () => <Blatt><HaendeAmSteuer x={450} y={980} f={3} /></Blatt>;
const Unfall: React.FC = () => <Blatt><Unfallfahrer x={450} y={1130} s={0.68} f={20} /></Blatt>;
const UnfallNah: React.FC = () => <Blatt><Unfallfahrer x={560} y={1250} s={0.95} f={20} /></Blatt>;
// Probe mit den Kulissen des Illustrators: Hände am Lenkrad aus AutoWelt, Unfallfahrer im Bett aus AutoWelt
const Ebene: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill><svg width={1080} height={1920} viewBox="0 0 1080 1920">{children}</svg></AbsoluteFill>;
const HAND_S = (LENKRAD.rx + LENKRAD.ry) / 2 / 430;
const ImAuto: React.FC = () => (
  <AbsoluteFill style={{background: '#F3EEE4'}}><AutoInnen weg={6} /><Ebene><HaendeAmSteuer x={LENKRAD.x} y={LENKRAD.y} s={HAND_S} f={3} lenkrad={false} /></Ebene></AbsoluteFill>
);
const B = bettAnker(40);
const ImBett: React.FC = () => (
  <AbsoluteFill style={{background: '#F3EEE4'}}>
    <Krankenzimmer ebene="hinten" lehne={40} />
    <Ebene><Unfallfahrer x={B.huefte[0]} y={B.huefte[1]} s={B.massstab / 1090} f={20} lehne={40} decke={false} /></Ebene>
    <Krankenzimmer ebene="vorne" lehne={40} />
  </AbsoluteFill>
);
// ---------- Paket 36, vier neue Teile. Zwischenstände statt nur Endzustand ----------
const Handy5: React.FC<{x: number; y: number; w: number; children: React.ReactNode}> = ({x, y, w, children}) => <g><rect x={x - w / 2} y={y - w * 0.96} width={w} height={w * 1.92} rx={w * 0.13} fill="#1B1916" />{children}</g>;
const NegKopf: React.FC = () => <Blatt><Handy5 x={540} y={720} w={520}><SpiegelKopf x={545} y={740} f={5} /></Handy5></Blatt>;
const NegReihe: React.FC = () => (
  <Blatt>{([[0, 0, 0], [0, 0, 0.5], [0.3, 0, 0], [0.6, 0, 0], [1, 0, 0], [1, 0, 1], [1, 0.4, 0], [1, 0.7, 0], [1, 1, 0]] as number[][]).map(([w, r, b], i) => {
    const x = 190 + (i % 3) * 350, y = 320 + Math.floor(i / 3) * 630;
    return <Handy5 key={i} x={x} y={y} w={310}><SpiegelKopf x={x + 3} y={y + 10} s={1.2} weit={w} runter={r} blink={b} f={5} /></Handy5>;
  })}</Blatt>
);
const Augen: React.FC = () => (
  <Blatt>{([[0, 0, 0, 0], [0, 0, 0.35, 0], [0, 0, 0.7, 0], [0, 0, 1, 0], [0, 0, 0, 0.8], [0.8, 0.5, 0, 0]] as number[][]).map(([bx, by, b, w], i) => (
    <g key={i}><SpiegelAugen x={540} y={175 + i * 310} blick={[bx, by]} blink={b} weit={w} f={5} /><rect x={140} y={40 + i * 310} width={800} height={270} rx={65} fill="none" stroke="#1B1916" strokeWidth={18} /></g>
  ))}</Blatt>
);
const AngstReihe: React.FC = () => (
  <Blatt>{([[0, 0, 0], [0.1, 0, 0], [0.3, 0, 0], [0.45, 0, 0], [0.6, 0, 0], [0.75, 0, 0], [0, 0.6, 0], [0, 0, 1]] as number[][]).map(([d, b, w], i) => (
    <AutoHeckG key={i} x={280 + (i % 2) * 520} y={440 + Math.floor(i / 2) * 460} s={1.35} fenster="offen" glanz={false} kennzeichen="DU"><Angst ducken={d} blink={b} weit={w} f={5} /></AutoHeckG>
  ))}</Blatt>
);
const AngstGross: React.FC = () => <Blatt><AutoHeckG x={600} y={1130} s={2.1} fenster="offen" glanz={false} kennzeichen="DU"><Angst f={5} /></AutoHeckG><path d={angstUmriss({x: 300 + HECK.fahrerKopf[0] * 2.1, y: 1700 + HECK.fahrerKopf[1] * 2.1 + 200, s: 2.1})} fill="#1B1916" /></Blatt>;
// S2 c: Welt (540/520) auf (540/460), z 1,3
const S2c: React.FC<{druck: number; rein?: number; griff?: number}> = ({druck, rein = 1, griff}) => (
  <Blatt><g transform="translate(540 460) scale(1.3) translate(-540 -520)"><AutoInnenG weg={6} abstand={5.5} bremse={1} hupe={druck} />
    <LenkHand x={LENKRAD.x} y={LENKRAD.y} f={5} griff={griff} /><HupenHand x={LENKRAD.x} y={LENKRAD.y} f={5} druck={druck} rein={rein} /></g></Blatt>
);
// S2 b: Welt (540/804) auf (540/930), z 2,2
const S2b: React.FC = () => <Blatt><g transform="translate(540 930) scale(2.2) translate(-540 -804)"><AutoInnenG weg={6} /><LenkHand x={LENKRAD.x} y={LENKRAD.y} f={5} /></g><rect x={330} y={720} width={420} height={420} fill="none" stroke="#8E877C" strokeWidth={3} strokeDasharray="12 10" /></Blatt>;
const DaumenReihe: React.FC = () => <Blatt>{[0, 0.25, 0.5, 0.75, 1, 1].map((d, i) => <Unfallfahrer key={i} x={230 + (i % 2) * 540} y={500 + Math.floor(i / 2) * 640} s={0.4} f={10} daumen={d} decke={false} lehne={i === 5 ? 58 : 45} />)}</Blatt>;
const SteuerReihe: React.FC = () => <Blatt>{[[-12, 0], [0, 0], [0, 0.5], [0, 1], [12, 0], [0, 0]].map(([l, kl], i) => <g key={i} transform={`translate(${(i % 2) * 540} ${Math.floor(i / 2) * 640}) scale(0.5)`}><svg width={1080} height={1270} viewBox="0 330 1080 1270"><AutoInnenG weg={6} lenk={l} /><LenkHand x={LENKRAD.x} y={LENKRAD.y} f={5 + i} lenk={l} klopf={kl} /></svg></g>)}</Blatt>;
const Hupe: React.FC = () => <S2c druck={1} />;
const HupeReihe: React.FC = () => (
  <AbsoluteFill style={{background: '#F3EEE4'}}>{([[0, 0.45], [0, 0.75], [0, 1], [0.35, 1], [0.7, 1], [1, 1]] as number[][]).map(([d, r], i) => (
    <div key={i} style={{position: 'absolute', left: (i % 2) * 540, top: Math.floor(i / 2) * 640, width: 540, height: 630, overflow: 'hidden'}}><div style={{position: 'absolute', top: -160, width: 1080, height: 1920, transformOrigin: '0 0', transform: 'scale(0.5)'}}><S2c druck={d} rein={r} /></div></div>
  ))}</AbsoluteFill>
);
// ---------- Paket 37 ----------
const Fliesen: React.FC<{b?: number; h?: number}> = ({b = 1080, h = 1236}) => <path d={[...Array(Math.ceil(b / 110))].map((_, i) => `M ${i * 110 + 40} 0 V ${h}`).join(' ') + [...Array(Math.ceil(h / 90))].map((_, i) => ` M 0 ${i * 90 + 30} H ${b}`).join('')} stroke="#8E877C" strokeWidth={2.4} fill="none" />;
const DT: React.FC<Omit<DuTellerProps, 'ebene'> & {t?: string}> = ({t, ...p}) => { const q = duTellerHand(p.pose ?? 'schlag', p.heben), s = p.s ?? 1; return <g><DuTeller {...p} /><g transform={`translate(${p.x + q[0] * s} ${p.y + q[1] * s}) scale(${s})`}>{p.pose === 'halten' ? <TellerG ansicht="vorn" b={DU_TELLER.r * 2} text={t} /> : <TellerG b={230} neige={p.kipp} />}</g><DuTeller {...p} ebene="vorne" /></g>; };
const Kueche: React.FC<{du?: Partial<DuTellerProps>; an?: Partial<AndereProps>; huepf?: number}> = ({du = {}, an = {}, huepf = 0}) => { const id = 'tu' + React.useId().replace(/:/g, ''); return <g>
  <Fliesen h={1120} /><rect x={740} y={590} width={240} height={530} fill="#F3EEE4" stroke="#1B1916" strokeWidth={6} /><clipPath id={id}><rect x={743} y={593} width={234} height={530} /></clipPath>
  <g clipPath={`url(#${id})`}><Andere x={860} y={875} s={0.34} f={5} beutel={1} {...an} /></g><DuTeller x={330} y={760} f={5} {...du} /><rect x={-10} y={1120} width={1100} height={116} fill="#F3EEE4" stroke="#1B1916" strokeWidth={7} /><TellerStapelG x={640} y={1134} anzahl={7} huepf={huepf} /><TellerG x={330 + duTellerHand('schlag', du.heben)[0]} y={760 + duTellerHand('schlag', du.heben)[1]} b={230} /><DuTeller x={330} y={760} f={5} {...du} ebene="vorne" /></g>; };
const Gitter: React.FC<{sp: number; z: number; vb: [number, number, number, number]; teile: React.ReactNode[]}> = ({sp, z, vb, teile}) => <Blatt>{teile.map((t, i) => <svg key={i} x={(i % sp) * (1080 / sp)} y={Math.floor(i / sp) * z} width={1080 / sp - 8} height={z - 8} viewBox={vb.join(' ')}>{t}</svg>)}</Blatt>;
const SECHS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const T37Frame0: React.FC = () => <Blatt><Kueche du={{nach: 0.6, blick: [0.9, 0]}} /></Blatt>;
const T37Aufl: React.FC = () => <Gitter sp={2} z={640} vb={[0, 560, 760, 680]} teile={SECHS.map((a) => <Kueche key={a} du={{heben: 0.6, aufloesen: a, ausdruck: 'ertappt', blick: [-0.7, 0]}} />)} />;
const Halt: React.FC<Partial<DuTellerProps> & {t?: string}> = (p) => <g><Fliesen /><DT x={600} y={510} s={1.15} f={5} pose="halten" ausdruck="gelassen" blick={[-0.7, 0]} {...p} /></g>;
const Boden: React.FC = () => <g><rect x={0} y={1236} width={1080} height={700} fill="#F3EEE4" /><path d="M 0 1236 H 1080" stroke="#1B1916" strokeWidth={7} /></g>;
const T37Nah: React.FC = () => <Blatt><Halt t="HILF / MIR" /><Boden /></Blatt>;
const T37Halt: React.FC = () => <Gitter sp={2} z={640} vb={[100, 290, 960, 950]} teile={SECHS.map((a) => <g key={a}><Halt aufloesen={a} t="HILF / MIR" /><Boden /></g>)} />;
const T37Fuell: React.FC = () => <Gitter sp={2} z={640} vb={[0, 290, 1080, 1050]} teile={SECHS.map((a) => <g key={a}><Halt aufloesen={1} fuellen={a} t="SIEH / MICH" aussparen={a < 1 ? andereUmriss({x: 215, y: 1235, s: 0.66, f: 5, kopf: 1, beutel: 1}) : undefined} /><Andere x={215} y={1235} s={0.66} f={5} kopf={1} beutel={1} aufloesen={1} fuellen={a} /><Boden /></g>)} />;
const T37Schlag: React.FC = () => <Gitter sp={3} z={480} vb={[60, 540, 720, 700]} teile={[-16, -12, -9, -6, -4, -3, -2, -1, 0, 1, 3, 6].map((t) => { const l = schlagLauf(t); return <g key={t}><Kueche du={{heben: l.heben, nach: l.nach, blick: [0.9, 0]}} /><text x={90} y={600} fontSize={40}>{t}</text></g>; })} />;
const T37Andere: React.FC = () => <Gitter sp={3} z={640} vb={[-440, -760, 880, 1580]} teile={([{kopf: 0}, {kopf: 0.35}, {kopf: 0.7}, {kopf: 1}, {schreck: 0.5}, {schreck: 1}, {beutel: 1}, {beutel: 1, aufloesen: 0.45}, {beutel: 1, aufloesen: 1}] as Partial<AndereProps>[]).map((p, i) => <Andere key={i} x={0} y={0} f={5} {...p} />)} />;
const T37Beutel: React.FC = () => <Gitter sp={3} z={640} vb={[690, 560, 330, 600]} teile={SECHS.map((h) => <Kueche key={h} an={{beutelHoch: h}} />)} />;
const T37Hand: React.FC = () => <Gitter sp={2} z={480} vb={[-190, -200, 760, 480]} teile={[0, 0.3, 0.5, 0.6, 0.8, 1, 0.3, 1].map((l, i) => <g key={i}><g transform={i > 5 ? 'translate(380 0) scale(-1 1)' : undefined}><TellerStapelG x={61} y={62 + stapelOben(7, 300)} b={300} anzahl={7} faehnchen={i > 5 ? undefined : 'ICH'} faehnchenP={l < 0.6 ? 0 : 0.45 + (l - 0.6) * 1.4} /><TellerHand x={0} y={0} s={1.1} f={5} legen={l} aermel={i % 2 ? 'papier' : 'grau'} /></g></g>)} />;
const T37Flur: React.FC = () => <Blatt><clipPath id="flt"><rect x={600} y={440} width={260} height={570} /></clipPath><g clipPath="url(#flt)"><g transform="translate(730 725) scale(0.24) translate(-540 -960)"><Fliesen h={1920} /><DT x={600} y={510} s={1.15} f={5} pose="halten" aufloesen={1} strichMass={2.4} /></g></g><rect x={600} y={440} width={260} height={570} fill="none" stroke="#1B1916" strokeWidth={6} /><Andere x={320} y={992} s={0.8} f={5} beutel={1} kopf={0} /><Boden /></Blatt>;
const T37Umriss: React.FC = () => <Blatt>{([['schlag', 0], ['schlag', 1], ['halten', 0]] as [Pose, number][]).map(([p, h], i) => <path key={i} transform={`translate(${300 + (i % 2) * 460} ${260 + Math.floor(i / 2) * 900})`} d={duUmriss(p, h)} fill="none" stroke="#1B1916" strokeWidth={5} />)}</Blatt>;
const Wurzel: React.FC = () => (
  <>
    <Composition id="Koepfe" component={Koepfe} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="FahrerA" component={FahrerA} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="FahrerB" component={FahrerB} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="Haende" component={Haende} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="Unfall" component={Unfall} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="UnfallNah" component={UnfallNah} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="HaendeB" component={HaendeB} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="Paar" component={Paar} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="ImAuto" component={ImAuto} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="ImBett" component={ImBett} width={1080} height={1920} fps={30} durationInFrames={60} />
    {Object.entries({NegKopf, NegReihe, Augen, AngstReihe, AngstGross, Hupe, HupeReihe, S2b, DaumenReihe, SteuerReihe, T37Frame0, T37Aufl, T37Halt, T37Fuell, T37Schlag, T37Andere, T37Beutel, T37Hand, T37Flur, T37Umriss, T37Nah}).map(([id, C]) => <Composition key={id} id={id} component={C} width={1080} height={1920} fps={30} durationInFrames={60} />)}
  </>
);
registerRoot(Wurzel);
