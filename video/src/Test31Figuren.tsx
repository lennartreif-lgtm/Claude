import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F} from './theme';
import {HAUS, HausFigur, Mimik, Umarmung, Eingehakt, PovHandy, Rotstift, RotStrich, RotKreis, rotStrichPfad, rotKreisPfad, stiftSpitze, zugP, Box} from './components/Haus';
import {federEase} from './components/KinderFiguren';

// Probefläche des Zeichners für die Hausfiguren ab Paket 32 (components/Haus.tsx). Abschnitte:
// 0,0 Lebenslinie: Paar eingehakt und Figur allein gehen und altern · 2,5 Ende: Paar umarmt sich, Figur allein setzt sich und wird grau
// 4,0 Umarmung von hinten · 5,0 Ich-Sicht · 6,0 Mienen · 7,0 Sofa nachts · 8,0 Rotstift
const Lbl: React.FC<{x: number; y: number; c: string; children: React.ReactNode}> = ({x, y, c, children}) => (
  <div style={{position: 'absolute', left: x - 200, top: y, width: 400, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: c, textTransform: 'uppercase'}}>{children}</div>
);
const Chat: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', inset: 0, background: '#15161B'}}>
    {Array.from({length: 9}, (_, i) => {
      const links = i % 3 !== 1;
      const top = 120 + i * 92 - (t * 260) % 92;
      return <div key={i} style={{position: 'absolute', top, left: links ? 26 : undefined, right: links ? undefined : 26, width: links ? 230 : 190, height: 62, borderRadius: 22,
        background: links ? '#2A2C34' : '#3B4A66'}} />;
    })}
  </div>
);

export const Test31Figuren: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const t2 = Math.floor(f / 2) * 2 / 30; // Gang auf Zweierschritten
  if (t < 4.0) {
    const alter = Math.min(1, t / 2.3);
    const ende = Math.max(0, t - 2.5);
    const sitzt = federEase(Math.min(1, Math.max(0, (ende - 0.2) / 0.5)));
    return (
      <AbsoluteFill style={{background: HAUS.papier}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 862, height: 8, background: HAUS.tusche, opacity: 0.18}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1702, height: 8, background: HAUS.tusche, opacity: 0.18}} />
        <Eingehakt x={540} y={866} s={1.9} links="vater" rechts="mutter" alter={ende > 0 ? 1 : alter} geht={ende > 0 ? undefined : t2 * 0.8} p={(ende - 0.1) / 0.6} f={f} />
        {/* Platzhalter-Bank (zeichnet der Illustrator): Sitzfläche 104 * s über den Füßen */}
        {ende > 0 && <div style={{position: 'absolute', left: 340, top: 1706 - 104 * 1.9, width: 400, height: 14, background: '#B98A58', opacity: 0.6}} />}
        <HausFigur x={540} y={1706} s={1.9} nacht={false} variante="zuschauer" alter={alter} geht={ende > 0 ? undefined : t2 * 0.7}
          sitzt={sitzt} mimik={ende > 0.3 ? 'traurig' : 'neutral'} mimikVon={ende > 0.3 ? 'neutral' : undefined} mt={(ende - 0.3) / 0.3} grau={Math.min(1, ende / 0.9)} f={f} seed="al" />
        <Lbl x={540} y={60} c={HAUS.tusche}>{ende > 0 ? 'Ende: umarmen · sitzen + grau' : `alter ${alter.toFixed(2)}`}</Lbl>
      </AbsoluteFill>
    );
  }
  if (t < 5.0) {
    const lt = t - 4.0;
    return (
      <AbsoluteFill style={{background: HAUS.papier}}>
        <Umarmung x={540} y={1500} s={2.7} nacht={false} p={lt / 0.5} druck={(lt - 0.55) / 0.4} traene={Math.max(0, (lt - 0.5) / 0.5)} f={f} />
      </AbsoluteFill>
    );
  }
  if (t < 6.0) {
    const lt = t - 5.0;
    return (
      <AbsoluteFill style={{background: HAUS.nacht}}>
        <PovHandy x={540} y={1060} s={0.95} nacht f={f} wisch={lt < 0.5 ? lt * 2 : 0} tipp={(lt - 0.55) / 0.4} rot={-3}><Chat t={Math.min(lt, 0.5)} /></PovHandy>
        <Lbl x={540} y={120} c={HAUS.kreide}>{lt < 0.5 ? 'wischen' : 'tippen'}</Lbl>
      </AbsoluteFill>
    );
  }
  if (t < 7.0) {
    const M: Mimik[] = ['neutral', 'ertappt', 'traurig', 'laecheln', 'genervt', 'innig'];
    const lt = t - 6.0;
    return (
      <AbsoluteFill style={{background: HAUS.papier}}>
        {M.map((m, i) => {
          const cx = 190 + (i % 3) * 350, fy = 830 + Math.floor(i / 3) * 820;
          return (
            <React.Fragment key={m}>
              <HausFigur x={cx} y={fy} s={1.6} nacht={false} variante={i === 1 ? 'zuschauer' : i === 2 || i === 5 ? 'mutter' : i === 4 ? 'vater' : 'neutral'}
                mimik={m} rollen={m === 'genervt' ? Math.min(1, lt / 0.8) : 0} traene={m === 'traurig' ? Math.min(1, lt / 0.8) : 0} f={f} seed={'m' + i} />
              <Lbl x={cx} y={fy + 10} c={HAUS.tusche}>{m}</Lbl>
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
    );
  }
  if (t < 8.0) {
    const lt = t - 7.0;
    return (
      <AbsoluteFill style={{background: HAUS.nacht}}>
        <HausFigur x={540} y={1450} s={2.4} nacht variante="zuschauer" sitzt={1} sitz="sofa" arme="handy" mimik="ertappt" mimikVon="neutral" mt={(lt - 0.4) / 0.3} f={f} seed="so" />
        <HausFigur x={190} y={700} s={1.2} nacht variante="mutter" arme="winken" armeVon="locker" armeT={lt / 0.4} wink={lt * 1.4} mimik="laecheln" f={f} seed="mn" />
        <HausFigur x={890} y={700} s={1.2} nacht variante="vater" arme="ohr" mimik="neutral" f={f} seed="vn" />
      </AbsoluteFill>
    );
  }
  const lt = t - 7.8;
  const aus: Box = {x: 130, y: 520, w: 820, h: 130};
  const zahl: Box = {x: 390, y: 1000, w: 300, h: 300};
  const ps = zugP(lt, 0.4, 0.3);
  const pk = zugP(lt, 1.2, 0.4);
  const dS = rotStrichPfad(aus, 'aus');
  const dK = rotKreisPfad(zahl, 'zahl');
  // Stift: wartet links, zieht den Strich, schwebt zum Kreis, kreist, schwebt nach oben
  let sp = {x: 150, y: 600}, schwebt = 1;
  if (lt < 0.4) sp = stiftSpitze(dS, 0);
  else if (lt < 0.75) { sp = stiftSpitze(dS, ps); schwebt = 0; }
  else if (lt < 1.2) { const a = stiftSpitze(dS, 1), b = stiftSpitze(dK, 0), u = federEase((lt - 0.75) / 0.45); sp = {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u}; schwebt = 1; }
  else if (lt < 1.65) { sp = stiftSpitze(dK, pk); schwebt = 0; }
  else { const a = stiftSpitze(dK, 1), u = federEase((lt - 1.75) / 0.6); sp = {x: a.x + (800 - a.x) * u, y: a.y + (380 - a.y) * u}; }
  return (
    <AbsoluteFill style={{background: HAUS.papier}}>
      <div style={{position: 'absolute', left: aus.x, top: aus.y, width: aus.w, height: aus.h, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 84, color: HAUS.tusche, whiteSpace: 'nowrap'}}>„Ich hab grad keine Zeit.“</div>
      <div style={{position: 'absolute', left: zahl.x, top: zahl.y, width: zahl.w, height: zahl.h, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: F.zahl, fontSize: 260, color: '#8A5E14'}}>__</div>
      <RotStrich box={aus} p={ps} f={f} seed="aus" />
      <RotKreis box={zahl} p={pk} f={f} seed="zahl" />
      <Rotstift x={sp.x} y={sp.y} s={0.9} lt={t} schwebt={schwebt} f={f} />
    </AbsoluteFill>
  );
};
