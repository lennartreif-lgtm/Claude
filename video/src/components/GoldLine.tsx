import {useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {C} from '../theme';

// Goldene Linie, die sich selbst zeichnet (Unterstreichung, Trenner)
export const GoldLine: React.FC<{d: string; startFrame: number; width?: number; color?: string; viewBox?: string; style?: React.CSSProperties}> = ({
  d,
  startFrame,
  width = 10,
  color = C.gold,
  viewBox = '0 0 1080 200',
  style,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - startFrame, fps, config: {damping: 200}, durationInFrames: 22});
  const {strokeDasharray, strokeDashoffset} = evolvePath(p, d);
  return (
    <svg viewBox={viewBox} style={{width: '100%', overflow: 'visible', ...style}}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset}
        style={{filter: `drop-shadow(0 0 12px ${color})`}} />
    </svg>
  );
};
