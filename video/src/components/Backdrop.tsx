import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C} from '../theme';

// Dunkler Hintergrund mit langsam wanderndem Goldlicht, Vignette und Filmkorn
export const Backdrop: React.FC<{glow?: number}> = ({glow = 1}) => {
  const f = useCurrentFrame();
  const x = 50 + noise2D('gx', f / 160, 0) * 22;
  const y = 38 + noise2D('gy', 0, f / 160) * 14;
  const seed = Math.floor(f / 2);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${x}% ${y}%, rgba(217,168,78,${0.16 * glow}) 0%, rgba(217,168,78,0) 55%)`,
        }}
      />
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)'}}
      />
      <svg width="100%" height="100%" style={{position: 'absolute', opacity: interpolate(glow, [0, 1], [0.05, 0.09]), mixBlendMode: 'overlay'}}>
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
