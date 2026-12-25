import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, spring, interpolate, Easing} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {Backdrop} from './components/Backdrop';
import {KineticLine} from './components/KineticLine';
import {Captions} from './components/Captions';
import {GoldLine} from './components/GoldLine';
import {C, F, Word} from './theme';

// Testtimings; später kommen sie aus der ElevenLabs-Ausrichtung
const words: Word[] = [
  {text: 'Rate', start: 0.0, end: 0.25, accent: true},
  {text: 'mal.', start: 0.25, end: 0.6, accent: true},
  {text: 'Zwei', start: 0.9, end: 1.15},
  {text: 'Bewerbungen,', start: 1.15, end: 1.75},
  {text: 'gleiche', start: 1.85, end: 2.2},
  {text: 'Noten.', start: 2.2, end: 2.7},
  {text: 'Wer', start: 3.0, end: 3.2},
  {text: 'bekommt', start: 3.2, end: 3.55},
  {text: 'den', start: 3.55, end: 3.7},
  {text: 'Job?', start: 3.7, end: 4.2, accent: true},
];

const Figure: React.FC<{start: number; label: string; color: string}> = ({start, label, color}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const paths = [
    'M 150 120 m -55 0 a 55 55 0 1 0 110 0 a 55 55 0 1 0 -110 0',
    'M 150 175 L 150 360',
    'M 150 220 L 80 300',
    'M 150 220 L 220 300',
    'M 150 360 L 95 470',
    'M 150 360 L 205 470',
  ];
  const card = spring({frame: f - start, fps, config: {damping: 16, stiffness: 120}});
  return (
    <div
      style={{
        width: 380,
        height: 640,
        borderRadius: 36,
        background: 'linear-gradient(160deg, rgba(245,242,234,0.07), rgba(245,242,234,0.015))',
        border: `2px solid rgba(217,168,78,${0.15 + card * 0.25})`,
        boxShadow: '0 40px 80px rgba(0,0,0,0.55)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translateY(${(1 - card) * 260}px) scale(${0.85 + card * 0.15})`,
        opacity: card,
      }}
    >
      <svg viewBox="0 0 300 500" width={260}>
        {paths.map((d, i) => {
          const p = spring({frame: f - start - 6 - i * 3, fps, config: {damping: 200}, durationInFrames: 16});
          const ev = evolvePath(p, d);
          return <path key={i} d={d} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" {...ev} />;
        })}
      </svg>
      <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 96, color, marginTop: 10, letterSpacing: -2}}>{label}</div>
    </div>
  );
};

const Countdown: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = 3 * fps;
  const p = interpolate(f, [0, total], [0, 1], {extrapolateRight: 'clamp', easing: Easing.linear});
  const n = Math.max(1, 3 - Math.floor(f / fps));
  const tick = spring({frame: f % fps, fps, config: {damping: 10, stiffness: 200}});
  const r = 120;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{position: 'relative', width: 300, height: 300}}>
      <svg width={300} height={300} style={{position: 'absolute', transform: 'rotate(-90deg)'}}>
        <circle cx={150} cy={150} r={r} stroke="rgba(245,242,234,0.12)" strokeWidth={14} fill="none" />
        <circle cx={150} cy={150} r={r} stroke={C.gold} strokeWidth={14} fill="none" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ * p} style={{filter: `drop-shadow(0 0 14px ${C.gold})`}} />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: F.sans, fontWeight: 900, fontSize: 150, color: C.white, transform: `scale(${0.7 + tick * 0.3})`}}>
        {n}
      </div>
    </div>
  );
};

export const RateMalHook: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  // sanfter Kamera-Push über die ganze Szene
  const push = interpolate(f, [0, 8 * fps], [1, 1.06], {easing: Easing.inOut(Easing.cubic)});
  const shake = f >= 3.7 * fps && f < 3.7 * fps + 6 ? Math.sin(f * 3) * 6 : 0;
  return (
    <AbsoluteFill>
      <Backdrop glow={interpolate(f, [0, 20], [0.6, 1], {extrapolateRight: 'clamp'})} />
      <AbsoluteFill style={{transform: `scale(${push}) translateX(${shake}px)`}}>
        {/* Frame 0 ist schon gefüllt: kein leerer Einstieg */}
        <Sequence durationInFrames={Math.round(2.8 * fps)}>
          <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', top: -120}}>
            <KineticLine words={['Rate', 'mal.']} startFrame={-4} stagger={4} size={220} serifIndex={[0, 1]} accentIndex={[0, 1]} exitFrame={Math.round(2.4 * fps)} />
            <div style={{width: 620, marginTop: 10}}>
              <GoldLine d="M 40 60 C 300 20, 700 100, 1040 50" startFrame={8} />
            </div>
          </AbsoluteFill>
        </Sequence>
        <Sequence from={Math.round(2.6 * fps)}>
          <AbsoluteFill style={{alignItems: 'center', paddingTop: 300}}>
            <KineticLine words={['Wer', 'bekommt', 'den', 'Job?']} startFrame={8} size={112} accentIndex={[3]} />
            <div style={{display: 'flex', gap: 60, marginTop: 90}}>
              <Figure start={2} label="A" color={C.white} />
              <Figure start={7} label="B" color={C.gold} />
            </div>
          </AbsoluteFill>
        </Sequence>
        <Sequence from={Math.round(4.6 * fps)} durationInFrames={3 * fps}>
          <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 250}}>
            <Countdown />
          </AbsoluteFill>
        </Sequence>
      </AbsoluteFill>
      <Captions words={words} bottom={140} />
      <div style={{position: 'absolute', top: 90, width: '100%', textAlign: 'center', fontFamily: F.sans, fontWeight: 500,
        fontSize: 30, color: C.dim, letterSpacing: 6}}>FIGUREN AUSGEDACHT</div>
    </AbsoluteFill>
  );
};
