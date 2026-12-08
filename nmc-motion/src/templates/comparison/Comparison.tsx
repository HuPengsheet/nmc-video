import type { ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Stage } from '../../lib/Stage';
import { sampleCamera } from '../../lib/camera';
import { AppTile, StickerTag, TactileCard, popSpring } from '../../lib/tactile';
import { COLORS, FONT_STACK, alpha } from '../../theme';
import { Graphic } from './objects';
import type { ComparisonProps } from './schema';
import { buildTimeline } from './timeline';
import { rowY } from './layout';

export function Comparison(props: ComparisonProps & { illustration?: (right: boolean, frame: number) => ReactNode }) {
  const frame = useCurrentFrame(),
    { fps } = useVideoConfig();
  const { shots, cues } = buildTimeline(props);
  const pop = (at: number) => popSpring(frame, at, fps);
  return (
    <Stage camera={sampleCamera(frame, shots)} grid={36} gridAlpha={0.1}>
      <div
        style={{
          position: 'absolute',
          left: 235,
          top: 84,
          width: 1350,
          fontFamily: FONT_STACK,
          fontWeight: 900,
          color: COLORS.ink,
          fontSize: 50,
          lineHeight: 1.12,
          whiteSpace: 'pre-line',
          translate: `0 ${18 * (1 - pop(0))}px`,
          opacity: pop(0),
        }}
      >
        {props.headline}
      </div>
      {[false, true].map((right, side) => {
        const p = pop(3 + side * 7),
          dir = right ? 1 : -1;
        return (
          <TactileCard
            sharedId={right ? 'comparison-right-card' : undefined}
            key={side}
            variant={right ? 'ink' : 'paper'}
            rotateDeg={dir * (1.8 + 10 * (1 - p))}
            scaleValue={p}
            style={{
              position: 'absolute',
              left: right ? 982 : 328,
              top: 260,
              width: 610,
              height: 545,
              translate: `${dir * 70 * (1 - p)}px 0`,
              padding: 36,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <AppTile
                size={108}
                variant={right ? 'paper' : 'ink'}
                rotateDeg={right ? 5 : -5}
              >
                <Graphic
                  kind={right ? 'nodes' : 'layers'}
                  dark={!right}
                  size={75}
                />
              </AppTile>
              <strong style={{ fontSize: 40 }}>
                {right ? props.rightTitle : props.leftTitle}
              </strong>
            </div>
            {props.pairs.map((pair, i) => {
              const at = cues[i + 1].arrive - 8,
                r = pop(at);
              const focus = Math.max(
                0,
                Math.min(1, pop(at + 2) - pop(at + 26)),
              );
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 38,
                    right: 38,
                    top: rowY(i),
                    height: 66,
                    borderRadius: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    paddingLeft: 18,
                    fontSize: 32,
                    fontWeight: 750,
                    background: right ? COLORS.paper : COLORS.canvas,
                    color: COLORS.ink,
                    scale: `${r}`,
                    boxShadow: right
                      ? `0 0 0 ${5 * focus}px ${COLORS.accent}`
                      : undefined,
                  }}
                >
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: right
                        ? COLORS.accent
                        : alpha(COLORS.ink, 0.08),
                      color: right ? COLORS.paper : alpha(COLORS.ink, 0.55),
                      fontSize: 30,
                      lineHeight: '38px',
                      textAlign: 'center',
                    }}
                  >
                    {right ? '✓' : '−'}
                  </span>
                  {right ? pair.right : pair.left}
                </div>
              );
            })}
            {props.illustration && <div style={{ position: 'absolute', left: 38, right: 38, bottom: 27, opacity: pop(44) }}>
              {props.illustration(right, frame)}
            </div>}
          </TactileCard>
        );
      })}
      <StickerTag sharedId="comparison-vs-badge"
        fontSize={38}
        rotateDeg={-6 - 14 * (1 - pop(23))}
        scaleValue={pop(23)}
        style={{ position: 'absolute', left: 904, top: 464 }}
      >
        VS
      </StickerTag>
    </Stage>
  );
}
