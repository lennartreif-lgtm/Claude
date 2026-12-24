// Paket 38 "Familie geht über alles", Psycho-Falle #11 (24.12.2026). Die Bilder sind gemalt und als Film gerechnet (tools/gemalt/familie38.py → public/ep-familie/film.mp4).
// Hier liegen nur Schrift, Sprechblase, Untertitel, Handy mit Folgen-Szene und Ton darüber. Frame 0 = letzter Frame.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import tl from '../public/ep-familie/timeline.json';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad} from './components/Haus';
import {SW} from './components/SchonWelt';
import {TikTokKommentare, textBreite, KANAL} from './components/AppEcht';
import {Kam, Pt, RUHE, Kamera, cl, mix, mixZ, io, ein, aus, sanft, seg, federSchwing, schlag, umPunkt, zoomUm} from './components/Kamera';

type Wd = {text: string; start: number; end: number; line: number};
const {papier: P, tusche: K, grau: G, rot: R} = SW;
const E = tl.ev as Record<string, number>;
const WORDS = tl.words as Wd[];
const FPS = 30;
export const FAMILIE_FRAMES = Math.round((WORDS[WORDS.length - 1].end + 0.28) * FPS);
const LT = (FAMILIE_FRAMES - 1) / FPS;
const fr = (s: number) => Math.round(s * FPS) / FPS;
const auf = (s: number) => Math.floor(s * FPS) / FPS;
const weich = (u: number) => 0.5 * io(u) + 0.5 * sanft(u);
const kamMix = (a: Kam, b: Kam, u: number): Kam => ({cx: mix(a.cx, b.cx, u), cy: mix(a.cy, b.cy, u), z: mixZ(a.z, b.z, u)});
const n2 = (v: number) => +v.toFixed(2);
const FRESSE = auf(E.fresse0), MIT = E.mit0, Z2 = E.z1, DANKE = E.danke2, JAJA = E.jaja2;
const JA = auf(E.ja11), NEIN = auf(E.nein11), KREIS = fr(33.05), KREIS_D = 0.28;
const T9A = fr(KREIS + KREIS_D + 0.55), T9E = T9A + 15 / FPS, WEG = T9A - 0.06;
const TAP = fr(E.mir12 + 0.01), WENDE = fr(E.warum12), RUECK_E = WENDE + 26 / FPS;
const T10A = 37.17, VOLL = 37.72; // das Handy wächst wieder zum ganzen Bild, danach fährt der Film durch die Tür
const MAL = E.mal13;
const Svg: React.FC<{children?: React.ReactNode; clip?: string}> = ({children, clip}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: clip ? 'hidden' : 'visible', clipPath: clip}}>{children}</svg>
);
const Rot: React.FC<{d: string; p: number; size?: number; seed: string}> = ({d, p, size = 16, seed}) => p <= 0 ? null : <Svg><Ink d={d} p={p} size={size} color={R} seed={seed} /></Svg>;
/** Zeichenhand mit Rotstift, Spitze bei x, y (Bild aus tools/strich/hand.py) */
const Zeichenhand: React.FC<{x: number; y: number; dreh?: number; s?: number}> = ({x, y, dreh = 24, s = 0.8}) => <Img src={staticFile('ep-familie/hand_rot.png')} style={{position: 'absolute', left: x - 339, top: y - 447, width: 2250, height: 2850, maxWidth: 'none', transformOrigin: '339px 447px', transform: `rotate(${n2(dreh)}deg) scale(${s})`, filter: 'drop-shadow(26px 34px 0 rgba(27,25,22,0.12))'}} />;
const knall = (t: number, a: number) => mix(1.3, 1, federSchwing(t - a, 13, 22));
const Zeile: React.FC<{y: number; x?: number; b?: number; children: React.ReactNode}> = ({y, x = 70, b = 880, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: b, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, lineHeight: 1, whiteSpace: 'nowrap'}}>{children}</div>
);

// ---------- PLATZHALTER: fehlt noch in der Welt (illustrator) ----------

// ---------- Folgen (Zeile 13): der Film läuft als Video im gemalten Handy ----------
const D = {x: 266, y: 204, w: 552, h: 1244, r: 0}; // Display im gemalten Bild, 1080 x 1920
const UI = 390, US = D.w / UI, UH = D.h / US;
const KN_BILD: Pt = [D.x + 358 * US, D.y + (UH - 330 + 22) * US];
const K_KNOPF: Kam = umPunkt(KN_BILD, [690, 900], 1.5);
const DM: Pt = [D.x + D.w / 2, D.y + D.h / 2], FS = Math.max(D.w / 1080, D.h / 1920);
const K_VOLL: Kam = umPunkt(DM, [540, 960], 1 / FS);
const FilmQuelle = React.createContext('film.mp4');
const Film: React.FC = () => <OffthreadVideo src={staticFile(`ep-familie/${React.useContext(FilmQuelle)}`)} muted style={{width: 1080, height: 1920, display: 'block'}} />;
const Handy: React.FC<{t: number}> = ({t}) => {
  const p9 = seg(t, T9A, T9E, weich), p10 = seg(t, T10A, VOLL, sanft), hin = seg(t, T9E - 0.1, TAP - 0.02, io), zur = seg(t, WENDE, RUECK_E, sanft), n = hin * (1 - zur);
  const k0 = kamMix(kamMix(K_VOLL, RUHE, p9), K_KNOPF, n), k = p10 > 0 ? kamMix(k0, K_VOLL, p10) : zoomUm(k0, [690, 900], mix(1, 1.02, n));
  const dt = t - TAP, punkt = dt > -0.08 && dt < 0.4 ? {r: 26 + 20 * seg(dt, 0, 0.4, io), o: 0.42 * (dt < 0 ? (dt + 0.08) / 0.08 : 1 - seg(dt, 0.05, 0.4, io))} : null;
  const ui = seg(t, T9A + 0.55 * (T9E - T9A), T9E + 0.06, io) * (1 - seg(t, T10A, T10A + 0.22, io)), neig = 1.4 * Math.sin(Math.PI * seg(t, WENDE, WENDE + 0.9, sanft));
  const da = Math.min(p9, 1 - p10), rahmen = seg(da, 0.005, 0.16, io);
  const video = (bw: number, bh: number) => { const s = Math.max(bw / 1080, bh / 1920); return <div style={{position: 'relative', width: bw, height: bh, overflow: 'hidden', background: '#1D1A16'}}><div style={{position: 'absolute', left: bw / 2 - 540 * s, top: bh / 2 - 960 * s, width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${s.toFixed(5)})`}}><Film /></div></div>; };
  return <Kamera k={k}><div style={{position: 'absolute', inset: 0, transformOrigin: '540px 900px', transform: `rotate(${n2(neig)}deg)`}}>
    {/* Der Film liegt immer unter dem gemalten Handy. Kerbe, runde Ecken und Finger verdecken ihn, das Handy selbst blendet in wenigen Bildern ein */}
    <div style={{position: 'absolute', left: DM[0] - 540 * FS, top: D.y, width: 1080 * FS, height: D.h, overflow: 'hidden', background: '#1D1A16'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${FS.toFixed(5)})`}}><Film /></div>
    </div>
    {ui > 0 && <div style={{position: 'absolute', left: D.x, top: D.y, width: UI, height: UH, transformOrigin: '0 0', transform: `scale(${US.toFixed(5)})`, overflow: 'hidden', opacity: ui}}>
      <TikTokKommentare w={UI} h={UH} offen={0} thema="dunkel" insel={false} eigen folgen={dt >= 0 ? dt : undefined} kanal={KANAL.name} beschreibung="Dreht er um? #psychofalle" video={video} />
    </div>}
    <Img src={staticFile('ep-familie/handy.png')} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: rahmen}} />
    </div>
    {punkt && <div style={{position: 'absolute', left: KN_BILD[0] - punkt.r, top: KN_BILD[1] - punkt.r, width: punkt.r * 2, height: punkt.r * 2, borderRadius: '50%', background: '#FFFFFF', opacity: punkt.o}} />}
  </Kamera>;
};

// ---------- Blase und Plakette ----------
const MUND: Pt = [492, 846];
const BL = {x: 510, y: 372, b: 760, h: 254, fs: 96}, PLK = {x: 510, y0: 232, h: 286, b: 740};
const FRESSE_PX = 152, FRESSE_W = textBreite('FRESSE', FRESSE_PX, 800) - 30;
const blasenPfad = (unten: number, h: number, zip: number, sp: Pt) => {
  const l = BL.x - BL.b / 2, re = BL.x + BL.b / 2, r = Math.min(84, h / 2), o = unten - h, mx = 570, hw = 40;
  const tx = mix(mx, sp[0], zip), ty = mix(unten, sp[1], zip), dy = ty - unten;
  const zipfel = zip < 0.06 ? '' : `H ${mx + hw} Q ${n2(mx + hw - 10 * zip)} ${n2(unten + dy * 0.6)} ${n2(tx)} ${n2(ty)} Q ${n2(mx - hw + 18 * zip)} ${n2(unten + dy * 0.52)} ${mx - hw} ${n2(unten)} `;
  return `M ${l + r} ${n2(o)} H ${re - r} Q ${re} ${n2(o)} ${re} ${n2(o + r)} V ${n2(unten - r)} Q ${re} ${n2(unten)} ${re - r} ${n2(unten)} ${zipfel}H ${l + r} Q ${l} ${n2(unten)} ${l} ${n2(unten - r)} V ${n2(o + r)} Q ${l} ${n2(o)} ${l + r} ${n2(o)} Z`;
};
const huepf = (t: number, a: number) => 1 + 0.07 * Math.sin(Math.PI * cl((t - a) / 0.2));
const Blase: React.FC<{t?: number; h?: number; s?: number; zip?: number; sp?: Pt}> = ({t = -1, h = BL.h, s = 1, zip = 1, sp = MUND}) => {
  const u = h / BL.h, unten = BL.y + BL.h / 2 + 26 * (1 - Math.min(1, u)), pf = blasenPfad(unten, h, zip, sp);
  const W: React.FC<{a: number; last?: boolean; children: React.ReactNode}> = ({a, last, children}) => <span style={{display: 'inline-block', fontSize: BL.fs, letterSpacing: -3, color: K, marginRight: last ? 0 : BL.fs * 0.22, transform: `scale(${huepf(t, a).toFixed(4)})`, transformOrigin: '50% 60%'}}>{children}</span>;
  return <div style={{position: 'absolute', inset: 0, transformOrigin: `${n2(sp[0])}px ${n2(sp[1])}px`, transform: `scale(${s.toFixed(4)})`}}>
    <Svg><path d={pf} fill={P} stroke={K} strokeWidth={6} strokeLinejoin="round" /><Ink d={pf} size={8} color={K} seed="blase" /></Svg>
    {u > 0.1 && <div style={{position: 'absolute', inset: 0, transformOrigin: `${BL.x}px ${BL.y + BL.h / 2}px`, transform: `translateY(${n2(unten - BL.y - BL.h / 2)}px) scaleY(${u.toFixed(4)})`}}>
      <Zeile y={BL.y - 112}><W a={E.familie0}>FAMILIE</W><W a={E.geht0} last>GEHT</W></Zeile><Zeile y={BL.y - 2}><W a={E.ueber0}>ÜBER</W><W a={E.alles0} last>ALLES.</W></Zeile></div>}
  </div>;
};
const Hook: React.FC<{t: number}> = ({t}) => {
  const LANDE = FRESSE - 3 / FPS, AUFA = MIT + 0.12, fall = seg(t, 3 / FPS, LANDE, ein), weg = seg(t, MIT, MIT + 0.22, ein), strich = seg(t, FRESSE, FRESSE + 0.3, aus);
  const h = t < AUFA ? Math.max(40, Math.min(BL.h, BL.y + BL.h / 2 + 8 - (PLK.y0 + PLK.h - 640 * (1 - fall)))) : Math.max(40, mix(40, BL.h, federSchwing(t - AUFA, 9, 17)));
  const zip = t < AUFA ? 1 - seg(t, LANDE - 0.1, LANDE, io) : seg(t, AUFA + 0.04, AUFA + 0.26, aus), zu = seg(t, Z2 - 0.32, Z2 - 0.1, ein); // zieht sich in den Mund zurück, bevor die Rückfahrt schnell wird
  const zuck = 1 + 0.035 * Math.sin(Math.PI * cl(t / 0.17));
  return <>
    {zu < 1 && <Blase t={t} h={h} s={zu > 0 ? 1 - zu : zuck} zip={zip} sp={MUND} />}
    {fall > 0 && weg < 1 && <div style={{position: 'absolute', inset: 0, transformOrigin: '510px 372px', transform: `translateY(${n2(-640 * (1 - fall) - 700 * weg)}px) rotate(${n2(-1.4 + 2.6 * (1 - fall) + 6 * weg)}deg) scale(${schlag(t, FRESSE, 0.05).toFixed(4)})`}}>
      <Svg><rect x={PLK.x - PLK.b / 2} y={PLK.y0} width={PLK.b} height={PLK.h} rx={22} fill={P} stroke={K} strokeWidth={9} /></Svg>
      <Zeile y={PLK.y0 + 22}><span style={{fontSize: 88, letterSpacing: -2, color: K}}>HALT DEINE</span></Zeile>
      <Zeile y={PLK.y0 + 100}>{t >= FRESSE && <span style={{display: 'inline-block', fontSize: FRESSE_PX, letterSpacing: -6, color: K, transform: `scale(${knall(t, FRESSE - 0.05).toFixed(4)})`, transformOrigin: '50% 70%'}}>FRESSE</span>}</Zeile>
      <Rot d={rotStrichPfad({x: 510 - FRESSE_W / 2, y: PLK.y0 + 100 + 0.865 * FRESSE_PX + 2, w: FRESSE_W, h: 30}, 'hk', 0.03)} p={strich} size={17} seed="hk" />
    </div>}
    {React.useContext(FilmQuelle) !== 'film.mp4' && t > FRESSE - 0.2 && t < MIT + 0.1 && <Zeichenhand
      x={510 - FRESSE_W * 0.56 + FRESSE_W * 1.12 * strich + 620 * (1 - seg(t, FRESSE - 0.2, FRESSE, aus)) + 640 * seg(t, FRESSE + 0.32, MIT + 0.08, ein)}
      y={PLK.y0 + 100 + 0.865 * FRESSE_PX + 18 + 900 * (1 - seg(t, FRESSE - 0.2, FRESSE, aus)) + 1000 * seg(t, FRESSE + 0.32, MIT + 0.08, ein)} />}
  </>;
};
const BildText: React.FC<{t: number}> = ({t}) => {
  if (t < Z2) return <Hook t={t} />;
  if (t >= DANKE && t < 7.2) return <Zeile x={150} b={560} y={300}><span style={{display: 'inline-block', fontSize: 132, letterSpacing: -4, color: K, opacity: 1 - seg(t, 7.0, 7.18, io), transform: `scale(${knall(t, DANKE).toFixed(4)})`}}>DANKE</span></Zeile>;
  if (t >= JAJA && t < 8.5) return <Zeile x={110} b={360} y={440}><span style={{fontSize: 72, fontWeight: 600, letterSpacing: -1, color: G, opacity: 1 - seg(t, 8.28, 8.46, io)}}>jaja</span></Zeile>;
  if (t >= JA && t < T9A + 0.12) {
    const runter = 1000 * seg(t, WEG, T9A + 0.12, ein);
    return <div style={{position: 'absolute', inset: 0, transform: `translateY(${n2(runter)}px)`}}>
      <Zeile x={130} b={270} y={1100}><span style={{display: 'inline-block', fontSize: 186, letterSpacing: -6, color: P, transform: `scale(${knall(t, JA).toFixed(4)})`}}>JA</span></Zeile>
      {t >= NEIN && <Zeile x={420} b={470} y={1100}><span style={{display: 'inline-block', fontSize: 186, letterSpacing: -6, color: P, transform: `scale(${knall(t, NEIN).toFixed(4)})`}}>NEIN</span></Zeile>}
      <Rot d={rotKreisPfad({x: 138, y: 1108, w: 736, h: 170}, 'jn', 62)} p={seg(t, KREIS, KREIS + KREIS_D, aus)} size={16} seed="jn" />
    </div>;
  }
  if (t > MAL - 0.05) { const dt = t - MAL, g = mix(federSchwing(dt, 9, 13), 1, seg(t, LT - 0.35, LT - 0.12, io)); return dt <= 0 ? null : <Blase s={Math.max(0.02, t > LT - 0.1 ? 1 : g)} />; }
  return null;
};

// ---------- Untertitel nach CI 2.0. Immer schwarz auf Papierstreifen, damit er über den gemalten Bildern lesbar bleibt ----------
const NO_CAP = new Set([0]);
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
const imBildwort = (w: Wd) => (w.line === 2 && ['danke', 'jaja'].includes(norm(w.text))) || (w.line === 11 && w.start > E.ja11 - 0.02);
const chunk = (ws: Wd[], max: number): Wd[][] => {
  const len = (a: Wd[]) => a.map((w) => w.text).join(' ').length;
  if (len(ws) <= max || ws.length < 2) return [ws];
  let best = 1, bs = 1e9;
  for (let k = 1; k < ws.length; k++) { const sc = Math.max(len(ws.slice(0, k)), len(ws.slice(k))) - (/[.,:!?“]$/.test(ws[k - 1].text) ? 12 : 0); if (sc < bs) { bs = sc; best = k; } }
  return [...chunk(ws.slice(0, best), max), ...chunk(ws.slice(best), max)];
};
const umbruch2 = (ws: Wd[], max: number): (Wd | null)[] => {
  const b = (a: Wd[]) => textBreite(a.map((w) => w.text).join(' '), 56, 600);
  if (b(ws) <= max) return ws;
  let best = 1, bs = 1e9;
  for (let k = 1; k < ws.length; k++) { const m = Math.max(b(ws.slice(0, k)), b(ws.slice(k))) - (/[.,:!?]$/.test(ws[k - 1].text) ? 60 : 0); if (m < bs) { bs = m; best = k; } }
  return [...ws.slice(0, best), null, ...ws.slice(best)];
};
// Ein Satz beginnt immer eine neue Tafel
const saetze = (ws: Wd[]): Wd[][] => ws.reduce<Wd[][]>((a, w, i) => { if (imBildwort(w)) { a.push([]); return a; } if (i && /[.:?]$/.test(ws[i - 1].text)) a.push([]); a[a.length - 1].push(w); return a; }, [[]]).filter((q) => q.length > 0);
const LINES = [...new Set(WORDS.map((w) => w.line))];
const CHUNKS = LINES.flatMap((li) => (NO_CAP.has(li) ? [] : saetze(WORDS.filter((w) => w.line === li)).flatMap((q) => chunk(q, li === 12 ? 16 : 38)).map((ws) => ({li, ws}))));
const BIS: Record<number, number> = {13: LT - 0.25, 11: E.ja11 - 0.05};
const zeilen = (ws: (Wd | null)[]): Wd[][] => ws.reduce<Wd[][]>((z, w) => { if (w === null) z.push([]); else z[z.length - 1].push(w); return z; }, [[]]);
const Untertitel: React.FC<{t: number}> = ({t}) => {
  const ab = (c: (typeof CHUNKS)[number]) => c.ws[0].start - 0.08;
  const idx = CHUNKS.reduce((m, c, k) => (t >= ab(c) ? k : m), -1);
  if (idx < 0) return null;
  const c = CHUNKS[idx], next = CHUNKS[idx + 1], weiter = next && next.li === c.li && next.ws[0].start - c.ws[c.ws.length - 1].end < 0.5;
  const ende = Math.min(c.ws[c.ws.length - 1].end + 0.32, BIS[c.li] ?? 99);
  if (!weiter && t > ende) return null;
  const oben = c.li === 12 ? 1090 : 1250; // im Handy über der Kanalzeile
  const plakette = true, [lx, lw] = c.li === 12 ? [c.ws[0].start < 36.3 ? 145 : 200, 520] : c.li === 13 ? [195, 600] : [100, 780];
  const folge = idx > 0 && CHUNKS[idx - 1].li === c.li, o = plakette && folge ? (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1)) : plakette ? 1 : cl((t - ab(c)) / 0.1) * (weiter ? 1 : 1 - cl((t - ende + 0.1) / 0.1));
  const rein = plakette && !folge ? seg(t, ab(c) - 0.02, ab(c) + 0.06, aus) : 1; // blendet auf, wird nie angeschnitten
  const text = (an: string, noch: string, clip?: string) => (
    <div style={{position: 'absolute', left: lx, width: lw, top: oben, height: 170, display: 'flex', justifyContent: 'center', alignItems: plakette ? 'flex-start' : 'center', opacity: o * rein, clipPath: clip}}>
      <div style={{padding: '10px 24px', boxSizing: 'border-box', background: P, borderRadius: 24}}>
        {zeilen(umbruch2(c.ws, lw - 48)).map((z, i) => <div key={i} style={{display: 'flex', justifyContent: 'center', columnGap: 14, whiteSpace: 'nowrap'}}>
          {z.map((w, k) => <span key={k} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 56, lineHeight: 1.18, color: t >= w.start - 0.04 ? an : noch}}>{w.text}</span>)}
        </div>)}
      </div>
    </div>
  );
  return text(K, G);
};

export const Familie38: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  return (
    <AbsoluteFill style={{background: t >= T9A && t < VOLL ? K : P}}>
      {t < T9A || t >= VOLL ? <Film /> : <Handy t={t} />}
      <BildText t={t} />
      <Untertitel t={t} />
      <Audio src={staticFile('ep-familie/mix.wav')} />
    </AbsoluteFill>
  );
};

// Titelbild: Text oben, Rückspiegel mit der hellen Tür unten. Alles liegt im 3:4-Ausschnitt des Profils (y 240 bis 1680)
/** Fassung als bewegte Handzeichnung (tools/strich/linie38.py) */
export const Familie38Strich: React.FC = () => <FilmQuelle.Provider value="strich.mp4"><Familie38 /></FilmQuelle.Provider>;
export const CoverFamilie: React.FC = () => {
  const zeile: React.CSSProperties = {fontFamily: F.sans, fontWeight: 800, fontSize: 158, lineHeight: 1.05, letterSpacing: -7, color: P, textAlign: 'center', whiteSpace: 'nowrap'};
  return (
    <AbsoluteFill style={{background: K}}>
      <Img src={staticFile('ep-familie/cover_grund.png')} style={{position: 'absolute', width: 1080, height: 1920}} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 330, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 10, color: G}}>PSYCHO-FALLE #11</div>
      <div style={{position: 'absolute', left: 40, width: 1000, top: 410}}>
        <div style={{...zeile, color: R, marginBottom: 26}}>DU</div>
        <div style={zeile}>BIST SCHON</div>
        <div style={zeile}>FAST WEG.</div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}><Ink d="M 424 584 C 480 576 580 574 664 570" size={20} color={R} seed="cva" /></svg>
    </AbsoluteFill>
  );
};
