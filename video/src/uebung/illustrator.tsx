import React from 'react';
import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import * as A from '../components/AutoWelt';
import * as Z from '../components/TellerFiguren';
import {Vorbeifahrt} from '../components/Uebergaenge';
import * as T from '../components/TellerWelt';
import * as W from '../components/FamilieWelt';
import * as FF from '../components/FamilieFiguren';

const Blatt: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: '#F3EEE4', overflow: 'hidden'}}>{children}</AbsoluteFill>;
// Kamera wie im Storyboard: Welt (zx, zy) liegt auf Bild (bx, by), Zoom z
const Kam: React.FC<{zx: number; zy: number; bx: number; by: number; z: number; children: React.ReactNode}> = ({zx, zy, bx, by, z, children}) =>
  <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${bx - zx * z}px, ${by - zy * z}px) scale(${z})`}}>{children}</AbsoluteFill>;
const Ut: React.FC<{t: string}> = ({t}) => <div style={{position: 'absolute', left: 100, width: 780, top: 1290, textAlign: 'center', fontFamily: 'Inter Tight', fontWeight: 600, fontSize: 58, color: '#1B1916'}}>{t}</div>;
// Zwischenstände nebeneinander, je 1080 x 1920 verkleinert
const Reihe: React.FC<{b: React.ReactNode[]; dunkel?: boolean}> = ({b, dunkel}) => <AbsoluteFill style={{background: dunkel ? '#8E877C' : '#fff'}}>
  {b.map((c, i) => <div key={i} style={{position: 'absolute', left: (i % 3) * 362, top: Math.floor(i / 3) * 650, width: 1080, height: 1920, transform: 'scale(0.332)', transformOrigin: '0 0', overflow: 'hidden', background: '#F3EEE4'}}>{c}</div>)}</AbsoluteFill>;
const S: Record<string, React.FC> = {
  Heck: () => <Blatt><A.Landstrasse weg={6} /><A.AutoHeck {...A.heckLage(9)} /><A.AutoHeck x={540} y={1500} s={2.3} /></Blatt>,
  Innen: () => <Blatt><A.AutoInnen weg={6} /></Blatt>,
  Tacho: () => <Blatt><A.Tacho x={540} y={760} r={380} /></Blatt>,
  Rueck: () => <Blatt><A.AutoRueckbank weg={6} /></Blatt>,
  Handy: () => <Blatt><A.HandyNachricht x={500} y={560} s={1.1} /></Blatt>,
  Klinik: () => <Blatt><A.Krankenzimmer /></Blatt>,
  Klinik0: () => <Blatt><A.Krankenzimmer lehne={0} decke={false} /></Blatt>,
  CoverAuto: A.CoverAuto,
  S2b: () => <Blatt><Kam zx={540} zy={804} bx={540} by={930} z={2.2}><A.AutoInnen weg={6} kante={A.kanteWelt(1236, 804, 930, 2.2)} kanteStrich={3} /></Kam><Ut t="bei Tempo hundert" /></Blatt>,
  S2c: () => <Blatt><Kam zx={540} zy={520} bx={540} by={460} z={1.3}><A.AutoInnen weg={6} abstand={5.5} bremse={1} hupe={1} draussen={<A.Schild50G {...A.SCHILD50_S2} />} kante={A.kanteWelt(1236, 520, 460, 1.3)} kanteStrich={5} /></Kam><Ut t="hupst du an." /></Blatt>,
  Tuer: () => <Reihe b={[0, 0.25, 0.5, 0.75, 0.95, 1].map((t, i) => <A.AutoHeck key={i} x={600} y={1130} s={2.1} tuer={t} fenster="offen" glanz={false} kennzeichen="DU" />)} />,
  S6: () => <Blatt><A.AutoHeck x={600} y={1130} s={2.1} tuer={0} fenster="offen" glanz={false} kennzeichen="DU" /></Blatt>,
  Schild: () => <Reihe b={[0, 0.25, 0.5, 0.75, 1, 1].map((t, i) => <A.Schild50 key={i} {...A.schildFlug(t, {x: 930, y: 400, r: 80})} ringP={i === 5 ? 0.6 : 1} ziffern={i < 5} />)} />,
  Glueck: () => <Blatt><A.AutoRueckbank abstand={null} /><A.GluecksSchild koennen={1} strich={1} /></Blatt>,
  GlueckR: () => <Reihe b={[[0, 0.5, 0, 0], [0.36, 1, 0, 0], [0.7, 1, 0, 0.5], [1.1, 1, 0.4, 1], [3, 1, 1, 1]].map(([t, g, k, r], i) => <React.Fragment key={i}><A.AutoRueckbank abstand={null} /><A.GluecksSchild schwingen={A.glueckPendel(t)} glueck={g} koennen={k} strich={r} /></React.Fragment>)} />,
  Spiegel: () => <Reihe b={[0, 0.2, 0.4, 0.6, 0.8, 1].map((t, i) => <A.Innenspiegel key={i} morph={t} inhalt={<rect x={-300} y={-600} width={600} height={300} fill="#8E877C" />}><circle cx={-150} r={60} fill="#1B1916" /><circle cx={150} r={60} fill="#1B1916" /></A.Innenspiegel>)} />,
  SpiegelZoom: () => <Blatt><Kam zx={540} zy={389} bx={540} by={640} z={5}><A.AutoRueckbank abstand={null} kante={A.kanteWelt(1236, 389, 640, 5)} kanteStrich={1.2} /></Kam><Ut t="Hast du am Steuer" /></Blatt>,
  Nacht: () => <Reihe b={[A.nachtWeg(0.4, 1), A.nachtWeg(0.43, 1), A.nachtWeg(1.3, 1), A.nachtWeg(1.6, 1)].map((w, i) => <A.StrasseNacht key={i} weg={w} />)} />,
  Kreuz: () => <Reihe b={[0.15, 0.35, 0.5, 0.65, 0.8, 1].map((k, i) => <A.StrasseNacht key={i} weg={A.nachtWeg(3, 1)} kreuz={k} />)} />,
};
const V: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
const V2: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;
// ---------- Paket 38 ----------
const mu = (z: number, o: object = {}) => <FF.MutterTuer x={-8} y={296} s={0.53} f={8} linie={2.6 / z} {...o} />;
const duF = (o: object = {}) => <W.Sv><FF.DuTisch x={430} y={1060} s={1.05} f={10} tisch={257} haltung="schluessel" ausdruck="ruhig" {...o} /></W.Sv>;
const UtN: React.FC<{t: string}> = ({t}) => <div style={{position: 'absolute', left: 100, width: 780, top: 1290, textAlign: 'center', fontFamily: 'Inter Tight', fontWeight: 600, fontSize: 58, color: '#F3EEE4'}}>{t}</div>;
const raumK = <W.RaumInTuer><W.Esszimmer offen f={10} gross={{tisch: -1}} figur={duF()} unter={<W.Schluessel y={1130} />} /></W.RaumInTuer>;
Object.assign(S, {
  F0: () => <Blatt><W.Esszimmer f={10} gross={{tisch: -1}} blinker={1} figur={duF()} unter={<W.Schluessel y={1130} />} /><Ut t="Halt deine Fresse mit" /></Blatt>,
  FWeit: () => <Blatt><W.Esszimmer f={10} kam={{zx: 540, zy: 860, bx: 540, by: 800, z: 0.74}} figur={duF()} unter={<W.Schluessel y={1130} />} /></Blatt>,
  FLeer: () => <Reihe b={[0.5, 1.6, 2.7, 4.4, 5, 5].map((n, i) => <W.Esszimmer key={i} f={10 + i * 5} kam={{zx: 440, zy: 1090, bx: 440, by: 900, z: 1.3}} schuesseln={n} tag={i % 2} voll={false} gabel={i === 5 ? -24 : 0} haken={false} unter={i === 5 ? <W.Schluessel /> : null} />)} />,
  FGross: () => <Reihe b={[0, 0.25, 0.5, 0.75, 1, 1.04].map((g, i) => <W.Esszimmer key={i} f={10} gross={{tisch: g, teller: g, lehne: Math.min(1, g * 1.2), lampe: g}} />)} />,
  FKind: () => <Blatt><W.Esszimmer f={10} gross={1} figur={<W.Sv><FF.DuTisch x={470} y={960} s={0.9} f={10} alter={1} haltung="klammert" ausdruck="ruhig" blick={[0.3, -0.5]} /></W.Sv>} hinten={<W.Schluessel {...W.SCHLUESSEL.haken} art="haengt" pendel={6} />} vorn={<W.Kelle x={640} y={820} kloss />} /></Blatt>,
  FZuend: () => <Reihe b={[[0.4, 0], [1, 0], [1, 0.5], [1, 1]].map(([st, d], i) => <W.Zuendung key={i} steckt={st} dreh={d} />)} />,
  FFlut: () => <Reihe dunkel b={[0.12, 0.27, 0.42, 0.56, 0.72, 0.9].map((v, i) => <W.Flut key={i} wert={v} hell={<W.Zuendung dreh={1} />} nacht={<W.Hof x={600} y={640} z={1} f={20} mutter={mu(1)} />} />)} />,
  FHof: () => <Blatt><W.Hof x={600} y={640} z={1} f={20} mutter={mu(1)} /><UtN t="Dann fährst du." /></Blatt>,
  FHofK: () => <Blatt><W.Hof x={600} y={640} z={0.5} f={50} mutter={mu(0.5)} fahrt={0.4} weg={300} /><UtN t="Sie steht in der Tür" /></Blatt>,
  FFahrer: () => <Blatt><W.AutoVorn f={20} spiegel={1} streif={0.35} weg={400} mutterTuer={mu(0.3)} mutter={<FF.MutterLinie x={300} y={760} s={0.55} f={10} />} fahrer={<W.Sv><FF.DuSteuer x={650} y={640} s={0.7} f={10} lenkrad={<W.LenkradG />} /></W.Sv>} /><UtN t="vermisst du plötzlich alles." /></Blatt>,
  FRueck: () => <Blatt><W.Rueckbank f={20} mutter={mu(0.371)} junge={<W.Sv><FF.JungeHinten x={400} y={800} s={0.9} f={10} winkt={1} /></W.Sv>} /><UtN t="wie früher." /></Blatt>,
  FSpiegel: () => <Blatt><W.NachtLavur /><W.Rueckspiegel f={20} mutter={mu(0.567)} /><W.Schnee f={20} tiefen={[2]} menge={0.5} /><UtN t="noch in der Tür." /></Blatt>,
  FFrage: () => <Blatt><W.NachtLavur /><W.Rueckspiegel f={20} kipp={1} mutter={mu(0.24)} augen={<FF.SpiegelAugen x={-90} y={0} b={760} h={440} f={10} />} /><W.Pfeil x={270} /><W.Pfeil x={690} rechts an={false} /></Blatt>,
  FWende: () => <Reihe dunkel b={[0, 0.3, 0.5, 0.7, 0.85, 1].map((v, i) => <W.NachVorn key={i} f={20 + i * 5} wende={v} mutter={mu(0.6)} spiegelMutter={mu(0.26)} raum={raumK} />)} />,
  FRein: () => <Reihe dunkel b={[0.6, 1.1, 1.9, 2.7, 3.3, 3.6].map((z, i) => <W.Hof key={i} x={540} y={960 - 200 * (3.6 - z) / 3} z={z} f={10} raum={raumK} />)} />,
  FZ1: () => <Blatt><W.Zuendung dreh={0.4} pendel={-6} /></Blatt>,
  FNah: () => <Blatt><W.Esszimmer f={10} kam={{zx: 690, zy: 1105, bx: 540, by: 800, z: 2}} gross={{tisch: -1}} figur={duF()} unter={<W.Schluessel y={1130} />} /></Blatt>,
  FWende1: () => <Blatt><W.NachVorn f={30} wende={1} mutter={mu(0.6, {winkt: 0})} raum={raumK} /></Blatt>,
  FKlein: () => <AbsoluteFill style={{background: '#fff'}}>{[0.33, 0.2, 0.12].map((z, i) => <div key={i} style={{position: 'absolute', left: [20, 420, 680][i], top: 20, width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: '0 0'}}><W.CoverFamilie /></div>)}</AbsoluteFill>,
  CoverFamilie: W.CoverFamilie,
});
const TT = {ansicht: 'vorn' as const, text: 'HILF/MIR', textHinten: 'SIEH/MICH'};
Object.assign(S, {
  TSeite: () => <Blatt><V><T.TellerG x={300} y={300} b={437} /><T.TellerG x={760} y={300} b={345} schmutz={1} neige={-12} />
    <T.TellerStapelG x={280} y={800} b={437} anzahl={8} /><T.TellerStapelG x={780} y={800} b={345} anzahl={7} schmutz={1} />
    <T.TellerStapelG x={230} y={1300} b={230} anzahl={8} /><T.TellerStapelG x={540} y={1300} b={230} anzahl={8} schmutz={1} seed="z" /><T.TellerStapelG x={860} y={1300} b={300} anzahl={7} faehnchen="ICH" />
    {[0.2, 0.4, 0.6, 0.8].map((h, i) => <T.TellerStapelG key={i} x={150 + i * 260} y={1800} b={230} anzahl={8} huepf={h} />)}</V></Blatt>,
  Kue: () => <Blatt><V><T.KuecheTellerG ebene="hinten" inTuer={<path d="M 780 1200 C 760 900 790 830 830 800 C 800 740 810 650 860 645 C 910 650 920 740 890 800 C 930 830 960 900 940 1200 Z" fill="#F3EEE4" stroke="#8E877C" strokeWidth={5} />} />
    <path d="M 110 1200 C 110 1000 150 930 270 900 C 200 840 190 610 330 608 C 470 610 460 840 390 900 C 510 930 560 1000 556 1200" fill="none" stroke="#1B1916" strokeWidth={7} strokeDasharray="26 18" strokeLinecap="round" />
    <T.KuecheTellerG ebene="vorne" /><T.TellerStapelG x={640} y={1134} anzahl={7} huepf={0.25} /></V><Ut t="Weil du dich unsichtbar" /></Blatt>,
  KueS4: () => <Blatt><Kam zx={770} zy={1134} bx={540} by={1120} z={1.5}><V2><T.KuecheTellerG unten={T.kanteWelt(1236, 1134, 1120, 1.5)} kanteStrich={4} /><T.TellerStapelG x={640} y={1134} anzahl={7} /><T.TellerStapelG x={900} y={1134} anzahl={7} schmutz={1} seed="zw" /></V2></Kam></Blatt>,
  KueZ: () => <Reihe b={[0.1, 0.3, 0.5, 0.7, 0.9, 1].map((z, i) => <V key={i}><T.KuecheTellerG zeichnen={z} unten={i > 4 ? 2200 : 1236} /></V>)} />,
  Flu: () => <Blatt><V><T.FlurG /></V></Blatt>,
  WandT: () => <Blatt><div style={{position: 'absolute', left: 200}}><T.WandStueck /></div></Blatt>,
  Schr: () => <Reihe b={([[0, 0, 0, 1, 0, 0.6], [0, 0, 0, 1, 0, 1], [0.35, 0, 0, 1, 0, 1], [0.6, 0, 0, 1, 0, 1], [1, 0, 12, 1, 0, 1], [1, 1, 14, 1, 2.2, 1], [1, 1, 14, 0.7, 2.2, 1], [1, 1, 14, 0.35, 2.2, 1]] as number[][]).slice(0, 9).map(([sp, de, n, z, sc, au], i) => <V key={i}><path d="M 0 1150 H 1080" stroke="#1B1916" strokeWidth={6} />
    <T.SchrankWand ebene="hinten" spalt={sp} deckel={de} zeichnen={z} />{n > 0 && <T.TellerStapelG x={490} y={1150} b={300} anzahl={n} />}<T.SchrankWand ebene="vorne" spalt={sp} deckel={de} schief={sc} schildAuf={au} zeichnen={z} />
    {n === 0 && [225, 755].map((x) => <T.TellerStapelG key={x} x={x} y={1150} b={300} anzahl={7} faehnchen="ICH" />)}</V>)} />,
  SchrG: () => <Blatt><Kam zx={490} zy={900} bx={540} by={960} z={2.3}><V2><path d="M -200 1150 H 1300" stroke="#1B1916" strokeWidth={5} /><T.SchrankWand ebene="hinten" spalt={1} /><T.TellerStapelG x={490} y={1150} b={300} anzahl={7} schatten={false} /><T.SchrankWand ebene="vorne" spalt={1} /></V2></Kam></Blatt>,
  Klein: () => <AbsoluteFill style={{background: '#fff'}}>{[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 20 + i * 350, top: 20, width: 1080, height: 1920, transform: 'scale(0.3334)', transformOrigin: '0 0', background: '#F3EEE4', overflow: 'hidden'}}>{i === 0 ? <V><T.KuecheTellerG /><T.TellerStapelG x={640} y={1134} anzahl={7} huepf={0.25} /></V> : i === 1 ? <V><T.FlurG inTuer={<g transform="translate(600 495) scale(0.24)"><T.KuecheTellerG unten={2240} kanteStrich={0} /></g>} /></V> : <T.CoverTeller />}</div>)}</AbsoluteFill>,
  Dreh: () => <Blatt><V>{[0.4, 0.45, 0.48, 0.5, 0.52, 0.55, 0.6, 0.66, 1.5].map((d, i) => <T.TellerG key={i} x={200 + (i % 3) * 340} y={300 + Math.floor(i / 3) * 480} b={440} {...TT} drehung={d} />)}
    {[0.1, 0.3, 0.5, 0.8].map((k, i) => <T.TellerStapelG key={i} x={150 + i * 260} y={1800} anzahl={7} kreisel={k} />)}</V></Blatt>,
  Zusammen: () => <Blatt><V><T.KuecheTellerG ebene="hinten" inTuer={<Z.Andere x={860} y={640 + 690 * 0.34} s={0.34} f={0} beutel={1} />} /><Z.DuTeller x={330} y={760} s={1} f={0} pose="schlag" heben={0} ausdruck="genervt" /><T.KuecheTellerG ebene="vorne" /><T.TellerStapelG {...T.KUECHE.stapel} anzahl={7} huepf={0.25} /></V></Blatt>,
  T5: () => <Reihe b={[0.2, 0.5, 0.75].map((p, i) => <Vorbeifahrt key={i} p={p} alt={<T.KuecheTeller />} neu={<T.Flur />} gegenstand={<T.WandStueck />} breite={T.WAND_BREITE} naht={T.WAND_NAHT} richtung={-1} />)} />,
  CoverT: T.CoverTeller,
  TVorn: () => <Blatt><V><T.TellerG x={270} y={260} b={440} {...TT} /><T.TellerG x={800} y={260} b={440} {...TT} drehung={1} />
    {[0.12, 0.25, 0.38, 0.47, 0.53, 0.62, 0.75, 0.88].map((d, i) => <T.TellerG key={i} x={150 + (i % 4) * 260} y={750 + Math.floor(i / 4) * 460} b={400} {...TT} drehung={d} />)}
    <T.TellerG x={270} y={1660} b={420} ansicht="vorn" schmutz={1} /><T.TellerG x={800} y={1660} b={420} ansicht="vorn" /></V></Blatt>,
});
registerRoot(() => <>{Object.entries(S).map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={1} fps={30} width={1080} height={1920} />)}</>);
