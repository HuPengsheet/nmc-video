import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Stage } from '../../lib/Stage';
import { sampleCamera } from '../../lib/camera';
import { AppTile, StickerTag, TactileCard, popSpring } from '../../lib/tactile';
import { COLORS, alpha } from '../../theme';
import { Graphic } from '../comparison/objects';
import type { CauseEffectProps } from './schema';
import { buildTimeline } from './timeline';
import { inletY } from './layout';

export function CauseEffect(props: CauseEffectProps) {
  const frame = useCurrentFrame(),
    { fps } = useVideoConfig(),
    n = props.causes.length;
  const { shots, cues } = buildTimeline(props);
  const pop = (at: number) => popSpring(frame, at, fps);
  const hub = cues[n].arrive,
    result = cues[n + 1].arrive - 12;
  return (
    <Stage camera={sampleCamera(frame, shots)} grid={34} gridAlpha={0.1}>
      {props.causes.map((cause, i) => {
        const y = inletY(i, n),
          at = cues[i].arrive,
          p = pop(at);
        const draw = Math.min(1, pop(at + 13));
        return (
          <div key={i}>
            <svg
              width={248}
              height={820}
              style={{
                position: 'absolute',
                left: 552,
                top: 130,
                overflow: 'visible',
              }}
            >
              <path
                d={`M0 ${y - 130}H66L243 ${408 + (i - (n - 1) / 2) * 16}`}
                stroke={alpha(COLORS.ink, 0.65)}
                fill="none"
                strokeWidth="3"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={1 - draw}
              />
            </svg>
            <TactileCard
              rotateDeg={[-3, 1.5, -2.5, 2][i] + 8 * (1 - p)}
              scaleValue={p}
              style={{
                position: 'absolute',
                left: 180,
                top: y - 64,
                width: 380,
                height: 128,
                display: 'flex',
                alignItems: 'center',
                padding: '0 24px',
                gap: 24,
              }}
            >
              <Graphic
                size={79}
                kind={(['chip', 'stack', 'nodes', 'window'] as const)[i]}
              />
              <strong style={{ fontSize: 32 }}>{cause.title}</strong>
              <i
                style={{
                  position: 'absolute',
                  right: -7,
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: COLORS.paper,
                  border: `3px solid ${COLORS.ink}`,
                }}
              />
            </TactileCard>
          </div>
        );
      })}
      <svg
        width={148}
        height={46}
        style={{
          position: 'absolute',
          left: 970,
          top: 519,
          scale: `${Math.min(1, pop(result - 10))} 1`,
          transformOrigin: 'left center',
        }}
      >
        <path
          d="M1 22h138m-22-15 22 15-22 15"
          fill="none"
          stroke={COLORS.accent}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <AppTile
        size={194}
        scaleValue={pop(hub - 7)}
        rotateDeg={-3 + 10 * (1 - pop(hub - 7))}
        style={{ position: 'absolute', left: 785, top: 443 }}
      >
        <Graphic kind="bolt" size={116} dark />
      </AppTile>
      <StickerTag
        scaleValue={pop(hub + 8)}
        rotateDeg={7}
        fontSize={27}
        style={{ position: 'absolute', left: 871, top: 415 }}
      >
        {props.catalyst}
      </StickerTag>
      <TactileCard
        scaleValue={pop(result)}
        rotateDeg={1.5 + 7 * (1 - pop(result))}
        style={{
          position: 'absolute',
          left: 1118,
          top: 332,
          width: 550,
          height: 408,
          padding: '32px 40px',
        }}
      >
        <svg width={450} height={217} viewBox="0 0 450 217">
          {[44, 72, 107, 152, 178].map((h, i) => {
            const x = 32 + i * 78,
              height = h * pop(result + i * 3),
              y = 204 - height;
            return (
              <g key={i}>
                <path
                  d={`M${x} ${y} l40 0 17 -12 -40 0Z`}
                  fill={i === 4 ? COLORS.accent : COLORS.canvas}
                />
                <path
                  d={`M${x + 40} ${y}l17 -12v${height}l-17 12Z`}
                  fill={COLORS.ink}
                />
                <rect
                  x={x}
                  y={y}
                  width={40}
                  height={height}
                  fill={i === 4 ? COLORS.accent : alpha(COLORS.ink, 0.72)}
                />
              </g>
            );
          })}
        </svg>
        <div
          style={{
            marginTop: 22,
            fontSize: Math.min(48, 430 / Math.max(1, [...props.effect].length)),
            fontWeight: 900,
            whiteSpace: 'pre-line',
          }}
        >
          {props.effect}
        </div>
        <div
          style={{
            marginTop: 12,
            width: 85,
            height: 10,
            borderRadius: 6,
            background: COLORS.accent,
            scale: `${pop(result + 12)} 1`,
            transformOrigin: 'left',
          }}
        />
      </TactileCard>
    </Stage>
  );
}
