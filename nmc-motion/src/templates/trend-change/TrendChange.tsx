import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { sampleCamera, travelRoll } from '../../lib/camera';
import { Stage } from '../../lib/Stage';
import { AppTile, StickerTag, TactileCard, popSpring } from '../../lib/tactile';
import { COLORS, FONT_STACK, alpha } from '../../theme';
import type { TrendChangeProps } from './schema';
import { buildTimeline } from './timeline';

export const TrendChange = (props: TrendChangeProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { data, shots, cues, travels } = buildTimeline(props);
  const entry = popSpring(frame, 0, fps);
  const progress = interpolate(
    frame,
    cues.map((c) => c.arrive),
    data.map((_, i) => i),
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const index = Math.min(data.length - 2, Math.floor(progress));
  const t = progress - index;
  const a = data[index],
    b = data[index + 1];
  const x = a.x + (b.x - a.x) * t;
  const y =
    (1 - t) ** 3 * a.y +
    3 * (1 - t) ** 2 * t * (a.y + a.tangent / 3) +
    3 * (1 - t) * t * t * (b.y - b.tangent / 3) +
    t ** 3 * b.y;
  const first = data[0],
    last = data[data.length - 1];
  const path = data.slice(1).reduce((d, node, i) => {
    const prev = data[i],
      dx = (node.x - prev.x) / 3;
    return (
      d +
      ` C ${prev.x + dx} ${prev.y + prev.tangent / 3} ${node.x - dx} ${node.y - node.tangent / 3} ${node.x} ${node.y}`
    );
  }, `M ${first.x} ${first.y}`);
  const pulse = (1 + Math.sin(frame * 0.18)) / 2;
  const peak = data.findIndex(
    (n) => n.value === Math.max(...data.map((p) => p.value)),
  );
  return (
    <Stage
      camera={sampleCamera(frame, shots)}
      roll={travelRoll(frame, travels, -0.3)}
      grid={38}
      gridAlpha={0.09}
    >
      <div
        style={{
          position: 'absolute',
          left: 248,
          top: 99,
          width: 1320,
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          opacity: entry,
        }}
      >
        <AppTile size={78} variant="accent" rotateDeg={-5} scaleValue={entry}>
          {' '}
          <span style={{ fontSize: 44 }}>↗</span>
        </AppTile>
        <h1
          style={{
            margin: 0,
            whiteSpace: 'pre-line',
            fontFamily: FONT_STACK,
            color: COLORS.ink,
            fontSize: 48,
            lineHeight: 1.1,
          }}
        >
          {props.headline}
        </h1>
      </div>
      <TactileCard
        rotateDeg={-0.8 - 2 * (1 - entry)}
        opacity={entry}
        scaleValue={0.96 + 0.04 * entry}
        style={{
          position: 'absolute',
          left: 240,
          top: 265,
          width: 1440,
          height: 640,
          translate: `0 ${48 * (1 - entry)}px`,
        }}
      >
        <svg
          width={1440}
          height={640}
          style={{ position: 'absolute', inset: 0 }}
        >
          {[195, 295, 395, 510].map((row) => (
            <line
              key={row}
              x1={85}
              x2={1355}
              y1={row}
              y2={row}
              stroke={alpha(COLORS.ink, 0.07)}
              strokeWidth={2}
              strokeDasharray="6 9"
            />
          ))}
          <svg x={0} y={0} width={x} height={545} overflow="hidden">
            <path
              d={path + ` L ${last.x} 526 L ${first.x} 526 Z`}
              fill={alpha(COLORS.accent, 0.12)}
            />
            <path
              d={path}
              fill="none"
              stroke={COLORS.accent}
              strokeWidth={8}
              strokeLinecap="round"
            />
          </svg>
          {data.map((node, i) => (
            <g key={i}>
              <circle
                cx={node.x}
                cy={node.y}
                r={9 * popSpring(frame, cues[i].arrive, fps)}
                fill={COLORS.paper}
                stroke={COLORS.accent}
                strokeWidth={4}
              />
              <text
                x={node.x}
                y={587}
                textAnchor="middle"
                fill={COLORS.ink}
                fontSize={26}
                fontWeight={700}
              >
                {node.label}
              </text>
            </g>
          ))}
          <g opacity={popSpring(frame, cues[0].arrive, fps)}>
            <circle
              cx={x}
              cy={y}
              r={17 + 7 * pulse}
              fill={alpha(COLORS.accent, 0.1)}
              stroke={alpha(COLORS.accent, 0.32)}
              strokeWidth={2}
            />
            <circle
              cx={x}
              cy={y}
              r={10}
              fill={COLORS.accent}
              stroke={COLORS.paper}
              strokeWidth={4}
            />
          </g>
        </svg>
        {data.map((node, i) => {
          const pop = popSpring(frame, cues[i].arrive, fps);
          const adjacentTop = Math.min(
            node.y,
            data[i - 1]?.y ?? node.y,
            data[i + 1]?.y ?? node.y,
          );
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: node.x,
                top: node.y - (node.y - adjacentTop) * 0.34 - 28,
                translate: '-50% -100%',
              }}
            >
              <StickerTag
                variant={i === peak ? 'accent' : 'paper'}
                fontSize={34}
                rotateDeg={i % 2 ? 2.5 : -3}
                opacity={pop}
                scaleValue={pop}
              >
                {node.value}
              </StickerTag>
            </div>
          );
        })}
      </TactileCard>
    </Stage>
  );
};
