import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {C, F} from './theme';
import {Rough, BoilDefs, SeriesBadge} from './components/Kit';
import {Ink} from './components/Zeichner';

// Markenbrett "Halt deine Fresse. Psychologie", Vorschlag des Illustrators für die CI ab Paket 32 (17.12.2026).
// Zeigt Farben mit fester Bedeutung, sechs Textrollen, Hausfigur und vier Signaturen auf einem Standbild.
loadFont({family: 'Anton', url: staticFile('fonts/Anton-400.woff2'), weight: '400'});

// ---------- Vorgeschlagene Palette (Erweiterung von theme.ts) ----------
export const CI = {
  nacht: C.bg, kreide: C.white, papier: '#F3EAD9', tusche: '#211B16',
  du: C.red, duPapier: '#B0352B',        // Rot: nur "du bist gemeint"
  fakt: C.gold, faktPapier: '#8A5E14',   // Gold: nur Fakt, Zahl, Quelle
  gefuehl: '#E9A79B', gefuehlPapier: '#A8574D', // Rosé: nur Gefühl, Nähe, Stimme
  licht: '#9EC2FF',                      // Bildschirmblau: nur als Licht, nie als Text
  grauNacht: '#3A3A42', grauPapier: '#B9AE9C', haut: '#F2DFC8', dim: '#8C8A85',
};
const ZAHL = "'Anton', 'Inter Tight', sans-serif";

// ---------- Hausfigur: Tuschekontur, flache Füllung, Brauen tragen das Gefühl ----------
type Mimik = 'neutral' | 'ertappt' | 'traurig';
const BRAUEN: Record<Mimik, string> = {
  neutral: 'M78 46 L93 46 M107 46 L122 46',
  ertappt: 'M77 42 Q85 36 93 41 M107 41 Q115 36 123 42',
  traurig: 'M78 44 L93 39 M107 39 L122 44',
};
const MUND: Record<Mimik, string> = {neutral: 'M90 80 L110 80', ertappt: 'M93 82 Q100 76 107 82', traurig: 'M89 84 Q100 76 111 84'};
export const HausFigur: React.FC<{x: number; y: number; s?: number; pulli?: string; nacht?: boolean; mimik?: Mimik; f?: number; seed?: string}> =
  ({x, y, s = 1, pulli, nacht = true, mimik = 'neutral', f = 0, seed = 'hf'}) => {
    const kontur = nacht ? CI.kreide : CI.tusche;
    const stoff = pulli ?? (nacht ? CI.grauNacht : CI.grauPapier);
    const torso = 'M60 120 Q100 104 140 120 L148 252 Q100 264 52 252 Z';
    return (
      <svg style={{position: 'absolute', left: x - 100 * s, top: y - 400 * s, overflow: 'visible'}} width={200 * s} height={400 * s} viewBox="0 0 200 400">
        <path d={torso} fill={stoff} />
        <circle cx={100} cy={62} r={40} fill={CI.haut} />
        <Ink d={`${torso} M62 124 Q46 186 56 244 M138 124 Q154 186 144 244 M80 258 L74 386 M120 258 L126 386`} size={9} color={kontur} f={f} wobble={0.6} seed={seed} />
        <Ink d="M100 22 C123 22 140 40 140 62 C140 84 123 102 100 102 C77 102 60 84 60 62 C60 40 77 22 100 22" size={9} color={kontur} f={f} wobble={0.6} seed={seed + 'k'} />
        <circle cx={86} cy={60} r={4.5} fill={CI.tusche} /><circle cx={114} cy={60} r={4.5} fill={CI.tusche} />
        <Ink d={BRAUEN[mimik]} size={5} color={CI.tusche} seed={seed + 'b'} />
        <Ink d={MUND[mimik]} size={5} color={CI.tusche} seed={seed + 'm'} />
      </svg>
    );
  };

// ---------- Kleine Helfer fürs Brett ----------
const Box: React.FC<{x: number; y: number; w: number; h: number; bg?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, bg, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: bg, overflow: 'hidden', ...style}}>{children}</div>
);
const Label: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = CI.dim, size = 22, style}) => (
  <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: size, letterSpacing: 2, color, textTransform: 'uppercase', ...style}}>{children}</div>
);
const Kopf: React.FC<{y: number; n: string; t: string}> = ({y, n, t}) => (
  <div style={{position: 'absolute', left: 50, top: y, display: 'flex', alignItems: 'baseline', gap: 14}}>
    <span style={{fontFamily: ZAHL, fontSize: 40, color: CI.fakt}}>{n}</span>
    <span style={{fontFamily: F.sans, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: CI.kreide}}>{t}</span>
  </div>
);
const Swatch: React.FC<{c: string; name: string; rolle: string; kr: string; dunkelText?: boolean}> = ({c, name, rolle, kr, dunkelText}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 12, height: 44}}>
    <div style={{width: 44, height: 44, borderRadius: 10, background: c, border: '2px solid rgba(128,128,128,0.35)'}} />
    <div style={{fontFamily: F.sans, lineHeight: 1.05}}>
      <div style={{fontWeight: 800, fontSize: 21, color: dunkelText ? CI.tusche : CI.kreide}}>{name} <span style={{fontWeight: 500, opacity: 0.6}}>{c}</span></div>
      <div style={{fontWeight: 500, fontSize: 18, color: dunkelText ? '#6E6052' : CI.dim}}>{rolle} · {kr}</div>
    </div>
  </div>
);

// Textrolle: links die echte Schrift, rechts die Regel
const Rolle: React.FC<{y: number; h: number; name: string; spec: string; children: React.ReactNode}> = ({y, h, name, spec, children}) => (
  <div style={{position: 'absolute', left: 40, top: y, width: 1000, height: h, display: 'flex', alignItems: 'center', borderTop: '1px solid rgba(245,242,234,0.10)'}}>
    <div style={{width: 640, display: 'flex', alignItems: 'center'}}>{children}</div>
    <div style={{width: 360, paddingLeft: 18}}>
      <Label color={CI.kreide} size={20}>{name}</Label>
      <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 17, lineHeight: 1.25, color: CI.dim, marginTop: 4}}>{spec}</div>
    </div>
  </div>
);

export const CIBoard: React.FC = () => {
  const f = 0;
  return (
    <AbsoluteFill style={{background: CI.nacht}}>
      <BoilDefs f={f} />
      {/* Titel */}
      <div style={{position: 'absolute', left: 50, top: 46, fontFamily: F.sans, fontWeight: 900, fontSize: 64, letterSpacing: -2, color: CI.kreide, lineHeight: 1}}>
        HALT DEINE <span style={{color: CI.du}}>FRESSE.</span> <span style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, color: CI.fakt, letterSpacing: 0}}>Psychologie</span>
      </div>
      <div style={{position: 'absolute', left: 52, top: 122}}><Label>Markenbrett · Vorschlag Illustrator · gilt ab Paket 32</Label></div>

      {/* 1 Farben: Nacht links, Papier rechts */}
      <Kopf y={170} n="1" t="FARBE = BEDEUTUNG" />
      <Box x={40} y={222} w={490} h={330} bg={CI.nacht} style={{border: '2px solid rgba(245,242,234,0.18)', borderRadius: 18, padding: '18px 22px', boxSizing: 'border-box'}}>
        <Label color={CI.kreide}>Nacht = deine Welt jetzt</Label>
        <div style={{display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12}}>
          <Swatch c={CI.kreide} name="Kreide" rolle="Text, Kontur" kr="17:1" />
          <Swatch c={CI.du} name="Rot" rolle="nur DU" kr="4,2:1 ab 96 px" />
          <Swatch c={CI.fakt} name="Gold" rolle="nur Fakt/Zahl" kr="8,9:1" />
          <Swatch c={CI.gefuehl} name="Rosé" rolle="nur Gefühl" kr="9,6:1" />
          <Swatch c={CI.licht} name="Blau" rolle="nur Bildschirmlicht" kr="nie Text" />
        </div>
      </Box>
      <Box x={550} y={222} w={490} h={330} bg={CI.papier} style={{borderRadius: 18, padding: '18px 22px', boxSizing: 'border-box'}}>
        <Label color={CI.tusche}>Papier = Erinnerung, Nähe</Label>
        <div style={{display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12}}>
          <Swatch dunkelText c={CI.tusche} name="Tusche" rolle="Text, Kontur" kr="13,8:1" />
          <Swatch dunkelText c={CI.duPapier} name="Rot dunkel" rolle="nur DU" kr="5,2:1" />
          <Swatch dunkelText c={CI.faktPapier} name="Gold dunkel" rolle="nur Fakt" kr="4,8:1" />
          <Swatch dunkelText c={CI.gefuehlPapier} name="Rosé dunkel" rolle="nur Gefühl" kr="4,3:1" />
          <Swatch dunkelText c={CI.haut} name="Haut" rolle="Fläche, nie Text" kr="Füllung" />
        </div>
      </Box>

      {/* 2 Textrollen */}
      <Kopf y={574} n="2" t="SECHS TEXTROLLEN" />
      <Rolle y={624} h={130} name="Hook-Schlag" spec="Inter Tight 900 · 190–230 px · Kreide, Reizwort Rot · Slam + Ruck">
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 66, letterSpacing: -2.5, color: CI.kreide, lineHeight: 0.95, whiteSpace: 'nowrap'}}>HALT DEINE <span style={{color: CI.du}}>FRESSE</span></div>
      </Rolle>
      <Rolle y={754} h={110} name="Deine Ausrede" spec="Playfair Italic 700 · 96–120 px · Kreide in „…“ · tippt ein, Rot streicht durch">
        <div style={{position: 'relative', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 52, color: CI.kreide, whiteSpace: 'nowrap'}}>
          „Ich hab grad keine Zeit.“
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={600} height={80}><Ink d="M6 40 Q200 32 590 36" size={6} color={CI.du} seed="strike" /></svg>
        </div>
      </Rolle>
      <Rolle y={864} h={170} name="Fakt / Zahl" spec="Anton 400 (neu, OFL) · 360–620 px · Gold · zählt hoch, Quelle 26 px darunter">
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 22}}>
          <div style={{fontFamily: ZAHL, fontSize: 168, lineHeight: 0.9, color: CI.fakt}}>60</div>
          <div style={{paddingBottom: 18}}>
            <div style={{fontFamily: ZAHL, fontSize: 52, color: CI.kreide, lineHeight: 1}}>TREFFEN</div>
            <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 18, color: CI.dim, marginTop: 6}}>Harvard Study of Adult Development</div>
          </div>
        </div>
      </Rolle>
      <Rolle y={1034} h={120} name="Gefühlssatz" spec="Inter Tight 300 · 64–72 px · Rosé · klein in viel Leere, Wort für Wort, langsam">
        <div style={{fontFamily: F.sans, fontWeight: 300, fontSize: 40, lineHeight: 1.2, color: CI.gefuehl, letterSpacing: 0}}>das Einzige, was du noch<br />von ihrer Stimme hast.</div>
      </Rolle>
      <Rolle y={1154} h={90} name="Randnotiz" spec="Caveat 700 · 64–80 px · Kreide/Tusche · −4°, Kritzelpfeil">
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <div style={{fontFamily: F.hand, fontWeight: 700, fontSize: 58, color: CI.kreide, transform: 'rotate(-4deg)'}}>kommt am Ende.</div>
          <svg width={120} height={60} style={{overflow: 'visible'}}><Ink d="M4 40 Q50 10 100 30 M84 16 L102 30 L84 44" size={6} color={CI.kreide} seed="pfeil" /></svg>
        </div>
      </Rolle>
      <Rolle y={1244} h={86} name="Untertitel" spec="Inter Tight 800 · 54 px · Kreide · aktives Wort in Rollenfarbe · y 1240–1400">
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 38, color: CI.kreide, lineHeight: 1.15}}>
          Du siehst sie <span style={{color: CI.fakt}}>zweimal</span> im Jahr.
        </div>
      </Rolle>

      {/* 3 Signaturen */}
      <Kopf y={1350} n="3" t="VIER SIGNATUREN · HAUSSTIL" />
      {/* A: Der Rote bist du + DU-Kreis */}
      <Box x={40} y={1400} w={490} h={250} bg="#15151A" style={{borderRadius: 18}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 490, height: 250, transform: 'translate(0,0)'}}>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <HausFigur key={k} x={56 + k * 76} y={246} s={0.44} pulli={k === 3 ? CI.du : undefined} mimik={k === 3 ? 'ertappt' : 'neutral'} seed={'c' + k} />
          ))}
        </div>
        <div style={{position: 'absolute', left: -40, top: -1400}}>
          <Rough shape={{kind: 'ellipse', x: 40 + 284, y: 1400 + 158, w: 104, h: 196}} f={4} color={CI.du} width={7} rough={1.4} />
        </div>
        <div style={{position: 'absolute', left: 16, top: 12}}><Label color={CI.kreide} size={18}>A · Der Rote bist du</Label></div>
        <div style={{position: 'absolute', left: 16, top: 36}}><Label size={15}>B · roter DU-Kreis, 1× pro Video</Label></div>
      </Box>
      {/* C: Hook-Schlag mit Siegel */}
      <Box x={550} y={1400} w={490} h={250} bg="#15151A" style={{borderRadius: 18}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, transform: 'scale(0.62)', transformOrigin: '50% 0%'}}>
          <div style={{position: 'relative', width: 490 / 0.62, left: -(490 / 0.62 - 490) / 2}}><SeriesBadge nr={5} y={56} /></div>
        </div>
        {/* Speedlines und Blitzrest */}
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 62%, rgba(245,242,234,0.16) 0%, rgba(245,242,234,0) 60%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: F.sans, fontWeight: 900, fontSize: 46, letterSpacing: -2, color: CI.kreide, filter: 'drop-shadow(-10px 0 0 rgba(208,69,58,0.35))'}}>HALT DEINE FRESSE</div>
        <div style={{position: 'absolute', left: -550, top: -1400}}>
          <Rough shape={{kind: 'line', x1: 550 + 70, y1: 1400 + 180, x2: 550 + 420, y2: 1400 + 176}} f={2} color={CI.du} width={9} rough={1.2} />
        </div>
        <div style={{position: 'absolute', left: 16, top: 212}}><Label color={CI.kreide} size={16}>C · Hook: Siegel, Slam, roter Strich</Label></div>
      </Box>
      {/* D: Welt-Wechsel + Titelbild-Schema */}
      <Box x={40} y={1666} w={490} h={230} bg={CI.nacht} style={{borderRadius: 18, border: '2px solid rgba(245,242,234,0.12)'}}>
        <div style={{position: 'absolute', left: 245, top: 0, width: 245, height: 230, background: CI.papier, clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 0 100%, 9% 78%, 3% 60%, 12% 42%, 4% 22%)'}} />
        <HausFigur x={150} y={222} s={0.38} pulli={CI.du} mimik="traurig" seed="w1" />
        <HausFigur x={350} y={222} s={0.40} nacht={false} mimik="neutral" seed="w2" />
        <HausFigur x={430} y={222} s={0.32} nacht={false} mimik="neutral" seed="w3" />
        <div style={{position: 'absolute', left: 16, top: 12}}><Label color={CI.kreide} size={18}>D · Papierriss</Label></div>
        <div style={{position: 'absolute', left: 16, top: 34}}><Label size={14}>= Erinnerung</Label></div>
      </Box>
      {/* Titelbild-Schema */}
      <Box x={550} y={1666} w={490} h={230} style={{borderRadius: 18, background: '#15151A'}}>
        <div style={{position: 'absolute', left: 18, top: 12, width: 124, height: 206, background: CI.nacht, borderRadius: 8, border: '2px solid rgba(245,242,234,0.25)', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 26, height: 154, border: '1px dashed rgba(245,242,234,0.35)'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 32, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 8, color: CI.kreide, letterSpacing: 1}}>HDF · #5</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 44, textAlign: 'center', fontFamily: ZAHL, fontSize: 70, lineHeight: 1, color: CI.fakt}}>60</div>
          <div style={{position: 'absolute', left: -10, top: -1640 + 0}}>
            <Rough shape={{kind: 'ellipse', x: 72, y: 1640 + 82, w: 92, h: 86}} f={6} color={CI.du} width={3} rough={1.2} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 16, color: CI.kreide, lineHeight: 1}}>MAL NOCH.</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 148, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 14, color: CI.gefuehl}}>dann nie wieder.</div>
        </div>
        <div style={{position: 'absolute', left: 160, top: 14, width: 316, fontFamily: F.sans, fontSize: 17, lineHeight: 1.3, color: CI.dim}}>
          <div style={{fontWeight: 800, fontSize: 18, color: CI.kreide, letterSpacing: 2, marginBottom: 6}}>TITELBILD-SCHEMA</div>
          Immer Nacht. Oben y 300 Siegel klein. Mitte ein riesiges Ding oder eine Zahl mit rotem Kreis. Unten y 1250–1600 höchstens fünf Wörter: Zeile 1 Inter 900 Kreide, Zeile 2 Playfair in Rollenfarbe.
        </div>
      </Box>
    </AbsoluteFill>
  );
};
