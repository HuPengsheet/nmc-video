import { useCurrentFrame } from 'remotion';
import { Stage } from '../../lib/Stage';
import { sampleCamera, travelRoll } from '../../lib/camera';
import { TactileCard, popSpring, SPRING_SNAP } from '../../lib/tactile';
import { COLORS, alpha, FONT_STACK } from '../../theme';
import { WordLock } from './components/WordLock';
import { posterLayout } from './layout';
import { KeywordEmphasisProps } from './schema';
import { buildTimeline } from './timeline';

const Signal = ({ frame }: { frame: number }) => (
  <TactileCard
    scaleValue={popSpring(frame + 1, 0)}
    rotateDeg={3 + Math.sin(frame / 29) * 0.7}
    style={{
      position: 'absolute',
      left: 302,
      top: -117,
      width: 255,
      height: 122,
      padding: '17px 21px',
    }}
  >
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontWeight: 800,
        fontSize: 16,
        letterSpacing: 2,
      }}
    >
      <span>声纹</span>
      <span style={{ color: COLORS.accent }}>●</span>
    </div>
    <svg viewBox="0 0 212 60" width="212" height="60" fill={COLORS.accent}>
      {Array.from({ length: 43 }, (_, i) => {
        const envelope = 0.32 + 0.68 * Math.pow(Math.sin(i * 0.22), 2);
        const h =
          5 +
          48 *
            envelope *
            (0.22 + 0.78 * Math.abs(Math.sin(i * 1.31 + frame * 0.13)));
        return (
          <rect
            key={i}
            x={i * 5}
            y={(60 - h) / 2}
            width="3.4"
            height={h}
            rx="1.7"
          />
        );
      })}
    </svg>
  </TactileCard>
);

export const KeywordEmphasis = (props: KeywordEmphasisProps) => {
  const frame = useCurrentFrame();
  const { shots, beat, travels } = buildTimeline(props);
  const { rows, size } = posterLayout(props);
  const count = rows.reduce((sum, row) => sum + row.length, 0);
  const step = Math.min(3, (beat - 12) / Math.max(1, count));
  let index = 0;
  const camera = sampleCamera(frame, shots);
  camera.zoom += 0.09 * (popSpring(frame, beat) - popSpring(frame, beat + 8));
  return (
    <Stage
      camera={camera}
      roll={travelRoll(frame, travels, -1.3)}
      grid={34}
      gridAlpha={0.13}
    >
      <div
        style={{
          position: 'absolute',
          left: -518,
          top: -36 - rows.length * size,
          fontFamily: FONT_STACK,
        }}
      >
        {rows.map((row, r) => (
          <div key={r} style={{ display: 'flex', height: size }}>
            {row.map((ch) => {
              const i = index++;
              const delay = i * step;
              const p = popSpring(frame + 2, delay, 30, SPRING_SNAP);
              const active =
                frame >= delay && frame < Math.min(beat + 2, delay + step + 2);
              return (
                <div
                  key={i}
                  style={{
                    position: 'relative',
                    width: size * 0.87,
                    height: size * 0.88,
                    marginRight: size * 0.1,
                    borderRadius: size * 0.14,
                    display: 'grid',
                    placeItems: 'center',
                    background: active ? COLORS.accent : COLORS.ink,
                    color: COLORS.paper,
                    boxShadow: `inset 0 3px ${alpha(COLORS.paper, 0.18)},0 5px 0 ${alpha(COLORS.ink, 0.2)},0 9px 13px ${alpha(COLORS.ink, 0.13)}`,
                    fontSize: size * 0.46,
                    fontWeight: 800,
                    scale: p,
                    rotate: `${(i % 2 ? 8 : -9) * (1 - p)}deg`,
                    translate: `0 ${26 * (1 - p)}px`,
                  }}
                >
                  <small
                    style={{
                      position: 'absolute',
                      left: '11%',
                      top: '5%',
                      fontSize: size * 0.14,
                      opacity: 0.7,
                    }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </small>
                  {ch}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <Signal frame={frame} />
      <WordLock
        word={props.keyword}
        suffix={props.suffix}
        frame={frame}
        beat={beat}
      />
    </Stage>
  );
};
