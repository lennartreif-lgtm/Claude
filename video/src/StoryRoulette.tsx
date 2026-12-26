// Story "Fresse-Roulette" (26.12.2026): 16 Alltagslügen rasen durch, wer einen Screenshot macht, erwischt seinen Satz. Jedes Bild ist für sich eine fertige Karte, darum harte Wechsel ohne Unschärfe.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel, HELLW} from './components/Figuren2D';
import type {Rolle, Wer} from './components/Figuren2D';
import {passt} from './components/Wortbild';
import {Svg, Grund, Fig, Korn, n1} from './components/Wortbuehne';
import {aus, cl, mix, seg} from './components/Kamera';

const {papier: P, tusche: K, rot: R} = SW;
export const ROULETTE_FRAMES = 390, START = 96, TAKT = 4;
type Satz = [string[], string[], Wer, Rolle['miene'][0][1]];
const S: Satz[] = [
  [['„Bin gleich da.“'], ['Du stehst noch', 'unter der Dusche.'], 'match', 'grinst'],
  [['„Alles gut.“'], ['Du bist seit', 'Dienstag sauer.'], 'sie', 'empoert'],
  [['„Hab ich nicht', 'gesehen.“'], ['Du hast die Nachricht', 'dreimal gelesen.'], 'kumpel', 'ertappt'],
  [['„Ich bin', 'drüber weg.“'], ['Du warst heute schon', 'auf dem Profil.'], 'cousine', 'sorge'],
  [['„Nur noch', 'eine Folge.“'], ['Es ist halb drei.'], 'bruder', 'ruhig'],
  [['„Wir müssen uns', 'mal treffen.“'], ['Du hoffst, dass es', 'nie passiert.'], 'schatz', 'grinst'],
  [['„War doch', 'nur Spaß.“'], ['Gelacht hast', 'nur du.'], 'lehrer', 'lacht'],
  [['„Mir egal,', 'such du aus.“'], ['Dreimal Nein', 'in fünf Minuten.'], 'sie', 'stolz'],
  [['„Ab Januar wird', 'alles anders.“'], ['Sagst du', 'jeden Dezember.'], 'nachbar', 'stolz'],
  [['„Ich lästere', 'nie.“'], ['„Aber hast du das', 'mit Lisa gehört?“'], 'fremd', 'ertappt'],
  [['„Ich bin halt', 'ehrlich.“'], ['Du bist einfach', 'gemein.'], 'gastA', 'empoert'],
  [['„Ich hab', 'kein Geld.“'], ['Morgen kommt', 'dein drittes Paket.'], 'cousine', 'froh'],
  [['„Ich brauch', 'niemanden.“'], ['Du wartest gerade', 'auf eine Antwort.'], 'match', 'sorge'],
  [['„Kein Stress,', 'lass dir Zeit.“'], ['Du schaust alle zehn', 'Sekunden aufs Handy.'], 'schatz', 'ruhig'],
  [['„Schläfst du', 'schon?“'], ['Du weißt genau,', 'wie spät es ist.'], 'bruder', 'froh'],
  [['„Ich guck nur', 'kurz.“'], ['Das war vor', 'zwei Stunden.'], 'sie', 'angst'],
];
/** feste Reihenfolge, in der sich Sätze und Gesichter nie direkt wiederholen (Schritt 5 ist teilerfremd zu 16) */
export const karte = (f: number) => (Math.floor((f - START) / TAKT) * 5 + 16000) % S.length;
const T: React.FC<{y: number; gr: number; c?: string; s?: boolean; children: React.ReactNode; fett?: number}> = ({y, gr, c = K, s, fett = 850, children}) => <text x={490} y={y} textAnchor="middle" fontFamily={s ? 'Playfair Display' : F.sans} fontStyle={s ? 'italic' : undefined} fontWeight={s ? 800 : fett} fontSize={gr} letterSpacing={s ? -1 : -gr * 0.04} fill={c}>{children}</text>;
export const StoryRoulette: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30, los = f >= START, [satz, pointe, wer, miene] = S[los ? karte(f) : 0], zwei = satz.length > 1, gr = Math.min(170, ...satz.map((z) => passt(z, 's', 800))), y0 = zwei ? 520 : 600, blitz = (a: number) => aus(cl((t - a) / 0.3)), fin = 1 + 0.05 * Math.sin(t * 9), v = seg(t, 0, START / 30, (x) => x);
  return <Edel.Provider value><AbsoluteFill style={{background: P}}><Svg><Grund c={P} />
    {los ? <g>
      <T y={360} gr={passt('HALT DEINE FRESSE MIT', 'g', 776)}>HALT DEINE FRESSE MIT</T>
      {satz.map((z, i) => <T key={i} s c={R} y={y0 + i * gr * 1.02} gr={gr}>{z}</T>)}
      {pointe.map((z, i) => <T key={i} y={840 + i * 74} gr={66} fett={750}>{z}</T>)}
      <Fig wer={wer} o={{l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0]], y: [[-9, 0]], miene: [[-9, miene]]}} t={1} x={490} y={1932} s={1.75} />
      <rect x={110} y={1512} width={760} height={134} rx={44} fill={HELLW} stroke={K} strokeWidth={7} /><T y={1570} gr={50} fett={800}>Screenshot. Das ist dein Satz.</T><T y={1620} gr={34} fett={600} c="#6F675B">@haltdeinefresse.psyche</T>
    </g> : <g>
      <g opacity={1}><T y={470} gr={passt('MACH JETZT EINEN', 'g', 776)}>MACH JETZT EINEN</T><T s c={R} y={650} gr={passt('Screenshot.', 's', 776)}>Screenshot.</T></g>
      <g opacity={blitz(1.45)} transform={`translate(0 ${n1(40 * (1 - blitz(1.45)))})`}><T y={800} gr={78} fett={800}>Mit dem Satz</T><T y={888} gr={78} fett={800}>hörst du morgen auf.</T></g>
      <Fig wer="sie" o={{k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}, {t: 0.2, a: 'finger', d: 0.7}], x: [[-9, 0], [0.3, 0.2, 0.6]], y: [[-9, 0], [0.3, -0.4, 0.6]], miene: [[-9, 'ruhig'], [0.4, 'grinst', 0.5]]}} t={t} x={490} y={n1(2010 - 12 * v)} s={1.75 + 0.05 * v} />
    </g>}
  </Svg><Korn /><Audio src={staticFile('story-roulette.wav')} /></AbsoluteFill></Edel.Provider>;
};
