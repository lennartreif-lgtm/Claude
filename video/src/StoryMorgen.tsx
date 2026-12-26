// Story "Morgen dran" (26.12.2026): wer das Profil aufruft, hat schon ein Video gesehen. Die Story gibt ihm den Grund zu folgen: der Satz von morgen, ein Wort geschwärzt,
// dann der Pfeil auf den echten Folgen-Knopf der TikTok-Story (Mitte x 863, y 121). Je Tag eine Fassung, siehe TAGE.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {F} from './theme';
import {SW} from './components/SchonWelt';
import {Edel} from './components/Figuren2D';
import type {Rolle, Wer} from './components/Figuren2D';
import {passt} from './components/Wortbild';
import {Svg, Grund, Fig, Korn, n1} from './components/Wortbuehne';
import {aus, cl, io, mix, seg} from './components/Kamera';

const {papier: P, tusche: K, rot: R} = SW;
import ZEIT from '../public/story-morgen.json';
/** Beginn der vier Sprechteile und Ende in Sekunden, aus der Tonspur */
const [A1, A2, A3, A4, E4] = ZEIT as number[], A1B = (ZEIT as number[])[5];
export const MORGEN_FRAMES = Math.round((E4 + 1.9) * 30);
const START = Math.round((A2 - 0.15) * 30), STOPP = Math.round((A3 - 0.05) * 30), ZUG = Math.round((A4 - 0.1) * 30);
/** Satz des nächsten Videos; der Teil in eckigen Klammern wird geschwärzt */
export const TAGE = {t15: ['„Ich würde', 'nie [fremdgehen].“'], t18: ['„Ich tu keinem', '[Tier] was.“'], t16: ['„Ich nehm', 'keine [Drogen].“'], t19: ['„Auf die', '[inneren Werte]', 'kommt es an.“']};
export type Tag = keyof typeof TAGE;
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
/** Kartenwechsel: erst schnell, dann läuft das Rad in den letzten 0,8 s aus */
const WECHSEL = (() => { const w: number[] = [START]; while (w[w.length - 1] < STOPP) { const n = STOPP - w[w.length - 1]; w.push(w[w.length - 1] + (n > 24 ? 3 : n > 12 ? 4 : 6)); } return w.filter((x) => x < STOPP - 3); })();
const karte = (f: number) => ((WECHSEL.filter((x) => x <= f).length - 1) * 5) % S.length;
const T: React.FC<{y: number; gr: number; c?: string; s?: boolean; children: React.ReactNode; fett?: number}> = ({y, gr, c = K, s, fett = 850, children}) => <text x={490} y={y} textAnchor="middle" fontFamily={s ? 'Playfair Display' : F.sans} fontStyle={s ? 'italic' : undefined} fontWeight={s ? 800 : fett} fontSize={gr} letterSpacing={s ? -1 : -gr * 0.035} fill={c}>{children}</text>;
const Auf: React.FC<{t: number; ab: number; children: React.ReactNode}> = ({t, ab, children}) => { const u = aus(cl((t - ab) / 0.3)); return u <= 0 ? null : <g opacity={u} transform={`translate(0 ${n1(44 * (1 - u))})`}>{children}</g>; };
/** Zeile mit geschwärztem Wort. Der Balken knallt bei ab drauf und zuckt danach kurz, als wollte er aufgehen */
const Schwarz: React.FC<{z: string; y: number; gr: number; t: number; ab: number}> = ({z, y, gr, t, ab}) => {
  const m = z.match(/^(.*)\[(.*)\](.*)$/); if (!m) return <T s c={R} y={y} gr={gr}>{z}</T>;
  const e = gr / passt('n', 's', 1), br = (s: string) => (s ? gr / passt(s, 's', 1) : 0), lu = (s: string, r: RegExp) => (r.test(s) ? 0.24 * gr : 0), a = br(m[1].trim()) + lu(m[1], / $/), b = Math.max(br(m[2]), 3.2 * e) + 16, c = br(m[3].trim()) + lu(m[3], /^ /), x = 490 - (a + b + c) / 2, u = cl((t - ab) / 0.12), zuck = t > ab + 0.5 ? 5 * Math.max(0, Math.sin((t - ab) * 4.4)) : 0, st = {fontFamily: 'Playfair Display', fontStyle: 'italic', fontWeight: 800, fontSize: gr, letterSpacing: -1} as const;
  return <g><text x={n1(x)} y={y} fill={R} style={st}>{m[1].trim()}</text><text x={n1(x + a + b + 16)} y={y} fill={R} style={st}>{m[3].trim()}</text>
    <g transform={`translate(${n1(x + a + b / 2)} ${n1(y - 0.3 * gr)}) rotate(${n1(-2.5 - zuck * 0.3)}) scale(${n1(mix(1.7, 1, u))})`} opacity={u}><rect x={n1(-b / 2)} y={n1(-0.5 * gr)} width={n1(b)} height={gr} rx={10} fill={K} /></g></g>; };
export const StoryMorgen: React.FC<{tag: Tag}> = ({tag}) => {
  const f = useCurrentFrame(), t = f / 30, L = MORGEN_FRAMES / 30, v = seg(t, 0, L, (x) => x);
  let bild: React.ReactNode;
  if (f < START) bild = <g>
    <T y={430} gr={passt('DU BIST AUF', 'g', 700)}>DU BIST AUF</T><T s c={R} y={610} gr={passt('meinem Profil.', 's', 800)}>meinem Profil.</T>
    <Auf t={t} ab={A1B}><T y={800} gr={82} fett={800}>Also hat dich ein</T><T y={892} gr={82} fett={800}>Satz erwischt.</T></Auf>
    <Fig wer="sie" o={{k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}, {t: A1B - 0.1, a: 'finger', d: 0.6}], x: [[-9, 0.4], [0.35, 0, 0.6]], y: [[-9, 0.4], [0.35, -0.2, 0.6]], miene: [[-9, 'ruhig'], [0.5, 'grinst', 0.4]]}} t={t} x={490} y={1932} s={1.72 + 0.35 * v} /></g>;
  else if (f < STOPP) { const [satz, pointe, wer, miene] = S[karte(f)], gr = Math.min(170, ...satz.map((z) => passt(z, 's', 800))), y0 = satz.length > 1 ? 520 : 600; bild = <g>
    <T y={360} gr={passt('HALT DEINE FRESSE MIT', 'g', 776)}>HALT DEINE FRESSE MIT</T>
    {satz.map((z, i) => <T key={i} s c={R} y={y0 + i * gr * 1.02} gr={gr}>{z}</T>)}{pointe.map((z, i) => <T key={i} y={840 + i * 74} gr={66} fett={750}>{z}</T>)}
    <Fig wer={wer} o={{l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}], x: [[-9, 0]], y: [[-9, 0]], miene: [[-9, miene]]}} t={1} x={490} y={1932} s={1.75} />
    <rect x={110} y={1522} width={760} height={112} rx={44} fill={K} /><T y={1596} gr={56} fett={800} c={P}>Jeden Tag ein Satz.</T></g>; }
  else { const zeilen = TAGE[tag], gr = Math.min(165, ...zeilen.map((z) => passt(z.replace(/[[\]]/g, ''), 's', 780))), rk = seg(t, A4 - 0.1, A4 + 0.35, io), pf = seg(t, A4 + 0.1, A4 + 0.6, io), p = Math.max(0, Math.sin((t - A4 - 0.7) * 5.2)) * (t > A4 + 0.7 ? 1 : 0), dy = mix(0, 285, rk); bild = <g>
    <g transform={`translate(490 ${n1(600 + dy)}) scale(${n1(mix(1, 0.7, rk) * 1000) / 1000}) translate(-490 -600)`}><T y={350} gr={92}>MORGEN DRAN:</T>{zeilen.map((z, i) => <Schwarz key={i} z={z} y={(zeilen.length > 2 ? 520 : 560) + i * gr * 1.08} gr={gr} t={t} ab={STOPP / 30 + 0.55} />)}</g>
    {f >= ZUG && <g><Auf t={t} ab={A4 - 0.02}><T s c={R} y={480} gr={170}>Folg mir.</T></Auf><Auf t={t} ab={A4 + 0.7}><T y={590} gr={62} fett={800}>Bevor ihn deine Freunde sehen.</T></Auf>
      <g transform={`translate(863 121) rotate(-4) scale(${n1(1 + 0.07 * p)})`}><ellipse rx={128} ry={66} fill="none" stroke={R} strokeWidth={10} pathLength={1} strokeDasharray={`${pf} 1`} opacity={pf > 0 ? 1 : 0} /></g>
      <g transform={`translate(0 ${n1(-14 * p)})`} fill="none" stroke={K} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" opacity={pf > 0 ? 1 : 0}><path d="M 800 420 C 862 370, 880 300, 868 226" pathLength={1} strokeDasharray={`${pf} 1`} /><path d="M 832 262 L 867 220 L 906 256" opacity={pf > 0.95 ? 1 : 0} /></g></g>}
    <Fig wer="sie" o={{k: 2, l: [{t: -9, a: 'ruhe'}], r: [{t: -9, a: 'ruhe'}, {t: A4 - 0.1, a: 'finger', d: 0.6}], x: [[-9, 0], [A4, 0.35, 0.6]], y: [[-9, -0.4], [A4, -0.9, 0.6]], miene: [[-9, 'ertappt'], [A4, 'grinst', 0.5]]}} t={t} x={490} y={n1(1932 + 200 * rk)} s={1.72 + 0.35 * v} /></g>; }
  return <Edel.Provider value><AbsoluteFill style={{background: P}}><Svg><Grund c={P} />{bild}</Svg><Korn /><Audio src={staticFile('story-morgen.wav')} /></AbsoluteFill></Edel.Provider>;
};
