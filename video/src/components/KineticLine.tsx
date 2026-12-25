import {spring, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {C, F} from '../theme';

// Wörter fliegen einzeln ein: Blur weg, von unten, mit Feder
export const KineticLine: React.FC<{
  words: string[];
  startFrame: number;
  stagger?: number;
  size?: number;
  accentIndex?: number[];
  serifIndex?: number[];
  exitFrame?: number;
}> = ({words, startFrame, stagger = 3, size = 120, accentIndex = [], serifIndex = [], exitFrame}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const exit = exitFrame === undefined ? 0 : spring({frame: f - exitFrame, fps, config: {damping: 200}, durationInFrames: 12});
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: `0 ${size * 0.28}px`,
        padding: '0 80px',
        lineHeight: 1.02,
        opacity: 1 - exit,
        transform: `translateY(${-exit * 60}px) scale(${1 - exit * 0.04})`,
        filter: `blur(${exit * 14}px)`,
      }}
    >
      {words.map((w, i) => {
        const p = spring({frame: f - startFrame - i * stagger, fps, config: {damping: 14, stiffness: 140, mass: 0.7}});
        const isSerif = serifIndex.includes(i);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: isSerif ? F.serif : F.sans,
              fontStyle: isSerif ? 'italic' : 'normal',
              fontWeight: isSerif ? 700 : 900,
              fontSize: isSerif ? size * 1.08 : size,
              letterSpacing: isSerif ? 0 : -size * 0.035,
              color: accentIndex.includes(i) ? C.gold : C.white,
              opacity: interpolate(p, [0, 0.6], [0, 1], {extrapolateRight: 'clamp'}),
              transform: `translateY(${(1 - p) * size * 0.7}px) rotate(${(1 - p) * 4}deg)`,
              filter: `blur(${Math.max(0, (1 - p) * 18)}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};
