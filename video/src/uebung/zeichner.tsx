import React from 'react';
// @ts-expect-error react-dom liegt ohne Typen vor
import {renderToStaticMarkup} from 'react-dom/server';
import {FamKopfDu, DuTisch, MutterTisch, MutterArm, MutterTuer, MutterLinie, JungeHinten, DuSteuer, SpiegelAugen as AugenDu, Kellner} from '../components/FamilieFiguren';
import {MIENE, Licht} from '../components/Realfiguren';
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

// Paket 38, Familie: fertige SVG-Blätter für die schnelle Vorschau ohne Remotion. blatt(name)
const Kante: React.FC<{y: number; b: number; h: number}> = ({y, b, h}) => <g><path d={`M 0 ${y} H ${b} V ${h} H 0 Z`} fill="#E4DDCF" /><path d={`M 0 ${y} H ${b}`} stroke="#1B1916" strokeWidth={4} /></g>;
const FAM: Record<string, [number, number, React.ReactNode]> = {
  dreh: [2100, 760, <Licht.Provider value={{von: [-0.35, -0.94], schatten: 0.85, nacht: 0, kante: 0}}>{[0, 1].map((z) => [-26, -13, 0, 10, 20, 30].map((d, i) => <g key={d} transform={`translate(${190 + i * 345} ${190 + z * 370})`}><FamKopfDu g={MIENE.neutral} dreh={d} nick={0} blick={[d / 45, 0]} alter={z} k={'d' + i + z} /></g>))}</Licht.Provider>],
  du1: [1080, 1000, <><Kante y={800} b={1080} h={1000} /><DuTisch x={500} y={800} s={1.3} ausdruck="selbstsicher" blick={[0, 0]} dreh={14} k="a" /></>],
  du2: [1080, 1000, <><Kante y={800} b={1080} h={1000} /><DuTisch x={500} y={800} s={1.3} ausdruck="laechelt" haltung="ruht" blick={[-0.9, 0]} dreh={-24} k="a" /></>],
  du3: [1080, 1000, <><Kante y={800} b={1080} h={1000} /><DuTisch x={500} y={800} s={1.3} ausdruck="genervt" haltung="handy" handy blick={[0.4, 0.75]} dreh={24} nick={6} k="a" /></>],
  kind1: [1080, 1000, <><Kante y={800} b={1080} h={1000} /><DuTisch x={500} y={800} s={1.3} alter={1} ausdruck="schmollt" haltung="verschraenkt" blick={[0.2, 0.5]} dreh={20} k="a" /></>],
  kind2: [1080, 1000, <><Kante y={700} b={1080} h={1000} /><DuTisch x={500} y={700} s={1.5} alter={1} tisch={175} ausdruck="zoegernd" haltung="klammert" blick={[0.5, -0.6]} dreh={16} nick={-8} k="a" /></>],
  morph: [2700, 1500, <>{[0, 0.2, 0.4, 0.6, 0.8, 1].map((z, i) => <DuTisch key={i} x={230 + i * 450} y={600} s={0.8} alter={z} weite={1} gesenkt={1} haltung="ruht" dreh={12} k={'m' + i} />)}{[0, 0.3, 0.5, 0.7, 0.85, 1].map((z, i) => <DuTisch key={i} x={230 + i * 450} y={1300} s={0.8} alter={1} weite={1 - z} gesenkt={1 - z} haltung="ruht" dreh={12} blick={[0.3, -0.5]} k={'n' + i} />)}</>],
  roll: [2700, 1000, <>{[0, 1].map((a) => [0.1, 0.25, 0.4, 0.5, 0.65, 0.8, 0.95].map((t, i) => <g key={i + '-' + a} ><DuTisch x={200 + i * 385} y={(a ? 940 : 460)} s={1.05} nurKopf tisch={260} alter={a} ausdruck="genervt" rollen={t} dreh={14} k={'r' + i + a} /></g>))}</>],
  mutter1: [1080, 1200, <><Kante y={1000} b={1080} h={1200} /><MutterTisch x={620} y={1000} s={1.2} k="a" /></>],
  mutter2: [1080, 1200, <><Kante y={1000} b={1080} h={1200} /><MutterTisch x={640} y={1000} s={1.2} ausdruck="getroffen" teller={1} sinken={1} k="a" /></>],
  mutter3: [1080, 1200, <><Kante y={1000} b={1080} h={1200} /><MutterTisch x={620} y={1000} s={1.2} kelle={1} kloss dreh={-10} blick={[-0.4, 0.3]} k="a" /></>],
  arme: [1600, 900, <>{(['kelle', 'schuessel', 'gabel', 'leer'] as const).map((a, i) => <MutterArm key={a} x={160 + i * 380} y={[640, 640, 640, 560][i]} art={a} kloss k={'a' + i} />)}</>],
  tuer: [2000, 1150, <>{[0, 0.35, 0.7, 1].map((w, i) => <MutterTuer key={i} x={230 + i * 380} y={1100} s={1} linie={5} f={8 + i * 5} winkt={w} k={'t' + i} />)}<MutterTuer x={1720} y={1100} s={1} linie={5} f={10} winkt={0} gehen={0.4} k="g" /></>],
  tuerklein: [900, 460, <>{[0, 0.5, 1].map((w, i) => <g key={i}><rect x={60 + i * 280} y={60} width={170} height={350} fill="#F4EFE4" stroke="#1B1916" strokeWidth={4} /><MutterTuer x={145 + i * 280} y={406} s={0.3} f={8 + i * 5} winkt={w} k={'t' + i} /></g>)}</>],
  linie: [700, 600, <><rect width={700} height={600} fill="#2A2621" /><MutterLinie x={350} y={560} /></>],
  junge: [1080, 1100, <><rect width={1080} height={1100} fill="#4A443B" /><JungeHinten x={500} y={300} s={1} f={8} winkt={1} nacht={0.55} kante={0.7} lichtRichtung={[0.3, -0.95]} /></>],
  junge2: [1080, 1100, <><rect width={1080} height={1100} fill="#4A443B" /><JungeHinten x={500} y={300} s={1} f={8} winkt={0} nacht={0.55} kante={0.7} lichtRichtung={[0.3, -0.95]} /></>],
  steuer: [1080, 1300, <><rect width={1080} height={1300} fill="#2A2621" /><DuSteuer x={540} y={330} s={1.3} /></>],
  steuer2: [1080, 1300, <><rect width={1080} height={1300} fill="#2A2621" /><DuSteuer x={540} y={330} s={1.3} uebergang={1} sprich={0.12} kante={0.2} /></>],
  augen: [1000, 1080, <><rect width={1000} height={1080} fill="#1B1916" /><AugenDu x={500} y={180} blick={[-0.9, 0.15]} blink={0} /><AugenDu x={500} y={530} blink={0} k="b" /><AugenDu x={500} y={880} weich={1} blink={0} k="c" /></>],
  kellner: [1080, 1200, <><Kante y={1000} b={1080} h={1200} /><Kellner x={500} y={1000} s={1.1} k="a" /></>],
  kellner2: [1080, 1200, <><Kante y={1000} b={1080} h={1200} /><Kellner x={460} y={1000} s={1.1} teller={1} tablett={false} nicken={0.5} k="a" /></>],
  haende: [3240, 1000, <>{([['drueber', 'schluessel', 0], ['drueber', 'schluessel', 0.5], ['drueber', 'schluessel', 1], ['ruht', 'handy', 0.5], ['ruht', 'faengt', 1], ['ruht', 'verschraenkt', 0.5]] as const).map(([a, b, t], i) => <g key={i}><g transform={`translate(${i * 540} 0)`}><Kante y={760} b={540} h={1000} /><g transform="translate(-160 0)"><DuTisch x={330} y={760} s={1} haltung={a} haltungNach={b} haltungT={t} handy={b === 'handy'} dreh={10} k={'h' + i} /></g></g></g>)}</>],
  frame0: [1080, 1300, <><Kante y={1050} b={1080} h={1300} /><MutterTisch x={1010} y={1050} s={0.92} k="m" /><DuTisch x={430} y={1050} s={0.98} ausdruck="selbstsicher" haltung="drueber" haltungNach="schluessel" haltungT={0.4} dreh={13} k="d" /></>],
  gehen: [2300, 1150, <>{[0.05, 0.12, 0.25, 0.4, 0.55, 0.7].map((g, i) => <MutterTuer key={g} x={200 + i * 330} y={1100} s={0.95} linie={5} f={i * 6} winkt={0} gehen={g} k={'g' + i} />)}</>],
  k1: [2000, 900, <>{[[1, 'schmollt', 'verschraenkt', 385, 20, -0.35, 9], [1, 'neutral', 'ruht', 385, -20, 0, 0], [1, 'ruhig', 'klammert', 175, 14, -0.7, -8]].map(([a, m, h, ti, d, bl, ni], i) => <g key={i} transform={`translate(${i * 660} 0)`}><Kante y={760} b={660} h={900} /><DuTisch x={330} y={760} s={1.25} alter={a as number} ausdruck={m as 'neutral'} haltung={h as 'ruht'} tisch={ti as number} dreh={d as number} blick={[0.1, bl as number]} nick={ni as number} blink={0} k={'q' + i} /></g>)}</>],
  k2: [2100, 1240, <>{Array.from({length: 12}, (_, i) => { const u = i / 11, a = Math.max(0, Math.min(1, (u - 0.3) / 0.3)), se = Math.min(1, u / 0.3) * (1 - Math.max(0, Math.min(1, (u - 0.62) / 0.25))), we = 1 - Math.max(0, Math.min(1, (u - 0.7) / 0.3)); return <g key={i} transform={`translate(${(i % 6) * 350} ${Math.floor(i / 6) * 620})`}><clipPath id={'kk' + i}><rect width={346} height={616} /></clipPath><g clipPath={`url(#kk${i})`}><DuTisch x={173} y={500} s={0.62} alter={a} weite={we} gesenkt={se} haltung="ruht" ausdruck="ruhig" dreh={14} blick={[0.1, u > 0.7 ? -0.6 : 0]} blink={0} k={'u' + i} /></g></g>; })}</>],
  t1: [2100, 1260, <>{[[1, 0, 8], [0, 0, 14], [0, 0.3, 10]].map(([w, g, f], i) => <g key={i} transform={`translate(${330 + i * 700} 1200)`}><rect x={-268} y={-1144} width={566} height={1170} fill="#F6F1E6" stroke="#1B1916" strokeWidth={8} /><MutterTuer s={1} linie={5} f={f} winkt={w} gehen={g} k={'t' + i} /></g>)}</>],
  t2: [2100, 1330, <>{Array.from({length: 12}, (_, i) => <g key={i} transform={`translate(${(i % 6) * 350 + 170} ${Math.floor(i / 6) * 660 + 630}) scale(0.53)`}><rect x={-268} y={-1144} width={566} height={1170} fill="#F6F1E6" stroke="#1B1916" strokeWidth={8} /><MutterTuer s={1} linie={5} f={i * 5} winkt={1 - Math.max(0, Math.min(1, (i - 5) / 5))} k={'w' + i} /></g>)}</>],
  t3: [400, 420, <g transform="translate(200 385) scale(0.3)"><rect x={-268} y={-1144} width={566} height={1170} fill="#F6F1E6" stroke="#1B1916" strokeWidth={8} /><MutterTuer s={1} linie={2.6 / 0.3} f={8} k="z" /></g>],
  j1: [1700, 760, <>{[[0, 0.12], [1, 0.12], [1, -0.2]].map(([w, d], i) => <JungeHinten key={i} x={300 + i * 560} y={260} s={1} f={8 + i * 6} winkt={w} dreh={d} k={'j' + i} />)}</>],
};
export const blatt = (n: string) => { const [w, h, c] = FAM[n]; return {w, h, svg: renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>{c}</svg>)}; };
