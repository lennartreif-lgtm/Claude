import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {TikTokKommentare, KANAL} from './AppEcht';
import {PovHandyLinks, POV_LINKS} from './Erwachsene';
import {Kamera, umPunkt, mixP, mixZ, seg, io, Pt} from './Kamera';
import {F} from '../theme';

// Folgen-Aufruf (20.12.2026, Wunsch des Nutzers): Ich-Sicht, Hand hält das Handy im TikTok-Feed des eigenen Kanals,
// die Kamera fährt auf das Profilbild, der Daumen tippt auf das rote Plus, es wird zum Haken und verschwindet wie in der echten App.
// t = Sekunden ab Szenenbeginn. Dauer FOLGEN_DAUER. Ton für den Cutter: Tipp-Klick bei FOLGEN_TON.tipp.
export const FOLGEN_DAUER = 2.2;
export const FOLGEN_TON = {tipp: 0.62};
const PAPIER = '#F3EEE4', GRAU = '#8E877C';
const HANDY: Pt = [540, 900];
const HS = 1.34;
const SC = POV_LINKS.screen;
// Lage des Folgen-Knopfs auf dem Display (Pixel des Displays) und im Bild
const KN_PT: Pt = [358, SC.h / (SC.w / 390) - 330 + 22];
const KN_SC: Pt = [KN_PT[0] * (SC.w / 390), KN_PT[1] * (SC.w / 390)];
const KN_BILD: Pt = [HANDY[0] + (KN_SC[0] - SC.w / 2) * HS, HANDY[1] + (KN_SC[1] - SC.h / 2) * HS];

const StandardVideo = (bw: number, bh: number) => (
  <div style={{position: 'relative', width: bw, height: bh, background: '#1B1916'}}>
    <div style={{position: 'absolute', left: 0, top: bh * 0.3, width: bw, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: bw * 0.032, letterSpacing: bw * 0.008, color: GRAU}}>PSYCHO-FALLE</div>
  </div>
);

export const FolgenSzene: React.FC<{t: number; f?: number; video?: (bw: number, bh: number) => React.ReactNode; beschreibung?: string; zurueck?: boolean}> = ({
  t, f = 0, video = StandardVideo, beschreibung = 'Folg, bevor du dich ertappt fühlst.', zurueck = true,
}) => {
  const rein = seg(t, 0, 0.45, io);
  const raus = zurueck ? seg(t, 1.75, FOLGEN_DAUER, io) : 0;
  const u = rein * (1 - raus);
  const k = umPunkt(KN_BILD, mixP(KN_BILD, [690, 900], u), mixZ(1, 1.8, u));
  // Tippen als Berührungspunkt wie in einer Bildschirmaufnahme (der Daumen der linken Hand reicht nicht sauber bis zur rechten Leiste)
  const dt = t - FOLGEN_TON.tipp;
  const punkt = dt > -0.08 && dt < 0.4 ? {r: 30 + 22 * seg(dt, 0, 0.4, io), o: 0.38 * (dt < 0 ? (dt + 0.08) / 0.08 : 1 - seg(dt, 0.05, 0.4, io))} : null;
  const folgen = t >= FOLGEN_TON.tipp ? t - FOLGEN_TON.tipp : undefined;
  return (
    <Kamera k={k} hg={PAPIER}>
      <AbsoluteFill style={{background: PAPIER}}>
        <PovHandyLinks x={HANDY[0]} y={HANDY[1]} s={HS} f={f} insel>
          <TikTokKommentare w={SC.w} h={SC.h} offen={0} insel={false} eigen folgen={folgen} kanal={KANAL.name} beschreibung={beschreibung} video={video} />
        </PovHandyLinks>
        {punkt && <div style={{position: 'absolute', left: KN_BILD[0] - punkt.r, top: KN_BILD[1] - punkt.r, width: punkt.r * 2, height: punkt.r * 2, borderRadius: '50%', background: '#FFFFFF', opacity: punkt.o}} />}
      </AbsoluteFill>
    </Kamera>
  );
};

export const TestFolgen: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <FolgenSzene t={f / fps} f={f} />;
};
