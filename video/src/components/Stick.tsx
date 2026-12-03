import {spring, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {evolvePath} from '@remotion/paths';

// Strichfigur, die sich selbst zeichnet. pose: 0 neutral, 'yes' Arme hoch, 'no' Arme verschränkt, 'smug' Nase hoch
export const Stick: React.FC<{
  drawAt: number; // Frame
  color: string;
  size?: number;
  pose?: 'neutral' | 'yes' | 'no' | 'smug' | 'walk';
  poseAt?: number;
  walkPhase?: number;
  glow?: boolean;
}> = ({drawAt, color, size = 260, pose = 'neutral', poseAt = 0, walkPhase = 0, glow}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: f - poseAt, fps, config: {damping: 12, stiffness: 160}});
  const k = pose === 'neutral' || pose === 'walk' ? 0 : p;
  // Armwinkel
  let la = 'M 150 220 L 82 305', ra = 'M 150 220 L 218 305';
  if (pose === 'yes') {
    la = `M 150 220 L ${interpolate(k, [0, 1], [82, 70])} ${interpolate(k, [0, 1], [305, 130])}`;
    ra = `M 150 220 L ${interpolate(k, [0, 1], [218, 230])} ${interpolate(k, [0, 1], [305, 130])}`;
  } else if (pose === 'no') {
    la = `M 150 220 L ${interpolate(k, [0, 1], [82, 205])} ${interpolate(k, [0, 1], [305, 262])}`;
    ra = `M 150 220 L ${interpolate(k, [0, 1], [218, 95])} ${interpolate(k, [0, 1], [305, 262])}`;
  } else if (pose === 'walk') {
    const s = Math.sin(walkPhase) * 38;
    la = `M 150 220 L ${150 - 40 + s} 300`;
    ra = `M 150 220 L ${150 + 40 - s} 300`;
  } else if (pose === 'smug') {
    la = `M 150 220 L ${interpolate(k, [0, 1], [82, 120])} ${interpolate(k, [0, 1], [305, 300])}`;
    ra = `M 150 220 L ${interpolate(k, [0, 1], [218, 190])} ${interpolate(k, [0, 1], [305, 300])}`;
  }
  const legs =
    pose === 'walk'
      ? [`M 150 360 L ${150 + Math.sin(walkPhase) * 50} 470`, `M 150 360 L ${150 - Math.sin(walkPhase) * 50} 470`]
      : ['M 150 360 L 98 470', 'M 150 360 L 202 470'];
  const headTilt = pose === 'smug' ? -16 * k : pose === 'no' ? Math.sin((f - poseAt) / 2.2) * 10 * Math.max(0, 1 - (f - poseAt) / 30) * (f > poseAt ? 1 : 0) : 0;
  const jump = pose === 'yes' ? -Math.max(0, Math.sin(Math.min(Math.PI, ((f - poseAt) / 12) * Math.PI))) * 40 * (f > poseAt ? 1 : 0) : 0;
  const bob = pose === 'walk' ? Math.abs(Math.sin(walkPhase)) * -10 : 0;
  const parts = [
    {d: 'M 150 120 m -52 0 a 52 52 0 1 0 104 0 a 52 52 0 1 0 -104 0', head: true},
    {d: 'M 150 172 L 150 360'},
    {d: la, arm: true},
    {d: ra, arm: true},
    {d: legs[0]},
    {d: legs[1]},
  ];
  return (
    <svg viewBox="0 0 300 500" width={size} height={(size * 5) / 3} style={{overflow: 'visible', transform: `translateY(${jump + bob}px)`, filter: glow ? `drop-shadow(0 0 18px ${color})` : undefined}}>
      {parts.map((pt, i) => {
        const pr = pt.arm && pose !== 'neutral' && f > poseAt ? 1 : spring({frame: f - drawAt - i * 2, fps, config: {damping: 200}, durationInFrames: 14});
        const ev = evolvePath(pr, pt.d);
        return (
          <path key={i} d={pt.d} fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round"
            {...ev} transform={pt.head ? `rotate(${headTilt} 150 172)` : undefined} />
        );
      })}
    </svg>
  );
};
