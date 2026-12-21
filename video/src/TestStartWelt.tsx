// Probebilder des Illustrators für Paket 34 (StartWelt.tsx, AppEcht-Ergänzungen). Je Szene 10 Frames.
// 0 Grube | 10 Typ | 20 du auf Umschlägen | 30 Totale | 40 Mappe->Umschlag | 50 Versuch läuft | 60 Versuch fertig | 70 Generationen ganz
// 80 Generationen oben | 90 RotFlut | 100 Rot zieht sich ins Display | 110 TikTok dunkel mit Tastatur | 120 Leiter auf Rot
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Ink} from './components/Zeichner';
import {rotStrichPfad} from './components/Haus';
import {SW, Ausredeblase, Zaehlwerk, Schraffur} from './components/SchonWelt';
import {TikTokKommentare, tiktokFeldBox, TtKommentar} from './components/AppEcht';
import {Leiterwelt, LEITERWELT, Leiter, LeiterG, KautionUmschlag, UMSCHLAG, MappeUmschlag, Versuch, VERSUCH, versuchLuecke, Generationenleiter, generationen, RotFlut} from './components/StartWelt';

const KOMM: TtKommentar[] = [
  {name: 'mara.k', avatar: 'lena', text: 'Ja. Papa hat gebürgt.', zeit: 'vor 3 Min.', likes: 318},
  {name: 'deniz_', avatar: 'tom', text: 'Nein.', zeit: 'vor 6 Min.', likes: 204},
  {name: 'jule.r', avatar: 'aylin', text: 'Ja. Meine Oma.', zeit: 'vor 8 Min.', likes: 97},
];
const Welt: React.FC<{kx: number; z?: number}> = ({kx, z = 1}) => {
  const {leiter} = LEITERWELT;
  return (
    <AbsoluteFill style={{background: SW.papier, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 3000, height: 1920, transform: `translate(${540 - (kx + 540) * z}px, ${960 - 960 * z}px) scale(${z})`, transformOrigin: '0 0'}}>
        <Leiterwelt />
        <Leiter x={leiter.kassiererin.x} y={leiter.kassiererin.y} sprossen={LEITERWELT.sprossen} />
        <Leiter x={leiter.typ.x} y={leiter.typ.y} sprossen={LEITERWELT.sprossen} fehlend={[0, 1, 2]} />
        <KautionUmschlag x={leiter.du.x} y={leiter.du.y} anzahl={2} s={0.8} />
        <Leiter x={leiter.du.x} y={leiter.du.y - 2 * UMSCHLAG.h * 0.8} sprossen={LEITERWELT.sprossen} />
      </div>
      {z === 1 && kx === 0 && <Ausredeblase x={540} y={330} s={0.7} text={'JEDER\nKANN ES.'} spitze={[1000, 640]} />}
    </AbsoluteFill>
  );
};
export const TestStartWelt: React.FC = () => {
  const frame = useCurrentFrame();
  const szene = Math.floor(frame / 10) * 10;
  const f = frame - szene;
  switch (szene) {
    case 0: return <Welt kx={0} />;
    case 10: return <Welt kx={LEITERWELT.kamera.typ} />;
    case 20: return <Welt kx={LEITERWELT.kamera.du} />;
    case 30: return <Welt kx={960} z={0.34} />;
    case 40: return <AbsoluteFill style={{background: SW.papier}}>
      <MappeUmschlag x={540} y={500} t={0} />
      <MappeUmschlag x={540} y={960} t={0.5} />
      <MappeUmschlag x={540} y={1400} t={1} />
    </AbsoluteFill>;
    case 50: return <AbsoluteFill><Versuch links={{oben: 79, t: 0.55}} rechts={{oben: 27, t: 0}} />
      <Zaehlwerk x={VERSUCH.zaehlwerk[0].x} y={VERSUCH.zaehlwerk[0].y} wert={44} size={300} stellen={2} /></AbsoluteFill>;
    case 60: {
      const b = versuchLuecke();
      return <AbsoluteFill><Versuch links={{oben: 79, t: 1}} rechts={{oben: 27, t: 1}} />
        <svg width={1080} height={1920} style={{position: 'absolute'}}><Schraffur box={b} abstand={12} c={SW.rot} w={5} /><Ink d={`M ${b.x} ${b.y} L ${b.x + b.w} ${b.y} L ${b.x + b.w} ${b.y + b.h} L ${b.x} ${b.y + b.h} Z`} size={8} color={SW.rot} seed="vl" /></svg>
        <Zaehlwerk x={VERSUCH.zaehlwerk[0].x} y={VERSUCH.zaehlwerk[0].y - 40} wert={79} size={200} stellen={2} /><Zaehlwerk x={VERSUCH.zaehlwerk[1].x} y={VERSUCH.zaehlwerk[1].y} wert={27} size={300} stellen={2} /></AbsoluteFill>;
    }
    case 70:
    case 80: {
      const g = generationen(540, 1500);
      const z = szene === 70 ? 1700 / (g.hoehe + 200) : 1;
      const ty = szene === 70 ? 1820 - 1500 * z : 960 - (g.linie + 300);
      return <AbsoluteFill style={{background: SW.papier, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${540 - 540 * z}px, ${ty}px) scale(${z})`, transformOrigin: '0 0'}}>
          <Generationenleiter x={540} y={1500} wachsen={szene === 70 ? 7 : 6.6} />
        </div>
        <div style={{position: 'absolute', left: 860, top: 300}}><Zaehlwerk x={60} y={60} wert={6} size={110} stellen={1} farbe={SW.grau} /></div>
      </AbsoluteFill>;
    }
    case 90: return <AbsoluteFill style={{background: SW.papier}}><Leiter x={540} y={1300} /><RotFlut zentrum={[540, 900]} flut={0.35 + f * 0.02} /></AbsoluteFill>;
    case 100: {
      const disp = {x: 160, y: 160, w: 761, h: 1618};
      return <AbsoluteFill style={{background: SW.papier}}>
        <div style={{position: 'absolute', left: disp.x, top: disp.y, width: disp.w, height: disp.h, background: '#000'}} />
        <RotFlut zentrum={[540, 900]} zusammen={f < 5 ? 0.6 : 0.97} ziel={[880, 700]} zielR={18} display={disp} />
      </AbsoluteFill>;
    }
    case 110: {
      const w = 761, h = Math.round(761 * 829 / 390);
      const txt = 'Jeder kann es schaffen, wenn er nur will';
      const fb = tiktokFeldBox(w, h, 1, true, txt);
      return <AbsoluteFill style={{background: SW.papier}}>
        <div style={{position: 'absolute', left: 160, top: 160, width: w, height: h, borderRadius: 60, overflow: 'hidden'}}>
          <TikTokKommentare w={w} h={h} offen={1} tastatur thema="dunkel" eingabe={txt} cursor kommentare={KOMM} anzahl="3 Kommentare"
            vorschlaege={['will', 'muss', 'kann']} tipp={0} tippP={0.8} video={(bw, bh) => <div style={{width: bw, height: bh, background: SW.papier}} />} />
        </div>
        <svg width={1080} height={1920} style={{position: 'absolute'}}><rect x={160 + fb.x} y={160 + fb.y} width={fb.w} height={fb.h} fill="none" stroke="#00f" strokeWidth={2} /></svg>
      </AbsoluteFill>;
    }
    case 120: return <AbsoluteFill style={{background: SW.rot}}>
      <Leiter x={540} y={1500} farbe="papier" sprossen={7} />
      <KautionUmschlag x={540} y={1640} anzahl={1} s={0.8} farbe="papier" />
      <svg width={1080} height={1920} style={{position: 'absolute'}}><LeiterG x={200} y={1500} s={0.3} farbe="papier" /></svg>
    </AbsoluteFill>;
    default: return <Welt kx={0} />;
  }
};
