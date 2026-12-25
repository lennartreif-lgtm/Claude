import React from 'react';
// @ts-expect-error react-dom liegt ohne Typen vor
import {renderToStaticMarkup} from 'react-dom/server';
import {DuKopf, MannKopf, Feder, Hand3, HAND_POSEN, DuReal, MannKapuze, RueckenReal, HandReal, MASS} from '../components/Realfiguren';
import {DuTeller, Andere, TellerHand, duTellerHand, DU_TELLER} from '../components/TellerFiguren';
import {TellerG, TellerStapelG, stapelOben} from '../components/TellerWelt';

// Übungsblätter für Realfiguren.tsx. blatt(name) liefert fertiges SVG für die schnelle Vorschau ohne Remotion.
const G: React.FC<{x: number; y: number; s?: number; children: React.ReactNode}> = ({x, y, s = 1, children}) => <g transform={`translate(${x} ${y}) scale(${s})`}><Feder.Provider value={Math.min(1.25, Math.max(s, 0.6, Math.min(0.8, s * 1.6))) / Math.max(0.2, s)}>{children}</Feder.Provider></g>;
const T: React.FC<{x: number; y: number; t: string}> = ({x, y, t}) => <text x={x} y={y} fontFamily="Inter Tight" fontWeight={800} fontSize={44} fill="#1B1916">{t}</text>;
const t2 = (x: number, y: number, t: string, a: 'start' | 'middle' | 'end' = 'start', c = '#1B1916') => <text x={x} y={y} textAnchor={a} fontFamily="Inter Tight" fontWeight={700} fontSize={24} fill={c}>{t}</text>;
const kz = (v: number) => v.toFixed(2).replace('.', ',');
// Kontrollraster: Linien je Kopfhöhe, rote Marken für die Zielmaße. faktor verkürzt die Breiten bei gedrehtem Rumpf. Ursprung wie bei den Figuren
const Raster: React.FC<{x: number; y: number; bis: number; breite: number; faktor?: number; mitte?: number; bein?: boolean; c?: string}> = ({x, y, bis, breite, faktor = 1, mitte = 0, bein, c = '#C8372D'}) => {
  const H = MASS.kopf, Y = (t: number) => y - 24 + MASS.scheitel + t * H, r = c, o = {stroke: r, strokeWidth: 3, fill: 'none'};
  const quer = (t: number, b: number, n: string) => <g key={n}><path d={`M ${x + mitte - (b * H * faktor) / 2} ${Y(t) - 14} v 28 M ${x + mitte + (b * H * faktor) / 2} ${Y(t) - 14} v 28 M ${x + mitte - (b * H * faktor) / 2} ${Y(t)} H ${x + mitte + (b * H * faktor) / 2}`} {...o} /><rect x={x + mitte - 88} y={Y(t) - 34} width={176} height={29} fill="#F3EEE4" /><text x={x + mitte} y={Y(t) - 12} textAnchor="middle" fontFamily="Inter Tight" fontWeight={700} fontSize={22} fill={r}>{n + ' ' + kz(b * faktor)}</text></g>;
  const hoehe = ([['Schulterpunkt', MASS.schulterpunkt], ['Ellbogen', MASS.ellbogen], ['Handgelenk', MASS.handgelenk], ['Schritt', MASS.schritt], ['Fingerspitzen', MASS.finger], ['Knie', MASS.knie], ['Sohle', MASS.sohle]] as [string, number][]).filter(([n, v]) => v <= bis && (bein || !['Schritt', 'Knie', 'Sohle'].includes(n)));
  return <g>
    {Array.from({length: Math.floor(bis) + 1}, (_, i) => <g key={i}><path d={`M ${x - breite} ${Y(i)} H ${x + breite}`} stroke="#8E877C" strokeWidth={2} strokeDasharray="10 8" />{t2(x - breite - 12, Y(i) + 8, i + ' H', 'end', '#8E877C')}</g>)}
    {hoehe.map(([n, v]) => <g key={n}><path d={`M ${x + breite - 80} ${Y(v)} H ${x + breite}`} {...o} />{t2(x + breite + 10, Y(v) + 8, n + ' ' + kz(v), 'start', r)}</g>)}
    {quer(1.75, MASS.bSchulter, 'Schulter')}{quer(2.02, MASS.bBrust, 'Brust')}{quer(MASS.taille, MASS.bTaille, 'Taille')}{quer(3.25, MASS.bHuefte, 'Hüfte')}
  </g>;
};
const HV = (x: number, y: number, n: React.ReactNode, i: number, b = 640, h = 640) => <svg key={i} x={x} y={y} width={b} height={h} viewBox={`0 0 ${b} ${h}`}>{n}</svg>;
const BLAETTER: Record<string, [number, number, React.ReactNode]> = {
  duk: [1800, 1160, <>{(['selbstsicher', 'ertappt', 'zoegernd', 'nachdenklich', 'neutral', 'freundlich'] as const).map((a, i) => <G key={a} x={280 + (i % 3) * 600} y={300 + Math.floor(i / 3) * 560} s={1.8}><DuKopf ausdruck={a} k={a} blick={[0.7, 0]} /></G>)}</>],
  mak: [1800, 1160, <>{[[0, 1], [22, 1], [36, 1], [0, 0], [22, 0], [36, 0]].map(([d, kp], i) => <G key={i} x={280 + (i % 3) * 600} y={310 + Math.floor(i / 3) * 570} s={1.6}><MannKopf dreh={d} kapuze={!!kp} ausdruck={i % 2 ? 'neutral' : 'freundlich'} k={'m' + i} /></G>)}</>],
  ha: [1800, 1200, <>{([['zeigt', [-1, 0.1, 0.1], [0, -0.6, 0.8]], ['zeigt', [-0.9, -0.2, 0.4], [0.2, -0.9, 0.4]], ['locker', [0.05, 1, 0.1], [0.4, 0, 0.9]], ['faust', [0.1, 1, 0], [0.75, 0, 0.6]], ['haelt', [-0.35, -1, 0.1], [0.2, 0.1, -1]], ['offen', [0, -1, 0], [0, 0, 1]], ['offen', [0, -1, 0], [0, 0, -1]], ['kinn', [-0.5, -1, 0], [0.7, -0.2, 0.7]]] as any[]).map(([p, v, n], i) => <G key={i} x={230 + (i % 4) * 440 + (v[0] < -0.8 ? 120 : 0)} y={(v[1] > 0.5 ? 180 : v[1] < -0.5 ? 440 : 300) + Math.floor(i / 4) * 600} s={1.7}><Hand3 pose={HAND_POSEN[p]} v={v} n={n} k={'h' + i} /></G>)}</>],
  du: [2500, 1300, <>{(['selbstsicher', 'ertappt', 'zoegernd', 'nachdenklich'] as const).map((a, i) => <DuReal key={a} x={300 + i * 620} y={230} s={1} ausdruck={a} k={'D' + i} f={0} blick={a === 'ertappt' ? [0, 0] : a === 'zoegernd' ? [0.9, 0.4] : a === 'nachdenklich' ? [0.9, -0.7] : [0.2, 0]} />)}</>],
  dun: [2000, 1000, <>{(['nachdenklich', 'ertappt', 'neutral'] as const).map((a, i) => <DuReal key={a} x={300 + i * 660} y={310} s={1.7} ausdruck={a} k={'N' + i} f={0} blick={a === 'ertappt' ? [0, 0] : [0.9, -0.5]} />)}</>],
  ma: [2500, 1240, <>{([[0, true, 'neutral'], [26, true, 'freundlich'], [0, false, 'freundlich'], [26, false, 'neutral']] as const).map(([d, kp, a], i) => <MannKapuze key={i} x={310 + i * 625} y={230} dreh={d} kapuze={kp} ausdruck={a} k={'M' + i} haltung={i === 2 ? 'gruss' : i === 3 ? 'verschraenkt' : 'haengt'} />)}</>],
  ru: [2100, 2200, <><RueckenReal x={350} y={260} k="r1" /><RueckenReal x={1050} y={260} haar="kurz" haarFarbe="#1B1916" kopf={1} dreh={0.8} k="r2" haltung="taschen" /><RueckenReal x={1750} y={260} haarFarbe="#8E877C" farbe="#F3EEE4" kopf={0.6} k="r3" /></>],
  hr: [2000, 1000, <><HandReal x={330} y={360} s={1.7} art="foto" k="q1" /><HandReal x={760} y={330} s={1.7} art="zeigt" k="q2" /><HandReal x={1760} y={560} s={1.7} art="faust" k="q3" /></>],
  bew: [2600, 1900, <>{(['selbstsicher', 'ertappt', 'zoegernd', 'nachdenklich'] as const).map((a, i) => [0, 0.35, 0.65, 1].map((t, j) => <DuReal key={a + j} x={(j + 0.5) * 325 + (i % 2) * 1300} y={130 + Math.floor(i / 2) * 950} s={0.62} ausdruck="neutral" nach={a} uebergang={t} haltung={(['verschraenkt', 'haende_hoch', 'nacken', 'kinn'] as const)[i]} arm={t} k={'B' + i + j} />))}</>],
  alle: [2600, 5700, <>
    <T x={60} y={90} t="Du: selbstsicher, ertappt, zögernd, nachdenklich" />
    {(['selbstsicher', 'ertappt', 'zoegernd', 'nachdenklich'] as const).map((a, i) => <DuReal key={a} x={330 + i * 640} y={320} s={0.94} ausdruck={a} k={'A' + i} blick={a === 'ertappt' ? [0, 0] : a === 'zoegernd' ? [0.9, 0.4] : a === 'nachdenklich' ? [0.9, -0.7] : [0.2, 0]} />)}
    <T x={60} y={1470} t="Mann mit Kapuze: frontal, gedreht, dieselbe Person im Hemd" />
    {([[0, true, 'neutral', 'haengt'], [26, true, 'freundlich', 'haengt'], [0, false, 'freundlich', 'gruss'], [26, false, 'neutral', 'verschraenkt']] as const).map(([d, kp, a, h], i) => <MannKapuze key={i} x={330 + i * 640} y={1720} s={0.94} dreh={d} kapuze={kp} ausdruck={a} haltung={h} k={'AM' + i} />)}
    <T x={60} y={2900} t="Von hinten: hängende Arme, Hände in den Taschen, Kopf gesenkt" />
    <RueckenReal x={440} y={3130} s={0.94} haar="mittel" haarFarbe="#8E877C" k="ar1" /><RueckenReal x={1300} y={3130} s={0.94} haar="kurz" haarFarbe="#1B1916" kopf={1} dreh={0.8} haltung="taschen" k="ar2" /><RueckenReal x={2160} y={3130} s={0.94} haarFarbe="#F3EEE4" farbe="#F3EEE4" kopf={0} k="ar3" />
    <T x={60} y={5010} t="Hände: hält Foto, zeigt, lockere Faust" />
    <HandReal x={360} y={5250} s={1.25} art="foto" k="ah1" lang={220} /><HandReal x={1000} y={5270} s={1.5} art="zeigt" lang={300} k="ah2" /><HandReal x={2240} y={5330} s={1.5} art="faust" lang={210} k="ah3" />
  </>],
  masse: [3260, 2240, <>
    <T x={60} y={90} t="Kontrolle: Raster in Kopfhöhen (H = Scheitel bis Kinn), Zielmaße als Marken" />
    <RueckenReal x={560} y={330} k="Q1" haarFarbe="#8E877C" /><Raster x={560} y={330} bis={7.5} breite={350} bein />
    <MannKapuze x={1570} y={330} k="Q2" /><Raster x={1570} y={330} bis={5} breite={350} />
    <DuReal x={2540} y={330} haltung="haengt" ausdruck="freundlich" blick={[0.1, 0]} k="Q3" /><Raster x={2540} y={330} bis={5} breite={350} faktor={0.91} mitte={4} c="#1B1916" />
    <T x={1220} y={1680} t="Von hinten: ganze Figur" /><T x={1220} y={1750} t="Mann mit Kapuze: frontal" /><T x={1220} y={1820} t="Du: 26 Grad gedreht, Breiten mal 0,91" />
  </>],
  ganz: [2700, 2160, <><RueckenReal x={450} y={260} k="g1" haar="mittel" haarFarbe="#8E877C" /><RueckenReal x={1350} y={260} haarFarbe="#1B1916" haltung="taschen" kopf={1} dreh={0.7} k="g2" /><RueckenReal x={2250} y={260} haarFarbe="#F3EEE4" farbe="#C8372D" kopf={0.1} k="g3" /></>],
  vergleich: [2160, 3040, <>
    <T x={60} y={100} t="VORHER" /><T x={1140} y={100} t="NACHHER" />
    {[1000, 2140].map((y) => <path key={y} d={`M 60 ${y} H 2100`} stroke="#8E877C" strokeWidth={3} />)}<path d="M 1080 60 V 2980" stroke="#8E877C" strokeWidth={3} />
    <svg x={0} y={130} width={1070} height={860} viewBox="0 0 1070 860">{(() => { const q = duTellerHand('halten'), s = 1.05; return <><DuTeller f={0} x={600} y={230} s={s} pose="halten" ausdruck="gelassen" blick={[-0.7, 0]} /><g transform={`translate(${600 + q[0] * s} ${230 + q[1] * s}) scale(${s})`}><TellerG ansicht="vorn" b={DU_TELLER.r * 2} /></g><DuTeller f={0} x={600} y={230} s={s} pose="halten" ausdruck="gelassen" blick={[-0.7, 0]} ebene="vorne" /></>; })()}</svg>
    <svg x={1090} y={130} width={1070} height={860} viewBox="0 0 1070 860"><DuReal x={520} y={230} s={1.05} ausdruck="selbstsicher" blick={[0.1, 0]} k="V1" /></svg>
    <svg x={0} y={1020} width={1070} height={1110} viewBox="0 0 1070 1110"><Andere f={0} x={540} y={560} s={0.78} beutel={1} /></svg>
    <svg x={1090} y={1020} width={1070} height={1110} viewBox="0 0 1070 1110"><RueckenReal x={520} y={165} s={0.76} haarFarbe="#F3EEE4" kopf={0.5} k="V2" /></svg>
    <svg x={0} y={2160} width={1070} height={860} viewBox="0 0 1070 860"><TellerStapelG x={430} y={440 + stapelOben(7, 300) * 1.5} b={450} anzahl={7} /><TellerHand f={0} x={330} y={330} s={1.9} legen={0.5} aermel="papier" /></svg>
    <svg x={1090} y={2160} width={1070} height={860} viewBox="0 0 1070 860"><HandReal x={330} y={300} s={1.7} art="foto" farbe="#F3EEE4" k="V3" /></svg>
  </>],
  klein: [1512, 860, <>
    {(['selbstsicher', 'ertappt', 'zoegernd', 'nachdenklich'] as const).map((a, i) => <DuReal key={a} x={100 + i * 216} y={100} s={0.27} ausdruck={a} k={'K' + i} blick={a === 'ertappt' ? [0, 0] : [0.7, 0.2]} />)}
    <MannKapuze x={970} y={100} s={0.27} k="K5" /><MannKapuze x={1190} y={100} s={0.27} dreh={26} kapuze={false} ausdruck="freundlich" haltung="gruss" k="K6" /><RueckenReal x={1410} y={100} s={0.27} k="K7" />
    <g transform="translate(1512 430) scale(-1 1)">{(['selbstsicher', 'ertappt', 'zoegernd', 'nachdenklich'] as const).map((a, i) => <DuReal key={a} x={100 + i * 216} y={100} s={0.27} ausdruck={a} k={'L' + i} blick={a === 'ertappt' ? [0, 0] : [0.7, 0.2]} />)}<HandReal x={960} y={100} s={0.4} art="foto" k="L5" /><HandReal x={1130} y={110} s={0.4} art="zeigt" k="L6" /><HandReal x={1430} y={150} s={0.4} art="faust" k="L7" /></g>
  </>],
  h1: [2560, 1280, <>{([['selbstsicher', 26, 0], ['ertappt', 26, 0], ['zoegernd', 26, 0], ['nachdenklich', 26, 0], ['freundlich', 15, 0], ['neutral', 34, 0], ['neutral', 26, -9], ['neutral', 26, 9]] as const).map(([a, d, n], i) => HV((i % 4) * 640, Math.floor(i / 4) * 640, <DuReal x={320} y={170} s={1.9} ausdruck={a} dreh={d} nick={n} haltung={i > 3 ? 'haengt' : undefined} k={'h1' + i} />, i))}</>],
  h2: [2560, 1280, <>{([[0, false, 'haengt', 0], [15, false, 'haengt', 0], [26, false, 'verschraenkt', 0], [35, false, 'haengt', 0], [0, true, 'haengt', 0], [26, true, 'haengt', 0], [0, false, 'gruss', -9], [26, false, 'haengt', 9]] as const).map(([d, kp, h, n], i) => HV((i % 4) * 640, Math.floor(i / 4) * 640, <MannKapuze x={320} y={170} s={1.9} dreh={d} nick={n} kapuze={kp} haltung={h} k={'h2' + i} />, i))}</>],
  h3: [1920, 1280, <>{([[0, 0, 0], [0.6, 0, 0], [1, 0.8, 0], [0.5, -0.8, 0], [0.6, 0, 1], [0, 0, 1]] as const).map(([kp, d, sch], i) => HV((i % 3) * 640, Math.floor(i / 3) * 640, <RueckenReal x={320} y={170} s={1.9} kopf={kp} dreh={d} schulter={sch} haar={i % 2 ? 'mittel' : 'kurz'} haarFarbe={['#8E877C', '#1B1916', '#F3EEE4'][i % 3]} farbe={i === 4 ? '#F3EEE4' : i === 5 ? '#C8372D' : '#8E877C'} k={'h3' + i} />, i))}</>],
  // Hals im Vergleich: Spalte eins kommt aus dem alten Stand und wird beim Zusammensetzen eingefügt
  hals: [900, 2520, <>{[<DuReal x={400} y={230} s={2} ausdruck="selbstsicher" haltung="haengt" k="H1" />, <RueckenReal x={450} y={230} s={2} haarFarbe="#8E877C" haar="mittel" k="H2" />, <MannKapuze x={450} y={230} s={2} kapuze={false} ausdruck="freundlich" k="H3" />].map((n, i) => HV(0, i * 840, n, i, 900, 820))}</>],
  hk: [1800, 720, <>{([['#F3EEE4', 'mittel'], ['#1B1916', 'kurz'], ['#8E877C', 'mittel']] as const).map(([c, h], i) => <RueckenReal key={i} x={300 + i * 600} y={330} s={2} haarFarbe={c} haar={h} kopf={[0.6, 1, 0][i]} dreh={[0, 0.8, -0.5][i]} k={'hk' + i} />)}</>],
  mimik: [2400, 1500, <>
    {([[30, 0, 0], [30, 0.5, 0], [30, 1, 0], [30, 0, 0.5], [30, 0, 1], [34, 0, 0], [15, 0, 0], [24, 0, 0]] as const).map(([d, b, m], i) => <g key={i}><DuReal x={170 + i * 295} y={200} s={0.9} dreh={d} blink={b} sprich={m} haltung="haengt" ausdruck="neutral" blick={[0, 0]} k={'m' + i} /><rect x={i * 295} y={560} width={300} height={940} fill="#F3EEE4" /></g>)}
    {([[0, 0, 0], [0, 1, 0], [0, 0, 1], [26, 0.5, 0], [26, 0, 1], [-26, 0, 0], [-26, 0, 0], [35, 0, 0]] as const).map(([d, b, m], i) => <g key={i}><MannKapuze x={170 + i * 295} y={860} s={0.9} dreh={d} blink={b} sprich={m} kapuze={i % 2 === 0} blick={[0, 0]} k={'n' + i} /></g>)}
  </>],
  rbew: [2400, 1700, <>{([0, 0.2, 0.4, 0.6, 0.8, 1]).map((t, i) => <g key={i}>
    <RueckenReal x={200 + i * 400} y={130} s={0.6} beine={false} kopf={t} k={'rk' + i} /><RueckenReal x={200 + i * 400} y={690} s={0.6} beine={false} dreh={-1 + 2 * t} haar="mittel" haarFarbe="#8E877C" farbe="#F3EEE4" k={'rd' + i} /><RueckenReal x={200 + i * 400} y={1250} s={0.6} beine={false} schulter={t} haltung="taschen" haarFarbe="#F3EEE4" k={'rs' + i} /></g>)}</>],
  habew: [2400, 1300, <>{([0, 0.2, 0.4, 0.6, 0.8, 1]).map((t, i) => <g key={i}><HandReal x={160 + i * 390} y={190} s={0.9} art="foto" auf={t} lang={180} k={'hf' + i} /><HandReal x={70 + i * 390} y={560} s={1.1} art="zeigt" auf={t} lang={120} k={'hz' + i} /><HandReal x={190 + i * 390} y={900} s={1.4} art="faust" auf={t} lang={130} k={'hx' + i} /></g>)}</>],
};
export const blatt = (n: string) => { const [w, h, c] = BLAETTER[n]; return {w, h, svg: renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>{c}</svg>)}; };
