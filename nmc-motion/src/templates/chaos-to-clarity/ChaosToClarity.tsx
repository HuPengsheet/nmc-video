import { SharedElement } from '../../lib/SharedElements';
import type {CSSProperties} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stage} from '../../lib/Stage';
import {EmphasisBox} from '../../lib/emphasis';
import {
  SHADOW_TILE,
  SHADOW_STICKER,
  StickerTag,
  TactileCard,
  popSpring,
} from '../../lib/tactile';
import {COLORS, FONT_STACK, alpha} from '../../theme';
import {CableBed, Diagram} from './Art';
import type {ChaosToClarityProps} from './schema';
import {buildTimeline} from './timeline';

const {paper, ink, canvas, accent} = COLORS;
const box = (
  left: number,
  top: number,
  width: number,
  height: number,
): CSSProperties => ({
  position: 'absolute',
  left,
  top,
  width,
  height,
  boxSizing: 'border-box',
});
const center: CSSProperties = {display: 'grid', placeItems: 'center'};
const shell = `inset 0 -6px 0 ${alpha(ink, 0.08)}, ${SHADOW_TILE}`;
const well = `inset 0 3px 5px ${alpha(ink, 0.12)}`;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const fit = (value: string, max: number, width: number) =>
  Math.min(max, width / Math.max(1, [...value].length));
const smooth = (frame: number, start: number, end: number) => {
  const v = Math.max(0, Math.min(1, (frame - start) / (end - start)));
  return v * v * (3 - 2 * v);
};
const slots = [
  [405, 360, -11],
  [895, 704, 9],
  [1510, 470, -8],
  [1210, 331, 11],
];

export function ChaosToClarity(props: ChaosToClarityProps) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {pulse} = buildTimeline(props);
  const pop = (at: number) => popSpring(frame, at, fps);
  const unravel = smooth(frame, pulse, pulse + 26);
  const dissolve = smooth(frame, 104, 123);
  const flip = smooth(frame, 108, 132);
  const count = props.items.length;
  const width = Math.min(460, (1650 - 36 * (count - 1)) / count);
  const badge = flip < 0.5 ? props.chaosBadge : props.clarityBadge;
  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT_STACK,
        fontWeight: 800,
        color: ink,
        whiteSpace: 'nowrap',
      }}
    >
      <Stage camera={{x: 960, y: 540, zoom: 1}} grid={48} gridAlpha={0.09}>
        <TactileCard
          radius={42}
          scaleValue={0.94 + 0.06 * pop(0)}
          opacity={1 - dissolve}
          style={{...box(355, 284, 1210, 452), boxShadow: shell}}
        >
          <div
            style={{
              ...box(29, 28, 1152, 390),
              background: canvas,
              borderRadius: 28,
              boxShadow: well,
            }}
          >
            <CableBed straighten={unravel} frame={frame} />
          </div>
          {[
            [15, 15],
            [1178, 15],
            [15, 416],
            [1178, 416],
          ].map(([x, y]) => (
            <i
              key={x + ',' + y}
              style={{
                ...box(x, y, 12, 12),
                borderRadius: '50%',
                background: canvas,
                boxShadow: well,
              }}
            />
          ))}
        </TactileCard>
        {frame < pulse && (
          <div
            style={{
              ...box(910, 459, 100, 100),
              ...center,
              background: accent,
              color: paper,
              border: `7px solid ${paper}`,
              borderRadius: 50,
              boxShadow: SHADOW_STICKER,
              fontSize: 67,
              rotate: '-9deg',
              scale: 1 + 0.05 * Math.sin(frame * 0.17),
            }}
          >
            ?
          </div>
        )}
        {props.items.map((item, i) => {
          const [sx, sy, tilt] = slots[i];
          const phase = frame * 0.051 + i * 2;
          const move = smooth(frame, 106 + i * 2, 141 + i * 2);
          const reveal = smooth(frame, 119 + i * 3, 146 + i * 3);
          const cx = 960 + (i - (count - 1) / 2) * (width + 36);
          const labelX = mix(sx + 21 * Math.sin(phase), cx, move);
          const labelY = mix(sy + 13 * Math.cos(phase), 619, move);
          return (
            <div key={i}>
              <TactileCard sharedId={`clarity-card-${i}`}
                radius={34}
                opacity={reveal}
                style={{
                  ...box(cx - width / 2, 330 + 30 * (1 - reveal), width, 413),
                  boxShadow: shell,
                  scale: 0.91 + 0.09 * pop(120 + i * 3),
                }}
              >
                <div
                  style={{
                    ...box(19, 19, width - 38, 225),
                    background: canvas,
                    borderRadius: 22,
                    boxShadow: well,
                  }}
                >
                  <Diagram type={item.visualType} />
                </div>
                <div
                  style={{
                    ...box(12, 330, width - 24, 50),
                    ...center,
                    scale: pop(143 + i * 3),
                  }}
                >
                  <span
                    style={{
                      borderRadius: 24,
                      padding: '7px 21px',
                      fontSize: fit(item.tag, 25, width - 65),
                      background: canvas,
                    }}
                  >
                    {item.tag}
                  </span>
                </div>
              </TactileCard>
              <SharedElement id={`clarity-card-${i}`}
                style={{
                  ...box(labelX - 150, labelY - 35, 300, 70),
                  ...center,
                  scale: 0.8 + 0.2 * pop(8 + i * 8),
                  rotate: `${(tilt + 2 * Math.sin(phase)) * (1 - move)}deg`,
                }}
              >
                <span
                  style={{
                    padding: '7px 22px',
                    background: move === 1 ? paper : ink,
                    color: move === 1 ? ink : paper,
                    border: `5px solid ${paper}`,
                    borderRadius: 18,
                    boxShadow: move === 1 ? undefined : SHADOW_STICKER,
                    fontSize: fit(item.label, 34, 240),
                  }}
                >
                  {item.label}
                </span>
              </SharedElement>
            </div>
          );
        })}
        {frame >= pulse && frame < 129 && (
          <>
            {[0, 5, 10].map((delay) => {
              const progress = smooth(frame, pulse + delay, 123 + delay);
              const radius = 49 + 245 * progress;
              return (
                <i
                  key={delay}
                  style={{
                    ...box(960 - radius, 535 - radius, 2 * radius, 2 * radius),
                    border: `4px solid ${accent}`,
                    borderRadius: '50%',
                    opacity: (1 - progress) * 0.76,
                  }}
                />
              );
            })}
            <div
              style={{
                ...box(886, 461, 148, 148),
                scale: pop(pulse) * (1 - smooth(frame, 113, 128)),
              }}
            >
              <EmphasisBox
                active
                triggerFrame={pulse}
                mode="sticker-pop"
                radius={34}
                style={{
                  ...box(0, 0, 148, 148),
                  ...center,
                  background: accent,
                  color: paper,
                  border: `9px solid ${paper}`,
                  boxShadow: shell,
                  fontSize: fit(props.centerBadge, 64, 114),
                }}
              >
                {props.centerBadge}
                <svg
                  width="43"
                  height="43"
                  viewBox="0 0 44 44"
                  style={{position: 'absolute', top: -18, right: -18}}
                >
                  <path
                    d="M22 3 Q23 18 40 22 Q24 24 22 41 Q19 25 3 22 Q18 18 22 3Z"
                    fill={ink}
                    stroke={paper}
                    strokeWidth={4}
                  />
                </svg>
              </EmphasisBox>
            </div>
          </>
        )}
        <div
          style={{
            ...box(mix(1330, 960, flip) - 350, mix(200, 141, flip), 700, 88),
            ...center,
            scale: `1 ${Math.abs(Math.cos(flip * Math.PI))}`,
          }}
        >
          <StickerTag
            variant={flip < 0.5 ? 'accent' : 'ink'}
            rotateDeg={mix(5, 0, flip)}
            scaleValue={pop(14)}
            fontSize={fit(badge, 38, 550)}
            style={{borderRadius: 46, padding: '12px 26px', gap: 14}}
          >
            <span
              style={{
                ...center,
                width: 41,
                height: 41,
                borderRadius: '50%',
                background: flip < 0.5 ? paper : accent,
                color: flip < 0.5 ? accent : paper,
                fontSize: 29,
              }}
            >
              {flip < 0.5 ? '!' : '✓'}
            </span>
            {badge}
          </StickerTag>
        </div>
      </Stage>
    </AbsoluteFill>
  );
}
