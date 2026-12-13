import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {C, F, Word} from '../theme';

// Wort-für-Wort-Untertitel, synchron zu Zeitstempeln. Zeigt immer eine Gruppe von bis zu 4 Wörtern,
// das gerade gesprochene Wort leuchtet auf.
export const Captions: React.FC<{words: Word[]; perGroup?: number; bottom?: number; groups?: Word[][]; hold?: number}> = ({
  words,
  perGroup = 4,
  bottom = 430,
  groups: given,
  hold = 0.25,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const groups: Word[][] = given ?? [];
  if (!given) for (let i = 0; i < words.length; i += perGroup) groups.push(words.slice(i, i + perGroup));
  const g = groups.find((gr, gi) => {
    const next = groups[gi + 1];
    const until = Math.min(gr[gr.length - 1].end + hold, next ? next[0].start - 0.02 : Infinity);
    return t >= gr[0].start - 0.05 && t < until;
  });
  if (!g) return null;
  const gStart = Math.round(g[0].start * fps);
  const pop = spring({frame: f - gStart, fps, config: {damping: 15, stiffness: 180}});
  return (
    <div
      style={{
        position: 'absolute',
        bottom,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '0 22px',
        padding: '0 90px',
        transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
        opacity: pop,
      }}
    >
      {g.map((w, i) => {
        const active = t >= w.start && t < w.end + 0.08;
        const spoken = t >= w.start;
        const a = spring({frame: f - Math.round(w.start * fps), fps, config: {damping: 12, stiffness: 220}});
        return (
          <span
            key={i}
            style={{
              fontFamily: F.sans,
              fontWeight: 800,
              fontSize: 74,
              letterSpacing: -1.5,
              color: w.accent ? C.gold : spoken ? C.white : C.dim,
              transform: `translateY(${active ? -a * 6 : 0}px) scale(${active ? 1 + a * 0.06 : 1})`,
              textShadow: active ? `0 0 28px ${w.accent ? 'rgba(217,168,78,0.6)' : 'rgba(245,242,234,0.35)'}` : '0 4px 18px rgba(0,0,0,0.8)',
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
