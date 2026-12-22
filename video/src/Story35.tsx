// Story vor Paket 35: Ausblick auf Psycho-Falle #8 und Aufruf zum Folgen (ohne Ton, Musik legt der Nutzer in TikTok darunter)
import React from 'react';
import {AbsoluteFill, interpolate, Easing, useCurrentFrame} from 'remotion';
import {F} from './theme';
import {FolgenSzene, FOLGEN_DAUER} from './components/Folgen';
import {KanalAvatar, KANAL} from './components/AppEcht';

const P = '#F3EEE4', K = '#1B1916', G = '#8E877C', R = '#C8372D';
const FPS = 30;
const TEXT_ENDE = 6.4;
export const STORY35_FRAMES = Math.round((TEXT_ENDE + FOLGEN_DAUER + 0.4) * FPS);

const io = Easing.bezier(0.33, 0, 0.2, 1);
const ein = (t: number, a: number, d = 0.5) => interpolate(t, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: io});

const Zeile: React.FC<{y: number; s: number; p: number; wt?: number; c?: string; ls?: number; children: React.ReactNode}> = ({y, s, p, wt = 800, c = K, ls = -4, children}) => (
  <div style={{position: 'absolute', left: 100, top: y, width: 880, textAlign: 'center', fontFamily: F.sans, fontWeight: wt, fontSize: s, lineHeight: 1.04, letterSpacing: ls, color: c, opacity: p, transform: `translateY(${(1 - p) * 40}px)`}}>{children}</div>
);

// Namensschild als Leitmotiv: eins mit Namen, eins leer
const Schild: React.FC<{x: number; y: number; rot: number; name?: string; p: number}> = ({x, y, rot, name, p}) => (
  <div style={{position: 'absolute', left: x - 150, top: y - 70, width: 300, height: 140, opacity: p, transform: `rotate(${rot}deg) scale(${0.9 + 0.1 * p})`}}>
    <svg width={300} height={140} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d="M 40 10 L 280 10 Q 292 10 292 22 L 292 118 Q 292 130 280 130 L 40 130 L 8 70 Z" stroke={K} strokeWidth={7} fill="none" strokeLinejoin="round" />
      <circle cx={42} cy={70} r={10} fill="none" stroke={K} strokeWidth={6} />
    </svg>
    <div style={{position: 'absolute', left: 60, top: 0, width: 230, height: 140, lineHeight: '140px', textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 56, color: name ? K : G}}>{name ?? '???'}</div>
  </div>
);

export const Story35: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t >= TEXT_ENDE) {
    return <FolgenSzene t={t - TEXT_ENDE} beschreibung="Morgen: Psycho-Falle #8. Folg, sonst verpasst du sie." />;
  }
  const raus = 1 - ein(t, TEXT_ENDE - 0.35, 0.35);
  return (
    <AbsoluteFill style={{background: P, opacity: raus}}>
      <Zeile y={330} s={36} p={ein(t, 0.1)} wt={600} c={G} ls={10}>MORGEN · PSYCHO-FALLE #8</Zeile>
      <Zeile y={470} s={176} p={ein(t, 0.4)} ls={-6}><span style={{color: R}}>DU</span></Zeile>
      <Zeile y={653} s={176} p={ein(t, 0.75)} ls={-6}>LIEBST</Zeile>
      <Zeile y={836} s={176} p={ein(t, 1.1)} ls={-6}>TIERE?</Zeile>
      <Schild x={360} y={1200} rot={-6} name="Bello" p={ein(t, 2.0)} />
      <Schild x={720} y={1230} rot={5} p={ein(t, 2.6)} />
      <Zeile y={1420} s={58} p={ein(t, 3.6)} wt={700} ls={-1}>Morgen erwischt es fast jeden.</Zeile>
    </AbsoluteFill>
  );
};

// Story als Einzelbild: Speisekarte mit Doppelmoral
const Gericht: React.FC<{y: number; name: string; zusatz: string; preis: string; rot?: boolean}> = ({y, name, zusatz, preis, rot}) => (
  <div style={{position: 'absolute', left: 190, top: y, width: 700, display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap', fontFamily: F.sans, color: K}}>
    <div style={{fontSize: 50, fontWeight: 800, letterSpacing: -1}}>{name}<span style={{fontSize: 32, fontWeight: 500, color: G}}>{'  '}{zusatz}</span></div>
    <div style={{flex: 1, margin: '0 16px', borderBottom: `5px dotted ${G}`, transform: 'translateY(-10px)'}} />
    <div style={{fontSize: 50, fontWeight: 800, color: rot ? R : K}}>{preis}</div>
  </div>
);

export const StoryBild35: React.FC = () => (
  <AbsoluteFill style={{background: P}}>
    <Zeile y={300} s={34} p={1} wt={600} c={G} ls={10}>MORGEN · PSYCHO-FALLE #8</Zeile>
    <div style={{position: 'absolute', left: 130, top: 420, width: 820, height: 760, transform: 'rotate(-2deg)'}}>
      <svg width={820} height={760} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={0} y={0} width={820} height={760} rx={18} fill="#FBF8F1" stroke={K} strokeWidth={7} />
        <rect x={22} y={22} width={776} height={716} rx={10} fill="none" stroke={K} strokeWidth={2.5} />
      </svg>
      <div style={{position: 'absolute', left: 0, top: 70, width: 820, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 64, letterSpacing: 14, color: K}}>SPEISEKARTE</div>
      <div style={{position: 'absolute', left: 300, top: 168, width: 220, borderBottom: `4px solid ${K}`}} />
    </div>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'rotate(-2deg)', transformOrigin: '540px 800px'}}>
      <Gericht y={680} name="Bello" zusatz="Hund" preis="niemals" />
      <Gericht y={800} name="Mimi" zusatz="Katze" preis="niemals" />
      <Gericht y={920} name="Bratwurst" zusatz="vom Schwein" preis="3,90 €" />
      <div style={{position: 'absolute', left: 190, top: 1060, width: 700, textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: 32, color: G}}>Alle drei spüren Schmerz und Angst.</div>
    </div>
    <Zeile y={1270} s={128} p={1} ls={-5}><span style={{color: R}}>DU</span> LIEBST<br />TIERE?</Zeile>
    <Zeile y={1560} s={44} p={1} wt={700} ls={-1}>Folg mir. Morgen wird's unangenehm.</Zeile>
  </AbsoluteFill>
);

// Story 2: Eigenwerbung als Beipackzettel
const Abschnitt: React.FC<{y: number; titel: string; children: React.ReactNode}> = ({y, titel, children}) => (
  <div style={{position: 'absolute', left: 190, top: y, width: 700, fontFamily: F.sans, color: K}}>
    <div style={{fontSize: 30, fontWeight: 700, letterSpacing: 6, color: G}}>{titel}</div>
    <div style={{fontSize: 41, fontWeight: 700, lineHeight: 1.22, letterSpacing: -0.5, marginTop: 8}}>{children}</div>
  </div>
);

export const StoryBeipack: React.FC = () => (
  <AbsoluteFill style={{background: P}}>
    <div style={{position: 'absolute', left: 130, top: 300, width: 820, height: 1250, transform: 'rotate(1.5deg)'}}>
      <svg width={820} height={1250} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <rect x={0} y={0} width={820} height={1250} rx={10} fill="#FBF8F1" stroke={K} strokeWidth={6} />
        <path d="M 0 150 L 820 150" stroke={K} strokeWidth={3} />
        <path d="M 60 1110 L 760 1110" stroke={K} strokeWidth={2.5} strokeDasharray="14 12" />
      </svg>
      <div style={{position: 'absolute', left: 0, top: 30, width: 820, textAlign: 'center', fontFamily: F.sans}}>
        <div style={{fontSize: 30, fontWeight: 600, letterSpacing: 10, color: G}}>GEBRAUCHSINFORMATION</div>
        <div style={{fontSize: 62, fontWeight: 800, letterSpacing: -2, color: K, marginTop: 6}}>PSYCHO-FALLE</div>
      </div>
      <div style={{position: 'absolute', left: -60, top: 0, width: 940, height: 1250}}>
        <Abschnitt y={200} titel="WIRKSTOFF">Echte Studien. Keine Ausreden.</Abschnitt>
        <Abschnitt y={380} titel="DOSIERUNG">Ein Video. Unter vierzig Sekunden.</Abschnitt>
        <Abschnitt y={560} titel="NEBENWIRKUNGEN">Du fühlst dich ertappt.<br />Du kommentierst wütend.<br />Du schickst es jemandem, der es nötig hat.</Abschnitt>
        <Abschnitt y={900} titel="BISHER EINGENOMMEN">Von über 18.000 Menschen.</Abschnitt>
      </div>
      <div style={{position: 'absolute', left: 0, top: 1140, width: 820, textAlign: 'center', fontFamily: F.sans, fontSize: 40, fontWeight: 800, color: K}}>
        Folgen auf eigene Gefahr.
      </div>
    </div>
    <Zeile y={1620} s={40} p={1} wt={700} ls={-1}><span style={{color: R}}>Du</span> bist gemeint. @haltdeinefresse.psyche</Zeile>
  </AbsoluteFill>
);

// Story 3: Eigenwerbung im Stil einer Marken-Story (dunkel, große Zahlen, linksbündig)
const L: React.FC<{y: number; s: number; c?: string; wt?: number; ls?: number; children: React.ReactNode}> = ({y, s, c = P, wt = 800, ls = -2, children}) => (
  <div style={{position: 'absolute', left: 100, top: y, width: 860, fontFamily: F.sans, fontWeight: wt, fontSize: s, lineHeight: 1.0, letterSpacing: ls, color: c}}>{children}</div>
);
export const StoryMarke: React.FC = () => (
  <AbsoluteFill style={{background: K}}>
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <KanalAvatar cx={146} cy={330} r={46} />
    </svg>
    <div style={{position: 'absolute', left: 212, top: 310, fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: P}}>{KANAL.name}</div>
    <L y={560} s={96} ls={-5}>Jeder lügt.</L>
    <L y={672} s={96} ls={-5}>Jeder schaut weg.</L>
    <L y={784} s={96} ls={-5}>Jeder isst,<br />was er liebt.</L>
    <L y={1080} s={110} ls={-6} c={G}>Nur <span style={{color: R}}>du</span><br />natürlich nicht.</L>
    <L y={1460} s={40} wt={600} c={G} ls={0}>Psychologie, die dich ertappt.</L>
    <div style={{position: 'absolute', left: 100, top: 1560, height: 96, padding: '0 44px', borderRadius: 48, background: P, display: 'flex', alignItems: 'center', gap: 18, fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: K}}>
      <span style={{fontSize: 56, lineHeight: 1, marginTop: -6}}>+</span> Folgen
    </div>
  </AbsoluteFill>
);

// Story 4: Pfeil auf den echten Folgen-Knopf der TikTok-Story (oben rechts, Mitte etwa x 863, y 120 im 1080x1920-Bild)
export const StoryFolgen: React.FC = () => (
  <AbsoluteFill style={{background: K}}>
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <ellipse cx={863} cy={121} rx={128} ry={66} fill="none" stroke={R} strokeWidth={9} transform="rotate(-4 863 121)" />
      <path d="M 560 470 C 700 440, 820 360, 850 215" stroke={P} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M 812 248 L 852 205 L 884 255" stroke={P} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <L y={440} s={64} wt={800} ls={-2}>Da oben.<br />Einmal tippen.</L>
    <L y={760} s={96} ls={-5}>Jeder lügt.</L>
    <L y={872} s={96} ls={-5}>Jeder schaut weg.</L>
    <L y={984} s={96} ls={-5}>Jeder isst,<br />was er liebt.</L>
    <L y={1280} s={110} ls={-6} c={G}>Nur <span style={{color: R}}>du</span><br />natürlich nicht.</L>
    <L y={1560} s={40} wt={600} c={G} ls={0}>Psychologie, die dich ertappt.</L>
  </AbsoluteFill>
);
