// Probebilder des Illustrators für Paket 33 (SchonWelt.tsx, AppEcht.tsx). Je Szene 10 Frames, lt = Sekunden innerhalb der Szene.
// 0 Stilblatt Sekunde 0 | 10 Küche | 20 Wohnzimmer | 30 Büro | 40 Gehaltszettel | 50 Nacht-Chat | 60 Bühne | 70 kleine Bühne
// 80 Flur | 90 Morph | 100 Gesetz | 110 Umblättern | 120 Ringe | 130 Stilblatt Höhepunkt | 140 Stilblatt Ende | 150 App-Umschalter
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {F} from './theme';
import {Ink} from './components/Zeichner';
import {rotStrichPfad, rotKreisPfad, Box} from './components/Haus';
import {VorhangPaar, vorhangBox, vorhangStrich, SW, PANO, SchreibtischOben, KuecheWohnzimmerBuero, Gehaltszettel, gehaltLuecke, Ausredeblase, Buehne, BUEHNE, buehnenBoden, Flurwand, GesetzSeite, GESETZ, Eheringe, Zaehlwerk, zaehlwerkBox} from './components/SchonWelt';
import {WhatsAppChat, TikTokKommentare, tiktokFeldBox, AppUmschalter, WaNachricht} from './components/AppEcht';
import {MutterHerd, VaterSofa, ChefStuhl, DuVonHinten, PovHandyLinks, POV_LINKS} from './components/Erwachsene';

const Rot: React.FC<{d: string; p?: number; size?: number}> = ({d, p = 1, size = 16}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><Ink d={d} p={p} size={size} color={SW.rot} seed="rt" /></svg>
);
const MAMA: WaNachricht[] = [
  {von: 'ich', text: 'Warum kocht Papa eigentlich nie?', zeit: '21:46'},
  {von: 'du', text: 'Das war schon immer so.', zeit: '21:47', pop: 0.12},
];
const Hook: React.FC<{f: number; text?: boolean}> = ({f, text = true}) => {
  const sc = POV_LINKS.screen;
  return (
    <AbsoluteFill style={{background: SW.papier}}>
      <PovHandyLinks x={540} y={1150} s={1} f={f} insel>
        <WhatsAppChat w={sc.w} h={sc.h} name="Mama" avatar="mama" status="online" nachrichten={MAMA} insel={false} />
      </PovHandyLinks>
      {text && <>
        <div style={{position: 'absolute', left: 100, top: 270, width: 880, fontFamily: F.sans, fontWeight: 800, color: SW.tusche, lineHeight: 0.92, letterSpacing: -2}}>
          <div style={{fontSize: 96}}>HALT DEINE</div>
          <div style={{fontSize: 180, letterSpacing: -6}}>FRESSE</div>
        </div>
        <Rot d={rotStrichPfad({x: 100, y: 470, w: 640, h: 60}, 'hk', 0.04)} size={20} />
      </>}
    </AbsoluteFill>
  );
};
const Pano: React.FC<{kx: number; f: number}> = ({kx, f}) => {
  const lt = f / 30;
  return (
    <AbsoluteFill style={{background: SW.papier, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -kx, top: 0, width: PANO.w, height: 1920}}>
        <KuecheWohnzimmerBuero ebene="hinten" lt={lt} />
        <MutterHerd x={PANO.mutter.x} y={PANO.mutter.y} s={PANO.mutter.s} f={f} />
        <VaterSofa x={PANO.vater.x} y={PANO.vater.y} s={PANO.vater.s} f={f} />
        <ChefStuhl x={PANO.chef.x} y={PANO.chef.y} s={PANO.chef.s} f={f} />
        <KuecheWohnzimmerBuero ebene="vorne" lt={lt} />
      </div>
      <Ausredeblase x={540} y={380} s={0.82} spitze={kx === 0 ? [PANO.mutter.x - kx + 20, 600] : kx === 900 ? [1490 - kx, 760] : [3110 - kx, 640]} />
      <DuVonHinten x={170} y={1920} s={0.9} f={f} />
    </AbsoluteFill>
  );
};
export const TestSchonWelt: React.FC = () => {
  const frame = useCurrentFrame();
  const szene = Math.floor(frame / 10) * 10;
  const f = frame - szene;
  const lt = f / 30;
  const sc = POV_LINKS.screen;
  switch (szene) {
    case 0: return <Hook f={frame} />;
    case 10: return <Pano kx={0} f={frame} />;
    case 20: return <Pano kx={900} f={frame} />;
    case 30: return <Pano kx={2520} f={frame} />;
    case 40: {
      const b = gehaltLuecke(760, 960, 0.95, 0.58, 0.82);
      return (
        <AbsoluteFill style={{background: SW.papier}}>
          <SchreibtischOben />
          <Gehaltszettel x={320} y={960} s={0.95} rot={-4} kopf="Er" netto={0.82} />
          <Gehaltszettel x={760} y={960} s={0.95} rot={3} kopf="Sie" netto={0.58} luecke={0.82} lueckeP={f >= 5 ? 1 : 0.5} />
          {f < 0 && <div>{b.x}</div>}
        </AbsoluteFill>
      );
    }
    case 50: return (
      <AbsoluteFill style={{background: SW.papier}}>
        <PovHandyLinks x={540} y={1150} s={1} f={frame} insel>
          <WhatsAppChat w={sc.w} h={sc.h} thema="dunkel" name="Schatz" herz avatar="schatz" status="schreibt" uhr="23:12" datum="Heute"
            nachrichten={[{von: 'ich', text: 'Du hast es schon wieder vergessen.', zeit: '23:10'}, {von: 'du', text: 'Ich bin halt so.', zeit: '23:12', pop: 0.5}]} insel={false} />
        </PovHandyLinks>
      </AbsoluteFill>
    );
    case 60:
    case 70: {
      const g = szene === 60 ? 1 : 0.42;
      const bb = buehnenBoden(g);
      return (
        <AbsoluteFill style={{background: SW.papier}}>
          <Buehne groesse={g} offen={1} licht={1} />
          <Ausredeblase x={540} y={szene === 60 ? 880 : 860} s={szene === 60 ? 0.78 : 0.78} seil={szene === 60 ? BUEHNE.stange : 0} />
          {szene === 70 && <Rot d={rotStrichPfad(bb as Box, 'bb', 0.02)} size={14} />}
        </AbsoluteFill>
      );
    }
    case 80: return <AbsoluteFill><Flurwand winkel={8} /></AbsoluteFill>;
    case 90: return <AbsoluteFill><Flurwand winkel={4} morph={f / 9} /></AbsoluteFill>;
    case 100: return (
      <AbsoluteFill style={{background: SW.papier}}>
        <GesetzSeite stempel={f >= 3 ? (f - 3) / 30 + 0.4 : -0.05} />
        <Rot d={rotStrichPfad(GESETZ.unterstrich, 'gz', 0.03)} size={14} />
      </AbsoluteFill>
    );
    case 110: return (
      <AbsoluteFill style={{background: SW.papier}}>
        <GesetzSeite stempel={1} blatt={0.25 + f * 0.05} naechste={<svg width={1080} height={1920} style={{position: "absolute"}}><Eheringe x={540} y={1180} s={0.9} /></svg>} />
      </AbsoluteFill>
    );
    case 120: {
      const zb = zaehlwerkBox(540, 640, 310);
      return (
        <AbsoluteFill style={{background: SW.papier}}>
          <svg width={1080} height={1920} style={{position: 'absolute'}}><rect x={80} y={290} width={920} height={1300} fill="none" stroke={SW.tusche} strokeWidth={6} /><Eheringe x={540} y={1060} s={0.95} /></svg>
          <Zaehlwerk x={540} y={640} wert={f < 5 ? 1998.4 : 1997} size={310} />
          <Rot d={rotStrichPfad({x: zb.x, y: zb.y + zb.h - 20, w: zb.w, h: 60}, 'zw', 0.03)} size={16} />
          <Ausredeblase x={540} y={230} s={0.6} seil={-200} />
        </AbsoluteFill>
      );
    }
    case 130: return (
      <AbsoluteFill style={{background: SW.tusche}}>
        <Ausredeblase x={540} y={760} s={0.9} invers fall={1.0 + lt * 1.2} />
        <div style={{position: 'absolute', left: 100, top: 1010, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 190, letterSpacing: -6, color: SW.papier}}>KEINER.</div>
      </AbsoluteFill>
    );
    case 140: {
      const fb = tiktokFeldBox(sc.w, sc.h, 1);
      const ox = 540 - sc.w / 2, oy = 1150 - sc.h / 2;
      return (
        <AbsoluteFill style={{background: SW.papier}}>
          <PovHandyLinks x={540} y={1150} s={1} f={frame} insel>
            <TikTokKommentare w={sc.w} h={sc.h} offen={1} cursor insel={false} video={(bw, bh) => (
              <div style={{width: bw, height: bh, background: SW.tusche, position: 'relative', overflow: 'hidden'}}>
                <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${bw / 1080})`, transformOrigin: '0 0'}}>
                  <Ausredeblase x={540} y={760} s={0.9} invers leer />
                  <div style={{position: 'absolute', left: 100, top: 1010, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 190, color: SW.papier}}>KEINER.</div>
                </div>
              </div>
            )} />
          </PovHandyLinks>
          <Rot d={rotKreisPfad({x: ox + fb.x, y: oy + fb.y, w: fb.w, h: fb.h}, 'tk', 24)} size={14} />
        </AbsoluteFill>
      );
    }
    case 150: return (
      <AbsoluteFill style={{background: SW.papier}}>
        <PovHandyLinks x={540} y={1150} s={1} f={frame} insel={false}>
          <AppUmschalter w={sc.w} h={sc.h} pos={0.55 + f * 0.05} oeffnen={0} karten={[
            {app: 'tiktok', name: 'TikTok', inhalt: (w, h) => <TikTokKommentare w={w} h={h} offen={0} video={(bw, bh) => <div style={{width: bw, height: bh, background: SW.tusche}} />} />},
            {app: 'whatsapp', name: 'WhatsApp', inhalt: (w, h) => <WhatsAppChat w={w} h={h} name="Mama" nachrichten={MAMA.slice(0, 1)} status="online" />},
          ]} />
        </PovHandyLinks>
      </AbsoluteFill>
    );
    case 160: return <AbsoluteFill style={{background: SW.papier}}><Buehne groesse={0.42} offen={0} licht={0} /></AbsoluteFill>;
    case 170: {
      // Kamera zoomt den kleinen Vorhang auf Bildbreite: gleiche Box und Linien wie bei Frame 160, nur skaliert
      const b = vorhangBox(0.42), z = 1080 / b.w;
      return <AbsoluteFill style={{background: SW.papier}}><VorhangPaar box={{x: 540 + (b.x - 540) * z, y: 960 + (b.y - 960) * z, w: b.w * z}} offen={f / 12} strich={vorhangStrich(0.42)} /></AbsoluteFill>;
    }
    default: return <Hook f={frame} text={false} />;
  }
};
