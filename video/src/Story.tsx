import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from './theme';
import {KopfZu} from './Profil';

// TikTok-Story zum neuen Kanalnamen (12.12.2026), vier Bilder 1080x1920.
// Oben etwa 220 px und unten etwa 380 px bleiben frei, dort liegen Profilzeile, Antwortfeld und Sticker.
const Bg: React.FC<{glow?: string; children: React.ReactNode}> = ({glow = '#3A2A12', children}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${glow} 0%, ${C.bg} 62%)`, alignItems: 'center'}}>{children}</AbsoluteFill>
);
const T: React.FC<{size: number; color?: string; serif?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({size, color = C.white, serif, style, children}) => (
  <div style={{fontFamily: serif ? F.serif : F.sans, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 700 : 900, fontSize: size, color,
    lineHeight: serif ? 1.15 : 0.95, letterSpacing: serif ? 0 : -3, textAlign: 'center', ...style}}>{children}</div>
);
const Col: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => (
  <div style={{position: 'absolute', top, left: 70, right: 70, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>{children}</div>
);
const Handle: React.FC<{top: number}> = ({top}) => (
  <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
    <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 52, color: C.bg, background: C.gold, padding: '18px 44px', borderRadius: 60}}>@haltdeinefresse.psyche</div>
  </div>
);

// 1 Ankündigung
export const Story1: React.FC = () => (
  <Bg>
    <Col top={300}><T size={64} color={C.dim}>Neuer Name.</T></Col>
    <div style={{position: 'absolute', top: 470}}><KopfZu size={420} /></div>
    <Col top={1000}>
      <T size={150}>HALT DEINE</T>
      <T size={210} color={C.red}>FRESSE.</T>
    </Col>
    <Col top={1440}><T size={60} serif color={C.gold}>Ab heute heißt der Kanal so.</T></Col>
  </Bg>
);

// 2 Versprechen
export const Story2: React.FC = () => (
  <Bg glow="#3A1614">
    <Col top={330}>
      <T size={120}>Keine</T>
      <T size={120}>Ausreden.</T>
      <T size={120} color={C.red}>Keine</T>
      <T size={120} color={C.red}>Glückskekse.</T>
    </Col>
    <div style={{position: 'absolute', top: 960, width: 220, height: 8, borderRadius: 4, background: C.gold}} />
    <Col top={1040}>
      <T size={78} serif color={C.gold}>Psychologie,</T>
      <T size={78} serif color={C.gold}>die dich ertappt.</T>
      <T size={50} color={C.dim} style={{marginTop: 20, letterSpacing: 0, fontWeight: 700}}>Mit echten Studien.</T>
    </Col>
  </Bg>
);

// 3 Teaser zum Video Welt A oder Welt B, mit freiem Platz für den Umfrage-Sticker
const Welt: React.FC<{l: string; du: string; andere: string; color: string}> = ({l, du, andere, color}) => (
  <div style={{width: 420, height: 560, borderRadius: 40, border: `10px solid ${color}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18,
    background: 'rgba(255,255,255,0.03)'}}>
    <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 46, color}}>WELT</div>
    <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 190, color, lineHeight: 0.85}}>{l}</div>
    <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 46, color: C.white, marginTop: 20}}>Du: {du}</div>
    <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 34, color: C.dim}}>alle anderen:</div>
    <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 40, color: C.dim, marginTop: -10}}>{andere}</div>
  </div>
);
export const Story3: React.FC = () => (
  <Bg glow="#2E2210">
    <Col top={260}>
      <T size={96}>Was nimmst du?</T>
      <T size={46} color={C.dim} style={{letterSpacing: 0, fontWeight: 700}}>Gleiche Preise in beiden Welten.</T>
    </Col>
    <div style={{position: 'absolute', top: 470, display: 'flex', gap: 60}}>
      <Welt l="A" du="50.000 $" andere="25.000 $" color={C.gold} />
      <Welt l="B" du="100.000 $" andere="200.000 $" color={C.white} />
    </div>
    <Col top={1080}><T size={56} serif color={C.gold}>Die Antwort steht im neuen Video.</T></Col>
  </Bg>
);

// 4 Folgen
export const Story4: React.FC = () => (
  <Bg>
    <div style={{position: 'absolute', top: 300}}><KopfZu size={460} /></div>
    <Col top={860}>
      <T size={110}>Jeden Tag</T>
      <T size={110}>ein Satz,</T>
      <T size={110} color={C.red}>der sitzt.</T>
    </Col>
    <Handle top={1290} />
    <Col top={1420}><T size={52} serif color={C.gold}>Folgen, bevor du's vergisst.</T></Col>
  </Bg>
);
